import * as T from 'three'
import { roof, timberGeo as beam, band, pennant, pole, orb, hoop, surface } from './geometry.js'

// Front faces local +Z. Scale the whole bay, including the spacing of its trim.
export function frame(t, x, y, z, yaw = 0, s = 1) {
  const c = Math.cos(yaw),
    a = Math.sin(yaw)
  return (g, m, u, h, v, w = 1, l = w, d = w, ry = 0, rx = 0, rz = 0, light = false) =>
    t.b.item(
      g,
      m,
      x + s * (c * u + a * v),
      y + h * s,
      z + s * (c * v - a * u),
      w * s,
      l * s,
      d * s,
      yaw + ry,
      rx,
      rz,
      light,
    )
}
const ribbed = surface(
  6,
  32,
  (u, v) => [
    u - 0.5,
    0.38 * (1 - v) ** 2 + 0.14 * (2 * u - 1) ** 6 + 0.012 * Math.cos(32 * u * Math.PI),
    v - 0.5,
  ],
  5,
  2,
)
const jar = new T.LatheGeometry(
  [
    [0, 0],
    [0.22, 0],
    [0.36, 0.21],
    [0.4, 0.46],
    [0.32, 0.61],
    [0.15, 0.71],
    [0.16, 0.79],
    [0.21, 0.8],
    [0.21, 0.84],
    [0.14, 0.84],
    [0.13, 0.69],
  ].map((a) => new T.Vector2(...a)),
  12,
)
export function lantern(put, m, x, y, z, d = 1) {
  put(orb, m.lacquer, x, y, z, 0.54 * d, 0.69 * d, 0.54 * d)
  for (const k of [-1, 1]) put(band, m.brass, x, y + 0.317 * k * d, z, 0.33 * d, 0.07 * d, 0.33 * d)
  put(band, m.brass, x, y, z, 0.55 * d, 0.026 * d, 0.55 * d, 0, 0, 0, true)
  for (let j of [-3, -2, -1, 1, 2, 3]) {
    const w = Math.sqrt(1 - (j * 0.236) ** 2) * 0.55 * d
    put(band, m.red, x, y + j * 0.081 * d, z, w, 0.014 * d, w)
  }
  put(pole, m.red, x, y - 0.52 * d, z, 0.048 * d, 0.35 * d, 0.048 * d)
}
function shop(put, m, n) {
  put(beam, m.timber, 0, 0.42, 3.25, 4.78, 0.87, 1.12)
  put(beam, m.dark, 0, 0.91, 3.25, 5, 0.13, 1.21)
  for (let k = -3; k <= 3; k++) {
    const x = k * 0.68
    put(pennant, n % 2 ? m.indigo : m.silk, x, 2.18, 3.84, 0.62, 0.61 + Math.cos(k * 3) * 0.1, 0.38)
    if ((n + k) % 3 === 0) {
      put(jar, m.earthen, x, 0.97, 3.14, 0.82)
    } else {
      put(band, m.dark, x, 1.08, 3.34, 0.62, 0.23, 0.62)
      for (let j = 0; j < 6; j++)
        put(
          orb,
          k % 2 ? m.brass : m.red,
          x + Math.sin(j * 2.4) * j * 0.041,
          1.3 - 0.023 * j,
          3.34 + Math.cos(j * 2.4) * j * 0.041,
          0.2,
        )
    }
  }
  for (const s of [-1, 1]) {
    put(pole, m.dark, s * 2.55, 1.43, 3.73, 0.12, 3.1, 0.12)
    lantern(put, m, s * 2.52, 2.1, 3.84)
  }
}
export function house(w, t, x, z, yaw, n, levels = 2, stall = false, scale = 1) {
  const y = w.height(x, z),
    m = w.m,
    put = frame(t, x, y, z, yaw, scale)
  t.buildings.push({ x, z, kind: stall ? 'shop' : 'house' })
  const cos = Math.cos(yaw),
    sin = Math.sin(yaw)
  const depth = stall ? 3.27 : 2.68
  t.solid.push({
    x: x + sin * (depth - 2.68) * scale,
    z: z + cos * (depth - 2.68) * scale,
    rect: [3.62 * scale, depth * scale, cos, sin],
  })
  put(beam, m.rock, 0, -1, 0, 7.7, 2.51, 5.83)
  const tint = n % 3 === 0 ? m.slate : n % 3 === 1 ? m.plaster : m.earthen
  for (let i = 0; i < levels; i++) {
    const h = i * 3.22
    put(beam, tint, 0, h + 1.72, 0, 7.27, 3.11, 5.31)
    put(beam, m.dark, 0, h + 0.28, 0, 7.66, 0.28, 5.72)
    put(beam, m.dark, 0, h + 3, 0, 7.95, 0.29, 5.94)
    put(beam, m.red, 0, h + 2.83, 2.74, 7.46, 0.105, 0.11)
    for (let k = -2; k <= 2; k++) put(beam, m.dark, k * 1.78, h + 1.71, 2.68, 0.179, 3.08, 0.19)
    for (let side of [-1, 1]) {
      put(beam, m.dark, side * 3.56, h + 1.71, -2.65, 0.205, 3.12, 0.21)
      put(beam, m.dark, side * 3.63, h + 2.43, 0, 0.15, 0.16, 5.4)
      put(beam, m.dark, side * 3.63, h + 1.51, 0, 0.14, 3.2, 0.22)
      put(ribbed, m.roof, 0, h + 2.94, side * 3.32, 8.24, 1.13, 1.64, side === 1 ? 0 : Math.PI)
    }
    put(beam, m.dark, 0, h + 1.74, 2.665, 6.87, 1.99, 0.085)
    put(beam, (n + i) % 3 ? m.paper : m.shade, 0, h + 1.81, 2.72, 6.59, 1.55, 0.04)
    for (let k = -9; k <= 9; k++)
      put(beam, m.dark, k * 0.353, h + 1.81, 2.77, k % 5 === 0 ? 0.14 : 0.047, 1.62, 0.064)
    for (const h2 of [1.04, 1.49, 2.28, 2.58]) put(beam, m.dark, 0, h + h2, 2.78, 6.85, 0.072, 0.076)
    if (i) {
      put(beam, m.dark, 0, h + 0.22, 3.11, 7.3, 0.26, 1.42)
      put(beam, m.red, 0, h + 1.08, 3.68, 7.22, 0.12, 0.13)
      for (let k = -5; k <= 5; k++) put(pole, m.dark, k * 0.7, h + 0.67, 3.67, 0.09, 0.87, 0.09)
      if (n % 2) put(pennant, m.indigo, -1.15, h + 0.42, 3.77, 1.25, 1.39, 0.56)
    }
  }
  if (stall) shop(put, m, n)
  else {
    put(beam, m.dark, 0, 1.49, 2.83, 1.89, 2.38, 0.18)
    for (const s of [-1, 1]) put(hoop, m.brass, s * 0.19, 1.4, 2.98, 0.23, 0.23, 0.28)
    put(beam, m.rock, 0, 0.06, 3, 2.52, 0.36, 0.74)
    for (let k = 0; k < 3; k++) put(jar, k ? m.earthen : m.green, 2.9 - k * 0.64, 0.04, 3, 0.6 + 0.19 * k)
  }
  const top = 3.22 * levels
  for (const s of [-1, 1]) put(ribbed, m.roof, 0, top, 1.8 * s, 8.38, 4.09, 3.87, s === 1 ? 0 : Math.PI)
  put(beam, m.dark, 0, top + 1.52, 0, 8.41, 0.27, 0.34)
  for (const s of [-1, 1]) put(beam, tint, 0, top + 0.33, s * 0.73, 7.16, 0.85, 1.47)
}

