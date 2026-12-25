const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('PC', { radi: x => ipcRenderer.invoke('radi', x), claude: () => ipcRenderer.invoke('claude'), ostava: () => ipcRenderer.invoke('ostava') });
