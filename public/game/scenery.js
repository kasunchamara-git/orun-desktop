import { rng } from './core.js'
import { surface, timberGeo as beam, band, pole, pennant } from './geometry.js'
import { frame, lantern } from './quarters.js'

// A tiled arcade with recessed screens and suspended balconies. Keep the wall
// back from its actual threshold so that the player can walk under the eaves.
const slope = surface(
  7,
  48,
  (u, v) => [
    u - 0.5,
    0.72 * (1 - v) ** 2 + 0.22 * (u * 2 - 1) ** 6 + 0.021 * Math.cos(48 * u * Math.PI),
    v - 0.5,
  ],
  4,
  1,
)
const masonry = surface(1, 3, (u, v) => [u - 0.5, 0.5 - v, 0], 2, 1)
export function gallery(t, m, x, y, z, yaw, bays, storeys, seed, scale = 1, bridge = false) {
  const put = frame(t, x, y, z, yaw, scale),
    r = rng(310 + seed * 131),
    width = bays * 2.5
  const wood = seed % 4 === 1 ? m.red : m.dark
  if (bridge) {
    put(beam, m.dark, 0, 0.47, -1.65, width + 0.47, 0.48, 4.22)
    for (const s of [-1, 1]) {
      put(pole, m.dark, 4.92 * s, -3, -3.21, 0.61, 7.22, 0.61)
      put(beam, m.red, 4.93 * s, -0.26, -1.47, 0.33, 1.11, 5.21)
    }
  } else put(beam, m.ruin, 0, -1.6, -1.65, width + 0.47, 4.6, 4.22)
  for (let h = 0; h < storeys; h++) {
    const base = h * 3.34 + 0.66
    put(beam, m.dark, 0, base, -1.35, width + 0.33, 0.23, 4.6)
    put(beam, m.plaster, 0, base + 1.5, -1.95, width, 3.11, 3.66)
    put(slope, m.roof, 0, base + 3.04, 0.0, width + 1.45, 1.8, 3.81)
    put(slope, m.roof, 0, base + 3.04, -3.77, width + 1.45, 1.8, 3.81, Math.PI)
    put(beam, wood, 0, base + 4.26, -1.88, width + 1.41, 0.18, 0.21)
    for (let j = 0; j <= bays; j++) {
      const u = j * 2.5 - width / 2
      put(pole, wood, u, base + 1.56, 0.71, 0.22, 3.25, 0.22)
      put(band, m.brass, u, base + 0.23, 0.71, 0.27, 0.14, 0.27)
      put(beam, wood, u, base + 2.96, 0.76, 0.23, 0.21, 2.2)
      for (const sign of [-1, 1])
        put(beam, m.timber, u + 0.26 * sign, base + 2.65, 0.75, 0.13, 0.95, 0.15, 0, 0, -sign * 0.71)
      if (j === bays) break
      const l = u + 1.25
      put(masonry, r() < 0.24 ? m.paper : m.indigo, l, base + 1.66, -0.081, 1.99, 1.83, 1)
      for (let k = -3; k <= 3; k++)
        put(beam, wood, l + k * 0.32, base + 1.65, -0.02, k % 3 ? 0.044 : 0.092, 1.91, 0.09)
      for (const k of [0.72, 1.03, 2.15, 2.56]) put(beam, wood, l, base + k, 0.02, 2.03, 0.062, 0.1)
      for (const k of [0.32, 0.97, 2.83]) put(beam, wood, l, base + k, 0.8, 2.53, 0.11, 0.11)
      for (let k = 1; k < 6; k++) put(beam, wood, u + k * 0.411, base + 0.61, 0.81, 0.08, 0.65, 0.08)
      if (r() < 0.39) lantern(put, m, l, base + 2.26, 1.4, 0.76)
      else if (r() < 0.42) put(pennant, seed % 2 ? m.fabric : m.shade, l, base + 1.88, 1.08, 0.74, 1.85, 0.8)
    }
  }
}

