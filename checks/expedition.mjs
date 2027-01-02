// Exercises live actors, DOM actions, the same save key as the desktop build,
// and the real WebGL draw. Individual cases are advanced with controlled damage
// to keep this repeatable. This test is not a playtime benchmark.
export async function testExpedition(page) {
  return await page.evaluate(async () => {
    const g = await (await import('./game/main.js')).ready
    const { j, ui, run, hero: h, combat: c, world: w } = g

    const { Journey } = await import('./game/progression.js')
    const passed = []
    function expect(ok, name) {
      if (!ok)
        throw Error(
          'District check failed ' +
            name +
            ' ' +
            JSON.stringify([g.near?.kind, g.menu, run.task?.kind, c.engaged]),
        )
      passed.push(name)
    }
    const advance = (t) => {
      while (t > 0) {
        g.simulate(Math.min(0.05, t))
        t -= 0.05
      }
    }
    j.newGame(1, true)
    g.begin()
    g.resetAt(j.enemies[0].pos)
    c.stream()
    expect(!c.live.some((e) => e.rec.story), 'boss gated')
    g.open('Journal')
    expect(document.querySelectorAll('[data-act^="district:"]').length === 10, 'ten pin actions')
    const { countPlay } = await import('./game/playtime.js')
    g.resume()
    countPlay(g, 1, false)
    g.open('Journal')
    expect(document.querySelector('.pace button[data-act="pace"]'), 'local time report available')
    ui.activate('district:95')
    expect(j.pin === j.locations[95], 'track')
    g.resetAt(j.locations[95])
    g.places(0)
    expect(g.near?.kind === 'ledger', 'on-site prompt')
    g.interact()
    expect(run.active && w.tiles.size <= 25, 'enter')
    g.frame(0.03)
    expect(!g.display.r.getContext().getError(), 'draw')
    g.open('Map')
    expect(document.querySelector('.court-map svg path'), 'route map')
    const pick = document.querySelector('.writ button')
    expect(pick && pick.dataset.act === 'school:0', 'build suggestion')
    pick.click()
    expect(
      j.data.school === 0 && document.querySelector('.writ button').disabled,
      'school equipped from field notes',
    )
    g.resume()
    g.guide()
    advance(0.45)
    expect(g.course.length && h.pos.distanceTo(run.plan.cells[run.plan.start].pos) > 2, 'guided movement')
    g.course = []
    function reach() {
      h.pos.copy(run.target)
      w.stream(h.pos)
      c.stream()
      run.tick(0)
      for (const e of c.enemies) if (e.rec.room === run.current.id || e.alert) c.damage(e, 1e6, 100, 0xffa222)
      run.tick(0.01)
    }
    reach()
    g.interact()
    expect(new Journey(g.pr).data.ledgers[95].step === 1, 'saved first step')
    g.home()
    g.begin()
    expect(run.active && run.record.step === 1 && run.current.id === run.record.rest, 'checkpoint resume')
    const gear = j.data.weapon
    reach()
    expect(!run.pendingGuards.length && run.record.killed.length, 'persistent room kills')
    g.interact()
    reach()
    g.interact()
    expect(run.record.escort && run.witness, 'recruited a witness')
    // Walk the bends, checking the escort crosses all three thresholds.
    c.stream()
    const path = run.plan.spine.slice(run.task.offset - 3, run.task.offset + 1)
    for (let i = 1; i < path.length; i++) {
      const p = run.plan.cells[path[i]].pos
      for (let n = 0; n < 100; n++) {
        h.pos.lerpVectors(run.plan.cells[path[i - 1]].pos, p, (n + 1) / 100)
        run.tick(0.05)
      }
    }
    for (let i = 0; i < 85; i++) run.tick(0.05)
    expect(run.witness.pos.distanceTo(h.pos) < 4, 'escort through bends')
    g.interact()
    expect(run.record.step === 3, 'escort delivered')
    while (run.record.step < 10) {
      const n = run.record.step
      reach()
      g.interact()
      if (run.task?.kind === 'escort' && run.record.escort) {
        reach()
        for (let i = 0; i < 420; i++) run.tick(0.05)
        g.interact()
      }
      expect(run.record.step === n + 1, 'gaol step ' + n)
    }
    expect(g.menu === 'Testimony', 'decision')
    ui.activate('give:1')
    expect(
      !run.active && j.data.testimony[95] === 1 && j.data.inside === null && j.data.weapon === gear,
      'return and reward',
    )
    expect(w.tiles.size === 9 && c.enemies.length === 0 && w.backdrop.visible, 'surface restored')
    for (const id of [90, 92, 91]) {
      g.resetAt(j.locations[id])
      g.places(0)
      g.interact()
      expect(run.active, 'enter ' + id)
      if (id === 90) {
        reach()
        g.interact()
        expect(run.record.step === 0, 'ink hidden')
        c.request('eye')
        g.interact()
        expect(run.record.step === 1, 'ink revealed')
        reach()
        g.interact()
        expect(g.menu === 'Resonance', 'note panel')
        ui.activate('tone:' + ((run.task.tones[0] + 1) % 3))
        expect(run.mistake && !run.pattern.length, 'wrong note')
        for (const n of run.task.tones) ui.activate('tone:' + n)
        expect(!g.menu && run.record.step === 2, 'chime solved')
      } else if (id === 92) {
        reach()
        g.interact()
        expect(g.menu === 'Resonance' && !run.solved, 'channel puzzle')
        const [a, , b] = run.channels
        for (const [i, n] of [
          [0, (4 - a) % 4],
          [1, b],
        ])
          for (let k = 0; k < n && g.menu; k++) ui.activate('tone:' + i)
        expect(!g.menu && run.record.step === 1, 'channels solved')
      } else {
        reach()
        g.interact()
        expect(!run.record.step, 'rolls intact')
        j.data.edges[0] = 2
        c.request('edgeA')
        advance(0.45)
        g.interact()
        expect(run.record.step === 1, 'burn gated')
      }
      g.open('Map')
      ui.activate('withdraw')
      expect(!run.active && j.data.ledgers[id].step > 0, 'voluntary return ' + id)
    }
    j.data.chapter = 1
    g.resetAt(j.locations[82])
    g.places(0)
    g.interact()
    expect(run.active && run.plan.evidence, 'kiln exhibit')
    const clue = run.plan.evidence
    run.record.step = clue.stage
    run.tick(0)
    expect(run.seeking && run.destination === clue.room, 'evidence trail')
    const phase = run.record.step
    run.completeStep()
    expect(run.record.step === phase, 'missing evidence blocks stage')
    reach()
    expect(g.near?.kind === 'evidence', 'actual plinth')
    g.interact()
    expect(!run.seeking && run.record.evidence && run.record.step === phase, 'evidence taken')
    g.home()
    g.begin()
    expect(run.record.evidence && !run.seeking && !run.settled, 'evidence persisted')
    run.exit()
    j.data.chapter = 0
    for (const i of [90, 91, 92, 93, 94, 96, 97]) j.data.testimony[i] = 0
    g.resetAt(j.enemies[0].pos)
    c.stream()
    expect(
      c.live.some((e) => e.rec.story),
      'seal unlocked',
    )
    j.newGame(1)
    g.resetAt(j.shrines[0])
    expect(!j.data.longRoad && !j.data.inside && !Object.keys(j.data.testimony).length, 'classic reset')
    return passed
  })
}
