import { V, angle, dist, detach } from './core.js'
import { Actor } from './actors.js'
import {
  span,
  districtPlan,
  charters,
  work,
  cellAt,
  pathTo,
  newRecord,
  blocked,
  floorAt,
  actOf,
} from './inquest.js'
import { districtLight, streamHalls } from './galleries.js'
import { accounts, houses } from './depositions.js'

const sigils = ['Reed', 'Cloud', 'Stone']
const headings = ['North', 'East', 'South', 'West']
const health = ['hp', 'meds', 'sparks', 'guard', 'essence', 'tonic', 'infusion', 'eyeCd', 'switchCd', 'cd']
function vitals(c) {
  return Object.fromEntries(health.map((k) => [k, c[k]]))
}
export class Expedition {
  constructor(g) {
    this.g = g
    this.active = false
  }
  get data() {
    return this.g.j.data
  }
  get task() {
    return this.plan.steps[this.record.step]
  }
  get settled() {
    return this.record.step === this.plan.steps.length
  }
  get seeking() {
    return this.plan.evidence && !this.record.evidence && this.record.step >= this.plan.evidence.stage
  }
  get destination() {
    if (this.seeking) return this.plan.evidence.room
    const s = this.task
    if (!s) return this.plan.steps.at(-1).room
    return s.escort != null && !this.record.escort ? s.escort : s.room
  }
  get title() {
    return this.g.pr.data.sites[this.plan.id][2]
  }
  get objective() {
    if (this.seeking) return this.plan.evidence.info[1]
    if (this.settled) return 'Entrust the testimony'
    if (this.task.escort != null && !this.record.escort) return 'Find the witness'
    return work[this.task.kind]
  }
  height(x, z) {
    return floorAt(this.plan, x, z)
  }
  hit(x, z, pad) {
    return blocked(this.plan, x, z, pad)
  }
  stream(p) {
    streamHalls(this, p)
  }
  start(id, restore = false) {
    const g = this.g,
      j = g.j,
      w = g.world,
      d = j.data,
      c = g.combat
    if (
      this.active ||
      !j.locations[id] ||
      g.trial ||
      g.under.active ||
      d.testimony[id] != null ||
      !d.longRoad ||
      actOf(id) > d.chapter
    )
      return
    if (
      !restore &&
      (c.engaged || g.transition || c.move || g.passages.action || dist(g.hero.pos, j.locations[id]) > 5)
    )
      return
    const carry = vitals(c)
    this.plan = districtPlan(id, j.locations[id].z)
    this.record = d.ledgers[id] ??= newRecord()
    d.inside = id
    this.record.escort = false
    this.active = true
    this.center = null
    this.current = null
    this.g.inactive = 0
    this.lastDestination = null
    this.resetPuzzle()
    g.course = []
    g.waves = []
    g.near = null
    g.passages.reset()
    g.npc?.dispose()
    g.npc = g.contact = null
    g.fx.clear()
    c.reset()
    if (!restore) Object.assign(c, carry)
    w.water.visible = false
    for (const tile of w.tiles.values()) {
      detach(tile.root)
      tile.ground.forEach((o) => o.dispose())
    }
    w.tiles.clear()
    w.region = null
    w.solid = []
    w.gates = []
    w.items = []
    w.breakables = []
    w.vents = []
    w.lamps = []
    j.mark(null, '')
    this.light = districtLight(w)
    g.display.districtFog = {
      id: 'ward' + id,
      fog: [
        0x697b79, 0x73856c, 0x815544, 0x859697, 0x93705f, 0x78788a, 0x586577, 0x627a76, 0x778777, 0x735456,
      ][this.plan.kind],
      density: 0.023 + 0.0016 * (this.plan.kind % 4),
    }
    const p = g.hero.pos
    p.copy(this.plan.cells[this.record.rest ?? this.plan.start].pos)
    g.hero.update(0.01, g.cam)
    this.stream(p)
    this.tick(0)
    g.yaw = g.hero.facing = angle(p, this.marker)
    if (!this.record.step) g.yaw += 0.13 * Math.sin(1.56 * id)
    g.pitch = 0.13
    g.boom = 1
    g.input.clear()
    g.sound.fx('bell')
    g.note(this.title + '　 /　 ' + charters[this.plan.kind][1], 4100)
    j.save()
  }
  leave() {
    if (!this.active) return
    this.active = false
    this.light.removeFromParent()
    this.witness?.dispose()
    this.witness = null
    const g = this.g,
      w = g.world
    g.display.districtFog = null
    for (const t of w.tiles.values()) {
      detach(t.root)
      t.ground.forEach((o) => o.dispose())
    }
    w.tiles.clear()
    w.region = null
    w.backdrop.visible = true
    w.eye = null
  }
  exit(finished = false) {
    const g = this.g,
      c = g.combat,
      id = this.plan.id,
      carry = vitals(c)
    if (!finished && (c.engaged || c.move || g.transition || c.downed)) return
    if (finished) delete this.data.ledgers[id]
    this.data.inside = null
    this.record.escort = false
    g.j.save()
    g.resetAt(g.j.locations[id])
    Object.assign(c, carry)
    g.places(0)
    if (g.menu) g.resume()
    g.note(finished ? 'A name restored　 /　 ' + accounts[id] : 'The ledger keeps your place.', 4200)
  }
  streamEnemies() {
    const c = this.g.combat
    for (const rec of this.plan.foes) {
      if (
        dist(rec.pos, c.hero.pos) > 34 ||
        this.record.killed.includes(rec.idx) ||
        c.live.some((e) => e.rec === rec)
      )
        continue
      const e = c.spawn(rec)
      e.facing = rec.rank ? angle(e.pos, c.hero.pos) : (rec.id * 2.39996) % (Math.PI * 2)
      const boost = (1 + 0.094 * this.plan.act) * (rec.rank ? 1.78 : 1.05)
      e.hp = e.hpMax = Math.ceil(e.hpMax * boost)
      e.guard = e.maxGuard = Math.ceil(e.maxGuard * Math.sqrt(boost))
    }
  }
  defeated(rec) {
    if (this.record.killed.includes(rec.idx)) return
    this.record.killed.push(rec.idx)
    if (rec.rank) this.g.combat.sparks = Math.min(6, this.g.combat.sparks + 1)
    this.g.j.save()
  }
  get pendingGuards() {
    if (this.seeking) return []
    return this.task?.guards.filter((i) => !this.record.killed.includes(i)) || []
  }
  guide() {
    const g = this.g
    if (g.combat.engaged || g.combat.downed) return
    if (g.course.length) {
      g.course = []
      return
    }
    const p = g.hero.pos,
      ids = pathTo(this.plan, cellAt(this.plan, p.x, p.z).id, this.destination)
    g.course = ids.map((i) => this.plan.cells[i].pos.clone())
    g.stuck = 0
    g.lastPlace = p.clone()
  }
  follow(dt) {
    const g = this.g,
      r = this.record,
      s = this.task
    if (this.seeking || !s || (!r.escort && s.kind !== 'rescue' && s.escort == null)) {
      this.witness?.dispose()
      this.witness = null
      return
    }
    const pos = this.plan.cells[s.escort ?? s.room].pos
    if (!this.witness && dist(g.hero.pos, pos) < 28) {
      const at = pos.clone().add(V(1.16, 0, 0))
      at.y = this.height(at.x, at.z)
      const actor = (this.witness = new Actor(g.scene, g.assets, this.plan.id % 2 ? 'Anji' : 'Tavi', at))
      actor.weapons.forEach((w) => (w.visible = false))
    }
    const a = this.witness
    if (!a) return
    let move = false
    if (r.escort && dist(a.pos, g.hero.pos) > 1.76 && !g.combat.engaged) {
      const goal = g.hero.pos
      const next = pathTo(this.plan, cellAt(this.plan, a.pos.x, a.pos.z).id, this.current.id)
      let target = goal
      if (!g.world.sight(a.pos, goal) && next.length > 1) {
        const step = this.plan.cells[next[1]].pos
        target = g.world.sight(a.pos, step) ? step : this.plan.cells[next[0]].pos
      }
      a.facing = angle(a.pos, target)
      g.world.move(
        a.pos,
        target
          .clone()
          .sub(a.pos)
          .normalize()
          .multiplyScalar(dt * 5.57),
      )
      move = true
    } else a.facing = angle(a.pos, g.hero.pos)
    a.play(move ? 'Jog_Fwd_Loop' : 'Idle_Loop')
    a.update(dt, g.cam)
  }
  tick(dt) {
    const g = this.g,
      p = g.hero.pos,
      record = this.record,
      c = cellAt(this.plan, p.x, p.z)
    if (!c) return
    if (this.current !== c || this.lastDestination !== this.destination) {
      this.current = c
      if (!record.seen.includes(c.id)) record.seen.push(c.id)
      this.lastDestination = this.destination
      const line = pathTo(this.plan, c.id, this.destination)
      this.target = this.plan.cells[this.destination].pos
      this.marker = this.plan.cells[line[1] ?? c.id].pos
      this.routeLength = (line.length - 1) * span
      this.light.position.copy(this.target)
    }
    // Use a doorway marker before the floor medallion. A bearing through
    // the wall is misleading when the next turn is directly behind Kesara.
    if (c.id !== this.destination) {
      const middle = c.pos.clone().lerp(this.marker, 0.5)
      this.guidePos = dist(p, middle) > 1.3 ? middle : this.marker
    } else this.guidePos = this.target
    this.light.rotation.y = g.time * 1.32
    this.light.position.y = this.target.y + Math.sin(g.time * 2) * 0.19
    this.follow(dt)
    g.area = this.title
    g.near = null
    if (c.exhibit && !record.evidence && dist(p, c.pos) < 3.15) {
      g.near = { kind: 'evidence', label: this.plan.evidence.info[1] }
    } else if (dist(p, this.target) < 3.15) {
      const left = this.pendingGuards.length
      g.near = { kind: 'task', label: left ? 'Guard detail　' + left + ' remaining' : this.objective }
    } else if (dist(p, c.pos) < 3 && c.cache && !record.loot.includes(c.id))
      g.near = { kind: 'cache', label: 'Open the cache' }
    else if (c.id === this.plan.start && dist(p, c.pos) < 3)
      g.near = { kind: 'escape', label: 'Return to the province' }
  }
  use() {
    const g = this.g,
      c = g.combat,
      r = this.record
    if (g.near.kind === 'escape') return this.exit()
    if (g.near.kind === 'evidence') {
      if (!this.current.exhibit || r.evidence || dist(g.hero.pos, this.current.pos) > 3.15) return
      r.evidence = true
      g.course = []
      g.sound.fx('whisper', this.current.pos)
      g.fx.ring(this.current.pos, 0x80e7ce, 2.8, 0.6)
      g.j.save()
      this.tick(0)
      return g.note(this.plan.evidence.info[2], 5000)
    }
    if (g.near.kind === 'cache') {
      r.loot.push(this.current.id)
      c.sparks = Math.min(6, c.sparks + 2)
      g.j.award([1, 1, 0, 2])
      g.note('Blackstone, amber and two Sparks')
      g.near = null
      return
    }
    if (this.settled) return g.open('Testimony')
    if (this.pendingGuards.length) {
      const enemy = this.plan.foes[this.pendingGuards[0]]
      g.yaw = angle(g.hero.pos, enemy.pos)
      return g.note('The watch still holds this court.')
    }
    const { kind, escort } = this.task
    if (escort != null) {
      if (!r.escort) {
        r.escort = true
        this.tick(0)
        return g.note('Keep the witness close. They will wait during a fight.')
      }
      if (!this.witness || dist(this.witness.pos, this.target) > 5.5)
        return g.note('Wait for the witness to catch up.')
    }
    if (kind === 'trace' && !c.eye) {
      c.eyeCd = 0
      return g.note('Use Mind’s Eye, then read the ink.')
    }
    if (kind === 'fuse' && !this.burnt) {
      c.sparks = Math.max(1, c.sparks)
      return g.note('Equip Flaming Mane in Arsenal. Cast it by the rolls.')
    }
    if (kind === 'cipher' || kind === 'valve') {
      this.resetPuzzle()
      return g.open('Resonance')
    }
    if (kind === 'ward') {
      c.rest()
      c.hp = c.maxHP
    }
    this.completeStep()
  }
  ignite() {
    if (!this.seeking && this.task?.kind === 'fuse' && dist(this.target, this.g.hero.pos) < 5) {
      this.burnt = true
      this.g.fx.burst(this.target, 0xff4510, 40)
      this.g.note('Ashes　 /　 Collect the stamp')
    }
  }
  resetPuzzle() {
    this.burnt = false
    this.pattern = []
    this.mistake = false
    this.channels = [0, 0, 0]
    if (this.task?.kind === 'valve') {
      for (const i of this.task.tones) this.turn(i)
      if (this.solved) this.turn(1)
    }
  }
  get solved() {
    return this.channels.every((n) => n === 0)
  }
  turn(i) {
    this.channels[i] = (this.channels[i] + 1) % 4
    const next = (i + 1) % 3
    this.channels[next] = (this.channels[next] + 3) % 4
  }
  input(i) {
    const g = this.g
    if (!this.active || g.menu !== 'Resonance' || ![0, 1, 2].includes(i)) return
    g.sound.fx(this.task.kind === 'valve' ? 'latch' : 'chime', this.target, i)
    if (this.task.kind === 'valve') {
      this.turn(i)
      if (!this.solved) return g.ui.draw()
    } else {
      if (this.task.tones[this.pattern.length] !== i) {
        this.mistake = true
        this.pattern = []
        return g.ui.draw()
      }
      this.pattern.push(i)
      if (this.pattern.length !== this.task.tones.length) return g.ui.draw()
    }
    this.completeStep()
    g.resume()
  }
  puzzle(btn) {
    const valve = this.task.kind === 'valve'
    const msg = valve
      ? 'Point all three dials north. Turning one clockwise turns its right neighbour anticlockwise. The third wraps to the first.'
      : 'Memorise the chimes. Strike them in order.'
    const line = valve
      ? this.channels.map((i) => headings[i]).join('　·　')
      : this.pattern.length
        ? '◆ '.repeat(this.pattern.length) + '◇ '.repeat(this.task.tones.length - this.pattern.length)
        : this.task.tones.map((i) => sigils[i]).join('　·　')
    return (
      '<p>' +
      msg +
      '</p><h3>' +
      line +
      '</h3>' +
      (this.mistake ? '<p>The note broke. Begin again.</p>' : '') +
      sigils.map((s, i) => btn(s, 'tone:' + i)).join('')
    )
  }
  completeStep() {
    const r = this.record,
      g = this.g,
      step = this.task
    if (this.seeking || this.pendingGuards.length) return
    r.rest = step.room
    r.escort = false
    r.step++
    this.witness?.dispose()
    this.witness = null
    this.resetPuzzle()
    g.course = []
    g.combat.sparks = Math.min(6, g.combat.sparks + 1)
    g.j.save()
    g.sound.fx('bell')
    g.fx.ring(this.target, 0xf8d68a, 2.31, 1.1)
    this.tick(0)
    g.note(this.settled ? accounts[this.plan.id] : this.objective, 3000)
    if (this.settled) g.open('Testimony')
  }
  entrust(n) {
    const g = this.g,
      id = this.plan.id,
      d = this.data
    if (!this.active || !this.settled || !houses[n] || d.testimony[id] != null || g.menu !== 'Testimony')
      return
    d.testimony[id] = n
    d.passes++
    const reward = [1, id % 2, Number(id % 4 === 0), 2]
    d.bag = d.bag.map((amount, i) => amount + reward[i])
    this.exit(true)
  }
}
