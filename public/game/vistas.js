import { rng, V } from './core.js'
import { timberGeo as beam, band, pole, petal, hoop, peak, roof, pennant, bell } from './geometry.js'
import { frame, lantern } from './quarters.js'
import { floorAt, span, origin } from './inquest.js'

// Landmark courts are always approached along the spine. Place the props
// beside the onward turn. This keeps every exit and combat lane open.
export function vista(t, plan, w, c) {
  if (c.mile == null) return
  const nextId = plan.spine[c.mile + 1]
  const next = plan.cells[nextId ?? plan.spine[c.mile - 1]]
  const yaw = Math.atan2(next.pos.x - c.pos.x, next.pos.z - c.pos.z)
  const r = rng(c.seed + 329),
    m = w.m
  const hand = c.seed % 2 ? -1 : 1
  const x = c.pos.x + Math.cos(yaw) * hand * 9.1 + Math.sin(yaw) * 8.85
  const z = c.pos.z - Math.sin(yaw) * hand * 9.1 + Math.cos(yaw) * 8.85
  const y = floorAt(plan, x, z)
  const a = Math.atan2(c.pos.x - x, c.pos.z - z)
  const put = frame(t, x, y, z, a)
  const motif = c.mile === 0 || c.task != null ? plan.act : plan.kind
  // Secondary landmark visible above adjacent courts. The lowest storey is
  // embedded in the buttress and has no walkable floor behind it.
  if (c.mile === 0 || c.task === 9 || c.task === 4) {
    if ([1, 3, 7].includes(motif)) {
      const high = 13 + r() * 9
      put(peak, m.wall, 0, -4, 0, 9.4, high + 4, 8.4, 0.41)
      put(peak, m.wall, 1, -2, 0, 6.3, high + 1, 7.2, -0.43)
      if (motif === 7) t.b.prop('hemlock', x + 1.5, y + high - 1.3, z, 2.25, a)
      else {
        put(pole, m.rock, 0, high / 2, 0, 1.14, high + 2, 1.14)
        w.pagoda(t.b, x, y + high - 0.2, z, 3, 6.5, true)
      }
    } else if ([0, 2, 6, 8].includes(motif)) {
      put(beam, m.ruin, 0, 2.7, 0, 4.32, 6.21, 4.42)
      w.pagoda(t.b, x, y + 5.6, z, 4 + Math.floor(4 * r()), 7.93, true)
    } else {
      for (const side of [-1, 1]) {
        const high = 13 + r() * 8
        put(pole, m.slate, side, high * 0.5, 0, 1.86, high, 1.86)
        for (let i = 0; i < 8; i++) put(band, m.brass, side, high - i * 1.47, 0, 2.1, 0.3, 2.1)
        put(band, m.fire, side, high - 0.27, 0, 2, 0.18, 2, 0, 0, 0, true)
        t.vents.push(V(x, y + high, z))
      }
    }
  }
  // Small scenes specific to each chapter, also used between its objectives.
  const edge = frame(t, x, y + 0.02, z, a)
  switch (motif) {
    case 0: // Missing names hung up to dry.
    case 2: {
      for (const side of [-1, 1]) edge(pole, m.dark, side * 2.9, 2.55, 2.5, 0.15, 5.9, 0.15)
      edge(beam, m.timber, 0, 5.32, 2.5, 6.51, 0.16, 0.16)
      for (let j = -4; j <= 4; j++) {
        const len = 1.1 + r() * 2.47
        edge(
          pennant,
          j % 3 === 0 ? m.silk : motif === 0 ? m.shade : m.indigo,
          j * 0.62,
          5.31 - len / 2,
          2.54,
          0.57,
          len,
          0.91,
        )
      }
      lantern(edge, m, 2.82, 4.51, 2.47, 0.91)
      break
    }
    case 1: // Votive jars along a kiln shelf.
      for (let i = 0; i < 3; i++) {
        const v = 2.6 - i * 0.49
        edge(beam, m.earthen, 0, 0.2 + i * 0.46, v, 4.65, 1.15, 1)
        for (let k = -2; k <= 2; k++) {
          const px = x + Math.cos(a) * k * 0.83 + Math.sin(a) * v,
            pz = z - Math.sin(a) * k * 0.83 + Math.cos(a) * v
          t.b.prop('sherd', px, y + 0.79 + i * 0.46, pz, 0.78 + r() * 0.46, k)
        }
      }
      break
    case 3:
      edge(beam, m.ruin, 0, 0.49, 2.16, 2.19, 1.18, 2.15)
      t.b.prop('idol', x + Math.sin(a) * 2.18, y + 1.11, z + Math.cos(a) * 2.18, 1.51, a + 0.5)
      break
    case 4: // Tally frames on the pier.
      for (const s of [-1, 1]) edge(pole, m.red, s * 1.7, 1.7, 2.91, 0.21, 3.85, 0.21)
      for (let k = 0; k < 5; k++) {
        edge(beam, m.dark, 0, 1.39 + k * 0.41, 2.91, 3.46, 0.095, 0.095)
        const total = 1 + Math.floor(6 * r())
        for (let u = 0; u < total; u++)
          edge(band, m.brass, -1.39 + u * 0.29, 1.39 + k * 0.41, 2.91, 0.31, 0.17, 0.31, 0, 0, Math.PI / 2)
      }
      break
    case 5:
    case 9: // Bronze voice pipes.
      for (let i = -3; i <= 3; i++) {
        const h = 3.3 + 3.24 * r()
        edge(pole, m.brass, i * 0.57, h / 2, 2.41, 0.49, h, 0.49)
        edge(band, m.dark, i * 0.57, h - 0.45, 2.41, 0.61, 0.23, 0.61)
        edge(bell, m.brass, i * 0.57, h - 0.07, 2.41, 0.71, 0.84, 0.71, 0, Math.PI)
      }
      break
    case 6:
      for (const s of [-1, 1]) edge(pole, m.timber, s * 1.91, 3.01, 2.76, 0.51, 6.31, 0.51)
      edge(beam, m.dark, 0, 5.99, 2.76, 4.96, 0.62, 0.71)
      for (const s of [-1, 0, 1])
        for (let i = 0; i < 8; i++)
          edge(hoop, m.brass, s * 1.16, 5.59 - i * 0.47, 2.74, 0.39, 0.62, 1, i % 2 ? 1.3 : 0)
      break
    case 7:
      for (const j of [-1, 1]) edge(pole, m.red, j * 1.66, 2.1, 2.54, 0.26, 4.83, 0.26)
      for (let i = 0; i < 4; i++) edge(roof, m.roof, 0, 4.39, 2.54, 4.71, 1.27, 4.71, (i * Math.PI) / 2)
      edge(bell, m.dark, 0, 2.7, 2.54, 2.63, 3.25, 2.63)
      break
    case 8:
      for (let i = 0; i < 6; i++) {
        const v = 2.32 + (i % 2) * 0.68,
          u = ((i % 3) - 1) * 1.57
        const px = x + Math.cos(a) * u + Math.sin(a) * v,
          pz = z - Math.sin(a) * u + Math.cos(a) * v
        t.b.prop('teaChest', px, y + 0.34 + 0.74 * Math.floor(i / 3), pz, 1.14, a + 0.08 * r())
      }
  }
}

