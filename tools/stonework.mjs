// Bake physically related diffuse and relief maps for the hundred court pavements.
// Each file is RGB8 albedo followed by RGBA8 tangent XY, roughness and AO.
import { isMainThread, Worker, workerData } from 'node:worker_threads'
import { availableParallelism } from 'node:os'
import { readFileSync, writeFileSync, mkdirSync, renameSync, statSync, statfsSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { plan, plans } from '../public/game/places.js'
import { createHash } from 'node:crypto'
const root = new URL('../public/assets/stonework/', import.meta.url)
const stamp = 'court-v1'
const side = 4096,
  count = side * side,
  bytes = 7 * count
const file = (id) => new URL(id + '.stone', root)
const clamp = (n) => Math.max(0, Math.min(255, n))
const digest = (b) => createHash('sha256').update(b).digest('hex')
function bake(id) {
  const { seed, tint, layout, petals } = plan(id)
  const rgb = [tint >> 16, (tint >> 8) & 255, tint & 255]
  const data = Buffer.allocUnsafe(bytes)
  const h = new Float32Array(count)
  const tile = layout % 3 === 0 ? 512 : 256,
    width = layout > 2 ? 1024 : 512
  // Periodic, octave-blended value noise with a unique seed for each site.
  const stone = new Float32Array(count)
  let state = seed
  for (const scale of [1024, 256, 64, 16, 4, 1]) {
    const size = side / scale,
      mask = size - 1
    const noise = new Float32Array(size * size)
    for (let i = 0; i < noise.length; i++) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0
      noise[i] = (state / 4294967296 - 0.5) * (6 + Math.log2(scale) * 2)
    }
    if (scale === 1) {
      for (let i = 0; i < count; i++) stone[i] += noise[i]
      break
    }
    for (let z = 0; z < side; z++) {
      let v = (z / scale) % 1
      v = v * v * (3 - 2 * v)
      const a = ((z / scale) | 0) * size,
        b = (a + size) % (size * size)
      for (let x = 0; x < side; x += scale) {
        const i = x / scale,
          j = (i + 1) & mask
        const l = noise[a + i] * (1 - v) + noise[b + i] * v,
          r = noise[a + j] * (1 - v) + noise[b + j] * v
        for (let k = 0; k < scale; k++) {
          const t = k / scale
          stone[z * side + x + k] += l + (r - l) * t * t * (3 - 2 * t)
        }
      }
    }
  }
  const radius = 480 + (id % 9) * 55
  for (let z = 0; z < side; z++) {
    const dz = z - side / 2
    for (let x = 0; x < side; x++) {
      const dx = x - side / 2,
        i = z * side + x,
        a = stone[i],
        f = stone[(i + 1977341) & (count - 1)]
      const u = (x + (width / 2) * (((z / tile) | 0) & 1)) % width,
        v = z % tile
      const edge = Math.min(u, width - u, v, tile - v)
      const r2 = dx * dx + dz * dz,
        seal = r2 < (radius + 36) ** 2
      let line = false,
        gap = edge - 5 - Math.abs(f) * 0.29
      if (seal) {
        const angle = Math.atan2(dz, dx),
          r = Math.sqrt(r2) / radius
        const petal = Math.cos(angle * petals + id * 0.21)
        line =
          Math.abs(r - 0.89) < 0.013 ||
          Math.abs(r - 0.82) < 0.006 ||
          Math.abs(r - 0.19) < 0.018 ||
          Math.abs(r - 0.49 - petal * 0.23) < 0.014 ||
          (r > 0.25 && r < 0.71 && petal > 0.988)
        gap = Math.abs(r - 1) * radius - 6 - Math.abs(f) * 0.13
      }
      const grout = Math.max(0, Math.min(1, (11 - gap) / 12))
      const flake = Math.max(0, Math.abs(a - f * 0.46) - 16) * 0.28
      const moss = Math.max(0, Math.min(1, (f - a * 0.45 - 8 + grout * 6) * 0.074))
      const tone = 108 + (id % 7) * 4 + a * 1.65 - 47 * grout - 6 * flake - moss * 24
      h[i] = a * 0.18 + f * 0.08 - grout * 8 - flake * 1.25 + (line ? 2 : 0)
      for (let k = 0; k < 3; k++)
        data[3 * i + k] = clamp(
          line
            ? rgb[k] * 0.8 + a + 27
            : tone + rgb[k] * 0.09 + (k === 1 ? 12 * moss : k === 2 ? -21 * moss : 0),
        )
      const offset = 3 * count + i * 4
      data[offset + 2] = clamp((line ? 62 : 141) + f * 1.7 + grout * 60 + moss * 34 + flake * 7)
      data[offset + 3] = clamp(246 - grout * 88 - flake * 12 + a * 0.6)
    }
  }
  for (let i = 0; i < count; i++) {
    const dx = h[i % side ? i - 1 : i + side - 1] - h[(i + 1) % side ? i + 1 : i - side + 1]
    const dz = h[(i + side) & (count - 1)] - h[(i - side) & (count - 1)]
    const s = 127 / Math.sqrt(4 + dx * dx + dz * dz),
      p = count * 3 + 4 * i
    data[p] = 128 + dx * s
    data[p + 1] = 128 + dz * s
  }
  const tmp = new URL(id + '.tmp', root)
  writeFileSync(tmp, data)
  renameSync(tmp, file(id))
  return digest(data)
}
if (!isMainThread) {
  const { parentPort } = await import('node:worker_threads')
  for (const id of workerData) parentPort.postMessage({ id, hash: bake(id) })
} else {
  mkdirSync(root, { recursive: true })
  const manifest = new URL('catalog.json', root)
  const previous = existsSync(manifest) ? JSON.parse(readFileSync(manifest)) : {}
  const hashes = previous.version === stamp ? previous.hashes : {}
  const all = plans.map((_, i) => i),
    verify = process.argv.includes('--verify')
  const missing = all.filter(
    (i) =>
      !hashes[i] ||
      statSync(file(i), { throwIfNoEntry: false })?.size !== bytes ||
      (verify && digest(readFileSync(file(i))) !== hashes[i]),
  )
  if (verify && missing.length)
    throw Error('Incomplete stonework. Rebuild with npm run install:hd -- --repair')
  if (process.argv.includes('--repair'))
    for (const i of all)
      if (!missing.includes(i) && digest(readFileSync(file(i))) !== hashes[i]) missing.push(i)
  const disk = statfsSync(root)
  if (disk.bavail * disk.bsize < missing.length * bytes + 256 * 1048576)
    throw Error('Allow 13 GB free on the game drive before installing HD materials.')
  const jobs = Math.min(4, availableParallelism(), missing.length)
  console.log(missing.length + ' courts to bake. Keep this terminal open.')
  let done = 0
  await Promise.all(
    Array.from(
      { length: jobs },
      (_, n) =>
        new Promise((ok, fail) => {
          const w = new Worker(fileURLToPath(import.meta.url), {
            workerData: missing.filter((_, i) => i % jobs === n),
          })
          w.on('message', ({ id, hash }) => {
            hashes[id] = hash
            const tmp = new URL('catalog.tmp', root)
            writeFileSync(tmp, JSON.stringify({ version: stamp, bytes, hashes }))
            renameSync(tmp, manifest)
            console.log(++done + '/' + missing.length, plans[id])
          })
          w.on('error', fail)
          w.on('exit', (code) => (code ? fail(Error('Bake worker exited ' + code)) : ok()))
        }),
    ),
  )
  console.log('Installed', all.length * bytes, 'bytes of unique RGB and relief maps')
}
