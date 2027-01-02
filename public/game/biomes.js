export const biomes = [
  { id: 'loom', fog: 0x748985, density: 0.0215 },
  { id: 'kiln', fog: 0x947761, density: 0.0161 },
  { id: 'river', fog: 0x678183, density: 0.0188 },
  { id: 'drum', fog: 0x62787f, density: 0.0167 },
  { id: 'cinder', fog: 0x886a61, density: 0.0175 },
]
export const biome = (z) => biomes[z > 2400 ? 0 : z > 1000 ? 1 : z >= -1000 ? 2 : z >= -3000 ? 3 : 4]
export const regions = (z) => [...new Set([biome(z).id, biome(z + 180).id, biome(z - 180).id])]
