import * as T from 'three'
import { biome } from './biomes.js'
import {
  timberGeo as beam,
  pole,
  band,
  orb,
  hoop,
  bell,
  roof,
  pennant,
  cane,
  tile,
  Batch,
  surface,
} from './geometry.js'
import { V, add, glow } from './core.js'
const pi = Math.PI
const jar = new T.LatheGeometry(
  [
    [0, 0],
    [0.2, 0],
    [0.32, 0.32],
    [0.28, 0.5],
    [0.15, 0.6],
    [0.18, 0.64],
    [0.12, 0.65],
    [0.11, 0.58],
  ].map((p) => new T.Vector2(...p)),
  12,
)
const hull = surface(12, 6, (u, v) => [
  (u - 0.5) * 1.7 * Math.pow(Math.sin(pi * v), 0.54),
  1.3 * (u - 0.5) ** 2 + 2 * (v - 0.5) ** 2,
  (v - 0.5) * 7,
])
export function district(w, t, p, yaw, n) {
  const { x, y, z } = p,
    m = w.m,
    b = t.b,
    zone = biome(z).id
  const pt = (u, h, v) => [
    x + Math.cos(yaw) * u + Math.sin(yaw) * v,
    y + h,
    z - Math.sin(yaw) * u + Math.cos(yaw) * v,
  ]
  const put = (g, a, u, h, v, s = 1, r = s, d = s, rx = 0, rz = 0) =>
    b.item(g, a, ...pt(u, h, v), s, r, d, yaw, rx, rz, a === m.fire)
  const light = (u, h, v) => w.lantern(t, ...pt(u, h, v))
  const canopy = (h, width) => {
    for (let i = 0; i < 4; i++) b.item(roof, m.roof, x, y + h, z, width, 1.1, width, yaw + (i * pi) / 2)
    for (const a of [-1, 1])
      for (const v of [-1, 1]) put(pole, m.red, a * width * 0.36, h / 2, v * width * 0.36, 0.19, h, 0.19)
    put(beam, m.dark, 0, h - 0.15, 0, width, 0.29, 0.39)
    light(1.4, h - 0.84, 1)
  }
  for (let i = 0; i < 3; i++)
    put(
      beam,
      zone === 'cinder' ? m.roof : m.rock,
      0,
      0.13 * i - 0.24,
      -i * 0.23,
      5 - i * 0.49,
      0.52,
      4.9 - i * 0.6,
    )
  for (let i = 0; i < 4; i++)
    put(jar, i % 2 ? m.red : m.brass, -1.66 + i * 0.56, 0.19, 1.42, 0.82 + i * 0.07)
  if (zone === 'loom') {
    canopy(3.48, 5.8)
    for (let i = 0; i < 7; i++)
      put(pennant, m.silk, (i - 3) * 0.62, 2.62, 1.98, 0.56, 1.25 + 0.34 * Math.sin(i), 1)
    for (let i = -4; i <= 4; i++) put(beam, m.timber, 0, 0.235, i * 0.36, 4, 0.1, 0.35)
    put(beam, m.timber, 0, 0.72, 0, 3.76, 1, 0.83)
    for (let i = -2; i <= 2; i++) put(jar, m.green, i * 0.59, 1.22, 0, 0.91)
    for (const a of [-1, 1]) put(beam, m.timber, a * 0.41, 0.44, -1, 0.08, 0.52, 2)
    put(beam, m.jade, 0, 0.54, -1, 0.77, 0.03, 1.95)
    if (n % 2) {
      for (const s of [-1, 1]) put(hoop, m.dark, 2.5, 0.67, s * 0.63, 1.3, 1.3, 1)
      put(beam, m.timber, 2.45, 0.8, 0, 1.8, 0.29, 1.28, 0, 0.28)
    }
  } else if (zone === 'kiln') {
    for (let k = 0; k < 6; k++)
      put(band, k === 4 ? m.brass : m.rock, 0, k * 0.46 + 0.42, 0, 3.7 - k * 0.35, 0.48, 3.7 - k * 0.35)
    put(pole, m.dark, 0, 4, 0, 1.17, 3.55, 1.17)
    put(band, m.brass, 0, 5.65, 0, 1.35, 0.23, 1.35)
    put(orb, m.fire, 0, 0.84, 1.51, 1.36, 1.35, 0.7)
    for (let i = 0; i < 6; i++) put(jar, m.red, -1.6, 0.27 + i * 0.57, 1, 0.91)
    t.vents.push(V(x, y + 5.7, z))
  } else if (zone === 'river') {
    for (let j = -5; j <= 5; j++) put(beam, m.timber, 0, 0.31, j * 0.65, 4, 0.22, 0.63)
    for (const s of [-1, 1]) {
      for (const v of [-3, 0, 3]) put(pole, m.dark, s * 1.85, 1, v, 0.16, 2.42, 0.16)
      for (let i = 0; i < 22; i++)
        put(
          hoop,
          m.brass,
          s * 1.85,
          1.65 - 0.43 * Math.abs(Math.sin((i * pi) / 11)),
          i * 0.27 - 3,
          0.35,
          0.23,
          0.35,
          i % 2,
          0.3,
        )
      for (let i = 0; i < 10; i++)
        put(
          cane,
          m.green,
          s * (2.5 + Math.sin(i)),
          0,
          i * 0.23,
          0.33,
          0.12 + 0.07 * Math.sin(i),
          0.33,
          0.27,
        )
    }
    canopy(3.8, 5)
  } else if (zone === 'drum') {
    canopy(6, 6)
    put(bell, m.brass, 0, 2, 0, 3.3, 3.9, 3.3)
    for (const s of [-1, 1]) {
      put(beam, m.rock, s * 2.66, 1.63, 0, 0.75, 3.7, 0.85)
      for (let k = 0; k < 6; k++)
        put(beam, m.brass, s * 2.66, 0.63 + k * 0.42, 0.45, 0.32, 0.07, 0.09, 0, k * 0.7)
      for (let k = 0; k < 15; k++) put(hoop, m.dark, s * 1.54, 5.8 - k * 0.31, 1, 0.28, 0.48, 0.33, k % 2)
    }
    if (n % 2) w.pagoda(b, x, y + 6, z, 2, 5, true)
  } else {
    for (const a of [-1, 1]) {
      put(pole, m.roof, 2 * a, 4, 0, 0.78, 9, 0.78)
      for (let k = 0; k < 8; k++) put(band, m.brass, a * 2, k + 1, 0, 0.93, 0.19, 0.93)
    }
    put(orb, m.fire, 0, 0.52, 1.61, 3.2, 0.82, 0.77)
    for (let j = -5; j <= 5; j++) put(beam, m.dark, j * 0.3, 0.57, 2, 0.13, 1.23, 0.1)
    t.vents.push(V(...pt(0, 0.82, 1.95)))
    const wheel = new T.Group(),
      wb = new Batch(wheel)
    wheel.position.set(x, y + 4, z)
    wheel.rotation.order = 'YXZ'
    wheel.rotation.y = yaw
    for (const v of [-0.6, 0.6]) wb.item(hoop, m.brass, 0, 0, v, 7, 7, 7)
    for (let i = 0; i < 16; i++) {
      const a = (i * pi) / 8
      wb.item(beam, m.dark, 1.7 * Math.cos(a), 1.7 * Math.sin(a), 0, 3.6, 0.22, 0.54, 0, 0, a)
      wb.item(beam, m.timber, 3.51 * Math.cos(a), 3.51 * Math.sin(a), 0, 0.84, 0.21, 1.55, 0, 0, a + 0.17)
    }
    wb.flush()
    t.root.add(wheel)
    t.wheels.push(wheel)
  }
  w.block(t, x, z, 1.95)
}
export function wharf(w, t, x) {
  const b = t.b,
    m = w.m
  for (const s of [-1, 1]) {
    const u = x + s * 8
    b.item(hull, m.timber, u, 0.08, 2, 1.6, 1.4, 1.54)
    b.item(pole, m.dark, u, 2, 2, 0.12, 4, 0.12)
    b.item(pennant, m.silk, u, 2.78, 2, 1.7, 2.21, 1)
    for (let i = 0; i < 15; i++)
      b.item(
        hoop,
        m.brass,
        x + s * (3.7 + i * 0.3),
        3.7 - i * 0.19 - 0.7 * Math.sin(i * 0.21),
        2,
        0.5,
        0.31,
        0.41,
        0,
        i % 2,
      )
    for (let z = -15; z <= 15; z += 6) {
      b.item(pole, m.red, x + 3.6 * s, w.height(x, z) + 1.83, z, 0.19, 3.8, 0.19)
      b.item(roof, m.roof, x, w.height(x, z) + 3.62, z, 10, 1.4, 8, (s * pi) / 2)
    }
    for (let i = -3; i <= 3; i++) b.item(beam, m.dark, x + s * 17 + i, 2, 12, 1, 5 + Math.cos(i), 0.53)
    b.item(beam, m.brass, x + s * 17, 4.3, 12, 9, 0.65, 0.87)
  }
}
export function vault(w, t, q) {
  const group = new T.Group(),
    b = new Batch(group),
    m = w.m
  group.position.copy(q.pos)
  t.root.add(group)
  for (let i = -3; i <= 3; i++) {
    if (q.gate === 0) b.item(hoop, m.jade, 0, 2.2, 0, 1.16, 1.16, 1, i * 0.4, 0, 0, true)
    else if (q.gate === 1)
      b.item(
        beam,
        i % 2 ? m.rock : m.timber,
        i * 0.38,
        1,
        1,
        0.38,
        2.2 + 0.4 * Math.sin(i),
        0.33,
        0,
        0,
        i * 0.021,
      )
    else b.item(hoop, m.green, 0, 1.02, 0, 3, 2.4, 2.5, i * 0.46, i * 0.25)
  }
  b.flush()
  const v = { ...q, group, x: q.pos.x, z: q.pos.z, r: 1.1, dead: false }
  t.gates.push(v)
  if (q.gate) t.solid.push(v)
}
