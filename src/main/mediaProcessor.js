const { spawn, execFile } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');
const sharp = require('sharp');

const VIDEO_EXTS = new Set(['.mp4', '.mov', '.mkv', '.webm', '.avi', '.m4v', '.flv', '.wmv']);
const AUDIO_EXTS = new Set(['.mp3', '.wav', '.m4a', '.aac', '.flac', '.ogg', '.opus']);
const IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.bmp', '.tiff', '.tif', '.avif', '.gif']);

function resolveBinary(name) {
  const winGetCandidate = path.join(os.homedir(), 'AppData', 'Local', 'Microsoft', 'WinGet', 'Links', `${name}.exe`);
  if (fs.existsSync(winGetCandidate)) return winGetCandidate;
  return name;
}

function classifyFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (VIDEO_EXTS.has(ext)) return 'video';
  if (AUDIO_EXTS.has(ext)) return 'audio';
  if (IMAGE_EXTS.has(ext)) return 'image';
  return 'file';
}

function makeUniqueOutputPath(outputDir, baseName, suffix, newExt) {
  fs.mkdirSync(outputDir, { recursive: true });
  const cleanBase = baseName.replace(/[<>:"/\\|?*]+/g, '_');
  const ext = newExt.startsWith('.') ? newExt : `.${newExt}`;
  let candidate = path.join(outputDir, `${cleanBase}${suffix}${ext}`);
  let idx = 1;
  while (fs.existsSync(candidate)) {
    candidate = path.join(outputDir, `${cleanBase}${suffix}_${idx}${ext}`);
    idx++;
  }
  return candidate;
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function computeDiscordBitrateKbps(durationSec, targetMb = 23.5) {
  const safeDuration = Math.max(1, Number(durationSec) || 10);
  const totalKbits = targetMb * 8192;
  const totalKbps = totalKbits / safeDuration;
  const audioKbps = totalKbps > 300 ? 128 : 96;
  const videoKbps = Math.max(180, Math.min(8000, Math.floor(totalKbps - audioKbps)));
  return { videoKbps, audioKbps };
}

function probeMedia(filePath) {
  const ffprobeBin = resolveBinary('ffprobe');
  return new Promise((resolve) => {
    execFile(
      ffprobeBin,
      ['-v', 'quiet', '-print_format', 'json', '-show_format', '-show_streams', filePath],
      { windowsHide: true, timeout: 10000 },
      (err, stdout) => {
        if (err || !stdout) {
          resolve(null);
          return;
        }
        try {
          const info = JSON.parse(stdout);
          const streams = Array.isArray(info.streams) ? info.streams : [];
          const vStream = streams.find((s) => s.codec_type === 'video');
          const aStream = streams.find((s) => s.codec_type === 'audio');
          const durationSec = Number(info.format?.duration || vStream?.duration || aStream?.duration || 0);
          resolve({
            durationSec: Number.isFinite(durationSec) ? durationSec : 0,
            width: vStream?.width || 0,
            height: vStream?.height || 0,
            videoCodec: vStream?.codec_name || '',
            audioCodec: aStream?.codec_name || '',
            hasAudio: Boolean(aStream),
            hasVideo: Boolean(vStream),
          });
        } catch {
          resolve(null);
        }
      }
    );
  });
}

function runFfmpegJob(args, durationSec, onProgress) {
  const ffmpegBin = resolveBinary('ffmpeg');
  return new Promise((resolve, reject) => {
    const fullArgs = ['-y', '-hide_banner', '-loglevel', 'error', '-progress', 'pipe:1', ...args];
    const proc = spawn(ffmpegBin, fullArgs, { windowsHide: true });
    let stderr = '';
    let buffer = '';

    proc.stdout.setEncoding('utf8');
    proc.stdout.on('data', (chunk) => {
      buffer += chunk;
      let idx;
      while ((idx = buffer.indexOf('\n')) !== -1) {
        const line = buffer.slice(0, idx).trim();
        buffer = buffer.slice(idx + 1);
        if (line.startsWith('out_time_us=')) {
          const us = Number(line.slice('out_time_us='.length));
          if (durationSec > 0 && Number.isFinite(us) && onProgress) {
            const pct = Math.max(0.02, Math.min(0.99, us / (durationSec * 1_000_000)));
            onProgress(pct);
          }
        } else if (line.startsWith('out_time_ms=')) {
          const us = Number(line.slice('out_time_ms='.length));
          if (durationSec > 0 && Number.isFinite(us) && onProgress) {
            const pct = Math.max(0.02, Math.min(0.99, us / (durationSec * 1_000_000)));
            onProgress(pct);
          }
        } else if (line === 'progress=end' && onProgress) {
          onProgress(1);
        }
      }
    });

    proc.stderr.setEncoding('utf8');
    proc.stderr.on('data', (d) => {
      stderr += d;
    });

    proc.on('error', (err) => reject(err));
    proc.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(stderr.trim() || `FFmpeg exited with code ${code}`));
    });
  });
}

