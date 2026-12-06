const crypto = require('crypto');
const { EventEmitter } = require('events');
const fs = require('fs');
const http = require('http');
const path = require('path');

const MIME_MAP = {
  '.mp4': 'video/mp4',
  '.mov': 'video/quicktime',
  '.webm': 'video/webm',
  '.mkv': 'video/x-matroska',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.m4a': 'audio/mp4',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.pdf': 'application/pdf',
  '.zip': 'application/zip',
  '.txt': 'text/plain; charset=utf-8',
};

function sanitizeUploadName(rawName) {
  const base = path.basename(rawName || 'phone-upload.bin').replace(/[<>:"/\\|?*\x00-\x1f]+/g, '_');
  return base || `upload-${Date.now()}.bin`;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

class BeamServer extends EventEmitter {
  constructor({ outputDir }) {
    super();
    this.outputDir = outputDir;
    this.server = null;
    this.port = 0;
    this.sharedItems = new Map(); // token -> { token, filePath, name, size, ext, downloads, createdAt }
    this.sharedTexts = new Map(); // token -> { token, text, title, createdAt }
  }

  setOutputDir(dir) {
    this.outputDir = dir;
  }

  async start(preferredPort = 48620) {
    if (this.server) return this.port;

    const tryListen = (port) =>
      new Promise((resolve, reject) => {
        const srv = http.createServer((req, res) => this._handleRequest(req, res));
        srv.once('error', (err) => reject(err));
        srv.listen(port, '0.0.0.0', () => {
          this.server = srv;
          this.port = srv.address().port;
          resolve(this.port);
        });
      });

    try {
      return await tryListen(preferredPort);
    } catch {
      return await tryListen(0);
    }
  }

  stop() {
    if (this.server) {
      try {
        this.server.closeAllConnections?.();
        this.server.close();
      } catch {
        // Ignore close error
      }
      this.server = null;
      this.port = 0;
    }
  }

  shareFile(filePath) {
    const resolved = path.resolve(filePath);
    for (const item of this.sharedItems.values()) {
      if (item.filePath === resolved) return item;
    }
    const stat = fs.statSync(resolved);
    const token = crypto.randomBytes(6).toString('hex');
    const name = path.basename(resolved);
    const ext = path.extname(name).toLowerCase();
    const record = {
      token,
      filePath: resolved,
      name,
      size: stat.size,
      ext,
      downloads: 0,
      createdAt: Date.now(),
    };
    this.sharedItems.set(token, record);
    return record;
  }

  unshareFile(token) {
    this.sharedItems.delete(token);
  }

  listShared() {
    return Array.from(this.sharedItems.values());
  }

  shareText(text, title = 'Copied Note') {
    const token = crypto.randomBytes(6).toString('hex');
    const record = {
      token,
      text: String(text || ''),
      title: String(title || 'Copied Note'),
      createdAt: Date.now(),
    };
    this.sharedTexts.set(token, record);
    return record;
  }

  async _handleRequest(req, res) {
    const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
    const pathname = reqUrl.pathname;

    if (req.method === 'GET' && pathname === '/') {
      this._serveMobilePortal(res);
      return;
    }

    if (req.method === 'GET' && pathname.startsWith('/beam/')) {
      const token = pathname.slice('/beam/'.length).split('/')[0];
      const item = this.sharedItems.get(token);
      if (!item) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('File expired or removed');
        return;
      }
      this._serveTokenLanding(res, item);
      return;
    }

    if (req.method === 'GET' && pathname.startsWith('/note/')) {
      const token = pathname.slice('/note/'.length).split('/')[0];
      const note = this.sharedTexts.get(token);
      if (!note) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Note expired or removed');
        return;
      }
      this._serveNoteLanding(res, note);
      return;
    }

    if (req.method === 'GET' && pathname.startsWith('/raw/')) {
      const token = pathname.slice('/raw/'.length).split('/')[0];
      const forceDownload = reqUrl.searchParams.get('dl') === '1';
      await this._serveFileStream(req, res, token, forceDownload);
      return;
    }

    if (req.method === 'POST' && pathname === '/api/upload') {
      await this._handlePhoneUpload(req, res);
      return;
    }

    if (req.method === 'POST' && pathname === '/api/text') {
      await this._handlePhoneText(req, res);
      return;
    }

    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found');
  }

  async _serveFileStream(req, res, token, forceDownload) {
    const item = this.sharedItems.get(token);
    if (!item || !fs.existsSync(item.filePath)) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('File not found');
      return;
    }

    const stat = await fs.promises.stat(item.filePath);
    const total = stat.size;
    const mime = MIME_MAP[item.ext] || 'application/octet-stream';
    const disposition = forceDownload ? 'attachment' : 'inline';
    const encodedName = encodeURIComponent(item.name);

    const headers = {
      'Content-Type': mime,
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'no-store',
      'Content-Disposition': `${disposition}; filename*=UTF-8''${encodedName}`,
    };

    const range = req.headers.range;
    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = Math.max(0, parseInt(parts[0], 10) || 0);
      const end = parts[1] ? Math.min(total - 1, parseInt(parts[1], 10)) : total - 1;
      if (start >= total || start > end) {
        res.writeHead(416, { 'Content-Range': `bytes */${total}` });
        res.end();
        return;
      }
      res.writeHead(206, {
        ...headers,
        'Content-Range': `bytes ${start}-${end}/${total}`,
        'Content-Length': end - start + 1,
      });
      fs.createReadStream(item.filePath, { start, end }).pipe(res);
      return;
    }

    res.writeHead(200, { ...headers, 'Content-Length': total });
    const stream = fs.createReadStream(item.filePath);
    let counted = false;
    const markDownloaded = () => {
      if (counted || !forceDownload) return;
      counted = true;
      item.downloads += 1;
      this.emit('downloaded', { ...item });
    };
    stream.on('end', markDownloaded);
    res.on('finish', markDownloaded);
    stream.pipe(res);
  }

  async _handlePhoneUpload(req, res) {
    try {
      const rawHeaderName = req.headers['x-file-name']
        ? decodeURIComponent(String(req.headers['x-file-name']))
        : `phone-${Date.now()}.bin`;
      const safeName = sanitizeUploadName(rawHeaderName);
      const targetDir = path.join(this.outputDir, 'From Phone');
      fs.mkdirSync(targetDir, { recursive: true });

      const ext = path.extname(safeName);
      const base = path.basename(safeName, ext);
      let dest = path.join(targetDir, safeName);
      let n = 1;
      while (fs.existsSync(dest)) {
        dest = path.join(targetDir, `${base}_${n}${ext}`);
        n++;
      }

      const maxBytes = 512 * 1024 * 1024;
      let received = 0;
      const out = fs.createWriteStream(dest);

      await new Promise((resolve, reject) => {
        req.on('data', (chunk) => {
          received += chunk.length;
          if (received > maxBytes) {
            req.destroy(new Error('File exceeds 512 MB limit'));
            return;
          }
          out.write(chunk);
        });
        req.on('end', () => out.end(resolve));
        req.on('error', (err) => {
          out.destroy();
          reject(err);
        });
      });

      this.emit('uploaded', { filePath: dest, name: path.basename(dest), size: received });
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, name: path.basename(dest), size: received }));
    } catch (err) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: false, error: err.message }));
    }
  }

  async _handlePhoneText(req, res) {
    try {
      let body = '';
      for await (const chunk of req) {
        body += chunk.toString('utf8');
        if (body.length > 256 * 1024) throw new Error('Text too long');
      }
      const parsed = JSON.parse(body || '{}');
      const text = String(parsed.text || '').trim();
      if (!text) throw new Error('Empty text');
      this.emit('phone-text', { text });
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));
    } catch (err) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: false, error: err.message }));
    }
  }

  _serveTokenLanding(res, item) {
    const isImg = ['.png', '.jpg', '.jpeg', '.webp', '.gif'].includes(item.ext);
    const isVid = ['.mp4', '.mov', '.webm'].includes(item.ext);
    const isAud = ['.mp3', '.wav', '.m4a'].includes(item.ext);
    const rawUrl = `/raw/${item.token}/${encodeURIComponent(item.name)}`;
    const dlUrl = `${rawUrl}?dl=1`;

    let previewHtml = '';
    if (isImg) previewHtml = `<img class="preview" src="${rawUrl}" alt="${escapeHtml(item.name)}" />`;
    else if (isVid) previewHtml = `<video class="preview" src="${rawUrl}" controls playsinline></video>`;
    else if (isAud) previewHtml = `<audio class="preview-audio" src="${rawUrl}" controls></audio>`;

    const sizeMb = item.size < 1024 * 1024
      ? `${(item.size / 1024).toFixed(1)} KB`
      : `${(item.size / (1024 * 1024)).toFixed(1)} MB`;

    const html = this._wrapMobileHtml(
      `${escapeHtml(item.name)} — WinIsland Beam`,
      `
      <div class="card">
        <div class="badge">WinIsland Wi-Fi Beam</div>
        <h1>${escapeHtml(item.name)}</h1>
        <p class="muted">${sizeMb} • Local Wi-Fi Transfer</p>
        ${previewHtml}
        <a class="btn primary" href="${dlUrl}">Download to Phone</a>
        <a class="btn ghost" href="/">Open Full WinIsland Drop & Send</a>
      </div>
      `
    );
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
  }

  _serveNoteLanding(res, note) {
    const isUrl = /^https?:\/\/\S+$/i.test(note.text.trim());
    const openLinkBtn = isUrl
      ? `<a class="btn primary" href="${escapeHtml(note.text.trim())}" target="_blank" rel="noopener">Open Link on Phone</a>`
      : '';
    const html = this._wrapMobileHtml(
      `${escapeHtml(note.title)} — WinIsland Beam`,
      `
      <div class="card">
        <div class="badge">WinIsland Clip Beam</div>
        <h1>${escapeHtml(note.title)}</h1>
        <textarea id="noteContent" rows="6" readonly>${escapeHtml(note.text)}</textarea>
        ${openLinkBtn}
        <button class="btn ${isUrl ? 'secondary' : 'primary'}" onclick="copyNote()">Copy to Phone Clipboard</button>
        <div id="copyMsg" class="status"></div>
        <a class="btn ghost" href="/">Open Full WinIsland Drop & Send</a>
      </div>
      <script>
        async function copyNote() {
          const box = document.getElementById('noteContent');
          box.select();
          try {
            await navigator.clipboard.writeText(box.value);
          } catch {
            document.execCommand('copy');
          }
          document.getElementById('copyMsg').textContent = 'Copied!';
        }
      </script>
      `
    );
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
  }

  _serveMobilePortal(res) {
    const items = this.listShared();
    const listHtml = items.length
      ? items
          .slice()
          .reverse()
          .map((item) => {
            const dl = `/raw/${item.token}/${encodeURIComponent(item.name)}?dl=1`;
            const mb = item.size < 1024 * 1024
              ? `${(item.size / 1024).toFixed(1)} KB`
              : `${(item.size / (1024 * 1024)).toFixed(1)} MB`;
            return `<div class="row"><div><div class="fname">${escapeHtml(item.name)}</div><div class="muted">${mb}</div></div><a class="btn small" href="${dl}">Save</a></div>`;
          })
          .join('')
      : '<p class="muted">No files pinned from PC yet — drop any file onto WinIsland!</p>';

    const html = this._wrapMobileHtml(
      'WinIsland Phone Bridge',
      `
      <div class="card">
        <div class="badge">WinIsland Phone Bridge</div>
        <h1>Send to PC</h1>
        <p class="muted">Push a photo, video, file, or clipboard note straight to your PC's Dynamic Island.</p>
        <input id="fileInput" type="file" />
        <button id="sendFileBtn" class="btn primary" onclick="uploadSelected()">Upload File to PC</button>
        <div id="uploadStatus" class="status"></div>
        <hr />
        <textarea id="clipText" rows="3" placeholder="Paste text or link to send to PC clipboard..."></textarea>
        <button class="btn secondary" onclick="sendText()">Send Text to PC Clipboard</button>
      </div>
      <div class="card">
        <h2>Files from PC</h2>
        ${listHtml}
      </div>
      <script>
        async function uploadSelected() {
          const inp = document.getElementById('fileInput');
          const st = document.getElementById('uploadStatus');
          if (!inp.files || !inp.files[0]) { st.textContent = 'Pick a file first.'; return; }
          const f = inp.files[0];
          st.textContent = 'Sending ' + f.name + '...';
          try {
            const res = await fetch('/api/upload', {
              method: 'POST',
              headers: { 'X-File-Name': encodeURIComponent(f.name) },
              body: f
            });
            const data = await res.json();
            st.textContent = data.ok ? 'Sent to PC (' + data.name + ')!' : ('Error: ' + data.error);
          } catch (e) {
            st.textContent = 'Upload failed.';
          }
        }
        async function sendText() {
          const box = document.getElementById('clipText');
          const st = document.getElementById('uploadStatus');
          const txt = box.value.trim();
          if (!txt) return;
          const res = await fetch('/api/text', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: txt })
          });
          const data = await res.json();
          if (data.ok) { box.value = ''; st.textContent = 'Copied to PC clipboard!'; }
        }
      </script>
      `
    );
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
  }

  _serveNoteLanding(res, note) {
    const isUrl = /^https?:\/\/\S+$/i.test(note.text.trim());
    const openLinkBtn = isUrl
      ? `<a class="btn primary" href="${escapeHtml(note.text.trim())}" target="_blank" rel="noopener">Open Link on Phone</a>`
      : '';
    const html = this._wrapMobileHtml(
      `${escapeHtml(note.title)} — WinIsland Beam`,
      `
      <div class="card">
        <div class="badge">WinIsland Clip Beam</div>
        <h1>${escapeHtml(note.title)}</h1>
        <textarea id="noteContent" rows="6" readonly>${escapeHtml(note.text)}</textarea>
        ${openLinkBtn}
        <button class="btn ${isUrl ? 'secondary' : 'primary'}" onclick="copyNote()">Copy to Phone Clipboard</button>
        <div id="copyMsg" class="status"></div>
        <a class="btn ghost" href="/">Open Full WinIsland Drop & Send</a>
      </div>
      <script>
        async function copyNote() {
          const box = document.getElementById('noteContent');
          box.select();
          try {
            await navigator.clipboard.writeText(box.value);
          } catch {
            document.execCommand('copy');
          }
          document.getElementById('copyMsg').textContent = 'Copied!';
        }
      </script>
      `
    );
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
  }

  _wrapMobileHtml(title, body) {
    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${title}</title>
  <style>
    * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
    body { margin: 0; padding: 18px; background: #07090f; color: #f8fafc; display: flex; flex-direction: column; align-items: center; gap: 14px; }
    .card { width: 100%; max-width: 460px; background: #111522; border: 1px solid rgba(255,255,255,0.1); border-radius: 20px; padding: 18px; }
    .badge { display: inline-block; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: #38bdf8; background: rgba(56,189,248,0.12); padding: 4px 10px; border-radius: 999px; margin-bottom: 10px; }
    h1 { margin: 0 0 6px; font-size: 19px; word-break: break-word; }
    h2 { margin: 0 0 12px; font-size: 16px; }
    .muted { color: #94a3b8; font-size: 13px; margin: 0 0 12px; }
    .preview { width: 100%; max-height: 320px; object-fit: contain; border-radius: 14px; background: #000; margin-bottom: 14px; }
    .preview-audio { width: 100%; margin-bottom: 14px; }
    .btn { display: block; width: 100%; text-align: center; padding: 12px 14px; border-radius: 12px; font-weight: 600; text-decoration: none; border: none; cursor: pointer; font-size: 14px; margin-top: 8px; }
    .btn.primary { background: linear-gradient(135deg, #38bdf8, #818cf8); color: #050814; }
    .btn.secondary { background: rgba(255,255,255,0.1); color: #f8fafc; }
    .btn.ghost { background: transparent; color: #94a3b8; border: 1px solid rgba(255,255,255,0.12); }
    .btn.small { width: auto; padding: 8px 14px; margin: 0; background: #38bdf8; color: #050814; }
    input[type=file], textarea { width: 100%; background: #090c14; color: #f8fafc; border: 1px solid rgba(255,255,255,0.14); border-radius: 12px; padding: 10px; margin-bottom: 8px; }
    hr { border: none; border-top: 1px solid rgba(255,255,255,0.08); margin: 14px 0; }
    .row { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 0; border-bottom: 1px solid rgba(255,255,255,0.06); }
    .row:last-child { border-bottom: none; }
    .fname { font-size: 14px; font-weight: 500; word-break: break-all; }
    .status { font-size: 13px; color: #34d399; margin-top: 6px; min-height: 18px; }
  </style>
</head>
<body>${body}</body>
</html>`;
  }
}

module.exports = { BeamServer, sanitizeUploadName };
