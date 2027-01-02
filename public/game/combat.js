import { credit } from './writs.js'
import { patrons } from './depositions.js'
import { learned, dewCapacity, onFinish, onDefense } from './discipline.js'
import { school, technique as schoolHit, legacies } from './covenants.js'
import { offerReed, link, stepLink } from './links.js'
import { locomotion, aim, technique, advance } from './footwork.js'
import { edge, utilities } from './edges.js'
import { phrase, telegraph, signature, stepHazards } from './bosses.js'
import { arts, cast, waveStep } from './arts.js'
import { V, dir, angle, delta, dist, clamp, nearest } from './core.js'
import { weapons, stats } from './weapon.js'
import { sideRole } from './cast.js'
import { Actor } from './actors.js'
const types = {
  swift: {
    hp: 88,
    guard: 76,
    speed: 3.64,
    range: 2.25,
    scale: 1,
    weapon: 1,
    pattern: 'nbrn',
    clips: ['Sword_Regular_A', 'Sword_Regular_B', 'Sword_Dash'],
  },
  heavy: {
    hp: 151,
    guard: 132,
    speed: 2.24,
    range: 3.2,
    scale: 1.14,
    weapon: 2,
    pattern: 'brnb',
    clips: ['Sword_Regular_C', 'Sword_Attack'],
  },
  beast: {
    hp: 188,
    guard: 106,
    speed: 3.12,
    range: 2.98,
    scale: 1.29,
    weapon: 0,
    pattern: 'rnbn',
    clips: ['Zombie_Scratch', 'Melee_Hook', 'Sword_Dash'],
  },
  elite: {
    hp: 225,
    guard: 144,
    speed: 3.51,
    range: 3.38,
    scale: 1.16,
    weapon: 3,
    pattern: 'brrnb',
    clips: ['Sword_Attack', 'Sword_Dash', 'Sword_Regular_B'],
  },
}
const cueColor = { d: 0x351144, b: 0x229eff, r: 0xff190a, n: 0xffd899 }
const windows = [0.092, 0.15, 0.21]
export class Combat {
  constructor(game) {
    this.game = game
    this.hero = game.hero
    this.j = game.j
    this.fx = game.fx
    this.world = game.world
    this.live = []
    this.reset()
  }
  reset() {
    for (const a of this.live) a.dispose()
    this.live = []
    this.velocity = V()
    this.climbing = this.atRidge = false
    this.hero.bank = this.hero.tuck = this.hero.reach = 0
    this.hero.travelTurn = this.hero.twist = this.hero.kick = 0
    this.hero.body.position.y = this.hero.baseLift
    this.lock = null
    this.move = null
    this.buffer = null
    this.cd = [0, 0, 0]
    this.freeze = 0
    this.stun = 0
    this.protect = 0
    this.rmb = false
    this.shield = false
    this.inv = 0
    this.counter = 0
    this.dodgeCd = 0
    this.heavyWindow = 0
    this.streakTime = 0
    this.streak = 0
    this.combo = 0
    this.elapsed = 0
    this.pendingWeapon = null
    this.comboTime = 0
    this.breakStep = 0
    this.switchCd = 0
    this.essence = 30 * this.j.data.boons.filter((i) => i === 1).length
    this.rest()
    Object.assign(this, {
      crouch: false,
      eye: 0,
      eyeCd: 0,
      tonic: 0,
      glint: 0,
      pursuit: 0,
      freeEdge: 0,
      queuedGuard: 0,
      guardHeld: false,
      chain: 0,
      chainTarget: null,
      hazards: [],
      pulse: 0,
      swapWard: 0,
      holdSwift: 0,
      parries: 0,
      parryTime: 0,
      reed: 0,
      vault: 0,
      reedTarget: null,
      vaultTarget: null,
      foot: 0,
    })
    this.hp = this.maxHP
    this.infusion = 0
    this.downed = false
    this.cutscene = 0
    this.hero.variants = this.j.data.variants
    this.hero.equip(this.j.data.weapon, this.j.data.levels[this.j.data.weapon])
    this.hero.play('Sword_Idle')
  }
  get refillDuration() {
    return learned(this, 'relay') ? 3 : 4.5
  }
  get maxGuard() {
    return 100 + this.j.data.capacity * 10 + 2 * Math.floor(patrons(this.j.data, 3) / 4)
  }
  rest() {
    this.guard = this.maxGuard
    this.sparks = 6
    this.meds = this.j.data.medicines.map((v) => (v ? 3 : dewCapacity(this)))
  }
  charm(i) {
    return this.j.data.charms.includes(i)
  }
  get execute() {
    const p = this.hero.pos
    return nearest(
      p,
      this.enemies.filter(
        (e) =>
          (e.state === 'broken' ||
            (!e.alert && !e.rec.story && Math.abs(delta(angle(e.pos, p) - e.facing)) > 2)) &&
          dist(p, e.pos) < 3.86 &&
          this.world.sight(p, e.pos),
      ),
      3.86,
    )
  }
  get maxHP() {
    return 100 + 3 * this.j.data.memories.length + 25 * this.j.data.boons.filter((n) => n === 2).length
  }
  get weapon() {
    const i = this.j.data.weapon
    const w = stats(i, this.j.data.levels[i])
    w.break *= 1 + 0.1 * this.j.data.nodes[i] + 0.01 * Math.floor(patrons(this.j.data, 1) / 2)
    if (this.j.data.variants.includes(i)) w.name = legacies[i][0]
    return w
  }
  get window() {
    return windows[this.game.cfg.timing]
  }
  get enemies() {
    return this.live.filter((e) => !e.dead)
  }
  get engaged() {
    return this.live.some((e) => e.alert && !e.dead)
  }
  get swinging() {
    let a = this.move
    return !!a?.strike && a.time >= a.begin && a.time <= a.end
  }
  get recovering() {
    return this.move?.strike && this.move.time > this.move.end
  }
  get focus() {
    return this.lock && !this.lock.dead ? this.lock : nearest(this.hero.pos, this.enemies, 13)
  }
  note(s, ms = 1500) {
    this.game.note(s, ms)
  }
  spawn(rec, trial = 0) {
    const archer =
      rec.archer ||
      (rec.caseId == null && rec.district == null && !rec.story && rec.type === 'swift' && rec.id % 3 === 0)
    const t = { ...types[rec.type] },
      factor = [0.76, 1, 1.22][this.j.data.difficulty]
    if (archer) t.range = 13
    if (rec.story && [2, 3, 8].includes(rec.id)) t.approach = 7
    const p = rec.pos
    const e = new Actor(this.game.scene, this.game.assets, rec.model, p, t.scale + (rec.story ? 0.055 : 0))
    const boost =
      (rec.story ? 1.43 + rec.id * 0.123 : rec.district != null ? 1.47 : rec.side !== undefined ? 1.25 : 1) *
      (1 + trial * 0.15)
    Object.assign(e, {
      rec,
      archer,
      armored: rec.type === 'heavy',
      string: '',
      phrases: 0,
      burn: 0,
      bleed: 0,

      t,
      hpMax: Math.ceil(t.hp * boost * factor),
      maxGuard: Math.ceil(t.guard * Math.sqrt(boost) * factor),
      step: 0,
      state: 'idle',
      timer: 0,
      alert: false,
      dead: false,
      breath: 0,
      phase: 0,
    })
    if (archer) e.rec.name = 'Bell archer'
    e.hp = e.hpMax
    e.guard = e.maxGuard
    e.equip(rec.district != null || rec.caseId != null ? rec.weapon : t.weapon, rec.story ? 2 : 0)
    if (rec.type === 'beast') e.weapons.forEach((s) => (s.visible = false))
    e.facing = rec.story ? angle(e.pos, this.hero.pos) : Math.PI
    this.live.push(e)
    return e
  }
  stream() {
    const p = this.hero.pos
    this.live = this.live.filter((e) => {
      if (e.dead ? e.timer <= 0 : dist(e.pos, p) > 61) {
        if (this.lock === e) this.lock = null
        e.dispose()
        return false
      }
      return true
    })
    if (this.game.trial) return
    if (this.game.run?.active) return this.game.run.streamEnemies()
    for (const list of [this.j.enemies, this.j.wardens])
      for (const rec of list) {
        if (
          (rec.story && (rec.id !== this.j.seal || this.j.outstanding >= 0)) ||
          this.j.data.kills.includes(rec.id) ||
          dist(rec.pos, p) > 47
        )
          continue
        if (!this.live.some((e) => e.rec === rec)) this.spawn(rec)
      }
    for (const q of this.j.quests) {
      if (q.type === 'chest' || this.j.data.missions.includes(q.id) || dist(q.pos, p) > 13) continue
      if (this.live.some((e) => e.rec.side === q.id)) continue
      this.game.course = []
      if (q.clue && !this.j.data.traced.includes(q.id)) {
        this.note('Read the roadside scent with Mind’s Eye')
        continue
      }
      const wave = this.j.data.waves[q.id] || 0
      this.note(
        q.type.toUpperCase() + ' / ' + q.name + (q.type === 'ambush' ? ' · ' + (wave + 1) + '/3' : ''),
        2300,
      )
      for (let k = 0; k < (q.type === 'ambush' ? (wave === 2 ? 3 : 2) : 1); k++) {
        const band = q.id + '/' + wave + '/' + k
        if (this.j.data.cleared.includes(band)) continue
        const rec = {
          band,
          side: q.id,
          pos: q.pos.clone(),
          name: q.name,
          type: q.type === 'hunt' ? 'beast' : k ? 'swift' : q.type === 'duel' ? 'elite' : 'heavy',
          archer: k === 1 && wave !== 1,
          model: sideRole(q, k),
        }
        rec.pos.z += (k + 1) * 2.35
        rec.pos.y = this.world.height(rec.pos.x, rec.pos.z)
        const e = this.spawn(rec)
        e.alert = true
        if (!this.lock && this.game.cfg.assist) this.lock = e
      }
    }
  }
  cycle(step = 1, force = false) {
    const candidates = this.enemies
      .filter((e) => dist(e.pos, this.hero.pos) < 21)
      .sort((a, b) => dist(a.pos, this.hero.pos) - dist(b.pos, this.hero.pos))
    if (!candidates.length) {
      this.lock = null
      return
    }
    const i = candidates.indexOf(this.lock)
    this.lock =
      i < 0 ? candidates[0] : !force ? null : candidates[(i + step + candidates.length) % candidates.length]
  }
  switchWeapon(i) {
    if (i === this.j.data.weapon || this.cutscene > 0 || this.downed) return
    if (this.move && this.move.kind !== 'swift') {
      this.buffer = { action: 'swap' + i, life: 0.18 }
      return
    }
    const link =
      this.move?.kind === 'swift' ||
      (this.heavyWindow > 0 && this.combo > 0 && this.comboTime > 0 && !this.move)
    if (link) {
      this.move = null
      this.buffer = null
    }
    this.swapWard = 0.26
    this.pendingWeapon = null
    this.combo = 0
    this.j.data.weapon = i
    this.hero.equip(i, this.j.data.levels[i])
    if (this.switchCd <= 0) {
      this.guard = this.maxGuard
      this.essence = Math.min(100, this.essence + Math.floor(patrons(this.j.data, 2) / 3))
      this.switchCd = this.refillDuration
    }
    this.j.save()
    this.game.sound.fx('brush')
    this.note(this.weapon.name, 980)
    if (link) this.request('switch')
  }
  defend(down, shift) {
    if (!down) {
      this.guardHeld = false
      this.rmb = false
      this.shield = false
      return
    }
    if (this.stun > 0 || this.cutscene > 0 || this.downed) return
    const timely = this.enemies.some(
      (e) =>
        e.state === 'tell' && e.timer <= this.window + 0.02 && dist(e.pos, this.hero.pos) < e.t.range + 1.2,
    )
    if (!timely && this.glint > 0) {
      this.request('perfect')
      return
    }
    if (!timely && (shift || (this.heavyWindow > 0 && (!this.move || this.recovering)))) {
      if (this.move?.strike && this.move.kind === 'swift') {
        this.buffer = { action: 'breaker', life: 0.18 }
      } else this.request('breaker')
      return
    }
    if (this.move?.kind === 'swift' || (this.move?.kind === 'reed' && this.recovering)) {
      if (!learned(this, 'weft') || !this.move.rewarded) this.combo = 0
      this.move = null
      this.heavyWindow = 0
      this.buffer = null
    }
    if (this.move) {
      // Timestamp late guard taps against the original press, never extending the parry.
      if (this.move.strike && this.move.length - this.move.time < this.window) {
        this.queuedGuard = this.window
        this.guardHeld = true
        this.buffer = null
      }
      return
    }
    this.rmb = true
    this.protect = this.window
    this.hold = 0
    this.hero.play('Sword_Block', 1.49, true, true)
  }
  request(action) {
    if (
      this.game.under.active &&
      !['leap', 'slide', 'crouch', 'dodge', 'dew', 'lotus', 'eye', 'cycleEdge'].includes(action) &&
      !action.startsWith('swap')
    )
      return
    if (this.downed) return
    if (action === 'special' && this.chain > 0 && this.chainTarget && !this.chainTarget.dead) {
      if (!this.move?.landed) {
        this.queuedChain = true
        return
      }
      const next = this.chainTarget
      this.chain = 0
      this.chainTarget = null
      this.fx.ghost(this.hero)
      this.finisher(next, true)
      return
    }
    if (this.cutscene > 0) return
    if (this.stun > 0) {
      if (
        !['dew', 'lotus'].includes(action) ||
        !learned(this, 'resolve') ||
        !this.meds[Number(action === 'lotus')]
      )
        return
      this.stun = 0
      this.inv = Math.max(0.22, this.inv)
      return utilities(this, action)
    }
    if (action === 'swift' && this.move?.kind === 'dodge' && this.move.time >= 0.2 && learned(this, 'weft')) {
      this.move = null
      this.buffer = null
      this.inv = 0
    }
    if (action.startsWith('swap')) return this.switchWeapon(+action.at(-1))
    if (action === 'crouch' && this.game.input.down.has('step') && !this.engaged && !this.move)
      action = 'slide'
    if (['eye', 'dew', 'lotus', 'crouch', 'cycleEdge'].includes(action)) return utilities(this, action)
    if (link(this, action)) return
    if (action === 'swift' && ['leap', 'vaultCut'].includes(this.move?.kind) && this.move.time < 0.55) {
      if (this.move.dive) return
      this.move.dive = true
      this.hero.swing('Sword_Attack', 1.48, Math.max(0.035, 0.56 - this.move.time))
      return
    }
    if (action === 'swift' && this.glint > 0) action = 'perfect'
    if (action === 'perfect') {
      if (!this.glint || (this.move && !['swift', 'breaker'].includes(this.move.kind))) return
      this.glint = 0
      this.move = null
      this.buffer = null
    }
    if (action === 'special' && this.execute && this.move?.kind === 'swift') this.move = null
    this.game.course = []
    if (action === 'dodge') {
      if (
        this.dodgeCd > 0 ||
        (this.move && this.move.kind !== 'swift' && !(this.move.kind === 'reed' && this.recovering))
      ) {
        this.buffer = { action, life: 0.18 }
        return
      }
      this.rmb = false
      this.shield = false
      this.protect = 0
      this.buffer = null
      const d = this.game.vector()
      if (!d.lengthSq()) d.copy(dir(this.hero.facing)).negate()
      this.move = { kind: 'dodge', time: 0, length: 0.382, vec: d, from: this.hero.pos.clone() }
      this.inv = 0.252
      this.dodgeCd = 0.475
      this.hero.play('Roll', 3.41, true, true)
      this.game.sound.fx('swing')
      return
    }
    if (this.move) {
      this.buffer = { action, life: 0.18 }
      return
    }
    this.crouch = false
    if (['leap', 'kick', 'slide'].includes(action)) return technique(this, action)
    if (action === 'edgeA' || action === 'edgeB')
      return edge(this, this.j.data.edges[action === 'edgeA' ? 0 : 1])
    if (action === 'special') {
      const broken = this.execute
      if (broken) {
        this.finisher(broken)
        return
      }
      if (this.essence < 55) {
        this.note('Surge needs 55 Essence')
        return
      }
      this.essence -= 55
    }
    if (action === 'breaker' && this.guard < 14) {
      this.note('Recover Sha-Chi')
      return
    }
    if (action === 'breaker') this.guard -= 14
    if (arts.some((art) => art.action === action)) {
      cast(this, action)
      return
    }
    this.rmb = this.shield = false
    this.protect = 0
    const i = this.j.data.weapon,
      w = this.weapon,
      heavy = action === 'breaker',
      burst = action === 'special'
    const last = this.comboTime > 0 ? this.combo : 0
    const step = heavy ? this.breakStep || 0 : last
    this.breakStep = heavy ? (step + 1) % 2 : 0
    this.combo = action === 'swift' ? (step + 1) % 4 : 0
    this.comboTime = 0.91
    const enhanced = ['switch', 'perfect', 'draw'].includes(action)
    const candidate = aim(this, action === 'swift' && this.pursuit > 0 ? 9 : 3.500001)
    const chase = candidate && dist(this.hero.pos, candidate.pos) > 3.500001
    if (chase) {
      this.pursuit = 0
      this.fx.ghost(this.hero)
      this.note('CHASE THE WAKE', 620)
    }
    const length = chase
      ? 0.48
      : enhanced
        ? 0.29
        : burst
          ? 0.685
          : heavy
            ? w.interval * 1.37
            : w.interval * (step === 3 ? 1.24 : 1)
    const heading = candidate
      ? angle(this.hero.pos, candidate.pos)
      : this.lock
        ? angle(this.hero.pos, this.lock.pos)
        : this.game.yaw
    const clip = chase
      ? 'Sword_Dash'
      : enhanced
        ? action === 'switch'
          ? w.clips[2]
          : 'Sword_Dash'
        : burst
          ? ['Sword_Regular_C', 'Sword_Regular_Combo', 'Sword_Heavy_Combo', 'Sword_Attack'][i]
          : heavy
            ? step
              ? 'Sword_Attack'
              : 'Sword_Regular_C'
            : w.clips[step]
    this.hero.swing(clip, w.speed, length * (chase ? 0.57 : 0.425))
    this.move = {
      kind: action,
      enhanced,
      tier: this.j.data.levels[i],
      time: 0,
      length,
      warpTime: chase ? 0.255 : 0.12,
      begin: length * (chase ? 0.46 : 0.29),
      end: length * 0.688,
      strike: true,
      hit: new Set(),
      step,
      heading,
      turnFrom: this.hero.facing,
      warp: candidate,
      from: this.hero.pos.clone(),
      w,
      i,
      heavy,
      burst,
      bonus: this.counter > 0,
    }
    this.game.sound.fx('swing')
    if (enhanced) {
      this.note({ perfect: 'BLADE FLASH', switch: 'SWITCH STRIKE', draw: 'CRIMSON IAIDO' }[action])
      this.fx.ring(this.hero.pos, w.color, w.reach, 0.27, this.hero.facing)
    }
    if (burst) this.pulse = 0.29
    if (burst) {
      this.inv = 0.45
      this.note(w.burst)
      this.fx.ring(this.hero.pos, w.color, [5, 4, 5.8, 6][i], 0.61)
      this.fx.burst(this.hero.pos, w.color, 36, 0.52)
    }
  }
  finisher(e, chained = false) {
    this.queuedChain = false
    this.buffer = null
    this.chainTarget = chained
      ? null
      : nearest(
          e.pos,
          this.enemies.filter((o) => o !== e && this.world.sight(e.pos, o.pos)),
          5.5,
        )
    this.chain = this.chainTarget ? 0.8 : 0
    this.pulse = 0.34
    if (chained) {
      const pos = e.pos.clone().addScaledVector(dir(angle(e.pos, this.hero.pos)), 1.2)
      if (!this.world.hit(pos.x, pos.z)) {
        this.hero.pos.copy(pos)
        this.hero.pos.y = this.world.height(pos.x, pos.z)
      }
    }
    this.rmb = this.shield = false
    this.cutscene = 0.86
    this.inv = 1.01
    this.hero.facing = angle(this.hero.pos, e.pos)
    this.hero.swing('Sword_Heavy_Combo', 1.54, 0.29)
    this.move = {
      kind: 'finisher',
      time: 0,
      length: 0.86,
      begin: 0.29,
      end: 0.54,
      strike: true,
      warp: e,
      from: this.hero.pos.clone(),
      i: this.j.data.weapon,
      w: this.weapon,
      hit: new Set(),
    }
    this.note('SEVER THE THREAD', 1150)
    this.game.sound.fx('ghost')
  }
  ghost(e) {
    const p = this.hero.pos
    this.fx.ghost(this.hero)
    let dest = e.pos.clone().addScaledVector(dir(e.facing), -1.5)
    if (this.world.hit(dest.x, dest.z))
      for (const a of [0.44, -0.44, 0.96, -0.96, 1.5, -1.5]) {
        const q = e.pos.clone().addScaledVector(dir(e.facing + a), -1.5)
        if (!this.world.hit(q.x, q.z)) {
          dest = q
          break
        }
      }
    if (!this.world.hit(dest.x, dest.z) && this.world.sight(p, dest)) {
      p.copy(dest)
      p.y = this.world.height(p.x, p.z)
    }
    this.hero.facing = angle(p, e.pos)
    this.inv = 0.51
    this.counter = 0.79
    e.slow = this.charm(1) ? 0.7 : 0.5
    e.armored = false
    this.pulse = 0.31
    this.fx.ring(p, 0x28f7eb, 2.61, 0.32)
    this.essence = Math.min(100, this.essence + 17)
    this.move = null
    this.buffer = null
    if (this.lock === e) this.game.yaw = this.hero.facing
    this.hero.play('Sword_Idle')
    offerReed(this, e)
    this.note('GHOST-STEP', 850)
    this.game.sound.fx('ghost')
  }
  stop(ms) {
    this.freeze = Math.max(this.freeze, (ms * 0.001 * this.game.cfg.hitstop) / 100)
  }
  damage(e, amount, posture, color, heavy = false) {
    if (e.dead) return
    e.hp = Math.max(0, e.hp - amount * (1 + this.j.data.boons.filter((i) => i === 0).length * 0.14))
    e.flash = heavy ? 0.72 : 0.36
    if (amount > 5 && !e.armored) {
      e.reaction = heavy ? 1 : 0.55
      if (heavy && !e.rec.story) e.recoil = 2.4
    }
    e.alert = true
    e.breath = 2.9
    e.guard = Math.max(0, e.guard - posture)
    this.fx.burst(e.pos, color, heavy ? 53 : 19, heavy ? 0.79 : 0.34)
    this.game.sound.fx('impact', e.pos)
    if (heavy) this.stop(58)
    if ((e.hp === 0 || (!e.guard && e.state !== 'broken')) && learned(this, 'pursuit')) this.pursuit = 1.8
    if (e.hp === 0) {
      e.dead = true
      e.timer = 1.3
      e.cue.visible = false
      e.play('Death01', 1.78, true, true)
      this.game.defeated(e)
      if (this.lock === e) {
        this.lock = null
        if (this.game.cfg.assist && this.engaged) this.cycle()
      }
    } else if (!e.guard && e.state !== 'broken') {
      credit(this.game.run, 'break')
      e.state = 'broken'
      e.timer = 2.85
      e.cue.visible = false
      e.play('Hit_Knockback', 0.86, true, true)
      this.note('GUARD BROKEN    /    FINISH', 1470)
      this.game.sound.fx('shatter', e.pos)
    } else if (e.hp < e.hpMax * 0.5 && e.rec.story && !e.phase) {
      e.phase = 1
      this.fx.ring(e.pos, 0xff261a, 2.85)
    }
  }
  strike(a, cuts) {
    const { w, i, heavy, burst } = a,
      p = this.hero.pos,
      finish = a.kind === 'finisher',
      spin = i === 3 && (a.step === 3 || heavy)
    const reach = a.kind === 'draw' ? 4.5 : burst ? [5, 4, 5.8, 6][i] : w.reach
    const inside = (q) =>
      dist(p, q) <= reach &&
      (burst || spin || Math.abs(delta(angle(p, q) - this.hero.facing)) < (heavy ? 1.98 : w.arc)) &&
      this.world.sight(p, q)
    if (!a.triggered) {
      a.triggered = true
      if (i === 3 && a.tier >= 3 && burst)
        for (const foe of this.enemies) {
          const d = dist(p, foe.pos)
          if (d < 10 && d > 2)
            this.world.move(
              foe.pos,
              p
                .clone()
                .sub(foe.pos)
                .multiplyScalar(1 - 2 / d),
            )
        }
      if (i === 2 && a.tier >= 1 && (heavy || burst)) {
        this.fx.ring(p, 0xe29041, 5)
        for (const foe of this.enemies)
          if (dist(p, foe.pos) < 5 && this.world.sight(p, foe.pos)) {
            foe.armored = false
            this.damage(foe, 6, 27, w.color)
          }
        if (a.tier === 3 && burst)
          this.game.waves.push({
            pos: p.clone(),
            yaw: this.hero.facing,
            life: 0.6,
            power: 2,
            hits: new Set(),
          })
      }
    }
    for (const e of this.enemies) {
      if (a.hit.has(e)) continue
      if (finish) {
        if (e !== a.warp) continue
        a.hit.add(e)
        credit(this.game.run, 'execute')
        this.damage(e, e.hp + 1, 100, w.color, true)
        a.landed = true
        this.guard = this.maxGuard
        this.sparks = Math.min(6, this.sparks + 1)
        onFinish(this)
        this.stop(65)
        if (this.queuedChain) this.request('special')
        continue
      }
      if (!inside(e.pos)) continue
      a.hit.add(e)
      if (heavy || burst || (a.kind === 'switch' && learned(this, 'split'))) e.armored = false
      else if (e.armored && Math.abs(delta(angle(e.pos, p) - e.facing)) < 1.4) {
        this.game.sound.fx('clang', e.pos)
        this.damage(e, 0, 5, w.color)
        continue
      }
      if (!a.rewarded) {
        a.rewarded = true
        const run = this.game.run
        if (run?.active) {
          if (a.kind === 'switch') {
            credit(run, 'switch')
            if (i === 0 && e.bleed > 0) credit(run, 'stitch')
          }
          if (a.kind === 'perfect') credit(run, 'perfect')
          if (e.burn > 0) credit(run, 'burn')
          if (burst) credit(run, 'burst')
          if ((this.streak + 1) % 6 === 0) credit(run, 'chain')
        }
        if (heavy || (a.kind === 'swift' && [1, 2].includes(a.step))) this.glint = 0.22
        if (a.kind === 'perfect') {
          this.essence = Math.min(100, this.essence + 22)
          this.fx.burst(e.pos, 0xffffff, 82, 0.84)
        }
        if (a.bonus && i === 0 && a.tier >= 1) this.hp = Math.min(this.maxHP, this.hp + 10)
      }
      if (i === 1 && a.tier >= 2 && a.step === 2 && !a.echo) {
        a.echo = true
        this.fx.ghost(this.hero)
        this.fx.line(p, e.pos, w.color, 0.23)
        this.damage(e, w.damage, 18, w.color)
      }
      if (i === 1 && a.tier >= 1) e.bleed = Math.min(5, e.bleed + 1)
      const bonus =
        (a.enhanced ? (a.kind === 'switch' ? 1.45 : 2.2) : 1) *
        (a.step === 3 ? 1.43 : 1) *
        (a.bonus ? (i === 0 ? 1.91 : 1.46) : 1)
      const { extra, pressure, scale } = schoolHit(this, e, a)
      const flame = this.infusion > 0
      const power =
        (burst ? [3.7, 5.3, 3.35, 3.85][i] : heavy ? 1.45 : 1) * w.damage * bonus + (flame ? 11 * w.magic : 0)
      this.damage(
        e,
        (power * scale) / cuts + extra,
        pressure +
          (w.break *
            (a.kind === 'switch' && this.charm(2) ? 1.25 : 1) *
            (a.kind === 'perfect' ? 2 : 1) *
            (burst ? 2.7 : heavy ? 2.38 : 1) *
            bonus) /
            cuts,
        flame ? 0xff7332 : w.color,
        (heavy || burst || a.step === 3) && a.beat === cuts - 1,
      )
      if (!burst) {
        this.essence = Math.min(100, this.essence + (w.essence * (this.charm(3) ? 1.15 : 1)) / cuts)
        this.streakTime = 2.4
        this.streak++
        this.j.data.record = Math.max(this.streak, this.j.data.record)
        if (!heavy) this.heavyWindow = 0.48
      }
      if (flame || spin || i === 1) this.fx.ring(e.pos, flame ? 0xff6520 : w.color, spin ? 3.72 : 1.27, 0.23)
    }
    if (burst && i === 0 && !a.burstHealed) this.hp = Math.min(this.maxHP, this.hp + 19)
    if (burst && i === 0) a.burstHealed = true
    if (this.game.under.active) return
    for (const obj of this.world.breakables) {
      if (
        obj.dead ||
        dist(p, obj.pos) > reach ||
        (!burst && Math.abs(delta(angle(p, obj.pos) - this.hero.facing)) > 1.9)
      )
        continue
      obj.dead = true
      obj.group.visible = false
      this.j.broken.add(obj.key)
      this.fx.burst(obj.pos, 0xe19742, 53, 0.34)
      this.game.sound.fx('impact', obj.pos)
      this.essence = Math.min(100, this.essence + 7)
      this.guard = Math.min(this.maxGuard, this.guard + 9)
      this.note('Supply cache    /    +7 Essence')
    }
  }
  incoming(e, override, area = false) {
    if (this.downed) return
    const p = this.hero.pos,
      kind = override || e.attack
    const dodge = this.move?.kind === 'dodge' && this.move.time <= this.window
    const origin = dodge ? this.move.from : p
    if (!area && (dist(origin, e.pos) > e.t.range + 0.56 || !this.world.sight(origin, e.pos))) return
    if (kind === 'd') {
      if (this.inv > 0 || this.swapWard > 0) return
      this.guard = 0
      this.shield = this.rmb = false
      this.protect = 0
      this.note('DEVOURED · Switch weapon')
      this.game.sound.fx('drain', e.pos)
      return
    }
    if (dodge) {
      onDefense(this, false)
      credit(this.game.run, 'step')
      this.ghost(e)
      return
    }
    if (this.inv > 0) return
    if (kind !== 'r' && this.protect > 0) {
      this.protect = 0
      this.counter = 0.83
      this.fx.burst(p, 0xffb251, 65, 0.85)
      if (school(this.j.data) === 2) this.essence = Math.min(100, this.essence + 8)
      this.parries = this.parryTime > 0 ? this.parries + 1 : 1
      this.parryTime = 1.25
      onDefense(this, true)
      credit(this.game.run, 'parry')
      this.pulse = 0.18
      this.game.sound.fx('clang', e.pos, this.parries)
      this.fx.burst(p, 0xffd89a, Math.min(45, this.parries * 11), 0.35)
      if (!this.game.trial && this.j.data.passages.sluice === 'ward')
        this.hp = Math.min(this.maxHP, this.hp + 4)
      this.hp = Math.min(
        this.maxHP,
        this.hp + (this.charm(0) ? 6 : 0) + Math.floor(patrons(this.j.data, 0) / 6),
      )
      const riposte = this.j.data.weapon === 3 && this.j.data.levels[3] >= 1
      if (riposte) this.hero.swing('Sword_Dash', 1.6, 0.13)
      this.damage(e, riposte ? 27 : 1, kind === 'b' ? 80 : 53, 0xffd49e)
      if (kind === 'b' && !e.dead) this.ghost(e)
      else {
        offerReed(this, e)
        this.note('PERFECT DEFLECT', 800)
        this.essence = Math.min(100, this.essence + 14)
      }
      this.stop(50)
      return
    }
    if (kind === 'n' && this.shield && this.guard >= 18) {
      this.guard -= 18
      this.fx.burst(p, 0xffbe6e, 19, 0.29)
      this.game.sound.fx('clang')
      return
    }
    this.streak = 0
    this.hp = Math.max(
      0,
      this.hp - [0.69, 1, 1.31][this.j.data.difficulty] * (kind === 'r' ? 39 : kind === 'b' ? 32 : 17),
    )
    this.guard = Math.max(0, this.guard - 14)
    if (this.hp > 0 && this.move?.heavy && this.move.i === 2 && this.move.tier >= 2) {
      this.inv = 0.23
      return
    }
    this.reed = this.vault = 0
    this.queuedGuard = 0
    this.stun = 0.28
    this.inv = 0.53
    this.move = null
    this.buffer = null
    this.rmb = this.shield = false
    this.hero.flash = 1
    this.hero.play('Hit_Chest', 1.2, true, true)
    this.fx.burst(p, 0xff220f, 29, 0.88)
    this.game.sound.fx('impact', e.pos)
    if (this.hp <= 0) {
      this.downed = true
      this.hero.play('Death01', 1.7, true, true)
      this.game.fall()
    }
  }
  enemy(e, dt) {
    if (e.dead) {
      e.timer -= dt
      e.update(dt, this.game.cam)
      return
    }
    if (e.burn > 0 || e.bleed > 0) {
      e.burn = Math.max(0, e.burn - dt)
      e.bleed = Math.max(0, e.bleed - dt * 0.74)
      e.dot = (e.dot || 0) - dt
      if (e.dot <= 0) {
        e.dot = 0.6
        this.damage(e, (e.burn ? 8 : 0) + e.bleed * 2, 1, 0xff3a13)
        if (e.dead) return
      }
    }
    if ((e.rec.story || e.rec.rank) && e.hp < e.hpMax * 0.5) e.phase = 1
    const p = this.hero.pos,
      d = dist(e.pos, p),
      speed = e.slow > 0 ? 0.25 : 1
    e.slow = Math.max(0, e.slow - dt)
    dt *= speed
    if (e.recoil > 0.02) {
      this.world.move(e.pos, dir(angle(p, e.pos)).multiplyScalar(e.recoil * dt))
      e.recoil *= Math.exp(-6 * dt)
    }
    e.update(dt, this.game.cam)
    e.travelTurn = 0
    e.timer -= dt
    e.breath -= dt
    if (d > 24 && e.alert) {
      e.alert = false
      e.state = 'idle'
      e.cue.visible = false
    }
    if (e.state === 'broken') {
      if (e.timer <= 0) {
        e.guard = e.maxGuard
        e.state = 'idle'
        e.timer = 0.42
      }
      return
    }
    if (e.breath <= 0) e.guard = Math.min(e.maxGuard, e.guard + 8 * dt)
    if (
      !e.alert &&
      d <
        (this.crouch && !e.rec.story ? (Math.abs(delta(angle(e.pos, p) - e.facing)) < 0.78 ? 6 : 1) : 13.5) &&
      this.world.sight(p, e.pos)
    ) {
      e.alert = true
      this.game.course = []
      if (!this.lock && this.game.cfg.assist) this.lock = e
    }
    if (!e.alert) {
      const c = e.rec.pos.clone()
      if (e.rec.caseId == null && e.rec.district == null && !e.rec.story && e.rec.side === undefined)
        c.z += Math.sin(this.elapsed * 0.76 + e.rec.id) * 4.27
      if (dist(c, e.pos) > 0.46) {
        e.facing = angle(e.pos, c)
        this.world.move(e.pos, dir(e.facing).multiplyScalar(dt * 1.5))
        e.play('Walk_Loop', 1.1)
      } else e.play('Sword_Idle')
      return
    }
    if (e.state === 'tell') {
      e.cue.visible = true
      if (e.attack === 'd') this.fx.vortex(e)
      if (e.rec.id === 8 && e.attack === 'r')
        e.body.position.y = e.baseLift + 2.1 * Math.sin(Math.PI * clamp(e.timer / e.duration, 0, 1))
      const fraction = clamp(e.timer / e.duration, 0, 1)
      e.cue.scale.setScalar(0.44 + fraction * 1.39)
      e.cue.material.color.set(cueColor[e.attack]).multiplyScalar(e.timer <= this.window ? 5 : 1.55)
      if (e.timer > this.window) e.facing += delta(angle(e.pos, p) - e.facing) * (1 - Math.exp(-dt * 21))
      else if (!e.flag) {
        e.flag = true
        this.fx.burst(e.pos, cueColor[e.attack], 10, 0.12)
        const attackClip = e.archer
          ? 'Spell_Simple_Shoot'
          : e.rec.type === 'beast'
            ? e.t.clips[e.step % e.t.clips.length]
            : e.attack === 'b'
              ? 'Sword_Attack'
              : e.attack === 'r'
                ? 'Sword_Regular_C'
                : e.attack === 'd'
                  ? 'Sword_Dash'
                  : e.t.clips[e.step % e.t.clips.length]
        e.swing(attackClip, 1.48, e.timer)
      }
      if (e.timer <= 0) {
        e.state = 'recover'
        e.timer = (e.phase ? 0.39 : 0.75) + (e.rec.type === 'heavy' ? 0.21 : 0)
        e.cue.visible = false
        e.body.position.y = e.baseLift
        if (signature(this, e)) this.incoming(e)
        if (e.string.length && e.state === 'recover') e.timer = 0.062
      }
      return
    }
    if (e.state === 'recover' && e.timer > 0) return
    // Separate an ambushing pair without letting either push the player through a wall.
    for (const other of this.live) {
      if (other === e || other.dead) continue
      if (dist(other.pos, e.pos) < 1.15) {
        const side = dir(angle(other.pos, e.pos))
        this.world.move(e.pos, side.multiplyScalar(dt * 1.7))
      }
    }
    e.facing += delta(angle(e.pos, p) - e.facing) * (1 - Math.exp(-dt * 17))
    const leader = this.enemies.find(
      (o) => o.alert && !o.archer && (o.state === 'tell' || o.string.length) && o.state !== 'broken',
    )
    if (leader && leader !== e && !e.archer && d < 6) {
      this.world.move(e.pos, dir(e.facing + 1.57).multiplyScalar(dt * 1.68))
      e.travelTurn = 1.45
      e.play('Walk_Loop')
      return
    }
    if (d > (e.t.approach || e.t.range) - 0.45 || !this.world.sight(p, e.pos)) {
      const start = e.pos.clone()
      this.world.move(e.pos, dir(e.facing).multiplyScalar(dt * e.t.speed))
      if (dist(start, e.pos) < dt * 0.39)
        this.world.move(e.pos, dir(e.facing + 1.22).multiplyScalar(dt * e.t.speed))
      e.play('Jog_Fwd_Loop', e.rec.type === 'beast' ? 1.35 : 1.17)
    } else if (e.timer <= 0) {
      const follow = e.string.length > 0
      if (!follow) e.string = phrase(e)
      e.attack = e.string[0]
      e.string = e.string.slice(1)
      e.step++
      e.aim = p.clone()
      e.duration = e.timer =
        (e.attack === 'n' ? 0.55 : e.attack === 'b' ? 0.72 : 0.87) *
        [1.24, 1, 0.86][this.j.data.difficulty] *
        (e.phase ? 0.85 : 1)
      if (follow) e.duration *= 0.64
      telegraph(this, e)
      e.timer = e.duration
      e.state = 'tell'
      e.flag = false
      e.play(
        e.archer
          ? 'Spell_Simple_Idle_Loop'
          : e.rec.type === 'beast'
            ? 'Zombie_Idle_Loop'
            : e.attack === 'd'
              ? 'Spell_Simple_Idle_Loop'
              : e.attack === 'r'
                ? 'Sword_Idle'
                : 'Sword_Block',
        0.77,
        true,
        true,
      )
      if (e.attack !== 'n')
        this.game.sound.fx(e.attack === 'd' ? 'drain' : e.attack === 'b' ? 'warn' : 'red', e.pos)
    }
  }
  tick(real) {
    if (this.downed) return
    const dt = Math.max(0, real - this.freeze)
    this.freeze = Math.max(0, this.freeze - real)
    if (!dt) return
    this.elapsed += dt
    if ((this.streakTime -= dt) <= 0) this.streak = 0
    for (const k of [
      'glint',
      'pursuit',
      'freeEdge',
      'queuedGuard',
      'eye',
      'eyeCd',
      'tonic',
      'chain',
      'pulse',
      'parryTime',
      'reed',
      'vault',
      'swapWard',
      'stun',
      'inv',
      'protect',
      'counter',
      'heavyWindow',
      'comboTime',
      'switchCd',
      'dodgeCd',
      'infusion',
      'cutscene',
    ])
      this[k] = Math.max(0, (this[k] || 0) - dt)
    if (!this.reed) this.reedTarget = null
    if (!this.vault) this.vaultTarget = null
    if (this.tonic > 0) {
      this.hp = Math.min(this.maxHP, this.hp + dt * (3 + this.j.data.potency))
      this.guard = Math.min(this.maxGuard, this.guard + dt * 11)
    }
    stepHazards(this, dt)
    if (this.game.input.down.has('swift') && this.j.data.weapon === 0 && this.j.data.levels[0] >= 2) {
      this.holdSwift += dt
      if (this.holdSwift > 0.43 && !this.move) {
        this.request('draw')
        this.holdSwift = -99
      }
    } else this.holdSwift = 0
    this.cd = this.cd.map((x) => Math.max(0, x - dt))
    if (this.buffer) {
      this.buffer.life -= dt
      if (this.buffer.life <= 0) this.buffer = null
    }
    if (this.buffer && !this.move && this.stun <= 0 && (this.buffer.action !== 'dodge' || !this.dodgeCd)) {
      const { action } = this.buffer
      this.buffer = null
      this.request(action)
    }
    const h = this.hero,
      a = this.move
    h.bank = h.tuck = h.reach = 0
    h.kick = h.travelTurn = 0
    h.body.position.y = h.baseLift
    if (a || this.stun) {
      this.velocity.set(0, 0, 0)
      this.climbing = false
    }
    h.spin = 0
    if (a?.i === 3 && (a.burst || a.heavy || a.step === 3))
      h.spin = 6.283185 * clamp((a.time - a.begin + 0.035) / (a.end - a.begin + 0.07), 0, 1)
    if (a) {
      const prev = a.time
      a.time += dt
      advance(this, a, dt)
      if (a.kind === 'work' && this.game.passages.active !== 3)
        h.reach = Math.sin(Math.PI * clamp(a.time / a.length, 0, 1))
      if (a.heading != null && prev < 0.081) {
        const f = Math.min(1, a.time / Math.min(0.08, a.begin))
        h.facing = a.turnFrom + delta(a.heading - a.turnFrom) * f * f * (3 - 2 * f)
      }
      if (a.dest) h.pos.lerpVectors(a.from, a.dest, Math.min(1, a.time / 0.3))
      const warpTime = a.warpTime ?? 0.12
      if (
        a.warp &&
        !a.warp.dead &&
        prev < warpTime &&
        Math.abs(a.from.y - a.warp.pos.y) < 2.5 &&
        this.world.sight(h.pos, a.warp.pos)
      ) {
        const v = a.warp.pos.clone().sub(a.from)
        v.y = 0
        const d = v.length(),
          u = clamp(a.time / warpTime, 0, 1)
        const desired = a.from
          .clone()
          .addScaledVector(
            v.normalize(),
            clamp(d - 1.4, 0, warpTime > 0.12 ? 7.6 : 2.1) * u * u * (3 - 2 * u),
          )
        this.world.move(h.pos, desired.sub(h.pos))
      }
      if (a.kind === 'dodge')
        this.world.move(h.pos, a.vec.clone().multiplyScalar(dt * 12 * (1 - a.time / a.length)))
      if (a.kind === 'reed' || a.kind === 'vaultCut') stepLink(this, a, dt)
      else if (a.strike && a.time >= a.begin && a.time <= a.end) {
        const cuts =
          a.kind === 'finisher'
            ? 1
            : a.i === 1
              ? a.burst
                ? a.tier === 3
                  ? 8
                  : 5
                : a.heavy
                  ? 1
                  : 2
              : a.i === 0 && a.burst && a.tier === 3
                ? 2
                : 1
        const beat = Math.min(cuts - 1, Math.floor(((a.time - a.begin) * cuts) / (a.end - a.begin)))
        if (beat !== a.beat) {
          a.beat = beat
          a.hit.clear()
          if (a.burst && cuts > 1)
            this.fx.ring(h.pos, a.w.color, 2.55 + beat * 0.43, 0.18, h.facing + beat * 1.36)
        }
        this.strike(a, cuts)
      }
      if (a.kind === 'swift' && a.time > a.end && this.buffer?.action === 'swift') a.time = a.length
      if (a.kind === 'swift' && a.time > a.end && !this.buffer && !a.release) {
        const recovery = {
          Sword_Regular_A: 'Sword_Regular_A_Rec',
          Sword_Regular_B: 'Sword_Regular_B_Rec',
          Melee_Hook: 'Melee_Hook_Rec',
        }[h.clipName]
        if (recovery) h.play(recovery, 1.4, true)
        a.release = true
      }
      if (a.time >= a.length) {
        this.move = null
        if (this.queuedGuard > 0) {
          this.rmb = this.guardHeld
          this.hold = 0
          this.protect = this.queuedGuard
          this.queuedGuard = 0
          this.buffer = null
          this.hero.play('Sword_Block', 1.49, true, true)
        }
        if (this.pendingWeapon != null) this.switchWeapon(this.pendingWeapon)
        if (this.buffer && !(this.buffer.action === 'dodge' && this.dodgeCd)) {
          const b = this.buffer
          this.buffer = null
          this.request(b.action)
        }
      }
    } else if (this.stun <= 0) {
      if (this.pendingWeapon != null) this.switchWeapon(this.pendingWeapon)
      if (this.rmb) {
        this.hold += dt
        this.shield = this.hold > Math.max(0.125, this.window) && this.guard > 0
      }
      this.guard = clamp(this.guard + dt * (this.shield ? -7 : this.rmb ? 0 : 16), 0, this.maxGuard)
      if (this.guard <= 0) this.shield = this.rmb = false
      locomotion(this, dt)
    }
    if (a?.i === 3 && a.tier >= 2 && a.heavy)
      h.body.position.y += 0.84 * Math.sin(Math.PI * clamp(a.time / a.length, 0, 1))
    for (const weapon of h.weapons)
      weapon.visible = !this.climbing && !(a?.kind === 'work' && this.game.passages.active !== 3)
    h.update(dt, this.game.cam)
    if (!this.game.under.active) this.stream()
    if (this.lock && (this.lock.dead || dist(h.pos, this.lock.pos) > 23)) this.lock = null
    for (const e of this.live) this.enemy(e, dt)
    waveStep(this, dt)
  }
}
