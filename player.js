/**
 * PurePlay — Ad-Free Online Music Player (Latest & Old Songs)
 * Streams full-length songs via public CORS-enabled catalog APIs with zero ads,
 * zero login, quality selection (320/160/96 kbps), shuffle/repeat, and local MP3s.
 */

const SAAVN_MIRRORS = [
  "https://saavn-api-tau.vercel.app/api",
  "https://saavn.sumit.co/api"
];
let preferredMirrorIdx = 0;
const LIKED_STORAGE_KEY = "pureplay_liked_songs_v1";
const PLAYLISTS_STORAGE_KEY = "jd_player_playlists_v1";
const RECENT_SEARCHES_KEY = "jd_player_recent_searches_v1";
const DISMISSED_SEARCHES_KEY = "jd_player_dismissed_searches_v1";
const PLAYBACK_STORAGE_KEY = "jd_player_playback_v1";
const THEME_STORAGE_KEY = "jd_player_theme_v3";
const UPDATE_ACK_KEY = "jd_player_ack_update_v1";
const SHELL_SIG_KEY = "jd_player_shell_sig_v1";
const OFFLINE_DB_NAME = "jd_player_offline_db";
const OFFLINE_STORE = "songs";

const SVG_PLAY = `<svg class="sf-ico sf-ico-fill" viewBox="0 0 24 24" aria-hidden="true"><polygon points="7,4 20,12 7,20"/></svg>`;
const SVG_PAUSE = `<svg class="sf-ico sf-ico-fill" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="4" width="4.5" height="16" rx="1.5"/><rect x="13.5" y="4" width="4.5" height="16" rx="1.5"/></svg>`;
const SVG_HEART = `<svg class="sf-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z"/></svg>`;
const SVG_PLUS = `<svg class="sf-ico-xs" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>`;
const SVG_CHECK = `<svg class="sf-ico-xs" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5 9.5-9.5"/></svg>`;
const SVG_DOWNLOAD = `<svg class="sf-ico-xs" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14"/></svg>`;
const SVG_CLOSE = `<svg class="sf-ico-xs" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>`;
const SVG_NOTE = `<svg class="sf-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>`;
const SVG_SEARCH = `<svg class="sf-ico-xs" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>`;
const SVG_SPEAKER = `<svg class="sf-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>`;
const SVG_MUTED = `<svg class="sf-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="m16 9 5 6m0-6-5 6"/></svg>`;
const SVG_REPEAT = `<svg class="sf-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m17 2 4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="m7 22-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/></svg>`;
const SVG_REPEAT_ONE = `<svg class="sf-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m17 2 4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="m7 22-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/><path d="M12 9.5v5"/></svg>`;
const SVG_PLAY_NEXT = `<svg class="sf-ico-xs" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h12M4 12h9M4 18h9"/><polygon points="16,13 21,16.5 16,20" fill="currentColor" stroke="none"/></svg>`;
const SVG_EXPORT_FILE = `<svg class="sf-ico-xs" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v11m0 0-4-4m4 4 4-4M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/></svg>`;

const POPULAR_SEARCH_TERMS = [
  "Arijit Singh",
  "Kishore Kumar",
  "Mohammed Rafi",
  "Lata Mangeshkar",
  "Kumar Sanu",
  "Udit Narayan",
  "Alka Yagnik",
  "Sonu Nigam",
  "KK hits",
  "Atif Aslam",
  "Shreya Ghoshal",
  "Diljit Dosanjh",
  "Karan Aujla",
  "AP Dhillon",
  "Latest Hindi 2026",
  "New Punjabi 2026",
  "90s Bollywood Romantic",
  "2000s Hindi Hits",
  "80s Retro Hits",
  "The Weeknd",
  "Taylor Swift",
  "Lo-Fi Chill Beats"
];

const COLLECTIONS = {
  discover: {
    tag: "UNLIMITED 2026 HINDI",
    title: "Unlimited 2026 Hindi Songs",
    subtitle: "Endless stream of 2026 Hindi releases and Bollywood hits — keep scrolling for more.",
    queries: [
      "latest hindi songs 2026",
      "new bollywood songs 2026",
      "hindi trending hits 2026",
      "bollywood superhit hindi songs",
      "arijit singh 2026 hindi",
      "pritam hindi songs 2026",
      "shreya ghoshal hindi songs 2026",
      "vishal mishra hindi 2026",
      "sachet parampara 2026 hindi",
      "jubin nautiyal hindi 2026",
      "sachin jigar bollywood 2026",
      "bollywood romantic 2026",
      "tanishk bagchi hindi 2026",
      "amit trivedi hindi 2026",
      "sonu nigam hindi 2026",
      "bollywood dance hits 2026"
    ],
    playlistQuery: "latest hindi hits 2026"
  },
  "latest-hindi": {
    tag: "LATEST HITS",
    title: "Latest Hindi 2026",
    subtitle: "Newest trending Bollywood & Hindi chartbusters.",
    queries: ["latest hindi songs 2026", "arijit singh new songs 2026", "latest hindi hits 2025"],
    playlistQuery: "latest hindi 2026"
  },
  "latest-punjabi": {
    tag: "LATEST HITS",
    title: "Trending Punjabi 2026",
    subtitle: "Latest Punjabi bangers — Diljit, Karan Aujla, AP Dhillon & more.",
    queries: ["latest punjabi hits 2026", "karan aujla diljit new songs"],
    playlistQuery: "punjabi hits 2026"
  },
  "latest-english": {
    tag: "LATEST HITS",
    title: "Latest English Pop 2026",
    subtitle: "Global English chart-toppers and viral hits.",
    queries: ["english top hits 2026", "the weeknd taylor swift hits"],
    playlistQuery: "english hits 2026"
  },
  "mood-romantic": {
    tag: "HINDI MOOD MIX",
    title: "Romantic Hindi Mix",
    subtitle: "Soulful Hindi love songs & 2026 romantic hits.",
    queries: ["bollywood romantic hits 2026", "arijit singh romantic hindi songs", "hindi love songs"],
    playlistQuery: "romantic hindi"
  },
  "mood-chill": {
    tag: "HINDI MOOD MIX",
    title: "Late Night Hindi Chill",
    subtitle: "Acoustic, lo-fi & soothing late-night Hindi vibes.",
    queries: ["lofi hindi chill songs", "slowed reverb bollywood hindi", "unplugged hindi songs"],
    playlistQuery: "hindi lofi chill"
  },
  "mood-workout": {
    tag: "HINDI MOOD MIX",
    title: "Workout & Gym Hindi",
    subtitle: "High-energy Bollywood pump-up & training beats.",
    queries: ["bollywood workout gym hindi songs", "energetic hindi dance hits 2026", "motivation hindi songs"],
    playlistQuery: "bollywood workout"
  },
  "mood-roadtrip": {
    tag: "HINDI MOOD MIX",
    title: "Road Trip Hindi",
    subtitle: "Feel-good Bollywood highway anthems for every drive.",
    queries: ["hindi road trip travel songs", "feel good bollywood hindi songs", "bollywood highway hits"],
    playlistQuery: "hindi travel"
  },
  "mood-party": {
    tag: "HINDI MOOD MIX",
    title: "Party Bollywood",
    subtitle: "Club bangers & 2026 Hindi dance floor hits.",
    queries: ["hindi party hits 2026", "bollywood dj dance songs", "latest bollywood club hits"],
    playlistQuery: "bollywood party"
  },
  "mood-sufi": {
    tag: "HINDI MOOD MIX",
    title: "Sufi & Soulful Hindi",
    subtitle: "Spiritual, qawwali & timeless soulful Hindi melodies.",
    queries: ["hindi sufi soulful songs", "rahat fateh ali khan sufi hindi", "qawwali bollywood hits"],
    playlistQuery: "sufi hindi"
  },
  "old-90s": {
    tag: "CLASSIC OLDIES",
    title: "90s Bollywood Gold",
    subtitle: "Kumar Sanu, Udit Narayan, Alka Yagnik & 90s romance classics.",
    queries: ["90s bollywood romantic hits", "kumar sanu udit narayan"],
    playlistQuery: "90s hindi"
  },
  "old-kishore": {
    tag: "CLASSIC OLDIES",
    title: "Kishore Kumar & Mohammed Rafi",
    subtitle: "Evergreen 60s, 70s & 80s golden era masterpieces.",
    queries: ["kishore kumar evergreen hits", "mohammed rafi old classics"],
    playlistQuery: "kishore kumar"
  },
  "old-lata": {
    tag: "CLASSIC OLDIES",
    title: "Lata Mangeshkar & Asha Bhosle",
    subtitle: "Timeless melodies from the legends of Indian music.",
    queries: ["lata mangeshkar classics", "asha bhosle hits"],
    playlistQuery: "lata mangeshkar"
  },
  "old-2000s": {
    tag: "CLASSIC OLDIES",
    title: "2000s Hit Nostalgia",
    subtitle: "KK, Sonu Nigam, Shreya Ghoshal, Atif Aslam & Emraan Hashmi era hits.",
    queries: ["2000s bollywood hits kk sonu nigam", "atif aslam shreya ghoshal"],
    playlistQuery: "2000s hindi"
  },
  "old-retro-eng": {
    tag: "CLASSIC OLDIES",
    title: "Classic English Retro (70s-90s)",
    subtitle: "Queen, Michael Jackson, ABBA, Backstreet Boys & timeless English classics.",
    queries: ["80s 90s english classic hits", "michael jackson queen"],
    playlistQuery: "80s retro"
  }
};

const state = {
  tracks: [],
  queue: [],
  currentIndex: -1,
  currentTrack: null,
  liked: [],
  playlists: [],
  offlineIds: new Set(),
  offlineTracks: [],
  offlineBusyIds: new Set(),
  pendingPlaylistSong: null,
  activeObjectUrl: null,
  shuffle: false,
  repeat: "all", // "off" | "all" | "one"
  quality: "320kbps",
  volume: 0.85,
  muted: false,
  activeCollection: "discover"
};

const el = {
  audio: document.getElementById("audioEl"),
  searchWrap: document.getElementById("searchWrap"),
  searchForm: document.getElementById("searchForm"),
  searchInput: document.getElementById("searchInput"),
  searchClearBtn: document.getElementById("searchClearBtn"),
  searchSuggestions: document.getElementById("searchSuggestions"),
  themeSelect: document.getElementById("themeSelect"),
  qualitySelect: document.getElementById("qualitySelect"),

  sectionTag: document.getElementById("sectionTag"),
  sectionTitle: document.getElementById("sectionTitle"),
  sectionSubtitle: document.getElementById("sectionSubtitle"),
  playAllBtn: document.getElementById("playAllBtn"),
  shuffleAllBtn: document.getElementById("shuffleAllBtn"),

  playlistsSection: document.getElementById("playlistsSection"),
  playlistsGrid: document.getElementById("playlistsGrid"),
  offlineStorageCard: document.getElementById("offlineStorageCard"),
  offlinePersistBadge: document.getElementById("offlinePersistBadge"),
  offlineStorageText: document.getElementById("offlineStorageText"),
  exportAllOfflineBtn: document.getElementById("exportAllOfflineBtn"),
  clearAllOfflineBtn: document.getElementById("clearAllOfflineBtn"),
  tracksHeading: document.getElementById("tracksHeading"),
  tracksCountText: document.getElementById("tracksCountText"),
  tracksList: document.getElementById("tracksList"),
  loadMoreWrap: document.getElementById("loadMoreWrap"),
  loadMoreBtn: document.getElementById("loadMoreBtn"),
  likedCountBadge: document.getElementById("likedCountBadge"),
  offlineCountBadge: document.getElementById("offlineCountBadge"),
  myPlaylistsNav: document.getElementById("myPlaylistsNav"),
  newPlaylistSidebarBtn: document.getElementById("newPlaylistSidebarBtn"),
  mobileEraStrip: document.getElementById("mobileEraStrip"),
  networkBadge: document.getElementById("networkBadge"),
  saveAllOfflineBtn: document.getElementById("saveAllOfflineBtn"),
  deletePlaylistBtn: document.getElementById("deletePlaylistBtn"),

  playerArt: document.getElementById("playerArt"),
  playerTitle: document.getElementById("playerTitle"),
  playerArtist: document.getElementById("playerArtist"),
  playerLikeBtn: document.getElementById("playerLikeBtn"),
  playerPlaylistBtn: document.getElementById("playerPlaylistBtn"),
  playerOfflineBtn: document.getElementById("playerOfflineBtn"),
  shuffleBtn: document.getElementById("shuffleBtn"),
  prevBtn: document.getElementById("prevBtn"),
  playPauseBtn: document.getElementById("playPauseBtn"),
  nextBtn: document.getElementById("nextBtn"),
  repeatBtn: document.getElementById("repeatBtn"),
  seekSlider: document.getElementById("seekSlider"),
  currentTimeText: document.getElementById("currentTimeText"),
  durationTimeText: document.getElementById("durationTimeText"),
  muteBtn: document.getElementById("muteBtn"),
  volumeSlider: document.getElementById("volumeSlider"),
  miniQueueBtn: document.getElementById("miniQueueBtn"),
  expandPlayerBtn: document.getElementById("expandPlayerBtn"),

  // Drawer, Expanded Canvas Sheet & Install App
  sidebar: document.getElementById("sidebar"),
  drawerBackdrop: document.getElementById("drawerBackdrop"),
  openDrawerBtn: document.getElementById("openDrawerBtn"),
  closeDrawerBtn: document.getElementById("closeDrawerBtn"),
  tabSearchBtn: document.getElementById("tabSearchBtn"),
  tabMenuBtn: document.getElementById("tabMenuBtn"),
  playerTrackTap: document.getElementById("playerTrackTap"),
  mobilePlayerSheet: document.getElementById("mobilePlayerSheet"),
  sheetBackdropImg: document.getElementById("sheetBackdropImg"),
  sheetArtWrap: document.getElementById("sheetArtWrap"),
  sheetLyricsPanel: document.getElementById("sheetLyricsPanel"),
  lyricsStatusText: document.getElementById("lyricsStatusText"),
  lyricsScrollBox: document.getElementById("lyricsScrollBox"),
  sheetQueuePanel: document.getElementById("sheetQueuePanel"),
  queueSummaryText: document.getElementById("queueSummaryText"),
  clearQueueBtn: document.getElementById("clearQueueBtn"),
  queueListBox: document.getElementById("queueListBox"),
  closeSheetBtn: document.getElementById("closeSheetBtn"),
  sheetPlaylistBtn: document.getElementById("sheetPlaylistBtn"),
  sheetOfflineBtn: document.getElementById("sheetOfflineBtn"),
  sheetLikeBtn: document.getElementById("sheetLikeBtn"),
  toastPill: document.getElementById("toastPill"),

  playlistModal: document.getElementById("playlistModal"),
  playlistModalSongLabel: document.getElementById("playlistModalSongLabel"),
  closePlaylistModalBtn: document.getElementById("closePlaylistModalBtn"),
  createPlaylistForm: document.getElementById("createPlaylistForm"),
  newPlaylistNameInput: document.getElementById("newPlaylistNameInput"),
  playlistCheckList: document.getElementById("playlistCheckList"),
  donePlaylistModalBtn: document.getElementById("donePlaylistModalBtn"),
  sheetArt: document.getElementById("sheetArt"),
  sheetSourceLabel: document.getElementById("sheetSourceLabel"),
  sheetTitle: document.getElementById("sheetTitle"),
  sheetArtist: document.getElementById("sheetArtist"),
  sheetSeekSlider: document.getElementById("sheetSeekSlider"),
  sheetCurrentTime: document.getElementById("sheetCurrentTime"),
  sheetDurationTime: document.getElementById("sheetDurationTime"),
  sheetShuffleBtn: document.getElementById("sheetShuffleBtn"),
  sheetPrevBtn: document.getElementById("sheetPrevBtn"),
  sheetPlayPauseBtn: document.getElementById("sheetPlayPauseBtn"),
  sheetNextBtn: document.getElementById("sheetNextBtn"),
  sheetRepeatBtn: document.getElementById("sheetRepeatBtn"),
  sheetMuteBtn: document.getElementById("sheetMuteBtn"),
  sheetVolumeSlider: document.getElementById("sheetVolumeSlider"),
  sheetMaxVolBtn: document.getElementById("sheetMaxVolBtn"),
  sheetDeviceBtn: document.getElementById("sheetDeviceBtn"),
  sheetLyricsTabTrigger: document.getElementById("sheetLyricsTabTrigger"),

  installAppBtn: document.getElementById("installAppBtn"),
  installModal: document.getElementById("installModal"),
  installModalBody: document.getElementById("installModalBody"),
  closeInstallModalBtn: document.getElementById("closeInstallModalBtn"),
  installModalOkBtn: document.getElementById("installModalOkBtn"),

  updateModal: document.getElementById("updateModal"),
  updateModalTitle: document.getElementById("updateModalTitle"),
  updateModalTag: document.getElementById("updateModalTag"),
  updateModalBody: document.getElementById("updateModalBody"),
  updateProgressRow: document.getElementById("updateProgressRow"),
  updateProgressText: document.getElementById("updateProgressText"),
  updateModalFoot: document.getElementById("updateModalFoot"),
  closeUpdateModalBtn: document.getElementById("closeUpdateModalBtn"),
  dismissUpdateBtn: document.getElementById("dismissUpdateBtn"),
  applyUpdateBtn: document.getElementById("applyUpdateBtn")
};

