import * as T from 'three'
import { V, rng, add } from './core.js'
import { rainTime } from './assets.js'
import { surface, timberGeo as beam, pole, band, pennant, petal } from './geometry.js'
import { frame, lantern } from './quarters.js'
import { embankment, watchhouse } from './banks.js'
import { planks, bankAt } from './hollow.js'

export function fallWater() {
  return new T.ShaderMaterial({
    uniforms: { time: rainTime },
    depthWrite: false,
    transparent: true,
    side: T.DoubleSide,
    vertexShader: `varying vec2 st;
   void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 st;uniform float time;
   float hash(vec2 v){return fract(sin(dot(v,vec2(34.1,97.9)))*43758.54);}
   float noise(vec2 p){
     vec2 f=fract(p),i=floor(p);f=f*f*(3.-2.*f);
     return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
   }
   void main(){
    // Accelerate the wide sheet into braided, aerated jets and suspended spray.
    vec2 uv=st;
    float v=sqrt(.11+uv.y)*1.9-time*.78;
    float eddy=noise(vec2(uv.x*5.7,v*4.5));
    float x=uv.x+.045*(eddy-.5)*(.5+uv.y)+.023*sin(uv.y*4.+uv.x*8.);
    float veil=noise(vec2(9.*x,v*2.8));
    float roll=noise(vec2(29.*x,v*10.+veil));
    float air=noise(vec2(108.*x+1.6*roll,v*44.));
    float jet=veil*.32+roll*.27+.25*air+.23*eddy;
    float fade=smoothstep(.0,.158,min(x,1.-x));
    float spray=smoothstep(.68,1.,uv.y)*(.25+air*.45+eddy*.31);
    float strand=noise(vec2(x*197.+3.*eddy,v*11.));
    float density=clamp((jet-.16)*1.42+spray+.17*strand,0.,1.);
    vec3 water=mix(vec3(.027,.091,.085),vec3(.49,.62,.62),density*density);
    float mist=smoothstep(.78,1.,uv.y)*smoothstep(.14,.64,noise(vec2(x*11.+time*.72,uv.y*23.+time*2.)));
    gl_FragColor=vec4(water+vec3(.09,.115,.125)*mist,(.1+.84*density)*fade);
   }`,
  })
}

function fall(w, t) {
  const y = 92.18
  const geo = surface(26, 16, (u, v) => [
    -13.69 + 1.06 * v + 0.16 * Math.sin(12 * u + 3 * v),
    y + 13.6 * (1 - v),
    4690 + (u - 0.5) * (6.4 + v * 1.58),
  ])
  add(t.root, geo, w.m.cascades)
  for (let j = -1; j <= 1; j++) {
    const face = surface(
      8,
      12,
      (u, v) => [
        -19.8 + 6.17 * u,
        97 + 0.7 * Math.cos(6.28 * u) + 0.29 * Math.sin(v * 9 + u * 4),
        4690 + j * 5.88 + (v - 0.5) * 6,
      ],
      2,
      2,
    )
    add(t.root, face, w.m.wall)
    t.ground.push(face)
  }
  const pool = surface(10, 98, (u, v) => {
    const x = -14.8 + 33 * u,
      [mid, r] = bankAt(x)
    return [x, y, mid + 2 * (r + 0.65) * (v - 0.5)]
  })
  add(t.root, pool, w.m.current)
  t.ground.push(geo, pool)
}

function span(w, t) {
  const { b } = t,
    m = w.m,
    r = rng(609)
  const plank = (z) => planks(z) - 0.12
  for (let i = -16; i <= 16; i++) {
    const z = 4690 + i * 0.395
    b.item(
      beam,
      i % 7 === 3 ? m.dark : m.timber,
      r() * 0.05,
      plank(z),
      z,
      4.26 + r() * 0.1,
      0.25,
      0.394,
      r() * 0.014,
      0.09 * Math.sin(i * 0.1),
      0.009 * (r() - 0.5),
    )
    for (const s of [-1, 1]) {
      const x = s * 1.87
      if (!(i % 4)) {
        b.item(pole, m.dark, x, plank(z) + 0.58, z, 0.17, 1.69, 0.16, 0, 0.061 * r(), 0.02 * s)
        for (let j = 0; j < 4; j++)
          b.item(band, j === 1 ? m.brass : m.timber, x, plank(z) + 1.15 + j * 0.042, z, 0.202, 0.04, 0.202)
        if (i % 16 === 0) {
          const p = frame(t, x, plank(z), z)
          p(pole, m.dark, 0, 1.72, 0, 0.08, 0.79, 0.08)
          lantern(p, m, 0, 2.08, 0, 0.76)
          t.lamps.push({ pos: V(x, plank(z) + 2.1, z), color: 0xff6020 })
        }
      }
      if (i === 16) continue
      const at = (n) => plank(4690 + n * 0.395) + 1.27 - 0.141 * Math.abs(Math.sin(n * 0.785398))
      for (let j = 0; j < 2; j++)
        b.item(
          beam,
          j ? m.timber : m.dark,
          x,
          (at(i) + at(i + 1)) / 2 - j * 0.49,
          z + 0.1975,
          0.063,
          0.062,
          0.444,
          0,
          Math.atan((at(i) - at(i + 1)) / 0.395),
        )
    }
  }
  for (const s of [-1, 1]) t.solid.push({ x: s * 1.93, z: 4690, rect: [0.068, 6.45, 1, 0] })
}

