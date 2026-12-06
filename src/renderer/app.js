// Clean Lucide-style crisp vector SVGs (Zero emojis)
const SVG_ICONS = {
  music: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="6,4 20,12 6,20"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>',
  prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="19 20 9 12 19 4 19 20"/><line x1="5" y1="19" x2="5" y2="5"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/></svg>',
  volHigh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
  volLow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>',
  volMute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>',
  palette: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>',
  settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
  upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
  download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
  clipboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="4" rx="1"/><path d="M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2"/></svg>',
  files: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/></svg>',
  link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
  calc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="10" x2="8" y2="10.01"/><line x1="12" y1="10" x2="12" y2="10.01"/><line x1="16" y1="10" x2="16" y2="10.01"/><line x1="8" y1="14" x2="8" y2="14.01"/><line x1="12" y1="14" x2="12" y2="14.01"/><line x1="16" y1="14" x2="16" y2="18"/><line x1="8" y1="18" x2="12" y2="18"/></svg>',
  scissors: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></svg>',
  coffee: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
  zap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
  battery: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="6" width="18" height="12" rx="2"/><line x1="23" y1="13" x2="23" y2="11"/></svg>',
  key: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 15h10"/></svg>',
  timer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2"/><path d="M9 2h6"/></svg>',
  chevLeft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>',
  chevRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>',
  code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
};

const THEMES = ['obsidian', 'cyber', 'emerald', 'sunset', 'rose', 'frost'];
const EQ_MODES = ['Bars', 'Mirror', 'Wave', 'Ring', 'LED', 'Horizon'];
const WORLD_CITIES = [
  { label: 'NYC', tz: 'America/New_York' },
  { label: 'LON', tz: 'Europe/London' },
  { label: 'DXB', tz: 'Asia/Dubai' },
  { label: 'TYO', tz: 'Asia/Tokyo' },
];

const stageEl = document.getElementById('islandStage');
const islandEl = document.getElementById('island');
const satellitePill = document.getElementById('satellitePill');
const satIconSlot = document.getElementById('satIconSlot');
const satText = document.getElementById('satText');

const pillBar = document.getElementById('pillBar');
const pillThumbImg = document.getElementById('pillThumbImg');
const pillOrb = document.getElementById('pillOrb');
const pillPrimary = document.getElementById('pillPrimary');
const pillSecondary = document.getElementById('pillSecondary');
const privacyDots = document.getElementById('privacyDots');
const micDot = document.getElementById('micDot');
const camDot = document.getElementById('camDot');
const pillCpuMini = document.getElementById('pillCpuMini');
const pillQuickPlayBtn = document.getElementById('pillQuickPlayBtn');

const actIconSlot = document.getElementById('actIconSlot');
const actThumb = document.getElementById('actThumb');
const actSwatch = document.getElementById('actSwatch');
const actTag = document.getElementById('actTag');
const actTitle = document.getElementById('actTitle');
const actDetail = document.getElementById('actDetail');
const actProgressWrap = document.getElementById('actProgressWrap');
const actProgressFill = document.getElementById('actProgressFill');
const actActions = document.getElementById('actActions');

const tabGroup = document.getElementById('tabGroup');
const tabSlider = document.getElementById('tabSlider');

const miniEqCanvas = document.getElementById('miniEqCanvas');
const miniEqCtx = miniEqCanvas.getContext('2d');
const spectrumCanvas = document.getElementById('spectrumCanvas');
const spectrumCtx = spectrumCanvas.getContext('2d');

const albumImg = document.getElementById('albumImg');
const albumPlaceholder = document.getElementById('albumPlaceholder');
const appBadge = document.getElementById('appBadge');
const fftSourceBadge = document.getElementById('fftSourceBadge');
const trackTitleEl = document.getElementById('trackTitle');
const trackArtistEl = document.getElementById('trackArtist');
const timeElapsedEl = document.getElementById('timeElapsed');
const timeTotalEl = document.getElementById('timeTotal');
const seekBar = document.getElementById('seekBar');
const seekFill = document.getElementById('seekFill');
const prevBtn = document.getElementById('prevBtn');
const playPauseBtn = document.getElementById('playPauseBtn');
const nextBtn = document.getElementById('nextBtn');
const muteBtn = document.getElementById('muteBtn');
const volumeSlider = document.getElementById('volumeSlider');
const volPct = document.getElementById('volPct');

const themeQuickBtn = document.getElementById('themeQuickBtn');
const pinBtn = document.getElementById('pinBtn');
const settingsBtn = document.getElementById('settingsBtn');
const collapseBtn = document.getElementById('collapseBtn');
const settingsPanel = document.getElementById('settingsPanel');
const ifaceSelect = document.getElementById('ifaceSelect');
const displaySelect = document.getElementById('displaySelect');
const peekTrackCheck = document.getElementById('peekTrackCheck');
const dragMagnetCheck = document.getElementById('dragMagnetCheck');
const popClipCheck = document.getElementById('popClipCheck');
const popDlCheck = document.getElementById('popDlCheck');
const popOsdCheck = document.getElementById('popOsdCheck');
const openOutBtn = document.getElementById('openOutBtn');
const closeSettingsBtn = document.getElementById('closeSettingsBtn');

const dropZone = document.getElementById('dropZone');
const pickFilesBtn = document.getElementById('pickFilesBtn');
const receiveQrBtn = document.getElementById('receiveQrBtn');
const trayList = document.getElementById('trayList');

const clipSearchInput = document.getElementById('clipSearchInput');
const snipNowBtn = document.getElementById('snipNowBtn');
const clearClipsBtn = document.getElementById('clearClipsBtn');
const clipsList = document.getElementById('clipsList');

const qrOverlay = document.getElementById('qrOverlay');
const qrImg = document.getElementById('qrImg');
const qrTitle = document.getElementById('qrTitle');
const qrSubtitle = document.getElementById('qrSubtitle');
const qrUrlText = document.getElementById('qrUrlText');
const copyQrUrlBtn = document.getElementById('copyQrUrlBtn');
const closeQrBtn = document.getElementById('closeQrBtn');

const clkHour = document.getElementById('clkHour');
const clkMin = document.getElementById('clkMin');
const clkSec = document.getElementById('clkSec');
const clkTicks = document.getElementById('clkTicks');
const clockDigital = document.getElementById('clockDigital');
const clockDate = document.getElementById('clockDate');
const worldClockList = document.getElementById('worldClockList');
const calPrevBtn = document.getElementById('calPrevBtn');
const calNextBtn = document.getElementById('calNextBtn');
const calMonthTitle = document.getElementById('calMonthTitle');
const calGrid = document.getElementById('calGrid');

const statCpuVal = document.getElementById('statCpuVal');
const statRamVal = document.getElementById('statRamVal');
const statRamSub = document.getElementById('statRamSub');
const statNetVal = document.getElementById('statNetVal');
const statNetSub = document.getElementById('statNetSub');
const statPowerLabel = document.getElementById('statPowerLabel');
const statBatVal = document.getElementById('statBatVal');
const statBatSub = document.getElementById('statBatSub');
const statDiskSub = document.getElementById('statDiskSub');
const statPeakFill = document.getElementById('statPeakFill');
const privacyBanner = document.getElementById('privacyBanner');
const privacyText = document.getElementById('privacyText');
const cpuSparkCtx = document.getElementById('cpuSpark').getContext('2d');
const ramSparkCtx = document.getElementById('ramSpark').getContext('2d');
const netSparkCtx = document.getElementById('netSpark').getContext('2d');

const timerRingFg = document.getElementById('timerRingFg');
const timerReadout = document.getElementById('timerReadout');
const timerLabelView = document.getElementById('timerLabelView');
const customMinInput = document.getElementById('customMinInput');
const customLabelInput = document.getElementById('customLabelInput');
const startCustomBtn = document.getElementById('startCustomBtn');
const stopwatchBtn = document.getElementById('stopwatchBtn');
const timerPauseBtn = document.getElementById('timerPauseBtn');
const timerAddBtn = document.getElementById('timerAddBtn');
const timerResetBtn = document.getElementById('timerResetBtn');
const ambVolSlider = document.getElementById('ambVolSlider');

const caffeineBtn = document.getElementById('caffeineBtn');
const caffeineIconSlot = document.getElementById('caffeineIconSlot');
const caffeineLbl = document.getElementById('caffeineLbl');
const toolSnipBtn = document.getElementById('toolSnipBtn');
const toolCalcBtn = document.getElementById('toolCalcBtn');
const toolDownloadsBtn = document.getElementById('toolDownloadsBtn');
const toolBeamBridgeBtn = document.getElementById('toolBeamBridgeBtn');
const scratchTextarea = document.getElementById('scratchTextarea');
const scratchCopyBtn = document.getElementById('scratchCopyBtn');
const scratchQrBtn = document.getElementById('scratchQrBtn');
const scratchClearBtn = document.getElementById('scratchClearBtn');

const toastBar = document.getElementById('toastBar');
const toastTitle = document.getElementById('toastTitle');
const toastDetail = document.getElementById('toastDetail');

const state = {
  mode: 'collapsed',
  activeTab: 'music',
  theme: 'obsidian',
  vizMode: 'Bars',
  pinned: false,
  hovering: false,
  dragMagnet: false,
  lastTrackKey: '',
  peekUntil: 0,
  activityTimer: null,
  activityTabTarget: 'clips',
  prevVolume: null,
  prevMuted: null,
  prevCaps: null,
  prevAc: null,
  hasSeededNative: false,
  calOffsetMonths: 0,
  config: {},
  network: null,
  displays: [],
  clips: [],
  activeDownload: null,
  activeShellCopy: null,
  activeLocalCopy: null,
  native: {
    audioPeak: 0,
    capsLock: false,
    keepAwake: false,
    volume: 0.6,
    muted: false,
    privacy: { micActive: false, micApps: [], camActive: false, camApps: [] },
    media: { active: false, title: '', artist: '', app: '', status: 'Closed', positionSec: 0, durationSec: 0, thumbnail: '' },
    stats: { cpuPercent: 0, ramPercent: 0, ramUsedGb: 0, ramTotalGb: 0, hasBattery: false, batteryPercent: 100, acConnected: true, netDownKbps: 0, netUpKbps: 0, diskFreeGb: 0 },
  },
  timer: { mode: 'countdown', label: 'Quick Timer', status: 'idle', totalMs: 0, remainingMs: 0, elapsedMs: 0, displayMs: 300000, progress: 0 },
  trayItems: [],
  jobs: new Map(),
  history: {
    cpu: new Array(40).fill(0),
    ram: new Array(40).fill(0),
    net: new Array(40).fill(0),
  },
  volumeDragging: false,
  toastTimer: null,
  alertTimer: null,
  scratchSaveTimer: null,
};

