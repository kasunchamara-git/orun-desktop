// Tributaries follow the surveyed terrain downhill locally. At roads the bed rises
// to a shallow ford. Preserve the original roadway, quest and climbing elevations.
import * as T from 'three'
import { clamp, rng } from './core.js'
import { rainTime } from './assets.js'
import { surface, pole, band, timberGeo as beam, pennant } from './geometry.js'

export const channels = [4400, 3450, 1870, 740, -780, -1910, -3380, -4220]
export const bend = (x, base) => base + 22 * Math.sin(x * 0.024 + base) + 8 * Math.cos(x * 0.057 - base)
const width = (x) => 4.5 + 1.25 * Math.cos(x * 0.06)
export function cut(pr, x, z) {
  for (const base of channels) {
    if (Math.abs(base - z) > 39) continue
    const d = Math.abs(z - bend(x, base))
    return 0.78 * clamp((width(x) + 2 - d) * 0.32, 0, 1) * clamp((pr.sample(x, z, 1) - 3) / 5, 0, 1)
  }
  return 0
}

export function current() {
  return new T.ShaderMaterial({
    uniforms: { clock: rainTime },
    side: T.FrontSide,
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec3 wp; varying float bank; void main(){
      bank=abs(uv.y*2.-1.);
      wp=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
    }`,
    fragmentShader: `uniform float clock; varying vec3 wp; varying float bank;
    void main(){
      vec2 p=wp.xz;
      float r=sin(p.x*3.-clock*2.+sin(p.y*7.+clock))+.49*sin(p.y*21.+clock*2.+p.x*5.);
      vec3 n=normalize(vec3(.08*sin(p.y*14.+clock),1.,.09*r));
      float f=pow(1.-clamp(dot(n,normalize(cameraPosition-wp)),0.,1.),3.);
      vec3 c=mix(vec3(.01,.052,.045),vec3(.22,.29,.32),.12+f*.76);
      c+=.16*smoothstep(1.,1.46,r)+.26*smoothstep(.81,1.,bank)*(.75+r*.25);
      gl_FragColor=vec4(c,(.87-.18*r)*(1.-smoothstep(45.,87.,distance(wp,cameraPosition))));
    }`,
  })
}

export const hull = surface(
  9,
  18,
  (u, v) => {
    const a = v * Math.PI
    return [
      (u - 0.5) * 9,
      0.8 * (2 * u - 1) ** 4 - 0.95 * Math.sin(a),
      Math.cos(a) * 1.24 * (1 - 0.74 * (2 * u - 1) ** 4),
    ]
  },
  4,
  1,
)
export const awning = surface(
  10,
  4,
  (u, v) => [(u - 0.5) * 3.8, Math.sin(v * Math.PI) * 1.33, Math.cos(v * Math.PI) * 1.15],
  3,
  2,
)
function ferry(t, m, x, z, side, n) {
  const b = t.b
  b.item(hull, m.timber, x, 0.56, z)
  b.item(beam, m.dark, x, 0.49, z, 7.35, 0.15, 2.12)
  b.item(awning, m.green, x - 1.4, 0.63, z)
  b.item(pole, m.dark, x + 1.17, 2.92, z, 0.115, 5.13, 0.115)
  b.item(pennant, n % 2 ? m.silk : m.fabric, x + 1.83, 4.6, z, 1.37, 1.61, 0.6)
  for (const s of [-1, 1]) {
    b.item(beam, m.red, x, 0.62, z + s * 1.13, 6.21, 0.13, 0.1)
    b.item(pole, m.timber, x + 2.07, 0.94, z + s * 0.61, 0.68, 0.79, 0.68)
    b.item(band, m.dark, x + 2.07, 1.13, z + s * 0.61, 0.7, 0.05, 0.7)
    b.item(pole, m.dark, x + s * 3, 0.5, z + side * 2.2, 0.17, 3.84, 0.17)
  }
}

// Both wharf construction and movement use these dimensions.
export function dockHeight(pr, x, z) {
  const v = Math.abs(z)
  if (v < 12.38 || v > 20.25) return null
  const side = Math.sign(z)
  for (const a of pr.data.bridges)
    for (const sign of [-1, 1]) {
      const dx = Math.abs(x - (a + sign * (15 + (side === sign ? 5 : 0))))
      if (dx < 4.77 && v <= 15.68) return 1.19
      if (Math.abs(dx - 3) < 0.79 && v >= 15.34) return 1.19 + Math.max(0, v - 15.68) * 0.245
    }
  return null
}

export function shore(w, t, x0, z0, grass, rock) {
  const { province: pr, m } = w,
    b = t.b,
    r = rng(771 + x0 + z0)
  for (const base of channels) {
    // One tile owns each complete strip, so both banks join at the same vertex.
    if (base < z0 || base >= z0 + 80) continue
    const geo = surface(12, 80, (u, v) => {
      const x = x0 + 80 * u,
        z = bend(x, base) + (v * 2 - 1) * width(x)
      return [x, pr.sample(x, z) - 0.16 * clamp(pr.sample(x, z, 1) / 6, 0, 1) + 0.048, z]
    })
    const mesh = new T.Mesh(geo, m.current)
    t.root.add(mesh)
    t.ground.push(geo)
    for (let i = 0; i < 78; i++) {
      const x = x0 + r() * 80,
        z = bend(x, base) + (i % 2 ? 1 : -1) * (width(x) + r() * 1.5)
      if (pr.sample(x, z, 1) < 3.9 || pr.ridgeAt(x, z)) continue
      const y = w.height(x, z)
      const baseSize = r()
      if (i % 6 === 0) b.prop('mossRock', x, y - 0.2, z, 0.54 + baseSize * 0.34, i)
      else if (i % 3 === 0) b.prop('tussock', x, y - 0.12, z, 3.35, i)
      else b.item(rock, m.rock, x, y - 0.12, z, 1.5, 0.51 + baseSize, 1.3, i)
      b.item(grass, m.green, x + 0.45, y, z, 0.9, 1 + r(), 0.9, i)
    }
    t.waterways++
  }
  if (z0 !== 0 && z0 !== -80) return
  const side = z0 === 0 ? 1 : -1
  for (let i = 0; i < 97; i++) {
    const x = x0 + r() * 80,
      z = side * (15.7 + r() * 4)
    if (pr.data.bridges.some((a) => Math.abs(x - a) < 5) || dockHeight(pr, x, z) != null) continue
    b.item(rock, m.rock, x, pr.sample(x, z) - 0.17, z, 1.5 + r(), 1 + r(), 1.7, i)
    b.item(grass, m.green, x, 0.05 + Math.max(0, pr.sample(x, z)), z, 0.94, 1.1 + r(), 0.84, i)
  }
  for (const a of pr.data.bridges)
    for (const sign of [-1, 1]) {
      const x = a + sign * (15 + (side === sign ? 5 : 0))
      if (x < x0 || x >= x0 + 80) continue
      const z = side * 14
      ferry(t, m, x, side * 10.4, side, sign === side ? 1 : 0)
      if (a === -88 && side === sign) {
        w.lantern(t, x + sign * 4, 1.72, z, true)
        b.prop('oakCask', x - sign * 2.5, 1.19, z, 1.6)
        b.prop('pail', x - sign * 1.9, 1.19, z - 0.4, 1.4)
        b.item(pennant, m.indigo, x + sign * 3.4, 3.5, z, 1.15, 2.36, 0.7)
        b.item(pole, m.dark, x + sign * 4, 2.9, z, 0.105, 4.49, 0.105)
      }
      for (let i = -10; i <= 10; i++) b.item(beam, m.timber, x + i * 0.48, 1.1, z, 0.46, 0.18, 3.82)
      for (const s of [-1, 1]) {
        b.item(pole, m.dark, x + 4 * s, 0, z, 0.29, 4, 0.29)
        b.item(beam, m.timber, x + 3 * s, 1.66, side * 17.92, 1.8, 0.19, 4.91, 0, -0.24 * side)
        b.item(band, m.brass, x + 4 * s, 1.76, z, 0.33, 0.12, 0.33)
      }
    }
}