// West path crosses the shelf behind the fall. The centre lane stays clear for Windstep.
export function cutPass(w, t, within) {
  const m = w.m,
    b = t.b,
    r = rng(88027)
  const y = (x, z) => w.province.ground(x, z)
  embankment(w, t, within)
  if (within(0, 4690)) {
    fall(w, t)
    span(w, t)
    for (const s of [-1, 1]) {
      for (let i = -4; i <= 4; i++) {
        const x = s * (4.3 + (i + 4) * 1.35),
          z = 4690 + Math.sin(i * 7) * 3.7
        b.prop(i % 2 ? 'mossRock' : 'boulder', x, 91.78 - 0.44 * r(), z, 0.55 + 0.89 * r(), i)
      }
    }
  }
  // The rear wall, the return walls around the tunnel, and the ledge over the waterfall.
  if (within(-16, 4690)) {
    t.solid.push({ x: -23.2, z: 4690, rect: [3.6, 12, 1, 0] })
    for (let i = -2; i <= 2; i++) {
      b.prop('cliff', -22.1, 91.83, 4690 + i * 6, 4.76 + 0.43 * Math.cos(i), 1.54)
      b.prop('crag', -21.9, 91, 4689 + i * 5, 2.5, 1.5)
    }
    b.prop('shale', -18.9, 96.15, 4690, 1.04, 1.57)
    for (const s of [-1, 1]) {
      const z = 4690 + s * 7.07
      b.prop('crag', -12.07, 90.91, z - 3, 2.89, 1.59)
      b.prop('crag', -13.04, 95.75, z - 3.4, 2.79, 1.44)
      b.prop('crag', -14.4, 100.87, z - 2.2, 2.39, 1.54)
      b.prop('runner', -11.7, 95.4, z, 3, 1.6 + s * 0.6)
      b.prop('pine', -13.41, 101.67, z + s * 0.55, 1.83, s)
      b.prop('shrub', -10.2, 96.73, z - 0.2, 2.15, s)
      b.prop('tree', -12.2, 99.55, z + 0.56, 1.9, s)
      b.prop('fern', -11.61, 96.12, z, 2.45, s)
      b.prop('boulder', -11.31, 91.88, z - s * 1.85, 1.75, s * 0.4)
      b.prop('shrub', -9.52, 92.55, z + s * 0.5, 1.84, s)
      b.prop('fern', -10.7, 92.26, z, 2.58, s)
      t.solid.push({ x: -12.1, z: 4690 + s * 5.63, r: 2.32 })
    }
    b.prop('roots', -18.25, 92.75, 4685.1, 1.23, 1.7)
    b.prop('idol', -18.96, 92.86, 4690, 8, Math.PI / 2)
    for (const z of [4684, 4688, 4692, 4696]) {
      for (const x of [-19.34, -14.36]) b.item(pole, m.dark, x, 94.97, z, 0.31, 4.71, 0.31)
      b.item(beam, m.timber, -16.85, 96.35, z, 5.64, 0.46, 0.42)
    }
    for (const z of [4685.9, 4693.8]) w.lantern(t, -18.8, 92.86, z, true)
  }
  for (const [x, z, height, yaw] of [
    [-8.5, 4719, 4.6, 1.43],
    [-10, 4711, 3.01, 1.65],
    [-24.9, 4707, 4.31, 1.69],
    [-24, 4673, 4.4, 1.24],
    [-9, 4666, 3.45, 1.79],
    [-17.4, 4659, 4.41, 1.54],
    [10, 4713, 4.64, -1.55],
    [12, 4703, 3.32, -1.41],
    [19, 4693, 5.25, -1.73],
    [17, 4683, 3.45, -1.31],
    [9, 4676, 3.13, -1.72],
    [13, 4669, 4.51, -1.56],
    [22, 4657, 5.1, -1.35],
  ]) {
    const base = y(x, z)
    const spin = r()
    if (!within(x, z)) continue
    const side = Math.sign(x)
    b.prop('cliff', x, base - 1.2, z, height, yaw)
    b.prop('crag', x - side * 0.68, base - 0.49, z + 2.78, height * 0.73, yaw + spin * 0.75)
    b.prop('pine', x + side * 3, base + height * 0.95, z, 1.68 + spin, yaw)
    if (z < 4685 || z > 4698) b.prop('tree', x - side * 1.53, base - 0.39, z, 1.76 + spin, spin * 6)
    t.solid.push({ x: x + side * 4.8, z, rect: [5.64, height * 1.19, 1, 0] })
  }
  for (const s of [-1, 1]) {
    const r = rng(561 + s)
    for (let j = 0; j < 148; j++) {
      const z = 4658 + r() * 61,
        x = s * (2.35 + r() * 6.37),
        u = r(),
        a = r() * 6
      if (!within(x, z) || Math.abs(z - 4690) < 5.85) continue
      const h = y(x, z)
      if (s < 0 && ((z > 4696 && z < 4705) || (z < 4685 && z > 4676))) continue
      if (x * s > 4.1 && u > 0.62) b.prop('mossRock', x, h - 0.24, z, 0.3 + u * 0.85, a)
      if (j % 7 === 0) b.prop('fern', x, h - 0.12, z, 1.42, a)
      if (j % 9 === 0) b.prop('shrub', x, h - 0.12, z, 2.16, a)
      if (j % 2 === 0) b.prop('tussock', x, h - 0.025, z, 2.24 + u * 2.36, a)
      if (j % 16 === 0 && x * s > 3.4) b.prop('roots', x, h - 0.13, z, 0.86, a)
      if (j % 3 === 1 && s * x > 5.5) w.bamboo(t, x, h, z, 0.66 + u * 0.65, a)
    }
  }
  if (within(0, 4671)) {
    watchhouse(w, t, y(0, 4671))
    for (let s of [-1, 1]) {
      const x = s * 4.52
      w.lantern(t, x, y(x, 4672), 4672, true)
      b.item(pennant, s > 0 ? m.silk : m.indigo, x, y(x, 4672) + 3.02, 4672, 1, 3.6, 1)
    }
  }
  if (within(0, 4707)) {
    b.prop('log', 4.3, y(4, 4707), 4707, 1.9, 1.54)
    b.prop('roots', -5.64, y(-5, 4707), 4707, 1.41, 2.61)
    w.lantern(t, -2.59, y(-2.59, 4705), 4705, true)
  }
}

