/**
 * NoiseFit Pulse 2 Pro — Web Bluetooth Companion & 240x280 Theme Studio
 *
 * Uses the standard Web Bluetooth API (navigator.bluetooth) to scan, pair,
 * inspect GATT services, read standard telemetry (Battery, Device Info, Heart Rate),
 * and stream custom 240x280 RGB565 watchface payloads or hex commands.
 */

const WATCH_WIDTH = 240;
const WATCH_HEIGHT = 280;
const SAVED_THEMES_KEY = "noisefit_pulse2pro_saved_themes_v1";
const CUSTOM_UUIDS_KEY = "noisefit_pulse2pro_custom_uuids_v1";
const SPOTIFY_CLIENT_ID_KEY = "noisefit_pulse2pro_spotify_client_id_v1";
const SPOTIFY_TOKEN_KEY = "noisefit_pulse2pro_spotify_token_v1";
const SPOTIFY_VERIFIER_KEY = "noisefit_pulse2pro_spotify_verifier_v1";
const SPOTIFY_REDIRECT_URI = "http://127.0.0.1:8080/";
const SPOTIFY_SCOPES = [
  "streaming",
  "user-read-email",
  "user-read-private",
  "user-read-playback-state",
  "user-modify-playback-state",
  "playlist-read-private",
  "user-library-read"
].join(" ");

/**
 * Standard Bluetooth SIG + known smartwatch vendor GATT Service UUIDs.
 * Web Bluetooth requires listing non-standard services in `optionalServices`
 * during requestDevice() in order to discover and interact with them.
 */
const KNOWN_WEARABLE_SERVICES = [
  // Standard Bluetooth SIG services
  "generic_access",
  "generic_attribute",
  "device_information",
  "battery_service",
  "heart_rate",
  "current_time",
  "alert_notification",
  "human_interface_device",
  // Noise / OpenNoiseRep / InfoWear / Realtek / JieLi / MoYoung / FitCloudPro / Nordic UART
  "16186f00-0000-1000-8000-00807f9b34fb",
  "16186f00-0000-1000-8000-00805f9b34fb",
  "6e400001-b5a3-f393-e0a9-e50e24dcca9e", // Nordic UART (NUS)
  "6e40ff01-b5a3-f393-e0a9-e50e24dcca9e",
  "0000feea-0000-1000-8000-00805f9b34fb", // MoYoung / DaFit / InfoWear
  "0000fee0-0000-1000-8000-00805f9b34fb", // Huami / Amazfit / common wearable
  "0000fee1-0000-1000-8000-00805f9b34fb",
  "0000ae00-0000-1000-8000-00805f9b34fb", // JieLi (JL) OTA / Control
  "0000ae30-0000-1000-8000-00805f9b34fb",
  "0000ff00-0000-1000-8000-00805f9b34fb",
  "0000fff0-0000-1000-8000-00805f9b34fb",
  "0000ffe0-0000-1000-8000-00805f9b34fb",
  "0000fd00-0000-1000-8000-00805f9b34fb",
  "0000a00a-0000-1000-8000-00805f9b34fb",
  "000055ff-0000-1000-8000-00805f9b34fb",
  "00000af0-0000-1000-8000-00805f9b34fb", // VeryFit / IDO
  "00001530-1212-efde-1523-785feabcd123", // Nordic DFU
  "0000ffd0-0000-1000-8000-00805f9b34fb", // Realtek OTA
  "00006287-3c17-d293-8e48-14fe2e4da212"  // Realtek BLE
];

const KNOWN_UUID_LABELS = {
  "00001800-0000-1000-8000-00805f9b34fb": "Generic Access",
  "00001801-0000-1000-8000-00805f9b34fb": "Generic Attribute",
  "0000180a-0000-1000-8000-00805f9b34fb": "Device Information",
  "0000180f-0000-1000-8000-00805f9b34fb": "Battery Service",
  "0000180d-0000-1000-8000-00805f9b34fb": "Heart Rate Service",
  "00001805-0000-1000-8000-00805f9b34fb": "Current Time Service",
  "00001811-0000-1000-8000-00805f9b34fb": "Alert Notification",
  "0000feea-0000-1000-8000-00805f9b34fb": "MoYoung V2 Service (0xFEEA)",
  "0000fee1-0000-1000-8000-00805f9b34fb": "MoYoung Data / Steps Notify (0xFEE1)",
  "0000fee2-0000-1000-8000-00805f9b34fb": "MoYoung Control Write (0xFEE2)",
  "0000fee3-0000-1000-8000-00805f9b34fb": "MoYoung Control Notify (0xFEE3)",
  "0000fee4-0000-1000-8000-00805f9b34fb": "MoYoung Config Read (0xFEE4)",
  "0000fee5-0000-1000-8000-00805f9b34fb": "MoYoung Alt Write (0xFEE5)",
  "0000fee6-0000-1000-8000-00805f9b34fb": "MoYoung Watchface Data Stream (0xFEE6)",
  "0000ae00-0000-1000-8000-00805f9b34fb": "JieLi RCSP / OTA Service (0xAE00)",
  "0000ae01-0000-1000-8000-00805f9b34fb": "JieLi Control Write (0xAE01)",
  "0000ae02-0000-1000-8000-00805f9b34fb": "JieLi Control Notify (0xAE02)",
  "16186f00-0000-1000-8000-00807f9b34fb": "Noise / OpenNoiseRep Service",
  "16186f01-0000-1000-8000-00807f9b34fb": "Noise Notify / Response (6f01)",
  "16186f02-0000-1000-8000-00807f9b34fb": "Noise Command Write (6f02)",
  "16186f03-0000-1000-8000-00807f9b34fb": "Noise Bulk Data / Face Transfer (6f03)",
  "6e400001-b5a3-f393-e0a9-e50e24dcca9e": "Nordic UART Service",
  "6e400002-b5a3-f393-e0a9-e50e24dcca9e": "Nordic UART RX (Write)",
  "6e400003-b5a3-f393-e0a9-e50e24dcca9e": "Nordic UART TX (Notify)",
  "00002a19-0000-1000-8000-00805f9b34fb": "Battery Level",
  "00002a37-0000-1000-8000-00805f9b34fb": "Heart Rate Measurement",
  "00002a29-0000-1000-8000-00805f9b34fb": "Manufacturer Name",
  "00002a24-0000-1000-8000-00805f9b34fb": "Model Number",
  "00002a26-0000-1000-8000-00805f9b34fb": "Firmware Revision",
  "00002a27-0000-1000-8000-00805f9b34fb": "Hardware Revision",
  "00002a28-0000-1000-8000-00805f9b34fb": "Software Revision"
};

const PRESET_THEMES = [
  {
    id: "obsidian-pulse",
    name: "Obsidian Pulse",
    clockStyle: "digital-bold",
    fontFamily: "Inter, system-ui, sans-serif",
    timePosition: "center",
    bgMode: "gradient",
    bgAngle: 145,
    bgColor1: "#090d16",
    bgColor2: "#172554",
    timeColor: "#f8fafc",
    accentColor: "#a3e635",
    showDate: true,
    showSeconds: false,
    use24h: false,
    showSteps: true,
    showHr: true,
    showBattery: true,
    imgDim: 35,
    imgZoom: 100
  },
  {
    id: "solar-flare",
    name: "Solar Flare",
    clockStyle: "digital-stacked",
    fontFamily: "'Trebuchet MS', sans-serif",
    timePosition: "center",
    bgMode: "radial",
    bgAngle: 135,
    bgColor1: "#451a03",
    bgColor2: "#09090b",
    timeColor: "#fef3c7",
    accentColor: "#f97316",
    showDate: true,
    showSeconds: false,
    use24h: true,
    showSteps: true,
    showHr: true,
    showBattery: true,
    imgDim: 35,
    imgZoom: 100
  },
  {
    id: "cyber-telemetry",
    name: "Cyber Telemetry",
    clockStyle: "split-cyber",
    fontFamily: "'JetBrains Mono', Consolas, monospace",
    timePosition: "top",
    bgMode: "gradient",
    bgAngle: 160,
    bgColor1: "#042f2e",
    bgColor2: "#020617",
    timeColor: "#e2e8f0",
    accentColor: "#2dd4bf",
    showDate: true,
    showSeconds: true,
    use24h: true,
    showSteps: true,
    showHr: true,
    showBattery: true,
    imgDim: 35,
    imgZoom: 100
  },
  {
    id: "minimal-chrono",
    name: "Minimal Chrono",
    clockStyle: "analog-minimal",
    fontFamily: "Georgia, serif",
    timePosition: "center",
    bgMode: "solid",
    bgAngle: 180,
    bgColor1: "#0f172a",
    bgColor2: "#0f172a",
    timeColor: "#f8fafc",
    accentColor: "#38bdf8",
    showDate: true,
    showSeconds: true,
    use24h: false,
    showSteps: false,
    showHr: false,
    showBattery: true,
    imgDim: 35,
    imgZoom: 100
  },
  {
    id: "crimson-track",
    name: "Crimson Track",
    clockStyle: "digital-bold",
    fontFamily: "'Trebuchet MS', sans-serif",
    timePosition: "bottom",
    bgMode: "gradient",
    bgAngle: 200,
    bgColor1: "#4c0519",
    bgColor2: "#09090b",
    timeColor: "#ffffff",
    accentColor: "#fb7185",
    showDate: true,
    showSeconds: false,
    use24h: false,
    showSteps: true,
    showHr: true,
    showBattery: true,
    imgDim: 35,
    imgZoom: 100
  },
  {
    id: "aurora-violet",
    name: "Aurora Violet",
    clockStyle: "digital-stacked",
    fontFamily: "Inter, system-ui, sans-serif",
    timePosition: "center",
    bgMode: "gradient",
    bgAngle: 130,
    bgColor1: "#3b0764",
    bgColor2: "#0f172a",
    timeColor: "#f5f3ff",
    accentColor: "#c084fc",
    showDate: true,
    showSeconds: false,
    use24h: false,
    showSteps: true,
    showHr: true,
    showBattery: true,
    imgDim: 35,
    imgZoom: 100
  }
];

/* -------------------------------------------------------------------------- */
/* Application State                                                          */
/* -------------------------------------------------------------------------- */

const state = {
  theme: { ...PRESET_THEMES[0] },
  savedThemes: [],
  customImageEl: null,
  liveClock: true,
  telemetry: {
    battery: 84,
    heartRate: 72,
    steps: 6420,
    connectedBattery: null,
    connectedHeartRate: null
  },
  ble: {
    device: null,
    server: null,
    services: [],
    characteristicsByKey: new Map(),
    notifySubscriptions: new Set(),
    connected: false,
    deviceInfo: {}
  },
  spotify: {
    accessToken: null,
    refreshToken: null,
    expiresAt: 0,
    player: null,
    deviceId: null,
    isPlaying: false,
    volume: 0.75,
    currentTrack: "",
    currentArtist: ""
  },
  music: {
    playlist: [],
    currentIndex: -1,
    volume: 0.8
  },
  logCount: 0
};

/* -------------------------------------------------------------------------- */
/* DOM References                                                             */
/* -------------------------------------------------------------------------- */

