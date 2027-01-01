import { nearbySet } from './covenants.js'
import { inPass } from './hollow.js'
import { foliage, pine } from './canopy.js'
import * as T from 'three'
import { rng, V } from './core.js'
import { timberGeo as beam, pole, hoop, band } from './geometry.js'
import { cut, shore } from './estuary.js'
import { house, keep, firstStreet, frame } from './quarters.js'
import { plan } from './places.js'
import { biome } from './biomes.js'

const rock = new T.DodecahedronGeometry(0.55, 0)
const bark = new T.CylinderGeometry(0.16, 0.65, 1, 7)
// A single clump is a fan of crooked leaves with lighter tips. Multiple
// rotations of this one mesh also form the stubble and reed strips.
function blades() {
  const p = [],
    uv = [],
    r = rng(883)
  for (let i = 0; i < 22; i++) {
    const a = r() * Math.PI * 2,
      x = r() - 0.5,
      z = r() - 0.5,
      h = 0.33 + r() * 0.67
    p.push(
      x,
      0,
      z,
      x + Math.sin(a) * 0.046,
      0,
      z + Math.cos(a) * 0.046,
      x + Math.cos(a) * 0.26,
      h,
      z - Math.sin(a) * 0.26,
    )
    uv.push(0, 0, 1, 0, 0.5, 1)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.computeVertexNormals()
  g.userData.range = 42
  return g
}
const grass = blades()
function tree(w, t, x, z, h, r, zone) {
  const m = w.m,
    y = w.height(x, z),
    b = t.b,
    needles = zone === 'drum' || zone === 'cinder' || r() < 0.17
  if ((z > 4560 && z < 4655 && Math.abs(x) < 16) || (Math.sin(x * 3.2 + z * 3.8) > 0.74 && h > 7)) {
    const fir = needles && h > 8.5 && Math.sin(x + z) > 0.12
    b.prop(
      fir ? 'hemlock' : needles ? 'pine' : 'tree',
      x,
      y - 0.15,
      z,
      h / (fir ? 10 : needles ? 3.6 : 4.36),
      z,
    )
    if (h > 6) t.solid.push({ x, z, r: 0.022 * h })
    t.trees++
    return
  }
  const leaf =
    zone === 'kiln' || zone === 'cinder' || (zone === 'loom' && Math.sin(x * 0.039 + z * 0.02) > 0.69)
      ? m.maple
      : m.canopy
  b.item(bark, m.dark, x, y + 0.31 * h, z, 0.079 * h, h * 0.82, 0.076 * h, r() * 6, 0.12)
  if (needles) b.item(pine, m.pine, x, y + h * 0.66, z, h * 0.75, h * 0.88, h * 0.75, r() * 6)
  else {
    for (let j = 0; j < 4; j++) {
      const a = j * 2.4 + x,
        d = j === 3 ? 0 : 0.18 * h,
        dx = Math.cos(a) * d,
        dz = -Math.sin(a) * d
      if (j !== 3)
        b.item(
          bark,
          m.dark,
          x + dx * 0.52,
          y + h * (0.46 + 0.064 * j),
          z + dz * 0.51,
          0.035 * h,
          0.34 * h,
          0.035 * h,
          a,
          0,
          -0.78,
        )
      b.item(
        foliage,
        j % 2 ? leaf : m.canopy,
        x + dx,
        y + h * (0.6 + j * 0.09),
        z + dz,
        h * 0.71,
        h * 0.73,
        h * 0.71,
        a,
      )
    }
  }
  if (h > 6) t.solid.push({ x, z, r: 0.022 * h })
  t.trees++
}

function paddies(w, t, x, z, r) {
  const { m } = w,
    b = t.b
  t.fields++
  for (let k = -2; k <= 2; k++) {
    const u = x + 2.12 * k
    for (let j = -2; j <= 2; j++) {
      const v = z + j * 2.06,
        y = w.height(u, v)
      b.item(beam, m.soil, u, y - 0.26, v, 1.83, 0.73, 2.09)
      if (w.state.data.valves.includes(3))
        b.item(beam, m.irrigation, u + 1.05, y + 0.02, v, 0.31, 0.091, 2.081)
      for (let n = -1; n <= 1; n++) {
        const px = u + n * 0.59
        b.item(grass, k % 2 ? m.rice : m.straw, px, y + 0.08, v, 0.71, 0.63 + r() * 0.33, 2.2, 0.08)
      }
    }
  }
  for (let side of [-1, 1]) {
    for (let k = -2; k <= 2; k++) {
      const u = x + k * 2.21,
        v = z + 5.56 * side,
        y = w.height(u, v)
      b.item(pole, m.timber, u, y + 0.45, v, 0.108, 1.19, 0.108)
      for (let j = 0; j < 2; j++) b.item(beam, m.dark, u, y + 0.31 + 0.43 * j, v, 2.26, 0.08, 0.071)
    }
  }
  const put = frame(t, x, w.height(x, z), z)
  for (let s of [-1, 1]) put(pole, m.dark, s * 1.54, 1.37, -4.89, 0.13, 3.11, 0.13)
  put(beam, m.timber, 0, 2.68, -4.89, 3.86, 0.1, 0.12)
  for (let i = -3; i <= 3; i++) {
    put(bark, m.straw, i * 0.4, 2.18, -4.89, 0.32, 1.08, 0.39)
    put(band, m.dark, i * 0.4, 2.54, -4.89, 0.21, 0.07, 0.18)
  }
}

export function plotDistricts(w) {
  const pr = w.province,
    lots = new Map(),
    busy = new Map()
  const protect = [
    ...w.seeds,
    ...w.state.quests.map((q) => q.clue).filter(Boolean),
    ...w.state.enemies.map((e) => e.pos),
    ...w.state.locations,
    ...pr.data.contacts.map(([x, z]) => ({ x, z })),
    ...w.shafts.map((s) => s.pos),
  ]
  const key = (x, z) => Math.floor(x / 80) * 1000 + Math.floor(z / 80)
  const add = (x, z, r, type, n, yaw = 0, floors = 1, force = false) => {
    if (
      !force &&
      (inPass(x, z) ||
        nearbySet(x, z, r) ||
        Math.abs(z) < 21 + r ||
        pr.sample(x, z, 1) < r + 3.46 ||
        pr.ridgeAt(x, z) ||
        cut(pr, x, z) ||
        (Math.abs(x) < 25 + r && z > 4573 && z < 4660) ||
        protect.some((p) => Math.abs(p.x - x) < r + 6 && Math.hypot(p.x - x, p.z - z) < r + 4))
    )
      return
    // Avoid a hovering foundation or a farm growing up the side of a cliff.
    if (!force) {
      const y = pr.height(x, z)
      for (const dx of [-0.69, 0.69])
        for (const dz of [-0.69, 0.69]) {
          const u = x + r * dx,
            v = z + r * dz
          if (
            pr.ridgeAt(u, v) ||
            Math.abs(pr.height(u, v) - y) > (type === 'keep' ? 2.86 : type === 'farm' ? 1.6 : 1.43) ||
            cut(pr, u, v) > 0.21
          )
            return
        }
    }
    const id = key(x, z),
      near = busy.get(id) || []
    if (near.some((o) => Math.hypot(x - o.x, z - o.z) < r + o.r + 0.7)) return
    const plot = { x, z, r, type, n, yaw, floors }
    if (!lots.has(id)) lots.set(id, [])
    lots.get(id).push(plot)
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) {
        const key = id + i * 1000 + j
        if (!busy.has(key)) busy.set(key, [])
        busy.get(key).push(plot)
      }
    return true
  }
  // Bespoke skyline over the last diversion, and wet farms west of Loom.
  add(95, -4670, 12, 'keep', 4, 0, 5, true)
  for (let i = 0; i < 3; i++) add(-20 - i * 16, 4620, 7, 'farm', i, 0, 1, true)
  for (const [id, p] of w.state.locations.entries()) {
    const shape = plan(id),
      r = rng(shape.seed),
      military = ['citadel', 'abbey', 'gate', 'spire', 'wheel'].includes(shape.form)
    for (let i = 0; i < 12; i++) {
      const a = i * 2.4 + shape.layout
      if (
        (military || id % 7 === 3) &&
        add(p.x + Math.sin(a) * 41, p.z + Math.cos(a) * 41, 12, 'keep', id, 0, 3 + (id % 3))
      )
        break
    }
    for (let i = 0; i < 18; i++) {
      const yaw = i * 2.4 + shape.layout,
        d = 21 + r() * 19
      add(
        p.x + Math.sin(yaw) * d,
        p.z + Math.cos(yaw) * d,
        5,
        'house',
        i + id,
        yaw + Math.PI,
        1 + Math.floor(r() * (military ? 3 : 2)),
      )
    }
  }
  for (const { pos, heading, n, main } of w.state.posts) {
    const zone = biome(pos.z).id
    const field = zone === 'loom' || zone === 'river'
    const mode = Math.sin(pos.x * 0.013 + pos.z * 0.023) + 0.7 * Math.sin(pos.x * 0.006 - pos.z * 0.014)
    const sign = n % 2 ? -1 : 1
    if (mode > 0.31 || (main && n % 9 === 2)) {
      const d = sign * (14 + (n % 3) * 2)
      add(
        pos.x + d * Math.cos(heading),
        pos.z - d * Math.sin(heading),
        5,
        'house',
        n,
        heading - (sign * Math.PI) / 2,
        1 + (n % 3),
      )
    } else if (field && mode > -0.88) {
      for (let i = 0; i < 2; i++) {
        const d = sign * (14 + i * 16)
        add(pos.x + d * Math.cos(heading), pos.z - d * Math.sin(heading), 7, 'farm', n)
      }
    }
  }
  return { lots, busy, key, protect }
}