// Audio loopback FFT & Web Audio Ambient Soundscape Synthesizer
let audioCtx = null;
let analyser = null;
let fftBins = null;
let loopbackConnected = false;
let agcCeiling = 0.14;
const smoothBars = new Array(28).fill(0.14);
const peakCaps = new Array(28).fill(0.18);
const miniBars = new Array(6).fill(0.22);
const particles = Array.from({ length: 18 }, () => ({
  x: Math.random(),
  y: Math.random(),
  vy: 0.002 + Math.random() * 0.005,
  r: 1.2 + Math.random() * 1.8,
}));

const ambientEngine = { activeKind: null, gainNode: null, stopNodes: [] };

function mountStaticIcons() {
  themeQuickBtn.innerHTML = SVG_ICONS.palette;
  pinBtn.innerHTML = SVG_ICONS.pin;
  settingsBtn.innerHTML = SVG_ICONS.settings;
  collapseBtn.innerHTML = SVG_ICONS.close;
  albumPlaceholder.innerHTML = SVG_ICONS.music;
  prevBtn.innerHTML = SVG_ICONS.prev;
  nextBtn.innerHTML = SVG_ICONS.next;
  playPauseBtn.innerHTML = SVG_ICONS.play;
  pillQuickPlayBtn.innerHTML = SVG_ICONS.play;
  muteBtn.innerHTML = SVG_ICONS.volHigh;
  document.getElementById('dropIconSlot').innerHTML = SVG_ICONS.download;
  calPrevBtn.innerHTML = SVG_ICONS.chevLeft;
  calNextBtn.innerHTML = SVG_ICONS.chevRight;
  caffeineIconSlot.innerHTML = SVG_ICONS.coffee;

  document.querySelectorAll('[data-icon]').forEach((el) => {
    const key = el.dataset.icon;
    if (SVG_ICONS[key]) el.innerHTML = SVG_ICONS[key];
  });
}

function applyTheme(themeId) {
  const valid = THEMES.includes(themeId) ? themeId : 'obsidian';
  state.theme = valid;
  stageEl.dataset.theme = valid;
  document.querySelectorAll('.swatch-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.themeId === valid);
  });
}

function setVizMode(mode) {
  const valid = EQ_MODES.includes(mode) ? mode : 'Bars';
  state.vizMode = valid;
  document.querySelectorAll('.eq-pill').forEach((p) => {
    p.classList.toggle('active', p.dataset.eq === valid);
  });
}

function getThemeColors() {
  const cs = getComputedStyle(stageEl);
  return {
    c1: cs.getPropertyValue('--accent-1').trim() || '#38bdf8',
    c2: cs.getPropertyValue('--accent-2').trim() || '#818cf8',
    c3: cs.getPropertyValue('--accent-3').trim() || '#f472b6',
    text: cs.getPropertyValue('--text').trim() || '#f8fafc',
  };
}

function ensureAudioCtx() {
  if (!audioCtx) audioCtx = new AudioContext();
  if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  return audioCtx;
}

async function initLoopbackAnalyser() {
  if (loopbackConnected) return;
  try {
    const stream = await navigator.mediaDevices.getDisplayMedia({ audio: true, video: true });
    stream.getVideoTracks().forEach((t) => t.stop());
    const audioTracks = stream.getAudioTracks();
    if (!audioTracks.length) return;

    const ctx = ensureAudioCtx();
    const src = ctx.createMediaStreamSource(stream);
    analyser = ctx.createAnalyser();
    analyser.fftSize = 64;
    analyser.smoothingTimeConstant = 0.72;
    src.connect(analyser);
    fftBins = new Uint8Array(analyser.frequencyBinCount);
    loopbackConnected = true;
    fftSourceBadge.textContent = 'Live FFT';

    audioTracks[0].addEventListener('ended', () => {
      loopbackConnected = false;
      fftSourceBadge.textContent = 'WASAPI';
    });
  } catch {
    loopbackConnected = false;
    fftSourceBadge.textContent = 'WASAPI';
  }
}

function stopAmbientSound() {
  ambientEngine.stopNodes.forEach((n) => {
    try {
      n.stop?.();
      n.disconnect?.();
    } catch {
      // Ignore
    }
  });
  ambientEngine.stopNodes = [];
  ambientEngine.activeKind = null;
  document.querySelectorAll('.amb-btn').forEach((b) => b.classList.remove('active-amb'));
}

function toggleAmbientSound(kind) {
  if (ambientEngine.activeKind === kind) {
    stopAmbientSound();
    return;
  }
  stopAmbientSound();

  const ctx = ensureAudioCtx();
  const master = ctx.createGain();
  master.gain.value = (Number(ambVolSlider.value) || 35) / 100 * 0.35;
  master.connect(ctx.destination);
  ambientEngine.gainNode = master;
  ambientEngine.activeKind = kind;

  if (kind === 'rain' || kind === 'brown') {
    const bufSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufSize; i++) {
      const white = Math.random() * 2 - 1;
      if (kind === 'brown') {
        lastOut = (lastOut + 0.02 * white) / 1.02;
        data[i] = lastOut * 3.2;
      } else {
        data[i] = white * 0.55;
      }
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = kind === 'rain' ? 'bandpass' : 'lowpass';
    filter.frequency.value = kind === 'rain' ? 950 : 320;
    filter.Q.value = kind === 'rain' ? 0.65 : 0.7;

    src.connect(filter);
    filter.connect(master);
    src.start();
    ambientEngine.stopNodes.push(src, filter, master);
  } else if (kind === 'gamma') {
    const oscL = ctx.createOscillator();
    const oscR = ctx.createOscillator();
    const merger = ctx.createChannelMerger(2);
    oscL.frequency.value = 180;
    oscR.frequency.value = 220;
    oscL.type = 'sine';
    oscR.type = 'sine';
    oscL.connect(merger, 0, 0);
    oscR.connect(merger, 0, 1);
    merger.connect(master);
    oscL.start();
    oscR.start();
    ambientEngine.stopNodes.push(oscL, oscR, merger, master);
  }

  document.querySelectorAll('.amb-btn').forEach((b) => b.classList.toggle('active-amb', b.dataset.amb === kind));
}

function playTimerChime() {
  try {
    const ctx = ensureAudioCtx();
    [587.33, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = ctx.currentTime + idx * 0.14;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.exponentialRampToValueAtTime(0.14, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.6);
    });
  } catch {
    // Ignore
  }
}

// Hitbox sync
function reportRectsNow() {
  const rects = [];
  const r = islandEl.getBoundingClientRect();
  if (r.width > 0 && r.height > 0) {
    rects.push({ x: Math.round(r.left), y: Math.round(r.top), width: Math.round(r.width), height: Math.round(r.height) });
  }
  if (!satellitePill.classList.contains('hidden')) {
    const sr = satellitePill.getBoundingClientRect();
    if (sr.width > 0 && sr.height > 0) {
      rects.push({ x: Math.round(sr.left), y: Math.round(sr.top), width: Math.round(sr.width), height: Math.round(sr.height) });
    }
  }
  if (rects.length) window.winIsland.reportPillRects(rects);
}

let morphSyncRaf = null;
function syncRectDuringMorph(ms = 520) {
  const endAt = performance.now() + ms;
  if (morphSyncRaf) cancelAnimationFrame(morphSyncRaf);
  const step = () => {
    reportRectsNow();
    if (performance.now() < endAt) morphSyncRaf = requestAnimationFrame(step);
  };
  morphSyncRaf = requestAnimationFrame(step);
}

new ResizeObserver(() => reportRectsNow()).observe(islandEl);
new ResizeObserver(() => reportRectsNow()).observe(satellitePill);

function triggerPopPulse() {
  islandEl.classList.remove('pop-pulse');
  void islandEl.offsetWidth;
  islandEl.classList.add('pop-pulse');
}

function setMode(nextMode, tab = null) {
  if (tab) setActiveTab(tab);
  if (state.mode === nextMode) return;
  state.mode = nextMode;
  islandEl.classList.remove('mode-collapsed', 'mode-peek', 'mode-activity', 'mode-expanded');
  islandEl.classList.add(`mode-${nextMode}`);
  if (nextMode !== 'activity') islandEl.classList.remove('activity-compact');
  if (nextMode === 'expanded' || nextMode === 'activity') triggerPopPulse();
  if (nextMode === 'expanded') requestAnimationFrame(positionTabSlider);
  renderSatellitePill();
  syncRectDuringMorph(520);
}

function positionTabSlider() {
  const activeBtn = tabGroup.querySelector('.tab-btn.active');
  if (!activeBtn) return;
  tabSlider.style.width = `${activeBtn.offsetWidth}px`;
  tabSlider.style.transform = `translateX(${activeBtn.offsetLeft}px)`;
}

function setActiveTab(tabName) {
  state.activeTab = tabName;
  document.querySelectorAll('.tab-btn').forEach((btn) => btn.classList.toggle('active', btn.dataset.tab === tabName));
  document.querySelectorAll('.tab-pane').forEach((pane) => pane.classList.toggle('active', pane.id === `tab-${tabName}`));
  requestAnimationFrame(positionTabSlider);
}

function showToast(title, detail = '') {
  toastTitle.textContent = title;
  toastDetail.textContent = detail;
  toastBar.classList.remove('hidden');
  if (state.toastTimer) clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => toastBar.classList.add('hidden'), 3200);
}

