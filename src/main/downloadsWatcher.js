const { EventEmitter } = require('events');
const fs = require('fs');
const path = require('path');

const PARTIAL_EXT_RE = /\.(crdownload|part|tmp|opdownload|download)$/i;

class DownloadsWatcher extends EventEmitter {
  constructor(downloadsDir) {
    super();
    this.downloadsDir = downloadsDir;
    this.watcher = null;
    this.pollTimer = null;
    this.activePartials = new Map(); // fullPath -> { id, fileName, lastSize, lastTime, speedBps, startedAt }
    this.knownFiles = new Set();
  }

  start() {
    if (!this.downloadsDir || !fs.existsSync(this.downloadsDir)) return false;
    this._snapshotKnown();
    try {
      this.watcher = fs.watch(this.downloadsDir, () => {
        this._scanDirectory();
      });
    } catch {
      // Fall back safely if fs.watch fails
    }
    this._scanDirectory();
    return true;
  }

  stop() {
    if (this.watcher) {
      try {
        this.watcher.close();
      } catch {
        // Ignore
      }
      this.watcher = null;
    }
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
  }

  _snapshotKnown() {
    try {
      const entries = fs.readdirSync(this.downloadsDir);
      this.knownFiles = new Set(entries);
    } catch {
      this.knownFiles = new Set();
    }
  }

  _ensureActivePolling(hasActive) {
    if (hasActive && !this.pollTimer) {
      this.pollTimer = setInterval(() => this._scanDirectory(), 400);
    } else if (!hasActive && this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
  }

  _scanDirectory() {
    let entries;
    try {
      entries = fs.readdirSync(this.downloadsDir);
    } catch {
      return;
    }

    const now = Date.now();
    const seenPartials = new Set();

    for (const name of entries) {
      if (!PARTIAL_EXT_RE.test(name)) continue;
      const fullPath = path.join(this.downloadsDir, name);
      seenPartials.add(fullPath);

      let stat;
      try {
        stat = fs.statSync(fullPath);
      } catch {
        continue;
      }

      const prev = this.activePartials.get(fullPath);
      if (!prev) {
        const cleanName = name.replace(PARTIAL_EXT_RE, '');
        const item = {
          id: `dl-${now}-${Math.random().toString(36).slice(2, 6)}`,
          partialPath: fullPath,
          fileName: cleanName || name,
          bytesReceived: stat.size,
          speedBps: 0,
          lastTime: now,
          startedAt: now,
        };
        this.activePartials.set(fullPath, item);
        this.emit('progress', { ...item, active: true });
      } else {
        const dt = Math.max(0.1, (now - prev.lastTime) / 1000);
        const deltaBytes = Math.max(0, stat.size - prev.bytesReceived);
        const instantSpeed = deltaBytes / dt;
        prev.speedBps = prev.speedBps * 0.55 + instantSpeed * 0.45;
        prev.bytesReceived = stat.size;
        prev.lastTime = now;
        this.emit('progress', { ...prev, active: true });
      }
    }

    // Detect partial files that vanished -> check for newly completed final file
    for (const [partialPath, info] of Array.from(this.activePartials.entries())) {
      if (seenPartials.has(partialPath)) continue;
      this.activePartials.delete(partialPath);

      const expectedName = path.basename(partialPath).replace(PARTIAL_EXT_RE, '');
      const candidatePath = path.join(this.downloadsDir, expectedName);
      let completedPath = null;
      let completedSize = info.bytesReceived;

      if (expectedName && fs.existsSync(candidatePath)) {
        completedPath = candidatePath;
      } else {
        // Check newly appeared non-partial files in Downloads
        for (const name of entries) {
          if (PARTIAL_EXT_RE.test(name) || this.knownFiles.has(name)) continue;
          const p = path.join(this.downloadsDir, name);
          completedPath = p;
          break;
        }
      }

      if (completedPath && fs.existsSync(completedPath)) {
        try {
          completedSize = fs.statSync(completedPath).size;
        } catch {
          // Use last size
        }
        this.emit('complete', {
          id: info.id,
          fileName: path.basename(completedPath),
          filePath: completedPath,
          sizeBytes: completedSize,
        });
      } else {
        this.emit('cancelled', { id: info.id, fileName: info.fileName });
      }
    }

    this.knownFiles = new Set(entries);
    this._ensureActivePolling(this.activePartials.size > 0);
  }
}

module.exports = { DownloadsWatcher, PARTIAL_EXT_RE };
