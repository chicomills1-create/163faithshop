/* READ hub — THE LIVING WORD rebuild (2026-11-24, founder-supplied
   package "163Faith_Living_Bible_Muse_Package", adopted by the founder
   2026-11-24 20:08 MST as the Read rebuild base; ChatGPT consult
   chatcmpl-EnxjHG8AfzwSPGO1FGLFrxfQjFvLr).
   The face is the package's cinematic reading room: "OPEN THE WORD."
   hero with the pure-CSS 3D leather Bible, the two-page parchment
   reading desk (page turn + touch swipe, focus mode, font size, paper
   tone), the 66-book library, and the Read atmosphere haze (the hub's
   own Bible-scene art, hero-read.webp, folded in from the atmosphere
   rollout crew's Read leg). The desk is wired to the house's verified
   KJV service — the SAME production API the previous hub and the
   People pages use:
     GET /api/bible/books?translation=KJV
     GET /api/bible/KJV/<nr>/<ch>          (full chapter, canonical
                                            verse numbers)
     GET /api/bible/search?q=…&translation=KJV  (server-side search
                                            over the verified corpus)
   API first; the baked production captures (assets/data/read/) are
   the labeled fallback — they cover the book list, the devotional
   archive, and exactly two chapters (Genesis 1, John 3). A chapter
   the service cannot produce is a truthful error, never substituted
   text. The package's 13 demo excerpt groups and its demo search are
   REMOVED — nothing in this module carries sample scripture.
   Carried live features, unchanged in data and behavior: THE BOOKS
   (God Over Everything, both volumes + the free 5-day sample),
   DEVOTIONALS (the daily archive), TODAY'S WORD, the FaithGuide AI
   shelf, and Continue Reading on the house position key
   (163_bible_reading_context). Reading plans (audit D-READ-2) are
   NOT in this build — named remainder in the build record.
   Highlights / margin notes / saved chapters are GUEST-LOCAL on this
   device (key 163faith-livingword-reader-v1) with the disclosure
   printed under the desk and on the notes card — never presented as
   account storage. Read Aloud is the visitor's own device voice
   (browser speech synthesis), user-triggered, labeled as such, and
   it stops on chapter change and on leaving the hub; it is not the
   standing Bible narration voice (separate item, founder hears a
   sample first). */

const API = 'https://faith-hub-api-railway-production.up.railway.app';
const DATA = 'assets/data/read/';
const LS_POS = '163_bible_reading_context';
const LS_DONE = '163-devotional-completions';
const LS_READER = '163faith-livingword-reader-v1';
const LS_MODE = '163faith-livingword-mode-v1';
const TYPO_VERSION = 1;
const LEAF_SAFETY_PX = 2;
const PAGINATE_GUARD_VERSES = 256;
/* BIBLE REPAIR (2026-12-17, ChatGPT consult GO WITH REQUIRED CHANGES):
   narration is rebuilt as an explicit state machine (see the narration
   block below) — an utterance error NEVER advances the chain, a
   3-second no-start watchdog and a two-fast-completion pace guard stop
   the chain with a plain fallback instead of racing the leaves, and
   every callback is session-stamped so a stale callback can never
   restart playback. Chapter 1 no longer opens on a dedicated title
   plate: the opening head rides the measured flow of leaf 1 and verse
   1 stands immediately beneath it. */
const NARR_WATCHDOG_MS = 3000; /* an utterance with no onstart inside 3s = a voice that never began */
const NARR_FAST_MS = 300; /* a completion quicker than this is not a human-paced reading */
const NARR_EXEMPT_CHARS = 40; /* verses shorter than this are pace-exempt (e.g. "Jesus wept.") */

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function fetchJSON(url, timeoutMs = 9000) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const r = await fetch(url, { signal: ctl.signal });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return await r.json();
  } finally { clearTimeout(t); }
}

/* ---------------- module state (fresh per hub entry = clean slate) -------- */
let S = null;
function freshState() {
  return {
    view: 'face', // face | books | devotionals | devotional | word
    books: null, booksSource: '',
    chapterSource: '',
    dev: null, devPage: 0, devEntry: null,
    speechOn: false, utter: null,
    narr: { state: 'idle', session: 0, idx: -1, fast: 0, watchdog: null },
    mountSeq: 0,
    desk: { book: 'Psalms', chapter: 23, filter: 'all', bookSearch: '', font: 17.5, warm: true, highlights: [], saved: [], notes: {}, verses: [], loadSeq: 0, focusVerse: null, mode: 'scroll', leaf: 0, leaves: null, pageKey: '', leafVerse: null, scrollAnchor: null, landLast: false, narrVerse: null, userHoldUntil: 0 },
  };
}

/* Reader prefs: guest-local on this device, disclosed on the page. */
function loadReaderPrefs() {
  try {
    const p = JSON.parse(localStorage.getItem(LS_READER) || 'null');
    if (p && typeof p === 'object') {
      if (typeof p.font === 'number') S.desk.font = Math.min(23, Math.max(12, p.font));
      if (typeof p.warm === 'boolean') S.desk.warm = p.warm;
      if (Array.isArray(p.highlights)) S.desk.highlights = p.highlights;
      if (Array.isArray(p.saved)) S.desk.saved = p.saved;
      if (p.notes && typeof p.notes === 'object') S.desk.notes = p.notes;
    }
  } catch { /* storage off — session-only prefs */ }
  try {
    const pos = JSON.parse(localStorage.getItem(LS_POS) || 'null');
    if (pos && pos.bookName && pos.chapter) { S.desk.book = pos.bookName; S.desk.chapter = pos.chapter; }
  } catch { /* no saved position — the desk opens at Psalms 23 */ }
}
function storeReaderPrefs() {
  try {
    const d = S.desk;
    localStorage.setItem(LS_READER, JSON.stringify({ font: d.font, warm: d.warm, highlights: d.highlights, saved: d.saved, notes: d.notes }));
  } catch { /* storage off */ }
}
function savePosition(bookNr, bookName, chapter, verse) {
  try { localStorage.setItem(LS_POS, JSON.stringify({ bookNr, bookName, chapter, verse: verse || null })); } catch { /* storage off */ }
}

/* Read Aloud is the device voice; leaving the hub silences it. */
/* Voice priming (repair): getVoices() is called early and on every
   voiceschanged — on several platforms the list is EMPTY until the
   event fires, and an empty list at toggle time must mean "voices
   still loading", never "no voice, chain anyway". */
let frVoices = [];
function refreshVoices() {
  try { frVoices = ('speechSynthesis' in window && window.speechSynthesis) ? (window.speechSynthesis.getVoices() || []) : []; }
  catch { frVoices = []; }
  return frVoices;
}
/* Voice ranking (founder ear report 2026-12-25 — "the voice on the bible
   is terrible"): the old picker took the platform DEFAULT English voice,
   which on Android is usually the robotic compact voice even when a far
   better voice is installed. Rank what the device actually offers:
   known natural voices first, robotic/compact engines last, and never
   let a flagged-bad engine win just because it is the default. */
const VOICE_GOOD = [/google us english/i, /google uk english female/i, /google uk english male/i, /google english/i, /microsoft (aria|jenny|guy|davis|amber)/i, /samantha/i, /\balex\b/i, /daniel/i, /karen/i, /moira/i, /natural/i, /neural/i, /premium/i, /enhanced/i];
const VOICE_BAD = [/pico/i, /espeak/i, /compact/i, /eloquence/i, /festival/i, /flite/i, /robot/i];
function voiceScore(v) {
  if (!v || !/^en/i.test(v.lang || '')) return -1;
  const name = v.name || '';
  let s = 0;
  if (/^en[-_]US/i.test(v.lang)) s += 40; else if (/^en[-_]GB/i.test(v.lang)) s += 30; else if (/^en[-_]/i.test(v.lang)) s += 20; else s += 10;
  VOICE_GOOD.forEach((re, i) => { if (re.test(name)) s += 100 - i * 4; });
  if (VOICE_BAD.some((re) => re.test(name))) s -= 120;
  if (v.default) s += 5;
  if (v.localService === false) s += 8; /* network voices are usually the natural ones */
  return s;
}
function pickVoice() {
  if (!frVoices.length) refreshVoices();
  let best = null, bestScore = -1;
  frVoices.forEach((v) => { const s = voiceScore(v); if (s > bestScore) { bestScore = s; best = v; } });
  return best;
}
/* stopSpeech is the narration kill switch. The session is invalidated
   BEFORE synthesis is cancelled, so the 'canceled'/'interrupted'
   error events our own cancel provokes arrive already-stale and can
   never restart or advance the chain. State settles at 'stopped';
   the button re-derives from the state machine in syncSpeechBtn. */
let faithAudio = null, faithAbort = null, faithUrl = null, faithVoiceRoot = null, faithVoiceGeneration = 0;
const faithVoiceCache = new Map(); // bounded session-only audio cache; repeat taps do not re-synthesize
function stopFaithVoice() {
  faithVoiceGeneration += 1;
  if (faithAbort) faithAbort.abort();
  if (faithAudio) { faithAudio.pause(); faithAudio.removeAttribute('src'); faithAudio.load(); faithAudio.hidden = true; }
  if (faithUrl) URL.revokeObjectURL(faithUrl);
  if (faithVoiceRoot) {
    const btn = faithVoiceRoot.querySelector('[data-faith-voice]');
    if (btn) { btn.disabled = false; btn.textContent = '▶ Listen · Faith voice'; }
    const status = faithVoiceRoot.querySelector('[data-faith-voice-status]');
    if (status) status.textContent = '';
  }
  faithAudio = faithAbort = faithUrl = faithVoiceRoot = null;
}
async function playFaithVoice(root, endpoint, payload, label = 'Faith voice') {
  stopSpeech(); syncSpeechBtn(root);
  const btn = root.querySelector('[data-faith-voice]'), audio = root.querySelector('[data-faith-audio]'), status = root.querySelector('[data-faith-voice-status]');
  if (!btn || !audio || !status) return false;
  const generation = ++faithVoiceGeneration;
  faithVoiceRoot = root; faithAudio = audio; faithAbort = new AbortController();
  const next = root.querySelector('[data-next-faith-passage]');
  if (next) next.disabled = true;
  // Keep Stop available even while the server is preparing the audio.
  btn.disabled = false; btn.textContent = '■ Stop Faith voice';
  status.textContent = 'Preparing narration…';
  try {
    const key = endpoint + JSON.stringify(payload);
    let blob = faithVoiceCache.get(key);
    if (!blob) {
      const opts = { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(payload), signal: faithAbort.signal };
      // The public, already rate-limited say endpoint is intended for a
      // bounded piece of text; the complete Bible chapter service keeps
      // its existing authentication and cost controls.
      const response = endpoint === '/api/alex/say'
        ? await fetch(API + endpoint, opts)
        : window.FaithAuth?.apiFetch ? await window.FaithAuth.apiFetch(API + endpoint, opts) : await fetch(API + endpoint, opts);
      if (generation !== faithVoiceGeneration || !root.isConnected) return false;
      if (!response.ok) throw new Error(response.status === 401 || response.status === 403
        ? 'Full-chapter narration requires sign-in.' : response.status === 429 ? 'Voice service is busy. Please try again shortly.' : 'Faith voice is unavailable right now. Try again or use device voice.');
      const data = await response.json();
      if (generation !== faithVoiceGeneration || !root.isConnected) return false;
      const raw = data.audio || data.audioB64;
      if (!raw) throw new Error('No narration was returned. Try device voice.');
      const bytes = Uint8Array.from(atob(raw), c => c.charCodeAt(0));
      blob = new Blob([bytes], {type:'audio/mpeg'});
      faithVoiceCache.set(key, blob);
      while (faithVoiceCache.size > 6) faithVoiceCache.delete(faithVoiceCache.keys().next().value);
    }
    faithUrl = URL.createObjectURL(blob);
    audio.src = faithUrl; audio.hidden = false;
    status.textContent = label + ' · ready to listen';
    audio.onended = () => { if (generation === faithVoiceGeneration) status.textContent = label + ' · complete'; };
    audio.onerror = () => { if (generation === faithVoiceGeneration) status.textContent = 'Audio could not play. Try device voice.'; };
    try { await audio.play(); if (generation === faithVoiceGeneration) status.textContent = label + ' · playing'; }
    catch { if (generation === faithVoiceGeneration) status.textContent = label + ' · press Play on the audio controls to listen.'; }
    return generation === faithVoiceGeneration && root.isConnected;
  } catch (err) {
    if (generation !== faithVoiceGeneration || !root.isConnected) return false;
    stopFaithVoice();
    status.textContent = err.message || 'Faith voice unavailable. Try device voice.';
    return false;
  } finally {
    if (next && generation === faithVoiceGeneration) next.disabled = false;
  }
}

// Divide the exact KJV chapter into bounded, complete-verse passages for
// public voice. Nothing is summarized, generated as Scripture, or skipped;
// a subsequent passage is spoken only after an explicit visitor click.
function bibleVoicePassages(verses, chapterLabel, budget = 1450) {
  const parts = [];
  let current = [];
  const flush = () => {
    if (!current.length) return;
    const first = current[0][0], last = current[current.length - 1][0];
    const label = chapterLabel + ', ' + (first === last ? 'verse ' + first : 'verses ' + first + ' through ' + last);
    parts.push({first, last, text: label + '. ' + current.map(v => v[1]).join(' ')});
    current = [];
  };
  for (const [n, verse] of verses) {
    const text = String(verse || '').trim();
    if (!text) continue;
    if (current.length && (current.map(v => v[1]).join(' ').length + text.length + 1 > budget)) flush();
    // The KJV contains no verse approaching the service's 1800-character
    // limit. Fail honestly if the source ever returns an oversized verse.
    if (text.length > budget) throw new Error('This verse is too long for the public voice service. Use device voice or full-chapter narration.');
    current.push([n,text]);
  }
  flush();
  return parts;
}
function wireBibleFaithVoice(root) {
  const button = root.querySelector('[data-faith-voice]');
  const next = root.querySelector('[data-next-faith-passage]');
  const status = root.querySelector('[data-faith-voice-status]');
  if (!button || !next || !status) return;
  let planKey = '', parts = [], cursor = 0, requestSerial = 0;
  const getPlan = () => {
    const d = S.desk;
    const book = deskBooks().find(b => b.name === d.book);
    if (!book || !d.verses.length || d.loading || d.loadError) return null;
    const key = book.nr + ':' + d.chapter;
    if (key !== planKey) { planKey = key; parts = bibleVoicePassages(d.verses, d.book + ' ' + d.chapter); cursor = 0; next.hidden = true; }
    return {book, key, chapter:d.chapter, label:d.book + ' ' + d.chapter};
  };
  const listenPart = async (partIndex, plan) => {
    if (!plan || !parts[partIndex]) return;
    const serial = ++requestSerial;
    const part = parts[partIndex];
    next.hidden = true;
    const label = 'Faith voice · ' + plan.label + ':' + part.first + (part.last === part.first ? '' : '–' + part.last);
    const ok = await playFaithVoice(root, '/api/alex/say', {text:part.text}, label);
    if (serial !== requestSerial || !ok || !root.isConnected || plan.key !== planKey) return;
    cursor = partIndex;
    next.hidden = cursor + 1 >= parts.length;
    next.disabled = false;
    if (!next.hidden) {
      const following = parts[cursor+1];
      next.textContent = 'Listen to next verses ' + following.first + (following.last === following.first ? '' : '–' + following.last);
    }
  };
  button.addEventListener('click', async () => {
    if (faithVoiceRoot === root) { requestSerial++; stopFaithVoice(); next.disabled=false; return; }
    let plan;
    try { plan = getPlan(); } catch (err) { status.textContent = err.message; return; }
    if (!plan) { status.textContent = 'Load a Bible chapter first.'; return; }
    cursor = 0; next.hidden = true;
    // Generate only the requested short passage for guests. Members may
    // use the existing full-chapter endpoint; if it fails, the same public
    // passage playback remains available, without retrying the protected route.
    if (window.FaithAuth?.signedIn?.()) {
      const serial = ++requestSerial;
      const ok = await playFaithVoice(root, '/api/alex/bible/audio', {translation:'KJV',bookNr:plan.book.nr,chapter:plan.chapter}, 'Faith voice · ' + plan.label);
      if (serial !== requestSerial || !root.isConnected || plan.key !== planKey || ok) return;
      // A manual stop or chapter navigation invalidates the request.
      if (!status.textContent) return;
    }
    void listenPart(0, plan);
  });
  next.addEventListener('click', () => {
    try {
      const oldKey = planKey, plan = getPlan();
      if (plan && plan.key === oldKey) void listenPart(cursor + 1, plan);
    } catch (err) { status.textContent = err.message; }
  });
  // Reset the continuation before a different chapter's verses load.
  root.addEventListener('faith-bible-chapter-change', () => {
    requestSerial++; planKey = ''; parts = []; cursor = 0; next.hidden = true; next.disabled = false;
  });
}
function wireFaithVoice(root, endpoint, payload) {
  const btn = root.querySelector('[data-faith-voice]');
  if (btn) btn.addEventListener('click', () => {
    if (faithVoiceRoot === root) { stopFaithVoice(); return; }
    const request = typeof payload === 'function' ? payload() : payload;
    if (request) playFaithVoice(root, endpoint, request);
  });
}
const voiceControls = '<button type="button" data-faith-voice>▶ Listen · Faith voice</button>';
const voicePlayer = '<div class="fdev-voice"><audio data-faith-audio controls preload="none" hidden aria-label="Faith voice narration"></audio><p data-faith-voice-status role="status"></p></div>';

function stopSpeech() {
  stopFaithVoice();
  if (S && S.narr) {
    S.narr.session += 1;
    if (S.narr.watchdog) { clearTimeout(S.narr.watchdog); S.narr.watchdog = null; }
    S.narr.state = 'stopped';
    S.narr.fast = 0;
    S.narr.idx = -1;
  }
  if (S) { S.speechOn = false; S.utter = null; }
  document.querySelectorAll('[data-device-voice]').forEach(btn => { btn.textContent = 'Device voice'; });
  try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch { /* noop */ }
}
if (!window.__frSpeechGuard) {
  window.__frSpeechGuard = true;
  window.addEventListener('hashchange', () => { stopSpeech(); });
  if ('speechSynthesis' in window && window.speechSynthesis) {
    refreshVoices();
    const ss = window.speechSynthesis;
    if (ss.addEventListener) {
      ss.addEventListener('voiceschanged', refreshVoices);
      /* The platform can pause the voice itself (tab switch, OS
         interruption). The state machine hears it: the button and
         the chain follow OUR state, never speechSynthesis.speaking,
         which can sit true through a whole pause. */
      ss.addEventListener('pause', () => { if (S && S.narr && S.narr.state === 'speaking') S.narr.state = 'paused'; });
      ss.addEventListener('resume', () => { if (S && S.narr && S.narr.state === 'paused') S.narr.state = 'speaking'; });
    }
  }
}

/* ---------------- data loaders (the v1 hub's proven routes) --------------- */
async function loadBooks() {
  if (S.books) return S.books;
  try {
    const d = await fetchJSON(`${API}/api/bible/books?translation=KJV`);
    if (Array.isArray(d.books) && d.books.length === 66) { S.books = d.books; S.booksSource = 'live production API'; return S.books; }
    throw new Error('unexpected books payload');
  } catch {
    const d = await fetchJSON(DATA + 'books.json');
    S.books = d.books; S.booksSource = 'baked production capture (API unreachable from this network)';
    return S.books;
  }
}

const chapterCache = new Map();
async function loadChapter(bookNr, chapter) {
  const key = `KJV-${bookNr}-${chapter}`;
  if (chapterCache.has(key)) return chapterCache.get(key);
  let out = null;
  try {
    const d = await fetchJSON(`${API}/api/bible/KJV/${bookNr}/${chapter}`);
    if (Array.isArray(d.verses) && d.verses.length) out = { data: d, source: 'live production API' };
  } catch { /* fall through to baked capture */ }
  if (!out) {
    try {
      const d = await fetchJSON(`${DATA}chapters/kjv-${bookNr}-${chapter}.json`);
      if (Array.isArray(d.verses) && d.verses.length) out = { data: d, source: 'baked production capture (API unreachable from this network)' };
    } catch { /* no capture for this chapter */ }
  }
  if (!out) throw new Error(`Chapter unavailable: the production API did not answer and no baked capture exists for book ${bookNr} chapter ${chapter}.`);
  chapterCache.set(key, out);
  return out;
}

async function loadDevotionals() {
  if (S.dev) return S.dev;
  const d = await fetchJSON(DATA + 'devotionals.json');
  S.dev = d.entries;
  return S.dev;
}

/* ================= Cinematic Bible layer =================
   Packet: fresh-build/cinematic-bible/ (READER-DESIGN as amended by the
   consult VERDICT; CB-01..CB-10 are standing law). The Word stays
   primary: scenes resolve AFTER the leaves exist, the paginator is
   never touched, and every failure in this layer degrades toward
   today's reader — no manifest, no frame, no notice (CB-01).
   Data: assets/data/read/scenes.json — one record per chapter
   (key "bookNr-chapter") carrying an ordered scenes array (F-6).
   A chapter with no record renders exactly as it always has. */
let sceneMap = null;        /* null = not loaded; {} = loaded empty/failed */
let scenePromise = null;
let sceneRoot = null;       /* last desk root, for the load-completion re-sync */
const sceneState = { key: null, idx: 0, open: false, openMode: null, status: 'still' }; /* status: still | playing | paused | done */

async function loadScenes() {
  if (sceneMap) return sceneMap;
  if (!scenePromise) {
    scenePromise = (async () => {
      try {
        const d = await fetchJSON(DATA + 'scenes.json');
        sceneMap = (d && typeof d === 'object' && !Array.isArray(d)) ? d : {};
      } catch { sceneMap = {}; } /* CB-01: silent — the reader is whole without it */
      if (S && S.desk && sceneRoot && document.contains(sceneRoot)) { renderChapterGrid(sceneRoot); syncSceneFrame(sceneRoot); }
      return sceneMap;
    })();
  }
  return scenePromise;
}
function sceneRecordFor(bookNr, chapter) {
  if (!sceneMap) return null;
  const rec = sceneMap[bookNr + '-' + chapter];
  return (rec && Array.isArray(rec.scenes) && rec.scenes.length) ? rec : null;
}
function sceneDurLabel(seconds) {
  const s = Math.max(0, Math.round(seconds || 0));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}
function sceneRefEndVerse(ref) {
  const m = String(ref || '').match(/:(\d+)\s*(?:–\s*(\d+))?\s*$/);
  return m ? parseInt(m[2] || m[1], 10) : null;
}
function sceneRemove(root) {
  root.querySelectorAll('.fread-scene').forEach((el) => {
    const v = el.querySelector('video');
    if (v) { try { v.pause(); } catch { /* noop */ } v.removeAttribute('src'); }
    el.remove();
  });
}
/* Narration stands the scene down (READER-DESIGN §5): Read Aloud and a
   playing scene are two postures; the reader picks one at a time. */
