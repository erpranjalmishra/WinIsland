const { execFile } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const sharp = require('sharp');
const {
  app,
  BrowserWindow,
  Menu,
  Tray,
  clipboard,
  desktopCapturer,
  dialog,
  globalShortcut,
  ipcMain,
  nativeImage,
  screen,
  session,
  shell,
} = require('electron');

const { ConfigStore } = require('./configStore');
const { NativeBridge } = require('./nativeBridge');
const { BeamServer } = require('./beamServer');
const { TimerManager } = require('./timerManager');
const { ClipboardWatcher } = require('./clipboardWatcher');
const { DownloadsWatcher } = require('./downloadsWatcher');
const { pickBestInterface, generateQrSvgAndDataUrl } = require('./networkInfo');
const {
  inspectFile,
  compressVideo,
  extractAudio,
  muteVideo,
  makeGif,
  compressImage,
  copyPathsWithProgress,
  formatBytes,
} = require('./mediaProcessor');

const WIN_WIDTH = 800;
const WIN_HEIGHT = 510;

let mainWindow = null;
let tray = null;
let isQuitting = false;

let configStore = null;
let nativeBridge = null;
let beamServer = null;
let timerManager = null;
let clipboardWatcher = null;
let downloadsWatcher = null;

let hitRects = [{ x: 255, y: 4, width: 250, height: 38 }];
let forceInteractive = false;
let lastIgnoreMouse = null;
let lastMagnetActive = false;
let hitTestTimer = null;
let dragIconPath = null;
let trayIconPath = null;

function resolveAssetsDir() {
  return path.resolve(__dirname, '..', '..', 'assets');
}

function resolveNativeExe() {
  return path.resolve(__dirname, '..', '..', 'native', 'bin', 'WinIslandBridge.exe');
}

async function ensureIcons() {
  const assetsDir = resolveAssetsDir();
  fs.mkdirSync(assetsDir, { recursive: true });

  trayIconPath = path.join(assetsDir, 'tray-icon.png');
  dragIconPath = path.join(assetsDir, 'drag-file.png');

  if (!fs.existsSync(trayIconPath)) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#38bdf8"/>
          <stop offset="55%" stop-color="#818cf8"/>
          <stop offset="100%" stop-color="#f472b6"/>
        </linearGradient>
      </defs>
      <rect x="4" y="16" width="56" height="32" rx="16" fill="#090b10" stroke="url(#g)" stroke-width="4"/>
      <rect x="17" y="25" width="5" height="14" rx="2.5" fill="#38bdf8"/>
      <rect x="26" y="21" width="5" height="22" rx="2.5" fill="#818cf8"/>
      <rect x="35" y="24" width="5" height="16" rx="2.5" fill="#c084fc"/>
      <rect x="44" y="27" width="5" height="10" rx="2.5" fill="#f472b6"/>
    </svg>`;
    await sharp(Buffer.from(svg)).png().toFile(trayIconPath);
  }

  if (!fs.existsSync(dragIconPath)) {
    const fileSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
      <rect x="12" y="6" width="40" height="52" rx="8" fill="#111827" stroke="#38bdf8" stroke-width="3"/>
      <path d="M24 30h16M24 38h12" stroke="#94a3b8" stroke-width="3" stroke-linecap="round"/>
    </svg>`;
    await sharp(Buffer.from(fileSvg)).png().toFile(dragIconPath);
  }
}

function getTargetDisplay() {
  const displays = screen.getAllDisplays();
  const cfg = configStore.get();
  if (cfg.displayId != null) {
    const match = displays.find((d) => d.id === cfg.displayId);
    if (match) return match;
  }
  return screen.getPrimaryDisplay();
}

function positionIslandWindow() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  const display = getTargetDisplay();
  const cfg = configStore.get();
  const x = Math.round(display.bounds.x + (display.bounds.width - WIN_WIDTH) / 2);
  const y = Math.round(display.bounds.y + (Number(cfg.topMargin) || 6));
  mainWindow.setBounds({ x, y, width: WIN_WIDTH, height: WIN_HEIGHT });
}

function emit(channel, payload) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send(channel, payload);
  }
}