const el = {
  btSupportBadge: document.getElementById("btSupportBadge"),
  connectionPill: document.getElementById("connectionPill"),
  connectionLabel: document.getElementById("connectionLabel"),
  headerSoundBtn: document.getElementById("headerSoundBtn"),
  headerConnectBtn: document.getElementById("headerConnectBtn"),
  envBanner: document.getElementById("envBanner"),

  watchCanvas: document.getElementById("watchCanvas"),
  liveClockToggle: document.getElementById("liveClockToggle"),
  statBattery: document.getElementById("statBattery"),
  statHr: document.getElementById("statHr"),
  statThemeName: document.getElementById("statThemeName"),
  pushThemeBtn: document.getElementById("pushThemeBtn"),
  downloadPngBtn: document.getElementById("downloadPngBtn"),
  downloadRgb565Btn: document.getElementById("downloadRgb565Btn"),
  transferProgressWrap: document.getElementById("transferProgressWrap"),
  transferStatusText: document.getElementById("transferStatusText"),
  transferPercentText: document.getElementById("transferPercentText"),
  transferProgressFill: document.getElementById("transferProgressFill"),

  presetGrid: document.getElementById("presetGrid"),
  savedThemesGrid: document.getElementById("savedThemesGrid"),
  savedCountLabel: document.getElementById("savedCountLabel"),
  saveCustomThemeBtn: document.getElementById("saveCustomThemeBtn"),
  resetThemeBtn: document.getElementById("resetThemeBtn"),

  themeNameInput: document.getElementById("themeNameInput"),
  clockStyleSelect: document.getElementById("clockStyleSelect"),
  fontFamilySelect: document.getElementById("fontFamilySelect"),
  timePositionSelect: document.getElementById("timePositionSelect"),
  bgModeSelect: document.getElementById("bgModeSelect"),
  gradientAngleField: document.getElementById("gradientAngleField"),
  bgAngleInput: document.getElementById("bgAngleInput"),
  bgAngleVal: document.getElementById("bgAngleVal"),
  bgColor1Input: document.getElementById("bgColor1Input"),
  bgColor1Hex: document.getElementById("bgColor1Hex"),
  bgColor2Field: document.getElementById("bgColor2Field"),
  bgColor2Input: document.getElementById("bgColor2Input"),
  bgColor2Hex: document.getElementById("bgColor2Hex"),
  timeColorInput: document.getElementById("timeColorInput"),
  timeColorHex: document.getElementById("timeColorHex"),
  accentColorInput: document.getElementById("accentColorInput"),
  accentColorHex: document.getElementById("accentColorHex"),
  customImageControls: document.getElementById("customImageControls"),
  bgImageInput: document.getElementById("bgImageInput"),
  clearImageBtn: document.getElementById("clearImageBtn"),
  imgDimInput: document.getElementById("imgDimInput"),
  imgDimVal: document.getElementById("imgDimVal"),
  imgZoomInput: document.getElementById("imgZoomInput"),
  imgZoomVal: document.getElementById("imgZoomVal"),

  showDateCheck: document.getElementById("showDateCheck"),
  showSecondsCheck: document.getElementById("showSecondsCheck"),
  use24hCheck: document.getElementById("use24hCheck"),
  showStepsCheck: document.getElementById("showStepsCheck"),
  showHrCheck: document.getElementById("showHrCheck"),
  showBatteryCheck: document.getElementById("showBatteryCheck"),

  deviceNameBadge: document.getElementById("deviceNameBadge"),
  scanModeSelect: document.getElementById("scanModeSelect"),
  customUuidsInput: document.getElementById("customUuidsInput"),
  connectWatchBtn: document.getElementById("connectWatchBtn"),
  disconnectWatchBtn: document.getElementById("disconnectWatchBtn"),
  refreshStatsBtn: document.getElementById("refreshStatsBtn"),
  servicesCountText: document.getElementById("servicesCountText"),

  infoName: document.getElementById("infoName"),
  infoManufacturer: document.getElementById("infoManufacturer"),
  infoModel: document.getElementById("infoModel"),
  infoFirmware: document.getElementById("infoFirmware"),
  infoBattery: document.getElementById("infoBattery"),
  infoHeartRate: document.getElementById("infoHeartRate"),
  infoProtocol: document.getElementById("infoProtocol"),

  writeCharSelect: document.getElementById("writeCharSelect"),
  packetModeSelect: document.getElementById("packetModeSelect"),
  rgbEndianSelect: document.getElementById("rgbEndianSelect"),
  targetFaceSlotSelect: document.getElementById("targetFaceSlotSelect"),
  customPreambleField: document.getElementById("customPreambleField"),
  customPreambleInput: document.getElementById("customPreambleInput"),
  chunkSizeInput: document.getElementById("chunkSizeInput"),
  bgOnlyUploadCheck: document.getElementById("bgOnlyUploadCheck"),
  applyOverlayLayoutCheck: document.getElementById("applyOverlayLayoutCheck"),

  activeFaceBadge: document.getElementById("activeFaceBadge"),
  findWatchBtn: document.getElementById("findWatchBtn"),
  syncTimeBtn: document.getElementById("syncTimeBtn"),
  queryFaceBtn: document.getElementById("queryFaceBtn"),
  queryLayoutBtn: document.getElementById("queryLayoutBtn"),
  triggerHrBtn: document.getElementById("triggerHrBtn"),
  faceSlotButtons: document.getElementById("faceSlotButtons"),

  copyGattBtn: document.getElementById("copyGattBtn"),
  exportGattBtn: document.getElementById("exportGattBtn"),
  gattTree: document.getElementById("gattTree"),
  consoleCharSelect: document.getElementById("consoleCharSelect"),
  consoleHexInput: document.getElementById("consoleHexInput"),
  sendHexBtn: document.getElementById("sendHexBtn"),
  clearLogBtn: document.getElementById("clearLogBtn"),
  copyLogBtn: document.getElementById("copyLogBtn"),
  bleLogConsole: document.getElementById("bleLogConsole"),
  logCountLabel: document.getElementById("logCountLabel"),

  // Spotify Hub
  spotifyStatusBadge: document.getElementById("spotifyStatusBadge"),
  spotifyOriginBanner: document.getElementById("spotifyOriginBanner"),
  switchTo127Btn: document.getElementById("switchTo127Btn"),
  spotifyClientIdInput: document.getElementById("spotifyClientIdInput"),
  spotifyConnectBtn: document.getElementById("spotifyConnectBtn"),
  spotifyDisconnectBtn: document.getElementById("spotifyDisconnectBtn"),
  watchMusicBridgeCheck: document.getElementById("watchMusicBridgeCheck"),
  spotifyPlayerCard: document.getElementById("spotifyPlayerCard"),
  spotifyDeviceStateText: document.getElementById("spotifyDeviceStateText"),
  spotifyAlbumArt: document.getElementById("spotifyAlbumArt"),
  spotifyTrackTitle: document.getElementById("spotifyTrackTitle"),
  spotifyTrackArtist: document.getElementById("spotifyTrackArtist"),
  spPrevBtn: document.getElementById("spPrevBtn"),
  spPlayPauseBtn: document.getElementById("spPlayPauseBtn"),
  spNextBtn: document.getElementById("spNextBtn"),
  spVolumeSlider: document.getElementById("spVolumeSlider"),
  spotifySearchInput: document.getElementById("spotifySearchInput"),
  spotifySearchBtn: document.getElementById("spotifySearchBtn"),
  spotifyLoadPlaylistsBtn: document.getElementById("spotifyLoadPlaylistsBtn"),
  spotifyResultsList: document.getElementById("spotifyResultsList"),
  spotifyEmbedUrlInput: document.getElementById("spotifyEmbedUrlInput"),
  loadSpotifyEmbedBtn: document.getElementById("loadSpotifyEmbedBtn"),
  spotifyEmbedFrame: document.getElementById("spotifyEmbedFrame"),

  // Simple Instant Music Player
  mainAudioPlayer: document.getElementById("mainAudioPlayer"),
  localAlbumArt: document.getElementById("localAlbumArt"),
  simpleTrackTitle: document.getElementById("simpleTrackTitle"),
  simpleTrackArtist: document.getElementById("simpleTrackArtist"),
  audioCurrentTime: document.getElementById("audioCurrentTime"),
  audioTotalTime: document.getElementById("audioTotalTime"),
  audioSeekBar: document.getElementById("audioSeekBar"),
  simplePrevBtn: document.getElementById("simplePrevBtn"),
  simplePlayPauseBtn: document.getElementById("simplePlayPauseBtn"),
  simpleNextBtn: document.getElementById("simpleNextBtn"),
  simpleVolumeSlider: document.getElementById("simpleVolumeSlider"),
  quickMusicSearchInput: document.getElementById("quickMusicSearchInput"),
  quickMusicSearchBtn: document.getElementById("quickMusicSearchBtn"),
  localAudioFilesInput: document.getElementById("localAudioFilesInput"),
  quickMusicList: document.getElementById("quickMusicList")
};

/* -------------------------------------------------------------------------- */
/* Logging Utilities                                                          */
/* -------------------------------------------------------------------------- */

function logBle(message, level = "info") {
  const now = new Date();
  const ts = now.toTimeString().slice(0, 8);
  const row = document.createElement("div");
  row.className = "log-entry";
  row.innerHTML = `<span class="log-time">[${ts}]</span> <span class="log-${level}">${escapeHtml(message)}</span>`;
  el.bleLogConsole.appendChild(row);
  el.bleLogConsole.scrollTop = el.bleLogConsole.scrollHeight;
  state.logCount += 1;
  el.logCountLabel.textContent = `${state.logCount} events`;
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function bytesToHex(dataViewOrBytes) {
  const bytes =
    dataViewOrBytes instanceof DataView
      ? new Uint8Array(dataViewOrBytes.buffer, dataViewOrBytes.byteOffset, dataViewOrBytes.byteLength)
      : new Uint8Array(dataViewOrBytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0").toUpperCase())
    .join(" ");
}

function parseHexString(hexText) {
  const cleaned = hexText.trim().replace(/0x/gi, "").replace(/[^0-9a-fA-F]/g, " ");
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return new Uint8Array(0);
  const bytes = [];
  for (const part of parts) {
    if (part.length % 2 !== 0 && parts.length === 1) {
      throw new Error("Odd number of hex characters.");
    }
    if (part.length > 2) {
      for (let i = 0; i < part.length; i += 2) {
        bytes.push(parseInt(part.slice(i, i + 2), 16));
      }
    } else {
      bytes.push(parseInt(part, 16));
    }
  }
  return new Uint8Array(bytes);
}

/* -------------------------------------------------------------------------- */
/* Watch Canvas Renderer (240x280 exact TFT layout + RGB565 encoder)          */
/* -------------------------------------------------------------------------- */

function renderWatchFace() {
  const ctx = el.watchCanvas.getContext("2d");
  const t = state.theme;

  ctx.clearRect(0, 0, WATCH_WIDTH, WATCH_HEIGHT);

  // 1. Background
  drawWatchBackground(ctx, t);

  // 2. Determine displayed time (live or static preview 10:09)
  const now = state.liveClock
    ? new Date()
    : new Date(2026, 10, 28, 10, 9, 36);

  const batteryPct = state.ble.connected && state.telemetry.connectedBattery !== null
    ? state.telemetry.connectedBattery
    : state.telemetry.battery;

  const hrValue = state.ble.connected && state.telemetry.connectedHeartRate !== null
    ? state.telemetry.connectedHeartRate
    : state.telemetry.heartRate;

  // 3. Top status bar (Battery)
  if (t.showBattery) {
    drawBatteryPill(ctx, batteryPct, t);
  }

  // 4. Clock rendering
  if (t.clockStyle === "analog-minimal") {
    drawAnalogClock(ctx, now, t);
  } else if (t.clockStyle === "digital-stacked") {
    drawStackedDigitalClock(ctx, now, t);
  } else if (t.clockStyle === "split-cyber") {
    drawSplitCyberClock(ctx, now, t);
  } else {
    drawBoldDigitalClock(ctx, now, t);
  }

  // 5. Bottom widgets (Steps + Heart Rate)
  if (t.showSteps || t.showHr) {
    drawBottomWidgets(ctx, t, state.telemetry.steps, hrValue);
  }
}

function drawWatchBackground(ctx, t) {
  if (t.bgMode === "image" && state.customImageEl) {
    const img = state.customImageEl;
    const zoom = (t.imgZoom || 100) / 100;
    const coverScale = Math.max(WATCH_WIDTH / img.width, WATCH_HEIGHT / img.height) * zoom;
    const drawW = img.width * coverScale;
    const drawH = img.height * coverScale;
    const dx = (WATCH_WIDTH - drawW) / 2;
    const dy = (WATCH_HEIGHT - drawH) / 2;
    ctx.drawImage(img, dx, dy, drawW, drawH);

    const dimAlpha = (t.imgDim ?? 35) / 100;
    if (dimAlpha > 0) {
      ctx.fillStyle = `rgba(0, 0, 0, ${dimAlpha})`;
      ctx.fillRect(0, 0, WATCH_WIDTH, WATCH_HEIGHT);
    }
    return;
  }

  if (t.bgMode === "solid") {
    ctx.fillStyle = t.bgColor1;
    ctx.fillRect(0, 0, WATCH_WIDTH, WATCH_HEIGHT);
    return;
  }

  if (t.bgMode === "radial") {
    const grad = ctx.createRadialGradient(
      WATCH_WIDTH / 2,
      WATCH_HEIGHT * 0.42,
      10,
      WATCH_WIDTH / 2,
      WATCH_HEIGHT / 2,
      195
    );
    grad.addColorStop(0, t.bgColor1);
    grad.addColorStop(1, t.bgColor2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, WATCH_WIDTH, WATCH_HEIGHT);
    return;
  }

  // Linear gradient
  const rad = ((t.bgAngle || 145) * Math.PI) / 180;
  const cx = WATCH_WIDTH / 2;
  const cy = WATCH_HEIGHT / 2;
  const len = 190;
  const x0 = cx - Math.cos(rad) * len;
  const y0 = cy - Math.sin(rad) * len;
  const x1 = cx + Math.cos(rad) * len;
  const y1 = cy + Math.sin(rad) * len;
  const grad = ctx.createLinearGradient(x0, y0, x1, y1);
  grad.addColorStop(0, t.bgColor1);
  grad.addColorStop(1, t.bgColor2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, WATCH_WIDTH, WATCH_HEIGHT);
}

function getFormattedTimeParts(now, use24h) {
  let hours = now.getHours();
  const ampm = hours >= 12 ? "PM" : "AM";
  if (!use24h) {
    hours = hours % 12 || 12;
  }
  const hh = String(hours).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const ss = String(now.getSeconds()).padStart(2, "0");
  const days = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  const dateStr = `${days[now.getDay()]} ${String(now.getDate()).padStart(2, "0")} ${months[now.getMonth()]}`;
  return { hh, mm, ss, ampm, dateStr };
}

function getTimeAnchorY(position) {
  if (position === "top") return 86;
  if (position === "bottom") return 182;
  return 134;
}

function drawBatteryPill(ctx, pct, t) {
  ctx.save();
  ctx.font = `700 11px ${t.fontFamily}`;
  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.fillText(`${pct}%`, WATCH_WIDTH - 42, 24);

  // Mini battery outline
  const bx = WATCH_WIDTH - 36;
  const by = 15;
  ctx.strokeStyle = "rgba(255,255,255,0.7)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(bx, by, 20, 10);
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  ctx.fillRect(bx + 21, by + 2.5, 2, 5);

  const fillW = Math.max(2, Math.round((16 * Math.min(100, Math.max(0, pct))) / 100));
  ctx.fillStyle = pct <= 20 ? "#f43f5e" : t.accentColor;
  ctx.fillRect(bx + 2, by + 2, fillW, 6);

  // NoiseFit subtle brand mark on top left
  ctx.textAlign = "left";
  ctx.fillStyle = t.accentColor;
  ctx.font = `800 10px ${t.fontFamily}`;
  ctx.fillText("NOISE", 16, 23);
  ctx.restore();
}

function drawBoldDigitalClock(ctx, now, t) {
  const { hh, mm, ss, ampm, dateStr } = getFormattedTimeParts(now, t.use24h);
  const y = getTimeAnchorY(t.timePosition);

  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.fillStyle = t.timeColor;
  ctx.font = `800 58px ${t.fontFamily}`;
  ctx.fillText(`${hh}:${mm}`, WATCH_WIDTH / 2, y);

  // Accent underline pill
  ctx.fillStyle = t.accentColor;
  ctx.fillRect(WATCH_WIDTH / 2 - 26, y + 34, 52, 3);

  let subInfo = "";
  if (t.showSeconds) subInfo += `${ss}s `;
  if (!t.use24h) subInfo += ampm;
  if (subInfo.trim()) {
    ctx.font = `700 12px ${t.fontFamily}`;
    ctx.fillStyle = t.accentColor;
    ctx.fillText(subInfo.trim(), WATCH_WIDTH / 2, y - 40);
  }

  if (t.showDate) {
    ctx.font = `600 13px ${t.fontFamily}`;
    ctx.fillStyle = "rgba(255,255,255,0.82)";
    ctx.fillText(dateStr, WATCH_WIDTH / 2, y + 52);
  }
  ctx.restore();
}

function drawStackedDigitalClock(ctx, now, t) {
  const { hh, mm, ss, ampm, dateStr } = getFormattedTimeParts(now, t.use24h);
  const baseY = t.timePosition === "top" ? 76 : t.timePosition === "bottom" ? 132 : 104;

  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.font = `900 66px ${t.fontFamily}`;
  ctx.fillStyle = t.timeColor;
  ctx.fillText(hh, WATCH_WIDTH / 2, baseY);

  ctx.fillStyle = t.accentColor;
  ctx.fillText(mm, WATCH_WIDTH / 2, baseY + 56);

  if (t.showDate || t.showSeconds || !t.use24h) {
    const parts = [];
    if (t.showDate) parts.push(dateStr);
    if (t.showSeconds) parts.push(`${ss}s`);
    if (!t.use24h) parts.push(ampm);
    ctx.font = `700 12px ${t.fontFamily}`;
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.fillText(parts.join(" • "), WATCH_WIDTH / 2, baseY + 100);
  }
  ctx.restore();
}

function drawSplitCyberClock(ctx, now, t) {
  const { hh, mm, ss, ampm, dateStr } = getFormattedTimeParts(now, t.use24h);
  const y = getTimeAnchorY(t.timePosition);

  ctx.save();
  // Telemetry frame box
  ctx.strokeStyle = t.accentColor;
  ctx.lineWidth = 1.5;
  ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
  roundRect(ctx, 18, y - 42, WATCH_WIDTH - 36, 86, 12);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = t.timeColor;
  ctx.font = `800 46px ${t.fontFamily}`;
  ctx.fillText(`${hh}:${mm}`, 30, y - 4);

  ctx.textAlign = "right";
  ctx.fillStyle = t.accentColor;
  ctx.font = `700 16px ${t.fontFamily}`;
  ctx.fillText(t.showSeconds ? ss : (!t.use24h ? ampm : "24H"), WATCH_WIDTH - 30, y - 10);

  if (t.showDate) {
    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    ctx.font = `600 12px ${t.fontFamily}`;
    ctx.fillText(dateStr, 32, y + 26);
  }
  ctx.restore();
}

function drawAnalogClock(ctx, now, t) {
  const cx = WATCH_WIDTH / 2;
  const cy = 128;
  const radius = 72;

  ctx.save();
  // Outer dial
  ctx.strokeStyle = "rgba(255,255,255,0.2)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();

  // Hour tick marks
  for (let i = 0; i < 12; i++) {
    const angle = (i * Math.PI) / 6 - Math.PI / 2;
    const inner = i % 3 === 0 ? radius - 11 : radius - 6;
    ctx.strokeStyle = i % 3 === 0 ? t.accentColor : "rgba(255,255,255,0.55)";
    ctx.lineWidth = i % 3 === 0 ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
    ctx.lineTo(cx + Math.cos(angle) * (radius - 2), cy + Math.sin(angle) * (radius - 2));
    ctx.stroke();
  }

  const seconds = now.getSeconds();
  const minutes = now.getMinutes() + seconds / 60;
  const hours = (now.getHours() % 12) + minutes / 60;

  // Hour hand
  drawClockHand(ctx, cx, cy, (hours * Math.PI) / 6 - Math.PI / 2, 38, 4.5, t.timeColor);
  // Minute hand
  drawClockHand(ctx, cx, cy, (minutes * Math.PI) / 30 - Math.PI / 2, 56, 3, t.timeColor);
  // Second hand
  if (t.showSeconds) {
    drawClockHand(ctx, cx, cy, (seconds * Math.PI) / 30 - Math.PI / 2, 62, 1.5, t.accentColor);
  }

  ctx.fillStyle = t.accentColor;
  ctx.beginPath();
  ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
  ctx.fill();

  if (t.showDate) {
    const { dateStr } = getFormattedTimeParts(now, t.use24h);
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.font = `600 12px ${t.fontFamily}`;
    ctx.fillText(dateStr, cx, cy + radius + 18);
  }
  ctx.restore();
}

function drawClockHand(ctx, cx, cy, angle, length, width, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(angle) * length, cy + Math.sin(angle) * length);
  ctx.stroke();
}

function drawBottomWidgets(ctx, t, steps, hr) {
  ctx.save();
  const y = 232;
  const boxH = 34;

  if (t.showSteps && t.showHr) {
    drawWidgetBox(ctx, 14, y, 102, boxH, "STEPS", steps.toLocaleString(), t.accentColor, t.fontFamily);
    drawWidgetBox(ctx, 124, y, 102, boxH, "BPM", String(hr), "#fb7185", t.fontFamily);
  } else if (t.showSteps) {
    drawWidgetBox(ctx, 24, y, WATCH_WIDTH - 48, boxH, "STEPS", steps.toLocaleString(), t.accentColor, t.fontFamily);
  } else if (t.showHr) {
    drawWidgetBox(ctx, 24, y, WATCH_WIDTH - 48, boxH, "HEART RATE", `${hr} BPM`, "#fb7185", t.fontFamily);
  }
  ctx.restore();
}

function drawWidgetBox(ctx, x, y, w, h, label, value, color, fontFamily) {
  ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
  ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
  ctx.lineWidth = 1;
  roundRect(ctx, x, y, w, h, 9);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.font = `700 9px ${fontFamily}`;
  ctx.fillText(label, x + 9, y + 11);

  ctx.fillStyle = "#f8fafc";
  ctx.font = `800 13px ${fontFamily}`;
  ctx.fillText(value, x + 9, y + 24);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Encodes a source canvas (or background-only offscreen canvas) into 16-bit RGB565.
 * MoYoung-V2 background transfer uses Big-Endian RGB565 (high byte first).
 */
function encodeCanvasToRgb565({ bigEndian = false, backgroundOnly = false, width = WATCH_WIDTH, height = WATCH_HEIGHT } = {}) {
  const srcCanvas = document.createElement("canvas");
  srcCanvas.width = width;
  srcCanvas.height = height;
  const sctx = srcCanvas.getContext("2d");

  if (backgroundOnly) {
    const bgCanvas = document.createElement("canvas");
    bgCanvas.width = WATCH_WIDTH;
    bgCanvas.height = WATCH_HEIGHT;
    drawWatchBackground(bgCanvas.getContext("2d"), state.theme);
    sctx.drawImage(bgCanvas, 0, 0, width, height);
  } else {
    sctx.drawImage(el.watchCanvas, 0, 0, width, height);
  }

  const imgData = sctx.getImageData(0, 0, width, height).data;
  const out = new Uint8Array(width * height * 2);

  for (let i = 0, p = 0; i < imgData.length; i += 4, p += 2) {
    const r = imgData[i] >> 3;
    const g = imgData[i + 1] >> 2;
    const b = imgData[i + 2] >> 3;
    const rgb565 = (r << 11) | (g << 5) | b;
    if (bigEndian) {
      out[p] = (rgb565 >> 8) & 0xff;
      out[p + 1] = rgb565 & 0xff;
    } else {
      out[p] = rgb565 & 0xff;
      out[p + 1] = (rgb565 >> 8) & 0xff;
    }
  }
  return out;
}

function hexColorToRgb565(hex) {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16) >> 3;
  const g = parseInt(clean.slice(2, 4), 16) >> 2;
  const b = parseInt(clean.slice(4, 6), 16) >> 3;
  return (r << 11) | (g << 5) | b;
}

/* -------------------------------------------------------------------------- */
/* Theme Presets & Local Storage                                              */
/* -------------------------------------------------------------------------- */

function loadSavedThemes() {
  try {
    const raw = localStorage.getItem(SAVED_THEMES_KEY);
    state.savedThemes = raw ? JSON.parse(raw) : [];
  } catch {
    state.savedThemes = [];
  }
}

function persistSavedThemes() {
  localStorage.setItem(SAVED_THEMES_KEY, JSON.stringify(state.savedThemes));
}

function renderThemeGrids() {
  el.presetGrid.innerHTML = "";
  for (const preset of PRESET_THEMES) {
    el.presetGrid.appendChild(createThemeCard(preset, false));
  }

  el.savedThemesGrid.innerHTML = "";
  el.savedCountLabel.textContent = `${state.savedThemes.length} saved`;

  if (state.savedThemes.length === 0) {
    el.savedThemesGrid.innerHTML = `<p class="empty-state">No custom themes saved yet. Customize colors or upload a photo below, then click "+ Save Current as My Theme".</p>`;
    return;
  }

  for (const saved of state.savedThemes) {
    el.savedThemesGrid.appendChild(createThemeCard(saved, true));
  }
}

function createThemeCard(themeObj, isSaved) {
  const btn = document.createElement("div");
  btn.className = "preset-card" + (state.theme.id === themeObj.id ? " selected" : "");
  btn.tabIndex = 0;
  btn.role = "button";

  const bgCss =
    themeObj.bgMode === "solid"
      ? themeObj.bgColor1
      : themeObj.bgMode === "radial"
      ? `radial-gradient(circle, ${themeObj.bgColor1}, ${themeObj.bgColor2})`
      : `linear-gradient(${themeObj.bgAngle || 145}deg, ${themeObj.bgColor1}, ${themeObj.bgColor2})`;

  btn.innerHTML = `
    <div class="preset-swatch" style="background:${bgCss}; color:${themeObj.timeColor}">
      <span style="border-bottom:2px solid ${themeObj.accentColor}; padding-bottom:2px;">10:09</span>
    </div>
    <div class="preset-title">${escapeHtml(themeObj.name)}</div>
    <div class="preset-sub">${escapeHtml(themeObj.clockStyle)}</div>
  `;

  if (isSaved) {
    const delBtn = document.createElement("button");
    delBtn.className = "delete-saved-btn";
    delBtn.textContent = "×";
    delBtn.title = "Delete saved theme";
    delBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      state.savedThemes = state.savedThemes.filter((item) => item.id !== themeObj.id);
      persistSavedThemes();
      renderThemeGrids();
    });
    btn.appendChild(delBtn);
  }

  btn.addEventListener("click", () => applyThemeObject(themeObj));
  btn.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      applyThemeObject(themeObj);
    }
  });

  return btn;
}

