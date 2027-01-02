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

// A single walk surface underpins the drawn rooms, navigation and actor collision.
const { rooms, links, mechanisms, lifts, blocked, below, floorY, directions, cells } =
  await import('../public/game/depths.js')
assert.equal(rooms.length, 9)
assert.equal(links.length, 12)
assert.equal(lifts.length, w.shafts.length)
assert.equal(mechanisms.length, 4)
assert.equal(floorY(0) - floorY(-108), 11)
assert.ok(blocked(12, -28) && blocked(-8, -8))
w.under = { active: true, hit: blocked, height: (_, z) => floorY(z) }
for (const [a, b] of links) {
  for (const [start, end] of [
    [rooms[a], rooms[b]],
    [rooms[b], rooms[a]],
  ]) {
    const point = below(start.x, start.z)
    const dx = (end.x - start.x) / 108,
      dz = (end.z - start.z) / 108
    for (let k = 0; k < 108; k++) {
      const prev = point.y
      w.move(point, new T.Vector3(dx, 0, dz))
      assert(Math.abs(prev - point.y) < 0.15)
    }
    assert(dist(point, end) < 0.01, 'Blocked passage to ' + end.name)
  }
}
for (const a of [...lifts, ...mechanisms])
  for (const b of [...lifts, ...mechanisms]) {
    const point = a.pos.clone()
    for (const target of directions(point, b.pos)) {
      const delta = target.clone().sub(point)
      delta.y = 0
      w.move(point, delta)
    }
    assert(dist(point, b.pos) < 0.01, 'Guided walk to ' + (b.name || b.id))
  }
w.under = null
for (const s of w.shafts) {
  w.stream(s.pos)
  assert(!w.hit(s.pos.x, s.pos.z), 'Lift blocked at ' + s.name)
}
const plots = Array.from(w.plots.lots.values()).flat()
for (const type of ['keep', 'farm', 'house']) assert(plots.filter((p) => p.type === type).length > 30)
const { channels, bend } = await import('../public/game/estuary.js')
for (const base of channels) {
  const z = bend(0, base)
  w.stream(pr.point(0, z))
  assert([...w.tiles.values()].some((t) => t.waterways > 0))
}
w.stream(start)
const tiles = [...w.tiles.values()]
assert(tiles.reduce((n, t) => n + t.trees, 0) > 90)
assert(tiles.some((t) => t.fields > 0))
assert(!w.hit(5.1, 4641), 'Market chest is clear of new stalls')
assert(w.hit(-9, 4643), 'A market wall cannot be walked through')
assert(w.hit(-14, 4598), 'Castle plinth blocks movement')
console.log(
  'Rainworks',
  cells.size,
  'floor cells, 24 corridor walks, 81 guided walks, all lifts and waterways verified',
)

for (const a of pr.data.bridges)
  for (const side of [-1, 1])
    for (const sign of [-1, 1]) {
      const x = a + sign * (15 + (side === sign ? 5 : 0)) + 3
      const landing = pr.point(x, side * 21)
      w.stream(landing)
      w.move(landing, new T.Vector3(0, 0, -7 * side))
      assert(
        Math.abs(landing.z - 14 * side) < 0.05 && Math.abs(landing.y - 1.19) < 0.01,
        'Walk down to the ferry',
      )
      assert(w.hit(x, side * 11), 'End of dock at the deep river')
    }
console.log('All 40 landings accessible from the bank')

const { districts, ferryStops, endings, elapse, daysLeft, sceneProgress, technique } =
  await import('../public/game/covenants.js')
