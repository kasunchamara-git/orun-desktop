import { dist, V, angle } from './core.js'
// Eight original field stories. Each doubles as a waypoint on the existing road.
// 'fork' is a surveyed point on the main trail; 'site' is reached on foot.
export const districts = [
  [
    'Heron Cut',
    4000,
    [0, 4704],
    [-16.6, 4690],
    'The ninth passenger',
    'Read the drowned manifest',
    'A child’s thumbprint in the freight column. Someone put a price on an apprentice. Carry the rubbing to the mulberry grove.',
    'Wet imprint',
    null,
  ],
  [
    'Mulberry Wood',
    2870,
    [300, 3440],
    [282, 3433],
    'Thread without a name',
    'Give the rubbing to Runi',
    'Runi recognises the print. “My son. He was too small to hold the shuttle.” She presses a spool into your hand. The name on it is Sen.',
    'Red spool',
    0,
  ],
  [
    'Ash Court',
    2070,
    [52, 2276],
    [68, 2268],
    'The night tally',
    'Search the counting house',
    'The overseer kept two ledgers. The clean one counts sacks of rice. The hidden one counts children. A seal points to an inland furnace.',
    'Double ledger',
    null,
  ],
  [
    'Copper Stair',
    1120,
    [-364, 1824],
    [-381, 1820],
    'The cracked mould',
    'Cast a counterfeit key',
    'The king’s stamp splits along a hairline. You cast its negative in bronze. On one side is the sun, on the other the names of seven boatmen.',
    'Cast sun',
    2,
  ],
  [
    'The Reed Sea',
    -480,
    [-88, 124],
    [-104, 120],
    'The ferryman’s price',
    'Hand the token to Leth',
    'Leth refuses your coin. He sets the bronze in a weathered socket. “Now I can carry people again.” A rope ferry will run between the central docks.',
    'Free passage',
    3,
  ],
  [
    'Choir Steps',
    -1680,
    [-336, -956],
    [-319, -952],
    'A missing note',
    'Ring the mourning bell',
    'A wire under the clapper hums in answer. Notes travel through the sluice pipes. The prisoners have been tapping the names of the missing.',
    'Wire hymn',
    null,
  ],
  [
    'The Hanging Gaol',
    -3210,
    [-16, -2100],
    [-35, -2096],
    'Nine empty cells',
    'Raise the counterweight',
    'The gate lifts. Eight voices answer. The ninth has been singing down the pipes to keep her sister awake. You know her song.',
    'Ila’s refrain',
    5,
  ],
  [
    'Whitewater Ridge',
    -5001,
    [176, -4204],
    [194, -4202],
    'An oath in snow',
    'Unbind the last signal fire',
    'Eight witnesses warm their hands over one flame. When you ask what they are willing to give, they each offer one day of their lives.',
    'Pledge of eight',
    6,
  ],
].map(([name, limit, fork, site, title, action, story, relic, requires], id) => ({
  name,
  limit,
  fork,
  site,
  title,
  action,
  story,
  relic,
  requires,
  id,
}))
export const districtAt = (z) => districts.find((d) => z > d.limit) || districts[7]
const courts = districts.slice(1)
export const nearbySet = (x, z, pad = 0) =>
  courts.find(({ fork: [a, b] }) => Math.abs(x - a) < 34 + pad && Math.abs(z - b) < 28 + pad)