function applyThemeObject(themeObj) {
  state.theme = { ...themeObj };
  if (themeObj.imageDataUrl) {
    const img = new Image();
    img.onload = () => {
      state.customImageEl = img;
      renderWatchFace();
    };
    img.src = themeObj.imageDataUrl;
  } else if (themeObj.bgMode !== "image") {
    state.customImageEl = null;
  }
  syncControlsFromTheme();
  renderThemeGrids();
  renderWatchFace();
}

function syncControlsFromTheme() {
  const t = state.theme;
  el.themeNameInput.value = t.name;
  el.statThemeName.textContent = t.name;
  el.clockStyleSelect.value = t.clockStyle;
  el.fontFamilySelect.value = t.fontFamily;
  el.timePositionSelect.value = t.timePosition;
  el.bgModeSelect.value = t.bgMode;
  el.bgAngleInput.value = t.bgAngle ?? 145;
  el.bgAngleVal.textContent = t.bgAngle ?? 145;

  el.bgColor1Input.value = t.bgColor1;
  el.bgColor1Hex.textContent = t.bgColor1.toUpperCase();
  el.bgColor2Input.value = t.bgColor2;
  el.bgColor2Hex.textContent = t.bgColor2.toUpperCase();
  el.timeColorInput.value = t.timeColor;
  el.timeColorHex.textContent = t.timeColor.toUpperCase();
  el.accentColorInput.value = t.accentColor;
  el.accentColorHex.textContent = t.accentColor.toUpperCase();

  el.imgDimInput.value = t.imgDim ?? 35;
  el.imgDimVal.textContent = t.imgDim ?? 35;
  el.imgZoomInput.value = t.imgZoom ?? 100;
  el.imgZoomVal.textContent = t.imgZoom ?? 100;

  el.showDateCheck.checked = Boolean(t.showDate);
  el.showSecondsCheck.checked = Boolean(t.showSeconds);
  el.use24hCheck.checked = Boolean(t.use24h);
  el.showStepsCheck.checked = Boolean(t.showSteps);
  el.showHrCheck.checked = Boolean(t.showHr);
  el.showBatteryCheck.checked = Boolean(t.showBattery);

  el.gradientAngleField.classList.toggle("hidden", t.bgMode !== "gradient");
  el.bgColor2Field.classList.toggle("hidden", t.bgMode === "solid" || t.bgMode === "image");
  el.customImageControls.classList.toggle("hidden", t.bgMode !== "image");
}

function bindThemeControls() {
  const update = () => {
    state.theme.name = el.themeNameInput.value.trim() || "Custom Theme";
    el.statThemeName.textContent = state.theme.name;
    state.theme.clockStyle = el.clockStyleSelect.value;
    state.theme.fontFamily = el.fontFamilySelect.value;
    state.theme.timePosition = el.timePositionSelect.value;
    state.theme.bgMode = el.bgModeSelect.value;
    state.theme.bgAngle = Number(el.bgAngleInput.value);
    el.bgAngleVal.textContent = state.theme.bgAngle;

    state.theme.bgColor1 = el.bgColor1Input.value;
    el.bgColor1Hex.textContent = state.theme.bgColor1.toUpperCase();
    state.theme.bgColor2 = el.bgColor2Input.value;
    el.bgColor2Hex.textContent = state.theme.bgColor2.toUpperCase();
    state.theme.timeColor = el.timeColorInput.value;
    el.timeColorHex.textContent = state.theme.timeColor.toUpperCase();
    state.theme.accentColor = el.accentColorInput.value;
    el.accentColorHex.textContent = state.theme.accentColor.toUpperCase();

    state.theme.imgDim = Number(el.imgDimInput.value);
    el.imgDimVal.textContent = state.theme.imgDim;
    state.theme.imgZoom = Number(el.imgZoomInput.value);
    el.imgZoomVal.textContent = state.theme.imgZoom;

    state.theme.showDate = el.showDateCheck.checked;
    state.theme.showSeconds = el.showSecondsCheck.checked;
    state.theme.use24h = el.use24hCheck.checked;
    state.theme.showSteps = el.showStepsCheck.checked;
    state.theme.showHr = el.showHrCheck.checked;
    state.theme.showBattery = el.showBatteryCheck.checked;

    el.gradientAngleField.classList.toggle("hidden", state.theme.bgMode !== "gradient");
    el.bgColor2Field.classList.toggle("hidden", state.theme.bgMode === "solid" || state.theme.bgMode === "image");
    el.customImageControls.classList.toggle("hidden", state.theme.bgMode !== "image");

    renderWatchFace();
  };

  [
    el.themeNameInput,
    el.clockStyleSelect,
    el.fontFamilySelect,
    el.timePositionSelect,
    el.bgModeSelect,
    el.bgAngleInput,
    el.bgColor1Input,
    el.bgColor2Input,
    el.timeColorInput,
    el.accentColorInput,
    el.imgDimInput,
    el.imgZoomInput,
    el.showDateCheck,
    el.showSecondsCheck,
    el.use24hCheck,
    el.showStepsCheck,
    el.showHrCheck,
    el.showBatteryCheck
  ].forEach((input) => {
    input.addEventListener("input", update);
    input.addEventListener("change", update);
  });

  el.bgImageInput.addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      const img = new Image();
      img.onload = () => {
        // Store a resized 240x280 copy so localStorage never overflows on huge photos
        const offscreen = document.createElement("canvas");
        offscreen.width = WATCH_WIDTH;
        offscreen.height = WATCH_HEIGHT;
        const octx = offscreen.getContext("2d");
        const scale = Math.max(WATCH_WIDTH / img.width, WATCH_HEIGHT / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        octx.drawImage(img, (WATCH_WIDTH - w) / 2, (WATCH_HEIGHT - h) / 2, w, h);

        state.customImageEl = img;
        state.theme.bgMode = "image";
        state.theme.imageDataUrl = offscreen.toDataURL("image/jpeg", 0.88);
        syncControlsFromTheme();
        renderWatchFace();
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });

  el.clearImageBtn.addEventListener("click", () => {
    state.customImageEl = null;
    delete state.theme.imageDataUrl;
    state.theme.bgMode = "gradient";
    el.bgImageInput.value = "";
    syncControlsFromTheme();
    renderWatchFace();
  });

  el.saveCustomThemeBtn.addEventListener("click", () => {
    const copy = {
      ...state.theme,
      id: "custom-" + Date.now(),
      name: el.themeNameInput.value.trim() || `My Theme ${state.savedThemes.length + 1}`
    };
    state.savedThemes.unshift(copy);
    state.theme.id = copy.id;
    persistSavedThemes();
    renderThemeGrids();
    logBle(`Saved custom theme "${copy.name}" locally.`, "ok");
  });

  el.resetThemeBtn.addEventListener("click", () => {
    state.customImageEl = null;
    applyThemeObject(PRESET_THEMES[0]);
  });

  el.liveClockToggle.addEventListener("change", () => {
    state.liveClock = el.liveClockToggle.checked;
    renderWatchFace();
  });
}

