const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const sharp = require('sharp');

const { TimerManager } = require('../src/main/timerManager');
const { BeamServer, sanitizeUploadName } = require('../src/main/beamServer');
const { ConfigStore } = require('../src/main/configStore');
const { pickBestInterface, generateQrSvgAndDataUrl } = require('../src/main/networkInfo');
const {
  ClipboardWatcher,
  analyzeClipText,
  evaluateMathExpression,
  parseColorValue,
} = require('../src/main/clipboardWatcher');
const { DownloadsWatcher } = require('../src/main/downloadsWatcher');
const {
  classifyFile,
  computeDiscordBitrateKbps,
  makeUniqueOutputPath,
  compressVideo,
  extractAudio,
  muteVideo,
  compressImage,
  copyPathsWithProgress,
} = require('../src/main/mediaProcessor');

test('TimerManager handles countdown, pause, addMinutes, and stopwatch', async () => {
  const tm = new TimerManager();
  let state = tm.startCountdown(2, 'Tea');
  assert.equal(state.status, 'running');
  assert.equal(state.label, 'Tea');

  state = tm.addMinutes(1);
  assert.equal(state.totalMs, 62000);

  state = tm.togglePause();
  assert.equal(state.status, 'paused');

  state = tm.startStopwatch('Run');
  assert.equal(state.mode, 'stopwatch');
  assert.equal(state.status, 'running');

  state = tm.reset();
  assert.equal(state.status, 'idle');
  tm.dispose();
});

