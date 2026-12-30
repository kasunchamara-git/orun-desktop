const { app, BrowserWindow } = require('electron')
let server, win
app
  .whenReady()
  .then(async () => {
    const { serve } = await import('../tools/serve.mjs')
    server = serve(5173)
    await require('node:events').once(server, 'listening')
    const origin = 'http://127.0.0.1:' + server.address().port
    win = new BrowserWindow({
      width: 1500,
      height: 920,
      autoHideMenuBar: true,
      backgroundColor: '#101920',
      webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false },
    })
    win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
    win.webContents.on('will-navigate', (e) => e.preventDefault())
    await win.loadURL(origin + '/')
  })
  .catch((e) => {
    console.error(e)
    app.quit()
  })
app.on('window-all-closed', () => app.quit())
app.on('before-quit', () => server?.close())