/* -------------------------------------------------------------------------- */
/* Web Bluetooth Engine                                                       */
/* -------------------------------------------------------------------------- */

function checkWebBluetoothSupport() {
  const isSecure = window.isSecureContext;
  const hasBt = Boolean(navigator.bluetooth);

  if (!isSecure) {
    el.btSupportBadge.textContent = "Insecure Context";
    el.btSupportBadge.className = "pill pill-warn";
    el.envBanner.classList.remove("hidden");
    el.envBanner.innerHTML =
      "<strong>Web Bluetooth requires HTTPS or <code>http://localhost</code>.</strong> You opened this page via <code>file://</code> or a non-localhost origin. Run <code>start.bat</code> in the project folder to serve it at <code>http://localhost:8080</code>.";
    return false;
  }

  if (!hasBt) {
    el.btSupportBadge.textContent = "Browser Unsupported";
    el.btSupportBadge.className = "pill pill-warn";
    el.envBanner.classList.remove("hidden");
    el.envBanner.innerHTML =
      "<strong>Web Bluetooth API is unavailable in this browser.</strong> Please open this app in <strong>Google Chrome</strong> or <strong>Microsoft Edge</strong> on Windows, macOS, or Android.";
    return false;
  }

  el.btSupportBadge.textContent = "Web Bluetooth Ready";
  el.btSupportBadge.className = "pill pill-ok";
  el.envBanner.classList.add("hidden");
  return true;
}

function getOptionalServicesList() {
  const raw = el.customUuidsInput.value.trim();
  localStorage.setItem(CUSTOM_UUIDS_KEY, raw);

  const customList = raw
    .split(/[\s,]+/)
    .map((u) => u.trim().toLowerCase())
    .filter(Boolean);

  return Array.from(new Set([...KNOWN_WEARABLE_SERVICES, ...customList]));
}

async function connectWatch() {
  if (!checkWebBluetoothSupport()) return;

  try {
    const optionalServices = getOptionalServicesList();
    const scanMode = el.scanModeSelect.value;

    const options =
      scanMode === "noise"
        ? {
            filters: [
              { namePrefix: "Noise" },
              { namePrefix: "Pulse" },
              { namePrefix: "ColorFit" },
              { namePrefix: "NoiseFit" }
            ],
            optionalServices
          }
        : {
            acceptAllDevices: true,
            optionalServices
          };

    logBle("Opening Web Bluetooth device picker...", "info");
    const device = await navigator.bluetooth.requestDevice(options);

    state.ble.device = device;
    device.addEventListener("gattserverdisconnected", handleDisconnected);

    updateConnectionUi("connecting", device.name || "Smartwatch");
    logBle(`Connecting GATT server to "${device.name || "Unnamed BLE Device"}"...`, "info");

    const server = await device.gatt.connect();
    state.ble.server = server;
    state.ble.connected = true;

    updateConnectionUi("connected", device.name || "NoiseFit Pulse 2 Pro");
    logBle(`Connected to ${device.name || device.id}`, "ok");

    await discoverAllServices();
    await readStandardDeviceTelemetry();
  } catch (err) {
    if (err.name === "NotFoundError") {
      logBle("Bluetooth scan cancelled by user.", "warn");
    } else {
      logBle(`Connection failed: ${err.message}`, "err");
    }
    if (!state.ble.server?.connected) {
      updateConnectionUi("disconnected");
    }
  }
}

function handleDisconnected() {
  state.ble.connected = false;
  state.ble.services = [];
  state.ble.characteristicsByKey.clear();
  state.ble.notifySubscriptions.clear();
  updateConnectionUi("disconnected");
  renderGattExplorer();
  logBle("Smartwatch disconnected.", "warn");
}

function disconnectWatch() {
  if (state.ble.device?.gatt?.connected) {
    state.ble.device.gatt.disconnect();
  } else {
    handleDisconnected();
  }
}

function setWatchControlsEnabled(enabled) {
  el.headerSoundBtn.disabled = !enabled;
  el.findWatchBtn.disabled = !enabled;
  el.syncTimeBtn.disabled = !enabled;
  el.queryFaceBtn.disabled = !enabled;
  el.queryLayoutBtn.disabled = !enabled;
  el.triggerHrBtn.disabled = !enabled;
  el.faceSlotButtons.querySelectorAll("button").forEach((b) => {
    b.disabled = !enabled;
  });
}

function updateConnectionUi(status, deviceName = "") {
  if (status === "connected") {
    el.connectionPill.className = "pill pill-connected";
    el.connectionLabel.textContent = `Connected: ${deviceName}`;
    el.deviceNameBadge.textContent = deviceName;
    el.deviceNameBadge.className = "pill pill-ok";
    el.headerConnectBtn.textContent = "Disconnect";
    el.connectWatchBtn.disabled = true;
    el.disconnectWatchBtn.disabled = false;
    el.refreshStatsBtn.disabled = false;
    el.copyGattBtn.disabled = false;
    el.exportGattBtn.disabled = false;
    el.infoName.textContent = deviceName;
  } else if (status === "connecting") {
    el.connectionPill.className = "pill pill-warn";
    el.connectionLabel.textContent = `Connecting: ${deviceName}`;
    el.headerConnectBtn.textContent = "Connecting...";
  } else {
    el.connectionPill.className = "pill pill-disconnected";
    el.connectionLabel.textContent = "Disconnected";
    el.deviceNameBadge.textContent = "No device paired";
    el.deviceNameBadge.className = "pill pill-neutral";
    el.headerConnectBtn.textContent = "Connect Watch";
    el.connectWatchBtn.disabled = false;
    el.disconnectWatchBtn.disabled = true;
    el.refreshStatsBtn.disabled = true;
    el.copyGattBtn.disabled = true;
    el.exportGattBtn.disabled = true;
    el.sendHexBtn.disabled = true;
    el.infoProtocol.textContent = "—";
    el.activeFaceBadge.textContent = "Active Slot: —";
    el.servicesCountText.textContent = "0 GATT services discovered";
    setWatchControlsEnabled(false);
  }
}

async function discoverAllServices() {
  if (!state.ble.server?.connected) return;
  state.ble.services = [];
  state.ble.characteristicsByKey.clear();

  try {
    const services = await state.ble.server.getPrimaryServices();
    el.servicesCountText.textContent = `${services.length} GATT services discovered`;
    logBle(`Discovered ${services.length} accessible primary GATT service(s).`, "ok");

    for (const service of services) {
      const chars = await service.getCharacteristics();
      const charEntries = [];

      for (const ch of chars) {
        const key = `${service.uuid}::${ch.uuid}`;
        state.ble.characteristicsByKey.set(key, ch);
        charEntries.push({
          key,
          uuid: ch.uuid,
          char: ch,
          properties: extractProperties(ch.properties)
        });
      }

      state.ble.services.push({
        uuid: service.uuid,
        characteristics: charEntries
      });
    }

    renderGattExplorer();
    populateWriteCharacteristicDropdowns();
    detectProtocolFamily();
    await setupMoyoungProtocolHooks();
  } catch (err) {
    logBle(`Service discovery error: ${err.message}`, "err");
  }
}

function findCharByShortUuid(shortHex) {
  const target = `0000${shortHex.toLowerCase()}-`;
  for (const ch of state.ble.characteristicsByKey.values()) {
    if (ch.uuid.toLowerCase().startsWith(target)) {
      return ch;
    }
  }
  return null;
}

function buildMoyoungPacket(cmdByte, payloadBytes = []) {
  const payload = payloadBytes instanceof Uint8Array ? payloadBytes : new Uint8Array(payloadBytes);
  const totalLen = payload.length + 5;
  const pkt = new Uint8Array(totalLen);
  pkt[0] = 0xfe;
  pkt[1] = 0xea;
  pkt[2] = (0x20 + (totalLen >> 8)) & 0xff;
  pkt[3] = totalLen & 0xff;
  pkt[4] = cmdByte & 0xff;
  pkt.set(payload, 5);
  return pkt;
}

async function setupMoyoungProtocolHooks() {
  const fee2 = findCharByShortUuid("fee2");
  const fee3 = findCharByShortUuid("fee3");
  const isMoyoung = Boolean(fee2 && fee3);

  setWatchControlsEnabled(isMoyoung);
  if (!isMoyoung) return;

  try {
    const key = Array.from(state.ble.characteristicsByKey.entries()).find(([, c]) => c === fee3)?.[0];
    if (key && !state.ble.notifySubscriptions.has(key)) {
      await fee3.startNotifications();
      fee3.addEventListener("characteristicvaluechanged", handleMoyoungNotification);
      state.ble.notifySubscriptions.add(key);
      renderGattExplorer();
      logBle("Auto-subscribed to MoYoung V2 control notifications (0xFEE3).", "ok");
    }
    await moyoungQueryActiveFace();
    await moyoungQueryLayout();
    await sendMoyoungCommand(0x84, [], "Query Supported Watchfaces");

    const ae02 = findCharByShortUuid("ae02");
    if (ae02) {
      const aeKey = Array.from(state.ble.characteristicsByKey.entries()).find(([, c]) => c === ae02)?.[0];
      if (aeKey && !state.ble.notifySubscriptions.has(aeKey)) {
        try {
          await ae02.startNotifications();
          ae02.addEventListener("characteristicvaluechanged", (evt) => {
            logBle(`JIELI RX (0xAE02) <= [${bytesToHex(evt.target.value)}]`, "rx");
          });
          state.ble.notifySubscriptions.add(aeKey);
          renderGattExplorer();
        } catch {
          // Ignore if AE02 notify isn't active
        }
      }
    }
  } catch (err) {
    logBle(`MoYoung notify setup note: ${err.message}`, "warn");
  }
}

function handleMoyoungNotification(evt) {
  const dv = evt.target.value;
  const bytes = new Uint8Array(dv.buffer, dv.byteOffset, dv.byteLength);
  logBle(`MOYOUNG RX <= [${bytesToHex(bytes)}]`, "rx");

  if (bytes.length >= 5 && bytes[0] === 0xfe && bytes[1] === 0xea) {
    const cmd = bytes[4];
    const payload = bytes.slice(5);
    if (cmd === 0x29 && payload.length >= 1) {
      const slot = payload[0];
      el.activeFaceBadge.textContent = `Active Slot: ${slot}`;
      el.faceSlotButtons.querySelectorAll("button").forEach((b) => {
        b.classList.toggle("active-slot", Number(b.dataset.slot) === slot);
      });
      logBle(`Watch reports active watchface slot = ${slot}.`, "ok");
    } else if (cmd === 0x39 && payload.length >= 5) {
      const pos = payload[0];
      const top = payload[1];
      const bot = payload[2];
      const color565 = ((payload[3] << 8) | payload[4]).toString(16).padStart(4, "0").toUpperCase();
      const md5Digits = Array.from(payload.slice(5)).map((b) => b.toString(16)).join("");
      logBle(
        `Layout (0x39): pos=${pos}, top=${top}, bottom=${bot}, color=0x${color565}, md5=${md5Digits}`,
        "info"
      );
    } else if (cmd === 0x6e) {
      logBle(`Background transfer reply (0x6E): [${bytesToHex(payload)}]`, "info");
    } else if (cmd === 0x67 && payload.length >= 1) {
      // Watch Music Control button pressed on Pulse 2 Pro -> control Spotify
      handleWatchMusicOperation(payload[0]);
    } else if (cmd === 0x6d && payload.length >= 1 && payload[0] > 0) {
      const bpm = payload[0];
      state.telemetry.connectedHeartRate = bpm;
      el.infoHeartRate.textContent = `${bpm} bpm`;
      el.statHr.textContent = `${bpm} bpm`;
      renderWatchFace();
      logBle(`Measured Heart Rate: ${bpm} bpm`, "ok");
    }
  }
}

async function sendMoyoungCommand(cmdByte, payload = [], label = "") {
  const fee2 = findCharByShortUuid("fee2");
  if (!fee2) {
    logBle("MoYoung control characteristic (0xFEE2) not found.", "err");
    return false;
  }
  const pkt = buildMoyoungPacket(cmdByte, payload);
  await writeBytesToCharacteristic(fee2, pkt);
  logBle(`MOYOUNG TX${label ? ` (${label})` : ""} => [${bytesToHex(pkt)}]`, "ok");
  return true;
}

async function moyoungFindWatch() {
  if (!state.ble.connected || !state.ble.server?.connected) {
    logBle("Connect your watch first before sending sound.", "warn");
    return;
  }
  const sent = await sendMoyoungCommand(0x61, [], "Send Sound / Find Watch");
  if (sent) {
    const orig = el.headerSoundBtn.textContent;
    el.headerSoundBtn.textContent = "Sound Sent!";
    setTimeout(() => {
      el.headerSoundBtn.textContent = orig;
    }, 1800);
  }
}

async function moyoungQueryLayout() {
  await sendMoyoungCommand(0x39, [], "Query Watchface Layout");
}

async function moyoungSyncTime() {
  // MoYoung expects local wall-clock seconds encoded in GMT+8 reference + timezone byte 0x08
  const now = new Date();
  const localPlus8Ms = now.getTime() - (now.getTimezoneOffset() + 480) * 60000;
  const secs = Math.floor(localPlus8Ms / 1000);
  const payload = [
    (secs >>> 24) & 0xff,
    (secs >>> 16) & 0xff,
    (secs >>> 8) & 0xff,
    secs & 0xff,
    0x08
  ];
  await sendMoyoungCommand(0x31, payload, "Sync Watch Time");
}

async function moyoungQueryActiveFace() {
  await sendMoyoungCommand(0x29, [], "Query Active Face");
}

async function moyoungSwitchWatchFace(slot) {
  const ok = await sendMoyoungCommand(0x19, [slot & 0xff], `Switch Watchface Slot ${slot}`);
  if (ok) {
    el.activeFaceBadge.textContent = `Active Slot: ${slot}`;
    el.faceSlotButtons.querySelectorAll("button").forEach((b) => {
      b.classList.toggle("active-slot", Number(b.dataset.slot) === slot);
    });
  }
}