function landing(w, t, p) {
  const { x, y, z } = p,
    m = w.m,
    put = frame(t, x, y, z)
  for (let j = 0; j < 3; j++)
    put(band, j === 2 ? m.roof : m.rock, 0, -0.12 + j * 0.091, 0, 2.51 - j * 0.18, 0.17, 2.51 - j * 0.18)
  for (const s of [-1, 1]) {
    put(pole, m.dark, s * 0.99, 1.49, -0.74, 0.16, 3.3, 0.16)
    put(pole, m.brass, s * 0.59, 1.62, -0.77, 0.046, 2.91, 0.046)
  }
  put(beam, m.dark, 0, 3.12, -0.74, 2.64, 0.26, 0.33)
  put(hoop, m.brass, 0, 1.72, -0.73, 2.15, 2.15, 0.9)
  put(hoop, m.brass, 0, 1.72, -0.7, 1.56, 1.56, 0.68)
  for (const s of [-1, 1]) put(beam, m.jade, s * 0.155, 1.52, -0.62, 0.5, 0.049, 0.076, 0, 0, s * 0.79, true)
  t.lamps.push({ pos: V(x, y + 1.4, z), color: 0x479887 })
}

export function landscape(w, t, x0, z0, within) {
  const { lots, busy, key, protect } = w.plots,
    m = w.m,
    pr = w.province
  const id = key(x0, z0),
    near = busy.get(id) || [],
    zone = biome(z0 + 40).id
  const r = rng(5231 + Math.imul(x0, 12497) + Math.imul(z0, 5273))
  Object.assign(t, { trees: 0, fields: 0, waterways: 0 })
  firstStreet(w, t, within)
  for (const { pos } of w.shafts) if (within(pos.x, pos.z)) landing(w, t, pos)
  shore(w, t, x0, z0, grass, rock)
  for (const { x, z, type, n, yaw, floors } of lots.get(id) || []) {
    if (type === 'keep') keep(w, t, x, z, floors, n)
    else if (type === 'house') house(w, t, x, z, yaw, n, floors, n % 4 === 1, 0.94)
    else paddies(w, t, x, z, r)
  }
  const reserved = protect.filter((p) => Math.abs(p.x - x0 - 40) < 56 && Math.abs(p.z - z0 - 40) < 56)
  // Grove boundaries vary over several tiles. Only the sampling grid is tile-local.
  for (let i = 0; i < 400; i++) {
    const x = x0 + 4 * ((i % 20) + r()),
      z = z0 + 4 * (Math.floor(i / 20) + r()),
      d = pr.sample(x, z, 1)
    if (
      inPass(x, z) ||
      nearbySet(x, z) ||
      d < 5.7 ||
      Math.abs(z) < 20.5 ||
      (Math.abs(z) < 27 && pr.data.bridges.some((a) => Math.abs(a - x) < 27)) ||
      pr.ridgeAt(x, z) ||
      cut(pr, x, z) > 0.18 ||
      (Math.abs(x) < 15 && z > 4572 && z < 4659) ||
      near.some((a) => Math.abs(a.x - x) < a.r + 1 && Math.abs(a.z - z) < a.r + 1) ||
      reserved.some((a) => Math.abs(a.x - x) < 3.7 && Math.abs(a.z - z) < 3.7)
    )
      continue
    const y = pr.sample(x, z),
      forest = 0.43 + 0.22 * Math.sin(0.057 * x + 0.02 * z) + 0.19 * Math.cos(z * 0.071 - x * 0.014)
    const plants = r()
    if (d > 6 && plants < forest && (d > 18 || r() < 0.5)) {
      tree(w, t, x, z, 5 + r() * 8, r, zone)
    } else if (d > 19 && plants > 0.948) {
      const h = 1.4 + r() * (zone === 'kiln' || zone === 'cinder' ? 10 : 4)
      t.b.item(rock, m.wall, x, y + h * 0.21, z, h * 0.86, h, h * 0.76, r() * 6)
      t.solid.push({ x, z, r: 0.34 * h })
    } else if (plants > 0.87) t.b.item(rock, m.rock, x, y - 0.13, z, 1 + r(), r() + 0.43, 1.56, r() * 6)
    t.b.item(grass, m.rice, x, y - 0.094, z, 1 + r() * 1.6, 0.45 + r() * 0.56, 1.8, i)
    if ((zone === 'river' || zone === 'loom') && plants > 0.76 && plants < 0.798 && d > 9) {
      for (let k = 0; k < 5; k++) {
        const px = x + Math.sin(i + 2.4 * k),
          pz = z + Math.cos(i + 2.4 * k)
        w.bamboo(t, px, w.height(px, pz), pz, 0.73 + k * 0.069, k + i)
      }
    }
    if (plants < 0.057 && d > 8) t.b.prop(i % 2 ? 'shrub' : 'fern', x, y - 0.12, z, 1.6 + r(), i)
  }
  if (Math.abs(x0) <= 80 && z0 >= 4560 && z0 <= 4640) {
    for (const sign of [-1, 1]) {
      if (within(sign * 4.93, 4634.8)) tree(w, t, sign * 4.93, 4634.8, 8.7, r, 'kiln')
      if (within(sign * 4.68, 4621.8)) tree(w, t, sign * 4.68, 4621.8, 9, r, 'loom')
      for (let i = 0; i < 36; i++) {
        const x = sign * (3.99 + r()),
          z = 4649 - r() * 29
        if (!within(x, z) || (sign < 0 && z > 4641 && z < 4645)) continue
        t.b.item(grass, m.rice, x, w.height(x, z) - 0.02, z, 0.78, 0.31 + r() * 0.42, 1, i)
      }
    }
  }
}
