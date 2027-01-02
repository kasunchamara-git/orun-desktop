import { addDistanceMeshes } from './distance.js'
import { unpack } from './footwork.js'
import { fallbackRoles } from './cast.js'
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
import { DRACOLoader } from '../vendor/loaders/DRACOLoader.js'
import { KTX2Loader } from '../vendor/loaders/KTX2Loader.js'
import { MeshoptDecoder } from '../vendor/libs/meshopt_decoder.module.js'
const draco = new DRACOLoader().setDecoderPath('./vendor/libs/draco/gltf/').setWorkerLimit(2)
const basis = new KTX2Loader().setTranscoderPath('./vendor/libs/basis/').setWorkerLimit(2)
export const decoder = new GLTFLoader().setDRACOLoader(draco).setMeshoptDecoder(MeshoptDecoder)
export function initCodecs(renderer) {
  basis.detectSupport(renderer)
  decoder.setKTX2Loader(basis)
}
export function closeCodecs() {
  draco.dispose()
  basis.dispose()
}
export const rainTime = { value: 0 },
  rainForce = { value: 1 }
let limit = 2048
export function setCap(n) {
  limit = n
}
export function disposeMaps(t) {
  t.dispose()
  t.image?.close?.()
}
export async function decodeMap(bytes, color, ktx, cap = limit, flip = true) {
  if (ktx) {
    const tex = await new Promise((ok, bad) => basis.parse(bytes, ok, bad))
    while (Math.max(tex.image.width, tex.image.height) > cap && tex.mipmaps.length > 1) {
      tex.mipmaps.shift()
      tex.image = { width: tex.mipmaps[0].width, height: tex.mipmaps[0].height }
    }
    if (Math.max(tex.image.width, tex.image.height) > cap) {
      tex.dispose()
      throw Error('KTX2 needs mip levels')
    }
    return configure(tex, color)
  }
  let bm = await createImageBitmap(bytes, { imageOrientation: flip ? 'flipY' : 'none' })
  const ratio = cap / Math.max(bm.width, bm.height)
  if (ratio < 1) {
    const resized = await createImageBitmap(bm, {
      resizeWidth: Math.max(1, Math.round(bm.width * ratio)),
      resizeHeight: Math.max(1, Math.round(bm.height * ratio)),
      resizeQuality: 'high',
    })
    bm.close()
    bm = resized
  }
  return configure(new T.Texture(bm), color)
}
export function release(root) {
  const resources = new Set(),
    maps = new Set()
  root.traverse((o) => {
    if (o.geometry) resources.add(o.geometry)
    if (o.skeleton) resources.add(o.skeleton)
    if (o.isInstancedMesh) resources.add(o)
    for (const m of [].concat(o.material || [])) {
      resources.add(m)
      for (const t of Object.values(m)) if (t?.isTexture) maps.add(t)
    }
  })
  root.removeFromParent()
  resources.forEach((r) => r.dispose())
  maps.forEach(disposeMaps)
}
const disposeRig = ({ scene }) => release(scene)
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
  const ktx = /\.ktx2$/i.test(path)
  return decodeMap(await get(path, ktx ? 'arrayBuffer' : 'blob'), color, ktx)
}
// Seamless multi-octave height fields supply all missing PBR channels.
function synth(key) {
  const n = 1024,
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
          lerp(lerp(val(i, j), val(i + 1, j), u - i), lerp(val(i, j + 1), val(i + 1, j + 1), u - i), v - j) *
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
  const jobs = [],
    later = []
  const assets = { manifest, props: {}, rigs: {}, motions: {}, maps: {} }
  const queue = (fn, delay = false) =>
    (delay ? later : jobs).push(async () => {
      await fn()
      if (!delay) progress(++finished / jobs.length)
    })
  queue(async () => {
    assets.extra = unpack(await get('footwork.json', 'json'))
  })
  queue(async () => {
    assets.courts = await get('courts.json', 'json')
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
      const alpha = await optional(m.mask, async (path) =>
        decodeMap(await get(path, 'blob'), false, false, limit, false),
      )
      if (alpha) alpha.flipY = false
      const group = gltf.scene
      group.updateMatrixWorld(true)
      const parts = []
      group.traverse((obj) => {
        if (obj.isMesh) {
          const mat = obj.material
          if (mat.alphaTest || (mat.transparent && alpha)) {
            if (alpha) {
              mat.alphaMap = alpha
              mat.alphaTest = 0.39
              mat.roughness = 1
              mat.color.multiplyScalar(0.91)
              mat.depthWrite = true
              mat.alphaToCoverage = false
              mat.onBeforeCompile = (shader) => {
                shader.uniforms.gust = rainTime
                shader.fragmentShader =
                  'varying vec3 foliageTone;\n' +
                  shader.fragmentShader.replace(
                    '#include <map_fragment>',
                    '#include <map_fragment>\n diffuseColor.rgb *= foliageTone;',
                  )
                shader.vertexShader =
                  'uniform float gust; varying vec3 foliageTone;\n' +
                  shader.vertexShader.replace(
                    '#include <begin_vertex>',
                    `
                #include <begin_vertex>
                #ifdef USE_INSTANCING
                vec2 patchPos=instanceMatrix[3].xz;
                float tint=fract(sin(dot(patchPos,vec2(4.22,1.13)))*402.1);
                float rust=smoothstep(2360.,2560.,patchPos.y)*(1.-smoothstep(3480.,3730.,patchPos.y));
                foliageTone=mix(vec3(.69,.81,.6),vec3(3.65,.17+.56*tint,.14),rust);
                foliageTone=mix(foliageTone,vec3(1.48,1.52,2.18),1.-smoothstep(-4200.,-3600.,patchPos.y));
                foliageTone*=.74+.36*tint;
                float lean = smoothstep(0.,1.,max(position.y,0.)* ${key === 'elder' ? '.07' : key === 'willow' ? '.42' : key === 'hemlock' ? '.11' : '5.'});
                transformed.x+=lean*(.018*sin(1.75*gust+dot(patchPos,vec2(.5,.27)))+.009*sin(3.5*gust+position.y*4.));
                #endif`,
                  )
              }
              mat.customProgramCacheKey = () => 'leaf-' + key
            }
            mat.side = T.DoubleSide
            mat.transparent = false
          }
          const range = {
            elder: 48,
            willow: 39,
            lichen: 34,
            bracken: 24,
            sedge: 21,
            stump: 35,
            bluff: 85,
            tangle: 27,
            fallen: 45,
            shale: 106,
            gravel: 20,
            runner: 24,
            nettle: 25,
            hemlock: 62,
            crag: 82,
            roots: 30,
            mossRock: 49,
            tussock: 24,
            oakCask: 22,
            teaChest: 22,
            pail: 19,
            splinters: 15,
            sherd: 20,
          }[key]
          if (range) obj.geometry.userData.range = range
          parts.push({ geo: obj.geometry, mat, transform: obj.matrixWorld.clone() })
        }
      })
      if (m.lod) await optional(m.lod, async (path) => addDistanceMeshes(parts, await get(path), m.near))
      assets.props[key] = { parts, scale: m.scale || 1, surface: m.surface }
    }, !['elder', 'willow', 'lichen', 'bracken', 'bluff', 'fern', 'idol', 'cliff', 'crag', 'pine', 'tree', 'shale', 'hemlock', 'mossRock', 'roots', 'tussock'].includes(key))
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
  // Priority requests (encounters and Wardrobe) share pending work with the
  // background pass. Alias roles take the stock base, never a boss override.
  const cast = {
    ...manifest.characters,
    ...Object.fromEntries(Object.keys(fallbackRoles).map((k) => [k, manifest.characters[k] || {}])),
  }
  const pending = new Map()
  let closing = false
  const originals = new Map()
  const owned = new Set()
  function retain(gltf) {
    if (!gltf) return
    if (closing) disposeRig(gltf)
    else owned.add(gltf)
  }
  async function fetchRig(key) {
    const info = cast[key]
    const stock = fallbackRoles[key] || key
    const fallback = 'models/' + stock + '.glb'
    if (!originals.has(stock))
      originals.set(
        stock,
        model(fallback).then((a) => {
          retain(a)
          return a
        }),
      )
    const [original, custom] = await Promise.all([
      originals.get(stock),
      info.file !== fallback ? optional(info.file, model) : null,
    ])
    if (closing) {
      if (custom) disposeRig(custom)
      return
    }
    let hand = false
    custom?.scene.traverse((o) => {
      if (o.isBone && /(righthand|handr)$/.test(o.name.toLowerCase().replace(/[^a-z]/g, ''))) hand = true
    })
    const fitted = hand && custom.scene.getObjectByProperty('isSkinnedMesh', true)
    if (custom && !fitted) {
      issues.push(info.file)
      disposeRig(custom)
    } else retain(custom)
    return (assets.rigs[key] = {
      source: fitted ? custom : original,
      base: original,
      info: fitted ? info : { profile: 'orun', file: fallback },
    })
  }
  assets.ensureRig = (key) => {
    if (closing || !cast[key]) return Promise.resolve(null)
    if (!pending.has(key)) pending.set(key, fetchRig(key))
    return pending.get(key)
  }
  assets.closeCast = () => {
    closing = true
    owned.forEach(disposeRig)
    owned.clear()
    pending.clear()
    originals.clear()
  }
  for (const key of Object.keys(cast))
    queue(() => assets.ensureRig(key), !['Kesara', 'Tavi', 'Vey'].includes(key))
  for (const [key, entry] of Object.entries(manifest.motions || {}))
    queue(async () => {
      const a = await optional(entry.file, model)
      const clip = a?.animations.find((c) => c.name === entry.clip) || a?.animations[0]
      if (clip) assets.motions[key] = { clip, scene: a.scene }
    }, true)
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
  assets.finish = async () => {
    for (const job of later) await job()
  }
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
        if (prop.surface || (!m.map && !m[k])) m[k] = maps[i]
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
    if (key === 'mud') {
      m.metalness = 0

      m.roughness = 0.92
    }
    if (['paving', 'stone', 'wood', 'gate', 'earth', 'mud', 'ruin', 'lime', 'ceramic'].includes(key)) {
      m.customProgramCacheKey = () => 'wet-' + key
      if (key === 'paving') m.normalScale.setScalar(1.02)
      m.onBeforeCompile = (s) => {
        s.uniforms.silt = { value: a.maps.earth?.[0] || a.maps.mud[0] }
        s.uniforms.wet = wet
        if (key === 'earth') {
          s.uniforms.mulch = { value: a.maps.litter[0] }
          s.uniforms.scree = { value: a.maps.paving[0] }
          s.uniforms.screeNormal = { value: a.maps.paving[1] }
        }
        s.uniforms.clock = rainTime
        s.uniforms.rainForce = rainForce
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
          (key === 'earth' ? 'uniform sampler2D scree,screeNormal,mulch;\n' : '') +
          'uniform sampler2D silt; uniform float wet,clock,rainForce; varying vec3 groundP;\n' +
          s.fragmentShader
            .replace(
              '#include <roughnessmap_fragment>',
              `
      #include <roughnessmap_fragment>
      vec2 q=groundP.xz;
      vec3 faceN=normalize(cross(dFdx(groundP),dFdy(groundP)));
      float horizontal=smoothstep(.69,.98,abs(faceN.y));
      vec2 plane=vec2(mix(groundP.x,groundP.z,abs(faceN.x)),groundP.y);
      vec3 stain=texture2D(silt,mix(plane*.34,q*.21,horizontal)).rgb;
      float variation=texture2D(silt,q*.048+groundP.y*.057).r;
      float p=variation*.56+stain.g*.47;
      diffuseColor.rgb*=mix(.58,1.13,smoothstep(.025,.225,p));
      ${
        key === 'paving'
          ? `
      float debris=clamp(smoothstep(.14,.28,p)+.16*(1.-smoothstep(.05,.21,p)),0.,.96);
      diffuseColor.rgb=mix(diffuseColor.rgb,stain*.56,debris);
      `
          : ''
      }
      ${
        key === 'earth'
          ? `
      // Uneven exposed flagstones in the ruts, leaf mould below the roots.
      vec2 cobbleUv=q*.255+vec2(.02,.014)*stain.rg;
      float roadDist=abs(q.x+.17*sin(q.y*1.2)+.16*sin(q.y*.58));
      float pass=1.-smoothstep(28.,36.,abs(q.y-4690.));
      float track=(1.-smoothstep(.72,2.53,roadDist))*pass;
      float patchStone=smoothstep(.085,.185,track*.179+.09*variation-p*.18+stain.r*.14);
      float moss=smoothstep(1.85,4.43,roadDist)*smoothstep(.055,.15,variation);
      diffuseColor.rgb=mix(diffuseColor.rgb*mix(vec3(1.13,1.06,.94),vec3(.51,1.11,.49),moss),texture2D(scree,cobbleUv).rgb*.64,patchStone);
      `
          : ''
      }
      ${
        key === 'earth'
          ? `
      vec2 dirt=q*.39+vec2(.031,.09)*stain.rb;
      float verge=smoothstep(.078,.21,p+.036*(sin(q.x*.67+q.y*.51)+sin(q.y*.95))-.064*track);
      diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(mulch,dirt).rgb*vec3(.62,.79,.56),verge*horizontal*.94);`
          : ''
      }
      float canopy=smoothstep(.04,.18,texture2D(silt,q*.073+groundP.y*.031+clock*.00067).g);
      diffuseColor.rgb*=mix(.64,1.18,canopy);
      // Combine wind-broken puddle banks at three scales. Sinusoidal stripes
      // are particularly noticeable when looking along a sloped courtyard.
      vec2 rivulet=texture2D(silt,q*.088).rg;
      vec2 drift=q+vec2(11.1,-7.4)*rivulet+stain.gr*1.47;
      float basin=texture2D(roughnessMap,drift*.067).g;
      float ruts=texture2D(silt,drift*.21).g;
      float mask=.36+.42*(basin-.5)+.15*sin(drift.y*.71+.97*sin(drift.x))
          +.093*sin(drift.x*1.13-drift.y*.31)-ruts*.46-variation*.31;
      float pool=smoothstep(.405,.515,mask+stain.g*.22)*horizontal;
      pool*=smoothstep(.90,.986,abs(faceN.y));
      float frost=(1.-smoothstep(25.,83.,distance(groundP.xz,vec2(194.,-4202.))))*smoothstep(.42,.86,faceN.y)*smoothstep(.05,.2,p+.075);
      pool*=1.-frost;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.58,.69,.76)*(.53+p*1.72),frost);
      diffuseColor.rgb*=1.-.56*pool;
      roughnessFactor=mix(clamp(roughnessFactor/wet,.275,.9),clamp(.15/wet,.10,.25),pool);`,
            )
            .replace(
              '#include <normal_fragment_maps>',
              `
      vec3 baseN=normal;
      #include <normal_fragment_maps>
      ${
        key === 'earth'
          ? `vec3 relief=texture2D(screeNormal,cobbleUv).xyz*2.-1.;
      normal=normalize(mix(normal,mat3(viewMatrix)*normalize(vec3(relief.x,relief.z,-relief.y)),patchStone));`
          : ''
      }
      vec2 cell=q*2.7;
vec2 radial=fract(cell)-.5;
float phase=fract(clock*1.72+fract(sin(dot(floor(cell),vec2(42.1,19.7)))*431.));
float radius=length(radial);
float ripple=sin(85.*(radius-phase*.52))*exp(-19.*abs(radius-phase*.52))*(1.-phase);
normal=normalize(mix(normal,baseN,.71*pool)+mat3(viewMatrix)*vec3(radial.x,0.,radial.y)*ripple*.6*pool*rainForce*wet);`,
            )
      }
    }
    cache.set(id, m)
    return m
  }
  return {
    mat,
    // Reuse texture objects so shared materials and fallback robes stay bound.
    async resize(cap) {
      const generation = (this.generation = (this.generation || 0) + 1)
      for (const [key, info] of Object.entries(a.manifest.surfaces)) {
        for (const [i, k] of ['albedo', 'normal', 'roughness', 'ao'].entries()) {
          if (generation !== this.generation) return
          if (!info[k] || !a.maps[key][i].image?.close) continue
          const t = await optional(info[k], (f) => texture(f, i === 0))
          if (!t) continue
          if (generation !== this.generation) {
            disposeMaps(t)
            return
          }
          const old = a.maps[key][i]
          old.dispose()
          old.image.close()
          old.image = t.image
          old.needsUpdate = true
        }
      }
    },
    override(key, maps = {}) {
      const original = a.maps[key]
      for (const [id, m] of cache)
        if (id.startsWith(key + ',')) {
          for (const [i, k] of ['map', 'normalMap', 'roughnessMap', 'aoMap'].entries())
            m[k] = maps[k] || original[i]
          m.needsUpdate = true
        }
    },
    setWet(v) {
      wet.value = [0.68, 1, 1.57][v]
      for (const m of cache.values()) m.envMapIntensity = [0.64, 1, 1.65][v]
    },
    wet,
  }
}