async function moyoungTriggerHeartRate() {
  await sendMoyoungCommand(0x6d, [0x00], "Trigger HR Measurement");
}

function detectProtocolFamily() {
  const uuids = state.ble.services.map((s) => s.uuid.toLowerCase());
  let detected = "Standard GATT only (vendor UUID not listed yet)";

  if (uuids.some((u) => u.startsWith("16186f00"))) {
    detected = "Noise / OpenNoiseRep (16186f00)";
  } else if (uuids.some((u) => u.startsWith("0000feea"))) {
    detected = "MoYoung / DaFit / InfoWear (0xFEEA)";
  } else if (uuids.some((u) => u.startsWith("0000ae00") || u.startsWith("0000ae30"))) {
    detected = "JieLi (0xAE00)";
  } else if (uuids.some((u) => u.startsWith("6e400001") || u.startsWith("6e40ff01"))) {
    detected = "Nordic UART / FitCloudPro (6E400001)";
  } else if (uuids.some((u) => u.startsWith("0000ffd0") || u.startsWith("00006287"))) {
    detected = "Realtek BLE / OTA (0xFFD0 / 6287)";
  } else if (uuids.some((u) => u.startsWith("00000af0"))) {
    detected = "VeryFit / IDO (0x0AF0)";
  } else if (uuids.some((u) => !u.startsWith("000018"))) {
    detected = "Custom Vendor GATT (unmapped)";
  }

  el.infoProtocol.textContent = detected;
  logBle(`Detected protocol family: ${detected}`, "info");
}

function extractProperties(props) {
  const list = [];
  if (props.read) list.push("READ");
  if (props.write) list.push("WRITE");
  if (props.writeWithoutResponse) list.push("WRITE_NR");
  if (props.notify) list.push("NOTIFY");
  if (props.indicate) list.push("INDICATE");
  return list;
}

async function readStandardDeviceTelemetry() {
  if (!state.ble.server?.connected) return;

  // 1. Battery Service (0x180F -> 0x2A19)
  try {
    const battSvc = await state.ble.server.getPrimaryService("battery_service");
    const battChar = await battSvc.getCharacteristic("battery_level");
    const val = await battChar.readValue();
    const pct = val.getUint8(0);
    state.telemetry.connectedBattery = pct;
    el.infoBattery.textContent = `${pct}%`;
    el.statBattery.textContent = `${pct}%`;
    renderWatchFace();
    logBle(`Read Battery Level: ${pct}%`, "ok");
  } catch {
    el.infoBattery.textContent = "Not exposed via standard 0x180F";
  }

  // 2. Device Information Service (0x180A)
  const infoFields = [
    ["manufacturer_name_string", el.infoManufacturer, "manufacturer"],
    ["model_number_string", el.infoModel, "model"],
    ["firmware_revision_string", el.infoFirmware, "firmware"]
  ];

  try {
    const devSvc = await state.ble.server.getPrimaryService("device_information");
    const decoder = new TextDecoder();
    for (const [charName, domNode, key] of infoFields) {
      try {
        const c = await devSvc.getCharacteristic(charName);
        const v = await c.readValue();
        const text = decoder.decode(v.buffer).replace(/\0/g, "").trim();
        domNode.textContent = text || "—";
        state.ble.deviceInfo[key] = text;
        logBle(`Device Info (${key}): ${text}`, "info");
      } catch {
        domNode.textContent = "—";
      }
    }
  } catch {
    logBle("Standard Device Information service (0x180A) not exposed.", "info");
  }

  // 3. Heart Rate Service (0x180D -> 0x2A37)
  try {
    const hrSvc = await state.ble.server.getPrimaryService("heart_rate");
    const hrChar = await hrSvc.getCharacteristic("heart_rate_measurement");
    await hrChar.startNotifications();
    hrChar.addEventListener("characteristicvaluechanged", (evt) => {
      const dv = evt.target.value;
      const flags = dv.getUint8(0);
      const bpm = (flags & 0x01) !== 0 ? dv.getUint16(1, true) : dv.getUint8(1);
      state.telemetry.connectedHeartRate = bpm;
      el.infoHeartRate.textContent = `${bpm} bpm`;
      el.statHr.textContent = `${bpm} bpm`;
      renderWatchFace();
      logBle(`Heart Rate notification: ${bpm} bpm`, "rx");
    });
    logBle("Subscribed to standard Heart Rate notifications (0x2A37).", "ok");
  } catch {
    el.infoHeartRate.textContent = "Not exposed via standard 0x180D";
  }
}

/* -------------------------------------------------------------------------- */
/* GATT Explorer & Packet Console                                             */
/* -------------------------------------------------------------------------- */

function renderGattExplorer() {
  if (!state.ble.connected || state.ble.services.length === 0) {
    el.gattTree.innerHTML = `<p class="empty-state">Connect your smartwatch to inspect its live Bluetooth GATT services and characteristics.</p>`;
    return;
  }

  el.gattTree.innerHTML = "";
  for (const svc of state.ble.services) {
    const box = document.createElement("div");
    box.className = "gatt-service";

    const label = KNOWN_UUID_LABELS[svc.uuid] || "Vendor / Custom Service";
    box.innerHTML = `
      <div class="gatt-service-head">
        <strong>${escapeHtml(label)}</strong>
        <span class="uuid-code">${escapeHtml(svc.uuid)}</span>
      </div>
    `;

    for (const ch of svc.characteristics) {
      const row = document.createElement("div");
      row.className = "gatt-char";

      const chLabel = KNOWN_UUID_LABELS[ch.uuid] || "Characteristic";
      const propsHtml = ch.properties.map((p) => `<span class="prop-tag">${p}</span>`).join("");

      const left = document.createElement("div");
      left.innerHTML = `
        <div style="font-size:0.8rem; font-weight:600;">${escapeHtml(chLabel)}</div>
        <div class="uuid-code">${escapeHtml(ch.uuid)}</div>
        <div class="char-props" style="margin-top:0.25rem;">${propsHtml}</div>
      `;

      const actions = document.createElement("div");
      actions.className = "char-actions";

      if (ch.properties.includes("READ")) {
        const readBtn = document.createElement("button");
        readBtn.className = "btn btn-secondary btn-sm";
        readBtn.textContent = "Read";
        readBtn.addEventListener("click", () => readCharacteristic(ch));
        actions.appendChild(readBtn);
      }

      if (ch.properties.includes("NOTIFY") || ch.properties.includes("INDICATE")) {
        const isSub = state.ble.notifySubscriptions.has(ch.key);
        const subBtn = document.createElement("button");
        subBtn.className = isSub ? "btn btn-accent btn-sm" : "btn btn-secondary btn-sm";
        subBtn.textContent = isSub ? "Listening" : "Notify";
        subBtn.addEventListener("click", () => toggleNotifyCharacteristic(ch, subBtn));
        actions.appendChild(subBtn);
      }

      row.appendChild(left);
      row.appendChild(actions);
      box.appendChild(row);
    }

    el.gattTree.appendChild(box);
  }
}

async function readCharacteristic(chEntry) {
  try {
    const val = await chEntry.char.readValue();
    const hex = bytesToHex(val);
    let ascii = "";
    try {
      ascii = new TextDecoder().decode(val.buffer).replace(/[^\x20-\x7E]/g, ".");
    } catch {
      ascii = "";
    }
    logBle(`READ ${chEntry.uuid} => HEX [${hex}] | ASCII "${ascii}"`, "rx");
  } catch (err) {
    logBle(`Read failed on ${chEntry.uuid}: ${err.message}`, "err");
  }
}

async function toggleNotifyCharacteristic(chEntry, btnEl) {
  try {
    if (state.ble.notifySubscriptions.has(chEntry.key)) {
      await chEntry.char.stopNotifications();
      state.ble.notifySubscriptions.delete(chEntry.key);
      btnEl.textContent = "Notify";
      btnEl.className = "btn btn-secondary btn-sm";
      logBle(`Stopped notifications on ${chEntry.uuid}`, "info");
    } else {
      await chEntry.char.startNotifications();
      chEntry.char.addEventListener("characteristicvaluechanged", (e) => {
        const hex = bytesToHex(e.target.value);
        logBle(`NOTIFY ${chEntry.uuid} <= [${hex}]`, "rx");
      });
      state.ble.notifySubscriptions.add(chEntry.key);
      btnEl.textContent = "Listening";
      btnEl.className = "btn btn-accent btn-sm";
      logBle(`Subscribed to notifications on ${chEntry.uuid}`, "ok");
    }
  } catch (err) {
    logBle(`Notify toggle failed on ${chEntry.uuid}: ${err.message}`, "err");
  }
}

function populateWriteCharacteristicDropdowns() {
  const writable = [];
  for (const svc of state.ble.services) {
    for (const ch of svc.characteristics) {
      if (ch.properties.includes("WRITE") || ch.properties.includes("WRITE_NR")) {
        writable.push({ svcUuid: svc.uuid, ...ch });
      }
    }
  }

  const selects = [el.writeCharSelect, el.consoleCharSelect];
  for (const sel of selects) {
    sel.innerHTML = "";
    if (writable.length === 0) {
      sel.innerHTML = `<option value="">No writable GATT characteristics discovered</option>`;
      continue;
    }

    // Prefer known vendor bulk/command UUIDs at top
    writable.sort((a, b) => scoreWritePriority(b.uuid) - scoreWritePriority(a.uuid));

    for (const w of writable) {
      const opt = document.createElement("option");
      opt.value = w.key;
      const friendly = KNOWN_UUID_LABELS[w.uuid] || w.uuid.slice(0, 18) + "...";
      opt.textContent = `${friendly} [${w.properties.filter((p) => p.startsWith("WRITE")).join("/")}]`;
      sel.appendChild(opt);
    }
  }

  el.sendHexBtn.disabled = writable.length === 0;
}

function scoreWritePriority(uuid) {
  if (uuid.includes("0000fee6")) return 110;
  if (uuid.includes("0000fee2")) return 95;
  if (uuid.includes("16186f03")) return 90;
  if (uuid.includes("16186f02")) return 85;
  if (uuid.includes("6e400002")) return 80;
  if (uuid.includes("feea") || uuid.includes("ae0")) return 70;
  return 10;
}

async function writeBytesToCharacteristic(charObj, uint8Bytes) {
  if (charObj.properties.writeWithoutResponse) {
    await charObj.writeValueWithoutResponse(uint8Bytes);
  } else {
    await charObj.writeValueWithResponse(uint8Bytes);
  }
}

/* -------------------------------------------------------------------------- */
/* Watchface Theme Transfer & Exports                                         */
/* -------------------------------------------------------------------------- */

async function pushThemeToWatch() {
  if (!state.ble.connected || !state.ble.server?.connected) {
    logBle("Connect your NoiseFit Pulse 2 Pro first in the 'BLE Connect & Sync' tab.", "warn");
    switchTab("connect");
    return;
  }

  const mode = el.packetModeSelect.value;
  if (mode === "moyoung-bg" || mode === "moyoung-bg-preview") {
    await pushMoyoungBackgroundTheme(mode === "moyoung-bg-preview");
    return;
  }

  const targetKey = el.writeCharSelect.value;
  const targetChar = state.ble.characteristicsByKey.get(targetKey);

  if (!targetChar) {
    logBle("No writable GATT characteristic selected. Check 'BLE Connect & Sync' or 'GATT Explorer'.", "err");
    switchTab("connect");
    return;
  }

  const rgb565 = encodeCanvasToRgb565({ bigEndian: false, backgroundOnly: false });
  let headerBytes = new Uint8Array(0);

  if (mode === "custom-prefix") {
    try {
      headerBytes = parseHexString(el.customPreambleInput.value);
    } catch (err) {
      logBle(`Invalid custom hex preamble: ${err.message}`, "err");
      return;
    }
  }

  const fullPayload = new Uint8Array(headerBytes.length + rgb565.length);
  fullPayload.set(headerBytes, 0);
  fullPayload.set(rgb565, headerBytes.length);

  await streamRawBytesWithProgress(targetChar, fullPayload, false);
}

/**
 * Computes standard MD5 of a Uint8Array and returns 32 nibble bytes (0..15)
 * matching MoYoung CMD_SET_WATCH_FACE_LAYOUT (0x38) background_picture_md5[32].
 */
