# WinIsland — Dynamic Island for Windows

A sleek, always-on-top floating Dynamic Island for Windows 11/10 with liquid spring animations, crisp vector SVG icons, 6 themes, 6 real-time audio visualizers, live Windows copy/paste & download notifications, a drag-and-drop FFmpeg + Wi-Fi QR file tray, clipboard & screenshot vault, world clock + calendar, ambient focus soundscapes, system stats, and quick tools.

## Live Notifications & Dynamic Pop-Outs

- **Live File Copy/Paste Progress:** Automatically detects active File Explorer copy/move dialogs (`OperationStatusWindow`) with real-time `%` progress, speed, and remaining time—plus built-in byte-level **Paste To...** progress for copied files (`CF_HDROP`).
- **Live Clipboard Vault & Pop-Outs (`Ctrl+C` / `Win+Shift+S`):** Captures copied **Files & Folders**, **Screenshots / Images**, **URLs**, **Hex/RGB Colors**, **Math Expressions (`(1250 * 0.18) + 49`)**, **JSON**, and **Text** via native `GetClipboardSequenceNumber()` + Electron clipboard monitoring.
- **Live Browser Downloads Tracker:** Watches `~/Downloads` for active `.crdownload` / `.part` / `.tmp` transfers, shows live size + speed, and pops **QR Phone** / **Reveal** actions when finished.
- **Volume, Mute, Caps Lock & Charger OSD:** Smooth compact capsule pop-outs on hardware changes.
- **Satellite Live Activity Pill & Privacy Dots:** Pops out beside the main pill for active timers, file copies, downloads, FFmpeg jobs, or Caffeine Keep-Awake, alongside native Windows Mic (orange) and Camera (green) privacy dots.

## 7 Widget Tabs & 6 Themes

- **Themes:** `Obsidian OLED`, `Cyber Neon`, `Emerald Glass`, `Sunset Amber`, `Rose Quartz`, and `Frosted Light` (switchable from the header Palette button or Settings).
- **Music (6 Equalizers):** Windows SMTC playback controls, seek bar, master volume/mute, and 60fps `Bars`, `Mirror`, `Wave`, `Ring`, `LED`, and `Horizon` audio visualizers.
- **Drop:** Drag-and-drop FFmpeg compression (`1080p`, `720p`, `Discord <25MB`), `Strip MP3`, `Mute`, `GIF`, `WebP/JPG`, **Drag Out** to other apps, **QR to Phone**, and **Phone → PC QR**.
- **Clips:** Searchable vault of copied files, screenshots, links, math, colors, JSON, and text with 1-click **Paste To...**, copy, and QR beaming.
- **Clock:** Live SVG analog & digital clock, world clocks (`NYC`, `LON`, `DXB`, `TYO`), and interactive monthly calendar.
- **Focus:** Quick timers (`1m`, `5m`, `10m`, `25m`), custom countdown, stopwatch, completion chime, and synthesized Web Audio **Ambient Soundscapes** (`Rain`, `Brown`, `40Hz`).
- **Stats:** Live CPU, RAM, Network down/up, Battery/AC, Disk free space, Audio Peak, and active Mic/Camera privacy status.
- **Tools:** **Caffeine Keep-Awake**, quick launchers (`Snip`, `Calc`, `Downloads`, `Phone`), and persistent **Quick Scratchpad** with QR beam.

## Commands

Run from `WinIsland/`:

```powershell
# Install dependencies
npm install

# Recompile native C# WinRT/WASAPI/UIAutomation bridge (optional; prebuilt in native/bin/)
npm run build:native

# Launch WinIsland
npm start

# Run automated tests
npm test

# Package standalone Windows executable (dist/WinIsland-win32-x64/WinIsland.exe)
npm run build:win
```

## Shortcuts

- **`Alt+I`**: Toggle expand / pin WinIsland from anywhere.
- **`Esc`**: Collapse when expanded.
