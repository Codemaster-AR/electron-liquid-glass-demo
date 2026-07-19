const { app, BrowserWindow } = require('electron');
const path = require('path');

// Platform detection
const isMac = process.platform === 'darwin';
const isWin = process.platform === 'win32';

// Only require liquidGlass on macOS to avoid errors on other platforms
let liquidGlass;
if (isMac) {
  try {
    liquidGlass = require('electron-liquid-glass').default || require('electron-liquid-glass');
  } catch (e) {
    console.error('Failed to load electron-liquid-glass:', e);
  }
}

function createWindow() {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    transparent: true,
    frame: false,
    // Windows 11 Native Acrylic/Mica support (Electron 20+)
    backgroundMaterial: isWin ? 'acrylic' : 'none',
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  // macOS traffic lights visibility when frameless
  if (isMac) {
    win.setWindowButtonVisibility(true);
  }

  win.loadFile('index.html');

  win.webContents.once('did-finish-load', () => {
    if (isMac && liquidGlass) {
      try {
        const handle = win.getNativeWindowHandle();
        const glassId = liquidGlass.addView(handle, {
          cornerRadius: 16,
          tintColor: '#ffffff05',
          opaque: false
        });
        
        // Apply the "liquid" variant
        liquidGlass.unstable_setVariant(glassId, 2);
        
        console.log('macOS: Liquid glass applied with ID:', glassId, 'Variant: 2');
      } catch (err) {
        console.error('macOS: Failed to apply liquid glass:', err);
      }
    } else if (isWin) {
      console.log('Windows: Acrylic effect enabled via backgroundMaterial');
      // For older Windows 11 versions or if transparency is tricky:
      // win.setBackgroundMaterial('acrylic');
    }
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