function sceneStandDown(root) {
  if (!root) return;
  const el = root.querySelector('.fread-scene');
  if (!el) return;
  const v = el.querySelector('video');
  if (v && !v.paused) { try { v.pause(); } catch { /* noop */ } }
  if (sceneState.status === 'playing' || sceneState.status === 'paused') {
    sceneState.status = 'still';
    if (v) v.hidden = true;
    const img = el.querySelector('.fread-scene-still');
    if (img) img.hidden = false;
    scenePillSync(el);
  }
}
function sceneCurrent(root) {
  const meta = deskBook();
  const rec = meta ? sceneRecordFor(meta.nr, S.desk.chapter) : null;
  if (!rec) return null;
  return rec.scenes[Math.min(sceneState.idx, rec.scenes.length - 1)] || null;
}
function scenePillSync(el) {
  const pill = el.querySelector('.fread-scene-pill');
  const sc = sceneCurrent(el);
  if (!pill || !sc) return;
  if (sceneState.status === 'playing') { pill.textContent = '❚❚ PAUSE THE SCENE'; pill.removeAttribute('aria-label'); }
  else if (sceneState.status === 'paused') { pill.textContent = '▶ RESUME THE SCENE'; pill.removeAttribute('aria-label'); }
  else if (sceneState.status === 'done') { pill.textContent = '↻ REPLAY THE SCENE'; pill.setAttribute('aria-label', 'Watch the scene: ' + sc.title + ', ' + sc.ref + '. Cinematic dramatization.'); }
  else { pill.textContent = '▶ WATCH THE SCENE'; pill.setAttribute('aria-label', 'Watch the scene: ' + sc.title + ', ' + sc.ref + '. Cinematic dramatization.'); }
}
function sceneSettle(el, status) {
  const v = el.querySelector('video');
  if (v) { try { v.pause(); } catch { /* noop */ } v.hidden = true; }
  const img = el.querySelector('.fread-scene-still');
  if (img) img.hidden = false;
  sceneState.status = status;
  scenePillSync(el);
}
function scenePlay(root, el) {
  const n = S && S.narr ? S.narr.state : 'idle';
  if (n === 'starting' || n === 'speaking' || n === 'paused') { toast(root, 'The scene waits while the Word is read aloud.'); return; }
  const sc = sceneCurrent(el);
  const v = el.querySelector('video');
  const img = el.querySelector('.fread-scene-still');
  if (!sc || !sc.clip || !v) return;
  if (!v.getAttribute('src')) v.src = sc.clip; /* preload="none": bytes move only on invocation */
  if (img) img.hidden = true;
  v.hidden = false;
  const key = sceneState.key;
  const p = v.play();
  if (p && p.catch) p.catch(() => { if (document.contains(el) && sceneState.key === key) sceneSettle(el, 'still'); });
  sceneState.status = 'playing';
  scenePillSync(el);
}
function buildSceneFrame(root, rec, meta, openHere) {
  const d = S.desk;
  const sc = rec.scenes[Math.min(sceneState.idx, rec.scenes.length - 1)];
  const el = document.createElement('div');
  el.className = 'fread-scene' + (openHere ? ' is-stage' : ' is-invite');
  el.setAttribute('data-scene-key', meta.nr + '-' + d.chapter);
  const head = document.createElement('div'); head.className = 'fread-scene-head';
  const eyebrow = document.createElement('span'); eyebrow.className = 'fread-scene-eyebrow';
  eyebrow.textContent = 'THE WORD IN MOTION · CINEMATIC DRAMATIZATION';
  const chap = document.createElement('span'); chap.className = 'fread-scene-chapter';
  chap.textContent = (meta.name || d.book).toUpperCase() + ' ' + d.chapter + ' · CINEMATIC DRAMATIZATION';
  head.append(eyebrow, chap);
  const plate = document.createElement('div'); plate.className = 'fread-scene-plate';
  const img = document.createElement('img');
  img.className = 'fread-scene-still'; img.src = sc.still; img.alt = ''; img.setAttribute('aria-hidden', 'true');
  const vid = document.createElement('video');
  vid.className = 'fread-scene-video'; vid.playsInline = true; vid.preload = 'none';
  vid.setAttribute('aria-hidden', 'true'); vid.hidden = true;
  plate.append(img, vid);
  const billing = document.createElement('p'); billing.className = 'fread-scene-billing';
  const t = document.createElement('span'); t.className = 'fread-scene-title'; t.textContent = sc.title;
  const r = document.createElement('span'); r.className = 'fread-scene-ref';
  r.textContent = sc.ref + ' · ' + sceneDurLabel(sc.seconds);
  billing.append(t, r);
  el.append(head, plate, billing);
  if (rec.scenes.length > 1) {
    const sel = document.createElement('div'); sel.className = 'fread-scene-selector';
    rec.scenes.forEach((s2, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'fread-scene-sel' + (i === sceneState.idx ? ' is-active' : '');
      b.textContent = s2.title;
      b.addEventListener('click', () => { sceneState.idx = i; sceneState.status = 'still'; syncSceneFrame(root); });
      sel.append(b);
    });
    el.append(sel);
  }
  const pill = document.createElement('button');
  pill.type = 'button'; pill.className = 'fread-scene-pill';
  el.append(pill);
  scenePillSync(el);
  const key = sceneState.key;
  vid.addEventListener('ended', () => { if (document.contains(el) && sceneState.key === key) sceneSettle(el, 'done'); });
  vid.addEventListener('error', () => { if (document.contains(el) && sceneState.key === key) sceneSettle(el, 'still'); });
  plate.addEventListener('click', () => {
    if (el.classList.contains('is-invite')) { sceneState.open = true; sceneState.openMode = S.desk.mode; syncSceneFrame(root); return; }
    if (sceneState.status === 'playing') { vid.pause(); sceneState.status = 'paused'; scenePillSync(el); }
    else scenePlay(root, el);
  });
  pill.addEventListener('click', () => {
    if (el.classList.contains('is-invite')) { sceneState.open = true; sceneState.openMode = S.desk.mode; syncSceneFrame(root); return; }
    if (sceneState.status === 'playing') { vid.pause(); sceneState.status = 'paused'; scenePillSync(el); }
    else if (sceneState.status === 'paused') {
      const n = S && S.narr ? S.narr.state : 'idle';
      if (n === 'starting' || n === 'speaking' || n === 'paused') { toast(root, 'The scene waits while the Word is read aloud.'); return; }
      vid.hidden = false; img.hidden = true;
      const p = vid.play(); if (p && p.catch) p.catch(() => sceneSettle(el, 'still'));
      sceneState.status = 'playing'; scenePillSync(el);
    }
    else scenePlay(root, el);
  });
  return el;
}
/* The one sync point (READER-DESIGN §9, I-2): called at the tail of
   renderLeaves (every leaf render passes through it — chapter loads,
   leaf turns, focus jumps), at the tail of renderScrollVerses, and on
   the renderSpread early-return paths. Placement law (F-2): book mode
   carries the stage as independent chrome BEFORE the open book, only
   while the first leaf pair is showing; scroll mode carries the
   compact invitation after the opening passage (F-5); the expanded
   (focus) column carries nothing, ever. No record -> nothing. */
function syncSceneFrame(root) {
  if (!root || !S || !S.desk) return;
  sceneRoot = root;
  loadScenes();
  const d = S.desk;
  const meta = deskBook();
  const rec = meta ? sceneRecordFor(meta.nr, d.chapter) : null;
  if (!rec || d.loadError || !d.verses || !d.verses.length) { sceneRemove(root); return; }
  const key = meta.nr + '-' + d.chapter;
  if (sceneState.key !== key) { sceneState.key = key; sceneState.idx = 0; sceneState.open = false; sceneState.openMode = null; sceneState.status = 'still'; }
  if (d.mode === 'scroll') {
    const col = root.querySelector('#fread-scroll-verses');
    if (!col) { sceneRemove(root); return; }
    sceneRemove(root);
    /* Scroll's resting form is the invitation (F-5); an expansion made
       in scroll survives scroll re-renders, an expansion made in book
       mode does not leak into scroll. */
    const el = buildSceneFrame(root, rec, meta, sceneState.open && sceneState.openMode === 'scroll');
    const endV = sceneRefEndVerse(rec.scenes[0].ref);
    const verses = [...col.querySelectorAll('.fread-verse')];
    let anchor = endV ? verses.find((v) => parseInt(v.dataset.num, 10) === endV) : null;
    if (!anchor) anchor = verses[Math.min(4, verses.length - 1)] || null;
    if (anchor && anchor.nextSibling) col.insertBefore(el, anchor.nextSibling);
    else col.append(el);
    return;
  }
  const bookEl = root.querySelector('#fread-open-book');
  if (!bookEl || !bookEl.parentNode) { sceneRemove(root); return; }
  if (bookEl.classList.contains('is-expanded')) { sceneRemove(root); return; }
  if (d.leaf > 0) { sceneRemove(root); return; }
  sceneRemove(root);
  const wide = !window.matchMedia('(max-width: 720px)').matches;
  const el = buildSceneFrame(root, rec, meta, wide || (sceneState.open && sceneState.openMode === 'book')); /* desktop book: the stage itself (F-2) */
  bookEl.parentNode.insertBefore(el, bookEl);
}

const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
function publishedDev() { return (S.dev || []).filter((e) => e.date <= todayISO()).slice().sort((a, b) => (a.date < b.date ? 1 : -1)); }
function todaysEntry() { const p = publishedDev(); return p[0] || null; } // exact-date match else latest prior — production lookup logic

function parseReference(q, books) {
  // Reference search KEEPS SPACES: "John 3:16", "1 Samuel 2", "Psalms 37".
  const m = q.trim().match(/^(.+?)\s+(\d+)(?::(\d+)(?:-\d+)?)?/);
  if (!m) return null;
  const name = m[1].trim().toLowerCase();
  const hit = books.find((b) => b.name.toLowerCase() === name)
    || books.find((b) => b.name.toLowerCase().replace(/^psalms$/, 'psalm') === name)
    || books.filter((b) => b.name.toLowerCase().startsWith(name)).sort((a, b) => a.name.length - b.name.length)[0];
  if (!hit) return null;
  return { book: hit, chapter: parseInt(m[2], 10), verse: m[3] ? parseInt(m[3], 10) : null };
}

/* -------- the provider the Living Word desk reads through -----------------
   Bound before the desk initializes (the desk is initialized by this
   module's render, below). Book name -> nr rides the books metadata
   from the same verified service; phrase search rides the service's
   own server search. Missing chapter = a thrown, truthful error. */
window.FaithReadBibleProvider = {
  async getChapter({ book, chapter, translation }) {
    if (translation && translation !== 'KJV') throw new Error('Unsupported Bible translation');
    const books = await loadBooks();
    const meta = books.find((b) => b.name === book);
    if (!meta) throw new Error('Unknown book: ' + book);
    if (chapter < 1 || chapter > meta.chapters) throw new Error(`${book} has no chapter ${chapter}`);
    const { data, source } = await loadChapter(meta.nr, chapter);
    return { translation: 'KJV', attribution: 'King James Version', source, verses: data.verses.map((v) => ({ number: v.verse, text: v.text })) };
  },
  async search({ query, translation }) {
    if (translation && translation !== 'KJV') throw new Error('Unsupported Bible translation');
    const d = await fetchJSON(`${API}/api/bible/search?q=${encodeURIComponent(query)}&translation=KJV`);
    if (!Array.isArray(d.results)) throw new Error('unexpected search payload');
    return { results: d.results };
  },
};


