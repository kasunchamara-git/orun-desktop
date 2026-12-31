export const biomes = [
  { id: 'loom', fog: 0xb9d8db, density: 0.0124 },
  { id: 'kiln', fog: 0xe0c7ae, density: 0.0118 },
  { id: 'river', fog: 0xb4d5d9, density: 0.014 },
  { id: 'drum', fog: 0xc8cce0, density: 0.0114 },
  { id: 'cinder', fog: 0xe2bd9f, density: 0.0126 },
]
export const biome = (z) => biomes[z > 2400 ? 0 : z > 1000 ? 1 : z >= -1000 ? 2 : z >= -3000 ? 3 : 4]
export const regions = (z) => [...new Set([biome(z).id, biome(z + 180).id, biome(z - 180).id])]