function setupClickThroughLoop() {
  if (hitTestTimer) clearInterval(hitTestTimer);
  hitTestTimer = setInterval(() => {
    if (!mainWindow || mainWindow.isDestroyed() || !mainWindow.isVisible()) return;
    const bounds = mainWindow.getBounds();
    const cursor = screen.getCursorScreenPoint();
    const lx = cursor.x - bounds.x;
    const ly = cursor.y - bounds.y;

    const pad = 8;
    const insideAnyRect = hitRects.some(
      (r) =>
        lx >= r.x - pad &&
        lx <= r.x + r.width + pad &&
        ly >= r.y - pad &&
        ly <= r.y + r.height + pad
    );

    const cfg = configStore.get();
    const isDragging = Boolean(nativeBridge?.getLatest()?.mouseDown);
    const inDragMagnet =
      cfg.autoExpandOnDrag &&
      isDragging &&
      lx >= WIN_WIDTH / 2 - 200 &&
      lx <= WIN_WIDTH / 2 + 200 &&
      ly >= -6 &&
      ly <= 58;

    if (inDragMagnet !== lastMagnetActive) {
      lastMagnetActive = inDragMagnet;
      emit('island:drag-magnet', inDragMagnet);
    }

    const shouldIgnore = !(forceInteractive || insideAnyRect || inDragMagnet);
    if (shouldIgnore !== lastIgnoreMouse) {
      lastIgnoreMouse = shouldIgnore;
      if (shouldIgnore) {
        mainWindow.setIgnoreMouseEvents(true, { forward: true });
      } else {
        mainWindow.setIgnoreMouseEvents(false);
      }
    }
  }, 28);
}

function buildNetworkSnapshot() {
  const cfg = configStore.get();
  const net = pickBestInterface(cfg.selectedInterfaceIp);
  return {
    selected: net.selected,
    interfaces: net.all,
    port: beamServer?.port || cfg.port,
  };
}

function rebuildTrayMenu() {
  if (!tray) return;
  const displays = screen.getAllDisplays();
  const cfg = configStore.get();

  const displaySubmenu = displays.map((d, idx) => ({
    label: `Display ${idx + 1} (${d.bounds.width}×${d.bounds.height})${d.id === getTargetDisplay().id ? ' ✓' : ''}`,
    click: () => {
      configStore.update({ displayId: d.id });
      positionIslandWindow();
      rebuildTrayMenu();
    },
  }));

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Toggle Expand / Collapse (Alt+I)',
      click: () => emit('island:command', { type: 'toggle-expand' }),
    },
    {
      label: mainWindow?.isVisible() ? 'Hide WinIsland' : 'Show WinIsland',
      click: () => {
        if (!mainWindow) return;
        if (mainWindow.isVisible()) mainWindow.hide();
        else {
          mainWindow.showInactive();
          positionIslandWindow();
        }
        rebuildTrayMenu();
      },
    },
    { type: 'separator' },
    {
      label: 'Switch Monitor',
      submenu: displaySubmenu,
    },
    {
      label: 'Open Output Folder',
      click: () => shell.openPath(cfg.outputDir),
    },
    {
      label: 'Reset Position',
      click: () => positionIslandWindow(),
    },
    { type: 'separator' },
    {
      label: 'Quit WinIsland',
      click: () => {
        isQuitting = true;
        app.quit();
      },
    },
  ]);
  tray.setContextMenu(contextMenu);
}