async function inspectFile(filePath) {
  const stat = await fs.promises.stat(filePath);
  const kind = classifyFile(filePath);
  const name = path.basename(filePath);
  const ext = path.extname(filePath).toLowerCase();
  let probe = null;
  if (kind === 'video' || kind === 'audio') {
    probe = await probeMedia(filePath);
  }
  return {
    path: filePath,
    name,
    ext,
    kind,
    size: stat.size,
    sizeFormatted: formatBytes(stat.size),
    probe,
  };
}

async function compressVideo(filePath, preset, outputDir, onProgress) {
  const probe = await probeMedia(filePath);
  const durationSec = probe?.durationSec || 0;
  const baseName = path.basename(filePath, path.extname(filePath));

  let suffix = '_compressed';
  const args = ['-i', filePath];

  if (preset === 'compact') {
    suffix = '_720p';
    args.push(
      '-vf', "scale='min(1280,iw)':'min(720,ih)':force_original_aspect_ratio=decrease,pad=ceil(iw/2)*2:ceil(ih/2)*2",
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '28',
      '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
      '-c:a', 'aac', '-b:a', '128k'
    );
  } else if (preset === 'discord25') {
    suffix = '_discord';
    const { videoKbps, audioKbps } = computeDiscordBitrateKbps(durationSec || 15, 22.5);
    args.push(
      '-vf', "scale='min(1280,iw)':'min(720,ih)':force_original_aspect_ratio=decrease,pad=ceil(iw/2)*2:ceil(ih/2)*2",
      '-c:v', 'libx264', '-preset', 'fast',
      '-b:v', `${videoKbps}k`, '-maxrate', `${Math.round(videoKbps * 1.2)}k`, '-bufsize', `${videoKbps * 2}k`,
      '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
      '-c:a', 'aac', '-b:a', `${audioKbps}k`
    );
  } else {
    suffix = '_balanced';
    args.push(
      '-vf', "scale='min(1920,iw)':'min(1080,ih)':force_original_aspect_ratio=decrease,pad=ceil(iw/2)*2:ceil(ih/2)*2",
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23',
      '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
      '-c:a', 'aac', '-b:a', '160k'
    );
  }

  const outPath = makeUniqueOutputPath(outputDir, baseName, suffix, '.mp4');
  args.push(outPath);
  await runFfmpegJob(args, durationSec, onProgress);
  return inspectFile(outPath);
}

async function extractAudio(filePath, format, outputDir, onProgress) {
  const probe = await probeMedia(filePath);
  const durationSec = probe?.durationSec || 0;
  const baseName = path.basename(filePath, path.extname(filePath));
  const fmt = format === 'wav' || format === 'm4a' ? format : 'mp3';
  const outPath = makeUniqueOutputPath(outputDir, baseName, '_audio', `.${fmt}`);

  const args = ['-i', filePath, '-vn'];
  if (fmt === 'mp3') {
    args.push('-c:a', 'libmp3lame', '-b:a', '192k');
  } else if (fmt === 'm4a') {
    args.push('-c:a', 'aac', '-b:a', '192k');
  } else {
    args.push('-c:a', 'pcm_s16le');
  }
  args.push(outPath);

  await runFfmpegJob(args, durationSec, onProgress);
  return inspectFile(outPath);
}

async function muteVideo(filePath, outputDir, onProgress) {
  const probe = await probeMedia(filePath);
  const durationSec = probe?.durationSec || 0;
  const ext = path.extname(filePath) || '.mp4';
  const baseName = path.basename(filePath, ext);
  const outPath = makeUniqueOutputPath(outputDir, baseName, '_muted', ext);

  await runFfmpegJob(['-i', filePath, '-c:v', 'copy', '-an', outPath], durationSec, onProgress);
  return inspectFile(outPath);
}

