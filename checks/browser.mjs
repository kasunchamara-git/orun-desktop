import { chromium } from 'playwright-core'
import { serve } from '../tools/serve.mjs'
import { once } from 'node:events'
import { testExpedition } from './expedition.mjs'
import { test } from './play.mjs'
import assert from 'node:assert/strict'
const args = [
  '--use-gl=angle',
  '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader',
  '--disable-dev-shm-usage',
]
const executablePath = process.env.CHROME_PATH
const browser = await chromium.launch({
  headless: true,
  channel: executablePath ? undefined : 'chrome',
  executablePath,
  args,
})
const server = serve(0)
await once(server, 'listening')
try {
  const p = await browser.newPage({ viewport: { width: 1040, height: 585 } })
  p.setDefaultTimeout(150000)
  const errors = []
  p.on('pageerror', (error) => errors.push(error.message))
  p.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text())
  })
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
  // Deterministic game time, with explicit frame rendering for GPU checks.
  await p.addInitScript(() => {
    window.requestAnimationFrame = () => 1
  })
  await p.goto('http://127.0.0.1:' + server.address().port + '/')
  const passed = await test(p)
  console.log(passed.length + ' checks passed', passed.join(', '))
  // Serve actual binary assets through a temporary catalog without editing any installed pack.
  await p.route('**/assets/packs/loom/manifest.json', (route) =>
    route.fulfill({
      json: {
        entries: [
          { kind: 'surface', slot: 'wood', maps: { map: 'wood.jpg' }, mib: 24 },
          { kind: 'motion', slot: 'Sword_Regular_A', clip: 'Sword_Regular_B', file: 'blade.glb', mib: 24 },
          { kind: 'audio', slot: 'phase2', file: 'extra.ogg' },
        ],
      },
    }),
  )
  await p.route('**/assets/packs/loom/extra.ogg', (route) =>
    route.fulfill({ path: 'public/assets/audio/tide.ogg' }),
  )
  await p.route('**/assets/packs/loom/wood.jpg', (route) =>
    route.fulfill({ path: 'public/assets/surfaces/medieval_wood.jpg' }),
  )
  await p.route('**/assets/packs/loom/blade.glb', (route) =>
    route.fulfill({ path: 'public/assets/models/Kesara.glb' }),
  )
  await p.evaluate(async () => {
    const g = await (await import('./game/main.js')).ready
    const s = g.streamer
    const update = () => s.update(g.hero.pos, 1024)
    update()
    for (let i = 0; i < 500 && s.live.size < 3; i++) {
      await new Promise((ok) => setTimeout(ok, 30))
      update()
    }
    if (
      s.live.size !== 3 ||
      !g.sound.regional.phase2 ||
      g.assets.regional?.Sword_Regular_A?.clip.name !== 'Sword_Regular_B'
    )
      throw Error('Pack failed to activate')
    let disposed = false
    const map = g.world.m.timber.map
    if (map === g.assets.maps.wood[0] || map.image.width > 1024) throw Error('Texture replacement failed')
    map.addEventListener('dispose', () => (disposed = true))
    s.update(g.pr.point(0, -4000), 1024)
    if (!disposed || s.live.size || g.sound.regional.phase2 || g.world.m.timber.map !== g.assets.maps.wood[0])
      throw Error('Pack not released')
    console.log('Streamed real assets and released the regional map')
  })
  await p.evaluate(async () => {
    const g = await (await import('./game/main.js')).ready
    g.cfg.scale = 54
    g.resetAt(g.pr.point(0, 4701))
    g.cfg.wet = 2
    g.apply()
    g.frame(0.04)
    const wet = g.world.m.current.uniforms
    const canReflect = g.display.r.extensions.has('EXT_color_buffer_float')
    if (canReflect && (!wet.lake.value || wet.live.value < 0.9)) throw Error('Missing brook reflection')
    g.cfg.wet = 0
    g.mirror.update(g.display, g.hero.pos)
    if (wet.live.value !== 0) throw Error('Reflection survived low quality')
    g.cfg.wet = 2
    g.resetAt(g.j.shrines[0])
    g.apply()
    g.sound.unlock()
    g.combat.request('infuse')
    g.combat.request('eye')
    g.frame(0.04)
    const r = g.display.r
    if (!g.streamer.active) throw Error('Region missing')
    const pixels = new Uint8Array(4)
    const gl = r.getContext()
    gl.readPixels(45, 50, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixels)
    if (!pixels[3] || gl.getError() !== gl.NO_ERROR) throw Error('WebGL output failed')
  })
  await p.evaluate(async () => {
    const g = await (await import('./game/main.js')).ready
    g.begin()
    g.resetAt(g.world.shafts[0].pos)
    g.simulate(0.05)
    g.interact()
    if (!g.under.active)
      throw Error(
        'Descent failed ' +
          JSON.stringify([g.menu, g.trial, g.near?.kind, g.combat.move?.kind, g.combat.engaged]),
      )
    g.frame(0.06)
    const gl = g.display.r.getContext()
    const px = new Uint8Array(4)
    gl.readPixels(55, 55, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px)
    if (!px[3] || gl.getError() !== gl.NO_ERROR) throw Error('Lower world failed to render')
    g.resetAt(g.j.shrines[0])
    g.frame(0.04)
    if (g.display.interior || gl.getError() !== gl.NO_ERROR) throw Error('Return to surface failed')
  })
  const hd = await p.evaluate(async () => {
    const g = await (await import('./game/main.js')).ready
    if (!g.assets.courts?.hashes?.[95]) return false
    const s = g.stonework
    s.update(g.j.locations[95], 1024)
    for (let i = 0; i < 500 && !s.material; i++) await new Promise((r) => setTimeout(r, 40))
    if (!s.material || s.material.map.image.width !== 1024) throw Error('Courtyard texture load')
    s.update(g.j.locations[95], 1024)
    if ([...g.world.tiles.values()].some((t) => t.pavement.material[0] !== s.material))
      throw Error('Surface binding')
    g.display.render(g.hero.pos, 0)
    let disposed = 0
    for (const map of [s.material.map, s.material.normalMap])
      map.addEventListener('dispose', () => disposed++)
    s.update({ x: 0, z: 0 }, 1024)
    if (s.material || disposed !== 2) throw Error('Surface release')
    s.update(g.j.locations[32], 4096)
    for (let i = 0; i < 500 && !s.material; i++) await new Promise((r) => setTimeout(r, 40))
    if (s.material?.normalMap.image.width !== 4096) throw Error('Full-resolution relief missing')
    s.update(g.j.locations[32], 4096)
    g.display.render(g.hero.pos, 0)
    if (g.display.r.getContext().getError() !== 0) throw Error('4K render failed')
    s.clear()
    return true
  })
  console.log(hd ? 'Streamed, rendered and released a 112 MiB courtyard' : 'Core paving active')
  const districts = await testExpedition(p)
  console.log(districts.length + ' district checks passed')
  assert.deepEqual(errors, [])
  console.log('WebGL2 draw verified. No browser errors or HTTP failures.')
} finally {
  server.closeAllConnections()
  server.close()
  await browser.close()
}
