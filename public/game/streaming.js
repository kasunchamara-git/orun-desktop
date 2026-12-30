import { decoder, decodeMap, disposeMaps } from './assets.js'
import { regions } from './biomes.js'
import { dist } from './core.js'
import { Batch } from './geometry.js'
import { Group } from 'three'
const MB = 1048576
export function release(root) {
  const resources = new Set(),
    maps = new Set()
  root.traverse((o) => {
    if (o.geometry) resources.add(o.geometry)
    if (o.skeleton) resources.add(o.skeleton)
    if (o.isInstancedMesh) resources.add(o)
    for (const m of [].concat(o.material || [])) {
      resources.add(m)
      for (const t of Object.values(m)) if (t?.isTexture) maps.add(t)
    }
  })
  root.removeFromParent()
  resources.forEach((r) => r.dispose())
  maps.forEach(disposeMaps)
}
export function selectEntries(entries, p, active, budget) {
  const desired = new Map()
  const score = (e) => (e.region === active ? 0 : 1000) + (e.x == null ? 0 : dist(p, e))
  for (const e of [...entries].sort((a, b) => score(a) - score(b))) {
    if (e.x != null && dist(p, e) > (e.radius || 120)) continue
    const cost = e.kind === 'audio' ? 1 : e.mib
    if (!Number.isFinite(cost) || cost <= 0 || cost > budget || cost > 512) continue
    desired.set(e.key, e)
    budget -= cost
  }
  return desired
}
// Only one decoder job in flight. A late parse can never reattach an evicted kit.
export class RegionAssetStreamer {
  constructor(game) {
    this.game = game
    this.active = ''
    this.catalog = new Map()
    this.live = new Map()
    this.failed = new Set()
    this.desired = new Map()
    this.mib = 0
  }
  update(p, cap) {
    if (this.closed) return
    const ids = regions(p.z)
    if (this.cap !== cap) {
      this.cap = cap
      this.clear()
      this.last = null
    }
    const signature = ids.join()
    if (this.last && dist(this.last, p) < 12 && signature === this.signature) return
    this.last = p.clone()
    this.signature = signature
    this.active = ids[0]
    for (const id of ids)
      if (!this.catalog.has(id)) {
        this.catalog.set(id, [])
        fetch('assets/packs/' + id + '/manifest.json')
          .then((r) => r.json())
          .then((m) => {
            this.catalog.set(
              id,
              m.entries.map((e, i) => ({ ...e, region: id, key: id + '/' + i })),
            )
            this.last = null
          })
          .catch((e) => console.warn(id, e.message))
      }
    this.desired = selectEntries(
      ids.flatMap((id) => this.catalog.get(id)),
      p,
      this.active,
      cap <= 1024 ? 384 : cap <= 2048 ? 768 : 1152,
    )
    for (const [k, v] of this.live)
      if (!this.desired.has(k)) {
        v.dispose()
        this.live.delete(k)
      }
    if (this.loading && !this.desired.has(this.loading.key)) this.cancel.abort()
    this.apply()
    this.pump()
  }
  apply() {
    const g = this.game,
      tracks = {},
      motions = { ...g.assets.motions },
      sets = {}
    this.mib = 0
    for (const { entry: e, data } of this.live.values()) {
      this.mib += e.mib || 0
      if (e.region !== this.active) continue
      if (e.kind === 'surface') sets[e.slot] = data
      if (e.kind === 'audio') tracks[e.slot] = data
      if (e.kind === 'motion') motions[e.slot] = data
    }
    for (const k of new Set([...Object.keys(sets), ...Object.keys(this.sets || {})]))
      if (sets[k] !== this.sets?.[k]) g.surfaces.override(k, sets[k])
    this.sets = sets
    g.sound.regional = tracks
    const old = g.assets.regional || {}
    if ([...new Set([...Object.keys(old), ...Object.keys(motions)])].some((k) => old[k] !== motions[k])) {
      g.assets.regional = motions
      g.assets.revision = (g.assets.revision || 0) + 1
    }
  }
  async pump() {
    if (this.loading || this.closed) return
    const e = [...this.desired.values()].find((e) => !this.failed.has(e.key) && !this.live.has(e.key))
    if (!e) return
    this.loading = e
    this.cancel = new AbortController()
    const { signal } = this.cancel
    try {
      const item = await this.load(e, signal)
      if (signal.aborted || !this.desired.has(e.key)) item.dispose()
      else {
        this.live.set(e.key, { ...item, entry: e })
        if (e.kind === 'prop') this.game.scene.add(item.data)
        this.apply()
      }
    } catch (err) {
      if (!signal.aborted) {
        this.failed.add(e.key)
        console.warn(e.key, err.message)
      }
    } finally {
      this.loading = null
      this.pump()
    }
  }
  async load(e, signal) {
    const base = new URL('assets/packs/' + e.region + '/', document.baseURI)
    const address = (f) => {
      const path = new URL(f, base)
      if (!path.href.startsWith(base.href)) throw Error('Nonlocal pack entry')
      return path.href
    }
    const read = async (f) => {
      const r = await fetch(address(f), { signal })
      if (!r.ok || +r.headers.get('Content-Length') > 256 * MB)
        throw Error('Missing or oversized pack file')
      return r
    }
    if (e.kind === 'audio') return { data: address(e.file), dispose() {} }
    if (e.kind === 'surface') {
      const data = {},
        dispose = () => Object.values(data).forEach(disposeMaps)
      try {
        for (const [key, file] of Object.entries(e.maps)) {
          const r = await read(file),
            ktx = /\.ktx2$/i.test(file)
          data[key] = await decodeMap(
            ktx ? await r.arrayBuffer() : await r.blob(),
            key === 'map',
            ktx,
            this.cap,
          )
        }
        return { data, dispose }
      } catch (error) {
        dispose()
        throw error
      }
    }
    const gltf = await decoder.parseAsync(await (await read(e.file)).arrayBuffer(), base.href)
    const root = gltf.scene
    if (e.kind === 'motion') {
      const clip = gltf.animations.find((c) => c.name === e.clip) || gltf.animations[0]
      if (!clip) {
        release(root)
        throw Error('Missing animation')
      }
      return { data: { clip, scene: root }, dispose: () => release(root) }
    }
    const data = new Group(),
      b = new Batch(data)
    root.updateMatrixWorld(true)
    root.traverse((o) => {
      if (!o.isMesh) return
      for (const p of e.instances || [e]) {
        const s = p.scale || e.scale || 1
        b.item(
          o.geometry,
          o.material,
          p.x,
          this.game.world.height(p.x, p.z) + (p.lift || 0),
          p.z,
          s,
          s,
          s,
          p.yaw || 0,
          0,
          0,
          false,
          o.matrixWorld,
        )
      }
    })
    b.flush()
    return { data, dispose: () => release(data) }
  }
  clear() {
    this.cancel?.abort()
    this.desired.clear()
    for (const v of this.live.values()) v.dispose()
    this.live.clear()
    this.failed.clear()
    this.apply()
  }
  dispose() {
    this.closed = true
    this.clear()
  }
}