function showLiveActivity({
  tag = 'LIVE',
  title = '',
  detail = '',
  icon = 'zap',
  thumb = '',
  swatch = '',
  progress = null,
  indeterminate = false,
  compact = false,
  durationMs = 3600,
  targetTab = 'clips',
  actions = [],
}) {
  if (state.mode === 'expanded') {
    showToast(title, detail);
    return;
  }

  state.activityTabTarget = targetTab;
  actTag.textContent = tag;
  actTitle.textContent = title;
  actDetail.textContent = detail;

  actIconSlot.classList.toggle('hidden', Boolean(thumb || swatch));
  actIconSlot.innerHTML = SVG_ICONS[icon] || SVG_ICONS.zap;

  if (thumb) {
    actThumb.src = thumb;
    actThumb.classList.remove('hidden');
  } else {
    actThumb.classList.add('hidden');
  }

  if (swatch) {
    actSwatch.style.background = swatch;
    actSwatch.classList.remove('hidden');
  } else {
    actSwatch.classList.add('hidden');
  }

  if (progress !== null || indeterminate) {
    actProgressWrap.classList.remove('hidden');
    actProgressFill.classList.toggle('indeterminate', Boolean(indeterminate));
    if (progress !== null) {
      actProgressFill.style.width = `${Math.max(4, Math.min(100, Math.round(progress * 100)))}%`;
    }
  } else {
    actProgressWrap.classList.add('hidden');
  }

  actActions.innerHTML = '';
  actions.forEach((a) => {
    const b = document.createElement('button');
    b.className = `chip-btn ${a.primary ? 'primary' : ''}`;
    b.textContent = a.label;
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      a.onClick();
    });
    actActions.appendChild(b);
  });

  islandEl.classList.toggle('activity-compact', Boolean(compact));
  setMode('activity');

  if (state.activityTimer) clearTimeout(state.activityTimer);
  if (durationMs > 0) {
    state.activityTimer = setTimeout(() => {
      const hasBusyCopy = Boolean(state.activeDownload || state.activeShellCopy || state.activeLocalCopy);
      if (!state.hovering && state.mode === 'activity' && !hasBusyCopy) {
        setMode('collapsed');
      }
    }, durationMs);
  }
}

function renderSatellitePill() {
  if (state.mode === 'expanded' || state.mode === 'activity') {
    satellitePill.classList.add('hidden');
    return;
  }

  if (state.activeShellCopy) {
    satellitePill.className = 'satellite-pill';
    satIconSlot.innerHTML = SVG_ICONS.files;
    satText.textContent = state.activeShellCopy.percent >= 0 ? `${Math.round(state.activeShellCopy.percent)}%` : 'Copying';
    satellitePill.dataset.target = 'clips';
    satellitePill.classList.remove('hidden');
    return;
  }

  if (state.activeLocalCopy) {
    satellitePill.className = 'satellite-pill';
    satIconSlot.innerHTML = SVG_ICONS.files;
    satText.textContent = `${Math.round(state.activeLocalCopy.percent || 0)}%`;
    satellitePill.dataset.target = 'clips';
    satellitePill.classList.remove('hidden');
    return;
  }

  if (state.activeDownload) {
    satellitePill.className = 'satellite-pill';
    satIconSlot.innerHTML = SVG_ICONS.download;
    satText.textContent = state.activeDownload.sizeFormatted || 'Downloading';
    satellitePill.dataset.target = 'tray';
    satellitePill.classList.remove('hidden');
    return;
  }

  if (state.jobs.size > 0) {
    const first = Array.from(state.jobs.values())[0];
    satellitePill.className = 'satellite-pill';
    satIconSlot.innerHTML = SVG_ICONS.settings;
    satText.textContent = `${Math.round((first.progress || 0) * 100)}%`;
    satellitePill.dataset.target = 'tray';
    satellitePill.classList.remove('hidden');
    return;
  }

  const timerActive = state.timer.status === 'running' || state.timer.status === 'paused' || state.timer.status === 'done';
  if (timerActive) {
    satellitePill.className = 'satellite-pill';
    satIconSlot.innerHTML = SVG_ICONS.timer;
    satText.textContent = state.timer.status === 'done' ? 'DONE' : formatTimerMs(state.timer.displayMs);
    satellitePill.dataset.target = 'focus';
    satellitePill.classList.remove('hidden');
    return;
  }

  if (state.native.keepAwake) {
    satellitePill.className = 'satellite-pill';
    satIconSlot.innerHTML = SVG_ICONS.coffee;
    satText.textContent = 'Awake';
    satellitePill.dataset.target = 'tools';
    satellitePill.classList.remove('hidden');
    return;
  }

  satellitePill.classList.add('hidden');
}

