// A shoulder of rock above each settlement. The road and all quest locations
// are exclusion zones, so the existing routes and saves remain usable.
import { plan } from './places.js'
import { V, dist, clamp } from './core.js'
import { pole, band, hoop, pennant, timberGeo } from './geometry.js'
export function ridges(pr) {
  const sites = pr.data.sites
  const bins = new Map()
  const hills = sites.map(([x, z, name], id) => {
    const radius = 24 + (id % 6) * 2
    const height = 16 + ((id * 17) % 29)
    for (let i = 0; i < 256; i++) {
      const a = (id === 95 ? -Math.PI / 2 : id * 1.23) + i * 2.39996
      const d = 64 + Math.floor(i / 12) * 9
      const u = Math.round(x + Math.sin(a) * d),
        v = Math.round(z + Math.cos(a) * d)
      if (
        Math.max(Math.abs(u), Math.abs(v)) > 4930 ||
        Math.abs(v) < radius + 32 ||
        pr.sample(u, v, 1) < radius + 8 ||
        pr.data.shrines.some(([sx, sz]) => Math.hypot(u - sx, v - sz) < radius + 13)
      )
        continue
      const h = { id, x: u, z: v, radius, height, name }
      for (let k = Math.floor((u - radius) / 80); k <= Math.floor((u + radius) / 80); k++)
        for (let l = Math.floor((v - radius) / 80); l <= Math.floor((v + radius) / 80); l++) {
          const key = k * 1000 + l
          if (!bins.has(key)) bins.set(key, [])
          bins.get(key).push(h)
        }
      return h
    }
    throw Error('No ridge found for ' + name)
  })
  pr.ridgeAt = (x, z) =>
    bins
      .get(Math.floor(x / 80) * 1000 + Math.floor(z / 80))
      ?.find((h) => Math.hypot(x - h.x, z - h.z) < h.radius)
  return hills
}
export function relief(h, x, z) {
  const dx = x - h.x,
    dz = z - h.z
  const r = Math.hypot(dx, dz) / h.radius
  const q = clamp((1 - r) / 0.83, 0, 1)
  const ridges =
    Math.sin(6 * Math.atan2(dx, dz) + h.id) * 0.067 +
    0.035 * Math.sin(dx * 0.79 + dz * 0.42) +
    0.022 * Math.cos(dz * 1.07)
  return h.height * q * q * (3 - 2 * q) + h.height * 4 * q * (1 - q) * ridges
}
export function summit(w, t, h) {
  const b = t.b,
    m = w.m,
    y = w.height(h.x, h.z),
    cloth = w.fabric(plan(h.id).tint)
  for (let k = 0; k < 4; k++)
    b.item(band, m.rock, h.x, y + 0.18 * k, h.z, 2.2 - 0.36 * k, 0.23, 2.2 - 0.36 * k)
  b.item(pole, m.brass, h.x, y + 3, h.z, 0.15, 6, 0.15)
  b.item(pennant, cloth, h.x + 1.28, y + 5.1, h.z, 2.66, 1.42, 1)
  b.item(hoop, m.gold, h.x, y + 6.5, h.z, 1.15, 1.15, 1, 0, 0, 0, true)
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2,
      x = h.x + Math.sin(a) * (h.radius - 1),
      z = h.z + Math.cos(a) * (h.radius - 1),
      base = w.height(x, z)
    b.item(pole, m.timber, x, base + 1.6, z, 0.18, 3.5, 0.18)
    b.item(timberGeo, m.brass, x, base + 2.93, z, 1.71, 0.15, 0.12, a)
    b.item(pennant, cloth, x, base + 1.91, z, 1.47, 1.94, 1, a)
  }
}
export function slope(w, x, z) {
  const d = 0.62
  const dx = (w.height(x + d, z) - w.height(x - d, z)) / (2 * d)
  const dz = (w.height(x, z + d) - w.height(x, z - d)) / (2 * d)
  return V(dx, 0, dz)
}
export function hike(c, v, speed, dt) {
  const h = c.hero,
    p = h.pos,
    w = c.world,
    j = c.j
  const grade = slope(w, p.x, p.z)
  const gradient = grade.length()
  const hill = w.province.ridgeAt(p.x, p.z)
  const climb =
    (c.game.input.down.has('climb') || c.game.input.down.has('step')) && !c.engaged && !c.game.trial
  const scale = grade.dot(v)
  const steep = hill ? 0.49 : 0.36
  if (hill && dist(hill, p) < 3.1 && !j.data.summits.includes(hill.id) && !c.game.trial) {
    j.data.summits.push(hill.id)
    j.award([1, 0, 0, 2])
    c.game.sound.fx('bell')
    c.note(hill.name + ' · Summit ' + j.data.summits.length + '/100   +1 Shard   +2 Dust', 3700)
  }
  c.atRidge = !!hill || gradient > steep
  c.climbing = climb && c.atRidge
  if (c.climbing) {
    c.lock = null
    c.game.course = []
    speed = 3.15 / Math.hypot(1, scale)
    if (gradient > 0.18)
      h.facing +=
        Math.atan2(
          Math.sin(Math.atan2(grade.x, grade.z) - h.facing),
          Math.cos(Math.atan2(grade.x, grade.z) - h.facing),
        ) *
        (1 - Math.exp(-dt * 15))
  } else if (!c.engaged && !c.game.course.length && scale > 0.69) {
    v.addScaledVector(grade, -scale / (gradient * gradient))
    c.atRidge = true
  } else if (scale < -0.55) speed /= Math.hypot(1, scale)
  return speed
}
