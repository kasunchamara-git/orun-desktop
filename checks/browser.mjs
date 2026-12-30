import { chromium } from 'playwright-core'
import { serve } from '../tools/serve.mjs'
import { once } from 'node:events'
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
  await p.evaluate(async () => {
    const g = await (await import('./game/main.js')).ready
    g.cfg.scale = 54
    g.apply()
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
  assert.deepEqual(errors, [])
  console.log('WebGL2 draw verified. No browser errors or HTTP failures.')
} finally {
  server.closeAllConnections()
  server.close()
  await browser.close()
}
