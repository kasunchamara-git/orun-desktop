import { read, store, at, dist, angle, nearest } from './core.js'
export const resources = ['Blackstone Shards', 'Sha-Chi Amber', 'Ancient Seals']
export const prices = [
  [2, 1, 0],
  [3, 2, 1],
  [5, 3, 2],
]
export const blank = () => ({
  chapter: 0,
  checkpoint: 0,
  shrines: [0],
  kills: [],
  memories: [],
  visited: [],
  treasures: [],
  missions: [],
  levels: [0, 0, 0, 0],
  bag: [0, 0, 0],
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
    this.quests = []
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
      model: [
        'Nila',
        'Vey',
        'Nila',
        'Sova',
        'Vey',
        'Vey',
        'Sova',
        'Rahu',
        'Nila',
        'Thorn',
        'Vey',
        'Thorn',
        'Rahu',
        'Storm',
      ][k],
      story: id < 10,
      name:
        id < 10
          ? pr.legend.titles[id]
          : [
              'Reed assassin',
              'Bronze guard',
              'Silk stalker',
              'Bell warden',
              '',
              '',
              '',
              'Ash hound',
              'Veiled cutthroat',
              'Briar beast',
              'Oath guard',
              '',
              'Hollow monk',
            ][k],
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
        for (let m = 22; m < length - 11; m += k === 0 ? 36 : 72) {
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
        pos: pr.point(x + side * 28, z + 8),
        type: 'hunt',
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
        pos: pr.point(x - side * 25, z - 9),
        type: 'ambush',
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
        { id: i * 3 + 1, pos: pr.point(x - side * 21, z - 16), type: 'chest', name: 'Sealed offering' },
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
  get goal() {
    if (this.pin) return this.pin
    if (this.seal < 10) return this.enemies[this.seal].pos
    return (
      nearest(
        this.player || this.shrines[0],
        this.memories.filter((_, i) => !this.data.memories.includes(i)),
      ) || this.shrines[0]
    )
  }
  get objective() {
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
  newGame(level) {
    const { record, ends } = this.data
    this.data = { ...blank(), difficulty: level, record, ends, active: true }
    this.broken.clear()
    this.pin = null
    this.save()
  }
  award(items) {
    this.data.bag = this.data.bag.map((v, i) => v + items[i])
    this.save()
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
    const reward = q.id % 3 === 2 ? [2, 1, 0] : [3, 2, 1]
    this.award(reward)
    return reward
  }
  victory(rec) {
    if (rec.side !== undefined) {
      if (!this.data.missions.includes(rec.side)) {
        this.data.missions.push(rec.side)
        this.award([3, 2, 1])
      }
    } else if (!this.data.kills.includes(rec.id)) {
      this.data.kills.push(rec.id)
      if (rec.story) this.data.chapter++
      this.award(rec.story ? [2, 1, 1] : [1, 1, 0])
    }
  }
}
