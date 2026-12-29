import { read, store } from './core.js'
export const defaultKeys = {
  forward: 'KeyW',
  left: 'KeyA',
  back: 'KeyS',
  right: 'KeyD',
  swift: 'KeyJ',
  deflect: 'KeyK',
  special: 'KeyL',
  breaker: 'KeyB',
  dodge: 'Space',
  step: 'ShiftLeft',
  lock: 'KeyF',
  cycle: 'Tab',
  katana: 'Digit1',
  twins: 'Digit2',
  odachi: 'Digit3',
  spear: 'Digit4',
  previous: 'BracketLeft',
  next: 'BracketRight',
  crescent: 'KeyQ',
  shadow: 'KeyE',
  infuse: 'KeyR',
  interact: 'KeyG',
  journal: 'KeyN',
  arsenal: 'KeyI',
  map: 'KeyM',
  wind: 'KeyT',
  pause: 'Escape',
}
export const controls = [
  'Forward',
  'Move left',
  'Back',
  'Move right',
  'Swift style',
  'Deflect / Guard',
  'Phantom style',
  'Breaker',
  'Dodge',
  'Directional step',
  'Lock / unlock',
  'Cycle target',
  'Sanguine Katana',
  'Twin blades',
  'Moon Odachi',
  'Spirit Spear',
  'Previous weapon',
  'Next weapon',
  'Crimson Crescent',
  'Shadow Strike',
  'Thunderfire',
  'Interact',
  'Journal',
  'Arsenal',
  'Map',
  'Windstep',
  'Pause',
]
export const presets = [
  {
    scale: 55,
    shadows: 0,
    wet: 0,
    rain: 1,
    fog: 0,
    bloom: false,
    vignette: true,
    aa: false,
    chroma: false,
  },
  {
    scale: 75,
    shadows: 1024,
    wet: 1,
    rain: 2,
    fog: 1,
    bloom: true,
    vignette: true,
    aa: true,
    chroma: false,
  },
  {
    scale: 90,
    shadows: 2048,
    wet: 2,
    rain: 3,
    fog: 1,
    bloom: true,
    vignette: true,
    aa: true,
    chroma: true,
  },
  {
    scale: 100,
    shadows: 4096,
    wet: 2,
    rain: 3,
    fog: 1,
    bloom: true,
    vignette: true,
    aa: true,
    chroma: true,
  },
]
export const defaults = {
  preset: 1,
  ...presets[1],
  exposure: 110,
  fps: false,
  assist: 1,
  lockSpeed: 50,
  timing: 1,
  hitstop: 100,
  shake: 58,
  opacity: 100,
  hud: 100,
  senseX: 52,
  senseY: 48,
  invert: false,
  master: 69,
  combat: 84,
  weather: 56,
  music: 39,
  ui: 58,
}
export const pages = {
  Graphics: [
    ['preset', 'Quality preset', ['Low', 'Medium', 'High', 'Ultra', 'Custom']],
    ['scale', 'Render scale', 50, 100],
    ['shadows', 'Shadow quality', ['Off', '1024', '2048', '4096'], [0, 1024, 2048, 4096]],
    ['wet', 'Wet reflections', ['Low', 'Medium', 'High']],
    ['rain', 'Rain & particles', ['Off', 'Low', 'Medium', 'High']],
    ['fog', 'Atmospheric fog', ['Low', 'High']],
    ['bloom', 'Selective bloom'],
    ['vignette', 'Vignette'],
    ['aa', 'FXAA'],
    ['chroma', 'Impact chromatic aberration'],
    ['exposure', 'Exposure', 55, 175],
    ['fps', 'FPS & frame time'],
  ],
  'Combat & Camera': [
    ['assist', 'Camera assist', ['Off', 'Combat only', 'Strong']],
    ['lockSpeed', 'Target switch sensitivity', 1, 100],
    ['timing', 'Deflect & Ghost-Step', ['Master', 'Standard', 'Forgiving']],
    ['hitstop', 'Hit-stop intensity', 0, 125],
    ['shake', 'Camera shake', 0, 100],
    ['opacity', 'HUD opacity', 20, 100],
    ['hud', 'HUD scale', 65, 130],
  ],
  Controls: [
    ['senseX', 'Horizontal sensitivity', 1, 100],
    ['senseY', 'Vertical sensitivity', 1, 100],
    ['invert', 'Invert Y'],
  ],
  Audio: ['master', 'combat', 'weather', 'music', 'ui'].map((key, i) => [
    key,
    ['Master', 'Combat effects', 'Ambient weather', 'Music', 'Interface'][i],
    0,
    100,
  ]),
}
export const keyName = (n) =>
  n.replace('Key', '').replace('Digit', '').replace('Left', ' L').replace('Right', ' R')
