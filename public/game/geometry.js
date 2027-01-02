import { distanceMesh } from './distance.js'
import * as T from 'three'
import { V, add, glow } from './core.js'
export function surface(rows, cols, point, repeatX = 1, repeatY = 1) {
  const p = [],
    uv = [],
    idx = []
  for (let i = 0; i <= rows; i++)
    for (let j = 0; j <= cols; j++) {
      const u = j / cols,
        v = i / rows
      p.push(...point(u, v))
      uv.push(u * repeatX, v * repeatY)
      const k = i * (cols + 1) + j
      if (i < rows && j < cols) idx.push(k, k + cols + 1, k + 1, k + 1, k + cols + 1, k + cols + 2)
    }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  return geo
}
// Hewn planks and carved voussoirs use beveled octagonal cross-sections.
export function timber() {
  const shape = new T.Shape()
  const pts = [
    [-0.44, -0.48],
    [0.44, -0.48],
    [0.485, -0.42],
    [0.485, 0.42],
    [0.44, 0.48],
    [-0.44, 0.48],
    [-0.485, 0.42],
    [-0.485, -0.42],
  ]
  pts.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)))
  shape.closePath()
  const g = new T.ExtrudeGeometry(shape, {
    depth: 0.945,
    bevelEnabled: true,
    bevelSegments: 1,
    bevelThickness: 0.027,
    bevelSize: 0.014,
  })
  g.translate(0, 0, -0.4725)
  return g
}
export const turn = (x, y, z) => new T.Euler(x, y, z, 'YXZ')
export const pole = new T.CylinderGeometry(0.485, 0.5, 1, 10)
export const band = new T.CylinderGeometry(0.51, 0.51, 1, 16)
export const timberGeo = timber(),
  tile = new T.CylinderGeometry(0.49, 0.5, 1, 6)
export const orb = new T.SphereGeometry(0.5, 12, 10)
export const hoop = new T.TorusGeometry(0.5, 0.036, 6, 28)
// Raised ridges along the tiled eaves catch grazing light from the lanterns.
export const roof = surface(
  7,
  42,
  (u, v) => [
    (u - 0.5) * (0.08 + 0.92 * v),
    Math.pow(1 - v, 1.73) + 0.36 * Math.pow(Math.abs(u * 2 - 1), 4) * v + 0.023 * Math.cos(42 * Math.PI * u),
    0.04 + 0.46 * v,
  ],
  5,
  2,
)
export const peak = surface(
  11,
  24,
  (u, v) => {
    const theta = u * Math.PI * 2
    const r =
      (1 - v ** 3.15) ** 0.6 *
      (0.47 +
        0.079 * Math.cos(7 * theta + v * 3) +
        0.046 * Math.sin(5 * theta + v * 2) +
        0.06 * Math.sin(2 * theta + 4 * v))
    return [
      r * Math.cos(theta) + v * v * 0.16,
      v + r * (0.09 * Math.sin(theta * 3 + 6 * v) - 0.056 * Math.sin(83 * v)),
      r * Math.sin(theta),
    ]
  },
  8,
  10,
)
export const petal = surface(2, 4, (u, v) => [
  (u - 0.5) * Math.sin(v * Math.PI),
  0.08 + 0.7 * (u - 0.5) ** 2,
  v - 0.5,
])