export function keep(w, t, x, z, stories, seed) {
  const m = w.m,
    y = w.height(x, z),
    put = frame(t, x, y, z),
    d = seed % 2 ? m.slate : m.plaster
  t.buildings.push({ x, z, kind: 'keep' })
  t.solid.push({ x, z, rect: [9, 7, 1, 0] })
  for (let i = 0; i < 6; i++)
    put(beam, i === 5 ? m.roof : m.wall, 0, -2 + i * 1.45, 0, 18 - i * 0.76, 1.53, 14 - i * 0.35)
  for (const s of [-1, 1]) {
    put(beam, m.rock, s * 7.2, 4.33, 5, 2.4, 6.48, 3.12)
    put(pennant, seed % 2 ? m.silk : m.indigo, s * 7.25, 5.21, 6.62, 1.32, 4.47, 0.62)
    for (let k = 0; k < 6; k++) put(beam, m.roof, s * (k + 1), 5.12, 6.1, 0.62, 1.07, 1.17)
  }
  for (let l = 0; l < stories; l++) {
    const h = 5.7 + l * 4.21,
      span = 12 - l * 1.32
    put(beam, d, 0, h + 2, 0, span, 4.22, span)
    put(beam, m.dark, 0, h + 0.24, 0, span + 1.45, 0.53, span + 1.45)
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2,
        side = frame(t, x, y, z, a)
      side(roof, m.roof, 0, h + 3.23, 0, span + 5.18, 2.65, span + 5.18)
      side(beam, m.dark, 0, h + 2.21, span * 0.5, span, 1.25, 0.23)
      side(beam, m.paper, 0, h + 2.23, span * 0.5 + 0.14, span * 0.89, 0.82, 0.12)
      for (let s = -4; s <= 4; s++)
        side(beam, m.dark, s * span * 0.112, h + 2.05, span * 0.5 + 0.26, 0.26, 3.45, 0.18)
      side(beam, m.red, 0, h + 3, span * 0.5 + 0.37, span + 2, 0.22, 0.33)
    }
  }
  // Corner watch houses and stepped battlements crown the outer retaining walls.
  for (const sign of [-1, 1]) {
    put(beam, m.wall, sign * 7, -0.91, 0, 4, 9.7, 13.2)
    for (let i = 0; i < 8; i++) put(beam, m.rock, sign * 8.28, 4.49, i * 1.55 - 5.41, 1.42, 1.22, 0.83)
    for (const face of [-1, 1]) {
      const u = sign * 7.17,
        v = face * 5.03
      put(beam, m.rock, u, 3.79, v, 3.18, 4.94, 3.06)
      put(beam, m.dark, u, 7.18, v, 3.57, 2.37, 3.51)
      put(beam, m.paper, u, 7.43, v + 1.77 * face, 2.71, 0.74, 0.085)
      for (let k = -2; k <= 2; k++) put(beam, m.red, u + k * 0.65, 7.29, v + face * 1.83, 0.11, 1.82, 0.12)
      for (let k = 0; k < 4; k++) put(roof, m.roof, u, 8.24, v, 5.91, 1.97, 5.91, (k * Math.PI) / 2)
    }
  }
  const h = stories * 4.21 + 7
  put(pole, m.brass, 0, h + 1.64, 0, 0.18, 4, 0.18)
  for (let j = 0; j < 4; j++)
    put(band, m.brass, 0, h + 0.56 + j * 0.48, 0, 1.51 - j * 0.32, 0.25, 1.51 - j * 0.32)
}