export const stories = (pr) => districts.map((q) => ({ ...q, pos: pr.point(...q.site) }))
export const ledger = (d) => d.witnesses || []
export function missing(d, q) {
  if (q.requires != null && !ledger(d).includes(q.requires)) return districts[q.requires].title
  if (q.id === 7 && ledger(d).length < 7) return 'the other seven witness marks'
}
export const daysLeft = (d) => Math.max(0, 66 - (d.spent || 0))
export function elapse(d, n) {
  if (!d.ending) d.spent = Math.min(66, (d.spent || 0) + n)
}
export const ferryStops = [
  [-65, 14],
  [-105, -14],
]
export const fieldFoes = [
  [2, 63, 2270, 'Knight', 'Court accountant', 'heavy', 0],
  [4, -99, 122, 'Nyra', 'Reed spearman', 'swift', 3],
  [6, -30, -2098, 'Rhaum', 'Jailer of the iron birds', 'elite', 2],
  [7, 189, -4202, 'Nila', 'Winter envoy', 'swift', 1],
].map(([district, x, z, model, name, type, weapon], id) => ({
  id: 60 + id,
  district,
  x,
  z,
  model,
  name,
  type,
  weapon,
}))
export const legacies = [
  ['Ledger Knife', 'Light strikes take 8 extra guard.'],
  ['Winter Twins', 'A cut on a bleeding target restores 3 vitality.'],
  ['Gaoler’s Crook', 'Breakers have 35% more posture damage.'],
  ['Reed Lance', 'A landed thrust restores 5 Sha-Chi.'],
]
export const schools = [
  [
    'Red Weft',
    [1, 0],
    [1, 0],
    [3, 0],
    0,
    'Twin cuts cause bleeding. Switch to the katana against a bleeding foe to heal 9.',
  ],
  [
    'Split Stone',
    [2, 3],
    [1, 3],
    [2, 5],
    2,
    'Open with Bashpole. A connecting switch to the spear deals 45 extra guard damage.',
  ],
  [
    'Quiet Reed',
    [0, 3],
    [0, 3],
    [0, 1],
    0,
    'Perfect deflection gives 8 Essence. Spend it on the long reach of the spear.',
  ],
  [
    'Lamp Oil',
    [3, 1],
    [2, 0],
    [3, 4],
    1,
    'Ignite a group with Flaming Mane. Twin blades hit burning targets for 30% extra damage.',
  ],
  [
    'Bell Foundry',
    [2, 0],
    [3, 1],
    [1, 2],
    1,
    'A perfect chain with either blade restores a Spark. Use it to break another shield.',
  ],
  [
    'Storm Loom',
    [1, 3],
    [0, 2],
    [3, 5],
    1,
    'Every sixth consecutive hit triggers a bolt that deals 26 damage and 32 guard damage.',
  ],
].map(([name, pair, edges, charms, medicine, description], id) => ({
  id,
  name,
  pair,
  edges,
  charms,
  medicine,
  description,
}))
export function school(d) {
  const s = schools[d.school]
  return s?.pair.includes(d.weapon) ? s.id : -1
}
export function prepare(g, id) {
  const s = schools[id],
    d = g.j.data,
    c = g.combat
  if (c.engaged || c.move || c.downed || g.trial) return
  d.school = s?.id ?? -1
  if (s) {
    d.edges = [...s.edges]
    d.charms = s.charms.filter((k) => d.earned.includes(k)).slice(0, d.slots)
    if (d.medicines[0] !== s.medicine) {
      d.medicines.reverse()
      c.meds.reverse()
    }
    d.weapon = s.pair[0]
    g.hero.equip(d.weapon, d.levels[d.weapon])
  }
  g.j.save()
}
export function technique(c, e, a) {
  const d = c.j.data,
    i = a.i,
    f = school(d),
    swap = a.kind === 'switch'
  let extra = 0,
    pressure = 0,
    scale = 1,
    heal = 0
  if (f === 0) {
    if (i === 1 && a.tier < 1) e.bleed = Math.min(5, e.bleed + 1)
    if (swap && i === 0 && e.bleed > 0) heal += 9
  }
  if (f === 1 && swap && i === 3) pressure += 45
  if (f === 3 && i === 1 && e.burn > 0) scale = 1.3
  if (f === 4 && a.kind === 'perfect' && !a.refunded) {
    c.sparks = Math.min(6, c.sparks + 1)
    a.refunded = true
  }
  if (f === 5 && !a.burst && (c.streak + 1) % 6 === 0) {
    extra += 26
    pressure += 32
    c.fx.line(e.pos.clone().add(V(0, 6, 0)), e.pos, 0x94ebff, 0.24)
    c.game.sound.fx('warn', e.pos)
  }
  if (d.variants.includes(i) && d.forged.includes(i)) {
    if (i === 0 && a.kind === 'swift') pressure += 8
    if (i === 1 && e.bleed > 0) heal += 3
    if (i === 2 && a.heavy) pressure += a.w.break * 2.38 * 0.35
    if (i === 3 && !a.burst && !a.heavy) c.guard = Math.min(c.maxGuard, c.guard + 5)
  }
  c.hp = Math.min(c.maxHP, c.hp + heal)
  return { extra, pressure, scale }
}