let deferredInstallPrompt = null;

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const entityParser = document.createElement("textarea");
function decodeEntities(str) {
  if (!str) return "";
  entityParser.innerHTML = str;
  return entityParser.value;
}

function escapeHtml(str) {
  return String(str || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function formatBytes(bytes) {
  const n = Number(bytes) || 0;
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  if (n < 1024 * 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(1)} MB`;
  return `${(n / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

let toastTimer = null;
function showToast(msg) {
  if (!el.toastPill) return;
  el.toastPill.textContent = msg;
  el.toastPill.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.toastPill.classList.add("hidden"), 2300);
}

function pickAudioUrl(downloadUrls, preferredQuality) {
  if (!Array.isArray(downloadUrls) || downloadUrls.length === 0) return "";
  const exact = downloadUrls.find((d) => d.quality === preferredQuality);
  if (exact?.url) return exact.url;
  const fallbackOrder = ["320kbps", "160kbps", "96kbps", "48kbps"];
  for (const q of fallbackOrder) {
    const match = downloadUrls.find((d) => d.quality === q);
    if (match?.url) return match.url;
  }
  return downloadUrls[downloadUrls.length - 1]?.url || "";
}

function normalizeSaavnSong(raw) {
  const downloadUrls = raw.downloadUrl || [];
  if (downloadUrls.length === 0 && !raw.localUrl) return null;

  const artists =
    raw.artists?.primary?.map((a) => decodeEntities(a.name)).filter(Boolean).join(", ") ||
    decodeEntities(raw.primaryArtists || "") ||
    "Unknown Artist";

  const images = raw.image || [];
  const art = images[images.length - 1]?.url || images[0]?.url || "";

  return {
    id: String(raw.id),
    title: decodeEntities(raw.name || raw.title || "Untitled"),
    artist: artists,
    album: decodeEntities(raw.album?.name || ""),
    year: raw.year ? String(raw.year) : "",
    language: String(raw.language || "").toLowerCase(),
    duration: Number(raw.duration) || 0,
    art,
    downloadUrls,
    localUrl: raw.localUrl || ""
  };
}

/* -------------------------------------------------------------------------- */
/* API Fetching (Saavn catalog + Audius fallback)                             */
/* -------------------------------------------------------------------------- */

const apiMemoryCache = new Map();
const API_CACHE_TTL_MS = 5 * 60 * 1000;
const COLLECTION_CACHE_KEY = "jd_player_col_cache_v1";

function getCachedCollection(key) {
  try {
    const store = JSON.parse(localStorage.getItem(COLLECTION_CACHE_KEY) || "{}");
    const entry = store?.[key];
    if (entry && Array.isArray(entry.songs) && entry.songs.length > 0) {
      return entry;
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
}

function saveCachedCollection(key, songs, playlists) {
  if (!key || !Array.isArray(songs) || songs.length === 0) return;
  try {
    const store = JSON.parse(localStorage.getItem(COLLECTION_CACHE_KEY) || "{}");
    store[key] = {
      songs: songs.slice(0, 25),
      playlists: Array.isArray(playlists) ? playlists.slice(0, 6) : [],
      cachedAt: Date.now()
    };
    const keys = Object.keys(store);
    if (keys.length > 8) {
      keys.sort((a, b) => (store[a]?.cachedAt || 0) - (store[b]?.cachedAt || 0));
      while (keys.length > 8) {
        delete store[keys.shift()];
      }
    }
    localStorage.setItem(COLLECTION_CACHE_KEY, JSON.stringify(store));
  } catch {
    // Ignore quota errors
  }
}

async function fetchSaavnJson(path, externalSignal = undefined) {
  const cached = apiMemoryCache.get(path);
  if (cached && Date.now() - cached.ts < API_CACHE_TTL_MS) {
    return cached.data;
  }

  if (externalSignal?.aborted) {
    throw new DOMException("Aborted", "AbortError");
  }

  const controllers = [];
  let hedgeTimer = null;
  const onExternalAbort = () => {
    clearTimeout(hedgeTimer);
    controllers.forEach((c) => c.abort());
  };
  if (externalSignal) {
    externalSignal.addEventListener("abort", onExternalAbort, { once: true });
  }

  const queryMirror = (idx) => {
    const base = SAAVN_MIRRORS[idx];
    const ctrl = new AbortController();
    controllers.push(ctrl);
    const timeout = setTimeout(() => ctrl.abort(), 3200);
    return fetch(`${base}${path}`, { signal: ctrl.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        return { idx, json };
      })
      .finally(() => clearTimeout(timeout));
  };

  try {
    const firstIdx = preferredMirrorIdx;
    const secondIdx = (preferredMirrorIdx + 1) % SAAVN_MIRRORS.length;
    const tasks = [queryMirror(firstIdx)];

    if (SAAVN_MIRRORS.length > 1) {
      const hedged = new Promise((resolve, reject) => {
        hedgeTimer = setTimeout(() => {
          if (externalSignal?.aborted) {
            reject(new DOMException("Aborted", "AbortError"));
            return;
          }
          queryMirror(secondIdx).then(resolve, reject);
        }, 850);
      });
      tasks.push(hedged);
    }

    const winner = await Promise.any(tasks);
    clearTimeout(hedgeTimer);
    controllers.forEach((c) => c.abort());
    preferredMirrorIdx = winner.idx;
    if (apiMemoryCache.size > 80) {
      const firstKey = apiMemoryCache.keys().next().value;
      if (firstKey) apiMemoryCache.delete(firstKey);
    }
    apiMemoryCache.set(path, { ts: Date.now(), data: winner.json });
    return winner.json;
  } catch (err) {
    if (externalSignal?.aborted) {
      throw new DOMException("Aborted", "AbortError");
    }
    return null;
  } finally {
    clearTimeout(hedgeTimer);
    if (externalSignal) externalSignal.removeEventListener("abort", onExternalAbort);
  }
}

async function fetchSongsQuery(query, limit = 25, signal = undefined, page = 1) {
  try {
    const json = await fetchSaavnJson(
      `/search/songs?query=${encodeURIComponent(query)}&page=${page}&limit=${limit}`,
      signal
    );
    const list = (json?.data?.results || []).map(normalizeSaavnSong).filter(Boolean);
    if (list.length > 0) return list;
  } catch (err) {
    if (err?.name === "AbortError") throw err;
  }

  // Fallback to Audius if primary catalog mirrors are unreachable (first page only)
  if (page > 1) return [];
  try {
    const res = await fetch(
      `https://api.audius.co/v1/tracks/search?query=${encodeURIComponent(query)}&app_name=PurePlay&limit=${limit}`,
      { signal }
    );
    if (res.ok) {
      const json = await res.json();
      return (json?.data || []).map((t) => ({
        id: `audius-${t.id}`,
        title: t.title || "Untitled",
        artist: t.user?.name || "Artist",
        album: "Audius Stream",
        year: "",
        language: "",
        duration: Number(t.duration) || 0,
        art: t.artwork?.["480x480"] || t.artwork?.["150x150"] || "",
        downloadUrls: [
          {
            quality: "320kbps",
            url:
              t.stream?.url ||
              `https://api.audius.co/v1/tracks/${encodeURIComponent(t.id)}/stream?app_name=PurePlay`
          }
        ],
        localUrl: ""
      }));
    }
  } catch {
    // Return empty
  }
  return [];
}

async function fetchPlaylistsQuery(query, limit = 6, signal = undefined) {
  try {
    const json = await fetchSaavnJson(`/search/playlists?query=${encodeURIComponent(query)}&limit=${limit}`, signal);
    return (json?.data?.results || []).map((p) => ({
      id: p.id,
      name: decodeEntities(p.name || "Playlist"),
      songCount: p.songCount || 0,
      image: p.image?.[p.image.length - 1]?.url || p.image?.[0]?.url || ""
    }));
  } catch {
    return [];
  }
}

async function loadPlaylistById(playlistId, playlistName, opts = {}) {
  const { fromPopState = false } = opts;
  if (!fromPopState) {
    pushViewHistory({ type: "extpl", playlistId, playlistName });
  }
  resetFeedState({ mode: "static" });
  el.tracksCountText.textContent = "Loading playlist...";
  el.tracksList.innerHTML = `<div class="empty-msg">Loading songs from "${escapeHtml(playlistName)}"...</div>`;

  try {
    const json = await fetchSaavnJson(`/playlists?id=${encodeURIComponent(playlistId)}&limit=40`);
    const songs = (json?.data?.songs || []).map(normalizeSaavnSong).filter(Boolean);

    el.sectionTag.textContent = "PLAYLIST";
    el.sectionTitle.textContent = playlistName;
    el.sectionSubtitle.textContent = `${songs.length} full songs • Ad-free streaming`;
    el.playlistsSection.classList.add("hidden");

    setDisplayedTracks(songs);
  } catch {
    el.tracksList.innerHTML = `<div class="empty-msg">Could not load playlist. Try another search or collection.</div>`;
  }
}

/* -------------------------------------------------------------------------- */
/* Collections & Search                                                       */
/* -------------------------------------------------------------------------- */

const feedState = {
  activeKey: "discover",
  mode: "static", // "collection" | "search" | "static"
  queries: [],
  seenIds: new Set(),
  queryIdx: 0,
  page: 1,
  hindiOnly: false,
  loadingMore: false,
  exhausted: false,
  emptyRounds: 0,
  token: 0,
  abortCtrl: null
};

function resetFeedState(opts = {}) {
  if (feedState.abortCtrl) {
    feedState.abortCtrl.abort();
    feedState.abortCtrl = null;
  }
  feedState.token += 1;
  feedState.activeKey = opts.activeKey || state.activeCollection;
  feedState.mode = opts.mode || "static";
  feedState.queries = opts.queries || [];
  feedState.seenIds = new Set(opts.seenIds || []);
  feedState.queryIdx = opts.queryIdx || 0;
  feedState.page = opts.page || 1;
  feedState.hindiOnly = Boolean(opts.hindiOnly);
  feedState.loadingMore = false;
  feedState.exhausted = Boolean(opts.exhausted);
  feedState.emptyRounds = 0;
  feedState.abortCtrl = opts.abortCtrl || null;
  updateLoadMoreUi();
}

function updateLoadMoreUi() {
  if (!el.loadMoreWrap || !el.loadMoreBtn) return;
  const hide = feedState.mode === "static" || feedState.exhausted || state.tracks.length === 0;
  el.loadMoreWrap.classList.toggle("hidden", hide);
  if (!hide) {
    el.loadMoreBtn.disabled = feedState.loadingMore;
    el.loadMoreBtn.textContent = feedState.loadingMore
      ? "Loading more 2026 Hindi songs..."
      : "Load More Songs";
  }
}

function scoreReleaseYear(y) {
  const n = parseInt(y, 10);
  if (n >= 2026) return 3;
  if (n === 2025) return 2;
  if (n === 2024) return 1;
  return 0;
}

function interleaveUnique(songArrays, seenSet, hindiOnly = false) {
  const out = [];
  const maxLen = Math.max(...songArrays.map((a) => a.length), 0);
  for (let i = 0; i < maxLen; i++) {
    for (const arr of songArrays) {
      const s = arr[i];
      if (!s || seenSet.has(s.id)) continue;
      if (hindiOnly && s.language && s.language !== "hindi") continue;
      seenSet.add(s.id);
      out.push(s);
    }
  }
  return out;
}

async function loadMoreFeedTracks() {
  if (feedState.mode === "static" || feedState.loadingMore || feedState.exhausted) return;
  if (feedState.queries.length === 0) return;

  const myToken = feedState.token;
  feedState.loadingMore = true;
  updateLoadMoreUi();

  try {
    const batchSize = feedState.mode === "collection" ? 2 : 1;
    const requests = [];
    for (let k = 0; k < batchSize; k++) {
      if (feedState.queryIdx >= feedState.queries.length) {
        feedState.queryIdx = 0;
        feedState.page += 1;
      }
      const q = feedState.queries[feedState.queryIdx];
      const p = feedState.page;
      feedState.queryIdx += 1;
      requests.push(fetchSongsQuery(q, 25, undefined, p));
    }

    const arrays = await Promise.all(requests);
    if (feedState.token !== myToken) return;

    const fresh = interleaveUnique(arrays, feedState.seenIds, feedState.hindiOnly);
    if (fresh.length === 0) {
      feedState.emptyRounds += 1;
      if (feedState.emptyRounds >= 4) {
        feedState.exhausted = true;
      }
    } else {
      feedState.emptyRounds = 0;
      if (feedState.activeKey === "discover" || feedState.activeKey.startsWith("latest-")) {
        fresh.sort((a, b) => scoreReleaseYear(b.year) - scoreReleaseYear(a.year));
      }
      const startIdx = state.tracks.length;
      state.tracks.push(...fresh);
      if (state.queue.length > 0 && state.tracks[0]?.id === state.queue[0]?.id) {
        state.queue.push(...fresh);
      }
      appendTracksToDom(fresh, startIdx);
      el.tracksCountText.textContent = `${state.tracks.length} songs • Scroll for more`;
    }
  } finally {
    if (feedState.token === myToken) {
      feedState.loadingMore = false;
      updateLoadMoreUi();
    }
  }
}

async function loadCollection(key, opts = {}) {
  const { fromPopState = false } = opts;
  state.activeCollection = key;
  document.querySelectorAll(".nav-item, .era-pill, .tab-bar-btn[data-collection]").forEach((btn) => {
    const isMatch = btn.dataset.collection === key;
    btn.classList.toggle("active", isMatch);
    if (isMatch) {
      const parentAccordion = btn.closest("details.nav-accordion");
      if (parentAccordion) parentAccordion.open = true;
    }
  });
  el.tabSearchBtn?.classList.remove("active");
  closeMobileDrawer({ skipHistoryBack: true });
  if (!fromPopState) {
    pushViewHistory({ type: "collection", key });
  }

  el.deletePlaylistBtn.classList.add("hidden");
  el.saveAllOfflineBtn.classList.add("hidden");
  el.offlineStorageCard?.classList.toggle("hidden", key !== "offline");

  if (key.startsWith("pl:")) {
    resetFeedState({ mode: "static" });
    loadCustomPlaylistView(key.slice(3));
    return;
  }

  if (key === "offline") {
    resetFeedState({ mode: "static" });
    await refreshOfflineLibrary();
    el.sectionTag.textContent = "DEVICE STORAGE";
    el.sectionTitle.textContent = "Offline Songs";
    el.sectionSubtitle.textContent =
      state.offlineTracks.length > 0
        ? `${state.offlineTracks.length} saved songs ready to play offline from device storage.`
        : "Tap the download arrow on any song to store it locally on this device.";
    el.playlistsSection.classList.add("hidden");
    setDisplayedTracks([...state.offlineTracks]);
    return;
  }

  if (key === "liked") {
    resetFeedState({ mode: "static" });
    el.sectionTag.textContent = "YOUR LIBRARY";
    el.sectionTitle.textContent = "Liked Songs";
    el.sectionSubtitle.textContent = "Your saved favorites for instant replay.";
    el.playlistsSection.classList.add("hidden");
    if (state.liked.length > 0) el.saveAllOfflineBtn.classList.remove("hidden");
    setDisplayedTracks([...state.liked]);
    return;
  }

  const col = COLLECTIONS[key] || COLLECTIONS.discover;
  const isHindiFeed = key === "discover" || key.startsWith("mood-");
  const initialCount = key === "discover" ? 3 : col.queries.length;
  const initialQueries = col.queries.slice(0, initialCount);
  const ctrl = new AbortController();

  resetFeedState({
    activeKey: key,
    mode: "collection",
    queries: col.queries,
    queryIdx: initialCount >= col.queries.length ? 0 : initialCount,
    page: initialCount >= col.queries.length ? 2 : 1,
    hindiOnly: isHindiFeed,
    abortCtrl: ctrl
  });
  const myToken = feedState.token;

  el.sectionTag.textContent = col.tag;
  el.sectionTitle.textContent = col.title;
  el.sectionSubtitle.textContent = col.subtitle;

  const cached = getCachedCollection(key);
  if (cached) {
    cached.songs.forEach((s) => feedState.seenIds.add(s.id));
    renderPlaylists(cached.playlists || []);
    setDisplayedTracks([...cached.songs]);
    el.tracksCountText.textContent = `${cached.songs.length} songs • Updating...`;
    updateLoadMoreUi();
  } else {
    el.tracksCountText.textContent = "Loading songs...";
    el.tracksList.innerHTML = `<div class="empty-msg">Loading ${escapeHtml(col.title)}...</div>`;
  }

  let hasRenderedAny = Boolean(cached);
  let latestPlaylists = cached?.playlists || [];

  fetchPlaylistsQuery(col.playlistQuery, 6, ctrl.signal)
    .then((playlists) => {
      if (feedState.token !== myToken) return;
      if (playlists.length > 0 || !hasRenderedAny) {
        latestPlaylists = playlists;
        renderPlaylists(playlists);
      }
    })
    .catch(() => {});

  const songPromises = initialQueries.map((q) =>
    fetchSongsQuery(q, 25, ctrl.signal, 1).catch(() => [])
  );

  // Render first non-empty batch immediately if cold cache so user doesn't wait for all queries
  if (!cached && songPromises.length > 0) {
    songPromises.forEach((p) => {
      p.then((firstBatch) => {
        if (feedState.token !== myToken || hasRenderedAny || !Array.isArray(firstBatch) || firstBatch.length === 0) return;
        const quickSongs = interleaveUnique([firstBatch], new Set(), isHindiFeed);
        const displayQuick = quickSongs.length > 0 ? quickSongs : firstBatch;
        if (key === "discover" || key.startsWith("latest-")) {
          displayQuick.sort((a, b) => scoreReleaseYear(b.year) - scoreReleaseYear(a.year));
        }
        hasRenderedAny = true;
        setDisplayedTracks(displayQuick);
        el.tracksCountText.textContent = `${displayQuick.length} songs • Loading more...`;
        updateLoadMoreUi();
      }).catch(() => {});
    });
  }

  const songArrays = await Promise.all(songPromises);
  if (feedState.token !== myToken) return;

  feedState.seenIds.clear();
  let finalSongs = interleaveUnique(songArrays, feedState.seenIds, isHindiFeed);
  if (isHindiFeed && finalSongs.length === 0) {
    feedState.seenIds.clear();
    finalSongs = interleaveUnique(songArrays, feedState.seenIds, false);
  }

  if (key === "discover" || key.startsWith("latest-")) {
    finalSongs.sort((a, b) => scoreReleaseYear(b.year) - scoreReleaseYear(a.year));
  }

  if (finalSongs.length > 0 || !cached) {
    setDisplayedTracks(finalSongs);
    saveCachedCollection(key, finalSongs, latestPlaylists);
  }
  el.tracksCountText.textContent = `${state.tracks.length} songs • Scroll for more`;
  updateLoadMoreUi();
}

async function performSearch(query, opts = {}) {
  const { fromPopState = false } = opts;
  const clean = (query || "").trim();
  if (!clean) return;

  hideSearchSuggestions();
  saveRecentSearch(clean);
  state.activeCollection = `search:${clean}`;
  closeMobileDrawer({ skipHistoryBack: true });
  if (!fromPopState) {
    pushViewHistory({ type: "search", query: clean });
  }
  el.deletePlaylistBtn.classList.add("hidden");
  el.saveAllOfflineBtn.classList.add("hidden");
  document.querySelectorAll(".nav-item, .era-pill, .tab-bar-btn[data-collection]").forEach((b) => b.classList.remove("active"));
  el.tabSearchBtn?.classList.add("active");
  el.searchInput.value = clean;
  syncSearchClearBtn();
  el.sectionTag.textContent = "SEARCH RESULTS";
  el.sectionTitle.textContent = `"${clean}"`;
  el.sectionSubtitle.textContent = "Full songs & playlists — click any track to play ad-free.";
  el.tracksCountText.textContent = "Searching...";
  el.tracksList.innerHTML = `<div class="empty-msg">Searching for "${escapeHtml(clean)}"...</div>`;

  const ctrl = new AbortController();
  resetFeedState({
    activeKey: state.activeCollection,
    mode: "search",
    queries: [clean],
    queryIdx: 0,
    page: 2,
    hindiOnly: false,
    abortCtrl: ctrl
  });
  const myToken = feedState.token;

  fetchPlaylistsQuery(clean, 5, ctrl.signal)
    .then((playlists) => {
      if (feedState.token !== myToken) return;
      renderPlaylists(playlists);
    })
    .catch(() => {});

  const songs = await fetchSongsQuery(clean, 25, ctrl.signal, 1).catch(() => []);
  if (feedState.token !== myToken) return;

  const unique = interleaveUnique([songs], feedState.seenIds, false);
  setDisplayedTracks(unique);
  if (unique.length >= 15) {
    el.tracksCountText.textContent = `${unique.length} songs • Scroll for more`;
  }
  updateLoadMoreUi();
}

function renderPlaylists(playlists) {
  if (!playlists || playlists.length === 0) {
    el.playlistsSection.classList.add("hidden");
    el.playlistsGrid.innerHTML = "";
    return;
  }

  el.playlistsSection.classList.remove("hidden");
  el.playlistsGrid.innerHTML = "";
  for (const pl of playlists) {
    const card = document.createElement("button");
    card.className = "playlist-card";
    card.innerHTML = `
      ${pl.image ? `<img src="${escapeHtml(pl.image)}" alt="" loading="lazy" />` : ""}
      <div class="playlist-card-title">${escapeHtml(pl.name)}</div>
      <div class="playlist-card-sub">${pl.songCount ? `${pl.songCount} songs` : "Open playlist"}</div>
    `;
    card.addEventListener("click", () => loadPlaylistById(pl.id, pl.name));
    el.playlistsGrid.appendChild(card);
  }
}

function setDisplayedTracks(tracks) {
  state.tracks = tracks;
  el.tracksCountText.textContent = `${tracks.length} songs`;
  renderTracksList();
}

function createTrackRowElement(track, idx) {
  const isActive = state.currentTrack?.id === track.id;
  const isLiked = state.liked.some((s) => s.id === track.id);
  const isOffline = state.offlineIds.has(track.id);
  const isBusy = state.offlineBusyIds.has(track.id);
  const inCustomPl = state.activeCollection.startsWith("pl:");
  const inOfflineView = state.activeCollection === "offline";

  const row = document.createElement("div");
  row.className = "track-row" + (isActive ? " active" : "");

  const isPlayingRow = isActive && !el.audio.paused;
  row.innerHTML = `
    <div class="track-num">${
      isActive
        ? `<span class="eq-bars ${isPlayingRow ? "active" : ""}"><span></span><span></span><span></span></span>`
        : idx + 1
    }</div>
    <img class="track-img" src="${escapeHtml(track.art || "icon.svg")}" alt="" loading="lazy" />
    <div class="track-info">
      <div class="track-title">${escapeHtml(track.title)}</div>
      <div class="track-sub">${escapeHtml(track.artist)}${track.album ? ` &bull; ${escapeHtml(track.album)}` : ""}${isOffline && track.sizeBytes ? ` &bull; ${formatBytes(track.sizeBytes)}` : isOffline ? " &bull; Offline" : ""}</div>
    </div>
    ${track.year ? `<span class="track-year">${escapeHtml(track.year)}</span>` : `<span></span>`}
    <div class="track-dur">${formatDuration(track.duration)}</div>
    <div class="track-actions">
      <button class="icon-btn next-q-btn" title="Play Next">${SVG_PLAY_NEXT}</button>
      ${inOfflineView && !track.localUrl ? `<button class="icon-btn export-off-btn" title="Save file to device Downloads">${SVG_EXPORT_FILE}</button>` : ""}
      ${!track.localUrl ? `<button class="icon-btn pl-add-btn" title="Save to My Playlist">${SVG_PLUS}</button>` : ""}
      ${!track.localUrl ? `<button class="icon-btn off-btn ${isOffline ? "offline-saved" : ""} ${isBusy ? "offline-busy" : ""}" title="${isOffline ? "Saved on device (click to remove)" : "Download song for offline play"}">${isBusy ? "..." : isOffline ? SVG_CHECK : SVG_DOWNLOAD}</button>` : ""}
      <button class="icon-btn like-btn ${isLiked ? "liked" : ""}" title="Like song">${SVG_HEART}</button>
      ${inCustomPl ? `<button class="icon-btn rm-pl-btn" title="Remove from playlist">${SVG_CLOSE}</button>` : ""}
      <button class="play-row-btn" aria-label="${isPlayingRow ? "Pause" : "Play"}">${isPlayingRow ? SVG_PAUSE : SVG_PLAY}</button>
    </div>
  `;

  row.querySelector(".next-q-btn").addEventListener("click", (e) => {
    e.stopPropagation();
    playNextInQueue(track);
  });

  const exportBtn = row.querySelector(".export-off-btn");
  if (exportBtn) {
    exportBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      exportOfflineSongToDevice(track);
    });
  }

  const plBtn = row.querySelector(".pl-add-btn");
  if (plBtn) {
    plBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      openPlaylistModal(track);
    });
  }

  const offBtn = row.querySelector(".off-btn");
  if (offBtn) {
    offBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (state.offlineIds.has(track.id)) {
        removeSongOffline(track.id);
      } else {
        saveSongOffline(track);
      }
    });
  }

  const rmBtn = row.querySelector(".rm-pl-btn");
  if (rmBtn) {
    rmBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      removeSongFromCustomPlaylist(state.activeCollection.slice(3), track.id);
    });
  }

  row.querySelector(".like-btn").addEventListener("click", (e) => {
    e.stopPropagation();
    toggleLikeTrack(track);
  });
  row.querySelector(".play-row-btn").addEventListener("click", (e) => {
    e.stopPropagation();
    if (state.currentTrack?.id === track.id && el.audio.src) {
      togglePlayPause();
    } else {
      playFromList(idx);
    }
  });
  row.addEventListener("click", (e) => {
    if (e.target.closest(".track-actions")) return;
    if (state.currentTrack?.id === track.id && el.audio.src) {
      togglePlayPause();
    } else {
      playFromList(idx);
    }
  });

  return row;
}