const { trunk, west } = await import('../public/game/hollow.js')
const approaches = [trunk.slice(0, -1), west, ...districts.slice(1).map((q) => [q.fork, q.site])]
for (const route of approaches) {
  for (let l = 1; l < route.length; l++) {
    const from = pr.point(...route[l - 1]),
      to = pr.point(...route[l])
    const steps = Math.ceil(dist(from, to) * 5)
    for (let k = 0; k <= steps; k++) {
      const p = from.clone().lerp(to, k / steps)
      w.stream(p)
      assert(!w.hit(p.x, p.z), 'Blocked approach at ' + p.x + ', ' + p.z)
    }
  }
}
for (const [x, z] of ferryStops) {
  w.stream(pr.point(x, z))
  assert(!w.hit(x, z))
}
for (const q of j.stories) {
  assert(pr.nodes.get(q.fork.join(',')).links.length >= 3, 'Disconnected fork ' + q.name)
  assert(
    sceneProgress(j, q.id).scores.every((s) => s.total > 0),
    'Empty category ' + q.name,
  )
}
const logbook = new Journey(pr)
const diary = logbook.data
assert.equal(endings(diary).filter((q) => q.open).length, 2)
const possible = new Set()
for (const sluice of ['ward', 'relief']) {
  Object.assign(diary, {
    passages: { boats: true, song: true, loom: 4, kiln: 8, sluice },
    valves: [0, 1, 2, 3],
    witnesses: districts.map((q) => q.id),
  })
  for (const end of endings(diary)) if (end.open) possible.add(end.id)
}
assert.equal(possible.size, 8)
elapse(diary, 66)
assert.equal(daysLeft(diary), 0)
assert(!endings(diary).find((v) => v.id === 'dawn').open)
const keeper = logbook.wardens[0]
logbook.victory(keeper)
logbook.victory(keeper)
assert.deepEqual(diary.forged, [0])
const fighting = {
  j: logbook,
  hp: 30,
  maxHP: 100,
  guard: 12,
  maxGuard: 100,
  streak: 5,
  fx: { line() {} },
  game: { sound: { fx() {} } },
}
const dummy = { pos: pr.point(0, 4648), bleed: 1, burn: 1 }
const strike = (school, weapon, kind = 'swift') => {
  Object.assign(diary, { school, weapon })
  return technique(fighting, dummy, { i: weapon, kind, tier: 0 })
}
assert.equal(strike(-1, 0).pressure, 8)
strike(0, 0, 'switch')
assert.equal(fighting.hp, 39)
assert.equal(strike(1, 3, 'switch').pressure, 45)
assert.equal(strike(3, 1).scale, 1.3)
fighting.sparks = 2
strike(4, 2, 'perfect')
assert.equal(fighting.sparks, 3)
assert.equal(strike(5, 1).extra, 26)
console.log(
  'Heron Cut, eight witness paths, both ferry stops, district counts, eight outcomes and paired bonuses verified',
)

// Tutorial credit is a discount on the whole school. Learning order cannot mint Dust.
const { tuition, paths, study, learned } = await import('../public/game/discipline.js')
const academy = new Journey(pr)
academy.newGame(1)
const learner = {
  j: academy,
  hero: { pos: academy.shrines[0] },
  under: { active: false },
  combat: { meds: [3, 3] },
}
learner.combat.game = learner
learner.combat.j = academy
assert.deepEqual(tuition(academy.data), { credit: 2, paid: 0 })
for (const [, , branch] of paths) {
  assert.equal(study(learner, branch[1][0]), false)
  assert.ok(study(learner, branch[0][0]))
  assert.ok(learned(learner.combat, branch[0][0]))
  learner.trial = true
  assert.equal(learned(learner.combat, branch[0][0]), false)
  learner.trial = false
  assert.ok(study(learner, 'reset'))
  assert.equal(academy.data.bag[3], 0)
}
console.log('All three skill paths, tuition, trial isolation and bell refunds verified')

