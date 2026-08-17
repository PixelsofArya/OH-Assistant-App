import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// Custom APIs for renderer
const api = {
  minimize: () => ipcRenderer.send('window-minimize'),
  maximize: () => ipcRenderer.send('window-maximize'),
  close: () => ipcRenderer.send('window-close'),
  
  sendNotification: (title, body) => ipcRenderer.send('show-notification', title, body),
  spawnOverlay: (taskName) => ipcRenderer.send('spawn-overlay', taskName),

  // Expose System Behavior Triggers
  setTrayBehavior: (enable) => ipcRenderer.send('set-tray-behavior', enable),
  setStartupBehavior: (enable) => ipcRenderer.send('set-run-on-startup', enable),
  
  factoryReset: () => ipcRenderer.send('factory-reset'),

  // ==========================================
  // --- AUTO UPDATER IPC ---
  // ==========================================
  onUpdateReady: (callback) => {
    ipcRenderer.on('update-ready', () => callback());
  },
  restartAndInstall: () => ipcRenderer.send('restart-and-install')
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  window.electron = electronAPI
  window.api = api
}