function formatTimeSec(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

function formatTimerMs(ms) {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatKbps(kbps) {
  const n = Number(kbps) || 0;
  if (n >= 1024) return `${(n / 1024).toFixed(1)} MB/s`;
  return `${Math.round(n)} KB/s`;
}

function renderMediaAndPill() {
  const m = state.native.media || {};
  const isPlaying = m.status === 'Playing';
  const hasMedia = Boolean(m.active && (m.title || m.artist || isPlaying));
  const priv = state.native.privacy || {};

  islandEl.classList.toggle('has-media', hasMedia);

  const showPriv = Boolean(priv.micActive || priv.camActive);
  privacyDots.classList.toggle('hidden', !showPriv);
  micDot.classList.toggle('hidden', !priv.micActive);
  camDot.classList.toggle('hidden', !priv.camActive);
  if (priv.micActive) micDot.title = `Mic active: ${(priv.micApps || []).join(', ')}`;
  if (priv.camActive) camDot.title = `Camera active: ${(priv.camApps || []).join(', ')}`;

  if (hasMedia) {
    pillPrimary.textContent = m.title || m.app || 'Playing';
    pillSecondary.textContent = m.artist ? `${m.artist} • ${m.app || 'Media'}` : (m.app || 'Media Session');
    pillQuickPlayBtn.classList.remove('hidden');
    pillQuickPlayBtn.innerHTML = isPlaying ? SVG_ICONS.pause : SVG_ICONS.play;
    if (m.thumbnail) {
      pillThumbImg.src = m.thumbnail;
      pillThumbImg.classList.remove('hidden');
      pillOrb.classList.add('hidden');
      albumImg.src = m.thumbnail;
      albumImg.classList.remove('hidden');
      albumPlaceholder.classList.add('hidden');
    } else {
      pillThumbImg.classList.add('hidden');
      pillOrb.classList.remove('hidden');
      albumImg.classList.add('hidden');
      albumPlaceholder.classList.remove('hidden');
    }
  } else {
    pillPrimary.textContent = 'WinIsland';
    pillSecondary.textContent = 'Hover or Alt+I to expand';
    pillQuickPlayBtn.classList.add('hidden');
    pillThumbImg.classList.add('hidden');
    pillOrb.classList.remove('hidden');
    albumImg.classList.add('hidden');
    albumPlaceholder.classList.remove('hidden');
  }

  appBadge.textContent = m.app || (hasMedia ? 'Media' : 'No Media');
  trackTitleEl.textContent = m.title || 'Nothing Playing';
  trackArtistEl.textContent = m.artist || (hasMedia ? (m.album || m.app) : 'Play Spotify, YouTube, or any media app');
  playPauseBtn.innerHTML = isPlaying ? SVG_ICONS.pause : SVG_ICONS.play;

  const pos = Number(m.positionSec) || 0;
  const dur = Number(m.durationSec) || 0;
  timeElapsedEl.textContent = formatTimeSec(pos);
  timeTotalEl.textContent = formatTimeSec(dur);
  seekFill.style.width = dur > 0 ? `${Math.min(100, (pos / dur) * 100)}%` : '0%';

  const vol = state.native.volume;
  if (typeof vol === 'number' && vol >= 0 && !state.volumeDragging) {
    const pct = Math.round(vol * 100);
    volumeSlider.value = String(pct);
    volPct.textContent = `${pct}%`;
  }
  muteBtn.innerHTML = state.native.muted ? SVG_ICONS.volMute : (state.native.volume < 0.35 ? SVG_ICONS.volLow : SVG_ICONS.volHigh);

  caffeineBtn.classList.toggle('awake', Boolean(state.native.keepAwake));
  caffeineLbl.textContent = state.native.keepAwake ? 'Caffeine On' : 'Caffeine Off';
  renderSatellitePill();
}

function renderStats() {
  const st = state.native.stats || {};
  const priv = state.native.privacy || {};
  const cpu = Math.round(Number(st.cpuPercent) || 0);
  const ram = Math.round(Number(st.ramPercent) || 0);
  const down = Number(st.netDownKbps) || 0;
  const up = Number(st.netUpKbps) || 0;

  pillCpuMini.textContent = `CPU ${cpu}%`;
  statCpuVal.textContent = `${cpu}%`;
  statRamVal.textContent = `${ram}%`;
  statRamSub.textContent = `${st.ramUsedGb ?? 0} / ${st.ramTotalGb ?? 0} GB`;
  statNetVal.textContent = formatKbps(down + up);
  statNetSub.textContent = `Down ${formatKbps(down)} • Up ${formatKbps(up)}`;

  if (st.hasBattery) {
    statPowerLabel.textContent = 'Battery';
    statBatVal.textContent = `${st.batteryPercent}%`;
    statBatSub.textContent = st.charging ? 'Charging' : (st.acConnected ? 'Plugged In' : 'On Battery');
  } else {
    statPowerLabel.textContent = 'Power';
    statBatVal.textContent = 'AC';
    statBatSub.textContent = 'Desktop Power';
  }

  statDiskSub.textContent = st.diskFreeGb != null ? `Disk: ${st.diskFreeGb} GB free` : 'Disk: --';
  const peakPct = Math.round((Number(state.native.audioPeak) || 0) * 100);
  statPeakFill.style.width = `${peakPct}%`;

  const privParts = [];
  if (priv.micActive) privParts.push(`Mic On (${(priv.micApps || []).join(', ') || 'App'})`);
  if (priv.camActive) privParts.push(`Cam On (${(priv.camApps || []).join(', ') || 'App'})`);
  privacyBanner.classList.toggle('alert', privParts.length > 0);
  privacyText.textContent = privParts.length
    ? `${privParts.join(' • ')} • Audio Peak ${peakPct}%`
    : `Mic & Camera Idle • Audio Peak ${peakPct}%`;

  const colors = getThemeColors();
  drawSparkline(cpuSparkCtx, state.history.cpu, 100, colors.c1);
  drawSparkline(ramSparkCtx, state.history.ram, 100, colors.c2);
  const maxNet = Math.max(128, ...state.history.net);
  drawSparkline(netSparkCtx, state.history.net, maxNet, '#34d399');
}

function drawSparkline(ctx, values, maxVal, color) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.clearRect(0, 0, w, h);
  if (!values.length) return;

  ctx.beginPath();
  values.forEach((v, idx) => {
    const x = (idx / (values.length - 1)) * w;
    const y = h - Math.max(2, Math.min(h - 2, (v / maxVal) * (h - 4) + 2));
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fillStyle = `${color}28`;
  ctx.fill();
}

// CLOCK & MINI CALENDAR WIDGET
function initAnalogClockTicks() {
  let html = '';
  for (let i = 0; i < 12; i++) {
    const ang = (i * 30 * Math.PI) / 180;
    const r1 = i % 3 === 0 ? 45 : 48;
    const r2 = 51;
    const x1 = (60 + r1 * Math.sin(ang)).toFixed(1);
    const y1 = (60 - r1 * Math.cos(ang)).toFixed(1);
    const x2 = (60 + r2 * Math.sin(ang)).toFixed(1);
    const y2 = (60 - r2 * Math.cos(ang)).toFixed(1);
    html += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" />`;
  }
  clkTicks.innerHTML = html;
}

function updateClockWidget() {
  const now = new Date();
  const h = now.getHours();
  const m = now.getMinutes();
  const s = now.getSeconds();
  const ms = now.getMilliseconds();

  const secDeg = (s + ms / 1000) * 6;
  const minDeg = (m + s / 60) * 6;
  const hourDeg = ((h % 12) + m / 60) * 30;

  clkSec.setAttribute('transform', `rotate(${secDeg.toFixed(1)} 60 60)`);
  clkMin.setAttribute('transform', `rotate(${minDeg.toFixed(1)} 60 60)`);
  clkHour.setAttribute('transform', `rotate(${hourDeg.toFixed(1)} 60 60)`);

  clockDigital.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  clockDate.textContent = now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });

  worldClockList.innerHTML = WORLD_CITIES.map((c) => {
    const t = now.toLocaleTimeString([], { timeZone: c.tz, hour: '2-digit', minute: '2-digit', hour12: false });
    return `<div class="wc-chip"><span class="wc-city">${c.label}</span><span class="wc-time">${t}</span></div>`;
  }).join('');
}

function renderCalendar() {
  const now = new Date();
  const view = new Date(now.getFullYear(), now.getMonth() + state.calOffsetMonths, 1);
  const year = view.getFullYear();
  const month = view.getMonth();
  calMonthTitle.textContent = view.toLocaleDateString([], { month: 'long', year: 'numeric' });

  const firstDay = view.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();

  let html = '';
  for (let i = firstDay - 1; i >= 0; i--) {
    html += `<div class="cal-cell dim">${prevMonthDays - i}</div>`;
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const isToday = d === now.getDate() && month === now.getMonth() && year === now.getFullYear();
    html += `<div class="cal-cell ${isToday ? 'today' : ''}">${d}</div>`;
  }
  const totalCells = firstDay + daysInMonth;
  const trailing = (7 - (totalCells % 7)) % 7;
  for (let d = 1; d <= trailing; d++) {
    html += `<div class="cal-cell dim">${d}</div>`;
  }
  calGrid.innerHTML = html;
}

function renderTimer() {
  const t = state.timer;
  const display = t.status === 'idle' ? formatTimerMs(300000) : formatTimerMs(t.displayMs);
  timerReadout.textContent = t.status === 'done' ? '00:00' : display;
  timerLabelView.textContent = t.status === 'done' ? `${t.label} Complete!` : t.label;
  timerPauseBtn.textContent = t.status === 'running' ? 'Pause' : (t.status === 'paused' ? 'Resume' : 'Pause');
  timerPauseBtn.disabled = t.status === 'idle' || t.status === 'done';

  const circ = 2 * Math.PI * 50;
  const progress = t.mode === 'countdown' ? (t.progress || 0) : ((t.elapsedMs % 60000) / 60000);
  timerRingFg.style.strokeDashoffset = String(circ * (1 - progress));
  timerRingFg.style.stroke = t.status === 'done' ? '#34d399' : (t.status === 'paused' ? '#94a3b8' : '#fbbf24');
  renderSatellitePill();
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderTrayList() {
  if (!state.trayItems.length) {
    trayList.innerHTML = `<div class="tray-empty">Drop a video to compress (1080p / 720p / Discord &lt;25MB), strip MP3, mute, make GIF — or beam any file straight to your phone via QR.</div>`;
    return;
  }

  trayList.innerHTML = '';
  state.trayItems.forEach((item) => {
    const card = document.createElement('div');
    card.className = 'tray-item';
    card.dataset.itemId = item.id;

    const metaBits = [item.sizeFormatted];
    if (item.probe?.width && item.probe?.height) metaBits.push(`${item.probe.width}×${item.probe.height}`);
    if (item.probe?.durationSec) metaBits.push(formatTimeSec(item.probe.durationSec));
    if (item.note) metaBits.push(item.note);

    const job = state.jobs.get(item.id);
    const jobBarHtml = job
      ? `<div class="job-bar"><div class="job-bar-fill" style="width:${Math.round((job.progress || 0.05) * 100)}%"></div></div>`
      : '';

    card.innerHTML = `
      <div class="tray-item-top">
        <div class="tray-item-meta">
          <div class="tray-fname" title="${escapeHtml(item.path)}">${escapeHtml(item.name)}</div>
          <div class="tray-fsub">${escapeHtml(metaBits.join(' • '))}</div>
        </div>
        <button class="mini-action drag-out" title="Drag file to another app">Drag Out</button>
      </div>
      ${jobBarHtml}
      <div class="tray-actions"></div>
    `;

    card.querySelector('.drag-out').addEventListener('mousedown', (e) => {
      e.preventDefault();
      window.winIsland.startFileDrag(item.path);
    });

    const actionsEl = card.querySelector('.tray-actions');
    const addBtn = (label, onClick) => {
      const b = document.createElement('button');
      b.className = 'mini-action';
      b.textContent = label;
      b.addEventListener('click', onClick);
      actionsEl.appendChild(b);
    };

    if (item.kind === 'video') {
      addBtn('Compress 1080p', () => runMediaJob(item, 'compress-video', 'balanced', 'Compressing 1080p'));
      addBtn('720p Compact', () => runMediaJob(item, 'compress-video', 'compact', 'Compressing 720p'));
      addBtn('Discord <25MB', () => runMediaJob(item, 'compress-video', 'discord25', 'Shrinking <25MB'));
      addBtn('Strip MP3', () => runMediaJob(item, 'extract-audio', 'mp3', 'Extracting MP3'));
      addBtn('Mute', () => runMediaJob(item, 'mute-video', '', 'Muting video'));
      addBtn('GIF', () => runMediaJob(item, 'make-gif', '', 'Creating GIF'));
    } else if (item.kind === 'audio') {
      addBtn('To MP3', () => runMediaJob(item, 'extract-audio', 'mp3', 'Converting MP3'));
      addBtn('To WAV', () => runMediaJob(item, 'extract-audio', 'wav', 'Converting WAV'));
    } else if (item.kind === 'image') {
      addBtn('Optimize WebP', () => runMediaJob(item, 'compress-image', 'webp', 'Optimizing WebP'));
      addBtn('Optimize JPG', () => runMediaJob(item, 'compress-image', 'jpg', 'Optimizing JPG'));
    }

    addBtn('QR to Phone', () => showFileQr(item.path));
    addBtn('Reveal', () => window.winIsland.revealFile(item.path));

    trayList.appendChild(card);
  });
}

function renderClipsList() {
  const q = (clipSearchInput.value || '').trim().toLowerCase();
  const filtered = q
    ? state.clips.filter((c) => `${c.preview} ${c.summary} ${c.kind}`.toLowerCase().includes(q))
    : state.clips;

  if (!filtered.length) {
    clipsList.innerHTML = `<div class="tray-empty">Copy files in Explorer, text, links, hex colors, math (250*1.18), or press Win+Shift+S — WinIsland captures them live here!</div>`;
    return;
  }

  clipsList.innerHTML = '';
  filtered.forEach((clip) => {
    const card = document.createElement('div');
    card.className = 'clip-card';

    let badgeHtml = SVG_ICONS.clipboard;
    if ((clip.kind === 'image' || clip.kind === 'files') && clip.thumbDataUrl) {
      badgeHtml = `<img src="${clip.thumbDataUrl}" alt="" />`;
    } else if (clip.kind === 'files') {
      badgeHtml = SVG_ICONS.files;
    } else if (clip.kind === 'color' && clip.meta?.hex) {
      badgeHtml = `<div class="clip-swatch" style="background:${escapeHtml(clip.meta.hex)}"></div>`;
    } else if (clip.kind === 'math') {
      badgeHtml = SVG_ICONS.calc;
    } else if (clip.kind === 'url') {
      badgeHtml = SVG_ICONS.link;
    } else if (clip.kind === 'json') {
      badgeHtml = SVG_ICONS.code;
    }

    card.innerHTML = `
      <div class="clip-badge-box">${badgeHtml}</div>
      <div class="tray-item-meta">
        <div class="tray-fname">${escapeHtml(clip.preview)}</div>
        <div class="tray-fsub">${escapeHtml(clip.summary)}</div>
      </div>
      <div class="tray-actions"></div>
    `;

    const actions = card.querySelector('.tray-actions');
    const addBtn = (label, onClick) => {
      const b = document.createElement('button');
      b.className = 'mini-action';
      b.textContent = label;
      b.addEventListener('click', onClick);
      actions.appendChild(b);
    };

    if (clip.kind === 'files') {
      const filePaths = (clip.files || []).map((f) => f.path).filter(Boolean);
      addBtn('Paste To...', () => triggerPasteFiles(filePaths));
      addBtn('Drop Tray', async () => {
        const res = await window.winIsland.inspectFiles(filePaths);
        await addFilesToTray(res);
        setActiveTab('tray');
      });
      if (clip.filePath) addBtn('QR', () => showFileQr(clip.filePath));
    } else if (clip.kind === 'image') {
      addBtn('QR', () => showFileQr(clip.filePath));
      addBtn('Tray', async () => {
        const res = await window.winIsland.inspectFiles([clip.filePath]);
        await addFilesToTray(res);
        setActiveTab('tray');
      });
      addBtn('Reveal', () => window.winIsland.revealFile(clip.filePath));
    } else {
      addBtn('Copy', async () => {
        await window.winIsland.copyClipQuietly(clip.text);
        showToast('Copied', clip.preview.slice(0, 42));
      });
      if (clip.kind === 'math' && clip.meta?.result) {
        addBtn(`=${clip.meta.result}`, async () => {
          await window.winIsland.copyClipQuietly(clip.meta.result);
          showToast('Result Copied', clip.meta.result);
        });
      }
      if (clip.kind === 'url') {
        addBtn('Open', () => window.winIsland.openExternal(clip.text));
      }
      if (clip.kind === 'json' && clip.meta?.pretty) {
        addBtn('Pretty', async () => {
          await window.winIsland.copyClipQuietly(clip.meta.pretty);
          showToast('Copied Pretty JSON', clip.summary);
        });
      }
      addBtn('QR', () => showTextQr(clip.text, clip.kind === 'url' ? clip.summary : 'Clip Note'));
    }

    clipsList.appendChild(card);
  });
}

async function triggerPasteFiles(paths) {
  if (!paths || !paths.length) return;
  const res = await window.winIsland.pasteFilesToFolder(paths);
  state.activeLocalCopy = null;
  renderSatellitePill();
  if (res.ok) {
    showToast('Pasted', `${res.files.length} file(s) copied`);
    showLiveActivity({
      tag: 'PASTE COMPLETE',
      title: `${res.files.length} file(s) copied`,
      detail: res.destDir,
      icon: 'check',
      progress: 1,
      durationMs: 4000,
      targetTab: 'clips',
      actions: [
        { label: 'Reveal', primary: true, onClick: () => window.winIsland.revealFile(res.files[0]) },
      ],
    });
  } else if (!res.canceled) {
    showToast('Copy Error', res.error || 'Failed to paste files');
  }
}

async function addFilesToTray(inspectedList) {
  if (!inspectedList || !inspectedList.length) return;
  for (const f of inspectedList) {
    const existing = state.trayItems.findIndex((x) => x.path === f.path);
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const entry = { ...f, id };
    if (existing >= 0) state.trayItems.splice(existing, 1);
    state.trayItems.unshift(entry);
  }
  state.trayItems = state.trayItems.slice(0, 14);
  renderTrayList();
}

async function runMediaJob(item, action, option, label) {
  if (state.jobs.has(item.id)) return;
  state.jobs.set(item.id, { progress: 0.04, label });
  renderTrayList();
  renderSatellitePill();

  const res = await window.winIsland.processMedia({
    jobId: item.id,
    filePath: item.path,
    action,
    option,
  });

  state.jobs.delete(item.id);
  renderSatellitePill();

  if (res.ok && res.result) {
    const savedPct = item.size > 0
      ? Math.round(((item.size - res.result.size) / item.size) * 100)
      : 0;
    const note = savedPct > 0 ? `Saved ${savedPct}%` : 'Ready';
    await addFilesToTray([{ ...res.result, note }]);
    showToast('Finished', `${res.result.name} (${res.result.sizeFormatted})`);
  } else {
    renderTrayList();
    showToast('FFmpeg Error', res.error || 'Failed to process file');
  }
}

async function showFileQr(filePath) {
  const data = await window.winIsland.shareFileQr(filePath);
  qrImg.src = data.qrDataUrl;
  qrTitle.textContent = `Beam: ${data.name}`;
  qrSubtitle.textContent = `Scan with your phone on ${data.interfaceName || 'Wi-Fi'}`;
  qrUrlText.textContent = data.url;
  setMode('expanded');
  qrOverlay.classList.remove('hidden');
}

async function showTextQr(text, title = 'Clip Note') {
  const data = await window.winIsland.shareTextQr({ text, title });
  qrImg.src = data.qrDataUrl;
  qrTitle.textContent = `Beam: ${title}`;
  qrSubtitle.textContent = `Scan with your phone on ${data.interfaceName || 'Wi-Fi'}`;
  qrUrlText.textContent = data.url;
  setMode('expanded');
  qrOverlay.classList.remove('hidden');
}

async function showReceiveQr() {
  const data = await window.winIsland.getReceivePortalQr();
  qrImg.src = data.qrDataUrl;
  qrTitle.textContent = 'Phone to PC Bridge';
  qrSubtitle.textContent = `Scan on ${data.interfaceName || 'Wi-Fi'} to send files or text to PC`;
  qrUrlText.textContent = data.url;
  qrOverlay.classList.remove('hidden');
}

// 60fps Multi-Mode Audio Equalizer Engine (Bars, Mirror, Wave, Ring, LED, Horizon)
function drawAudioVisualizers(now) {
  const rawPeak = Number(state.native.audioPeak) || 0;
  const isPlaying = state.native.media?.status === 'Playing';

  // Perceptual Auto-Gain Control so normal movie/music volumes animate boldly
  agcCeiling = Math.max(0.1, agcCeiling * 0.992, rawPeak);
  const normPeak = rawPeak > 0.002 ? Math.min(1, Math.pow(rawPeak / agcCeiling, 0.52) * 1.05) : 0;

  let activeEnergy = normPeak;
  const useFft = loopbackConnected && fftBins;
  if (useFft) {
    analyser.getByteFrequencyData(fftBins);
    let sum = 0;
    for (let i = 0; i < 18; i++) sum += fftBins[i] || 0;
    const fftEnergy = Math.min(1, Math.pow(sum / (18 * 255), 0.58) * 1.45);
    if (fftEnergy > 0.04) activeEnergy = Math.max(normPeak * 0.5, fftEnergy);
  }

  islandEl.style.setProperty('--beat', String(Math.min(1, activeEnergy * 1.25)));

  const barCount = smoothBars.length;
  for (let i = 0; i < barCount; i++) {
    let target = 0.08;
    if (useFft && activeEnergy > 0.04) {
      // Focus on energetic bass/mid bins (0..19) mirrored subtly for upper bars
      const binIdx = Math.min(19, Math.floor((i / barCount) * 20));
      const rawBin = (fftBins[binIdx] || 0) / 255;
      const boosted = Math.min(1, Math.pow(rawBin, 0.56) * 1.55);
      target = Math.max(0.12, boosted);
    } else if (normPeak > 0.02 || isPlaying) {
      const floor = isPlaying ? 0.34 : 0.08;
      const energy = Math.max(floor, normPeak);
      const w1 = Math.sin(now * 0.0095 + i * 0.58);
      const w2 = Math.cos(now * 0.0062 - i * 0.42);
      const wave = 0.5 + 0.5 * (w1 * 0.65 + w2 * 0.35);
      const envelope = 0.72 + 0.38 * (1 - Math.abs(i - barCount / 2) / (barCount * 0.65));
      target = Math.max(0.12, Math.min(1, energy * (0.45 + wave * 0.72) * envelope));
    }
    smoothBars[i] += (target - smoothBars[i]) * (target > smoothBars[i] ? 0.46 : 0.2);
    if (smoothBars[i] > peakCaps[i]) peakCaps[i] = smoothBars[i];
    else peakCaps[i] = Math.max(smoothBars[i], peakCaps[i] - 0.009);
  }

  const colors = getThemeColors();
  const w = spectrumCanvas.width;
  const h = spectrumCanvas.height;
  spectrumCtx.clearRect(0, 0, w, h);

  const mode = state.vizMode;
  if (mode === 'Wave') {
    for (let layer = 0; layer < 2; layer++) {
      const grad = spectrumCtx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, colors.c1);
      grad.addColorStop(0.5, colors.c2);
      grad.addColorStop(1, colors.c3);
      spectrumCtx.beginPath();
      smoothBars.forEach((v, idx) => {
        const x = (idx / (barCount - 1)) * (w - 16) + 8;
        const phase = now * (layer === 0 ? 0.008 : 0.0055) + idx * (layer === 0 ? 0.55 : 0.4) + layer * 1.4;
        const y = h / 2 + Math.sin(phase) * (v * (h * (layer === 0 ? 0.42 : 0.28)));
        if (idx === 0) spectrumCtx.moveTo(x, y);
        else spectrumCtx.lineTo(x, y);
      });
      spectrumCtx.strokeStyle = grad;
      spectrumCtx.globalAlpha = layer === 0 ? 1 : 0.45;
      spectrumCtx.lineWidth = layer === 0 ? 3 : 2;
      spectrumCtx.stroke();
      spectrumCtx.globalAlpha = 1;
    }
  } else if (mode === 'Ring') {
    const cx = w / 2;
    const cy = h / 2;
    const innerR = 16;
    const maxLen = 24;
    for (let i = 0; i < barCount; i++) {
      const ang = (i / barCount) * Math.PI * 2 - Math.PI / 2;
      const len = 4 + smoothBars[i] * maxLen;
      const x1 = cx + Math.cos(ang) * innerR;
      const y1 = cy + Math.sin(ang) * innerR;
      const x2 = cx + Math.cos(ang) * (innerR + len);
      const y2 = cy + Math.sin(ang) * (innerR + len);
      spectrumCtx.strokeStyle = i % 3 === 0 ? colors.c1 : (i % 3 === 1 ? colors.c2 : colors.c3);
      spectrumCtx.lineWidth = 3.2;
      spectrumCtx.lineCap = 'round';
      spectrumCtx.beginPath();
      spectrumCtx.moveTo(x1, y1);
      spectrumCtx.lineTo(x2, y2);
      spectrumCtx.stroke();
    }
    spectrumCtx.beginPath();
    spectrumCtx.arc(cx, cy, innerR - 3 + activeEnergy * 4, 0, Math.PI * 2);
    spectrumCtx.fillStyle = `${colors.c1}33`;
    spectrumCtx.fill();
  } else if (mode === 'LED') {
    const gap = 5;
    const barW = (w - gap * (barCount + 1)) / barCount;
    const rows = 7;
    const cellH = (h - 16 - (rows - 1) * 2) / rows;
    for (let i = 0; i < barCount; i++) {
      const lit = Math.max(1, Math.round(smoothBars[i] * rows));
      const x = gap + i * (barW + gap);
      for (let r = 0; r < rows; r++) {
        const y = h - 8 - (r + 1) * cellH - r * 2;
        spectrumCtx.fillStyle = r < lit ? (r >= 5 ? colors.c3 : (r >= 3 ? colors.c2 : colors.c1)) : 'rgba(255,255,255,0.06)';
        spectrumCtx.beginPath();
        spectrumCtx.roundRect(x, y, barW, cellH, 2);
        spectrumCtx.fill();
      }
    }
  } else if (mode === 'Horizon') {
    const grad = spectrumCtx.createLinearGradient(0, 8, 0, h);
    grad.addColorStop(0, `${colors.c1}cc`);
    grad.addColorStop(0.55, `${colors.c2}66`);
    grad.addColorStop(1, `${colors.c3}11`);
    spectrumCtx.beginPath();
    spectrumCtx.moveTo(0, h);
    smoothBars.forEach((v, idx) => {
      const x = (idx / (barCount - 1)) * w;
      const y = h - 8 - v * (h - 20);
      spectrumCtx.lineTo(x, y);
    });
    spectrumCtx.lineTo(w, h);
    spectrumCtx.closePath();
    spectrumCtx.fillStyle = grad;
    spectrumCtx.fill();

    spectrumCtx.beginPath();
    smoothBars.forEach((v, idx) => {
      const x = (idx / (barCount - 1)) * w;
      const y = h - 8 - v * (h - 20);
      if (idx === 0) spectrumCtx.moveTo(x, y);
      else spectrumCtx.lineTo(x, y);
    });
    spectrumCtx.strokeStyle = colors.c1;
    spectrumCtx.lineWidth = 2.2;
    spectrumCtx.stroke();

    particles.forEach((p) => {
      p.y -= p.vy * (1 + activeEnergy * 4);
      if (p.y < 0.05) { p.y = 0.95; p.x = Math.random(); }
      spectrumCtx.fillStyle = colors.c3;
      spectrumCtx.globalAlpha = p.y * 0.75;
      spectrumCtx.beginPath();
      spectrumCtx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);
      spectrumCtx.fill();
    });
    spectrumCtx.globalAlpha = 1;
  } else {
    // Bars or Mirror
    const gap = 5;
    const barW = (w - gap * (barCount + 1)) / barCount;
    for (let i = 0; i < barCount; i++) {
      const bh = Math.max(4, smoothBars[i] * (h - 14));
      const x = gap + i * (barW + gap);
      const y = mode === 'Mirror' ? (h - bh) / 2 : h - bh - 6;

      const grad = spectrumCtx.createLinearGradient(0, y, 0, y + bh);
      grad.addColorStop(0, colors.c1);
      grad.addColorStop(0.55, colors.c2);
      grad.addColorStop(1, colors.c3);
      spectrumCtx.fillStyle = grad;
      spectrumCtx.beginPath();
      spectrumCtx.roundRect(x, y, barW, bh, 4);
      spectrumCtx.fill();

      if (mode === 'Bars') {
        const capY = Math.max(4, h - 6 - peakCaps[i] * (h - 14) - 4);
        spectrumCtx.fillStyle = colors.text;
        spectrumCtx.globalAlpha = 0.72;
        spectrumCtx.beginPath();
        spectrumCtx.roundRect(x, capY, barW, 2.5, 1.5);
        spectrumCtx.fill();
        spectrumCtx.globalAlpha = 1;
      }
    }
  }

  // Mini pill bars (high-contrast energetic 6-bar equalizer with distinct per-bar motion)
  const mw = miniEqCanvas.width;
  const mh = miniEqCanvas.height;
  miniEqCtx.clearRect(0, 0, mw, mh);
  const mCount = miniBars.length;
  const mGap = 3.5;
  const mW = (mw - mGap * (mCount - 1)) / mCount;
  for (let i = 0; i < mCount; i++) {
    const idx = Math.min(barCount - 1, Math.round((i / (mCount - 1)) * (barCount - 3)));
    const rawBand = smoothBars[idx] || 0.12;
    const trebleLift = 0.88 + i * 0.12;
    const pulseWave = 0.72 + 0.35 * Math.sin(now * 0.011 + i * 1.35);
    const targetMini = Math.max(0.16, Math.min(1, rawBand * trebleLift * pulseWave * 1.15));
    miniBars[i] += (targetMini - miniBars[i]) * (targetMini > miniBars[i] ? 0.52 : 0.25);
    const bh = Math.max(4, miniBars[i] * (mh - 3));
    const x = i * (mW + mGap);
    const y = (mh - bh) / 2;
    const mGrad = miniEqCtx.createLinearGradient(0, y, 0, y + bh);
    mGrad.addColorStop(0, colors.c1);
    mGrad.addColorStop(0.55, colors.c2);
    mGrad.addColorStop(1, colors.c3);
    miniEqCtx.fillStyle = mGrad;
    miniEqCtx.beginPath();
    miniEqCtx.roundRect(x, y, mW, bh, 2.5);
    miniEqCtx.fill();
  }

  requestAnimationFrame(drawAudioVisualizers);
}

