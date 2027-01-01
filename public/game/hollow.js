// The cut below the first bell. Physical ground, visible riverbed and safe
// crossing use one profile. Z decreases on the road to the market.
import { clamp } from './core.js'
export const inPass = (x, z) => z >= 4656 && z <= 4744 && Math.abs(x) < 42
export const brook = (x, z) => Math.abs(z - 4690) < 5.4 && x > -13.8 && x < 18
export const deck = (x, z) => Math.abs(x) <= 1.99 && Math.abs(z - 4690) <= 6.5
export function bed(x, z, original) {
  const mix =
    clamp((42 - Math.abs(x)) / 14, 0, 1) * clamp((4744 - z) / 20, 0, 1) * clamp((z - 4656) / 8, 0, 1)
  const bank = 92.9 + Math.max(0, z - 4698) * 0.184
  const coast =
    clamp((6.4 - Math.abs(z - 4690)) * 0.92, 0, 1) *
    clamp((x + 14.12) * 1.22, 0, 1) *
    clamp((19 - x) * 0.8, 0, 1)
  return original + mix * (bank - coast * 1.69 - original)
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
