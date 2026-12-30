export const biomes = [
  { id: 'loom', fog: 0x101920, density: 0.02 },
  { id: 'kiln', fog: 0x221913, density: 0.019 },
  { id: 'river', fog: 0x0d181b, density: 0.024 },
  { id: 'drum', fog: 0x111323, density: 0.018 },
  { id: 'cinder', fog: 0x1a1210, density: 0.022 },
]
export const biome = (z) => biomes[z > 2400 ? 0 : z > 1000 ? 1 : z >= -1000 ? 2 : z >= -3000 ? 3 : 4]
export const regions = (z) => [...new Set([biome(z).id, biome(z + 180).id, biome(z - 180).id])]