// Walk both sides of every doorway, including the last row in each region.
{
  const { districtPlan, row, quota, span, pending, actOf, blocked, pathTo, cellAt } =
    await import('../public/game/inquest.js')
  const { accounts, chapters } = await import('../public/game/depositions.js')
  assert.equal(new Set(accounts).size, 100)
  const next = new Journey(pr)
  next.newGame(1, true)
  const records = []
  const orders = new Set()
  let detours = 0
  let doors = 0,
    stages = 0
  for (let act = 0; act < chapters.length; act++) {
    next.data.chapter = act
    assert.equal(pending(next.data).length, 10)
    for (const [k, id] of row(act).entries()) {
      assert.equal(actOf(id), act)
      const centre = next.locations[id]
      w.stream(centre)
      assert(!w.hit(centre.x, centre.z), 'Entrance blocked ' + id)
      const p = districtPlan(id, centre.z)
      assert.deepEqual(p.steps, districtPlan(id, next.locations[id].z).steps)
      const { cells, foes, steps, spine } = p
      orders.add(steps.map((s) => s.kind).join(' '))
      if (act > 0) {
        const exhibit = cells[p.evidence.room]
        assert(exhibit.exhibit && !exhibit.cache)
        if (exhibit.mile == null) detours++
        assert.equal(steps[p.evidence.stage].kind !== 'seal', true)
      }
      assert.equal(new Set(steps.map((n) => n.room)).size, 10)
      for (const c of cells) {
        for (const n of c.links) {
          assert(cells[n].links.includes(c.id))
          if (n < c.id) continue
          doors++
          for (let m = 0; m <= span * 2; m++) {
            const q = c.pos.clone().lerp(cells[n].pos, m / (span * 2))
            assert(!blocked(p, q.x, q.z, 0.52), 'Blocked arch ' + id + ' / ' + c.id)
          }
        }
        assert(pathTo(p, p.start, c.id).length)
        assert.equal(cellAt(p, c.pos.x, c.pos.z), c)
      }
      let prev = p.start,
        meters = 0
      for (const s of steps) {
        const evidence = steps[p.evidence?.stage] === s ? p.evidence.room : null
        for (const target of [evidence, s.escort, s.room]) {
          if (target == null) continue
          const path = pathTo(p, prev, target)
          assert(
            path.length >= (target === prev && prev === evidence ? 1 : 2),
            'Unreachable or overlapping ' + id + ' / ' + s.kind,
          )
          meters += (path.length - 1) * span
          prev = target
        }
        for (const idx of s.guards) assert.equal(foes[idx].room, s.room)
        stages++
      }
      for (const f of foes) assert(!blocked(p, f.pos.x, f.pos.z))
      records.push({
        id,
        meters,
        rooms: cells.length,
        patrol: foes.filter((f) => spine.includes(f.room)).length,
      })
      if (k < quota) next.data.testimony[id] = id % 4
      assert.equal(next.outstanding < 0, k + 1 >= quota)
    }
  }
  console.log(orders.size, 'distinct stage orders and', detours, 'evidence branches')
  assert.equal(orders.size, 100)
  assert.equal(detours, 90)
  const mandatory = chapters.flatMap((_, act) =>
    records
      .filter((r) => actOf(r.id) === act)
      .sort((a, b) => a.meters - b.meters)
      .slice(0, quota),
  )
  console.log(
    'Testimony campaign',
    stages,
    'stages,',
    doors,
    'doorways,',
    records.reduce((n, r) => n + r.rooms, 0),
    'courts.',
  )
  console.log(
    'Shortest marked routes for eight districts per seal',
    mandatory.reduce((n, r) => n + r.meters, 0),
    'metres,',
    mandatory.reduce((n, r) => n + r.patrol, 0),
    'hostile placements. Route measurements do not establish playtime.',
  )
}
{
  const { countPlay, paceReport } = await import('../public/game/playtime.js')
  const { captains, phrase } = await import('../public/game/bosses.js')
  const { patrons, epilogue } = await import('../public/game/depositions.js')
  const fresh = new Journey(pr)
  fresh.newGame(1, true)
  const game = {
    j: fresh,
    trial: false,
    combat: {},
    passages: {},
    run: {},
    course: [],
    input: { down: new Set(['forward']) },
  }
  countPlay(game, 1, false)
  countPlay(game, 1, true)
  game.menu = 'Map'
  countPlay(game, 1, false)
  game.menu = ''
  game.run.active = true
  countPlay(game, 0.5, false)
  game.combat.engaged = true
  countPlay(game, 0.25, false)
  game.combat.engaged = false
  game.input.down.clear()
  game.inactive = 31
  countPlay(game, 0.5, false)
  fresh.data.ending = 'choice'
  game.input.down.add('forward')
  countPlay(game, 0.5, false)
  assert.equal(fresh.data.played, 1.75)
  assert.equal(paceReport(fresh.data).trim().split('\r\n')[1], 'A cloth of names,false,1.00,0.50,0.25,0,1.75')
  assert.deepEqual(fresh.data.times[0], { road: 1, courts: 0.5, combat: 0.25, deaths: 0 })
  for (let i = 0; i < 12; i++) fresh.data.testimony[i] = 0
  assert.equal(patrons(fresh.data, 0), 12)
  assert(epilogue(fresh.data).includes('patients'))
  assert.equal(captains.length, 10)
  for (let style = 0; style < 10; style++) {
    const captain = { rec: { rank: true, style }, phase: 0 }
    const before = phrase(captain)
    captain.phase = 1
    assert.notEqual(phrase(captain), before)
  }
  console.log(
    'Journey clock, patron outcomes, regional captain phases and all 100 surface entrances verified.',
  )
}
{
  const { writ, credit } = await import('../public/game/writs.js')
  const j = new Journey(pr)
  j.newGame(1, true)
  const actions = new Set()
  for (let kind = 0; kind < 10; kind++) {
    const plan = { kind, act: 0, id: kind + 90 }
    const run = { active: true, plan, record: {}, g: { j, note() {}, sound: { fx() {} } } }
    const { event, goal } = writ(plan)
    actions.add(event)
    credit(run, 'miss')
    assert(!run.record.feats)
    for (let i = 0; i < goal; i++) credit(run, event)
    assert(run.record.paid)
    credit(run, event)
    assert.equal(run.record.feats, goal)
    assert.equal(j.data.writs.length, kind + 1)
  }
  assert.equal(actions.size, 10)
  assert.deepEqual(j.data.bag, [10, 10, 10, 30])
  console.log('All ten optional combat writs and their one-time payouts verified.')
}

const { campaign } = await import('./campaign.mjs')
campaign(pr)