const STYLE = `<style>

:root{--fr-bg:#080808;--fr-coal:#11100e;--fr-gold:#edc65d;--fr-gold-pale:#ffdf91;--fr-gold-deep:#9d772b;--fr-red:#e33a32;--fr-cream:#f6f0df;--fr-muted:#b5ab99;--fr-paper:#f3e7cc;--fr-ink:#352819;--fr-line:rgba(231,188,87,.26);--fr-sans:Inter,Arial,Helvetica,sans-serif;--fr-display:Impact,'Arial Black','Liberation Sans Narrow',sans-serif;--fr-serif:Georgia,'Times New Roman',serif}#faith-read-app *,#faith-read-app *::before,#faith-read-app *::after,#faith-read-app *::before,#faith-read-app *::after{box-sizing:border-box}.fread-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.fread-container{width:min(1390px,calc(100% - 80px));margin:auto}#faith-read-app{background:#090909;color:var(--fr-cream);font-family:var(--fr-sans);isolation:isolate;overflow:clip}#faith-read-app button,#faith-read-app input,#faith-read-app select,#faith-read-app textarea{font:inherit}#faith-read-app button{cursor:pointer}#faith-read-app a{text-decoration:none;color:inherit}#faith-read-app :focus-visible{outline:2px solid var(--fr-gold);outline-offset:2px}.fread-hero{position:relative;background:#0e0c08;min-height:770px;overflow:hidden;isolation:isolate}.fread-hero::before{content:"";position:absolute;inset:0;background:url('https://storage.googleapis.com/faith-films/assets/img/read/urban-wall.svg') repeat center / 760px 400px;opacity:.48;z-index:-3}.fread-hero::after{content:"";position:absolute;inset:-25% -10% 0;background:radial-gradient(ellipse at 71% 50%,rgba(192,114,22,.31),transparent 34%),linear-gradient(90deg,rgba(7,7,7,.28) 0%,rgba(6,6,6,.6) 48%,rgba(8,7,6,.15) 100%);z-index:-2}.fread-hero-grit{position:absolute;inset:0;background:linear-gradient(0deg,rgba(5,5,5,.75),transparent 33%),url('https://storage.googleapis.com/faith-films/assets/img/read/grain.svg') repeat;background-size:auto,260px 260px;opacity:.65;mix-blend-mode:screen;pointer-events:none;z-index:-1}.fread-hero-grid{min-height:710px;display:grid;grid-template-columns:1.05fr .95fr;align-items:center;gap:48px;padding-top:54px;padding-bottom:40px}.fread-hero-copy{position:relative;z-index:4}.fread-smalltag{color:var(--fr-gold);font-size:10px;font-weight:1000;letter-spacing:2.7px;display:flex;align-items:center;gap:12px}.fread-red-dot{width:7px;height:7px;border-radius:50%;background:var(--fr-red);box-shadow:0 0 12px var(--fr-red)}.fread-line{display:inline-block;width:50px;height:1px;background:#886a2f}.fread-hero-kicker{margin:38px 0 12px;font-weight:900;font-size:11px;letter-spacing:2.2px;color:#d7c8ae}.fread-hero-kicker em{font-style:normal;color:var(--fr-gold)}.fread-hero h1{margin:0;font:900 clamp(80px,9.5vw,165px)/.85 var(--fr-display);letter-spacing:-3px;transform:scaleX(.94);transform-origin:left center;text-transform:uppercase;color:#f5f0e6;text-shadow:0 14px 25px rgba(0,0,0,.5)}.fread-hero h1 span{display:inline-block;color:var(--fr-gold);background:linear-gradient(110deg,#fff0ae,#cc9e37,#ffe79e);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}.fread-hero-lead{max-width:515px;color:#c6bba9;font-size:17px;line-height:1.85;margin:28px 0 30px}.fread-hero-actions{display:flex;align-items:center;gap:28px;flex-wrap:wrap}.fread-goldbtn{border:none;color:#171006!important;background:linear-gradient(115deg,#fce38a,#d7a93e);font-weight:1000;font-size:12px;letter-spacing:1.1px;border-radius:4px;padding:16px 22px;display:inline-flex;align-items:center;justify-content:space-between;gap:28px;box-shadow:0 12px 25px rgba(0,0,0,.28)}.fread-goldbtn:hover{background:#ffe7a3;transform:translateY(-1px)}.fread-textbtn{background:transparent;border:0;border-bottom:1px solid #766134;padding:10px 0;color:#f0dfb1;font-size:11px;font-weight:900;letter-spacing:1px}.fread-textbtn span{color:var(--fr-gold)}.fread-stats{display:flex;margin-top:58px;gap:34px}.fread-stats>div{border-left:2px solid #816733;padding-left:15px;display:flex;flex-direction:column;gap:3px}.fread-stats strong{font:900 32px/1 var(--fr-display);letter-spacing:1px}.fread-stats span{font-size:9px;color:var(--fr-gold);letter-spacing:1.3px;font-weight:900}.fread-hero-art{min-height:570px;position:relative;display:flex;justify-content:center;align-items:center;perspective:1200px}.fread-hero-art::before{content:"";position:absolute;left:0;right:0;bottom:55px;height:28%;background:linear-gradient(180deg,transparent,#191510 22%,#050505 80%);filter:drop-shadow(0 -8px 16px rgba(250,174,52,.1));transform:rotate(-4deg) skewX(-15deg);border-top:2px solid #5a3a1a}.fread-book-scene{position:relative;width:430px;height:530px;display:grid;place-items:center;transform:translateY(-20px)}.fread-book-glow{position:absolute;width:540px;height:540px;border-radius:50%;background:radial-gradient(circle,rgba(234,156,30,.3),rgba(106,57,8,.08) 48%,transparent 72%);filter:blur(35px)}.fread-book-shadow{position:absolute;bottom:38px;left:30px;width:395px;height:90px;background:rgba(0,0,0,.95);filter:blur(24px);transform:rotate(-10deg)}.fread-book-3d{position:relative;width:310px;height:440px;transform:rotate(-7deg) rotateY(-18deg) rotateX(2deg);transform-style:preserve-3d;filter:drop-shadow(18px 22px 20px #000);animation:fread-float 7s ease-in-out infinite alternate}.fread-book-cover{position:absolute;inset:0;background:radial-gradient(ellipse at 35% 25%,#2b261f,transparent 65%),repeating-linear-gradient(125deg,rgba(255,255,255,.02) 0,rgba(255,255,255,.02) 1px,transparent 2px,transparent 5px),linear-gradient(125deg,#211c16,#070809 30%,#15110d 65%,#070606);border:3px solid #6a4e20;border-radius:4px 8px 8px 3px;box-shadow:inset 0 0 32px #000,inset 7px 0 11px #000,inset -5px 0 16px #69521a;z-index:4;display:flex;padding:16px}.fread-book-cover::after{content:"";position:absolute;inset:5px;border:1px solid rgba(244,210,124,.28);pointer-events:none}.fread-gold-border{height:100%;width:100%;border:2px solid #dcb861;box-shadow:inset 0 0 18px rgba(219,170,66,.15),0 0 6px rgba(219,170,66,.2);display:flex;flex-direction:column;align-items:center;text-align:center;justify-content:space-between;padding:29px 11px;color:#e9c36b}.fread-cover-overline{font:800 11px var(--fr-serif);letter-spacing:3px}.fread-book-symbol{font-family:var(--fr-serif);font-size:115px;line-height:1;text-shadow:0 0 20px #b68c3970;color:#d3a942}.fread-book-title{font:900 40px/.92 var(--fr-serif);letter-spacing:-1px;color:#e9c46b;text-shadow:0 2px 1px #000}.fread-book-title span{font-size:51px}.fread-book-subtitle{font-size:11px;font-weight:900;letter-spacing:3px}.fread-cover-163{border-top:1px solid #7c642e;padding-top:16px;font-size:8px;letter-spacing:1.6px;font-weight:900}.fread-book-spine{position:absolute;left:-25px;top:2px;height:435px;width:30px;transform:rotateY(-72deg) translateZ(5px);background:linear-gradient(90deg,#040403,#382915,#15100b);border-left:2px solid #bb924c;border-right:2px solid #725221;writing-mode:vertical-rl;text-align:center;color:#e6c16c;font-family:var(--fr-serif);font-weight:900;font-size:17px;letter-spacing:3px;padding:40px 4px}.fread-book-spine b{font-size:25px}.fread-book-pageedge{position:absolute;right:-28px;top:9px;width:31px;height:426px;transform:rotateY(70deg);transform-origin:left center;background:repeating-linear-gradient(0deg,#f8e8b6 0,#f8e8b6 1px,#a68743 2px,#f7dfa1 3px);box-shadow:inset 8px 0 8px rgba(61,41,15,.4);border-right:2px solid #5e3d12}.fread-urban-tag{position:absolute;top:40px;right:0;font-size:80px;font-family:var(--fr-serif);line-height:1;color:#ca9b39;opacity:.45;transform:rotate(14deg);display:flex;gap:8px;align-items:center}.fread-urban-tag span{font-family:var(--fr-display);font-size:27px;line-height:1.05}.fread-art-callout{position:absolute;right:5px;bottom:20px;display:flex;gap:16px;align-items:flex-end;border-left:2px solid var(--fr-gold);padding-left:15px;line-height:1.2}.fread-art-callout span{font:900 11px var(--fr-sans);color:var(--fr-gold);letter-spacing:2px}.fread-art-callout b{font:900 13px/1.5 var(--fr-sans);letter-spacing:1px;color:#d3c3a8}.fread-hero-bottom{max-width:1390px;margin:0 auto;padding:10px 0 24px;display:flex;justify-content:space-between;font-size:9px;font-weight:900;letter-spacing:1.7px;color:#a9956d}.fread-hero-bottom a{color:var(--fr-gold)!important}@keyframes fread-float{from{transform:translateY(0) rotate(-7deg) rotateY(-18deg) rotateX(2deg)}to{transform:translateY(-12px) rotate(-5deg) rotateY(-12deg) rotateX(3deg)}}.fread-marquee{border-block:1px solid #8f6c2a;background:#d7aa41;color:#12100b;overflow:hidden;white-space:nowrap;height:43px;display:flex;align-items:center}.fread-marquee div{display:inline-block;min-width:100%;font:900 13px var(--fr-display);letter-spacing:2px;transform:scaleX(1.02);animation:fread-scroll 40s linear infinite}.fread-marquee span{color:#6c251b}@keyframes fread-scroll{from{transform:translateX(0)}to{transform:translateX(-28%)}}.fread-reading-section{background:radial-gradient(ellipse at 50% 12%,rgba(144,94,24,.12),transparent 58%),linear-gradient(180deg,#11100e,#090909 68%);padding:92px 0 110px;position:relative}.fread-reading-section::before{content:"";position:absolute;inset:0;background:url('https://storage.googleapis.com/faith-films/assets/img/read/urban-wall.svg') repeat /760px 400px;opacity:.08;pointer-events:none}.fread-reading-section>.fread-container{position:relative}.fread-section-head{display:flex;justify-content:space-between;align-items:flex-end;gap:30px;margin-bottom:34px}.fread-eyebrow{color:var(--fr-gold);font:900 10px var(--fr-sans);letter-spacing:2.6px}.fread-section-head h2,.fread-closer h2{font:900 clamp(49px,6.3vw,95px)/.94 var(--fr-display);letter-spacing:-1px;margin:12px 0 15px;text-transform:uppercase}.fread-section-head h2 em{color:var(--fr-gold);font-style:normal}.fread-section-head p{font-size:14px;color:#aaa296;line-height:1.7;max-width:590px;margin:0}.fread-version{text-align:right;border:1px solid var(--fr-line);border-radius:6px;padding:13px 15px;display:grid;gap:7px;min-width:215px;background:#1a1610}.fread-version b{font:900 10px var(--fr-sans);letter-spacing:1.6px;color:var(--fr-gold)}.fread-version span{font-size:10px;color:#978c77}.fread-desk-toolbar{display:flex;align-items:center;gap:13px;margin-bottom:17px}.fread-desk-search{display:flex;align-items:center;flex:1;background:#15130e;border:1px solid #6c5229;border-radius:7px;min-height:54px;padding-left:16px}.fread-search-icon{font-size:30px;line-height:1;color:var(--fr-gold)}.fread-desk-search input{background:transparent;border:0;padding:12px;color:#f2e4c2;min-width:0;flex:1;outline:none;font-size:13px}.fread-desk-search input::placeholder{color:#98886e}.fread-desk-search button{align-self:stretch;border:none;border-left:1px solid #634f2e;border-radius:0 6px 6px 0;background:#edc35b;color:#17110b;padding:0 22px;font-size:11px;font-weight:950;letter-spacing:1px}.fread-rail-btn{border:1px solid #674e25;background:#1e190e;color:var(--fr-gold);padding:16px 18px;font-size:10px;font-weight:900;letter-spacing:1px;white-space:nowrap;display:none}.fread-search-results{border:1px solid #655026;background:#17140d;padding:15px 18px;border-radius:8px;margin-bottom:16px;max-height:290px;overflow:auto}.fread-search-results[hidden]{display:none}.fread-search-results .fread-result{width:100%;border:1px solid #4e3d24;background:#211b11;color:#e8d7b2;text-align:left;border-radius:6px;padding:10px 13px;margin:4px 0;display:block}.fread-result b{color:var(--fr-gold)}.fread-result span{display:block;margin-top:4px;color:#b8ac94;font-family:var(--fr-serif)}.fread-search-results p{color:#bcaf91;margin:5px 0;font-size:12px}.fread-stage{position:relative}.fread-library{background:#171410;padding:16px 13px;min-width:0}.fread-library-title{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:15px}.fread-library-title span{font-size:11px;letter-spacing:2px;font-weight:1000}.fread-library-title b{font-size:9px;letter-spacing:1px;color:var(--fr-gold)}.fread-library>input{width:100%;background:#100e0b;border:1px solid #594329;color:#f4e8ce;padding:11px 12px;border-radius:5px;font-size:12px;outline-color:var(--fr-gold)}.fread-library-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin:10px 0 13px}.fread-library-tabs button{background:#231b12;border:1px solid #44331f;border-radius:4px;padding:9px 2px;color:#a99c84;font-size:10px;font-weight:900;letter-spacing:1px}.fread-library-tabs button.is-active{background:#b88f3d;color:#1a140d;border-color:#eac065}.fread-book-list{overflow:auto;scrollbar-color:#765a31 #171410;padding-right:3px}.fread-book-item{width:100%;border:0;border-bottom:1px solid #322719;background:transparent;color:#c6baab;text-align:left;padding:9px 9px;display:flex;justify-content:space-between;gap:7px;align-items:center;border-radius:4px;font-size:12px}.fread-book-item:hover{color:var(--fr-gold);background:#2b2217}.fread-book-item.is-active{color:#ffe39b;background:#44321a;border-left:3px solid var(--fr-gold)}.fread-book-item small{color:#877c6c;font-size:9px;white-space:nowrap}.fread-library-caption{border-top:1px solid #41331f;font-size:9px;color:#8d7752;margin-top:16px;padding-top:13px;line-height:1.6;font-weight:800;letter-spacing:.9px}.fread-bible-column{min-width:0}.fread-chapter-rail{border:1px solid #5d4420;background:#201a11;padding:14px 17px;border-radius:8px 8px 0 0;display:flex;gap:12px;align-items:center;justify-content:space-between}.fread-current-label{display:grid;gap:1px}.fread-current-label span{font-size:9px;color:#b6a171;letter-spacing:2px;font-weight:900}.fread-current-label strong{font:900 21px var(--fr-serif);color:#f7dfaa}.fread-chapter-controls{display:flex;gap:6px}.fread-chapter-controls button,.fread-chapter-controls select{border:1px solid #76603b;background:#14110e;color:#f4db9f;border-radius:4px;min-width:36px;height:37px;text-align:center;font-size:13px}.fread-chapter-controls select{padding:0 10px;max-width:116px}.fread-open-book{position:relative;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);height:min(76vh,940px);background:#d6c19b;border:2px solid #7e6033;border-top:none;border-radius:0 0 6px 6px;box-shadow:0 8px 0 #806338,0 11px 0 #e2c88d,0 13px 0 #3c2b18,0 20px 0 #bda478,0 31px 40px #000b,0 0 65px rgba(169,111,27,.12);transform:perspective(1700px) rotateX(1.8deg);transform-origin:center top;perspective:1300px;--fread-text-size:17.5px;z-index:1}.fread-open-book::before{content:"";position:absolute;top:0;left:-6px;bottom:0;width:12px;background:linear-gradient(90deg,#7e5b2f,#d8bb81,#f5e2bf);border-radius:2px;pointer-events:none}.fread-open-book::after{content:"";position:absolute;top:0;right:-6px;bottom:0;width:12px;background:linear-gradient(90deg,#ead3a3,#8f6a35);border-radius:2px;pointer-events:none}.fread-book-gutter{position:absolute;left:calc(50% - 9px);width:18px;inset-block:0;background:linear-gradient(90deg,rgba(80,51,25,.35),rgba(99,69,26,.13) 38%,rgba(255,255,255,.38) 52%,rgba(81,58,35,.26));z-index:3;pointer-events:none}.fread-paper{position:relative;min-width:0;background:linear-gradient(120deg,rgba(255,255,255,.14),transparent 30%),repeating-linear-gradient(0deg,transparent 0,transparent 3px,rgba(110,75,25,.01) 4px),radial-gradient(ellipse at 25% 30%,#ffefd0,#e8d5b3 100%);color:var(--fr-ink);padding:25px 24px 38px;display:flex;flex-direction:column;overflow:hidden}.fread-paper-left{border-radius:0 0 0 3px;box-shadow:inset 14px 0 28px rgba(99,63,32,.18),inset -15px 0 26px rgba(97,62,34,.17);padding-right:31px}.fread-paper-right{border-radius:0 0 3px 0;box-shadow:inset -16px 0 28px rgba(91,60,29,.16),inset 15px 0 26px rgba(87,55,23,.17);padding-left:33px}.fread-paper-top{display:flex;justify-content:space-between;gap:8px;padding-bottom:11px;border-bottom:1px solid #b8a17d;color:#90764f;font:700 9px var(--fr-serif);letter-spacing:1px}.fread-paper-inner{flex:1;min-height:0;overflow:hidden;padding:15px 2px 2px;position:relative}.fread-chapter-ornament{text-align:center;color:#947342;font-size:20px;line-height:1}.fread-book-label{text-align:center!important;margin:9px 0 2px!important;font-size:8px!important;letter-spacing:2px;color:#977f58!important;font-family:var(--fr-sans)!important}.fread-paper h3{font:900 clamp(24px,2.2vw,34px)/1.1 var(--fr-serif);margin:2px 0 8px;text-align:center;letter-spacing:.1px}.fread-rule{display:flex;align-items:center;gap:8px;font-size:14px;color:#a18a62;margin:10px 0}.fread-rule::before,.fread-rule::after{content:"";height:1px;flex:1;background:#bba883}.fread-book-chapter{text-align:center;color:#876e45;font:700 10px var(--fr-serif);letter-spacing:2px;margin:0 0 13px}.fread-book-chapter span{font-size:12px}.fread-verses{font:var(--fread-text-size)/1.78 var(--fr-serif);text-align:left;hyphens:auto}.fread-verse{display:block;margin:0 0 11px;color:#31291c;overflow-wrap:break-word;cursor:pointer;border-radius:4px;padding:3px 2px}.fread-verse:hover{background:#d7be8d6b}.fread-verse.is-highlighted{background:linear-gradient(transparent 38%,#dab95b8a 38%,#dab95b8a 90%,transparent 90%)}.fread-verse-num{font:700 .62em var(--fr-serif);color:var(--fr-gold-deep);margin-right:.34em;line-height:0;vertical-align:super}.fread-page-num{position:absolute;bottom:12px;left:23px;right:23px;display:flex;justify-content:space-between;gap:6px;color:#a48a60;font:700 9px var(--fr-serif);letter-spacing:1px;border-top:1px solid #c1af92;padding-top:8px}.fread-drawer{position:fixed;top:0;bottom:0;width:min(360px,100vw);z-index:120;overflow:auto;transition:transform .38s ease;box-shadow:0 0 60px rgba(0,0,0,.8)}
.fread-drawer-l{left:0;transform:translateX(-106%)}
.fread-drawer-r{right:0;transform:translateX(106%)}
.fread-drawer.is-open{transform:translateX(0)}
.fread-drawer-backdrop{position:fixed;inset:0;background:rgba(4,3,2,.62);z-index:115}
.fread-drawer-backdrop[hidden]{display:none}
.fread-drawer-close{position:absolute;top:10px;right:10px;width:34px;height:34px;border:1px solid #674e25;background:#1e190e;color:var(--fr-gold);border-radius:4px;font-size:14px;line-height:1;z-index:2;cursor:pointer}
.fread-chapter-rail .fread-rail-btn{display:inline-block;padding:10px 12px}
.fread-leaf-count{font:900 10px var(--fr-sans);letter-spacing:1.6px;color:var(--fr-gold);white-space:nowrap}
.fread-mode-toggle{display:flex;border:1px solid #76603b;border-radius:4px;overflow:hidden}
.fread-mode-toggle button{border:0;background:#14110e;color:#a99c84;padding:0 12px;height:37px;font-size:10px;font-weight:900;letter-spacing:1px;cursor:pointer}
.fread-mode-toggle button.is-active{background:#b88f3d;color:#1a140d}
.fread-measure{z-index:-1}
.fread-leaf-head{text-align:center;padding:2px 0 4px}
.fread-title-leaf{text-align:center;padding-top:5vh}
.fread-title-leaf-note{font:700 9px var(--fr-serif);letter-spacing:1.6px;color:#90764f;text-align:center}
.fread-dropcap{float:left;font-family:var(--fr-serif);font-weight:900;font-size:3.05em;line-height:.82;color:var(--fr-gold-deep);padding:5px 10px 0 0}
.fread-verse.is-narrating{background:rgba(218,185,91,.30);box-shadow:0 0 0 3px rgba(218,185,91,.30)}
.fread-verse.is-focus{background:rgba(218,185,91,.45)}
.fread-paper-left.is-narrating-leaf{box-shadow:inset 14px 0 28px rgba(99,63,32,.18),inset -15px 0 26px rgba(97,62,34,.17),inset 0 0 46px rgba(237,198,93,.32)}
.fread-paper-right.is-narrating-leaf{box-shadow:inset -16px 0 28px rgba(91,60,29,.16),inset 15px 0 26px rgba(87,55,23,.17),inset 0 0 46px rgba(237,198,93,.32)}
.fread-open-book[hidden]{display:none!important}
.fread-open-book.is-single{grid-template-columns:minmax(0,1fr)}
.fread-open-book.is-single .fread-paper-right,.fread-open-book.is-single .fread-book-gutter{display:none}
.fread-open-book.has-grown{height:auto;min-height:min(76vh,940px)}
.fread-paper-grown .fread-paper-inner{flex:none}
.fread-paper.fread-turning-fwd{animation:fread-leaf-fwd .52s cubic-bezier(.3,.7,.3,1) both;transform-origin:left center;z-index:5}
.fread-paper.fread-turning-back{animation:fread-leaf-back .52s cubic-bezier(.3,.7,.3,1) both;transform-origin:right center;z-index:5}
@keyframes fread-leaf-fwd{0%{transform:rotateY(0deg)}45%{transform:rotateY(-38deg)}100%{transform:rotateY(0deg)}}
@keyframes fread-leaf-back{0%{transform:rotateY(0deg)}45%{transform:rotateY(38deg)}100%{transform:rotateY(0deg)}}
.fread-chapter-card{position:fixed;inset:0;z-index:130;display:grid;place-items:center;background:rgba(5,4,2,.55);opacity:0;pointer-events:none;transition:opacity .3s ease;text-align:center}
.fread-chapter-card[hidden]{display:none}
.fread-chapter-card.is-show{opacity:1}
.fread-chapter-card-kicker{color:var(--fr-gold);font:900 11px var(--fr-sans);letter-spacing:3px}
.fread-chapter-card-title{font:900 clamp(38px,6vw,64px)/1.05 var(--fr-serif);color:#f7dfaa;margin:10px 0 12px}
.fread-chapter-card-rule{width:64px;height:2px;background:var(--fr-gold);margin:0 auto}
.fread-chapter-picker{border-top:1px solid #41331f;margin-top:16px;padding-top:13px}
.fread-ch-grid{display:grid;gap:12px;margin-top:12px}
.fread-ch-group-label{display:block;font:900 9px var(--fr-sans);letter-spacing:1.6px;color:var(--fr-gold);margin-bottom:5px}
.fread-ch-group-row{display:flex;flex-wrap:wrap;gap:4px}
.fread-ch-btn{min-width:34px;height:32px;border:1px solid #594329;background:#100e0b;color:#f4e8ce;border-radius:4px;font-size:11px;font-weight:800;cursor:pointer}
.fread-ch-btn.is-active{background:#b88f3d;color:#1a140d;border-color:#eac065}
.fread-ch-jump{display:flex;gap:6px;margin-top:12px}
.fread-ch-jump input{flex:1;min-width:0;background:#100e0b;border:1px solid #594329;color:#f4e8ce;padding:9px 10px;border-radius:5px;font-size:12px;outline-color:var(--fr-gold)}
.fread-ch-jump button{border:1px solid #b58a33;background:#30240f;color:var(--fr-gold);border-radius:5px;padding:0 14px;font-size:10px;font-weight:900;letter-spacing:1px;cursor:pointer}
.fread-scroll{position:relative;max-width:680px;margin:26px auto 30px;background:radial-gradient(ellipse at 50% 22%,rgba(255,246,214,.65),transparent 62%),linear-gradient(180deg,#f6ecd2,#efdfba 14%,#f6ecd2 86%,#e9d6ab);color:var(--fr-ink);border-radius:4px;padding:40px clamp(20px,5vw,54px) 48px;box-shadow:0 24px 50px rgba(0,0,0,.65)}
.fread-scroll[hidden]{display:none!important}
.fread-scroll::before,.fread-scroll::after{content:"";position:absolute;left:-14px;right:-14px;height:26px;border-radius:13px;background:radial-gradient(ellipse at 50% 38%,#8a6a35,#5d4420 55%,#33250f);box-shadow:0 4px 10px rgba(0,0,0,.5),inset 0 2px 3px rgba(255,240,200,.35);pointer-events:none}
.fread-scroll::before{top:-13px}
.fread-scroll::after{bottom:-13px}
.fread-scroll.is-cool{background:radial-gradient(ellipse at 50% 22%,rgba(255,255,255,.5),transparent 62%),linear-gradient(180deg,#fdf8ec,#f7ecd2 14%,#fdf8ec 86%,#efe0bc)}
.fread-scroll .fread-verses.fread-verses{font-size:max(18px,var(--fread-text-size));line-height:1.85}
.fread-scroll-foot{display:flex;justify-content:space-between;gap:10px;margin-top:36px;border-top:1px solid #b8a17d;padding-top:16px}
.fread-scroll-foot button{border:1px solid #76603b;background:#201a11;color:#f4db9f;border-radius:4px;padding:10px 14px;font-size:10px;font-weight:900;letter-spacing:1px;cursor:pointer}
.fread-open-book.is-expanded{height:auto}
.fread-open-book.is-expanded .fread-paper-right{display:none}
.fread-open-book.is-expanded .fread-paper-inner{flex:none}.fread-page-empty{padding:18px 10px;text-align:center}.fread-page-empty .fread-empty-icon{font-size:35px;color:#917142}.fread-page-empty strong{display:block;font:900 18px var(--fr-serif);margin:9px 0}.fread-page-empty p{font:12px/1.6 var(--fr-sans);color:#7d694b}.fread-reader-alert{color:#b4a68f;min-height:24px;padding:25px 2px 5px;font-size:10px;line-height:1.6}.fread-reader-alert.is-warning{color:#e5b974}.fread-reader-actions{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;border-top:1px solid #5b4326;padding-top:12px}.fread-reader-action-left,.fread-reader-action-right{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.fread-reader-actions button{border:1px solid #655029;background:#201a10;color:#e3c683;border-radius:4px;padding:10px 11px;font-size:9px;font-weight:900;letter-spacing:.8px}.fread-reader-actions button:hover{background:#392a17}.fread-mobile-hint{color:#88775c;font-size:9px;letter-spacing:.9px;font-weight:900;margin-top:12px}.fread-side-desk{display:grid;gap:15px;align-content:start;padding:16px 13px;background:#171410}.fread-aside-card{border:1px solid #544024;border-radius:8px;padding:20px;background:linear-gradient(150deg,#251d10,#11100d 78%);position:relative;overflow:hidden}.fread-aside-eyebrow{color:var(--fr-gold);font-size:9px;letter-spacing:1.8px;font-weight:900}.fread-aside-card h3{font:900 31px/.95 var(--fr-display);margin:20px 0 12px}.fread-aside-card p{font-size:12px;line-height:1.75;color:#bcae92;margin:0}.fread-aside-cross{position:absolute;right:-10px;bottom:-34px;font:200px var(--fr-serif);color:rgba(191,142,58,.09);pointer-events:none}.fread-aside-note{background:#19140d}.fread-aside-note h3{font-size:25px}.fread-aside-note label{display:block;font-size:11px;color:#bda981;margin:15px 0 8px}.fread-aside-note textarea{display:block;width:100%;background:#090907;border:1px solid #584527;border-radius:5px;color:#f3e0b7;resize:vertical;padding:9px;font-size:12px;min-height:95px;outline-color:var(--fr-gold)}.fread-aside-note button{width:100%;border:1px solid #b58a33;background:#30240f;color:var(--fr-gold);font-size:10px;font-weight:900;letter-spacing:1px;padding:10px;margin:8px 0}.fread-aside-note p{font-size:9px;line-height:1.5;color:#84765f}.fread-featured-jump{border-top:1px solid #6b512f;padding:12px 3px;display:grid;gap:7px}.fread-featured-jump>span{font-size:9px;letter-spacing:2px;color:var(--fr-gold);font-weight:900}.fread-featured-jump button{border:0;border-bottom:1px solid #463720;background:none;text-align:left;color:#eee1c6;padding:9px 2px;font-size:10px;font-weight:900;letter-spacing:1px}.fread-closer{padding:105px 0;background:radial-gradient(ellipse at 70% 50%,#3c2915,#100e0b 65%),url('https://storage.googleapis.com/faith-films/assets/img/read/urban-wall.svg') center/cover;border-top:1px solid #46331e}.fread-closer-grid{display:grid;grid-template-columns:.9fr 1.1fr;gap:60px;align-items:center}.fread-closer h2{font-size:clamp(60px,6.5vw,98px);line-height:.9}.fread-closer h2 span{color:var(--fr-gold)}.fread-closer p{font-size:15px;line-height:1.8;color:#bcaf99;max-width:470px}.fread-closer-actions{display:flex;align-items:center;gap:21px;margin-top:27px;flex-wrap:wrap}.fread-simple-link{border-bottom:1px solid var(--fr-gold);color:var(--fr-gold)!important;font-weight:850;font-size:11px;letter-spacing:1px;padding:8px}.fread-closer-cards{display:grid;gap:14px}.fread-closer-cards>div{background:#15120e;border:1px solid #584224;min-height:102px;padding:21px 25px;display:grid;grid-template-columns:44px 1fr;gap:0 12px}.fread-closer-cards span{font:900 30px var(--fr-display);color:var(--fr-gold);grid-row:span 2}.fread-closer-cards b{font-size:16px;letter-spacing:.5px}.fread-closer-cards p{font-size:12px;margin:2px 0 0}.fread-verse-banner{text-align:center;padding:80px 0 90px;background:linear-gradient(to top,#090909,#100d0b 52%,transparent),url('https://storage.googleapis.com/faith-films/assets/img/read/city-night.webp') center 60% / cover;border-top:1px solid #977436}.fread-verse-banner span{font-size:10px;font-weight:900;color:var(--fr-gold);letter-spacing:2.4px}.fread-verse-banner blockquote{font:italic 36px/1.3 var(--fr-serif);max-width:850px;margin:28px auto;text-shadow:0 4px 18px #000}.fread-verse-banner p{color:#dfb45b;font-weight:800;letter-spacing:2px;font-size:10px}.fread-verse-banner b{color:var(--fr-red)}.fread-toast{position:fixed;z-index:200;bottom:30px;left:50%;transform:translateX(-50%);background:#271d10;border:1px solid var(--fr-gold);color:#f4d98c;border-radius:7px;max-width:min(520px,95vw);padding:12px 20px;font-size:12px;box-shadow:0 8px 24px #000c}.fread-toast[hidden]{display:none}@media(max-width:1230px){.fread-open-book{height:min(72vh,940px)}.fread-hero h1{font-size:clamp(75px,9vw,122px)}}@media(max-width:970px){.fread-container{width:min(100% - 42px,880px)}.fread-hero-grid{gap:10px;min-height:660px}.fread-hero h1{font-size:clamp(70px,10vw,100px)}.fread-book-scene{transform:translateY(-15px) scale(.82)}.fread-art-callout{right:0;bottom:70px}.fread-paper{padding:18px 15px 35px}.fread-paper-left{padding-right:22px}.fread-paper-right{padding-left:22px}.fread-paper h3{font-size:23px}.fread-featured-jump{grid-column:1/-1;grid-template-columns:repeat(4,1fr);align-items:center}}@media(max-width:720px){.fread-hero{min-height:880px}.fread-hero-grid{display:flex;flex-direction:column;align-items:flex-start;min-height:0;padding-top:45px;gap:0}.fread-hero h1{font-size:clamp(78px,16vw,118px);line-height:.83}.fread-hero-kicker{margin-top:26px}.fread-hero-lead{font-size:14px;line-height:1.65}.fread-stats{margin-top:28px;gap:24px}.fread-stats strong{font-size:25px}.fread-hero-art{width:100%;min-height:330px;max-height:370px}.fread-book-scene{transform:translateY(-48px) scale(.65)}.fread-urban-tag{top:-11px;right:5px}.fread-art-callout{display:none}.fread-hero-bottom{padding:0 21px 18px;font-size:8px}.fread-hero-bottom span{max-width:240px}.fread-reading-section{padding:64px 0}.fread-section-head{align-items:flex-start;flex-direction:column;gap:16px}.fread-section-head h2{font-size:65px}.fread-version{text-align:left}.fread-desk-toolbar{flex-wrap:wrap}.fread-desk-search{min-width:100%;order:1}.fread-desk-search input{font-size:12px}.fread-desk-search button{padding:0 13px}.fread-rail-btn{display:block;order:2;width:100%}.fread-stage{display:block;position:relative}.fread-library{min-height:0}.fread-book-list{max-height:62vh}.fread-chapter-rail{padding:10px}.fread-current-label strong{font-size:17px}.fread-chapter-controls select{min-width:85px}.fread-open-book{transform:none;height:calc(100dvh - 196px);min-height:430px;box-shadow:0 6px 0 #967345,0 12px 16px #000b}.fread-paper{min-height:0;padding:16px 12px 31px}.fread-paper-left{padding-right:17px}.fread-paper-right{padding-left:17px}.fread-paper-top{font-size:7px;letter-spacing:.3px}.fread-paper h3{font-size:20px}.fread-verses{line-height:1.75}.fread-paper{min-height:0}.fread-paper-right{border-top:1px solid #b8a17d}.fread-book-gutter{display:none}.fread-flip-sheet{display:none}.fread-paper-inner{max-height:none;overflow:visible}.fread-book-label{font-size:7px!important}.fread-book-chapter{font-size:8px}.fread-page-num{font-size:7px;left:12px;right:12px}.fread-featured-jump{display:none}.fread-closer{padding:72px 0}.fread-closer-grid{display:block}.fread-closer h2{font-size:73px}.fread-closer-cards{margin-top:35px}.fread-verse-banner blockquote{font-size:29px}}@media(max-width:460px){.fread-container{width:calc(100% - 28px)}.fread-hero{min-height:860px}.fread-hero h1{font-size:clamp(72px,18vw,93px)}.fread-smalltag{font-size:8px;letter-spacing:1.5px}.fread-hero-actions{gap:13px}.fread-hero .fread-goldbtn{padding:14px 13px;gap:12px;font-size:10px}.fread-textbtn{font-size:10px}.fread-hero-art{min-height:320px}.fread-stats{gap:14px}.fread-stats>div{padding-left:9px}.fread-stats strong{font-size:23px}.fread-stats span{font-size:8px}.fread-section-head h2{font-size:58px}.fread-desk-search input{width:20px}.fread-desk-search input::placeholder{font-size:10px}.fread-desk-search button{font-size:9px;padding:0 12px}.fread-paper{padding:13px 10px 30px;min-height:0}.fread-paper-left{padding-right:15px}.fread-paper-right{padding-left:15px}.fread-book-gutter{left:calc(50% - 5px);width:10px}.fread-paper h3{font-size:17px}.fread-paper{min-height:0}.fread-page-num{font-size:6px}.fread-aside-card h3{font-size:27px}.fread-closer h2{font-size:63px}.fread-verse-banner{padding:60px 0}.fread-verse-banner blockquote{font-size:26px}}@media(prefers-reduced-motion:reduce){.fread-book-3d,.fread-marquee div{animation:none!important}.fread-paper.fread-turning-fwd,.fread-paper.fread-turning-back{animation:none}.fread-chapter-card{transition:none}}.fread-open-book.is-cool .fread-paper{background:linear-gradient(120deg,rgba(255,255,255,.22),transparent 38%),#fcf5e7}.fread-open-book.is-expanded{display:block;min-height:0;transform:none;box-shadow:0 8px 0 #94754b,0 18px 30px #0009}.fread-open-book.is-expanded .fread-paper{min-height:0;padding:28px clamp(22px,4vw,64px) 55px;box-shadow:inset 0 0 30px rgba(95,65,26,.1)}.fread-open-book.is-expanded .fread-paper-right{border-top:1px solid #b8a17d}.fread-open-book.is-expanded .fread-book-gutter{display:none}.fread-open-book.is-expanded .fread-paper-inner{max-height:none;overflow:visible}.fread-open-book.is-expanded .fread-verses{font-size:max(19px,var(--fread-text-size));line-height:1.85;max-width:650px;margin:auto}.fread-open-book.is-expanded .fread-paper h3{font-size:34px}@media(max-width:460px){.fread-open-book.is-expanded .fread-paper{padding:26px 20px 48px}.fread-open-book.is-expanded .fread-verses{font-size:18px}}
/* ---------- READ ATMOSPHERE (2026-11-24, founder order; ported from the
   atmosphere rollout crew's Read leg into this rebuild) ----------
   The Read face sat on flat black — on a wide screen the flanks were
   dead space. A fixed haze of the hub's own Bible scene — hands turning
   the page of a great old Bible in golden sanctuary light (hero-read;
   the founder's 'light haze of a bible scene', in its right room) —
   breathes behind the Read face only: painted as the first node of the
   view, so it leaves with the view. A haze you feel, not a picture you
   look at: heavy blur + darkness at low opacity, radial-masked to
   nothing across the center content column and at every edge.
   pointer-events none, aria-hidden, fixed + inset 0, so it can never
   add a pixel of scroll. The drift is barely perceptible and dies
   under prefers-reduced-motion; phones get a fainter, still layer. */
.fr-atmo{position:fixed;inset:0;z-index:-1;overflow:hidden;pointer-events:none;background:#050505}
.fr-atmo::before{content:"";position:absolute;inset:-48px;background:url('https://storage.googleapis.com/faith-films/assets/img/read/hero-read.webp') center 42%/cover no-repeat;opacity:.15;filter:blur(9px) brightness(.5) saturate(.85);-webkit-mask-image:radial-gradient(ellipse 56% 64% at 50% 42%,transparent 40%,rgba(0,0,0,.85) 62%,rgba(0,0,0,.45) 85%,transparent 99%);mask-image:radial-gradient(ellipse 56% 64% at 50% 42%,transparent 40%,rgba(0,0,0,.85) 62%,rgba(0,0,0,.45) 85%,transparent 99%);animation:frAtmoDrift 90s ease-in-out infinite alternate}
@keyframes frAtmoDrift{from{transform:scale(1.03) translate3d(0,0,0)}to{transform:scale(1.09) translate3d(-1.2%,1%,0)}}
@media(max-width:768px){.fr-atmo::before{opacity:.07;animation:none}}
@media(prefers-reduced-motion:reduce){.fr-atmo::before{animation:none}}
/* ---------- doors strip: the carried features on the new face ---------- */
.fr-doors{padding:64px 0 8px;position:relative}
.fr-doors-h{font-family:var(--fr-display);font-size:clamp(38px,4.6vw,58px);line-height:.98;letter-spacing:-1px;text-transform:uppercase;color:var(--fr-cream);margin:12px 0 8px}
.fr-doors-h em{font-style:normal;color:var(--fr-gold)}
.fr-doorgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:13px;margin-top:22px}
.fr-door{position:relative;text-align:left;background:linear-gradient(148deg,#1d1709,#0d0b08 65%);border:1px solid var(--fr-line);border-radius:12px;color:var(--fr-cream);padding:18px 20px 20px;display:flex;flex-direction:column;gap:9px;cursor:pointer;width:100%;transition:transform .2s,border-color .2s;font:inherit}
.fr-door:hover{transform:translateY(-4px);border-color:var(--fr-gold)}
.fr-door span{font-size:9px;font-weight:850;letter-spacing:2px;color:#b4a17c}
.fr-door strong{font-family:var(--fr-display);font-size:21px;font-weight:1000;letter-spacing:-.5px;text-transform:uppercase}
.fr-door small{font-size:12px;line-height:1.5;color:#b9afa0}
.fr-door b{position:absolute;right:18px;bottom:14px;font-size:19px;color:var(--fr-gold)}
/* guest-local disclosure under the desk */
.fr-disclosure{margin:14px 2px 0;font-size:11.5px;line-height:1.55;color:#9c8b6a;letter-spacing:.02em}
.fr-disclosure b{color:#c9b586}
/* search focus flash (not a highlight — a landing marker that fades) */
.fread-verse.is-focus{outline:1px solid var(--fr-gold-deep);background:rgba(215,190,141,.24)}
/* hero-bottom scroll control (button dressed as the package's link) */
.fread-hero-bottom button{background:none;border:0;color:inherit;font:inherit;letter-spacing:inherit;cursor:pointer;padding:0}
.fread-hero-bottom button:hover{color:var(--fr-gold)}

/* ---------- READ GRAFT — ChatGPT Read package visual layer ----------
   Tokens mapped onto the shell's (--gold/--gold-hi/--gold-dim/--bone/
   --coal/--line/--mute/--serif); the package scarlet is #d03935.
   Every rule is .rd-* scoped inside this module — no shell.css change. */
.rd-pretag{font-size:11px;letter-spacing:2.8px;font-weight:900;color:var(--gold);text-transform:uppercase}.rd-pretag .rd-star,.rd-pretag .rd-red{color:#d03935}/* section heads */
.rd-sechead{display:flex;justify-content:space-between;align-items:flex-end;gap:26px;margin:6px 0 20px;flex-wrap:wrap}.rd-sech2{font-family:Impact,'Arial Narrow',var(--sans);font-size:clamp(36px,4.8vw,58px);line-height:.98;letter-spacing:-1.6px;font-weight:1000;text-transform:uppercase;margin:14px 0 10px;color:var(--bone)}.rd-sech2 em{color:var(--gold);font-style:normal}.rd-secsub{color:#b7b1a4;font-size:14px;line-height:1.65;max-width:560px}.rd-headart{font-size:10px;font-weight:900;letter-spacing:2px;color:#bdaa80;padding:11px 14px;border:1px solid #403621;border-radius:50px;white-space:nowrap}.rd-headart span{color:#d03935}package palette */
.rd-bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:16px 0}.rd-btn{background:none;border:1px solid var(--gold-dim);color:var(--gold-hi);border-radius:999px;padding:9px 16px;font-size:12.5px;letter-spacing:.08em;cursor:pointer}.rd-btn[disabled]{opacity:.38;cursor:not-allowed}.rd-btn.goldb{background:linear-gradient(120deg,var(--gold-dim),var(--gold) 45%,var(--gold-hi));color:#141005;font-weight:700;border:none}.rd-books button .rd-meta{flex:none}.rd-card{border:1px solid var(--line);border-radius:14px;background:var(--coal);padding:18px;margin-top:14px}.rd-card h3{font-family:var(--serif);font-size:20px;margin-bottom:6px}.rd-meta{font-size:12px;color:var(--mute);letter-spacing:.06em}.rd-body p{line-height:1.7;color:var(--bone);margin-top:12px;font-size:15.5px}.rd-quote{border-left:3px solid #d03935;padding:6px 0 6px 16px;font-family:var(--serif);font-style:italic;font-size:18px;line-height:1.6;margin-top:14px;color:#f6d58c}.rd-note{font-size:12.5px;color:var(--mute);margin-top:14px;line-height:1.55}.rd-err{border:1px dashed #a33;border-radius:14px;padding:16px;color:#e8a0a0;margin-top:14px;line-height:1.55;font-size:14px}.rd-list{display:flex;flex-direction:column;gap:10px;margin-top:14px}.rd-item{border:1px solid #403320;border-radius:8px;background:#1a1711;padding:13px 15px;text-align:left;color:var(--bone);width:100%;cursor:pointer;display:flex;gap:13px;align-items:baseline}.rd-item:hover{border-color:#b18b36;background:#221c11}.rd-item .rd-itemnum{font-family:var(--serif);color:var(--gold);font-size:21px;min-width:34px;flex:none}.rd-item .rd-itemmain{flex:1;min-width:0}.rd-item b{font-family:var(--serif);font-size:16.5px;display:block}.rd-item span{font-size:12.5px;color:var(--mute)}.rd-status{font-size:12.5px;color:var(--gold-hi);letter-spacing:.05em;min-height:18px}/* books door */
.rd-bookcard{border:1px solid #393024;border-radius:12px;background:#0d0d0b;padding:20px;margin-top:14px}.rd-bookcard h3{font-family:var(--serif);font-size:21px;margin-bottom:6px}.rd-bookmeta{font-size:9.5px;color:var(--gold);letter-spacing:1.8px;font-weight:900;text-transform:uppercase}/* today's word */
.rd-today{display:grid;grid-template-columns:1.24fr .76fr;gap:48px;align-items:center;margin-top:8px}.rd-today-label{font-size:10px;color:#b49c6a;letter-spacing:2px;font-weight:900;margin:30px 0 12px}.rd-today h2{font-size:clamp(34px,5vw,54px);margin-top:6px}.rd-today-ref{color:var(--gold);font-weight:950;letter-spacing:2.2px;font-size:11.5px;margin-top:10px;text-transform:uppercase}.rd-today-art{position:relative;display:grid;place-items:center;min-height:300px}.rd-seal{width:300px;height:300px;background:repeating-conic-gradient(from -12deg,#2a2113 0deg 6deg,#0b0b09 6deg 12deg);box-shadow:0 30px 40px rgba(0,0,0,.38),0 0 0 1px #4b3d29;display:grid;place-items:center;position:relative}.rd-seal::before{content:'';position:absolute;inset:26px;border:1px solid rgba(212,167,44,.45)}.rd-seal-center{position:relative;width:170px;height:170px;border-radius:50%;background:radial-gradient(circle,#f8d36a,#8b611c);color:#171109;display:flex;flex-direction:column;align-items:center;justify-content:center;border:7px solid #111;text-align:center}.rd-seal-center span{font-family:var(--serif);font-weight:900;font-size:44px;letter-spacing:-2px;line-height:1}.rd-seal-center b{font-weight:950;font-size:12.5px;letter-spacing:2px;margin-top:3px}.rd-seal-center small{font-size:7.5px;letter-spacing:1px;margin-top:5px}.rd-sticker{position:absolute;right:2px;bottom:26px;transform:rotate(10deg);background:#d03935;color:#fff;padding:13px 14px;font-size:16px;font-weight:950;line-height:1.1;letter-spacing:1px}@media (max-width:760px){.rd-today{grid-template-columns:1fr;gap:22px}.rd-seal{width:230px;height:230px}.rd-seal-center{width:128px;height:128px}.rd-seal-center span{font-size:34px}}
/* ================= READ POLISH (2026-12-15) — the AI-graphic pass =======
   POLISH-PACKET section 4, P-CSS: ONE appended block. Every rule is a NEW
   selector or a later-cascade override — no revamp rule is edited in
   place, and the protected .fread-page-empty rule/copy, fillerPage, the
   :root palette and the speech labels are untouched. Intensity lives at
   the doors and frames; the reading surface stays parchment and calm. */
/* P-C1 — hero: the film becomes the stage (slot class .hubfilm, shell.js) */
.fread-hero{box-shadow:inset 0 0 0 1px rgba(237,198,93,.35),inset 0 0 64px rgba(237,198,93,.07)}
.fread-hero .hubfilm{position:absolute;inset:0;z-index:0;margin:0;border:0;border-radius:0;box-shadow:none;overflow:hidden;background:#000}
.fread-hero .hubfilm video,.fread-hero .hubfilm .hubfilm-still{width:100%;height:100%;object-fit:cover;display:block}
.fread-hero .hubfilm-cap,.fread-hero .glow-sweep{display:none}
.fread-hero-shade{position:absolute;inset:0;z-index:1;background:radial-gradient(ellipse at 71% 50%,rgba(192,114,22,.31),transparent 34%),linear-gradient(180deg,rgba(7,7,7,.28),rgba(7,7,7,.62) 55%,rgba(7,7,7,.92));pointer-events:none}
.fread-hero .fread-hero-grid,.fread-hero .fread-hero-bottom{position:relative;z-index:2}
.fread-hero-copy::before{content:"";position:absolute;inset:-30px -40px;background:radial-gradient(ellipse at 30% 45%,rgba(237,198,93,.20),transparent 60%);z-index:-1;animation:fr-breathe 5s ease-in-out infinite alternate;pointer-events:none}
@keyframes fr-breathe{from{opacity:.82}to{opacity:1}}
.fread-hero-side{position:absolute;right:18px;top:50%;transform:translateY(-50%);writing-mode:vertical-rl;font-size:10px;letter-spacing:.3em;text-transform:uppercase;color:var(--fr-gold-pale);z-index:2}
@media(max-width:720px){.fread-hero-side{display:none}}
/* P-C2 — phone hero compaction (section 1.1 / gap G3) */
@media(max-width:720px){.fread-hero{min-height:0}.fread-hero-grid{padding-top:34px;padding-bottom:26px}.fread-book-scene{transform:scale(.62)}.fread-stats{flex-wrap:wrap}}
@media(max-width:460px){.fread-hero-grid{padding-top:26px}.fread-book-scene{transform:scale(.55)}}
/* P-C3 — retirements (C6 red into gold, C8 duplicated tag) */
.fread-urban-tag{display:none}
.fread-red-dot{background:var(--fr-gold);box-shadow:0 0 12px var(--fr-gold)}
.fread-verse-banner b{color:var(--fr-gold)}
/* P-C4 — doors: the rec-panel treatment */
.fr-door{border:1px solid var(--fr-line);border-radius:16px;box-shadow:0 24px 70px rgba(0,0,0,.55)}
.fr-door:hover,.fr-door:focus-visible{box-shadow:0 24px 70px rgba(0,0,0,.55),0 0 46px rgba(212,175,55,.10)}
.fr-door span{color:var(--fr-gold-pale)}
@media(max-width:720px){.fr-doorgrid{grid-template-columns:1fr}}
/* P-C5 — drawers: testament art band, group headers, note rows (G5, G2b) */
.fread-drawer-l{background-color:#171410;background-image:linear-gradient(var(--fr-line),var(--fr-line)),linear-gradient(180deg,rgba(9,7,4,.34),rgba(23,20,16,.94) 132px,rgba(23,20,16,1) 133px),url('https://storage.googleapis.com/faith-films/assets/img/people/tree-of-life.webp');background-size:100% 1px,100% 100%,100% 132px;background-position:0 132px,0 0,0 0;background-repeat:no-repeat}
.fread-drawer-l[data-testament="old"]{background-image:linear-gradient(var(--fr-line),var(--fr-line)),linear-gradient(180deg,rgba(9,7,4,.34),rgba(23,20,16,.94) 132px,rgba(23,20,16,1) 133px),url('https://storage.googleapis.com/faith-films/assets/img/people/scene-moses-red-sea.webp')}
.fread-drawer-l[data-testament="new"]{background-image:linear-gradient(var(--fr-line),var(--fr-line)),linear-gradient(180deg,rgba(9,7,4,.34),rgba(23,20,16,.94) 132px,rgba(23,20,16,1) 133px),url('https://storage.googleapis.com/faith-films/assets/img/people/scene-jesus-resurrection.webp')}
@media(max-width:720px){.fread-drawer-l{background-size:100% 1px,100% 100%,100% 104px;background-position:0 104px,0 0,0 0}}
.fread-book-group{font:900 10px var(--fr-sans);letter-spacing:2px;color:var(--fr-gold);padding:14px 9px 7px;border-bottom:1px solid #41331f;margin-bottom:4px}
.fread-ch-group-label{font-family:var(--fr-display);font-size:11px;letter-spacing:2px}
#fread-book-list p{color:#b3a48a;font-size:12px;line-height:1.6;padding:12px 10px;border-left:2px solid var(--fr-gold-deep);background:#1d1811;border-radius:0 5px 5px 0;margin:6px 0}
.fread-drawer-r{box-shadow:-1px 0 0 var(--fr-line),0 0 60px rgba(0,0,0,.8)}
/* P-C6 — title leaf ceremony (G6) */
.fread-title-leaf{position:relative;background:radial-gradient(ellipse at 50% 38%,rgba(237,198,93,.20),transparent 62%)}
.fread-title-leaf::before{content:"";position:absolute;inset:6px;background:url('https://storage.googleapis.com/faith-films/assets/img/people/tree-of-life.webp') center/cover;border-radius:2px;opacity:.16;pointer-events:none}
.fread-title-leaf>*{position:relative;z-index:1}
.fread-title-leaf h3{background:linear-gradient(110deg,#fff0ae,#cc9e37,#ffe79e);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
/* P-C6b — chapter card breathing glow ring (G7) */
.fread-chapter-card{animation:fr-card-glow 4.5s ease-in-out infinite alternate}
@keyframes fr-card-glow{from{box-shadow:inset 0 0 30px rgba(237,198,93,.08)}to{box-shadow:inset 0 0 52px rgba(237,198,93,.16)}}
/* P-C7 — the honest empty leaf, framed (G1): the LEAF is styled via :has();
   the protected .fread-page-empty rule and its copy are never touched */
.fread-paper:has(.fread-page-empty){box-shadow:inset 0 0 0 2px rgba(125,90,32,.6),inset 0 0 0 5px rgba(233,214,171,.9),inset 0 0 0 7px rgba(125,90,32,.45),inset 0 0 60px rgba(120,84,30,.18)}
.fread-paper:has(.fread-page-empty) .fread-paper-inner{background:radial-gradient(ellipse at 50% 42%,rgba(237,198,93,.22),transparent 65%)}
.fread-scroll:has(.fread-page-empty){box-shadow:0 24px 50px rgba(0,0,0,.65),inset 0 0 0 2px rgba(125,90,32,.6),inset 0 0 0 5px rgba(233,214,171,.9),inset 0 0 0 7px rgba(125,90,32,.45)}
/* P-C8 — search states become designed system notes (G2) */
.fread-search-results p{border-left:2px solid var(--fr-gold);background:#1d1811;padding:10px 12px;border-radius:0 5px 5px 0;color:#cbbd9d;letter-spacing:.4px}
/* P-C9 — rd- header uplift only (C10) */
.rd-pretag{color:var(--fr-gold-pale);letter-spacing:3.2px}
.rd-sech2 em{color:var(--fr-gold);font-style:normal}
.rd-headart{border:1px solid var(--fr-line);box-shadow:inset 0 -1px 0 var(--fr-line)}
/* P-C10 — scroll restraint (delta 6): stationary glow one step up, gold roll trim */
.fread-scroll{background:radial-gradient(ellipse at 50% 22%,rgba(255,246,214,.8),transparent 62%),linear-gradient(180deg,#f6ecd2,#efdfba 14%,#f6ecd2 86%,#e9d6ab)}
.fread-scroll::before,.fread-scroll::after{box-shadow:0 4px 10px rgba(0,0,0,.5),inset 0 2px 3px rgba(255,240,200,.35),inset 0 0 0 1px rgba(237,198,93,.4)}
/* P-C11 — polish reduced motion: glows static, film stands down */
@media(prefers-reduced-motion:reduce){.fread-hero-copy::before,.fread-chapter-card{animation:none}.fread-hero .hubfilm video{display:none}}
/* ================= BIBLE REPAIR (2026-12-17) ==========================
   Appended overrides only — no revamp or polish rule is edited in
   place; the repair wins by cascade order where it must. */
/* The chapter-1 opening head: small gold book name, a prominent
   chapter heading, the restrained gold rule — then verse 1 directly
   beneath it, in the measured flow of leaf 1 (the dedicated title
   plate is gone; a chapter opens on the Word itself). */
.fread-open-head{text-align:center;padding:4px 0 2px}
.fread-open-book-name{margin:0;font:900 10px var(--fr-sans);letter-spacing:3px;color:var(--fr-gold-deep)}
.fread-open-chapter{margin:7px 0 4px;font:900 clamp(30px,3vw,42px)/1.05 var(--fr-serif);color:var(--fr-ink);letter-spacing:.5px}
.fread-open-chapter span{color:var(--fr-gold-deep)}
.fread-open-head .fread-rule{margin:8px 0 4px}
/* Hero containment: "OPEN THE WORD." stays inside its frame at every
   width — the old phone clamps floored at 78px, wider than a 360px
   frame could hold, and the type spilled. The size now tracks the
   viewport all the way down and the copy column can never be pushed
   past the frame. */
.fread-hero-copy{min-width:0}
.fread-hero-grid>*{min-width:0}
.fread-hero h1{max-width:100%}
@media(max-width:720px){.fread-hero h1{font-size:clamp(54px,15.5vw,104px)}}
@media(max-width:460px){.fread-hero h1{font-size:clamp(48px,16.5vw,80px);letter-spacing:-2px}}
/* The data-state label's failure face: an explicit retry, never a
   CONNECTING… that lingers after the load has already failed. */
#fread-data-state.is-retry{cursor:pointer;color:#e5b974;text-decoration:underline;text-underline-offset:3px}

/* Cinematic Bible layer — the lit frame is the Films wall's .fl-sheet
   treatment transplanted (READER-DESIGN §2): 10px padding, the dark
   gold gradient, 1px gold border, outer glow + inset top light. The
   stage is independent chrome: it never enters the measured leaf. */
.fread-scene{margin:0 0 14px;padding:10px;background:linear-gradient(180deg,#1a1408,#0d0b06);border:1px solid rgba(212,167,44,.55);border-radius:6px;box-shadow:0 0 24px rgba(212,167,44,.16),inset 0 1px 0 rgba(255,223,145,.22);animation:fread-scene-in 2.4s ease both}
@keyframes fread-scene-in{from{opacity:0}to{opacity:1}}
@media (prefers-reduced-motion: reduce){.fread-scene{animation:none}}
.fread-scene-head{display:flex;flex-direction:column;gap:2px;margin:2px 2px 8px}
.fread-scene-eyebrow{color:var(--fr-gold);font:900 9px var(--fr-sans);letter-spacing:2.6px}
.fread-scene-chapter{color:var(--fr-cream);font:700 13px var(--fr-serif);letter-spacing:1.2px}
.fread-scene.is-invite .fread-scene-chapter{display:none}
.fread-scene-plate{position:relative;aspect-ratio:16/9;background:#000;border-radius:3px;overflow:hidden;cursor:pointer}
.fread-scene-still,.fread-scene-video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.fread-scene-video[hidden],.fread-scene-still[hidden]{display:none}
.fread-scene.is-invite .fread-scene-plate{aspect-ratio:auto;height:74px}
.fread-scene-billing{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px;margin:9px 2px 0}
.fread-scene-title{font:700 15px var(--fr-serif);color:var(--fr-cream)}
.fread-scene-ref{font:900 10px var(--fr-sans);letter-spacing:1.6px;color:var(--fr-gold);text-transform:uppercase}
.fread-scene-selector{display:flex;flex-wrap:wrap;gap:6px;margin:10px 2px 0}
.fread-scene.is-invite .fread-scene-selector{display:none}
.fread-scene-sel{background:transparent;border:1px solid rgba(212,167,44,.35);border-radius:4px;color:#b5ab99;font:800 10px var(--fr-sans);letter-spacing:.8px;padding:7px 10px;cursor:pointer}
.fread-scene-sel.is-active{border-color:var(--fr-gold);color:var(--fr-gold-pale)}
.fread-scene-pill{display:block;width:100%;min-height:44px;margin-top:10px;border:none;border-radius:4px;background:linear-gradient(115deg,#fce38a,#d7a93e);color:#171006;font:1000 12px var(--fr-sans);letter-spacing:1.1px;padding:12px 16px;cursor:pointer}
.fread-scene-pill:hover{background:#ffe7a3}
#fread-scroll-verses .fread-scene{margin:14px 0}
.fread-ch-btn .fread-ch-star{color:var(--fr-gold);font-size:9px;margin-left:3px;vertical-align:super}

/* 2026-12-31 founder Bible Room: real Scripture, legible single-column reader. */
#faith-read-app .fread-hero{min-height:0!important;padding:30px 0 10px;background:linear-gradient(145deg,#0f1011,#1a1811)}
#faith-read-app .fread-hero-grid{min-height:0!important;grid-template-columns:minmax(0,1fr) minmax(250px,.65fr);gap:32px;padding-top:28px;padding-bottom:30px}
#faith-read-app .fread-hero h1{font:800 clamp(48px,7vw,98px)/1.03 Georgia,serif!important;letter-spacing:-2px;transform:none;text-shadow:none}
#faith-read-app .fread-hero-kicker{margin:12px 0;font-size:11px}
#faith-read-app .fread-hero-lead{font-size:16px;line-height:1.6;margin:16px 0 22px}
#faith-read-app .fread-hero-art{width:100%;min-height:0!important;max-height:none!important;perspective:none}
#faith-read-app .fread-quiet-card{width:100%;padding:32px 28px;border-radius:16px;background:linear-gradient(155deg,#242218,#141414);border:1px solid #8b7449;box-shadow:0 12px 40px #0003;display:grid;gap:14px}
#faith-read-app .fread-quiet-card span,#faith-read-app .fread-quiet-card small{color:#e0bb67;font-size:11px;letter-spacing:2px;font-weight:700}
#faith-read-app .fread-quiet-card strong{font:700 clamp(27px,3.3vw,51px)/1.13 Georgia,serif;color:#f2eee2;letter-spacing:-.02em}
#faith-read-app .fread-quiet-card p{margin:0;line-height:1.65;color:#e3ddcf}
#faith-read-app .fread-stats{margin-top:15px}
#faith-read-app .fread-hero-bottom,#faith-read-app .fread-marquee,#faith-read-app .fr-doors,#faith-read-app .fread-mode-toggle{display:none!important}
#faith-read-app .fread-reading-section{padding:35px 0 60px}
#faith-read-app .fread-section-head h2{font-size:clamp(36px,5vw,66px)}
#faith-read-app .fread-stage{max-width:1000px;margin:0 auto}
#faith-read-app .fread-open-book{display:none!important}
#faith-read-app .fread-scroll{width:min(100%,840px);max-width:840px;margin:18px auto 30px;background:#faf8f1;color:#29251d;border:1px solid #d4c9b0;border-radius:15px;box-shadow:0 12px 36px #0004;padding:clamp(20px,4vw,48px)}
#faith-read-app .fread-scroll::before,#faith-read-app .fread-scroll::after{display:none!important}
#faith-read-app .fread-bible-column{max-width:1000px;margin:0 auto}
#faith-read-app .fread-chapter-rail{flex-wrap:wrap;gap:12px;padding:15px 18px;border-radius:12px;background:#272319;border-color:#746445}
#faith-read-app .fread-reader-actions{max-width:840px;margin:0 auto;gap:10px;flex-wrap:wrap}
#faith-read-app .fr-disclosure{max-width:840px;margin:12px auto}
@media(max-width:720px){#faith-read-app .fread-container{width:calc(100% - 28px)}#faith-read-app .fread-hero{min-height:0!important;padding:20px 0}#faith-read-app .fread-hero-grid{display:flex;flex-direction:column;gap:18px;padding-top:12px;padding-bottom:18px}#faith-read-app .fread-hero h1{font-size:clamp(45px,12vw,69px)!important}#faith-read-app .fread-hero-art{min-height:0!important}#faith-read-app .fread-quiet-card{padding:20px}#faith-read-app .fread-section-head h2{font-size:43px}#faith-read-app .fread-reading-section{padding-top:20px}#faith-read-app .fread-scroll{padding:22px 16px;border-radius:10px}#faith-read-app .fread-chapter-rail{display:flex;flex-wrap:wrap}#faith-read-app .fread-chapter-controls{margin-left:auto}}

/* Direct Scripture room: open on the reader, not a promotional landing page. */
#faith-read-app .fread-reading-section{padding:22px 0 46px;background:#11110e}
#faith-read-app .fread-container{width:min(100% - 40px,1000px);margin-inline:auto}
#faith-read-app .fread-section-head{margin-bottom:18px;gap:12px;align-items:center}
#faith-read-app .fread-section-head h1{font:700 clamp(34px,4vw,54px)/1.1 Georgia,serif;color:#eee7d5;margin:0;letter-spacing:-.025em}
#faith-read-app .fread-section-head h1 em{font-style:normal;color:#d9b35b}
#faith-read-app .fread-section-head p{margin:8px 0 0;line-height:1.5}
#faith-read-app .fread-desk-toolbar{margin-bottom:14px}
#faith-read-app .fread-scroll{margin-top:12px}
#faith-read-app .fread-drawer:not(.is-open){visibility:hidden;pointer-events:none}
#faith-read-app .fread-drawer.is-open{visibility:visible}
/* Lift the isolated reading surface above the sticky site header only while a drawer is open. */
#faith-read-app:has(.fread-drawer.is-open){position:relative;z-index:150}
#faith-read-app .fread-reader-alert{padding:4px 0 12px;min-height:0}
@media(max-width:720px){#faith-read-app .fread-container{width:calc(100% - 24px)}#faith-read-app .fread-section-head{align-items:flex-start;gap:8px}#faith-read-app .fread-reading-section{padding-top:16px}#faith-read-app .fread-section-head h1{font-size:36px}}

.fdev-room{width:min(1020px,100%);margin:0 auto 70px;color:#f4eee2;background:#17130f;border:1px solid #51412b;border-radius:18px;overflow:hidden;box-shadow:0 24px 70px #0006}
.fdev-hero{min-height:340px;display:flex;align-items:flex-end;padding:clamp(24px,6vw,64px);background:linear-gradient(90deg,#0c0908ec 0%,#0c09089e 44%,#0c090830 100%),linear-gradient(0deg,#100d0a,transparent 60%),url('https://storage.googleapis.com/faith-films/assets/img/home/tile-pray.webp') center 42%/cover}
.fdev-hero h1{font:500 clamp(42px,7vw,88px)/1.04 Georgia,serif;color:#fff3d8;max-width:740px;margin:12px 0 20px;letter-spacing:-.035em}
.fdev-hero p{font:700 12px Inter,Arial,sans-serif;letter-spacing:1.5px;color:#e9c378;margin:0}
.fdev-hero .fdev-date{color:#f4e8d1;letter-spacing:0;font-weight:400;font-size:15px}
.fdev-content{max-width:760px;margin:auto;padding:clamp(24px,6vw,62px);font:400 clamp(17px,2.1vw,20px)/1.85 Georgia,serif}
.fdev-content blockquote{margin:0 0 32px;border-left:3px solid #dcb66c;background:#211b13;padding:22px 24px;color:#f9e7ba;border-radius:0 10px 10px 0;font-size:1.13em}
.fdev-content blockquote cite{display:block;margin-top:10px;color:#d4b785;font:600 13px Inter,Arial,sans-serif}
.fdev-content h2{font:500 30px/1.2 Georgia,serif;color:#e7c888;margin:36px 0 12px}
.fdev-content p{margin:0 0 20px}.fdev-actions{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.fdev-actions a,.fdev-actions button{font:700 13px/1.3 Inter,Arial,sans-serif;min-height:44px;padding:12px 16px;display:inline-flex;align-items:center;border:1px solid #a18957;border-radius:8px;color:#f2e4c5;background:#231b12;cursor:pointer;text-decoration:none}
.fdev-actions button[data-faith-voice]{background:#e3bf76;color:#20180c;border-color:#e3bf76}
.fdev-voice audio{width:100%;max-width:740px;margin:12px 0}.fdev-voice audio[hidden],[data-next-faith-passage][hidden]{display:none!important}.fdev-voice p{font:400 13px/1.5 Inter,Arial,sans-serif;color:#e5cb99;margin:8px 0}.fdev-voice p:empty{display:none}[data-next-faith-passage]{display:inline-flex!important;margin:4px 0 14px;padding:11px 14px;border:1px solid #b69553;border-radius:6px;background:#201a11;color:#f3dfae;cursor:pointer}[data-next-faith-passage][hidden]{display:none!important}
.fdev-author{color:#c7bda9;font:400 13px/1.6 Inter,Arial,sans-serif;border-top:1px solid #433522;padding-top:24px}
.fdev-footer{border-top:1px solid #433522;margin-top:32px;padding-top:22px}.fdev-archive{max-width:900px;margin:0 auto 60px;padding:20px}
@media(max-width:600px){.fdev-room{border-radius:10px}.fdev-hero{min-height:300px;background-position:58% center}.fdev-content{padding:24px 19px}.fdev-actions a,.fdev-actions button{flex:1 1 auto;justify-content:center}}

</style>`;


