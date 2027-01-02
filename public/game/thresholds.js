// Give each passage a readable profile from both directions. The ground stays
// clear within three metres of its centre even on the steepest incline.
import { surface, timberGeo as beam, pole, band, orb, hoop, pennant, bell } from './geometry.js'
import { frame, lantern } from './quarters.js'
import { V, rng } from './core.js'
import { floorAt } from './inquest.js'
import { gallery } from './scenery.js'

const lintel = surface(
  8,
  24,
  (u, v) => [
    u - 0.5,
    0.73 * (1 - v) ** 2 + 0.23 * (u * 2 - 1) ** 6 + 0.028 * Math.cos(u * 48 * Math.PI),
    v - 0.5,
  ],
  4,
  1,
)
const drape = surface(
  8,
  18,
  (u, v) => [u - 0.5, 0.4 * (u * 2 - 1) ** 2 - 0.44 * v, 0.039 * Math.sin(22 * u) + 0.12 * v * v],
  3,
  1,
)

function veil(put, m, kind, r) {
  const cloth = kind === 3 ? m.shade : kind === 5 ? m.indigo : m.silk
  for (let i = -7; i <= 7; i++) {
    const h = 4.72 + 0.015 * i * i
    put(beam, m.dark, i * 0.73, h, 0.17, 0.8, 0.04, 0.055, 0, 0, i * 0.041)
    if (i % 2 === 0 || kind === 9) {
      const length = 0.61 + r() * (kind === 9 ? 2.44 : 1.11)
      put(
        pennant,
        r() < 0.25 ? m.shade : cloth,
        i * 0.73,
        h - length * 0.48,
        0.18,
        0.23 + 0.39 * r(),
        length,
        1,
      )
    } else if (i % 3 === 0) put(bell, m.brass, i * 0.73, h - 0.55, 0.21, 0.49, 0.62, 0.49)
  }
}
function wilderness(t, m, x, y, z, a, seed, kind) {
  const r = rng(seed)
  for (const sign of [-1, 1]) {
    const ax = x + Math.cos(a) * sign * 7.4,
      az = z - Math.sin(a) * sign * 7.4
    t.b.prop('bluff', ax, y - 1.83, az, 1.52 + r() * 0.21, a + 0.3 * r())
    t.b.prop('bluff', ax, y - 1.23, az, 1.57, a + 3.2)
    t.b.prop('elder', ax, y + 2.1, az, 0.65 + r() * 0.31, seed + sign)
    t.b.prop('tangle', ax, y + 3.6, az, 2.83, a)
    if (r() < 0.62) t.b.prop('willow', ax, y + 2.35, az, 1.51, a)
    const p = frame(t, ax, y, az, a)
    p(beam, m.ruin, 0, -0.06, 0, 8.32, 4.14, 2.36)
    if (kind === 8) {
      p(pole, m.ruin, sign * 2.23, 3.45, 0.2, 1.3, 8.5, 1.3)
      p(band, m.brass, sign * 2.23, 6.84, 0.2, 1.56, 0.7, 1.56)
      p(pennant, m.silk, sign * 2.23, 4.86, 1, 1.17, 3.46, 0.93)
    }
  }
  const p = frame(t, x, y, z, a)
  if (seed % 2 === 1) veil(p, m, kind, r)
  if (kind === 7) {
    for (let i = 0; i < 4; i++) p(pole, m.brass, 0, 4.69 + i * 0.46, 0, 0.45, 15.75, 0.45, 0, 0, Math.PI / 2)
    for (const dx of [-4, 4]) p(band, m.dark, dx, 5.39, 0, 1.92, 0.57, 1.92, 0, 0, Math.PI / 2)
  }
}

