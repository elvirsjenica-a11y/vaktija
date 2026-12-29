// Video Studio za Windows 7, 8, 10, 11 - Elvir Fijuljanin (elvirfijuljanin@hotmail.com)
const { app, BrowserWindow, Menu, ipcMain, dialog, powerSaveBlocker } = require('electron');
const path = require('path');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
let win = null, blocker = null;
function create() {
  Menu.setApplicationMenu(null);
  win = new BrowserWindow({
    width: 1280, height: 860, minWidth: 420, minHeight: 600,
    title: 'Video Studio', icon: path.join(__dirname, 'icon.png'),
    autoHideMenuBar: true, backgroundColor: '#111216',
    webPreferences: { nodeIntegration: true, contextIsolation: false, sandbox: false, backgroundThrottling: false }
  });
  win.webContents.on('before-input-event', (e, inp) => {
    if (inp.type === 'keyDown' && inp.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
    if (inp.type === 'keyDown' && inp.key === 'Escape' && win.isFullScreen()) win.setFullScreen(false);
  });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.loadFile(path.join(__dirname, 'index.html'));
}
ipcMain.on('pick-folder', e => {
  const r = dialog.showOpenDialogSync(win, { title: 'Odaberi folder ili disk za spremanje', properties: ['openDirectory', 'createDirectory', 'promptToCreate'] });
  e.returnValue = r && r[0] ? r[0] : null;
});
ipcMain.on('awake', (e, on) => {
  if (on && blocker === null) blocker = powerSaveBlocker.start('prevent-display-sleep');
  if (!on && blocker !== null) { powerSaveBlocker.stop(blocker); blocker = null; }
});
app.whenReady().then(create);
app.on('window-all-closed', () => app.quit());