function appendTracksToDom(newTracks, startIdx) {
  const frag = document.createDocumentFragment();
  newTracks.forEach((track, offset) => {
    frag.appendChild(createTrackRowElement(track, startIdx + offset));
  });
  el.tracksList.appendChild(frag);
}

function renderTracksList() {
  el.tracksList.innerHTML = "";
  if (state.tracks.length === 0) {
    el.tracksList.innerHTML = `<div class="empty-msg">No songs found here yet. Try searching any artist or song above!</div>`;
    return;
  }

  appendTracksToDom(state.tracks, 0);
}

/* -------------------------------------------------------------------------- */
/* Playback Engine                                                            */
/* -------------------------------------------------------------------------- */

let pendingRestoreSeek = null;
let lastPlaybackSaveAt = 0;
let playbackStateReady = false;

function serializeTrackForStorage(track) {
  if (!track || (track.localUrl && (!track.downloadUrls || track.downloadUrls.length === 0))) {
    return null;
  }
  const safeArt =
    track.art && !track.art.startsWith("blob:")
      ? track.art
      : track.remoteArt && !track.remoteArt.startsWith("blob:")
        ? track.remoteArt
        : "";
  return {
    id: track.id,
    title: track.title,
    artist: track.artist,
    album: track.album || "",
    year: track.year || "",
    language: track.language || "",
    duration: Number(track.duration) || 0,
    art: safeArt,
    remoteArt: track.remoteArt || safeArt,
    downloadUrls: Array.isArray(track.downloadUrls) ? track.downloadUrls : []
  };
}

