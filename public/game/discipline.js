// The first two points are tuition. Only Dust actually paid is refunded.
// Stable ids keep existing saves independent of panel order.
import { dist } from './core.js'

export const paths = [
  [
    'Thread',
    'Movement & switching',
    [
      [
        'weft',
        'Unbroken thread',
        'Guard after contact to keep your Swift chain. Cut out of a roll after 200 ms.',
      ],
      [
        'pursuit',
        'Chase the wake',
        'After a kill or break, aim at a foe up to 9 m away and press Swift within 1.8 s to close.',
      ],
      [
        'relay',
        'Quick exchange',
        'Reduce the Sha-Chi refill cooldown on weapon change from 4.5 to 3 seconds.',
      ],
      ['split', 'Shear iron', 'Switch-strikes pierce shields and strip armour before the first hit.'],
    ],
  ],
  [
    'Return',
    'Deflection & control',
    [
      ['catch', 'Catch the rain', 'Recover 12 Sha-Chi on a perfect dodge or deflection.'],
      [
        'sluice',
        'Sluice reversal',
        'During a Reed opening, press Breaker for a free driving strike with 2.8× posture damage.',
      ],
      [
        'silence',
        'Still the hand',
        'Reed and Reversal interrupt a regular enemy’s gold wind-up. Bosses keep their rhythm.',
      ],
      [
        'peal',
        'Third bell',
        'Every third consecutive parry restores a Spark and deals 32 posture damage to nearby regular foes.',
      ],
    ],
  ],
  [
    'Breath',
    'Recovery & tools',
    [
      ['flask', 'Deep flask', 'Resting fills one extra Rain-Dew charge. Stacks with the loom rescue.'],
      [
        'resolve',
        'Second wind',
        'Use a medicine during hit stun to escape it. Consumes a charge and grants 0.22 s of safety.',
      ],
      ['ember', 'Banked ember', 'A perfect dodge or deflection makes the next Edge free for 1.6 seconds.'],
      [
        'nectar',
        'Last drop',
        'An execution refills one missing Rain-Dew charge and adds 4 seconds of Lotus healing.',
      ],
    ],
  ],
]
const cost = [1, 2, 3, 5]
const lessons = new Map(
  paths.flatMap(([, , row]) => row.map(([key], i) => [key, { cost: cost[i], need: row[i - 1]?.[0] }])),
)
export function tuition(d) {
  const spent = [...new Set(d.lessons)].reduce((n, k) => n + (lessons.get(k)?.cost || 0), 0)
  return { paid: Math.max(0, spent - 2), credit: Math.max(0, 2 - spent) }
}
export const learned = (c, key) => !c.game.trial && c.j.data.lessons.includes(key)
export function dewCapacity(c) {
  return 3 + Number(!c.game.trial && c.j.data.passages.loom === 4) + Number(learned(c, 'flask'))
}
function available(g) {
  const c = g.combat
  return g.j.data.active && !g.trial && !c.engaged && !c.downed && !c.move && !c.stun && !c.cutscene
}
function nearBell(g) {
  return (
    !g.under.active &&
    g.j.shrines.some(
      (p, i) => g.j.data.shrines.includes(i) && dist(g.hero.pos, p) < 5.5 && Math.abs(p.y - g.hero.pos.y) < 3,
    )
  )
}
export function study(g, id) {
  if (!available(g)) return false
  const d = g.j.data,
    { paid, credit } = tuition(d)
  if (id === 'reset') {
    if (!nearBell(g) || !d.lessons.length) return false
    d.lessons = []
    d.bag[3] += paid
    const c = g.combat
    c.meds = c.meds.map((n, i) => (d.medicines[i] ? n : Math.min(n, dewCapacity(c))))
    c.pursuit = c.freeEdge = 0
  } else {
    const l = lessons.get(id)
    if (!l || d.lessons.includes(id) || (l.need && !d.lessons.includes(l.need))) return false
    const due = Math.max(0, l.cost - credit)
    if (d.bag[3] < due) return false
    d.bag[3] -= due
    d.lessons.push(id)
  }
  g.j.save()
  return true
}
export function skillPanel(g, btn) {
  const d = g.j.data,
    { paid, credit } = tuition(d),
    can = available(g),
    bell = nearBell(g)
  return `<div class="tuition"><div><strong>${d.bag[3]} Dust　·　${credit} tuition</strong><p>${!can ? 'Learn while standing safely outside combat in the campaign.' : 'Scroll for tier IV. Learn each column from the top. Tuition is spent first. Recover all spent Dust at a lit bell.'}</p></div>
    ${btn('Reset all · +' + paid + ' Dust', 'study:reset', '', !can || !bell || !d.lessons.length)}</div>
    <div class="disciplines">${paths
      .map(
        ([title, subtitle, row], i) => `<section><h3>${title}</h3><small>${subtitle}</small>
    ${row
      .map(([id, name, desc], k) => {
        const known = d.lessons.includes(id),
          locked = k && !d.lessons.includes(row[k - 1][0])
        return btn(
          `<span>${['I', 'II', 'III', 'IV'][k]}　${name}</span><b>${known ? 'Learned' : locked ? 'Locked' : cost[k] <= credit ? 'Free' : Math.max(0, cost[k] - credit) + ' dust'}</b><em>${desc}</em>`,
          'study:' + id,
          known ? 'learned' : locked ? 'sealed' : '',
          !!(known || locked || !can || d.bag[3] + credit < cost[k]),
        )
      })
      .join('')}</section>`,
      )
      .join('')}</div>`
}

export function interrupt(e) {
  if (e.dead || e.rec.story || e.state !== 'tell' || e.attack !== 'n') return
  e.timer = 0.58
  e.state = 'recover'
  e.cue.visible = false
  e.string = ''
  e.play('Hit_Knockback', 1.5, true, true)
}
export function onDefense(c, parry) {
  if (learned(c, 'catch')) c.guard = Math.min(c.maxGuard, c.guard + 12)
  if (learned(c, 'ember')) c.freeEdge = 1.6
  if (parry && c.parries % 3 === 0 && learned(c, 'peal')) {
    c.sparks = Math.min(6, c.sparks + 1)
    c.fx.ring(c.hero.pos, 0x73ffda, 4.2, 0.35)
    c.game.sound.fx('shatter', c.hero.pos)
    for (const e of c.enemies) {
      if (
        e.rec.story ||
        dist(e.pos, c.hero.pos) > 4.2 ||
        Math.abs(e.pos.y - c.hero.pos.y) > 2.5 ||
        !c.world.sight(c.hero.pos, e.pos)
      )
        continue
      interrupt(e)
      c.damage(e, 0, 32, 0x73ffda)
    }
  }
}
export function onFinish(c) {
  if (!learned(c, 'nectar')) return
  const i = c.j.data.medicines.indexOf(0)
  if (i >= 0) c.meds[i] = Math.min(dewCapacity(c), c.meds[i] + 1)
  c.tonic = Math.min(16, c.tonic + 4)
}
