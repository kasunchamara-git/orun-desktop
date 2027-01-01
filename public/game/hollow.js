// The cut below the first bell. Physical ground, visible riverbed and safe
// crossing use one profile. Z decreases on the road to the market.
import { clamp } from './core.js'
export const inPass = (x, z) => z >= 4656 && z <= 4744 && Math.abs(x) < 42
export function bankAt(x) {
  const fade = clamp((Math.abs(x) - 2.25) * 0.27, 0, 1)
  return [
    4690 + fade * (0.86 * Math.sin(x * 0.54) + 0.34 * Math.sin(x * 1.28)),
    5.4 + fade * (0.4 * Math.cos(0.87 * x) - 0.46),
  ]
}
export const brook = (x, z) => Math.abs(z - bankAt(x)[0]) < bankAt(x)[1] && x > -13.8 && x < 18
export const deck = (x, z) => Math.abs(x) <= 1.99 && Math.abs(z - 4690) <= 6.5
export function bed(x, z, original) {
  const mix =
    clamp((42 - Math.abs(x)) / 14, 0, 1) * clamp((4744 - z) / 20, 0, 1) * clamp((z - 4656) / 8, 0, 1)
  const bank = 92.9 + Math.max(0, z - 4698) * 0.184
  const [mid, radius] = bankAt(x)
  const shoulder = clamp((Math.abs(x) - 2.3) / 4, 0, 1)
  const rise =
    shoulder *
    (0.4 + 0.29 * Math.sin(x * 0.8 + z * 0.42) + 0.15 * Math.sin(z * 1.8 - x)) *
    clamp((Math.abs(z - mid) - radius - 0.6) / 2, 0, 1) *
    clamp((Math.abs(x) - 8) / -2 + 1, 0, 1)
  const coast =
    clamp((radius + 0.72 - Math.abs(z - mid)) * 0.78, 0, 1) *
    clamp((x + 14.12) * 1.22, 0, 1) *
    clamp((19 - x) * 0.8, 0, 1)
  return original + mix * (bank + rise - coast * 1.69 - original)
}
export const planks = (z) => 92.98 + 0.37 * Math.cos(((z - 4690) * Math.PI) / 13)
export const start = [0, 4715.7]
export const west = [
  [0, 4704],
  [-7, 4702],
  [-16.6, 4699],
  [-16.6, 4690],
  [-16.5, 4681],
  [-8, 4677],
  [0, 4672],
]
export const trunk = [start, [0, 4704], [0, 4697], [0, 4683], [0, 4672], [0, 4648], [0, 4560]]