function computeMd5Nibbles(data) {
  function cmn(q, a, b, x, s, t) {
    a = (a + q + x + t) | 0;
    return (((a << s) | (a >>> (32 - s))) + b) | 0;
  }
  function ff(a, b, c, d, x, s, t) { return cmn((b & c) | (~b & d), a, b, x, s, t); }
  function gg(a, b, c, d, x, s, t) { return cmn((b & d) | (c & ~d), a, b, x, s, t); }
  function hh(a, b, c, d, x, s, t) { return cmn(b ^ c ^ d, a, b, x, s, t); }
  function ii(a, b, c, d, x, s, t) { return cmn(c ^ (b | ~d), a, b, x, s, t); }

  const bitLen = data.length * 8;
  const padLen = ((data.length + 8) >> 6) * 64 + 64;
  const buf = new Uint8Array(padLen);
  buf.set(data);
  buf[data.length] = 0x80;
  const view = new DataView(buf.buffer);
  view.setUint32(padLen - 8, bitLen >>> 0, true);
  view.setUint32(padLen - 4, Math.floor(bitLen / 0x100000000), true);

  let a = 0x67452301 | 0;
  let b = 0xefcdab89 | 0;
  let c = 0x98badcfe | 0;
  let d = 0x10325476 | 0;

  for (let i = 0; i < padLen; i += 64) {
    const x = new Int32Array(16);
    for (let j = 0; j < 16; j++) x[j] = view.getInt32(i + j * 4, true);

    const oa = a, ob = b, oc = c, od = d;
    a = ff(a, b, c, d, x[0], 7, -680876936);  d = ff(d, a, b, c, x[1], 12, -389564586);
    c = ff(c, d, a, b, x[2], 17, 606105819);   b = ff(b, c, d, a, x[3], 22, -1044525330);
    a = ff(a, b, c, d, x[4], 7, -176418897);  d = ff(d, a, b, c, x[5], 12, 1200080426);
    c = ff(c, d, a, b, x[6], 17, -1473231341); b = ff(b, c, d, a, x[7], 22, -45705983);
    a = ff(a, b, c, d, x[8], 7, 1770035416);   d = ff(d, a, b, c, x[9], 12, -1958414417);
    c = ff(c, d, a, b, x[10], 17, -42063);     b = ff(b, c, d, a, x[11], 22, -1990404162);
    a = ff(a, b, c, d, x[12], 7, 1804603682);  d = ff(d, a, b, c, x[13], 12, -40341101);
    c = ff(c, d, a, b, x[14], 17, -1502002290);b = ff(b, c, d, a, x[15], 22, 1236535329);

    a = gg(a, b, c, d, x[1], 5, -165796510);   d = gg(d, a, b, c, x[6], 9, -1069501632);
    c = gg(c, d, a, b, x[11], 14, 643717713);  b = gg(b, c, d, a, x[0], 20, -373897302);
    a = gg(a, b, c, d, x[5], 5, -701558691);   d = gg(d, a, b, c, x[10], 9, 38016083);
    c = gg(c, d, a, b, x[15], 14, -660478335); b = gg(b, c, d, a, x[4], 20, -405537848);
    a = gg(a, b, c, d, x[9], 5, 568446438);    d = gg(d, a, b, c, x[14], 9, -1019803690);
    c = gg(c, d, a, b, x[3], 14, -187363961);  b = gg(b, c, d, a, x[8], 20, 1163531501);
    a = gg(a, b, c, d, x[13], 5, -1444681467); d = gg(d, a, b, c, x[2], 9, -51403784);
    c = gg(c, d, a, b, x[7], 14, 1735328473);  b = gg(b, c, d, a, x[12], 20, -1926607734);

    a = hh(a, b, c, d, x[5], 4, -378558);      d = hh(d, a, b, c, x[8], 11, -2022574463);
    c = hh(c, d, a, b, x[11], 16, 1839030562); b = hh(b, c, d, a, x[14], 23, -35309556);
    a = hh(a, b, c, d, x[1], 4, -1530992060);  d = hh(d, a, b, c, x[4], 11, 1272893353);
    c = hh(c, d, a, b, x[7], 16, -155497632);  b = hh(b, c, d, a, x[10], 23, -1094730640);
    a = hh(a, b, c, d, x[13], 4, 681279174);   d = hh(d, a, b, c, x[0], 11, -358537222);
    c = hh(c, d, a, b, x[3], 16, -722521979);  b = hh(b, c, d, a, x[6], 23, 76029189);
    a = hh(a, b, c, d, x[9], 4, -640364487);   d = hh(d, a, b, c, x[12], 11, -421815835);
    c = hh(c, d, a, b, x[15], 16, 530742520);  b = hh(b, c, d, a, x[2], 23, -995338651);

    a = ii(a, b, c, d, x[0], 6, -198630844);   d = ii(d, a, b, c, x[7], 10, 1126891415);
    c = ii(c, d, a, b, x[14], 15, -1416354905);b = ii(b, c, d, a, x[5], 21, -57434055);
    a = ii(a, b, c, d, x[12], 6, 1700485571);  d = ii(d, a, b, c, x[3], 10, -1894986606);
    c = ii(c, d, a, b, x[10], 15, -1051523);   b = ii(b, c, d, a, x[1], 21, -2054922799);
    a = ii(a, b, c, d, x[8], 6, 1873313359);   d = ii(d, a, b, c, x[15], 10, -30611744);
    c = ii(c, d, a, b, x[6], 15, -1560198380); b = ii(b, c, d, a, x[13], 21, 1309151649);
    a = ii(a, b, c, d, x[4], 6, -145523070);   d = ii(d, a, b, c, x[11], 10, -1120210379);
    c = ii(c, d, a, b, x[2], 15, 718787259);   b = ii(b, c, d, a, x[9], 21, -343485551);

    a = (a + oa) | 0; b = (b + ob) | 0; c = (c + oc) | 0; d = (d + od) | 0;
  }

  const digest = new Uint8Array(16);
  const dv = new DataView(digest.buffer);
  dv.setInt32(0, a, true);
  dv.setInt32(4, b, true);
  dv.setInt32(8, c, true);
  dv.setInt32(12, d, true);

  const nibbles = new Uint8Array(32);
  for (let i = 0; i < 16; i++) {
    nibbles[i * 2] = (digest[i] >> 4) & 0x0f;
    nibbles[i * 2 + 1] = digest[i] & 0x0f;
  }
  return nibbles;
}

async function pushMoyoungBackgroundTheme(includePreview) {
  const fee2 = findCharByShortUuid("fee2");
  const fee6 = findCharByShortUuid("fee6") || state.ble.characteristicsByKey.get(el.writeCharSelect.value);

  if (!fee2 || !fee6) {
    logBle("MoYoung V2 characteristics (0xFEE2 / 0xFEE6) not found on this connection.", "err");
    return;
  }

  const bigEndian = el.rgbEndianSelect.value === "be";
  const backgroundOnly = el.bgOnlyUploadCheck.checked;
  const mainImg = encodeCanvasToRgb565({
    bigEndian,
    backgroundOnly,
    width: WATCH_WIDTH,
    height: WATCH_HEIGHT
  });

  let fullPayload = mainImg;
  if (includePreview) {
    const previewImg = encodeCanvasToRgb565({
      bigEndian,
      backgroundOnly,
      width: 140,
      height: 163
    });
    fullPayload = new Uint8Array(mainImg.length + previewImg.length);
    fullPayload.set(mainImg, 0);
    fullPayload.set(previewImg, mainImg.length);
  }

  const totalLen = fullPayload.length;
  const targetSlot = Number(el.targetFaceSlotSelect.value) || 1;
  const md5Nibbles = computeMd5Nibbles(fullPayload);

  el.pushThemeBtn.disabled = true;
  el.transferProgressWrap.classList.remove("hidden");
  updateTransferProgress(0, "Sending MoYoung V2 start command (0x6E)...");

  try {
    // 1. Start background upload command on 0xFEE2 (4-byte big-endian payload length)
    const startPayload = [
      (totalLen >>> 24) & 0xff,
      (totalLen >>> 16) & 0xff,
      (totalLen >>> 8) & 0xff,
      totalLen & 0xff
    ];
    await sendMoyoungCommand(0x6e, startPayload, `Start Background Upload (${totalLen} bytes)`);
    await new Promise((r) => setTimeout(r, 550));

    // 2. Stream RGB565 image bytes to 0xFEE6 with adaptive MTU step-down
    await streamChunksAdaptive(fee6, fullPayload);
    await new Promise((r) => setTimeout(r, 250));

    // 3. Finish background upload signal on 0xFEE2
    await sendMoyoungCommand(0x6e, [0x00, 0x00, 0x00, 0x00], "Finish Background Upload");
    await new Promise((r) => setTimeout(r, 250));

    // 4. Commit background (0x29)
    await sendMoyoungCommand(0x29, [], "Commit Background");
    await new Promise((r) => setTimeout(r, 180));

    // 5. Update custom watchface clock position, text color & real MD5 nibbles (0x38)
    if (el.applyOverlayLayoutCheck.checked) {
      const posByte = state.theme.timePosition === "bottom" ? 1 : 0;
      const topContent = state.theme.showDate ? 1 : 0;
      const botContent = state.theme.showSteps ? 2 : state.theme.showHr ? 3 : 0;
      const color565 = hexColorToRgb565(state.theme.timeColor);
      const layoutPayload = new Uint8Array(37);
      layoutPayload[0] = posByte;
      layoutPayload[1] = topContent;
      layoutPayload[2] = botContent;
      layoutPayload[3] = (color565 >> 8) & 0xff;
      layoutPayload[4] = color565 & 0xff;
      layoutPayload.set(md5Nibbles, 5);
      await sendMoyoungCommand(0x38, layoutPayload, "Sync Custom Clock Position, Color & MD5");
      await new Promise((r) => setTimeout(r, 180));
    }

    // 6. Switch active watchface to selected custom slot
    await moyoungSwitchWatchFace(targetSlot);

    updateTransferProgress(100, `Uploaded ${totalLen.toLocaleString()} bytes & activated Slot ${targetSlot}!`);
    logBle(`MoYoung V2 theme upload finished (${totalLen.toLocaleString()} bytes -> Slot ${targetSlot}).`, "ok");
  } catch (err) {
    updateTransferProgress(0, `Upload failed: ${err.message}`);
    logBle(`MoYoung V2 upload failed: ${err.message}`, "err");
  } finally {
    el.pushThemeBtn.disabled = false;
  }
}

async function streamChunksAdaptive(charObj, fullPayload) {
  let chunkSize = Math.min(512, Math.max(20, Number(el.chunkSizeInput.value) || 512));
  const fallbackSizes = [512, 240, 180, 120, 20];
  let offset = 0;

  while (offset < fullPayload.length) {
    if (!state.ble.server?.connected) {
      throw new Error("Watch disconnected mid-transfer.");
    }
    const chunk = fullPayload.slice(offset, offset + chunkSize);
    try {
      await writeBytesToCharacteristic(charObj, chunk);
      offset += chunk.length;
      const pct = Math.min(99, Math.round((offset / fullPayload.length) * 100));
      if (offset === fullPayload.length || pct % 2 === 0) {
        updateTransferProgress(pct, `Uploading to watch (${pct}% • ${chunkSize}B/pkt)...`);
      }
      await new Promise((r) => setTimeout(r, chunkSize >= 240 ? 80 : 25));
    } catch (err) {
      const nextSmaller = fallbackSizes.find((s) => s < chunkSize);
      if (nextSmaller) {
        logBle(`Chunk size ${chunkSize}B rejected by BLE adapter (${err.message}); stepping down to ${nextSmaller}B...`, "warn");
        chunkSize = nextSmaller;
        el.chunkSizeInput.value = chunkSize;
      } else {
        throw err;
      }
    }
  }
}

async function streamRawBytesWithProgress(targetChar, fullPayload) {
  const chunkSize = Math.min(512, Math.max(20, Number(el.chunkSizeInput.value) || 20));
  const totalChunks = Math.ceil(fullPayload.length / chunkSize);

  el.pushThemeBtn.disabled = true;
  el.transferProgressWrap.classList.remove("hidden");
  updateTransferProgress(0, `Preparing ${fullPayload.length.toLocaleString()} bytes...`);

  let rxResponses = 0;
  const rxCounter = (evt) => {
    rxResponses += 1;
    logBle(`WATCH REPLY (${evt.target.uuid.slice(0, 8)}) <= [${bytesToHex(evt.target.value)}]`, "rx");
  };
  const tempListeners = [];
  for (const svc of state.ble.services) {
    for (const ch of svc.characteristics) {
      if (ch.properties.includes("NOTIFY") || ch.properties.includes("INDICATE")) {
        try {
          const alreadySub = state.ble.notifySubscriptions.has(ch.key);
          if (!alreadySub) {
            await ch.char.startNotifications();
          }
          ch.char.addEventListener("characteristicvaluechanged", rxCounter);
          tempListeners.push({ ch, fn: rxCounter, startedHere: !alreadySub });
        } catch {
          // Ignore non-subscribable system notify characteristics
        }
      }
    }
  }

  try {
    for (let i = 0; i < totalChunks; i++) {
      if (!state.ble.server?.connected) {
        throw new Error("Watch disconnected mid-transfer.");
      }
      const start = i * chunkSize;
      const chunk = fullPayload.slice(start, start + chunkSize);
      await writeBytesToCharacteristic(targetChar, chunk);

      if (i % 16 === 0 || i === totalChunks - 1) {
        const pct = Math.round(((i + 1) / totalChunks) * 100);
        updateTransferProgress(pct, `Sent chunk ${i + 1} / ${totalChunks}`);
      }
      await new Promise((r) => setTimeout(r, 6));
    }

    await new Promise((r) => setTimeout(r, 350));

    if (rxResponses > 0) {
      updateTransferProgress(100, `Sent ${totalChunks} chunks (${rxResponses} watch replies logged).`);
      logBle(`Finished streaming bytes and received ${rxResponses} watch notification(s).`, "ok");
    } else {
      updateTransferProgress(100, "Raw bytes written, but NO watchface ACK received.");
      logBle("Raw bytes written without a watchface protocol handshake; use MoYoung V2 mode for Pulse 2 Pro.", "warn");
    }
  } catch (err) {
    updateTransferProgress(0, `Transfer failed: ${err.message}`);
    logBle(`Theme transfer failed: ${err.message}`, "err");
  } finally {
    for (const item of tempListeners) {
      item.ch.char.removeEventListener("characteristicvaluechanged", item.fn);
      if (item.startedHere && state.ble.server?.connected) {
        try {
          await item.ch.char.stopNotifications();
        } catch {
          // Ignore cleanup errors
        }
      }
    }
    el.pushThemeBtn.disabled = false;
  }
}

function updateTransferProgress(percent, text) {
  el.transferProgressFill.style.width = `${percent}%`;
  el.transferPercentText.textContent = `${percent}%`;
  el.transferStatusText.textContent = text;
}

function downloadWatchfacePng() {
  const link = document.createElement("a");
  const slug = (state.theme.name || "watchface").toLowerCase().replace(/[^a-z0-9]+/g, "-");
  link.download = `${slug}-240x280.png`;
  link.href = el.watchCanvas.toDataURL("image/png");
  link.click();
  logBle(`Exported ${link.download}`, "ok");
}

