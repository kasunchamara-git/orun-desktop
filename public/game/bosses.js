import { V, dir, angle, dist } from './core.js'
// Gold, brutal, killer and devourer. Each score cycles through two phrases.
const scores = [
  ['Salt impression', 'nb', 'nr', 'bnr', 'nnbr'],
  ['Furnace mouth', 'bn', 'nr', 'bd', 'rnb'],
  ['Red thread', 'nnr', 'bnb', 'nnb', 'rbnn'],
  ['Antler rush', 'br', 'nn', 'rr', 'bdr'],
  ['Fleet anchor', 'nb', 'rb', 'dnb', 'brb'],
  ['Borrowed voice', 'rn', 'nb', 'rnr', 'db'],
  ['Prayer wheel', 'nr', 'br', 'rbr', 'nd'],
  ['Broken lesson', 'nb', 'nnr', 'bnnr', 'ndbr'],
  ['Eye of the storm', 'rb', 'nr', 'brd', 'rnr'],
  ['Sluice burst', 'nnb', 'bnr', 'nbnd', 'brnr'],
]
export function phrase(e) {
  const id = e.rec.id
  if (!e.rec.story) return e.archer ? 'nn' : e.rec.type === 'heavy' ? 'nbd' : e.step % 2 ? 'br' : 'nb'
  const score = scores[id]
  e.signature = score[0]
  return score[1 + e.phase * 2 + (e.phrases++ % 2)]
}
export function telegraph(c, e) {
  if (!e.rec.story) return
  const id = e.rec.id
  if ((id === 0 || id === 7 || id === 9) && !e.string.length) e.duration += 0.36
  if (id === 4 && e.phase && e.attack === 'b') e.armored = true
  if (id === 5 && e.phase) {
    c.fx.ghost(e)
    c.game.sound.fx('whisper', e.pos)
  }
  if ([2, 3, 8].includes(id)) e.target = c.hero.pos.clone()
  if (e.attack === 'r') c.fx.ring(e.target || e.pos, 0xff1c0a, id === 6 ? 8 : 4.7, e.duration)
  if (id === 2) c.fx.line(e.pos, c.hero.pos, 0xff202c, e.duration)
}
function hazard(c, e, p, kind, delay, r) {
  const pos = p.clone()
  c.hazards.push({ e, pos, kind, delay, r, age: 0 })
  c.fx.ring(pos, kind === 'echo' ? 0xaadfff : 0xff3416, r, delay)
}
export function signature(c, e) {
  const id = e.rec.id,
    p = c.hero.pos
  if (e.archer) {
    c.fx.line(e.pos, e.aim, 0xffc570, 0.2)
    return dist(e.aim, p) < 1.6
  }
  if (!e.rec.story) return true
  const red = e.attack === 'r',
    last = !e.string.length
  const toward = dir(angle(e.pos, p))
  if (e.target) {
    const d = e.target.clone().sub(e.pos)
    d.y = 0
    c.world.move(e.pos, d.normalize().multiplyScalar(Math.max(0, Math.min(7, dist(e.target, e.pos) - 1.1))))
    e.target = null
  }
  if ((id === 0 || id === 7) && e.phase && last) {
    c.fx.ghost(e)
    hazard(c, e, e.pos, 'echo', 0.5, 3.7)
  }
  if (id === 1) {
    if (e.attack === 'd')
      c.world.move(e.pos, toward.clone().multiplyScalar(Math.min(5, Math.max(0, dist(p, e.pos) - 1))))
    if (red || e.phase) hazard(c, e, p, 'slag', 0.87, 2.4)
  }
  if (id === 3 && last) hazard(c, e, e.pos, 'ring', 0.82, e.phase ? 9 : 6)
  if (id === 4 && last) {
    c.fx.line(e.pos, p, 0xf9b765, 0.26)
    if (!c.inv) c.world.move(p, toward.multiplyScalar(-Math.min(4, Math.max(0, dist(e.pos, p) - 1))))
  }
  if (id === 5 && red) hazard(c, e, e.pos, 'sweep', 0.72, e.phase ? 6 : 4)
  if (id === 6 && (red || e.phase)) {
    hazard(c, e, e.pos, 'ring', 1, 9)
    c.game.sound.fx('bell', e.pos)
  }
  if (id === 8) {
    if (!red && !c.inv) c.world.move(p, toward.multiplyScalar(2.4))
    if (e.phase) hazard(c, e, p, 'ring', 0.84, 6)
  }
  if (id === 9 && e.phase) {
    hazard(c, e, p, 'geyser', !c.game.trial && c.j.data.passages.sluice === 'relief' ? 1.23 : 0.75, 2.4)
    if (last) hazard(c, e, e.pos, 'ring', 1.22, 10)
  }
  return true
}
export function stepHazards(c, dt) {
  c.hazards = c.hazards.filter((h) => {
    if (h.e.dead) return false
    h.age += dt
    const ratio = h.age / h.delay,
      d = dist(c.hero.pos, h.pos)
    const ring = h.kind === 'ring'
    if (ring && Math.abs(d - ratio * h.r) < 0.5 && !h.hit) {
      h.hit = true
      c.incoming(h.e, 'r', true)
    }
    if (ratio < 1) return true
    if (!ring && d < h.r) c.incoming(h.e, h.kind === 'echo' ? 'b' : 'r', true)
    if (h.kind === 'geyser') c.fx.line(h.pos, h.pos.clone().add(V(0, 7, 0)), 0x8addff, 0.39, 0.76)
    c.fx.burst(h.pos, h.kind === 'slag' ? 0xff6a19 : 0xb5ddff, 38, 0.32)
    if (h.kind === 'slag' && (h.pulses = (h.pulses || 0) + 1) < 4) {
      h.age = 0
      c.fx.ring(h.pos, 0xff5b14, h.r, h.delay)
      return true
    }
    return false
  })
}
