const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('vk', {
  getCfg: t => ipcRenderer.invoke('cfg:get', t),
  setCfg: (t, c) => ipcRenderer.send('cfg:set', t, c),
  onCfg: f => ipcRenderer.on('cfg', (e, t, c) => f(t, c)),
  getTimes: () => ipcRenderer.invoke('times:get'),
  onTimes: f => ipcRenderer.on('times', (e, j) => f(j)),
  settings: t => ipcRenderer.send('ui:settings', t),
  openApp: () => ipcRenderer.send('ui:app'),
  closeWidget: t => ipcRenderer.send('ui:close', t),
  openWidget: t => ipcRenderer.send('ui:open', t),
  getTop: () => ipcRenderer.invoke('top:get'),
  setTop: v => ipcRenderer.send('top:set', v)
});