test('ConfigStore persists and merges updates cleanly', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'winisland-cfg-'));
  try {
    const store = new ConfigStore(tmpDir);
    assert.equal(store.get().port, 48620);
    store.update({ port: 49000, autoPeekOnTrackChange: false });

    const reloaded = new ConfigStore(tmpDir);
    assert.equal(reloaded.get().port, 49000);
    assert.equal(reloaded.get().autoPeekOnTrackChange, false);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('networkInfo picks valid interface and generates QR codes', async () => {
  const net = pickBestInterface('auto');
  assert.ok(net.selected.address);
  const qr = await generateQrSvgAndDataUrl('http://127.0.0.1:48620/beam/test');
  assert.match(qr.svg, /<svg/);
  assert.match(qr.dataUrl, /^data:image\/png;base64,/);
});

test('BeamServer serves shared file with Range support and accepts phone uploads/text', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'winisland-beam-'));
  const sampleFile = path.join(tmpDir, 'hello.txt');
  fs.writeFileSync(sampleFile, 'Hello WinIsland Wi-Fi Beam!', 'utf8');

  const srv = new BeamServer({ outputDir: tmpDir });
  const port = await srv.start(0);

  try {
    const record = srv.shareFile(sampleFile);
    const dlEvents = [];
    srv.on('downloaded', (ev) => dlEvents.push(ev));

    const landingRes = await fetch(`http://127.0.0.1:${port}/beam/${record.token}`);
    assert.equal(landingRes.status, 200);
    const landingHtml = await landingRes.text();
    assert.match(landingHtml, /hello\.txt/);

    const rangeRes = await fetch(`http://127.0.0.1:${port}/raw/${record.token}/hello.txt`, {
      headers: { Range: 'bytes=0-4' },
    });
    assert.equal(rangeRes.status, 206);
    assert.equal(await rangeRes.text(), 'Hello');

    const dlPromise = new Promise((resolve) => srv.once('downloaded', resolve));
    const dlRes = await fetch(`http://127.0.0.1:${port}/raw/${record.token}/hello.txt?dl=1`);
    assert.equal(dlRes.status, 200);
    assert.equal(await dlRes.text(), 'Hello WinIsland Wi-Fi Beam!');
    await dlPromise;
    assert.equal(dlEvents.length, 1);

    const uploadedEvents = [];
    srv.on('uploaded', (ev) => uploadedEvents.push(ev));
    const upRes = await fetch(`http://127.0.0.1:${port}/api/upload`, {
      method: 'POST',
      headers: { 'X-File-Name': encodeURIComponent('from-phone.txt') },
      body: 'Phone payload 123',
    });
    const upJson = await upRes.json();
    assert.equal(upJson.ok, true);
    assert.equal(uploadedEvents.length, 1);
    assert.equal(fs.readFileSync(uploadedEvents[0].filePath, 'utf8'), 'Phone payload 123');

    const textEvents = [];
    srv.on('phone-text', (ev) => textEvents.push(ev.text));
    const txtRes = await fetch(`http://127.0.0.1:${port}/api/text`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'Clipboard note' }),
    });
    assert.equal((await txtRes.json()).ok, true);
    assert.deepEqual(textEvents, ['Clipboard note']);
    assert.equal(sanitizeUploadName('../bad:file?.png'), 'bad_file_.png');

    const note = srv.shareText('https://example.com/winisland', 'Shared URL');
    const noteRes = await fetch(`http://127.0.0.1:${port}/note/${note.token}`);
    assert.equal(noteRes.status, 200);
    const noteHtml = await noteRes.text();
    assert.match(noteHtml, /Open Link on Phone/);
    assert.match(noteHtml, /Shared URL/);
  } finally {
    srv.stop();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('ClipboardWatcher analyzes URL, color, math, JSON and suppresses quiet copies', () => {
  assert.equal(evaluateMathExpression('(1250 * 0.18) + 49'), '274');
  assert.equal(evaluateMathExpression('process.exit(1)'), null);
  assert.deepEqual(parseColorValue('#38bdf8'), { hex: '#38BDF8', rgb: 'rgb(56, 189, 248)' });
  assert.equal(analyzeClipText('https://github.com/test').kind, 'url');
  assert.equal(analyzeClipText('{"a":1,"b":2}').kind, 'json');
  assert.equal(analyzeClipText('hello world').kind, 'text');

  let currentTxt = 'initial';
  const mockClipboard = {
    readText: () => currentTxt,
    writeText: (t) => { currentTxt = t; },
    readImage: () => ({ isEmpty: () => true }),
  };
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'winisland-clip-'));
  const watcher = new ClipboardWatcher({ clipboard: mockClipboard, clipsDir: tmpDir });
  const events = [];
  watcher.on('clip', (e) => events.push(e));
  watcher._seedInitial();
  assert.equal(watcher.getHistory().length, 1);

  currentTxt = '100 / 4 + 5';
  watcher._poll();
  assert.equal(events.length, 1);
  assert.equal(events[0].kind, 'math');
  assert.equal(events[0].meta.result, '30');

  watcher.copyQuietly('quiet copy');
  watcher._poll();
  assert.equal(events.length, 1);
  watcher.stop();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

test('ClipboardWatcher ingests native files list and copyPathsWithProgress streams bytes', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'winisland-files-'));
  const srcDir = path.join(tmpDir, 'src');
  const destDir = path.join(tmpDir, 'dest');
  fs.mkdirSync(srcDir, { recursive: true });
  const sampleA = path.join(srcDir, 'alpha.bin');
  fs.writeFileSync(sampleA, Buffer.alloc(64 * 1024, 7));

  const watcher = new ClipboardWatcher({
    clipboard: { readText: () => '', writeText: () => {}, readImage: () => ({ isEmpty: () => true }) },
    clipsDir: tmpDir,
  });
  const captured = [];
  watcher.on('clip', (e) => captured.push(e));

  try {
    const entry = await watcher.ingestNativeClipboard({
      kind: 'files',
      isSeed: false,
      totalCount: 1,
      totalSize: 64 * 1024,
      files: [{ path: sampleA, name: 'alpha.bin', isDir: false, size: 64 * 1024 }],
    });
    assert.equal(entry.kind, 'files');
    assert.equal(captured.length, 1);

    const progressUpdates = [];
    const res = await copyPathsWithProgress([sampleA], destDir, (p) => progressUpdates.push(p));
    assert.equal(res.files.length, 1);
    assert.equal(progressUpdates[progressUpdates.length - 1].percent, 100);
    assert.equal(fs.statSync(res.files[0]).size, 64 * 1024);
  } finally {
    watcher.stop();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Renderer UI uses crisp SVGs with zero emojis', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'src', 'renderer', 'index.html'), 'utf8');
  const js = fs.readFileSync(path.join(__dirname, '..', 'src', 'renderer', 'app.js'), 'utf8');
  const emojiRe = /\p{Extended_Pictographic}/u;
  assert.equal(emojiRe.test(html), false, 'index.html should contain no emojis');
  assert.equal(emojiRe.test(js), false, 'app.js should contain no emojis');
});

