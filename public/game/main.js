import { countPlay } from './playtime.js'
import { Expedition } from './expedition.js'
import { actOf } from './inquest.js'
import { RiverMirror } from './water.js'
import { districtAt, witnessPrompt, readWitness, legacies, elapse, ferryStops } from './covenants.js'
import { start as trailHead, inPass } from './hollow.js'
import { Undercity } from './undercity.js'
import { Passages } from './passages.js'
import { Stonework } from './stonework.js'
import { RegionAssetStreamer } from './streaming.js'
import { initCodecs, closeCodecs, rainForce, setCap } from './assets.js'
import { V, dir, angle, delta, dist, nearest, store, clamp } from './core.js'
import { loadAssets, surfaces, issues } from './assets.js'
import { Renderer } from './renderer.js'
import { World } from './world.js'
import { Province } from './road.js'
import { Journey } from './progression.js'
import { Actor } from './actors.js'
import { Effects } from './effects.js'
import { Combat } from './combat.js'
import { Input, loadSettings } from './settings.js'
import { Sound } from './audio.js'
import { UI } from './ui.js'
const $ = (id) => document.getElementById(id)

class Game {
  constructor(a, display) {
    this.assets = a
    this.cfg = loadSettings()
    this.sound = new Sound()
    this.display = display
    this.display.scene.environment = a.sky
    display.sky.material.uniforms.overcast.value = a.sky
    this.scene = this.display.scene
    this.cam = this.display.cam
    this.pr = new Province(a)
    this.j = new Journey(this.pr)
    this.surfaces = surfaces(a)
    this.world = new World(this.scene, a, this.surfaces, this.pr, this.j)
    this.mirror = new RiverMirror(this.world)
    this.hero = new Actor(this.scene, a, 'Kesara', this.j.shrines[0])
    this.j.player = this.hero.pos
    this.contacts = this.pr.data.contacts.map((q, i) => ({
      pos: i === 0 ? this.pr.point(2.96, 4642.5) : this.pr.point(...q),
      text: this.pr.legend.voices[i],
      model: this.pr.legend.voices[i].startsWith('Nila') ? 'Nila' : 'Tavi',
    }))
    // A bell-memory on the road beyond Tavi. Ila is still beneath the lake.
    this.contacts.push({
      pos: this.pr.point(-1.9, 4623),
      model: 'Ila',
      text: 'Echo of Ila   /   Two knocks, a breath, then one. Even under the water I’ll know it’s you.',
    })
    this.contacts.push(
      {
        pos: this.pr.point(2.18, 4616),
        model: 'Anji',
        summit: 95,
        text: 'Anji   /   My sister tied indigo to the eastern ridge. Hold your climbing grip and follow the flags. Her parcel is yours.',
      },
      {
        pos: this.pr.point(-86.1, 32),
        model: 'Varuk',
        summit: this.pr.hills.reduce((best, h) =>
          Math.hypot(h.x + 88, h.z - 32) < Math.hypot(best.x + 88, best.z - 32) ? h : best,
        ).id,
        text: 'Varuk   /   The spillway took our footpath. I marked the high ground. On the road, leap and cut before your feet touch stone.',
      },
    )
    this.contacts.push(
      {
        pos: this.pr.point(280.92, 3433.53),
        model: 'Anji',
        text: 'Runi   /   I can tell my boy’s stitch by touch. Bring me the manifest behind the waterfall above Loom.',
      },
      {
        pos: this.pr.point(-105.1, 120.37),
        model: 'Varuk',
        text: 'Leth   /   Bring me the cast sun. I can run the rope ferry with that.',
      },
    )
    this.fx = new Effects(this.scene, this.world)
    this.course = []
    this.waves = []
    this.menu = 'Home'
    this.combat = new Combat(this)
    this.passages = this.world.passages = new Passages(this)
    this.under = this.world.under = new Undercity(this)
    this.run = this.world.run = new Expedition(this)
    this.input = new Input(this)
    this.stonework = new Stonework(this)
    this.streamer = new RegionAssetStreamer(this)
    this.ui = new UI(this)
    this.time = 0
    this.frames = 0
    this.sample = 0
    this.uiTime = 0
    this.last = 0
    this.apply()
    this.home()
    this.loop = (now) => {
      const elapsed = this.last ? (now - this.last) * 0.001 : 0.016
      this.last = now
      countPlay(this, elapsed, document.hidden)
      this.frame(Math.min(0.078, elapsed))
      this.frames++
      this.sample += elapsed
      if (this.sample >= 0.58) {
        if (this.cfg.fps)
          $('fps').textContent =
            Math.round(this.frames / this.sample) +
            ' fps　' +
            ((this.sample * 1000) / this.frames).toFixed(1) +
            ' ms · ' +
            this.display.totalCalls +
            ' calls · ' +
            Math.round(this.display.triangles / 1000) +
            'k triangles · ' +
            this.display.r.info.memory.textures +
            ' textures · ' +
            this.streamer.active +
            ' · pack estimate ' +
            this.streamer.mib +
            ' MiB' +
            (this.stonework.material ? ' · Court ' + this.stonework.cap : '')
        this.frames = 0
        this.sample = 0
      }
      this.raf = requestAnimationFrame(this.loop)
    }
    this.raf = requestAnimationFrame(this.loop)
    window.addEventListener(
      'pagehide',
      (e) => {
        if (this.j.data.active) this.j.save()
        if (!e.persisted) this.dispose()
      },
      { once: true },
    )
  }
  apply() {
    const s = this.cfg
    store('options', s)
    this.display.apply(s)
    this.surfaces.setWet(s.wet)
    this.world.budget = s.lights
    this.world.points.forEach((l, i) => (l.visible = i < s.lights))
    this.world.mist.count = [0, 24, 42, 64][s.mist]
    rainForce.value = s.rain / 3
    setCap(s.cap)
    if (this.texCap && this.texCap !== s.cap) this.surfaces.resize(s.cap)
    this.texCap = s.cap
    this.fx.apply(s)
    this.sound.apply(s)
    $('fps').hidden = !s.fps
    const style = $('hud').style
    style.opacity = s.opacity / 100
    style.transform = 'scale(' + s.hud / 100 + ')'
    style.width = style.height = 10000 / s.hud + '%'
  }
  open(page) {
    if (!this.menu) this.ui.openedFromHome = false
    this.menu = page
    this.input.clear()
    this.input.release()
    this.ui.draw()
  }
  resume() {
    if (['Home', 'Boon', 'Fallen', 'Choice'].includes(this.menu)) return
    if (this.menu === 'Prologue') {
      this.begin()
      return
    }
    if (this.ui.openedFromHome) {
      this.home()
      return
    }
    this.menu = ''
    this.ui.draw()
    this.camera(0.016)
    this.ui.update()
    this.input.capture()
  }
  resetAt(p) {
    this.run.leave()
    this.under.leave()
    this.boom = 1
    this.transition = null
    this.waves = []
    this.course = []
    this.near = null
    this.noteEnd = 0
    this.area = 'Orun'
    this.yaw = Math.PI
    this.pitch = 0.16
    this.hero.facing = Math.PI
    this.hero.pos.copy(p)
    this.hero.flash = 0
    this.hero.slow = 0
    this.hero.spin = 0
    this.combat.reset()
    if (this.passages.posts.includes(this.j.pin)) this.j.mark(null, '')
    this.passages.reset()
    for (const weapon of this.hero.weapons) weapon.visible = true
    this.world.stream(p)
    this.npc?.dispose()
    this.npc = null
    this.contact = null
    this.fx.clear()
    this.hero.update(0.13, this.cam)
  }
  home() {
    this.trial = false
    this.resetAt(this.j.shrines[0])
    this.hero.facing = -0.24
    this.hero.update(0.14, this.cam)
    this.open('Home')
    this.ui.openedFromHome = true
  }
  begin(trial = false) {
    const d = this.j.data
    this.trial = trial
    this.trialCount = 0
    this.resetAt(
      !trial && d.approach ? this.pr.point(...trailHead) : this.j.shrines[trial ? 0 : d.checkpoint],
    )
    if (!trial && d.approach) this.pitch = 0.123
    if (!trial && d.inside != null) this.run.start(d.inside, true)
    this.ui.openedFromHome = false
    if (trial) this.nextDuel()
    else {
      if (d.chapter === 10 && !d.ending) {
        this.open('Choice')
        return
      }
      if (d.boons.length < Math.floor(d.chapter / 4)) {
        this.open('Boon')
        return
      }
      this.places(0.01)
    }
    this.menu = 'Resume'
    this.resume()
  }
  warp(i) {
    if (this.run.active) return
    if (this.under.active) return
    if (!this.j.data.shrines.includes(i) || this.combat.engaged || this.trial) return
    if (dist(this.hero.pos, this.j.shrines[i]) < 1.2) return this.note('Already at this shrine')
    if (!this.j.data.passes || this.transition || this.passages.action || this.combat.downed) return
    this.j.data.passes--
    this.j.data.approach = false
    this.j.data.checkpoint = i
    this.j.save()
    this.j.mark(null, '')
    this.begin()
  }
  note(s, duration = 1600) {
    this.message = s
    this.noteEnd = performance.now() + duration
  }
  nextDuel() {
    this.hero.pos.copy(this.j.shrines[0])
    this.yaw = Math.PI
    this.world.stream(this.hero.pos)
    const source = this.j.enemies[this.trialCount % 10]
    const rec = { ...source, pos: this.pr.point(0, 4640) }
    const enemy = this.combat.spawn(rec, this.trialCount)
    enemy.alert = true
    if (this.cfg.assist) this.combat.lock = enemy
  }
  defeated(e) {
    const c = this.combat,
      j = this.j,
      d = j.data
    c.hp = Math.min(c.hp + 18, c.maxHP)
    if (this.trial) {
      this.trialCount++
      d.record = Math.max(d.record, this.trialCount)
      j.save()
      this.transition = { time: 1.6, page: 'Duel' }
      return
    }
    const rec = e.rec
    if (rec.caseId != null) return this.run.defeated(rec)
    if (rec.band && !d.cleared.includes(rec.band)) {
      d.cleared.push(rec.band)
      j.save()
    }
    if (rec.side !== undefined && c.enemies.some((other) => other.rec.side === rec.side)) return
    if (
      rec.side !== undefined &&
      j.quests.find((q) => q.type !== 'chest' && q.id === rec.side)?.type === 'ambush' &&
      (d.waves[rec.side] || 0) < 2
    ) {
      d.waves[rec.side] = (d.waves[rec.side] || 0) + 1
      j.save()
      this.note('The next bell sounds')
      return
    }
    j.victory(rec)
    if (rec.district != null) {
      if (rec.weapon === d.weapon) this.hero.equip(d.weapon, d.levels[d.weapon])
      return this.note('Recovered ' + legacies[rec.weapon][0] + ' · Equipped in the Arsenal', 3600)
    }
    if (j.pin && dist(rec.pos, j.pin) < 5) j.mark(null, '')
    this.note(
      rec.name +
        '　 /　 ' +
        (rec.side !== undefined ? 'Mission complete' : rec.story ? 'Seal released' : 'Patrol defeated'),
      2400,
    )
    if (rec.story && (j.seal === 10 || j.seal % 4 === 0))
      this.transition = { time: 1.23, page: j.seal === 10 ? 'Choice' : 'Boon' }
  }
  fall() {
    if (!this.trial) {
      const act = this.j.data.times[this.j.seal]
      if (act && !this.j.data.ending) act.deaths++
      elapse(this.j.data, 1)
      this.j.save()
    }
    this.transition = { time: 1.15, page: 'Fallen' }
  }
  vector() {
    const d = this.input.down
    return dir(this.yaw)
      .multiplyScalar(d.has('forward') - d.has('back'))
      .addScaledVector(dir(this.yaw - Math.PI / 2), d.has('right') - d.has('left'))
      .normalize()
  }
  guide() {
    if (this.run.active) return this.run.guide()
    if (this.under.active) return this.under.guide()
    if (this.trial || this.combat.engaged || this.combat.downed) return
    if (this.passages.action) return
    if (this.course.length) {
      this.course = []
      return
    }
    const target = this.j.goal
    if (
      this.passages.active === 0 &&
      this.j.data.passages.loom === 3 &&
      dist(this.hero.pos, this.passages.resident.pos) < 13
    )
      return this.note('Walk beside Sen until he reaches shelter')
    this.course =
      dist(this.hero.pos, target) < 40 && this.passages.posts.includes(target)
        ? [target.clone()]
        : this.pr.path(this.hero.pos, target)
    this.stuck = 0
    this.lastPlace = this.hero.pos.clone()
  }
  travel() {
    const p = this.hero.pos
    if (!this.course.length) return this.vector()
    while (this.course.length && dist(this.course[0], p) < 0.82) this.course.shift()
    if (!this.course.length) return V()
    if (dist(this.lastPlace, p) > 0.08) {
      this.lastPlace.copy(p)
      this.stuck = 0
    }
    if (++this.stuck > 55) {
      this.course = []
      this.note('Road obstructed　 /　 Walk around the obstacle')
      return V()
    }
    const yaw = angle(p, this.course[0])
    this.yaw += 0.16 * delta(yaw - this.yaw)
    return dir(yaw)
  }
  places(dt) {
    if (this.run.active) return this.run.tick(dt)
    if (this.under.active) return this.under.tick()
    const j = this.j,
      d = j.data,
      c = this.combat,
      p = this.hero.pos
    if (this.trial) return
    this.passages.tick(dt)
    const place = nearest(p, j.locations, 178),
      index = j.locations.indexOf(place)
    this.area = inPass(p.x, p.z) ? 'Heron Cut' : index >= 0 ? this.pr.data.sites[index][2] : 'High country'
    const area = districtAt(p.z)
    if (dist(p, j.stories[area.id].pos) < 40) this.area = area.name
    if (place && dist(place, p) < 72 && !d.visited.includes(index)) {
      d.visited.push(index)
      j.save()
    }
    const person = nearest(p, this.contacts, 29)
    if (person !== this.contact) {
      this.npc?.dispose()
      this.npc = null
      this.contact = person
      if (person) {
        this.npc = new Actor(this.scene, this.assets, person.model, person.pos)
        this.npc.play(
          person.model === 'Varuk'
            ? 'Idle_FoldArms_Loop'
            : person.model === 'Anji'
              ? 'Idle_Talking_Loop'
              : 'Idle_Loop',
        )
        if (person.model === 'Ila') this.sound.fx('whisper', person.pos)
      }
    }
    if (this.npc) {
      this.npc.facing = angle(this.npc.pos, p)
      this.npc.update(dt, this.cam)
    }
    this.near = null
    if (c.engaged || c.downed) return
    const shrine = nearest(p, j.shrines, 5.5),
      i = j.shrines.indexOf(shrine)
    if (shrine && d.approach) {
      d.approach = false
      j.save()
    }
    if (shrine) {
      if (!d.shrines.includes(i) || d.checkpoint !== i) {
        if (!d.shrines.includes(i)) {
          d.shrines.push(i)
          d.passes += 2
        }
        d.checkpoint = i
        c.hp = c.maxHP
        c.rest()
        j.save()
        this.note('Shrine lit　 /　 Journey saved')
        this.sound.fx('bell')
      }
      this.near = { label: 'Rest at shrine', kind: 'rest' }
    }
    const memory = nearest(p, j.memories, 3.35),
      mi = j.memories.indexOf(memory)
    if (memory && !d.memories.includes(mi)) {
      d.memories.push(mi)
      c.hp = Math.min(c.maxHP, c.hp + 15)
      j.award([1, 1, 0])
      this.note(this.pr.legend.find_names[mi] + '　 /　 +3 vitality', 3000)
      this.sound.fx('whisper', memory)
    }
    if (person && dist(person.pos, p) < 2.95)
      this.near = { label: 'Speak to ' + person.text.split('/')[0].trim(), kind: 'talk' }
    const chest = nearest(
      p,
      j.quests.filter((q) => q.type === 'chest' && !d.treasures.includes(q.id)),
      2.87,
    )
    if (chest && chest.gate != null && !d.open.includes(chest.id)) {
      this.near = {
        kind: 'sealed',
        label: 'Use ' + ['Iron Grapple', 'Bashpole', 'Flaming Mane'][chest.gate],
      }
      return
    }
    if (chest) this.near = { kind: 'treasure', label: 'Open ' + chest.name, item: chest }
    const lift = this.under.surfacePrompt(p)
    if (lift && (!this.near || this.near.kind === 'rest')) this.near = lift
    const nearby = this.passages.nearby()
    if (nearby && (this.near?.kind !== 'talk' || nearby.range < dist(person.pos, p))) this.near = nearby
    this.near = witnessPrompt(this) || this.near
    if (
      d.longRoad &&
      index >= 0 &&
      actOf(index) <= d.chapter &&
      d.testimony[index] == null &&
      dist(p, place) < 4.8 &&
      (!this.near || dist(p, place) < 1.55)
    ) {
      this.near = {
        kind: 'ledger',
        id: index,
        label: (d.ledgers[index] ? 'Resume' : 'Enter') + ' · ' + this.pr.data.sites[index][2],
      }
    }
    if (
      j.pin &&
      !this.passages.posts.includes(j.pin) &&
      dist(j.pin, p) < 1.25 &&
      !j.quests.some((q) => q.pos === j.pin)
    )
      j.mark(null, '')
  }
  interact() {
    if (!this.near || this.combat.engaged || this.combat.downed || this.trial) return
    const { kind, item } = this.near
    if (this.run.active) return this.run.use()
    if (kind === 'ledger') return this.run.start(this.near.id)
    if (this.passages.action) return
    if (kind === 'witness') return readWitness(this, item)
    if (kind === 'ferry') {
      const end = this.pr.point(...ferryStops[1 - this.near.id])
      if (this.combat.move || this.transition || this.world.hit(end.x, end.z)) return
      this.hero.pos.copy(end)
      this.course = []
      this.boom = 1
      this.yaw = this.hero.facing = end.z < 0 ? Math.PI : 0
      this.near = null
      this.sound.fx('bell')
      this.note('Leth carries you across the Vows.')
      return
    }
    if (kind === 'lift') return this.under.travel(this.near.id)
    if (kind === 'valve') return this.under.turn(this.near.id)
    if (kind === 'passage') return this.passages.use()
    this.sound.fx('bell')
    if (kind === 'sealed') return
    if (kind === 'talk') {
      if (this.contact === this.contacts[0]) {
        const stage = this.j.data.passages.loom
        return this.note(
          'Tavi   /   ' +
            [
              'Sen is behind that gate. I left the key by the cart. Look for my strip of red cloth.',
              'See the two brass rings? Lift the bar between them.',
              'Sen is still in irons. Cut him loose before the patrol comes back.',
              'Bring him through the gate. Slowly. His legs have forgotten the road.',
              'Seventy-two. I counted his pulse without a drop of rain.',
            ][stage],
          4800,
        )
      }
      if (this.contact.text.startsWith('Runi') && this.j.data.witnesses.includes(1))
        return this.note('Runi   /   Tell Sen to follow the line of lanterns. I will wait.', 4300)
      if (this.contact.text.startsWith('Leth') && this.j.data.witnesses.includes(4))
        return this.note('Leth   /   Take the east ramp on the south bank. The boat is yours.', 4300)
      const hill = this.pr.hills[this.contact.summit]
      if (hill) {
        if (this.j.data.summits.includes(hill.id)) {
          this.note(
            this.contact.model === 'Anji'
              ? 'Anji   /   You found her flag. Now carry her name downriver.'
              : 'Varuk   /   You have seen the drowned road. Tell the ferryman where it ends.',
            5800,
          )
          return
        }
        this.j.mark(this.pr.point(hill.x, hill.z), hill.name + ' · summit')
      }
      this.note(this.contact.text, 5800)
      return
    }
    if (kind === 'rest') {
      this.combat.hp = this.combat.maxHP
      this.combat.rest()
      this.j.save()
      this.note('Vitality restored　 /　 Journey saved')
      return
    }
    const rewards = this.j.loot(item)
    this.near = null
    if (rewards) {
      this.fx.burst(item.pos, 0xffbc44, 46, 0.36)
      this.note(
        '+' + rewards[0] + ' Shards　 +' + rewards[1] + ' Amber' + (rewards[2] ? '　 +1 Seal' : ''),
        2900,
      )
    }
  }
  camera(dt) {
    const p = this.hero.pos,
      c = this.combat,
      cam = this.cam
    const zoom = this.cfg.dynamic ? this.passages.zoom : 0
    const fov = 55 - 7 * zoom + (this.cfg.dynamic ? Math.min(1, c.pulse * 4) * 7 : 0)
    cam.fov += (fov - cam.fov) * (1 - Math.exp(-dt * 15))
    cam.updateProjectionMatrix()
    if (this.ui.openedFromHome) {
      cam.position.copy(p).add(V(-0.3 + 0.18 * Math.sin(this.time * 0.24), 1.32, 2.34))
      cam.lookAt(p.clone().add(V(-1.61, 1.17, -0.65)))
      return
    }
    if (this.menu) return
    const focus = c.lock || (this.cfg.assist === 2 && c.engaged ? c.focus : null)
    if (focus) {
      const strength = c.lock ? 9 + 3 * this.cfg.assist : 4
      this.yaw += delta(angle(p, focus.pos) - this.yaw) * (1 - Math.exp(-strength * dt))
    } else if (!this.course.length && this.cfg.assist === 2 && this.input.down.has('forward')) {
      this.yaw += delta(this.hero.facing - this.yaw) * dt * 1.6
    }
    const cinematic = c.cutscene > 0,
      yaw = this.yaw + (cinematic ? 1.1 : 0)
    const r = cinematic ? 2.6 : focus ? 4.75 : 3.49 - 0.55 * zoom
    const center = p.clone().add(V(0, cinematic ? 1.1 : 1.4, 0)),
      right = dir(yaw - Math.PI / 2)
    const lift = Math.max(0, this.hero.body.position.y - this.hero.baseLift)
    this.viewLift = (this.viewLift || 0) + (0.41 * lift - (this.viewLift || 0)) * (1 - Math.exp(-dt * 13))
    center.y += this.viewLift
    const flank =
      focus &&
      nearest(
        p,
        c.enemies.filter((e) => e !== focus && e.alert),
        9,
      )
    this.shoulder =
      (this.shoulder ?? 0.82) + ((focus ? 1.32 : 0.82) - (this.shoulder ?? 0.82)) * (1 - Math.exp(-dt * 8))
    const off = dir(yaw)
      .multiplyScalar(-(r + (flank ? 1 : 0)) * Math.cos(this.pitch))
      .addScaledVector(right, this.shoulder)
    off.y = Math.sin(this.pitch) * r + (focus ? 0.65 : 0)
    const end = center.clone()
    for (let i = 1; i <= 18; i++) {
      const q = center.clone().addScaledVector(off, i / 18)
      if (i > 3 && this.world.hit(q.x, q.z, 0.13)) break
      end.copy(q)
    }
    const fraction = end.distanceTo(center) / off.length()
    this.boom = Math.min(fraction, (this.boom ?? fraction) + dt * 1.9)
    end.copy(center).addScaledVector(off, this.boom)
    if (this.under.active) end.y = Math.min(end.y, this.world.height(end.x, end.z) + 4.3)
    end.y = Math.max(end.y, this.world.height(end.x, end.z) + 0.49)
    if (!this.run.active && !this.under.active && !inPass(end.x, end.z)) {
      // The visual waterline sits above the walkable bed, especially on steep banks.
      end.y = Math.max(end.y, this.pr.sample(end.x, end.z) + 0.56)
    }
    const jitter = (0.083 * this.fx.impact * this.cfg.shake) / 100
    end.x += (Math.random() - 0.5) * jitter
    end.y += (Math.random() - 0.5) * jitter
    cam.position.copy(end)
    center.addScaledVector(right, cinematic ? -0.42 : focus ? 0.02 : 0.79)
    if (focus) center.y += clamp((focus.pos.y - p.y) * 0.4, -0.72, 0.75) - 0.18
    if (flank) center.lerp(flank.pos, 0.13)
    if (zoom && this.passages.action)
      center.lerp(this.passages.action.pos.clone().add(V(0, 1.15, 0)), 0.5 * zoom)
    cam.lookAt(center)
    cam.updateMatrixWorld()
  }
  simulate(dt) {
    if (this.menu) {
      if (this.ui.openedFromHome) this.hero.update(dt, this.cam)
      return
    }
    if (this.trial && dist(this.hero.pos, this.j.shrines[0]) > 19) {
      this.hero.pos.copy(this.j.shrines[0])
      this.note('Stay on the trial street')
    }
    if (!this.under.active) this.world.stream(this.hero.pos)
    for (let left = dt; left > 1e-7; left -= 1 / 60) this.combat.tick(Math.min(left, 1 / 60))
    if (this.combat.downed) this.hero.update(dt, this.cam)
    this.places(dt)
    if (this.transition && (this.transition.time -= dt) <= 0) {
      const { page } = this.transition
      this.transition = null
      if (page === 'Duel') this.nextDuel()
      else this.open(page)
    }
  }
  frame(dt) {
    this.time += dt
    this.simulate(dt)
    this.camera(dt)
    this.sound.update(this, dt)
    if (this.under.active) {
      this.under.layer.update(this.time, this.hero.pos, this.under.done)
    } else {
      if (!this.run.active) this.stonework.update(this.hero.pos, this.cfg.cap)
      if (!this.run.active) this.streamer.update(this.hero.pos, this.cfg.cap)
      this.fx.plumes(this.time, this.hero.pos)
      this.world.light(this.hero.pos, this.time)
      this.fx.sense(this.combat, this.cam)
      this.world.cull(this.cam)
      if (!this.run.active) this.mirror.update(this.display, this.hero.pos)
      this.fx.tick(dt, this.hero, !this.menu && this.combat.swinging, this.combat.infusion > 0)
    }
    this.calibrator?.draw(dt)
    if (!this.menu && (this.uiTime -= dt) <= 0) {
      this.ui.update()
      this.uiTime = 0.052
    }
    this.display.render(this.hero.pos, this.fx.impact, Math.min(1, this.combat.pulse * 3), this.combat.eye)
  }
  dispose() {
    this.run.leave()
    this.disposed = true
    this.passages.reset()
    this.stonework.clear()
    this.mirror.dispose()
    this.streamer.dispose()
    closeCodecs()
    this.calibrator?.dispose()
    cancelAnimationFrame(this.raf)
    this.npc?.dispose()
    this.hero.dispose()
    for (const e of this.combat.live) e.dispose()
    const resources = new Set()
    for (const scene of [this.scene, this.under.layer?.scene])
      scene?.traverse((obj) => {
        if (obj.isInstancedMesh) obj.dispose()
        if (obj.geometry) resources.add(obj.geometry)
        for (const m of [].concat(obj.material || [])) {
          resources.add(m)
          for (const t of Object.values(m)) if (t?.isTexture) resources.add(t)
        }
      })
    for (const resource of resources) resource.dispose()
    this.assets.closeCast()
    this.assets.sky.dispose()
    this.display.dispose()
    this.sound.ctx?.close()
    Object.values(this.sound.streams).forEach((el) => el.pause())
  }
}
async function start() {
  try {
    const display = new Renderer($('world'), null)
    initCodecs(display.r)
    setCap(loadSettings().cap)
    const a = await loadAssets((ratio) => {
      document.querySelector('progress').value = ratio
      $('status').textContent = 'Preparing the mountain road　 ' + Math.floor(ratio * 100) + '%'
    })
    const game = new Game(a, display)
    if (issues.length) $('status').textContent = 'Using fallback materials'
    $('boot').hidden = true
    await a.finish()
    if (!game.disposed) {
      game.world.restart()
      game.assets.revision = (game.assets.revision || 0) + 1
    }
    return game
  } catch (error) {
    $('status').textContent = 'Start the local server and enable WebGL 2. ' + error.message
    throw error
  }
}
export const ready = start()