async function makeGif(filePath, outputDir, onProgress) {
  const probe = await probeMedia(filePath);
  const durationSec = probe?.durationSec || 0;
  const baseName = path.basename(filePath, path.extname(filePath));
  const outPath = makeUniqueOutputPath(outputDir, baseName, '_loop', '.gif');

  const args = [
    '-i', filePath,
    '-vf', 'fps=12,scale=480:-1:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=128[p];[s1][p]paletteuse=dither=bayer',
    '-loop', '0',
    outPath,
  ];
  await runFfmpegJob(args, durationSec, onProgress);
  return inspectFile(outPath);
}

async function compressImage(filePath, format, outputDir) {
  const fmt = format === 'jpg' ? 'jpg' : 'webp';
  const baseName = path.basename(filePath, path.extname(filePath));
  const outPath = makeUniqueOutputPath(outputDir, baseName, '_opt', `.${fmt}`);

  const pipeline = sharp(filePath).rotate().resize({
    width: 2160,
    height: 2160,
    fit: 'inside',
    withoutEnlargement: true,
  });

  if (fmt === 'jpg') {
    await pipeline.jpeg({ quality: 84, mozjpeg: true }).toFile(outPath);
  } else {
    await pipeline.webp({ quality: 84 }).toFile(outPath);
  }
  return inspectFile(outPath);
}

function collectCopyEntries(srcPath, baseDestDir, outList) {
  const stat = fs.statSync(srcPath);
  const name = path.basename(srcPath);
  if (stat.isDirectory()) {
    const targetSub = path.join(baseDestDir, name);
    fs.mkdirSync(targetSub, { recursive: true });
    for (const child of fs.readdirSync(srcPath)) {
      collectCopyEntries(path.join(srcPath, child), targetSub, outList);
    }
  } else {
    const ext = path.extname(name);
    const stem = path.basename(name, ext);
    let dest = path.join(baseDestDir, name);
    let idx = 1;
    while (fs.existsSync(dest)) {
      dest = path.join(baseDestDir, `${stem} (${idx})${ext}`);
      idx++;
    }
    outList.push({ src: srcPath, dest, size: stat.size, name });
  }
}

async function copyPathsWithProgress(sourcePaths, destDir, onProgress) {
  fs.mkdirSync(destDir, { recursive: true });
  const tasks = [];
  for (const p of sourcePaths || []) {
    if (!p || !fs.existsSync(p)) continue;
    collectCopyEntries(p, destDir, tasks);
  }

  const totalBytes = tasks.reduce((acc, t) => acc + t.size, 0);
  let copiedBytes = 0;
  const startedAt = Date.now();
  const results = [];

  for (const task of tasks) {
    await new Promise((resolve, reject) => {
      const rs = fs.createReadStream(task.src, { highWaterMark: 256 * 1024 });
      const ws = fs.createWriteStream(task.dest);
      rs.on('data', (chunk) => {
        copiedBytes += chunk.length;
        if (onProgress) {
          const dt = Math.max(0.05, (Date.now() - startedAt) / 1000);
          onProgress({
            currentFile: task.name,
            copiedBytes,
            totalBytes,
            percent: totalBytes > 0 ? Math.min(100, (copiedBytes / totalBytes) * 100) : 100,
            speedBps: copiedBytes / dt,
          });
        }
      });
      rs.on('error', reject);
      ws.on('error', reject);
      ws.on('finish', resolve);
      rs.pipe(ws);
    });
    results.push(task.dest);
  }

  if (onProgress) {
    onProgress({
      currentFile: tasks[tasks.length - 1]?.name || '',
      copiedBytes: totalBytes,
      totalBytes,
      percent: 100,
      speedBps: totalBytes / Math.max(0.05, (Date.now() - startedAt) / 1000),
    });
  }
  return { destDir, files: results, totalBytes };
}

module.exports = {
  classifyFile,
  formatBytes,
  computeDiscordBitrateKbps,
  makeUniqueOutputPath,
  inspectFile,
  compressVideo,
  extractAudio,
  muteVideo,
  makeGif,
  compressImage,
  copyPathsWithProgress,
};
