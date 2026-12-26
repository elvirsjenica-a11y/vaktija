const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('PC', { radi: x => ipcRenderer.invoke('radi', x), claude: () => ipcRenderer.invoke('claude'), fajl: n => ipcRenderer.invoke('fajl', n), ostava: () => ipcRenderer.invoke('ostava') });
