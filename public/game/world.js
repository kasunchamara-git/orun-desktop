import { canopyPass, roadGarden, courtGarden } from './scenery.js'
import { court } from './precincts.js'
import { nearbySet } from './covenants.js'
import { cutPass, settle, fallWater } from './ravine.js'
import { inPass } from './hollow.js'
import { plantMaterials } from './canopy.js'
import { landscape, plotDistricts } from './landscape.js'
import { monsoon } from './water.js'
import { shafts } from './shafts.js'
import { town, verge } from './towns.js'
import { summit } from './ridges.js'
import { district, wharf, vault } from './architecture.js'
import { mist } from './weather.js'
import { rainTime } from './assets.js'
import * as T from 'three'
import { V, rng, dist, detach, glow, add } from './core.js'
import {
  timberGeo as plank,
  cane,
  leaves,
  roof,
  hoop,
  pole,
  band,
  pennant,
  bell,
  orb,
  tile,
  peak,
  petal,
  Batch,
  surface,
  buildContainer,
} from './geometry.js'
const W = 80,
  PI = Math.PI
const lit = (c, k = 2) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k) })
export class World {
  constructor(scene, a, surfaceSet, province, state) {
    Object.assign(this, { scene, a, province, state })
    this.tiles = new Map()
    this.solid = []
    this.breakables = []
    this.lamps = []
    const mat = surfaceSet.mat
    this.m = {
      plaster: mat('lime', 0xdacbb8),
      ruin: mat('ruin', 0xb7bfa9),
      litter: mat('litter', 0x99aa79),
      earthen: mat('stone', 0x995b38),
      slate: mat('stone', 0x4d5760),
      indigo: mat('leather', 0x1b5156),
      paper: mat('leather', 0xffad52, 0.02, 0.21),
      shade: mat('leather', 0x557272),
      lacquer: mat('leather', 0xf24716, 0.04, 0.82),
      ...plantMaterials(),
      irrigation: mat('stone', 0x4b9894, 0.35, 0.16),
      algae: mat('stone', 0x31d8b4, 0.08, 0.37),
      ice: mat('stone', 0x55bddd, 0.11, 0.47),
      soil: mat('earth', 0xd1af8f),
      gate: mat('gate', 0xba7460),
      path: mat('earth', 0x9a9990),
      current: monsoon(),
      cascades: fallWater(),
      rock: mat('stone', 0x989e9a),
      paving: mat('paving', 0xb4b9bb),
      mud: mat('mud', 0x999981),
      timber: mat('wood', 0x977057),
      dark: mat('wood', 0x56443e),
      red: mat('wood', 0x983d2e),
      fabric: mat('leather', 0x951911),
      brass: mat('leather', 0xd89146, 0.69),
      roof: mat('ceramic', 0x788584, 0.12),
      green: mat('wood', 0x759552),
      leaves: mat('leather', 0x80a04e),
      wall: mat('cliff', 0x9eaaad),
      fire: lit(0xff812c, 3),
      core: lit(0xffda85, 4),
      jade: lit(0x5dd5ba, 0.88),
      gold: lit(0xff9d39, 1.37),
    }
    this.m.blue = lit(0x3ebaff, 3)
    this.m.silk = this.m.fabric.clone()
    this.m.silk.onBeforeCompile = (s) => {
      s.uniforms.clock = rainTime
      s.vertexShader =
        'uniform float clock;\n' +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
transformed.z+=uv.y*.21*sin(uv.y*6.+clock*2.4+instanceMatrix[3].x+uv.x*2.);`,
        )
    }
    const dyes = new Map()
    this.fabric = (tint) => {
      if (!dyes.has(tint)) {
        const mat = this.m.silk.clone()
        mat.color.setHex(tint)
        mat.onBeforeCompile = this.m.silk.onBeforeCompile
        dyes.set(tint, mat)
      }
      return dyes.get(tint)
    }
    this.mist = mist()
    scene.add(this.mist)
    this.points = Array.from({ length: 14 }, () => {
      const light = new T.PointLight(0xff672a, 0, 10, 1.7)
      scene.add(light)
      return light
    })
    this.backdrop = new T.Group()
    scene.add(this.backdrop)
    const b = new Batch(this.backdrop, a),
      rand = rng(934)
    for (let i = 0; i < 36; i++) {
      const yaw = i * 2.4,
        r = 96 + rand() * 26
      const x = r * Math.sin(yaw),
        z = r * Math.cos(yaw),
        y = 25 + rand() * 58
      b.item(peak, this.m.wall, x, -33, z, 59, y + 35, 53, yaw, rand() * 0.06)
      if (i % 9 === 0) {
        // Seat the foundation inside the displaced crown of this particular peak.
        const toe = x + 59 * 0.16 * 0.82
        b.item(peak, this.m.wall, toe, -32, z, 35, y + 26, 32, 1.8)
        b.item(peak, this.m.wall, toe, -42, z, 44, y + 39, 44, 2.4)
        this.pagoda(b, toe, y - 17, z, 5, 10, true)
      }
    }
    b.flush()
    this.backdrop.traverse((o) => (o.castShadow = false))
    this.water = add(scene, new T.PlaneGeometry(480, 35), monsoon(province.data.bridges))
    this.water.rotation.x = -PI / 2
    this.water.geometry.attributes.uv.array.forEach((v, i, arr) => (arr[i] = v * (i % 2 ? 4 : 64)))
    this.seeds = []
    for (const [idx, [x, z]] of [...a.routes.shrines, ...a.routes.relics].entries()) {
      const shrine = idx < 30
      this.seeds.push({ x, z, type: shrine ? 'shrine' : 'memory', id: shrine ? idx : idx - 30 })
    }
    for (const it of state.quests) this.seeds.push({ x: it.pos.x, z: it.pos.z, type: it.type, id: it.id })
    this.shafts = shafts.map(([name, x, z], id) => ({ name, id, pos: province.point(x, z) }))
    this.plots = plotDistricts(this)
  }
  height(x, z) {
    if (this.run?.active) return this.run.height(x, z)
    if (this.under?.active) return this.under.height(x, z)
    return this.province.height(x, z)
  }
  hit(x, z, pad = 0.34, ignore = null, vault = false) {
    if (this.run?.active) return this.run.hit(x, z, pad)
    if (this.under?.active) return this.under.hit(x, z, pad)
    if (this.passages?.door?.blocks(x, z, pad)) return true
    if (!this.province.safe(x, z)) return true
    for (const c of this.solid) {
      if (c.dead) continue
      if (c.rect) {
        const [width, depth, cos, sin] = c.rect,
          dx = x - c.x,
          dz = z - c.z
        if (Math.abs(dx * cos - dz * sin) < width + pad && Math.abs(dx * sin + dz * cos) < depth + pad)
          return true
        continue
      }
      if (
        c !== ignore &&
        !(vault && c.vaultable) &&
        !c.dead &&
        Math.abs(c.x - x) < c.r + pad &&
        Math.abs(c.z - z) < c.r + pad &&
        (c.x - x) ** 2 + (c.z - z) ** 2 < (c.r + pad) ** 2
      )
        return true
    }
    return false
  }
  move(pos, d, vault = false) {
    let n = Math.max(1, Math.ceil(d.length() / 0.27))
    for (let i = 0; i < n; i++) {
      const x = pos.x + d.x / n,
        z = pos.z + d.z / n
      if (!this.hit(x, pos.z, 0.34, null, vault)) pos.x = x
      if (!this.hit(pos.x, z, 0.34, null, vault)) pos.z = z
    }
    pos.y = this.height(pos.x, pos.z)
  }
  sight(p, q) {
    const n = Math.ceil(dist(p, q) / 0.42)
    for (let i = 1; i < n; i++) {
      let x = p.x + ((q.x - p.x) * i) / n,
        z = p.z + ((q.z - p.z) * i) / n
      if (this.hit(x, z, 0.04)) return false
    }
    return true
  }
  pagoda(b, x, y, z, n, w, far = false) {
    const m = this.m
    for (let l = 0; l < n; l++) {
      const s = w * (1 - l * 0.074),
        h = y + l * 3.68
      b.item(plank, m.rock, x, h - 0.22, z, s * 0.74, 1.46, s * 0.74)
      b.item(plank, m.dark, x, h + 1.46, z, s * 0.624, 2.32, s * 0.624)
      b.item(plank, m.red, x, h + 2.47, z, s * 0.81, 0.23, s * 0.81)
      for (let i = 0; i < 4; i++) {
        const a = i * PI * 0.5
        b.item(roof, m.roof, x, h + 2.58, z, s, 1.81, s, a)
        const side = (k, r, o, m0, w0, h0, d0) =>
          b.item(
            k,
            m0,
            x + Math.cos(a) * o + Math.sin(a) * s * r[0],
            h + r[1],
            z - Math.sin(a) * o + Math.cos(a) * s * r[0],
            w0,
            h0,
            d0,
            a,
          )
        side(plank, [0.492, 2.67], 0, m.brass, s * 0.99, 0.096, 0.098)
        side(plank, [0.315, 1.52], 0, m.fabric, 0.61 * s, 1.34, 0.09)
        if (!far) {
          // Lattice transoms, patinated rafters, a hanging silk strip at each corner.
          for (const height of [1.77, 1.96, 2.14])
            side(plank, [0.329, height], 0, m.dark, 0.637 * s, 0.041, 0.055)
          for (const sign of [-1, 1]) {
            side(plank, [0.34, 1.4], sign * 0.238 * s, m.dark, 0.126 * s, 1.47, 0.103)
            side(pennant, [0.34, 1.58], sign * 0.239 * s, m.red, 0.088 * s, 1.22, 0.151)
            side(plank, [0.39, 2.55], sign * 0.31 * s, m.brass, 0.188, 0.258, s * 0.21)
            side(pole, [0.37, 1.54], sign * 0.315 * s, m.dark, 0.252, 2.48, 0.252)
          }
        }
        if (far) continue
        for (let j = -3; j <= 3; j++)
          side(pole, [0.323, 1.58], j * s * 0.103, m.red, j % 3 ? 0.097 : 0.24, 2.24, j % 3 ? 0.097 : 0.24)
        side(plank, [0.349, 0.98], 0, m.dark, s * 0.71, 0.158, 0.158)
        side(plank, [0.349, 2.28], 0, m.brass, s * 0.71, 0.076, 0.144)
        side(pennant, [0.36, 1.53], -0.21 * s, m.fabric, 0.77, 2.06, 1)
        side(pole, [0.477, 3.23], 0.49 * s, m.brass, 0.109, 0.95, 0.109)
      }
    }
    b.item(pole, m.brass, x, y + 3.68 * n + 1, z, 0.18, 3.57, 0.18)
    for (let i = 0; i < 4; i++)
      b.item(band, m.roof, x, y + 3.68 * n + 0.67 + i * 0.36, z, 1.08 - i * 0.18, 0.17, 1.08 - i * 0.18)
  }
  lantern(t, x, y, z, low = false) {
    const m = this.m,
      b = t.b
    if (low) {
      b.item(tile, m.rock, x, y + 0.14, z, 0.71, 0.35, 0.71)
      b.item(pole, m.rock, x, y + 0.63, z, 0.276, 0.94, 0.276)
      b.item(tile, m.rock, x, y + 1.1, z, 0.57, 0.145, 0.57)
      b.item(tile, m.core, x, y + 1.37, z, 0.37, 0.48, 0.37, 0, 0, 0, true)
      for (let i = 0; i < 4; i++)
        b.item(
          pole,
          m.dark,
          x + 0.218 * Math.cos(i * 1.57),
          y + 1.37,
          z + 0.218 * Math.sin(i * 1.57),
          0.07,
          0.52,
          0.07,
        )
      b.item(tile, m.rock, x, y + 1.66, z, 0.782, 0.19, 0.782)
      b.item(orb, m.brass, x, y + 1.835, z, 0.258, 0.23, 0.258)
      y += 1.37
    } else {
      b.item(orb, m.fire, x, y, z, 0.52, 0.73, 0.52, 0, 0, 0, true)
      for (let i = -2; i <= 2; i++)
        b.item(
          band,
          i === 0 ? m.gold : m.red,
          x,
          y + i * 0.139,
          z,
          0.548 - i * i * 0.044,
          0.035,
          0.548 - i * i * 0.044,
          0,
          0,
          0,
          !i,
        )
      b.item(pole, m.red, x, y - 0.52, z, 0.042, 0.455, 0.042)
      b.item(pole, m.dark, x, y + 0.46, z, 0.04, 0.43, 0.04)
    }
    t.lamps.push({ pos: V(x, y, z), color: low ? 0xff9b3d : 0xff5a2a })
  }
  gate(t, x, y, z, ry, ruin = false, span = 9.4) {
    const b = t.b,
      m = this.m
    function wp(a, h, r = 0) {
      return [x + a * Math.cos(ry) + r * Math.sin(ry), y + h, z - a * Math.sin(ry) + r * Math.cos(ry)]
    }
    const put = (geo, mat, a, h, r, w, d, l, ax = 0) => b.item(geo, mat, ...wp(a, h, r), w, d, l, ry, 0, ax)
    for (const sign of [-1, 1]) {
      const k = sign * span * 0.5
      const [cx, cy, cz] = wp(k, 0)
      put(plank, m.rock, k, 0.21, 0, 1.22, 1.39, 1.22)
      if (ruin) {
        for (let i = 0; i < (sign === 1 ? 7 : 5); i++)
          put(plank, m.rock, k, 0.68 + i * 0.51, 0, 1.03, 0.54, 1.23, Math.sin(i) * 0.032)
        for (let i = 0; i < (sign === 1 ? 7 : 4); i++) {
          const theta = (i + 0.25) * 0.175
          put(
            plank,
            m.rock,
            k * Math.cos(theta),
            3.28 + Math.sin(theta) * span * 0.5,
            0,
            0.97,
            0.83,
            1.18,
            theta * sign,
          )
        }
      } else {
        put(pole, m.red, k, 2.68, 0, 0.52, 5.5, 0.52)
        for (let j of [0.92, 1.4, 3.74, 4.51, 5.19]) put(band, m.brass, k, j, 0, 0.62, 0.11, 0.62)
        put(plank, m.dark, k, 4.17, 0, 0.25, 2.15, 0.45, -sign * 0.79)
        put(pennant, m.silk, k - sign * 0.74, 2.87, 0.18, 0.962, 3.24, 1)
        put(plank, m.brass, k - sign * 0.74, 1.29, 0.29, 0.94, 0.062, 0.06)
        this.lantern(t, ...wp(k + sign * 0.97, 4.37))
      }
      this.block(t, cx, cz, 0.54)
    }
    if (ruin) return
    for (const h of [4.37, 5.15]) put(plank, m.dark, 0, h, 0, span + 3.01, 0.31, 0.65)
    put(plank, m.red, 0, 4.91, 0, span + 3.85, 0.146, 0.85)
    for (const yaw of [ry, ry + PI]) b.item(roof, m.roof, x, y + 5.17, z, span + 4.45, 1.03, 2.86, yaw)
    put(plank, m.dark, 0, 4.68, 0.42, 2.23, 1.25, 0.24)
    for (let j = -1; j <= 1; j++) put(plank, m.brass, j * 0.54, 4.71, 0.59, 0.33, 0.33, 0.08, 0.785)
  }
  block(t, x, z, r) {
    if (
      this.province.sample(x, z, 1) < r + 1.14 ||
      this.seeds.some((s) => Math.hypot(s.x - x, s.z - z) < r + 1.9)
    )
      return
    t.solid.push({ x, z, r })
  }
  bamboo(t, x, y, z, size, ang) {
    for (const [g, m] of [
      [cane, this.m.green],
      [leaves, this.m.leaves],
    ])
      t.b.item(g, m, x, y - 0.42, z, size, size, size, ang, 0.18 * Math.sin(ang), Math.cos(ang) * 0.095)
  }
  piece(t, item, p) {
    const { type, id } = item,
      b = t.b,
      m = this.m,
      { x, y, z } = p
    if (type === 'shrine' || type === 'ambush' || type === 'hunt') {
      const side = type === 'shrine' ? -2.95 : 1.6,
        base = x + side,
        h = this.height(base, z)
      for (let j = 0; j < 3; j++)
        b.item(tile, m.rock, base, h + 0.12 + j * 0.19, z, 2.36 - j * 0.32, 0.235, 2.36 - j * 0.32)
      for (const s of [-1, 1]) b.item(pole, m.red, base + s * 0.774, h + 1.61, z, 0.17, 2.78, 0.17)
      b.item(plank, m.dark, base, h + 3, z, 2.64, 0.19, 0.29)
      for (const a of [0, PI]) b.item(roof, m.roof, base, h + 3.05, z, 3.03, 0.69, 1.7, a)
      b.item(bell, m.brass, base, h + 1.02, z, 1.36, 1.58, 1.36)
      b.item(pole, m.brass, base, h + 2.65, z, 0.112, 0.83, 0.112)
      for (let j = 0; j < 3; j++)
        b.item(
          band,
          j === 1 ? (type === 'shrine' ? m.jade : m.fire) : m.brass,
          base,
          h + 1.16 + j * 0.107,
          z,
          1.13 - 0.059 * j,
          0.042,
          1.13 - 0.059 * j,
          0,
          0,
          0,
          j === 1,
        )
      t.lamps.push({ pos: V(base, h + 1.46, z + 0.72), color: type === 'shrine' ? 0x2bd4c6 : 0xff361b })
    } else if (type === 'memory' || type === 'chest') {
      const group = new T.Group()
      group.position.copy(p)
      t.root.add(group)
      if (type === 'chest') buildContainer(group, 'chest', m)
      if (type === 'memory')
        for (let j = 0; j < 8; j++) {
          const leaf = glow(
            add(group, petal, m.blue, 0.22 * Math.sin(j * 0.785), 1.13, 0.22 * Math.cos(j * 0.785)),
          )
          leaf.scale.set(0.34, 0.57, 0.58)
          leaf.rotation.set(-0.56, j * 0.785, 0, 'YXZ')
        }
      const gem = glow(
        add(group, hoop, type === 'memory' ? m.blue : m.gold, 0, type === 'memory' ? 1.32 : 1.64, 0),
      )
      gem.scale.setScalar(0.35)
      const heart = glow(add(group, orb, m.core, 0, gem.position.y, 0))
      heart.scale.set(0.083, 0.345, 0.083)
      t.items.push({ group, gem, type, id })
    }
  }
  build(tx, tz) {
    const a = this.a,
      pr = this.province,
      m = this.m,
      x0 = tx * W,
      z0 = tz * W
    const root = new T.Group(),
      b = new Batch(root, a),
      r = rng(2221 + tx * 13391 + tz * 7)
    const t = {
      motion: [],
      buildings: [],
      root,
      b,
      wheels: [],
      vents: [],
      gates: [],
      solid: [],
      debris: [],
      lamps: [],
      items: [],
      ground: [],
    }
    const clearance = (x, z, r) =>
      !pr.ridgeAt(x, z) && !this.seeds.some((s) => Math.hypot(s.x - x, s.z - z) < r)
    const within = (x, z) => x >= x0 && x < x0 + W && z >= z0 && z < z0 + W
    const detailed =
      nearbySet(x0 + 40, z0 + 40, 40) ||
      ((x0 === -80 || x0 === 0) && z0 === 4640) ||
      pr.hills.some((h) => Math.hypot(h.x - x0 - 40, h.z - z0 - 40) < 94)
    const res = detailed ? W : W / 2
    const floor = surface(
      res,
      res,
      (u, v) => {
        const x = x0 + W * u,
          z = z0 + W * v
        return [x, pr.ground(x, z), z]
      },
      W / 3.6,
      W / 3.6,
    )
    const uv = floor.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) + x0 / 3.6, uv.getY(i) + z0 / 3.6)
    const indices = [[], [], [], []],
      orig = floor.index.array,
      pts = floor.attributes.position
    for (let i = 0; i < orig.length; i += 3) {
      const a = orig[i],
        b = orig[i + 1],
        c = orig[i + 2],
        x = (pts.getX(a) + pts.getX(b) + pts.getX(c)) / 3,
        z = (pts.getZ(a) + pts.getZ(b) + pts.getZ(c)) / 3
      const courtFloor = nearbySet(x, z)
      indices[
        inPass(x, z) ||
        (courtFloor && Math.abs(z - courtFloor.site[1]) < 2.39 && Math.abs(x - courtFloor.site[0]) < 13)
          ? 3
          : pr.ridgeAt(x, z)
            ? 2
            : pr.sample(x, z, 1) < 5.9
              ? 0
              : 1
      ].push(a, b, c)
    }
    floor.setIndex(indices.flat())
    floor.addGroup(0, indices[0].length, 0)
    floor.addGroup(indices[0].length, indices[1].length, 1)
    floor.addGroup(indices[0].length + indices[1].length, indices[2].length, 2)
    floor.addGroup(indices[0].length + indices[1].length + indices[2].length, indices[3].length, 3)
    const ground = add(root, floor, [m.paving, m.mud, m.wall, m.path])
    t.pavement = ground
    ground.receiveShadow = true
    t.ground.push(floor)
    for (const [x, z, name] of a.routes.sites) {
      if (!within(x, z)) continue
      const y = pr.height(x, z),
        id = a.routes.sites.findIndex((k) => k[2] === name)
      const along = a.routes.roads[0],
        index = along.findIndex((k) => k[0] === x && k[1] === z)
      const next = along[index + 1] || [x, z - 40]
      const heading = index === -1 ? 0 : Math.atan2(x - next[0], z - next[1])
      town(this, t, x, z, id, heading, clearance)
      courtGarden(this, t, x, z, id, heading)
    }
    for (const h of pr.hills) if (within(h.x, h.z)) summit(this, t, h)
    landscape(this, t, x0, z0, within)
    court(this, t, within)
    canopyPass(this, t, within)
    if (Math.abs(x0 + 40) <= 40 && Math.abs(z0 + 40 - 4690) < 104) {
      cutPass(this, t, within)
      settle(this, t, within)
    }
    for (const x of pr.data.bridges)
      if (within(x, 0)) {
        wharf(this, t, x)
        for (let j = -20; j <= 20; j++) {
          const y = pr.height(x, j)
          b.item(plank, m.timber, x, y - 0.126, j, 7.95, 0.245, 1.03, 0, j * 0.0069)
          for (const sign of [-1, 1]) {
            b.item(plank, m.red, x + sign * 3.6, y + 0.84, j, 0.148, 0.13, 1.06, 0, j * 0.0069)
            if (j % 3 === 0) b.item(pole, m.dark, x + sign * 3.6, y + 0.46, j, 0.198, 1.03, 0.198)
            if (j % 9 === 0) this.lantern(t, x + sign * 3.6, y + 1.51, j)
          }
        }
        for (const z of [-22, 22]) this.gate(t, x, pr.height(x, z), z, 0, false, 8.9)
      }
    for (let i = 0; i < 95; i++) {
      const x = x0 + r() * W,
        z = z0 + r() * W,
        d = pr.sample(x, z, 1)
      if (!inPass(x, z) && d > 2.7 && d < 10 && Math.abs(z) > 25) {
        const y = pr.ground(x, z)
        if (i % 6 === 0) b.prop('runner', x, y - 0.04, z, 1.23, i)
        if (i % 3 === 0 && z > -3080) b.prop('nettle', x, y - 0.012, z, 2.53, i)
        for (let j = 0; j < 7; j++) {
          const u = x + Math.sin(i + j * 6.8) * 1.35,
            v = z + 0.22 * j
          b.prop('gravel', u, pr.ground(u, v) - 0.012, v, 0.73 + 0.45 * Math.cos(i + j), j)
        }
      }
      if (!inPass(x, z) && !nearbySet(x, z) && d > 4.9 && d < 12 && Math.abs(z) > 19) verge(this, t, x, z, r)
    }
    // Leaf litter follows road margins. The same two-sided leaf mesh is shared by every tile.
    for (let i = 0; i < 310; i++) {
      const x = x0 + r() * W,
        z = z0 + r() * W,
        d = pr.sample(x, z, 1)
      if (inPass(x, z) || nearbySet(x, z) || d < 1.75 || d > 7.6 || Math.abs(z) < 24) continue
      for (let k = 0; k < 4; k++) {
        const px = x + r() - 0.5,
          pz = z + r() - 0.5
        b.item(
          petal,
          k % 3 ? m.fabric : m.brass,
          px,
          pr.sample(px, pz) + 0.013,
          pz,
          0.087,
          0.043,
          0.124 + r() * 0.07,
          r() * 6.28,
        )
      }
    }
    this.wayside(t, within)
    this.sideCourts(t, within)
    for (const q of this.state.quests)
      if (q.gate != null && within(q.pos.x, q.pos.z) && !this.state.data.open.includes(q.id))
        vault(this, t, q)
    for (const [i, p] of [
      ...this.state.shrines,
      ...this.state.locations,
      ...this.state.quests.filter((q) => q.type !== 'chest').map((q) => q.pos),
    ].entries()) {
      if (!within(p.x, p.z)) continue
      const c = pr.point(p.x + (i % 2 ? -10 : 10), p.z - 5)
      if (clearance(c.x, c.z, 4) && pr.sample(c.x, c.z, 1) > 4) district(this, t, c, i * 0.73, i)
    }
    for (const s of this.seeds) if (within(s.x, s.z)) this.piece(t, s, pr.point(s.x, s.z))
    for (const e of a.manifest.placements || [])
      if (within(e.x, e.z)) {
        b.prop(e.prop, e.x, pr.height(e.x, e.z) + (e.lift || 0), e.z, e.scale || 1, e.yaw || 0)
        if (e.radius) t.solid.push({ x: e.x, z: e.z, r: e.radius })
      }
    b.local = true
    b.flush()
    this.scene.add(root)
    return t
  }
  sideCourts(t, within) {
    const { b } = t,
      m = this.m
    for (const q of this.state.quests) {
      if (q.type === 'chest' || !within(q.pos.x, q.pos.z)) continue
      const { x, z } = q.pos,
        sign = Math.sign(x - this.state.enemies[q.id >> 1].pos.x)
      const ruin = q.type === 'hunt'
      const banner = this.fabric([0x963127, 0x236160, 0xd28c42, 0x545380, 0x6b824c][q.id % 5])
      const radius = 7.7 + (q.id % 4) * 0.59
      const stagger = q.type === 'duel' ? 0 : (q.id % 3) + 1
      this.gate(t, x - sign * 7.1, this.height(x - sign * 7.1, z), z, PI * 0.5, ruin, 8)
      for (const side of [-1, 1]) {
        const az = z + side * radius
        for (let i = -3; i <= 3; i++) {
          const ax = x + i * 2.03 + side * stagger,
            ground = this.height(ax, az)
          if (
            this.seeds.some((it) => Math.hypot(it.x - ax, it.z - az) < 2.3) ||
            this.province.sample(ax, az, 1) < 4
          )
            continue
          const high = ruin ? 1 + ((i * i + q.id) % 4) : q.type === 'duel' ? 2 : 3 + ((i + q.id + 3) % 3)
          if ((i + q.id) % 3 === 0) {
            const h = high * 0.54 + 1.95 + (q.id % 3) * 0.5
            b.item(pole, m.timber, ax, ground + h / 2, az, 0.16, h, 0.16)
            b.item(pennant, banner, ax + 0.59, ground + h - 0.7, az, 1.26, 1.42, 1)
            if (q.type === 'ambush') b.item(hoop, m.brass, ax, ground + h + 0.35, az, 0.74, 0.74, 0.6)
          }
          for (let k = 0; k < high; k++)
            b.item(
              plank,
              m.rock,
              ax,
              ground + k * 0.54 + 0.12,
              az,
              2.01,
              0.56,
              0.93,
              0,
              0,
              ruin ? 0.043 * Math.sin(i + k) : 0,
            )
          b.item(plank, m.roof, ax, ground + high * 0.54 - 0.045, az, 2.1, 0.21, 1.29)
          this.block(t, ax, az, 1.09)
        }
        const px = x + 5.6 * sign,
          pz = z + side * 4.6,
          py = this.height(px, pz)
        this.lantern(t, px, py, pz, true)
        if (ruin) b.prop('log', px + sign * 2, py, pz, 2.7, side)
        else b.prop('idol', px + sign * 2, py, pz, 10, -sign * 1.6)
      }
    }
  }
  wayside(t, within) {
    const m = this.m,
      pr = this.province,
      b = t.b
    for (const spot of this.state.posts) {
      const { pos: p, n, heading, main } = spot
      if (!within(p.x, p.z) || nearbySet(p.x, p.z) || Math.abs(p.z) < 29) continue
      const side = n % 2 ? -1 : 1,
        point = (dx, dz) =>
          pr.point(
            p.x + dx * Math.cos(heading) + dz * Math.sin(heading),
            p.z - dx * Math.sin(heading) + dz * Math.cos(heading),
          )
      for (const s of [-1, 1]) {
        const o = point(s * 4.62, 0)
        if ((s === side || n % 3 === 1) && (n * 137) % 11 < 4) {
          const c = point(s * 6.9, 1)
          if (pr.sample(c.x, c.z, 1) > 4.8 && !this.seeds.some((a) => Math.hypot(a.x - c.x, a.z - c.z) < 4))
            district(this, t, c, heading, n)
        }
        if (s === side) roadGarden(this, t, point, heading, n, s)
        if ((n + s * 5) % 5 === 0) this.lantern(t, o.x, o.y, o.z, true)
        if (!main && n % 3) continue
        if (n % 4 === 0) {
          const c = point(s * 6.7, 3.4)
          if (pr.sample(c.x, c.z, 1) > 4.8) {
            const kind = n % 12 === 0 ? 'pine' : 'tree'
            b.prop(kind, c.x, c.y - 0.17, c.z, 1.6, n)
          }
        }
      }
      if (
        n % 8 === 0 &&
        [-4.7, 4.7].every((dx) => {
          const a = point(dx, 0)
          return pr.sample(a.x, a.z, 1) > 3
        })
      )
        this.gate(t, p.x, p.y, p.z, heading, n % 2 === 0)
      if (!main && n % 4 !== 0) continue
      if (n % 5 === 2) {
        const fallen = point(-side * 7, -6)
        if (pr.sample(fallen.x, fallen.z, 1) > 5)
          b.prop('log', fallen.x, fallen.y - 0.12, fallen.z, 2.93, heading + 0.51)
      }
      const pile = point(side * 3.8, 3.5)
      if (pr.sample(pile.x, pile.z, 1) < 2.3) continue
      if (this.seeds.some((s) => Math.hypot(s.x - pile.x, s.z - pile.z) < 2)) continue
      const key = pile.x.toFixed(2) + '/' + pile.z.toFixed(2)
      if (!this.state.broken.has(key)) {
        const group = buildContainer(t.root, n % 2 ? 'crate' : 'barrel', m)
        group.position.copy(pile)
        group.rotation.y = heading
        const ob = { vaultable: true, key, group, pos: pile, x: pile.x, z: pile.z, r: 0.55, dead: false }
        t.solid.push(ob)
        t.debris.push(ob)
      }
      const pit = point(-side * 6.3, 1.7)
      b.prop('burner', pit.x, pit.y, pit.z, 1.2)
      b.item(orb, m.fire, pit.x, pit.y + 0.23, pit.z, 0.63, 0.57, 0.63, 0, 0, 0, true)
      t.lamps.push({ pos: pit.clone().add(V(0, 0.66, 0)), color: 0xff400d })
    }
  }
  restart() {
    if (this.run?.active) return
    for (const t of this.tiles.values()) {
      detach(t.root)
      t.ground.forEach((g) => g.dispose())
    }
    this.tiles.clear()
    this.region = null
    this.stream(this.state.player)
  }
  stream(pos) {
    if (this.run?.active) return this.run.stream(pos)
    const x = Math.floor(pos.x / W),
      z = Math.floor(pos.z / W),
      id = x + ':' + z
    // Open up the sky on ridges, let the skyline change gradually along the road.
    const hill = this.province.ridgeAt(pos.x, pos.z)
    const datum = hill ? this.province.sample(pos.x, pos.z) : pos.y
    const gorge = Math.min(1, Math.abs(pos.z) / 850)
    const range = 0.75 + 0.21 * Math.sin(pos.z * 0.0037 + pos.x * 0.0016)
    this.backdrop.rotation.y = pos.x * 0.001 + pos.z * 0.00043
    this.backdrop.scale.set(1.09, range * (0.54 + 0.46 * gorge), 1.09)
    this.backdrop.position.set(pos.x, datum - 6, pos.z)
    this.water.position.x = pos.x
    this.water.visible = Math.abs(pos.z) < 130
    if (this.region === id) return
    this.region = id
    this.eye = null
    for (const [key, t] of this.tiles) {
      const [a, b] = key.split(':').map(Number)
      if (Math.abs(a - x) > 1 || Math.abs(b - z) > 1) {
        detach(t.root)
        t.ground.forEach((g) => g.dispose())
        this.tiles.delete(key)
      }
    }
    for (let i = x - 1; i <= x + 1; i++)
      for (let j = z - 1; j <= z + 1; j++) {
        const key = i + ':' + j
        if (!this.tiles.has(key)) this.tiles.set(key, this.build(i, j))
      }
    const values = Array.from(this.tiles.values())
    this.solid = values.flatMap((t) => t.solid)
    this.breakables = values.flatMap((t) => t.debris)
    this.lamps = values.flatMap((t) => t.lamps)
    this.gates = values.flatMap((t) => t.gates)
    this.vents = values.flatMap((t) => t.vents)
    this.items = values.flatMap((t) => t.items)
  }
  cull(camera) {
    const p = camera.position
    const front = camera.getWorldDirection(V())
    if (this.eye && p.distanceToSquared(this.eye) < 1.4 && front.dot(this.front) > 0.997) return
    this.front = front
    this.eye = p.clone()
    const frustum = new T.Frustum().setFromProjectionMatrix(
      new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    )
    const sphere = new T.Sphere()
    for (const t of this.tiles.values()) {
      for (const obj of t.root.children) {
        const { batch, range } = obj.userData
        if (!batch) continue
        let count = 0,
          farCount = 0
        const far = obj.distanceBatch
        if (!obj.geometry.boundingSphere) obj.geometry.computeBoundingSphere()
        const bounds = obj.geometry.boundingSphere
        for (let i = 0; i < batch.length; i++) {
          const mat = batch[i]
          const m = mat.elements
          const dx = m[12] - p.x,
            dz = m[14] - p.z
          if (dx * dx + dz * dz >= range * range) continue
          // Keep nearby shadow casters and large wall sections behind the camera.
          if (dx * front.x + dz * front.z < -25) continue
          // Suppress sub-pixel leaf clumps, never large trees or landmarks.
          const d2 = dx * dx + dz * dz
          if (d2 > 250 && obj.geometry.userData.range < 30 && i % 3 === 2) continue
          if (bounds && dx * dx + dz * dz > 121) {
            sphere.copy(bounds).applyMatrix4(mat)
            sphere.radius += 3.4 + 0.096 * Math.hypot(dx, dz)
            if (!frustum.intersectsSphere(sphere)) continue
          }
          if (far && d2 > obj.userData.nearSquared) far.setMatrixAt(farCount++, mat)
          else obj.setMatrixAt(count++, mat)
        }
        if (far) {
          far.visible = farCount > 0
          far.count = farCount
          if (farCount) far.instanceMatrix.needsUpdate = true
        }
        obj.visible = !!count
        obj.count = count
        obj.instanceMatrix.needsUpdate = true
      }
    }
  }
  light(pos, time) {
    this.lamps.sort((a, b) => a.pos.distanceToSquared(pos) - b.pos.distanceToSquared(pos))
    rainTime.value = time
    const dt = Math.min(0.1, time - (this.previous || 0))
    this.previous = time
    const selected = new Set(this.lamps.slice(0, this.budget || 10))
    const free = [...selected].filter((l) => !this.points.some((p) => p.lamp === l))
    for (const light of this.points) {
      if (!selected.has(light.lamp)) {
        light.intensity *= Math.exp(-dt * 10)
        if (light.intensity > 0.06) continue
        light.lamp = free.shift()
      }
      const l = light.lamp
      if (!l) {
        light.intensity = 0
        continue
      }
      light.position.copy(l.pos)
      light.color.set(l.color)
      light.intensity +=
        (Math.max(0, 1 - dist(pos, l.pos) / 27) * (14 + 1.8 * Math.sin(time * 6 + l.pos.x)) -
          light.intensity) *
        (1 - Math.exp(-dt * 9))
    }
    for (const t of this.tiles.values()) {
      for (const wheel of t.wheels) wheel.rotation.z = time * 0.29
      for (const update of t.motion) update(time)
    }
    for (const v of this.gates) {
      v.dead = this.state.data.open.includes(v.id)
      v.group.visible = !v.dead
    }
    if (!this.mistPos || dist(pos, this.mistPos) > 6 || this.mistCount !== this.mist.count) {
      this.mistPos = pos.clone()
      this.mistCount = this.mist.count
      const matrix = new T.Matrix4()
      for (let i = 0; i < this.mist.count; i++) {
        const x = Math.round(pos.x / 8) * 8 + ((i % 8) - 3.5) * 11,
          z = Math.round(pos.z / 8) * 8 + (Math.floor(i / 8) - 3.5) * 11
        this.mist.setMatrixAt(i, matrix.makeTranslation(x, this.height(x, z) + 0.66, z))
      }
      this.mist.instanceMatrix.needsUpdate = true
    }
    for (const it of this.items) {
      it.group.visible =
        it.type === 'witness'
          ? !this.state.data.witnesses.includes(it.id)
          : it.type === 'memory'
            ? !this.state.data.memories.includes(it.id)
            : !this.state.data.treasures.includes(it.id)
      it.gem.rotation.y = time * 1.3
    }
  }
}