export function threshold(t, m, x, y, z, a, kind, seed) {
  if ([1, 7, 8].includes(kind)) return wilderness(t, m, x, y, z, a, seed, kind)
  const p = frame(t, x, y, z, a),
    r = rng(seed)
  const iron = kind === 2 || kind === 6
  const mansion = kind === 3 || kind === 4
  const wood = kind === 4 || kind === 9 ? m.red : m.dark
  const level = 4.31 + r() * 0.93,
    wall = iron ? m.slate : mansion ? m.plaster : m.ruin
  const shape = seed % 4
  if (!iron && shape === 3) {
    // The roofs have collapsed into two sloping ends. There is no lintel
    // spanning this cut. The next tower reads against open sky.
    for (const sign of [-1, 1]) {
      p(beam, wall, sign * 7.82, 0.22, 0, 8.77, 5.15, 2.16)
      p(beam, wood, sign * 7.98, 3.15, 0, 8.32, 0.67, 2.42, 0, 0, sign * 0.13)
      p(pole, wood, sign * 3.68, 1.79, 0, 0.61, 5.63, 0.61)
      p(band, m.brass, sign * 3.68, 4.01, 0, 0.68, 0.26, 0.68)
      const dx = Math.cos(a) * sign * 6.66,
        dz = -Math.sin(a) * sign * 6.66
      t.b.prop('lichen', x + dx, y + 2.44, z + dz, 1.6, seed)
      t.b.prop('bracken', x + dx, y + 2.54, z + dz, 2.9, a)
      t.b.prop('tangle', x + dx, y + 2.4, z + dz, 2.86, a)
    }
    veil(p, m, kind, r)
    return
  }
  for (const i of [-1, 1]) {
    p(beam, wall, i * 7.71, level * 0.5 - 1.47, 0, 8.8, level + 3.21, 1.96)
    p(beam, m.ruin, i * 7.71, -0.39, 0, 8.83, 2.94, 2.27)
    p(beam, wood, i * 7.71, level - 0.05, 0, 8.9, 0.23, 2.25)
    p(pole, wood, i * 3.62, level * 0.5 - 1, 0, 0.69, level + 2.48, 0.69)
    if (iron) {
      for (let j = 0; j < 4; j++) {
        p(pole, m.brass, i * (4.31 + j * 0.85), level / 2, 0, 0.38, level + 3.48, 0.38)
        p(band, m.dark, i * (4.31 + j * 0.85), level + 0.17, 0, 0.57, 0.38, 0.57)
        if (kind === 2)
          p(band, m.fire, i * (4.31 + j * 0.85), level * 1.01 + 1.17, 0, 0.42, 0.18, 0.42, 0, 0, 0, true)
      }
    }
  }
  p(beam, wood, 0, level - 0.13, 0, 24.45, 0.55, 2.34)
  if (mansion && shape !== 1) gallery(t, m, x, y + level - 0.28, z, a, 6, 1 + (seed % 2), seed, 0.94, true)
  if (!iron && shape !== 2) {
    p(beam, m.dark, 0, level + 0.48, 0, 24.52, 0.92, 2.32)
    p(beam, m.roof, 0, level + 1.22, 0, 24.62, 0.49, 0.62)
  }
  for (const side of [-1, 1]) {
    const put = frame(t, x, y, z, a + (side === 1 ? 0 : Math.PI))
    if (!iron && shape !== 2) put(lintel, m.roof, 0, level + 0.19, 0.95, 24.74, 1.49, 2.13)
    for (const sign of [-1, 1]) {
      const col = sign * 3.65
      put(pole, wood, col, level / 2 - 1, 1.06, 0.51, level + 2.55, 0.51)
      put(band, m.brass, col, level - 0.67, 1.06, 0.58, 0.21, 0.58)
      for (const dx of [-1, 1])
        put(beam, wood, col + dx * 0.48, level - 0.59, 1.08, 0.25, 1.58, 0.23, 0, 0, dx * 0.94)
      if (!iron) {
        for (let k = 0; k < 3; k++)
          put(beam, wood, col, level - 0.31 * k, 1.29, 1.81 - k * 0.42, 0.21, 1.07 - 0.24 * k)
        if (sign === 1 || mansion) lantern(put, m, sign * 2.55, level - 1.28, 1.33, 1.14)
      }
      if (kind === 0 || kind === 6) {
        put(beam, m.dark, sign * 6, 2.2, 1.06, 3.54, 3.32, 0.18)
        for (let k = -4; k <= 4; k++) put(pole, m.brass, sign * 6 + 0.36 * k, 2.2, 1.23, 0.086, 3.43, 0.09)
        for (let k = 0; k < 3; k++) put(beam, wood, sign * 6, 1.17 + k, 1.27, 3.68, 0.12, 0.12)
      }
      if (kind === 9 || kind === 3)
        put(pennant, kind === 9 ? m.silk : m.shade, sign * 5, level - 1.51, 1.31, 1.66, 3.3, 1)
      if (kind === 2) {
        put(beam, m.dark, sign * 5.73, 1.94, 1.12, 3.89, 1.72, 0.15)
        for (let k = 0; k < 12; k++)
          put(pole, m.slate, sign * 5.73 + k * 0.315 - 1.75, 2, 1.41, 0.12, 1.85, 0.12)
        for (let k = 0; k < 5; k++)
          put(
            beam,
            k % 2 ? m.red : m.fire,
            sign * 5.73,
            1.41 + k * 0.22,
            1.23,
            3.63,
            0.112,
            0.12,
            0,
            0,
            0,
            k % 2 === 0,
          )
      }
      if (kind === 5) {
        put(hoop, m.brass, sign * 5.5, 2.46, 1.14, 2.74)
        put(orb, m.brass, sign * 5.5, 2.46, 1.18, 2.31, 2.31, 0.44)
        put(bell, m.dark, sign * 5.5, 1.71, 1.63, 1.32, 1.46, 1.32)
      }
    }
    if (iron)
      for (const u of [-2.41, 0, 2.41])
        put(pole, m.brass, u, level + 0.44, 0, 0.29, 4.46, 0.29, 0, Math.PI / 2)
    if (kind === 4 || kind === 3) put(drape, m.shade, 0, level - 0.31, 1.33, 6.27, 1.26, 1)
    if (kind === 5 || kind === 9 || shape === 2) veil(put, m, kind, r)
    const px = x + side * (2.5 * Math.cos(a) + 1.65 * Math.sin(a)),
      pz = z + side * (1.65 * Math.cos(a) - 2.5 * Math.sin(a))
    t.lamps.push({ pos: V(px, y + level - 1.19, pz), color: iron ? 0xff4d1d : 0xff8f3c })
  }
}

