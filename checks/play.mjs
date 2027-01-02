// Run via the Playwright harness in a fresh, isolated browser context.
export async function test(page) {
  await page.waitForFunction(() => document.getElementById('boot').hidden, null, {
    timeout: 120000,
    polling: 200,
  })
  return await page.evaluate(async () => {
    const g = await (await import('./game/main.js')).ready
    const { issues } = await import('./game/assets.js')
    const { readWitness, ferryStops } = await import('./game/covenants.js')
    cancelAnimationFrame(g.raf)
    const { j, combat: c, hero: h, world: w, ui, fx } = g
    const passed = []
    function assert(condition, name) {
      if (!condition) throw Error('Failed ' + name)
      passed.push(name)
    }
    const tick = (s) => {
      for (; s > 0; s -= 0.016) g.simulate(Math.min(0.016, s))
    }
    function testFight() {
      g.resetAt(j.shrines[0])
      const e = c.spawn({ ...j.enemies[0], pos: g.pr.point(0, 4646.2) })
      e.alert = true
      e.state = 'recover'
      e.timer = 8
      c.lock = e
      return e
    }
    const testKey = (code, pressed = true) =>
      window.dispatchEvent(
        new KeyboardEvent(pressed ? 'keydown' : 'keyup', { code, bubbles: true, cancelable: true }),
      )
    const mouse = (button, down = true) =>
      g.display.r.domElement.dispatchEvent(
        new MouseEvent(down ? 'mousedown' : 'mouseup', { button, bubbles: true, cancelable: true }),
      )
    assert(!issues.length, 'local assets')
    assert(g.display.r.capabilities.isWebGL2, 'WebGL2')
    assert(h.bones.handr && h.weapons[0].parent === h.bones.handr, 'right hand')
    assert(Object.keys(h.animations).length === 41, 'skeletal clips')
    assert(
      j.locations.length === 100 &&
        j.memories.length === 20 &&
        j.shrines.length === 30 &&
        j.enemies.length === 60,
      'province',
    )
    assert(j.quests.length === 50, 'treasure and side missions')
    g.ui.activate('start')
    g.ui.activate('level:1')
    g.begin()
    const echo = g.contacts.find((q) => q.model === 'Ila')
    assert(echo && !w.hit(echo.pos.x, echo.pos.z), 'Ila on open ground')
    h.pos.copy(echo.pos)
    tick(0.15)
    assert(g.npc.model === 'Ila' && g.npc.rig === g.assets.rigs.Ila && g.near.kind === 'talk', 'Ila contact')
    g.interact()
    assert(g.message.includes('Echo of Ila'), 'Ila dialogue')
    g.resetAt(j.shrines[0])
    const z = h.pos.z
    testKey('KeyW')
    tick(0.25)
    testKey('KeyW', false)
    assert(h.pos.z < z - 1, 'keyboard movement')
    let q = j.quests.find((q) => q.type === 'chest' && q.id === 2)
    h.pos.copy(q.pos)
    tick(0.04)
    testKey('KeyG')
    testKey('KeyG', false)
    assert(j.data.treasures.includes(2) && j.data.bag[0] === 2, 'chest')
    g.open('Arsenal')
    ui.activate('upgrade:0')
    assert(j.data.levels[0] === 1 && j.data.bag[0] === 0 && h.tier === 1, 'weapon upgrade')
    assert(JSON.parse(localStorage.getItem('orun5/journey')).levels[0] === 1, 'persistent tier')
    for (const page of ['Journal', 'Map', 'Arsenal', 'Graphics', 'Combat & Camera', 'Controls', 'Audio']) {
      g.open(page)
      assert(document.querySelector('.scroll').textContent.length > 15, page)
    }
    g.open('Controls')
    g.ui.activate('bind:crescent')
    testKey('KeyY')
    assert(
      g.input.keys.crescent === 'KeyY' && JSON.parse(localStorage.getItem('orun5/keys')).crescent === 'KeyY',
      'rebind',
    )
    g.open('Graphics')
    for (const i of [0, 3, 2, 1]) {
      const select = document.querySelector('[data-option=preset]')
      select.value = i
      select.dispatchEvent(new Event('input', { bubbles: true }))
      assert(
        g.cfg.preset === i && JSON.parse(localStorage.getItem('orun5/options')).scale === g.cfg.scale,
        'preset ' + i,
      )
    }
    g.resume()
    g.resetAt(j.shrines[0])
    tick(0.016)
    const story = g.passages,
      [loom, kiln, river, drum, crown] = story.sites
    const at = (pos, dz = 1.2) => {
      h.pos.copy(pos)
      h.pos.z += dz
      h.pos.y = w.height(h.pos.x, h.pos.z)
      tick(0.16)
    }
    const help = (pos, dz) => {
      at(pos, dz)
      assert(g.near?.kind === 'passage', 'interaction ' + pos.x + ' / ' + pos.z + ' ' + g.near?.kind)
      testKey('KeyG')
      testKey('KeyG', false)
      tick(0.92)
    }
    assert(w.hit(0, 4631) && !w.sight(loom[0], loom[2]), 'shut gate blocks sight and movement')
    g.guide()
    tick(0.8)
    assert(
      !g.course.length && h.pos.z > 4631 && g.near?.label === 'Inspect the lock',
      'Windstep stops at lock',
    )
    g.interact()
    assert(j.pin === loom[0], 'key hint')
    help(loom[0])
    assert(story.data.loom === 1 && j.pin === loom[1] && !story.key.visible, 'ward key')
    g.resetAt(j.shrines[0])
    at(loom[1])
    g.interact()
    tick(0.52)
    assert(!w.hit(0, 4631) && story.action?.kind === 'work', 'opening gate swings clear')
    tick(1)
    assert(story.data.loom === 2 && w.sight(loom[0], loom[2]), 'open passage')
    help(loom[2], -0.8)
    assert(story.data.loom === 3 && !story.barrier.visible, 'untie Sen')
    const waiting = story.resident.pos.clone()
    tick(0.18)
    assert(story.resident.pos.z > waiting.z, 'Sen walks out')
    at(loom[3])
    const stopped = story.resident.pos.clone()
    tick(0.5)
    assert(story.resident.pos.equals(stopped) && story.data.loom === 3, 'escort waits for player')
    at(loom[1], 3.25)
    tick(2.3)
    at(loom[3])
    tick(4.5)
    assert(story.data.loom === 4 && c.meds[0] === 4 && !j.pin, 'escort arrival')
    const saved = JSON.parse(localStorage.getItem('orun5/journey'))
    assert(saved.passages.loom === 4, 'persistent rescue')
    const reward = j.data.bag.slice()
    help(loom[3])
    assert(
      j.data.bag.every((n, i) => n === reward[i]),
      'rescue grants one reward',
    )
    g.resetAt(j.shrines[0])
    tick(0.1)
    assert(!w.hit(0, 4631) && story.resident.pos.equals(loom[3]) && c.meds[0] === 4, 'open street on return')
    g.guide()
    tick(1.6)
    assert(c.engaged && !g.course.length, 'Windstep interrupts at first patrol')
    let e = testFight()
    mouse(0)
    tick(0.04)
    assert(e.hp === e.hpMax, 'windup inert')
    tick(0.09)
    assert(e.hp < e.hpMax && c.essence > 0 && c.swinging, 'active hit')
    const hp = e.hp
    tick(0.13)
    assert(e.hp === hp && !c.swinging, 'no repeated hits')
    mouse(2)
    mouse(2, false)
    tick(0.105)
    assert(c.move?.kind === 'breaker', 'RMB weave')
    e = testFight()
    for (let i = 0; i < 4; i++) {
      c.request('swift')
      assert(c.move.step === i, 'chain ' + (i + 1))
      tick(c.move.length + 0.09)
    }
    e = testFight()
    c.guard = 25
    for (const i of [1, 2, 3, 0]) {
      testKey('Digit' + (i + 1))
      testKey('Digit' + (i + 1), false)
      assert(h.equipped === i && h.weapons.length === (i === 1 ? 2 : 1), 'switch ' + i)
    }
    assert(c.guard === c.maxGuard && c.switchCd === 4.5, 'switch recovery cap')
    e = testFight()
    e.state = 'tell'
    e.duration = 0.72
    e.timer = 0.081
    e.attack = 'b'
    mouse(2)
    mouse(2, false)
    tick(0.089)
    assert(
      c.hp === c.maxHP && c.guard === 100 && e.guard <= e.maxGuard - 80 && c.freeze > 0,
      'blue perfect deflect',
    )
    assert(e.slow > 0 && fx.ghosts.length === 1 && h.pos.z < e.pos.z, 'blue ghost')
    const wait = e.timer
    tick(0.023)
    assert(e.timer === wait, 'hit-stop')
    fx.tick(0.31, h, false)
    assert(!fx.ghosts.length, 'afterimage lifespan')
    e = testFight()
    e.attack = 'r'
    c.defend(true)
    c.incoming(e)
    assert(c.hp === c.maxHP - 39, 'killer bypass')
    e = testFight()
    e.attack = 'r'
    c.request('dodge')
    tick(0.08)
    c.incoming(e)
    assert(c.hp === c.maxHP && e.slow === 0.5 && h.pos.z < e.pos.z, 'red ghost')
    e = testFight()
    e.attack = 'n'
    c.defend(true)
    tick(0.24)
    c.incoming(e)
    assert(c.guard < 83 && c.hp === c.maxHP, 'guard')
    e = testFight()
    c.request('swift')
    tick(0.28)
    c.request('dodge')
    assert(c.move.kind === 'dodge', 'cancel recovery')
    e = testFight()
    c.damage(e, 1, 1e3, 123)
    assert(e.state === 'broken', 'guard break')
    mouse(1)
    tick(0.36)
    assert(e.dead && j.seal === 1, 'finisher')
    e = testFight()
    c.essence = 65
    mouse(1)
    assert(c.essence === 10 && c.move.burst, 'surge')
    e = testFight()
    testKey('KeyY')
    tick(0.41)
    assert(c.cd[0] > 0 && e.hp < e.hpMax, 'crescent')
    c.request('shadow')
    assert(c.cd[1] > 0 && e.slow > 0, 'shadow')
    tick(0.63)
    c.request('infuse')
    assert(c.infusion > 0 && c.cd[2] > 0, 'infusion')
    e = testFight()
    c.hp = 1
    e.attack = 'n'
    c.incoming(e)
    tick(1.3)
    assert(g.menu === 'Fallen', 'defeat')
    g.ui.activate('retry')
    assert(c.hp === c.maxHP && !g.menu, 'retry')
    j.newGame(1)
    for (const q of j.quests.filter((q) => q.type !== 'chest').slice(0, 2)) {
      g.resetAt(q.pos)
      if (q.clue) {
        g.resetAt(q.clue)
        c.request('eye')
        g.resetAt(q.pos)
      }
      tick(0.03)
      const pack = c.enemies.filter((e) => e.rec.side === q.id)
      assert(pack.length === (q.type === 'hunt' ? 1 : 2), q.type + ' spawns')
      assert(pack[0].model === (q.type === 'hunt' ? 'Behemoth' : 'Knight'), q.type + ' role')
      for (const e of pack) c.damage(e, 10000, 100, 1)
      if (q.type === 'ambush')
        for (let i = 0; i < 2; i++) {
          tick(1.5)
          for (const foe of c.enemies.filter((e) => e.rec.side === q.id)) c.damage(foe, 10000, 100, 1)
        }
      assert(j.data.missions.includes(q.id), q.type + ' resolved')
    }
    for (let i = 0; i < 10; i++) {
      const goal = j.enemies[i]
      g.resetAt(goal.pos)
      tick(0.05)
      const boss = c.enemies.find((e) => e.rec === goal)
      assert(boss && boss.rec.name && boss.bones.handr, 'story rig ' + i)
      c.damage(boss, 10000, 100, 1)
      assert(j.seal === i + 1, 'story progress ' + i)
      if (i === 3 || i === 7) {
        tick(1.5)
        assert(g.menu === 'Boon', 'boon ' + i)
        ui.activate('boon:2')
        g.resume()
      }
    }
    tick(1.4)
    assert(g.menu === 'Choice', 'choice')
    ui.activate('end:sword')
    assert(j.data.ends.includes('sword'), 'ending')
    g.home()
    ui.activate('trial')
    assert(g.trial && c.live.length === 1, 'trial')
    c.damage(c.live[0], 1e4, 1e3, 1)
    tick(1.9)
    assert(c.enemies.length === 1 && g.trialCount === 1, 'trial next opponent')
    g.begin(false)
    const m = j.memories[0]
    g.resetAt(m)
    g.j.data.kills.push(...g.j.enemies.filter((x) => x.id >= 10).map((x) => x.id))
    tick(0.03)
    assert(j.data.memories.includes(0), 'memory pickup')
    g.resetAt(j.shrines[14])
    tick(0.04)
    assert(j.data.shrines.includes(14) && j.data.checkpoint === 14, 'shrine save')
    const passesBeforeWarp = j.data.passes
    g.warp(0)
    assert(j.data.passes === passesBeforeWarp - 1, 'crossing pass spent')
    assert(h.pos.distanceTo(j.shrines[0]) < 0.001 && j.data.checkpoint === 0, 'shrine travel')
    g.resetAt(j.shrines[0])
    const item = w.breakables.find((x) => x.pos.distanceTo(h.pos) < 12)
    h.pos.copy(item.pos)
    h.pos.z += 1.4
    c.request('swift')
    tick(0.2)
    assert(item.dead && j.broken.has(item.key), 'destructible')
    g.resetAt(j.shrines[0])
    e = testFight()
    e.pos.z = h.pos.z - 3.4
    c.request('swift')
    tick(0.124)
    assert(Math.abs(h.pos.distanceTo(e.pos) - 1.4) < 0.02, '120 ms warp')
    c.guard = 32
    tick(0.141)
    // An imminent blue strike overrides the RMB breaker follow-up.
    Object.assign(e, { state: 'tell', attack: 'b', timer: 0.08, duration: 0.72 })
    c.defend(true)
    assert(c.protect === 0.15 && !c.move, 'parry recovery cancel')
    e = testFight()
    c.switchWeapon(1)
    c.request('swift')
    tick(0.19)
    assert(c.streak === 2 && c.essence === 17, 'paired twin cuts')
    e = testFight()
    c.switchWeapon(3)
    c.request('breaker')
    tick(0.24)
    fx.tick(0.015, h, true)
    tick(0.02)
    fx.tick(0.015, h, true)
    assert(fx.ribbons[0].g.drawRange.count > 0, 'ribbon active')
    fx.tick(0.05, h, false)
    assert(!fx.ribbons[0].obj.visible, 'ribbon end')
    g.open('Audio')
    const master = document.querySelector('[data-option=master]')
    master.value = 27
    master.dispatchEvent(new Event('input', { bubbles: true }))
    assert(
      g.sound.cfg.master === 27 && JSON.parse(localStorage.getItem('orun5/options')).master === 27,
      'audio persistence',
    )
    g.open('Graphics')
    g.ui.activate('defaults')
    assert(g.input.keys.crescent === 'KeyU' && g.cfg.master === 69, 'reset options')
    g.resume()
    g.resetAt(j.shrines[0])
    const { Actor } = await import('./game/actors.js')
    const { clone } = await import('./vendor/utils/SkeletonUtils.js')
    const base = g.assets.rigs.Vey.base
    const model = clone(base.scene)
    const rename = { hand_r: 'mixamorigRightHand', hand_l: 'mixamorigLeftHand', pelvis: 'mixamorigHips' }
    model.traverse((o) => {
      if (rename[o.name]) o.name = rename[o.name]
    })
    const rig = { base, source: { scene: model, animations: [] }, info: { profile: 'humanoid' } }
    const proxy = new Actor(g.scene, { ...g.assets, rigs: { ...g.assets.rigs, Vey: rig } }, 'Vey', h.pos)
    proxy.equip(1)
    proxy.update(0.016, g.cam)
    assert(
      proxy.bones.handr.name === 'mixamorigRightHand' &&
        proxy.animations.Sword_Regular_A.tracks.some((t) => t.name.startsWith('mixamorigRightHand.')),
      'humanoid track remap',
    )
    proxy.dispose()
    const arriving = { ...g.assets, rigs: { ...g.assets.rigs, Nyra: undefined } }
    const late = new Actor(g.scene, arriving, 'Nyra', h.pos)
    late.equip(1, 2)
    late.play('Sword_Regular_A', 1.42, true)
    late.update(0.19, g.cam)
    const time = late.motion.time
    arriving.rigs.Nyra = g.assets.rigs.Nyra
    late.update(0, g.cam)
    assert(
      late.rig === arriving.rigs.Nyra &&
        late.motion.time === time &&
        late.motion.timeScale === 1.42 &&
        late.weapons[1].parent === late.bones.handl &&
        late.tier === 2,
      'late rig preserves attack and blades',
    )
    late.dispose()
    j.newGame(1)
    e = testFight()
    c.request('swift')
    tick(0.05)
    c.defend(true)
    assert(c.protect > 0 && !c.move, 'startup parry cancel')
    e.attack = 'd'
    c.incoming(e)
    assert(!c.guard && !c.protect, 'black consumes parry')
    c.switchWeapon(1)
    c.incoming(e)
    assert(c.guard === c.maxGuard && c.switchCd === 4.5, 'emergency swap')
    c.request('swift')
    tick(0.09)
    c.request('dodge')
    assert(c.move.kind === 'dodge', 'active dodge cancel')
    e = testFight()
    c.request('swift')
    c.switchWeapon(0)
    assert(c.move.kind === 'switch', 'switch-strike')
    e = testFight()
    c.request('swift')
    tick(0.35)
    c.request('swift')
    tick(0.13)
    assert(c.glint > 0, 'second cut flash')
    c.request('swift')
    assert(c.move.kind === 'perfect', 'flash consumed')
    e = testFight()
    testKey('KeyV')
    g.fx.sense(c, g.cam)
    assert(c.eye === 5 && c.eyeCd > 0 && g.fx.markers.count > 0, 'Mind’s Eye')
    c.hp = 20
    testKey('KeyZ')
    testKey('KeyX')
    assert(c.hp === 55 && c.tonic === 12 && c.meds[0] === 2, 'medicines')
    testKey('KeyE')
    assert(e.state === 'broken' && c.sparks === 5, 'Bashpole')
    c.rest()
    assert(c.sparks === 6 && c.meds[0] === 3, 'bell refills')
    e = testFight()
    e.armored = true
    c.request('cycleEdge')
    c.request('edgeA')
    assert(e.burn > 0, 'Flaming Mane')
    e = testFight()
    c.request('edgeB')
    tick(0.23)
    assert(e.hp < e.hpMax, 'piercing edge')
    e = testFight()
    c.request('cycleEdge')
    c.request('edgeA')
    assert(c.move.dest && c.sparks === 5, 'Iron Grapple')
    e = testFight()
    c.sparks = 2
    c.guard = 15
    const second = c.spawn({ ...j.enemies[11], pos: g.pr.point(1, 4644) })
    c.damage(e, 0, 1000, 1)
    c.request('special')
    tick(0.38)
    c.request('special')
    tick(0.48)
    assert(e.dead && second.dead && c.sparks === 4 && c.guard === c.maxGuard, 'chain execution')
    g.open('Wardrobe')
    const rigUI = g.calibrator
    const role = document.querySelector('#role')
    for (const id of [
      'Kesara',
      'Ila',
      'Irav',
      'Dara',
      'Widow',
      'Vey',
      'Sova',
      'Knight',
      'Nyra',
      'Behemoth',
      'Krovath',
      'Rhaum',
    ]) {
      role.value = id
      role.dispatchEvent(new Event('change'))
      const a = rigUI.actor,
        loaded = g.assets.rigs[id]
      assert(
        a.model === id &&
          loaded.source === a.rig.source &&
          loaded.source !== loaded.base &&
          a.bones.handl &&
          a.bones.handr &&
          a.mats.some((m) => m.map?.image?.width) &&
          Object.keys(a.animations).length === 41,
        'installed ' + id,
      )
      for (const clip of ['Sprint_Loop', 'Sword_Block', 'Sword_Regular_A']) {
        a.play(clip, 1, false, true)
        a.update(0.2, rigUI.cam)
        a.node.updateMatrixWorld(true)
        const skin = a.body.getObjectByProperty('isSkinnedMesh', true)
        skin.skeleton.update()
        if (!skin.skeleton.boneMatrices.every(Number.isFinite)) throw Error('Invalid pose ' + id + ' ' + clip)
      }
    }
    role.value = 'Kesara'
    await rigUI.installed()
    rigUI.info.scale = 1.1
    rigUI.sync()
    assert(g.assets.rigs.Kesara.info.scale !== 1.1 && h.body.scale.x !== 1.1, 'preview edits isolated')
    await rigUI.load('Vey.glb', async () => (await fetch('assets/models/Vey.glb')).arrayBuffer())
    rigUI.info.grip.handl.rotation[0] = 1.2
    rigUI.sync()
    const entry = JSON.parse('{' + document.querySelector('#snippet').value + '}').Kesara
    assert(
      entry.file === 'custom/Vey.glb' && entry.grip.handl.rotation[0] === 1.2 && rigUI.actor.bones.handr,
      'calibrator import and export',
    )
    for (const id of ['Dara', 'Widow', 'Irav']) {
      document.querySelector('#role').value = id
      rigUI.sync()
      assert(
        JSON.parse('{' + document.querySelector('#snippet').value + '}')[id]?.file === 'custom/Vey.glb',
        id + ' independent role',
      )
    }
    rigUI.draw(0.02)
    g.open('Controls')
    ui.activate('bind:eye')
    mouse(3)
    assert(g.input.keys.eye === 'Mouse3', 'side mouse binding')
    g.resume()
    g.resetAt(j.shrines[0])
    g.trial = false
    for (const role of ['Anji', 'Varuk']) {
      const q = g.contacts.find((person) => person.model === role)
      await g.assets.ensureRig(role)
      g.resetAt(q.pos)
      tick(0.08)
      assert(
        g.npc?.model === role && g.near?.kind === 'talk' && !w.hit(q.pos.x, q.pos.z),
        role + ' on open ground',
      )
      g.interact()
      assert(j.pinTitle.includes('summit'), role + ' route')
    }
    j.mark(null, '')
    e = testFight()
    testKey('KeyP')
    testKey('KeyP', false)
    tick(0.24)
    assert(c.move?.kind === 'kick' && e.guard < e.maxGuard, 'heel kick hits')
    e = testFight()
    c.request('leap')
    tick(0.2)
    assert(h.body.position.y > h.baseLift + 1, 'leap height')
    c.request('swift')
    tick(0.44)
    assert(e.hp < e.hpMax && h.body.position.y === h.baseLift, 'diving cut hits and lands')
    g.resetAt(j.shrines[0])
    testKey('ShiftLeft')
    testKey('KeyC')
    tick(0.25)
    assert(c.move?.kind === 'slide' && h.pos.z < 4647, 'sprint slide')
    testKey('ShiftLeft', false)
    testKey('KeyC', false)
    {
      const hill = g.pr.hills[95]
      const { x, z, radius } = hill
      g.resetAt(g.pr.point(x + radius * 0.5, z))
      const y = h.pos.y
      g.yaw = -Math.PI / 2
      testKey('ShiftLeft')
      testKey('KeyW')
      tick(0.45)
      assert(c.climbing && h.clipName === 'ClimbUp_1m' && h.pos.y > y, 'climbing gait')
      const prev = j.data.bag.slice()
      for (let i = 0; i < 270 && !j.data.summits.includes(95); i++) tick(0.12)
      testKey('ShiftLeft', false)
      testKey('KeyW', false)
      assert(Math.hypot(h.pos.x - x, h.pos.z - z) < 3.2, 'reach summit by climbing')
      g.resetAt(g.pr.point(x, z))
      tick(0.23)
      assert(
        j.data.summits.includes(95) && j.data.bag[0] === prev[0] + 1 && j.data.bag[3] === prev[3] + 2,
        'one summit reward',
      )
    }
    g.resetAt(j.shrines[0])
    j.newGame(1)
    g.resetAt(kiln[0])
    help(kiln[0])
    help(kiln[2])
    assert(
      story.data.kiln === 5 && story.reeds[0].visible && !story.reeds[1].visible,
      'reeds in either order',
    )
    g.resetAt(kiln[1])
    help(kiln[1])
    help(kiln[0])
    c.guard = 0
    c.request('dew')
    assert(story.data.kiln === 8 && c.guard === 12, 'potter treatment')
    g.resetAt(river[0])
    help(river[1])
    tick(8.25)
    assert(!story.data.boats && !story.tide, 'tide resets')
    help(river[0])
    help(river[1])
    assert(story.data.boats && !story.skiffs[0].chain.visible && story.release > 0, 'boats leave')
    g.resetAt(g.pr.point(-88, 18))
    tick(0.1)
    c.sparks = 0
    c.request('edgeA')
    assert(c.move?.dest?.z === -22 && !c.sparks, 'free anchor after rescue')
    g.resetAt(drum[0])
    help(drum[0])
    assert(!story.tune, 'wrong bell resets')
    for (const n of [2, 0, 1]) help(drum[n])
    assert(story.data.song && story.local.done, 'three notes')
    g.resetAt(crown[0])
    help(crown[1])
    assert(!story.data.sluice, 'choice requires confirmation')
    help(crown[1])
    assert(story.data.sluice === 'ward' && !story.options().length, 'permanent diversion')
    e = testFight()
    c.hp -= 20
    c.defend(true)
    c.incoming(e, 'n')
    c.defend(false)
    assert(c.reed > 0.77 && c.hp === c.maxHP - 16, 'deflect links to bell and ward')
    const beforeCut = e.hp
    testKey('KeyA')
    c.request('swift')
    testKey('KeyA', false)
    assert(c.move?.kind === 'reed' && e.hp === beforeCut, 'deliberate return')
    tick(0.28)
    assert(e.hp < beforeCut && h.pos.x < -0.6 && !w.hit(h.pos.x, h.pos.z), 'steer left around parried foe')
    e = testFight()
    c.request('kick')
    tick(0.29)
    const afterKick = e.hp
    c.request('leap')
    tick(0.28)
    assert(
      c.move?.kind === 'vaultCut' && h.body.position.y > h.baseLift + 1 && e.hp < afterKick,
      'vaulting cut',
    )
    const afterVault = e.hp
    c.request('swift')
    tick(0.65)
    assert(c.move === null && e.hp < afterVault && h.body.position.y === h.baseLift, 'dive after vault')
    g.resetAt(j.shrines[0])
    c.request('slide')
    tick(0.24)
    c.request('leap')
    tick(0.78)
    assert(h.pos.z < 4641, 'slide long jump')
    g.open('Journal')
    ui.activate('help:0')
    assert(!g.menu && j.pin === loom[0], 'track rescue from journal')
    g.begin(true)
    assert(!story.root && !w.hit(0, 4631) && c.meds[0] === 3, 'trial isolated')
    g.begin(false)
    assert(story.data.loom === 0 && w.hit(0, 4631), 'new journey restores gate')
    // A save from 0.8 has no passage fields. Rehydrate it without losing campaign progress.
    const { Journey } = await import('./game/progression.js')
    const prior = { ...j.data, chapter: 6 }
    delete prior.passages
    localStorage.setItem('orun5/journey', JSON.stringify(prior))
    const old = new Journey(g.pr)
    assert(old.seal === 6 && old.data.passages.loom === 0, 'Highroads save migration')
    j.save()
    at(loom[0])
    g.interact()
    tick(0.26)
    g.resetAt(j.shrines[0])
    tick(0.04)
    assert(story.data.loom === 0 && story.key.visible, 'interrupted interaction never grants a key')
    j.newGame(1) // The two outcomes are mutually exclusive within a campaign.
    g.resetAt(crown[0])
    help(crown[0])
    help(crown[0])
    const { signature } = await import('./game/bosses.js')
    const sova = c.spawn({ ...j.enemies[9], pos: g.pr.point(110, -4649) })
    sova.phase = 1
    signature(c, sova)
    assert(c.hazards.find((it) => it.kind === 'geyser').delay === 1.23, 'relief wheel changes phase two')
    e = testFight()
    c.defend(true)
    c.incoming(e, 'n')
    c.defend(false)
    tick(0.68)
    c.request('swift')
    assert(c.move.kind === 'swift', 'missed counter opportunity returns to ordinary cuts')
    e = testFight()
    c.defend(true)
    c.incoming(e, 'n')
    c.defend(false)
    const next = c.spawn({ ...j.enemies[11], pos: g.pr.point(2.2, 4646) })
    next.alert = true
    next.state = 'recover'
    next.timer = 4
    c.lock = next
    c.request('swift')
    tick(0.4)
    assert(next.hp < next.hpMax && e.hp === e.hpMax - 1, 'return cut respects a lock switch')
    g.resetAt(j.shrines[0])
    tick(0.1)
    g.resetAt(g.pr.point(-33, 4409))
    g.yaw = 1.12
    g.camera(0.1)
    assert(
      g.cam.position.y > g.pr.sample(g.cam.position.x, g.cam.position.z) + 0.45,
      'camera clears the tributary',
    )
    const { lifts, mechanisms, blocked } = await import('./game/depths.js')
    j.newGame(1)
    g.resetAt(j.shrines[0])
    g.open('Journal')
    ui.activate('shaft:0')
    assert(j.pin === w.shafts[0].pos, 'Journal points to the first descent')
    h.pos.copy(j.pin)
    tick(0.04)
    assert(g.near?.kind === 'lift', 'surface hoist')
    c.hp = 67
    c.sparks = 4
    c.meds[0] = 2
    testKey('KeyG')
    testKey('KeyG', false)
    tick(0.07)
    assert(g.under.active && g.display.interior === h.node.parent && h.pos.y === -44, 'separate lower world')
    assert(!story.root && c.live.length === 0 && !g.near, 'no surface interactions or immediate rebound')
    assert(c.hp === 67 && c.sparks === 4 && c.meds[0] === 2, 'descent preserves supplies')
    const firstZ = h.pos.z
    testKey('KeyW')
    tick(0.45)
    testKey('KeyW', false)
    tick(0.28)
    assert(h.pos.z < firstZ - 2 && !blocked(h.pos.x, h.pos.z), 'walk in Chainwell')
    g.open('Map')
    assert(
      document.querySelector('.lowerMap') && !document.getElementById('atlas'),
      'local map replaces atlas',
    )
    const follow = (id, point) => {
      g.open('Map')
      ui.activate('lower:' + id)
      g.guide()
      for (let i = 0; i < 1350 && g.course.length; i++) tick(0.032)
      tick(0.27)
      assert(h.pos.distanceTo(point) < 1.55, 'guided lower walk ' + id + ' from ' + g.area)
    }
    follow(8, mechanisms[3].pos)
    g.interact()
    assert(j.data.valves.length === 0 && g.message.includes('three feeder'), 'regulator needs feeders')
    for (const i of [1, 0, 2, 3]) {
      follow(5 + i, mechanisms[i].pos)
      assert(g.near?.kind === 'valve' && g.near.id === i, 'wheel in range ' + i)
      g.interact()
      const bag = j.data.bag.join()
      g.interact()
      assert(j.data.bag.join() === bag && j.data.valves.includes(i), 'valve pays once ' + i)
    }
    assert(
      new Journey(g.pr).data.valves.length === 4 && j.seal === 0,
      'saved the Rainworks independently of seals',
    )
    for (const i of [4, 3, 2, 1, 0]) {
      follow(i, lifts[i].pos)
      g.interact()
      tick(0.04)
      assert(
        !g.under.active && h.node.parent === g.scene && h.pos.distanceTo(w.shafts[i].pos) < 0.1,
        'return lift ' + i,
      )
      if (i !== 0) {
        g.interact()
        tick(0.06)
        assert(g.under.active, 're-enter lift ' + i)
      }
    }
    assert(j.data.depths.length === 9, 'all nine chambers discovered')
    j.newGame(1)
    assert(!j.data.valves.length && !j.data.depths.length, 'new journey clears the works')
    g.resetAt(j.shrines[0])
    tick(0.08)
    // Follow the same prologue path that a player chooses with the menu.
    ui.activate('start')
    ui.activate('level:1')
    g.begin()
    assert(h.pos.z > 4715 && j.data.approach, 'Heron Cut start')
    g.open('Map')
    ui.activate('region:7')
    assert(
      document.querySelector('.regioninfo').textContent.includes('Uncharted'),
      'fog hides the northern register',
    )
    ui.activate('region:0')
    assert(document.querySelector('.regioninfo').textContent.includes('Bells'), 'first register')
    ui.activate('witness:0')
    g.guide()
    tick(6.8)
    assert(g.near?.kind === 'witness', 'guide behind the waterfall')
    g.interact()
    assert(j.data.witnesses.includes(0) && j.data.spent === 2 && j.data.passes === 5, 'manifest and passes')
    tick(0.8)
    g.open('Journal')
    assert(document.querySelector('.inklog').textContent.includes('Wet imprint'), 'manifest in journal')
    g.open('Arsenal')
    c.meds = [1, 2]
    ui.activate('school:3')
    assert(
      j.data.weapon === 3 && h.equipped === 3 && j.data.edges.join() === '2,0' && c.meds[0] === 2,
      'paired school prepares both tools and preserves charges',
    )
    ui.activate('school:-1')
    g.resume()
    g.resetAt(j.stories[3].pos)
    readWitness(g, j.stories[3])
    assert(!j.data.witnesses.includes(3), 'cannot cast the key without the ledger')
    for (const story of j.stories.slice(1)) {
      g.resetAt(story.pos)
      tick(0.09)
      const keeper = j.wardens.find((e) => e.district === story.id)
      if (keeper) {
        assert(
          c.enemies.some((e) => e.rec === keeper),
          'keeper spawned ' + story.name,
        )
        readWitness(g, story)
        assert(!j.data.witnesses.includes(story.id), 'keeper blocks ' + story.name)
      }
      for (const enemy of c.enemies.filter((e) => !e.rec.story)) c.damage(enemy, 1e5, 1e4, 1)
      tick(0.08)
      assert(g.near?.kind === 'witness', 'witness prompt ' + story.name)
      if (story.id === 6) assert(w.hit(-37.71, -2096), 'gaol starts locked')
      g.interact()
      assert(j.data.witnesses.includes(story.id), 'collected ' + story.name)
      if (story.id === 6) {
        for (let k = 0; k < 30; k++) w.light(h.pos, (g.time += 0.05))
        assert(!w.hit(-37.71, -2096), 'counterweight lifts the bars')
      }
      if (keeper) assert(j.data.variants.includes(keeper.weapon), 'recovered ' + keeper.name)
    }
    assert(j.data.spent === 16 && j.data.forged.length === 4, 'eight marks and four weapons')
    g.resetAt(j.stories[2].pos)
    tick(0.12)
    assert(!c.enemies.some((e) => e.rec.id === 60), 'keeper remains defeated')
    g.resetAt(g.pr.point(...ferryStops[0]))
    tick(0.09)
    assert(g.near?.kind === 'ferry', 'free passage')
    const fare = j.data.passes
    g.interact()
    assert(h.pos.z === -14 && j.data.passes === fare, 'crossing costs no pass')
    g.open('Arsenal')
    ui.activate('relic:0')
    assert(!j.data.variants.includes(0) && j.data.forged.includes(0), 'switch back to original weapon')
    g.open('Choice')
    ui.activate('end:river')
    assert(!j.data.ending && g.menu === 'Choice', 'locked ending')
    ui.activate('end:dawn')
    assert(j.data.ending === 'dawn' && g.menu === 'Dawn', 'eight witnesses ending')
    g.resume()
    g.resetAt(j.shrines[0])
    tick(0.08)
    j.newGame(1)
    g.resetAt(j.shrines[0])
    const { study, tuition } = await import('./game/discipline.js')
    assert(!g.menu, 'panel stays closed across a delayed unlock (' + g.menu + ')')
    testKey('Digit6')
    testKey('Digit6', false)
    assert(
      g.menu === 'Skills' && document.querySelectorAll('.disciplines button').length === 12,
      'Rain School menu',
    )
    assert(!study(g, 'pursuit') && !study(g, 'invalid'), 'prerequisites and unknown moves')
    document.querySelector('[data-act="study:weft"]').click()
    ui.activate('study:catch')
    assert(
      j.data.lessons.length === 2 && j.data.bag[3] === 0 && !study(g, 'catch') && !study(g, 'flask'),
      'tuition and no duplicate skills',
    )
    j.data.bag[3] = 39
    for (const id of [
      'flask',
      'resolve',
      'ember',
      'nectar',
      'pursuit',
      'relay',
      'split',
      'sluice',
      'silence',
      'peal',
    ])
      assert(study(g, id), 'unlock ' + id)
    assert(tuition(j.data).paid === 31 && j.data.bag[3] === 8, 'exact tuition debit')
    g.resume()
    e = testFight()
    assert(!study(g, 'reset') && c.meds[0] === 4, 'no mid-fight refunds and extra flask')
    c.request('swift')
    tick(0.13)
    c.defend(true)
    assert(!c.move && c.combo === 1 && c.protect, 'retain contact through guard')
    c.guard = 2
    c.incoming(e, 'n')
    assert(c.guard === 14 && c.freeEdge && c.reed, 'catch and bank')
    c.request('breaker')
    assert(c.move.reversal && c.guard === 14, 'post-deflect reversal without cost')
    e.state = 'tell'
    e.timer = 0.64
    e.attack = 'n'
    e.string = 'rb'
    e.rec.story = false
    e.guard = 180
    tick(0.19)
    assert(!e.string && e.state === 'recover' && e.guard < 145, 'silence interrupts a gold attack')
    e = testFight()
    c.request('dodge')
    tick(0.217)
    c.request('swift')
    assert(c.move.kind === 'swift' && !c.inv, 'roll into exposed cut')
    e = testFight()
    e.pos.z -= 7
    c.request('breaker')
    tick(c.move.length - 0.06)
    e.state = 'tell'
    e.attack = 'b'
    e.timer = 0.125
    e.pos.z += 7
    c.defend(true)
    c.defend(false)
    assert(!c.protect && c.move.heavy, 'no early parry during heavy')
    tick(0.082)
    assert(c.protect > 0 && c.protect < c.window && !c.rmb, 'late defense tap retains remaining window')
    tick(0.086)
    assert(c.parries === 1, 'late guard meets the blue hit')
    e = testFight()
    c.damage(e, 1, 200, 0xffffff)
    assert(c.pursuit > 0, 'break offers pursuit')
    e.pos.copy(g.pr.point(0, 4641))
    c.request('swift')
    assert(c.move.warpTime > 0.2 && !c.pursuit, 'long-range pursuit consumed')
    tick(0.32)
    assert(h.pos.distanceTo(e.pos) < 2.5 && e.hp < e.hpMax - 1, 'swept pursuit contact')
    e = testFight()
    c.request('swift')
    c.switchWeapon(1)
    assert(c.switchCd === 3 && c.move.kind === 'switch', 'quick exchange')
    e.armored = true
    tick(0.14)
    assert(!e.armored, 'switch removes armour')
    e = testFight()
    c.hp = 20
    c.stun = 0.24
    c.request('dew')
    assert(!c.stun && c.inv && c.meds[0] === 3 && c.hp > 20, 'escape stagger with a charge')
    c.stun = 0.17
    c.meds[0] = 0
    c.request('dew')
    assert(c.stun === 0.17, 'empty medicine does not cancel stun')
    e = testFight()
    c.sparks = 0
    e.guard = 999
    e.rec.story = false
    for (let i = 0; i < 3; i++) {
      c.defend(true)
      c.incoming(e, 'n')
      c.defend(false)
    }
    assert(c.sparks === 1 && e.guard < 820, 'third bell shock')
    c.sparks = 0
    c.request('edgeB')
    assert(!c.freeEdge && c.sparks === 0, 'one free edge')
    e = testFight()
    c.meds[0] = 0
    e.state = 'broken'
    c.request('special')
    tick(0.7)
    assert(e.dead && c.meds[0] === 1 && c.tonic > 0, 'execution restores rain-dew and tonic')
    g.resetAt(j.shrines[0])
    const balance = j.data.bag[3]
    assert(
      JSON.parse(localStorage.getItem('orun5/journey')).lessons.length === 12,
      'techniques persisted to journey',
    )
    h.pos.x += 9
    assert(!study(g, 'reset'), 'refund requires bell')
    h.pos.x -= 9
    assert(
      study(g, 'reset') &&
        !study(g, 'reset') &&
        j.data.bag[3] === balance + 31 &&
        !j.data.lessons.length &&
        c.meds[0] === 3,
      'bell refunds exact payment once',
    )
    tick(0.08)
    return passed
  })
}