function downloadWatchfaceRgb565() {
  const bytes = encodeCanvasToRgb565();
  const blob = new Blob([bytes], { type: "application/octet-stream" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const slug = (state.theme.name || "watchface").toLowerCase().replace(/[^a-z0-9]+/g, "-");
  link.download = `${slug}-240x280-rgb565.bin`;
  link.href = url;
  link.click();
  URL.revokeObjectURL(url);
  logBle(`Exported ${link.download} (${bytes.length.toLocaleString()} bytes)`, "ok");
}

function buildGattProfileObject() {
  return {
    exportedAt: new Date().toISOString(),
    deviceName: state.ble.device?.name || "Unknown",
    protocolDetected: el.infoProtocol.textContent,
    deviceInfo: state.ble.deviceInfo,
    services: state.ble.services.map((s) => ({
      uuid: s.uuid,
      label: KNOWN_UUID_LABELS[s.uuid] || null,
      characteristics: s.characteristics.map((c) => ({
        uuid: c.uuid,
        label: KNOWN_UUID_LABELS[c.uuid] || null,
        properties: c.properties
      }))
    }))
  };
}

async function copyGattSummaryToClipboard() {
  const profile = buildGattProfileObject();
  const text = JSON.stringify(profile, null, 2);
  try {
    await navigator.clipboard.writeText(text);
    logBle("Copied GATT profile summary to clipboard! Paste it in chat to map your watch protocol.", "ok");
  } catch {
    exportGattProfileJson();
    logBle("Clipboard permission unavailable — exported JSON file instead.", "warn");
  }
}

function exportGattProfileJson() {
  const profile = buildGattProfileObject();

  const blob = new Blob([JSON.stringify(profile, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.download = "noisefit-pulse2pro-gatt-profile.json";
  link.href = url;
  link.click();
  URL.revokeObjectURL(url);
  logBle("Exported GATT profile JSON.", "ok");
}

/* -------------------------------------------------------------------------- */
/* Spotify PKCE Auth, Web Playback SDK & Watch Music Bridge                   */
/* -------------------------------------------------------------------------- */

function updateSpotifyOriginNotice() {
  const isLoopbackIp = window.location.hostname === "127.0.0.1";
  el.spotifyOriginBanner.classList.toggle("hidden", isLoopbackIp);
}

function encodeTextTruncatedUtf8(str, maxBytes = 40) {
  const bytes = new TextEncoder().encode(str || "");
  return bytes.length > maxBytes ? bytes.slice(0, maxBytes) : bytes;
}

async function syncTrackToWatch(trackName, artistName, isPlaying, volumeFrac = 0.75) {
  if (!state.ble.connected || !findCharByShortUuid("fee2")) return;
  if (!el.watchMusicBridgeCheck.checked) return;

  try {
    const artistBytes = encodeTextTruncatedUtf8(artistName || "Spotify", 38);
    const artistPayload = new Uint8Array(1 + artistBytes.length);
    artistPayload[0] = 0x01;
    artistPayload.set(artistBytes, 1);
    await sendMoyoungCommand(0x44, artistPayload, `Music Artist: ${artistName}`);

    const trackBytes = encodeTextTruncatedUtf8(trackName || "Playing", 38);
    const trackPayload = new Uint8Array(1 + trackBytes.length);
    trackPayload[0] = 0x00;
    trackPayload.set(trackBytes, 1);
    await sendMoyoungCommand(0x44, trackPayload, `Music Track: ${trackName}`);

    await sendMoyoungCommand(0x7b, [isPlaying ? 0x01 : 0x00], isPlaying ? "Music State: Playing" : "Music State: Paused");
    await sendMoyoungCommand(0x67, [12, Math.round(16 * Math.min(1, Math.max(0, volumeFrac)))], "Music Volume");
  } catch (err) {
    logBle(`Watch music sync error: ${err.message}`, "warn");
  }
}

async function handleWatchMusicOperation(opCode) {
  if (!el.watchMusicBridgeCheck.checked) return;

  // 1. If Spotify SDK player is active, control Spotify
  const spPlayer = state.spotify.player;
  if (spPlayer) {
    try {
      if (opCode === 0) await spPlayer.togglePlay();
      else if (opCode === 1) await spPlayer.previousTrack();
      else if (opCode === 2) await spPlayer.nextTrack();
      else if (opCode === 4) {
        state.spotify.volume = Math.min(1, state.spotify.volume + 0.1);
        el.spVolumeSlider.value = Math.round(state.spotify.volume * 100);
        await spPlayer.setVolume(state.spotify.volume);
      } else if (opCode === 5) {
        state.spotify.volume = Math.max(0, state.spotify.volume - 0.1);
        el.spVolumeSlider.value = Math.round(state.spotify.volume * 100);
        await spPlayer.setVolume(state.spotify.volume);
      } else if (opCode === 6) await spPlayer.resume();
      else if (opCode === 7) await spPlayer.pause();
      logBle(`Watch controlled Spotify (op ${opCode}).`, "ok");
      return;
    } catch (err) {
      logBle(`Spotify wrist control error: ${err.message}`, "err");
    }
  }

  // 2. Otherwise control the Instant Music Player (<audio>)
  const audio = el.mainAudioPlayer;
  if (state.music.playlist.length === 0) {
    logBle(`Watch pressed music control (${opCode}) — pick a song in 'Music & Spotify' first.`, "info");
    return;
  }

  if (opCode === 0) toggleSimplePlayPause();
  else if (opCode === 1) playPrevSimpleTrack();
  else if (opCode === 2) playNextSimpleTrack();
  else if (opCode === 4) {
    state.music.volume = Math.min(1, state.music.volume + 0.1);
    audio.volume = state.music.volume;
    el.simpleVolumeSlider.value = Math.round(state.music.volume * 100);
  } else if (opCode === 5) {
    state.music.volume = Math.max(0, state.music.volume - 0.1);
    audio.volume = state.music.volume;
    el.simpleVolumeSlider.value = Math.round(state.music.volume * 100);
  } else if (opCode === 6) {
    audio.play().catch(() => {});
  } else if (opCode === 7) {
    audio.pause();
  }
  logBle(`Watch controlled Music Player (op ${opCode}).`, "ok");
}

/* -------------------------------------------------------------------------- */
/* Simple Zero-Login Music Player (Online Search + Local MP3 + Watch Sync)    */
/* -------------------------------------------------------------------------- */

function formatSeconds(sec) {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

async function searchQuickMusic(rawQuery) {
  const query = (rawQuery ?? el.quickMusicSearchInput.value).trim();
  if (!query) return;
  el.quickMusicSearchInput.value = query;
  el.quickMusicList.innerHTML = `<p class="empty-state">Searching songs for &ldquo;${escapeHtml(query)}&rdquo;...</p>`;

  const tracks = [];

  // 1. Audius API (full-length free streaming, CORS-enabled, no login)
  try {
    const res = await fetch(
      `https://api.audius.co/v1/tracks/search?query=${encodeURIComponent(query)}&app_name=NoiseWatch&limit=12`
    );
    if (res.ok) {
      const json = await res.json();
      for (const item of json?.data || []) {
        if (!item?.id) continue;
        tracks.push({
          title: item.title || "Untitled",
          artist: item.user?.name || "Artist",
          art: item.artwork?.["150x150"] || item.artwork?.["480x480"] || "",
          src: `https://api.audius.co/v1/tracks/${encodeURIComponent(item.id)}/stream?app_name=NoiseWatch`,
          badge: "Full Song"
        });
      }
    }
  } catch {
    // Fallback below
  }

  // 2. Fallback to iTunes Search API if Audius returned nothing
  if (tracks.length === 0) {
    try {
      const res = await fetch(
        `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&limit=12`
      );
      if (res.ok) {
        const json = await res.json();
        for (const item of json?.results || []) {
          if (!item?.previewUrl) continue;
          tracks.push({
            title: item.trackName || "Untitled",
            artist: item.artistName || "Artist",
            art: item.artworkUrl100 || "",
            src: item.previewUrl,
            badge: "30s Preview"
          });
        }
      }
    } catch {
      // Handled below
    }
  }

  if (tracks.length === 0) {
    el.quickMusicList.innerHTML = `<p class="empty-state">No online songs found for &ldquo;${escapeHtml(query)}&rdquo;. Try another keyword or add MP3 files.</p>`;
    return;
  }

  state.music.playlist = tracks;
  state.music.currentIndex = -1;
  renderSimplePlaylist();
}

function handleLocalAudioFiles(fileList) {
  const files = Array.from(fileList || []);
  if (files.length === 0) return;

  const added = files.map((file) => ({
    title: file.name.replace(/\.[^.]+$/, ""),
    artist: "Local Audio",
    art: "",
    src: URL.createObjectURL(file),
    badge: "Local"
  }));

  state.music.playlist = added;
  renderSimplePlaylist();
  playSimpleTrackAt(0);
}

function renderSimplePlaylist() {
  el.quickMusicList.innerHTML = "";
  if (state.music.playlist.length === 0) {
    el.quickMusicList.innerHTML = `<p class="empty-state">Click a mood button above, search any song, or click <strong>+ Add MP3 Files</strong> to play right away.</p>`;
    return;
  }

  state.music.playlist.forEach((track, idx) => {
    const row = document.createElement("div");
    row.className = "spotify-item" + (idx === state.music.currentIndex ? " playing" : "");
    row.innerHTML = `
      <div class="spotify-item-left">
        ${track.art ? `<img class="spotify-item-img" src="${escapeHtml(track.art)}" alt="" />` : ""}
        <div class="spotify-item-text">
          <div class="spotify-item-title">${escapeHtml(track.title)}</div>
          <div class="spotify-item-sub">${escapeHtml(track.artist)} &bull; ${escapeHtml(track.badge)}</div>
        </div>
      </div>
      <button class="btn btn-spotify btn-sm">${idx === state.music.currentIndex ? "Playing" : "Play"}</button>
    `;
    row.querySelector("button").addEventListener("click", () => playSimpleTrackAt(idx));
    el.quickMusicList.appendChild(row);
  });
}

async function playSimpleTrackAt(index) {
  if (index < 0 || index >= state.music.playlist.length) return;
  const track = state.music.playlist[index];
  state.music.currentIndex = index;

  el.simpleTrackTitle.textContent = track.title;
  el.simpleTrackArtist.textContent = track.artist;
  if (track.art) {
    el.localAlbumArt.src = track.art;
  }

  el.mainAudioPlayer.src = track.src;
  el.mainAudioPlayer.volume = state.music.volume;
  renderSimplePlaylist();

  try {
    await el.mainAudioPlayer.play();
    syncTrackToWatch(track.title, track.artist, true, state.music.volume);
  } catch (err) {
    logBle(`Audio play failed: ${err.message}`, "err");
  }
}

function toggleSimplePlayPause() {
  const audio = el.mainAudioPlayer;
  if (!audio.src) {
    if (state.music.playlist.length > 0) playSimpleTrackAt(0);
    return;
  }
  if (audio.paused) {
    audio.play().catch(() => {});
  } else {
    audio.pause();
  }
}

function playNextSimpleTrack() {
  if (state.music.playlist.length === 0) return;
  const next = (state.music.currentIndex + 1) % state.music.playlist.length;
  playSimpleTrackAt(next);
}

function playPrevSimpleTrack() {
  if (state.music.playlist.length === 0) return;
  const prev = (state.music.currentIndex - 1 + state.music.playlist.length) % state.music.playlist.length;
  playSimpleTrackAt(prev);
}

function randomCodeVerifier(length = 64) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~";
  const random = new Uint8Array(length);
  crypto.getRandomValues(random);
  return Array.from(random, (v) => chars[v % chars.length]).join("");
}

async function generateCodeChallenge(verifier) {
  const data = new TextEncoder().encode(verifier);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return btoa(String.fromCharCode(...new Uint8Array(digest)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

async function startSpotifyLogin() {
  if (window.location.hostname !== "127.0.0.1") {
    logBle("Redirecting to http://127.0.0.1:8080/ first (required by Spotify OAuth)...", "warn");
    window.location.href = `http://127.0.0.1:${window.location.port || 8080}/`;
    return;
  }

  const clientId = el.spotifyClientIdInput.value.trim();
  if (!clientId) {
    logBle("Enter your Spotify Client ID from developer.spotify.com/dashboard first.", "warn");
    return;
  }
  localStorage.setItem(SPOTIFY_CLIENT_ID_KEY, clientId);

  const verifier = randomCodeVerifier();
  localStorage.setItem(SPOTIFY_VERIFIER_KEY, verifier);
  const challenge = await generateCodeChallenge(verifier);

  const params = new URLSearchParams({
    client_id: clientId,
    response_type: "code",
    redirect_uri: SPOTIFY_REDIRECT_URI,
    code_challenge_method: "S256",
    code_challenge: challenge,
    scope: SPOTIFY_SCOPES
  });

  window.location.href = `https://accounts.spotify.com/authorize?${params.toString()}`;
}

async function handleSpotifyCallbackOrSession() {
  const savedClientId = localStorage.getItem(SPOTIFY_CLIENT_ID_KEY) || "";
  el.spotifyClientIdInput.value = savedClientId;

  const url = new URL(window.location.href);
  const code = url.searchParams.get("code");
  const authError = url.searchParams.get("error");

  if (authError) {
    logBle(`Spotify auth error: ${authError}`, "err");
    url.searchParams.delete("error");
    window.history.replaceState({}, document.title, url.pathname);
    return;
  }

  if (code && savedClientId) {
    const verifier = localStorage.getItem(SPOTIFY_VERIFIER_KEY);
    url.searchParams.delete("code");
    url.searchParams.delete("state");
    window.history.replaceState({}, document.title, url.pathname);

    if (verifier) {
      await exchangeSpotifyCodeForToken(savedClientId, code, verifier);
      switchTab("spotify");
      return;
    }
  }

  const rawToken = localStorage.getItem(SPOTIFY_TOKEN_KEY);
  if (rawToken) {
    try {
      const parsed = JSON.parse(rawToken);
      state.spotify.accessToken = parsed.accessToken;
      state.spotify.refreshToken = parsed.refreshToken;
      state.spotify.expiresAt = parsed.expiresAt || 0;
      if (await ensureValidSpotifyToken()) {
        onSpotifyAuthenticated();
      }
    } catch {
      localStorage.removeItem(SPOTIFY_TOKEN_KEY);
    }
  }
}

async function exchangeSpotifyCodeForToken(clientId, code, verifier) {
  try {
    const res = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        grant_type: "authorization_code",
        code,
        redirect_uri: SPOTIFY_REDIRECT_URI,
        code_verifier: verifier
      })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error_description || data.error || "Token exchange failed");
    saveSpotifyTokenPayload(data);
    onSpotifyAuthenticated();
    logBle("Signed in to Spotify! Initializing Web Playback SDK...", "ok");
  } catch (err) {
    logBle(`Spotify sign-in failed: ${err.message}`, "err");
  }
}

function saveSpotifyTokenPayload(data) {
  state.spotify.accessToken = data.access_token;
  if (data.refresh_token) state.spotify.refreshToken = data.refresh_token;
  state.spotify.expiresAt = Date.now() + (data.expires_in || 3600) * 1000 - 60000;
  localStorage.setItem(
    SPOTIFY_TOKEN_KEY,
    JSON.stringify({
      accessToken: state.spotify.accessToken,
      refreshToken: state.spotify.refreshToken,
      expiresAt: state.spotify.expiresAt
    })
  );
}

async function ensureValidSpotifyToken() {
  if (!state.spotify.accessToken) return false;
  if (Date.now() < state.spotify.expiresAt) return true;

  const clientId = localStorage.getItem(SPOTIFY_CLIENT_ID_KEY);
  if (!state.spotify.refreshToken || !clientId) {
    spotifyLogout();
    return false;
  }

  try {
    const res = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        grant_type: "refresh_token",
        refresh_token: state.spotify.refreshToken
      })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error_description || "Refresh failed");
    saveSpotifyTokenPayload(data);
    return true;
  } catch {
    spotifyLogout();
    return false;
  }
}

function spotifyLogout() {
  if (state.spotify.player) {
    state.spotify.player.disconnect();
    state.spotify.player = null;
  }
  state.spotify.accessToken = null;
  state.spotify.refreshToken = null;
  state.spotify.deviceId = null;
  localStorage.removeItem(SPOTIFY_TOKEN_KEY);

  el.spotifyStatusBadge.textContent = "Not signed in";
  el.spotifyStatusBadge.className = "pill pill-neutral";
  el.spotifyConnectBtn.classList.remove("hidden");
  el.spotifyDisconnectBtn.classList.add("hidden");
  el.spotifyPlayerCard.classList.add("hidden");
}

function onSpotifyAuthenticated() {
  el.spotifyStatusBadge.textContent = "Spotify Connected";
  el.spotifyStatusBadge.className = "pill pill-ok";
  el.spotifyConnectBtn.classList.add("hidden");
  el.spotifyDisconnectBtn.classList.remove("hidden");
  el.spotifyPlayerCard.classList.remove("hidden");
  loadSpotifyWebPlaybackSdk();
}

function loadSpotifyWebPlaybackSdk() {
  if (state.spotify.player) return;

  window.onSpotifyWebPlaybackSDKReady = () => {
    const player = new window.Spotify.Player({
      name: "NoiseFit Pulse 2 Pro Web",
      getOAuthToken: async (cb) => {
        await ensureValidSpotifyToken();
        cb(state.spotify.accessToken);
      },
      volume: state.spotify.volume
    });

    player.addListener("ready", ({ device_id }) => {
      state.spotify.deviceId = device_id;
      el.spotifyDeviceStateText.textContent = "Player Ready (Audio in Browser)";
      logBle(`Spotify Web Player ready (device ${device_id.slice(0, 8)}...).`, "ok");
    });

    player.addListener("not_ready", () => {
      el.spotifyDeviceStateText.textContent = "Player offline";
    });

    player.addListener("initialization_error", ({ message }) => {
      el.spotifyDeviceStateText.textContent = `Init error: ${message}`;
    });

    player.addListener("authentication_error", ({ message }) => {
      el.spotifyDeviceStateText.textContent = `Auth error: ${message}`;
    });

    player.addListener("account_error", ({ message }) => {
      el.spotifyDeviceStateText.textContent = "Spotify Premium required for Web Playback SDK (use Quick Embed below for Free)";
      logBle(`Spotify account notice: ${message}`, "warn");
    });

    player.addListener("player_state_changed", (ps) => {
      if (!ps) return;
      const track = ps.track_window?.current_track;
      const isPlaying = !ps.paused;
      state.spotify.isPlaying = isPlaying;

      el.spPlayPauseBtn.textContent = isPlaying ? "⏸ Pause" : "▶ Play";

      if (track) {
        const title = track.name || "Unknown Track";
        const artist = (track.artists || []).map((a) => a.name).join(", ");
        const artUrl = track.album?.images?.[0]?.url;
        if (artUrl) el.spotifyAlbumArt.src = artUrl;
        el.spotifyTrackTitle.textContent = title;
        el.spotifyTrackArtist.textContent = artist;

        const changed = title !== state.spotify.currentTrack || artist !== state.spotify.currentArtist;
        state.spotify.currentTrack = title;
        state.spotify.currentArtist = artist;
        if (changed) {
          syncTrackToWatch(title, artist, isPlaying, state.spotify.volume);
        } else {
          sendMoyoungCommand(0x7b, [isPlaying ? 0x01 : 0x00]).catch(() => {});
        }
      }
    });

    player.connect();
    state.spotify.player = player;
  };

  if (window.Spotify?.Player) {
    window.onSpotifyWebPlaybackSDKReady();
    return;
  }

  if (!document.getElementById("spotifySdkScript")) {
    const script = document.createElement("script");
    script.id = "spotifySdkScript";
    script.src = "https://sdk.scdn.co/spotify-player.js";
    script.async = true;
    document.body.appendChild(script);
  }
}

async function spotifyApiFetch(endpoint, options = {}) {
  if (!(await ensureValidSpotifyToken())) {
    throw new Error("Please connect your Spotify account first.");
  }
  const res = await fetch(`https://api.spotify.com/v1${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${state.spotify.accessToken}`,
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });
  if (res.status === 204) return null;
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || `Spotify API ${res.status}`);
  return data;
}

