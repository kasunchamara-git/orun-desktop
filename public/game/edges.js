import { angle, dir, dist, nearest, delta } from './core.js'
export const edges = ['Iron Grapple', 'Bashpole', 'Flaming Mane', 'Crimson Wave']
export const charms = [
  'Parry heals 6',
  'Ghost lasts +0.2s',
  'Switch break +25%',
  'Essence +15%',
  'Eye cooldown −5s',
  'Draught grants 20 Chi',
]
export const skills = [
  ['Counter lifesteal', 'Hold Swift · Iaido', 'Blood Moon double cut'],
  ['Bleed stacks', 'Shadow step echo', 'Five Shadows extension'],
  ['Armor crush', 'Breaker hyper-armor', 'Mountain fissure'],
  ['Deflect thrust', 'Sweeping vault', 'Dragon Wheel vacuum'],
]
export function edge(c, index) {
  const p = c.hero.pos,
    f = c.focus,
    yaw = c.game.yaw

  const gate = nearest(
    p,
    c.world.gates.filter((v) => !v.dead && v.gate === index),
    [18, 4, 7, 0][index],
  )
  const bridge =
    index === 0 &&
    !gate &&
    !f &&
    c.j.pr.data.bridges.find((x) => Math.abs(x - p.x) < 6 && Math.abs(p.z) < 25 && Math.abs(p.z) > 13)
  const free = typeof bridge === 'number' && !c.game.trial && c.j.data.passages.boats
  if (!c.sparks && !free && !c.freeEdge) return c.note('Rest at a bell to replenish Sparks')
  let dest
  if (gate) {
    if (index === 0) dest = gate.pos.clone()
    gate.dead = true
    gate.group.visible = false
    c.j.data.open.push(gate.id)
    c.j.save()
    c.fx.burst(gate.pos, 0xff9b3d, 55)
  } else if (index === 0) {
    if (typeof bridge === 'number') dest = c.j.pr.point(bridge, -Math.sign(p.z) * 22)
    else if (!f || dist(p, f.pos) > 18 || !c.world.sight(p, f.pos)) return c.note('Aim at a foe or anchor')
    else {
      c.hero.facing = angle(p, f.pos)
      if (f.rec.story || f.rec.type !== 'swift')
        dest = f.pos.clone().addScaledVector(dir(c.hero.facing), -1.45)
      else
        c.world.move(
          f.pos,
          p
            .clone()
            .sub(f.pos)
            .multiplyScalar(Math.max(0, 1 - 1.45 / dist(p, f.pos))),
        )
      c.damage(f, 10, 19, 0x86ebfb)
    }
  }
  if (dest && c.world.hit(dest.x, dest.z)) return c.note('Anchor obstructed')
  if (!free) {
    if (c.freeEdge) c.freeEdge = 0
    else c.sparks--
  }
  c.rmb = c.shield = false
  c.protect = 0
  c.hero.facing = f ? angle(p, f.pos) : yaw
  c.hero.play('Spell_Simple_Shoot', 1.5, true, true)
  c.move = { kind: 'edge', time: 0, length: 0.36, dest, from: p.clone() }
  if (dest) {
    c.fx.ghost(c.hero)
    c.inv = 0.38
  }
  const color = [0x6beaed, 0xffc780, 0xff5e0d, 0xff1534][index]
  c.game.sound.fx('swing')
  c.fx.ring(p, color, [2, 4, 7, 2][index], 0.42, c.hero.facing)
  if (index === 3)
    c.game.waves.push({
      pos: p.clone(),
      yaw: c.hero.facing,
      life: 1.22,
      hits: new Set(),
      power: c.weapon.magic,
    })
  if (index === 1 || index === 2) {
    const inRange = (q) =>
      dist(p, q) < (index === 1 ? 4 : 7) && Math.abs(delta(angle(p, q) - c.hero.facing)) < 1.85
    for (const e of c.enemies)
      if (inRange(e.pos) && c.world.sight(p, e.pos)) {
        if (index === 1) e.armored = false
        else e.burn = 4
        c.damage(e, 22 * c.weapon.magic, index === 1 ? 165 : 23, color, true)
      }
    if (index === 1)
      for (const o of c.world.breakables)
        if (!o.dead && inRange(o.pos)) {
          o.dead = true
          o.group.visible = false
          c.j.broken.add(o.key)
          c.fx.burst(o.pos, color)
          c.j.award([0, 0, 0, 1])
        }
  }
  if (index === 2 && c.game.run?.active) c.game.run.ignite()
  c.note(gate ? 'Vault unsealed' : edges[index])
}
export function utilities(c, id) {
  if (id === 'crouch') c.crouch = !c.crouch
  if (id === 'eye' && !c.eyeCd) {
    c.eye = 5
    c.eyeCd = c.charm(4) ? 10 : 15
    c.fx.ring(c.hero.pos, 0x69e7fa, 49, 1.6)
    c.game.sound.fx('ghost')
    if (c.game.under?.active) return
    for (const q of c.j.quests)
      if (q.clue && dist(q.clue, c.hero.pos) < 16 && !c.j.data.traced.includes(q.id)) {
        c.j.data.traced.push(q.id)
        c.j.mark(q.pos, q.name)
        c.j.save()
        c.note('Follow the scent to ' + q.name)
      }
  }
  if (id === 'cycleEdge') {
    c.j.data.edges = c.j.data.edges.map((i) => (i + 2) % 4)
    c.j.save()
  }
  if (id === 'dew' || id === 'lotus') {
    const slot = Number(id === 'lotus')
    if (!c.meds[slot]) return c.note('Rest at a bell')
    c.meds[slot]--
    if (!c.game.trial && c.j.data.passages.kiln === 8) c.guard = Math.min(c.maxGuard, c.guard + 12)
    if (c.j.data.medicines[slot]) c.tonic = 12
    else {
      c.hp = Math.min(c.maxHP, c.hp + 35 + 10 * c.j.data.potency)
      if (c.charm(5)) c.guard = Math.min(c.maxGuard, c.guard + 20)
    }
    c.game.sound.fx('bell')
    c.fx.ring(c.hero.pos, 0x63ffca)
  }
}
