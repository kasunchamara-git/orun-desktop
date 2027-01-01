import { pose } from './footwork.js'
import * as T from 'three'
import { clone } from '../vendor/utils/SkeletonUtils.js'
import { V, add, glow, detach } from './core.js'
import { fallbackRoles } from './cast.js'
import { weaponMesh } from './weapon.js'
import { hoop } from './geometry.js'
const clampTime = (time, duration) => Math.max(0, Math.min(time, duration * 0.62))
const palette = {
  Anji: [0x192950, 0xf6ac30, 0x3b3142, 0xc7924b],
  Varuk: [0x194f52, 0x9b271c, 0x88492d, 0xf1b85c],
  Kesara: [0x16212b, 0xb21610, 0x171e26, 0xbfa071],
  Nila: [0x16222b, 0x146575, 0x131b29, 0xbe9354],
  Vey: [0x202732, 0x58100e, 0x3c4651, 0xb1986d],
  Rahu: [0x301814, 0xff3c0d, 0x262027, 0xaf7036],
  Sova: [0x5b1920, 0xab210f, 0x282532, 0xe9b653],
  Thorn: [0x122c2a, 0x17ffbd, 0x132622, 0xc8ad76],
  Storm: [0x1b1124, 0x9462fe, 0x1e1f2a, 0xc5d8d6],
  Tavi: [0x2b484b, 0xdb9032, 0x272433, 0xceaa5a],
}
const stockDyeIDs = new WeakMap()
const builtinClips = new WeakMap()
function robe(obj, id, a) {
  const g = obj.geometry,
    colors = g.getAttribute('color'),
    p = g.getAttribute('position')
  const [fabric, thread, iron, brass] = palette[id]
  const table = [
    0x996142,
    fabric,
    thread,
    iron,
    brass,
    0x130e0e,
    0x090607,
    0x11171c,
    0x372521,
    0xfe3419,
    0x7ffdff,
  ].map((v) => new T.Color(v))
  if (!g.attributes.uv) {
    const uv = [],
      attrs = []
    for (let i = 0; i < p.count; i++) {
      const code = Math.round((colors.getX(i) * 255 - 10) / 22)
      const c = table[code] || table[0]
      colors.setXYZ(i, c.r, c.g, c.b)
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)
      uv.push((x + z * 0.61) * 3.5, (y + z * 0.33) * 3.5)
      attrs.push(
        [3, 4].includes(code) ? 1 : 0,
        [9, 10].includes(code) || (code === 2 && ['Rahu', 'Thorn', 'Storm'].includes(id)) ? 1 : 0,
      )
    }
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.setAttribute('detail', new T.Float32BufferAttribute(attrs, 2))
  }
  const [map, normalMap, roughnessMap, aoMap] = a.maps.leather
  const mat = new T.MeshStandardMaterial({
    map,
    normalMap,
    roughnessMap,
    aoMap,
    side: T.DoubleSide,
    vertexColors: true,
    roughness: 0.91,
    metalness: 0.21,
  })
  mat.onBeforeCompile = (s) => {
    s.vertexShader =
      'attribute vec2 detail; varying vec2 info;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n info=detail;')
    s.fragmentShader =
      'varying vec2 info;\n' +
      s.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
    vec3 fibers=texture2D(map,vMapUv).rgb;
    diffuseColor.rgb*=.57+fibers.r*2.15;`,
        )
        .replace(
          '#include <metalnessmap_fragment>',
          '#include <metalnessmap_fragment>\n metalnessFactor+=.53*info.x;',
        )
        .replace(
          '#include <emissivemap_fragment>',
          '#include <emissivemap_fragment>\n totalEmissiveRadiance+=info.y*diffuseColor.rgb*2.5;',
        )
  }
  obj.material = mat
}
const equivalent = {
  forearmr: 'lowerarmr',
  forearml: 'lowerarml',
  shinr: 'calfr',
  shinl: 'calfl',
  spine001: 'spine01',
  spine002: 'spine02',
  spine003: 'spine03',
  spine004: 'neck01',
  spine006: 'head',
  hips: 'pelvis',
  spine: 'spine01',
  spine1: 'spine02',
  spine2: 'spine03',
  neck: 'neck01',
  rightshoulder: 'clavicler',
  leftshoulder: 'claviclel',
  rightarm: 'upperarmr',
  leftarm: 'upperarml',
  rightforearm: 'lowerarmr',
  leftforearm: 'lowerarml',
  righthand: 'handr',
  lefthand: 'handl',
  rightupleg: 'thighr',
  leftupleg: 'thighl',
  rightleg: 'calfr',
  leftleg: 'calfl',
  rightfoot: 'footr',
  leftfoot: 'footl',
  righttoebase: 'ballr',
  lefttoebase: 'balll',
}
export function canonical(name) {
  const n = name
    .toLowerCase()
    .replace(/^.*[|:]/, '')
    .replace(/^def[-_.]/, '')
    .replace(/^mixamorig[0-9]*/, '')
    .replace(/[^a-z0-9]/g, '')
  return equivalent[n] || n
}
export function bones(root) {
  const out = {}
  root.traverse((n) => {
    if (n.isBone) out[canonical(n.name)] = n
  })
  return out
}
// Map rotations between bind frames in world space. Translation is kept only on the native rig.
function adapt(clip, src, dst) {
  src.updateMatrixWorld(true)
  dst.updateMatrixWorld(true)
  const s = bones(src),
    t = bones(dst),
    tracks = []
  for (const track of clip.tracks) {
    const path = T.PropertyBinding.parseTrackName(track.name),
      key = canonical(path.nodeName || ''),
      component = path.propertyName,
      a = s[key],
      b = t[key]
    if (!a || !b || component !== 'quaternion' || key === 'root') continue
    const left = b.parent
      .getWorldQuaternion(new T.Quaternion())
      .invert()
      .multiply(a.parent.getWorldQuaternion(new T.Quaternion()))
    const right = a
      .getWorldQuaternion(new T.Quaternion())
      .invert()
      .multiply(b.getWorldQuaternion(new T.Quaternion()))
    const values = track.values.slice(),
      q = new T.Quaternion()
    for (let i = 0; i < values.length; i += 4)
      q.fromArray(values, i).premultiply(left).multiply(right).normalize().toArray(values, i)
    tracks.push(new T.QuaternionKeyframeTrack(b.name + '.quaternion', track.times, values))
  }
  return tracks.length ? new T.AnimationClip(clip.name, clip.duration, tracks) : null
}
function clips(asset, rig) {
  const cache = builtinClips.get(rig)
  if (cache && cache.version === asset.revision) return cache.map
  const map = {},
    isNative = ['orun', 'bound'].includes(rig.info.profile)
  for (const clip of [...asset.rigs.Kesara.base.animations, ...(asset.extra || [])]) {
    const external = (asset.regional || asset.motions)[clip.name]
    const named = rig.source.animations.find((t) => t.name === (rig.info.clips?.[clip.name] || clip.name))
    const base = isNative ? clip : adapt(clip, asset.rigs.Kesara.base.scene, rig.source.scene)
    const use = (external && adapt(external.clip, external.scene, rig.source.scene)) || named || base
    if (use) map[clip.name] = use
  }
  builtinClips.set(rig, { version: asset.revision, map })
  return map
}
const shade = new T.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  vertexShader:
    'varying vec2 tex;void main(){tex=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:
    'varying vec2 tex;void main(){gl_FragColor=vec4(0.005,0.012,0.015,.79*(1.-smoothstep(0.,.5,distance(tex,vec2(.5)))));}',
})
const plane = new T.PlaneGeometry(1.58, 1.21)
export class Actor {
  constructor(scene, asset, id, pos, scale = 1) {
    this.offsets = []
    this.model = id
    this.node = new T.Group()
    scene.add(this.node)
    this.pos = this.node.position
    this.pos.copy(pos)
    this.asset = asset
    this.scale = scale
    this.attachRig(asset.rigs[id] || asset.rigs[fallbackRoles[id]] || asset.rigs.Vey)
    if (!asset.rigs[id])
      asset.ensureRig?.(id).catch(() => {
        this.loadFailed = true
      })
    this.shadow = add(this.node, plane, shade, 0, 0.033, 0)
    this.shadow.rotation.x = -Math.PI / 2
    this.facing = Math.PI
    this.node.rotation.y = this.facing
    this.weapons = []
    this.cool = 0
    this.flash = 0
    this.slow = 0
    this.cue = glow(add(this.node, hoop, new T.MeshBasicMaterial({ color: 0x00bfff }), 0, 1.69 * scale, 0))
    this.cue.visible = false
    this.play('Sword_Idle')
  }
  attachRig(rig) {
    const { asset, scale } = this
    this.rig = rig
    this.version = asset.revision
    this.baseLift = rig.info.lift || 0
    this.body = clone(rig.source.scene)
    this.body.rotation.y = rig.info.yaw || 0
    this.body.scale.multiplyScalar((rig.info.scale || 1) * scale)
    this.body.position.y = rig.info.lift || 0
    this.node.add(this.body)
    const localColors = ['Anji', 'Varuk'].includes(this.model) && rig.info.profile === 'orun'
    this.personalMeshes = []
    const paletteKey = localColors
      ? this.model
      : Object.keys(asset.rigs).find((k) => asset.rigs[k].base === rig.base && palette[k]) || 'Vey'
    this.mats = []
    this.body.traverse((o) => {
      if (!o.isMesh) return
      if (rig.info.profile === 'orun') {
        // The palette is encoded in the stock geometry's color attribute.
        // Keep unpainted IDs for the independent courier and warden variants.
        const source = o.geometry
        if (!stockDyeIDs.has(source)) stockDyeIDs.set(source, source.getAttribute('color').clone())
        if (localColors) {
          const g = (o.geometry = source.clone())
          g.setAttribute('color', stockDyeIDs.get(source).clone())
          g.deleteAttribute('uv')
          this.personalMeshes.push(g)
        }
        robe(o, paletteKey, asset)
      } else o.material = Array.isArray(o.material) ? o.material.map((m) => m.clone()) : o.material.clone()
      o.frustumCulled = false
      o.castShadow = true
      for (const mat of [].concat(o.material)) {
        if (mat.emissive) mat.userData.restColor = mat.emissive.clone()
        this.mats.push(mat)
      }
    })
    this.bones = bones(this.body)
    this.grip = rig.info.grip || {}
    this.mixer = new T.AnimationMixer(this.body)
    this.animations = clips(asset, rig)
    if (this.model === 'Ila') {
      for (const m of this.mats) {
        m.transparent = true
        m.opacity = 0.82
        m.emissive?.setHex(0x163840)
        if (m.emissive) m.userData.restColor.copy(m.emissive)
      }
    }
  }
  removeRig() {
    this.mixer.stopAllAction()
    this.mixer.uncacheRoot(this.body)
    this.personalMeshes.forEach((g) => g.dispose())
    this.mats.forEach((m) => m.dispose())
    detach(this.body)
  }
  // A late download replaces only the visuals, preserving target identity,
  // hit windows, animation phase and equipment on an already active actor.
  refreshRig(rig) {
    const action = this.motion
    const phase = action?.time || 0
    const visible = this.weapons[0]?.visible
    const lift = this.body.position.y - this.baseLift
    this.removeRig()
    this.attachRig(rig)
    this.body.position.y += lift
    this.motion = null
    this.play(this.clipName, action?.timeScale, action?.loop === T.LoopOnce)
    if (this.motion) this.motion.time = phase
    if (this.equipped !== undefined) {
      this.equip(this.equipped, this.tier)
      if (visible === false) for (const weapon of this.weapons) weapon.visible = false
    }
  }
  equip(i, tier = 0) {
    this.weapons.forEach((m) => m.removeFromParent())
    this.weapons = []
    for (const side of i === 1 ? ['handr', 'handl'] : ['handr']) {
      const hand = this.bones[side] || this.bones.handr || this.body
      const item = weaponMesh(i, tier, this.variants?.includes(i))
      const grip = this.grip[side] || {}
      item.position.fromArray(grip.position || [side === 'handr' ? -0.052 : 0.052, 0.097, 0])
      item.rotation.fromArray(grip.rotation || [0, 0, 0])
      item.scale.setScalar(grip.scale || 1)
      hand.add(item)
      this.weapons.push(item)
    }
    this.equipped = i
    this.tier = tier
  }
  play(name, rate = 1, once = false, restart = false) {
    const clip = this.animations[name] || this.animations.Idle_Loop
    if (!clip) return
    this.clipName = name
    const action = this.mixer.clipAction(clip)
    if (action === this.motion && !restart) {
      if (!once) action.setEffectiveTimeScale(rate)
      return
    }
    const gait = /^(Walk_|Jog_|Sprint_|Crouch_Fwd)/.test(name)
    const sync = gait && this.motion && /^(Walk_|Jog_|Sprint_|Crouch_Fwd)/.test(this.motion.getClip().name)
    const phase = sync ? this.motion.time / this.motion.getClip().duration : rate < 0 ? 0.999 : 0
    action
      .reset()
      .setEffectiveWeight(1)
      .setEffectiveTimeScale(rate)
      .setLoop(once ? T.LoopOnce : T.LoopRepeat, once ? 1 : Infinity)
    action.time = phase * clip.duration
    action.clampWhenFinished = once
    if (this.motion && this.motion !== action)
      this.motion.crossFadeTo(action, gait ? 0.119 : once ? 0.062 : 0.092, false)
    action.play()
    this.motion = action
  }
  // Align the measured first blade-tip velocity peak to the contact window.
  swing(clip, rate, impact) {
    this.play(clip, rate, true, true)
    const peaks = {
      Sword_Attack: 0.413,
      Sword_Dash: 0.331,
      Sword_Regular_C: 0.663,
      Sword_Regular_B: 0.265,
      Sword_Regular_A: 0.266,
      Sword_Heavy_Combo: 0.5,
      Sword_Regular_Combo: 0.737,
      Melee_Hook: 0.265,
      Punch_Cross: 0.233,
      Zombie_Scratch: 0.56,
    }
    const peak = peaks[clip]
    if (peak && this.motion)
      this.motion.time = clampTime(peak - rate * impact, this.motion.getClip().duration)
  }
  update(dt, cam) {
    const loaded = this.asset.rigs[this.model]
    if (loaded && loaded !== this.rig) this.refreshRig(loaded)
    if (this.asset.revision !== this.version) {
      this.version = this.asset.revision
      this.animations = clips(this.asset, this.rig)
      const name = this.clipName
      const { time, timeScale, loop } = this.motion || {}
      this.mixer.stopAllAction()
      this.mixer.uncacheRoot(this.body)
      this.motion = null
      this.play(name || 'Sword_Idle', timeScale, loop === T.LoopOnce)
      if (this.motion) this.motion.time = time || 0
    }
    for (const [bone, rotation] of this.offsets) bone.quaternion.copy(rotation)
    this.offsets.length = 0
    this.mixer.update(dt)
    pose(this, dt)
    this.flash = Math.max(0, this.flash - dt * 6)
    for (const m of this.mats)
      if (m.emissive) m.emissive.copy(m.userData.restColor).addScalar(this.flash * 0.48)
    this.node.rotation.y = this.facing + (this.spin || 0)
    if (this.cue.visible) this.cue.lookAt(cam.position)
  }
  dispose() {
    this.removeRig()
    this.cue.material.dispose()
    detach(this.node)
  }
}
