const { app, BrowserWindow, Menu, Tray, ipcMain, nativeImage, screen } = require('electron');
const path = require('path');
const fs = require('fs');

app.disableHardwareAcceleration();
app.commandLine.appendSwitch('disable-gpu');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
if (!app.requestSingleInstanceLock()) { app.quit(); process.exit(0); }

const FILE = () => path.join(app.getPath('userData'), 'postavke.json');
let P = { bounds: {}, show: { sat: true, kal: true }, cfg: {}, top: false, autostart: true, first: true };
try { P = Object.assign(P, JSON.parse(fs.readFileSync(FILE(), 'utf8'))); } catch (e) {}
let saveT;
function save() { clearTimeout(saveT); saveT = setTimeout(() => { try { fs.writeFileSync(FILE(), JSON.stringify(P)); } catch (e) {} }, 400); }

let mainWin = null, tray = null, quitting = false, times = '[]';
const W = {}, S = {};
const hidden = process.argv.includes('--hidden');
const preload = path.join(__dirname, 'preload.js');

function createMain() {
  mainWin = new BrowserWindow({
    width: 1100, height: 720, minWidth: 360, minHeight: 500, show: false,
    title: 'Vaktija', icon: path.join(__dirname, 'icon.png'), autoHideMenuBar: false,
    webPreferences: { preload: path.join(__dirname, 'preload-main.js'), contextIsolation: true, backgroundThrottling: false }
  });
  mainWin.loadFile(path.join(__dirname, 'app', 'index.html'));
  mainWin.webContents.on('did-finish-load', () => {
    mainWin.webContents.executeJavaScript(`(function(){
      function push(){try{var v=window.__v,all=[];[-1,0,1,2].forEach(function(o){v.sched(o).rows.forEach(function(r){if(r.target)all.push({n:r.name,at:r.inst})})});
        window.vkWidget.push(JSON.stringify(all))}catch(e){}}
      if(window.vkWidget){setInterval(push,15000);setTimeout(push,1200);setTimeout(push,5000)}})();`).catch(() => {});
  });
  mainWin.on('close', e => { if (!quitting) { e.preventDefault(); mainWin.hide(); } });
  mainWin.webContents.on('render-process-gone', () => { try { mainWin.reload(); } catch (e) {} });
  if (!hidden) mainWin.once('ready-to-show', () => mainWin.show());
}

function showMain() { if (!mainWin) return; if (mainWin.isMinimized()) mainWin.restore(); mainWin.show(); mainWin.focus(); }

function defBounds(t) {
  const a = screen.getPrimaryDisplay().workArea;
  return t === 'sat' ? { width: 440, height: 200, x: a.x + a.width - 460, y: a.y + 30 }
                     : { width: 360, height: 140, x: a.x + a.width - 380, y: a.y + 250 };
}

function openWidget(t) {
  if (W[t]) { W[t].show(); return; }
  const b = P.bounds[t] || defBounds(t);
  const w = new BrowserWindow(Object.assign({}, b, {
    frame: false, transparent: true, hasShadow: false, resizable: true, skipTaskbar: true,
    alwaysOnTop: !!P.top, minWidth: 100, minHeight: 40, show: false, title: 'Vaktija vidžet',
    webPreferences: { preload, contextIsolation: true, backgroundThrottling: false }
  }));
  W[t] = w;
  w.setMenu(null);
  w.loadFile(path.join(__dirname, 'widget.html'), { query: { t } });
  w.once('ready-to-show', () => w.show());
  const keep = () => { P.bounds[t] = w.getBounds(); save(); };
  w.on('moved', keep); w.on('resized', keep);
  w.on('closed', () => { W[t] = null; if (!quitting) refreshTray(); });
  refreshTray();
}

function toggleWidget(t, on) {
  P.show[t] = !!on; save();
  if (on) openWidget(t); else closeWidget(t);
  refreshTray();
}

function closeWidget(t) { if (W[t]) W[t].close(); }

function openSettings(t) {
  if (S[t]) { S[t].show(); S[t].focus(); return; }
  const w = new BrowserWindow({
    width: 600, height: 780, title: t === 'sat' ? 'Vaktija: postavke vidžeta sata' : 'Vaktija: postavke kaligrafije',
    icon: path.join(__dirname, 'icon.png'), autoHideMenuBar: true,
    webPreferences: { preload, contextIsolation: true }
  });
  S[t] = w; w.setMenu(null);
  w.loadFile(path.join(__dirname, 'settings.html'), { query: { t } });
  w.on('closed', () => { S[t] = null; });
}

