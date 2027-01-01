import * as T from 'three'
import { add, glow } from './core.js'
import { surface } from './geometry.js'
export const weapons = [
  {
    name: 'Sanguine Katana',
    style: 'Vermilion current',
    color: 0xff4c35,
    length: 1.1,
    width: 0.046,
    speed: 1.48,
    damage: 21,
    break: 20,
    reach: 2.53,
    arc: 1.26,
    essence: 13,
    interval: 0.34,
    clips: ['Sword_Regular_A', 'Sword_Regular_B', 'Sword_Dash', 'Sword_Regular_C'],
    burst: 'Blood moon',
  },
  {
    name: 'Twin Shadow Blades',
    style: 'Silk & smoke',
    color: 0x46e4da,
    length: 0.73,
    width: 0.04,
    speed: 1.6,
    damage: 13,
    break: 12,
    reach: 2.19,
    arc: 1.42,
    essence: 17,
    interval: 0.239,
    clips: ['Sword_Regular_B', 'Punch_Cross', 'Sword_Regular_A', 'Melee_Hook'],
    burst: 'Five shadows',
  },
  {
    name: 'Moon Odachi',
    style: 'Falling mountain',
    color: 0xffb649,
    length: 1.49,
    width: 0.101,
    speed: 1.35,
    damage: 34,
    break: 39,
    reach: 3.12,
    arc: 1.96,
    essence: 14,
    interval: 0.53,
    clips: ['Sword_Attack', 'Sword_Regular_C', 'Sword_Regular_B', 'Sword_Heavy_Combo'],
    burst: 'Mountain cleaver',
  },
  {
    name: 'Spirit Spear',
    style: 'Coiling dragon',
    color: 0xb39aff,
    length: 1.95,
    width: 0.051,
    speed: 1.42,
    damage: 19,
    break: 25,
    reach: 3.93,
    arc: 0.81,
    essence: 12,
    interval: 0.39,
    clips: ['Sword_Dash', 'Punch_Cross', 'Sword_Attack', 'Sword_Regular_C'],
    burst: 'Dragon wheel',
  },
]
export function stats(index, tier) {
  const w = weapons[index]
  return {
    ...w,
    damage: Math.round(w.damage * (1 + tier * 0.19)),
    break: Math.round(w.break * (1 + tier * 0.24)),
    magic: 1 + tier * 0.21,
  }
}
const cache = new Map()
export function weaponMesh(index, tier, heirloom = false) {
  const key = index + '/' + tier + '/' + heirloom
  if (cache.has(key)) return cache.get(key).clone()
  const w = weapons[index],
    spear = index === 3,
    root = new T.Group()
  const steel = new T.MeshStandardMaterial({
    color: 0xa9bbcc,
    metalness: 0.81,
    roughness: 0.22,
    side: T.DoubleSide,
  })
  const hilt = new T.MeshStandardMaterial({ color: 0x271915, metalness: 0.18, roughness: 0.57 })
  const gold = new T.MeshStandardMaterial({ color: 0xc7944b, metalness: 0.74, roughness: 0.3 })
  const bright = new T.MeshBasicMaterial({
    color: new T.Color(w.color).multiplyScalar(1.35 + tier * 0.96),
    side: T.DoubleSide,
  })
  const shaft = (rad, len, z, mat) => {
    const o = add(root, new T.CylinderGeometry(rad, rad * 0.91, len, 12), mat, 0, 0, z)
    o.rotation.x = Math.PI / 2
  }
  shaft(0.024, spear ? 2.25 : 0.433, spear ? 0.35 : -0.043, hilt)
  for (let i = 0; i < 9; i++) shaft(0.026, 0.009, -0.186 + i * 0.036, i % 2 ? gold : steel)
  shaft(0.037, 0.058, spear ? -0.766 : -0.26, gold)
  const base = spear ? 1.44 : 0.166
  shaft(spear ? 0.072 : 0.104, 0.037, base, gold)
  const curve = (t) => (spear ? 0 : t * t * 0.11)
  for (let s of [-1, 1]) {
    const blade = surface(19, 4, (u, t) => {
      const half =
        w.width * (spear ? 0.21 + 1.15 * Math.sin(Math.PI * t) : 1 - t * 0.32) * Math.min(1, (1 - t) * 10)
      return [
        s * Math.min(1, (1 - t) * 8) * 0.016 * Math.sin(u * Math.PI),
        curve(t) + (u * 2 - 1) * half,
        base + t * (w.length - base),
      ]
    })
    add(root, blade, steel)
    const edge = surface(19, 1, (u, t) => [
      s * 0.008,
      curve(t) +
        w.width * (spear ? 0.21 + 1.15 * Math.sin(Math.PI * t) : 1 - t * 0.32) * Math.min(1, (1 - t) * 10) +
        u * (0.006 + tier * 0.0025),
      base + t * (w.length - base),
    ])
    glow(add(root, edge, bright))
  }
  if (tier)
    for (let i = 0; i < tier; i++)
      glow(add(root, new T.OctahedronGeometry(0.022), bright, 0, 0.049, base + 0.08 + i * 0.067))
  if (heirloom) {
    steel.color.setHex([0x374f55, 0xafdfff, 0x7e4346, 0x77b498][index])
    bright.color.setHex([0xdaa455, 0x8eeafa, 0xff6633, 0x8bf5bb][index]).multiplyScalar(1.6 + tier * 0.6)
    for (const sign of [-1, 1]) {
      const guard = add(root, new T.TorusGeometry(0.06, 0.011, 5, 22), gold, 0, sign * 0.089, base)
      guard.rotation.y = Math.PI / 2
      guard.scale.y = index === 2 ? 2 : 1.24
    }
    if (index === 2 || spear) {
      const spur = surface(12, 2, (u, t) => [
        0.018 * Math.sin(u * Math.PI),
        -0.19 * Math.sin(t * Math.PI * 0.91) * u,
        base + 0.3 * t,
      ])
      add(root, spur, steel)
    }
  }
  cache.set(key, root)
  return root.clone()
}
