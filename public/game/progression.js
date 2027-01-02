import { pending } from './inquest.js'
import { stories, fieldFoes, elapse } from './covenants.js'
import { casting } from './cast.js'
import { read, store, at, dist, angle, nearest } from './core.js'
export const resources = ['Blackstone Shards', 'Sha-Chi Amber', 'Ancient Seals', 'Remnant Dust']
export const prices = [
  [2, 1, 0],
  [3, 2, 1, 2],
  [5, 3, 2, 4],
]
export const blank = () => ({
  chapter: 0,
  longRoad: false,
  testimony: {},
  writs: [],
  ledgers: {},
  inside: null,
  played: 0,
  times: [],
  lessons: [],
  approach: false,
  school: -1,
  forged: [],
  variants: [],
  witnesses: [],
  spent: 0,
  passes: 3,
  cleared: [],
  passages: { loom: 0, kiln: 0, boats: false, song: false, sluice: '' },
  open: [],
  valves: [],
  depths: [],
  checkpoint: 0,
  shrines: [0],
  kills: [],
  memories: [],
  summits: [],
  visited: [],
  treasures: [],
  missions: [],
  levels: [0, 0, 0, 0],
  bag: [0, 0, 0, 0],
  traced: [],
  waves: {},
  earned: [],
  charms: [],
  slots: 1,
  capacity: 0,
  potency: 0,
  nodes: [0, 0, 0, 0],
  edges: [0, 1],
  medicines: [0, 1],
  weapon: 0,
  ends: [],
  ending: '',
  difficulty: 1,
  record: 0,
  boons: [],
  active: false,
})
export class Journey {
  constructor(pr) {
    this.pr = pr
    this.data = { ...blank(), ...read('journey', {}) }
    this.data.bag[3] ??= 0
    this.quests = []
    this.stories = stories(pr)
    this.wardens = fieldFoes.map((f) => ({ ...f, pos: pr.point(f.x, f.z) }))
    this.broken = new Set()
    this.posts = []
    const d = pr.data
    this.shrines = d.shrines.map((a) => pr.point(...a))
    this.locations = d.sites.map((a) => pr.point(...a))
    this.memories = d.relics.map((a) => pr.point(...a))
    this.enemies = d.foes.map(([x, z, k], id) => ({
      id,
      pos: pr.point(x, z),
      type: [
        'swift',
        'heavy',
        'swift',
        'heavy',
        'swift',
        'elite',
        'elite',
        'beast',
        'swift',
        'beast',
        'heavy',
        'beast',
        'elite',
        'elite',
      ][k],
      story: id < 10,
      ...casting(id, k, pr.legend.titles),
    }))
    // Keep approach roads on the same graph as map pins and shrine travel.
    let index = 0
    for (let k = 0; k < d.roads.length; k++) {
      const line = d.roads[k]
      for (let j = 1; j < line.length; j++) {
        const a = at(line[j - 1]),
          b = at(line[j]),
          length = dist(a, b),
          heading = angle(b, a)
        for (let m = 6; m < length; m += k === 0 ? 12 : 17) {
          const p = a.clone().lerp(b, m / length)
          if (Math.abs(p.z) < 30 || dist(p, at(d.sites[95])) < 82) continue
          this.posts.push({ pos: pr.point(p.x, p.z), heading, n: index++, main: k === 0 })
        }
      }
    }
    for (let i = 0; i < 10; i++) {
      const [x, z] = d.foes[i],
        side = i % 2 ? -1 : 1
      const hunt = {
        id: i * 2,
        pos: pr.point(x + side * (29 + (i % 4) * 4), z + 8 + 7 * Math.sin(i)),
        type: 'hunt',
        clue: pr.point(x + side * 8, z + 5),
        name: [
          'The ember hound',
          'An empty kiln',
          'Thorns of silk',
          'The iron hart',
          'The drowned ox',
          'River teeth',
          'The blind choir',
          'An old promise',
          'The last wing',
          'The red collector',
        ][i],
      }
      const ambush = {
        id: i * 2 + 1,
        pos: pr.point(x - side * (26 + (i % 3) * 6), z - 9 + 7 * Math.cos(i)),
        type: i % 2 ? 'duel' : 'ambush',
        name: [
          'Knives at the well',
          'Broken porcelain',
          'The final spool',
          'Ink on copper',
          'The ferryman’s toll',
          'A glass oath',
          'The silent drum',
          'A student returns',
          'Cinder knives',
          'Watch of the crown',
        ][i],
      }
      this.quests.push(hunt, ambush)
      this.quests.push(
        { id: i * 3, pos: pr.point(x + side * 21, z + 16), type: 'chest', name: 'Hunter’s coffer' },
        {
          id: i * 3 + 1,
          gate: i % 3,
          pos: pr.point(x - side * 21, z - 16),
          type: 'chest',
          name: 'Sealed offering',
        },
      )
      const [sx, sz] = d.shrines[i]
      this.quests.push({
        id: i * 3 + 2,
        pos: pr.point(sx + (i ? 8 : 5.1), sz - 7),
        type: 'chest',
        name: 'Pilgrim’s cache',
      })
    }
    this.posts.push({ pos: pr.point(0, 4637), heading: 0, n: 5, main: true })
  }
  get seal() {
    return this.data.chapter
  }
  get outstanding() {
    const ids = pending(this.data)
    if (!ids.length) return -1
    const p = this.player || this.locations[95]
    return ids.reduce((best, id) => (dist(this.locations[id], p) < dist(this.locations[best], p) ? id : best))
  }
  get goal() {
    if (this.pin) return this.pin
    if (this.outstanding >= 0) return this.locations[this.outstanding]
    if (this.seal < 10) return this.enemies[this.seal].pos
    return (
      nearest(
        this.player || this.shrines[0],
        this.memories.filter((_, i) => !this.data.memories.includes(i)),
      ) || this.shrines[0]
    )
  }
  get objective() {
    if (!this.pin && this.outstanding >= 0) return this.pr.data.sites[this.outstanding][2] + ' · Testimony'
    return this.pin
      ? this.pinTitle
      : this.seal < 10
        ? this.pr.legend.titles[this.seal]
        : this.data.memories.length === 20
          ? 'Loom Village'
          : 'Forgotten memory'
  }
  mark(pos, title) {
    this.pin = pos
    this.pinTitle = title
  }
  save() {
    this.writable = store('journey', this.data)
  }
  newGame(level, longRoad = false) {
    const { record, ends } = this.data
    this.data = { ...blank(), longRoad, difficulty: level, record, ends, active: true }
    this.broken.clear()
    this.pin = null
    this.save()
  }
  award(items) {
    this.data.bag = this.data.bag.map((v, i) => v + (items[i] || 0))
    this.save()
  }
  earn(i) {
    if (!this.data.earned.includes(i)) this.data.earned.push(i)
  }
  train(k) {
    const d = this.data,
      node = k.startsWith('node'),
      i = Number(k.slice(4))
    const level = node ? d.nodes[i] : d[k],
      max = node ? 2 : k === 'slots' ? 6 : 4
    if (level >= max || !Number.isFinite(level)) return
    const price = [2, 2, level > 1 ? 1 : 0, 3 + level]
    if (price.some((v, i) => v > d.bag[i])) return
    if (node) d.nodes[i]++
    else d[k]++
    this.award(price.map((v) => -v))
  }
  upgrade(i) {
    const d = this.data,
      price = prices[d.levels[i]]
    if (!price || price.some((v, k) => v > d.bag[k])) return false
    d.levels[i]++
    this.award(price.map((n) => -n))
    return true
  }
  loot(q) {
    if (this.data.treasures.includes(q.id)) return
    this.data.treasures.push(q.id)
    if (q.gate != null) this.data.passes++
    const reward = q.id % 3 === 2 ? [2, 1, 0] : [3, 2, 1]
    this.earn(q.id % 6)
    this.award([...reward, 2])
    return reward
  }
  victory(rec) {
    if (rec.side !== undefined) {
      if (!this.data.missions.includes(rec.side)) {
        this.data.missions.push(rec.side)
        elapse(this.data, 1)
        this.earn((rec.side + 1) % 6)
        this.award([3, 2, 1, 4])
      }
    } else if (!this.data.kills.includes(rec.id)) {
      this.data.kills.push(rec.id)
      if (rec.story) {
        this.data.chapter++
        elapse(this.data, 4)
      } else if (rec.district != null && !this.data.forged.includes(rec.weapon)) {
        this.data.forged.push(rec.weapon)
        this.data.variants.push(rec.weapon)
      }
      this.award(rec.story ? [2, 1, 1, 5] : [1, 1, 0, 2])
    }
  }
}
