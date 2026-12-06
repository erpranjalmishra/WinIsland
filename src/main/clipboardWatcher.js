const crypto = require('crypto');
const { EventEmitter } = require('events');
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

/**
 * Safe recursive-descent arithmetic evaluator (+, -, *, /, %, ^, parentheses).
 */
function evaluateMathExpression(raw) {
  const src = String(raw || '').trim();
  if (!src || src.length > 96) return null;
  if (!/[+\-*/%^]/.test(src)) return null;
  if (!/^[0-9+\-*/%^().\s]+$/.test(src)) return null;

  let pos = 0;
  const peek = () => src[pos];
  const skipWs = () => {
    while (pos < src.length && /\s/.test(src[pos])) pos++;
  };

  function parseExpression() {
    let val = parseTerm();
    while (true) {
      skipWs();
      const ch = peek();
      if (ch === '+') {
        pos++;
        val += parseTerm();
      } else if (ch === '-') {
        pos++;
        val -= parseTerm();
      } else {
        break;
      }
    }
    return val;
  }

  function parseTerm() {
    let val = parsePower();
    while (true) {
      skipWs();
      const ch = peek();
      if (ch === '*') {
        pos++;
        val *= parsePower();
      } else if (ch === '/') {
        pos++;
        const rhs = parsePower();
        if (rhs === 0) throw new Error('div0');
        val /= rhs;
      } else if (ch === '%') {
        pos++;
        const rhs = parsePower();
        if (rhs === 0) throw new Error('mod0');
        val %= rhs;
      } else {
        break;
      }
    }
    return val;
  }

  function parsePower() {
    let base = parseUnary();
    skipWs();
    if (peek() === '^') {
      pos++;
      base = Math.pow(base, parsePower());
    }
    return base;
  }

  function parseUnary() {
    skipWs();
    if (peek() === '+') {
      pos++;
      return parseUnary();
    }
    if (peek() === '-') {
      pos++;
      return -parseUnary();
    }
    return parsePrimary();
  }

  function parsePrimary() {
    skipWs();
    if (peek() === '(') {
      pos++;
      const inner = parseExpression();
      skipWs();
      if (peek() !== ')') throw new Error('paren');
      pos++;
      return inner;
    }
    const start = pos;
    let dots = 0;
    while (pos < src.length && (/[0-9]/.test(src[pos]) || src[pos] === '.')) {
      if (src[pos] === '.') dots++;
      pos++;
    }
    if (pos === start || dots > 1) throw new Error('num');
    const n = Number(src.slice(start, pos));
    if (!Number.isFinite(n)) throw new Error('inf');
    return n;
  }

  try {
    const val = parseExpression();
    skipWs();
    if (pos !== src.length || !Number.isFinite(val)) return null;
    const rounded = Math.round(val * 1e6) / 1e6;
    return String(rounded);
  } catch {
    return null;
  }
}

function parseColorValue(raw) {
  const s = String(raw || '').trim();
  if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(s)) {
    let hex = s.slice(1);
    if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('');
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    return { hex: `#${hex.slice(0, 6).toUpperCase()}`, rgb: `rgb(${r}, ${g}, ${b})` };
  }
  const rgbMatch = s.match(/^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/i);
  if (rgbMatch) {
    const r = Math.min(255, Number(rgbMatch[1]));
    const g = Math.min(255, Number(rgbMatch[2]));
    const b = Math.min(255, Number(rgbMatch[3]));
    const toHex = (n) => n.toString(16).padStart(2, '0').toUpperCase();
    return { hex: `#${toHex(r)}${toHex(g)}${toHex(b)}`, rgb: `rgb(${r}, ${g}, ${b})` };
  }
  return null;
}

