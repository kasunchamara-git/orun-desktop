const { app, BrowserWindow, dialog } = require('electron')
if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  let server, win
  app.on('second-instance', () => {
    if (win?.isMinimized()) win.restore()
    win?.focus()
  })
  app
    .whenReady()
    .then(async () => {
      const { serve } = await import('../tools/serve.mjs')
      server = serve(51731)
      await require('node:events').once(server, 'listening')
      const origin = 'http://127.0.0.1:' + server.address().port
      win = new BrowserWindow({
        title: 'Orun · The Debt of Rain',
        icon: require('node:path').join(__dirname, 'Orun.ico'),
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
      dialog.showErrorBox(
        'Orun could not start',
        e.code === 'EADDRINUSE'
          ? 'Local port 51731 is already in use. Close the other application and start Orun again.'
          : e.message,
      )
      app.quit()
    })
  app.on('window-all-closed', () => app.quit())
  app.on('before-quit', () => server?.close())
}
