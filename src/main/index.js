import { app, shell, BrowserWindow, ipcMain, Notification, Tray, Menu, nativeImage, session } from 'electron'
import { join } from 'path'
import fs from 'fs'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import { autoUpdater } from 'electron-updater'
import icon from '../../resources/icon.ico?asset'

// ==========================================
// --- BACKGROUND THROTTLING BYPASS FIX ---
// ==========================================
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.commandLine.appendSwitch('disable-spell-checking');

// Global variables
let mainWindow = null;
let splashWindow = null;
let tray = null;
let isQuitting = false; 
let minimizeToTray = true; 

// ==========================================
// --- UPDATER CACHE CLEANUP ---
// ==========================================
function cleanUpUpdaterCache() {
  try {
    const localAppData = process.env.LOCALAPPDATA || join(app.getPath('appData'), '..', 'Local');
    const updaterDirPath = join(localAppData, 'oh-assistant-updater');
    
    if (fs.existsSync(updaterDirPath)) {
      fs.rmSync(updaterDirPath, { recursive: true, force: true });
    }
  } catch (error) {
    // Silently ignore if Windows is actively holding a file lock
  }
}

// ==========================================
// --- SPLASH SCREEN WINDOW ---
// ==========================================
function createSplashScreen() {
  splashWindow = new BrowserWindow({
    width: 380,
    height: 270,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: false,
    center: true,
    show: true,
    backgroundColor: '#00000000',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  const iconDataUrl = nativeImage.createFromPath(icon).toDataURL();

  const splashHTML = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        
        /* 1. Make the body entirely transparent */
        html, body {
          width: 100%;
          height: 100%;
          background: transparent !important;
          overflow: hidden;
          font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
          user-select: none;
        }

        /* 2. Create an inner container with padding so the shadow/corners have room */
        .container {
          width: 100%;
          height: 100%;
          padding: 15px; 
        }

        /* 3. Apply dark theme, border, and curved corners to the inner card */
        .splash-card {
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          background: #0b0b10;
          border: 2px solid #5dbcd2;
          border-radius: 14px;
          color: #ffffff;
          box-shadow: 0 0 25px rgba(93, 188, 210, 0.35);
        }

        .app-icon {
          width: 48px;
          height: 48px;
          margin-bottom: 12px;
          object-fit: contain;
          animation: pulse 1.6s ease-in-out infinite;
        }
        .title {
          font-size: 20px;
          font-weight: 800;
          letter-spacing: 2px;
          text-transform: uppercase;
        }
        .title span {
          color: #5dbcd2;
        }
        .status {
          font-size: 11px;
          color: #888899;
          margin-top: 6px;
          margin-bottom: 22px;
          letter-spacing: 1px;
        }
        .progress-track {
          width: 220px;
          height: 4px;
          background: #1a1a24;
          border-radius: 4px;
          overflow: hidden;
          position: relative;
        }
        .progress-fill {
          width: 45%;
          height: 100%;
          background: #5dbcd2;
          border-radius: 4px;
          position: absolute;
          animation: slide 1.2s ease-in-out infinite;
        }
        @keyframes slide {
          0% { left: -45%; }
          100% { left: 100%; }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.08); }
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="splash-card">
          <img class="app-icon" src="${iconDataUrl}" alt="App Icon" />
          <div class="title">OH <span>Assistant</span></div>
          <div class="status">INITIALIZING APP & TIMERS...</div>
          <div class="progress-track">
            <div class="progress-fill"></div>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  splashWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(splashHTML)}`);
}

// ==========================================
// --- MAIN APPLICATION WINDOW ---
// ==========================================
function createWindow(isHidden = false) {
  mainWindow = new BrowserWindow({
    width: 1000,
    height: 700,
    minWidth: 1000,
    minHeight: 700,
    title: 'OH Assistant',
    icon: icon,
    frame: false,
    show: false,
    backgroundColor: '#0b0b10',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      backgroundThrottling: false,
      spellcheck: false
    }
  });

  mainWindow.setMenu(null);

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url);
    return { action: 'deny' };
  });

  const startTime = Date.now();

  mainWindow.once('ready-to-show', () => {
    const elapsed = Date.now() - startTime;
    const remainingTime = Math.max(0, 3000 - elapsed);

    setTimeout(() => {
      if (splashWindow && !splashWindow.isDestroyed()) {
        splashWindow.close();
        splashWindow = null;
      }
      
      if (!isHidden) {
        mainWindow.show();
      }
    }, remainingTime);
  });

  mainWindow.on('close', (event) => {
    if (minimizeToTray && !isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL']);
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'));
  }
}

app.whenReady().then(() => {
  // Sweep leftover updater cache files
  cleanUpUpdaterCache();

  app.setAppUserModelId('com.ohassistant.app');
  electronApp.setAppUserModelId('com.ohassistant.app');

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window);
  });

  // System Behavior Listeners
  ipcMain.on('set-tray-behavior', (event, enable) => {
    minimizeToTray = enable;
  });

  ipcMain.on('set-run-on-startup', (event, enable) => {
    app.setLoginItemSettings({
      openAtLogin: enable,
      path: app.getPath('exe'),
      args: ['--hidden']
    });
  });

  // Custom Window Controls
  ipcMain.on('window-minimize', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (win) {
      win.minimize();
    }
  });

  ipcMain.on('window-maximize', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (win) {
      if (win.isMaximized()) win.unmaximize();
      else win.maximize();
    }
  });

  ipcMain.on('window-close', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (win) win.close();
  });

  // Native OS Notification Handler
  ipcMain.on('show-notification', (event, title, body) => {
    new Notification({ 
      title: title, 
      body: body, 
      icon: icon, 
      silent: true 
    }).show();
  });

  // ==========================================
  // --- FACTORY RESET HANDLER ---
  // ==========================================
  ipcMain.on('factory-reset', async () => {
    try {
      await session.defaultSession.clearStorageData();

      if (app.isPackaged) {
        app.relaunch();
        app.exit(0);
      } else {
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.reloadIgnoringCache();
        }
      }
    } catch (error) {
      console.error('Failed to factory reset:', error);
    }
  });

  // ==========================================
  // --- DISCORD-STYLE AUTO UPDATER ---
  // ==========================================
  if (app.isPackaged) {
    // Check and download updates quietly in background
    autoUpdater.checkForUpdates();

    // When download completes, notify the React frontend
    autoUpdater.on('update-downloaded', () => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('update-ready');
      }
    });
  }

  // Listener when user clicks 'Update Ready' in React Navbar
  // ==========================================
  // --- RESTART & INSTALL HANDLER ---
  // ==========================================
  ipcMain.on('restart-and-install', () => {
    if (app.isPackaged) {
      // If compiled to .exe, run the real installer
      autoUpdater.quitAndInstall();
    } else {
      // DEV MODE MOCK: Just reload the React window cleanly!
      if (mainWindow && !mainWindow.isDestroyed()) {
        if (process.env['ELECTRON_RENDERER_URL']) {
          mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL']);
        } else {
          mainWindow.webContents.reload();
        }
      }
    }
  });

  // Overlay Window Engine
  ipcMain.on('spawn-overlay', (event, taskName) => {
    const { screen } = require('electron');
    const primaryDisplay = screen.getPrimaryDisplay();
    const { width } = primaryDisplay.workAreaSize;

    const overlayWindow = new BrowserWindow({
      width: 800, height: 150, x: Math.floor((width - 800) / 2), y: 50, 
      transparent: true, frame: false, alwaysOnTop: true, skipTaskbar: true, focusable: false,
      backgroundColor: '#00000000',
      webPreferences: { nodeIntegration: false, contextIsolation: true }
    });

    overlayWindow.setMenu(null);
    overlayWindow.setIgnoreMouseEvents(true, { forward: true });

    const overlayHTML = `
      <!DOCTYPE html><html><head><style>
        body { margin: 0; padding: 0; overflow: hidden; display: flex; justify-content: center; align-items: center; height: 100vh; font-family: 'Segoe UI', sans-serif; background: transparent; }
        .toast { background: rgba(11, 11, 16, 0.92); border: 2px solid #5dbcd2; border-radius: 12px; padding: 20px 40px; color: white; font-size: 26px; font-weight: bold; box-shadow: 0 0 30px rgba(93, 188, 210, 0.3); text-transform: uppercase; letter-spacing: 1.5px; display: flex; align-items: center; gap: 15px; animation: fadeInOut 60s forwards; }
        @keyframes fadeInOut { 0% { opacity: 0; transform: translateY(-20px); } 2% { opacity: 1; transform: translateY(0); } 95% { opacity: 1; transform: translateY(0); } 100% { opacity: 0; transform: translateY(-20px); } }
      </style></head><body><div class="toast"><span>⏰</span> REMINDER: ${taskName}</div></body></html>
    `;

    overlayWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(overlayHTML)}`);
    setTimeout(() => { if (!overlayWindow.isDestroyed()) overlayWindow.close(); }, 61000);
  });

  const isHiddenLaunch = process.argv.includes('--hidden');

  if (isHiddenLaunch) {
    createWindow(true);
  } else {
    createSplashScreen();
    createWindow(false);
  }

  // System Tray
  tray = new Tray(icon);
  
  const contextMenu = Menu.buildFromTemplate([
    { 
      label: 'Open OH Assistant', 
      click: () => {
        if (mainWindow) {
          if (mainWindow.isMinimized()) mainWindow.restore();
          mainWindow.show();
          mainWindow.focus();
        }
      } 
    },
    { type: 'separator' },
    { label: 'Quit OH Assistant', click: () => { isQuitting = true; app.quit(); } }
  ]);
  
  tray.setToolTip('OH Assistant - Background Alarms Active');
  tray.setContextMenu(contextMenu);
  tray.on('double-click', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});