/* ---------------- face: THE LIVING WORD (package markup, adapted) -------- */
function shellHTML(inner) { return STYLE + `<p class="kicker">Bible Room</p>` + inner; }

function mount(root, html) {
  // #48 guard: exactly one mount per navigation — replace, never append.
  S.mountSeq += 1;
  root.innerHTML = html;
  return S.mountSeq;
}

function faceHTML() {
  return `
  <div class="fr-atmo" aria-hidden="true"></div>
  <div id="faith-read-app">
  <section class="fread-reading-section" id="fread-reader" aria-label="Interactive Bible reading desk">
  <div class="fread-container">
  <div class="fread-section-head"><div><h1>Read the <em>Bible.</em></h1><p>Choose a book and chapter, or search for a passage.</p></div><div class="fread-version" title="Translation supplied by the verified 16:3 Faith Bible service"><b>✦ KING JAMES VERSION</b><span id="fread-data-state">Connecting…</span></div></div>
  <div class="fread-desk-toolbar"><div class="fread-desk-search"><label for="fread-search" class="fread-sr">Search Bible book, passage, or phrase</label><span class="fread-search-icon">⌕</span><input id="fread-search" autocomplete="off" placeholder="Find a verse, chapter, or word…  e.g. John 3:16"><button type="button" id="fread-search-btn">SEARCH ↗</button></div><button type="button" class="fread-rail-btn" id="fread-toggle-books" aria-controls="fread-library" aria-expanded="false">☷ &nbsp; BROWSE 66 BOOKS</button></div>
  <div class="fread-search-results" id="fread-search-results" hidden role="status" aria-live="polite"></div>
  <div class="fread-drawer-backdrop" id="fread-drawer-backdrop" hidden></div>
  <div class="fread-stage">
  <aside class="fread-library fread-drawer fread-drawer-l" id="fread-library" aria-label="Bible book browser"><div class="fread-library-title"><span>THE LIBRARY</span><b>66 BOOKS</b><button type="button" class="fread-drawer-close" data-close-drawers aria-label="Close library">✕</button></div><input id="fread-book-filter" placeholder="Find a book…" aria-label="Find a Bible book" type="search"><div class="fread-library-tabs" role="group" aria-label="Testament filter"><button type="button" class="is-active" data-testament="all">ALL</button><button type="button" data-testament="old">OLD</button><button type="button" data-testament="new">NEW</button></div><div id="fread-book-list" class="fread-book-list" role="list"></div><div class="fread-chapter-picker"><div class="fread-library-title"><span>CHAPTERS</span><b id="fread-chapter-grid-book"></b></div><div class="fread-ch-jump"><input id="fread-chapter-jump" type="number" min="1" inputmode="numeric" placeholder="Go to chapter…" aria-label="Go to chapter number"><button type="button" id="fread-chapter-jump-btn">GO</button></div><div class="fread-ch-grid" id="fread-chapter-grid"></div></div><div class="fread-library-caption">Choose a book and chapter.</div></aside>
  <div class="fread-bible-column"><div class="fread-chapter-rail"><div class="fread-current-label"><span>NOW READING</span><strong id="fread-current-ref">PSALMS 23</strong></div><span class="fread-leaf-count" id="fread-leaf-count" aria-live="polite"></span><div class="fread-chapter-controls"><button type="button" id="fread-prev" aria-label="Previous page or chapter">←</button><label for="fread-chapter-select" class="fread-sr">Chapter</label><select id="fread-chapter-select" aria-label="Select chapter"></select><button type="button" id="fread-next" aria-label="Next page or chapter">→</button></div><div class="fread-mode-toggle" role="group" aria-label="Reading mode"><button type="button" id="fread-mode-book" class="is-active">BOOK</button><button type="button" id="fread-mode-scroll">SCROLL</button></div><button type="button" class="fread-rail-btn" id="fread-open-library">☷ &nbsp; BOOKS</button><button type="button" class="fread-rail-btn" id="fread-open-desk">✎ &nbsp; NOTES</button></div>
  <div class="fread-open-book" id="fread-open-book" aria-label="Open Bible pages"><div class="fread-book-gutter" aria-hidden="true"></div><article class="fread-paper fread-paper-left"><div class="fread-paper-top"><span id="fread-left-testament">OLD TESTAMENT</span><span>16:3 FAITH</span></div><div class="fread-paper-inner"><div id="fread-left-verses" class="fread-verses" aria-label="First Bible page"></div></div><div class="fread-page-num"><span>KING JAMES VERSION</span><span id="fread-left-number"></span></div></article><article class="fread-paper fread-paper-right"><div class="fread-paper-top"><span id="fread-right-title">PSALMS · 23</span><span>THE LIVING WORD</span></div><div class="fread-paper-inner fread-paper-right-inner"><div id="fread-right-verses" class="fread-verses" aria-label="Second Bible page"></div></div><div class="fread-page-num"><span id="fread-right-number"></span><span>16:3 FAITH / READ</span></div></article></div><div class="fread-scroll" id="fread-scroll" hidden><div class="fread-scroll-verses fread-verses" id="fread-scroll-verses"></div><div class="fread-scroll-foot"><button type="button" id="fread-scroll-prev">← PREV CHAPTER</button><button type="button" id="fread-scroll-next">NEXT CHAPTER →</button></div></div><div class="fread-chapter-card" id="fread-chapter-card" hidden aria-hidden="true"><div><div class="fread-chapter-card-kicker" id="fread-chapter-card-kicker">THE BOOK OF PSALMS</div><div class="fread-chapter-card-title" id="fread-chapter-card-title">CHAPTER 23</div><div class="fread-chapter-card-rule"></div></div></div>
  <div id="fread-reader-alert" class="fread-reader-alert" role="status" aria-live="polite"></div>
  <div class="fread-reader-actions"><div class="fread-reader-action-left">${voiceControls}<button id="fread-speech" type="button">◉ &nbsp; READ ALOUD — DEVICE VOICE</button><button id="fread-save-chapter" type="button">☆ &nbsp; SAVE THIS CHAPTER</button></div><div class="fread-reader-action-right"><button id="fread-font-down" type="button" aria-label="Decrease text size">A−</button><button id="fread-font-up" type="button" aria-label="Increase text size">A+</button><button id="fread-copy" type="button">COPY ↗</button></div></div>${voicePlayer}<button type="button" data-next-faith-passage hidden class="fread-rail-btn">Listen to next verses</button>
  <p class="fr-disclosure"><b>On this device:</b> your highlights, margin notes and saved chapters live in this browser only — they are not stored in an account. Your reading place is kept the same way. Tap any verse to highlight it.</p>
  </div>
  <aside class="fread-side-desk fread-drawer fread-drawer-r" id="fread-desk-drawer" aria-label="Reading tools"><button type="button" class="fread-drawer-close" data-close-drawers aria-label="Close desk">✕</button>
  <div class="fread-aside-card fread-aside-note"><h3>Your notes</h3><label for="fread-notes">What stood out to you?</label><textarea id="fread-notes" rows="5" placeholder="Write what's on your heart…"></textarea><button id="fread-save-note" type="button">SAVE NOTE →</button><p>Private on this device — notes live in this browser only, not in an account.</p></div><div class="fread-featured-jump"><span>GO DEEPER</span><button type="button" data-jump="Psalms|23">PSALM 23 ↗</button><button type="button" data-jump="John|3">JOHN 3 ↗</button><button type="button" data-jump="Proverbs|3">PROVERBS 3 ↗</button></div></aside>
  </div>
  </div></section>
  <section class="fr-doors" aria-label="More from the reading desk"><div class="fread-container">
  <div class="fread-eyebrow">KEEP READING</div><h2 class="fr-doors-h">MORE FROM <em>THE DESK.</em></h2>
  <div class="fr-doorgrid">
  <button type="button" class="fr-door" data-door="books"><span>01 / OFF THE SHELF</span><strong>THE BOOKS.</strong><small>God Over Everything — the one book, both volumes, and a free 5-day sample</small><b>↗</b></button>
  <button type="button" class="fr-door" data-door="devotionals"><span>02 / DAILY FUEL</span><strong>DEVOTIONALS.</strong><small>The daily archive — every entry with reflection &amp; prayer</small><b>↗</b></button>
  <button type="button" class="fr-door" data-door="word"><span>03 / RIGHT NOW</span><strong>TODAY'S WORD.</strong><small>One verse, one thought, one way to carry it forward</small><b>↗</b></button>
  <button type="button" class="fr-door" data-door="people"><span>04 / THE HALL OF FAITH</span><strong>THE PEOPLE.</strong><small>Every famous Bible person — their story, their own words, their verses, their film. Under the Tree of Life</small><b>↗</b></button>
  </div>
  <div data-rd-ai></div><div data-role="continue-slot"></div>
  </div></section>
  <div class="fread-toast" id="fread-toast" hidden role="status" aria-live="polite"></div>
  </div>`;
}


