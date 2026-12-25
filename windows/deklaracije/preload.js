const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('PC', { radi: x => ipcRenderer.invoke('radi', x) });