async function searchSpotifyTracks() {
  const q = el.spotifySearchInput.value.trim();
  if (!q) return;
  try {
    const data = await spotifyApiFetch(`/search?type=track&limit=12&q=${encodeURIComponent(q)}`);
    renderSpotifySearchItems(data?.tracks?.items || [], "track");
  } catch (err) {
    logBle(`Spotify search error: ${err.message}`, "err");
  }
}

async function loadUserSpotifyPlaylists() {
  try {
    const data = await spotifyApiFetch("/me/playlists?limit=15");
    renderSpotifySearchItems(data?.items || [], "playlist");
  } catch (err) {
    logBle(`Could not load playlists: ${err.message}`, "err");
  }
}

function renderSpotifySearchItems(items, kind) {
  el.spotifyResultsList.innerHTML = "";
  if (items.length === 0) {
    el.spotifyResultsList.innerHTML = `<p class="empty-state">No Spotify ${kind}s found.</p>`;
    return;
  }

  for (const item of items) {
    const row = document.createElement("div");
    row.className = "spotify-item";

    const imgUrl =
      kind === "track"
        ? item.album?.images?.[2]?.url || item.album?.images?.[0]?.url || ""
        : item.images?.[0]?.url || "";
    const title = item.name || "Untitled";
    const sub =
      kind === "track"
        ? (item.artists || []).map((a) => a.name).join(", ")
        : `${item.tracks?.total ?? 0} tracks`;

    row.innerHTML = `
      <div class="spotify-item-left">
        ${imgUrl ? `<img class="spotify-item-img" src="${escapeHtml(imgUrl)}" alt="" />` : ""}
        <div class="spotify-item-text">
          <div class="spotify-item-title">${escapeHtml(title)}</div>
          <div class="spotify-item-sub">${escapeHtml(sub)}</div>
        </div>
      </div>
      <button class="btn btn-spotify btn-sm">Play</button>
    `;

    row.querySelector("button").addEventListener("click", () => {
      playSpotifyItem(item.uri, kind === "track", title, sub);
    });
    el.spotifyResultsList.appendChild(row);
  }
}

async function playSpotifyItem(uri, isTrack, title, artist) {
  try {
    if (!state.spotify.deviceId) {
      throw new Error("Web player device not ready yet (requires Spotify Premium). Use Quick Embed below if Free.");
    }
    const body = isTrack ? { uris: [uri] } : { context_uri: uri };
    await spotifyApiFetch(`/me/player/play?device_id=${encodeURIComponent(state.spotify.deviceId)}`, {
      method: "PUT",
      body: JSON.stringify(body)
    });
    syncTrackToWatch(title, artist, true, state.spotify.volume);
    logBle(`Playing on Spotify: ${title}`, "ok");
  } catch (err) {
    logBle(`Spotify play failed: ${err.message}`, "err");
  }
}

function loadSpotifyEmbedFromInput(rawInput) {
  const input = (rawInput || "").trim();
  if (!input) return;

  let embedPath = "";
  const urlMatch = input.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(track|album|playlist|episode|show)\/([A-Za-z0-9]+)/i);
  const uriMatch = input.match(/spotify:(track|album|playlist|episode|show):([A-Za-z0-9]+)/i);
  const shortMatch = input.match(/^(track|album|playlist|episode|show)\/([A-Za-z0-9]+)$/i);

  if (urlMatch) embedPath = `${urlMatch[1].toLowerCase()}/${urlMatch[2]}`;
  else if (uriMatch) embedPath = `${uriMatch[1].toLowerCase()}/${uriMatch[2]}`;
  else if (shortMatch) embedPath = `${shortMatch[1].toLowerCase()}/${shortMatch[2]}`;

  if (!embedPath) {
    logBle("Paste a valid Spotify URL (e.g. https://open.spotify.com/track/...) or playlist URI.", "warn");
    return;
  }

  el.spotifyEmbedFrame.src = `https://open.spotify.com/embed/${embedPath}?utm_source=generator&theme=0`;
  logBle(`Loaded Spotify Embed: ${embedPath}`, "ok");
}

/* -------------------------------------------------------------------------- */
/* Navigation & Initialization                                                */
/* -------------------------------------------------------------------------- */

function switchTab(tabName) {
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    const active = btn.dataset.tab === tabName;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", String(active));
  });
  document.querySelectorAll(".tab-pane").forEach((pane) => {
    pane.classList.toggle("active", pane.id === `tab-${tabName}`);
  });
}

function init() {
  // Tabs
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  // Restore saved custom UUIDs and themes
  el.customUuidsInput.value = localStorage.getItem(CUSTOM_UUIDS_KEY) || "";
  loadSavedThemes();
  renderThemeGrids();
  syncControlsFromTheme();
  bindThemeControls();
  renderWatchFace();

  // Live clock ticker
  setInterval(() => {
    if (state.liveClock) renderWatchFace();
  }, 1000);

  // BLE actions
  el.headerConnectBtn.addEventListener("click", () => {
    if (state.ble.connected) disconnectWatch();
    else connectWatch();
  });
  el.connectWatchBtn.addEventListener("click", connectWatch);
  el.disconnectWatchBtn.addEventListener("click", disconnectWatch);
  el.refreshStatsBtn.addEventListener("click", readStandardDeviceTelemetry);

  el.packetModeSelect.addEventListener("change", () => {
    el.customPreambleField.classList.toggle("hidden", el.packetModeSelect.value !== "custom-prefix");
  });

  el.pushThemeBtn.addEventListener("click", pushThemeToWatch);
  el.headerSoundBtn.addEventListener("click", moyoungFindWatch);
  el.findWatchBtn.addEventListener("click", moyoungFindWatch);
  el.syncTimeBtn.addEventListener("click", moyoungSyncTime);
  el.queryFaceBtn.addEventListener("click", moyoungQueryActiveFace);
  el.queryLayoutBtn.addEventListener("click", moyoungQueryLayout);
  el.triggerHrBtn.addEventListener("click", moyoungTriggerHeartRate);
  el.faceSlotButtons.querySelectorAll(".face-slot-btn").forEach((btn) => {
    btn.addEventListener("click", () => moyoungSwitchWatchFace(Number(btn.dataset.slot)));
  });
  el.downloadPngBtn.addEventListener("click", downloadWatchfacePng);
  el.downloadRgb565Btn.addEventListener("click", downloadWatchfaceRgb565);
  el.copyGattBtn.addEventListener("click", copyGattSummaryToClipboard);
  el.exportGattBtn.addEventListener("click", exportGattProfileJson);

  el.sendHexBtn.addEventListener("click", async () => {
    const ch = state.ble.characteristicsByKey.get(el.consoleCharSelect.value);
    if (!ch) return;
    try {
      const bytes = parseHexString(el.consoleHexInput.value);
      if (bytes.length === 0) return;
      await writeBytesToCharacteristic(ch, bytes);
      logBle(`TX ${ch.uuid} => [${bytesToHex(bytes)}]`, "ok");
    } catch (err) {
      logBle(`TX error: ${err.message}`, "err");
    }
  });

  el.clearLogBtn.addEventListener("click", () => {
    el.bleLogConsole.innerHTML = "";
    state.logCount = 0;
    el.logCountLabel.textContent = "0 events";
  });

  el.copyLogBtn.addEventListener("click", async () => {
    const text = el.bleLogConsole.innerText.trim();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      logBle("Copied BLE activity log to clipboard.", "ok");
    } catch {
      logBle("Could not copy automatically — select text inside the log box.", "warn");
    }
  });

  // Simple Instant Music Player events
  el.quickMusicSearchBtn.addEventListener("click", () => searchQuickMusic());
  el.quickMusicSearchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") searchQuickMusic();
  });
  document.querySelectorAll(".quick-mood-btn").forEach((btn) => {
    btn.addEventListener("click", () => searchQuickMusic(btn.dataset.query));
  });
  el.localAudioFilesInput.addEventListener("change", (e) => handleLocalAudioFiles(e.target.files));
  el.simplePlayPauseBtn.addEventListener("click", toggleSimplePlayPause);
  el.simplePrevBtn.addEventListener("click", playPrevSimpleTrack);
  el.simpleNextBtn.addEventListener("click", playNextSimpleTrack);
  el.simpleVolumeSlider.addEventListener("input", () => {
    const v = Number(el.simpleVolumeSlider.value) / 100;
    state.music.volume = v;
    el.mainAudioPlayer.volume = v;
  });
  el.audioSeekBar.addEventListener("input", () => {
    if (el.mainAudioPlayer.duration) {
      el.mainAudioPlayer.currentTime = (Number(el.audioSeekBar.value) / 100) * el.mainAudioPlayer.duration;
    }
  });
  el.mainAudioPlayer.addEventListener("play", () => {
    el.simplePlayPauseBtn.textContent = "⏸ Pause";
    const track = state.music.playlist[state.music.currentIndex];
    if (track) syncTrackToWatch(track.title, track.artist, true, state.music.volume);
  });
  el.mainAudioPlayer.addEventListener("pause", () => {
    el.simplePlayPauseBtn.textContent = "▶ Play";
    sendMoyoungCommand(0x7b, [0x00]).catch(() => {});
  });
  el.mainAudioPlayer.addEventListener("timeupdate", () => {
    const dur = el.mainAudioPlayer.duration || 0;
    const cur = el.mainAudioPlayer.currentTime || 0;
    el.audioCurrentTime.textContent = formatSeconds(cur);
    el.audioTotalTime.textContent = formatSeconds(dur);
    if (dur > 0) el.audioSeekBar.value = Math.round((cur / dur) * 100);
  });
  el.mainAudioPlayer.addEventListener("ended", playNextSimpleTrack);

  // Spotify Hub events
  updateSpotifyOriginNotice();
  el.switchTo127Btn.addEventListener("click", () => {
    window.location.href = `http://127.0.0.1:${window.location.port || 8080}/`;
  });
  el.spotifyConnectBtn.addEventListener("click", startSpotifyLogin);
  el.spotifyDisconnectBtn.addEventListener("click", spotifyLogout);
  el.spPrevBtn.addEventListener("click", () => state.spotify.player?.previousTrack());
  el.spPlayPauseBtn.addEventListener("click", () => state.spotify.player?.togglePlay());
  el.spNextBtn.addEventListener("click", () => state.spotify.player?.nextTrack());
  el.spVolumeSlider.addEventListener("input", () => {
    const vol = Number(el.spVolumeSlider.value) / 100;
    state.spotify.volume = vol;
    state.spotify.player?.setVolume(vol);
  });
  el.spotifySearchBtn.addEventListener("click", searchSpotifyTracks);
  el.spotifySearchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") searchSpotifyTracks();
  });
  el.spotifyLoadPlaylistsBtn.addEventListener("click", loadUserSpotifyPlaylists);
  el.loadSpotifyEmbedBtn.addEventListener("click", () => {
    loadSpotifyEmbedFromInput(el.spotifyEmbedUrlInput.value);
  });
  document.querySelectorAll(".embed-preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => loadSpotifyEmbedFromInput(btn.dataset.uri));
  });

  handleSpotifyCallbackOrSession();
  checkWebBluetoothSupport();
  logBle("NoiseFit Pulse 2 Pro Web Studio initialized.", "info");
}

init();
