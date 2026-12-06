const fs = require('fs');
const os = require('os');
const path = require('path');

const DEFAULT_CONFIG = {
  port: 48620,
  selectedInterfaceIp: 'auto',
  displayId: null,
  topMargin: 8,
  autoPeekOnTrackChange: true,
  autoExpandOnDrag: true,
  autoPopClipboard: true,
  autoPopDownloads: true,
  autoPopOsd: true,
  useLoopbackFft: true,
  outputDir: path.join(os.homedir(), 'Documents', 'WinIsland'),
  shortcut: 'Alt+I',
  theme: 'obsidian',
  vizMode: 'Bars',
  scratchpad: '',
};

class ConfigStore {
  constructor(userDataDir) {
    this.dir = userDataDir;
    this.filePath = path.join(userDataDir, 'winisland-config.json');
    this.data = { ...DEFAULT_CONFIG };
    this._load();
  }

  _load() {
    try {
      if (fs.existsSync(this.filePath)) {
        const parsed = JSON.parse(fs.readFileSync(this.filePath, 'utf8'));
        this.data = { ...DEFAULT_CONFIG, ...parsed };
      }
    } catch {
      this.data = { ...DEFAULT_CONFIG };
    }
    try {
      fs.mkdirSync(this.data.outputDir, { recursive: true });
    } catch {
      this.data.outputDir = DEFAULT_CONFIG.outputDir;
      fs.mkdirSync(this.data.outputDir, { recursive: true });
    }
  }

  get() {
    return { ...this.data };
  }

  update(partial) {
    this.data = { ...this.data, ...partial };
    try {
      fs.mkdirSync(this.dir, { recursive: true });
      fs.writeFileSync(this.filePath, JSON.stringify(this.data, null, 2), 'utf8');
    } catch {
      // Ignore write failures in read-only test contexts
    }
    if (partial.outputDir) {
      try {
        fs.mkdirSync(this.data.outputDir, { recursive: true });
      } catch {
        // Ignore invalid custom path fallback
      }
    }
    return this.get();
  }
}

module.exports = { ConfigStore, DEFAULT_CONFIG };
