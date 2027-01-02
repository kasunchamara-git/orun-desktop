import { caseScript, evidence } from './evidence.js'
import { V, rng } from './core.js'

// Stable, save-compatible layout. Work in a separate X band so combat and world
// effects can use the same coordinate system and still inherit the site's season.
export const span = 24,
  boundary = span / 2,
  aperture = 3.35,
  origin = 12000
export const actOf = (id) => 9 - Math.floor(id / 10)
export const row = (chapter) => Array.from({ length: 10 }, (_, i) => (9 - chapter) * 10 + i)
export const quota = 8
export function pending(d) {
  if (!d.longRoad || d.chapter >= 10) return []
  const ids = row(d.chapter).filter((id) => d.testimony[id] == null)
  return ids.length > 10 - quota ? ids : []
}
export const charters = [
  ['The gaoler’s road', 'Free the witnesses and escort them past the watch.'],
  ['Orchard of ash', 'Cleanse the burnt groves. Read the wind bells and find the names beneath the ash.'],
  ['The copper mint', 'Overload the furnaces and recover the counterfeit dies.'],
  ['A fever ward', 'Protect the doctors. Carry the remedies through the siege.'],
  ['The collector’s estate', 'Break the family seals and defeat the collector’s guard.'],
  ['House of echoes', 'Copy the pattern recorded on each set of singing stones.'],
  ['Prison of salt', 'Steal the orders and release the condemned.'],
  ['The broken conduit', 'Repair the channel locks while the river watch is absent.'],
  ['Pilgrim’s debt', 'Trace the missing pilgrims and escort the last survivor.'],
  ['Hall of banners', 'Defeat the oathkeepers and burn the levy rolls.'],
]
const scripts = [
  'key guard escort ambush ward key escort guard rescue',
  'bell trace cipher ambush ward trace cipher bell guard',
  'guard valve ambush key fuse valve guard fuse ambush',
  'rescue ward escort ambush trace ward escort guard rescue',
  'key ambush cipher guard fuse key ambush cipher guard',
  'trace cipher bell cipher ward guard bell cipher ambush',
  'fuse rescue escort guard key ambush rescue escort guard',
  'valve fuse trace guard valve ward cipher valve ambush',
  'trace guard rescue key trace ward ambush escort guard',
  'guard ambush fuse key guard cipher ambush fuse guard',
]
export const work = {
  guard: 'Defeat the oathkeeper',
  ambush: 'Break the watch',
  trace: 'Read the ink with Mind’s Eye',
  key: 'Take the brass key',
  rescue: 'Free the prisoner',
  valve: 'Balance the channels',
  cipher: 'Match the chime',
  ward: 'Open the medicine store',
  escort: 'Lead the witness',
  fuse: 'Burn the debt rolls with Flaming Mane',
  bell: 'Ring the wind bell',
  seal: 'Recover testimony',
}
const formations = [
  ['swift', 'Nila', 'Pale sleeve', 0],
  ['heavy', 'Knight', 'Iron watch', 2],
  ['swift', 'Nyra', 'Black feather', 1, true],
  ['beast', 'Krovath', 'Grave hound', 0],
  ['elite', 'Dara', 'Old oathkeeper', 3],
  ['elite', 'Irav', 'Brass cantor', 0],
  ['beast', 'Behemoth', 'Kiln eater', 0],
  ['swift', 'Nyra', 'Second shadow', 1],
]
export function floorAt(layout, x, z) {
  const dx = x - origin,
    dz = z - layout.z
  return (
    76 +
    layout.relief * (Math.sin(dx * 0.034 + layout.phase) * 3.8 + Math.cos(dz * 0.031) * 4.35) +
    layout.grade * dz
  )
}
export function cellAt(layout, x, z) {
  const u = Math.round((x - origin) / span),
    v = Math.round((z - layout.z) / span)
  if (u < 0 || v < 0 || u >= layout.w || v >= layout.h) return null
  return layout.cells[v * layout.w + u]
}
export function blocked(layout, x, z, pad = 0.34) {
  const c = cellAt(layout, x, z)
  if (!c) return true
  const u = x - c.pos.x,
    v = z - c.pos.z,
    a = Math.abs(u),
    b = Math.abs(v)
  const limit = boundary - pad
  if (a > limit - 1.15 && (!c.links.includes(c.id + Math.sign(u)) || b > aperture - pad)) return true
  if (b > limit - 1.15 && (!c.links.includes(c.id + layout.w * Math.sign(v)) || a > aperture - pad))
    return true
  // The four corners carry columns, gardens or machinery. All exits stay 6.7m wide.
  return a > 7.43 - pad && b > 7.43 - pad
}
function tree(layout, r) {
  const { w, h, cells } = layout
  const stack = [layout.start],
    done = new Set(stack)
  while (stack.length) {
    const current = stack.at(-1),
      c = cells[current]
    const adjacent = [
      c.u > 0 ? current - 1 : -1,
      c.u < w - 1 ? current + 1 : -1,
      c.v > 0 ? current - w : -1,
      c.v < h - 1 ? current + w : -1,
    ].filter((i) => i >= 0 && !done.has(i))
    if (!adjacent.length) {
      stack.pop()
      continue
    }
    const next = adjacent[Math.floor(r() * adjacent.length)]
    c.links.push(next)
    cells[next].links.push(current)
    done.add(next)
    stack.push(next)
  }
}
export function pathTo(layout, from, to) {
  if (from === to) return [from]
  const prev = new Map([[from, -1]]),
    queue = [from]
  for (const i of queue) {
    for (const n of layout.cells[i].links) {
      if (prev.has(n)) continue
      prev.set(n, i)
      if (n === to) {
        const ids = []
        for (let k = n; k !== -1; k = prev.get(k)) ids.push(k)
        return ids.reverse()
      }
      queue.push(n)
    }
  }
  return []
}

