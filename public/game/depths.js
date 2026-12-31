// Rainworks survey. A cell is six metres. North is decreasing Z, as on the surface.
import { V, clamp, dist } from './core.js'
export const step = 6
export const rooms = [
  ['Chainwell', 0, 0, 0, 'The market hoist carries empty buckets down.'],
  ['Copper Furnace', -9, -9, 1, 'Warm air rises through the kiln chimneys.'],
  ['Sunken Archive', 9, 0, 2, 'A ledger names each family that surrendered a well.'],
  ['Choir of Bronze', 9, -9, 3, 'The bells once warned the workers below of a flood.'],
  ['Crown Engine', 0, -18, 4, 'Three missing measures of rain will unlock the regulator.'],
  ['Salt Teeth', -9, 0, null, 'A white tide mark climbs the abandoned workings.'],
  ['The Confluence', 0, -9, null, 'The three red lines carried the stolen water uphill.'],
  ['Starcap Grotto', -9, -18, null, 'Pale caps mark the last seep of water in the garden.'],
  ['Hall of Roots', 9, -18, null, 'The trees around the drum towers drink from this vault.'],
].map(([name, i, j, lift, lore], id) => ({ id, name, i, j, lift, lore, x: i * step, z: j * step }))
export const links = [
  [0, 6],
  [0, 5],
  [0, 2],
  [5, 1],
  [2, 3],
  [1, 6],
  [3, 6],
  [1, 7],
  [3, 8],
  [7, 4],
  [8, 4],
  [6, 4],
]
export const sides = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
]
const key = (i, j) => i + 100 * j
export const floorY = (z) => -44 - 5 * clamp((-z - 15) / 24, 0, 1) - 6 * clamp((-z - 69) / 24, 0, 1)
export function below(x, z) {
  return V(x, floorY(z), z)
}
export const cellAt = (x, z) => cells.get(key(Math.round(x / step), Math.round(z / step)))
export const cells = new Map()
function insert(i, j, room = null) {
  if (!cells.has(key(i, j))) cells.set(key(i, j), { i, j, x: i * step, z: j * step, room })
}
for (const r of rooms)
  for (let u = -2; u <= 2; u++)
    for (let v = -2; v <= 2; v++) {
      if (r.id % 3 !== 1 && Math.abs(u) + Math.abs(v) === 4) continue
      insert(r.i + u, r.j + v, r)
    }
for (const [a, b] of links) {
  const s = rooms[a],
    e = rooms[b]
  for (let k = 1; k < 9; k++) insert(s.i + k * Math.sign(e.i - s.i), s.j + k * Math.sign(e.j - s.j))
}
for (const c of cells.values()) {
  c.next = sides.map(([di, dj]) => cells.get(key(c.i + di, c.j + dj)))
}
export const mechanisms = [5, 7, 8, 4].map((id, n) => {
  const room = rooms[id]
  return {
    room,
    pos: below(room.x, room.z - 8.5),
    n,
    name: ['Brine valve', 'Spring valve', 'Root valve', 'Crown regulator'][n],
  }
})
export const lifts = rooms
  .filter((r) => r.lift != null)
  .map((r) => ({ id: r.lift, pos: below(r.x, r.z + 10.5) }))
export function blocked(x, z, r = 0.34) {
  const c = cellAt(x, z)
  if (!c || Math.abs(x) > 70 || z > 16 || z < -124) return true
  for (const s of [-1, 1])
    for (const k of [-1, 1]) if (!cellAt(x + s * (r + 0.43), z + k * (r + 0.43))) return true
  if (c.room) {
    const dx = Math.abs(x - c.room.x),
      dz = Math.abs(z - c.room.z)
    if (c.room.id === 4 && Math.abs(dx - 4.65) < 2.08 + r && Math.abs(dz - 4.65) < 0.25 + r) return true
    if (c.room.id !== 1 && c.room.id !== 3 && Math.hypot(dx - 4.65, dz - 4.65) < r + 0.84) return true
    if (Math.hypot(dx - 8, dz - 8) < 1.35 + r || (dx > 11.4 - r && dz > 4 - r)) return true
  }
  return false
}

// A wheel or pillar can intersect a segment even if both cell centres are clear.
function clearSpan(from, to) {
  const n = Math.ceil(dist(from, to) / 0.22)
  for (let i = 1; i <= n; i++) {
    const u = i / n
    if (blocked(from.x + (to.x - from.x) * u, from.z + (to.z - from.z) * u)) return false
  }
  return true
}
const walkable = new Map()
for (const cell of cells.values())
  walkable.set(
    cell,
    cell.next.filter((n) => n && clearSpan(cell, n)),
  )

// Keep the compass pointing along the next walkable stretch, including at bends.
export function directions(p, target) {
  const start = cellAt(p.x, p.z),
    end = cellAt(target.x, target.z)
  if (!start || !end) return []
  const queue = [start, ...start.next.filter(Boolean)].filter((c) => clearSpan(p, c))
  const prev = new Map(queue.map((c) => [c, null]))
  for (const c of queue) {
    if (c === end) break
    for (const n of walkable.get(c))
      if (!prev.has(n)) {
        prev.set(n, c)
        queue.push(n)
      }
  }
  if (!prev.has(end)) return []
  const route = []
  for (let c = end; c; c = prev.get(c)) route.unshift(below(c.x, c.z))
  route.push(target.clone())
  // At oblique approaches to a doorway guide the player back to the centre.
  while (route.length > 1 && dist(p, route[0]) < 1.8) route.shift()
  return route
}