function populateSettings() {
  const cfg = state.config || {};
  peekTrackCheck.checked = cfg.autoPeekOnTrackChange !== false;
  dragMagnetCheck.checked = cfg.autoExpandOnDrag !== false;
  popClipCheck.checked = cfg.autoPopClipboard !== false;
  popDlCheck.checked = cfg.autoPopDownloads !== false;
  popOsdCheck.checked = cfg.autoPopOsd !== false;

  ifaceSelect.innerHTML = '<option value="auto">Auto (Best Wi-Fi / LAN)</option>';
  (state.network?.interfaces || []).forEach((nic) => {
    const opt = document.createElement('option');
    opt.value = nic.address;
    opt.textContent = `${nic.name} (${nic.address})`;
    ifaceSelect.appendChild(opt);
  });
  ifaceSelect.value = cfg.selectedInterfaceIp || 'auto';

  displaySelect.innerHTML = '';
  (state.displays || []).forEach((d) => {
    const opt = document.createElement('option');
    opt.value = String(d.id);
    opt.textContent = d.label;
    displaySelect.appendChild(opt);
  });
  if (cfg.displayId != null) displaySelect.value = String(cfg.displayId);
}

// Event Listeners
islandEl.addEventListener('mouseenter', () => {
  state.hovering = true;
  if (state.mode === 'collapsed') setMode('peek');
});