/* ---------------- the reading desk ---------------------------------------- */
let toastTimer = null;
function toast(root, msg) {
  const el = root.querySelector('#fread-toast');
  if (!el) return;
  el.textContent = msg; el.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; }, 3200);
}
function setDeskStatus(root, msg, warn = false) {
  const el = root.querySelector('#fread-reader-alert');
  if (!el) return;
  el.textContent = msg; el.classList.toggle('is-warning', warn);
}
function deskBooks() { return (S.books || []).map((b) => ({ name: b.name, nr: b.nr, chapters: b.chapters, testament: b.testament === 'OT' ? 'old' : 'new' })); }
function deskBook() { const bs = deskBooks(); return bs.find((b) => b.name === S.desk.book) || bs[18] || null; }
function deskKey() { return S.desk.book + '|' + S.desk.chapter; }
function roman(n) { const parts = [[100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]; let s = ''; for (const [v, c] of parts) { while (n >= v) { s += c; n -= v; } } return s; }

function renderBookList(root) {
  const list = root.querySelector('#fread-book-list');
  if (!list) return;
  list.innerHTML = '';
  const bs = deskBooks();
  if (!bs.length) { const p = document.createElement('p'); p.style.color = '#b3a48a'; p.textContent = 'The book list could not be loaded.'; list.append(p); return; }
  const q = S.desk.bookSearch.trim().toLowerCase();
  const filtered = bs.filter((b) => (S.desk.filter === 'all' || S.desk.filter === b.testament) && b.name.toLowerCase().includes(q));
  const dr = root.querySelector('#fread-library');
  if (dr) dr.dataset.testament = S.desk.filter !== 'all' ? S.desk.filter : ((deskBook() && deskBook().testament) || 'all');
  if (!filtered.length) { const p = document.createElement('p'); p.style.color = '#b3a48a'; p.textContent = 'No books match this search.'; list.append(p); return; }
  const showGroups = S.desk.filter === 'all' && !q;
  const groupCounts = { old: bs.filter((b) => b.testament === 'old').length, new: bs.filter((b) => b.testament === 'new').length };
  const seenGroups = {};
  filtered.forEach((b) => {
    if (showGroups && !seenGroups[b.testament]) {
      seenGroups[b.testament] = true;
      const gh = document.createElement('div');
      gh.className = 'fread-book-group';
      gh.textContent = (b.testament === 'new' ? 'THE NEW TESTAMENT' : 'THE OLD TESTAMENT') + ' · ' + groupCounts[b.testament] + ' BOOKS';
      list.append(gh);
    }
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'fread-book-item' + (b.name === S.desk.book ? ' is-active' : '');
    btn.setAttribute('role', 'listitem');
    const name = document.createElement('span'); name.textContent = b.name;
    const count = document.createElement('small'); count.textContent = b.chapters + ' ch';
    btn.append(name, count);
    btn.addEventListener('click', () => { closeDrawers(root); selectDeskChapter(root, b.name, 1, { scroll: true }); });
    list.append(btn);
  });
}
function renderChapterSelect(root) {
  const sel = root.querySelector('#fread-chapter-select');
  const meta = deskBook();
  if (!sel || !meta) return;
  sel.innerHTML = '';
  for (let i = 1; i <= meta.chapters; i++) { const opt = document.createElement('option'); opt.value = String(i); opt.textContent = 'CH. ' + i; sel.append(opt); }
  sel.value = String(S.desk.chapter);
}

function fillerPage(target, icon, head, body) {
  target.innerHTML = '';
  const box = document.createElement('div'); box.className = 'fread-page-empty';
  const logo = document.createElement('div'); logo.className = 'fread-empty-icon'; logo.textContent = icon;
  const h = document.createElement('strong'); h.textContent = head;
  const p = document.createElement('p'); p.textContent = body;
  box.append(logo, h, p); target.append(box);
}
/* ================= BIBLE READER REVAMP — leaf engine (2026-12-12) =======
   Inserted by the revamp payload. One text engine, two skins (BOOK /
   SCROLL), per CONSULT-VERDICT 2026-12-12 (APPROVED WITH REQUIRED
   DELTAS). The data layer above this block (loadChapter, the provider,
   storage keys/shapes) is untouched: KJV only, API first, baked capture
   fallback, honest empty leaf — never a substituted translation. */

/* Wide stage: the chapter view (and only the chapter view) widens the
   hub root; shell.js navigate() clears the class on every hub change,
   and the non-chapter views below clear it on entry. */
function setHubWide(on) {
  const hr = document.getElementById('hub-root');
  if (hr) hr.classList.toggle('hub-wide', !!on);
}

/* Reading mode persists per device in its OWN key beside LS_READER —
   the reader-prefs key and shape are never touched by this revamp. */
function loadReaderMode() {
  // Founder Bible Room: one plain continuous Scripture column.
  // Retired 3D book preference must not resurrect a broken split-page desk.
  S.desk.mode = 'scroll';
}
function storeReaderMode() {
  try { localStorage.setItem(LS_MODE, S.desk.mode); } catch { /* storage off */ }
}

/* One verse element builder for every surface (measured clone, leaves,
   scroll column, focus column) so the measured DOM and the rendered DOM
   are the same DOM. Construction mirrors the retired addVerses exactly:
   same classes, same dataset, same highlight state, same handlers. */
function buildVerseEl(root, num, text) {
  const el = document.createElement('p');
  el.className = 'fread-verse';
  el.dataset.num = String(num);
  const id = deskKey() + ':' + num;
  if (S.desk.highlights.includes(id)) el.classList.add('is-highlighted');
  el.tabIndex = 0; el.setAttribute('role', 'button');
  el.setAttribute('aria-pressed', String(S.desk.highlights.includes(id)));
  el.setAttribute('aria-label', `${S.desk.book} chapter ${S.desk.chapter}, verse ${num}. Tap to highlight.`);
  const sup = document.createElement('sup'); sup.className = 'fread-verse-num'; sup.textContent = String(num);
  const content = document.createElement('span'); content.textContent = text;
  el.append(sup, content);
  el.addEventListener('click', () => toggleHighlight(root, num));
  el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleHighlight(root, num); } });
  return el;
}

