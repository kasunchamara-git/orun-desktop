import { excavate } from './rainworks.js'
import { rooms, cellAt, cells, directions, mechanisms, lifts, blocked, floorY } from './depths.js'
import { nearest, dist } from './core.js'
import { shafts } from './shafts.js'

const jobs = [
  'The brine drains. White crystals trace the old riverbed.',
  'A spring runs clean. Blue spores rise through the grating.',
  'The roots drink again. You hear the bell above the forest.',
  'The Crown releases the rain. The fields have their water back.',
]
export class Undercity {
  constructor(g) {
    this.g = g
    this.active = false
  }
  get done() {
    return this.g.j.data.valves
  }
  get goal() {
    if (this.target) return this.target
    const todo = mechanisms.slice(0, 3).filter((v) => !this.done.includes(v.n))
    return nearest(this.g.hero.pos, todo) || (!this.done.includes(3) ? mechanisms[3] : lifts[this.origin])
  }
  height(x, z) {
    return floorY(z)
  }
  hit(x, z, pad) {
    return blocked(x, z, pad)
  }
  leave() {
    if (!this.active) return
    this.g.scene.add(this.g.hero.node)
    this.active = false
    this.target = null
    this.g.display.interior = null
  }
  travel(id) {
    const g = this.g,
      c = g.combat
    if (c.engaged || g.trial || g.passages.action || c.move || g.transition) return
    const saved = Object.fromEntries(
      ['hp', 'meds', 'sparks', 'guard', 'essence', 'tonic', 'infusion', 'eyeCd', 'switchCd', 'cd'].map(
        (k) => [k, c[k]],
      ),
    )
    const surface = g.world.shafts[id]
    if (this.active) {
      this.leave()
      // The fourth wheel fills irrigation trenches on existing and future tiles.
      if (this.irrigate) {
        g.hero.pos.copy(surface.pos)
        g.world.restart()
        this.irrigate = false
      }
      g.resetAt(surface.pos)
      g.yaw = g.hero.facing = Math.PI * 0.72
      Object.assign(c, saved)
      g.places(0)
      g.note(surface.name + '　 /　 Back in daylight', 2300)
    } else {
      this.layer ??= excavate(g)
      this.origin = id
      g.course = []
      g.waves = []
      g.fx.clear()
      g.passages.reset()
      c.reset()
      Object.assign(c, saved)
      this.active = true
      g.display.interior = this.layer.scene
      this.layer.scene.add(g.hero.node)
      g.hero.pos.copy(lifts[id].pos)
      g.hero.pos.z -= 3.91
      g.hero.facing = g.yaw = Math.PI
      g.pitch = 0.09
      g.hero.update(0.1, g.cam)
      this.tick()
      g.note('The Rainworks　 /　 Follow the jade lines. Gold marks a valve.', 3900)
    }
    g.boom = 1
    g.input.clear()
    g.sound.fx('bell')
    g.camera(0.016)
    g.uiTime = 0
  }
  surfacePrompt(p) {
    const s = nearest(p, this.g.world.shafts, 1.95)
    if (s) return { kind: 'lift', id: s.id, label: 'Descend to the Rainworks' }
  }
  tick() {
    const g = this.g,
      p = g.hero.pos,
      r = cellAt(p.x, p.z)?.room
    g.area = r?.name || 'The lower galleries'
    if (r && !g.j.data.depths.includes(r.id)) {
      g.j.data.depths.push(r.id)
      g.j.save()
      if (r.lift !== this.origin) g.note(r.lore, 2900)
    }
    const lift = nearest(p, lifts, 2.65),
      valve = nearest(p, mechanisms, 2.7)
    g.near = lift ? { kind: 'lift', id: lift.id, label: 'Ascend to ' + shafts[lift.id][0] } : null
    if (valve && !this.done.includes(valve.n))
      g.near = { kind: 'valve', id: valve.n, label: 'Turn the ' + valve.name }
    const goal = this.goal
    if (goal !== this.previous || this.current !== cellAt(p.x, p.z)) {
      this.current = cellAt(p.x, p.z)
      this.previous = goal
      this.path = directions(p, goal.pos)
    }
    if (this.path.length > 1 && dist(p, this.path[0]) < 1.8) this.path.shift()
    this.marker = this.path[0] || goal.pos
    this.title = goal.name || 'Lift · ' + shafts[goal.id][0]
  }
  turn(n) {
    const g = this.g
    if (!this.active || this.done.includes(n) || dist(g.hero.pos, mechanisms[n].pos) > 2.7) return
    if (n === 3 && this.done.length < 3) return g.note('Open all three feeder valves first.')
    if (n === 3) this.irrigate = true
    this.done.push(n)
    this.target = null
    g.j.award(n === 3 ? [3, 2, 1, 5] : [1, 1, 0, 1])
    g.sound.fx('bell')
    g.combat.pulse = 0.26
    g.note(jobs[n] + (n === 3 ? '　 +1 Seal · +5 Dust' : '　 +1 Shard · +1 Amber · +1 Dust'), 4400)
    this.tick()
  }
  guide() {
    if (this.g.course.length) {
      this.g.course = []
      return
    }
    this.g.course = directions(this.g.hero.pos, this.goal.pos)
    this.g.lastPlace = this.g.hero.pos.clone()
    this.g.stuck = 0
  }
  mapHTML(btn) {
    const p = this.g.hero.pos
    const boxes = Array.from(
      cells.values(),
      (c) =>
        '<rect x="' +
        (c.x - 3) +
        '" y="' +
        (c.z - 3) +
        '" width="6.08" height="6.08" fill="' +
        (c.room ? '#334646' : '#887252') +
        '"/>',
    ).join('')
    const points = rooms
      .map((r) => '<text x="' + r.x + '" y="' + (r.z - 2) + '">' + r.name + '</text>')
      .join('')
    const symbols =
      lifts
        .map(
          ({ pos }) => '<circle cx="' + pos.x + '" cy="' + pos.z + '" r="2" stroke="#7cf6d1" fill="none"/>',
        )
        .join('') +
      mechanisms
        .map(
          ({ pos, n }) =>
            '<circle cx="' +
            pos.x +
            '" cy="' +
            pos.z +
            '" r="1.8" fill="' +
            (this.done.includes(n) ? '#6fe3c2' : '#ffc363') +
            '"/>',
        )
        .join('')
    const path = directions(p, this.goal.pos)
      .map((v) => v.x + ',' + v.z)
      .join(' ')
    return `<div class="mapgrid"><svg viewBox="-76 -130 152 152" class="lowerMap" role="img" aria-label="Rainworks map, north up" style="width:100%;max-height:58vh;background:#0b1619">${boxes}
    <polyline points="${p.x},${p.z} ${path}" stroke="#f2ca85" stroke-width=".58" stroke-dasharray="1.45" fill="none"/>
    <g text-anchor="middle" fill="#fff0cd" style="font:4.15px Georgia">${points}</g>${symbols}
    <path d="M0 3L-2 -2L0 -1L2 -2Z" transform="translate(${p.x} ${p.z}) rotate(${(-this.g.yaw * 180) / Math.PI})" fill="white"/></svg>
    <div><div class="sub">The Rainworks · North up</div><h3>${this.title}</h3>
    <p>Jade rings lead to the surface. Gold wheels still need turning. Choose a destination for your compass.</p>
    <div>${lifts.map((l) => btn(shafts[l.id][0], 'lower:' + l.id)).join('')}</div><div class="sub">Valves · ${this.done.length} / 4</div>
    ${mechanisms.map((v) => btn(v.name, 'lower:' + (5 + v.n), '', this.done.includes(v.n))).join('')}${btn('Follow the water', 'lower:9')}</div></div>`
  }
  journal(btn) {
    return `<div class="sub">The stolen rain · ${this.done.length} / 4</div><h3>Water for the west fields</h3><p>Take the jade hoist west of the first market street. Turn the valves at Salt Teeth, Starcap Grotto and the Hall of Roots, then restart the Crown Engine. You can return to any lift at any time.</p>
    ${this.active ? btn('Chart the lower galleries', 'Map') : this.g.world.shafts.map((s) => btn(s.name, 'shaft:' + s.id, '', this.g.trial)).join('')}
    <div class="sub">Chambers found · ${this.g.j.data.depths.length} / 9</div>${this.g.j.data.depths.map((i) => '<p><b>' + rooms[i].name + '</b>　' + rooms[i].lore + '</p>').join('')}`
  }
  pin(id) {
    this.target = id < 5 ? lifts[id] : mechanisms[id - 5]
    this.g.course = []
    this.tick()
  }
}
