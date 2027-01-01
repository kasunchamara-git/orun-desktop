// Moving parts use the same shared surfaces as the village. Each mechanism
// owns its instance buffers, never the shared geometry or textures.
import { Group } from 'three'
import { V, clamp } from './core.js'
import { Batch, timberGeo as beam, hoop, bell, band, pole, orb, pennant, petal } from './geometry.js'
import { hull } from './architecture.js'

function part(root, pos, paint) {
  const node = new Group()
  root.add(node)
  node.position.copy(pos)
  const b = new Batch(node)
  paint(b)
  b.flush()
  return node
}

const span = 4.28
const sides = [-1, 1]
export function doors(root, p, m) {
  const leaves = sides.map((s) =>
    part(root, p.clone().add(V(s * span, 0, 0)), (b) => {
      const x = (-s * span) / 2
      for (let k = 0; k < 14; k++)
        b.item(
          beam,
          k % 5 === 1 ? m.timber : m.gate,
          (-s * (k + 0.5) * span) / 14,
          2.08,
          0,
          span / 14,
          4.28,
          0.2,
        )
      for (const face of sides) {
        for (const y of [0.27, 1.02, 2.99, 3.82]) {
          b.item(beam, m.dark, x, y, 0.135 * face, span, 0.23, 0.1)
          for (let k = 0; k < 8; k++)
            b.item(orb, m.brass, (-s * (k + 0.5) * span) / 8, y, 0.191 * face, 0.083, 0.083, 0.067)
        }
        for (const xx of [0.14, span - 0.14]) b.item(beam, m.brass, -s * xx, 2, 0.123 * face, 0.058, 4, 0.054)
        for (const size of [1.23, 1.06]) b.item(hoop, m.brass, x, 2, 0.15 * face, size, size, 0.45)
        for (let i = 0; i < 8; i++) {
          const a = (Math.PI * i) / 4
          b.item(
            beam,
            m.brass,
            x + 0.32 * Math.sin(a),
            2 + 0.32 * Math.cos(a),
            0.16 * face,
            0.08,
            0.36,
            0.04,
            0,
            0,
            -a,
          )
        }
        const handle = -s * (span - 0.48)
        b.item(beam, m.brass, handle, 1.8, 0.15 * face, 0.43, 0.43, 0.09, 0, 0, 0.785)
        b.item(hoop, m.gold, handle, 1.63, 0.28 * face, 0.41, 0.41, 1.14, 0, 0.19 * face, 0, true)
      }
    }),
  )
  const bar = part(root, p, (b) => {
    b.item(beam, m.timber, 0, 1.28, 0.28, 3.6, 0.22, 0.23)
    for (const x of [-1.33, 0, 1.33]) b.item(beam, m.brass, x, 1.28, 0.31, 0.27, 0.36, 0.24)
    b.item(beam, m.gold, 0, 1.28, 0.448, 0.18, 0.18, 0.05, 0, 0, 0.785, true)
  })
  return {
    set(t) {
      const u = clamp((t - 0.18) / 0.82, 0, 1)
      bar.position.y = p.y + Math.min(0.48, t * 2.8)
      bar.visible = t < 0.18
      leaves.forEach((l, i) => (l.rotation.y = -sides[i] * 1.49 * u * u * (3 - 2 * u)))
    },
    blocks(x, z, pad) {
      if (Math.abs(z - p.z) > 5 + pad || Math.abs(x - p.x) > 5 + pad) return false
      return leaves.some((l, i) => {
        const dx = x - l.position.x,
          dz = z - p.z,
          a = l.rotation.y
        const u = -sides[i] * (dx * Math.cos(a) - dz * Math.sin(a))
        return u >= -pad && u <= span + pad && Math.abs(dx * Math.sin(a) + dz * Math.cos(a)) < 0.19 + pad
      })
    },
  }
}

export function keyBench(root, p, m) {
  part(root, p, (b) => {
    for (const s of sides) {
      b.item(beam, m.dark, s * 0.56, 0.51, 0, 0.24, 1.06, 0.51)
      b.item(band, m.brass, s * 0.56, 0.72, 0, 0.45, 0.06, 0.45)
    }
    b.item(beam, m.red, 0, 1, 0, 1.84, 0.17, 0.82)
    b.item(beam, m.fabric, 0, 1.08, 0, 0.44, 0.05, 0.79)
    b.item(beam, m.fabric, 0, 0.77, 0.4, 0.44, 0.62, 0.04)
  })
  return part(root, p, (b) => {
    b.item(hoop, m.gold, 0, 1.78, 0, 0.34, 0.34, 0.7, 0, 0, 0, true)
    b.item(beam, m.gold, 0, 1.37, 0, 0.072, 0.54, 0.065, 0, 0, 0, true)
    for (const y of [1.18, 1.29]) b.item(beam, m.gold, 0.07, y, 0, 0.18, 0.057, 0.06, 0, 0, 0, true)
  })
}