export function loadSettings() {
  return { ...defaults, ...read('options', {}) }
}
export class Input {
  constructor(g) {
    this.g = g
    this.keys = { ...defaultKeys, ...read('keys', {}) }
    this.down = new Set()
    this.history = 0
    this.lastSwitch = 0
    this.canvas = g.display.r.domElement
    const listener = (target, type, handler, opts) => target.addEventListener(type, handler, opts)
    listener(window, 'contextmenu', (e) => e.preventDefault())
    listener(window, 'keydown', (e) => this.key(e, true))
    listener(window, 'keyup', (e) => this.key(e, false))
    listener(this.canvas, 'mousedown', (e) => {
      e.preventDefault()
      if (g.menu) return
      g.sound.unlock()
      this.capture()
      if (e.button === 2)
        g.combat.defend(true, this.down.has('step') || (this.keys.step === 'ShiftLeft' && e.shiftKey))
      if (e.button === 1) g.combat.request('special')
      if (e.button === 0) g.combat.request('swift')
    })
    listener(window, 'mouseup', (e) => {
      if (e.button === 2) g.combat.defend(false)
    })
    listener(
      this.canvas,
      'wheel',
      (e) => {
        e.preventDefault()
        if (!g.menu && e.deltaY) g.combat.switchWeapon((g.j.data.weapon + 4 + Math.sign(e.deltaY)) % 4)
      },
      { passive: false },
    )
    listener(window, 'mousemove', (e) => {
      if (g.menu || document.pointerLockElement !== this.canvas) return
      const cfg = g.cfg,
        c = g.combat
      if (c.lock && c.enemies.length > 1) {
        if (performance.now() - this.lastMovement > 130) this.history = 0
        this.lastMovement = performance.now()
        this.history += e.movementX
        if (Math.abs(this.history) > 235 - 2 * cfg.lockSpeed && performance.now() - this.lastSwitch > 340) {
          c.cycle(Math.sign(this.history), true)
          this.lastSwitch = performance.now()
          this.history = 0
        }
      } else g.yaw -= e.movementX * 0.000048 * cfg.senseX
      g.pitch = Math.max(
        -0.18,
        Math.min(0.91, g.pitch + e.movementY * 0.000042 * cfg.senseY * (cfg.invert ? -1 : 1)),
      )
    })
    listener(document, 'pointerlockchange', () => {
      if (document.pointerLockElement) {
        this.captured = true
        if (g.menu) document.exitPointerLock()
      } else if (this.captured) {
        this.captured = false
        if (!g.menu) g.open('Graphics')
      }
    })
    listener(window, 'blur', () => {
      if (!g.menu) g.open('Graphics')
      this.clear()
    })
  }
  capture() {
    if (document.pointerLockElement === this.canvas || this.g.menu) return
    try {
      this.canvas.requestPointerLock()?.catch(() => this.g.note('Click the scene to capture the mouse'))
    } catch {
      this.g.note('Click to restore camera control')
    }
  }
  clear() {
    this.down.clear()
    this.g.combat.defend(false)
    this.g.course = []
  }
  bind(id, code) {
    const conflict = Object.keys(this.keys).find((k) => this.keys[k] === code)
    if (conflict && id === 'pause' && this.keys.pause === 'Escape' && conflict !== 'pause') {
      const used = Object.values(this.keys)
      this.keys[conflict] =
        Array.from('ZXCVUPHYOM', (l) => 'Key' + l).find((k) => !used.includes(k)) || 'NumpadEnter'
    } else if (conflict) this.keys[conflict] = this.keys[id]
    this.keys[id] = code
    store('keys', this.keys)
  }
  key(e, pressed) {
    const g = this.g,
      c = g.combat
    if (
      pressed &&
      (e.metaKey ||
        (e.altKey && !e.code.startsWith('Alt')) ||
        (e.ctrlKey && !e.code.startsWith('Control') && !this.down.size))
    )
      return
    if (e.code === 'Escape' && pressed) {
      e.preventDefault()
      if (e.repeat) return
      if (g.ui.listening) {
        g.ui.listening = null
        g.ui.draw()
        return
      }
      if (g.menu) g.resume()
      else g.open('Graphics')
      return
    }
    if (g.ui.listening && pressed) {
      e.preventDefault()
      if (!e.repeat) {
        this.bind(g.ui.listening, e.code)
        g.ui.listening = null
        g.ui.draw()
      }
      return
    }
    const id = Object.keys(this.keys).find((k) => this.keys[k] === e.code)
    if (!id) return
    if (!pressed) {
      this.down.delete(id)
      if (id === 'deflect') c.defend(false)
      return
    }
    if (g.menu) {
      if (
        !e.repeat &&
        ({ journal: 'Journal', map: 'Map', arsenal: 'Arsenal' }[id] === g.menu || id === 'pause')
      )
        g.resume()
      return
    }
    e.preventDefault()
    if (e.repeat) return
    this.down.add(id)
    if (['left', 'forward', 'right', 'back'].includes(id)) {
      g.course = []
      if (this.down.has('step')) c.request('dodge')
      return
    }
    if (id === 'step') {
      if (g.vector().lengthSq()) c.request('dodge')
      return
    }
    const i = ['katana', 'twins', 'odachi', 'spear'].indexOf(id)
    if (i !== -1) {
      c.switchWeapon(i)
      return
    }
    switch (id) {
      case 'next':
      case 'previous':
        c.switchWeapon((g.j.data.weapon + (id === 'next' ? 1 : 3)) % 4)
        break
      case 'deflect':
        c.defend(true, this.down.has('step'))
        break
      case 'lock':
        c.cycle()
        break
      case 'cycle':
        c.cycle(1, true)
        break
      case 'interact':
        g.interact()
        break
      case 'pause':
        g.open('Graphics')
        break
      case 'journal':
        g.open('Journal')
        break
      case 'arsenal':
        g.open('Arsenal')
        break
      case 'map':
        g.open('Map')
        break
      case 'wind':
        g.guide()
        break
      default:
        c.request(id)
    }
  }
}