// Thin banks of windblown litter collect in the lee of the arch, overlapping
// the base of the masonry. Use the local terrain slope for the curled leaves.
export function scatter(t, plan, w, c) {
  const r = rng(c.seed + 443),
    m = w.m
  const n = plan.kind === 1 || plan.kind === 8 ? 82 : 42
  const s = c.seed % 2 ? -1 : 1
  for (let i = 0; i < n; i++) {
    const x = c.pos.x + s * (0.83 + 6.6 * r() ** 0.5),
      z = c.pos.z + (r() - 0.5) * 17
    const y = floorAt(plan, x, z)
    const l = 0.086 + r() * 0.22
    t.b.item(
      petal,
      i % 7 === 0 ? m.red : i % 3 === 0 ? m.timber : m.earthen,
      x,
      y + 0.026,
      z,
      l * 0.52,
      l * 0.46,
      l,
      r() * 6.28,
      r() * 0.14,
    )
  }
}

// Steep, layered silhouettes sit beyond collision. Parallax is kept gentle so
// the skyline stays a useful compass as the immediate courtyards stream out.
export function skyline(w, plan, p) {
  const b = w.backdrop
  b.visible = true
  b.rotation.y = plan.phase
  b.position.set(
    p.x + ((plan.w * span) / 2 + origin - p.x) * 0.031,
    p.y - 4,
    p.z + (plan.z + (plan.h * span) / 2 - p.z) * 0.031,
  )
  b.scale.set(0.71, 0.49 + 0.034 * plan.act, 0.71)
}