function setTop(v) {
  P.top = !!v; save();
  Object.keys(W).forEach(k => { if (W[k]) W[k].setAlwaysOnTop(P.top); });
  refreshTray();
}

function setAuto(v) {
  P.autostart = !!v; save();
  try { app.setLoginItemSettings({ openAtLogin: P.autostart, args: ['--hidden'] }); } catch (e) {}
  refreshTray();
}

function buildMenu() {
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: 'Vidžeti', submenu: [
      { label: 'Prikaži vidžet sata i odbrojavanja', click: () => toggleWidget('sat', true) },
      { label: 'Prikaži vidžet kaligrafije', click: () => toggleWidget('kal', true) },
      { type: 'separator' },
      { label: 'Postavke vidžeta sata…', click: () => openSettings('sat') },
      { label: 'Postavke kaligrafije…', click: () => openSettings('kal') },
      { type: 'separator' },
      { label: 'Skrij vidžet sata', click: () => toggleWidget('sat', false) },
      { label: 'Skrij vidžet kaligrafije', click: () => toggleWidget('kal', false) }
    ] },
    { label: 'Program', submenu: [
      { label: 'Sakrij u traku pored sata', click: () => mainWin && mainWin.hide() },
      { label: 'Izlaz', click: () => { quitting = true; app.quit(); } }
    ] }
  ]));
}

function refreshTray() {
  if (!tray) return;
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Otvori Vaktiju', click: showMain },
    { type: 'separator' },
    { label: 'Vidžet: sat i odbrojavanje', type: 'checkbox', checked: !!P.show.sat, click: i => toggleWidget('sat', i.checked) },
    { label: 'Vidžet: kaligrafija', type: 'checkbox', checked: !!P.show.kal, click: i => toggleWidget('kal', i.checked) },
    { label: 'Postavke vidžeta sata…', click: () => openSettings('sat') },
    { label: 'Postavke kaligrafije…', click: () => openSettings('kal') },
    { label: 'Vidžeti uvijek na vrhu', type: 'checkbox', checked: !!P.top, click: i => setTop(i.checked) },
    { label: 'Pokreni sa Windowsom', type: 'checkbox', checked: !!P.autostart, click: i => setAuto(i.checked) },
    { type: 'separator' },
    { label: 'Izlaz', click: () => { quitting = true; app.quit(); } }
  ]));
}

ipcMain.handle('cfg:get', (e, t) => P.cfg[t] || null);
ipcMain.on('cfg:set', (e, t, c) => {
  P.cfg[t] = c; save();
  [W[t], S[t]].forEach(w => { if (w && !w.isDestroyed() && w.webContents !== e.sender) w.webContents.send('cfg', t, c); });
  if (W[t] && !W[t].isDestroyed() && W[t].webContents === e.sender && S[t]) S[t].webContents.send('cfg', t, c);
});
ipcMain.handle('times:get', () => times);
ipcMain.on('times:push', (e, j) => { times = j; Object.keys(W).forEach(k => { if (W[k]) W[k].webContents.send('times', j); }); });
ipcMain.on('ui:settings', (e, t) => openSettings(t));
ipcMain.on('ui:app', showMain);
ipcMain.on('ui:close', (e, t) => closeWidget(t));
ipcMain.on('ui:open', (e, t) => openWidget(t));
ipcMain.handle('top:get', () => !!P.top);
ipcMain.on('top:set', (e, v) => setTop(v));

app.on('second-instance', showMain);
app.whenReady().then(() => {
  createMain();
  tray = new Tray(nativeImage.createFromPath(path.join(__dirname, 'icon.png')).resize({ width: 16, height: 16 }));
  tray.setToolTip('Vaktija');
  tray.on('click', showMain);
  if (P.first) { P.first = false; save(); setAuto(true); }
  refreshTray();
  buildMenu();
  if (P.show.sat) openWidget('sat');
  if (P.show.kal) openWidget('kal');
});
app.on('before-quit', () => { quitting = true; });
app.on('window-all-closed', e => { if (!quitting) e.preventDefault(); });