function savePlaybackState(force = true) {
  if (!playbackStateReady) return;
  const now = Date.now();
  if (!force && now - lastPlaybackSaveAt < 1500) return;
  lastPlaybackSaveAt = now;

  try {
    const serializedCurrent = serializeTrackForStorage(state.currentTrack);
    const MAX_SAVED_QUEUE = 80;
    const rawQueue = Array.isArray(state.queue) ? state.queue : [];
    const curIdx = state.currentIndex;

    let sliceStart = 0;
    let sliceEnd = rawQueue.length;
    if (rawQueue.length > MAX_SAVED_QUEUE) {
      const center = curIdx >= 0 ? curIdx : 0;
      sliceStart = Math.max(0, Math.min(rawQueue.length - MAX_SAVED_QUEUE, center - 20));
      sliceEnd = sliceStart + MAX_SAVED_QUEUE;
    }

    const savedQueue = [];
    let adjustedIndex = -1;
    for (let i = sliceStart; i < sliceEnd; i++) {
      const item = serializeTrackForStorage(rawQueue[i]);
      if (!item) continue;
      if (i === curIdx) adjustedIndex = savedQueue.length;
      savedQueue.push(item);
    }

    if (adjustedIndex < 0 && serializedCurrent) {
      adjustedIndex = savedQueue.findIndex((t) => t.id === serializedCurrent.id);
    }

    const currentTime =
      pendingRestoreSeek && state.currentTrack?.id === pendingRestoreSeek.trackId
        ? pendingRestoreSeek.time
        : Number.isFinite(el.audio.currentTime)
          ? el.audio.currentTime
          : 0;

    const duration =
      Number.isFinite(el.audio.duration) && el.audio.duration > 0
        ? el.audio.duration
        : serializedCurrent?.duration || 0;

    const payload = {
      currentTrack: serializedCurrent,
      currentIndex: adjustedIndex,
      queue: savedQueue,
      currentTime,
      duration,
      wasPlaying: Boolean(serializedCurrent && !el.audio.paused),
      quality: state.quality,
      shuffle: state.shuffle,
      repeat: state.repeat,
      volume: state.volume,
      muted: state.muted,
      savedAt: now
    };
    localStorage.setItem(PLAYBACK_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or serialization errors
  }
}

function applyRepeatButtonsUi() {
  [el.repeatBtn, el.sheetRepeatBtn].forEach((btn) => {
    btn.classList.toggle("active", state.repeat !== "off");
    btn.title = `Repeat: ${state.repeat}`;
    btn.innerHTML = state.repeat === "one" ? SVG_REPEAT_ONE : SVG_REPEAT;
  });
}

function applyShuffleButtonsUi() {
  el.shuffleBtn.classList.toggle("active", state.shuffle);
  el.sheetShuffleBtn.classList.toggle("active", state.shuffle);
}

function syncVolumeUi() {
  const effectiveVol = state.muted ? 0 : state.volume;
  const pctNum = Math.round(effectiveVol * 100);
  const pctCss = `${pctNum}%`;
  el.audio.volume = effectiveVol;
  if (el.volumeSlider) {
    el.volumeSlider.value = String(pctNum);
    el.volumeSlider.style.setProperty("--vol-pct", pctCss);
  }
  if (el.sheetVolumeSlider) {
    el.sheetVolumeSlider.value = String(pctNum);
    el.sheetVolumeSlider.style.setProperty("--vol-pct", pctCss);
  }
  if (el.muteBtn) {
    el.muteBtn.innerHTML = state.muted ? SVG_MUTED : SVG_SPEAKER;
  }
}

function updateSheetSourceLabel(track, isOffline = false) {
  if (!el.sheetSourceLabel) return;
  if (!track) {
    el.sheetSourceLabel.textContent = "Device";
    return;
  }
  if (isOffline) {
    el.sheetSourceLabel.textContent = "Offline • This Device";
  } else if (track.localUrl) {
    el.sheetSourceLabel.textContent = "Local Audio File";
  } else {
    el.sheetSourceLabel.textContent = track.album || "This Device";
  }
}

function formatSheetRightTime(cur, dur) {
  if (document.documentElement.dataset.theme === "matte" && dur > 0) {
    return `-${formatDuration(Math.max(0, dur - cur))}`;
  }
  return formatDuration(dur);
}

function restorePlaybackState() {
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(PLAYBACK_STORAGE_KEY) || "null");
  } catch {
    saved = null;
  }
  if (!saved || typeof saved !== "object") {
    playbackStateReady = true;
    return;
  }

  if (["320kbps", "160kbps", "96kbps"].includes(saved.quality)) {
    state.quality = saved.quality;
    el.qualitySelect.value = saved.quality;
  }
  if (typeof saved.shuffle === "boolean") {
    state.shuffle = saved.shuffle;
  }
  if (["all", "one", "off"].includes(saved.repeat)) {
    state.repeat = saved.repeat;
  }
  if (Number.isFinite(Number(saved.volume))) {
    state.volume = Math.max(0, Math.min(1, Number(saved.volume)));
  }
  if (typeof saved.muted === "boolean") {
    state.muted = saved.muted;
  }
  syncVolumeUi();
  applyShuffleButtonsUi();
  applyRepeatButtonsUi();

  const rehydrateTrack = (t) => {
    if (!t || !t.id) return null;
    const offlineHit = state.offlineTracks.find((o) => o.id === t.id);
    return {
      ...t,
      art: offlineHit?.art || t.art || "",
      remoteArt: t.remoteArt || t.art || "",
      localUrl: ""
    };
  };

  const restoredQueue = Array.isArray(saved.queue) ? saved.queue.map(rehydrateTrack).filter(Boolean) : [];
  let restoredTrack = rehydrateTrack(saved.currentTrack);
  let restoredIndex = Number.isInteger(saved.currentIndex) ? saved.currentIndex : -1;

  if (!restoredTrack && restoredIndex >= 0 && restoredIndex < restoredQueue.length) {
    restoredTrack = restoredQueue[restoredIndex];
  }
  if (!restoredTrack) {
    playbackStateReady = true;
    return;
  }

  if (restoredQueue.length === 0) {
    restoredQueue.push(restoredTrack);
    restoredIndex = 0;
  } else if (restoredIndex < 0 || restoredQueue[restoredIndex]?.id !== restoredTrack.id) {
    const foundIdx = restoredQueue.findIndex((t) => t.id === restoredTrack.id);
    if (foundIdx >= 0) {
      restoredIndex = foundIdx;
    } else {
      restoredQueue.unshift(restoredTrack);
      restoredIndex = 0;
    }
  }

  const src = pickAudioUrl(restoredTrack.downloadUrls, state.quality);
  if (!src && !state.offlineIds.has(restoredTrack.id)) {
    playbackStateReady = true;
    return;
  }

  state.queue = restoredQueue;
  state.currentIndex = restoredIndex;
  state.currentTrack = restoredTrack;

  el.playerTitle.textContent = restoredTrack.title;
  el.playerArtist.textContent = restoredTrack.artist;
  el.sheetTitle.textContent = restoredTrack.title;
  el.sheetArtist.textContent = restoredTrack.artist;
  updateSheetSourceLabel(restoredTrack, state.offlineIds.has(restoredTrack.id));
  const artSrc = restoredTrack.art || "icon.svg";
  el.playerArt.src = artSrc;
  el.sheetArt.src = artSrc;
  el.sheetBackdropImg.src = artSrc;
  updatePlayerLikeIcon();
  updatePlayerOfflineIcon();
  renderQueuePanel();

  const savedTime = Math.max(0, Number(saved.currentTime) || 0);
  const savedDur = Math.max(0, Number(saved.duration) || Number(restoredTrack.duration) || 0);
  el.currentTimeText.textContent = formatDuration(savedTime);
  el.sheetCurrentTime.textContent = formatDuration(savedTime);
  el.durationTimeText.textContent = formatDuration(savedDur);
  el.sheetDurationTime.textContent = formatSheetRightTime(savedTime, savedDur);
  if (savedDur > 0) {
    const sliderVal = Math.min(1000, Math.round((savedTime / savedDur) * 1000));
    syncSeekSliders(sliderVal);
  }

  pendingRestoreSeek = savedTime > 0 ? { trackId: restoredTrack.id, time: savedTime } : null;
  if (src) {
    el.audio.src = src;
  }
  syncVolumeUi();
  updateMediaSession(restoredTrack);
  playbackStateReady = true;
}

async function upgradeRestoredTrackToOffline() {
  const track = state.currentTrack;
  if (!track || !state.offlineIds.has(track.id)) return;
  const offlineMedia = await getOfflineMediaUrls(track.id);
  if (!offlineMedia || state.currentTrack?.id !== track.id) return;

  if (offlineMedia.artUrl) {
    track.art = offlineMedia.artUrl;
    el.playerArt.src = offlineMedia.artUrl;
    el.sheetArt.src = offlineMedia.artUrl;
    el.sheetBackdropImg.src = offlineMedia.artUrl;
  }
  updatePlayerOfflineIcon();

  if (offlineMedia.audioUrl && el.audio.paused) {
    if (state.activeObjectUrl && state.activeObjectUrl !== track.localUrl) {
      URL.revokeObjectURL(state.activeObjectUrl);
    }
    state.activeObjectUrl = offlineMedia.audioUrl;
    el.audio.src = offlineMedia.audioUrl;
  }
}

function playFromList(index) {
  if (index < 0 || index >= state.tracks.length) return;
  state.queue = [...state.tracks];
  playQueueIndex(index);
}

async function playQueueIndex(index) {
  if (index < 0 || index >= state.queue.length) return;
  const track = state.queue[index];
  pendingRestoreSeek = null;

  // Prefer locally cached offline audio (IndexedDB) so songs play even offline!
  let offlineMedia = null;
  if (state.offlineIds.has(track.id)) {
    offlineMedia = await getOfflineMediaUrls(track.id);
  }

  const src = offlineMedia?.audioUrl || track.localUrl || pickAudioUrl(track.downloadUrls, state.quality);
  if (!src) return;

  if (state.activeObjectUrl && state.activeObjectUrl !== track.localUrl) {
    URL.revokeObjectURL(state.activeObjectUrl);
  }
  state.activeObjectUrl = offlineMedia?.audioUrl || null;

  state.currentIndex = index;
  state.currentTrack = track;

  el.playerTitle.textContent = track.title;
  el.playerArtist.textContent = track.artist;
  el.sheetTitle.textContent = track.title;
  el.sheetArtist.textContent = track.artist;
  updateSheetSourceLabel(track, Boolean(offlineMedia));
  const artSrc = offlineMedia?.artUrl || track.art || "icon.svg";
  el.playerArt.src = artSrc;
  el.sheetArt.src = artSrc;
  el.sheetBackdropImg.src = artSrc;
  updatePlayerLikeIcon();
  updatePlayerOfflineIcon();
  renderTracksList();
  renderQueuePanel();
  if (activeSheetTab === "lyrics") {
    loadLyricsForTrack(track);
  } else {
    currentTrackLyrics = null;
    activeLyricIdx = -1;
  }

  el.audio.src = src;
  el.audio.volume = state.muted ? 0 : state.volume;
  savePlaybackState(true);

  try {
    await el.audio.play();
    updateMediaSession(track);
  } catch (err) {
    // Retry once with 160kbps/96kbps stream if high-bitrate CDN fails
    const fallbackSrc = !offlineMedia && !track.localUrl ? pickAudioUrl(track.downloadUrls, "160kbps") : "";
    if (fallbackSrc && fallbackSrc !== src) {
      try {
        el.audio.src = fallbackSrc;
        await el.audio.play();
        updateMediaSession(track);
        return;
      } catch {
        // Ignore fallback failure
      }
    }
    console.warn("Audio playback error:", err);
  }
}

function togglePlayPause() {
  if (!el.audio.src) {
    if (state.tracks.length > 0) playFromList(0);
    return;
  }
  if (el.audio.error && state.currentTrack && state.currentIndex >= 0) {
    const resumeAt = pendingRestoreSeek?.time || el.audio.currentTime || 0;
    playQueueIndex(state.currentIndex).then(() => {
      if (resumeAt > 0 && el.audio.duration > resumeAt) {
        el.audio.currentTime = resumeAt;
      }
    });
    return;
  }
  if (el.audio.paused) {
    el.audio.play().catch(() => {});
  } else {
    el.audio.pause();
  }
}

function playNextTrack() {
  if (state.queue.length === 0) return;

  if (state.repeat === "one") {
    el.audio.currentTime = 0;
    el.audio.play().catch(() => {});
    return;
  }

  let nextIdx;
  if (state.shuffle && state.queue.length > 1) {
    do {
      nextIdx = Math.floor(Math.random() * state.queue.length);
    } while (nextIdx === state.currentIndex);
  } else {
    nextIdx = state.currentIndex + 1;
    if (nextIdx >= state.queue.length) {
      if (state.repeat === "all") nextIdx = 0;
      else return;
    }
  }
  playQueueIndex(nextIdx);
}

function playPrevTrack() {
  if (state.queue.length === 0) return;
  if (el.audio.currentTime > 4) {
    el.audio.currentTime = 0;
    return;
  }
  const prevIdx = (state.currentIndex - 1 + state.queue.length) % state.queue.length;
  playQueueIndex(prevIdx);
}

function updateMediaSession(track) {
  if (!("mediaSession" in navigator) || !track) return;
  const artworkUrl = track.art && !track.art.startsWith("blob:") ? track.art : "";
  navigator.mediaSession.metadata = new MediaMetadata({
    title: track.title,
    artist: track.artist,
    album: track.album || "JD Player",
    artwork: artworkUrl
      ? [{ src: artworkUrl, sizes: "500x500", type: "image/jpeg" }]
      : [{ src: "icon-512.png", sizes: "512x512", type: "image/png" }]
  });
  navigator.mediaSession.setActionHandler("play", () => {
    if (el.audio.src) el.audio.play().catch(() => {});
  });
  navigator.mediaSession.setActionHandler("pause", () => el.audio.pause());
  navigator.mediaSession.setActionHandler("previoustrack", playPrevTrack);
  navigator.mediaSession.setActionHandler("nexttrack", playNextTrack);
  try {
    navigator.mediaSession.setActionHandler("seekto", (details) => {
      if (Number.isFinite(details.seekTime) && el.audio.duration) {
        pendingRestoreSeek = null;
        el.audio.currentTime = Math.max(0, Math.min(el.audio.duration, details.seekTime));
        savePlaybackState(true);
      }
    });
  } catch {
    // Ignore if seekto is unsupported
  }
  navigator.mediaSession.playbackState = el.audio.paused ? "paused" : "playing";
}

/* -------------------------------------------------------------------------- */
/* Liked Songs & Local Files                                                  */
/* -------------------------------------------------------------------------- */

function loadLikedSongs() {
  try {
    state.liked = JSON.parse(localStorage.getItem(LIKED_STORAGE_KEY) || "[]");
  } catch {
    state.liked = [];
  }
  el.likedCountBadge.textContent = String(state.liked.length);
}

function toggleLikeTrack(track) {
  if (!track || track.localUrl) return;
  const exists = state.liked.some((s) => s.id === track.id);
  if (exists) {
    state.liked = state.liked.filter((s) => s.id !== track.id);
  } else {
    state.liked.unshift(track);
  }
  localStorage.setItem(LIKED_STORAGE_KEY, JSON.stringify(state.liked));
  el.likedCountBadge.textContent = String(state.liked.length);
  updatePlayerLikeIcon();

  if (state.activeCollection === "liked") {
    setDisplayedTracks([...state.liked]);
  } else {
    renderTracksList();
  }
}

function updatePlayerLikeIcon() {
  const isLiked = state.currentTrack && state.liked.some((s) => s.id === state.currentTrack.id);
  [el.playerLikeBtn, el.sheetLikeBtn].forEach((btn) => {
    btn.innerHTML = SVG_HEART;
    btn.classList.toggle("liked", Boolean(isLiked));
  });
}

function updatePlayerOfflineIcon() {
  const track = state.currentTrack;
  const isSaved = track && state.offlineIds.has(track.id);
  const isBusy = track && state.offlineBusyIds.has(track.id);
  [el.playerOfflineBtn, el.sheetOfflineBtn].forEach((btn) => {
    btn.classList.toggle("offline-saved", Boolean(isSaved));
    btn.classList.toggle("offline-busy", Boolean(isBusy));
    btn.innerHTML = isBusy ? "..." : isSaved ? SVG_CHECK : SVG_DOWNLOAD;
    btn.title = isSaved ? "Saved offline (click to remove)" : "Save song for offline play";
  });
}

/* -------------------------------------------------------------------------- */
/* Custom User Playlists (Create with Custom Name & Save Songs)               */
/* -------------------------------------------------------------------------- */

function loadCustomPlaylists() {
  try {
    state.playlists = JSON.parse(localStorage.getItem(PLAYLISTS_STORAGE_KEY) || "[]");
  } catch {
    state.playlists = [];
  }
  renderMyPlaylistsNav();
}

function persistCustomPlaylists() {
  localStorage.setItem(PLAYLISTS_STORAGE_KEY, JSON.stringify(state.playlists));
  renderMyPlaylistsNav();
}

function renderMyPlaylistsNav() {
  el.myPlaylistsNav.innerHTML = "";
  if (state.playlists.length === 0) {
    el.myPlaylistsNav.innerHTML = `<div class="my-playlists-empty">No custom playlists yet</div>`;
  } else {
    for (const pl of state.playlists) {
      const btn = document.createElement("button");
      const key = `pl:${pl.id}`;
      btn.className = "nav-item" + (state.activeCollection === key ? " active" : "");
      btn.dataset.collection = key;
      btn.innerHTML = `<span class="nav-ico">${SVG_NOTE}</span><span>${escapeHtml(pl.name)}</span><span class="badge">${pl.songs.length}</span>`;
      btn.addEventListener("click", () => loadCollection(key));
      el.myPlaylistsNav.appendChild(btn);
    }
  }

  // Also keep custom playlists accessible on the mobile horizontal strip
  el.mobileEraStrip.querySelectorAll(".custom-era-pill").forEach((n) => n.remove());
  for (const pl of state.playlists) {
    const key = `pl:${pl.id}`;
    const pill = document.createElement("button");
    pill.className = "era-pill custom-era-pill" + (state.activeCollection === key ? " active" : "");
    pill.dataset.collection = key;
    pill.textContent = pl.name;
    pill.addEventListener("click", () => loadCollection(key));
    el.mobileEraStrip.appendChild(pill);
  }
}

function loadCustomPlaylistView(playlistId) {
  const pl = state.playlists.find((p) => p.id === playlistId);
  if (!pl) {
    loadCollection("discover");
    return;
  }
  el.sectionTag.textContent = "MY PLAYLIST";
  el.sectionTitle.textContent = pl.name;
  el.sectionSubtitle.textContent = `${pl.songs.length} songs saved • Click Save All Offline to listen without internet.`;
  el.playlistsSection.classList.add("hidden");
  el.deletePlaylistBtn.classList.remove("hidden");
  if (pl.songs.length > 0) el.saveAllOfflineBtn.classList.remove("hidden");
  setDisplayedTracks([...pl.songs]);
}

