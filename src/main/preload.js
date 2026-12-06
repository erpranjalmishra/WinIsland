const { contextBridge, ipcRenderer, webUtils } = require('electron');

function onChannel(channel, handler) {
  const listener = (_event, data) => handler(data);
  ipcRenderer.on(channel, listener);
  return () => ipcRenderer.removeListener(channel, listener);
}

contextBridge.exposeInMainWorld('winIsland', {
  getFilePath(file) {
    try {
      return webUtils.getPathForFile(file);
    } catch {
      return file?.path || '';
    }
  },
  reportPillRects(rects) {
    ipcRenderer.send('island:pill-rects', rects);
  },
  setWindowInteractive(interactive) {
    ipcRenderer.send('island:set-interactive', Boolean(interactive));
  },
  startFileDrag(filePath) {
    ipcRenderer.send('tray:drag-out', filePath);
  },

  getInitialState: () => ipcRenderer.invoke('app:get-state'),
  updateConfig: (partial) => ipcRenderer.invoke('app:update-config', partial),

  mediaAction: (cmd, extra) => ipcRenderer.invoke('media:action', cmd, extra),
  setVolume: (level) => ipcRenderer.invoke('media:set-volume', level),
  toggleMute: () => ipcRenderer.invoke('media:toggle-mute'),
  setAwake: (enabled) => ipcRenderer.invoke('system:set-awake', enabled),
  launchTool: (tool) => ipcRenderer.invoke('system:launch-tool', tool),
  openExternal: (url) => ipcRenderer.invoke('app:open-external', url),

  pickFiles: () => ipcRenderer.invoke('tray:pick-files'),
  inspectFiles: (paths) => ipcRenderer.invoke('tray:inspect-files', paths),
  processMedia: (payload) => ipcRenderer.invoke('tray:process-media', payload),
  shareFileQr: (filePath) => ipcRenderer.invoke('tray:share-qr', filePath),
  shareTextQr: (payload) => ipcRenderer.invoke('tray:share-text-qr', payload),
  getReceivePortalQr: () => ipcRenderer.invoke('tray:receive-qr'),
  revealFile: (filePath) => ipcRenderer.invoke('tray:reveal-file', filePath),
  openOutputDir: () => ipcRenderer.invoke('tray:open-output'),
  copyText: (txt) => ipcRenderer.invoke('app:copy-text', txt),
  copyClipQuietly: (txt) => ipcRenderer.invoke('clips:copy-quietly', txt),
  clearClips: () => ipcRenderer.invoke('clips:clear'),
  pasteFilesToFolder: (paths) => ipcRenderer.invoke('clips:paste-files', paths),

  timerAction: (action, payload) => ipcRenderer.invoke('timer:action', action, payload),

  onNativeState: (cb) => onChannel('native:state', cb),
  onShellCopy: (cb) => onChannel('shellcopy:state', cb),
  onLocalCopyProgress: (cb) => onChannel('localcopy:progress', cb),
  onTimerState: (cb) => onChannel('timer:state', cb),
  onTimerFinished: (cb) => onChannel('timer:finished', cb),
  onJobProgress: (cb) => onChannel('tray:job-progress', cb),
  onToast: (cb) => onChannel('island:toast', cb),
  onDragMagnet: (cb) => onChannel('island:drag-magnet', cb),
  onPhoneUpload: (cb) => onChannel('beam:phone-upload', cb),
  onClipAdded: (cb) => onChannel('clips:added', cb),
  onDownloadProgress: (cb) => onChannel('downloads:progress', cb),
  onDownloadComplete: (cb) => onChannel('downloads:complete', cb),
  onDownloadCancelled: (cb) => onChannel('downloads:cancelled', cb),
  onCommand: (cb) => onChannel('island:command', cb),
  onConfigUpdated: (cb) => onChannel('app:config-updated', cb),
});
