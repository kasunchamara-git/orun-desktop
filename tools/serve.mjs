import { createServer } from 'node:http'
import { createReadStream, existsSync, realpathSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve, sep, extname, join } from 'node:path'
import { spawn } from 'node:child_process'
const root = realpathSync(fileURLToPath(new URL('../public/', import.meta.url)))
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.flac': 'audio/flac',
  '.wasm': 'application/wasm',
  '.ktx2': 'image/ktx2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain',
  '.woff2': 'font/woff2',
}
export function serve(port = 5173) {
  const server = createServer((req, res) => {
    if (!['GET', 'HEAD'].includes(req.method)) {
      res.writeHead(405)
      res.end()
      return
    }
    try {
      let name = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
      if (name === '/assets/courts.json' && existsSync(join(root, 'assets/stonework/catalog.json')))
        name = '/assets/stonework/catalog.json'
      const path = realpathSync(resolve(root, name === '/' ? 'index.html' : '.' + name))
      if (!path.startsWith(root + sep) || !statSync(path).isFile()) throw Error()
      const size = statSync(path).size
      const headers = {
        'Content-Type': types[extname(path).toLowerCase()] || 'application/octet-stream',
        'Cache-Control': 'no-cache',
        'Accept-Ranges': 'bytes',
      }
      let start = 0,
        end = size - 1
      const range = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/)
      if (range) {
        start = +range[1]
        if (range[2]) end = Math.min(end, +range[2])
        if (start > end) {
          res.writeHead(416, { 'Content-Range': 'bytes */' + size })
          res.end()
          return
        }
        headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + size
      }
      res.writeHead(range ? 206 : 200, { ...headers, 'Content-Length': end - start + 1 })
      if (req.method === 'HEAD' || !size) res.end()
      else
        createReadStream(path, { start, end })
          .on('error', () => res.destroy())
          .pipe(res)
    } catch {
      res.writeHead(404)
      res.end('No such game asset.')
    }
  })
  server.listen(port, '127.0.0.1')
  return server
}
if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const port = Number(process.argv.find((x) => /^\d+$/.test(x)) || 5173)
  const server = serve(port)
  server.once('error', (error) => {
    console.error(error.message, 'Try npm start -- 5174')
    process.exitCode = 1
  })
  server.once('listening', () => {
    const url = 'http://127.0.0.1:' + port + '/'
    console.log('Orun is running at ' + url + '   Press Ctrl+C to stop.')
    if (process.argv.includes('--open') && process.platform === 'win32')
      spawn('rundll32.exe', ['url.dll,FileProtocolHandler', url], {
        detached: true,
        stdio: 'ignore',
      }).unref()
  })
}
