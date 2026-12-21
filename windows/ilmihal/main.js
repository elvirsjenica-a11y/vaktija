const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
function create() {
  Menu.setApplicationMenu(null);
  const w = new BrowserWindow({
    width: 1100, height: 900, minWidth: 400, minHeight: 600,
    title: 'Rabbi zidni ilma – Gospodaru moj, povećaj mi znanje', icon: path.join(__dirname, 'icon.png'),
    autoHideMenuBar: true, backgroundColor: '#071d36'
  });
  w.webContents.on('before-input-event', (e, inp) => {
    if (inp.type === 'keyDown' && inp.key === 'F11') { w.setFullScreen(!w.isFullScreen()); e.preventDefault(); }
    if (inp.type === 'keyDown' && inp.key === 'Escape' && w.isFullScreen()) { w.setFullScreen(false); }
  });
  w.on('page-title-updated', (e) => e.preventDefault());
  w.loadFile(path.join(__dirname, 'index.html'));
}
app.whenReady().then(create);
app.on('window-all-closed', () => app.quit());
