const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const { packager } = require('@electron/packager');

async function build() {
  const rootDir = path.resolve(__dirname, '..');
  const outDir = path.join(rootDir, 'dist');
  const nativeExe = path.join(rootDir, 'native', 'bin', 'WinIslandBridge.exe');

  if (!fs.existsSync(nativeExe)) {
    console.log('Building native WinIslandBridge.exe...');
    execFileSync('powershell', ['-ExecutionPolicy', 'Bypass', '-File', path.join(__dirname, 'build-native.ps1')], {
      stdio: 'inherit',
    });
  }

  fs.mkdirSync(outDir, { recursive: true });
  console.log('Packaging WinIsland for Windows x64...');
  const appPaths = await packager({
    dir: rootDir,
    out: outDir,
    name: 'WinIsland',
    platform: 'win32',
    arch: 'x64',
    overwrite: true,
    asar: false,
    appVersion: '1.0.0',
    win32metadata: {
      CompanyName: 'WinIsland',
      FileDescription: 'WinIsland — Dynamic Island for Windows',
      ProductName: 'WinIsland',
      OriginalFilename: 'WinIsland.exe',
    },
    ignore: [/^\/dist($|\/)/, /^\/tests($|\/)/, /^\/\.git($|\/)/],
  });

  console.log('Packaged successfully at:', appPaths.join(', '));
}

build().catch((err) => {
  console.error('Build failed:', err);
  process.exit(1);
});
