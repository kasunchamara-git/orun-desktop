// Desktop builds are opt-in. Neither this tool nor Electron runs during npm start.
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import {
  constants,
  createReadStream,
  writeFileSync,
  mkdirSync,
  copyFileSync,
  readFileSync,
  mkdtempSync,
  existsSync,
  rmSync,
  renameSync,
  cpSync,
  readdirSync,
  statSync,
} from 'node:fs'
import { join, resolve, basename, relative } from 'node:path'
import { plans } from '../public/game/places.js'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const { version } = JSON.parse(readFileSync('package.json'))
const hd = process.argv.includes('--hd'),
  win = process.platform === 'win32'
const output = resolve('release', hd ? 'hd' : 'standard')
const cache = resolve('.build-cache')
for (const dir of [output, cache]) mkdirSync(dir, { recursive: true })
const run = (cmd, ...args) => execFileSync(cmd, args, { stdio: 'inherit' })
async function hash(file) {
  const digest = createHash('sha256')
  for await (const chunk of createReadStream(file)) digest.update(chunk)
  return digest.digest('hex')
}
async function extract(url, sha, dest) {
  const file = join(cache, basename(url))
  if (!existsSync(file) || (await hash(file)) !== sha) {
    const part = file + '.part'
    run(
      win ? 'curl.exe' : 'curl',
      '--proto',
      '=https',
      '--proto-redir',
      '=https',
      '-fL',
      '--retry',
      '3',
      '-o',
      part,
      url,
    )
    if ((await hash(part)) !== sha) throw Error('Incorrect archive checksum for ' + basename(file))
    renameSync(part, file)
  }
  mkdirSync(dest, { recursive: true })
  if (win) run('tar.exe', '-xf', file, '-C', dest)
  else run('unzip', '-q', file, '-d', dest)
}
const stage = mkdtempSync(join(cache, 'stage-'))
const runtime = join(stage, 'runtime')
const app = join(runtime, 'resources', 'app')
const exe = join(output, 'Orun-Setup-' + version + '-x64.exe')
try {
  await extract(
    'https://github.com/electron/electron/releases/download/v45.8.3/electron-v45.8.3-win32-x64.zip',
    'ecd177071a451c969516cc945187ea1c9dcd5c95804c852081e8d36a994c7600',
    runtime,
  )
  if (win)
    await extract(
      'https://downloads.sourceforge.net/project/nsis/NSIS%203/3.11/nsis-3.11.zip',
      'c7d27f780ddb6cffb4730138cd1591e841f4b7edb155856901cdf5f214394fa1',
      stage,
    )
  renameSync(join(runtime, 'electron.exe'), join(runtime, 'Orun.exe'))
  rmSync(join(runtime, 'resources/default_app.asar'), { force: true })
  mkdirSync(app, { recursive: true })
  writeFileSync(
    join(app, 'package.json'),
    JSON.stringify({
      name: 'orun-desktop',
      productName: 'Orun',
      version,
      type: 'module',
      main: 'desktop/main.cjs',
    }),
  )
  const bank = resolve('public/assets/stonework')
  let bytes = 0
  for (const file of ['desktop/main.cjs', 'desktop/Orun.ico', 'tools/serve.mjs', 'public']) {
    cpSync(resolve(file), join(app, file), {
      recursive: true,
      filter(path) {
        if (path === bank) return false
        if (statSync(path).isFile()) bytes += statSync(path).size
        if (bytes > 1_400_000_000)
          throw Error(
            'Core exceeds the NSIS allowance. Move optional custom packs outside public before packaging.',
          )
        return true
      },
    })
  }
  // Generate an exact removal list. Never recursively delete a player’s custom files.
  const removals = []
  const pack = 'runtime\\resources\\app\\public\\assets\\stonework'
  const files = plans.map((_, id) => id + '.stone').concat('catalog.json')
  for (const f of files) removals.push('Delete "$INSTDIR\\' + pack + '\\' + f + '"')
  removals.push('RMDir "$INSTDIR\\' + pack + '"')
  function inventory(dir) {
    for (const f of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, f.name)
      if (f.isDirectory()) inventory(path)
      else if (!f.isFile()) throw Error('Unsupported link ' + f.name)
      else removals.push('Delete "$INSTDIR\\' + nsis(path) + '"')
    }
    removals.push('RMDir "$INSTDIR\\' + nsis(dir) + '"')
  }
  function nsis(path) {
    const name = relative(stage, path)
    if (/["$\r\n]/.test(name)) throw Error('Unsupported filename ' + name)
    return name.replaceAll('/', '\\')
  }
  inventory(runtime)
  writeFileSync(join(stage, 'remove.nsh'), removals.join('\n') + '\n')
  if (hd) {
    const sidecar = join(output, 'Orun-Data')
    mkdirSync(sidecar, { recursive: true })
    for (const f of files) copyFileSync(join(bank, f), join(sidecar, f), constants.COPYFILE_FICLONE)
    writeFileSync(
      join(stage, 'pack.nsh'),
      files
        .map(
          (f) =>
            'ClearErrors\nCopyFiles /SILENT "$EXEDIR\\Orun-Data\\' +
            f +
            '" "$INSTDIR\\' +
            pack +
            '"\nIfErrors copyFailed',
        )
        .join('\n') + '\n',
    )
  }
  const flags = {
    BUILD: stage,
    OUTPUT: exe,
    VERSION: version,
    ICON: resolve('desktop/Orun.ico'),
    ...(hd ? { HD: '1' } : {}),
  }
  run(
    win ? join(stage, 'nsis-3.11/Bin/makensis.exe') : 'makensis',
    win ? '/V2' : '-V2',
    ...Object.entries(flags).map(([k, v]) => (win ? '/D' : '-D') + k + '=' + v),
    resolve('desktop/setup.nsi'),
  )
  writeFileSync(exe + '.sha256', (await hash(exe)) + '  ' + basename(exe) + '\n')
  console.log('Windows x64 setup built at ' + exe)
  if (hd) console.log('Keep Orun-Data beside the installer.')
} finally {
  rmSync(stage, { recursive: true, force: true })
}
