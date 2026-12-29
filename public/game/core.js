import * as T from 'three'
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  clamp = T.MathUtils.clamp,
  lerp = T.MathUtils.lerp
export const dir = (y) => V(Math.sin(y), 0, Math.cos(y)),
  angle = (p, q) => Math.atan2(q.x - p.x, q.z - p.z)
export const dist = (p, q) => Math.hypot(p.x - q.x, p.z - q.z)
export const delta = (a) => Math.atan2(Math.sin(a), Math.cos(a))
export const at = ([x, z]) => V(x, 0, z)
export function rng(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
export const store = (k, v) => {
  try {
    localStorage.setItem('orun5/' + k, JSON.stringify(v))
    return true
  } catch {
    return false
  }
}
export function read(k, def) {
  try {
    return JSON.parse(localStorage.getItem('orun5/' + k)) ?? def
  } catch {
    return def
  }
}
export function nearest(p, arr, max = Infinity) {
  let best = null
  for (const it of arr) {
    const d = dist(p, it.pos || it)
    if (d < max) {
      max = d
      best = it
    }
  }
  return best
}
export function detach(root, dispose = false) {
  root.traverse((obj) => {
    if (obj.isInstancedMesh) obj.dispose()
    if (obj.isSkinnedMesh) obj.skeleton.dispose()
    if (dispose && obj.isMesh) {
      obj.geometry.dispose()
      for (const m of [].concat(obj.material)) m.dispose()
    }
  })
  root.removeFromParent()
}
export function add(parent, geo, mat, x = 0, y = 0, z = 0) {
  const mesh = new T.Mesh(geo, mat)
  mesh.position.set(x, y, z)
  parent.add(mesh)
  return mesh
}
export function glow(node) {
  node.layers.enable(1)
  return node
}