function openPlaylistModal(song = null) {
  state.pendingPlaylistSong = song;
  el.newPlaylistNameInput.value = "";
  if (song) {
    el.playlistModalSongLabel.textContent = `Song: ${song.title} — ${song.artist}`;
    el.playlistModalSongLabel.classList.remove("hidden");
  } else {
    el.playlistModalSongLabel.classList.add("hidden");
  }
  renderPlaylistModalList();
  el.playlistModal.classList.remove("hidden");
  pushOverlayHistory("playlistModal");
  setTimeout(() => el.newPlaylistNameInput.focus(), 50);
}

function closePlaylistModal(opts = {}) {
  const { skipHistoryBack = false } = opts;
  el.playlistModal.classList.add("hidden");
  state.pendingPlaylistSong = null;
  if (!skipHistoryBack) popOverlayHistory("playlistModal");
}

function renderPlaylistModalList() {
  el.playlistCheckList.innerHTML = "";
  if (state.playlists.length === 0) {
    el.playlistCheckList.innerHTML = `<div class="my-playlists-empty">Type a playlist name above and click Create &amp; Save.</div>`;
    return;
  }

  const song = state.pendingPlaylistSong;
  for (const pl of state.playlists) {
    const hasSong = song ? pl.songs.some((s) => s.id === song.id) : false;
    const item = document.createElement("button");
    item.type = "button";
    item.className = "playlist-pick-item" + (hasSong ? " has-song" : "");
    item.innerHTML = `
      <span class="playlist-pick-left">
        <span>${hasSong ? SVG_CHECK : SVG_PLUS}</span>
        <span class="playlist-pick-name">${escapeHtml(pl.name)}</span>
      </span>
      <span class="meta-text">${pl.songs.length} songs</span>
    `;
    item.addEventListener("click", () => {
      if (!song) {
        closePlaylistModal({ skipHistoryBack: true });
        loadCollection(`pl:${pl.id}`);
        return;
      }
      if (hasSong) {
        pl.songs = pl.songs.filter((s) => s.id !== song.id);
      } else {
        pl.songs.unshift(song);
      }
      persistCustomPlaylists();
      renderPlaylistModalList();
      if (state.activeCollection === `pl:${pl.id}`) {
        loadCustomPlaylistView(pl.id);
      }
    });
    el.playlistCheckList.appendChild(item);
  }
}

function createPlaylistAndMaybeSaveSong(name) {
  const cleanName = (name || "").trim();
  if (!cleanName) return;

  let existing = state.playlists.find((p) => p.name.toLowerCase() === cleanName.toLowerCase());
  if (!existing) {
    existing = {
      id: "pl-" + Date.now(),
      name: cleanName,
      songs: []
    };
    state.playlists.unshift(existing);
  }

  const song = state.pendingPlaylistSong;
  if (song && !existing.songs.some((s) => s.id === song.id)) {
    existing.songs.unshift(song);
  }

  persistCustomPlaylists();
  el.newPlaylistNameInput.value = "";
  renderPlaylistModalList();

  if (!song) {
    closePlaylistModal({ skipHistoryBack: true });
    loadCollection(`pl:${existing.id}`);
  }
}

function removeSongFromCustomPlaylist(playlistId, songId) {
  const pl = state.playlists.find((p) => p.id === playlistId);
  if (!pl) return;
  pl.songs = pl.songs.filter((s) => s.id !== songId);
  persistCustomPlaylists();
  loadCustomPlaylistView(playlistId);
}

function deleteActiveCustomPlaylist() {
  if (!state.activeCollection.startsWith("pl:")) return;
  const plId = state.activeCollection.slice(3);
  state.playlists = state.playlists.filter((p) => p.id !== plId);
  persistCustomPlaylists();
  loadCollection("discover");
}

/* -------------------------------------------------------------------------- */
/* Offline Music Store (IndexedDB Audio + Artwork Blobs)                      */
/* -------------------------------------------------------------------------- */

function openOfflineDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(OFFLINE_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(OFFLINE_STORE)) {
        db.createObjectStore(OFFLINE_STORE, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function updateOfflineStorageUi(totalBytes = 0) {
  if (!el.offlineStorageText || !el.offlinePersistBadge) return;
  const count = state.offlineTracks.length;
  let extra = "";
  let persisted = false;
  try {
    if (navigator.storage?.persisted) {
      persisted = await navigator.storage.persisted();
    }
    if (navigator.storage?.estimate) {
      const est = await navigator.storage.estimate();
      if (est?.quota) {
        const avail = Math.max(0, est.quota - (est.usage || 0));
        extra = ` • ${formatBytes(avail)} free on device`;
      }
    }
  } catch {
    // Ignore storage estimate errors
  }
  el.offlinePersistBadge.textContent = persisted ? "Persistent Device Storage" : "Local Device Storage";
  el.offlineStorageText.textContent = `${count} song${count === 1 ? "" : "s"} • ${formatBytes(totalBytes)} stored on device${extra}`;
  if (el.exportAllOfflineBtn) el.exportAllOfflineBtn.disabled = count === 0;
  if (el.clearAllOfflineBtn) el.clearAllOfflineBtn.disabled = count === 0;
}

async function refreshOfflineLibrary() {
  try {
    const db = await openOfflineDb();
    const records = await new Promise((resolve, reject) => {
      const tx = db.transaction(OFFLINE_STORE, "readonly");
      const req = tx.objectStore(OFFLINE_STORE).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
    records.sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
    state.offlineIds = new Set(records.map((r) => r.id));
    let totalBytes = 0;
    state.offlineTracks = records.map((r) => {
      const bytes = r.sizeBytes || (r.audioBlob?.size || 0) + (r.artBlob?.size || 0);
      totalBytes += bytes;
      return {
        id: r.id,
        title: r.title,
        artist: r.artist,
        album: r.album || "Offline Library",
        year: r.year || "",
        language: "hindi",
        duration: r.duration || 0,
        sizeBytes: bytes,
        art: r.artBlob ? URL.createObjectURL(r.artBlob) : r.art || "",
        remoteArt: r.art || "",
        downloadUrls: r.downloadUrls || [],
        localUrl: ""
      };
    });
    el.offlineCountBadge.textContent = String(state.offlineTracks.length);
    await updateOfflineStorageUi(totalBytes);
  } catch {
    state.offlineIds = new Set();
    state.offlineTracks = [];
  }
}

async function getOfflineRecord(trackId) {
  try {
    const db = await openOfflineDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(OFFLINE_STORE, "readonly");
      const req = tx.objectStore(OFFLINE_STORE).get(trackId);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

async function getOfflineMediaUrls(trackId) {
  const rec = await getOfflineRecord(trackId);
  if (!rec || !rec.audioBlob) return null;
  return {
    audioUrl: URL.createObjectURL(rec.audioBlob),
    artUrl: rec.artBlob ? URL.createObjectURL(rec.artBlob) : ""
  };
}

async function exportOfflineSongToDevice(track) {
  const rec = await getOfflineRecord(track.id);
  if (!rec || !rec.audioBlob) {
    showToast("Download song first to save file");
    return;
  }
  const safeBase = `${rec.title || "song"} - ${rec.artist || "JD Player"}`
    .replace(/[\\/:*?"<>|]/g, "_")
    .slice(0, 80);
  const ext = (rec.audioBlob.type || "").includes("mpeg") ? "mp3" : "m4a";
  const url = URL.createObjectURL(rec.audioBlob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${safeBase}.${ext}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  showToast(`Saved to device: ${safeBase}.${ext}`);
}

async function exportAllOfflineToDevice() {
  if (state.offlineTracks.length === 0) return;
  showToast(`Exporting ${state.offlineTracks.length} files to Downloads...`);
  for (const track of state.offlineTracks) {
    await exportOfflineSongToDevice(track);
    await new Promise((r) => setTimeout(r, 320));
  }
}

let clearOfflineArmed = false;
let clearOfflineTimer = null;
async function handleClearAllOfflineClick() {
  if (state.offlineTracks.length === 0) return;
  if (!clearOfflineArmed) {
    clearOfflineArmed = true;
    el.clearAllOfflineBtn.textContent = "Confirm Clear All";
    clearTimeout(clearOfflineTimer);
    clearOfflineTimer = setTimeout(() => {
      clearOfflineArmed = false;
      el.clearAllOfflineBtn.textContent = "Clear All";
    }, 3500);
    return;
  }
  clearOfflineArmed = false;
  clearTimeout(clearOfflineTimer);
  el.clearAllOfflineBtn.textContent = "Clear All";

  try {
    const db = await openOfflineDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(OFFLINE_STORE, "readwrite");
      tx.objectStore(OFFLINE_STORE).clear();
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    await refreshOfflineLibrary();
    updatePlayerOfflineIcon();
    if (state.activeCollection === "offline") {
      setDisplayedTracks([]);
      el.sectionSubtitle.textContent = "Device offline storage cleared.";
    } else {
      renderTracksList();
    }
    showToast("Cleared all offline songs from device");
  } catch {
    showToast("Could not clear offline storage");
  }
}

async function saveSongOffline(track) {
  if (!track || track.localUrl || state.offlineBusyIds.has(track.id)) return;
  const audioUrl = pickAudioUrl(track.downloadUrls, state.quality);
  if (!audioUrl) return;

  state.offlineBusyIds.add(track.id);
  updatePlayerOfflineIcon();
  renderTracksList();

  try {
    const audioRes = await fetch(audioUrl);
    if (!audioRes.ok) throw new Error(`HTTP ${audioRes.status}`);
    const audioBlob = await audioRes.blob();

    let artBlob = null;
    if (track.art && track.art.startsWith("http")) {
      try {
        const artRes = await fetch(track.art);
        if (artRes.ok) artBlob = await artRes.blob();
      } catch {
        artBlob = null;
      }
    }

    if (navigator.storage?.persist) {
      navigator.storage.persist().catch(() => {});
    }
    const sizeBytes = audioBlob.size + (artBlob?.size || 0);
    const db = await openOfflineDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(OFFLINE_STORE, "readwrite");
      tx.objectStore(OFFLINE_STORE).put({
        id: track.id,
        title: track.title,
        artist: track.artist,
        album: track.album || "",
        year: track.year || "",
        duration: track.duration || 0,
        sizeBytes,
        art: track.art || "",
        downloadUrls: track.downloadUrls || [],
        audioBlob,
        artBlob,
        savedAt: Date.now()
      });
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });

    await refreshOfflineLibrary();
    showToast(`Saved on device (${formatBytes(sizeBytes)})`);
  } catch (err) {
    console.warn("Offline save failed:", err);
  } finally {
    state.offlineBusyIds.delete(track.id);
    updatePlayerOfflineIcon();
    renderTracksList();
  }
}

async function removeSongOffline(trackId) {
  try {
    const db = await openOfflineDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(OFFLINE_STORE, "readwrite");
      tx.objectStore(OFFLINE_STORE).delete(trackId);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    await refreshOfflineLibrary();
    updatePlayerOfflineIcon();
    if (state.activeCollection === "offline") {
      setDisplayedTracks([...state.offlineTracks]);
      el.sectionSubtitle.textContent =
        state.offlineTracks.length > 0
          ? `${state.offlineTracks.length} saved songs ready to play without internet.`
          : "Save any song using the ⬇ Offline button to play without internet.";
    } else {
      renderTracksList();
    }
  } catch {
    // Ignore delete error
  }
}

async function saveDisplayedSongsOffline() {
  const list = state.tracks.filter((t) => !t.localUrl && !state.offlineIds.has(t.id));
  if (list.length === 0) return;
  el.saveAllOfflineBtn.disabled = true;
  el.saveAllOfflineBtn.textContent = `Saving 0 / ${list.length}...`;
  let done = 0;
  for (const track of list) {
    await saveSongOffline(track);
    done += 1;
    el.saveAllOfflineBtn.textContent = `Saving ${done} / ${list.length}...`;
  }
  el.saveAllOfflineBtn.disabled = false;
  el.saveAllOfflineBtn.textContent = "⬇ Save All Offline";
}

function updateNetworkStatusUi() {
  el.networkBadge.classList.toggle("hidden", navigator.onLine);
}

/* -------------------------------------------------------------------------- */
/* Live Search Suggestions (Local Instant + Debounced Online Songs)           */
/* -------------------------------------------------------------------------- */

let suggestDebounceTimer = null;
let suggestAbortCtrl = null;
let suggestHighlightIdx = -1;

function getRecentSearches() {
  try {
    return JSON.parse(localStorage.getItem(RECENT_SEARCHES_KEY) || "[]");
  } catch {
    return [];
  }
}

function getDismissedSearchTerms() {
  try {
    return JSON.parse(localStorage.getItem(DISMISSED_SEARCHES_KEY) || "[]");
  } catch {
    return [];
  }
}

function syncSearchClearBtn() {
  if (!el.searchClearBtn) return;
  el.searchClearBtn.classList.toggle("hidden", el.searchInput.value.length === 0);
}

function saveRecentSearch(query) {
  const clean = query.trim();
  if (!clean) return;
  const list = getRecentSearches().filter((q) => q.toLowerCase() !== clean.toLowerCase());
  list.unshift(clean);
  localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(list.slice(0, 8)));

  const dismissed = getDismissedSearchTerms().filter((q) => q.toLowerCase() !== clean.toLowerCase());
  localStorage.setItem(DISMISSED_SEARCHES_KEY, JSON.stringify(dismissed));
}

function deleteSearchTerm(term) {
  const clean = (term || "").trim().toLowerCase();
  if (!clean) return;

  const nextRecent = getRecentSearches().filter((q) => q.toLowerCase() !== clean);
  localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(nextRecent));

  const isPopular = POPULAR_SEARCH_TERMS.some((p) => p.toLowerCase() === clean);
  if (isPopular) {
    const dismissed = getDismissedSearchTerms().filter((q) => q.toLowerCase() !== clean);
    dismissed.push(term.trim());
    localStorage.setItem(DISMISSED_SEARCHES_KEY, JSON.stringify(dismissed));
  }

  handleSearchInputTyping();
}

function hideSearchSuggestions() {
  el.searchSuggestions.classList.add("hidden");
  el.searchSuggestions.innerHTML = "";
  suggestHighlightIdx = -1;
}

function getLocalMatches(raw) {
  const q = raw.trim().toLowerCase();
  const recent = getRecentSearches();
  const dismissedSet = new Set(getDismissedSearchTerms().map((d) => d.toLowerCase()));
  const visiblePopular = POPULAR_SEARCH_TERMS.filter((t) => !dismissedSet.has(t.toLowerCase()));

  if (!q) {
    return {
      queries: recent.length > 0 ? recent.slice(0, 5) : visiblePopular.slice(0, 5),
      label: recent.length > 0 ? "Recent Searches" : "Popular Searches",
      localSongs: []
    };
  }

  const combinedTerms = Array.from(new Set([...recent, ...visiblePopular]));
  const matchedTerms = combinedTerms
    .filter((t) => t.toLowerCase().includes(q))
    .slice(0, 4);

  const localPool = [...state.offlineTracks, ...state.liked];
  const seen = new Set();
  const localSongs = [];
  for (const s of localPool) {
    if (seen.has(s.id)) continue;
    if (s.title.toLowerCase().includes(q) || s.artist.toLowerCase().includes(q)) {
      seen.add(s.id);
      localSongs.push(s);
      if (localSongs.length >= 3) break;
    }
  }

  return { queries: matchedTerms, label: "Suggestions", localSongs };
}

function renderSuggestionsDropdown({ queries, label, localSongs, onlineSongs, query }) {
  const box = el.searchSuggestions;
  box.innerHTML = "";
  suggestHighlightIdx = -1;

  let totalItems = 0;

  if (queries.length > 0) {
    const lbl = document.createElement("div");
    lbl.className = "suggest-group-label";
    lbl.textContent = label;
    box.appendChild(lbl);

    for (const term of queries) {
      const row = document.createElement("div");
      row.className = "suggest-row";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "suggest-item";
      btn.innerHTML = `
        <span class="suggest-ico">${SVG_SEARCH}</span>
        <span class="suggest-text">
          <div class="suggest-title">${escapeHtml(term)}</div>
          <div class="suggest-sub">Search songs &amp; playlists</div>
        </span>
      `;
      btn.addEventListener("click", () => performSearch(term));

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "suggest-del-btn";
      delBtn.title = "Delete search";
      delBtn.setAttribute("aria-label", `Delete search ${term}`);
      delBtn.innerHTML = SVG_CLOSE;
      delBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        deleteSearchTerm(term);
        el.searchInput.focus();
      });

      row.appendChild(btn);
      row.appendChild(delBtn);
      box.appendChild(row);
      totalItems += 1;
    }
  }

  const combinedSongs = [];
  const seenIds = new Set();
  for (const s of [...localSongs, ...(onlineSongs || [])]) {
    if (!seenIds.has(s.id)) {
      seenIds.add(s.id);
      combinedSongs.push(s);
    }
  }

  if (combinedSongs.length > 0) {
    const lbl = document.createElement("div");
    lbl.className = "suggest-group-label";
    lbl.textContent = "Songs";
    box.appendChild(lbl);

    combinedSongs.slice(0, 6).forEach((song) => {
      const isOff = state.offlineIds.has(song.id);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "suggest-item";
      btn.innerHTML = `
        <img class="suggest-thumb" src="${escapeHtml(song.art || "icon.svg")}" alt="" />
        <span class="suggest-text">
          <div class="suggest-title">${escapeHtml(song.title)}</div>
          <div class="suggest-sub">${escapeHtml(song.artist)}${song.year ? ` &bull; ${escapeHtml(song.year)}` : ""}</div>
        </span>
        <span class="suggest-badge">${isOff ? "Offline" : "Play"}</span>
      `;
      btn.addEventListener("click", () => {
        hideSearchSuggestions();
        saveRecentSearch(song.title);
        state.queue = [song, ...state.tracks.filter((t) => t.id !== song.id)];
        playQueueIndex(0);
      });
      box.appendChild(btn);
      totalItems += 1;
    });
  } else if (query && query.length >= 2 && navigator.onLine && onlineSongs === null) {
    const loading = document.createElement("div");
    loading.className = "suggest-group-label";
    loading.textContent = "Searching songs...";
    box.appendChild(loading);
    totalItems += 1;
  }

  box.classList.toggle("hidden", totalItems === 0);
}

function handleSearchInputTyping() {
  syncSearchClearBtn();
  const raw = el.searchInput.value;
  const trimmed = raw.trim();

  if (suggestDebounceTimer) clearTimeout(suggestDebounceTimer);
  if (suggestAbortCtrl) {
    suggestAbortCtrl.abort();
    suggestAbortCtrl = null;
  }

  const localData = getLocalMatches(raw);
  renderSuggestionsDropdown({
    ...localData,
    onlineSongs: trimmed.length >= 2 && navigator.onLine ? null : [],
    query: trimmed
  });

  if (trimmed.length < 2 || !navigator.onLine) return;

  suggestDebounceTimer = setTimeout(async () => {
    suggestAbortCtrl = new AbortController();
    const currentSignal = suggestAbortCtrl.signal;
    try {
      const onlineSongs = await fetchSongsQuery(trimmed, 6, currentSignal);
      if (el.searchInput.value.trim() !== trimmed) return;
      renderSuggestionsDropdown({
        ...getLocalMatches(trimmed),
        onlineSongs,
        query: trimmed
      });
    } catch (err) {
      if (err?.name !== "AbortError") {
        // Ignore transient network errors while typing
      }
    }
  }, 220);
}

function handleSearchInputKeydown(e) {
  if (el.searchSuggestions.classList.contains("hidden")) return;
  const items = Array.from(el.searchSuggestions.querySelectorAll(".suggest-item"));
  if (items.length === 0) return;

  if (e.key === "ArrowDown") {
    e.preventDefault();
    suggestHighlightIdx = (suggestHighlightIdx + 1) % items.length;
    items.forEach((it, idx) => {
      const active = idx === suggestHighlightIdx;
      it.classList.toggle("highlighted", active);
      it.closest(".suggest-row")?.classList.toggle("highlighted-row", active);
    });
    items[suggestHighlightIdx].scrollIntoView({ block: "nearest" });
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    suggestHighlightIdx = (suggestHighlightIdx - 1 + items.length) % items.length;
    items.forEach((it, idx) => {
      const active = idx === suggestHighlightIdx;
      it.classList.toggle("highlighted", active);
      it.closest(".suggest-row")?.classList.toggle("highlighted-row", active);
    });
    items[suggestHighlightIdx].scrollIntoView({ block: "nearest" });
  } else if (e.key === "Enter" && suggestHighlightIdx >= 0) {
    e.preventDefault();
    items[suggestHighlightIdx].click();
  } else if (e.key === "Escape") {
    hideSearchSuggestions();
  }
}

/* -------------------------------------------------------------------------- */
/* Mobile Drawer, Full-Screen Sheet & PWA Install                             */
/* -------------------------------------------------------------------------- */

function openMobileDrawer() {
  el.sidebar.classList.add("open");
  el.drawerBackdrop.classList.remove("hidden");
  pushOverlayHistory("drawer");
}

function closeMobileDrawer(opts = {}) {
  const { skipHistoryBack = false } = opts;
  el.sidebar.classList.remove("open");
  el.drawerBackdrop.classList.add("hidden");
  if (!skipHistoryBack) popOverlayHistory("drawer");
}

let activeSheetTab = "art"; // "art" | "lyrics" | "queue"
const lyricsCache = new Map();
let currentTrackLyrics = null; // { synced: Array<{time, text}>, plain: string[] }
let activeLyricIdx = -1;

function cleanTrackTitleForLyrics(title) {
  return String(title || "")
    .replace(/\s*\([^)]*\)\s*/g, " ")
    .replace(/\s*\[[^\]]*\]\s*/g, " ")
    .replace(/\s*-\s*from\s+.*$/i, "")
    .replace(/\s+/g, " ")
    .trim();
}

function parseLrcLyrics(lrcText) {
  if (!lrcText) return [];
  const lines = [];
  for (const rawLine of lrcText.split(/\r?\n/)) {
    const match = rawLine.match(/^\[(\d+):(\d+(?:\.\d+)?)\]\s*(.*)$/);
    if (!match) continue;
    const mins = parseInt(match[1], 10);
    const secs = parseFloat(match[2]);
    const text = (match[3] || "").trim();
    if (!text) continue;
    lines.push({ time: mins * 60 + secs, text });
  }
  return lines;
}

function renderLyricsPanel() {
  const box = el.lyricsScrollBox;
  if (!box) return;
  box.innerHTML = "";
  activeLyricIdx = -1;

  if (!currentTrackLyrics) return;

  if (currentTrackLyrics.synced.length > 0) {
    el.lyricsStatusText.textContent = "Synced Lyrics • Tap a line to jump";
    currentTrackLyrics.synced.forEach((line, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "lyric-line";
      btn.dataset.lidx = String(idx);
      btn.textContent = line.text;
      btn.addEventListener("click", () => {
        if (el.audio.src) {
          el.audio.currentTime = line.time;
          if (el.audio.paused) el.audio.play().catch(() => {});
        }
      });
      box.appendChild(btn);
    });
    syncLyricsHighlight(el.audio.currentTime || 0);
  } else if (currentTrackLyrics.plain.length > 0) {
    el.lyricsStatusText.textContent = "Lyrics";
    for (const lineText of currentTrackLyrics.plain) {
      const p = document.createElement("div");
      p.className = "lyric-line plain";
      p.textContent = lineText;
      box.appendChild(p);
    }
  } else {
    el.lyricsStatusText.textContent = "No lyrics found for this track";
  }
}

async function loadLyricsForTrack(track) {
  if (!track) {
    el.lyricsStatusText.textContent = "Play a song to view lyrics";
    el.lyricsScrollBox.innerHTML = "";
    return;
  }

  if (lyricsCache.has(track.id)) {
    currentTrackLyrics = lyricsCache.get(track.id);
    renderLyricsPanel();
    return;
  }

  const trackIdAtReq = track.id;
  currentTrackLyrics = null;
  el.lyricsStatusText.textContent = "Loading lyrics...";
  el.lyricsScrollBox.innerHTML = "";

  const cleanTitle = cleanTrackTitleForLyrics(track.title);
  const firstArtist = String(track.artist || "").split(",")[0].trim();

  try {
    let best = null;
    if (cleanTitle && firstArtist && track.duration > 0) {
      const getUrl = `https://lrclib.net/api/get?track_name=${encodeURIComponent(cleanTitle)}&artist_name=${encodeURIComponent(firstArtist)}&duration=${Math.round(track.duration)}`;
      const res = await fetch(getUrl);
      if (res.ok) best = await res.json();
    }
    if (!best || (!best.syncedLyrics && !best.plainLyrics)) {
      const searchRes = await fetch(`https://lrclib.net/api/search?q=${encodeURIComponent(`${cleanTitle} ${firstArtist}`)}`);
      if (searchRes.ok) {
        const list = await searchRes.json();
        if (Array.isArray(list) && list.length > 0) {
          best = list.find((x) => x.syncedLyrics) || list.find((x) => x.plainLyrics) || null;
        }
      }
    }

    const parsed = {
      synced: best?.syncedLyrics ? parseLrcLyrics(best.syncedLyrics) : [],
      plain: best?.plainLyrics
        ? best.plainLyrics
            .split(/\r?\n/)
            .map((l) => l.trim())
            .filter(Boolean)
        : []
    };
    lyricsCache.set(trackIdAtReq, parsed);
    if (state.currentTrack?.id === trackIdAtReq) {
      currentTrackLyrics = parsed;
      renderLyricsPanel();
    }
  } catch {
    if (state.currentTrack?.id === trackIdAtReq) {
      el.lyricsStatusText.textContent = "Lyrics unavailable right now";
    }
  }
}

function syncLyricsHighlight(currentSec) {
  if (activeSheetTab !== "lyrics" || !currentTrackLyrics || currentTrackLyrics.synced.length === 0) return;
  const lines = currentTrackLyrics.synced;
  let matchIdx = -1;
  for (let i = 0; i < lines.length; i++) {
    if (currentSec + 0.25 >= lines[i].time) {
      matchIdx = i;
    } else {
      break;
    }
  }
  if (matchIdx === activeLyricIdx) return;
  activeLyricIdx = matchIdx;
  const nodes = el.lyricsScrollBox.querySelectorAll(".lyric-line");
  nodes.forEach((n, idx) => n.classList.toggle("active", idx === matchIdx));
  if (matchIdx >= 0 && nodes[matchIdx]) {
    nodes[matchIdx].scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

function playNextInQueue(track) {
  if (!track) return;
  if (state.queue.length === 0 || state.currentIndex < 0) {
    state.queue = [track];
    playQueueIndex(0);
    showToast(`Playing: ${track.title}`);
    return;
  }

  const before = state.queue.slice(0, state.currentIndex + 1);
  const after = state.queue.slice(state.currentIndex + 1).filter((t) => t.id !== track.id);
  state.queue = [...before, track, ...after];
  renderQueuePanel();
  savePlaybackState(true);
  showToast(`Playing next: ${track.title}`);
}

function renderQueuePanel() {
  if (!el.queueListBox || !el.queueSummaryText) return;
  el.queueListBox.innerHTML = "";
  if (state.queue.length === 0) {
    el.queueSummaryText.textContent = "Queue is empty";
    el.queueListBox.innerHTML = `<div class="empty-msg">Tap the Play Next button on any song to build your queue.</div>`;
    return;
  }

  const upcomingCount = Math.max(0, state.queue.length - Math.max(0, state.currentIndex) - 1);
  el.queueSummaryText.textContent = `Playing • ${upcomingCount} upcoming`;

  const startIdx = Math.max(0, state.currentIndex);
  state.queue.slice(startIdx, startIdx + 60).forEach((track, offset) => {
    const qIdx = startIdx + offset;
    const isNow = qIdx === state.currentIndex;
    const row = document.createElement("div");
    row.className = "queue-row" + (isNow ? " active" : "");
    row.innerHTML = `
      <img class="queue-row-img" src="${escapeHtml(track.art || "icon.svg")}" alt="" loading="lazy" />
      <div class="queue-row-meta">
        <div class="queue-row-title">${escapeHtml(track.title)}</div>
        <div class="queue-row-sub">${isNow ? "Now Playing • " : ""}${escapeHtml(track.artist)}</div>
      </div>
      ${!isNow ? `<button type="button" class="icon-btn q-rm-btn" title="Remove from queue">${SVG_CLOSE}</button>` : ""}
    `;
    row.addEventListener("click", (e) => {
      if (e.target.closest(".q-rm-btn")) return;
      playQueueIndex(qIdx);
    });
    const rmBtn = row.querySelector(".q-rm-btn");
    if (rmBtn) {
      rmBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        state.queue.splice(qIdx, 1);
        renderQueuePanel();
        savePlaybackState(true);
      });
    }
    el.queueListBox.appendChild(row);
  });
}

function syncSeekSliders(val) {
  const pct = `${Math.max(0, Math.min(100, (Number(val) || 0) / 10))}%`;
  el.seekSlider.value = val;
  el.sheetSeekSlider.value = val;
  el.seekSlider.style.setProperty("--seek-pct", pct);
  el.sheetSeekSlider.style.setProperty("--seek-pct", pct);
}

function setSheetTab(tab) {
  activeSheetTab = tab;
  el.mobilePlayerSheet?.setAttribute("data-sheettab", tab);
  document.querySelectorAll(".sheet-tab-btn").forEach((btn) => {
    const active = btn.dataset.sheettab === tab;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", active ? "true" : "false");
  });
  el.sheetArtWrap.classList.toggle("hidden", tab !== "art");
  el.sheetLyricsPanel.classList.toggle("hidden", tab !== "lyrics");
  el.sheetQueuePanel.classList.toggle("hidden", tab !== "queue");

  if (el.sheetLyricsTabTrigger) {
    const isLyrics = tab === "lyrics";
    el.sheetLyricsTabTrigger.classList.toggle("active", isLyrics);
    el.sheetLyricsTabTrigger.querySelector("span").textContent = isLyrics ? "PLAYER" : "LYRICS";
  }

  if (tab === "lyrics") {
    loadLyricsForTrack(state.currentTrack);
  } else if (tab === "queue") {
    renderQueuePanel();
  }
}

function openMobileSheet(initialTab = null) {
  const sheet = el.mobilePlayerSheet;
  const wasHidden = sheet.classList.contains("hidden");
  sheet.style.transition = "";
  sheet.style.transform = "";
  sheet.style.opacity = "";
  sheet.classList.remove("hidden");
  sheet.classList.toggle("is-playing", !el.audio.paused);
  if (wasHidden) pushOverlayHistory("sheet");
  if (initialTab) setSheetTab(initialTab);
  else if (activeSheetTab === "lyrics") loadLyricsForTrack(state.currentTrack);
  else if (activeSheetTab === "queue") renderQueuePanel();
}

function closeMobileSheet(opts = {}) {
  const { skipHistoryBack = false } = opts;
  const sheet = el.mobilePlayerSheet;
  sheet.classList.add("hidden");
  sheet.style.transition = "";
  sheet.style.transform = "";
  sheet.style.opacity = "";
  if (!skipHistoryBack) popOverlayHistory("sheet");
}

function setupSheetDragMinimize() {
  const sheet = el.mobilePlayerSheet;
  let dragging = false;
  let startY = 0;
  let startTime = 0;
  let currentDelta = 0;

  const isInteractiveTarget = (target) =>
    Boolean(target && target.closest("button, input, select, a, textarea, .lyrics-scroll, .queue-scroll"));

  const beginDrag = (y, target) => {
    if (sheet.classList.contains("hidden") || isInteractiveTarget(target)) return;
    dragging = true;
    startY = y;
    startTime = Date.now();
    currentDelta = 0;
    sheet.style.transition = "none";
  };

  const moveDrag = (y) => {
    if (!dragging) return;
    currentDelta = Math.max(0, y - startY);
    sheet.style.transform = `translateY(${currentDelta}px)`;
    sheet.style.opacity = String(Math.max(0.55, 1 - currentDelta / 650));
  };

  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    const elapsed = Date.now() - startTime;
    const shouldMinimize = currentDelta > 105 || (currentDelta > 45 && elapsed < 260);

    if (shouldMinimize) {
      sheet.style.transition = "transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease";
      sheet.style.transform = "translateY(100%)";
      sheet.style.opacity = "0";
      setTimeout(() => {
        closeMobileSheet();
      }, 220);
    } else {
      sheet.style.transition = "transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.25s ease";
      sheet.style.transform = "translateY(0px)";
      sheet.style.opacity = "1";
    }
  };

  sheet.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length === 1) beginDrag(e.touches[0].clientY, e.target);
    },
    { passive: true }
  );

  sheet.addEventListener(
    "touchmove",
    (e) => {
      if (!dragging || e.touches.length !== 1) return;
      if (e.touches[0].clientY > startY) {
        e.preventDefault();
      }
      moveDrag(e.touches[0].clientY);
    },
    { passive: false }
  );

  sheet.addEventListener("touchend", endDrag);
  sheet.addEventListener("touchcancel", endDrag);

  sheet.addEventListener("mousedown", (e) => {
    if (e.button === 0) beginDrag(e.clientY, e.target);
  });
  window.addEventListener("mousemove", (e) => {
    if (dragging) moveDrag(e.clientY);
  });
  window.addEventListener("mouseup", endDrag);
}

