const { EventEmitter } = require('events');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

class NativeBridge extends EventEmitter {
  constructor(exePath) {
    super();
    this.exePath = exePath;
    this.proc = null;
    this.stopped = false;
    this.buffer = '';
    this.latest = {
      audioPeak: 0,
      mouseDown: false,
      capsLock: false,
      keepAwake: false,
      volume: -1,
      muted: false,
      privacy: { micActive: false, micApps: [], camActive: false, camApps: [] },
      stats: {
        cpuPercent: 0,
        ramPercent: 0,
        ramUsedGb: 0,
        ramTotalGb: 0,
        hasBattery: false,
        batteryPercent: 100,
        acConnected: true,
        charging: false,
        netDownKbps: 0,
        netUpKbps: 0,
      },
      media: {
        active: false,
        title: '',
        artist: '',
        album: '',
        app: '',
        status: 'Closed',
        positionSec: 0,
        durationSec: 0,
        thumbnail: '',
      },
    };
  }

  start() {
    this.stopped = false;
    if (!fs.existsSync(this.exePath)) {
      this.emit('error', new Error(`Native bridge missing at ${this.exePath}`));
      return false;
    }
    this._spawn();
    return true;
  }

  _spawn() {
    if (this.stopped || this.proc) return;
    const child = spawn(this.exePath, [], {
      stdio: ['pipe', 'pipe', 'pipe'],
      windowsHide: true,
    });
    this.proc = child;
    this.buffer = '';

    child.stdout.setEncoding('utf8');
    child.stdout.on('data', (chunk) => {
      this.buffer += chunk;
      let idx;
      while ((idx = this.buffer.indexOf('\n')) !== -1) {
        const line = this.buffer.slice(0, idx).trim();
        this.buffer = this.buffer.slice(idx + 1);
        if (!line) continue;
        this._handleLine(line);
      }
    });

    child.stderr.on('data', () => {
      // Suppress transient stderr noise
    });

    child.on('exit', () => {
      this.proc = null;
      if (!this.stopped) {
        setTimeout(() => this._spawn(), 1200);
      }
    });

    child.on('error', (err) => {
      this.emit('error', err);
    });
  }

  _handleLine(line) {
    try {
      const msg = JSON.parse(line);
      if (!msg) return;

      if (msg.type === 'clipboard') {
        this.emit('clipboard', msg);
        return;
      }

      if (msg.type === 'shellCopy') {
        this.emit('shellCopy', msg);
        return;
      }

      if (msg.type !== 'state') return;

      if (typeof msg.audioPeak === 'number') this.latest.audioPeak = msg.audioPeak;
      if (typeof msg.mouseDown === 'boolean') this.latest.mouseDown = msg.mouseDown;
      if (typeof msg.capsLock === 'boolean') this.latest.capsLock = msg.capsLock;
      if (typeof msg.keepAwake === 'boolean') this.latest.keepAwake = msg.keepAwake;
      if (typeof msg.volume === 'number') this.latest.volume = msg.volume;
      if (typeof msg.muted === 'boolean') this.latest.muted = msg.muted;
      if (msg.privacy) this.latest.privacy = msg.privacy;
      if (msg.stats) this.latest.stats = msg.stats;
      if (msg.media) this.latest.media = msg.media;

      this.emit('state', {
        ...this.latest,
        hasSlowUpdate: Boolean(msg.stats || msg.media),
      });
    } catch {
      // Ignore malformed partial line
    }
  }

  sendCommand(cmd, extra = {}) {
    if (!this.proc || !this.proc.stdin.writable) return false;
    try {
      this.proc.stdin.write(`${JSON.stringify({ cmd, ...extra })}\n`);
      return true;
    } catch {
      return false;
    }
  }

  getLatest() {
    return this.latest;
  }

  stop() {
    this.stopped = true;
    if (this.proc) {
      this.sendCommand('quit');
      const ref = this.proc;
      setTimeout(() => {
        try {
          if (ref && !ref.killed) ref.kill();
        } catch {
          // Ignore already exited
        }
      }, 300);
      this.proc = null;
    }
  }
}

module.exports = { NativeBridge };
