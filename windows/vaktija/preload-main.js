const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('vkWidget', { push: j => ipcRenderer.send('times:push', j) });