function registerIpc() {
  ipcMain.on('island:pill-rects', (_evt, rects) => {
    if (!Array.isArray(rects)) return;
    const valid = rects
      .filter((r) => r && typeof r.x === 'number' && typeof r.width === 'number' && r.width > 0 && r.height > 0)
      .map((r) => ({ x: r.x, y: r.y, width: r.width, height: r.height }));
    if (valid.length) hitRects = valid;
  });

  ipcMain.on('island:set-interactive', (_evt, interactive) => {
    forceInteractive = Boolean(interactive);
  });

  ipcMain.on('tray:drag-out', (event, filePath) => {
    if (!filePath || !fs.existsSync(filePath)) return;
    const icon = dragIconPath && fs.existsSync(dragIconPath) ? dragIconPath : nativeImage.createEmpty();
    event.sender.startDrag({
      file: filePath,
      icon,
    });
  });

  ipcMain.handle('app:get-state', async () => {
    return {
      config: configStore.get(),
      native: nativeBridge.getLatest(),
      timer: timerManager.getState(),
      clips: clipboardWatcher.getHistory(),
      network: buildNetworkSnapshot(),
      displays: screen.getAllDisplays().map((d, idx) => ({
        id: d.id,
        label: `Display ${idx + 1} (${d.bounds.width}×${d.bounds.height})`,
      })),
    };
  });

  ipcMain.handle('app:update-config', async (_evt, partial) => {
    const next = configStore.update(partial || {});
    if (partial?.outputDir) {
      beamServer.setOutputDir(next.outputDir);
      clipboardWatcher.setClipsDir(path.join(next.outputDir, 'Clips'));
    }
    if (partial?.displayId !== undefined || partial?.topMargin !== undefined) {
      positionIslandWindow();
      rebuildTrayMenu();
    }
    const payload = {
      config: next,
      network: buildNetworkSnapshot(),
    };
    emit('app:config-updated', payload);
    return payload;
  });

  ipcMain.handle('media:action', async (_evt, cmd, extra) => nativeBridge.sendCommand(cmd, extra || {}));
  ipcMain.handle('media:set-volume', async (_evt, level) => nativeBridge.sendCommand('setVolume', { level: Number(level) }));
  ipcMain.handle('media:toggle-mute', async () => nativeBridge.sendCommand('toggleMute'));

  ipcMain.handle('system:set-awake', async (_evt, enabled) => nativeBridge.sendCommand('setAwake', { enabled: Boolean(enabled) }));

  ipcMain.handle('system:launch-tool', async (_evt, tool) => {
    if (tool === 'snip') {
      shell.openExternal('ms-screenclip:');
      return true;
    }
    if (tool === 'calc') {
      execFile('calc.exe', [], { windowsHide: false }, () => {});
      return true;
    }
    if (tool === 'downloads') {
      await shell.openPath(path.join(os.homedir(), 'Downloads'));
      return true;
    }
    return false;
  });

  ipcMain.handle('app:open-external', async (_evt, rawUrl) => {
    try {
      const u = new URL(String(rawUrl || ''));
      if (u.protocol === 'http:' || u.protocol === 'https:') {
        await shell.openExternal(u.toString());
        return true;
      }
    } catch {
      // Ignore invalid URL
    }
    return false;
  });

  ipcMain.handle('tray:pick-files', async () => {
    if (!mainWindow) return [];
    const res = await dialog.showOpenDialog(mainWindow, {
      title: 'Drop or Choose Files for WinIsland',
      properties: ['openFile', 'multiSelections'],
    });
    if (res.canceled || !res.filePaths?.length) return [];
    const items = [];
    for (const fp of res.filePaths) {
      items.push(await inspectFile(fp));
    }
    return items;
  });

  ipcMain.handle('tray:inspect-files', async (_evt, paths) => {
    const out = [];
    for (const fp of paths || []) {
      if (!fp || !fs.existsSync(fp)) continue;
      out.push(await inspectFile(fp));
    }
    return out;
  });

  ipcMain.handle('tray:process-media', async (_evt, { jobId, filePath, action, option }) => {
    const cfg = configStore.get();
    const outDir = cfg.outputDir;
    const onProgress = (progress) => {
      emit('tray:job-progress', { jobId, progress });
    };

    try {
      let result;
      if (action === 'compress-video') result = await compressVideo(filePath, option || 'balanced', outDir, onProgress);
      else if (action === 'extract-audio') result = await extractAudio(filePath, option || 'mp3', outDir, onProgress);
      else if (action === 'mute-video') result = await muteVideo(filePath, outDir, onProgress);
      else if (action === 'make-gif') result = await makeGif(filePath, outDir, onProgress);
      else if (action === 'compress-image') result = await compressImage(filePath, option || 'webp', outDir);
      else throw new Error(`Unknown action: ${action}`);
      return { ok: true, result };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle('tray:share-qr', async (_evt, filePath) => {
    const record = beamServer.shareFile(filePath);
    const net = buildNetworkSnapshot();
    const url = `http://${net.selected.address}:${net.port}/beam/${record.token}`;
    const qr = await generateQrSvgAndDataUrl(url);
    return {
      ...record,
      url,
      ip: net.selected.address,
      interfaceName: net.selected.name,
      qrSvg: qr.svg,
      qrDataUrl: qr.dataUrl,
    };
  });

  ipcMain.handle('tray:share-text-qr', async (_evt, { text, title }) => {
    const record = beamServer.shareText(text, title || 'Clip Note');
    const net = buildNetworkSnapshot();
    const url = `http://${net.selected.address}:${net.port}/note/${record.token}`;
    const qr = await generateQrSvgAndDataUrl(url);
    return {
      ...record,
      name: record.title,
      url,
      ip: net.selected.address,
      interfaceName: net.selected.name,
      qrSvg: qr.svg,
      qrDataUrl: qr.dataUrl,
    };
  });

  ipcMain.handle('tray:receive-qr', async () => {
    const net = buildNetworkSnapshot();
    const url = `http://${net.selected.address}:${net.port}/`;
    const qr = await generateQrSvgAndDataUrl(url);
    return {
      url,
      ip: net.selected.address,
      interfaceName: net.selected.name,
      qrSvg: qr.svg,
      qrDataUrl: qr.dataUrl,
    };
  });

  ipcMain.handle('tray:reveal-file', async (_evt, filePath) => {
    if (filePath && fs.existsSync(filePath)) {
      shell.showItemInFolder(filePath);
      return true;
    }
    return false;
  });

  ipcMain.handle('tray:open-output', async () => {
    const cfg = configStore.get();
    fs.mkdirSync(cfg.outputDir, { recursive: true });
    await shell.openPath(cfg.outputDir);
    return cfg.outputDir;
  });

  ipcMain.handle('app:copy-text', async (_evt, txt) => {
    clipboardWatcher.copyQuietly(String(txt || ''));
    return true;
  });

  ipcMain.handle('clips:copy-quietly', async (_evt, txt) => {
    clipboardWatcher.copyQuietly(String(txt || ''));
    return true;
  });

  ipcMain.handle('clips:clear', async () => clipboardWatcher.clearHistory());

  ipcMain.handle('clips:paste-files', async (_evt, sourcePaths) => {
    if (!mainWindow || !Array.isArray(sourcePaths) || !sourcePaths.length) return { ok: false, canceled: true };
    const picked = await dialog.showOpenDialog(mainWindow, {
      title: 'Choose Destination Folder to Paste Files',
      properties: ['openDirectory', 'createDirectory'],
    });
    if (picked.canceled || !picked.filePaths?.length) return { ok: false, canceled: true };

    const destDir = picked.filePaths[0];
    try {
      const res = await copyPathsWithProgress(sourcePaths, destDir, (prog) => {
        emit('localcopy:progress', {
          ...prog,
          copiedFormatted: formatBytes(prog.copiedBytes),
          totalFormatted: formatBytes(prog.totalBytes),
          speedFormatted: `${formatBytes(prog.speedBps)}/s`,
        });
      });
      return { ok: true, ...res };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle('timer:action', async (_evt, action, payload) => {
    if (action === 'start-countdown') return timerManager.startCountdown(payload?.seconds || 300, payload?.label || 'Timer');
    if (action === 'start-stopwatch') return timerManager.startStopwatch(payload?.label || 'Stopwatch');
    if (action === 'toggle-pause') return timerManager.togglePause();
    if (action === 'add-minutes') return timerManager.addMinutes(payload?.minutes || 1);
    if (action === 'reset') return timerManager.reset();
    return timerManager.getState();
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: WIN_WIDTH,
    height: WIN_HEIGHT,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    maximizable: false,
    minimizable: false,
    fullscreenable: false,
    hasShadow: false,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.setAlwaysOnTop(true, 'screen-saver');
  mainWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  mainWindow.setIgnoreMouseEvents(true, { forward: true });
  positionIslandWindow();

  mainWindow.loadFile(path.join(__dirname, '..', 'renderer', 'index.html'));

  const smokeDir = process.env.WINISLAND_SMOKE_DIR;
  if (smokeDir) {
    const errors = [];
    mainWindow.webContents.on('console-message', (details) => {
      if (details?.level === 'error') errors.push(details.message);
    });
    const waitMs = (ms) => new Promise((r) => setTimeout(r, ms));
    mainWindow.webContents.once('did-finish-load', async () => {
      try {
        await waitMs(900);
        fs.mkdirSync(smokeDir, { recursive: true });
        fs.writeFileSync(path.join(smokeDir, 'collapsed.png'), (await mainWindow.webContents.capturePage()).toPNG());

        // Trigger live math clipboard pop-out + live Explorer copy progress pop-out
        emit('clips:added', {
          id: 'smoke-clip-1',
          type: 'text',
          kind: 'math',
          text: '(1250 * 0.18) + 49',
          preview: '(1250 * 0.18) + 49',
          summary: '= 274',
          meta: { expr: '(1250 * 0.18) + 49', result: '274' },
          createdAt: Date.now(),
        });
        await waitMs(450);
        fs.writeFileSync(path.join(smokeDir, 'activity-clip.png'), (await mainWindow.webContents.capturePage()).toPNG());

        emit('shellcopy:state', {
          active: true,
          title: 'Copying 3 items (1.8 GB)',
          percent: 64.5,
          item: 'Name: project-archive.zip',
          speed: '184 MB/s',
          detail: 'About 6 seconds remaining',
        });
        await waitMs(450);
        fs.writeFileSync(path.join(smokeDir, 'activity-copy.png'), (await mainWindow.webContents.capturePage()).toPNG());
        emit('shellcopy:state', { active: true, title: 'Copying 3 items', percent: 100 });
        await waitMs(3900);
        const postCopyMode = await mainWindow.webContents.executeJavaScript('document.getElementById("island").className');
        console.log('POST_COPY_MODE', postCopyMode);

        emit('island:command', { type: 'toggle-expand' });
        await waitMs(650);
        fs.writeFileSync(path.join(smokeDir, 'expanded.png'), (await mainWindow.webContents.capturePage()).toPNG());

        for (const tab of ['tray', 'clips', 'clock', 'focus', 'stats', 'tools']) {
          emit('island:command', { type: 'switch-tab', tab });
          await waitMs(380);
          fs.writeFileSync(path.join(smokeDir, `tab-${tab}.png`), (await mainWindow.webContents.capturePage()).toPNG());
        }

        console.log('SMOKE_RESULT', JSON.stringify({
          ok: errors.length === 0,
          errors,
          port: beamServer?.port,
          nativeStats: nativeBridge?.getLatest()?.stats,
        }));
      } catch (err) {
        console.error('SMOKE_ERR', err);
      } finally {
        isQuitting = true;
        app.quit();
      }
    });
  }

  mainWindow.on('close', (e) => {
    if (!isQuitting) {
      e.preventDefault();
      mainWindow.hide();
      rebuildTrayMenu();
    }
  });
}

async function bootstrap() {
  const isSmoke = Boolean(process.env.WINISLAND_SMOKE_DIR);
  if (isSmoke) {
    app.setPath('userData', path.join(os.tmpdir(), `winisland-smoke-${process.pid}`));
  }
  const singleInstance = isSmoke ? true : app.requestSingleInstanceLock();
  if (!singleInstance) {
    app.quit();
    return;
  }

  app.on('second-instance', () => {
    if (mainWindow) {
      mainWindow.showInactive();
      positionIslandWindow();
      emit('island:command', { type: 'toggle-expand' });
    }
  });

  await app.whenReady();
  await ensureIcons();

  configStore = new ConfigStore(app.getPath('userData'));
  const cfg = configStore.get();

  session.defaultSession.setDisplayMediaRequestHandler(async (_request, callback) => {
    try {
      const sources = await desktopCapturer.getSources({ types: ['screen'] });
      callback({ video: sources[0], audio: 'loopback' });
    } catch {
      callback({});
    }
  });

  beamServer = new BeamServer({ outputDir: cfg.outputDir });
  await beamServer.start(cfg.port);

  beamServer.on('downloaded', (item) => {
    emit('island:toast', {
      tone: 'success',
      title: 'Phone Downloaded',
      detail: `${item.name} (${item.downloads}×)`,
    });
  });

  beamServer.on('uploaded', async (info) => {
    try {
      const inspected = await inspectFile(info.filePath);
      emit('beam:phone-upload', inspected);
      emit('island:toast', {
        tone: 'info',
        title: 'Received from Phone',
        detail: info.name,
        expandToTab: 'tray',
      });
    } catch {
      // Ignore inspect error
    }
  });

  beamServer.on('phone-text', ({ text }) => {
    clipboardWatcher.copyQuietly(text);
    emit('island:toast', {
      tone: 'info',
      title: 'Copied from Phone',
      detail: text.length > 48 ? `${text.slice(0, 48)}…` : text,
    });
  });

  clipboardWatcher = new ClipboardWatcher({
    clipboard,
    clipsDir: path.join(cfg.outputDir, 'Clips'),
  });
  clipboardWatcher.on('clip', (entry) => {
    emit('clips:added', entry);
  });
  clipboardWatcher.start();

  downloadsWatcher = new DownloadsWatcher(path.join(os.homedir(), 'Downloads'));
  downloadsWatcher.on('progress', (info) => {
    emit('downloads:progress', {
      ...info,
      sizeFormatted: formatBytes(info.bytesReceived),
      speedFormatted: `${formatBytes(info.speedBps)}/s`,
    });
  });
  downloadsWatcher.on('complete', async (info) => {
    try {
      const inspected = await inspectFile(info.filePath);
      emit('downloads:complete', inspected);
    } catch {
      emit('downloads:complete', {
        path: info.filePath,
        name: info.fileName,
        size: info.sizeBytes,
        sizeFormatted: formatBytes(info.sizeBytes),
        kind: 'file',
      });
    }
  });
  downloadsWatcher.on('cancelled', (info) => emit('downloads:cancelled', info));
  downloadsWatcher.start();

  timerManager = new TimerManager();
  timerManager.on('change', (state) => emit('timer:state', state));
  timerManager.on('finished', (state) => emit('timer:finished', state));

  nativeBridge = new NativeBridge(resolveNativeExe());
  nativeBridge.on('state', (state) => emit('native:state', state));
  nativeBridge.on('clipboard', (ev) => clipboardWatcher.ingestNativeClipboard(ev));
  nativeBridge.on('shellCopy', (ev) => emit('shellcopy:state', ev));
  nativeBridge.start();

  registerIpc();
  createWindow();
  setupClickThroughLoop();

  tray = new Tray(trayIconPath);
  tray.setToolTip('WinIsland — Dynamic Island for Windows (Alt+I)');
  tray.on('click', () => emit('island:command', { type: 'toggle-expand' }));
  rebuildTrayMenu();

  screen.on('display-metrics-changed', () => positionIslandWindow());
  screen.on('display-added', () => {
    positionIslandWindow();
    rebuildTrayMenu();
  });
  screen.on('display-removed', () => {
    positionIslandWindow();
    rebuildTrayMenu();
  });

  if (!isSmoke) {
    globalShortcut.register(cfg.shortcut || 'Alt+I', () => {
      if (mainWindow && !mainWindow.isVisible()) {
        mainWindow.showInactive();
      }
      emit('island:command', { type: 'toggle-expand' });
    });
  }
}

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
  if (hitTestTimer) clearInterval(hitTestTimer);
  if (clipboardWatcher) clipboardWatcher.stop();
  if (downloadsWatcher) downloadsWatcher.stop();
  if (timerManager) timerManager.dispose();
  if (beamServer) beamServer.stop();
  if (nativeBridge) nativeBridge.stop();
});

bootstrap().catch((err) => {
  console.error('WinIsland bootstrap failed:', err);
  app.quit();
});