export function settle(w, t, within) {
  const { b } = t,
    m = w.m
  for (const [x, z, a] of [
    [-4.68, 4647, 0.36],
    [4.54, 4646, 0.7],
    [-3.82, 4638.4, -0.41],
    [4.27, 4634, 0.33],
    [-4.5, 4618, 0.39],
    [4.62, 4607, 0.09],
  ]) {
    if (!within(x, z)) continue
    const y = w.height(x, z),
      s = Math.sign(x)
    b.prop('teaChest', x, y + 0.05, z, 1.27, a)
    b.prop('pail', x - s * 0.55, y + 0.049, z + 0.64, 1.32, a)
    b.prop('sherd', x, y + 0.451, z, 0.77, a)
    b.prop('oakCask', x + s * 0.3, y + 0.068, z - 1.06, 1.23, a)
    b.prop('splinters', x - s * 1.12, y + 0.026, z, 0.85, a)
  }
  for (const s of [-1, 1]) {
    const r = rng(78 + s)
    for (let i = 0; i < 174; i++) {
      const z = 4581 + 74 * r(),
        x = s * (2.47 + 2 * r()),
        f = r(),
        d = 0.09 + r() * 0.12
      if (!within(x, z)) continue
      b.item(petal, f < 0.6 ? m.dark : m.earthen, x, w.height(x, z) + 0.018, z, d, 0.075, d * 1.8, i)
      if (i % 4 === 0 && s * x > 3.7) b.prop('tussock', x, w.height(x, z), z, 1.08 + f, i)
    }
  }
}
