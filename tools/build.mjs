import { openSync, readSync, closeSync } from 'node:fs'
import './pack-audit.mjs'
// The source tree is directly deployable. Validate runtime dependencies without a bundler.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join, resolve, dirname, relative, sep } from 'node:path'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
const root = fileURLToPath(new URL('../public/', import.meta.url))
const assets = join(root, 'assets')
const load = (p) => readFileSync(p, 'utf8')
const json = (p) => JSON.parse(load(p))
const checked = new Set()
const primitives = new Map()
function verify(file, base = root) {
  if (/^data:/i.test(file)) return
  if (/^https:\/\//.test(file)) {
    console.warn('Remote extension will be checked at runtime', file)
    return
  }
  const p = resolve(base, decodeURIComponent(file))
  if (checked.has(p)) return p
  const local = relative(root, p)
  assert.ok(!local.startsWith('..') && existsSync(p) && statSync(p).size > 0, 'Missing file ' + local)
  let dir = root
  for (const piece of local.split(sep)) {
    assert.ok(readdirSync(dir).includes(piece), 'Check filename case ' + local)
    dir = join(dir, piece)
  }
  checked.add(p)
  if (p.endsWith('.js')) {
    execFileSync(process.execPath, ['--check', p])
    const src = load(p)
    for (const [, path] of src.matchAll(/\bfrom\s*["'](three|\.{1,2}\/[^"']+\.js)["']/g)) {
      verify(path === 'three' ? 'vendor/three.module.min.js' : path, path === 'three' ? root : dirname(p))
    }
    if (local.startsWith('game')) assert.doesNotMatch(src, /BoxGeometry|BoxBufferGeometry|TODO|FIXME/)
  }
  if (p.endsWith('.glb') || p.endsWith('.gltf')) {
    let g
    if (p.endsWith('.gltf')) g = json(p)
    else {
      const fd = openSync(p, 'r')
      try {
        const h = Buffer.alloc(20)
        readSync(fd, h, 0, 20, 0)
        assert.equal(h.toString('ascii', 0, 4), 'glTF')
        assert.equal(h.readUInt32LE(4), 2)
        assert.equal(h.readUInt32LE(8), statSync(p).size)
        const n = h.readUInt32LE(12)
        assert(n <= 16777216)
        const meta = Buffer.alloc(n)
        readSync(fd, meta, 0, n, 20)
        g = JSON.parse(meta)
      } finally {
        closeSync(fd)
      }
    }
    primitives.set(
      p,
      g.meshes?.flatMap((mesh) => mesh.primitives.map((prim) => g.accessors[prim.attributes.POSITION].count)),
    )
    for (const entry of [...(g.buffers || []), ...(g.images || [])])
      if (entry.uri) verify(entry.uri, dirname(p))
    if (dirname(p) === join(assets, 'models', 'cast')) {
      const joints = g.skins[0].joints.map((i) => g.nodes[i].name)
      assert.equal(joints.length, 65, local)
      assert.ok(joints.includes('hand_l') && joints.includes('hand_r'), local)
      assert.ok(g.extensionsRequired?.includes('EXT_meshopt_compression'), local)
      assert.ok(
        g.images.every((im) => Number.isInteger(im.bufferView)),
        local,
      )
      for (const mesh of g.meshes)
        for (const prim of mesh.primitives) {
          const a = prim.attributes
          const count = g.accessors[a.POSITION].count
          for (const key of ['JOINTS_0', 'WEIGHTS_0', 'NORMAL', 'TEXCOORD_0'])
            assert.equal(g.accessors[a[key]]?.count, count, local + ' ' + key)
        }
    }
    if (p === join(assets, 'models', 'Kesara.glb')) {
      assert.equal(g.animations.length, 29)
      assert.ok(g.nodes.find((n) => n.name === 'hand_r'))
    }
  }
  return p
}
const html = load(verify('index.html'))
for (const [, ref] of html.matchAll(/(?:src|href)="([^"]+)"/g)) verify(ref)
for (const [, ref] of load(verify('style.css')).matchAll(/url\(["']?([^'")]+)/g)) verify(ref)
const m = json(verify('manifest.json', assets))
const clips = json(verify('footwork.json', assets))
assert.equal(new Set(clips.map(([name]) => name)).size, 12)
for (const [name, tracks] of clips) {
  assert.ok(tracks.length, name)
  for (const [joint, n, bytes] of tracks)
    assert.ok(
      joint && [3, 4].includes(n) && bytes && Buffer.from(bytes, 'base64').length % (2 * n + 2) === 0,
      name,
    )
}
verify('courts.json', assets)
const catalog = join(assets, 'stonework/catalog.json')
if (existsSync(catalog)) {
  const { hashes } = json(catalog)
  assert.equal(Object.keys(hashes).length, 100)
  for (let i = 0; i < 100; i++) {
    assert.match(hashes[i], /^[0-9a-f]{64}$/)
    assert.equal(statSync(verify('stonework/' + i + '.stone', assets)).size, 4096 * 4096 * 7)
  }
}
verify(m.sky, assets)
for (const file of [
  'audio/storm.ogg',
  'audio/tide.ogg',
  'world/legend.json',
  'world/orun.dat',
  'world/routes.json',
  'notices/credits.txt',
  'notices/cast.txt',
  'notices/three.txt',
])
  verify(file, assets)
for (const item of Object.values(m.props)) {
  if (item.mask) verify(item.mask, assets)
  if (!item.lod) continue
  assert(Number.isFinite(item.near) && item.near > 0)
  const data = readFileSync(verify(item.lod, assets))
  let offset = 0
  for (const vertices of primitives.get(verify(item.file, assets))) {
    const n = data.readUInt16LE(offset)
    assert(n && n % 3 === 0, item.lod)
    offset += 2
    for (let i = 0; i < n; i++, offset += 2) assert(data.readUInt16LE(offset) < vertices, item.lod)
  }
  assert.equal(offset, data.length, item.lod)
}
for (const item of Object.values(m.surfaces))
  for (const ref of Object.values(item)) if (ref) verify(ref, assets)
for (const item of Object.values({ ...m.props, ...m.characters, ...m.motions })) verify(item.file, assets)
for (const name of ['Kesara', 'Nila', 'Vey', 'Sova', 'Thorn', 'Storm', 'Rahu', 'Tavi']) {
  assert.ok(m.characters[name], name)
  verify('models/' + name + '.glb', assets)
}
for (const item of m.placements)
  assert.ok(m.props[item.prop] && Number.isFinite(item.x) && Number.isFinite(item.z))
const r = json(join(assets, 'world', 'routes.json'))
for (const [key, n] of Object.entries({ foes: 60, shrines: 30, relics: 20, sites: 100, contacts: 10 }))
  assert.equal(r[key].length, n)
assert.equal(statSync(join(assets, 'world', 'orun.dat')).size, 2501 * 2501 * 3)
for (const f of readdirSync(join(root, 'game'))) verify('game/' + f)
const tree = readdirSync(root, { recursive: true })
  .map((f) => join(root, f))
  .filter((f) => statSync(f).isFile())
const sizes = tree.map((f) => statSync(f).size)
const largest = tree[sizes.indexOf(Math.max(...sizes))]
console.log(checked.size + ' local dependencies verified. Static build ready in public.')
console.log(
  tree.length +
    ' files, ' +
    (sizes.reduce((a, b) => a + b) / 1048576).toFixed(1) +
    ' MiB total. Largest file is ' +
    relative(root, largest) +
    ' at ' +
    (statSync(largest).size / 1048576).toFixed(1) +
    ' MiB.',
)
