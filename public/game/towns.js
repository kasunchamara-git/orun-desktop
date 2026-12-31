import { plan } from './places.js'
import { rng } from './core.js'
import { timberGeo as bar, hoop, pole, orb, band, roof, tile, pennant, bell, peak } from './geometry.js'

// The planning grammar is independent of the terrain tile seed. Different approaches
// to a settlement produce the same courtyards and the same gaps between them.
export function town(w, t, x, z, id, heading, clear) {
  const p = plan(id),
    random = rng(p.seed),
    b = t.b,
    m = w.m
  const cloth = w.fabric(p.tint)
  const place = (angle, radius) => {
    const a = x + radius * Math.sin(angle),
      c = z + radius * Math.cos(angle)
    return [a, w.height(a, c), c, angle + Math.PI]
  }
  const theme = p.form
  function build([X, Y, Z, yaw], kind, size) {
    const cos = Math.cos(yaw),
      sin = Math.sin(yaw)
    const put = (geo, mat, u, h, v, width, height = width, depth = width, rz = 0, rx = 0, ry = 0) =>
      b.item(
        geo,
        mat,
        X + (cos * u + sin * v) * size,
        Y + size * h,
        Z + (cos * v - sin * u) * size,
        width * size,
        height * size,
        depth * size,
        yaw + ry,
        rx,
        rz,
        mat === m.fire,
      )
    const row = (n, fn) => {
      for (let k = 0; k < n; k++) fn(k, k / (n - 1) - 0.5)
    }
    const post = (u, h = 4, v = 0) => {
      put(pole, m.dark, u, h / 2 - 0.24, v, 0.22, h + 0.6, 0.22)
      put(band, m.brass, u, h - 0.13, v, 0.3, 0.16, 0.3)
    }
    const fan = (u, y, v, d) => {
      put(hoop, m.brass, u, y, v, d, d, d)
      put(hoop, m.dark, u, y, v, d * 0.77, d * 0.77, d)
      row(p.petals, (k) => {
        const a = (2 * Math.PI * k) / p.petals
        put(bar, cloth, u + Math.sin(a) * d * 0.29, y + Math.cos(a) * d * 0.29, v, 0.17, d * 0.49, 0.095, -a)
      })
      put(orb, m.brass, u, y, v, d * 0.22, d * 0.22, 0.5)
    }
    const canopy = (y, d) => {
      for (let j = 0; j < 4; j++) put(roof, m.roof, 0, y, 0, d, 1.4, d, 0, 0, (j * Math.PI) / 2)
    }
    const plinth = (n) => {
      row(n, (k) =>
        put(
          tile,
          k % 3 === 1 ? m.roof : m.rock,
          0,
          0.28 * k,
          0,
          6 - 0.33 * k,
          0.36,
          6 - 0.33 * k,
          0,
          0,
          0.38,
        ),
      )
    }
    const sail = (u, h, v, w, l) => put(pennant, cloth, u, h, v, w, l, 1)
    const stanchions = () => {
      for (const u of [-2, 2]) for (const v of [-1.55, 1.55]) post(u, 4, v)
    }
    switch (kind) {
      case 'loom':
      case 'market':
      case 'camp':
        stanchions()
        for (const s of [-1, 1]) put(bar, cloth, 0, 4.25, 1.15 * s, 5.8, 0.095, 2.75, 0, 0.37 * s)
        put(bar, m.dark, 0, 3.74, 2.15, 5.5, 0.14, 0.17)
        row(7, (k, f) => {
          const len = kind === 'loom' ? 2 + random() * 1.4 : 0.55 + random() * 0.28
          put(
            pennant,
            k % 3 ? cloth : m.silk,
            f * 4.75,
            3.63 - len / 2,
            kind === 'loom' ? -0.4 : 2.08,
            0.68,
            len,
            0.45,
          )
          put(band, k % 2 ? m.brass : cloth, f * 3.45, 1.25, 1.45, 0.34, 0.53, 0.34, 0, Math.PI / 2)
        })
        put(bar, m.timber, 0, 0.45, 1.53, 4, 0.91, 0.76)
        if (kind === 'camp') row(7, (k, f) => put(hoop, m.dark, 4 * f, 2, 2, 1, 1.25, 0.65))
        break
      case 'garden':
      case 'orchard':
        row(4, (k, f) => {
          const u = f * 6,
            v = k % 2 ? 1.7 : -1.2
          const X1 = X + (cos * u + sin * v) * size,
            Z1 = Z + (cos * v - sin * u) * size
          const y = w.height(X1, Z1)
          b.prop(k % 3 ? 'tree' : 'pine', X1, y - 0.18, Z1, (1.46 + random() * 0.85) * size, random() * 6.28)
          b.prop('shrub', X1 + 0.6, y - 0.1, Z1, 1.44 * size, random() * 5)
          if (kind === 'orchard') {
            // Woven picking baskets with their contents piled above the rim.
            const dx = X1 + 0.71,
              dy = w.height(dx, Z1)
            b.item(band, m.timber, dx, dy + 0.33, Z1, 0.78, 0.67, 0.78)
            for (let n = 0; n < 3; n++) b.item(band, m.dark, dx, dy + 0.1 + n * 0.26, Z1, 0.81, 0.046, 0.81)
            for (let n = 0; n < 14; n++) {
              const a = n * 2.4,
                r = 0.078 * Math.sqrt(n)
              b.item(
                orb,
                n % 3 ? m.red : m.brass,
                dx + r * Math.sin(a),
                dy + 0.85 - r * 0.46,
                Z1 + r * Math.cos(a),
                0.166,
                0.17,
                0.16,
              )
            }
          }
        })
        break
      case 'foundry':
      case 'kiln':
        row(kind === 'kiln' ? 3 : 5, (j, f) => {
          const h = 2.7 + random() * 6
          const u = f * 6,
            v = j % 2 ? 1 : -1
          put(pole, m.rock, u, h * 0.5, v, 1.23, h, 1.23)
          row(4, (k) => put(band, m.brass, u, h - k * 0.44, v, 1.32, 0.16, 1.32))
          put(orb, m.dark, u, 0.65, v, 2.7, 2.86, 2.7)
          put(orb, m.fire, u, 0.54, v + 1.17, 1, 0.88, 0.24)
          t.vents.push({
            x: X + size * (cos * u + sin * v),
            y: Y + size * h,
            z: Z + size * (cos * v - sin * u),
          })
        })
        break
      case 'wheel':
      case 'mirror':
        plinth(3)
        post(-2.7, 5)
        post(2.7, 5)
        fan(0, 3.66, 0, 5.8)
        if (kind === 'mirror') put(orb, m.roof, 0, 3.66, -0.32, 5.55, 5.55, 0.16)
        else
          row(12, (k) => {
            const a = (k * Math.PI) / 6
            put(bar, m.timber, 3 * Math.sin(a), 3.66 + 3 * Math.cos(a), 0, 1.3, 0.22, 1.5, -a)
          })
        break
      case 'well':
      case 'belfry':
        stanchions()
        canopy(4, 6.4)
        put(bar, m.dark, 0, 3.8, 0, 5.6, 0.23, 0.23)
        if (kind === 'well') {
          row(4, (k) => put(band, m.rock, 0, k * 0.26, 0, 3.35, 0.28, 3.35))
          put(band, m.roof, 0, 0.94, 0, 3, 0.1, 3)
          put(pole, m.brass, 0, 2.5, 0, 0.05, 3, 0.05)
          put(band, m.timber, 0, 1.5, 0, 0.55, 0.62, 0.55)
        } else row(3, (k, f) => put(bell, m.brass, 3.3 * f, 2.5, 0, k === 1 ? 1.95 : 1.04, 2, 1.35))
        break
      case 'spire':
      case 'abbey':
      case 'citadel':
        w.pagoda(b, X, Y, Z, (kind === 'spire' ? 5 : kind === 'abbey' ? 2 : 3) + (id % 2), 8.3 * size)
        if (kind === 'citadel') for (const u of [-3.3, 3.3]) put(tile, m.rock, u, 2, 2, 2, 6, 2)
        if (kind === 'abbey') put(bell, m.brass, 0, 2.5, 4, 2.4, 3, 2.4)
        break
      case 'stair':
      case 'quarry':
      case 'needles':
        row(9, (k, f) => {
          if (kind === 'stair') put(bar, k % 2 ? m.rock : m.roof, 0, k * 0.44, -f * 7, 6 - 0.25 * k, 0.7, 1)
          else {
            const h = kind === 'needles' ? 6 + random() * 12 : 1 + random() * 4
            put(
              kind === 'needles' ? peak : tile,
              m.wall,
              f * 7,
              kind === 'needles' ? -1 : h / 2 - 1,
              (k % 3) * 1.6 - 2,
              2.65,
              h + 1,
              2.4,
              random() * 0.19,
            )
          }
        })
        if (kind === 'stair') fan(0, 5, -3, 3.1)
        break
      case 'harbour':
        row(13, (k, f) => put(bar, m.timber, f * 6, 0.5, 0, 0.48, 0.22, 4.8))
        for (const u of [-2.65, 2.65]) {
          post(u, 6)
          sail(u, 4, 0, 1.1, 3.87)
        }
        row(16, (k, f) => put(hoop, m.brass, f * 5.3, 2.58 + f * f * 5, 0, 0.46, 0.36, 0.4, 0, 0, k % 2))
        row(5, (k, f) => put(bar, m.dark, f * 6, 1 + 2 * f * f, 1, 0.27, 0.25, 4, 0, f * 0.42))
        break
      case 'granary':
        for (const u of [-1.65, 1.65]) {
          put(band, m.timber, u, 2, 0, 3.14, 4.8, 3.14)
          row(5, (k) => put(band, m.dark, u, 0.48 + k * 0.84, 0, 3.25, 0.1, 3.25))
          put(peak, cloth, u, 4.38, 0, 4.4, 2.5, 4.4)
        }
        break
      case 'gate':
        w.gate(t, X, Y, Z, yaw, false, 7.8)
        fan(0, 6.79, 0, 3.37)
        break
    }
    // Trade signs and variations in finials distinguish related buildings.
    for (const s of [-1, 1]) {
      const h = 3.6 + ((p.seed >>> 5) & 7) * 0.57
      post(s * 3.4, h, 2.23)
      sail(s * 3.4, h - 0.98, 2.23, 0.85, 1.78)
      if (p.layout % 2) put(orb, m.brass, s * 3.4, h + 0.18, 2.23, 0.38)
      else put(hoop, m.brass, s * 3.4, h + 0.32, 2.23, 0.71)
    }
    if (kind !== 'gate') w.block(t, X, Z, 2.48 * size)
  }
  const orientation = heading + 0.22 * (p.layout - 3)
  const secondary = ['camp', 'well', 'garden', 'belfry', 'market', 'stair', 'harbour', 'orchard']
  // Give each frontage a short, accessible working yard. Leave crossroads open.
  for (const side of [-1, 1])
    for (let n = -1; n <= 1; n++) {
      const along = n * 9.6 + (side < 0 ? 2.1 : 0),
        offset = side * (8.7 + random() * 2.2)
      const u = x + offset * Math.cos(heading) + along * Math.sin(heading)
      const v = z - offset * Math.sin(heading) + along * Math.cos(heading)
      if (w.province.sample(u, v, 1) < 5 || !clear(u, v, 4.8) || Math.abs(v) < 24) continue
      const yaw = heading - (side * Math.PI) / 2,
        y = w.height(u, v)
      const feature =
        side < 0 && n === 0
          ? theme
          : ['market', 'camp', 'well', 'garden', 'belfry', 'harbour'][
              (id + p.layout + n + 1 + (side > 0 ? 3 : 0)) % 6
            ]
      const monumental = ['citadel', 'needles', 'abbey', 'spire'].includes(feature)
      build([u, y, v, yaw], feature, monumental ? 0.74 : 0.64 + random() * 0.19)
      t.buildings.push([u, v])
      for (let k = 0; k < 3; k++) {
        const X = u + Math.sin(yaw) * 2.12 + Math.cos(yaw) * (k - 0.9)
        const Z = v + Math.cos(yaw) * 2.12 - Math.sin(yaw) * (k - 0.9)
        const Y = w.height(X, Z)
        if (k === 0) {
          b.prop('fern', X, Y - 0.03, Z, 1.4, random() * 6)
          continue
        }
        const h = 0.36 + random() * 0.56,
          glazeware = (id + n + k) % 3 ? m.red : m.green
        b.item(orb, glazeware, X, Y + h * 0.45, Z, 0.58, h, 0.58)
        b.item(band, m.timber, X, Y + h * 0.94, Z, 0.33, 0.12, 0.33)
        b.item(band, m.dark, X, Y + h + 0.025, Z, 0.22, 0.025, 0.22)
      }
    }
  let placed = 0
  for (let k = 0; k < 18 && placed < 5 + p.layout; k++) {
    const a = orientation + k * 2.39996
    const pos = place(a, placed === 0 ? 15 + Math.floor(k / 4) * 4 : 19 + random() * 19)
    const [u, , v] = pos
    if (w.province.sample(u, v, 1) < 8 || !clear(u, v, 6) || Math.abs(v) < 24) continue
    if (t.buildings.some(([a, c]) => Math.hypot(a - u, c - v) < 10)) continue
    t.buildings.push([u, v])
    const dominant = placed === 0 || placed === 3
    build(
      pos,
      dominant ? theme : secondary[(id + placed + p.layout) % secondary.length],
      dominant ? 1.3 + random() * 0.6 : 0.65 + random() * 0.35,
    )
    placed++
  }
  if (['citadel', 'gate', 'abbey', 'loom'].includes(theme))
    w.gate(t, x, w.height(x, z), z, heading, false, 11.6)
  else if (p.layout % 2)
    for (const s of [-1, 1]) {
      const u = x + s * 6.9
      w.lantern(t, u, w.height(u, z), z, true)
    }
}

// Autumn seed heads, reeds and grasses catch sunlight beside roads.
export function verge(w, t, x, z, r) {
  const wet = Math.abs(z) < 68
  for (let k = 0; k < 8; k++) {
    const a = r() * 6.28,
      d = r() * 1.23,
      u = x + Math.sin(a) * d,
      v = z + Math.cos(a) * d,
      h = (wet ? 1.38 : 0.52) * (0.4 + r()),
      y = w.height(u, v)
    t.b.item(pole, w.m.green, u, y + 0.42 * h, v, 0.025, h, 0.024, a, 0, 0.32)
    t.b.item(
      orb,
      wet ? w.m.timber : w.m.brass,
      u + 0.14 * h * Math.cos(a),
      y + 0.93 * h,
      v - 0.14 * h * Math.sin(a),
      0.066,
      0.16,
      0.064,
      a,
      0,
      0.32,
    )
  }
}
