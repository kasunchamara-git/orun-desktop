import { registerHooks } from 'node:module'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
registerHooks({
  resolve(specifier, ctx, next) {
    if (specifier === 'three')
      return {
        shortCircuit: true,
        url: new URL('../public/vendor/three.module.min.js', import.meta.url).href,
      }
    return next(specifier, ctx)
  },
})
const { Province } = await import('../public/game/road.js')
const { Journey } = await import('../public/game/progression.js')
const { World } = await import('../public/game/world.js')
const { dist } = await import('../public/game/core.js')
const T = await import('three')
const readFile = (name) => readFileSync(new URL('../public/assets/world/' + name, import.meta.url))
const a = {
  routes: JSON.parse(readFile('routes.json')),
  legend: JSON.parse(readFile('legend.json')),
  orun: readFile('orun.dat'),
  manifest: JSON.parse(readFileSync(new URL('../public/assets/manifest.json', import.meta.url))),
  props: {},
}
const pr = new Province(a),
  j = new Journey(pr),
  w = new World(new T.Scene(), a, { mat: () => new T.MeshStandardMaterial() }, pr, j)
const { plans, plan } = await import('../public/game/places.js')
assert.equal(new Set(plans).size, 100)
assert.equal(pr.hills.length, 100)
assert.equal(new Set(pr.hills.map((h) => h.x + ',' + h.z)).size, 100)
for (const hill of pr.hills) {
  const { x, z, id, height } = hill
  assert.ok(plan(id).form && plan(id).trade)
  assert.equal(pr.ridgeAt(x, z), hill)
  assert.ok(Math.abs(pr.height(x, z) - pr.sample(x, z) - height) < 0.01)
  assert.ok(pr.safe(x, z) && pr.sample(x, z, 1) > hill.radius)
}
console.log('100 site plans and 100 climbable ridges verified')
const { sideRole, storyCast } = await import('../public/game/cast.js')
assert.deepEqual(
  j.enemies.slice(0, 10).map((e) => e.model),
  storyCast,
)
for (const e of j.enemies) assert.ok(e.name && a.manifest.characters[e.model], e.model)
const sideModels = j.quests.filter((q) => q.type !== 'chest').map((q) => sideRole(q, 0))
for (const name of ['Knight', 'Nyra', 'Behemoth', 'Rhaum', 'Krovath']) {
  assert.ok(sideModels.includes(name))
  assert.ok(a.manifest.characters[name])
}
const p = j.shrines[0].clone()
const start = p.clone()
const seen = new Set()
let meters = 0
for (const q of j.enemies.slice(0, 10)) {
  const nodes = pr.path(p, q.pos)
  let stalled = 0
  for (const point of nodes) {
    while (dist(p, point) > 0.8) {
      w.stream(p)
      const v = point.clone().sub(p)
      v.y = 0
      const before = p.clone()
      w.move(p, v.normalize().multiplyScalar(0.5))
      if (dist(p, before) < 0.1) {
        assert.ok(++stalled < 5, 'Blocked near ' + p.x + ', ' + p.z)
      } else stalled = 0
      j.shrines.forEach((s, i) => {
        if (dist(p, s) < 5.5) seen.add(i)
      })
      meters += dist(p, before)
      assert.ok(meters < 16000)
    }
  }
  assert.ok(dist(p, q.pos) < 1)
  console.log('Reached', q.name, Math.round(meters), 'm')
}
console.log('Shrines along the route', Array.from(seen))
assert.ok(seen.size >= 10)
for (const pos of [...j.memories, ...j.locations, ...j.shrines, ...j.quests.map((q) => q.pos)]) {
  assert.ok(pr.safe(pos.x, pos.z))
  const route = pr.path(start, pos)
  assert.ok(route.length > 1 && dist(route.at(-1), pos) < 0.001)
}
assert.equal(w.tiles.size, 9)
console.log('Road simulation passed. Ten story goals, river crossing and map routes checked.')
const { biome, regions } = await import('../public/game/biomes.js')
const { selectEntries, RegionAssetStreamer } = await import('../public/game/streaming.js')
const { phrase } = await import('../public/game/bosses.js')
assert.deepEqual(
  [2401, 2400, 1000, -1000, -3000, -3001].map((z) => biome(z).id),
  ['loom', 'kiln', 'river', 'river', 'drum', 'cinder'],
)
assert.deepEqual(regions(999), ['river', 'kiln'])
const kits = Array.from({ length: 120 }, (_, i) => ({
  key: String(i),
  region: 'loom',
  kind: 'prop',
  x: 0,
  z: 4648 + i,
  mib: 128,
}))
assert.equal(selectEntries(kits, start, 'loom', 768).size, 6)
const streamer = new RegionAssetStreamer({ assets: { motions: {} }, sound: {}, surfaces: {} })
streamer.catalog.set('loom', kits)
streamer.catalog.set('cinder', [])
let disposed = 0
streamer.load = async () => ({
  dispose() {
    disposed++
  },
})
streamer.game.scene = { add() {} }
streamer.update(start, 1024)
await new Promise(setImmediate)
assert.equal(streamer.live.size, 3)
streamer.update(pr.point(0, -4000), 1024)
assert.equal(disposed, 3)
assert.equal(streamer.live.size, 0)
streamer.update(start, 1024)
streamer.dispose()
await new Promise(setImmediate)
assert.equal(disposed, 4)
for (const rec of j.enemies.slice(0, 10)) {
  const e = { rec, phase: 0, phrases: 0 }
  const first = phrase(e)
  e.phase = 1
  e.phrases = 0
  assert.notEqual(first, phrase(e))
}
console.log('Streaming selection, late disposal and ten phase changes passed.')

const { Passages } = await import('../public/game/passages.js')
const { doors } = await import('../public/game/mechanisms.js')
const stories = new Passages({ pr, j })
assert.equal(stories.list().length, 5)
for (const [i, site] of stories.sites.entries()) {
  w.stream(site[0])
  for (const spot of site) {
    assert(pr.safe(spot.x, spot.z))
    assert(!w.hit(spot.x, spot.z), 'Reachable objective ' + spot.x + ',' + spot.z)
    assert(dist(pr.path(start, spot).at(-1), spot) < 0.01)
  }
  assert.equal(biome(site[0].z).id, ['loom', 'kiln', 'river', 'drum', 'cinder'][i])
}
const locked = stories.sites[0][1]
const gate = doors(new T.Group(), locked, w.m)
w.stream(locked)
w.passages = { door: gate }
const player = pr.point(0, 4635),
  walk = new T.Vector3(0, 0, -8)
gate.set(0)
w.move(player, walk, true)
assert(player.z > 4631)
gate.set(0.55)
assert(!gate.blocks(0, 4631, 0.34))
gate.set(1)
assert(gate.blocks(-4.1, 4629, 0.34))
w.move(player, walk)
assert(player.z < 4627)
const old = j.data.passages
j.newGame(1)
assert.notEqual(j.data.passages, old)
assert(stories.list().every((q) => !q.done))
console.log('Five story sites, 14 objectives and the two moving gate leaves passed.')
