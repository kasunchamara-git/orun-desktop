// Heron Cut. Each survey station owns its details even where a wall crosses a tile edge.
import { V, rng } from './core.js'
import { pole, band, petal, pennant, hoop, timberGeo as beam, surface } from './geometry.js'
import { frame, lantern } from './quarters.js'
import { bankAt } from './hollow.js'

// A ridged, flared hip roof with a long crown and upturned corners.
const eave = surface(
  12,
  96,
  (u, v) => {
    const tip = Math.pow(Math.abs(u * 2 - 1), 5)
    return [
      (u - 0.5) * (0.62 + 0.38 * v),
      Math.pow(1 - v, 1.61) + tip * (0.16 + 0.28 * v) + 0.021 * Math.cos(96 * Math.PI * u),
      0.5 * v,
    ]
  },
  5,
  2,
)
const hip = surface(
  10,
  28,
  (u, v) => [
    (u - 0.5) * v,
    Math.pow(1 - v, 1.61) + (0.16 + 0.28 * v) * v * v + 0.018 * Math.cos(28 * Math.PI * u),
    0.31 + 0.19 * v,
  ],
  3,
  2,
)
function canopy(put, m, h, width, depth, height) {
  for (const sign of [-1, 1]) {
    put(eave, m.roof, 0, h, 0, width, height, depth, sign > 0 ? 0 : Math.PI)
    put(hip, m.roof, 0, h, 0, depth, height, width, (sign * Math.PI) / 2)
    for (let j = -17; j <= 17; j++) {
      const x = (width * j) / 36,
        y = h + height * 0.44 * (Math.abs(j) / 18) ** 5
      put(pole, m.slate, x, y, depth * 0.497 * sign, 0.15, 0.2, 0.15, 0, Math.PI / 2)
      if (j % 3 === 0)
        put(beam, m.timber, x * 0.9, y - 0.18, depth * 0.38 * sign, 0.15, 0.19, depth * 0.21, 0, 0.13 * sign)
    }
    put(
      pole,
      m.roof,
      sign * width * 0.313,
      h + height * 1.2,
      0,
      0.24,
      height * 0.62,
      0.24,
      0,
      0,
      -sign * 0.38,
    )
  }
  put(beam, m.slate, 0, h + height, 0, width * 0.64, 0.28, 0.32)
}
export function watchhouse(w, t, y) {
  const m = w.m,
    put = frame(t, 0, y, 4671)
  for (const sign of [-1, 1]) {
    for (const z of [-1.27, 1.27]) {
      const x = sign * 3.14
      put(pole, m.red, x, 2.34, z, 0.52, 5.65, 0.52)
      put(band, m.rock, x, 0.02, z, 0.94, 1.32, 0.94)
      for (const h of [0.69, 1, 3.67, 4.18]) put(band, m.brass, x, h, z, 0.6, 0.086, 0.6)
      for (let k = 0; k < 3; k++)
        put(beam, k === 1 ? m.red : m.dark, x, 3.92 + k * 0.21, z, 0.84 + k * 0.44, 0.21, 0.69 + k * 0.54)
      put(beam, m.timber, x - sign * 0.66, 3.87, z, 0.22, 1.79, 0.23, 0, 0, -sign * 0.82)
      t.solid.push({ x, z: 4671 + z, r: 0.37 })
    }
    for (let j = 0; j < 6; j++) {
      const x = sign * (3.79 + j * 0.73)
      for (let k = 0; k < 5; k++)
        put(beam, k === 4 ? m.dark : m.rock, x, 0.34 * k - 0.22, -0.05, 0.738, 0.351, 0.94)
      if (j % 2 === 0) put(pole, m.timber, x, 1.62, -0.05, 0.19, 2.9, 0.19)
      for (let k = 0; k < 5; k++) put(beam, m.gate, x + 0.14 * (k - 2), 1.99, -0.05, 0.131, 1.72, 0.155)
    }
    t.solid.push({ x: sign * 5.64, z: 4671, rect: [2.17, 0.39, 1, 0] })
    put(beam, m.roof, sign * 5.62, 2.83, 0, 4.59, 0.21, 1.21)
    put(pennant, sign > 0 ? m.silk : m.indigo, sign * 3.92, 2.27, 1.61, 1.04, 3.29, 1)
    put(pole, m.dark, sign * 2.36, 3.84, 1.82, 0.041, 0.83, 0.041)
    lantern(put, m, sign * 2.36, 3.33, 1.82, 1.11)
    t.lamps.push({ pos: V(sign * 2.36, y + 3.28, 4672.9), color: 0xff7836 })
  }
  for (const z of [-1.43, 1.43]) {
    for (const h of [4.05, 4.55, 5.69, 7.25]) put(beam, m.red, 0, h, z, 8.7, 0.28, 0.42)
    for (let j = -15; j <= 15; j++) {
      put(beam, m.dark, j * 0.246, 6.43, z, 0.077, 1.63, 0.135)
      if (j % 5 === 0) put(pole, m.red, j * 0.246, 6.43, z, 0.24, 1.9, 0.24)
    }
    for (let j = -2; j <= 2; j++)
      put(beam, j % 2 ? m.gate : m.paper, j * 1.46, 6.44, z * 0.907, 1.46, 1.52, 0.12)
  }
  put(beam, m.dark, 0, 4.27, 1.859, 2.47, 0.99, 0.16)
  put(hoop, m.brass, 0, 4.27, 1.96, 0.8, 0.8, 0.8)
  for (const s of [-1, 1]) put(beam, m.brass, s * 0.74, 4.27, 1.97, 0.28, 0.28, 0.05, 0, 0, Math.PI / 4)
  canopy(put, m, 4.55, 10.74, 5.2, 1.21)
  canopy(put, m, 7.34, 9.87, 5.09, 1.83)
}

