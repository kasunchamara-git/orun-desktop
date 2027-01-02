import * as T from 'three'
import { angle, delta, dist, dir, clamp, V } from './core.js'
import { hike } from './ridges.js'

export function unpack(list) {
  return list.map(
    ([name, tracks]) =>
      new T.AnimationClip(
        name,
        -1,
        tracks.map(([joint, n, str]) => {
          const bytes = Uint8Array.from(atob(str), (c) => c.charCodeAt(0))
          const view = new DataView(bytes.buffer),
            times = [],
            values = []
          for (let i = 0; i < bytes.length; i += 2 * (n + 1)) {
            times.push(view.getInt16(i, true) / 1000)
            for (let j = 1; j <= n; j++) values.push(view.getInt16(i + j * 2, true) / 16000)
          }
          return n === 4
            ? new T.QuaternionKeyframeTrack(joint + '.quaternion', times, values)
            : new T.VectorKeyframeTrack(joint + '.position', times, values)
        }),
      ),
  )
}

// Choose a visible opponent in the player's intended direction. A hard lock wins.
export function aim(c, range) {
  const h = c.hero,
    v = c.game.vector(),
    axis = v.lengthSq() > 0.1 ? Math.atan2(v.x, v.z) : c.game.yaw
  let target = null,
    score = Infinity
  for (const e of c.enemies) {
    const d = dist(h.pos, e.pos)
    if (d > range || Math.abs(h.pos.y - e.pos.y) > 2.4 || !c.world.sight(h.pos, e.pos)) continue
    if (e === c.lock) return e
    const turn = Math.abs(delta(angle(h.pos, e.pos) - axis))
    if (turn > 2.2 && d > 1.9) continue
    if (d + turn * 1.5 < score) {
      score = d + turn * 1.5
      target = e
    }
  }
  return target
}
export function locomotion(c, dt) {
  const h = c.hero,
    g = c.game,
    path = g.course.length
  const v = g.travel()
  const sprint = g.input.down.has('step')
  let speed = c.shield ? 1.65 : c.crouch ? 2.35 : c.engaged ? 4.83 : path ? 31 : sprint ? 10 : 6.3
  if (!g.run?.active && !g.under.active) speed = hike(c, v, speed, dt)
  else speed = Math.min(speed, 10)
  const target = v.multiplyScalar(speed)
  if (path || c.climbing) c.velocity.copy(target)
  else c.velocity.lerp(target, 1 - Math.exp(-dt * (target.lengthSq() ? 21 : 32)))
  const before = h.pos.clone()
  if (c.velocity.lengthSq() > 0.02) c.world.move(h.pos, c.velocity.clone().multiplyScalar(dt))
  const actual = dist(h.pos, before)
  const moving = actual > 0.0001
  if (moving) {
    c.foot += actual
    if (c.foot > (c.climbing ? 0.72 : c.crouch ? 0.9 : 1.7)) {
      c.foot = 0
      g.sound.step(c.world, h.pos)
    }
  }
  const heading = angle(before, h.pos)
  if (!c.climbing) {
    const face = c.lock ? angle(h.pos, c.lock.pos) : moving ? heading : h.facing
    h.facing += delta(face - h.facing) * (1 - Math.exp(-dt * 21))
  }
  h.travelTurn = 0
  if (c.rmb) return
  const relative = delta(heading - h.facing),
    reverse = c.lock && moving && Math.abs(relative) > Math.PI * 0.61
  if (c.lock && moving) h.travelTurn = delta(relative + (reverse ? Math.PI : 0))
  if (c.climbing) h.play('ClimbUp_1m', moving ? 1.43 : 0)
  else if (c.crouch) h.play(moving ? 'Crouch_Fwd_Loop' : 'Crouch_Idle_Loop', moving ? 1.37 : 1)
  else if (moving)
    h.play(
      speed > 7 ? 'Sprint_Loop' : speed < 3 ? 'Walk_Loop' : 'Jog_Fwd_Loop',
      (reverse ? -1 : 1) * clamp(actual / dt / (speed > 7 ? 7.2 : speed < 3 ? 1.65 : 4.5), 0.55, 1.55),
    )
  else h.play(c.engaged ? 'Sword_Idle' : 'Idle_Loop')
}
// Movement follows the collision field. Air height is measured above that field,
// keeping the landing point valid on slopes and at the edge of a bridge.
export function technique(c, id) {
  const h = c.hero
  if (id === 'leap') {
    const v = c.game.vector()
    c.move = { kind: id, time: 0, length: 0.73, dir: v.lengthSq() ? v : dir(h.facing).multiplyScalar(0.48) }
    h.play('NinjaJump_Start', 2.6, true, true)
    c.game.sound.fx('swing')
  } else if (id === 'kick') {
    if (c.guard < 9) return c.note('Heel kick needs 9 Sha-Chi')
    c.guard -= 9
    const e = aim(c, 2.9)
    if (e) h.facing = angle(h.pos, e.pos)
    c.move = { kind: id, time: 0, length: 0.465 }
    h.play('Sword_Idle', 1)
  } else {
    c.move = { kind: 'slide', time: 0, length: 0.62, dir: dir(h.facing) }
    h.play('Slide_Start', 3.1, true, true)
    c.game.sound.fx('swing')
  }
  c.rmb = c.shield = false
  c.protect = 0
}
export function advance(c, a, dt) {
  const h = c.hero,
    t = a.time / a.length
  if (a.kind === 'leap') {
    const flight = Math.min(1, t / 0.79),
      lift = 1.57 * 4 * flight * (1 - flight)
    h.body.position.y = h.baseLift + lift
    const canLand = !c.world.hit(h.pos.x, h.pos.z)
    if (canLand) a.lastGround = h.pos.clone()
    if (lift < 0.87 && !canLand && a.lastGround) h.pos.copy(a.lastGround)
    c.world.move(h.pos, a.dir.clone().multiplyScalar((a.land ? 1.4 : 7.25) * dt), lift >= 0.87)
    if (t > 0.2 && !a.dive && t < 0.8) h.play('NinjaJump_Idle_Loop')
    if (t > 0.79 && !a.land) {
      a.land = true
      h.play('NinjaJump_Land', 2.5, true, true)
      c.game.sound.step(c.world, h.pos)
      if (a.dive) {
        c.fx.ring(h.pos, c.weapon.color, 3.3, 0.31)
        for (const e of c.enemies)
          if (dist(h.pos, e.pos) < 3.3 && Math.abs(h.pos.y - e.pos.y) < 2.7 && c.world.sight(h.pos, e.pos))
            c.damage(e, 1.35 * c.weapon.damage, 1.55 * c.weapon.break, c.weapon.color, true)
      }
    }
  }
  if (a.kind === 'kick') {
    h.kick = Math.pow(Math.sin(Math.PI * clamp(t, 0, 1)), 2)
    if (t < 0.45) c.world.move(h.pos, dir(h.facing).multiplyScalar(dt * 2.5))
    if (t >= 0.44 && !a.landed) {
      a.landed = true
      for (const e of c.enemies) {
        if (
          Math.abs(h.pos.y - e.pos.y) > 2.1 ||
          dist(h.pos, e.pos) > 2.43 ||
          Math.abs(delta(angle(h.pos, e.pos) - h.facing)) > 1.07 ||
          !c.world.sight(h.pos, e.pos)
        )
          continue
        e.armored = false
        c.damage(e, 16, 47, 0xffc476, true)
        if (!e.rec.story && !e.dead && e.state !== 'broken') {
          e.state = 'recover'
          e.timer = 0.55
          e.string = ''
          e.cue.visible = false
          e.play('Hit_Knockback', 1.54, true, true)
          e.recoil = 5.7
        }
        c.counter = 0.52
        if (!e.dead) {
          c.vault = 0.83
          c.vaultTarget = e
        }
      }
    }
  }
  if (a.kind === 'slide') {
    c.world.move(h.pos, a.dir.clone().multiplyScalar(dt * (12 - 9 * t)))
    if (t > 0.65) h.play('Slide_Exit', 2.5, true)
    else if (t > 0.28) h.play('Slide_Loop')
  }
}

