// Optional follow-ups. Movement uses the same swept collision checks as running.
// Neither proximity nor starting an animation is enough to score a hit.
import { learned, interrupt } from './discipline.js'
import { angle, clamp, delta, dir, dist } from './core.js'

const valid = (c, e, r) =>
  e &&
  !e.dead &&
  c.live.includes(e) &&
  dist(c.hero.pos, e.pos) < r &&
  Math.abs(c.hero.pos.y - e.pos.y) < 2.5 &&
  c.world.sight(c.hero.pos, e.pos)

export function offerReed(c, e) {
  if (!valid(c, e, 5.4)) return
  c.reedTarget = e
  c.reed = !c.game.trial && c.j.data.passages.song ? 0.8 : 0.56
  c.fx.ring(c.hero.pos, 0x73ffda, 1.33, 0.27)
}
export function link(c, input) {
  const h = c.hero
  if (input === 'leap' && c.move?.kind === 'slide' && c.move.time >= 0.16) {
    c.move = null
    c.buffer = null
    c.request('leap')
    c.move.dir.copy(dir(h.facing)).multiplyScalar(1.21)
    return true
  }
  const reversal = input === 'breaker' && learned(c, 'sluice')
  const reed = (input === 'swift' || reversal) && c.reed > 0 && !c.move
  const vault = input === 'leap' && c.vault > 0 && (!c.move || c.move.kind === 'kick')
  if (!reed && !vault) return false
  // A deliberate lock switch can spend the opening against a different opponent.
  const e = reed && valid(c, c.lock, 4.4) ? c.lock : reed ? c.reedTarget : c.vaultTarget
  if (!valid(c, e, reed ? 5.4 : 4.4)) return false
  const down = c.game.input.down
  const s = down.has('left') ? -1 : down.has('right') ? 1 : c.parries % 2 ? 1 : -1
  c.game.course = []
  c.buffer = null
  c.shield = c.rmb = false
  c.reed = c.vault = c.glint = c.heavyWindow = c.protect = c.counter = 0
  c.move = {
    kind: reed ? 'reed' : 'vaultCut',
    reversal,
    time: 0,
    length: reversal ? 0.53 : reed ? 0.396 : 0.72,
    begin: reed ? 0.115 : 0.19,
    end: reed ? 0.257 : 0.36,
    strike: true,
    w: c.weapon,
    i: c.j.data.weapon,
    tier: c.j.data.levels[c.j.data.weapon],
    target: e,
    side: s,
    at: angle(e.pos, h.pos),
    radius: dist(h.pos, e.pos),
    from: h.pos.clone(),
    hit: new Set(),
    step: 0,
  }
  c.inv = Math.max(c.inv, reed ? 0.108 : 0.147)
  c.pulse = 0.165
  c.combo = 1
  c.comboTime = 0.98
  h.facing = angle(h.pos, e.pos)
  h.swing(
    reversal ? 'Sword_Regular_C' : reed ? (s > 0 ? 'Sword_Regular_B' : 'Sword_Dash') : 'Sword_Attack',
    1.59,
    reed ? 0.165 : 0.25,
  )
  c.game.sound.fx('swing')
  c.fx.ghost(h)
  c.note(reversal ? 'SLUICE REVERSAL' : reed ? 'RETURNING REED' : 'VAULTING CUT', 670)
  return true
}
export function stepLink(c, a, dt) {
  const vault = a.kind === 'vaultCut',
    h = c.hero,
    e = a.target
  const u = clamp(a.time / (vault ? 0.56 : 0.31), 0, 1)
  // Smooth radial closure before circling. Avoid snapping to a moving enemy.
  const sweep = u * u * (3 - 2 * u)
  const desired = e.pos
    .clone()
    .addScaledVector(
      dir(a.at + a.side * sweep * (vault ? 2.72 : a.reversal ? 0.42 : 1.34)),
      1.38 + (a.radius - 1.38) * (1 - Math.min(1, u * 2.8)) ** 2,
    )
  const v = desired.sub(h.pos)
  v.y = 0
  c.world.move(h.pos, v.clampLength(0, dt * (vault ? 12 : 23)))
  h.facing += delta(angle(h.pos, e.pos) - h.facing) * (1 - Math.exp(-dt * 38))
  h.bank = Math.sin(Math.PI * u) * a.side * (vault ? 0.44 : 0.27)
  if (vault) {
    h.tuck = Math.sin(Math.PI * u)
    h.body.position.y = h.baseLift + Math.sin(Math.PI * u) * 1.52
    if (u >= 1 && !a.landed) {
      a.landed = true
      h.play('NinjaJump_Land', 2.5, true, true)
      c.game.sound.step(c.world, h.pos)
      if (a.dive) {
        c.fx.ring(h.pos, a.w.color, 3.25, 0.29)
        for (const enemy of c.enemies)
          if (valid(c, enemy, 3.25)) c.damage(enemy, a.w.damage, 1.21 * a.w.break, a.w.color, true)
      }
    }
  }
  if (a.time >= a.begin && a.time <= a.end && !a.hit.size && valid(c, e, a.w.reach)) {
    a.hit.add(e)
    c.fx.line(a.from, e.pos, vault ? a.w.color : 0x73ffda, 0.19)
    if (!vault) e.armored = false
    if (!vault && learned(c, 'silence')) interrupt(e)
    if (a.reversal) c.fx.ring(e.pos, 0x73ffda, 2.35, 0.28, h.facing)
    c.damage(
      e,
      a.w.damage * (a.reversal ? 1.12 : vault ? 1.26 : 1.83),
      a.w.break * (a.reversal ? 2.8 : vault ? 1.4 : 1.87),
      a.w.color,
      true,
    )
    if (!vault && !a.i && a.tier >= 1) c.hp = Math.min(c.maxHP, c.hp + 10)
    c.essence = Math.min(100, c.essence + 16)
    c.streak++
    c.streakTime = 2.4
    c.j.data.record = Math.max(c.j.data.record, c.streak)
  }
}
