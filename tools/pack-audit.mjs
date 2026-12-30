import { openSync, readSync, closeSync, statSync, readFileSync, readdirSync, realpathSync } from 'node:fs'
import { join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { biomes } from '../public/game/biomes.js'
const root = fileURLToPath(new URL('../public/assets', import.meta.url))
const json = (f) => JSON.parse(readFileSync(f, 'utf8'))
const formats = {
  audio: /\.(ogg|flac|wav)$/i,
  prop: /\.glb$/i,
  motion: /\.glb$/i,
  surface: /\.(webp|ktx2|jpg|png)$/i,
}
export function checkFile(dir, file, kind) {
  assert(formats[kind]?.test(file), String(file))
  const path = resolve(dir, file)
  assert(!/[?#%\\]/.test(file) && realpathSync(path).startsWith(dir + sep), file)
  const size = statSync(path).size
  assert(size >= 12 && (kind === 'audio' || size <= 256 * 1048576), file)
  const read = (n, start = 0) => {
    const buf = Buffer.alloc(n),
      fd = openSync(path, 'r')
    try {
      assert.equal(readSync(fd, buf, 0, n, start), n, file)
    } finally {
      closeSync(fd)
    }
    return buf
  }
  const h = read(Math.min(80, size)),
    tag = h.toString('ascii', 0, 4)
  const ext = file.split('.').pop().toLowerCase()
  if (ext === 'glb') {
    assert(
      tag === 'glTF' &&
        h.readUInt32LE(4) === 2 &&
        h.readUInt32LE(8) === size &&
        h.toString('ascii', 16, 20) === 'JSON',
      file,
    )
    const n = h.readUInt32LE(12)
    assert(n <= size - 20 && n <= 16777216, file)
    const doc = JSON.parse(read(n, 20))
    assert(kind === 'prop' ? doc.meshes?.length : doc.animations?.length, file)
    for (const a of [...(doc.images || []), ...(doc.buffers || [])])
      assert(!a.uri, 'Embed all GLB dependencies')
  } else if (ext === 'ktx2') {
    assert(h.length === 80 && h.subarray(0, 12).toString('hex') === 'ab4b5458203230bb0d0a1a0a', file)
    const w = h.readUInt32LE(20),
      height = h.readUInt32LE(24),
      levels = h.readUInt32LE(40)
    assert(
      w &&
        height &&
        Math.max(w, height) <= 4096 &&
        levels >= 1 &&
        levels <= 13 &&
        Math.max(w, height) / 2 ** (levels - 1) <= 1024,
      file,
    )
    const index = read(levels * 24, 80)
    for (let i = 0; i < levels; i++) {
      const off = i * 24
      assert(
        index.readBigUInt64LE(off + 8) > 0 &&
          index.readBigUInt64LE(off) + index.readBigUInt64LE(off + 8) <= BigInt(size),
        file,
      )
    }
  } else
    assert(
      {
        ogg: tag === 'OggS',
        flac: tag === 'fLaC',
        wav: ['RIFF', 'RF64'].includes(tag) && h.toString('ascii', 8, 12) === 'WAVE',
        webp: tag === 'RIFF' && h.toString('ascii', 8, 12) === 'WEBP',
        jpg: h.readUInt16BE() === 65496,
        png: h.readUInt32BE() === 0x89504e47,
      }[ext],
      file,
    )
}
const states = ['exploration', 'combat', 'boss', 'phase2', 'weather']
const tracks = json(join(root, 'audio/manifest.json'))
for (const [key, file] of Object.entries(tracks)) {
  assert(states.includes(key))
  checkFile(join(root, 'audio'), file, 'audio')
}
const slots = Object.keys(json(join(root, 'manifest.json')).surfaces)
for (const file of json(join(root, 'custom/manifest.json'))) checkFile(join(root, 'custom'), file, 'prop')
const coords = (p) => Number.isFinite(p.x) && Number.isFinite(p.z)
for (const { id } of biomes) {
  const dir = join(root, 'packs', id),
    { entries } = json(join(dir, 'manifest.json'))
  assert(Array.isArray(entries))
  for (const e of entries) {
    assert(
      e.kind === 'audio' || (Number.isFinite(e.mib) && e.mib > 0 && e.mib <= 512),
      'Declare decoded MiB',
    )
    if (e.x != null || e.z != null || e.kind === 'prop') assert(coords(e) && (!e.radius || e.radius > 0))
    if (e.instances)
      assert(Array.isArray(e.instances) && e.instances.length <= 4096 && e.instances.every(coords))
    if (e.kind === 'surface') {
      assert(slots.includes(e.slot) && Object.keys(e.maps).length)
      for (const [k, f] of Object.entries(e.maps)) {
        assert(['map', 'normalMap', 'aoMap', 'roughnessMap'].includes(k))
        checkFile(dir, f, e.kind)
      }
    } else {
      if (e.kind === 'audio') assert(states.includes(e.slot))
      if (e.kind === 'motion') assert(typeof e.slot === 'string' && e.slot.length)
      checkFile(dir, e.file, e.kind)
    }
  }
  console.log(id, entries.length, 'entries')
}
let total = 0,
  packs = 0
for (const f of readdirSync(root, { recursive: true })) {
  const st = statSync(join(root, f))
  if (!st.isFile()) continue
  total += st.size
  if (f.startsWith('packs' + sep)) packs += st.size
}
console.log(
  (total / 1048576).toFixed(2),
  'MiB assets including',
  (packs / 1048576).toFixed(2),
  'MiB regional packs',
)
