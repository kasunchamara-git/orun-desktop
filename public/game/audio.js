export class Sound {
  constructor() {
    this.cfg = {}
    this.streams = {}
    this.buses = {}
    this.regional = {}
    this.bank = { weather: 'storm.ogg', exploration: 'tide.ogg' }
    fetch('assets/audio/manifest.json')
      .then((r) => r.json())
      .then((b) => Object.assign(this.bank, b))
      .catch(() => {})
    this.beat = 0
    this.wind = 0
    this.thunder = 7
    this.tickAt = 0
  }
  apply(cfg) {
    this.cfg = cfg
    for (const [k, b] of Object.entries(this.buses))
      b.gain.setTargetAtTime(cfg[k] * 0.01, this.ctx.currentTime, 0.03)
  }
  unlock() {
    if (this.ctx) {
      this.ctx.resume()
      return
    }
    const c = (this.ctx = new AudioContext())
    const master = (this.buses.master = c.createGain())
    master.connect(c.destination)
    this.filter = c.createBiquadFilter()
    this.filter.frequency.value = 19000
    this.filter.connect(master)
    for (const key of ['music', 'feet', 'weather', 'ui', 'combat']) {
      const b = (this.buses[key] = c.createGain())
      b.connect(key === 'ui' ? master : this.filter)
    }
    this.score = c.createBiquadFilter()
    this.score.frequency.value = 1800
    this.score.connect(this.buses.music)
    this.apply(this.cfg)
    this.layers('exploration')
  }
  layers(state) {
    const c = this.ctx,
      t = c.currentTime
    const file = (k) => this.regional[k] || (this.bank[k] ? 'assets/audio/' + this.bank[k] : null)
    const next = { weather: file('weather'), music: file(state) || file('exploration') }
    for (const [bus, url] of Object.entries(next)) {
      if (this.streams[bus]?.src === new URL(url, document.baseURI).href) continue
      const prev = this.streams[bus]
      if (prev) {
        prev.amp.gain.setTargetAtTime(0, t, 0.22)
        setTimeout(() => {
          prev.pause()
          prev.removeAttribute('src')
          prev.load()
          prev.amp.disconnect()
        }, 1200)
      }
      const el = (this.streams[bus] = new Audio(url))
      el.loop = true
      el.amp = c.createGain()
      c.createMediaElementSource(el).connect(el.amp)
      el.amp.connect(bus === 'music' ? this.score : this.buses.weather)
      el.amp.gain.value = 0
      el.amp.gain.setTargetAtTime(1, t, 0.4)
      el.play().catch(() => {})
    }
    if (this.state !== state) {
      this.state = state
      this.score.frequency.setTargetAtTime(
        { exploration: 1900, combat: 6500, boss: 10500, phase2: 18000 }[state],
        t,
        0.58,
      )
    }
  }
  update(g, dt) {
    if (!this.ctx) return
    const c = g.combat,
      boss = c.enemies.find((e) => e.alert && e.rec.story)
    const state = g.menu || !c.engaged ? 'exploration' : boss ? (boss.phase ? 'phase2' : 'boss') : 'combat'
    this.layers(state)
    const listener = this.ctx.listener,
      p = g.cam.position
    if (listener.positionX) {
      for (const [key, v] of Object.entries({
        positionX: p.x,
        positionY: p.y,
        positionZ: p.z,
        forwardX: Math.sin(g.yaw),
        forwardZ: Math.cos(g.yaw),
      }))
        listener[key].value = v
    }
    if (state !== 'exploration' && (this.beat -= dt) <= 0) {
      this.beat = state === 'phase2' ? 0.24 : boss ? 0.33 : 0.51
      this.tone(112, 0.31, 0.36, 'music', 42)
      this.tone(1700, 0.12, 0.19, 'music', 93, 0.04, true)
    }
    const indoor = g.under.active
    if (this.indoor !== indoor) {
      this.indoor = indoor
      this.streams.weather?.amp.gain.setTargetAtTime(indoor ? 0.035 : 1, this.ctx.currentTime, 0.26)
    }
    if (indoor) {
      if ((this.wind -= dt) < 0) {
        this.wind = 1 + Math.random() * 2.8
        this.tone(940, 0.53, 0.11, 'weather', 470, 0, false, g.hero.pos)
      }
      return
    }
    if ((this.thunder -= dt) < 0) {
      this.thunder = 11 + Math.random() * 19
      this.tone(138, 3, 0.65, 'weather', 42, 0, true)
    }
    if ((this.wind -= dt) < 0) {
      this.wind = 0.45 + Math.random()
      this.tone(780, 0.48, 0.16, 'weather', 133, 0, true, g.world.lamps[0]?.pos)
      const vent = g.world.vents[0] || g.world.lamps.find((l) => l.color === 0xff400d)?.pos
      if (vent) this.tone(2800, 0.18, 0.32, 'weather', 550, 0, true, vent)
    }
  }
  step(w, p) {
    const d = w.province.sample(p.x, p.z, 1)
    const f = w.under?.active
      ? 1240
      : Math.abs(p.z) < 20 || (Math.abs(p.x) > 4.5 && Math.abs(p.x) < 7 && p.z > 4580)
        ? 190
        : Math.abs(p.z) < 28
          ? 3300
          : d < 5.9
            ? 1260
            : 470
    this.tone(f, 0.163, 0.34, 'feet', 98, 0, true, p)
    this.tone(f === 190 ? 140 : 90, 0.09, 0.15, 'feet', 43, 0, false, p)
  }
  tone(f, life, gain, channel = 'ui', end = f, offset = 0, noise = false, pos = this.origin) {
    const c = this.ctx
    if (!c) return
    const t = c.currentTime + offset,
      vol = c.createGain(),
      amp = gain
    if (amp < 0.0001) return
    vol.gain.setValueAtTime(0.0001, t)
    vol.gain.exponentialRampToValueAtTime(amp, t + 0.005)
    vol.gain.exponentialRampToValueAtTime(0.0001, t + life)
    if (pos && this.cfg.spatial) {
      const pan = c.createPanner()
      pan.refDistance = 4
      pan.maxDistance = 55
      pan.positionX.value = pos.x
      pan.positionY.value = pos.y
      pan.positionZ.value = pos.z
      vol.connect(pan)
      pan.connect(this.buses[channel])
    } else vol.connect(this.buses[channel])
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
  fx(name, pos, count = 1) {
    this.origin = pos
    const ping = (f, t, k = 1) => this.tone(f, t, 0.15 * k, 'combat', f * 0.96)
    switch (name) {
      case 'latch':
        this.tone(740, 0.09, 0.21, 'combat', 176, 0, true)
        this.tone(122, 0.38, 0.19, 'combat', 49, 0.05)
        this.tone(398, 0.44, 0.1, 'combat', 113, 0.09, true)
        break
      case 'chime':
        for (const k of [1, 2.1, 3.28]) {
          const f = [221, 332, 485][count] * k
          this.tone(f, 1.85 / k, 0.21 / k, 'combat', f * 0.997)
        }
        break
      case 'whisper':
        this.tone(2400, 2, 0.16, 'weather', 410, 0, true)
        this.tone(600, 1.8, 0.11, 'weather', 1370, 0.3, true)
        break
      case 'drain':
        this.tone(112, 0.83, 0.51, 'combat', 29)
        this.tone(940, 0.74, 0.49, 'combat', 38, 0, true)
        break
      case 'shatter':
        for (const f of [296, 643, 1139, 4130]) ping(f, 1.86)
        break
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
        for (const k of [1110, 2467, 3630, 5380]) ping(k * (1 + 0.067 * Math.min(count - 1, 4)), 0.54, 0.8)
        this.tone(4900, 0.09, 0.8, 'combat', 1800, 0, true)
        break
      case 'warn':
        ping(2560, 0.49)
        ping(3820, 0.41)
        this.tone(388, 0.41, 0.24, 'combat', 1068)
        break
      case 'red':
        this.tone(1800, 0.35, 0.42, 'combat', 370, 0, true)
        this.tone(265, 0.54, 0.26, 'combat', 62)
        break
      case 'swing':
        this.tone(810, 0.29, 0.37, 'combat', 4800, 0, true)
        break
      case 'ghost':
        if (this.ctx) {
          const t = this.ctx.currentTime,
            f = this.filter.frequency
          f.cancelScheduledValues(t)
          f.setTargetAtTime(490, t, 0.047)
          f.setTargetAtTime(19000, t + 0.32, 0.09)
        }
        this.tone(3000, 0.43, 0.36, 'combat', 90, 0, true)
        ping(860, 0.6)
        break
      default:
        this.tone(152, 0.24, 0.352, 'combat', 41)
        this.tone(1447, 0.19, 0.55, 'combat', 140, 0, true)
    }
    this.origin = null
  }
}
