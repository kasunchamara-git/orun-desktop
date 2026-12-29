export class Sound {
  constructor() {
    this.cfg = {}
    this.streams = {}
  }
  apply(cfg) {
    this.cfg = cfg
    for (const [id, el] of Object.entries(this.streams)) el.volume = cfg.master * cfg[id] * 0.0001
  }
  unlock() {
    if (this.ctx) {
      this.ctx.resume()
      return
    }
    this.ctx = new AudioContext()
    for (const [id, file] of [
      ['weather', 'storm'],
      ['music', 'tide'],
    ]) {
      const el = new Audio('assets/audio/' + file + '.ogg')
      el.loop = true
      this.streams[id] = el
      el.play().catch(() => {})
    }
    this.apply(this.cfg)
  }
  tone(f, life, gain, channel = 'ui', end = f, offset = 0, noise = false) {
    const c = this.ctx
    if (!c) return
    const t = c.currentTime + offset,
      vol = c.createGain(),
      amp = gain * this.cfg.master * this.cfg[channel] * 0.0001
    if (amp < 0.0001) return
    vol.gain.setValueAtTime(0.0001, t)
    vol.gain.exponentialRampToValueAtTime(amp, t + 0.005)
    vol.gain.exponentialRampToValueAtTime(0.0001, t + life)
    vol.connect(c.destination)
    let source
    if (noise) {
      source = c.createBufferSource()
      const b = c.createBuffer(1, Math.ceil(c.sampleRate * life), c.sampleRate)
      const d = b.getChannelData(0)
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
      const bp = c.createBiquadFilter()
      bp.type = 'bandpass'
      bp.frequency.setValueAtTime(f, t)
      bp.frequency.exponentialRampToValueAtTime(end, t + life)
      source.buffer = b
      source.connect(bp)
      bp.connect(vol)
    } else {
      source = c.createOscillator()
      source.frequency.setValueAtTime(f, t)
      source.frequency.exponentialRampToValueAtTime(end, t + life)
      source.connect(vol)
    }
    source.start(t)
    source.stop(t + life + 0.01)
  }
  fx(name) {
    const ping = (f, t, k = 1) => this.tone(f, t, 0.15 * k, 'combat', f * 0.96)
    switch (name) {
      case 'tick':
        this.tone(1570, 0.09, 0.04)
        break
      case 'brush':
        this.tone(2900, 0.195, 0.14, 'ui', 330, 0, true)
        this.tone(633, 0.32, 0.064)
        break
      case 'bell':
        for (const k of [1, 2.03, 3.17, 4.43]) this.tone(418 * k, 1.19 / k, 0.14 / k)
        break
      case 'clang':
        for (const k of [1110, 2467, 3630, 5380]) ping(k, 0.54, 0.8)
        this.tone(4900, 0.09, 0.8, 'combat', 1800, 0, true)
        break
      case 'warn':
        this.tone(388, 0.41, 0.24, 'combat', 1068)
        break
      case 'red':
        this.tone(265, 0.54, 0.26, 'combat', 62)
        break
      case 'swing':
        this.tone(810, 0.29, 0.37, 'combat', 4800, 0, true)
        break
      case 'ghost':
        this.tone(3000, 0.43, 0.36, 'combat', 90, 0, true)
        ping(860, 0.6)
        break
      default:
        this.tone(152, 0.24, 0.352, 'combat', 41)
        this.tone(1447, 0.19, 0.55, 'combat', 140, 0, true)
    }
  }
}