function formatSize(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function analyzeClipText(rawText) {
  const text = String(rawText || '');
  const trimmed = text.trim();
  const lines = text.split(/\r?\n/).length;
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const chars = text.length;

  if (/^https?:\/\/\S+$/i.test(trimmed)) {
    try {
      const u = new URL(trimmed);
      return {
        kind: 'url',
        summary: u.hostname,
        meta: { url: trimmed, host: u.hostname, chars },
      };
    } catch {
      // Fall through
    }
  }

  const color = parseColorValue(trimmed);
  if (color) {
    return {
      kind: 'color',
      summary: `${color.hex} • ${color.rgb}`,
      meta: color,
    };
  }

  const mathRes = evaluateMathExpression(trimmed);
  if (mathRes !== null) {
    return {
      kind: 'math',
      summary: `= ${mathRes}`,
      meta: { expr: trimmed, result: mathRes },
    };
  }

  if ((trimmed.startsWith('{') && trimmed.endsWith('}')) || (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
    try {
      const parsed = JSON.parse(trimmed);
      const count = Array.isArray(parsed) ? `${parsed.length} items` : `${Object.keys(parsed).length} keys`;
      return {
        kind: 'json',
        summary: `JSON (${count}) • ${chars} chars`,
        meta: { chars, lines, pretty: JSON.stringify(parsed, null, 2) },
      };
    } catch {
      // Not valid JSON
    }
  }

  return {
    kind: 'text',
    summary: `${chars} chars • ${words} words${lines > 1 ? ` • ${lines} lines` : ''}`,
    meta: { chars, words, lines },
  };
}

class ClipboardWatcher extends EventEmitter {
  constructor({ clipboard, clipsDir, maxHistory = 24 }) {
    super();
    this.clipboard = clipboard;
    this.clipsDir = clipsDir;
    this.maxHistory = maxHistory;
    this.history = [];
    this.lastTextHash = '';
    this.lastImgHash = '';
    this.lastFilesHash = '';
    this.suppressNextText = null;
    this._timer = null;
  }

  setClipsDir(dir) {
    this.clipsDir = dir;
  }

  start() {
    if (this._timer) return;
    this._seedInitial();
    this._timer = setInterval(() => this._poll(), 350);
  }

  stop() {
    if (this._timer) {
      clearInterval(this._timer);
      this._timer = null;
    }
  }

  _seedInitial() {
    try {
      const img = this.clipboard.readImage();
      if (img && !img.isEmpty()) {
        const entry = this._saveElectronImage(img);
        if (entry) this._pushHistory(entry);
      }
      const txt = this.clipboard.readText() || '';
      if (txt) {
        this.lastTextHash = this._hash(txt);
        this._pushHistory(this._buildTextEntry(txt));
      }
    } catch {
      // Ignore startup clipboard errors
    }
  }

  _hash(text) {
    return crypto.createHash('sha1').update(String(text || '')).digest('hex');
  }

  _hashBuffer(buf, tag = '') {
    const slice = buf.subarray(0, Math.min(buf.length, 8192));
    return crypto.createHash('sha1').update(tag).update(slice).digest('hex');
  }

  _buildTextEntry(text) {
    const analysis = analyzeClipText(text);
    const preview = text.trim().replace(/\s+/g, ' ').slice(0, 140);
    return {
      id: `clip-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: 'text',
      kind: analysis.kind,
      text,
      preview,
      summary: analysis.summary,
      meta: analysis.meta,
      createdAt: Date.now(),
    };
  }

  _saveElectronImage(img) {
    try {
      const size = img.getSize();
      const bmp = img.toBitmap();
      const h = this._hashBuffer(bmp, `${size.width}x${size.height}`);
      if (h === this.lastImgHash) return null;
      this.lastImgHash = h;

      fs.mkdirSync(this.clipsDir, { recursive: true });
      const fileName = `snip-${Date.now()}.png`;
      const filePath = path.join(this.clipsDir, fileName);
      const png = img.toPNG();
      fs.writeFileSync(filePath, png);
      const thumb = img.resize({ width: 120, quality: 'good' }).toDataURL();
      return {
        id: `clip-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: 'image',
        kind: 'image',
        fileName,
        filePath,
        width: size.width,
        height: size.height,
        size: png.length,
        preview: `${size.width}×${size.height} Screenshot`,
        summary: `${size.width}×${size.height} • ${Math.round(png.length / 1024)} KB`,
        thumbDataUrl: thumb,
        createdAt: Date.now(),
      };
    } catch {
      return null;
    }
  }

  _poll() {
    try {
      const txt = this.clipboard.readText() || '';
      if (txt) {
        const h = this._hash(txt);
        if (h !== this.lastTextHash) {
          this.lastTextHash = h;
          if (this.suppressNextText && this.suppressNextText === h) {
            this.suppressNextText = null;
          } else {
            const entry = this._buildTextEntry(txt);
            this._pushHistory(entry);
            this.emit('clip', entry);
          }
        }
      }

      const img = this.clipboard.readImage();
      if (img && !img.isEmpty()) {
        const entry = this._saveElectronImage(img);
        if (entry) {
          this._pushHistory(entry);
          this.emit('clip', entry);
        }
      }
    } catch {
      // Ignore transient clipboard lock
    }
  }

  async ingestNativeClipboard(ev) {
    if (!ev || !ev.kind) return null;
    const silent = Boolean(ev.isSeed);

    if (ev.kind === 'text' && ev.text) {
      const h = this._hash(ev.text);
      if (h === this.lastTextHash) return null;
      this.lastTextHash = h;
      if (this.suppressNextText && this.suppressNextText === h) {
        this.suppressNextText = null;
        return null;
      }
      const entry = this._buildTextEntry(ev.text);
      this._pushHistory(entry);
      if (!silent) this.emit('clip', entry);
      return entry;
    }

    if (ev.kind === 'image' && ev.pngBase64) {
      const buf = Buffer.from(ev.pngBase64, 'base64');
      const h = this._hashBuffer(buf, `${ev.width}x${ev.height}`);
      if (h === this.lastImgHash) return null;
      this.lastImgHash = h;

      fs.mkdirSync(this.clipsDir, { recursive: true });
      const fileName = `snip-${Date.now()}.png`;
      const filePath = path.join(this.clipsDir, fileName);
      fs.writeFileSync(filePath, buf);

      let thumbDataUrl = `data:image/png;base64,${ev.pngBase64}`;
      try {
        const thumbBuf = await sharp(buf).resize({ width: 120, withoutEnlargement: true }).png().toBuffer();
        thumbDataUrl = `data:image/png;base64,${thumbBuf.toString('base64')}`;
      } catch {
        // Fallback to raw png dataUrl
      }

      const entry = {
        id: `clip-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: 'image',
        kind: 'image',
        fileName,
        filePath,
        width: ev.width || 0,
        height: ev.height || 0,
        size: buf.length,
        preview: `${ev.width || ''}×${ev.height || ''} Screenshot`.trim(),
        summary: `${ev.width || '?'}×${ev.height || '?'} • ${Math.round(buf.length / 1024)} KB`,
        thumbDataUrl,
        createdAt: Date.now(),
      };
      this._pushHistory(entry);
      if (!silent) this.emit('clip', entry);
      return entry;
    }

    if (ev.kind === 'files' && Array.isArray(ev.files) && ev.files.length > 0) {
      const pathsKey = ev.files.map((f) => f.path).join('|');
      const h = this._hash(pathsKey);
      if (h === this.lastFilesHash) return null;
      this.lastFilesHash = h;

      const count = ev.totalCount || ev.files.length;
      const first = ev.files[0];
      const preview = count === 1 ? first.name : `${count} files (${first.name}…)`;
      const summary = `${count === 1 ? (first.isDir ? 'Folder' : formatSize(first.size || 0)) : `${count} items • ${formatSize(ev.totalSize || 0)}`}`;

      let thumbDataUrl = '';
      if (!first.isDir && /\.(png|jpe?g|webp|bmp|gif)$/i.test(first.name) && fs.existsSync(first.path)) {
        try {
          const tb = await sharp(first.path).rotate().resize({ width: 120, height: 120, fit: 'cover' }).png().toBuffer();
          thumbDataUrl = `data:image/png;base64,${tb.toString('base64')}`;
        } catch {
          thumbDataUrl = '';
        }
      }

      const entry = {
        id: `clip-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: 'files',
        kind: 'files',
        files: ev.files,
        filePath: first.path,
        totalCount: count,
        totalSize: ev.totalSize || 0,
        preview,
        summary,
        thumbDataUrl,
        createdAt: Date.now(),
      };
      this._pushHistory(entry);
      if (!silent) this.emit('clip', entry);
      return entry;
    }

    return null;
  }

  _pushHistory(entry) {
    if (entry.type === 'text') {
      const dupIdx = this.history.findIndex((x) => x.type === 'text' && x.text === entry.text);
      if (dupIdx >= 0) this.history.splice(dupIdx, 1);
    } else if (entry.type === 'files') {
      const key = entry.files.map((f) => f.path).join('|');
      const dupIdx = this.history.findIndex((x) => x.type === 'files' && x.files.map((f) => f.path).join('|') === key);
      if (dupIdx >= 0) this.history.splice(dupIdx, 1);
    }
    this.history.unshift(entry);
    if (this.history.length > this.maxHistory) {
      this.history.length = this.maxHistory;
    }
  }

  copyQuietly(text) {
    const str = String(text || '');
    this.suppressNextText = this._hash(str);
    this.lastTextHash = this.suppressNextText;
    this.clipboard.writeText(str);
  }

  getHistory() {
    return this.history.slice();
  }

  clearHistory() {
    this.history = [];
    return [];
  }
}

module.exports = {
  ClipboardWatcher,
  analyzeClipText,
  evaluateMathExpression,
  parseColorValue,
};
