// Fast state-machine pass. Navigation, NPC animation and damage timing are
// tested separately. Run after the route harness registers the Three.js alias.
import assert from 'node:assert/strict'
import { Journey } from '../public/game/progression.js'
import { Expedition } from '../public/game/expedition.js'
import { districtPlan, row, pending, newRecord } from '../public/game/inquest.js'
import { endings } from '../public/game/covenants.js'

export function campaign(pr) {
  const j = new Journey(pr)
  j.newGame(1, true)
  const g = {
    j,
    pr,
    note() {},
    time: 0,
    course: [],
    ui: { draw() {} },
    sound: { fx() {} },
    fx: { ring() {}, burst() {} },
    hero: { pos: j.locations[95].clone() },
    combat: { sparks: 0, eye: 0, rest() {}, maxHP: 100 },
    open(id) {
      this.menu = id
    },
    resume() {
      this.menu = ''
    },
  }
  let count = 0,
    progress = 0
  const run = new Expedition(g)
  // Omit rendering and movement, but use real prompt logic, puzzles,
  // guard records, evidence gates, save transitions and reward handoff.
  run.follow = () => {}
  run.light = { position: g.hero.pos.clone(), rotation: {} }
  run.exit = (finished) => {
    assert(finished)
    delete j.data.ledgers[run.plan.id]
    j.data.inside = null
    run.active = false
    g.resume()
  }
  const reach = () => {
    g.hero.pos.copy(run.plan.cells[run.destination].pos)
    run.tick(0)
  }
  function finish(id) {
    run.active = true
    run.plan = districtPlan(id, j.locations[id].z)
    run.record = j.data.ledgers[id] = newRecord()
    j.data.inside = id
    run.resetPuzzle()
    while (!run.settled) {
      reach()
      const before = run.record.step
      if (run.seeking) {
        assert.equal(g.near?.kind, 'evidence')
        run.use()
        assert(run.record.evidence)
        reach()
      }
      const step = run.task
      if (run.pendingGuards.length) {
        run.use()
        assert.equal(run.record.step, before)
        for (const i of step.guards) run.defeated(run.plan.foes[i])
      }
      if (step.kind === 'escort') {
        run.use()
        assert(run.record.escort)
        reach()
        run.witness = { pos: g.hero.pos.clone(), dispose() {} }
      }
      if (step.kind === 'fuse') run.ignite()
      if (step.kind === 'trace') g.combat.eye = 5
      run.use()
      if (step.kind === 'valve') {
        const [a, , b] = run.channels
        for (const [n, total] of [
          [0, (4 - a) % 4],
          [1, b],
        ])
          for (let k = 0; k < total && g.menu; k++) run.input(n)
      }
      if (step.kind === 'cipher') for (const tone of step.tones) run.input(tone)
      assert.equal(run.record.step, before + 1, 'Blocked stage ' + id + ' / ' + before)
      assert.equal(run.record.rest, step.room)
      progress++
    }
    assert.equal(g.menu, 'Testimony')
    const passes = j.data.passes
    run.entrust(id % 4)
    run.entrust(id % 4)
    assert.equal(j.data.testimony[id], id % 4)
    assert.equal(j.data.passes, passes + 1)
    count++
  }
  const extra = []
  for (let act = 0; act < 10; act++) {
    assert.equal(j.seal, act)
    const ids = row(act)
    extra.push(...ids.splice(8))
    for (const id of ids) {
      assert(pending(j.data).includes(id))
      assert(j.outstanding >= 0)
      finish(id)
    }
    assert.equal(j.outstanding, -1)
    assert.equal(j.goal, j.enemies[act].pos)
    j.victory(j.enemies[act])
    j.victory(j.enemies[act])
    assert.equal(j.seal, act + 1)
  }
  assert.equal(count, 80)
  assert.equal(progress, 800)
  assert(endings(j.data).some((e) => e.open))
  for (const id of extra) finish(id)
  assert.equal(progress, 1000)
  assert.equal(count, 100)
  assert.equal(Object.keys(j.data.ledgers).length, 0)
  assert.equal(j.seal, 10)
  console.log(
    'Scripted campaign passed 800 required stages, ten seal handoffs, an available ending and 200 optional stages.',
  )
}
