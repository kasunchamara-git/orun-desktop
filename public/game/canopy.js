import * as T from 'three'
import { rng } from './core.js'

// A small alpha-cutout branch atlas generated once. Alpha testing keeps leaves
// depth-writing, including in the shadow pass, without sorting individual cards.
function branchAtlas() {
  const side = 256,
    pixels = new Uint8Array(side * side * 4),
    r = rng(7849)
  function stroke(x, y, a, len, thickness, light) {
    const ca = Math.cos(a),
      sa = Math.sin(a)
    for (let j = 0; j < len; j += 0.65) {
      const width = 0.65 + thickness * Math.sin((Math.PI * j) / len)
      for (let i = -width; i <= width; i += 0.7) {
        const px = Math.round(x + j * ca - i * sa),
          py = Math.round(y + j * sa + i * ca)
        if (px < 0 || px >= side || py < 0 || py >= side) continue
        const k = 4 * (px + side * py)
        pixels[k] = pixels[k + 1] = pixels[k + 2] = Math.min(255, light * (i < 0 ? 0.88 : 1))
        pixels[k + 3] = 255
      }
    }
  }
  for (let i = 0; i < 33; i++) {
    const a = r() * 6.283,
      l = 45 + r() * 56
    stroke(128, 128, a, l, 1.9, 62)
    for (let k = 0; k < 48; k++) {
      const d = l * Math.sqrt(r()),
        x = 128 + Math.cos(a) * d,
        y = 128 + Math.sin(a) * d
      const yaw = a + (r() - 0.5) * 3.3
      stroke(x, y, yaw, 5 + r() * 13, 1.1 + r() * 2.4, 90 + r() * 105 + d * 0.51)
    }
  }
  const tex = new T.DataTexture(pixels, side, side)
  tex.generateMipmaps = true
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.magFilter = T.LinearFilter
  tex.needsUpdate = true
  return tex
}
export function plantMaterials() {
  const map = branchAtlas()
  const leaf = (color) => new T.MeshLambertMaterial({ map, color, alphaTest: 0.41, side: T.DoubleSide })
  const herb = (color) => new T.MeshLambertMaterial({ color, side: T.DoubleSide })
  return {
    canopy: leaf(0x495c38),
    maple: leaf(0x96311c),
    pine: leaf(0x283e36),
    rice: herb(0x827b46),
    straw: herb(0xcda145),
  }
}
function crown(evergreen) {
  const p = [],
    uv = [],
    r = rng(34811)
  for (let i = 0; i < (evergreen ? 24 : 14); i++) {
    const a = i * 2.39996,
      h = evergreen ? i / 24 : 0.55 + r() * 0.35
    const radius = evergreen ? 0.15 + 0.48 * h : 0.61,
      dy = evergreen ? 0.18 : 0.22 + r() * 0.29
    const ca = Math.cos(a),
      sa = Math.sin(a),
      y = evergreen ? 0.59 - h * 0.86 : 0.45 - r() * 0.49
    for (const [u, v] of [
      [-1, 0],
      [-1, 1],
      [1, 0],
      [1, 0],
      [-1, 1],
      [1, 1],
    ]) {
      const d = (v - 0.18) * radius,
        w = u * radius * 0.73
      p.push(d * ca - w * sa, y - dy * v, d * sa + w * ca)
      uv.push(u * 0.5 + 0.5, v)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.computeVertexNormals()
  return geo
}
export const foliage = crown(false),
  pine = crown(true)