export function districtPlan(id, z) {
  const act = actOf(id),
    kind = ((id % 10) + 3 * act + 5) % 10,
    r = rng(id * 77891 + 40019)
  const w = [10, 12, 9, 11, 10, 8, 13, 9, 11, 10][kind],
    h = Math.ceil((104 + act * 1.75) / w)
  const layout = {
    id,
    act,
    kind,
    w,
    h,
    z: z - (h - 1) * 12,
    phase: r() * 6.28,
    relief: 0.51 + r() * 0.47,
    grade: kind === 6 ? -0.053 : kind === 2 ? 0.039 : 0,
    cells: [],
    start: w * (h - 1) + Math.floor(w / 2),
    foes: [],
    steps: [],
  }
  for (let i = 0; i < w * h; i++) {
    const u = i % w,
      v = Math.floor(i / w),
      x = origin + u * span,
      cz = layout.z + v * span
    layout.cells.push({
      u,
      v,
      id: i,
      pos: V(x, floorAt(layout, x, cz), cz),
      links: [],
      seed: Math.floor(r() * 1e8),
    })
  }
  tree(layout, r)
  // Prefer the longest natural path. Keep all objectives on its spine.
  // Optional loops link the caches on the side paths.
  let spine = []
  for (const c of layout.cells)
    if (c.links.length === 1) {
      const line = pathTo(layout, layout.start, c.id)
      if (line.length > spine.length) spine = line
    }
  const script = caseScript(scripts, act, kind)
  layout.spine = spine
  spine.forEach((id, i) => (layout.cells[id].mile = i))
  const routeIndex = new Map(spine.map((i, k) => [i, k]))
  function patrol(cell, count, rank = false) {
    const ids = []
    for (let k = 0; k < count; k++) {
      const v =
        k === 0 && rank ? 4 + (id % 2) : k % 2 ? (r() < 0.46 ? 2 : 7) : [0, 1, 3, 6][Math.floor(r() * 4)]
      const [type, model, name, weapon, archer] = formations[v]
      const i = layout.foes.length
      const p = cell.pos.clone().add(V(Math.cos(k * 2.09) * 3, 0, Math.sin(k * 2.09) * 3))
      p.y = floorAt(layout, p.x, p.z)
      ids.push(i)
      layout.foes.push({
        id: 15000 + id * 500 + i,
        idx: i,
        caseId: id,
        style: kind,
        room: cell.id,
        pos: p,
        model,
        type,
        name,
        weapon,
        archer: !!archer,
        rank: k === 0 && rank,
      })
    }
    return ids
  }
  for (const [k, kind] of script.entries()) {
    const j = Math.round(((k + 1) * (spine.length - 1)) / script.length)
    const room = spine[j],
      cell = layout.cells[room],
      required = kind === 'guard' || kind === 'ambush' || kind === 'seal'
    const guards = required
      ? patrol(cell, kind === 'ambush' ? 3 : kind === 'seal' ? 2 : 1, kind !== 'ambush')
      : []
    const tones = Array.from({ length: 3 + (k % 3) }, () => Math.floor(r() * 3))
    const step = { room, kind, guards, tones, offset: j, escort: kind === 'escort' ? spine[j - 3] : null }
    cell.task = k
    if (step.escort != null) layout.cells[step.escort].witness = k
    layout.steps.push(step)
  }
  for (let i = 3; i < spine.length - 2; i += 3 + Math.floor(r() * 3)) {
    const c = layout.cells[spine[i]]
    if (c.task == null && c.witness == null) patrol(c, 1 + (r() > 0.38 ? 1 : 0))
  }
  evidence(layout)
  // Side rooms pay for detours. Close loops only on side branches so a shortcut
  // never places a closed encounter between a witness and a safe checkpoint.
  for (const c of layout.cells) {
    if (routeIndex.has(c.id)) continue
    if (c.links.length === 1) {
      c.cache = !c.exhibit
      if (r() < 0.38) patrol(c, 1, true)
    }
    if (
      !c.exhibit &&
      c.u < w - 1 &&
      !layout.cells[c.id + 1].exhibit &&
      !routeIndex.has(c.id + 1) &&
      !c.links.includes(c.id + 1) &&
      r() < 0.23
    ) {
      c.links.push(c.id + 1)
      layout.cells[c.id + 1].links.push(c.id)
    }
  }
  return layout
}
export const newRecord = () => ({ step: 0, killed: [], seen: [], loot: [], rest: null, escort: false })
export const elapsed = (seconds) =>
  Math.floor(seconds / 3600) + 'h ' + String(Math.floor(seconds / 60) % 60).padStart(2, '0') + 'm'