export function stocks(root, p, m) {
  return part(root, p, (b) => {
    for (const s of sides) {
      b.item(beam, m.dark, s * 0.83, 0.72, -0.24, 0.16, 1.62, 0.16)
      b.item(band, m.brass, s * 0.83, 1.43, -0.24, 0.26, 0.1, 0.26)
      for (let i = 0; i < 7; i++)
        b.item(hoop, m.brass, s * (0.27 + i * 0.09), 0.64 + i * 0.09, -0.2, 0.17, 0.23, 0.45, 0, 0.47, i % 2)
    }
    b.item(beam, m.red, 0, 0.3, -0.3, 1.83, 0.47, 0.16)
  })
}

export function herb(root, p, m) {
  return part(root, p, (b) => {
    for (let k = 0; k < 11; k++) {
      const a = k * 2.4,
        y = 0.36 + 0.14 * Math.sin(a)
      b.item(pole, m.green, 0.24 * Math.cos(a), y / 2, 0.24 * Math.sin(a), 0.037, y, 0.037)
      for (let j = 0; j < 5; j++) {
        const v = j * 1.257
        b.item(
          petal,
          k % 2 ? m.jade : m.blue,
          0.24 * Math.cos(a) + 0.065 * Math.sin(v),
          y,
          0.24 * Math.sin(a) + 0.065 * Math.cos(v),
          0.096,
          0.14,
          0.21,
          v,
          0.8,
          0,
          true,
        )
      }
    }
    b.item(orb, m.jade, 0, 0.76, 0, 0.107, 0.11, 0.107, 0, 0, 0, true)
  })
}

export function windlass(root, p, m, s) {
  part(root, p, (b) => {
    for (const x of [-0.54, 0.54]) b.item(beam, m.dark, x, 0.6, 0, 0.2, 1.35, 0.3)
    b.item(beam, m.rock, 0, 0.09, 0, 1.5, 0.24, 0.84)
    b.item(band, m.brass, 0, 1.1, 0, 0.28, 0.7, 0.28, 0, Math.PI / 2)
  })
  const wheel = part(root, p.clone().add(V(0, 1.1, 0.39)), (b) => {
    for (const r of [1.06, 1.2]) b.item(hoop, m.brass, 0, 0, 0, r, r, 1.5)
    for (let i = 0; i < 4; i++) b.item(beam, m.timber, 0, 0, 0, 0.089, 1.58, 0.13, 0, 0, (i * Math.PI) / 4)
    b.item(orb, m.gold, 0, 0.51, 0.1, 0.16, 0.16, 0.18, 0, 0, 0, true)
  })
  if (!s) return wheel
  const boat = part(root, V(-88 + s * 8, 0.08, 2), (b) => {
    b.item(hull, m.timber, 0, 0, 0, 1.6, 1.4, 1.54)
    for (let i = -4; i <= 4; i++) b.item(beam, m.dark, 0, 0.48, i * 0.91, 2.28 - i * i * 0.069, 0.14, 0.84)
    b.item(pole, m.dark, 0, 2, 0, 0.13, 4, 0.13)
    b.item(pennant, m.silk, 0, 2.65, 0, 1.7, 2.21, 1)
    b.item(orb, m.gold, 0, 3.85, 0, 0.31, 0.45, 0.31, 0, 0, 0, true)
  })
  const chain = part(root, V(-88, 0, 2), (b) => {
    for (let i = 0; i < 15; i++)
      b.item(
        hoop,
        m.brass,
        s * (3.7 + i * 0.3),
        3.7 - i * 0.19 - 0.7 * Math.sin(i * 0.21),
        0,
        0.5,
        0.31,
        0.41,
        0,
        i % 2,
      )
  })
  return { wheel, boat, chain }
}

export function chime(root, p, m, i) {
  part(root, p, (b) => {
    for (const s of sides) {
      b.item(pole, m.red, s * 0.88, 1.27, 0, 0.15, 2.7, 0.15)
      b.item(band, m.brass, s * 0.88, 2.22, 0, 0.2, 0.2, 0.2)
    }
    b.item(beam, m.dark, 0, 2.55, 0, 2.36, 0.21, 0.25)
    for (let k = 0; k < i + 1; k++)
      b.item(beam, m.gold, (k - i / 2) * 0.25, 2.55, 0.16, 0.12, 0.12, 0.05, 0, 0, 0.785, true)
  })
  return part(root, p.clone().add(V(0, 2.48, 0)), (b) => {
    b.item(pole, m.dark, 0, -0.23, 0, 0.08, 0.54, 0.08)
    b.item(bell, m.brass, 0, -1.53, 0, 1.33, 1.27, 1.33)
    b.item(orb, m.dark, 0, -1.55, 0, 0.26, 0.25, 0.26)
    b.item(beam, m.fabric, 0, -1.92, 0, 0.12, 0.58, 0.04)
  })
}