/* Drop cap: the first letter of the chapter's first verse, split into
   its own span (delta 10 — the cap is typography; the narration
   highlight is a background on the verse and never moves it). */
function markDropCap(el) {
  const span = el.querySelector('span');
  if (!span) return;
  const t = span.textContent;
  if (!t) return;
  const cap = document.createElement('span');
  cap.className = 'fread-dropcap';
  cap.textContent = t.charAt(0);
  span.textContent = t.slice(1);
  el.insertBefore(cap, span);
}

function buildChapterVerseEls(root) {
  return S.desk.verses.map(([num, text], i) => {
    const el = buildVerseEl(root, num, text);
    if (i === 0) markDropCap(el);
    return el;
  });
}

/* The slim opening head carried at the top of a chapter's first
   scripture leaf (chapters 2+; chapter 1 opens with the title leaf).
   It is part of the measured flow, never an overlay. */
function buildLeafHead() {
  const head = document.createElement('div');
  head.className = 'fread-leaf-head';
  const orn = document.createElement('div'); orn.className = 'fread-chapter-ornament'; orn.textContent = '✦';
  const ch = document.createElement('p'); ch.className = 'fread-book-chapter';
  ch.append(document.createTextNode('CHAPTER '));
  const sp = document.createElement('span'); sp.textContent = roman(S.desk.chapter); ch.append(sp);
  const rule = document.createElement('div'); rule.className = 'fread-rule'; rule.textContent = '✝';
  head.append(orn, ch, rule);
  return head;
}

/* The chapter-1 opening head (repair): small gold book name, a
   prominent chapter heading, the restrained gold divider — and then
   verse 1 immediately beneath it, all inside leaf 1's measured flow.
   This replaces the retired dedicated title plate: a chapter opens
   on Scripture, never on a near-empty plate eating the left page.
   On later leaves the paper's running header (the .fread-paper-top
   strip) carries book and chapter, as it always has. */
function buildChapterOpeningHead() {
  const head = document.createElement('div');
  head.className = 'fread-open-head';
  const name = document.createElement('p'); name.className = 'fread-open-book-name';
  name.textContent = 'THE BOOK OF ' + S.desk.book.toUpperCase();
  const ch = document.createElement('div'); ch.className = 'fread-open-chapter';
  ch.append(document.createTextNode('CHAPTER '));
  const sp = document.createElement('span'); sp.textContent = roman(S.desk.chapter); ch.append(sp);
  const rule = document.createElement('div'); rule.className = 'fread-rule'; rule.textContent = '✝';
  head.append(name, ch, rule);
  return head;
}

/* Leaf geometry from the LIVE leaf box: the paginator measures against
   exactly what the reader will render into. effFont carries the type
   law — 17.5px base on desktop, 17px on the phone single leaf — as a
   ratio over the reader's persisted font preference, so A−/A+ scaling
   survives on both surfaces. */
function leafMetrics(root) {
  const book = root.querySelector('#fread-open-book');
  const inner = root.querySelector('.fread-paper-inner');
  if (!book || !inner) return null;
  const w = inner.clientWidth, h = inner.clientHeight;
  if (w < 80 || h < 80) return null;
  const single = window.matchMedia('(max-width: 720px)').matches;
  const effFont = Math.round((single ? S.desk.font * 17 / 17.5 : S.desk.font) * 10) / 10;
  return { w, h, single, effFont };
}
function pageKeyFor(d, m) {
  return [d.book + '|' + d.chapter, m.w, m.h, m.effFont, TYPO_VERSION, m.single ? 'single' : 'spread'].join(':');
}

/* paginateChapter — THE paginator (deltas 1–5). One exact algorithm for
   every chapter in the 1,189-chapter range; no calibration switch, no
   estimation path. Verses are built once, assembled in a
   DocumentFragment, appended ONCE into an offscreen clone styled
   exactly as the live leaf (visibility:hidden — never display:none),
   then packed greedily at verse boundaries from a read-only pass over
   actual bounding rects. A verse taller than a whole leaf gets a leaf
   that GROWS to hold it whole (delta 3). The full leaf map is computed
   before anything renders (delta 4). */
async function paginateChapter(root) {
  const d = S.desk;
  if (!d.verses.length) return null;
  let m = leafMetrics(root);
  if (!m) return null;
  let key = pageKeyFor(d, m);
  if (d.pageKey === key && Array.isArray(d.leaves)) return d.leaves;
  await document.fonts.ready; /* delta 2: fonts gate pagination */
  m = leafMetrics(root);
  if (!m) return null;
  key = pageKeyFor(d, m);
  if (d.pageKey === key && Array.isArray(d.leaves)) return d.leaves;

  const host = root.querySelector('#faith-read-app') || document.body;
  const clone = document.createElement('div');
  clone.className = 'fread-paper-inner fread-measure';
  clone.setAttribute('aria-hidden', 'true');
  clone.style.cssText = 'position:fixed;left:-12000px;top:0;visibility:hidden;pointer-events:none;width:' + m.w + 'px;height:' + m.h + 'px;';
  clone.style.setProperty('--fread-text-size', m.effFont + 'px');
  const col = document.createElement('div');
  col.className = 'fread-verses';
  clone.append(col);
  host.append(clone);

  const els = buildChapterVerseEls(root);
  const frag = document.createDocumentFragment();
  /* Repair: chapter 1 carries the full opening head in this same
     measured flow — there is no separate title leaf any more. */
  frag.append(d.chapter === 1 ? buildChapterOpeningHead() : buildLeafHead());
  if (els.length > PAGINATE_GUARD_VERSES) {
    /* Delta 5 fallback, cooperative-EXACT: past the guard the BUILD is
       batched with yields — the append and the read pass stay single
       and exact. (No real chapter reaches this: Psalm 119 is 176.) */
    for (let i = 0; i < els.length; i += 64) {
      els.slice(i, i + 64).forEach((el) => frag.append(el));
      await new Promise((r) => setTimeout(r, 0));
    }
  } else {
    els.forEach((el) => frag.append(el));
  }
  col.append(frag); /* the ONE append (delta 1) */

  const cs = getComputedStyle(clone);
  /* Repair: the safety margin is at least half a line box, not 2px.
     Rects are fractional and the live leaf clips at overflow:hidden —
     a verse whose bottom lands within a hair of the edge could render
     with its last line shaved at the page edge. Half a line of slack
     means the last line on every leaf always sits fully inside the
     paper; a leaf may end one verse earlier in an edge case, and no
     line is ever cut and no word is ever lost (every measured item is
     packed into exactly one leaf, by construction). */
  const colLh = parseFloat(getComputedStyle(col).lineHeight);
  const safetyPx = Math.max(LEAF_SAFETY_PX, Math.ceil((Number.isFinite(colLh) ? colLh : m.effFont * 1.78) / 2));
  const availH = clone.clientHeight - (parseFloat(cs.paddingTop) || 0) - (parseFloat(cs.paddingBottom) || 0) - safetyPx;
  const colTop = col.getBoundingClientRect().top;
  const items = [...col.children].map((el) => {
    const r = el.getBoundingClientRect();
    return { el, top: r.top - colTop, bottom: r.bottom - colTop, num: el.dataset && el.dataset.num ? parseInt(el.dataset.num, 10) : null };
  });

  const leaves = [];
  let cur = null;
  const pushCur = () => { if (cur) { leaves.push(cur); cur = null; } };
  items.forEach((it) => {
    const h = it.bottom - it.top;
    if (it.num !== null && h > availH) { pushCur(); leaves.push({ nums: [it.num], nodes: [it.el], grow: true }); return; }
    if (!cur) { cur = { nums: it.num !== null ? [it.num] : [], nodes: [it.el], start: it.top }; return; }
    if (it.bottom - cur.start > availH) { pushCur(); cur = { nums: it.num !== null ? [it.num] : [], nodes: [it.el], start: it.top }; return; }
    cur.nodes.push(it.el);
    if (it.num !== null) cur.nums.push(it.num);
  });
  pushCur();
  clone.remove();

  const out = leaves.map((l) => ({ nums: l.nums, nodes: l.nodes, grow: !!l.grow }));
  /* Repair: delta 9's dedicated title leaf is RETIRED — chapter 1
     opens on leaf 1 itself, its opening head in the measured flow
     above, verse 1 immediately beneath it. */
  d.leaves = out;
  d.pageKey = key;
  return out;
}

function fillLeafSlot(root, side, leaf, idx, total) {
  const versesEl = root.querySelector(side === 'left' ? '#fread-left-verses' : '#fread-right-verses');
  const numEl = root.querySelector(side === 'left' ? '#fread-left-number' : '#fread-right-number');
  if (!versesEl) return;
  const paper = versesEl.closest('.fread-paper');
  versesEl.innerHTML = '';
  if (paper) paper.classList.remove('fread-paper-grown');
  if (!leaf) {
    if (side === 'right') fillerPage(versesEl, '✦', 'LET IT SINK IN.', 'One verse can stay with you all day. Use the next arrow to keep moving through the Word.');
    if (numEl) numEl.textContent = '';
    return;
  }
  if (numEl) numEl.textContent = `LEAF ${idx + 1} OF ${total}`;
  if (leaf.grow && paper) paper.classList.add('fread-paper-grown');
  leaf.nodes.forEach((node) => {
    if (node.classList && node.classList.contains('fread-verse')) {
      const id = deskKey() + ':' + node.dataset.num;
      node.classList.toggle('is-highlighted', S.desk.highlights.includes(id));
      node.setAttribute('aria-pressed', String(S.desk.highlights.includes(id)));
    }
    versesEl.append(node);
  });
}

function renderLeaves(root) {
  const d = S.desk;
  const book = root.querySelector('#fread-open-book');
  if (!book || !Array.isArray(d.leaves) || !d.leaves.length) return;
  const m = leafMetrics(root);
  if (m) book.style.setProperty('--fread-text-size', m.effFont + 'px');
  const single = window.matchMedia('(max-width: 720px)').matches;
  const per = single ? 1 : 2;
  const total = d.leaves.length;
  let start = Math.max(0, Math.min(d.leaf, total - 1));
  start -= start % per;
  d.leaf = start;
  book.classList.toggle('is-single', single);
  const lt = root.querySelector('#fread-left-testament');
  if (lt) lt.textContent = d.book.toUpperCase() + ' · ' + d.chapter;
  const rt = root.querySelector('#fread-right-title');
  if (rt) rt.textContent = d.book.toUpperCase() + ' · ' + d.chapter;
  fillLeafSlot(root, 'left', d.leaves[start], start, total);
  if (per === 2) fillLeafSlot(root, 'right', d.leaves[start + 1], start + 1, total);
  const lc = root.querySelector('#fread-leaf-count');
  if (lc) lc.textContent = `LEAF ${start + 1} OF ${total}`;
  const first = d.leaves[start];
  if (first && first.nums && first.nums.length) d.leafVerse = first.nums[0];
  book.classList.toggle('has-grown', !!((first && first.grow) || (per === 2 && d.leaves[start + 1] && d.leaves[start + 1].grow)));
  syncSceneFrame(root);
}

/* FOCUS (is-expanded) keeps its pre-revamp meaning — one unpaginated
   large-print column — now fed from the same builder. */
function renderExpanded(root) {
  const book = root.querySelector('#fread-open-book');
  const scroller = root.querySelector('#fread-scroll');
  if (book) book.hidden = false;
  if (scroller) scroller.hidden = true;
  const L = root.querySelector('#fread-left-verses'), R = root.querySelector('#fread-right-verses');
  if (!L || !R) return;
  L.innerHTML = ''; R.innerHTML = '';
  buildChapterVerseEls(root).forEach((el) => L.append(el));
}

/* SCROLL mode — the same loaded chapter, the same builder, one
   continuous parchment column (delta 6). The paginator idles here. */
function renderScrollVerses(root) {
  const d = S.desk;
  const book = root.querySelector('#fread-open-book');
  const scroller = root.querySelector('#fread-scroll');
  const col = root.querySelector('#fread-scroll-verses');
  if (!scroller || !col) return;
  if (book) book.hidden = true;
  scroller.hidden = false;
  scroller.classList.toggle('is-cool', !d.warm);
  scroller.style.setProperty('--fread-text-size', d.font + 'px');
  const prevTop = scroller.getBoundingClientRect().top;
  col.innerHTML = '';
  if (d.loadError) {
    fillerPage(col, '✝', 'Bible service unavailable', 'The live chapter could not be loaded. Nothing was substituted — this reader only ever shows the verified King James text.');
    syncSceneFrame(root);
    return;
  }
  col.append(d.chapter === 1 ? buildChapterOpeningHead() : buildLeafHead());
  buildChapterVerseEls(root).forEach((el) => col.append(el));
  if (d.scrollAnchor) {
    const el = [...col.querySelectorAll('.fread-verse')].find((v) => v.dataset.num === String(d.scrollAnchor));
    d.scrollAnchor = null;
    if (el) el.scrollIntoView({ block: 'start' });
  } else {
    window.scrollBy(0, scroller.getBoundingClientRect().top - prevTop);
  }
  /* Repair: a re-render rebuilds every verse element, which would
     silently drop the spoken verse's highlight mid-narration.
     Re-apply it (no follow — the reader's scroll is never fought). */
  if (d.narrVerse) markNarrationVerse(root, d.narrVerse, false);
  syncSceneFrame(root);
}

function scrollAnchorVerse(root) {
  const els = [...root.querySelectorAll('#fread-scroll-verses .fread-verse')];
  const hit = els.find((el) => el.getBoundingClientRect().bottom > 120);
  return hit ? parseInt(hit.dataset.num, 10) : null;
}

function syncModeButtons(root) {
  const b = root.querySelector('#fread-mode-book'), s = root.querySelector('#fread-mode-scroll');
  if (b) b.classList.toggle('is-active', S.desk.mode === 'book');
  if (s) s.classList.toggle('is-active', S.desk.mode === 'scroll');
}

/* Delta 11: Book ↔ Scroll preserves chapter AND verse position. */
function setMode(root, mode) {
  const d = S.desk;
  if (mode !== 'book' && mode !== 'scroll') return;
  if (d.mode === mode) return;
  if (d.mode === 'book') d.scrollAnchor = d.leafVerse;
  else { const anchor = scrollAnchorVerse(root); if (anchor) d.leafVerse = anchor; }
  d.mode = mode;
  storeReaderMode();
  syncModeButtons(root);
  renderSpread(root);
}

/* Leaf turns (delta 7): the ACTUAL leaf animates — reader-local
   keyframes in the PageTurn dialect, content swapping at the turn's
   midpoint under the turned leaf. Reduced motion: instant swap, no
   animation at all. At a spread boundary the turn crosses the chapter
   (backward crossings land on the previous chapter's LAST leaf). */
function animateLeafTurn(root, dir, swap) {
  const book = root.querySelector('#fread-open-book');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!book || reduced) { swap(); return; }
  const single = window.matchMedia('(max-width: 720px)').matches;
  const slot = single
    ? root.querySelector('.fread-paper-left')
    : root.querySelector(dir > 0 ? '.fread-paper-right' : '.fread-paper-left');
  if (!slot) { swap(); return; }
  book.dataset.turning = '1';
  slot.classList.add(dir > 0 ? 'fread-turning-fwd' : 'fread-turning-back');
  setTimeout(() => swap(), 260);
  setTimeout(() => { slot.classList.remove('fread-turning-fwd', 'fread-turning-back'); delete book.dataset.turning; }, 540);
}
function turnLeaf(root, dir) {
  const d = S.desk;
  const book = root.querySelector('#fread-open-book');
  if (!book || d.mode !== 'book' || book.classList.contains('is-expanded') || !Array.isArray(d.leaves) || !d.leaves.length) return;
  if (book.dataset.turning) return;
  const per = window.matchMedia('(max-width: 720px)').matches ? 1 : 2;
  const next = d.leaf + dir * per;
  if (next < 0) {
    const bs = deskBooks();
    const idx = bs.findIndex((b) => b.name === d.book);
    if (d.chapter > 1 || idx > 0) d.landLast = true;
    moveDeskChapter(root, -1);
    return;
  }
  if (next >= d.leaves.length) { moveDeskChapter(root, 1); return; }
  animateLeafTurn(root, dir, () => { d.leaf = next; renderLeaves(root); });
}

/* Chapter turns wear the shell's own title-card moment inside the
   reader (.pt-chapter dialect — visual reuse only; no route change,
   navigate() is never called for a reader-internal turn). */
let chapterCardTimer = null;
function showChapterCard(root, book, chapter) {
  const card = root.querySelector('#fread-chapter-card');
  if (!card) return;
  const k = root.querySelector('#fread-chapter-card-kicker');
  const t = root.querySelector('#fread-chapter-card-title');
  if (k) k.textContent = 'THE BOOK OF ' + book.toUpperCase();
  if (t) t.textContent = 'CHAPTER ' + chapter;
  card.hidden = false;
  requestAnimationFrame(() => card.classList.add('is-show'));
  clearTimeout(chapterCardTimer);
  chapterCardTimer = setTimeout(() => {
    card.classList.remove('is-show');
    setTimeout(() => { card.hidden = true; }, 320);
  }, 900);
}

/* Drawers (delta 8): fixed overlays at EVERY width — opening one never
   changes leaf dimensions and never triggers repagination. */
function openDrawer(root, which) {
  closeDrawers(root, true);
  const el = root.querySelector(which === 'library' ? '#fread-library' : '#fread-desk-drawer');
  const bd = root.querySelector('#fread-drawer-backdrop');
  if (el) el.classList.add('is-open');
  if (bd) bd.hidden = false;
}
function closeDrawers(root, keepBackdrop) {
  root.querySelectorAll('.fread-drawer.is-open').forEach((el) => el.classList.remove('is-open'));
  const bd = root.querySelector('#fread-drawer-backdrop');
  if (bd && !keepBackdrop) bd.hidden = true;
}

/* The drawer's chapter grid: chapters grouped in tens (the 150-button
   Psalms wall dies) with a number jump in the markup beside it. */
function renderChapterGrid(root) {
  const grid = root.querySelector('#fread-chapter-grid');
  const meta = deskBook();
  if (!grid || !meta) return;
  const gb = root.querySelector('#fread-chapter-grid-book');
  if (gb) gb.textContent = meta.name.toUpperCase();
  grid.innerHTML = '';
  for (let start = 1; start <= meta.chapters; start += 10) {
    const group = document.createElement('div'); group.className = 'fread-ch-group';
    const lab = document.createElement('span'); lab.className = 'fread-ch-group-label';
    lab.textContent = start + '–' + Math.min(start + 9, meta.chapters);
    const row = document.createElement('div'); row.className = 'fread-ch-group-row';
    for (let n = start; n <= Math.min(start + 9, meta.chapters); n++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'fread-ch-btn' + (n === S.desk.chapter ? ' is-active' : '');
      b.textContent = String(n);
      const scRec = sceneRecordFor(meta.nr, n);
      if (scRec) {
        b.classList.add('has-scene');
        const star = document.createElement('span');
        star.className = 'fread-ch-star'; star.setAttribute('aria-hidden', 'true'); star.textContent = '✦';
        b.append(star);
        const playable = scRec.scenes.filter((s) => s.clip).length;
        b.setAttribute('aria-label', meta.name + ', chapter ' + n + '. ' + (playable === 0 ? 'Related feature film available.' : (scRec.scenes.length > 1 ? scRec.scenes.length + ' cinematic scenes available.' : 'Cinematic scene available.')));
      }
      b.addEventListener('click', () => { closeDrawers(root); selectDeskChapter(root, S.desk.book, n, { scroll: true }); });
      row.append(b);
    }
    group.append(lab, row);
    grid.append(group);
  }
}

/* Narration follow (deltas 6 + 10). The spoken verse wears a restrained
   translucent-gold highlight — background and shadow only, never a
   layout change — and its leaf carries a soft gold bloom. In BOOK mode
   the book turns to the narrated verse's leaf; in SCROLL mode the verse
   is gently brought into view ONLY when it sits outside the reading
   area, and a reader who just scrolled by hand is never fought
   (userHoldUntil) — following resumes on its own. */