// Apply corrections in actor space after the mixer, then restore the sampled
// local rotations before the next evaluation so transforms cannot accumulate.
const axis = new T.Vector3(),
  q = new T.Quaternion(),
  parent = new T.Quaternion()
export function pose(a, dt) {
  a.twist = (a.twist || 0) + delta((a.travelTurn || 0) - (a.twist || 0)) * (1 - Math.exp(-dt * 23))
  const tell = a.state === 'tell' && !a.flag
  const windup = tell ? clamp((a.duration - a.timer) * 6, 0, 1) : 0
  a.coil = (a.coil || 0) + (windup - (a.coil || 0)) * (1 - Math.exp(-dt * (tell ? 24 : 37)))
  if (Math.abs(a.twist) < 0.002 && !a.kick && !a.reaction && !a.reach && !a.bank && !a.tuck && a.coil < 0.001)
    return
  const bend = (bone, x, y, z, amount) => {
    const b = a.bones[bone]
    if (!b || !amount) return
    a.offsets.push([b, b.quaternion.clone()])
    b.parent.getWorldQuaternion(parent)
    axis.set(x, y, z).applyAxisAngle(axisY, a.facing).applyQuaternion(parent.invert())
    b.quaternion.premultiply(q.setFromAxisAngle(axis, amount))
  }
  bend('pelvis', 0, 1, 0, a.twist)
  bend('spine01', 0, 1, 0, -a.twist * 0.6)
  bend('spine03', 0, 1, 0, -a.twist * 0.4)
  if (a.bank) {
    bend('spine01', 0, 0, 1, a.bank)
    bend('spine03', 0, 1, 0, -0.48 * a.bank)
  }
  if (a.tuck) {
    bend('thighl', 1, 0, 0, -1.02 * a.tuck)
    bend('calfl', 1, 0, 0, 1.33 * a.tuck)
    bend('thighr', 1, 0, 0, 0.41 * a.tuck)
    bend('calfr', 1, 0, 0, 0.73 * a.tuck)
  }
  if (a.reach) {
    bend('spine02', 1, 0, 0, 0.28 * a.reach)
    bend('upperarml', 1, 0, 0, -0.59 * a.reach)
    bend('lowerarml', 1, 0, 0, -0.32 * a.reach)
  }
  // Read the attack in the shoulders as well as in the colored cue.
  if (a.coil > 0.001) {
    const high = a.attack === 'b',
      low = a.attack === 'r',
      drain = a.attack === 'd'
    const twist = low ? -0.75 : high ? 0.42 : drain ? -0.2 : 0.31
    bend('spine01', 0, 1, 0, twist * a.coil)
    bend('spine03', 1, 0, 0, (low ? 0.39 : high ? -0.29 : 0.1) * a.coil)
    bend('upperarmr', 1, 0, 0, (high ? -1.03 : low ? 0.46 : -0.27) * a.coil)
    if (drain) bend('upperarml', 0, 0, 1, 0.81 * a.coil)
  }
  if (a.kick) {
    bend('thighr', 1, 0, 0, -1.69 * a.kick)
    bend('calfr', 1, 0, 0, 1.33 * Math.sin(Math.PI * a.kick))
    bend('spine02', 1, 0, 0, -0.32 * a.kick)
  }
  if (a.reaction) {
    bend('spine02', 1, 0, 0, -0.19 * a.reaction)
    bend('spine03', 0, 1, 0, 0.27 * a.reaction)
    a.reaction = Math.max(0, a.reaction - 5.8 * dt)
  }
}
const axisY = V(0, 1, 0)
