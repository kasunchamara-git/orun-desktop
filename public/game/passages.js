// Quiet stories fit between seals. Only durable outcomes go in Journey.
// Moving scenery, following and timed challenges belong to the current visit.
import { Group } from 'three'
import { Actor } from './actors.js'
import { angle, delta, dist, clamp, detach } from './core.js'
import { doors, keyBench, stocks, herb, windlass, chime } from './mechanisms.js'

const jobs = [
  [
    'The locked street',
    'Loom Village',
    'Sen knows how to count a pulse. The collectors put him in irons for teaching it to Tavi.',
    'A fourth dose in your first medicine slot',
  ],
  [
    'A breath of glass',
    'Kiln road',
    'Dust in her lungs turns to glass with every breath. Find two patches of cooling reeds before you return to the potter.',
    'Both medicines restore 12 Sha-Chi',
  ],
  [
    'Two boats, one tide',
    'Bridge of Vows',
    'The cables share a counterweight. Turn either capstan and reach the other before it winds back. Sprint along the covered bridge.',
    'Iron Grapple costs no Sparks at bridge anchors',
  ],
  [
    'A hand remembers',
    'Drum Gates',
    'The apprentices hung their lesson in the rafters. Three studs, one stud, two. Listen for a high note, a low note and a middle note.',
    'A longer window for Returning Reed',
  ],
  [
    'The last diversion',
    'Crown Sluice',
    'One wheel opens the relief channel. The other sends clean water to the ward. Only one can turn.',
    'Relief slows Sova’s geysers. Ward restores vitality on a perfect deflect.',
  ],
]
export class Passages {
  constructor(g) {
    this.g = g
    const p = (x, z) => g.pr.point(x, z)
    this.sites = [
      [p(-2.7, 4637), p(0, 4631), p(1.2, 4626.6), p(-1.55, 4644.4)],
      [p(-398.8, 1633), p(-390, 1649), p(-400, 1622)],
      [p(-85.44, 11), p(-90.56, -9)],
      [p(-423.55, -1309), p(-420.2, -1312), p(-416.85, -1309)],
      [p(108.6, -4651), p(115.4, -4651)],
    ]
    this.posts = this.sites.flat()
    this.reset()
  }
  get data() {
    return this.g.j.data.passages
  }
  reset() {
    this.resident?.dispose()
    this.resident = null
    for (const crew of this.crews || []) crew.dispose()
    this.crews = []
    this.key = this.barrier = this.skiffs = this.chimes = this.wheels = this.reeds = null
    if (this.root) detach(this.root)
    this.root = null
    this.active = -1
    this.action = null
    this.zoom = 0
    this.cd = 0
    this.swing = [0, 0, 0]
    this.tune = 0
    this.tide = 0
    this.release = 0
    this.confirm = null
    this.door = null
    this.track = null
  }
  load(i) {
    const tracked = this.track
    this.reset()
    this.track = tracked
    if (i < 0) return
    this.active = i
    const { scene, assets, world } = this.g,
      m = world.m,
      d = this.data
    const r = (this.root = new Group()),
      p = this.sites[i]
    scene.add(r)
    if (i === 0) {
      this.key = keyBench(r, p[0], m)
      this.door = doors(r, p[1], m)
      this.barrier = stocks(r, p[2], m)
      this.resident = new Actor(scene, assets, 'Varuk', d.loom === 4 ? p[3] : p[2], 0.94)
      this.lane = [this.g.pr.point(0, 4630), this.g.pr.point(0, 4636), p[3]]
      this.leg = 0
    }
    if (i === 1) {
      this.resident = new Actor(scene, assets, 'Anji', p[0])
      this.reeds = p.slice(1).map((q) => herb(r, q, m))
    }
    if (i === 2) {
      this.skiffs = p.map((q, k) => windlass(r, q, m, k ? -1 : 1))
      this.release = d.boats ? 1 : 0
      if (!d.boats)
        this.crews = this.skiffs.map(({ boat }, k) => {
          const a = new Actor(boat, assets, k ? 'Tavi' : 'Varuk', { x: 0, y: 0.55, z: k ? 1.6 : -1.6 }, 0.95)
          a.play('Idle_FoldArms_Loop')
          return a
        })
    }
    if (i === 3) this.chimes = p.map((q, k) => chime(r, q, m, k))
    if (i === 4) this.wheels = p.map((q) => windlass(r, q, m))
    this.animate(0)
  }
  // Objective positions are stable objects so manual map pins always win.
  list() {
    const d = this.data
    const steps = [
      [
        d.loom,
        [
          'Find the key on the west bench',
          'Unlock the street gate',
          'Cut Sen’s bonds',
          'Walk Sen south to safety',
          'Sen is safe at the village shrine',
        ][d.loom],
        d.loom === 4,
      ],
      [
        d.kiln === 0 ? 0 : !(d.kiln & 2) ? 1 : !(d.kiln & 4) ? 2 : 0,
        [
          'Speak to the coughing potter',
          'Gather cooling reeds · 0/2',
          '',
          'Gather cooling reeds · 1/2',
          '',
          'Gather cooling reeds · 1/2',
          '',
          'Treat the potter',
          'The potter breathes freely',
        ][d.kiln],
        d.kiln === 8,
      ],
      [
        this.tide > 0 ? 1 - this.first : 0,
        d.boats
          ? 'Both crews are free'
          : this.tide > 0
            ? 'Turn the other wheel · ' + this.tide.toFixed(1) + ' s'
            : 'Release both boats in one tide',
        d.boats,
      ],
      [
        [2, 0, 1][this.tune] ?? 0,
        d.song ? 'The lesson has returned' : 'Ring III · I · II   /   ' + this.tune + ' of 3',
        d.song,
      ],
      [
        0,
        d.sluice
          ? d.sluice === 'ward'
            ? 'The ward has fresh water'
            : 'The pressure has fallen'
          : 'Choose the west or east wheel',
        !!d.sluice,
      ],
    ]
    return jobs.map(([name, area, story, reward], i) => {
      const [stage, label, done] = steps[i]
      const pos = this.sites[i][done ? 0 : stage]
      if (i === 4 && done)
        reward =
          d.sluice === 'ward' ? 'Perfect deflects restore 4 vitality' : 'Sova’s geysers take longer to erupt'
      return { name, area, story, reward, pos, label, done, i }
    })
  }
  pin(i) {
    const q = this.list()[i]
    if (!q || q.done || this.g.trial) return
    this.track = i
    this.g.j.mark(q.pos, q.name)
    this.g.course = []
  }
  sync() {
    const j = this.g.j
    if (this.track == null) return
    if (!this.posts.includes(j.pin)) {
      this.track = null
      return
    }
    const q = this.list()[this.track]
    if (q.done) {
      j.mark(null, '')
      this.track = null
    } else if (j.pin !== q.pos) {
      j.mark(q.pos, q.name)
      this.g.course = []
    }
  }
  get local() {
    return this.active >= 0 ? this.list()[this.active] : null
  }
  options() {
    const d = this.data
    if (this.active === 0)
      return [
        !d.loom && 'Take the ward key',
        d.loom < 2 && (d.loom ? 'Lift the bar and open' : 'Inspect the lock'),
        d.loom === 2 && 'Cut Sen’s bonds',
        d.loom === 4 && 'Speak to Sen',
      ]
    if (this.active === 1)
      return [
        d.kiln === 7 ? 'Brew the medicine' : d.kiln === 8 ? 'Speak to the potter' : 'Hear the potter',
        d.kiln > 0 && d.kiln < 8 && !(d.kiln & 2) && 'Harvest the east reeds',
        d.kiln > 0 && d.kiln < 8 && !(d.kiln & 4) && 'Harvest the west reeds',
      ]
    if (this.active === 2 && !d.boats)
      return ['Wind the east cable', 'Wind the west cable'].map((v, k) =>
        this.tide > 0 && k === this.first ? false : v,
      )
    if (this.active === 3 && !d.song) return ['Strike I · low', 'Strike II · middle', 'Strike III · high']
    if (this.active === 4 && !d.sluice)
      return ['Relieve pressure · slower geysers', 'Supply ward · heal on parry']
    return []
  }
  markers(mark) {
    this.options().forEach((label, k) => {
      if (label) mark(this.sites[this.active][k], 0x7dffe4, 1.8, 0.92)
    })
    if (this.active === 0 && this.data.loom === 3) {
      mark(this.resident.pos, 0xffdb7c, 2.1)
      mark(this.sites[0][3], 0x7dffe4, 1)
    }
  }
  nearby() {
    if (this.action || this.cd > 0 || this.active < 0) return null
    const p = this.g.hero.pos
    let best = null
    this.options().forEach((label, k) => {
      if (!label) return
      const pos = this.sites[this.active][k],
        range = dist(pos, p)
      if (range > (this.active === 0 && k === 1 ? 4 : 2.45) || range >= (best?.range ?? Infinity)) return
      best = { kind: 'passage', label, k, pos, range }
    })
    return best
  }
  use() {
    const g = this.g,
      c = g.combat,
      near = this.nearby()
    if (!near || c.move || c.stun || c.downed || c.engaged || g.trial) return
    const { pos, k } = near,
      i = this.active,
      d = this.data
    g.course = []
    g.near = null
    if (i === 0 && k === 1 && !d.loom) {
      this.pin(0)
      g.sound.fx('clang', pos)
      return g.note('Sen   /   Under the red cloth, west of the gate. Hurry!', 3800)
    }
    if (i === 0 && k === 3)
      return g.note('Sen   /   Tavi can count a pulse again. I packed an extra dose for you.', 3800)
    if (i === 1 && k === 0 && d.kiln !== 7) {
      if (d.kiln === 8)
        return g.note('Mira   /   There is clay under my nails again. I was afraid to touch it.', 4000)
      d.kiln ||= 1
      g.j.save()
      this.pin(1)
      return g.note('Mira   /   Blue reeds by the ash heaps. Two handfuls will cool my lungs.', 4300)
    }
    if (i === 0 && k === 1 && g.hero.pos.z < pos.z && Math.abs(g.hero.pos.x) > 1.2)
      return g.note('Stand between the rings so the doors can swing past.')
    if (i === 4 && this.confirm !== k) {
      this.confirm = k
      this.confirmTime = 6
      return g.note(near.label + '   /   Interact again to commit. The other wheel will lock.', 5100)
    }
    const length = i === 0 && k === 1 ? 1.28 : i === 3 ? 0.32 : 0.68
    c.crouch = c.shield = c.rmb = false
    c.protect = 0
    c.velocity.set(0, 0, 0)
    if (near.range > 0.1) g.hero.facing = angle(g.hero.pos, pos)
    g.hero.play(
      i === 3
        ? 'Sword_Regular_A'
        : i === 1 || (i === 0 && k === 2)
          ? 'Crouch_Idle_Loop'
          : 'Spell_Simple_Shoot',
      i === 3 ? 1.6 : 1.1,
      true,
      true,
    )
    this.action = c.move = { kind: 'work', k, time: 0, length, from: g.hero.pos.clone(), pos }
    g.sound.fx(i === 3 ? 'swing' : 'latch', pos)
  }
  finish(k) {
    const g = this.g,
      i = this.active,
      d = this.data,
      q = this.sites[i][k]
    this.cd = 0.12
    let msg
    if (i === 0) {
      d.loom = k + 1
      msg = [
        'Ward key   /   The lock has two gold rings.',
        'Sen   /   Over here, by the stocks!',
        'Sen   /   Stay with me. Take me back through the gate to Tavi.',
      ][k]
    } else if (i === 1) {
      d.kiln = k === 0 ? 8 : d.kiln | (1 << k)
      if (k === 0) return this.complete('Mira draws a clear breath')
      msg =
        d.kiln === 7
          ? 'Both reeds gathered. Return to Mira.'
          : 'One handful. Look across the road for the other.'
    } else if (i === 2) {
      if (this.tide > 0 && this.first !== k) {
        this.tide = 0
        d.boats = true
        return this.complete('Both crews slip their chains')
      }
      this.first = k
      this.tide = 8
      msg = 'Run to the opposite capstan before the cable slips!'
    } else if (i === 3) {
      g.sound.fx('chime', q, k)
      this.swing[k] = 1
      if (k === [2, 0, 1][this.tune]) {
        this.tune++
        if (this.tune === 3) {
          d.song = true
          return this.complete('A lesson returned to the school')
        }
        msg = 'Clear note   /   ' + this.tune + ' of 3'
      } else {
        this.tune = 0
        msg = 'A hollow echo. Begin again   /   III · I · II'
      }
    } else {
      d.sluice = k ? 'ward' : 'relief'
      this.confirm = null
      return this.complete(k ? 'Clean water flows into the ward' : 'Steam escapes through the spillway')
    }
    if (i !== 3) g.sound.fx('bell', q)
    g.fx.burst(q, 0x75ffdc, 18, 0.27)
    g.note(msg, 3300)
    if (i < 2) g.j.save()
    if (i < 3 || this.track === i) this.pin(i)
  }
  complete(msg) {
    const g = this.g,
      q = this.local
    if (this.active === 0) {
      const dew = g.j.data.medicines.indexOf(0)
      g.combat.meds[dew] = Math.min(4, g.combat.meds[dew] + 1)
    }
    g.j.award([2, 1, 1, 3])
    this.sync()
    g.note(msg + '   /   ' + q.reward, 4800)
    g.fx.ring(g.hero.pos, 0x79ffe1, 3.8, 0.76)
    g.sound.fx('bell', g.hero.pos)
  }
  updatePerson(dt) {
    const a = this.resident,
      g = this.g,
      d = this.data,
      p = g.hero.pos
    let pose = 'Idle_Talking_Loop',
      face = angle(a.pos, p)
    if ((this.active === 1 && d.kiln < 8) || (this.active === 0 && d.loom < 3)) pose = 'Crouch_Idle_Loop'
    if (this.active === 0 && d.loom === 3) {
      const target = this.lane[this.leg],
        range = dist(a.pos, target)
      if (range < 0.18) {
        if (++this.leg === this.lane.length) {
          d.loom = 4
          this.complete('Sen is safe')
        }
      } else if (!g.combat.engaged && !g.combat.downed && dist(a.pos, p) < 13 && p.z > a.pos.z - 1.7) {
        face = angle(a.pos, target)
        const jog = dist(a.pos, p) > 4
        pose = jog ? 'Jog_Fwd_Loop' : 'Walk_Loop'
        const step = target.clone().sub(a.pos)
        step.y = 0
        g.world.move(a.pos, step.normalize().multiplyScalar(Math.min(range, dt * (jog ? 4.6 : 2.48))))
      } else pose = 'Idle_FoldArms_Loop'
    }
    a.facing += delta(face - a.facing) * (1 - Math.exp(-dt * 8))
    a.play(pose)
    a.update(dt, g.cam)
  }
  animate(dt) {
    const d = this.data,
      x = this.action,
      f = x ? clamp(x.time / x.length, 0, 1) : 0
    if (this.active === 0) {
      this.key.visible = !d.loom
      this.barrier.visible = d.loom < 3
      this.door.set(d.loom >= 2 ? 1 : x?.k === 1 ? f : 0)
    }
    if (this.active === 1) this.reeds.forEach((r, k) => (r.visible = d.kiln < 8 && !(d.kiln & (2 << k))))
    if (this.active === 2) {
      if (d.boats) this.release = Math.min(1, this.release + dt * 0.13)
      this.skiffs.forEach(({ wheel, boat, chain }, k) => {
        const turned = d.boats ? 1 : this.tide && this.first === k ? this.tide / 8 : 0
        wheel.rotation.z = Math.PI * 2 * (turned + (x?.k === k ? f : 0))
        chain.visible = !d.boats
        boat.position.x = -88 + (k ? -1 : 1) * (8 + 65 * this.release * this.release)
        boat.position.y = 0.1 + 0.08 * Math.sin(this.g.time * 1.8 + k)
        boat.rotation.y = (k ? -1 : 1) * this.release * 1.57
        boat.visible = this.release < 1
        if (boat.visible && this.crews[k]) {
          const actor = this.crews[k]
          actor.facing = ((k ? 1 : -1) * Math.PI) / 2
          actor.play(d.boats ? 'Idle_Talking_Loop' : 'Idle_FoldArms_Loop')
          actor.update(dt, this.g.cam)
        }
      })
    }
    if (this.active === 3)
      this.chimes.forEach((b, k) => {
        this.swing[k] = Math.max(0, this.swing[k] - dt)
        b.rotation.z = 0.48 * this.swing[k] * Math.sin(this.swing[k] * 11)
      })
    if (this.active === 4)
      this.wheels.forEach((w, k) => {
        const done = d.sluice === (k ? 'ward' : 'relief')
        w.rotation.z = (done ? 1 : x?.k === k ? f : 0) * Math.PI * 1.72
        if (done && dt && Math.floor(this.g.time * 3) !== this.lastSteam) {
          this.lastSteam = Math.floor(this.g.time * 3)
          this.g.fx.burst(w.position, k ? 0x82ffd5 : 0xc1e5ff, 6, 0.52)
        }
      })
  }
  tick(dt) {
    const g = this.g,
      p = g.hero.pos
    const i = this.sites.findIndex((s) => dist(s[0], p) < 68)
    if (i !== this.active) {
      this.load(i)
      this.sync()
    }
    if (i < 0) return
    this.cd = Math.max(0, this.cd - dt)
    if (this.tide > 0 && (this.tide -= dt) <= 0) {
      this.tide = 0
      g.note('The cable slipped. Either side can start again.')
    }
    if (this.confirm != null && ((this.confirmTime -= dt) <= 0 || dist(p, this.sites[4][this.confirm]) > 2.6))
      this.confirm = null
    if (this.action && g.combat.move !== this.action) {
      const a = this.action
      this.action = null
      if (!g.combat.downed && a.time >= a.length) this.finish(a.k)
    }
    this.zoom += ((this.action ? 1 : 0) - this.zoom) * (1 - Math.exp(-dt * 8))
    if (this.resident) this.updatePerson(dt)
    this.animate(dt)
    this.sync()
    if (
      g.course.length &&
      i === 0 &&
      this.data.loom < 2 &&
      dist(p, this.sites[0][1]) < 3.5 &&
      g.j.pin !== this.sites[0][0]
    ) {
      g.course = []
      g.note(this.data.loom ? 'The key fits this gate.' : 'The gate is locked. Check the west bench.')
    }
  }
}