export function endings(d) {
  const w = ledger(d),
    p = d.passages,
    time = daysLeft(d)
  const choices = [
    [
      'sword',
      'Give the sword',
      'The first lesson',
      'A potter remembers his hands. You cannot remember how to hold a sword. Ila moves your fingers onto the hilt and taps out the first lesson.',
      true,
      '',
    ],
    [
      'loom',
      'Give the loom',
      'A crooked thread',
      'The valley grows green. Ila forgets weaving. In the old sword school, where every craft is taught twice, she holds her first crooked length of cloth.',
      true,
      '',
    ],
    [
      'river',
      'Give the river its name',
      'A free crossing',
      'Leth drops the toll chain. For a hundred mornings the river pays the bell in the voices of strangers. No one forgets a name.',
      p.boats && w.includes(4),
      'Free both crews and meet Leth',
    ],
    [
      'sen',
      'Trust the apprentice',
      'The ninth seat',
      'Runi hears Sen count out the lesson. Mother and son weave the debt into a sail. In the morning the loom is empty and the boat has gone.',
      p.loom === 4 && w.includes(1),
      'Escort Sen and return his print to Runi',
    ],
    [
      'ward',
      'Stay at the infirmary',
      'A cure measured in drops',
      'The potter teaches you to fire a cup so thin that it rings. At each bedside one cup takes one drop. The bell never collects another hand.',
      p.kiln === 8 && p.sluice === 'ward',
      'Cure the potter and divert water to the ward',
    ],
    [
      'choir',
      'Sing through the pipes',
      'The uncounted',
      'Ila carries the last note out of the prison. The old gate falls open and stays open. Each evening the choir gathers to call out one more missing name.',
      p.song && w.includes(6),
      'Finish the drum lesson and open the gaol',
    ],
    [
      'spill',
      'Break the paymaster’s dam',
      'A flood without a king',
      'The terraces catch the first surge. Ash Court is swept clean of ledgers. At the new ford you find a small clay seal with an unfamiliar sun.',
      d.valves.includes(3) && p.sluice === 'relief' && w.includes(3),
      'Repair the Rainworks, cast the key and choose relief',
    ],
    [
      'dawn',
      'Accept the eight days',
      'The morning after',
      'Eight people wake a day older. The king’s collectors find their books blank. At her loom Ila weaves a crooked little heron, just because she can.',
      w.length === 8 && time > 0,
      'Collect all eight marks before the last day',
    ],
  ]
  return choices.map(([id, action, title, story, open, hint]) => ({
    id,
    action,
    title,
    story,
    open: !!open,
    hint,
  }))
}
export function sceneProgress(j, zone) {
  const d = j.data,
    here = (p) => districtAt(p.z).id === zone
  const categories = [
    ['Bells', j.shrines.map((pos, id) => ({ pos, id })), d.shrines],
    ['Places', j.locations.map((pos, id) => ({ pos, id })), d.visited],
    ['Flowers', j.memories.map((pos, id) => ({ pos, id })), d.memories],
    ['Foes', [...j.enemies, ...j.wardens], d.kills],
    ['Trials', j.quests.filter((q) => q.type !== 'chest'), d.missions],
    ['Caches', j.quests.filter((q) => q.type === 'chest'), d.treasures],
    ['Witnesses', j.stories, d.witnesses],
  ]
  const scores = categories.map(([name, items, done]) => {
    const local = items.filter((a) => here(a.pos))
    return { name, total: local.length, count: local.filter((a) => done.includes(a.id)).length }
  })
  const sum = (k) => scores.reduce((n, a) => n + a[k], 0)
  return { scores, percent: Math.floor((100 * sum('count')) / Math.max(1, sum('total'))) }
}
export const litRegion = (j, i) => j.data.shrines.some((k) => districtAt(j.shrines[k].z).id === i)
export function witnessPrompt(g) {
  const { j, hero: h } = g,
    d = j.data
  if (d.witnesses.includes(4)) {
    const i = ferryStops.findIndex(([x, z]) => Math.hypot(h.pos.x - x, h.pos.z - z) < 2)
    if (i >= 0) return { kind: 'ferry', id: i, label: 'Take the rope ferry · Free' }
  }
  const q = j.stories.find((s) => !d.witnesses.includes(s.id) && dist(s.pos, h.pos) < 2.45)
  if (!q) return
  const need = missing(d, q)
  return { kind: 'witness', item: q, label: need ? 'First complete ' + need : q.action + ' · 2 days' }
}
export function readWitness(g, q) {
  const j = g.j,
    d = j.data
  if (
    g.combat.move ||
    g.combat.downed ||
    g.trial ||
    dist(g.hero.pos, q.pos) >= 2.45 ||
    d.witnesses.includes(q.id)
  )
    return
  const need = missing(d, q)
  if (need) return g.note('First complete ' + need)
  const foe = j.wardens.find((f) => f.district === q.id)
  if (foe && !d.kills.includes(foe.id)) return g.note('Defeat the keeper of this record.')
  d.witnesses.push(q.id)
  elapse(d, 2)
  d.passes += 2
  if (j.pin === q.pos) j.mark(null, '')
  j.award([1, 2, 1, 2])
  const c = g.combat,
    h = g.hero
  c.velocity.set(0, 0, 0)
  c.shield = c.rmb = false
  c.move = { kind: 'work', time: 0, length: 0.64, from: h.pos.clone(), pos: q.pos }
  h.facing =
    dist(h.pos, q.pos) > 0.28 ? angle(h.pos, q.pos) : (Math.sign(q.site[0] - q.fork[0]) * Math.PI) / 2
  h.play(
    q.id === 5 ? 'Sword_Regular_A' : q.id === 0 || q.id === 2 ? 'Crouch_Idle_Loop' : 'Spell_Simple_Shoot',
    1.2,
    true,
    true,
  )
  g.sound.fx(q.id === 6 ? 'latch' : 'bell', q.pos)
  if (q.id === 5) g.fx.ring(q.pos, 0xffd78a, 7, 1)
  if (q.id === 7) g.fx.ring(q.pos, 0xff8732, 4, 0.9)
  g.fx.burst(q.pos, 0xe8ba6b, 28)
  g.note(q.story, 7200)
  g.near = null
}
