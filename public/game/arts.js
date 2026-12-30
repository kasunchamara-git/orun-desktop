import { dir, angle, dist } from './core.js'

export const arts = [
  { action: 'crescent', name: 'Crescent', cooldown: 5 },
  { action: 'shadow', name: 'Shadow', cooldown: 8 },
  { action: 'infuse', name: 'Infuse', cooldown: 13 },
]
export function cast(c, action) {
  const i = arts.findIndex((art) => art.action === action)
  if (c.cd[i] > 0) {
    c.note('Art recovering')
    return
  }
  const w = c.weapon,
    p = c.hero.pos,
    f = c.focus
  if (i === 1 && (!f || dist(p, f.pos) > 13 || !c.world.sight(p, f.pos))) {
    c.note('No clear target within 13 m')
    return
  }
  c.cd[i] = arts[i].cooldown
  c.protect = 0
  c.rmb = c.shield = false
  c.game.sound.fx('ghost')
  c.hero.facing = f ? angle(p, f.pos) : c.game.yaw
  c.hero.play('Spell_Simple_Shoot', 1.42, true, true)
  c.move = { time: 0, length: 0.364, kind: action }
  if (i === 2) {
    c.infusion = 7
    c.fx.ring(p, 0xff5608, 3)
    c.fx.burst(p, 0xff7216, 55)
    c.note('Thunderfire    /    7 seconds')
    return
  }
  if (i === 1) {
    c.ghost(f)
    c.damage(f, 49 * w.magic, 38 * w.magic, 0x2ce6ff, true)
    c.fx.ring(f.pos, 0x31ccff, 3, 0.43)
    return
  }
  c.game.waves.push({ pos: p.clone(), yaw: c.hero.facing, life: 0.69, hits: new Set(), power: w.magic })
  c.fx.burst(p, 0xff1228, 28)
}
export function waveStep(c, dt) {
  c.game.waves = c.game.waves.filter((w) => {
    w.life -= dt
    const v = dir(w.yaw)
    w.pos.addScaledVector(v, dt * 18)
    if (c.world.hit(w.pos.x, w.pos.z, 0.08)) return false
    w.pos.y = c.world.height(w.pos.x, w.pos.z)
    if (!w.last || w.last - w.life > 0.048) {
      c.fx.ring(w.pos, 0xff1837, 2.38, 0.21, w.yaw)
      w.last = w.life
    }
    for (const e of c.enemies) {
      if (w.hits.has(e) || dist(e.pos, w.pos) >= 2.13 || !c.world.sight(w.pos, e.pos)) continue
      w.hits.add(e)
      if (e.archer) {
        e.state = 'recover'
        e.timer = 1.25
        e.cue.visible = false
        e.string = ''
      }
      c.damage(e, 41 * w.power, 43, 0xff1622)
    }
    return w.life > 0
  })
}