export function vergeLife(t, layout, w, c) {
  const r = rng(c.seed + 77),
    m = w.m,
    { kind } = layout
  for (const sign of [-1, 1])
    for (const side of [-1, 1]) {
      const s = c.pos.x + sign * (4.35 + r() * 2.39),
        z = c.pos.z + side * (4.59 + r() * 2.7)
      const y = floorAt(layout, s, z),
        p = frame(t, s, y, z, 1.42 * sign + 0.12 * r())
      if ([0, 3, 4, 6, 9].includes(kind) && r() < 0.67) {
        const asset = kind === 6 ? 'splinters' : r() > 0.53 ? 'oakCask' : 'teaChest'
        t.b.prop(asset, s, y, z, 1.07 + r() * 0.49, r() * 3.14)
        t.b.prop('pail', s - 0.98 * sign, y, z, 1.15, r() * 3.14)
        if (kind === 3 || kind === 4) {
          p(beam, m.timber, 0, 0.38, 1.24, 2.41, 0.19, 0.69)
          for (const dx of [-1, 1]) p(beam, m.dark, dx, 0.12, 1.24, 0.16, 0.56, 0.47)
        }
      } else if (kind === 2 || kind === 5) {
        t.b.prop('burner', s, y, z, 1.36, r() * 6)
        for (let k = 0; k < 7; k++)
          p(
            orb,
            k % 3 ? m.fire : m.core,
            0.21 * Math.sin(k * 4),
            0.27 + r() * 0.075,
            0.18 * Math.cos(k * 4),
            0.21,
            0.18 + 0.35 * r(),
            0.16,
            0,
            r() * 0.29,
            0.12 - k * 0.054,
            true,
          )
        t.vents.push(V(s, y + 0.36, z))
        t.lamps.push({ pos: V(s, y + 0.9, z), color: 0xff742e })
      } else {
        t.b.prop(kind === 7 ? 'tangle' : 'stump', s, y - 0.14, z, 1.19 + r(), r() * 6)
        for (let i = 0; i < 9; i++) {
          const x = s + r() * 2.3 - 1,
            pz = z + r() * 2.6 - 1.2
          t.b.prop(i % 2 ? 'bracken' : 'sedge', x, floorAt(layout, x, pz) - 0.05, pz, 1.28 + 2 * r(), r() * 6)
        }
      }
    }
}
