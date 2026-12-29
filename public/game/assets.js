import * as T from 'three'
import { GLTFLoader } from '../vendor/loaders/GLTFLoader.js'
import { HDRLoader } from '../vendor/loaders/HDRLoader.js'
import { rng, clamp, lerp } from './core.js'
const url = (p) => new URL(p, new URL('assets/', document.baseURI)).href
export const issues = []
async function get(path, format = 'arrayBuffer') {
  const address = url(path)
  const r = await fetch(address, {
    signal: AbortSignal.timeout(address.startsWith(location.origin + '/') ? 90000 : 12000),
  })
  if (!r.ok) throw Error(path + ' (' + r.status + ')')
  return r[format]()
}
async function optional(path, load, fallback = null) {
  if (!path) return fallback
  try {
    return await load(path)
  } catch {
    issues.push(path)
    return fallback
  }
}
const decoder = new GLTFLoader()
async function model(path) {
  const a = await decoder.parseAsync(await get(path), new URL('.', url(path)).href)
  return a
}
function configure(t, color = false) {
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.anisotropy = 4
  if (color) t.colorSpace = T.SRGBColorSpace
  t.needsUpdate = true
  return t
}
async function texture(path, color) {
  const bytes = await get(path, 'blob')
  const bm = await createImageBitmap(bytes, {
    imageOrientation: 'flipY',
    resizeWidth: 1024,
    resizeQuality: 'high',
  })
  return configure(new T.Texture(bm), color)
}
// Seamless multi-octave height fields supply all missing PBR channels.
function synth(key) {
  const n = 512,
    rand = rng(key.length * 811 + key.charCodeAt(0)),
    field = new Float32Array(n * n)
  const arrays = Array.from({ length: 4 }, () => new Uint8Array(n * n * 4))
  for (let grid = 4; grid <= n; grid *= 2) {
    const f = Float32Array.from({ length: grid * grid }, rand)
    const val = (x, y) => f[(x % grid) + grid * (y % grid)]
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const u = (x * grid) / n,
          v = (y * grid) / n,
          i = Math.floor(u),
          j = Math.floor(v)
        field[x + n * y] +=
          lerp(
            lerp(val(i, j), val(i + 1, j), u - i),
            lerp(val(i, j + 1), val(i + 1, j + 1), u - i),
            v - j,
          ) *
          0.42 *
          (4 / grid) ** 0.62
      }
  }
  const c = key === 'wood' ? [128, 84, 50] : key === 'mud' ? [81, 73, 53] : [143, 141, 137]
  const h = (x, y) => field[(x & (n - 1)) + n * (y & (n - 1))]
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const k = i + j * n
      if (key === 'wood') field[k] += 0.082 * Math.sin(j * 0.81 + field[k] * 22) + 0.055 * rand()
      if (key === 'paving' || key === 'stone') {
        const v = j % 32,
          u = (i + 24 * (j >> 5)) % 64
        field[k] += 0.21 * Math.min(1, Math.min(v, u, 32 - v, 64 - u) * 0.42)
      }
    }
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const f = h(i, j),
        k = (i + n * j) * 4,
        g = 0.34 + f * 0.88 + 0.15 * rand(),
        r = clamp(64 + f * 99, 48, 210),
        ao = clamp(104 + f * 230, 104, 255)
      const dx = (h(i - 1, j) - h(i + 1, j)) * 380,
        dy = (h(i, j + 1) - h(i, j - 1)) * 380
      arrays[0].set([...c.map((t) => clamp(t * g, 0, 255)), 255], k)
      arrays[1].set([clamp(128 + dx, 0, 255), clamp(128 + dy, 0, 255), 247, 255], k)
      arrays[2].set([r, r, r, 255], k)
      arrays[3].set([ao, ao, ao, 255], k)
    }
  return arrays.map((data, i) => {
    let t = new T.DataTexture(data, n, n)
    t.generateMipmaps = true
    t.minFilter = T.LinearMipmapLinearFilter
    return configure(t, !i)
  })
}
async function surface(key, info) {
  const maps = await Promise.all(
    ['albedo', 'normal', 'roughness', 'ao'].map((s, i) => optional(info[s], (p) => texture(p, i === 0))),
  )
  const fallback = maps.every(Boolean) ? null : synth(key)
  return maps.map((m, i) => m || fallback[i])
}
export async function loadAssets(progress) {
  const manifest = await get('manifest.json', 'json')
  let finished = 0
  const jobs = []
  const assets = { manifest, props: {}, rigs: {}, motions: {}, maps: {} }
  const queue = (fn) =>
    jobs.push(async () => {
      await fn()
      progress(++finished / jobs.length)
    })
  for (const k of ['routes', 'legend', 'orun'])
    queue(
      async () =>
        (assets[k] = await get(
          'world/' + k + (k === 'orun' ? '.dat' : '.json'),
          k === 'orun' ? 'arrayBuffer' : 'json',
        )),
    )
  for (const [key, m] of Object.entries(manifest.props))
    queue(async () => {
      const gltf = await optional(m.file, model)
      if (!gltf) return
      const group = gltf.scene
      group.updateMatrixWorld(true)
      const parts = []
      group.traverse((obj) => {
        if (obj.isMesh) {
          const mat = obj.material
          if (mat.alphaTest) {
            mat.side = T.DoubleSide
            mat.transparent = false
          }
          parts.push({ geo: obj.geometry, mat, transform: obj.matrixWorld.clone() })
        }
      })
      assets.props[key] = { parts, scale: m.scale || 1, surface: m.surface }
    })
  for (const key of new Set([
    ...Object.keys(manifest.surfaces),
    'stone',
    'wood',
    'paving',
    'mud',
    'cliff',
    'leather',
  ]))
    queue(async () => (assets.maps[key] = await surface(key, manifest.surfaces[key] || {})))
  for (const [key, info] of Object.entries(manifest.characters))
    queue(async () => {
      const fallback = 'models/' + key + '.glb'
      const original = await model(fallback)
      const custom = info.file !== fallback ? await optional(info.file, model) : null
      let hand = false
      custom?.scene.traverse((o) => {
        if (o.isBone && /(righthand|handr)$/.test(o.name.toLowerCase().replace(/[^a-z]/g, ''))) hand = true
      })
      const hasSkeleton = hand && custom?.scene.getObjectByProperty('isSkinnedMesh', true)
      if (custom && !hasSkeleton) issues.push(info.file)
      assets.rigs[key] = {
        source: hasSkeleton ? custom : original,
        base: original,
        info: hasSkeleton ? info : { profile: 'orun' },
      }
    })
  for (const [key, entry] of Object.entries(manifest.motions || {}))
    queue(async () => {
      const a = await optional(entry.file, model)
      const clip = a?.animations.find((c) => c.name === entry.clip) || a?.animations[0]
      if (clip) assets.motions[key] = { clip, scene: a.scene }
    })
  queue(async () => {
    assets.sky = await optional(manifest.sky, async (path) => {
      const d = new HDRLoader().parse(await get(path))
      return new T.DataTexture(d.data, d.width, d.height, T.RGBAFormat, d.type)
    })
    if (!assets.sky) {
      const data = new Uint8Array(512 * 256 * 4)
      for (let i = 0; i < 512 * 256; i++) {
        const l = 45 + (i >> 9) * 0.51 + Math.random() * 14
        data.set([l * 0.66, l * 0.82, l, 255], i * 4)
      }
      assets.sky = new T.DataTexture(data, 512, 256)
    }
    Object.assign(assets.sky, {
      mapping: T.EquirectangularReflectionMapping,
      flipY: true,
      minFilter: T.LinearFilter,
      magFilter: T.LinearFilter,
      needsUpdate: true,
    })
  })
  let index = 0
  await Promise.all(
    Array.from({ length: 6 }, async () => {
      while (index < jobs.length) await jobs[index++]()
    }),
  )
  return assets
}
// World-aligned wet patches span tile seams and flatten normal ripples in pooled water.
export function surfaces(a) {
  // Optional prop material overrides and channel completion for textured glTF.
  for (const prop of Object.values(a.props)) {
    for (const part of prop.parts) {
      const maps = a.maps[prop.surface] || a.maps.stone
      const m = part.mat
      if (!part.geo.attributes.uv) continue
      for (const [i, k] of ['map', 'normalMap', 'roughnessMap', 'aoMap'].entries()) {
        if (prop.surface || !m[k]) m[k] = maps[i]
      }
      m.needsUpdate = true
    }
  }
  const wet = { value: 1 },
    cache = new Map()
  function mat(key, tint = 0xffffff, metal = 0.08, glow = 0) {
    let id = [key, tint, metal, glow].join()
    if (cache.has(id)) return cache.get(id)
    const [map, normalMap, roughnessMap, aoMap] = a.maps[key]
    const m = new T.MeshStandardMaterial({
      color: tint,
      map,
      normalMap,
      normalScale: new T.Vector2(0.68, 0.68),
      roughnessMap,
      roughness: 0.96,
      aoMap,
      aoMapIntensity: 0.65,
      metalness: metal,
      side: T.DoubleSide,
    })
    if (glow) {
      m.emissive.set(tint)
      m.emissiveIntensity = glow
    }
    if (['paving', 'stone', 'wood', 'mud'].includes(key)) {
      m.onBeforeCompile = (s) => {
        s.uniforms.wet = wet
        s.vertexShader =
          'varying vec3 groundP;\n' +
          s.vertexShader.replace(
            '#include <project_vertex>',
            `
     vec4 wp=vec4(transformed,1.);
     #ifdef USE_INSTANCING
       wp=instanceMatrix*wp;
     #endif
     groundP=(modelMatrix*wp).xyz;
     #include <project_vertex>`,
          )
        s.fragmentShader =
          'uniform float wet; varying vec3 groundP;\n' +
          s.fragmentShader
            .replace(
              '#include <roughnessmap_fragment>',
              `
      #include <roughnessmap_fragment>
      vec2 q=groundP.xz;
      float pool=smoothstep(.37,.61,texture2D(roughnessMap,q*.09).g*.64+.15*sin(q.x*.9+sin(q.y*1.45))+.24)*abs(normalize(cross(dFdx(groundP),dFdy(groundP))).y);
      diffuseColor.rgb*=1.-.35*pool;
      roughnessFactor=mix(clamp(roughnessFactor/wet,.285,.83),clamp(.17/wet,.10,.25),pool);`,
            )
            .replace(
              '#include <normal_fragment_maps>',
              `
      vec3 baseN=normal;
      #include <normal_fragment_maps>
      normal=normalize(mix(normal,baseN,.84*pool));`,
            )
      }
    }
    cache.set(id, m)
    return m
  }
  return {
    mat,
    setWet(v) {
      wet.value = [0.68, 1, 1.57][v]
      for (const m of cache.values()) m.envMapIntensity = [0.64, 1, 1.65][v]
    },
    wet,
  }
}
