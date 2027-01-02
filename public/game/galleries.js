import { vista, scatter, skyline } from './vistas.js'
import { threshold, vergeLife } from './thresholds.js'
import * as T from 'three'
import { V, add, rng, glow, detach } from './core.js'
import { Batch, surface, timberGeo as beam, pole, band, orb, hoop, bell, pennant, roof } from './geometry.js'
import { frame } from './quarters.js'
import { gallery } from './scenery.js'
import { span, boundary, cellAt, floorAt } from './inquest.js'

// Stone courses and plaster are projected at the same texel density as a human.
const face = surface(3, 12, (u, v) => [u - 0.5, 0.5 - v, 0], 5, 1.5)
const coping = surface(
  5,
  28,
  (u, v) => [
    u - 0.5,
    0.56 * (1 - v) ** 1.6 + 0.14 * (2 * u - 1) ** 6 + 0.017 * Math.cos(56 * u * Math.PI),
    v - 0.5,
  ],
  5,
  1,
)
const garden = [1, 8],
  estate = [3, 4, 5],
  iron = [2, 6, 9]
function wall(t, m, x, y, z, a, kind, seed) {
  const p = frame(t, x, y, z, a),
    r = rng(seed),
    tall = 4.4 + r() * 3.4,
    broken = garden.includes(kind) || kind === 7
  const mat = estate.includes(kind) ? m.plaster : kind === 6 ? m.slate : m.ruin
  if (broken) {
    p(beam, m.ruin, 0, 0.13, 0, 24.25, 5.6, 1.88)
    for (let i = -2; i <= 2; i++) {
      const u = i * 4.8,
        h = 2.29 + r() * 1.23
      p(beam, m.ruin, u, 2.78, 0, 4.84, i % 2 ? 2.6 : 1.16, 1.84)
      const ax = x + u * Math.cos(a),
        az = z - u * Math.sin(a)
      if (i % 2) t.b.prop('bluff', ax, y - 1.86, az, h * 0.82, a)
      else t.b.prop(kind === 7 ? 'willow' : 'bracken', ax, y + 2.95, az, h * 0.76, a + 1.37)
    }
  } else {
    p(beam, mat, 0, tall / 2 - 1, 0, 24.1, tall + 2.4, 1.76)
    p(face, mat, 0, tall / 2, 0.9, 24, tall, 1)
    p(beam, m.ruin, 0, -0.29, 0.83, 24.2, 2.27, 0.53)
    p(coping, m.roof, 0, tall + 0.16, 0.02, 24.45, 1.37, 3.06)
    for (let i = -2; i <= 2; i++) {
      p(beam, m.dark, i * 4.65, tall / 2 - 0.41, 1, 0.29, tall + 1.34, 0.46)
      if (iron.includes(kind) && i % 2 === 0) {
        p(pole, m.brass, i * 4.65, tall / 2, 1.34, 0.38, tall + 2.25, 0.38)
        for (let j = 0; j < 3; j++) p(band, m.dark, i * 4.65, 1 + j * 2, 1.34, 0.52, 0.24, 0.52)
      }
      if (kind === 6 || kind === 0) {
        p(beam, m.dark, i * 4.65 + 1.52, 2.63, 0.94, 2.1, 2.58, 0.12)
        for (let j = -2; j <= 2; j++)
          p(pole, m.brass, i * 4.65 + 1.52 + 0.32 * j, 2.64, 1.07, 0.055, 2.59, 0.055)
      }
    }
    if (estate.includes(kind) && seed % 2)
      gallery(t, m, x, y + tall - 0.37, z, a, 6, 1 + (seed % 3), seed, 1.05, true)
    if (kind === 9)
      for (let i = -2; i <= 2; i++) p(pennant, m.silk, i * 4.65, tall - 1.61, 1.42, 1.25, 3.26, 1)
  }
}
function corner(t, w, x, z, seed, kind, layout) {
  const y = floorAt(layout, x, z),
    r = rng(seed),
    m = w.m,
    p = frame(t, x, y, z),
    b = t.b
  p(beam, m.ruin, 0, -0.31, 0, 4.78, 1.92, 4.76)
  if (iron.includes(kind) && seed % 3) {
    const h = 5 + r() * 9
    p(pole, m.slate, 0, h / 2, 0, 2.41, h, 2.41)
    for (let k = 1; k < h; k += 1.5) p(band, m.brass, 0, k, 0, 2.55, 0.27, 2.55)
    p(band, m.fire, 0, h, 0, 2.41, 0.24, 2.41, 0, 0, 0, true)
    if (kind === 2) t.vents.push(V(x, y + h, z))
  } else if (kind === 7 && seed % 2) {
    p(hoop, m.timber, 0, 3.1, 0, 5.85, 5.85, 3)
    for (let j = 0; j < 6; j++) p(beam, m.timber, 0, 3.1, 0, 5.66, 0.23, 0.36, 0, 0, (j * Math.PI) / 6)
    p(pole, m.brass, 0, 3.1, 0, 0.68, 2.29, 0.68, 0, 1.57)
  } else if ((kind === 5 || kind === 8) && seed % 3) {
    for (let i = 0; i < 4; i++) p(roof, m.roof, 0, 4.3, 0, 5.54, 1.63, 5.54, i * 1.57)
    for (const k of [-1, 1]) p(pole, m.red, k * 1.69, 2.53, 0, 0.34, 4.51, 0.34)
    p(bell, m.brass, 0, 2.59, 0, 2.3, 2.8, 2.3)
  } else {
    b.prop('lichen', x, y + 0.44, z, 1.13 + r() * 1.97, seed)
    if (seed % 5 === 0 || (garden.includes(kind) && seed % 2 === 0))
      b.prop('elder', x, y + 0.22, z, 0.63 + r() * 0.33, seed)
    else b.prop(seed % 3 ? 'willow' : 'stump', x, y + 0.46, z, 1.83, seed)
  }
}
function dress(t, layout, w, c) {
  const { kind } = layout,
    { x, y, z } = c.pos,
    b = t.b,
    m = w.m,
    r = rng(c.seed)
  const mat =
    kind === 7 ? m.paving : kind === 1 ? m.path : kind === 8 ? m.path : kind === 6 ? m.slate : m.paving
  const geo = surface(
    12,
    12,
    (u, v) => {
      const px = x + span * (u - 0.5),
        pz = z + span * (v - 0.5)
      return [px, floorAt(layout, px, pz), pz]
    },
    7.4,
    7.4,
  )
  t.ground.push(geo)
  add(t.root, geo, mat).receiveShadow = true
  if (kind === 7) {
    // Side sluices run parallel with the main walk. Keep the central road dry.
    for (const sign of [-1, 1]) {
      const runnel = surface(5, 4, (u, v) => {
        const px = x + (u - 0.5) * 20,
          pz = z + sign * 6 + (v - 0.5) * 2.91
        return [px, floorAt(layout, px, pz) + 0.096, pz]
      })
      t.ground.push(runnel)
      add(t.root, runnel, m.current)
      for (let i = -3; i <= 3; i++) {
        const px = x + i * 0.73,
          pz = z + sign * 6,
          py = floorAt(layout, px, pz)
        b.item(
          beam,
          m.timber,
          px,
          py + 0.11,
          pz,
          0.68,
          0.18,
          3.52,
          0,
          (floorAt(layout, px, pz - 1) - floorAt(layout, px, pz + 1)) * 0.5,
        )
      }
    }
  }
  for (const [j, dx, dz, a] of [
    [-layout.w, 0, -1, 0],
    [1, 1, 0, -Math.PI / 2],
    [layout.w, 0, 1, Math.PI],
    [-1, -1, 0, Math.PI / 2],
  ]) {
    const nx = x + dx * boundary,
      nz = z + dz * boundary,
      ny = floorAt(layout, nx, nz)
    const outer = !cellAt(layout, x + dx * span, z + dz * span)
    if (!outer && j < 0) continue
    const open = c.links.includes(c.id + j)
    // Alternate transitions through gardens, workshops and tenements. Keep
    // the same orientation on both sides so door supports always line up.
    const model = open ? threshold : wall
    const style =
      kind === 7 || c.id === layout.start || c.links.includes(layout.start) || c.task != null
        ? kind
        : [
            [0, 0, 3, 4, 1],
            [1, 1, 1, 8, 5],
            [2, 2, 2, 6, 9],
            [3, 3, 0, 1, 4],
            [4, 4, 5, 0, 8],
            [5, 5, 5, 8, 4],
            [6, 6, 6, 0, 2],
            [7],
            [8, 8, 5, 1, 1],
            [9, 9, 9, 0, 4],
          ][kind][c.seed % 5]
    model(t, m, nx, ny, nz, a, style, Math.floor(r() * 100000))
    if (!outer) {
      // The reverse wall face is visible from the next courtyard.
      const p = frame(t, nx, ny, nz, a + Math.PI)
      if (!open && !garden.includes(style) && style !== 7) {
        p(face, m.ruin, 0, 1.58, 0.92, 24, 5.37, 1)
        for (let k = -2; k <= 2; k++) p(beam, m.dark, k * 4.6, 1.53, 1.05, 0.32, 5.4, 0.36)
      }
    }
  }
  for (const s of [-1, 1])
    for (const n of [-1, 1]) {
      const ax = x + s * 9.65,
        az = z + n * 9.65
      corner(t, w, ax, az, Math.floor(r() * 10009), kind, layout)
      for (let i = 0; i < 6; i++) {
        const bx = ax - s * (2.65 + r() * 2.15),
          bz = az - n * (1.57 + r() * 3.81)
        b.prop(
          i === 0 ? 'lichen' : i % 2 ? 'bracken' : 'sedge',
          bx,
          floorAt(layout, bx, bz) - 0.046,
          bz,
          0.99 + r() * 1.57,
          i,
        )
      }
    }
  scatter(t, layout, w, c)
  vista(t, layout, w, c)
  vergeLife(t, layout, w, c)
  if (c.exhibit) {
    const shrine = frame(t, x, y, z)
    shrine(band, m.ruin, 0, 0.24, 0, 1.44, 0.72, 1.44)
    shrine(band, m.brass, 0, 0.61, 0, 1.52, 0.11, 1.52)
    b.prop(layout.evidence.info[3], x, y + 0.69, z, 1.09, c.seed)
    for (const s of [-1, 1]) {
      shrine(pole, m.dark, s * 0.95, 1, 0, 0.12, 2, 0.12)
      shrine(orb, m.jade, s * 0.95, 2.08, 0, 0.28, 0.34, 0.28, 0, 0, 0, true)
    }
    t.lamps.push({ pos: V(x, y + 1.8, z), color: 0x54deb4 })
  }
  if (c.cache) b.prop('teaChest', x, y, z, 1.2, 0.36)
  if (c.task != null || c.witness != null || c.id === layout.start) {
    const p = frame(t, x, y, z)
    p(pole, m.brass, 0, 0.025, 0, 1.77, 0.09, 1.77)
    p(pole, m.dark, 0, 0.09, 0, 1.57, 0.06, 1.57)
    p(hoop, m.brass, 0, 0.14, 0, 1.32, 1.32, 1, 0, Math.PI / 2)
    const kind = layout.steps[c.task]?.kind
    if (kind === 'fuse' || kind === 'key' || kind === 'ward')
      b.prop(kind === 'ward' ? 'pail' : 'teaChest', x, y + 0.12, z, 1.06, 0.17)
    if (kind === 'valve' || kind === 'bell' || kind === 'cipher') {
      for (const sign of [-1, 1]) p(pole, m.timber, sign * 0.76, 1.33, 0, 0.12, 2.68, 0.12)
      p(beam, m.red, 0, 2.61, 0, 1.81, 0.18, 0.16)
      if (kind === 'bell') p(bell, m.brass, 0, 1.52, 0, 1.11, 1.34, 1.11)
      else p(hoop, m.brass, 0, 1.61, 0, 1.33)
    }
  }
}
export function districtLight(w) {
  const root = new T.Group()
  const ring = glow(add(root, hoop, w.m.gold, 0, 1.81, 0))
  ring.scale.setScalar(1.03)
  const core = glow(add(root, orb, w.m.jade, 0, 1.81, 0))
  core.scale.setScalar(0.26)
  w.scene.add(root)
  return root
}
export function streamHalls(run, p) {
  const w = run.g.world,
    plan = run.plan,
    current = cellAt(plan, p.x, p.z)
  skyline(w, plan, p)
  if (!current || current === run.center) return
  run.center = current
  const needed = new Set()
  for (const c of plan.cells) {
    if (Math.abs(c.u - current.u) > 2 || Math.abs(c.v - current.v) > 2) continue
    needed.add(c.id)
    if (w.tiles.has(c.id)) continue
    const root = new T.Group(),
      t = { root, ground: [], lamps: [], wheels: [], motion: [], vents: [] }
    t.b = new Batch(root, w.a)
    t.b.local = true
    dress(t, plan, w, c)
    t.b.flush()
    w.scene.add(root)
    w.tiles.set(c.id, t)
  }
  for (const [id, t] of w.tiles)
    if (!needed.has(id)) {
      detach(t.root)
      t.ground.forEach((g) => g.dispose())
      w.tiles.delete(id)
    }
  w.eye = null
  w.lamps = [...w.tiles.values()].flatMap((t) => t.lamps)
  w.vents = [...w.tiles.values()].flatMap((t) => t.vents)
}
