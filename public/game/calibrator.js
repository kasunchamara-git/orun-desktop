import * as T from 'three'
import { decoder, release } from './assets.js'
import { fallbackRoles, unarmed } from './cast.js'
import { Actor, bones } from './actors.js'
import { V } from './core.js'
export const panel = `<section id="calibration"><div><canvas width="420" height="506"></canvas></div><div>
<div class="sub">Preview only · radians and model units</div>
<label>Role <select id="role"></select></label>
<button id="installed">Show installed fighter</button>
<label>View angle <input type="range" id="viewAngle" min="-180" max="180" step="1" value="0"></label>
<label>Local GLB<input id="file" type="file" accept=".glb"></label>
<label>Custom library<select id="library"><option value="">Choose model</option></select></label>
<label>Animation<select id="pose"><option value="Idle_Loop">Relaxed</option><option value="Sword_Idle" selected>Guard stance</option><option value="Sprint_Loop">Run</option><option value="ClimbUp_1m">Climb</option><option value="Crouch_Fwd_Loop">Sneak</option><option value="NinjaJump_Idle_Loop">Leap</option><option value="Slide_Loop">Slide</option><option value="Sword_Regular_A">Swing</option><option value="Sword_Block">Block</option></select></label>
<label>Weapon<select id="blade"><option>Katana</option><option selected>Twins</option><option>Odachi</option><option>Spear</option><option>Unarmed</option></select></label>
<p id="result">Choose an installed fighter or load an embedded GLB.</p><div id="offsets"></div>
<p>Copy your file to public/assets/custom and merge this entry into characters in assets/manifest.json.</p>
<textarea readonly id="snippet"></textarea><button id="copyRig">Copy entry</button></div></section>`
export function rigDefaults(file) {
  return {
    file,
    profile: 'humanoid',
    scale: 1,
    lift: 0,
    yaw: 0,
    grip: {
      handr: { position: [-0.052, 0.097, 0], rotation: [0, 0, 0] },
      handl: { position: [0.052, 0.097, 0], rotation: [0, 0, 0] },
    },
  }
}
export class Calibrator {
  constructor(g) {
    this.g = g
    const $ = (this.$ = (id) => document.getElementById(id))
    this.scene = new T.Scene()
    this.r = new T.WebGLRenderer({
      canvas: $('calibration').querySelector('canvas'),
      alpha: true,
      antialias: true,
    })
    this.cam = new T.PerspectiveCamera(39, 420 / 506, 0.02, 200)
    this.cam.position.set(0, 1, 3.58)
    this.cam.lookAt(0, 1, 0)
    const key = new T.DirectionalLight(0xffe1c5, 2.4)
    key.position.set(2, 4, 2)
    this.scene.add(new T.HemisphereLight(0xc7edff, 0xd8bb9c, 1.9), key)
    for (const k of Object.keys({ ...g.assets.manifest.characters, ...fallbackRoles }))
      $('role').add(new Option(k, k))
    $('role').value = 'Kesara'
    fetch('assets/custom/manifest.json')
      .then((r) => r.json())
      .then((files) => {
        if (!this.closed) for (const f of files) $('library').add(new Option(f, f))
      })
      .catch(() => {})
    $('file').onchange = (e) => {
      const f = e.target.files[0]
      if (f) this.load(f.name, () => f.arrayBuffer())
    }
    $('library').onchange = (e) => {
      const f = e.target.value
      if (f) this.load(f, async () => (await fetch('assets/custom/' + encodeURIComponent(f))).arrayBuffer())
    }
    $('role').onchange = () => (this.model ? this.sync() : this.installed())
    $('installed').onclick = () => this.installed()
    $('viewAngle').oninput = () => {
      this.actor.facing = (Number($('viewAngle').value) * Math.PI) / 180
    }
    $('pose').onchange = () => this.actor.play($('pose').value, 1, false, true)
    $('blade').onchange = () => this.sync()
    $('copyRig').onclick = async () => {
      try {
        await navigator.clipboard.writeText($('snippet').value)
        $('result').textContent = 'Entry copied'
      } catch {
        $('snippet').select()
      }
    }
    this.installed()
  }
  async installed() {
    const ticket = (this.ticket = Symbol())
    const $ = this.$,
      id = $('role').value,
      a = this.g.assets
    $('result').textContent = 'Loading ' + id + '…'
    try {
      const active = a.rigs[id] || (await a.ensureRig(id))
      if (ticket !== this.ticket || this.closed || !active) return
      $('file').value = $('library').value = ''
      $('pose').value = unarmed.has(id) ? 'Idle_Loop' : 'Sword_Idle'
      $('blade').selectedIndex = unarmed.has(id) ? 4 : id === 'Nyra' || id === 'Nila' ? 1 : 0
      this.show(null, active.info.file, active, id)
    } catch (error) {
      if (ticket === this.ticket && !this.closed) $('result').textContent = error.message
    }
  }
  async load(name, read) {
    const ticket = (this.ticket = Symbol())
    try {
      const bytes = await read()
      const view = new DataView(bytes),
        len = view.getUint32(12, true)
      const doc = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 20, len)))
      if (
        view.getUint32(0, true) !== 0x46546c67 ||
        [...(doc.images || []), ...(doc.buffers || [])].some((v) => v.uri)
      )
        throw Error('Use a self-contained binary GLB')
      const model = await decoder.parseAsync(bytes, '')
      if (this.closed || ticket !== this.ticket) {
        release(model.scene)
        return
      }
      if (!bones(model.scene).handr || !model.scene.getObjectByProperty('isSkinnedMesh', true)) {
        release(model.scene)
        throw Error('Rig needs a skinned mesh and right hand')
      }
      this.show(model, 'custom/' + name)
    } catch (e) {
      if (!this.closed && ticket === this.ticket) this.$('result').textContent = e.message
    }
  }
  show(model, file, installed, id = 'Kesara') {
    const $ = this.$,
      a = this.g.assets
    this.actor?.dispose()
    if (this.model) release(this.model.scene)
    this.model = model
    const defaults = rigDefaults(file)
    const info = (this.info = { ...defaults, ...structuredClone(installed?.info || {}) })
    for (const hand of ['handl', 'handr']) info.grip[hand] = { ...defaults.grip[hand], ...info.grip[hand] }
    // Only local imports are owned by this preview. Installed models and
    // textures remain shared, calibration edits live in the cloned info.
    const rig = { base: installed?.base || a.rigs.Kesara.base, source: model || installed.source, info }
    this.actor = new Actor(this.scene, { ...a, rigs: { ...a.rigs, [id]: rig } }, id, V())
    this.actor.facing = (Number($('viewAngle').value) * Math.PI) / 180
    this.actor.play($('pose').value)
    $('offsets').replaceChildren()
    const field = (label, obj, key) => {
      const row = document.createElement('label'),
        el = document.createElement('input')
      el.type = 'number'
      el.step = '.01'
      el.value = obj[key]
      row.textContent = label
      row.append(el)
      $('offsets').append(row)
      el.oninput = () => {
        if (Number.isFinite(el.valueAsNumber) && (key !== 'scale' || el.valueAsNumber > 0)) {
          obj[key] = el.valueAsNumber
          this.sync()
        }
      }
    }
    for (const key of ['scale', 'yaw', 'lift']) field(key, info, key)
    for (const [hand, v] of Object.entries(info.grip))
      for (const k of ['position', 'rotation'])
        for (let i = 0; i < 3; i++) field(hand + ' · ' + k + ' ' + 'XYZ'[i], v[k], i)
    $('result').textContent =
      Object.keys(this.actor.bones).length +
      ' bones · ' +
      Object.keys(this.actor.animations).length +
      ' mapped actions'
    this.sync()
  }
  sync() {
    const { actor: a, info, $ } = this
    a.body.scale.copy(a.rig.source.scene.scale).multiplyScalar(info.scale)
    a.body.rotation.y = info.yaw
    a.body.position.y = info.lift
    const blade = $('blade').selectedIndex
    a.equip(blade === 4 ? 0 : blade)
    if (blade === 4) a.weapons[0].visible = false
    $('snippet').value = JSON.stringify({ [$('role').value]: info }, null, 2)
      .slice(1, -1)
      .trim()
  }
  draw(dt) {
    this.actor.update(dt, this.cam)
    this.r.render(this.scene, this.cam)
  }
  dispose() {
    this.closed = true
    this.actor.dispose()
    if (this.model) release(this.model.scene)
    this.r.dispose()
    this.r.forceContextLoss()
  }
}
