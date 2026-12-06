const { EventEmitter } = require('events');

class TimerManager extends EventEmitter {
  constructor() {
    super();
    this.mode = 'countdown'; // 'countdown' | 'stopwatch'
    this.label = 'Quick Timer';
    this.totalMs = 0;
    this.remainingMs = 0;
    this.elapsedMs = 0;
    this.status = 'idle'; // 'idle' | 'running' | 'paused' | 'done'
    this._lastTickAt = 0;
    this._interval = null;
  }

  startCountdown(seconds, label = 'Timer') {
    const ms = Math.max(1000, Math.round(Number(seconds) * 1000));
    this.mode = 'countdown';
    this.label = label || 'Timer';
    this.totalMs = ms;
    this.remainingMs = ms;
    this.elapsedMs = 0;
    this.status = 'running';
    this._lastTickAt = Date.now();
    this._ensureInterval();
    this.emit('change', this.getState());
    return this.getState();
  }

  startStopwatch(label = 'Stopwatch') {
    this.mode = 'stopwatch';
    this.label = label || 'Stopwatch';
    this.totalMs = 0;
    this.remainingMs = 0;
    this.elapsedMs = 0;
    this.status = 'running';
    this._lastTickAt = Date.now();
    this._ensureInterval();
    this.emit('change', this.getState());
    return this.getState();
  }

  togglePause() {
    if (this.status === 'running') {
      this._step();
      this.status = 'paused';
      this._clearInterval();
    } else if (this.status === 'paused') {
      this.status = 'running';
      this._lastTickAt = Date.now();
      this._ensureInterval();
    }
    this.emit('change', this.getState());
    return this.getState();
  }

  addMinutes(minutes = 1) {
    const deltaMs = Math.round(Number(minutes) * 60000);
    if (deltaMs <= 0) return this.getState();
    if (this.mode !== 'countdown' || this.status === 'idle') {
      return this.startCountdown(Math.round(deltaMs / 1000), 'Timer');
    }
    this.totalMs += deltaMs;
    this.remainingMs += deltaMs;
    if (this.status === 'done') {
      this.status = 'running';
      this._lastTickAt = Date.now();
      this._ensureInterval();
    }
    this.emit('change', this.getState());
    return this.getState();
  }

  reset() {
    this._clearInterval();
    this.status = 'idle';
    this.remainingMs = 0;
    this.elapsedMs = 0;
    this.totalMs = 0;
    this.emit('change', this.getState());
    return this.getState();
  }

  _ensureInterval() {
    if (this._interval) return;
    this._interval = setInterval(() => this._step(), 200);
  }

  _clearInterval() {
    if (this._interval) {
      clearInterval(this._interval);
      this._interval = null;
    }
  }

  _step() {
    if (this.status !== 'running') return;
    const now = Date.now();
    const dt = Math.max(0, now - this._lastTickAt);
    this._lastTickAt = now;

    if (this.mode === 'countdown') {
      this.remainingMs = Math.max(0, this.remainingMs - dt);
      if (this.remainingMs === 0) {
        this.status = 'done';
        this._clearInterval();
        const snapshot = this.getState();
        this.emit('change', snapshot);
        this.emit('finished', snapshot);
        return;
      }
    } else {
      this.elapsedMs += dt;
    }
    this.emit('change', this.getState());
  }

  getState() {
    const displayMs = this.mode === 'countdown' ? this.remainingMs : this.elapsedMs;
    const progress =
      this.mode === 'countdown' && this.totalMs > 0
        ? Math.max(0, Math.min(1, 1 - this.remainingMs / this.totalMs))
        : 0;
    return {
      mode: this.mode,
      label: this.label,
      status: this.status,
      totalMs: this.totalMs,
      remainingMs: this.remainingMs,
      elapsedMs: this.elapsedMs,
      displayMs,
      progress,
    };
  }

  dispose() {
    this._clearInterval();
  }
}

module.exports = { TimerManager };