// Broken talus, dark sediment and rooted vegetation share the bank height function.
export function embankment(w, t, within) {
  const b = t.b,
    m = w.m,
    rand = rng(8092),
    ground = (x, z) => w.province.ground(x, z)
  if (within(0, 4690)) {
    for (let i = 0; i < 165; i++) {
      const x = rand() * 29 - 12.5
      if (Math.abs(x) < 2.24) continue
      const [mid, width] = bankAt(x),
        s = i % 2 ? 1 : -1,
        z = mid + s * (width + rand() * 1.79 - 0.66),
        h = ground(x, z)
      if (i % 4 === 0) b.prop('mossRock', x, h - 0.19, z, 0.21 + rand() * 0.46, i * 0.61)
      else b.prop('gravel', x, h - 0.024, z, 1 + rand() * 2.32, i)
      if (h > 92.31 && i % 3 === 0) b.prop('tussock', x, h - 0.045, z, 1.82 + rand() * 2, i)
      if (h > 92.6 && i % 10 === 0) b.prop('nettle', x, h - 0.044, z, 2.25, i)
    }
    for (const [x, h, z, s, yaw] of [
      [-24, 91, 4692, 1.82, 1.44],
      [24, 89, 4696, 2.5, -1.41],
      [16, 91, 4666, 1.21, -1.62],
      [-17, 89, 4662, 1.29, 1.72],
    ])
      b.prop('shale', x, h, z, s, yaw)
    for (const [x, z, s] of [
      [5.8, 4705, 1.32],
      [8, 4700, 1.32],
      [-6.7, 4710, 1.48],
      [-6.4, 4680, 1.58],
      [7.18, 4681, 1.77],
      [4.84, 4675, 1.14],
      [-5.7, 4666, 1.19],
      [-11, 4683, 1.02],
    ]) {
      b.prop(
        (x > 0 && z > 4685) || (x < 0 && z < 4688) ? 'pine' : 'hemlock',
        x,
        ground(x, z) - 0.31,
        z,
        s,
        x * 0.66,
      )
      b.prop('runner', x, ground(x, z) - 0.068, z, 2.4, x)
    }
    // Old shrine above the far wall. The bell tower is visible from the crest.
    w.pagoda(b, 13, 103, 4653, 5, 10.32, true)
    b.prop('shale', 18, 91, 4654, 1.51, 0.22)
    for (const s of [-1, 1]) {
      for (let j = 0; j < 2; j++) {
        const x = s * (1.53 + j * 0.32)
        b.item(beam, m.timber, x, 92.73, 4690, 0.22, 0.48, 12.45)
        for (const z of [4686.4, 4693.6]) b.item(pole, m.dark, x, 91.83, z, 0.31, 2.53, 0.31)
      }
    }
  }
  for (const s of [-1, 1]) {
    const r = rng(94 + s)
    for (let i = 0; i < 272; i++) {
      const z = 4659 + 62 * r(),
        x = s * (1.28 + 3.91 * r() ** 1.5),
        k = r(),
        a = r() * 6.28
      if (!within(x, z) || Math.abs(z - 4690) < 6.3) continue
      const y = ground(x, z)
      if (i % 3 === 0) b.prop('gravel', x, y - 0.019, z, 0.68 + 1.43 * k, a)
      if (i % 7 === 0 && Math.abs(x) > 2.2) b.prop('nettle', x, y - 0.045, z, 1.53 + k * 1.49, a)
      if (i % 5 === 0 && Math.abs(x) > 2.1) b.prop('tussock', x, y - 0.014, z, 1.25 + k, a)
      if (i % 9 === 0 && Math.abs(x) > 2.8) b.prop('runner', x, y - 0.055, z, 0.96 + k, a)
      b.item(
        petal,
        k < 0.5 ? m.earthen : m.straw,
        x,
        y + 0.009,
        z,
        0.049 + k * 0.033,
        0.045,
        0.131 + k * 0.07,
        a,
        z > 4698 ? -0.16 : 0,
      )
    }
  }
}