function isRunningStandalone() {
  return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
}

function isIosSafari() {
  const ua = navigator.userAgent || "";
  const isIos = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  return isIos;
}

function updateInstallButtonUi() {
  if (isRunningStandalone()) {
    el.installAppBtn.textContent = "Installed ✓";
    el.installAppBtn.classList.add("installed");
    el.installAppBtn.disabled = true;
  }
}

async function handleInstallClick() {
  if (isRunningStandalone()) return;

  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    const choice = await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    if (choice?.outcome === "accepted") {
      el.installAppBtn.textContent = "Installed ✓";
      el.installAppBtn.classList.add("installed");
    }
    return;
  }

  // Fallback modal for iPhone / iPad Safari, local HTTP LAN IP, or browsers without native prompt ready
  if (isIosSafari()) {
    el.installModalBody.innerHTML = `
      <p>Install <strong>JD Player</strong> on your iPhone or iPad Home Screen for full-screen, ad-free music:</p>
      <ol>
        <li>Tap the <strong>Share</strong> button (<strong>&#8679;</strong> square with arrow) at the bottom/top of Safari.</li>
        <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
        <li>Tap <strong>Add</strong> in the top-right corner.</li>
      </ol>
    `;
  } else if (!window.isSecureContext) {
    const originUrl = escapeHtml(window.location.origin);
    el.installModalBody.innerHTML = `
      <p>Android Chrome blocks full APK installs on plain <code>http://</code> local Wi-Fi test links (that is why Chrome shows <em>&ldquo;This app cannot be installed&rdquo;</em>).</p>
      <ol>
        <li><strong>Fastest (works right now):</strong> Open Chrome <strong>&#8942;</strong> menu &rarr; <strong>Add to Home screen</strong> &rarr; choose <strong>Create shortcut</strong>.</li>
        <li><strong>Full App Install for testing:</strong> Open <code>chrome://flags/#unsafely-treat-insecure-origin-as-secure</code> in phone Chrome, set it to <strong>Enabled</strong>, enter <code>${originUrl}</code>, tap <strong>Relaunch</strong>, then tap <strong>Get App</strong>.</li>
      </ol>
    `;
  } else {
    el.installModalBody.innerHTML = `
      <p>Install <strong>JD Player</strong> as an app on your phone, tablet, or laptop:</p>
      <ol>
        <li>In <strong>Chrome</strong> or <strong>Edge</strong>, look for the <strong>Install</strong> icon in the address bar (or open the browser <strong>&#8942;</strong> menu).</li>
        <li>Click <strong>Install JD Player</strong> (or <strong>Add to Home screen</strong> on Android).</li>
      </ol>
    `;
  }
  el.installModal.classList.remove("hidden");
  pushOverlayHistory("installModal");
}

function closeInstallModal(opts = {}) {
  const { skipHistoryBack = false } = opts;
  el.installModal.classList.add("hidden");
  if (!skipHistoryBack) popOverlayHistory("installModal");
}

let updatePromptShownThisLoad = false;
let isApplyingUpdate = false;
let pendingUpdateSig = null;
let pendingWaitingWorker = null;

function showUpdateModalOnce(sig, waitingWorker = null) {
  if (waitingWorker && !pendingWaitingWorker) {
    pendingWaitingWorker = waitingWorker;
  }
  if (!el.updateModal || isApplyingUpdate || updatePromptShownThisLoad) return;
  const cleanSig = String(sig || "sw-update");
  try {
    if (localStorage.getItem(UPDATE_ACK_KEY) === cleanSig) return;
    localStorage.setItem(UPDATE_ACK_KEY, cleanSig);
    if (cleanSig.startsWith("shell:")) {
      localStorage.setItem(SHELL_SIG_KEY, cleanSig);
    }
  } catch {
    // Ignore storage errors
  }

  updatePromptShownThisLoad = true;
  pendingUpdateSig = cleanSig;
  if (waitingWorker) pendingWaitingWorker = waitingWorker;

  el.updateModalTitle.textContent = "Update Available";
  el.updateModalTag.textContent = "New version ready";
  el.updateModalBody.innerHTML =
    "A new update of <strong>JD Player</strong> is ready with the latest changes.";
  el.updateProgressRow.classList.add("hidden");
  el.updateModalFoot.classList.remove("hidden");
  el.closeUpdateModalBtn.classList.remove("hidden");
  el.applyUpdateBtn.disabled = false;
  el.dismissUpdateBtn.disabled = false;
  el.updateModal.classList.remove("hidden");
  pushOverlayHistory("updateModal");
}