test('DownloadsWatcher emits progress for .crdownload and complete when renamed', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'winisland-dl-'));
  const watcher = new DownloadsWatcher(tmpDir);
  const progressEvents = [];
  const completeEvents = [];
  watcher.on('progress', (e) => progressEvents.push(e));
  watcher.on('complete', (e) => completeEvents.push(e));

  try {
    watcher._snapshotKnown();
    const partial = path.join(tmpDir, 'installer.zip.crdownload');
    fs.writeFileSync(partial, Buffer.alloc(1024));
    watcher._scanDirectory();
    assert.equal(progressEvents.length, 1);
    assert.equal(progressEvents[0].fileName, 'installer.zip');

    const finalPath = path.join(tmpDir, 'installer.zip');
    fs.renameSync(partial, finalPath);
    watcher._scanDirectory();
    assert.equal(completeEvents.length, 1);
    assert.equal(completeEvents[0].fileName, 'installer.zip');
    assert.equal(completeEvents[0].sizeBytes, 1024);
  } finally {
    watcher.stop();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('mediaProcessor classifies, compresses image, and runs real FFmpeg video/audio pipeline', async () => {
  assert.equal(classifyFile('clip.mp4'), 'video');
  assert.equal(classifyFile('song.mp3'), 'audio');
  assert.equal(classifyFile('pic.png'), 'image');
  assert.equal(classifyFile('doc.pdf'), 'file');

  const bitrates = computeDiscordBitrateKbps(30, 22.5);
  assert.ok(bitrates.videoKbps > 1000 && bitrates.audioKbps >= 96);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'winisland-media-'));
  try {
    const p1 = makeUniqueOutputPath(tmpDir, 'test', '_out', '.txt');
    fs.writeFileSync(p1, '1');
    const p2 = makeUniqueOutputPath(tmpDir, 'test', '_out', '.txt');
    assert.notEqual(p1, p2);

    // Generate a tiny PNG and optimize via sharp
    const pngPath = path.join(tmpDir, 'sample.png');
    await sharp({
      create: { width: 120, height: 80, channels: 3, background: { r: 56, g: 189, b: 248 } },
    }).png().toFile(pngPath);
    const webpOut = await compressImage(pngPath, 'webp', tmpDir);
    assert.equal(webpOut.ext, '.webp');
    assert.ok(webpOut.size > 0);

    // Generate a 1.5s test MP4 with audio using ffmpeg
    const ffmpegBin = fs.existsSync(path.join(os.homedir(), 'AppData', 'Local', 'Microsoft', 'WinGet', 'Links', 'ffmpeg.exe'))
      ? path.join(os.homedir(), 'AppData', 'Local', 'Microsoft', 'WinGet', 'Links', 'ffmpeg.exe')
      : 'ffmpeg';
    const mp4Path = path.join(tmpDir, 'tiny.mp4');
    execFileSync(ffmpegBin, [
      '-y', '-f', 'lavfi', '-i', 'testsrc=size=320x240:rate=15:duration=1.5',
      '-f', 'lavfi', '-i', 'sine=frequency=440:duration=1.5',
      '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac',
      mp4Path,
    ], { windowsHide: true, stdio: 'ignore' });

    let lastProgress = 0;
    const compressed = await compressVideo(mp4Path, 'compact', tmpDir, (p) => { lastProgress = p; });
    assert.equal(compressed.ext, '.mp4');
    assert.ok(compressed.size > 0);
    assert.ok(lastProgress > 0);

    const mp3 = await extractAudio(mp4Path, 'mp3', tmpDir);
    assert.equal(mp3.ext, '.mp3');
    assert.ok(mp3.size > 0);

    const muted = await muteVideo(mp4Path, tmpDir);
    assert.equal(muted.probe.hasAudio, false);
    assert.equal(muted.probe.hasVideo, true);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