function gentleFollow(el) {
  const d = S.desk;
  if (Date.now() < (d.userHoldUntil || 0)) return;
  const r = el.getBoundingClientRect();
  const vh = window.innerHeight;
  if (r.top < vh * 0.18 || r.bottom > vh * 0.82) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
}
function markNarrationVerse(root, num, follow = true) {
  const d = S.desk;
  d.narrVerse = num;
  root.querySelectorAll('.fread-verse.is-narrating').forEach((el) => { if (el.dataset.num !== String(num)) el.classList.remove('is-narrating'); });
  const book = root.querySelector('#fread-open-book');
  if (d.mode === 'book' && book && !book.classList.contains('is-expanded') && Array.isArray(d.leaves)) {
    const li = d.leaves.findIndex((l) => l.nums && l.nums.includes(num));
    const per = window.matchMedia('(max-width: 720px)').matches ? 1 : 2;
    if (li >= 0 && (li < d.leaf || li > d.leaf + per - 1)) { d.leaf = li - (li % per); renderLeaves(root); }
  }
  const el = [...root.querySelectorAll('.fread-verse')].find((v) => v.dataset.num === String(num));
  if (el) {
    el.classList.add('is-narrating');
    if (follow && d.mode === 'scroll') gentleFollow(el);
    if (follow && book && book.classList.contains('is-expanded')) gentleFollow(el);
  }
  root.querySelectorAll('.fread-paper').forEach((p) => p.classList.toggle('is-narrating-leaf', !!p.querySelector('.fread-verse.is-narrating')));
}
function clearNarrationMarks(root) {
  if (S) S.desk.narrVerse = null;
  root.querySelectorAll('.fread-verse.is-narrating').forEach((el) => el.classList.remove('is-narrating'));
  root.querySelectorAll('.fread-paper.is-narrating-leaf').forEach((p) => p.classList.remove('is-narrating-leaf'));
}

/* ================= NARRATION — the state machine (repair) ============
   Read Aloud, verse by verse, rebuilt around an explicit state
   machine on S.narr: idle / starting / speaking / paused / stopped.
   The button label and the S.speechOn mirror DERIVE from the machine
   (syncSpeechBtn) — speechSynthesis.speaking is never trusted, since
   it can sit true through a whole pause.

   The defect this replaces: the old chain advanced on BOTH onend and
   onerror, so a voice that errored instantly "completed" every verse
   and the reader raced leaf to leaf in seconds, silently. The new
   laws, without exception:
   - An utterance ERROR stops narration and surfaces the fallback.
     Nothing ever advances on an error.
   - An utterance that never BEGINS (no onstart within
     NARR_WATCHDOG_MS) is a failure: stop + fallback.
   - Two consecutive completions under NARR_FAST_MS on verses long
     enough to take longer (see the exemption) are a race signature:
     stop + fallback.
   - Advancement happens ONLY after a successful completion, and the
     leaf turns only inside markNarrationVerse for a verse that is
     actually being spoken — never while narration is suspect.
   - Every callback carries the session it was born in. stopSpeech,
     chapter change, hub exit and failure all invalidate the session
     FIRST, so a stale callback can never restart or advance playback.
   - The fallback leaves the reader exactly where they were: no leaf
     turn, no chapter change, highlight cleared, plain toast. */

/* Narration failure: stop everything, tell the reader plainly, and
   leave them on the verse they were reading. */
function narrFail(root, session) {
  if (!S || !S.narr || session !== S.narr.session) return;
  stopSpeech(); /* invalidates the session; state settles at 'stopped' */
  clearNarrationMarks(root);
  syncSpeechBtn(root);
  toast(root, "Read Aloud couldn't start. Please check your device's speech settings and try again.");
}
/* Natural end of the chapter: the chain simply runs out of verses. */
function narrFinish(root, session) {
  if (!S || !S.narr || session !== S.narr.session) return;
  S.narr.session += 1;
  if (S.narr.watchdog) { clearTimeout(S.narr.watchdog); S.narr.watchdog = null; }
  S.narr.state = 'idle';
  S.narr.fast = 0;
  S.narr.idx = -1;
  S.speechOn = false; S.utter = null;
  clearNarrationMarks(root);
  syncSpeechBtn(root);
}
/* One utterance under the machine. opts.exempt marks speech the pace
   guard must not judge (the chapter intro; verses shorter than
   NARR_EXEMPT_CHARS). opts.next runs ONLY on a successful,
   pace-clean completion. */
function narrUtterance(root, session, text, opts) {
  const n = S.narr;
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 0.86; u.pitch = 0.95;
  const v = pickVoice();
  if (v) u.voice = v;
  let began = false;
  let beganAt = 0;
  const spokeAt = performance.now();
  u.onstart = () => {
    if (session !== S.narr.session) return;
    began = true; beganAt = performance.now();
    if (n.watchdog) { clearTimeout(n.watchdog); n.watchdog = null; }
    if (S.narr.state === 'starting') S.narr.state = 'speaking';
  };
  u.onend = () => {
    if (session !== S.narr.session) return;
    if (n.watchdog) { clearTimeout(n.watchdog); n.watchdog = null; }
    if (!opts.exempt) {
      const elapsed = performance.now() - (began ? beganAt : spokeAt);
      if (elapsed < NARR_FAST_MS) {
        n.fast += 1;
        if (n.fast >= 2) { narrFail(root, session); return; }
      } else n.fast = 0;
    }
    opts.next();
  };
  /* THE root fix: an error NEVER advances the chain. (The 'canceled'
     errors from our own stopSpeech arrive stale — the session was
     invalidated before cancel() — and die on the check above.) */
  u.onerror = () => { if (session !== S.narr.session) return; narrFail(root, session); };
  S.utter = u;
  if (n.watchdog) clearTimeout(n.watchdog);
  n.watchdog = setTimeout(() => { if (session === S.narr.session && !began) narrFail(root, session); }, NARR_WATCHDOG_MS);
  try { window.speechSynthesis.speak(u); } catch { narrFail(root, session); }
}
function speakVerseAt(root, idx) {
  const d = S.desk;
  const n = S.narr;
  if (!n || (n.state !== 'starting' && n.state !== 'speaking' && n.state !== 'paused')) return;
  const session = n.session;
  if (idx >= d.verses.length) { narrFinish(root, session); return; }
  n.idx = idx;
  const [num, text] = d.verses[idx];
  markNarrationVerse(root, num);
  /* Pace exemption: a verse whose own text is shorter than
     NARR_EXEMPT_CHARS (40) can honestly finish fast — John 11:35
     "Jesus wept." is 11 characters. Long verses have no such excuse:
     two of them "completing" in under 300ms each is a broken voice,
     not a fast reader. */
  const exempt = String(text).length < NARR_EXEMPT_CHARS;
  narrUtterance(root, session, `Verse ${num}. ${text}`, { exempt, next: () => speakVerseAt(root, idx + 1) });
}

async function renderSpread(root) {
  const d = S.desk;
  const seq = d.loadSeq;
  const refEl = root.querySelector('#fread-current-ref');
  if (refEl) refEl.textContent = d.book.toUpperCase() + ' ' + d.chapter;
  const saveBtn = root.querySelector('#fread-save-chapter');
  if (saveBtn) saveBtn.innerHTML = S.desk.saved.includes(deskKey()) ? '★ &nbsp; SAVED CHAPTER' : '☆ &nbsp; SAVE THIS CHAPTER';
  const notes = root.querySelector('#fread-notes');
  if (notes && document.activeElement !== notes) notes.value = d.notes[deskKey()] || '';
  const book = root.querySelector('#fread-open-book');
  if (!book) { renderBookList(root); renderChapterSelect(root); return; }
  book.classList.toggle('is-cool', !d.warm);
  book.style.setProperty('--fread-text-size', d.font + 'px');
  renderBookList(root); renderChapterSelect(root); renderChapterGrid(root);
  syncModeButtons(root);
  const L = root.querySelector('#fread-left-verses'), R = root.querySelector('#fread-right-verses');
  if (d.loadError) {
    /* The honest empty leaf: nothing was substituted, in either skin. */
    if (d.mode === 'scroll') { renderScrollVerses(root); return; }
    book.hidden = false;
    const sc0 = root.querySelector('#fread-scroll');
    if (sc0) sc0.hidden = true;
    if (L) fillerPage(L, '✝', 'Bible service unavailable', 'The live chapter could not be loaded. Please try again.');
    if (R) fillerPage(R, '✝', 'Nothing was substituted.', 'This reader only ever shows the verified King James text — never a fill-in, never another translation standing in its place.');
    syncSceneFrame(root);
    return;
  }
  if (!d.verses.length) {
    if (L) fillerPage(L, '✦', 'Opening the book…', 'Loading the chapter from the Bible service.');
    if (R) R.innerHTML = '';
    syncSceneFrame(root);
    return;
  }
  if (d.mode === 'scroll') { renderScrollVerses(root); return; }
  const scroller = root.querySelector('#fread-scroll');
  if (scroller) scroller.hidden = true;
  book.hidden = false;
  if (book.classList.contains('is-expanded')) {
    renderExpanded(root);
    syncSceneFrame(root);
    /* Repair: the expanded column is rebuilt whole, so a font resize
       would lose the reader's place. Put the anchor verse back in
       view — the same retention the leaf path gets from the anchor
       logic below and SCROLL gets from scrollAnchor. */
    if (anchor) {
      const el = [...root.querySelectorAll('#fread-left-verses .fread-verse')].find((v) => v.dataset.num === String(anchor));
      if (el) el.scrollIntoView({ block: 'center' });
    }
    return;
  }
  /* Delta 4: the book shell is already on stage; NO scripture leaf
     renders until this chapter's full leaf map is valid. */
  const anchor = d.leafVerse;
  const leaves = await paginateChapter(root);
  if (seq !== d.loadSeq) return; /* a newer chapter load owns the desk */
  if (!leaves) return; /* leaf box unmeasurable — shell stays honest */
  if (d.landLast) { d.leaf = leaves.length - 1; d.landLast = false; }
  else if (anchor) {
    const li = leaves.findIndex((l) => l.nums && l.nums.includes(anchor));
    if (li >= 0) d.leaf = li;
  }
  renderLeaves(root);
  if (d.narrVerse) markNarrationVerse(root, d.narrVerse, false);
}
function applyFocusVerse(root) {
  const d = S.desk;
  if (!d.focusVerse) return;
  const n = d.focusVerse; d.focusVerse = null;
  const book = root.querySelector('#fread-open-book');
  if (d.mode === 'book' && !(book && book.classList.contains('is-expanded')) && Array.isArray(d.leaves)) {
    const li = d.leaves.findIndex((l) => l.nums && l.nums.includes(n));
    if (li < 0) { toast(root, `Verse ${n} isn't in ${d.book} ${d.chapter}.`); return; }
    const per = window.matchMedia('(max-width: 720px)').matches ? 1 : 2;
    d.leaf = li - (li % per);
    renderLeaves(root);
  }
  const el = [...root.querySelectorAll('.fread-verse')].find((v) => v.dataset.num === String(n));
  if (el) {
    el.classList.add('is-focus');
    if (d.mode === 'scroll' || (book && book.classList.contains('is-expanded'))) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    setTimeout(() => el.classList.remove('is-focus'), 2600);
  } else toast(root, `Verse ${n} isn't in ${d.book} ${d.chapter}.`);
}
async function loadDesk(root) {
  const d = S.desk;
  const seq = ++d.loadSeq;
  d.loading = true;
  const book = d.book, chapter = d.chapter;
  setDeskStatus(root, `Loading ${book} ${chapter}…`);
  try {
    const res = await window.FaithReadBibleProvider.getChapter({ book, chapter, translation: 'KJV' });
    if (seq !== d.loadSeq || !root.querySelector('#fread-open-book')) return;
    const verses = (Array.isArray(res.verses) ? res.verses : []).map((v) => [v.number, String(v.text || '')]).filter(([n, t]) => Number.isInteger(n) && n > 0 && t.trim()).sort((a, b) => a[0] - b[0]);
    if (!verses.length) throw new Error('The chapter is unavailable');
    d.verses = verses; d.loadError = false; d.loading = false;
    syncDataState(root, false); /* repair: a retry state never survives a load that worked */
    const meta = deskBook();
    if (meta) savePosition(meta.nr, book, chapter, null);
    await renderSpread(root);
    setDeskStatus(root, `King James Version · ${book} ${chapter} · ${res.source === 'live production API' ? 'live from the 16:3 Faith Bible service' : 'offline capture — the live service did not answer'}.`);
    applyFocusVerse(root);
  } catch (e) {
    if (seq !== d.loadSeq || !root.querySelector('#fread-open-book')) return;
    d.verses = []; d.loadError = true; d.loading = false;
    renderSpread(root);
    setDeskStatus(root, `Could not load ${book} ${chapter} from the live Bible service. ${e.message || 'Try again later.'}`, true);
  }
}

function selectDeskChapter(root, book, chapter, options = {}) {
  const meta = deskBooks().find((b) => b.name === book);
  if (!meta || chapter < 1 || chapter > meta.chapters) return;
  stopSpeech(); syncSpeechBtn(root); clearNarrationMarks(root);
  root.dispatchEvent(new Event('faith-bible-chapter-change'));
  S.desk.book = book; S.desk.chapter = chapter; S.desk.loadError = false;
  S.desk.leaf = 0; S.desk.leaves = null; S.desk.pageKey = ''; S.desk.leafVerse = null; S.desk.scrollAnchor = null;
  if (options.animate !== false) showChapterCard(root, book, chapter);
  loadDesk(root);
  if (options.scroll) { const r = root.querySelector('#fread-reader'); if (r) r.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
}
function moveDeskChapter(root, step) {
  if (!root.querySelector('#fread-open-book')) return;
  const bs = deskBooks();
  const idx = bs.findIndex((b) => b.name === S.desk.book);
  if (idx < 0) return;
  const meta = bs[idx];
  let ch = S.desk.chapter + step;
  if (ch > meta.chapters) { if (idx + 1 >= bs.length) return toast(root, 'You have reached Revelation 22.'); return selectDeskChapter(root, bs[idx + 1].name, 1); }
  if (ch < 1) { if (idx - 1 < 0) return toast(root, 'You are at Genesis 1.'); return selectDeskChapter(root, bs[idx - 1].name, bs[idx - 1].chapters); }
  return selectDeskChapter(root, meta.name, ch);
}
function toggleHighlight(root, n) {
  const id = deskKey() + ':' + n;
  const on = !S.desk.highlights.includes(id);
  S.desk.highlights = on ? [...S.desk.highlights, id] : S.desk.highlights.filter((x) => x !== id);
  storeReaderPrefs();
  renderSpread(root);
  toast(root, on ? 'Verse highlighted on this device.' : 'Highlight removed.');
}
async function deskSearch(root) {
  const input = root.querySelector('#fread-search');
  const panel = root.querySelector('#fread-search-results');
  const q = input.value.trim();
  panel.innerHTML = '';
  if (!q) { panel.hidden = true; return; }
  await loadBooks();
  const ref = parseReference(q, S.books || []);
  if (ref && ref.chapter >= 1 && ref.chapter <= ref.book.chapters) {
    panel.hidden = true;
    S.desk.focusVerse = ref.verse;
    selectDeskChapter(root, ref.book.name, ref.chapter, { scroll: true });
    return;
  }
  const nameHit = deskBooks().find((b) => b.name.toLowerCase().includes(q.toLowerCase()));
  if (nameHit && q.length >= 3) { panel.hidden = true; selectDeskChapter(root, nameHit.name, 1, { scroll: true }); return; }
  panel.hidden = false;
  const searching = document.createElement('p'); searching.textContent = 'Searching the King James text…'; panel.append(searching);
  try {
    const res = await window.FaithReadBibleProvider.search({ query: q, translation: 'KJV' });
    const results = Array.isArray(res.results) ? res.results : [];
    panel.innerHTML = '';
    if (!results.length) { const p = document.createElement('p'); p.textContent = 'No verified results for this search. Try a reference like “John 3:16” or a shorter phrase.'; panel.append(p); return; }
    for (const f of results.slice(0, 18)) {
      const btn = document.createElement('button');
      btn.className = 'fread-result'; btn.type = 'button';
      const title = document.createElement('b'); title.textContent = `${f.book} ${f.chapter}:${f.verse}`;
      const snippet = document.createElement('span'); snippet.textContent = f.text;
      btn.append(title, snippet);
      btn.addEventListener('click', () => { panel.hidden = true; S.desk.focusVerse = f.verse; selectDeskChapter(root, f.book, f.chapter, { scroll: true }); });
      panel.append(btn);
    }
    if (results.length > 18) { const p = document.createElement('p'); p.textContent = 'Showing first 18 results.'; panel.append(p); }
  } catch (e) {
    panel.innerHTML = '';
    const p = document.createElement('p'); p.textContent = 'Bible search is temporarily unavailable: ' + (e.message || 'please retry.');
    panel.append(p);
  }
}
/* The button is a pure readout of the narration state machine —
   starting, speaking and paused all wear STOP AUDIO; idle and
   stopped wear READ ALOUD. Both label strings are byte-exact as
   they have always been. */
function syncSpeechBtn(root) {
  const b = root.querySelector('#fread-speech');
  if (!b) return;
  const st = S && S.narr ? S.narr.state : 'idle';
  const active = st === 'starting' || st === 'speaking' || st === 'paused';
  if (S) S.speechOn = active;
  b.innerHTML = active ? '■ &nbsp; STOP AUDIO' : '◉ &nbsp; READ ALOUD — DEVICE VOICE';
}
function toggleSpeech(root) {
  stopFaithVoice();
  sceneStandDown(root);
  const d = S.desk;
  if (!d.verses.length) { toast(root, 'Load a passage before using Read Aloud.'); return; }
  if (!('speechSynthesis' in window)) { toast(root, 'Read Aloud is not supported in this browser.'); return; }
  const n = S.narr;
  if (n.state === 'starting' || n.state === 'speaking' || n.state === 'paused') { stopSpeech(); clearNarrationMarks(root); syncSpeechBtn(root); return; }
  refreshVoices(); /* prime the list at the gesture; voiceschanged keeps it fresh */
  n.session += 1;
  const session = n.session;
  n.state = 'starting';
  n.fast = 0;
  n.idx = -1;
  S.speechOn = true;
  syncSpeechBtn(root);
  /* Start at the verse the reader is looking at: the current leaf's
     first verse in BOOK mode, the first verse in SCROLL mode. */
  let startIdx = 0;
  if (d.mode === 'book' && Array.isArray(d.leaves) && d.leaves[d.leaf] && d.leaves[d.leaf].nums && d.leaves[d.leaf].nums.length) {
    const n0 = d.leaves[d.leaf].nums[0];
    const i0 = d.verses.findIndex(([n]) => n === n0);
    if (i0 >= 0) startIdx = i0;
  }
  /* The chapter intro rides the same machine as every verse: an
     error or a silent no-start here fails the whole attempt with
     the fallback, exactly as a verse would. It is pace-exempt (it
     is not a verse) but never error-exempt. */
  narrUtterance(root, session, `${d.book} chapter ${d.chapter}.`, { exempt: true, next: () => speakVerseAt(root, startIdx) });
}
function chapterText() { const d = S.desk; return `King James Version | ${d.book} ${d.chapter}\n` + d.verses.map(([n, t]) => `${n}. ${t}`).join('\n'); }
async function copyChapter(root) {
  if (!S.desk.verses.length) { toast(root, 'No text loaded to copy.'); return; }
  let done = false;
  try { await navigator.clipboard.writeText(chapterText()); done = true; } catch { /* fall through */ }
  if (!done) {
    try {
      const ta = document.createElement('textarea');
      ta.value = chapterText(); ta.style.cssText = 'position:fixed;left:-9999px;top:0';
      document.body.append(ta); ta.select();
      done = !!document.execCommand('copy');
      ta.remove();
    } catch { /* copy unavailable */ }
  }
  toast(root, done ? 'Verses copied.' : 'Copy unavailable in this browser.');
}
function wireDesk(root) {
  const $ = (s) => root.querySelector(s);
  root.querySelectorAll('[data-testament]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.testament === S.desk.filter);
    btn.addEventListener('click', () => { S.desk.filter = btn.dataset.testament; root.querySelectorAll('[data-testament]').forEach((b) => b.classList.toggle('is-active', b === btn)); renderBookList(root); });
  });
  const filter = $('#fread-book-filter');
  if (filter) { filter.value = S.desk.bookSearch; filter.addEventListener('input', (e) => { S.desk.bookSearch = e.target.value; renderBookList(root); }); }
  const sel = $('#fread-chapter-select');
  if (sel) sel.addEventListener('change', (e) => selectDeskChapter(root, S.desk.book, +e.target.value, { scroll: false }));
  const prev = $('#fread-prev'), next = $('#fread-next');
  if (prev) prev.addEventListener('click', () => S.desk.mode === 'scroll' ? moveDeskChapter(root, -1) : turnLeaf(root, -1));
  if (next) next.addEventListener('click', () => S.desk.mode === 'scroll' ? moveDeskChapter(root, 1) : turnLeaf(root, 1));
  const sb = $('#fread-search-btn'), si = $('#fread-search');
  if (sb) sb.addEventListener('click', () => deskSearch(root));
  if (si) si.addEventListener('keydown', (e) => { if (e.key === 'Enter') deskSearch(root); });
  const tb = $('#fread-toggle-books');
  if (tb) tb.addEventListener('click', () => { const panel = $('#fread-library'); const open = !(panel && panel.classList.contains('is-open')); if (open) openDrawer(root, 'library'); else closeDrawers(root); tb.setAttribute('aria-expanded', String(open)); tb.innerHTML = open ? '✕ &nbsp; CLOSE LIBRARY' : '☷ &nbsp; BROWSE 66 BOOKS'; });
  const fd = $('#fread-font-down'), fu = $('#fread-font-up');
  /* Repair: a font resize repaginates — pin the reader's verse first
     so the new pagination lands them on the same verse. BOOK consumes
     leafVerse in renderSpread; SCROLL consumes scrollAnchor in
     renderScrollVerses; an active narration verse outranks both. */
  const keepAnchor = () => {
    const dd = S.desk;
    if (dd.narrVerse) { dd.leafVerse = dd.narrVerse; return; }
    if (dd.mode === 'scroll') { const a = scrollAnchorVerse(root); if (a) dd.scrollAnchor = a; }
    else if (Array.isArray(dd.leaves) && dd.leaves[dd.leaf] && dd.leaves[dd.leaf].nums && dd.leaves[dd.leaf].nums.length) dd.leafVerse = dd.leaves[dd.leaf].nums[0];
  };
  if (fd) fd.addEventListener('click', () => { S.desk.font = Math.max(12, S.desk.font - 1); storeReaderPrefs(); keepAnchor(); renderSpread(root); toast(root, 'Smaller text.'); });
  if (fu) fu.addEventListener('click', () => { S.desk.font = Math.min(23, S.desk.font + 1); storeReaderPrefs(); keepAnchor(); renderSpread(root); toast(root, 'Larger text.'); });
  const pm = $('#fread-paper-mode');
  if (pm) pm.addEventListener('click', () => { S.desk.warm = !S.desk.warm; storeReaderPrefs(); renderSpread(root); toast(root, S.desk.warm ? 'Warm paper mode.' : 'Cool paper mode.'); });
  const fc = $('#fread-focus');
  if (fc) fc.addEventListener('click', () => { const book = $('#fread-open-book'); const on = book.classList.toggle('is-expanded'); fc.setAttribute('aria-pressed', String(on)); fc.innerHTML = on ? '◫ BOOK VIEW' : '⛶ FOCUS'; renderSpread(root); toast(root, on ? 'Focus mode: larger reading pages.' : 'Two-page Bible view.'); });
  wireBibleFaithVoice(root);
  const sp = $('#fread-speech');
  if (sp) sp.addEventListener('click', () => toggleSpeech(root));
  const sv = $('#fread-save-chapter');
  if (sv) sv.addEventListener('click', () => {
    const k = deskKey();
    const on = !S.desk.saved.includes(k);
    S.desk.saved = on ? [...S.desk.saved, k] : S.desk.saved.filter((x) => x !== k);
    storeReaderPrefs(); renderSpread(root);
    toast(root, on ? 'Chapter saved on this device.' : 'Chapter removed from saved list.');
  });
  const cp = $('#fread-copy');
  if (cp) cp.addEventListener('click', () => copyChapter(root));
  const sn = $('#fread-save-note');
  if (sn) sn.addEventListener('click', () => { S.desk.notes[deskKey()] = $('#fread-notes').value.slice(0, 5000); storeReaderPrefs(); toast(root, 'Your note is saved on this device.'); });
  root.querySelectorAll('[data-jump]').forEach((el) => el.addEventListener('click', () => { const [b, ch] = el.dataset.jump.split('|'); selectDeskChapter(root, b, +ch, { scroll: true }); }));
  const qj = $('#fread-quick-john');
  if (qj) qj.addEventListener('click', () => selectDeskChapter(root, 'John', 3, { scroll: true }));
  const bookEl = $('#fread-open-book');
  if (bookEl) {
    let swipeStart = null;
    bookEl.addEventListener('touchstart', (e) => { if (e.touches.length === 1) swipeStart = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }, { passive: true });
    bookEl.addEventListener('touchend', (e) => {
      if (!swipeStart || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - swipeStart.x, dy = e.changedTouches[0].clientY - swipeStart.y;
      swipeStart = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) turnLeaf(root, dx < 0 ? 1 : -1);
    }, { passive: true });
    bookEl.addEventListener('click', (e) => {
      if (e.target.closest('.fread-verse')) return; /* a verse tap highlights; it never turns */
      const r = bookEl.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      if (x <= 0.33) turnLeaf(root, -1);
      else if (x >= 0.67) turnLeaf(root, 1);
    });
  }
  const mb = $('#fread-mode-book'), ms = $('#fread-mode-scroll');
  if (mb) mb.addEventListener('click', () => setMode(root, 'book'));
  if (ms) ms.addEventListener('click', () => setMode(root, 'scroll'));
  const ol = $('#fread-open-library');
  if (ol) ol.addEventListener('click', () => openDrawer(root, 'library'));
  const od = $('#fread-open-desk');
  if (od) od.addEventListener('click', () => openDrawer(root, 'desk'));
  const bd = $('#fread-drawer-backdrop');
  if (bd) bd.addEventListener('click', () => closeDrawers(root));
  root.querySelectorAll('[data-close-drawers]').forEach((b) => b.addEventListener('click', () => closeDrawers(root)));
  const sp2 = $('#fread-scroll-prev'), sn2 = $('#fread-scroll-next');
  if (sp2) sp2.addEventListener('click', () => moveDeskChapter(root, -1));
  if (sn2) sn2.addEventListener('click', () => moveDeskChapter(root, 1));
  const jn = $('#fread-chapter-jump'), jb = $('#fread-chapter-jump-btn');
  const doJump = () => {
    const meta = deskBook();
    const n = parseInt(jn && jn.value, 10);
    if (!meta || !Number.isInteger(n)) return;
    const c = Math.min(meta.chapters, Math.max(1, n));
    closeDrawers(root);
    selectDeskChapter(root, S.desk.book, c, { scroll: true });
  };
  if (jb) jb.addEventListener('click', doJump);
  if (jn) jn.addEventListener('keydown', (e) => { if (e.key === 'Enter') doJump(); });
  const scEl = $('#fread-scroll');
  if (scEl) {
    /* A hand on the scroll pauses narration follow for a few seconds —
       the voice never fights the reader (delta 6). */
    const hold = () => { S.desk.userHoldUntil = Date.now() + 4000; };
    scEl.addEventListener('wheel', hold, { passive: true });
    scEl.addEventListener('touchmove', hold, { passive: true });
  }
  if (!root.__frResizeWired) {
    root.__frResizeWired = true;
    let rzT = null;
    window.addEventListener('resize', () => {
      clearTimeout(rzT);
      rzT = setTimeout(() => { if (S && S.view === 'face' && root.querySelector('#fread-open-book')) renderSpread(root); }, 180);
    });
  }
  if (!root.__frKeyWired) {
    root.__frKeyWired = true;
    root.addEventListener('keydown', (e) => {
      if (!S || S.view !== 'face') return;
      if (e.key === 'Escape') { closeDrawers(root); return; }
      const tag = (e.target && e.target.tagName) || '';
      if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
      if (e.altKey && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); moveDeskChapter(root, e.key === 'ArrowRight' ? 1 : -1); return; }
      if (e.key === 'ArrowRight') { e.preventDefault(); turnLeaf(root, 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); turnLeaf(root, -1); }
    });
  }
}
/* The version box's data-state line (repair): it must tell the truth
   in every outcome. On success it names the source; on failure it
   becomes an explicit RETRY — the old code left "KJV · CONNECTING…"
   on screen forever when both routes were down, a state that had
   already ended still wearing the clothes of one in progress. */
