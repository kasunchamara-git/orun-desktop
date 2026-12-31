import { cut, dockHeight } from './estuary.js'
import { ridges, relief } from './ridges.js'
import { V, at, dist, clamp } from './core.js'
export class Province {
  constructor(a) {
    this.data = a.routes
    this.legend = a.legend
    this.grid = new Uint8Array(a.orun)
    this.hills = ridges(this)
    this.edges = []
    this.nodes = new Map()
    const node = (row) => {
      const id = row.join(',')
      if (!this.nodes.has(id)) this.nodes.set(id, { p: at(row), links: [] })
      return this.nodes.get(id)
    }
    for (const road of this.data.roads) {
      let prev
      for (const pair of road) {
        let cur = node(pair)
        if (prev) {
          this.edges.push([prev, cur])
          prev.links.push(cur)
          cur.links.push(prev)
        }
        prev = cur
      }
    }
  }
  sample(x, z, k = 0) {
    const u = clamp(1250 + x / 4, 0, 2499.999),
      v = clamp(1250 + z / 4, 0, 2499.999)
    const i = Math.floor(u),
      j = Math.floor(v),
      r = u - i,
      s = v - j,
      b = (i + j * 2501) * 3,
      g = this.grid
    const f = (p) => (k ? g[p + 2] / 4 : (g[p] + 256 * g[p + 1]) * 0.01 - 3)
    return r + s < 1
      ? f(b) * (1 - r - s) + f(b + 3) * r + f(b + 7503) * s
      : f(b + 7506) * (r + s - 1) + f(b + 3) * (1 - s) + f(b + 7503) * (1 - r)
  }
  bridge(x) {
    return this.data.bridges.some((q) => Math.abs(x - q) < 3.8)
  }
  height(x, z) {
    const dock = dockHeight(this, x, z)
    if (dock != null) return dock
    const ridge = this.ridgeAt(x, z)
    if (ridge) return this.sample(x, z) + relief(ridge, x, z)
    return Math.abs(z) < 20 && this.bridge(x)
      ? 2.28 + 1.4 * (1 - (z * z) / 400)
      : this.sample(x, z) - cut(this, x, z)
  }
  point(x, z) {
    return V(x, this.height(x, z), z)
  }
  safe(x, z) {
    return (
      Math.max(Math.abs(x), Math.abs(z)) <= 5000 &&
      (Math.abs(z) > 19.6 || this.bridge(x) || dockHeight(this, x, z) != null)
    )
  }
  // Dijkstra with start and destination projected onto the nearest road segments.
  path(p, q) {
    const snap = (pos) => {
      let d = Infinity,
        best
      for (const [a, b] of this.edges) {
        const v = b.p.clone().sub(a.p)
        const foot = a.p.clone().addScaledVector(v, clamp(pos.clone().sub(a.p).dot(v) / v.lengthSq(), 0, 1))
        const value = dist(pos, foot)
        if (value < d) {
          d = value
          best = { foot, a, b }
        }
      }
      return best
    }
    const start = snap(p),
      end = snap(q)
    if (start.a === end.a && start.b === end.b) return [start.foot, end.foot, q.clone()]
    const open = new Set(this.nodes.values()),
      cost = new Map(),
      prev = new Map()
    for (const k of [start.a, start.b]) cost.set(k, dist(k.p, start.foot))
    while (open.size) {
      let u,
        low = Infinity
      for (const it of open)
        if (cost.get(it) < low) {
          u = it
          low = cost.get(it)
        }
      if (!u) break
      open.delete(u)
      for (const n of u.links) {
        const c = low + dist(n.p, u.p)
        if (c < (cost.get(n) ?? Infinity)) {
          cost.set(n, c)
          prev.set(n, u)
        }
      }
    }
    const score = (n) => cost.get(n) + dist(n.p, end.foot)
    let cur = score(end.a) < score(end.b) ? end.a : end.b
    let path = [end.foot, q.clone()]
    while (cur) {
      path.unshift(cur.p)
      cur = prev.get(cur)
    }
    return [start.foot, ...path]
  }
}
