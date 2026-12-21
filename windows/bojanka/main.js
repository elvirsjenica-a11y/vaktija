const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
function create() {
  Menu.setApplicationMenu(null);
  const w = new BrowserWindow({
    width: 1100, height: 780, minWidth: 360, minHeight: 600,
    title: 'Ilmudin bojanka', icon: path.join(__dirname, 'icon.png'),
    autoHideMenuBar: true
  });
  w.loadFile(path.join(__dirname, 'index.html'));
}
app.whenReady().then(create);
app.on('window-all-closed', () => app.quit());
