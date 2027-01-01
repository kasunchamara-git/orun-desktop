// A different skyline, approach and work surface at each witness stop.
// Local +Z always looks back toward the fork. Roads keep a clear central aisle.
import { V, rng, add } from './core.js'
import { timberGeo as beam, surface, orb, hoop, pole, band, pennant, bell, roof, tile } from './geometry.js'
import { frame, lantern } from './quarters.js'
import { hull, awning } from './estuary.js'
import { foliage } from './canopy.js'

export function court(w, t, within) {
  const b = t.b,
    m = w.m
  for (const q of w.state.stories) {
    const { x, y, z } = q.pos
    if (!within(x, z)) continue
    const id = q.id,
      s = Math.sign(x - q.fork[0]),
      a = id ? (-s * Math.PI) / 2 : Math.PI / 2
    const put = frame(t, x, y, z, a)
    const here = (u, v) => w.province.point(x + Math.sin(a) * v, z - Math.sin(a) * u)
    const stage = (u, v) => {
      const p = here(u, v)
      return frame(t, p.x, p.y, p.z, a)
    }
    const occupy = (u, v, r) => {
      const p = here(u, v)
      t.solid.push({ x: p.x, z: p.z, r })
    }
    const lamp = (u, v, h = 0) => {
      const p = here(u, v)
      w.lantern(t, p.x, p.y + h, p.z, true)
    }
    const scan = (name, u, v, scale, turn = 0, lift = 0) => {
      const p = here(u, v)
      b.prop(name, p.x, p.y + lift, p.z, scale, a + turn)
    }
    const ridge = (u, v, width, pitch = 0) => {
      const p = here(u, v)
      b.prop('cliff', p.x, p.y - 1.12, p.z, width, pitch + a)
      b.prop('pine', p.x, p.y + width * 0.83, p.z, width * 0.58, pitch - 1.7)
      occupy(u, v, 0.9)
    }
    const r = rng(431 + id)
    if (id) {
      // Break up the skyline along the two sides of the approach. Keep its centre
      // free for party members, sight lines, camera recovery and the road graph.
      for (const side of [-1, 1]) {
        for (let n = 0; n < 23; n++) {
          const u = side * ((id === 2 ? 13 : 8) + r() * 7),
            v = r() * 25 - 10
          if (n % 6 === 0) scan(id === 1 ? 'tree' : 'pine', u, v, 1.25 + r() * 1.57, r() * 6, -0.32)
          else if (n % 3 === 1) scan('shrub', u, v, 1.75 + r(), n, -0.12)
          else if (n % 3 === 2) scan('fern', u, v, 1.07 + r(), n, -0.06)
        }
        for (let n = 0; n < 6; n++) {
          const u = side * ((id === 2 ? 8.6 : 5.7) + r() * 0.4),
            v = 4 + n * 1.65
          const place = stage(u, v)
          if (id === 1 || id === 7) scan('mossRock', u, v, 0.62 + r() * 0.56, n, -0.17)
          else {
            const h = id === 6 ? 2.12 : id === 3 ? 1.3 : 0.68
            place(beam, m.rock, 0, h * 0.5 - 0.73, 0, 0.93, h + 1.4, 1.86, 0, 0.02 * r())
            place(beam, m.slate, 0, h, 0, 1.13, 0.24, 1.78, 0, 0.05 * r())
            if (n === 0 || n === 5) place(pole, m.dark, 0, h + 0.36, 0, 0.28, 0.65, 0.28)
            occupy(u, v, 0.69)
          }
          if (n % 2 === 0) scan('splinters', side * 2.4, v, 0.98, n, 0.015)
        }
      }
      if ([2, 3, 5, 6].includes(id)) {
        // A path of individually pitched slabs and narrow rain channels.
        for (let j = 0; j < 13; j++) {
          const v = -1 + j * 0.893,
            z1 = here(0, v - 0.45),
            z2 = here(0, v + 0.45)
          for (const side of [-1, 1]) {
            stage(side * 0.926, v)(
              beam,
              j % 4 ? m.paving : m.slate,
              0,
              -0.075,
              0,
              1.81,
              0.21,
              0.874,
              0,
              Math.atan((z1.y - z2.y) / 0.9),
            )
            stage(side * 1.98, v)(
              beam,
              m.dark,
              0,
              -0.05,
              0,
              0.155,
              0.19,
              0.883,
              0,
              Math.atan((z1.y - z2.y) / 0.9),
            )
          }
        }
      }
      for (const k of [-1, 1]) {
        const p = here(k * 4.6, 5.5)
        b.item(pole, m.dark, p.x, p.y + 2, p.z, 0.14, 4.26, 0.14)
        b.item(
          pennant,
          w.fabric([0, 0xaa3636, 0x668772, 0xb85932, 0x355868, 0x692352, 0x7f1b12, 0xa59164][id]),
          p.x,
          p.y + 2.56,
          p.z,
          1,
          3.1,
          1,
          a,
        )
      }
      for (const v of [2.5, 9.7]) lamp(v < 4 ? -3.45 : 2.94, v)
      for (let k = 0; k < 19; k++)
        scan(
          k % 2 ? 'tussock' : 'mossRock',
          (k % 2 ? 1 : -1) * (4.93 + r() * 3),
          r() * 14 - 5,
          k % 2 ? 3.31 : 0.59 + r() * 0.39,
          r() * 5,
          -0.09,
        )
    }
    const acquired = () => w.state.data.witnesses.includes(id)
    const marker = add(t.root, hoop, m.gold, x, y + 1.4, z)
    marker.scale.set(0.35, 0.35, 0.4)
    marker.layers.enable(1)
    t.items.push({ group: marker, gem: marker, type: 'witness', id })
    if (id === 0) {
      const desk = stage(-0.5, -1.04)
      desk(beam, m.dark, 0, 0.48, 0, 0.93, 0.94, 0.63)
      desk(beam, m.paper, 0, 0.98, 0, 0.69, 0.036, 0.48, 0, 0.08)
      continue
    }
    switch (id) {
      case 1: {
        // The weavers tied a different length of yarn for every child.
        ridge(-8, -6, 4.7)
        ridge(9, -8, 5.8)
        for (const [u, v] of [
          [4, 0],
          [-6, -4],
          [7, 12],
          [-6, 8],
          [0, -9],
        ]) {
          const p = here(u, v)
          scan('tree', u, v, 2.34, u, -0.12)
          scan('roots', u, v, 1.2, u, -0.16)
          occupy(u, v, 0.41)
          for (let j = 0; j < 5; j++)
            b.item(
              foliage,
              m.maple,
              p.x + r() * 4 - 2,
              p.y + 5.8 + r() * 2.71,
              p.z + r() * 3 - 1.5,
              5.45,
              4.31,
              4.82,
              j,
            )
        }
        for (let k = -8; k <= 8; k++) {
          const u = k * 0.52,
            h = 4.73 + 0.018 * k * k
          put(beam, m.dark, u, h, -2, 0.56, 0.04, 0.045, 0, 0, k * 0.07)
          put(pennant, k % 4 ? m.silk : m.paper, u, h - 1.39, -2, 0.15 + r() * 0.23, 1.6 + r() * 2.91, 0.51)
        }
        for (const u of [-4.28, 4.28]) put(pole, m.dark, u, 2.46, -2, 0.2, 7.21, 0.2)
        break
      }
      case 2: {
        // Open-front counting house. Back shelves and screen wall close the sightline.
        for (const u of [-5, 5])
          for (const v of [-5, 3.5]) {
            put(pole, m.red, u, 1.24, v, 0.51, 8.74, 0.51)
            occupy(u, v, 0.27)
            lantern(put, m, u, 3.59, v, 0.94)
          }
        for (let j = 0; j < 4; j++) put(roof, m.roof, 0, 5.61, -0.62, 14.35, 2.9, 14.35, (j * Math.PI) / 2)
        put(beam, m.gate, 0, 0.95, -5, 10.4, 9, 0.44)
        for (const sign of [-1, 1]) {
          put(beam, m.gate, sign * 5, 1.56, -1.65, 0.23, 5.7, 6.67)
          put(beam, m.dark, sign * 5, 4.62, -1, 1.03, 1.65, 10)
          put(beam, m.timber, 0, 4.82, sign * 3.92, 12, 0.77, 0.61)
          if (sign === 1) for (let k = -6; k <= 6; k++) put(beam, m.red, k * 0.9, 5.25, 0, 0.18, 0.18, 11.23)
          t.solid.push({ x, z: here(sign * 5, 0).z, rect: [3.34, 0.21, 1, 0] })
          for (let j = 0; j < 3; j++) {
            const p = here(sign * 4, 2 - j * 2.5)
            lantern(put, m, sign * 4, 3.74, 2 - j * 2.5, 0.82)
            t.lamps.push({ pos: p.add(V(0, 3.26, 0)), color: 0xff702e })
          }
        }
        for (let k = -4; k <= 4; k++) {
          put(beam, m.dark, k * 1.09, 1.2, -4.6, 0.095, 6.4, 0.65)
          for (let l = 0; l < 5; l++) {
            put(beam, m.timber, k * 1.09, 0.28 + l * 0.73, -4.43, 1.14, 0.09, 1.04)
            for (let i = 0; i < 4; i++)
              put(
                band,
                i === k ? m.red : m.plaster,
                k * 1.09 + 0.23 * i - 0.34,
                0.46 + l * 0.73,
                -4.23,
                0.194,
                0.58,
                0.194,
                0,
                1.57,
              )
          }
        }
        for (const v of [-4, -1, 2]) scan('teaChest', -4, v, 1.53, 0.22)
        scan('sherd', 3.4, -1, 1.79)
        scan('pail', 3.3, -2, 1.7)
        stage(0, -1.22)(beam, m.dark, 0, 0.46, 0, 3.15, 0.87, 0.91)
        stage(0, -1.22)(beam, m.paper, 0, 0.92, 0, 1.14, 0.051, 0.54)
        t.solid.push({ x: x + s * 5, z, rect: [0.3, 5, 1, 0] })
        break
      }
      case 3: {
        for (const [u, v, h] of [
          [-5, -2, 4.1],
          [3, -5, 8.1],
          [7, 4, 5.52],
        ]) {
          const kiln = stage(u, v),
            p = here(u, v)
          occupy(u, v, 2.02)
          for (let k = 0; k < 12; k++) {
            const size = 4.34 - Math.min(2.9, k * k * 0.047)
            kiln(band, k % 3 ? m.earthen : m.dark, 0, (k * h) / 12, 0, size, h / 11, size)
          }
          for (let k = -3; k <= 3; k++)
            kiln(pole, m.fire, k * 0.37, 1, 2.1 - 0.034 * k * k, 0.17, 0.93, 0.16, 0, 0, 0, true)
          t.lamps.push({ pos: p.clone().add(V(-s * 2.54, 0.97, 0)), color: 0xff531a })
          t.vents.push(p.clone().add(V(0, h, 0)))
        }
        for (let k = 0; k < 7; k++) scan('sherd', -2.55 - r(), 3 + k * 0.69, 1.32)
        stage(0, -1.36)(tile, m.brass, 0, 0.49, 0, 2.2, 0.89, 1.47)
        break
      }
      case 4: {
        // Stranded hull and fishing frames overlook the descent to the Vows.
        for (let k = 0; k < 3; k++) {
          const u = k * 4 - 5,
            v = -7.61 + 0.13 * k,
            net = stage(u, v)
          net(pole, m.dark, 0, 1.95, 0, 0.2, 5.4, 0.19, 0.1, -0.08)
          for (let i = -5; i <= 5; i++)
            net(beam, m.timber, 1.58, 2.3 + i * 0.17, 0, 3.96, 0.031, 0.036, 0, 0, -0.17)
          for (let i = 0; i < 17; i++) net(pole, m.dark, i * 0.216, 2.54 - 0.039 * i, 0, 0.029, 1.88, 0.03)
        }
        const pool = surface(20, 28, (u, v) => [x - 8.85 + 6.4 * u, y - 0.143, z + (v - 0.5) * 16.2])
        t.ground.push(pool)
        add(t.root, pool, m.current)
        put(hull, m.timber, 1.05, 0.31, -5.71)
        put(awning, m.indigo, 0.24, 0.34, -5.71)
        put(beam, m.dark, 1.07, 0.29, -5.71, 7.15, 0.12, 2)
        for (let j = 0; j < 21; j++)
          put(beam, m.timber, (j - 10) * 0.51, -0.06, -2.43, 0.48, 0.19, 1.36, 0, 0.012 * r())
        for (let k = 0; k < 7; k++) {
          const boat = stage(-7, 2)
          boat(beam, m.timber, 0, 0.14 + 0.19 * k, 0, 2.14 - k * 0.11, 0.17, 6 - k * 0.37, 0, 0.015)
        }
        scan('oakCask', 3, 2, 1.21)
        scan('pail', 3.88, 2, 1.13)
        for (let j = 0; j < 38; j++) scan('tussock', 6 + r() * 8, 10 * r(), 4 + r() * 4, j)
        break
      }
      case 5: {
        const p = here(0, -8)
        w.pagoda(b, p.x, p.y - 1, p.z, 6, 12.6)
        occupy(0, -8, 4.6)
        for (let j = -2; j <= 2; j++) {
          const u = j * 4,
            v = j ? 1 : -1.14
          const tower = stage(u, v)
          for (const s of [-1, 1]) tower(pole, m.red, s * 1.31, 2.35, 0, 0.27, 5.6, 0.27)
          tower(beam, m.dark, 0, 4.8, 0, 3.71, 0.4, 0.5)
          if (j) tower(bell, m.brass, 0, 1.19, 0, 2.13, 2.56, 2.13)
          else {
            const p = here(0, v),
              gong = add(t.root, bell, m.brass, p.x, p.y + 1.19, p.z)
            gong.scale.set(2.13, 2.56, 2.13)
            let struck = acquired(),
              time
            t.motion.push((now) => {
              if (!struck && acquired()) {
                time = now
                struck = true
              }
              if (time != null)
                gong.rotation.z = 0.23 * Math.sin((now - time) * 8) * Math.exp((time - now) * 1.54)
            })
          }
          tower(pole, m.brass, 0, 4, 0, 0.19, 1.89, 0.19)
          lantern(tower, m, 0, 0.64, 0, 0.67)
        }
        break
      }
      case 6: {
        ridge(7, -8, 6)
        ridge(-7, -9, 6.1)
        for (let k = 0; k < 4; k++) {
          const h = k * 3.55
          put(beam, m.wall, 0, h + 0.4, -6.84, 22, 6.07, 4.62)
          put(beam, m.timber, 0, h + 0.07, -3, 21, 0.36, 4.14)
          for (let i = -2; i <= 2; i++) {
            const u = i * 4
            put(beam, m.dark, u, h + 1.7, -4.25, 3.82, 3.38, 0.23)
            if (!k && i === 0) {
              const p = here(0, -2.71),
                bars = []
              const lock = { x: p.x, z: p.z, rect: [0.15, 1.72, 1, 0], dead: acquired() }
              t.solid.push(lock)
              let lift = acquired() ? 3.15 : 0,
                then
              for (let n = -5; n <= 5; n++) {
                const latch = add(t.root, pole, m.brass, p.x, p.y + 1.71 + lift, p.z + n * 0.32)
                latch.scale.set(0.07, 3.43, 0.074)
                bars.push(latch)
              }
              t.motion.push((now) => {
                if (acquired() && lift < 3.15) {
                  lift = Math.min(3.15, lift + 2.73 * Math.min(0.08, now - (then ?? now)))
                  for (const bar of bars) bar.position.y = p.y + 1.71 + lift
                  lock.dead = lift > 2.1
                }
                then = now
              })
            } else
              for (let n = -5; n <= 5; n++)
                put(pole, m.brass, u + n * 0.32, h + 1.71, -2.71, 0.074, 3.43, 0.07)
            put(beam, m.red, u, h + 2.94, -2.71, 4, 0.22, 0.29)
            if (!(i % 2)) lantern(put, m, u, h + 2.57, -2.34, 0.76)
          }
        }
        for (const side of [-1, 1]) t.solid.push({ x: x + s * 3.95, z: z + side * 6, rect: [1.44, 4, 1, 0] })
        t.solid.push({ x: x + s * 4.91, z, rect: [0.67, 2, 1, 0] })
        for (const u of [-6.6, 6.6])
          for (let j = 0; j < 34; j++) put(hoop, m.brass, u, j * 0.42, 0, 0.45, 0.67, 0.53, (j % 2) * 1.57)
        put(hoop, m.brass, 0, 1.11, -1.15, 1.58, 1.58, 1)
        break
      }
      case 7: {
        ridge(-7, -9, 7.2)
        ridge(5, -13, 6)
        ridge(10, 5, 4.72)
        for (const [u, v] of [
          [-8, 3],
          [6, -5],
          [7, 9],
          [-9, 12],
        ])
          scan('pine', u, v, 3.4, u, -0.26)
        for (let j = -8; j <= 8; j++) {
          const p = stage(j, -4.8)
          p(pole, m.dark, 0, 2.32, 0, 0.101, 5.38, 0.101, 0, 0.03, j * 0.019)
          p(pennant, j % 2 ? m.paper : m.silk, 0.49, 3.9, 0, 0.95, 1.96, 0.5)
        }
        const p = here(0, -1.5)
        b.prop('burner', p.x, p.y, p.z, 1.5)
        const beacon = add(t.root, orb, m.fire, p.x, p.y + 0.37, p.z)
        beacon.layers.enable(1)
        t.motion.push((now) => {
          const height = acquired() ? 2.1 : 0.41
          beacon.scale.set(0.88, height * (1 + 0.13 * Math.sin(now * 13)), 0.88)
          beacon.position.y = p.y + 0.28 + height * 0.22
        })
        t.vents.push(p)
        t.lamps.push({ pos: p.clone().add(V(0, 1.22, 0)), color: 0xff6a1d })
      }
    }
  }
}