islandEl.addEventListener('mouseleave', () => {
  state.hovering = false;
  const hasBusyCopy = Boolean(state.activeDownload || state.activeShellCopy || state.activeLocalCopy);
  if (state.mode === 'peek' && performance.now() > state.peekUntil) {
    setMode('collapsed');
  } else if (state.mode === 'activity' && !hasBusyCopy) {
    setTimeout(() => {
      if (!state.hovering && state.mode === 'activity' && !state.activeDownload && !state.activeShellCopy && !state.activeLocalCopy) {
        setMode('collapsed');
      }
    }, 850);
  } else if (
    state.mode === 'expanded' &&
    !state.pinned &&
    !state.dragMagnet &&
    settingsPanel.classList.contains('hidden') &&
    qrOverlay.classList.contains('hidden')
  ) {
    setTimeout(() => {
      if (!state.hovering && !state.pinned && !state.dragMagnet && state.mode === 'expanded') {
        setMode('collapsed');
      }
    }, 360);
  }
});

pillBar.addEventListener('click', (e) => {
  if (e.target.closest('#pillQuickPlayBtn')) return;
  setMode('expanded');
});

document.getElementById('activityCard').addEventListener('click', () => {
  setMode('expanded', state.activityTabTarget || 'clips');
});

satellitePill.addEventListener('click', () => {
  state.pinned = true;
  pinBtn.classList.add('pinned');
  setMode('expanded', satellitePill.dataset.target || 'focus');
});

pillQuickPlayBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  window.winIsland.mediaAction('playPause');
});

themeQuickBtn.addEventListener('click', () => {
  const next = THEMES[(THEMES.indexOf(state.theme) + 1) % THEMES.length];
  applyTheme(next);
  window.winIsland.updateConfig({ theme: next });
});

document.querySelectorAll('.swatch-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const id = btn.dataset.themeId;
    applyTheme(id);
    window.winIsland.updateConfig({ theme: id });
  });
});

collapseBtn.addEventListener('click', () => {
  state.pinned = false;
  pinBtn.classList.remove('pinned');
  settingsPanel.classList.add('hidden');
  qrOverlay.classList.add('hidden');
  setMode('collapsed');
});

pinBtn.addEventListener('click', () => {
  state.pinned = !state.pinned;
  pinBtn.classList.toggle('pinned', state.pinned);
});

settingsBtn.addEventListener('click', () => {
  populateSettings();
  settingsPanel.classList.toggle('hidden');
});

closeSettingsBtn.addEventListener('click', () => settingsPanel.classList.add('hidden'));
openOutBtn.addEventListener('click', () => window.winIsland.openOutputDir());