function festoon(w, t, x, z, span, height, phase) {
  const m = w.m,
    put = frame(t, x, w.height(x, z), z)
  const sag = (u) => height + 1.47 * ((2 * u) / span) ** 2
  for (let k = 0; k < 16; k++) {
    const u = span * (k / 16 - 0.5),
      d = span / 16,
      v = sag(u)
    put(
      beam,
      m.dark,
      u + d / 2,
      (sag(u + d) + v) / 2,
      0,
      d * 1.09,
      0.046,
      0.045,
      0,
      0,
      Math.atan((sag(u + d) - v) / d),
    )
    if (k % 2 === phase) lantern(put, m, u, v - 0.45, 0, k % 4 === phase ? 1.24 : 0.92)
    else put(pennant, k % 4 ? m.indigo : m.silk, u, v - 0.38, 0, 0.41, 0.85, 0.5)
  }
}

export function firstStreet(w, t, within) {
  const { b } = t,
    m = w.m
  if (within(0, 4640))
    for (const x of [-3, 2.7])
      t.lamps.push({ pos: w.province.point(x, 4640).add(new T.Vector3(0, 2.6, 0)), color: 0xff5218 })
  if (within(0, 4631)) w.gate(t, 0, w.height(0, 4631), 4631, 0)
  for (const side of [-1, 1]) {
    for (const [i, z] of [4651, 4642.6, 4634, 4624.2, 4615.6, 4606.8, 4590, 4581.3].entries()) {
      const x = side * (8.76 + (i % 3) * 0.32 + (side > 0 && i === 1 ? 1.47 : 0))
      if (!within(x, z) || (side < 0 && [3, 5, 6].includes(i))) continue
      house(
        w,
        t,
        x,
        z,
        (-side * Math.PI) / 2,
        i + (side > 0 ? 1 : 0),
        2 + Number(i % 3 === 2),
        i !== 2 && i % 3 !== 0,
      )
      if (i === 2 || i === 5 || i === 7) {
        const px = side * 5.33,
          y = w.height(px, z)
        b.item(pole, m.dark, px, y + 2.86, z, 0.19, 6.03, 0.19)
        b.item(pennant, i === 5 ? m.silk : m.indigo, px - side * 0.73, y + 3.26, z, 1.32, 4.99, 0.52)
        b.item(beam, m.brass, px, y + 5.55, z, 2.91, 0.13, 0.11)
      }
    }
    for (let j = 0; j < 72; j++) {
      const z = 4649 - j * 0.92,
        x = side * 5.43
      if (within(x, z)) b.item(beam, m.timber, x, w.height(x, z) + 0.017, z, 2.84, 0.079, 0.91)
    }
  }
  for (const [i, z] of [4640, 4630, 4618, 4590].entries())
    if (within(0, z)) festoon(w, t, 0, z, 13.5, 5.25 + (i % 2), i % 2)
  if (within(-13, 4598)) keep(w, t, -13, 4598, 5, 95)
  if (within(0, 4602)) {
    const put = frame(t, 0, w.height(0, 4602), 4602)
    put(beam, m.dark, 0, 5.26, 0, 14, 0.6, 2.76)
    for (const s of [-1, 1]) {
      put(beam, m.red, 0, 6.6, s * 1.36, 14, 0.17, 0.19)
      for (let k = -11; k <= 11; k++) put(pole, m.dark, k * 0.59, 5.94, s * 1.36, 0.107, 1.34, 0.107)
    }
  }
}
