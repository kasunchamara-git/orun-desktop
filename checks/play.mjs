// Run via the Playwright harness in a fresh, isolated browser context.
export async function test(page) {
  await page.waitForFunction(() => document.getElementById('boot').hidden, null, {
    timeout: 120000,
    polling: 200,
  })
  return await page.evaluate(async () => {
    const g = await (await import('./game/main.js')).ready
    const { issues } = await import('./game/assets.js')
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
    g.warp(0)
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
    return passed
  })
}
