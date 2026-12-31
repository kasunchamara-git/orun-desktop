import * as T from 'three'
import { dist } from './core.js'

export class Stonework {
  constructor(game) {
    this.game = game
  }
  update(p, cap) {
    const g = this.game,
      sites = g.j.locations
    let id = -1,
      range = 126
    for (let i = 0; i < sites.length; i++) {
      if (!g.assets.courts?.hashes?.[i]) continue
      const d = dist(p, sites[i])
      if (d < range) {
        id = i
        range = d
      }
    }
    const key = id + ':' + cap
    if (this.key !== key) {
      this.clear()
      this.key = key
      if (id < 0) return
      const worker = (this.worker = new Worker(new URL('./stone-worker.js', import.meta.url)))
      worker.onmessage = ({ data }) => {
        worker.terminate()
        if (this.key !== key || data.error) return
        this.worker = null
        this.mount(data, cap, sites[id])
      }
      worker.onerror = () => worker.terminate()
      worker.postMessage({ id, cap })
    }
    if (this.material) for (const t of g.world.tiles.values()) t.pavement.material[0] = this.material
  }
  mount(data, cap, site) {
    const texture = (pixels, color) => {
      const t = new T.DataTexture(pixels, cap, cap)
      if (color) t.colorSpace = T.SRGBColorSpace
      t.wrapS = t.wrapT = T.RepeatWrapping
      t.minFilter = T.LinearMipmapLinearFilter
      t.magFilter = T.LinearFilter
      t.generateMipmaps = true
      t.anisotropy = 4
      t.repeat.set(3.6 / 16, 3.6 / 16)
      t.offset.set(0.5 - site.x / 16, 0.5 - site.z / 16)
      t.needsUpdate = true
      return t
    }
    const map = texture(data.color, true),
      relief = texture(data.detail, false)
    const base = this.game.world.m.paving
    const m = (this.material = base.clone())
    m.map = map
    m.normalMap = m.roughnessMap = m.aoMap = relief
    m.onBeforeCompile = (s) => {
      base.onBeforeCompile(s)
      // RGB channels encode tangent XY and roughness. Alpha carries occlusion.
      s.fragmentShader = s.fragmentShader
        .replace(
          '#include <roughnessmap_fragment>',
          T.ShaderChunk.roughnessmap_fragment.replace('texelRoughness.g', 'texelRoughness.b'),
        )
        .replace('roughnessMap,q*.09).g', 'roughnessMap,q*.09).b')
        .replace(
          '#include <aomap_fragment>',
          T.ShaderChunk.aomap_fragment.replace('vAoMapUv ).r', 'vAoMapUv ).a'),
        )
        .replace(
          '#include <normal_fragment_maps>',
          T.ShaderChunk.normal_fragment_maps.replace(
            'mapN.xy *= normalScale;',
            'mapN.z=sqrt(max(.001,1.-dot(mapN.xy,mapN.xy))); mapN.xy *= normalScale;',
          ),
        )
    }
    m.customProgramCacheKey = () => 'orun-paving-1'
    this.cap = cap
  }
  clear() {
    this.worker?.terminate()
    this.worker = null
    if (this.material) {
      for (const t of this.game.world.tiles.values()) t.pavement.material[0] = this.game.world.m.paving
      this.material.map.dispose()
      this.material.normalMap.dispose()
      this.material.dispose()
    }
    this.material = null
    this.key = null
  }
}
