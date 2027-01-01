import * as T from 'three'
import { rng, V, glow, add } from './core.js'
import { Batch, band, orb, pole, hoop, bell, pennant, surface, timberGeo as beam } from './geometry.js'
import { cells, rooms, lifts, mechanisms, floorY, sides } from './depths.js'
import { frame, lantern } from './quarters.js'
import { rainTime } from './assets.js'

const rubble = new T.DodecahedronGeometry(0.61, 0)
const fang = new T.ConeGeometry(0.51, 1, 6)
const shard = new T.LatheGeometry(
  [
    [0, 0],
    [0.36, 0],
    [0.5, 0.64],
    [0.32, 0.81],
    [0, 1],
  ].map((p) => new T.Vector2(...p)),
  5,
)
const wall = surface(
  9,
  8,
  (u, v) => [(u - 0.5) * 6.16, v * 15 - 2, 0.16 * Math.cos(27 * u + v * 3) + 0.1 * Math.sin(u * 14 + v * 6)],
  2,
  4,
)
const slab = surface(3, 3, (u, v) => [(u - 0.5) * 6, 0, (v - 0.5) * 6], 2, 2)
const basin = surface(1, 1, (u, v) => [(u - 0.5) * 6, 0, (v - 0.5) * 6])
const water = new T.ShaderMaterial({
  uniforms: { clock: rainTime },
  transparent: true,
  depthWrite: false,
  vertexShader: `varying vec3 p;void main(){ p=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
  fragmentShader: `uniform float clock;varying vec3 p;
    void main(){
    float d=distance(cameraPosition,p);
    float a=sin(p.x*4.+sin(p.z*7.+clock*1.6))+sin(11.*p.z+clock*2.+p.x*2.);
    vec3 v=normalize(cameraPosition-p);
    float c=pow(1.-max(0.,dot(v,normalize(vec3(.04*a,1.,.08*a)))),3.);
    gl_FragColor=vec4(mix(vec3(.004,.067,.079),vec3(.021,.151,.171),c)+.075*smoothstep(1.5,2.,a),.68*(1.-smoothstep(19.,40.,d)));
    }`,
})
function chamber(t, m, r, random) {
  const { id, x, z } = r,
    put = frame(t, x, floorY(z), z)
  // Bays on either side of the crossing keep the tunnel sightline clear.
  for (const side of [-1, 1]) {
    for (const sign of [-1, 1]) {
      const u = 4.65 * side,
        v = 4.65 * sign
      if (id === 0) {
        put(band, m.rock, u, 0.24, v, 1.77, 0.48, 1.77)
        put(band, m.dark, u, 0.68, v, 1.54, 0.47, 1.54)
        put(pole, m.red, u, 1.65, v, 0.32, 1.58, 0.32)
        put(orb, m.fire, u, 2.28, v, 0.41, 0.61, 0.41)
        put(band, m.brass, u, 2.03, v, 0.58, 0.26, 0.58)
      } else if (id === 6 || id === 2) {
        put(pole, m.dark, u, 1.21, v, 0.27, 2.81, 0.27)
        put(band, m.brass, u, 2.64, v, 0.47, 0.26, 0.47)
        put(beam, m.dark, u, 2.35, v, 1.57, 0.16, 0.19)
        lantern(put, m, u + 0.61 * side, 1.74, v, 1.19)
        for (let k = 0; k < 8; k++)
          put(
            hoop,
            m.brass,
            u + 0.12 * side,
            1.07 + Math.cos(k * 0.72) * 0.24,
            v + sign * 0.38 * k,
            0.41,
            0.49,
            0.36,
            Math.PI / 2,
            k * 0.22,
          )
      } else if (id === 5 || id === 7 || id === 8) {
        for (let k = 0; k < 6; k++) {
          const dx = u + side * random() * 2,
            dz = v + sign * random() * 2,
            h = 0.22 + random()
          put(rubble, m.wall, dx, 0.04, dz, 0.92, 0.56, 1.08, k)
          if (id === 7) {
            put(pole, m.plaster, dx, h * 0.5, dz, 0.12, h, 0.12)
            put(orb, m.algae, dx, h, dz, 0.74, 0.29, 0.74)
          } else put(shard, id === 8 ? m.green : m.ice, dx, 0.11, dz, 0.42, h * 1.5, 0.56, k, 0.37)
        }
      } else if (id === 4) {
        put(hoop, m.brass, u, 2.19, v, 4.33, 4.33, 3.4)
        for (let j = 0; j < 9; j++) put(beam, m.dark, u, 2.19, v, 0.13, 4.53, 0.15, 0, 0, (j * Math.PI) / 9)
        put(band, m.fire, u, 2.19, v, 0.62, 0.62, 0.62, 0, Math.PI / 2)
      }
    }
  }

  for (const s of [-1, 1]) {
    for (const k of [-1, 1]) {
      const a = s * 8,
        b = k * 8
      put(pole, id === 1 || id === 3 ? m.red : m.slate, a, 5.81, b, 1.52, 12.27, 1.52)
      for (const j of [0.2, 0.68, 3.4, 8.8, 10.2])
        put(
          band,
          j === 3.4 ? m.brass : m.rock,
          a,
          j,
          b,
          j === 3.4 ? 1.69 : 2.38,
          0.42,
          j === 3.4 ? 1.69 : 2.38,
        )
      if (k > 0) put(beam, m.dark, a, 9.61, 0, 1.21, 1.4, 27)
      put(pole, m.brass, a * 0.78, 6.71, b * 0.86, 0.041, 5.91, 0.041)
      lantern(put, m, a * 0.78, 3.54, b * 0.86, 1.63)
      if (s > 0) put(beam, m.dark, 0, 10.58, b, 27, 1.1, 1.25)
      if (id === 0 || id === 3) {
        put(bell, m.brass, s * 5.83, 5, k * 5.83, 2.35, 2.67, 2.35)
        put(pole, m.dark, s * 5.83, 9, k * 5.83, 0.12, 3.6, 0.12)
      }
      if (id === 2) {
        for (let i = 0; i < 6; i++) {
          put(beam, m.dark, s * 12.95, i * 1.13 + 0.36, k * 8, 2.52, 0.2, 6.43)
          for (let n = -2; n <= 2; n++) {
            put(
              band,
              n % 2 ? m.plaster : m.earthen,
              s * 12.43,
              i * 1.13 + 0.9,
              k * 8 + n * 1.05,
              0.64,
              1.53,
              0.64,
              0,
              0,
              Math.PI / 2,
            )
            put(
              band,
              m.brass,
              s * 12.18,
              i * 1.13 + 0.9,
              k * 8 + n * 1.05,
              0.67,
              0.095,
              0.67,
              0,
              0,
              Math.PI / 2,
            )
          }
        }
      }
      if (id === 1 || id === 4) {
        put(pole, m.roof, s * 13.05, 4, k * 7.14, 3.88, 10.48, 3.88)
        for (let n = 0; n < 8; n++)
          put(
            band,
            n < 4 ? m.fire : m.brass,
            s * 13.05,
            0.78 + n * 0.82,
            k * 7.14,
            4,
            0.31,
            4,
            0,
            0,
            0,
            n < 4,
          )
        for (let i = -3; i <= 3; i++)
          put(pole, m.dark, 11.02 * s, 2.38, k * 7.14 + i * 0.41, 0.23, 4.75, 0.23)
        put(pole, m.brass, 7 * s, 7.31, k * 7.14, 1.25, 12, 1.25, 0, 0, Math.PI / 2)
      }
      if (id === 5 || id === 7 || id === 8) {
        for (let i = 0; i < 22; i++) {
          const u = s * (11.94 + random() * 2.1),
            v = k * (4.8 + random() * 4.1),
            h = 0.8 + random() * 4
          if (id === 5)
            put(
              shard,
              i % 4 ? m.plaster : m.ice,
              u,
              -0.16,
              v,
              h * 0.36,
              h,
              h * 0.4,
              i,
              0.28 - random() * 0.56,
            )
          if (id === 7) {
            put(pole, m.rock, u, h * 0.43, v, 0.18, h * 0.97, 0.19)
            put(orb, i % 3 ? m.algae : m.ice, u, h * 0.94, v, h * 0.55, h * 0.16, h * 0.55)
          }
          if (id === 8) {
            put(fang, m.timber, u, 5.7, v, 0.29 + random(), 12 + random(), 0.53, i, 0.32, 0.08)
            put(pennant, m.canopy, s * 8.43, 7 - random() * 4, k * 6.5 + random() * 3, 1.32, 4, 1, i)
          }
        }
      }
      if (id === 6) put(shard, m.jade, a * 0.9, 5.5, b * 0.92, 0.49, 2.74, 0.56)
    }
    if (s > 0)
      for (const h of [7.5, 8.5, 9.5])
        put(hoop, id === 4 ? m.fire : m.brass, 0, h, 0, 17 - h, 17 - h, 1.1, 0, Math.PI / 2, 0, id === 4)
    if (id === 0 || id === 6 || id === 3) {
      for (let n = 0; n < 9; n++)
        put(hoop, m.brass, 4.39 * s, 10.8 - n * 0.58, 0, 0.53, 0.93, 0.85, (n % 2) * 1.57)
      put(pennant, id === 3 ? m.silk : m.indigo, 4.39 * s, 4.14, 0, 1.54, 4, 0.57)
    }
  }
  if ([2, 6, 7].includes(id))
    for (let k = -6; k <= 6; k++)
      for (let j = -3; j <= 3; j++) put(beam, m.timber, k * 0.43, 0.036, 3.26 * j, 0.421, 0.074, 3.22)
}

export function excavate(g) {
  const scene = new T.Scene(),
    m = g.world.m,
    random = rng(729),
    b = new Batch(scene, g.assets),
    t = { b }
  scene.background = new T.Color(0x05161c)
  scene.fog = new T.FogExp2(scene.background, 0.042)
  scene.environment = g.assets.sky
  scene.environmentIntensity = 0.13
  scene.add(new T.HemisphereLight(0x8abfda, 0x855344, 0.82))
  const key = new T.DirectionalLight(0x93cedc, 1.04)
  key.position.set(3, 6, -4)
  scene.add(key)
  for (const c of cells.values()) {
    const { x, z, room: r } = c,
      y = floorY(z)
    const rise = floorY(z + 3) - floorY(z - 3),
      pitch = -Math.atan(rise / 6)
    b.item(slab, r?.id === 1 ? m.rock : m.paving, x, y, z, 1, 1, Math.hypot(6, rise) / 6, 0, pitch)
    const top = r ? 11.73 : 6.78
    b.item(beam, m.wall, x, y + top, z, 6.35, 1, 6.39)
    if ([2, 6, 7].includes(r?.id)) b.item(basin, water, x, y + 0.041, z)
    for (let d = 0; d < 4; d++) {
      const [dx, dz] = sides[d],
        yaw = (-d * Math.PI) / 2
      if (c.next[d]) {
        if (!r && c.next[d].room) b.item(beam, m.wall, x + dx * 3, y + 9, z + dz * 3, 6.23, 6.57, 0.85, yaw)
        continue
      }
      const put = frame(t, x + dx * 3.12, y, z + dz * 3.12, yaw)
      put(wall, m.wall, 0, 0, 0)
      if (r && (x + z + d * 11) % 5 === 0) b.prop('roots', x + dx * 2.86, y - 0.22, z + dz * 2.86, 0.78, yaw)
      if ((x + z + d) % 4 === 0) b.prop('mossRock', x + dx * 2.94, y - 0.17, z + dz * 2.94, 0.78, yaw)
      if (r && [3, 5, 8].includes(r.id) && d === 0) b.prop('sherd', x + dx * 2.46, y, z + dz * 2.46, 1.2, yaw)
      for (let n = 0; n < 4; n++) {
        put(rubble, m.wall, random() * 6 - 3, random() * 0.31 - 0.29, 0.16, 1 + random() * 2, 1.7, 1.03, n)
        put(
          fang,
          m.wall,
          random() * 6 - 3,
          top - 0.54,
          0.81,
          0.61 + random() * 1.37,
          1.8 + random() * 3,
          1.16,
          n,
          Math.PI,
        )
      }
      if (!r) {
        put(beam, m.dark, 0, 2.64, 0.49, 0.52, 7.46, 0.52)
        put(beam, m.dark, 0, 5.87, 1.94, 0.64, 0.58, 3.54)
        put(beam, m.dark, 0, 4.9, 1.17, 0.34, 2.32, 0.39, 0, 0.79)
        put(pole, m.brass, 0, 1.04, 0.34, 0.31, 6.19, 0.31, 0, 0, Math.PI / 2)
        put(band, m.gold, 0, 1.07, 0.83, 0.41, 0.24, 0.41, 0, 0, 0, true)
      }
    }
    if (!r) {
      const along = c.next[0] != null
      for (const a of [-1, 1])
        b.item(
          beam,
          m.jade,
          x + (along ? a * 1.78 : 0),
          y + 0.031,
          z + (along ? 0 : a * 1.78),
          0.058,
          0.05,
          1.28,
          along ? 0 : Math.PI / 2,
          pitch,
        )
    }
  }
  for (const room of rooms) chamber(t, m, room, random)
  for (const { pos } of lifts) {
    const put = frame(t, pos.x, pos.y, pos.z)
    put(band, m.dark, 0, 0.036, 0, 3, 0.11, 3)
    put(hoop, m.brass, 0, 0.11, 0, 2.47, 2.47, 1, 0, Math.PI / 2)
    for (const s of [-1, 1]) {
      put(pole, m.dark, 1.46 * s, 5.5, 1, 0.31, 11, 0.31)
      put(beam, m.jade, 0.27 * s, 4.04, 1, 0.83, 0.13, 0.14, 0, 0, -s * 0.78, true)
    }
    put(hoop, m.jade, 0, 4.05, 1, 2, 2, 0.7, 0, 0, 0, true)
  }
  const wheels = mechanisms.map(({ pos, n }) => {
    const pivot = new T.Group()
    pivot.position.copy(pos)
    pivot.position.y += 1.68
    scene.add(pivot)
    const wheel = new Batch(pivot, null)
    const base = frame(t, pos.x, pos.y, pos.z)
    base(band, m.rock, 0, 0.22, 0, 2.64, 0.47, 2.64)
    base(pole, m.dark, 0, 1, -0.45, 0.46, 2.35, 0.46)
    base(band, m.brass, 0, 1.68, -0.54, 0.66, 1.25, 0.66, 0, Math.PI / 2)
    for (let k = 0; k < 8; k++) wheel.item(beam, m.brass, 0, 0, 0, 0.146, 3.16, 0.17, 0, 0, (k * Math.PI) / 8)
    wheel.item(hoop, m.red, 0, 0, 0, 2.64, 2.64, 2.6)
    wheel.item(band, m.dark, 0, 0, 0, 0.69, 0.54, 0.69, 0, Math.PI / 2)
    wheel.flush()
    const beacon = glow(add(pivot, hoop, m.gold, 0, 0, 0.21))
    beacon.scale.set(2.83, 2.83, 0.84)
    return { pivot, beacon, n }
  })
  b.flush()
  const motes = new T.BufferGeometry(),
    dust = []
  for (let i = 0; i < 2200; i++) {
    const r = rooms[i % rooms.length]
    dust.push(r.x + random() * 24 - 12, floorY(r.z) + random() * 10, r.z + random() * 24 - 12)
  }
  motes.setAttribute('position', new T.Float32BufferAttribute(dust, 3))
  const particles = new T.Points(
    motes,
    new T.PointsMaterial({
      color: 0xb9f9eb,
      size: 0.042,
      transparent: true,
      opacity: 0.67,
      depthWrite: false,
    }),
  )
  scene.add(particles)
  const lights = Array.from({ length: 6 }, () => new T.PointLight(0x88faff, 32, 19, 1.73))
  scene.add(...lights)
  const colors = [0x60f3eb, 0xff5820, 0x5dc4ef, 0xffb254, 0xff6023, 0x8ac7ff, 0x54edd9, 0x3affc8, 0xd2ae55]
  return {
    scene,
    update(time, p, done) {
      rainTime.value = time
      particles.position.y = 0.36 * Math.sin(time * 0.47)
      particles.position.x = Math.cos(time * 0.67)
      for (const { pivot, beacon, n } of wheels) {
        const active = done.includes(n)
        pivot.rotation.z = active ? time * (n === 3 ? 1.7 : 0.45) : 0
        beacon.material = active ? m.jade : m.gold
      }
      const r = rooms.reduce(
        (a, b) => (a === null || Math.hypot(p.x - b.x, p.z - b.z) < Math.hypot(p.x - a.x, p.z - a.z) ? b : a),
        null,
      )
      const y = floorY(r.z)
      lights[0].position.copy(p).add(V(0, 2.43, 1.12))
      lights[0].intensity = 10
      lights[1].position.set(r.x, y + 5, r.z)
      lights[1].color.set(colors[r.id])
      lights[1].intensity = 127
      for (let n = 2; n < 6; n++) {
        const dx = n % 2 ? 1 : -1,
          dz = n > 3 ? 1 : -1,
          l = lights[n]
        l.position.set(r.x + dx * 7, y + 2.39, r.z + dz * 6.28)
        l.color.set(n % 2 ? colors[r.id] : 0xff8931)
        l.intensity = 86 + 4 * Math.sin(time * 4)
      }
    },
  }
}