ifaceSelect.addEventListener('change', () => window.winIsland.updateConfig({ selectedInterfaceIp: ifaceSelect.value }));
displaySelect.addEventListener('change', () => window.winIsland.updateConfig({ displayId: Number(displaySelect.value) }));
peekTrackCheck.addEventListener('change', () => window.winIsland.updateConfig({ autoPeekOnTrackChange: peekTrackCheck.checked }));
dragMagnetCheck.addEventListener('change', () => window.winIsland.updateConfig({ autoExpandOnDrag: dragMagnetCheck.checked }));
popClipCheck.addEventListener('change', () => window.winIsland.updateConfig({ autoPopClipboard: popClipCheck.checked }));
popDlCheck.addEventListener('change', () => window.winIsland.updateConfig({ autoPopDownloads: popDlCheck.checked }));
popOsdCheck.addEventListener('change', () => window.winIsland.updateConfig({ autoPopOsd: popOsdCheck.checked }));

document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => setActiveTab(btn.dataset.tab));
});

document.querySelectorAll('.eq-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    setVizMode(btn.dataset.eq);
    window.winIsland.updateConfig({ vizMode: btn.dataset.eq });
  });
});

prevBtn.addEventListener('click', () => window.winIsland.mediaAction('prev'));
playPauseBtn.addEventListener('click', () => window.winIsland.mediaAction('playPause'));
nextBtn.addEventListener('click', () => window.winIsland.mediaAction('next'));
muteBtn.addEventListener('click', () => window.winIsland.toggleMute());

volumeSlider.addEventListener('input', () => {
  state.volumeDragging = true;
  volPct.textContent = `${volumeSlider.value}%`;
  window.winIsland.setVolume(Number(volumeSlider.value) / 100);
});
volumeSlider.addEventListener('change', () => {
  state.volumeDragging = false;
});

seekBar.addEventListener('click', (e) => {
  const dur = state.native.media?.durationSec || 0;
  if (dur <= 0) return;
  const r = seekBar.getBoundingClientRect();
  const ratio = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
  window.winIsland.mediaAction('seek', { seconds: ratio * dur });
});

['dragenter', 'dragover'].forEach((evtName) => {
  islandEl.addEventListener(evtName, (e) => {
    e.preventDefault();
    e.stopPropagation();
    islandEl.classList.add('drag-active');
    dropZone.classList.add('over');
    if (state.mode !== 'expanded') setMode('expanded', 'tray');
  });
});

islandEl.addEventListener('dragleave', (e) => {
  if (!islandEl.contains(e.relatedTarget)) {
    islandEl.classList.remove('drag-active');
    dropZone.classList.remove('over');
  }
});

islandEl.addEventListener('drop', async (e) => {
  e.preventDefault();
  e.stopPropagation();
  islandEl.classList.remove('drag-active');
  dropZone.classList.remove('over');
  state.dragMagnet = false;

  const files = Array.from(e.dataTransfer?.files || []);
  const paths = files.map((f) => window.winIsland.getFilePath(f)).filter(Boolean);
  if (!paths.length) return;
  setMode('expanded', 'tray');
  const inspected = await window.winIsland.inspectFiles(paths);
  await addFilesToTray(inspected);
});

pickFilesBtn.addEventListener('click', async () => {
  const picked = await window.winIsland.pickFiles();
  await addFilesToTray(picked);
});

receiveQrBtn.addEventListener('click', () => showReceiveQr());
closeQrBtn.addEventListener('click', () => qrOverlay.classList.add('hidden'));
copyQrUrlBtn.addEventListener('click', async () => {
  await window.winIsland.copyText(qrUrlText.textContent);
  showToast('Copied', 'Phone Wi-Fi link copied to clipboard');
});

clipSearchInput.addEventListener('input', () => renderClipsList());
snipNowBtn.addEventListener('click', () => window.winIsland.launchTool('snip'));
clearClipsBtn.addEventListener('click', async () => {
  state.clips = await window.winIsland.clearClips();
  renderClipsList();
});

calPrevBtn.addEventListener('click', () => { state.calOffsetMonths -= 1; renderCalendar(); });
calNextBtn.addEventListener('click', () => { state.calOffsetMonths += 1; renderCalendar(); });

document.querySelectorAll('.preset-btn').forEach((btn) => {
  btn.addEventListener('click', async () => {
    state.timer = await window.winIsland.timerAction('start-countdown', {
      seconds: Number(btn.dataset.sec),
      label: btn.dataset.lbl,
    });
    renderTimer();
  });
});

startCustomBtn.addEventListener('click', async () => {
  const mins = Math.max(1, Math.min(180, Number(customMinInput.value) || 5));
  const lbl = customLabelInput.value.trim() || `${mins}m Timer`;
  state.timer = await window.winIsland.timerAction('start-countdown', { seconds: mins * 60, label: lbl });
  renderTimer();
});

stopwatchBtn.addEventListener('click', async () => {
  state.timer = await window.winIsland.timerAction('start-stopwatch', { label: 'Stopwatch' });
  renderTimer();
});

timerPauseBtn.addEventListener('click', async () => {
  state.timer = await window.winIsland.timerAction('toggle-pause');
  renderTimer();
});

timerAddBtn.addEventListener('click', async () => {
  state.timer = await window.winIsland.timerAction('add-minutes', { minutes: 1 });
  islandEl.classList.remove('timer-alert');
  renderTimer();
});

timerResetBtn.addEventListener('click', async () => {
  state.timer = await window.winIsland.timerAction('reset');
  islandEl.classList.remove('timer-alert');
  renderTimer();
});

document.querySelectorAll('.amb-btn').forEach((btn) => {
  btn.addEventListener('click', () => toggleAmbientSound(btn.dataset.amb));
});

ambVolSlider.addEventListener('input', () => {
  if (ambientEngine.gainNode) {
    ambientEngine.gainNode.gain.value = (Number(ambVolSlider.value) / 100) * 0.35;
  }
});

caffeineBtn.addEventListener('click', () => window.winIsland.setAwake(!state.native.keepAwake));
toolSnipBtn.addEventListener('click', () => window.winIsland.launchTool('snip'));
toolCalcBtn.addEventListener('click', () => window.winIsland.launchTool('calc'));
toolDownloadsBtn.addEventListener('click', () => window.winIsland.launchTool('downloads'));
toolBeamBridgeBtn.addEventListener('click', () => showReceiveQr());

scratchTextarea.addEventListener('input', () => {
  if (state.scratchSaveTimer) clearTimeout(state.scratchSaveTimer);
  state.scratchSaveTimer = setTimeout(() => {
    window.winIsland.updateConfig({ scratchpad: scratchTextarea.value });
  }, 300);
});
scratchCopyBtn.addEventListener('click', async () => {
  if (!scratchTextarea.value.trim()) return;
  await window.winIsland.copyClipQuietly(scratchTextarea.value);
  showToast('Copied', 'Scratchpad copied to clipboard');
});
scratchQrBtn.addEventListener('click', () => {
  if (!scratchTextarea.value.trim()) return;
  showTextQr(scratchTextarea.value, 'WinIsland Note');
});
scratchClearBtn.addEventListener('click', () => {
  scratchTextarea.value = '';
  window.winIsland.updateConfig({ scratchpad: '' });
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && state.mode === 'expanded') {
    state.pinned = false;
    pinBtn.classList.remove('pinned');
    setMode('collapsed');
  }
});

// Subscriptions
window.winIsland.onNativeState((payload) => {
  const prevKey = state.lastTrackKey;
  state.native = payload;

  const osdAllowed = state.hasSeededNative && state.config?.autoPopOsd !== false && !state.volumeDragging;
  if (osdAllowed) {
    const vol = typeof payload.volume === 'number' ? Math.round(payload.volume * 100) : null;
    if (vol !== null && (vol !== state.prevVolume || payload.muted !== state.prevMuted)) {
      showLiveActivity({
        tag: payload.muted ? 'MUTED' : 'VOLUME',
        title: payload.muted ? 'Audio Muted' : `Volume ${vol}%`,
        detail: '',
        icon: payload.muted ? 'volMute' : (vol < 35 ? 'volLow' : 'volHigh'),
        progress: payload.muted ? 0 : vol / 100,
        compact: true,
        durationMs: 1700,
        targetTab: 'music',
      });
    } else if (payload.capsLock !== state.prevCaps) {
      showLiveActivity({
        tag: 'KEY',
        title: payload.capsLock ? 'Caps Lock ON' : 'Caps Lock OFF',
        detail: '',
        icon: 'key',
        compact: true,
        durationMs: 1400,
        targetTab: 'tools',
      });
    } else if (payload.hasSlowUpdate && payload.stats?.hasBattery && payload.stats.acConnected !== state.prevAc) {
      showLiveActivity({
        tag: 'POWER',
        title: payload.stats.acConnected ? `Charging • ${payload.stats.batteryPercent}%` : `On Battery • ${payload.stats.batteryPercent}%`,
        detail: '',
        icon: payload.stats.acConnected ? 'zap' : 'battery',
        compact: true,
        durationMs: 2400,
        targetTab: 'stats',
      });
    }
  }

  if (typeof payload.volume === 'number' && payload.volume >= 0) {
    state.prevVolume = Math.round(payload.volume * 100);
    state.prevMuted = payload.muted;
  }
  state.prevCaps = payload.capsLock;
  if (payload.stats?.hasBattery) state.prevAc = payload.stats.acConnected;
  state.hasSeededNative = true;

  if (payload.hasSlowUpdate && payload.stats) {
    state.history.cpu.push(Number(payload.stats.cpuPercent) || 0);
    state.history.cpu.shift();
    state.history.ram.push(Number(payload.stats.ramPercent) || 0);
    state.history.ram.shift();
    state.history.net.push((Number(payload.stats.netDownKbps) || 0) + (Number(payload.stats.netUpKbps) || 0));
    state.history.net.shift();
    renderStats();
  }

  const m = payload.media || {};
  const nextKey = m.active ? `${m.app}|${m.title}|${m.artist}` : '';
  if (nextKey && nextKey !== prevKey) {
    state.lastTrackKey = nextKey;
    if (state.config?.autoPeekOnTrackChange !== false && state.mode === 'collapsed') {
      state.peekUntil = performance.now() + 3000;
      setMode('peek');
      setTimeout(() => {
        if (!state.hovering && state.mode === 'peek' && performance.now() >= state.peekUntil) {
          setMode('collapsed');
        }
      }, 3100);
    }
  } else if (!nextKey) {
    state.lastTrackKey = '';
  }

  renderMediaAndPill();
});