function syncDataState(root, failed) {
  const label = root.querySelector('#fread-data-state');
  if (!label) return;
  if (failed) {
    label.textContent = "KJV · COULDN'T CONNECT — TAP TO RETRY";
    label.classList.add('is-retry');
    label.title = 'Tap to retry the Bible service';
    return;
  }
  label.textContent = S.booksSource === 'live production API' ? 'KJV · LIVE BIBLE SERVICE' : 'KJV · OFFLINE CAPTURE';
  label.classList.remove('is-retry');
  label.removeAttribute('title');
}
async function initDesk(root) {
  loadReaderMode();
  wireDesk(root);
  refreshVoices(); /* prime the voice list early (repair) */
  let booksFailed = false;
  try { await loadBooks(); } catch { booksFailed = true; /* both routes down — loadDesk surfaces the truthful error */ }
  syncDataState(root, booksFailed);
  if (booksFailed) {
    const label = root.querySelector('#fread-data-state');
    if (label && !label.__frRetryWired) {
      label.__frRetryWired = true;
      label.addEventListener('click', async () => {
        if (!label.classList.contains('is-retry')) return;
        label.textContent = 'KJV · CONNECTING…';
        label.classList.remove('is-retry');
        try {
          await loadBooks();
          syncDataState(root, false);
          renderBookList(root); renderChapterSelect(root); renderChapterGrid(root);
          loadDesk(root);
        } catch { syncDataState(root, true); }
      });
    }
  }
  renderBookList(root); renderChapterSelect(root); renderChapterGrid(root);
  syncModeButtons(root);
  loadDesk(root);
}

/* ---------------- face wiring ---------------------------------------------- */
function showFace(root, jump) {
  stopSpeech();
  S.view = 'face';
  setHubWide(true);
  mount(root, shellHTML(faceHTML()));
  const scrollToDesk = () => { const r = root.querySelector('#fread-reader'); if (r) r.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const oh = root.querySelector('#fread-open-hero');
  if (oh) oh.addEventListener('click', scrollToDesk);
  const sr = root.querySelector('#fread-scroll-read');
  if (sr) sr.addEventListener('click', scrollToDesk);
  const cont = root.querySelector('#fread-continue');
  if (cont) cont.addEventListener('click', () => selectDeskChapter(root, S.desk.book, S.desk.chapter, { animate: false, scroll: true }));
  root.querySelectorAll('[data-door]').forEach((b) => b.addEventListener('click', () => {
    const d = b.dataset.door;
    if (d === 'books') showBooks(root);
    else if (d === 'devotionals') showDevotionals(root);
    else if (d === 'word') showWord(root);
    else if (d === 'people') location.hash = '#/people';
  }));
  const slot = root.querySelector('[data-role="continue-slot"]');
  if (slot) {
    try {
      const pos = JSON.parse(localStorage.getItem(LS_POS) || 'null');
      if (pos && pos.bookName) {
        slot.innerHTML = `<div class="rd-card" data-testid="continue-reading"><span class="rd-meta">CONTINUE READING</span><h3>${esc(pos.bookName)} ${pos.chapter}${pos.verse ? ':' + pos.verse : ''}</h3><p class="rd-note">Pick up right where you left off.</p><div class="rd-bar"><button class="rd-btn goldb" data-act="continue">Continue reading</button></div></div>`;
        slot.querySelector('[data-act="continue"]').addEventListener('click', () => { S.desk.focusVerse = pos.verse || null; selectDeskChapter(root, pos.bookName, pos.chapter, { scroll: true }); });
      }
    } catch { /* no saved position */ }
  }
  initDesk(root);
  if (window.FaithFilm) window.FaithFilm.wire(root);
  fillRdAi(root);
  if (jump && jump.book) { S.desk.focusVerse = jump.verse || null; selectDeskChapter(root, jump.book, jump.chapter, { scroll: true }); }
}


/* ---- Books door (#52: exactly one book — a title page, not a catalog).
   Ported unchanged in data and behavior from the v1 hub; only the back
   button's target changed (the doors face is now the Living Word face). */
async function showBooks(root) {
  stopSpeech();
  S.view = 'books';
  setHubWide(false);
  mount(root, shellHTML(`<p class="rd-note">Loading the book…</p>`));
  const dev = await loadDevotionals();
  const days = [
    { day: 1, slug: 'god-over-everything', title: 'God Over Everything', reference: 'Proverbs 16:3' },
    { day: 2, slug: null, title: 'The Quiet Work', reference: 'Matthew 6:6' },
    { day: 3, slug: null, title: 'Heavy Armor', reference: 'Ephesians 6:11' },
    { day: 4, slug: null, title: 'Rebuilding the Foundation', reference: 'Luke 7:48' },
    { day: 5, slug: null, title: 'Silence the Noise', reference: 'Psalm 46:10' },
  ];
  const day1 = dev.find((e) => e.id === 'god-over-everything');
  mount(root, shellHTML(`
    <div class="rd-bar"><button class="rd-btn" data-act="doors">← Back to the desk</button></div>
    <div class="rd-sechead"><div><p class="rd-pretag">01 / OFF THE SHELF</p><h2 class="rd-sech2">BOOKS WITH<br><em>SCARS &amp; SOUL.</em></h2><p class="rd-secsub">Not everybody finds God in a perfect paragraph. Sometimes the crumpled pages have the realest stories.</p></div><div class="rd-headart">THE SHELF <span>✦</span> ONE REAL BOOK</div></div>
    <p class="rd-meta">16:3 FAITH PRESENTS · THE ONE BOOK</p>
    <h2 style="margin-top:8px">God Over <span class="g">Everything</span></h2>
    <p class="lede">A 365-Day Devotional by Pastor Jeremy “Chico” Mills — one verse, one honest reflection, one prayer, every day for a year. Both paperback volumes now on Amazon. Read the first 5 days free.</p>
    <div class="rd-bookcard"><p class="rd-bookmeta">VOLUME ONE · JANUARY – JUNE</p><h3>Volume One</h3><p class="rd-meta">Days 1–181 · Paperback · 6×9 · 559 pages · $19.99</p>
      <div class="rd-body"><p>The first half of the year. From the cold start of January to the long light of June — a daily return to putting God first, one verse at a time.</p></div>
      <div class="rd-bar"><a class="rd-btn goldb" href="https://www.amazon.com/dp/B0H41J8C8G?tag=kairobot143-20" target="_blank" rel="noopener noreferrer">Buy Volume One — $19.99</a></div></div>
    <div class="rd-bookcard"><p class="rd-bookmeta">VOLUME TWO · JULY – DECEMBER</p><h3>Volume Two</h3><p class="rd-meta">Days 182–365 · Paperback · 6×9 · 568 pages · $19.99</p>
      <div class="rd-body"><p>The back half of the year, all the way to the last day. The same honest rhythm — verse, reflection, prayer, and one line to carry with you.</p></div>
      <div class="rd-bar"><a class="rd-btn goldb" href="https://www.amazon.com/dp/B0H3NV2JLH?tag=kairobot143-20" target="_blank" rel="noopener noreferrer">Buy Volume Two — $19.99</a></div></div>
    <div class="rd-card"><span class="rd-meta">EVERY DAY HOLDS</span>
      <div class="rd-body"><p><b>The Verse</b> — one verse of Scripture to anchor the day.</p><p><b>The Reflection</b> — an honest reflection from the rebuild. No fluff, no performance.</p><p><b>The Prayer</b> — a prayer to pray out loud.</p><p><b>The Line to Carry</b> — one line to take with you into the day.</p></div></div>
    <div class="rd-card" data-testid="book-sample"><span class="rd-meta">FREE 5-DAY SAMPLE</span><h3>Read the first five days free</h3>
      <div class="rd-list">${days.map((d) => `<button class="rd-item" data-day="${d.day}"><span class="rd-itemmain"><b>Day ${d.day} · ${esc(d.reference)}</b><span>${esc(d.title)}</span></span></button>`).join('')}</div>
      <div data-role="sample-body">${day1 ? sampleHTML(day1, 1) : '<p class="rd-note">Day 1 sample unavailable in the baked data.</p>'}</div></div>
    <p class="rd-note">“God over everything is not a slogan you print on a shirt. It's a posture you take before your feet hit the floor.” — Pastor Jeremy “Chico” Mills</p>`));
  root.querySelector('[data-act="doors"]').addEventListener('click', () => showFace(root));
  root.querySelectorAll('[data-day]').forEach((b) => b.addEventListener('click', async () => {
    const entry = dev.filter((e) => e.date >= '2026-04-20').sort((a, z) => (a.date < z.date ? -1 : 1))[parseInt(b.dataset.day, 10) - 1];
    const slot = root.querySelector('[data-role="sample-body"]');
    if (entry && slot) slot.innerHTML = sampleHTML(entry, parseInt(b.dataset.day, 10));
  }));
}
function sampleHTML(entry, day) {
  return `<div style="margin-top:16px"><span class="rd-meta">DAY ${day} · ${esc(entry.reference)}</span><h3>${esc(entry.title)}</h3>
    <div class="rd-quote">“${esc(entry.verse)}”</div>
    <div class="rd-body">${entry.body.map((p) => `<p>${esc(p)}</p>`).join('')}</div></div>`;
}

/* ---- Devotionals door (ported; back target = the Living Word face) ------ */
async function showDevotionals(root, id = null) {
  stopSpeech(); S.view = 'devotional'; setHubWide(true);
  mount(root, STYLE + '<p class="rd-note">Loading the daily devotional…</p>');
  try { await loadDevotionals(); } catch { if(root.isConnected) mount(root, STYLE + '<p class="rd-err">Devotionals are temporarily unavailable. Please try again.</p>'); return; }
  if (!root.isConnected) return;
  const list = publishedDev(), e = id ? list.find(x => x.id === id) : list[0];
  if (!e) { mount(root, STYLE + '<div class="fdev-archive"><p>No published devotional is available for this date.</p><a href="#/read/devotionals">Daily Devotional</a></div>'); return; }
  const idx = list.indexOf(e), newer = list[idx-1], older = list[idx+1];
  const date = new Date(e.date + 'T12:00:00').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'});
  let done = false; try { done = !!JSON.parse(localStorage.getItem(LS_DONE)||'{}')[e.id]; } catch {}
  const text = [e.title,e.reference,e.verse,...e.body].join('\n\n');
  mount(root, STYLE + `<article class="fdev-room">
    <header class="fdev-hero"><div><p>${e.date === todayISO() ? 'TODAY’S DEVOTIONAL' : 'DAILY DEVOTIONAL'}</p><h1 data-testid="dev-title">${esc(e.title)}</h1><p class="fdev-date">${esc(date)} · ${esc(e.readTime || '2 min read')}</p></div></header>
    <div class="fdev-content">
      <div class="fdev-actions">${voiceControls}<button type="button" data-device-voice>Device voice</button><a href="#/read/devotionals/archive">Devotional archive</a></div>${voicePlayer}
      <blockquote>“${esc(e.verse)}”<cite>${esc(e.reference)} · devotional excerpt · <a href="#/read/passage/${encodeURIComponent(e.reference)}">Read in the KJV Bible ↗</a></cite></blockquote>
      <div data-testid="dev-body">${e.body.map(p=>`<p>${esc(p)}</p>`).join('')}</div>
      <p class="fdev-author">Pastor Jeremy “Chico” Mills · 16:3 Faith</p>
      <section data-testid="dev-reflection"><h2>Reflect</h2><p>What does this passage speak into your life today? What is one thing you can put into practice?</p></section>
      <section data-testid="dev-prayer"><h2>Pray</h2><p>Lord, help me receive Your Word with an open heart and live it out today. Guide my steps and give me faith to trust You. Amen.</p></section>
      <div class="fdev-footer fdev-actions">${newer?`<a href="#/read/devotional/${encodeURIComponent(newer.id)}">← Newer</a>`:''}<button type="button" data-complete ${done?'disabled':''}>${done?'Completed ✓':'Mark as complete'}</button>${older?`<a href="#/read/devotional/${encodeURIComponent(older.id)}">Older →</a>`:''}<a href="#/read">Open Bible</a></div>
    </div></article>`);
  wireFaithVoice(root, '/api/alex/say', {text});
  const device = root.querySelector('[data-device-voice]');
  device.addEventListener('click', ()=>{
    if (!window.speechSynthesis) { root.querySelector('[data-faith-voice-status]').textContent='Device narration is not supported in this browser.'; return; }
    if (device.textContent === 'Stop device voice') { stopSpeech(); device.textContent='Device voice'; return; }
    stopSpeech(); const u = new SpeechSynthesisUtterance(text); u.lang='en-US'; u.rate=.88;
    const voices=window.speechSynthesis.getVoices(); const v=voices.find(x=>/^en-US/i.test(x.lang)&&!x.localService)||voices.find(x=>/^en/i.test(x.lang));
    if(v) u.voice=v;
    device.textContent='Stop device voice'; u.onend=u.onerror=()=>{ device.textContent='Device voice'; }; window.speechSynthesis.speak(u);
  });
  root.querySelector('[data-complete]').addEventListener('click', ev=>{
    try { const all=JSON.parse(localStorage.getItem(LS_DONE)||'{}');all[e.id]=new Date().toISOString();localStorage.setItem(LS_DONE,JSON.stringify(all));ev.target.disabled=true;ev.target.textContent='Completed ✓'; } catch {}
  });
}
async function showDevotionalArchive(root,page=0) {
  stopSpeech(); S.view='devotionals';setHubWide(true);
  mount(root,STYLE+'<p class="rd-note">Loading the archive…</p>');
  try {await loadDevotionals();}catch{if(root.isConnected)mount(root,STYLE+'<p class="rd-err">The archive is temporarily unavailable.</p>');return;}
  if(!root.isConnected)return;
  const list=publishedDev(),per=12,pages=Math.max(1,Math.ceil(list.length/per));
  page=Math.max(0,Math.min(page,pages-1));const slice=list.slice(page*per,page*per+per);
  mount(root,STYLE+`<section class="fdev-archive"><div class="fdev-actions"><a href="#/read/devotionals">← Today’s devotional</a></div><h1>Devotional archive</h1><p class="rd-note" data-testid="dev-count">${list.length} published entries · Page ${page+1} of ${pages}</p><div class="rd-list">${slice.map(e=>`<a class="rd-item" href="#/read/devotional/${encodeURIComponent(e.id)}"><span class="rd-itemmain"><b>${esc(e.title)}</b><span>${esc(e.date)} · ${esc(e.reference)}</span></span></a>`).join('')}</div><div class="fdev-actions"><button data-pg="-1" ${page===0?'disabled':''}>← Newer</button><button data-pg="1" ${page>=pages-1?'disabled':''}>Older →</button></div></section>`);
  root.querySelectorAll('[data-pg]').forEach(b=>b.addEventListener('click',()=>showDevotionalArchive(root,page+Number(b.dataset.pg))));
}
function showDevotional(root,id){ return showDevotionals(root,id); }
function showWord(root){ return showDevotionals(root); }

/* CP4 — Read AI Insights (ported): an explainer keyed to the DAY'S
   VERSE — the same devotional entry Today's Word carries, from the
   same data file. Factual and supportive only: the entry's own title,
   reference and verse text (carried KJV), the archive's real size.
   No interpretation is generated, no scripture invented. */
async function fillRdAi(root) {
  const box = root.querySelector('[data-rd-ai]');
  if (!box) return;
  try {
    const r = await fetch('assets/data/read/devotionals.json');
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const d = await r.json();
    const entries = Array.isArray(d.entries) ? d.entries : [];
    const today = new Date();
    const iso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    const e = entries.filter((x) => x.date <= iso).sort((a, b) => (a.date < b.date ? 1 : -1))[0];
    if (!e || !box.isConnected) return;
    box.innerHTML = `<section class="ai-shelf" aria-label="Read AI Insights">
      <div class="ai-shelf-head"><span class="ai-shelf-title">✦ FaithGuide · Read AI Insights</span><span class="ai-tag">Powered by AI</span></div>
      <p>Today's word is <b>${esc(e.title)}</b> — <b>${esc(e.reference)} (KJV)</b>. It stands in a daily archive of <b>${entries.filter((x) => x.date <= iso).length} entries</b>, published since April 20, 2026 (select dates pending publication) — one verse, one thought, one way to carry it forward.</p>
      <div class="ai-doors"><button type="button" data-rdgo="word">Read today's word ↗</button><button type="button" data-rdgo="devotionals">The devotional archive ↗</button></div>
    </section>`;
    box.querySelectorAll('[data-rdgo]').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.rdgo === 'word') showWord(root); else showDevotionals(root);
    }));
  } catch { /* the shelf simply stays empty — the doors above carry the hub */ }
}

export function render(root) {
  stopSpeech(); S = freshState(); loadReaderPrefs();
  const path = location.hash.split('?')[0];
  if (path === '#/read/devotionals/archive') return showDevotionalArchive(root);
  if (path === '#/read/devotionals' || path === '#/read/word') return showDevotionals(root);
  if (path.startsWith('#/read/devotional/')) { try {return showDevotionals(root,decodeURIComponent(path.slice('#/read/devotional/'.length)));}catch{return showDevotionals(root);} }
  if (path.startsWith('#/read/passage/')) {
    mount(root, STYLE + '<p class="rd-note">Loading Scripture…</p>');
    loadBooks().then(books => {
      if(!root.isConnected)return;
      const ref=parseReference(decodeURIComponent(path.slice('#/read/passage/'.length)),books);
      if(ref && ref.chapter>=1 && ref.chapter<=ref.book.chapters) { S.desk.book=ref.book.name;S.desk.chapter=ref.chapter;S.desk.focusVerse=ref.verse; }
      showFace(root);
    }).catch(()=>{if(root.isConnected)showFace(root);});
    return;
  }
  showFace(root);
}