export const pennant = surface(12, 5, (u, v) => [
  u - 0.5,
  0.5 - v - 0.04 * Math.sin(u * 9) * v,
  0.06 * Math.sin(v * 9 + u * 2) + 0.19 * v * v,
])
export const bell = new T.LatheGeometry(
  [
    [0, 0],
    [0.45, 0],
    [0.47, 0.07],
    [0.4, 0.11],
    [0.325, 0.61],
    [0.3, 0.8],
    [0.14, 0.92],
    [0, 0.93],
  ].map((p) => new T.Vector2(...p)),
  18,
)
const bambooPositions = []
for (let i = 0; i <= 14; i++) {
  const t = i / 14,
    r = i % 2 === 0 ? 0.059 : 0.049
  bambooPositions.push(new T.Vector2(r, 10 * t))
}
export const cane = new T.LatheGeometry(bambooPositions, 6)
export const leaves = (() => {
  const g = new T.BufferGeometry(),
    p = [],
    uv = [],
    inds = []
  // Thin fans of arched leaves at alternating nodes instead of triangular sheets.
  for (let k = 0; k < 10; k++) {
    const angle = k * 2.4,
      h = 3.2 + k * 0.66
    for (let j = 0; j < 7; j++) {
      const a = angle + 0.32 * (j - 3),
        r = 0.44 + 0.34 * Math.cos(0.48 * (j - 3)) + 0.1 * Math.sin(k * 43)
      const ca = Math.cos(a),
        sa = Math.sin(a),
        i = p.length / 3
      for (let n = 0; n <= 3; n++) {
        const t = n / 3,
          w = n === 3 ? 0.002 : n === 0 ? 0.009 : 0.028
        for (const side of [-1, 1]) {
          p.push(
            ca * r * t - side * sa * w,
            h + 0.22 * Math.sin(3.14 * t) - t * t * (0.13 + 0.06 * (j % 3)),
            sa * r * t + side * ca * w,
          )
          uv.push(t, side < 0 ? 0 : 1)
        }
        if (n < 3) {
          const v = i + 2 * n
          inds.push(v, v + 1, v + 2, v + 2, v + 1, v + 3)
        }
      }
    }
  }
  g.userData.range = 34
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(inds)
  g.computeVertexNormals()
  return g
})()
const tmp = new T.Object3D()
export class Batch {
  constructor(group, assets) {
    this.group = group
    this.assets = assets
    this.records = new Map()
  }
  item(geo, mat, x, y, z, w = 1, h = 1, d = 1, ry = 0, rx = 0, rz = 0, lit = false, local = null) {
    const key =
      geo.uuid +
      []
        .concat(mat)
        .map((m) => m.uuid)
        .join('/') +
      lit
    let record = this.records.get(key)
    if (!record) this.records.set(key, (record = { geo, mat, lit, matrices: [] }))
    tmp.position.set(x, y, z)
    tmp.scale.set(w, h, d)
    tmp.rotation.set(rx, ry, rz, 'YXZ')
    tmp.updateMatrix()
    const m = tmp.matrix.clone()
    if (local) m.multiply(local)
    record.matrices.push(m)
  }
  prop(id, x, y, z, size, yaw = 0) {
    const src = this.assets.props[id]
    if (!src) return
    const s = src.scale * size
    for (const part of src.parts)
      this.item(part.geo, part.mat, x, y, z, s, s, s, yaw, 0, 0, false, part.transform)
  }
  flush() {
    for (const { geo, mat, lit, matrices } of this.records.values()) {
      const mesh = new T.InstancedMesh(geo, mat, matrices.length)
      matrices.forEach((m, i) => mesh.setMatrixAt(i, m))
      mesh.castShadow = !lit && geo !== leaves && geo !== orb
      mesh.receiveShadow = !lit
      // Thin out costly fern and cliff scans before submitting the instance buffer.
      if (
        ((this.local && matrices.length > 7) || geo.userData.range || (geo.index?.count || 0) >= 3000) &&
        this.assets
      ) {
        mesh.userData.batch = matrices
        mesh.userData.range =
          geo.userData.range ??
          (geo.index?.count > 15000
            ? 35
            : geo.index?.count > 11000
              ? 57
              : geo.index?.count >= 3000
                ? 77
                : 104)
        mesh.frustumCulled = false
        const level = distanceMesh(geo)
        if (level) {
          const far = new T.InstancedMesh(level.far, mat, matrices.length)
          far.receiveShadow = mesh.receiveShadow
          far.frustumCulled = false
          far.visible = false
          mesh.userData.nearSquared = level.near ** 2
          mesh.distanceBatch = far
          this.group.add(far)
        }
        if (geo.userData.range && geo.userData.range <= 35) mesh.castShadow = false
      }
      if (lit) glow(mesh)
      this.group.add(mesh)
    }
    this.records.clear()
  }
}
const cask = new T.LatheGeometry(
  [
    [0, 0],
    [0.36, 0],
    [0.425, 0.48],
    [0.36, 0.96],
    [0, 0.96],
  ].map((p) => new T.Vector2(...p)),
  16,
)
export function buildContainer(parent, kind, m) {
  const group = new T.Group()
  parent.add(group)
  const b = new Batch(group),
    wood = m.timber,
    strap = m.brass
  if (kind === 'barrel') {
    b.item(cask, wood, 0, 0, 0)
    for (let i = 0; i < 14; i++) {
      const a = (i * Math.PI) / 7
      b.item(timberGeo, wood, Math.sin(a) * 0.393, 0.5, Math.cos(a) * 0.393, 0.146, 0.7, 0.037, a)
    }
    for (const y of [0.13, 0.77, 0.93]) b.item(band, strap, 0, y, 0, 0.818, 0.065, 0.818)
  } else {
    const chest = kind === 'chest'
    for (let i = -3; i <= 3; i++) b.item(timberGeo, wood, i * 0.142, 0.404, 0, 0.143, 0.815, 0.81)
    for (let s of [-1, 1]) {
      for (const y of [0.084, 0.741]) b.item(timberGeo, strap, 0, y, s * 0.412, 1.07, 0.088, 0.071)
      for (const x of [-0.444, 0.444]) b.item(timberGeo, strap, x, 0.41, s * 0.412, 0.083, 0.822, 0.075)
      if (!chest) b.item(timberGeo, m.red, 0, 0.41, s * 0.457, 1.13, 0.112, 0.059, 0, 0, s * 0.69)
    }
    if (chest) {
      for (let i = -3; i <= 3; i++) {
        const a = i * 0.379
        b.item(timberGeo, wood, 0, 0.739 + Math.cos(a) * 0.299, Math.sin(a) * 0.4, 1.07, 0.15, 0.17, 0, a)
      }
      for (let s of [-1, 1]) b.item(hoop, strap, 0.388 * s, 0.69, 0, 0.86, 0.82, 0.85, Math.PI / 2)
      b.item(timberGeo, m.fire, 0, 0.65, 0.458, 0.16, 0.16, 0.063, 0, 0, 0.785, true)
    }
  }
  b.flush()
  return group
}
