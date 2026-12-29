import { arts, cast, waveStep } from './arts.js'
import { V, dir, angle, delta, dist, clamp, nearest } from './core.js'
import { weapons, stats } from './weapon.js'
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
const cueColor = { b: 0x229eff, r: 0xff190a, n: 0xffd899 }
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
    this.guard = 100
    this.hp = this.maxHP
    this.infusion = 0
    this.downed = false
    this.cutscene = 0
    this.hero.equip(this.j.data.weapon, this.j.data.levels[this.j.data.weapon])
    this.hero.play('Sword_Idle')
  }
  get maxHP() {
    return 100 + 3 * this.j.data.memories.length + 25 * this.j.data.boons.filter((n) => n === 2).length
  }
  get weapon() {
    const i = this.j.data.weapon
    return stats(i, this.j.data.levels[i])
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
    const t = types[rec.type],
      factor = [0.76, 1, 1.22][this.j.data.difficulty]
    const p = rec.pos
    const e = new Actor(this.game.scene, this.game.assets, rec.model, p, t.scale + (rec.story ? 0.055 : 0))
    const boost =
      (rec.story ? 1.43 + rec.id * 0.123 : rec.side !== undefined ? 1.25 : 1) * (1 + trial * 0.15)
    Object.assign(e, {
      rec,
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
    e.hp = e.hpMax
    e.guard = e.maxGuard
    e.equip(t.weapon, rec.story ? 2 : 0)
    if (rec.type === 'beast') e.weapons.forEach((s) => (s.visible = false))
    e.facing = angle(e.pos, this.hero.pos)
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
    for (const rec of this.j.enemies) {
      if (
        (rec.story && rec.id !== this.j.seal) ||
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
      this.note((q.type === 'hunt' ? 'HUNT    /    ' : 'AMBUSH    /    ') + q.name, 2300)
      for (let k = 0; k < (q.type === 'hunt' ? 1 : 2); k++) {
        const rec = {
          side: q.id,
          pos: q.pos.clone(),
          name: q.name,
          type: q.type === 'hunt' ? 'beast' : k ? 'swift' : 'elite',
          model: q.type === 'hunt' ? (q.id % 4 ? 'Thorn' : 'Rahu') : k ? 'Nila' : 'Vey',
        }
        rec.pos.z += k * 2.35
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
    if (this.move?.strike && this.move.time <= this.move.end) {
      this.pendingWeapon = i
      return
    }
    this.pendingWeapon = null
    this.combo = 0
    this.j.data.weapon = i
    this.hero.equip(i, this.j.data.levels[i])
    if (this.switchCd <= 0) {
      this.guard = Math.min(100, this.guard + 22)
      this.switchCd = 0.78
    }
    this.j.save()
    this.game.sound.fx('brush')
    this.note(weapons[i].name, 980)
  }
  defend(down, shift) {
    if (!down) {
      this.rmb = false
      this.shield = false
      return
    }
    if (this.stun > 0 || this.cutscene > 0 || this.downed) return
    const timely = this.enemies.some(
      (e) =>
        e.state === 'tell' && e.timer <= this.window + 0.02 && dist(e.pos, this.hero.pos) < e.t.range + 1.2,
    )
    if (!timely && (shift || this.heavyWindow > 0)) {
      if (this.move?.strike && this.move.kind === 'swift') {
        this.buffer = { action: 'breaker', life: this.move.length - this.move.time + 0.08 }
      } else this.request('breaker')
      return
    }
    if (this.recovering) {
      this.move = null
      this.buffer = null
    }
    if (this.move) return
    this.rmb = true
    this.protect = this.window
    this.hold = 0
    this.hero.play('Sword_Block', 1.49, true, true)
  }
  request(action) {
    if (this.downed || this.cutscene > 0 || this.stun > 0) return
    this.game.course = []
    if (action === 'dodge') {
      if (this.dodgeCd > 0 || (this.move && !this.recovering)) return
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
      if (this.move.length - this.move.time < 0.21) this.buffer = { action, life: 0.245 }
      return
    }
    if (action === 'special') {
      const broken = nearest(
        this.hero.pos,
        this.enemies.filter((e) => e.state === 'broken'),
        3.86,
      )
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
    const length = burst ? 0.685 : heavy ? w.interval * 1.37 : w.interval * (step === 3 ? 1.24 : 1)
    let candidate = nearest(this.hero.pos, this.enemies, 3.500001)
    if (candidate && !this.world.sight(this.hero.pos, candidate.pos)) candidate = null
    if (candidate) this.hero.facing = angle(this.hero.pos, candidate.pos)
    else this.hero.facing = this.game.yaw
    const clip = burst
      ? ['Sword_Regular_C', 'Sword_Regular_Combo', 'Sword_Heavy_Combo', 'Sword_Attack'][i]
      : heavy
        ? step
          ? 'Sword_Attack'
          : 'Sword_Regular_C'
        : w.clips[step]
    this.hero.swing(clip, w.speed, length * 0.425)
    this.move = {
      kind: action,
      time: 0,
      length,
      begin: length * 0.29,
      end: length * 0.688,
      strike: true,
      hit: new Set(),
      step,
      warp: candidate,
      from: this.hero.pos.clone(),
      w,
      i,
      heavy,
      burst,
      bonus: this.counter > 0,
    }
    this.game.sound.fx('swing')
    if (burst) {
      this.inv = 0.45
      this.note(w.burst)
      this.fx.ring(this.hero.pos, w.color, [5, 4, 5.8, 6][i], 0.61)
      this.fx.burst(this.hero.pos, w.color, 36, 0.52)
    }
  }
  finisher(e) {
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
    if (!this.world.hit(dest.x, dest.z)) {
      p.copy(dest)
      p.y = this.world.height(p.x, p.z)
    }
    this.hero.facing = angle(p, e.pos)
    this.inv = 0.51
    this.counter = 0.79
    e.slow = 0.5
    this.fx.ring(p, 0x28f7eb, 2.61, 0.32)
    this.essence = Math.min(100, this.essence + 17)
    this.move = null
    this.buffer = null
    if (this.lock === e) this.game.yaw = this.hero.facing
    this.hero.play('Sword_Idle')
    this.note('GHOST-STEP', 850)
    this.game.sound.fx('ghost')
  }
  stop(ms) {
    this.freeze = Math.max(this.freeze, (ms * 0.001 * this.game.cfg.hitstop) / 100)
  }
  damage(e, amount, posture, color, heavy = false) {
    if (e.dead) return
    e.hp = Math.max(0, e.hp - amount * (1 + this.j.data.boons.filter((i) => i === 0).length * 0.14))
    e.flash = 1
    e.alert = true
    e.breath = 2.9
    e.guard = Math.max(0, e.guard - posture)
    this.fx.burst(e.pos, color, heavy ? 53 : 19, heavy ? 0.79 : 0.34)
    this.game.sound.fx('impact')
    if (heavy) this.stop(58)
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
      e.state = 'broken'
      e.timer = 2.85
      e.cue.visible = false
      e.play('Hit_Knockback', 0.86, true, true)
      this.note('GUARD BROKEN    /    FINISH', 1470)
      this.game.sound.fx('clang')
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
    const reach = burst ? [5, 4, 5.8, 6][i] : w.reach
    const inside = (q) =>
      dist(p, q) <= reach &&
      (burst || spin || Math.abs(delta(angle(p, q) - this.hero.facing)) < (heavy ? 1.98 : w.arc)) &&
      this.world.sight(p, q)
    for (const e of this.enemies) {
      if (a.hit.has(e)) continue
      if (finish) {
        if (e !== a.warp) continue
        a.hit.add(e)
        this.damage(e, e.hp + 1, 100, w.color, true)
        this.stop(65)
        continue
      }
      if (!inside(e.pos)) continue
      a.hit.add(e)
      const bonus = (a.step === 3 ? 1.43 : 1) * (a.bonus ? (i === 0 ? 1.91 : 1.46) : 1)
      const flame = this.infusion > 0
      const power =
        (burst ? [3.7, 5.3, 3.35, 3.85][i] : heavy ? 1.45 : 1) * w.damage * bonus +
        (flame ? 11 * w.magic : 0)
      this.damage(
        e,
        power / cuts,
        (w.break * (burst ? 2.7 : heavy ? 2.38 : 1) * bonus) / cuts,
        flame ? 0xff7332 : w.color,
        (heavy || burst || a.step === 3) && a.beat === cuts - 1,
      )
      if (!burst) {
        this.essence = Math.min(100, this.essence + w.essence / cuts)
        this.streakTime = 2.4
        this.streak++
        this.j.data.record = Math.max(this.streak, this.j.data.record)
        if (!heavy) this.heavyWindow = 0.48
      }
      if (flame || spin || i === 1)
        this.fx.ring(e.pos, flame ? 0xff6520 : w.color, spin ? 3.72 : 1.27, 0.23)
    }
    if (burst && i === 0 && !a.burstHealed) this.hp = Math.min(this.maxHP, this.hp + 19)
    if (burst && i === 0) a.burstHealed = true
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
      this.game.sound.fx('impact')
      this.essence = Math.min(100, this.essence + 7)
      this.guard = Math.min(100, this.guard + 9)
      this.note('Supply cache    /    +7 Essence')
    }
  }
  incoming(e) {
    if (this.downed) return
    const p = this.hero.pos,
      kind = e.attack
    const dodge = this.move?.kind === 'dodge' && this.move.time <= this.window
    const origin = dodge ? this.move.from : p
    if (dist(origin, e.pos) > e.t.range + 0.56 || !this.world.sight(origin, e.pos)) return
    if (dodge) {
      this.ghost(e)
      return
    }
    if (this.inv > 0) return
    if (kind !== 'r' && this.protect > 0) {
      this.protect = 0
      this.counter = 0.83
      this.fx.burst(p, 0xffb251, 65, 0.85)
      this.game.sound.fx('clang')
      this.damage(e, 1, kind === 'b' ? 80 : 53, 0xffd49e)
      if (kind === 'b' && !e.dead) this.ghost(e)
      else {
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
    this.stun = 0.28
    this.inv = 0.53
    this.move = null
    this.buffer = null
    this.rmb = this.shield = false
    this.hero.flash = 1
    this.hero.play('Hit_Chest', 1.2, true, true)
    this.fx.burst(p, 0xff220f, 29, 0.88)
    this.game.sound.fx('impact')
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
    const p = this.hero.pos,
      d = dist(e.pos, p),
      speed = e.slow > 0 ? 0.25 : 1
    e.slow = Math.max(0, e.slow - dt)
    dt *= speed
    e.update(dt, this.game.cam)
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
    if (!e.alert && d < 13.5 && this.world.sight(p, e.pos)) {
      e.alert = true
      this.game.course = []
      if (!this.lock && this.game.cfg.assist) this.lock = e
    }
    if (!e.alert) {
      const c = e.rec.pos.clone()
      if (!e.rec.story && e.rec.side === undefined) c.z += Math.sin(this.elapsed * 0.76 + e.rec.id) * 4.27
      if (dist(c, e.pos) > 0.46) {
        e.facing = angle(e.pos, c)
        this.world.move(e.pos, dir(e.facing).multiplyScalar(dt * 1.5))
        e.play('Walk_Loop', 1.1)
      } else e.play('Sword_Idle')
      return
    }
    if (e.state === 'tell') {
      e.cue.visible = true
      const fraction = clamp(e.timer / e.duration, 0, 1)
      e.cue.scale.setScalar(0.44 + fraction * 1.39)
      e.cue.material.color.set(cueColor[e.attack]).multiplyScalar(e.timer <= this.window ? 5 : 1.55)
      if (e.timer > this.window) e.facing = angle(e.pos, p)
      else if (!e.flag) {
        e.flag = true
        this.fx.burst(e.pos, cueColor[e.attack], 10, 0.12)
        e.swing(e.t.clips[e.step % e.t.clips.length], 1.48, e.timer)
      }
      if (e.timer <= 0) {
        e.state = 'recover'
        e.timer = (e.phase ? 0.39 : 0.75) + (e.rec.type === 'heavy' ? 0.21 : 0)
        e.cue.visible = false
        this.incoming(e)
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
    e.facing = angle(e.pos, p)
    if (d > e.t.range - 0.45 || !this.world.sight(p, e.pos)) {
      const start = e.pos.clone()
      this.world.move(e.pos, dir(e.facing).multiplyScalar(dt * e.t.speed))
      if (dist(start, e.pos) < dt * 0.39)
        this.world.move(e.pos, dir(e.facing + 1.22).multiplyScalar(dt * e.t.speed))
      e.play('Jog_Fwd_Loop', e.rec.type === 'beast' ? 1.35 : 1.17)
    } else if (e.timer <= 0) {
      e.attack = e.t.pattern[e.step++ % e.t.pattern.length]
      e.duration = e.timer =
        (e.attack === 'n' ? 0.55 : e.attack === 'b' ? 0.72 : 0.87) *
        [1.24, 1, 0.86][this.j.data.difficulty] *
        (e.phase ? 0.85 : 1)
      e.state = 'tell'
      e.flag = false
      e.play('Sword_Block', 0.77, true, true)
      if (e.attack !== 'n') this.game.sound.fx(e.attack === 'b' ? 'warn' : 'red')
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
    this.cd = this.cd.map((x) => Math.max(0, x - dt))
    if (this.buffer) {
      this.buffer.life -= dt
      if (this.buffer.life <= 0) this.buffer = null
    }
    const h = this.hero,
      a = this.move
    h.spin = 0
    if (a?.i === 3 && (a.burst || a.heavy || a.step === 3))
      h.spin = 6.283185 * clamp((a.time - a.begin + 0.035) / (a.end - a.begin + 0.07), 0, 1)
    if (a) {
      const prev = a.time
      a.time += dt
      if (a.warp && !a.warp.dead && prev < 0.12) {
        const v = a.warp.pos.clone().sub(a.from)
        v.y = 0
        const d = v.length(),
          u = clamp(a.time / 0.12, 0, 1)
        const desired = a.from
          .clone()
          .addScaledVector(v.normalize(), Math.max(0, d - 1.4) * u * u * (3 - 2 * u))
        this.world.move(h.pos, desired.sub(h.pos))
      }
      if (a.kind === 'dodge')
        this.world.move(h.pos, a.vec.clone().multiplyScalar(dt * 12 * (1 - a.time / a.length)))
      if (a.strike && a.time >= a.begin && a.time <= a.end) {
        const cuts = a.i === 1 ? (a.burst ? 5 : a.heavy ? 1 : 2) : 1
        const beat = Math.min(cuts - 1, Math.floor(((a.time - a.begin) * cuts) / (a.end - a.begin)))
        if (beat !== a.beat) {
          a.beat = beat
          a.hit.clear()
          if (a.burst && cuts > 1)
            this.fx.ring(h.pos, a.w.color, 2.55 + beat * 0.43, 0.18, h.facing + beat * 1.36)
        }
        this.strike(a, cuts)
      }
      if (a.time >= a.length) {
        this.move = null
        if (this.pendingWeapon != null) this.switchWeapon(this.pendingWeapon)
        if (this.buffer) {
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
      this.guard = clamp(this.guard + dt * (this.shield ? -7 : this.rmb ? 0 : 16), 0, 100)
      if (this.guard <= 0) this.shield = this.rmb = false
      const v = this.game.travel()
      const speed = this.shield ? 1.65 : this.engaged ? 4.83 : this.game.course.length ? 31 : 7.13
      if (v.lengthSq() > 0.02) {
        this.world.move(h.pos, v.clone().multiplyScalar(dt * speed))
        if (!this.lock) h.facing += delta(Math.atan2(v.x, v.z) - h.facing) * Math.min(1, 18 * dt)
      }
      if (this.lock) h.facing = angle(h.pos, this.lock.pos)
      if (!this.rmb)
        h.play(
          v.lengthSq() > 0.02 ? (speed > 6 ? 'Sprint_Loop' : 'Jog_Fwd_Loop') : 'Sword_Idle',
          speed > 7 ? 1.35 : 1,
        )
    }
    h.update(dt, this.game.cam)
    this.stream()
    if (this.lock && (this.lock.dead || dist(h.pos, this.lock.pos) > 23)) this.lock = null
    for (const e of this.live) this.enemy(e, dt)
    waveStep(this, dt)
  }
}