function hashTextFnv1a(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

async function checkForCodeUpdate() {
  if (!navigator.onLine || window.location.protocol === "file:") return;
  const assets = ["./index.html", "./player.css", "./player.js", "./manifest.json"];
  const stamp = Date.now();
  try {
    const texts = await Promise.all(
      assets.map(async (asset) => {
        const res = await fetch(`${asset}?jd_chk=${stamp}`, { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.text();
      })
    );
    const totalLen = texts.reduce((sum, t) => sum + t.length, 0);
    const combinedHash = hashTextFnv1a(texts.join("\n/*--*/\n"));
    const nextSig = `shell:${combinedHash}:${totalLen}`;

    let prevSig = null;
    try {
      prevSig = localStorage.getItem(SHELL_SIG_KEY);
      if (!prevSig) {
        localStorage.setItem(SHELL_SIG_KEY, nextSig);
        return;
      }
    } catch {
      return;
    }

    if (prevSig !== nextSig) {
      showUpdateModalOnce(nextSig);
    }
  } catch {
    // Ignore transient network errors during background update check
  }
}

function closeUpdateModal(opts = {}) {
  if (isApplyingUpdate || !el.updateModal) return;
  const { skipHistoryBack = false } = opts;
  el.updateModal.classList.add("hidden");
  if (!skipHistoryBack) popOverlayHistory("updateModal");
}

function sendSwMessageWithReply(target, msg, timeoutMs = 1800) {
  return new Promise((resolve) => {
    if (!target || typeof MessageChannel === "undefined") {
      resolve(null);
      return;
    }
    const ch = new MessageChannel();
    const timer = setTimeout(() => resolve(null), timeoutMs);
    ch.port1.onmessage = (ev) => {
      clearTimeout(timer);
      resolve(ev.data || null);
    };
    try {
      target.postMessage(msg, [ch.port2]);
    } catch {
      clearTimeout(timer);
      resolve(null);
    }
  });
}

async function applyAppUpdate() {
  if (isApplyingUpdate || !el.updateModal) return;
  isApplyingUpdate = true;

  if (pendingUpdateSig) {
    try {
      localStorage.setItem(UPDATE_ACK_KEY, pendingUpdateSig);
    } catch {}
  }

  el.updateModalTitle.textContent = "Updating App";
  el.updateModalTag.textContent = "Installing latest code";
  el.updateModalBody.innerHTML = "Updating <strong>JD Player</strong> and applying your latest changes...";
  el.updateProgressText.textContent = "Updating JD Player...";
  el.updateProgressRow.classList.remove("hidden");
  el.updateModalFoot.classList.add("hidden");
  el.closeUpdateModalBtn.classList.add("hidden");
  el.applyUpdateBtn.disabled = true;
  el.dismissUpdateBtn.disabled = true;

  savePlaybackState(true);

  const minFeedbackDelay = new Promise((r) => setTimeout(r, 700));
  const swTasks = [];

  if ("serviceWorker" in navigator && navigator.serviceWorker.controller) {
    swTasks.push(sendSwMessageWithReply(navigator.serviceWorker.controller, { type: "REFRESH_SHELL" }, 2200));
  } else if (window.location.protocol !== "file:") {
    swTasks.push(
      Promise.all(
        ["./", "./index.html", "./player.css", "./player.js", "./manifest.json"].map((asset) =>
          fetch(asset, { cache: "reload" }).catch(() => {})
        )
      )
    );
  }

  if ("serviceWorker" in navigator && pendingWaitingWorker) {
    swTasks.push(
      new Promise((resolve) => {
        const timer = setTimeout(resolve, 1600);
        navigator.serviceWorker.addEventListener(
          "controllerchange",
          () => {
            clearTimeout(timer);
            resolve();
          },
          { once: true }
        );
        try {
          pendingWaitingWorker.postMessage({ type: "SKIP_WAITING" });
        } catch {
          clearTimeout(timer);
          resolve();
        }
      })
    );
  }

  await Promise.all([minFeedbackDelay, Promise.all(swTasks)]);
  window.location.reload();
}

function registerServiceWorker() {
  setTimeout(checkForCodeUpdate, 250);
  if (!("serviceWorker" in navigator)) return;

  navigator.serviceWorker
    .register("./sw.js", { updateViaCache: "none" })
    .then(async (reg) => {
      if (reg.waiting && navigator.serviceWorker.controller) {
        const info = await sendSwMessageWithReply(reg.waiting, { type: "GET_VERSION" }, 800);
        showUpdateModalOnce(`sw-waiting:${info?.version || CACHE_NAME_FALLBACK()}`, reg.waiting);
      }
      reg.addEventListener("updatefound", () => {
        const nextWorker = reg.installing;
        if (!nextWorker) return;
        nextWorker.addEventListener("statechange", async () => {
          if (nextWorker.state === "installed" && navigator.serviceWorker.controller) {
            const info = await sendSwMessageWithReply(nextWorker, { type: "GET_VERSION" }, 800);
            showUpdateModalOnce(`sw-installed:${info?.version || Date.now()}`, nextWorker);
          }
        });
      });
      reg.update().catch(() => {});
    })
    .catch(() => {});
}

function CACHE_NAME_FALLBACK() {
  return String(Date.now());
}

function handleLocalFiles(fileList) {
  const files = Array.from(fileList || []);
  if (files.length === 0) return;

  const localTracks = files.map((file, idx) => ({
    id: `local-${Date.now()}-${idx}`,
    title: file.name.replace(/\.[^.]+$/, ""),
    artist: "Local Audio File",
    album: "Your Device",
    year: "",
    duration: 0,
    art: "",
    downloadUrls: [],
    localUrl: URL.createObjectURL(file)
  }));

  closeMobileDrawer({ skipHistoryBack: true });
  pushViewHistory({ type: "local", ts: Date.now() });
  el.sectionTag.textContent = "LOCAL FILES";
  el.sectionTitle.textContent = "My Device Music";
  el.sectionSubtitle.textContent = `${localTracks.length} audio files loaded`;
  el.playlistsSection.classList.add("hidden");
  setDisplayedTracks(localTracks);
  playFromList(0);
}

/* -------------------------------------------------------------------------- */
/* In-App Back Navigation & Exit Guard (Android / PWA Back Button Support)    */
/* -------------------------------------------------------------------------- */

let historySeq = 0;
let internalBackCount = 0;
let currentViewState = { type: "collection", key: "discover" };
let rootViewState = { type: "collection", key: "discover" };

function isSameView(a, b) {
  if (!a || !b || a.type !== b.type) return false;
  if (a.type === "collection") return a.key === b.key;
  if (a.type === "search") return a.query === b.query;
  if (a.type === "extpl") return a.playlistId === b.playlistId;
  if (a.type === "local") return a.ts === b.ts;
  return true;
}

function initHistoryNavigation(initialKey) {
  const rootView = { type: "collection", key: initialKey };
  rootViewState = rootView;
  currentViewState = rootView;
  window.history.replaceState({ jdApp: true, jdSeq: 0, kind: "root", view: rootView }, "");

  const armGuard = () => {
    const st = window.history.state;
    if (st?.jdApp && st.kind === "root") {
      historySeq += 1;
      window.history.pushState({ jdApp: true, jdSeq: historySeq, kind: "guard", view: st.view }, "");
    }
  };
  document.addEventListener("pointerdown", armGuard, { capture: true, passive: true });
  document.addEventListener("keydown", armGuard, { capture: true, passive: true });
  window.addEventListener("popstate", handleAppPopState);
}

function pushViewHistory(view) {
  if (isSameView(currentViewState, view)) return;
  currentViewState = view;
  historySeq += 1;
  const payload = { jdApp: true, jdSeq: historySeq, kind: "view", view };
  const st = window.history.state;
  if (st?.jdApp && st.kind === "overlay") {
    window.history.replaceState(payload, "");
  } else {
    window.history.pushState(payload, "");
  }
}

function pushOverlayHistory(overlayName) {
  const st = window.history.state;
  if (st?.jdApp && st.kind === "overlay" && st.overlay === overlayName) return;
  historySeq += 1;
  const payload = { jdApp: true, jdSeq: historySeq, kind: "overlay", overlay: overlayName };
  if (st?.jdApp && st.kind === "overlay" && st.overlay === "drawer" && overlayName === "playlistModal") {
    window.history.replaceState(payload, "");
  } else {
    window.history.pushState(payload, "");
  }
}

function popOverlayHistory(overlayName) {
  const st = window.history.state;
  if (st?.jdApp && st.kind === "overlay" && st.overlay === overlayName) {
    internalBackCount += 1;
    window.history.back();
  }
}

function syncOverlaysForState(st) {
  const targetOverlay = st?.jdApp && st.kind === "overlay" ? st.overlay : null;
  if (targetOverlay !== "updateModal" && !isApplyingUpdate && el.updateModal) {
    el.updateModal.classList.add("hidden");
  }
  if (targetOverlay !== "installModal") {
    el.installModal.classList.add("hidden");
  }
  if (targetOverlay !== "playlistModal") {
    el.playlistModal.classList.add("hidden");
    state.pendingPlaylistSong = null;
  }
  if (targetOverlay !== "drawer") {
    el.sidebar.classList.remove("open");
    el.drawerBackdrop.classList.add("hidden");
  }
  if (targetOverlay !== "sheet" && targetOverlay !== "playlistModal") {
    el.mobilePlayerSheet.classList.add("hidden");
    el.mobilePlayerSheet.style.transition = "";
    el.mobilePlayerSheet.style.transform = "";
    el.mobilePlayerSheet.style.opacity = "";
  }
  hideSearchSuggestions();
}

function handleAppPopState(event) {
  if (internalBackCount > 0) {
    internalBackCount -= 1;
    return;
  }

  const st = event.state;
  if (!st || !st.jdApp) return;

  const hadOpenOverlay =
    (el.updateModal && !el.updateModal.classList.contains("hidden")) ||
    !el.installModal.classList.contains("hidden") ||
    !el.playlistModal.classList.contains("hidden") ||
    el.sidebar.classList.contains("open") ||
    !el.mobilePlayerSheet.classList.contains("hidden") ||
    !el.searchSuggestions.classList.contains("hidden");

  syncOverlaysForState(st);

  if (st.kind === "overlay") return;

  const targetView = st.view || rootViewState;
  if (!isSameView(currentViewState, targetView)) {
    currentViewState = targetView;
    if (targetView.type === "collection") {
      loadCollection(targetView.key, { fromPopState: true });
    } else if (targetView.type === "search") {
      performSearch(targetView.query, { fromPopState: true });
    } else if (targetView.type === "extpl") {
      loadPlaylistById(targetView.playlistId, targetView.playlistName, { fromPopState: true });
    } else {
      loadCollection(rootViewState.key, { fromPopState: true });
    }
    return;
  }

  if (!hadOpenOverlay && st.kind === "root") {
    showToast(
      !el.audio.paused
        ? "Music playing • Use Home key to keep playing in background, or press Back again to exit"
        : "Press Back again to exit"
    );
  }
}

/* -------------------------------------------------------------------------- */
/* Init & Event Listeners                                                     */
/* -------------------------------------------------------------------------- */

const APP_THEME_COLORS = {
  matte: "#141714",
  studio: "#f4f5f8",
  velvet: "#09060c",
  emerald: "#050b09",
  ocean: "#050912",
  violet: "#090612"
};

function applyAppTheme(themeName) {
  const theme = Object.prototype.hasOwnProperty.call(APP_THEME_COLORS, themeName) ? themeName : "matte";
  if (theme === "studio") {
    document.documentElement.removeAttribute("data-theme");
  } else {
    document.documentElement.setAttribute("data-theme", theme);
  }
  if (el.themeSelect) el.themeSelect.value = theme;
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute("content", APP_THEME_COLORS[theme]);
  if (el.sheetDurationTime && Number.isFinite(el.audio?.duration) && el.audio.duration > 0) {
    el.sheetDurationTime.textContent = formatSheetRightTime(el.audio.currentTime || 0, el.audio.duration);
  }
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage errors
  }
}

async function init() {
  const initialCollection = navigator.onLine ? "discover" : "offline";
  initHistoryNavigation(initialCollection);

  try {
    applyAppTheme(localStorage.getItem(THEME_STORAGE_KEY) || "matte");
  } catch {
    applyAppTheme("matte");
  }

  loadLikedSongs();
  loadCustomPlaylists();
  applyRepeatButtonsUi();
  syncVolumeUi();
  restorePlaybackState();
  refreshOfflineLibrary()
    .then(() => upgradeRestoredTrackToOffline())
    .catch(() => {});
  registerServiceWorker();
  updateInstallButtonUi();
  updateNetworkStatusUi();
  window.addEventListener("online", updateNetworkStatusUi);
  window.addEventListener("offline", updateNetworkStatusUi);

  // Persist playback position before page unload or backgrounding
  window.addEventListener("pagehide", () => savePlaybackState(true));
  window.addEventListener("beforeunload", () => savePlaybackState(true));
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      savePlaybackState(true);
    }
  });

  // Custom Playlists & Offline events
  el.newPlaylistSidebarBtn.addEventListener("click", () => {
    closeMobileDrawer({ skipHistoryBack: true });
    openPlaylistModal(null);
  });
  el.closePlaylistModalBtn.addEventListener("click", () => closePlaylistModal());
  el.donePlaylistModalBtn.addEventListener("click", () => closePlaylistModal());
  el.playlistModal.addEventListener("click", (e) => {
    if (e.target === el.playlistModal) closePlaylistModal();
  });
  el.createPlaylistForm.addEventListener("submit", (e) => {
    e.preventDefault();
    createPlaylistAndMaybeSaveSong(el.newPlaylistNameInput.value);
  });
  el.saveAllOfflineBtn.addEventListener("click", saveDisplayedSongsOffline);
  el.deletePlaylistBtn.addEventListener("click", deleteActiveCustomPlaylist);
  el.exportAllOfflineBtn.addEventListener("click", exportAllOfflineToDevice);
  el.clearAllOfflineBtn.addEventListener("click", handleClearAllOfflineClick);

  const toggleCurrentOffline = () => {
    if (!state.currentTrack) return;
    if (state.offlineIds.has(state.currentTrack.id)) {
      removeSongOffline(state.currentTrack.id);
    } else {
      saveSongOffline(state.currentTrack);
    }
  };
  el.playerPlaylistBtn.addEventListener("click", () => {
    if (state.currentTrack) openPlaylistModal(state.currentTrack);
  });
  el.sheetPlaylistBtn.addEventListener("click", () => {
    if (state.currentTrack) openPlaylistModal(state.currentTrack);
  });
  el.playerOfflineBtn.addEventListener("click", toggleCurrentOffline);
  el.sheetOfflineBtn.addEventListener("click", toggleCurrentOffline);

  // PWA install prompt capture (Chrome, Edge, Android)
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
  });
  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    el.installAppBtn.textContent = "Installed ✓";
    el.installAppBtn.classList.add("installed");
  });
  el.installAppBtn.addEventListener("click", handleInstallClick);
  el.closeInstallModalBtn.addEventListener("click", () => closeInstallModal());
  el.installModalOkBtn.addEventListener("click", () => closeInstallModal());
  el.installModal.addEventListener("click", (e) => {
    if (e.target === el.installModal) closeInstallModal();
  });

  // App Update Popup
  el.closeUpdateModalBtn?.addEventListener("click", () => closeUpdateModal());
  el.dismissUpdateBtn?.addEventListener("click", () => closeUpdateModal());
  el.applyUpdateBtn?.addEventListener("click", applyAppUpdate);
  el.updateModal?.addEventListener("click", (e) => {
    if (e.target === el.updateModal) closeUpdateModal();
  });

  // Mobile/Tablet Drawer, Era Strip & Bottom Tab Bar
  el.openDrawerBtn.addEventListener("click", openMobileDrawer);
  el.closeDrawerBtn.addEventListener("click", () => closeMobileDrawer());
  el.drawerBackdrop.addEventListener("click", () => closeMobileDrawer());
  document.querySelectorAll(".nav-item, .era-pill, .tab-bar-btn[data-collection]").forEach((btn) => {
    btn.addEventListener("click", () => loadCollection(btn.dataset.collection));
  });
  el.tabMenuBtn.addEventListener("click", openMobileDrawer);
  el.tabSearchBtn.addEventListener("click", () => {
    closeMobileDrawer({ skipHistoryBack: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => {
      el.searchInput.focus();
      handleSearchInputTyping();
    }, 180);
  });

  // Full-Screen Now Playing Sheet + Lyrics + Queue + Drag-Down to Minimize
  el.playerTrackTap.addEventListener("click", (e) => {
    if (e.target.closest("#playerLikeBtn, #playerPlaylistBtn, #playerOfflineBtn")) return;
    openMobileSheet();
  });
  el.expandPlayerBtn.addEventListener("click", () => openMobileSheet());
  el.miniQueueBtn?.addEventListener("click", () => openMobileSheet("queue"));
  document.querySelectorAll(".sheet-tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => setSheetTab(btn.dataset.sheettab));
  });
  el.sheetLyricsTabTrigger?.addEventListener("click", () => {
    setSheetTab(activeSheetTab === "lyrics" ? "art" : "lyrics");
  });
  el.clearQueueBtn.addEventListener("click", () => {
    if (state.currentIndex >= 0 && state.queue.length > state.currentIndex + 1) {
      state.queue = state.queue.slice(0, state.currentIndex + 1);
      renderQueuePanel();
      savePlaybackState(true);
      showToast("Cleared upcoming queue");
    }
  });
  el.closeSheetBtn.addEventListener("click", () => closeMobileSheet());
  setupSheetDragMinimize();
  el.sheetLikeBtn.addEventListener("click", () => toggleLikeTrack(state.currentTrack));
  el.sheetPlayPauseBtn.addEventListener("click", togglePlayPause);
  el.sheetNextBtn.addEventListener("click", playNextTrack);
  el.sheetPrevBtn.addEventListener("click", playPrevTrack);
  el.sheetSeekSlider.addEventListener("input", () => {
    pendingRestoreSeek = null;
    syncSeekSliders(el.sheetSeekSlider.value);
    if (el.audio.duration) {
      el.audio.currentTime = (Number(el.sheetSeekSlider.value) / 1000) * el.audio.duration;
      savePlaybackState(false);
    }
  });
  el.sheetSeekSlider.addEventListener("change", () => savePlaybackState(true));

  // Search & Live Suggestions
  el.searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    performSearch(el.searchInput.value);
  });
  el.searchClearBtn.addEventListener("click", () => {
    el.searchInput.value = "";
    syncSearchClearBtn();
    el.searchInput.focus();
    handleSearchInputTyping();
  });
  el.searchInput.addEventListener("input", handleSearchInputTyping);
  el.searchInput.addEventListener("focus", handleSearchInputTyping);
  el.searchInput.addEventListener("keydown", handleSearchInputKeydown);
  syncSearchClearBtn();
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#searchWrap")) {
      hideSearchSuggestions();
    }
  });

  // Quick chips
  document.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => performSearch(chip.dataset.query));
  });

  // Theme selector
  el.themeSelect?.addEventListener("change", () => {
    applyAppTheme(el.themeSelect.value);
  });

  // Quality selector
  el.qualitySelect.addEventListener("change", () => {
    state.quality = el.qualitySelect.value;
    if (state.currentTrack && !state.currentTrack.localUrl) {
      const pos = pendingRestoreSeek?.time ?? el.audio.currentTime;
      const wasPlaying = !el.audio.paused;
      const newSrc = pickAudioUrl(state.currentTrack.downloadUrls, state.quality);
      if (newSrc) {
        pendingRestoreSeek = pos > 0 ? { trackId: state.currentTrack.id, time: pos } : null;
        el.audio.src = newSrc;
        if (wasPlaying) el.audio.play().catch(() => {});
      }
    }
    savePlaybackState(true);
  });

  // Hero actions
  el.playAllBtn.addEventListener("click", () => {
    if (state.tracks.length > 0) playFromList(0);
  });
  el.shuffleAllBtn.addEventListener("click", () => {
    state.shuffle = true;
    applyShuffleButtonsUi();
    savePlaybackState(true);
    if (state.tracks.length > 0) {
      playFromList(Math.floor(Math.random() * state.tracks.length));
    }
  });

  // Player controls
  el.playPauseBtn.addEventListener("click", togglePlayPause);
  el.nextBtn.addEventListener("click", playNextTrack);
  el.prevBtn.addEventListener("click", playPrevTrack);
  el.playerLikeBtn.addEventListener("click", () => toggleLikeTrack(state.currentTrack));

  const toggleShuffle = () => {
    state.shuffle = !state.shuffle;
    applyShuffleButtonsUi();
    savePlaybackState(true);
  };
  el.shuffleBtn.addEventListener("click", toggleShuffle);
  el.sheetShuffleBtn.addEventListener("click", toggleShuffle);

  const cycleRepeat = () => {
    const order = ["all", "one", "off"];
    state.repeat = order[(order.indexOf(state.repeat) + 1) % order.length];
    applyRepeatButtonsUi();
    savePlaybackState(true);
  };
  el.repeatBtn.addEventListener("click", cycleRepeat);
  el.sheetRepeatBtn.addEventListener("click", cycleRepeat);

  const handleVolumeSliderInput = (slider) => {
    state.volume = Number(slider.value) / 100;
    state.muted = state.volume === 0;
    syncVolumeUi();
    savePlaybackState(false);
  };
  el.volumeSlider.addEventListener("input", () => handleVolumeSliderInput(el.volumeSlider));
  el.volumeSlider.addEventListener("change", () => savePlaybackState(true));
  el.sheetVolumeSlider?.addEventListener("input", () => handleVolumeSliderInput(el.sheetVolumeSlider));
  el.sheetVolumeSlider?.addEventListener("change", () => savePlaybackState(true));

  const toggleMuteState = () => {
    state.muted = !state.muted;
    syncVolumeUi();
    savePlaybackState(true);
  };
  el.muteBtn.addEventListener("click", toggleMuteState);
  el.sheetMuteBtn?.addEventListener("click", toggleMuteState);
  el.sheetMaxVolBtn?.addEventListener("click", () => {
    state.muted = false;
    state.volume = 1;
    syncVolumeUi();
    savePlaybackState(true);
  });
  el.sheetDeviceBtn?.addEventListener("click", () => {
    setSheetTab(activeSheetTab === "queue" ? "art" : "queue");
  });

  el.seekSlider.addEventListener("input", () => {
    pendingRestoreSeek = null;
    syncSeekSliders(el.seekSlider.value);
    if (el.audio.duration) {
      el.audio.currentTime = (Number(el.seekSlider.value) / 1000) * el.audio.duration;
      savePlaybackState(false);
    }
  });
  el.seekSlider.addEventListener("change", () => savePlaybackState(true));

  // Audio events
  el.audio.addEventListener("loadedmetadata", () => {
    if (pendingRestoreSeek && state.currentTrack?.id === pendingRestoreSeek.trackId) {
      const dur = Number.isFinite(el.audio.duration) ? el.audio.duration : 0;
      const targetTime =
        dur > 0 ? Math.max(0, Math.min(dur - 0.5, pendingRestoreSeek.time)) : pendingRestoreSeek.time;
      pendingRestoreSeek = null;
      if (targetTime > 0) {
        try {
          el.audio.currentTime = targetTime;
        } catch {
          // Ignore seek errors before buffer ready
        }
      }
    }
  });
  el.audio.addEventListener("play", () => {
    el.playPauseBtn.innerHTML = SVG_PAUSE;
    el.sheetPlayPauseBtn.innerHTML = SVG_PAUSE;
    el.mobilePlayerSheet.classList.add("is-playing");
    if ("mediaSession" in navigator) navigator.mediaSession.playbackState = "playing";
    renderTracksList();
    savePlaybackState(true);
  });
  el.audio.addEventListener("pause", () => {
    el.playPauseBtn.innerHTML = SVG_PLAY;
    el.sheetPlayPauseBtn.innerHTML = SVG_PLAY;
    el.mobilePlayerSheet.classList.remove("is-playing");
    if ("mediaSession" in navigator) navigator.mediaSession.playbackState = "paused";
    renderTracksList();
    savePlaybackState(true);
  });
  el.audio.addEventListener("timeupdate", () => {
    const cur = el.audio.currentTime || 0;
    const dur = el.audio.duration || 0;
    if (pendingRestoreSeek && cur < 0.5) return;

    const curStr = formatDuration(cur);
    const durStr = formatDuration(dur);
    el.currentTimeText.textContent = curStr;
    el.durationTimeText.textContent = durStr;
    el.sheetCurrentTime.textContent = curStr;
    el.sheetDurationTime.textContent = formatSheetRightTime(cur, dur);
    if (dur > 0) {
      const val = Math.round((cur / dur) * 1000);
      syncSeekSliders(val);
    }
    syncLyricsHighlight(cur);
    savePlaybackState(false);
  });
  el.audio.addEventListener("ended", playNextTrack);

  // Keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "SELECT") return;
    if (e.code === "Space") {
      e.preventDefault();
      togglePlayPause();
    } else if (e.code === "ArrowRight") {
      pendingRestoreSeek = null;
      el.audio.currentTime = Math.min(el.audio.duration || 0, (el.audio.currentTime || 0) + 5);
      savePlaybackState(true);
    } else if (e.code === "ArrowLeft") {
      pendingRestoreSeek = null;
      el.audio.currentTime = Math.max(0, (el.audio.currentTime || 0) - 5);
      savePlaybackState(true);
    }
  });

  el.loadMoreBtn.addEventListener("click", loadMoreFeedTracks);
  if ("IntersectionObserver" in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((en) => en.isIntersecting)) {
          loadMoreFeedTracks();
        }
      },
      { rootMargin: "650px 0px" }
    );
    obs.observe(el.loadMoreWrap);
  }
  window.addEventListener(
    "scroll",
    () => {
      if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 700) {
        loadMoreFeedTracks();
      }
    },
    { passive: true }
  );

  // Load Offline Songs automatically if opened offline, otherwise Unlimited 2026 Hindi feed
  loadCollection(initialCollection, { fromPopState: true });
}

init();
