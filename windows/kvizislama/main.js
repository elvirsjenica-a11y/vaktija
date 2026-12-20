const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
function create() {
  Menu.setApplicationMenu(null);
  const w = new BrowserWindow({
    width: 1200, height: 860, minWidth: 400, minHeight: 600,
    title: 'Kviz Islama', icon: path.join(__dirname, 'icon.png'),
    autoHideMenuBar: true, backgroundColor: '#120a4a'
  });
  w.webContents.on('before-input-event', (e, inp) => {
    if (inp.type === 'keyDown' && inp.key === 'F11') { w.setFullScreen(!w.isFullScreen()); e.preventDefault(); }
    if (inp.type === 'keyDown' && inp.key === 'Escape' && w.isFullScreen()) { w.setFullScreen(false); }
  });
  w.loadFile(path.join(__dirname, 'index.html'));
}
app.whenReady().then(create);
app.on('window-all-closed', () => app.quit());