window.winIsland.onClipAdded((clip) => {
  state.clips.unshift(clip);
  state.clips = state.clips.slice(0, 24);
  renderClipsList();

  if (state.config?.autoPopClipboard === false) return;

  if (clip.kind === 'files') {
    const filePaths = (clip.files || []).map((f) => f.path).filter(Boolean);
    const actions = [
      { label: 'Paste To...', primary: true, onClick: () => triggerPasteFiles(filePaths) },
    ];
    if (clip.filePath) {
      actions.push({ label: 'QR', onClick: () => showFileQr(clip.filePath) });
    }
    showLiveActivity({
      tag: 'FILES COPIED',
      title: clip.preview,
      detail: clip.summary,
      icon: 'files',
      thumb: clip.thumbDataUrl || '',
      durationMs: 4800,
      targetTab: 'clips',
      actions,
    });
  } else if (clip.kind === 'image') {
    showLiveActivity({
      tag: 'SCREENSHOT',
      title: 'Image Captured',
      detail: clip.summary,
      thumb: clip.thumbDataUrl,
      durationMs: 4200,
      targetTab: 'clips',
      actions: [
        { label: 'QR', primary: true, onClick: () => showFileQr(clip.filePath) },
        { label: 'Reveal', onClick: () => window.winIsland.revealFile(clip.filePath) },
      ],
    });
  } else if (clip.kind === 'color') {
    showLiveActivity({
      tag: 'COLOR',
      title: clip.meta.hex,
      detail: clip.meta.rgb,
      swatch: clip.meta.hex,
      durationMs: 3600,
      targetTab: 'clips',
      actions: [
        {
          label: 'Copy RGB',
          primary: true,
          onClick: async () => {
            await window.winIsland.copyClipQuietly(clip.meta.rgb);
            showToast('Copied', clip.meta.rgb);
          },
        },
      ],
    });
  } else if (clip.kind === 'math') {
    showLiveActivity({
      tag: 'CALC',
      title: `= ${clip.meta.result}`,
      detail: clip.preview,
      icon: 'calc',
      durationMs: 4200,
      targetTab: 'clips',
      actions: [
        {
          label: 'Copy Answer',
          primary: true,
          onClick: async () => {
            await window.winIsland.copyClipQuietly(clip.meta.result);
            showToast('Copied', `= ${clip.meta.result}`);
          },
        },
      ],
    });
  } else if (clip.kind === 'url') {
    showLiveActivity({
      tag: 'LINK COPIED',
      title: clip.summary,
      detail: clip.preview,
      icon: 'link',
      durationMs: 4000,
      targetTab: 'clips',
      actions: [
        { label: 'QR Phone', primary: true, onClick: () => showTextQr(clip.text, clip.summary) },
        { label: 'Open', onClick: () => window.winIsland.openExternal(clip.text) },
      ],
    });
  } else {
    showLiveActivity({
      tag: 'COPIED',
      title: clip.preview.slice(0, 42) || 'Clipboard Updated',
      detail: clip.summary,
      icon: 'clipboard',
      durationMs: 3200,
      targetTab: 'clips',
      actions: [
        { label: 'QR', primary: true, onClick: () => showTextQr(clip.text, 'Copied Text') },
      ],
    });
  }
});

// Live Windows Explorer File Copy/Move Progress
let shellCopyWatchdog = null;
function finishShellCopyBanner() {
  if (shellCopyWatchdog) {
    clearTimeout(shellCopyWatchdog);
    shellCopyWatchdog = null;
  }
  if (!state.activeShellCopy) return;
  state.activeShellCopy = null;
  renderSatellitePill();
  showLiveActivity({
    tag: 'COPY COMPLETE',
    title: 'Files Copied',
    detail: 'Transfer finished',
    icon: 'check',
    progress: 1,
    durationMs: 2200,
    targetTab: 'clips',
  });
}

window.winIsland.onShellCopy((info) => {
  if (info.active) {
    state.activeShellCopy = info;
    renderSatellitePill();
    const pct = info.percent >= 0 ? info.percent / 100 : null;
    const subParts = [info.item, info.speed, info.detail].filter(Boolean);
    showLiveActivity({
      tag: info.percent >= 0 ? `COPYING ${Math.round(info.percent)}%` : 'COPYING FILES',
      title: info.title || 'Copying Files',
      detail: subParts.join(' • ') || 'File Explorer transfer in progress',
      icon: 'files',
      progress: pct,
      indeterminate: pct === null,
      durationMs: 0,
      targetTab: 'clips',
    });

    if (shellCopyWatchdog) clearTimeout(shellCopyWatchdog);
    const timeoutMs = info.percent >= 99.5 ? 1500 : 4000;
    shellCopyWatchdog = setTimeout(() => finishShellCopyBanner(), timeoutMs);
  } else if (state.activeShellCopy) {
    finishShellCopyBanner();
  }
});

// Live WinIsland Paste-To-Folder Byte Progress
window.winIsland.onLocalCopyProgress((prog) => {
  if ((prog.percent || 0) >= 100) {
    state.activeLocalCopy = null;
    renderSatellitePill();
    return;
  }
  state.activeLocalCopy = prog;
  renderSatellitePill();
  showLiveActivity({
    tag: `PASTING ${Math.round(prog.percent || 0)}%`,
    title: prog.currentFile || 'Copying files...',
    detail: `${prog.copiedFormatted} / ${prog.totalFormatted} • ${prog.speedFormatted}`,
    icon: 'files',
    progress: (prog.percent || 0) / 100,
    durationMs: 0,
    targetTab: 'clips',
  });
});

window.winIsland.onDownloadProgress((info) => {
  state.activeDownload = info;
  renderSatellitePill();
  if (state.config?.autoPopDownloads === false) return;
  showLiveActivity({
    tag: 'DOWNLOADING',
    title: info.fileName,
    detail: `${info.sizeFormatted} • ${info.speedFormatted}`,
    icon: 'download',
    indeterminate: true,
    durationMs: 0,
    targetTab: 'tray',
  });
});

window.winIsland.onDownloadComplete(async (inspected) => {
  state.activeDownload = null;
  renderSatellitePill();
  await addFilesToTray([{ ...inspected, note: 'Downloaded' }]);
  if (state.config?.autoPopDownloads === false) return;
  showLiveActivity({
    tag: 'DOWNLOADED',
    title: inspected.name,
    detail: `${inspected.sizeFormatted} • Ready in Tray`,
    icon: 'check',
    progress: 1,
    durationMs: 5000,
    targetTab: 'tray',
    actions: [
      { label: 'QR Phone', primary: true, onClick: () => showFileQr(inspected.path) },
      { label: 'Reveal', onClick: () => window.winIsland.revealFile(inspected.path) },
    ],
  });
});

window.winIsland.onDownloadCancelled(() => {
  state.activeDownload = null;
  renderSatellitePill();
  if (state.mode === 'activity') setMode('collapsed');
});

window.winIsland.onTimerState((t) => {
  state.timer = t;
  renderTimer();
});

window.winIsland.onTimerFinished((t) => {
  state.timer = t;
  renderTimer();
  setMode('expanded', 'focus');
  islandEl.classList.add('timer-alert');
  playTimerChime();
  showToast('Timer Complete', t.label || 'Time is up!');
  if (state.alertTimer) clearTimeout(state.alertTimer);
  state.alertTimer = setTimeout(() => islandEl.classList.remove('timer-alert'), 5000);
});

window.winIsland.onJobProgress(({ jobId, progress }) => {
  const entry = state.jobs.get(jobId);
  if (entry) {
    entry.progress = progress;
    renderSatellitePill();
    const fill = trayList.querySelector(`.tray-item[data-item-id="${CSS.escape(jobId)}"] .job-bar-fill`);
    if (fill) fill.style.width = `${Math.round(Math.max(0.04, progress) * 100)}%`;
  }
});

window.winIsland.onToast(({ title, detail, expandToTab }) => {
  if (expandToTab) setMode('expanded', expandToTab);
  showToast(title, detail);
});

window.winIsland.onPhoneUpload(async (inspected) => {
  await addFilesToTray([{ ...inspected, note: 'From Phone' }]);
});

window.winIsland.onDragMagnet((active) => {
  state.dragMagnet = Boolean(active);
  if (active) {
    islandEl.classList.add('drag-active');
    setMode('expanded', 'tray');
  } else {
    islandEl.classList.remove('drag-active');
  }
});

window.winIsland.onCommand((cmd) => {
  if (cmd?.type === 'toggle-expand') {
    if (state.mode === 'expanded') {
      state.pinned = false;
      pinBtn.classList.remove('pinned');
      setMode('collapsed');
    } else {
      state.pinned = true;
      pinBtn.classList.add('pinned');
      setMode('expanded');
      islandEl.focus();
    }
  } else if (cmd?.type === 'switch-tab' && cmd.tab) {
    state.pinned = true;
    pinBtn.classList.add('pinned');
    setMode('expanded', cmd.tab);
  }
});

window.winIsland.onConfigUpdated(({ config, network }) => {
  state.config = config;
  state.network = network;
});

async function init() {
  mountStaticIcons();
  initAnalogClockTicks();

  const initial = await window.winIsland.getInitialState();
  state.config = initial.config || {};
  state.network = initial.network || null;
  state.displays = initial.displays || [];
  state.clips = initial.clips || [];
  if (initial.native) state.native = initial.native;
  if (initial.timer) state.timer = initial.timer;
  if (state.config.scratchpad) scratchTextarea.value = state.config.scratchpad;

  applyTheme(state.config.theme || 'obsidian');
  setVizMode(state.config.vizMode || 'Bars');

  renderMediaAndPill();
  renderStats();
  renderTimer();
  renderTrayList();
  renderClipsList();
  updateClockWidget();
  renderCalendar();
  positionTabSlider();
  reportRectsNow();

  setInterval(updateClockWidget, 500);

  if (state.config.useLoopbackFft !== false) {
    initLoopbackAnalyser();
  }
  requestAnimationFrame(drawAudioVisualizers);
}

init();