function roots(w, t, x, z, scale, a) {
  const y = w.height(x, z)
  t.b.prop('elder', x, y - 0.28, z, scale, a)
  t.b.prop('tangle', x, y - 0.044, z, 2.8 * scale, a + 0.72)
  t.b.prop('lichen', x + 0.52, y - 0.2, z + 0.36, 1.46 * scale, a)
}
export function canopyPass(w, t, within) {
  const b = t.b,
    m = w.m
  for (const [x, z, s, yaw] of [
    [-4.5, 4710, 0.75, 2],
    [5.2, 4704, 0.84, 0.32],
    [-8.7, 4700, 0.72, 0.23],
    [8.6, 4696, 0.87, 1.9],
    [6.3, 4679, 0.7, 2],
    [-8, 4681, 0.89, 4.8],
    [-5.4, 4667, 0.8, 0.42],
    [5, 4654, 0.74, 4.1],
    [-6.1, 4636, 0.95, 2.1],
    [6.4, 4621, 0.72, 4],
    [-8.8, 4607, 0.94, 5.1],
    [7, 4589, 0.86, 5.6],
  ]) {
    if (within(x, z)) roots(w, t, x, z, s, yaw)
  }
  // One side of the gorge carries the houses of the former toll keepers.
  if (within(14, 4692)) {
    for (const [x, z, h, n] of [
      [14, 4692, 98, 4],
      [15, 4679, 100, 3],
      [19, 4704, 101, 3],
    ]) {
      gallery(t, m, x, h, z, -1.48, n, 2, n, 0.94)
      for (let j = -1; j <= 1; j++) {
        b.prop('bluff', x - 0.4, 91.2, z + j * 4.2, 2.87, -1.6 + 0.1 * j)
        b.item(pole, m.dark, x - 0.64, 95.14, z + j * 3.11, 0.55, 11, 0.55)
      }
    }
  }
  for (const side of [-1, 1]) {
    const r = rng(992 + side)
    for (let i = 0; i < 203; i++) {
      const z = 4664 + r() * 55
      if (z > 4682 && z < 4698) continue
      const x = side * (1.57 + 2.96 * r() ** 1.6 + Math.sin(z * 0.48) * 0.34)
      const a = 6.28 * r(),
        size = 0.6 + r()
      if (!within(x, z)) continue
      const y = w.height(x, z)
      b.prop(
        i % 5 === 0 ? 'lichen' : i % 4 === 1 ? 'bracken' : 'sedge',
        x,
        y - (i % 5 === 0 ? 0.09 : 0.02),
        z,
        (i % 5 === 0 ? 0.66 : 1.89) * size,
        a,
      )
      if (i % 11 === 0) b.prop('tangle', x, y - 0.024, z, size, a)
    }
    for (let j = 0; j < 4; j++) {
      const x = side * (3.8 + j * 0.97),
        z = [4714, 4700, 4681, 4663][j]
      if (!within(x, z)) continue
      b.prop('willow', x, w.height(x, z) - 0.26, z, 1.75 + 0.18 * j, side * 1.67)
    }
  }
  if (within(4, 4706)) {
    // The red ribbons lead the eye across the fork to the waterfall.
    const p = frame(t, 0, w.height(0, 4706), 4706, 0.16)
    for (let k = -12; k <= 12; k++) {
      const h = 4.62 + k * k * 0.0084
      p(beam, m.dark, k * 0.49, h, 0, 0.51, 0.04, 0.042, 0, 0, k * 0.034)
      if (Math.abs(k) > 4 && k % 3 !== 0)
        p(
          pennant,
          k % 4 ? m.fabric : m.shade,
          k * 0.49,
          h - 0.48,
          0.01,
          0.114,
          0.9 + 0.58 * Math.sin(k * 5),
          0.61,
        )
    }
  }
}
export function roadGarden(w, t, point, heading, n, side) {
  const r = rng(n * 577 + 23051),
    p = point(side * (4.25 + 1.8 * r()), -2 + r() * 3)
  if (w.province.sample(p.x, p.z, 1) < 3.3) return
  const frost = p.z < -3380,
    mire = Math.abs(p.z) < 920,
    burn = p.z < 2170 && p.z > 950
  const closed = Math.sin(p.z * 0.023 + p.x * 0.017) > -0.37
  if (!frost && !burn && closed && n % 3 === 1) roots(w, t, p.x, p.z, 0.68 + r() * 0.3, 6 * r())
  else if (!frost && !burn && n % 3 === 0)
    t.b.prop('willow', p.x, p.y - 0.25, p.z, 1.8 + r() * 0.84, heading - side * 1.37)
  else if (!mire && (closed || burn))
    t.b.prop('bluff', p.x + side * 1.14, p.y - 0.45, p.z, 1.16 + r() * 1.29, heading - side * 1.55)
  else t.b.prop(n % 2 ? 'fallen' : 'stump', p.x, p.y - 0.12, p.z, 1.1 + r(), heading + 1.14)
  for (let i = 0; i < 14; i++) {
    const a = point(side * (2.39 + r() * 2.25), r() * 10.5 - 5.25)
    t.b.prop(
      !i || i % 6 === 0 ? 'lichen' : mire || i % 3 ? 'sedge' : 'bracken',
      a.x,
      a.y - 0.05,
      a.z,
      (0.56 + r() * 1.58) * (i % 6 ? 1.68 : 1),
      6.28 * r(),
    )
  }
}

export function courtGarden(w, t, x, z, id, heading) {
  const r = rng(557 + id * 381),
    side = id % 2 ? -1 : 1
  for (let k = 0; k < 5; k++) {
    const angle = heading + side * (0.79 + k * 0.68 + r() * 0.52),
      d = 17 + 13 * r()
    const a = x + Math.sin(angle) * d,
      b = z + Math.cos(angle) * d
    if (w.province.sample(a, b, 1) < 5) continue
    if (k === 0 || k === 4) roots(w, t, a, b, 0.76 + r() * 0.4, angle)
    else t.b.prop(k === 2 ? 'fallen' : 'willow', a, w.height(a, b) - 0.22, b, 1.94 + r(), angle)
  }
}
