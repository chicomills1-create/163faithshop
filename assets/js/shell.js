/* 16:3 Faith — fresh build shell.
   Structure per SPEC §1.2: homepage = hub selector; seven hubs lazy-loaded as
   separate ES modules (no catalog bundle, per-hub payloads); persistent nav;
   the music player is mounted once in index.html, OUTSIDE #hub-root, and is
   never re-created on a hub switch — playback survives navigation (§4 gate).
   Clean slate per hub: each hub render builds fresh local state (search /
   filters reset); global state (auth, playback) lives here and survives.

   PLAYER (PLAYER LAW, 2026-11-19): Kairo-style transport, YouTube source.
   Two engines behind one face: a hidden YouTube IFrame-API player (the music
   source — full songs only, no video surface ever shown) and the <audio>
   element (direct-file tracks, e.g. the scaffold demo tone). The face is the
   track's exact album cover + this shell's own transport: play/pause,
   prev/next, seek, queue. Queue + position survive hub switches because the
   player DOM and this state object are never rebuilt.

   MUSIC VIDEO ADDENDUM (founder directive 2026-12-08 — "every artist
   can have a music video; just upgrade the music video player"): a
   track may carry a `video` URL. When it does, a third engine
   ('video') — a single <video> element that lives in the Now Playing
   page's video slot — IS the playback source: no second stream, no
   sync problem. The bar and the Stage stay cover-led for every track
   (the 2026-12-06 cover ruling owns those faces); the video surface
   exists only on the dedicated Now Playing page. Tracks without a
   video behave exactly as before — the YouTube engine still shows no
   video surface, ever.

   LYRICS ADDENDUM (founder directive 2026-12-10 — "we need to be
   matching Kairo for this label, so a lyric adder if need be"): a
   label track whose exact lyrics the house holds shows a Lyrics
   toggle on the Now Playing page. The words live in ONE data file
   (assets/data/label-lyrics.json), keyed by the player's own track
   identity — the track's `src`, the value every label play path
   already threads onto the face — fetched lazily, once, the first
   time the page opens. A track with no entry shows no toggle (no
   dead buttons, ever: Listen's YouTube tracks carry no src and can
   never match). Toggling is pure DOM show/hide inside the page —
   no engine, element, or clock is touched, so the song never
   interrupts.

   REPEAT ADDENDUM (founder directive 2026-12-10 — "the player
   needs a repeat option", Kairo parity): the repeat control
   cycles three modes — off → all → one — on every face that
   carries it (the dock, the Stage, the Now Playing page), and
   every face shows the live mode: dim when off, gold ↻ for
   all, gold ↻¹ for one. Track-end routing lives in onEnded()
   alone: one loops the track, all wraps the queue to its
   first track, off plays through and lands in the ended
   state. NEXT IS NEVER TRAPPED: next() ignores the mode
   except that all wraps at the queue's end — under
   repeat-one, Next still advances to the next track (the
   trap that shipped on Kairo is designed out here). The mode
   is session state on this object: it survives hub switches
   and searches like every player state, and resets to off in
   close() — the same lifecycle the old boolean repeat-one
   (G-03) had. Nothing is persisted to storage. */

const HUB_ORDER = ['films', 'read', 'pray', 'community', 'give', 'shop'];
const root = document.getElementById('hub-root');
const loaded = new Map(); // hub name -> { module, loadedAt }

const $ = (id) => document.getElementById(id);
const fmt = (s) => {
  if (!isFinite(s) || s == null || s < 0) return '0:00';
  s = Math.floor(s);
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}` : `${m}:${String(ss).padStart(2, '0')}`;
};

const Player = {
  barEl: $('player'),
  audio: $('player-audio'),
  titleEl: $('player-title'),
  subEl: $('player-sub'),
  coverEl: $('player-cover'),
  provEl: $('player-prov'),
  playBtn: $('btn-play'),
  prevBtn: $('btn-prev'),
  nextBtn: $('btn-next'),
  closeBtn: $('btn-close'),
  seekEl: $('player-seek'),
  elapsedEl: $('player-elapsed'),
  totalEl: $('player-total'),
  /* PLAYER PARITY (2026-12-29, founder re-scope — Addendum 4): the
     Stage tier is RETIRED into the one playlist player. Its element
     refs alias the player page's elements, so every legacy mirror
     write lands on the single surface; openStage() opens the player,
     closeStage() is a no-op (the player page owns visibility). */
  stageEl: $('nowplaying'),
  stageCoverEl: $('np-cover'),
  stageTitleEl: $('np-title'),
  stageSubEl: $('np-sub'),
  stageProvEl: $('np-prov'),
  stageEndedEl: $('np-ended'),
  stageEndedLineEl: $('np-ended-line'),
  stageSeekEl: $('np-seek'),
  stageElapsedEl: $('np-elapsed'),
  stageTotalEl: $('np-total'),
  play2Btn: $('btn-np-play'),
  prev2Btn: $('btn-np-prev'),
  next2Btn: $('btn-np-next'),
  repeatBtn: $('btn-np-repeat'),
  barRepeatBtn: $('btn-bar-repeat'),
  stageQueueEl: $('np-queue'),
  stageQueueLabelEl: $('np-queue-label'),
  stageQueueRowsEl: $('np-queue-rows'),
  npEl: $('nowplaying'),
  npCoverEl: $('np-cover'),
  npCoverWrapEl: $('np-cover-wrap'),
  npTitleEl: $('np-title'),
  npLibBtn: null,
  npShuffleBtn: null,
  barLibBtn: null,
  npSubEl: $('np-sub'),
  npProvEl: $('np-prov'),
  barStateEl: $('player-state'),   // PARITY P2: audio-state pill (bar)
  npStateEl: $('np-state'),        // PARITY P2: audio-state pill (player)
  npGradeEl: $('np-grade'),        // PARITY P2: FAITH HD grade badge (house files)
  npHoldEl: $('np-hold'),          // PARITY P2: the stationary hold face
  npEqToggleEl: $('btn-np-eq'),    // PARITY P3: EQ console toggle
  npEqEl: $('np-eq'),              // PARITY P3: EQ console
  npEqPresetsEl: $('np-eq-presets'),
  npEqBandsEl: $('np-eq-bands'),
  npEqStateEl: $('np-eq-state'),
  npEqBypassEl: $('btn-np-eq-bypass'),
  npVizEl: $('np-viz'),            // PARITY P3: visualizer canvas
  npVmodeEl: $('np-vmode'),        // PARITY P4: video mode switch row
  npVmodeBtnEl: $('btn-np-vmode'), // PARITY P4: video mode switch
  npDoorsEl: $('np-doors'),        // PARITY P4: listen doors row
  npDoorsLinksEl: $('np-doors-links'),
  videoMode: 'video',              // PARITY P4: 'video' | 'audio' — the listener's standing face choice for dual-rendition tracks
   npImprintEl: $('np-imprint'),
  npEndedEl: $('np-ended'),
  npEndedLineEl: $('np-ended-line'),
  npSeekEl: $('np-seek'),
  npElapsedEl: $('np-elapsed'),
  npTotalEl: $('np-total'),
  npPlayBtn: $('btn-np-play'),
  npPrevBtn: $('btn-np-prev'),
  npNextBtn: $('btn-np-next'),
  npRepeatBtn: $('btn-np-repeat'),
  npBackLabelEl: $('np-back-label'),
  npQueueLabelEl: $('np-queue-label'),
  npQueueEl: $('np-queue'),
  npQueueRowsEl: $('np-queue-rows'),
  npLyricsToggleEl: $('btn-np-lyrics'),
  npLyricsEl: $('np-lyrics'),
  npLyricsBodyEl: $('np-lyrics-body'),
  npFilmEl: $('np-film'),
  npVideoSlotEl: $('np-video-slot'),
  videoEl: $('player-video'),
  npVolumeEl: $('np-volume'),
  engine: null,          // 'yt' | 'audio' | 'video' | null
  current: null,         // { title, sub, cover, youtubeId? , src? , video? }
  queue: [],             // [{ youtubeId, title, sub, cover, src?, video? }]
  qIndex: -1,
  queueLabel: '',
  yt: null,              // YT.Player instance
  ytReady: false,
  ytPending: null,       // videoId requested before the API was ready
  seeking: false,
  repeatMode: 'off',     // REPEAT ADDENDUM: 'off' | 'all' | 'one' (supersedes the G-03 boolean)
  shuffle: false,        // KAIRO-PARITY (2026-12-26): queue advance may shuffle; the NP face carries the toggle
  shuffleOrder: null,    // PLAYER PARITY (2026-12-29): the maintained shuffle play order (queue indices) — the queue list displays it and advance follows it; null = linear order
  WD_STALL_MS: 12000,    // ADVANCE CURE v2: frozen-position window (monotonic ms) before a stall is declared
  WD_SEEK_MAX_MS: 5000,  // ADVANCE CURE v2 (G4): a seek may suspend the watchdog at most this long
  WD_PRELOAD: false,     // ADVANCE CURE v2 (G7): preload is an INDEPENDENT leg — ships OFF; the watchdog lands first, preload is enabled later by flipping this one field
  _wdIntent: false,      // ADVANCE CURE v2 (G1): playback INTENT — armed by play decisions, disarmed only by explicit user pause / close / natural queue end; never read off audio.paused
  _wdBlocked: false,     // ADVANCE CURE v2 (G8): a NotAllowedError left an actionable resume state; the watchdog stands down until the next play decision
  _wdGen: 0,             // ADVANCE CURE v2 (G3): track/session generation — bumped on every source change; stale callbacks no-op
  _wdEndedGen: -1,       // PLAYTHROUGH CURE (2026-12-21): generation whose track-end the reconcile has already consumed — a late real 'ended' event for the same generation no-ops
  _wdVideoRetriedGen: -1, // PLAYTHROUGH CURE 2 (2026-12-22): generation whose video track already spent its one reload — the next video stall declaration falls back to the track's audio
  _wdResumedGen: -1,      // PLAYTHROUGH CURE 2 (2026-12-22): generation whose healthy paused track already spent its one in-place resume — the next stall declaration takes the error road
  _wdResumeCount: 0,     // QUEUE CURE (2026-12-28): in-place resumes spent on this generation (budget 3, refilled by fresh progress — a second OS pause mid-song no longer takes the error road)
  _wdPlayedGen: -1,      // QUEUE CURE (2026-12-28): generation that reached real playback ('playing') — a failure on a generation that never played counts toward the anti-burn hold
  _wdConsecFails: 0,     // QUEUE CURE (2026-12-28): consecutive queue entries that failed without ever playing
  _wdNetHold: false,     // QUEUE CURE (2026-12-28): anti-burn hold — the queue waits on the current track instead of skipping through the album while the network is down
  _wdNetRetryAt: 0,      // QUEUE CURE (2026-12-28): monotonic time of the next anti-burn hold retry
  _wdBlockedAt: 0,       // QUEUE CURE (2026-12-28): monotonic time the current G8 block began (timed un-park retries)
  _wdBlockedRetries: 0,  // QUEUE CURE (2026-12-28): timed play() retries spent on the current G8 block
  _wdDiedStreak: 0,      // REPEAT CURE (2026-12-29): consecutive tracks that played, then died before meaningful progress — the played-track half of the anti-burn gate (the never-played half is _wdConsecFails)
  _wdPlayStartPos: 0,    // REPEAT CURE (2026-12-29): playback position when the current track (re)started — the played-then-died streak judges progress from here
  _wdSkipTimes: [],      // REPEAT CURE (2026-12-29): monotonic times of recent error-funnel skips — the march fuse (>3 skips inside 10s engages the hold)
  _wdGestureArmed: false, // QUEUE CURE (2026-12-28): a one-shot any-gesture resume is armed for a G8 block
  _wdRecoveringGen: -1,  // ADVANCE CURE v2 (G3): generation with a recovery in flight (single-flight lease)
  _wdRecoveryAt: 0,      // ADVANCE CURE v2 (G3): monotonic time the in-flight recovery began
  _wdAttempts: 0,        // ADVANCE CURE v2 (G9): recovery attempts on the current generation
  _wdBasePos: -1,        // ADVANCE CURE v2 (G5): last MEANINGFUL progress position; -1 = not yet baselined for this track
  _wdLastProgress: 0,    // ADVANCE CURE v2 (G2/G5): monotonic time of the last meaningful progress
  _wdProgressGen: -1,    // ADVANCE CURE v2 (G7): generation that has established healthy playback (progress observed)
  _wdSeekSince: 0,       // ADVANCE CURE v2 (G4): monotonic time the in-flight seek was first observed
  _wdWasSeeking: false,  // ADVANCE CURE v2 (G5): a seek just ended — re-baseline on the next tick
  _wdTimer: null,        // ADVANCE CURE v2: the watchdog interval handle
  _wdPreloadEl: null,    // ADVANCE CURE v2 (G6): the ONE reusable detached preload element, owned by the player
  _wdPreloadSrc: '',     // ADVANCE CURE v2 (G6): src the preload element currently holds
  _wdPreloadPending: false, // ADVANCE CURE v2 (G7): a preload is owed once healthy playback is established
  _wdPreloadForGen: -1,  // ADVANCE CURE v2 (G7): generation the preload was serviced for
  _wdDiag: [],           // ADVANCE CURE v2 (G9): bounded diagnostic ring (last 30 events, console-level)
  ended: false,          // G-06: the ended state is a designed place
  buffering: false,      // G-05: loading shows on the play control only
  stageOpen: false,      // G-01: Stage (expanded now-playing) mode
  npOpen: false,         // Now Playing page (founder directive 2026-11-19)
  npContext: '',         // the list context the song was picked from
  npQueueOpen: false,    // queue panel inside the Now Playing page
  npLyricsOpen: false,   // lyrics panel inside the Now Playing page
  lyricsData: null,      // label-lyrics.json (null = not fetched yet)
  lyricsFetching: false,
  volume: 100,           // 0–100, applied to whichever engine is live

  /* ---------- face ---------- */
  emit() { window.dispatchEvent(new CustomEvent('faithplayer', { detail: this.state() })); },
  /* HIDE-WHEN-IDLE (founder order 2026-11-22): the dock exists on screen
     only while a track is loaded (playing, paused, or ended). setFace()
     is the single load funnel and close() the single unload, so these
     are the only two call sites. body.player-on reserves the dock's
     height in the page padding; without it the hidden bar leaves no gap. */
  syncDock() {
    const has = !!this.current;
    if (this.barEl) this.barEl.hidden = !has;
    document.body.classList.toggle('player-on', has);
  },
  /* Keep the same DOM media element while the canonical artist-film URL
     is unchanged. Replacing innerHTML on every song restarts the film. */
  _setCineFace(container, stillHtml, track, className) {
    const existing = container.querySelector('video.' + className);
    const cine = track.cine || '';
    if (cine && existing && existing.dataset.artistCine === cine && existing.dataset.failed !== '1') {
      // Leave the video connected, preserving its playback clock and listeners.
      for (const child of Array.from(container.childNodes)) {
        if (child !== existing) child.remove();
      }
      existing.insertAdjacentHTML('beforebegin', stillHtml);
      const poster = track.cover || track.artistArt || '';
      if (existing.getAttribute('poster') !== poster) existing.setAttribute('poster', poster);
      return;
    }
    if (existing) {
      existing.pause();
      if (existing.getAttribute('src')) {
        existing.removeAttribute('src');
        existing.load();
      }
    }
    container.innerHTML = stillHtml + (cine
      ? `<video class="${className}" muted loop playsinline preload="none" aria-hidden="true"></video>`
      : '');
    const film = cine ? container.querySelector('video.' + className) : null;
    if (film) {
      film.dataset.artistCine = cine;
      film.setAttribute('poster', track.cover || track.artistArt || '');
      if (className === 'mini-cine') film.addEventListener('error', () => {
        if (!film.getAttribute('src')) return;
        film.dataset.failed = '1';
        film.pause();
        film.removeAttribute('src');
        film.style.display = 'none';
      });
    }
  },
  setFace(track) {
    this.current = track;
    this.ended = false;
    const title = track.title || 'Untitled';
    this.titleEl.textContent = title;
    this.subEl.textContent = track.sub || '';
    /* NOW-PLAYING STAGE (now-playing-stage packet): the still chain --
       release cover, falling back ONCE to the artist portrait when
       the cover file fails, then the seal. Before this packet the
       seal was the default for every non-album play path; now it is
       the last resort, reached only when a track carries no art at
       any level. The one-shot data-fb flag makes the swap happen at
       most once, so a dead portrait still ends at the seal. */
    let stillHtml = '';
    if (track.cover) {
      stillHtml = track.artistArt
        ? `<img src="${track.cover}" alt="" data-fb="${track.artistArt}" onerror="if(this.dataset.fb){this.src=this.dataset.fb;this.dataset.fb='';}else{this.remove();}">`
        : `<img src="${track.cover}" alt="" onerror="this.remove()">`;
    } else if (track.artistArt) {
      stillHtml = `<img src="${track.artistArt}" alt="" onerror="this.remove()">`;
    }
    stillHtml += '<span>16:3</span>';
    this._setCineFace(this.coverEl, stillHtml, track, 'mini-cine');
    /* Stage face mirrors the bar: same exact cover, full identity (G-01). */
    this.stageTitleEl.textContent = title;
    this.stageSubEl.textContent = track.sub || '';
    // The retired Stage and Now Playing share the same cover element.
    // Let _setCineFace own that element so a track change preserves its film.
    if (this.stageCoverEl !== this.npCoverEl) this.stageCoverEl.innerHTML = stillHtml;
    /* Now Playing face mirrors too: same exact cover, full identity.
       The NP face alone also carries the artist cinematic tag when
       the track's artist has one -- muted, looped, pointer-transparent,
       and born with NO src (preload="none"): syncCine() is the only
       code that ever assigns it a source, under the SS5 gates. Its
       poster is the best still, so the element is invisible until
       it moves; a load error hides it and the still chain stands. */
    this.npTitleEl.textContent = title;
    this.syncLibHeart(track);
    this.npSubEl.textContent = track.sub || '';
    this._setCineFace(this.npCoverEl, stillHtml, track, 'np-cine');
    /* G-07 provenance: the source fact rides the face. Wording is Faith's
       (full songs) — the video engine reads Official music video; the
       YouTube and direct-file engines read Full song · YouTube. */
    const prov = this.engine === 'yt' ? 'Full song · YouTube'
      : this.engine === 'audio' ? 'Full song'
      : this.engine === 'video' ? 'Official music video' : '';
    this.provEl.hidden = !prov;
    this.stageProvEl.hidden = !prov;
    this.npProvEl.hidden = !prov;
    if (prov) {
      this.provEl.textContent = prov;
      this.stageProvEl.textContent = prov;
      this.npProvEl.textContent = prov;
    }
     /* LABEL IMPRINT (16:3 Faith Records, LABEL-PAGE-SPEC placement 5):
        when the duo's track is on the face, the Now Playing page carries
        the imprint line linking to the label page (#/records). */
    if (this.npImprintEl) this.npImprintEl.hidden = !['Malachi & Amara Grace', 'Malachi feat. Amara Grace'].includes(track.sub || '');
       this.coverEl.disabled = false;
    this.titleEl.disabled = false;
    this.coverEl.setAttribute('aria-label', `Open now playing: ${title}`);
    this.titleEl.setAttribute('aria-label', `Open now playing: ${title}`);
    this.stageEndedEl.hidden = true;
    this.npEndedEl.hidden = true;
    this.syncTransport(false);
    this.syncDock();
    this.renderQueue();
    this.renderNpQueue();
    this.syncVideoSurface();
    this.syncCine();
    this.syncMiniCine();
    this.syncLyrics();
    this.syncRepeat();
    this.syncFaceTruth();
    this.syncEqFace();
    this.syncViz();
    this._msMetadata();
    this._msPlayback();
    this.emit();
  },
  /* MUSIC VIDEO surface sync — the ONLY place the video slot and the
     Now Playing cover trade places. A video track: slot shown, cover
     hidden, page flagged has-video (the ambience film stands down).
     Anything else: slot hidden, cover stands — the pre-video behavior,
     byte for byte. The <video> element itself never moves; it is a
     permanent child of the slot, so hiding the page never interrupts
     the song. */
  syncVideoSurface() {
    const hasVideo = !!(this.current && this.current.video);
    if (this.npVideoSlotEl) this.npVideoSlotEl.hidden = !hasVideo;
    if (this.npCoverWrapEl) this.npCoverWrapEl.hidden = hasVideo;
    if (this.npCoverEl) this.npCoverEl.hidden = hasVideo;
    if (this.npEl) this.npEl.classList.toggle('has-video', hasVideo);
  },
  /* ARTIST CINEMATIC sync -- the ONLY place the Now Playing stage's
     cinematic element is loaded, played, paused, or released
     (mirrors syncVideoSurface's one-owner discipline). The element
     is an ambient visual, never an engine: no transport method
     references it, it is muted in markup and as a property here,
     and the asset itself carries no audio track -- the song's own
     element stays the one playback source, start to finish. Closing
     the page pauses only the visual. Show gates (CINE-PLAYBACK-CURE,
     founder directive 2026-12-20 -- "artists on the site need their
     cinematic player going"): the track carries a cinematic - the
     NP page is open - the engine is not the music-video engine and
     the track has no music video - the tab is visible. That is the
     whole list. The SS5 prefers-reduced-motion and Save-Data gates
     are REMOVED: on a real phone each one silently froze the film
     forever (the element is born with no src, the stand-down path
     also strips it, and the poster IS the still -- so a gated phone
     showed a portrait, no error, no affordance, indistinguishable
     from "no cinematic exists"). Save-Data on Android Chrome now
     follows the system Data Saver switch on metered connections,
     and reduced motion follows the system Remove-animations switch:
     ordinary phone settings, not edge cases. The protections that
     remain are structural, not signal-based: the element is born
     with preload="none" and no src, so a song picked and never
     opened still costs zero video bytes; the source is released
     the moment the page closes or the tab hides; the film itself
     is a short muted loop of a few MB. A browser that refuses
     script-started playback (gesture-gated WebViews) arms a
     one-tap retry instead of standing down in silence. */
  syncCine() {
    const el = this.npCoverEl ? this.npCoverEl.querySelector('video.np-cine') : null;
    const t = this.current;
    const show = !!(el && t && t.cine && this.npOpen && this.engine !== 'video' && !t.video
      && !document.hidden && el.dataset.failed !== '1');
    if (this.npEl) this.npEl.classList.toggle('has-cine', show);
    this._cineAudioState = this.audioState();
    if (!el) return;
    if (show) {
      if (this.npFilmEl) this.npFilmEl.pause();
      el.muted = true;
      el.defaultMuted = true;
      if (el.volume !== 0) el.volume = 0;
      if (!el.dataset.cinematicVolumeGuard) {
        el.dataset.cinematicVolumeGuard = '1';
        el.addEventListener('volumechange', () => {
          if (!el.defaultMuted) el.defaultMuted = true;
          if (!el.muted) el.muted = true;
          if (el.volume !== 0) el.volume = 0;
        });
      }
      el.style.objectPosition = t.cineFocus || '50% 22%';
      // Match Kairo: the full-stage film follows the actual audio state.
      const playing = this.audioState() === 'Playing';
      if (!el.dataset.cineErrorBound) {
        el.dataset.cineErrorBound = '1';
        el.addEventListener('error', () => {
          if (!el.getAttribute('src')) return;
          el.dataset.failed = '1';
          el.pause();
          el.removeAttribute('src');
          el.style.display = 'none';
          if (this.npCoverEl.querySelector('video.np-cine') === el) {
            this.npEl.classList.remove('has-cine');
            this.syncViz();
          }
        });
      }
      if (el.style.display === 'none') el.style.display = '';
      if (el.getAttribute('src') !== t.cine) el.src = t.cine;
      if (!playing) { el.pause(); return; }
      const p = el.play();
      if (p && p.catch) p.catch(() => { this.armCineGestureRetry(); /* poster/still stands until the next tap -- ambience only */ });
      /* ROUND-2 HARDENING (2026-12-20): a gesture-gated WebView can
         swallow a script-started play() WITHOUT rejecting its promise
         -- the element simply stays paused, the catch above never
         fires, and the film froze in silence on exactly the in-app
         browsers the walks test with. Verify the play actually took:
         a beat later, if the element is STILL paused while every show
         condition still holds for this same cinematic, arm the same
         one-tap retry. A play that took flips paused to false at
         once (even while buffering), so a true paused here means the
         play never landed. */
      const cineSrc = t.cine;
      setTimeout(() => {
        if (el.paused && el.getAttribute('src') === cineSrc && this.npOpen
          && this.current && this.current.cine === cineSrc && !document.hidden
          && this.audioState() === 'Playing' && el.dataset.failed !== '1') {
          this.armCineGestureRetry();
        }
      }, 400);
    } else {
      el.pause();
      if (el.getAttribute('src')) { el.removeAttribute('src'); el.load(); }
    }
  },
  /* MINI CINEMATIC sync (PARITY P5, founder Addenda 3+5) — the bar
     thumb's small living treatment: the current track's artist
     cinematic in miniature, moving WITH the music (it plays only
     while the song plays). It is never the film and never the
     music video — a video-engine track's bar stays cover-led (the
     2026-12-06 ruling) — and the movie itself lives only in the
     playlist player. Gates mirror syncCine's proven list (the
     CINE-PLAYBACK-CURE removed signal gates house-wide; the same
     law holds in miniature): the track carries a cine, the engine
     is not the video engine, the tab is visible. The element is
     born src-less inside setFace; this is the only code that ever
     loads, plays, pauses, or releases it. */
  syncMiniCine() {
    const el = this.coverEl ? this.coverEl.querySelector('video.mini-cine') : null;
    if (!el) return;
    const t = this.current;
    const show = !!(t && t.cine && this.engine !== 'video' && !t.video && !document.hidden && el.dataset.failed !== '1');
    if (!show) {
      el.pause();
      if (el.getAttribute('src')) { el.removeAttribute('src'); el.load(); }
      return;
    }
    el.muted = true;
    el.defaultMuted = true;
    if (el.volume !== 0) el.volume = 0;
    if (!el.dataset.cinematicVolumeGuard) {
      el.dataset.cinematicVolumeGuard = '1';
      el.addEventListener('volumechange', () => {
        if (!el.defaultMuted) el.defaultMuted = true;
        if (!el.muted) el.muted = true;
        if (el.volume !== 0) el.volume = 0;
      });
    }
    el.style.objectPosition = t.cineFocus || '50% 22%';
    if (el.style.display === 'none') el.style.display = '';
    if (el.getAttribute('src') !== t.cine) el.src = t.cine;
    const playing = this.engine === 'audio' ? !this.audio.paused
      : this.engine === 'yt' && this.ytReady ? this.yt.getPlayerState() === 1 : false;
    if (playing) { const p = el.play(); if (p && p.catch) p.catch(() => { /* poster/still stands — ambience only */ }); }
    else el.pause();
  },
  /* CINE GESTURE RETRY: if the browser refused the script-started
     play() above (a WebView that requires a user gesture for media),
     the member's next tap anywhere retries once -- the transport
     controls themselves are taps inside this page, so the film
     joins on the first interaction instead of never. Armed at most
     once per refusal; the retry is just syncCine again, which
     re-reads every show condition before touching the element. */
  armCineGestureRetry() {
    if (this._cineRetryArmed) return;
    this._cineRetryArmed = true;
    const retry = () => {
      this._cineRetryArmed = false;
      document.removeEventListener('pointerdown', retry, true);
      document.removeEventListener('touchend', retry, true);
      this.syncCine();
    };
    document.addEventListener('pointerdown', retry, true);
    document.addEventListener('touchend', retry, true);
  },
  /* LYRICS sync — the toggle + panel inside the Now Playing page,
     synced from setFace exactly like the video surface. The data file
     is keyed by track src, the identity every label play path already
     puts on the face, so no hub code changes and a lyric-less track
     (every Listen/YouTube track included) can never show a dead
     button. The panel is filled with textContent: the words render
     as written, never as markup. Guarded throughout: an older
     index.html without the elements leaves every path a no-op. */
  lyricsEntry() {
    if (!this.current || !this.current.src || !this.lyricsData) return null;
    return this.lyricsData.tracks[this.current.src] || null;
  },
  ensureLyrics() {
    if (this.lyricsData || this.lyricsFetching) return;
    this.lyricsFetching = true;
    fetch('assets/data/label-lyrics.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { this.lyricsData = (d && d.tracks) ? d : { tracks: {} }; this.syncLyrics(); })
      .catch(() => { this.lyricsData = { tracks: {} }; });
  },
  syncLyrics() {
    const entry = this.lyricsEntry();
    const has = !!entry;
    if (!has) this.npLyricsOpen = false;
    if (this.npLyricsToggleEl) {
      this.npLyricsToggleEl.hidden = !has;
      this.npLyricsToggleEl.setAttribute('aria-expanded', String(this.npLyricsOpen && has));
    }
    const show = this.npOpen && this.npLyricsOpen && has;
    if (this.npLyricsEl) this.npLyricsEl.hidden = !show;
    if (this.npLyricsBodyEl) this.npLyricsBodyEl.textContent = show ? entry.text : '';
  },
  /* Stop + clear the video engine's element (engine switches and
     close). Guarded: an older index.html without the slot leaves
     videoEl null and video tracks fall back to their audio src. */
  _stopVideo() {
    const v = this.videoEl;
    if (!v) return;
    v.pause();
    if (v.getAttribute('src')) { v.removeAttribute('src'); v.load(); }
  },
  /* Load a video track into the video engine. The element is the
     source: its own clock drives position(), seek, and the ticker,
     exactly like the <audio> element does for direct-file tracks. */
  _loadVideo(track) {
    if (this.yt && this.ytReady) this.yt.stopVideo();
    this.audio.pause();
    this.engine = 'video';
    this.ended = false;
    this.stageEndedEl.hidden = true;
    this.npEndedEl.hidden = true;
    const v = this.videoEl;
    if (!this.current || this.current.video !== track.video) v.src = track.video;
    v.poster = track.cover || '';
    this.setFace(track);
    this.syncTransport();
    this.renderQueue();
    this.renderNpQueue();
    this.applyVolume();
    /* PLAYTHROUGH CURE — HUNK 3: the play() rejection is no
       longer swallowed. It routes to the SAME surface the audio
       funnels use (G8): a NotAllowedError parks the player in
       the actionable resume state instead of stranding the
       queue in silence; an AbortError no-ops; a source failure
       routes into onTrackError — whose reload leg is audio-only,
       so a video failure takes the announced skip / ended path
       directly. Judged against this generation, like every
       other funnel (G3). */
    const lvGen = this._wdGen;
    const pr = v.play();
    if (pr && pr.catch) pr.catch((e) => {
      /* PLAYTHROUGH CURE 2 (2026-12-22): a QUEUED video track
         whose play() the surface refuses (NotAllowedError —
         the gesture-gated WebView blesses the audio element
         the listener tapped, not this fresh video element)
         falls back to the track's own audio on that blessed
         element: the song plays and the album finishes,
         instead of the queue dying in silence at the video
         track. The single-play video door keeps the G8 park
         (a human picked that film; the resume state is the
         honest answer there), and every other rejection
         class routes exactly as HUNK 3 wrote it. */
      const qt = this.qIndex >= 0 ? this.queue[this.qIndex] : null;
      if (e && e.name === 'NotAllowedError' && qt && qt.src) {
        this._wdVideoFallbackAudio(lvGen);
        return;
      }
      this._wdPlayRejected(e, lvGen);
    });
    this.emit();
  },
  setPlayingUI(playing) {
    const glyph = playing ? '⏸' : '▶';
    this.playBtn.textContent = glyph;
    this.play2Btn.textContent = glyph;
    this.npPlayBtn.textContent = glyph;
    this.syncTransport(playing);
    this.syncFaceTruth();
    this.syncCine();
    this.syncMiniCine();
    this._msPlayback();
  },
  /* G-05: buffering shows on the play control only — no fake percentages. */
  setBuffering(on) {
    this.buffering = !!on;
    this.playBtn.classList.toggle('buffering', this.buffering);
    this.play2Btn.classList.toggle('buffering', this.buffering);
    this.npPlayBtn.classList.toggle('buffering', this.buffering);
    this.syncFaceTruth();
  },
  /* ---------- FACE-TRUTH PACK (PLAYER PARITY P2, gaps #3 #4 #11) ----
     Every face tells the same truth about the audio: a STATE PILL
     (what the rendition is doing right now), a GRADE BADGE (FAITH HD
     on the house's own files — the house's own grade, exactly
     Kairo's "Kairo HD" law; absent, never greyed, on a YouTube
     rendition the house did not master), and a stationary HOLD FACE
     while the anti-burn hold is engaged. All reads are face-side:
     the watchdog's state is observed, never written, from here. */
  audioState() {
    if (!this.current) return '';
    if (this._wdNetHold) return 'Holding your place';
    if (this.ended) return 'Ended';
    const elErr = (this.engine === 'audio' && this.audio && this.audio.error)
      || (this.engine === 'video' && this.videoEl && this.videoEl.error);
    if (elErr) return "Didn't play";
    if (this.buffering) return 'Loading';
    const playing = this.engine === 'yt' && this.ytReady ? this.yt.getPlayerState() === 1
      : this.engine === 'audio' ? !this.audio.paused
      : this.engine === 'video' && this.videoEl ? !this.videoEl.paused : false;
    return playing ? 'Playing' : 'Paused';
  },
  syncFaceTruth() {
    const state = this.audioState();
    for (const el of [this.barStateEl, this.npStateEl]) {
      if (!el) continue;
      el.hidden = !state;
      if (state) { el.textContent = state; el.setAttribute('aria-label', `Audio state: ${state}`); }
    }
    /* The grade is the house's claim about its own file: house-file
       (audio) engine only. A video premiere's grade rides its film;
       a YouTube rendition is not the house's master. */
    if (this.npGradeEl) this.npGradeEl.hidden = !(this.current && this.engine === 'audio');
    if (this.npHoldEl) this.npHoldEl.hidden = !(this._wdNetHold && this.current);
    this.syncVideoMode();
    this.syncDoors();
  },
  /* ---------- VIDEO MODE + LISTEN DOORS (PLAYER PARITY P4) ---------
     Gap #12: a track carrying BOTH the film and the house file gets
     the labeled switch — "FULL SONG — Official video" — and the
     standing choice governs queue plays (playAt reads videoMode)
     and flips the current track at its position. An explicit WATCH
     tap (play()'s video branch) always opens the film: the switch
     never overrules a deliberate watch.
     Gap #13: listen doors render ONLY from doors that exist. The
     Faith catalog carries no external streaming links (audited
     2026-12-29: zero in records.js + label-artists.json), so the
     one real door is YouTube for YouTube-engine tracks. House
     tracks carry no door — the house file IS the full track, on
     the house's own player; inventing a door would be fabrication. */
  syncVideoMode() {
    /* The queue entry is the truth for dual rendition: playAt's
       audio branch faces the track WITHOUT its video field, so
       current alone would hide the switch exactly while the
       listener sits in audio mode on a dual track. */
    const q = this.qIndex >= 0 ? this.queue[this.qIndex] : null;
    const dual = !!((q && q.video && q.src) || (this.current && this.current.video && this.current.src));
    if (this.npVmodeEl) this.npVmodeEl.hidden = !dual;
    if (dual && this.npVmodeBtnEl) {
      const v = this.videoMode === 'video';
      this.npVmodeBtnEl.textContent = v ? 'Official video' : 'House audio';
      this.npVmodeBtnEl.setAttribute('aria-pressed', String(v));
      this.npVmodeBtnEl.setAttribute('aria-label', v
        ? 'Showing the official video. Tap for the house audio'
        : 'Playing the house audio. Tap for the official video');
    }
  },
  setVideoMode(mode) {
    if (mode === this.videoMode) return;
    this.videoMode = mode;
    const q = this.qIndex >= 0 ? this.queue[this.qIndex] : null;
    const t = (q && q.video && q.src) ? q : this.current;
    if (!t || !t.video || !t.src) { this.syncVideoMode(); return; }
    /* Flip the current track at its position: capture, reload the
       other rendition through the normal play roads, restore. */
    const pos = this.position().t || 0;
    const restore = (el) => {
      if (!el || pos <= 0) return;
      const once = () => { try { el.currentTime = pos; } catch (e) {} el.removeEventListener('loadedmetadata', once); };
      el.addEventListener('loadedmetadata', once);
    };
    if (this.qIndex >= 0) {
      this.playAt(this.qIndex);
      restore(mode === 'video' ? this.videoEl : this.audio);
    } else if (mode === 'video') {
      this.play(t); /* the film door — opens the theater (already open) */
      restore(this.videoEl);
    } else {
      const audioTrack = Object.assign({}, t); delete audioTrack.video;
      this.play(audioTrack);
      restore(this.audio);
    }
    this.syncVideoMode();
  },
  syncDoors() {
    if (!this.npDoorsEl || !this.npDoorsLinksEl) return;
    const id = this.current && this.current.youtubeId ? this.current.youtubeId : null;
    if (id === this._doorsFor) { this.npDoorsEl.hidden = !id; return; }
    this._doorsFor = id;
    this.npDoorsLinksEl.innerHTML = '';
    if (id) {
      const a = document.createElement('a');
      a.href = `https://www.youtube.com/watch?v=${id}`;
      a.target = '_blank'; a.rel = 'noopener';
      a.textContent = 'YouTube';
      this.npDoorsLinksEl.append(a);
    }
    this.npDoorsEl.hidden = !id;
  },
  /* ---------- EQ + VISUALIZER (PLAYER PARITY P3, gaps #1 #2) -------
     Kairo's instrument, mirrored: the same 10 ISO bands, the same
     six preset curves (their shipped eq-presets table, verbatim —
     preset names are taste labels, never claims about the
     recording), the same chain: source → 10 biquads → analyser →
     gain → destination. House files only: the graph hangs off the
     <audio> element, so the YouTube and video engines never carry
     it, and the console + visualizer are ABSENT (never greyed) for
     a rendition the graph cannot hear — Kairo's own law. The
     faith-films bucket answers CORS for the house origin (verified
     2026-12-29), and the element runs crossOrigin="anonymous" from
     init, so the graph hears the real signal, not silence. The EQ
     shapes playback; that is all it ever claims. */
  EQ_FREQS: [31, 62, 125, 250, 500, 1000, 2000, 4000, 8000, 16000],
  EQ_LABELS: ['31', '62', '125', '250', '500', '1k', '2k', '4k', '8k', '16k'],
  EQ_PRESETS: [
    { id: 'flat', name: 'Flat', gains: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
    { id: 'bass-stage', name: 'Bass Stage', gains: [8, 7, 5, 2, 0, 0, 0, 0, 0, 0] },
    { id: 'vocal-forward', name: 'Vocal Forward', gains: [-3, -2, 0, 2, 4, 5, 4, 3, 1, 0] },
    { id: 'night-drive', name: 'Night Drive', gains: [5, 4, 3, 1, 0, -1, 0, 1, 2, 3] },
    { id: 'acoustic-air', name: 'Acoustic Air', gains: [-2, -1, 0, 1, 2, 2, 3, 4, 4, 5] },
    { id: 'full-stage', name: 'Full Stage', gains: [6, 5, 4, 2, 1, 2, 3, 4, 5, 6] },
  ],
  eqCtx: null, eqNodes: null, eqBuilt: false,
  eqCurve: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], eqBypass: false, eqOpen: false, _eqRaf: 0,
  eqAvailable() { return this.engine === 'audio' && !!this.current; },
  ensureEqGraph() {
    if (this.eqNodes) { if (this.eqCtx && this.eqCtx.state === 'suspended') this.eqCtx.resume(); return true; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC || !this.audio) return false;
      const ctx = new AC();
      const source = ctx.createMediaElementSource(this.audio);
      const filters = this.EQ_FREQS.map((f, i) => {
        const b = ctx.createBiquadFilter();
        b.type = i === 0 ? 'lowshelf' : i === this.EQ_FREQS.length - 1 ? 'highshelf' : 'peaking';
        b.frequency.value = f;
        if (b.type === 'peaking') b.Q.value = 1.1;
        b.gain.value = this.eqBypass ? 0 : this.eqCurve[i];
        return b;
      });
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048; analyser.smoothingTimeConstant = 0.78;
      const gain = ctx.createGain(); gain.gain.value = this.volume / 100;
      let node = source;
      for (const b of filters) { node.connect(b); node = b; }
      node.connect(analyser); analyser.connect(gain); gain.connect(ctx.destination);
      this.audio.volume = 1; /* the graph's gain owns the level from here */
      this.eqCtx = ctx; this.eqNodes = { source, filters, analyser, gain };
      return true;
    } catch (e) { return false; }
  },
  applyEq() {
    if (!this.eqNodes) return;
    const t = this.eqCtx.currentTime;
    this.eqNodes.filters.forEach((b, i) => b.gain.setTargetAtTime(this.eqBypass ? 0 : this.eqCurve[i], t, 0.03));
    this.syncEqFace();
  },
  eqPresetName() {
    if (this.eqBypass) return 'Bypassed';
    const m = this.EQ_PRESETS.find((p) => p.gains.every((g, i) => g === this.eqCurve[i]));
    return m ? m.name : 'Custom';
  },
  buildEqConsole() {
    if (this.eqBuilt || !this.npEqPresetsEl || !this.npEqBandsEl) return;
    this.eqBuilt = true;
    for (const p of this.EQ_PRESETS) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'np-eq-preset'; b.dataset.preset = p.id; b.textContent = p.name;
      b.addEventListener('click', () => { this.eqCurve = p.gains.slice(); this.eqBypass = false; this.applyEq(); });
      this.npEqPresetsEl.append(b);
    }
    this.EQ_FREQS.forEach((f, i) => {
      const col = document.createElement('div');
      col.className = 'np-eq-band';
      const meter = document.createElement('div');
      meter.className = 'np-eq-meter'; meter.dataset.band = String(i);
      const fill = document.createElement('div');
      fill.className = 'np-eq-meter-fill'; meter.append(fill);
      const slider = document.createElement('input');
      slider.type = 'range'; slider.min = '-12'; slider.max = '12'; slider.step = '0.5'; slider.value = '0';
      slider.className = 'np-eq-slider'; slider.dataset.band = String(i);
      slider.setAttribute('aria-label', `EQ ${this.EQ_LABELS[i]} Hz band`);
      slider.addEventListener('input', () => {
        this.eqCurve[i] = Math.max(-12, Math.min(12, +slider.value || 0));
        this.eqBypass = false;
        this.applyEq();
      });
      const val = document.createElement('span');
      val.className = 'np-eq-val'; val.dataset.band = String(i); val.textContent = '0';
      const lab = document.createElement('span');
      lab.className = 'np-eq-lab'; lab.textContent = this.EQ_LABELS[i];
      col.append(meter, slider, val, lab);
      this.npEqBandsEl.append(col);
    });
  },
  syncEqFace() {
    const avail = this.eqAvailable();
    if (this.npEqToggleEl) {
      this.npEqToggleEl.hidden = !avail;
      this.npEqToggleEl.setAttribute('aria-expanded', String(this.eqOpen && avail));
    }
    if (this.npEqEl) this.npEqEl.hidden = !(avail && this.eqOpen);
    if (avail && this.eqOpen) {
      this.buildEqConsole();
      if (this.eqBuilt) {
        this.npEqBandsEl.querySelectorAll('.np-eq-slider').forEach((s) => { s.value = String(this.eqCurve[+s.dataset.band]); });
        this.npEqBandsEl.querySelectorAll('.np-eq-val').forEach((v) => { const g = this.eqCurve[+v.dataset.band]; v.textContent = (g > 0 ? '+' : '') + g; });
        this.npEqPresetsEl.querySelectorAll('.np-eq-preset').forEach((b) => b.classList.toggle('on', !this.eqBypass && this.eqPresetName() === b.textContent));
      }
      if (this.npEqStateEl) this.npEqStateEl.textContent = this.eqPresetName();
      if (this.npEqBypassEl) this.npEqBypassEl.setAttribute('aria-pressed', String(this.eqBypass));
    }
    this._eqKick();
  },
  /* The visualizer: real analyser bars in the cinematic zone while
     a house file plays and neither the artist cinematic nor a music
     video owns the zone. Reduced motion stands it down — the cover
     still is the face. */
  vizShown() {
    return !!(this.npVizEl && this.npOpen && this.engine === 'audio' && this.current
      && !this.current.video && (!this.current.cine || this.npCoverEl?.querySelector('video.np-cine')?.dataset.failed === '1')
      && !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  },
  syncViz() {
    const show = this.vizShown();
    if (this.npVizEl) this.npVizEl.hidden = !show;
    if (show) this.ensureEqGraph();
    this._eqKick();
  },
  _eqKick() {
    const want = !!(this.eqNodes && (this.vizShown() || (this.eqOpen && this.eqAvailable())));
    if (want && !this._eqRaf) {
      const step = () => { this._eqRaf = requestAnimationFrame(step); this._eqDraw(); };
      this._eqRaf = requestAnimationFrame(step);
    } else if (!want && this._eqRaf) {
      cancelAnimationFrame(this._eqRaf); this._eqRaf = 0;
    }
  },
  _eqDraw() {
    const an = this.eqNodes && this.eqNodes.analyser;
    if (!an) return;
    const data = new Uint8Array(an.frequencyBinCount);
    an.getByteFrequencyData(data);
    const binHz = (this.eqCtx.sampleRate / 2) / an.frequencyBinCount;
    const levelAt = (f) => {
      const lo = Math.max(1, Math.floor((f / 1.414) / binHz));
      const hi = Math.min(data.length - 1, Math.ceil((f * 1.414) / binHz));
      let m = 0;
      for (let b = lo; b <= hi; b++) if (data[b] > m) m = data[b];
      return m / 255;
    };
    if (this.eqOpen && this.npEqBandsEl) {
      this.npEqBandsEl.querySelectorAll('.np-eq-meter-fill').forEach((fill) => {
        fill.style.height = `${Math.round(levelAt(this.EQ_FREQS[+fill.parentElement.dataset.band]) * 100)}%`;
      });
    }
    const cv = this.npVizEl;
    if (cv && !cv.hidden) {
      const g = cv.getContext('2d');
      if (g) {
        const W = cv.width, H = cv.height;
        g.clearRect(0, 0, W, H);
        const bars = 28, bw = W / bars;
        for (let i = 0; i < bars; i++) {
          const f = 40 * Math.pow(14000 / 40, i / (bars - 1));
          const v = levelAt(f);
          const h = Math.max(3, v * (H - 30));
          const grad = g.createLinearGradient(0, H - h, 0, H);
          grad.addColorStop(0, 'rgba(243,225,158,.95)');
          grad.addColorStop(1, 'rgba(212,175,55,.45)');
          g.fillStyle = grad;
          g.fillRect(i * bw + 2, H - h, bw - 4, h);
        }
      }
    }
  },
  /* G-04 (no dead controls) + G-08 (accessible names carry the claim):
     prev/next/play/close render only when they can act, and their names
     name the track they act on. */
  syncTransport(playing) {
    const has = !!this.current;
    const title = has ? (this.current.title || 'Untitled') : '';
    const isPlaying = typeof playing === 'boolean' ? playing
      : (this.engine === 'yt' && this.ytReady ? this.yt.getPlayerState() === 1
        : this.engine === 'audio' ? !this.audio.paused
        : this.engine === 'video' && this.videoEl ? !this.videoEl.paused : false);
    for (const b of [this.playBtn, this.play2Btn, this.npPlayBtn]) {
      b.hidden = !has;
      b.setAttribute('aria-label', !has ? 'Play'
        : this.ended ? `Replay ${title}`
        : isPlaying ? `Pause ${title}` : `Play ${title}`);
    }
    this.closeBtn.hidden = !has;
    /* PLAYER PARITY (2026-12-29): under shuffle, Previous/Next name
       the PLAY ORDER's neighbors — the same order the queue list
       displays — never the linear neighbors. */
    const ord = (this.shuffle && this.shuffleOrder) ? this.shuffleOrder : null;
    const ordPos = ord ? ord.indexOf(this.qIndex) : -1;
    const prevIdx = ord ? (ordPos > 0 ? ord[ordPos - 1] : -1)
      : (this.qIndex > 0 ? this.qIndex - 1 : -1);
    const nextIdx = ord ? (ordPos >= 0 && ordPos + 1 < ord.length ? ord[ordPos + 1] : -1)
      : (this.qIndex + 1 < this.queue.length ? this.qIndex + 1 : -1);
    const prevTitle = prevIdx >= 0 ? this.queue[prevIdx].title : null;
    const nextT = nextIdx >= 0 ? this.queue[nextIdx] : null;
    /* PLAYER PARITY: Prev renders whenever a track is loaded (Kairo's
       always-rendered prev) — with no previous song it restarts the
       current one, the founder's 2026-12-06 ruling, on every engine. */
    const prevOk = has;
    for (const b of [this.prevBtn, this.prev2Btn, this.npPrevBtn]) {
      b.hidden = !prevOk;
      b.setAttribute('aria-label', prevTitle !== null ? `Previous: ${prevTitle}` : `Restart ${title}`);
    }
    /* Repeat-all wraps at the queue's end, so Next stays live
       there too — and its name names the track it will play. */
    const wrapT = !nextT && this.repeatMode === 'all' && this.queue.length > 0
      ? this.queue[ord ? ord[0] : 0] : null;
    for (const b of [this.nextBtn, this.next2Btn, this.npNextBtn]) {
      b.hidden = !(nextT || wrapT);
      b.setAttribute('aria-label', nextT ? `Next: ${nextT.title}`
        : wrapT ? `Next: ${wrapT.title}` : 'Next track');
    }
    this.syncRepeat();
  },
  /* REPEAT ADDENDUM: every repeat face shows the live mode the
     same way — the mode rides the button as data-repeat, CSS
     paints it (dim off / gold all / gold + ¹ badge one), and
     the accessible name names the mode and the tap result.
     Guarded like the lyrics sync: a face an older index.html
     lacks is skipped, never fatal. */
  syncRepeat() {
    const mode = this.repeatMode;
    const label = mode === 'all' ? 'Repeat all — on. Tap for repeat one'
      : mode === 'one' ? 'Repeat one — on. Tap to turn repeat off'
      : 'Repeat off. Tap for repeat all';
    for (const b of [this.barRepeatBtn, this.repeatBtn, this.npRepeatBtn]) {
      if (!b) continue;
      b.dataset.repeat = mode;
      b.classList.toggle('on', mode !== 'off');
      b.setAttribute('aria-pressed', String(mode !== 'off'));
      b.setAttribute('aria-label', label);
    }
  },
  /* G-02: the visible queue — current track first, then up next, labeled
     from the queue's own source (queueLabel: artist or door today, album
     when the album view lands). Rows are playable tracks only — the queue
     holds nothing else by construction — and tapping a row jumps. */
  /* PLAYER PARITY (2026-12-29): one queue surface — the playlist
     player's inline song list. The legacy Stage renderer delegates. */
  renderQueue() { this.renderNpQueue(); },
  /* ---------- The player (Stage retired into it, 2026-12-29) ---------- */
  openStage() { this.openNowPlaying(); },
  closeStage() { this.stageOpen = false; },

  /* ---------- Now Playing page (founder directive 2026-11-19) ----------
     Picking a song opens this dedicated full-screen view of the SAME
     engine — no reload, no restart; the hub underneath is untouched, so
     Back lands on the exact list (position included) the song came
     from. The scene is ambience: a cinematic concert-crowd film that
     lazy-loads on first open; reduced motion keeps the poster still. */
  openNowPlaying(context) {
    if (!this.current) return;
    this.npContext = context || this.queueLabel
      || (this.current.sub ? this.current.sub.split(' · ')[0] : '') || 'Listen';
    this.npBackLabelEl.textContent = this.npContext;
    this.npOpen = true;
    this.npEl.hidden = false;
    document.body.classList.add('np-open');
    this.startFilm();
    this.syncCine();
    this.renderNpQueue();
    this.ensureLyrics();
    this.syncLyrics();
    this.syncEqFace();
    this.syncViz();
    this.emit();
  },
  closeNowPlaying() {
    if (!this.npOpen) return;
    this.npOpen = false;
    this.npEl.hidden = true;
    document.body.classList.remove('np-open');
    if (this.npFilmEl) this.npFilmEl.pause();
    this.syncCine();
    this.syncViz();
    this.emit();
  },
  startFilm() {
    /* CONVERGENCE (2026-12-30): RETIRED — no film behind the player.
       The cinematic movie lives only in the playlist player’s
       cinematic zone (Addendum 5), and the player stands on plain
       dark ground, exactly as Kairo’s converged player (their
       ChillBackdrop retirement, spec Q3). The concert-crowd
       ambience film no longer loads or plays; the element stays
       in the markup, stood down in CSS, and its pause calls in
       closeNowPlaying/setFace remain valid no-ops against it. */
    return;
  },
  /* PLAYER PARITY (2026-12-29): the order the queue list displays —
     the play order. Under shuffle it is the maintained shuffle order;
     otherwise the queue's own order. Advance (next/onEnded via
     shuffledNextIndex) follows this same order, so what the listener
     sees is what plays. */
  displayOrder() {
    if (this.shuffle && this.shuffleOrder && this.shuffleOrder.length === this.queue.length) return this.shuffleOrder;
    return this.queue.map((_, i) => i);
  },
  /* The song list inside the player: from the current track forward
     in play order, current track marked, labeled from the queue's own
     source (G-02) — "Up next — from <source>". It stands inline under
     the transport (no toggle):
     opening an album, a playlist, or a song opens THIS player, and
     the songs are simply there. Tapping a row jumps and stays in the
     player. */
  renderNpQueue() {
    const hasQ = this.queue.length > 0 && this.qIndex >= 0;
    const show = this.npOpen && hasQ;
    this.npQueueEl.hidden = !show;
    if (!show) { this.npQueueRowsEl.innerHTML = ''; return; }
    const from = this.queueLabel || (this.current && this.current.sub) || '';
    if (this.npQueueLabelEl) this.npQueueLabelEl.textContent = this.queueLabel ? `Up next — from ${this.queueLabel}` : 'Up next';
    const order = this.displayOrder();
    /* FOUNDER DEFECT CURE (2026-12-30): "Up next" means what plays
       NEXT — the list starts at the current track (marked Now
       playing) and runs forward in play order; tracks already
       played never appear above it under this heading. Row numbers
       keep their play-order positions; in shuffle the list follows
       the maintained shuffle order, as displayOrder() returns it. */
    const startPos = Math.max(0, order.indexOf(this.qIndex));
    this.npQueueRowsEl.innerHTML = '';
    order.slice(startPos).forEach((i, k) => {
      const pos = startPos + k;
      const t = this.queue[i];
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'trow' + (i === this.qIndex ? ' playing' : '');
      row.dataset.qindex = String(i);
      const num = document.createElement('span');
      num.className = 'tnum'; num.textContent = String(pos + 1);
      const tt = document.createElement('span');
      tt.className = 'ttitle'; tt.textContent = t.title || 'Untitled';
      row.append(num, tt);
      if (t.sub && t.sub !== from) {
        const sb = document.createElement('span');
        sb.className = 'tsub'; sb.textContent = t.sub;
        row.append(sb);
      }
      if (t.dur) {
        const du = document.createElement('span');
        du.className = 'tdur'; du.textContent = t.dur;
        row.append(du);
      }
      if (i === this.qIndex) {
        const now = document.createElement('span');
        now.className = 'tnow'; now.textContent = 'Now playing';
        row.append(now);
      }
      row.addEventListener('click', () => this.playAt(i));
      this.npQueueRowsEl.append(row);
    });
  },
  /* ±10s skips (the founder's Kairo-page spec): seek within the track's
     own true length, clamped like every seek here (K8). */
  skipBy(delta) {
    if (!this.current) return;
    const { t, d } = this.position();
    const target = d > 0 ? Math.max(0, Math.min(t + delta, d)) : Math.max(0, t + delta);
    this.seekTo(target);
  },
  /* Volume: the YouTube iframe API and the <audio> element both take a
     level; the stored value applies to whichever engine is live and is
     re-applied on engine ready / track load. */
  setVolume(v) {
    this.volume = Math.max(0, Math.min(100, Math.round(v) || 0));
    if (this.npVolumeEl && +this.npVolumeEl.value !== this.volume) this.npVolumeEl.value = this.volume;
    this.applyVolume();
    this.emit();
  },
  applyVolume() {
    if (this.engine === 'yt' && this.ytReady && this.yt.setVolume) this.yt.setVolume(this.volume);
    /* PARITY P3: once the EQ graph exists it owns the audio level
       (the element itself sits at unity — a media-element source
       reads the element post-volume in some engines and pre-volume
       in others; the graph gain is the one truth). */
    if (this.engine === 'audio' && this.eqNodes) this.eqNodes.gain.gain.setTargetAtTime(this.volume / 100, this.eqCtx.currentTime, 0.02);
    else if (this.engine === 'audio') this.audio.volume = this.volume / 100;
    if (this.engine === 'video' && this.videoEl) this.videoEl.volume = this.volume / 100;
  },

  /* ---------- YouTube engine ---------- */
  ensureYT() {
    if (this.yt || this._ytLoading) return;
    this._ytLoading = true;
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (prev) prev();
      this.yt = new window.YT.Player('yt-player', {
        width: '1', height: '1',
        playerVars: { playsinline: 1, controls: 0, disablekb: 1, rel: 0 },
        events: {
          onReady: () => {
            this.ytReady = true;
            this.applyVolume();
            if (this.ytPending) { const id = this.ytPending; this.ytPending = null; this._ytLoad(id); }
          },
          onStateChange: (e) => {
            const S = window.YT.PlayerState;
            if (e.data === S.ENDED) this.onEnded();
            if (e.data === S.PLAYING) { this.setBuffering(false); this.setPlayingUI(true); }
            if (e.data === S.PAUSED) { this.setBuffering(false); this.setPlayingUI(false); }
            if (e.data === S.BUFFERING) this.setBuffering(true);
            if (e.data === S.CUED) this.setBuffering(false);
          },
        },
      });
    };
  },
  _ytLoad(videoId) {
    if (!this.ytReady) { this.ytPending = videoId; this.ensureYT(); return; }
    this.yt.loadVideoById(videoId);
  },

  /* KAIRO-PARITY (2026-12-26): the player's own library + shuffle
     chrome. The NP heart, the mini-bar heart and the NP shuffle
     button are created HERE, lazily (index.html is untouched), and
     styled by the #kairo-parity-style block this code injects. The
     hearts mean nothing in the shell: window.__faithLibNp —
     registered by the Records module — resolves the current track
     to a recording and paints both buttons; with no bridge, or a
     track no rule keys, the hearts stay hidden. A heart click only
     calls bridge.openCurrent(); it never touches playback. */
  syncLibHeart(track) {
    this._ensureParityChrome();
    const bridge = window.__faithLibNp || null;
    if (bridge && bridge.sync) { bridge.sync(track || null); return; }
    if (this.npLibBtn) this.npLibBtn.hidden = true;
    if (this.barLibBtn) this.barLibBtn.hidden = true;
  },
  _ensureParityChrome() {
    if (!this.npLibBtn && this.npTitleEl && this.npTitleEl.insertAdjacentElement) {
      const b = document.createElement('button');
      b.type = 'button'; b.id = 'np-lib-heart'; b.hidden = true;
      b.setAttribute('aria-label', 'Save to your library');
      b.textContent = '\u2661';
      b.addEventListener('click', () => { const br = window.__faithLibNp; if (br && br.openCurrent) br.openCurrent(); });
      this.npTitleEl.insertAdjacentElement('afterend', b);
      this.npLibBtn = b;
    }
    if (!this.barLibBtn && this.barRepeatBtn && this.barRepeatBtn.insertAdjacentElement) {
      const b = document.createElement('button');
      b.type = 'button'; b.id = 'bar-lib-heart'; b.hidden = true;
      b.setAttribute('aria-label', 'Save to your library');
      b.textContent = '\u2661';
      b.addEventListener('click', () => { const br = window.__faithLibNp; if (br && br.openCurrent) br.openCurrent(); });
      this.barRepeatBtn.insertAdjacentElement('afterend', b);
      this.barLibBtn = b;
    }
    if (!this.npShuffleBtn) {
      const anchor = document.getElementById('btn-np-back10');
      if (anchor && anchor.insertAdjacentElement) {
        const s = document.createElement('button');
        s.type = 'button'; s.id = 'np-shuffle';
        s.setAttribute('aria-label', 'Shuffle off. Tap to turn shuffle on');
        s.setAttribute('aria-pressed', 'false');
        s.textContent = '\u2928';
        s.addEventListener('click', () => this.cycleShuffle());
        anchor.insertAdjacentElement('beforebegin', s);
        this.npShuffleBtn = s;
      }
    }
    if (!this.npInhouseEl && this.npSubEl && this.npSubEl.insertAdjacentElement) {
      const d = document.createElement('div');
      d.id = 'np-inhouse';
      d.textContent = 'Built in-house';
      this.npSubEl.insertAdjacentElement('afterend', d);
      this.npInhouseEl = d;
    }
    if (!document.getElementById('kairo-parity-style')) {
      const st = document.createElement('style');
      st.id = 'kairo-parity-style';
      st.textContent = [
        '#np-lib-heart{flex:none;display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;min-width:44px;min-height:44px;margin-top:10px;background:none;border:1px solid rgba(212,175,55,.55);border-radius:999px;color:#d4af37;font-size:19px;line-height:1;cursor:pointer}',
        '#np-lib-heart.is-saved{background:#d4af37;border-color:#d4af37;color:#0a0a0a}',
        '#np-lib-heart[hidden]{display:none}',
        '#bar-lib-heart{flex:none;display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;min-width:38px;min-height:38px;background:none;border:1px solid rgba(212,175,55,.55);border-radius:999px;color:#d4af37;font-size:16px;line-height:1;cursor:pointer}',
        '#bar-lib-heart.is-saved{background:#d4af37;border-color:#d4af37;color:#0a0a0a}',
        '#bar-lib-heart[hidden]{display:none}',
        '#np-shuffle{flex:none;display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;min-width:44px;min-height:44px;background:none;border:1px solid rgba(212,175,55,.55);border-radius:999px;color:#f3e9cf;font-size:17px;line-height:1;cursor:pointer}',
        '#np-shuffle.on{background:#d4af37;border-color:#d4af37;color:#0a0a0a}',
        '#np-inhouse{margin-top:6px;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:rgba(212,175,55,.75)}',
        '.trow .tdur{opacity:.55;font-size:12px;white-space:nowrap}'
      ].join('\n');
      document.head.appendChild(st);
    }
  },
  cycleShuffle() {
    this.shuffle = !this.shuffle;
    if (this.shuffle) this._buildShuffleOrder();
    else this.shuffleOrder = null;
    this.syncShuffle();
    this.syncTransport();
    this.renderNpQueue();
    this.emit();
  },
  /* PLAYER PARITY (2026-12-29): shuffle is a maintained ORDER, not a
     per-tap draw — the current track anchors it, the rest are shuffled
     once, and the queue list displays exactly this order. Built when
     shuffle engages and when a fresh queue lands under shuffle. */
  _buildShuffleOrder() {
    const n = this.queue.length;
    if (!this.shuffle || n < 2 || this.qIndex < 0) { this.shuffleOrder = null; return; }
    const rest = [];
    for (let i = 0; i < n; i++) if (i !== this.qIndex) rest.push(i);
    for (let i = rest.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = rest[i]; rest[i] = rest[j]; rest[j] = tmp;
    }
    this.shuffleOrder = [this.qIndex].concat(rest);
  },
  syncShuffle() {
    const b = this.npShuffleBtn;
    if (!b) return;
    b.classList.toggle('on', this.shuffle);
    b.setAttribute('aria-pressed', String(this.shuffle));
    b.setAttribute('aria-label', this.shuffle ? 'Shuffle on. Tap to turn shuffle off' : 'Shuffle off. Tap to turn shuffle on');
  },
  shuffledNextIndex() {
    if (!this.shuffle || this.qIndex < 0 || this.queue.length < 2) return -1;
    /* PLAYER PARITY (2026-12-29): advance follows the maintained,
       displayed order. At the order's end: repeat-all wraps to the
       order's head; otherwise the order is spent (-1) and the
       callers' shuffle guards end the queue honestly. */
    const ord = this.shuffleOrder;
    if (ord && ord.length === this.queue.length) {
      const pos = ord.indexOf(this.qIndex);
      if (pos >= 0 && pos + 1 < ord.length) return ord[pos + 1];
      if (pos >= 0 && this.repeatMode === 'all') return ord[0];
      return -1;
    }
    let n = this.qIndex;
    while (n === this.qIndex) n = Math.floor(Math.random() * this.queue.length);
    return n;
  },

  /* ---------- transport ---------- */
  play(track) {  // direct-file track (audio engine — or the video engine when the track carries a video)
    if (!track || !track.src) return;
    if (track.video && this.videoEl) {
      this.queue = []; this.qIndex = -1;
      this._loadVideo(track);
      /* PREMIERE OPEN CURE (founder defect, 2026-12-27): a single-play
         VIDEO door is a WATCH tap — the premiere disc, WATCH PREMIERE,
         an album's film disc. Kairo-parity's no-auto-open rule (below,
         audio branch) governs SONGS, which run in the mini player; a
         film loaded into the still-closed Now Playing page played
         where nobody could see it, and the tap read as dead — the
         founder's own report on the Gideon Vale premiere. Open the
         house theater so the film is on screen. Queued video tracks
         (playAt) keep the parity behavior untouched. */
      this.openNowPlaying();
      return;
    }
    if (this.yt && this.ytReady) this.yt.stopVideo();
    this._stopVideo();
    this.engine = 'audio';
    this.queue = []; this.qIndex = -1;
    this.ended = false;
    this.stageEndedEl.hidden = true;
    this.npEndedEl.hidden = true;
    if (this.current && this.subEl.textContent === 'Ended') this.subEl.textContent = this.current.sub || '';
    if (!this.current || this.current.src !== track.src) {
      this.audio.src = track.src;
      this.setFace(track);
    }
    this.syncTransport();
    this.renderQueue();
    this.renderNpQueue();
    this.applyVolume();
    this._wdGen++;              // ADVANCE CURE v2 (G3): new generation — stale callbacks no-op
    this._wdIntent = true;      // ADVANCE CURE v2 (G1): a direct play is a play decision — intent armed
    this._wdBlocked = false;
    this._wdBasePos = -1;       // ADVANCE CURE v2 (G5)
    this._wdLastProgress = performance.now();
    this._wdAttempts = 0;
    this._wdRecoveringGen = -1;
    this.seeking = false;       // ADVANCE CURE v2 (G4)
    this._wdSeekSince = 0;
    this._wdReleasePreload();   // ADVANCE CURE v2 (G6): single play replaces the queue — release the warmed track
    const ppGen = this._wdGen;
    const pp = this.audio.play();
    if (pp && pp.catch) pp.catch((e) => this._wdPlayRejected(e, ppGen));
    /* PLAYER PARITY (2026-12-29, founder Addendum 4): opening a
       single song opens THE player, same as an album or a playlist —
       supersedes the 2026-12-26 no-auto-open rule for songs too.
       The mini player still rides along on the way out. */
    this.openNowPlaying();
  },
  playQueue(tracks, index = 0, label = '') {
    if (!tracks || !tracks.length) return;
    this.queue = tracks.slice();
    this._wdConsecFails = 0;  // QUEUE CURE (2026-12-28): a fresh queue starts with a clean failure streak
    this._wdNetHold = false;
    this._wdReleasePreload(); // ADVANCE CURE v2 (G6): the queue was replaced — the warmed track belongs to the old queue
    this.queueLabel = label || '';
    this.playAt(index);
    if (this.shuffle) { this._buildShuffleOrder(); this.renderNpQueue(); this.syncTransport(); }
    /* PLAYER PARITY (2026-12-29, founder Addendum 4): opening an
       album or a playlist opens THE player — cinematic above the
       songs, the list below. This supersedes the 2026-12-26
       no-auto-open rule for queue plays; the mini player still
       rides along when the listener backs out and keeps browsing. */
    this.openNowPlaying(label);
  },
  playAt(i) {
    if (i < 0 || i >= this.queue.length) return;
    this.qIndex = i;
    this._wdGen++;              // ADVANCE CURE v2 (G3): new generation — callbacks from the previous track no-op
    this._wdIntent = true;      // ADVANCE CURE v2 (G1): advancement is a play decision — intent armed
    this._wdBlocked = false;    // ADVANCE CURE v2 (G8): a fresh track clears any resume-blocked state
    this._wdBasePos = -1;       // ADVANCE CURE v2 (G5): the progress baseline belongs to the new track
    this._wdLastProgress = performance.now();
    this._wdAttempts = 0;
    this._wdRecoveringGen = -1;
    this._wdResumeCount = 0;    // QUEUE CURE (2026-12-28): fresh track, fresh in-place resume budget
    this._wdPlayStartPos = 0;   // REPEAT CURE (2026-12-29): a fresh track's played-then-died progress is judged from position 0
    this._wdBlockedRetries = 0; // REPEAT CURE (2026-12-29): a fresh play decision starts a fresh un-park episode — a stale spent budget must not mute the new track's retries
    this._wdNetRetryAt = this._wdNow() + 20000; // QUEUE CURE (2026-12-28): a source change always earns a full hold-retry window
    this.seeking = false;       // ADVANCE CURE v2 (G4): seek state never survives a source change
    this._wdSeekSince = 0;
    this._wdWasSeeking = false;
    this._wdPreloadPending = true;  // ADVANCE CURE v2 (G7): preload owed once this track proves healthy
    this._wdPreloadForGen = -1;
    const t = this.queue[i];
    /* PARITY P4: the listener's standing video-mode choice governs
       queue plays of dual-rendition tracks (a video-only track —
       no house file — still takes the film; there is nothing else
       to play). One condition on the branch head; every watchdog
       field write below is untouched. */
    if (t.video && this.videoEl && (this.videoMode !== 'audio' || !t.src)) {
      /* Music video track: the <video> element is the source. The
         track's audio src stays on the queue entry untouched — it is
         the fallback if this shell ever serves without the slot. */
      this._loadVideo({
        title: t.title, video: t.video, src: t.src || null,
        sub: (t.sub && t.sub === this.queueLabel) ? t.sub : [t.sub, this.queueLabel].filter(Boolean).join(' · '),
        cover: t.cover || null,
        artistArt: t.artistArt || null, cine: t.cine || null, cineFocus: t.cineFocus || null,
      });
      return;
    }
    if (t.src) {
      /* Direct-file track (audio engine): the queue can hold files,
         not only YouTube ids — play the file, keep the queue, so an
         album advances, steps, and ends like a record. */
      if (this.yt && this.ytReady) this.yt.stopVideo();
      this._stopVideo();
      this.engine = 'audio';
      this.ended = false;
      this.stageEndedEl.hidden = true;
      this.npEndedEl.hidden = true;
      this.audio.src = t.src;
      this.setFace({
        title: t.title, src: t.src,
        sub: (t.sub && t.sub === this.queueLabel) ? t.sub : [t.sub, this.queueLabel].filter(Boolean).join(' · '),
        cover: t.cover || null,
        artistArt: t.artistArt || null, cine: t.cine || null, cineFocus: t.cineFocus || null,
      });
      this.syncTransport();
      this.renderQueue();
      this.renderNpQueue();
      this.applyVolume();
      const apGen = this._wdGen;
      const ap = this.audio.play();
      if (ap && ap.catch) ap.catch((e) => this._wdPlayRejected(e, apGen));
      this.emit();
      return;
    }
    this.engine = 'yt';
    this.audio.pause();
    this._stopVideo();
    this.setFace({
      title: t.title, youtubeId: t.youtubeId,
      sub: (t.sub && t.sub === this.queueLabel) ? t.sub : [t.sub, this.queueLabel].filter(Boolean).join(' · '),
      cover: t.cover || null,
      artistArt: t.artistArt || null, cine: t.cine || null, cineFocus: t.cineFocus || null,
    });
    this._ytLoad(t.youtubeId);
    this.applyVolume();
    this.emit();
  },
  toggle() {
    if (!this.current) return;
    if (this.ended) { this.replay(); return; }
    if (this.engine === 'yt') {
      if (!this.ytReady) return;
      const st = this.yt.getPlayerState();
      if (st === window.YT.PlayerState.PLAYING) this.yt.pauseVideo(); else this.yt.playVideo();
    } else if (this.engine === 'audio') {
      if (this.audio.paused) { this._wdArm(); const tgGen = this._wdGen; const tp = this.audio.play(); if (tp && tp.catch) tp.catch((e) => this._wdPlayRejected(e, tgGen)); } else { this._wdDisarm(); this.audio.pause(); }
    } else if (this.engine === 'video' && this.videoEl) {
      if (this.videoEl.paused) this.videoEl.play(); else this.videoEl.pause();
    }
  },
  /* NEXT IS NEVER TRAPPED (REPEAT ADDENDUM): Next advances to
     the next track under EVERY mode — repeat-one loops only on
     natural track end (onEnded), never on a Next tap. Under
     repeat-all, Next at the queue's end wraps to track one. */
  next() {
    const sNext = this.shuffledNextIndex();
    if (sNext >= 0) { this.playAt(sNext); return; }
    /* PLAYER PARITY (2026-12-29): with a shuffle order displayed, an
       exhausted order is the end — never fall through to a linear
       neighbor the list did not promise. */
    if (this.shuffle && this.shuffleOrder) return;
    if (this.qIndex + 1 < this.queue.length) { this.playAt(this.qIndex + 1); return; }
    if (this.repeatMode === 'all' && this.queue.length > 0) this.playAt(0);
  },
  prev() {
    /* Founder ruling 2026-12-06: Previous goes to the previous song
       whenever one exists — no restart-first threshold. Restart only
       on the first track of the queue. PLAYER PARITY (2026-12-29):
       under shuffle, "previous" is the play order's previous — the
       order the queue list displays. */
    if (this.shuffle && this.shuffleOrder) {
      const pos = this.shuffleOrder.indexOf(this.qIndex);
      if (pos > 0) { this.playAt(this.shuffleOrder[pos - 1]); return; }
    } else if (this.qIndex > 0) { this.playAt(this.qIndex - 1); return; }
    if (this.engine === 'yt' && this.ytReady) { this.yt.seekTo(0, true); return; }
    if (this.engine === 'audio') { this.audio.currentTime = 0; }
    if (this.engine === 'video' && this.videoEl) { this.videoEl.currentTime = 0; }
  },
  seekTo(sec) {
    if (this.engine === 'yt' && this.ytReady) this.yt.seekTo(sec, true);
    else if (this.engine === 'audio') this.audio.currentTime = sec;
    else if (this.engine === 'video' && this.videoEl) this.videoEl.currentTime = sec;
  },
  /* REPEAT ADDENDUM: one tap cycles off → all → one → off.
     (Supersedes the G-03 boolean toggle.) */
  cycleRepeat() {
    this.repeatMode = this.repeatMode === 'off' ? 'all'
      : this.repeatMode === 'all' ? 'one' : 'off';
    this.syncRepeat();
    /* SKIP CURE 2026-12-21: a mode change moves the queue-end wrap
       term in syncTransport() — without this re-sync the Next trio
       keeps its stale visibility/name (wrap Next never appears when
       repeat-all is switched on at the last track, and a stale wrap
       Next stays visible — and dead — under one/off). */
    this.syncTransport();
    this.emit();
  },
  /* Track-end routing, all engines (REPEAT ADDENDUM): repeat-one
     restarts the same track; a next track auto-advances (F8);
     repeat-all at the queue's end wraps to the first track —
     and a lone track with no queue loops itself ("all" of a
     one-song queue is that song); otherwise the ended state
     (G-06). */
  onEnded() {
    this.setBuffering(false);
    if (this.repeatMode === 'one' && this.current) {
      /* REPEAT CURE (2026-12-29): a loop that just played
         end-to-end has re-proven its file — the entry's one
         reload is re-earned per completed loop, not spent for
         the whole queue session (investigation RECORD §7.2). */
      const lt = this.qIndex >= 0 ? this.queue[this.qIndex] : null;
      if (lt) lt._retried = false;
      this.replay(); return;
    }
    const sEnd = this.shuffledNextIndex();
    if (sEnd >= 0) { this.playAt(sEnd); return; }
    /* PLAYER PARITY (2026-12-29) — the one documented guard inside
       onEnded: under a displayed shuffle order, an exhausted order
       ends the queue here. The old per-tap random draw could never
       produce this state (with shuffle on it always returned a
       track), so the linear fall-through below was unreachable
       under shuffle; with a maintained order it would replay an
       already-played track the list never promised. The repeat-one
       branch above and every watchdog mechanism are untouched. */
    if (this.shuffle && this.shuffleOrder) { this.enterEnded(); return; }
    if (this.qIndex + 1 < this.queue.length) { this.playAt(this.qIndex + 1); return; }
    if (this.repeatMode === 'all' && this.current) {
      if (this.queue.length > 0) { this.playAt(0); return; }
      this.replay(); return;
    }
    this.enterEnded();
  },
  /* ADVANCE CURE v2 — STALL WATCHDOG, HARDENED PER CONSULT G1-G9
     (2026-12-13, CONSULT-VERDICT.md: GO WITH REQUIRED GUARDS).
     v1 hears a file that FAILS (the error event). It cannot hear a
     file that HANGS: on a mobile network a track can stall at load
     or mid-stream and fire nothing — no 'ended', no 'error', the
     position frozen and the spinner lit (founder's phone,
     2026-12-13: still stopping after a couple of songs with v1
     live). The watchdog is the listener for silence. While playback
     INTENT is armed (G1), it compares the playback position
     against a MONOTONIC clock (G2: performance.now, never tick
     counts — Android Chrome throttles background timers, and a
     suspension gap alone never declares a stall: visibilitychange /
     pageshow / resume revalidate first). A track with no
     MEANINGFUL progress (G5) for WD_STALL_MS is declared stalled
     and handed — single-flight (G3) — to v1's recovery,
     onTrackError(): one reload via the entry's _retried flag, then
     the announced skip. A hung seek can only suspend judgment for
     WD_SEEK_MAX_MS (G4). Rejected play() promises are classified
     at the advancement funnels (G8) instead of being mistaken for
     file failures. Every declaration and recovery is written to a
     bounded diagnostic ring (G9). Slow but PROGRESSING playback
     can never fire it: real progress re-arms the clock. */
  _wdNow() {
    return (typeof performance !== 'undefined' && performance.now)
      ? performance.now() : Date.now();
  },
  /* G1: intent is maintained ONLY by the player's own transport
     decisions — _wdArm at play()/playAt()/replay()/toggle-play,
     _wdDisarm at toggle-pause, close(), and enterEnded(). The
     element's paused property is never consulted as intent: an OS
     or policy pause with intent armed is precisely the stall this
     cure exists to recover. */
  _wdArm() {
    this._wdIntent = true;
    this._wdBlocked = false;
    this._wdBasePos = -1;
    this._wdLastProgress = this._wdNow();
  },
  _wdDisarm() {
    this._wdIntent = false;
  },
  /* PLAYTHROUGH CURE (founder defect 2026-12-21) — POLL-RECONCILE
     OF THE ENDED STATE. The 'ended' EVENT is the only door into
     onEnded(), and a phone can swallow it: with the screen locked
     or the app backgrounded, the media pipeline finishes the
     track and the element's ended state sets, but the event
     dispatch to the frozen page is lost. The stall watchdog then
     read a.ended as the designed end and stood down forever (the
     old first guard of _wdTick). The reconcile closes that hole
     with the watchdog's own senses: on a tick, or on a return
     from suspension (_wdRevalidate), if the element SAYS ended,
     play intent is armed (G1), the player is not in the G8
     blocked state, and Player.ended is false (onEnded never ran
     for this generation), the end is real and unconsumed —
     consume it here, exactly once per generation (G3):
     _wdEndedGen records the consumed generation, and the
     element 'ended' listeners apply the same record, so the
     real event arriving late for the same generation cannot
     advance twice. When the element leaves the ended state (a
     replay, a seek back), the record clears — the same
     generation may end honestly again. Designed queue-end is
     untouched: there onEnded runs (from the event or from here)
     and enterEnded() sets Player.ended, which stands this
     reconcile down for that queue. HUNK 3 (video parity): the
     video engine reconciles through this same helper — its
     queue advances ride playAt(), which arms intent and bumps
     the generation exactly as the audio engine's do. */
  _wdReconcileEnded() {
    let el = null;
    if (this.engine === 'audio') el = this.audio;
    else if (this.engine === 'video') el = this.videoEl;
    if (!el || !this.current) return false;
    if (!el.ended) {
      if (this._wdEndedGen === this._wdGen) this._wdEndedGen = -1;
      return false;
    }
    if (this.ended || !this._wdIntent || this._wdBlocked) return false;
    if (this._wdEndedGen === this._wdGen) return false;
    this._wdEndedGen = this._wdGen;
    this._wdLog('ended-reconciled', { engine: this.engine });
    this.onEnded();
    return true;
  },
  /* PLAYTHROUGH CURE 2 (2026-12-22) — VIDEO STALL WATCHDOG.
     DIAGNOSIS-2 proved the video engine was the founder defect's
     live road: a queued premiere-video track (52-66 MB) whose
     play() is refused or whose stream hangs fire no 'ended' and
     no 'error', and the v1/v2 watchdog never looked at the
     video engine at all — the album stopped dead at the video
     track, after exactly the songs before it. This branch gives
     the video engine the audio watchdog's discipline, with a
     recovery shaped for video: judge position against the
     monotonic clock (G2/G5, the same fields — engines are
     exclusive per generation, and playAt re-baselines them);
     a hung seek suspends judgment inside the same bounded
     deadline (G4); recovery is single-flight (G3): ONE reload
     of the video, then — the song matters more than its film —
     a fall back to the queue track's own audio src on the
     blessed audio element; a video track with no audio src
     takes onTrackError's announced skip / ended road. */
  _wdTickVideo() {
    const v = this.videoEl;
    if (!v || !this.current || this.ended || v.ended) return;
    if (!this._wdIntent || this._wdBlocked) return;
    const now = this._wdNow();
    if (this.seeking) {
      this._wdWasSeeking = true;
      if (!this._wdSeekSince) this._wdSeekSince = now;
      if (now - this._wdSeekSince < this.WD_SEEK_MAX_MS) return;
      this.seeking = false;
      this._wdSeekSince = 0;
    }
    if (this._wdWasSeeking) {
      this._wdWasSeeking = false;
      this._wdBasePos = v.currentTime || 0;
      this._wdLastProgress = now;
      return;
    }
    const pos = v.currentTime || 0;
    if (this._wdBasePos < 0) { this._wdBasePos = pos; this._wdLastProgress = now; return; }
    if (pos > this._wdBasePos + 0.1) {
      this._wdBasePos = pos;
      this._wdLastProgress = now;
      if (this._wdRecoveringGen === this._wdGen) {
        this._wdRecoveringGen = -1;
        this._wdLog('recovered', { engine: 'video' });
      }
      return;
    }
    if (now - this._wdLastProgress >= this.WD_STALL_MS) this._wdRecoverVideo();
  },
  _wdRecoverVideo() {
    const gen = this._wdGen;
    const now = this._wdNow();
    if (this._wdRecoveringGen === gen && now - this._wdRecoveryAt < this.WD_STALL_MS) return;
    this._wdRecoveringGen = gen;
    this._wdRecoveryAt = now;
    this._wdAttempts++;
    this._wdLog('stall-declared', { engine: 'video' });
    this._wdBasePos = -1;
    this._wdLastProgress = now;
    const v = this.videoEl;
    if (this._wdVideoRetriedGen !== gen && v) {
      this._wdVideoRetriedGen = gen;
      try { v.load(); } catch (e) { /* a load() refusal changes nothing — the fallback judges next */ }
      const rp = v.play();
      if (rp && rp.catch) rp.catch((e) => this._wdPlayRejected(e, gen));
      return;
    }
    const t = this.qIndex >= 0 ? this.queue[this.qIndex] : null;
    if (t && t.src) { this._wdVideoFallbackAudio(gen); return; }
    this.onTrackError();
  },
  /* The audio fallback: the SAME queue track, played as audio.
     Every queue video track carries its song's audio src (the
     queue entry is untouched by _loadVideo — playAt's own
     comment names the src the fallback). The audio element is
     the gesture-blessed one, so the fallback succeeds exactly
     where the fresh video element was refused; and when the
     video merely hangs, the song still plays and the album
     still finishes. The generation does NOT bump — it is the
     same track — so the audio watchdog takes over the watch
     from this tick forward. */
  _wdVideoFallbackAudio(gen) {
    if (gen !== this._wdGen) return;
    const t = this.qIndex >= 0 ? this.queue[this.qIndex] : null;
    if (!t || !t.src) return;
    this._wdLog('video-fallback-audio', { engine: 'video' });
    this._stopVideo();
    this.engine = 'audio';
    this.ended = false;
    this.stageEndedEl.hidden = true;
    this.npEndedEl.hidden = true;
    this.audio.src = t.src;
    this.setFace({
      title: t.title, src: t.src,
      sub: (t.sub && t.sub === this.queueLabel) ? t.sub : [t.sub, this.queueLabel].filter(Boolean).join(' \u00b7 '),
      cover: t.cover || null,
      artistArt: t.artistArt || null, cine: t.cine || null, cineFocus: t.cineFocus || null,
    });
    this.syncTransport();
    this.renderQueue();
    this.renderNpQueue();
    this.applyVolume();
    this._wdBasePos = -1;
    this._wdLastProgress = this._wdNow();
    const fp = this.audio.play();
    if (fp && fp.catch) fp.catch((e) => this._wdPlayRejected(e, gen));
    this.emit();
  },
  _wdTick() {
    const a = this.audio;
    if (!a || !this.current) return;
    /* PLAYTHROUGH CURE — HUNK 3 (video parity, bounded): the
       video engine gets the ended reconcile and nothing else.
       The stall declaration / recovery below stays audio-only:
       onTrackError's reload leg is built on the audio element,
       and a hung video keeps today's behaviour (no worse). */
    if (this.engine === 'video') { if (this._wdReconcileEnded()) return; this._wdTickVideo(); return; }
    if (this.engine !== 'audio' || !a.src) return;
    /* PLAYTHROUGH CURE — HUNK 1: reconcile a swallowed 'ended'
       BEFORE the stand-down that used to mistake it for the
       designed end. When the reconcile fires, onEnded has
       already advanced / wrapped / ended the queue and
       re-baselined everything — this tick is done. */
    if (this._wdReconcileEnded()) return;
    if (this.ended || a.ended) return;
    const now = this._wdNow();
    /* G4: a seek in flight suspends judgment, but only inside a
       bounded deadline — a seek whose 'change' never arrives (the
       slider wiring clears `seeking` only there) must not disarm
       the watchdog forever. The deadline clears the state itself. */
    if (this.seeking) {
      this._wdWasSeeking = true;
      if (!this._wdSeekSince) this._wdSeekSince = now;
      if (now - this._wdSeekSince < this.WD_SEEK_MAX_MS) return;
      this.seeking = false; /* hung seek: the deadline clears it */
      this._wdSeekSince = 0;
    }
    if (this._wdWasSeeking) {
      /* First tick after a seek: the position jumped by hand, so
         the progress baseline restarts from the landing point (G5)
         — a backward seek can never look like a stall. */
      this._wdWasSeeking = false;
      this._wdBasePos = a.currentTime || 0;
      this._wdLastProgress = now;
      return;
    }
    /* G1: intent (and the G8 blocked state), not audio.paused. */
    if (!this._wdIntent) return;
    /* QUEUE CURE (2026-12-28) — ANTI-BURN HOLD: while the network
       is down the queue WAITS on the current track and retries it
       every 20s, instead of skipping through the whole album
       (EXP-A rig proof: with the network killed at a track
       boundary, the pre-cure player burned all 9 remaining tracks
       in under a second and parked at the ended state). The hold
       clears the moment any track reaches real playback again. */
    if (this._wdNetHold) {
      if (this._wdNow() >= this._wdNetRetryAt) {
        this._wdNetRetryAt = this._wdNow() + 20000;
        const ht = this.qIndex >= 0 ? this.queue[this.qIndex] : null;
        if (ht) ht._retried = false;
        this._wdLog('net-hold-retry', {});
        this.playAt(this.qIndex);
      }
      return;
    }
    if (this._wdBlocked) {
      /* QUEUE CURE (2026-12-28): a G8 policy block no longer parks
         the player until the next play decision — retry play()
         every 30s, up to 3 times (a transient refusal, e.g. an
         audio-focus grab, heals itself), and a one-shot
         any-gesture resume is armed in _wdPlayRejected.
         REPEAT CURE (2026-12-29): the park is no longer permanent
         after those 3 — the retry falls back to an indefinite
         60s cadence while intent stays armed, so a block that
         heals minutes later still un-parks itself with no
         gesture. A policy block is transient; only the listener
         (pause / close / natural queue end) disarms it. */
      const blockedWait = this._wdBlockedRetries < 3 ? 30000 : 60000;
      if (this._wdNow() - this._wdBlockedAt >= blockedWait) {
        this._wdBlockedRetries++;
        this._wdBlockedAt = this._wdNow();
        this._wdLog('blocked-retry', { attempt: this._wdBlockedRetries });
        const bp = a.play();
        if (bp && bp.catch) bp.catch((e) => this._wdPlayRejected(e, this._wdGen));
      }
      return;
    }
    const pos = a.currentTime || 0;
    if (this._wdBasePos < 0) { this._wdBasePos = pos; this._wdLastProgress = now; return; }
    if (pos > this._wdBasePos + 0.1) {
      /* G5: progress is measured against the LAST MEANINGFUL
         position. The baseline moves only on a real advance, so
         frequent event-driven ticks seeing sub-0.1s creep cannot
         misclassify healthy playback — the creep accumulates
         against the fixed baseline until it counts as progress. */
      this._wdBasePos = pos;
      this._wdLastProgress = now;
      this._wdProgressGen = this._wdGen;
      this._wdResumeCount = 0; /* QUEUE CURE (2026-12-28): fresh progress refills the in-place resume budget */
      /* REPEAT CURE (2026-12-29): sustained progress (15s of real
         advance) — not the bare 'playing' event — is what resets
         the played-then-died streak. */
      if (pos - this._wdPlayStartPos >= 15) this._wdDiedStreak = 0;
      if (this._wdRecoveringGen === this._wdGen) {
        this._wdRecoveringGen = -1;
        this._wdLog('recovered');
      }
      this._wdServicePreload();
      return;
    }
    if (now - this._wdLastProgress >= this.WD_STALL_MS) { this._wdRecover(); return; }
    this._wdServicePreload();
  },
  _wdRecover() {
    const gen = this._wdGen;
    const now = this._wdNow();
    /* G3 SINGLE-FLIGHT: one recovery per generation per stall
       window. The interval, 'waiting', 'stalled' and the error
       path can all converge on the same failure; only the first
       declaration acts. The lease lasts one stall window, so a
       reload that ALSO hangs can still escalate to the skip. */
    if (this._wdRecoveringGen === gen && now - this._wdRecoveryAt < this.WD_STALL_MS) return;
    this._wdRecoveringGen = gen;
    this._wdRecoveryAt = now;
    this._wdAttempts++;
    this.seeking = false; /* G4: seek state clears at recovery start */
    this._wdSeekSince = 0;
    this._wdWasSeeking = false;
    this._wdLog('stall-declared');
    /* Re-baseline BEFORE recovering: the reload gets a full fresh
       window, and if it hangs too, the next declaration finds
       _retried spent and takes the announced skip. */
    this._wdBasePos = -1;
    this._wdLastProgress = now;
    /* PLAYTHROUGH CURE 2 (2026-12-22, DIAGNOSIS-2 freeze run):
       a healthy PAUSED track — fully buffered (readyState >= 3),
       mid-position — is not a hung file: it is a track the
       browser or OS paused (a page freeze, an audio-focus
       change) while intent stayed armed. The reload below
       restarts such a song from 0:00 and loses the listener's
       place (rig proof: work2/freeze-run.log — the watchdog
       restarted a frozen-then-thawed track at 106.9 s). Resume
       it in place ONCE per generation; if a later declaration
       finds the same generation still stuck, the error road
       runs as before. A hang at position 0 or with a starved
       buffer keeps today's reload path untouched. */
    const ra = this.audio;
    /* QUEUE CURE (2026-12-28): the in-place resume budget is 3 per
       generation (refilled by fresh progress), not one — a second
       OS pause in the same song no longer restarts or skips it. */
    if (ra && ra.paused && !ra.ended && ra.readyState >= 3 && (ra.currentTime || 0) > 0 && this._wdResumeCount < 3) {
      this._wdResumeCount++;
      this._wdResumedGen = gen;
      this._wdLog('resume-first');
      const rp2 = ra.play();
      if (rp2 && rp2.catch) rp2.catch((e) => this._wdPlayRejected(e, gen));
      return;
    }
    this.onTrackError();
  },
  /* G8: rejected play() promises, classified at the advancement
     funnels (playAt, play(), replay(), and v1's recovery reload).
     A policy block is NOT a file failure: retrying or skipping
     would burn healthy tracks, so NotAllowedError parks the
     player in an actionable resume state instead. AbortError
     means a newer source change or user action superseded this
     call — a no-op. NotSupportedError is a real source failure
     and routes into v1's onTrackError. The generation check (G3)
     makes every stale rejection a no-op. */
  _wdPlayRejected(err, gen) {
    if (gen !== this._wdGen) return;
    const name = (err && err.name) || 'Error';
    if (name === 'NotAllowedError') {
      /* QUEUE CURE (2026-12-28): stamp the block ONCE (a retry's own
         rejection must not reset the un-park budget) and arm the
         any-gesture resume — the block no longer waits for a tap on
         the player's own toggle, which a locked screen never gives. */
      if (!this._wdBlocked) { this._wdBlockedAt = this._wdNow(); this._wdBlockedRetries = 0; }
      this._wdBlocked = true;
      this._wdArmGestureResume();
      this.setBuffering(false);
      this.setPlayingUI(false);
      const msg = 'Tap play to resume';
      this.subEl.textContent = msg;
      this.stageSubEl.textContent = msg;
      this.npSubEl.textContent = msg;
      this._wdLog('blocked-resume', { rejection: name });
      return;
    }
    this._wdLog('play-rejected', { rejection: name });
    if (name === 'AbortError') return;
    this.onTrackError();
  },
  /* QUEUE CURE (2026-12-28): the G8 gesture resume — the same
     pattern the cine retry already uses. While a policy block
     holds the player, the member's next tap ANYWHERE in the app
     retries the held track; the tap that wakes the phone up for
     any reason un-parks the album. Armed at most once per block;
     the retry re-reads the live state before touching the
     element, so a block that already healed makes it a no-op. */
  _wdArmGestureResume() {
    if (this._wdGestureArmed) return;
    this._wdGestureArmed = true;
    const resume = () => {
      this._wdGestureArmed = false;
      document.removeEventListener('pointerdown', resume, true);
      document.removeEventListener('touchend', resume, true);
      document.removeEventListener('keydown', resume, true);
      if (this._wdBlocked && this._wdIntent && !this.ended && this.engine === 'audio') {
        this._wdLog('gesture-resume', {});
        const gp = this.audio.play();
        if (gp && gp.catch) gp.catch((e) => this._wdPlayRejected(e, this._wdGen));
      }
    };
    document.addEventListener('pointerdown', resume, true);
    document.addEventListener('touchend', resume, true);
    document.addEventListener('keydown', resume, true);
  },
  /* G2: returning from suspension (tab visible again, pageshow,
     page-lifecycle resume) — fold any progress made while timers
     slept into the baseline and restart the no-progress clock
     HERE. A long suspension gap alone never declares a stall. */
  _wdRevalidate() {
    /* PLAYTHROUGH CURE — HUNK 1: a page that froze at a track
       boundary wakes to visibilitychange / pageshow / resume —
       reconcile a swallowed 'ended' FIRST, before the baseline
       logic below can re-arm the progress clock over the corpse.
       When the reconcile fires, playAt has already re-baselined
       for the new track; nothing here may touch it. */
    if (this._wdReconcileEnded()) return;
    const a = this.audio;
    if (a && this.engine === 'audio' && this.current && this._wdBasePos >= 0) {
      const pos = a.currentTime || 0;
      if (pos > this._wdBasePos + 0.1) this._wdBasePos = pos;
    }
    this._wdLastProgress = this._wdNow();
  },
  /* G9: bounded diagnostics for the first live deployment —
     console-level plus a 30-entry ring on the player. Fields:
     track PATH only (never a full URL, never a credential), queue
     position, intent, position, paused / readyState /
     networkState, elapsed-without-progress, visibility, play()
     rejection name, recovery attempt number, outcome (the kind). */
  _wdLog(kind, extra) {
    const a = this.audio;
    let path = '';
    const src = this.current && this.current.src ? this.current.src : '';
    try { path = src ? new URL(src, location.href).pathname : ''; } catch (e) { path = ''; }
    const entry = Object.assign({
      wd: kind,
      track: path,
      qi: this.qIndex, qn: this.queue.length,
      intent: this._wdIntent,
      pos: a ? Math.round((a.currentTime || 0) * 10) / 10 : 0,
      paused: a ? a.paused : null,
      rs: a ? a.readyState : null, ns: a ? a.networkState : null,
      stallMs: Math.round(this._wdNow() - this._wdLastProgress),
      vis: (typeof document !== 'undefined' && document.visibilityState) || '',
      attempt: this._wdAttempts,
    }, extra || {});
    this._wdDiag.push(entry);
    if (this._wdDiag.length > 30) this._wdDiag.shift();
    if (typeof console !== 'undefined' && console.info) console.info('[player-wd]', entry);
  },
  _wdStart() {
    if (this._wdTimer) return;
    this._wdLastProgress = this._wdNow();
    this._wdTimer = setInterval(() => this._wdTick(), 2000);
  },
  /* ADVANCE CURE v2 — NEXT-TRACK PRELOAD (G6/G7): while a queue
     track plays, warm the next track's file in ONE reusable
     DETACHED Audio element owned by the player (preload = 'auto'),
     so the advance does not start cold on a mobile network — a
     cold start is where hangs live. The element is created once,
     never inserted, never played, and never touches Player.audio:
     the node whose identity the shell self-test asserts across
     hub switches is the main element only. When the queue
     advances, the main element still sets its own src; the
     browser cache MAY serve what the preload fetched (G6: cache
     reuse is not guaranteed — range requests and headers decide;
     the acceptance walk measures it). Cost, stated plainly: one
     extra download per track (the next song, ~4-6 MB), wasted if
     the listener stops, skips back, or leaves before it plays.
     G7 bandwidth discipline: the preload is serviced by the
     watchdog tick ONLY after the current track has established
     healthy playback (real progress observed for this generation),
     never while the current track is buffering, never on a
     data-saver or 2G-class connection where the browser exposes
     those signals — and the whole leg sits behind WD_PRELOAD,
     which ships OFF: the watchdog lands and is verified first,
     preload is enabled later as its own leg. */
  _wdServicePreload() {
    if (!this.WD_PRELOAD || !this._wdPreloadPending) return;
    if (this._wdPreloadForGen === this._wdGen) return;
    if (this._wdProgressGen !== this._wdGen) return; /* healthy playback not yet established */
    if (this.buffering) return; /* never compete with a buffering track */
    const a = this.audio;
    if (!a || a.readyState < 2) return;
    const conn = (typeof navigator !== 'undefined' && navigator.connection) || null;
    if (conn && (conn.saveData || conn.effectiveType === '2g' || conn.effectiveType === 'slow-2g')) {
      this._wdPreloadPending = false; /* constrained link: spend nothing */
      return;
    }
    this._wdPreloadForGen = this._wdGen;
    this._wdPreloadPending = false;
    this._wdPreloadNext();
  },
  _wdPreloadNext() {
    let next = null;
    if (this.repeatMode !== 'one') {
      if (this.qIndex + 1 < this.queue.length) next = this.queue[this.qIndex + 1];
      else if (this.repeatMode === 'all' && this.queue.length > 0) next = this.queue[0];
    }
    const src = next && !next.video ? (next.src || '') : '';
    if (!src) { this._wdReleasePreload(); return; }
    if (src === this._wdPreloadSrc && this._wdPreloadEl) return;
    if (!this._wdPreloadEl) {
      this._wdPreloadEl = new Audio();
      this._wdPreloadEl.preload = 'auto';
    }
    this._wdPreloadSrc = src;
    this._wdPreloadEl.src = src;
    this._wdPreloadEl.load();
  },
  /* G6 lifecycle: the secondary request is released when the
     queue is replaced (playQueue / play), when no eligible next
     track exists, and on player close — its src is cleared so the
     browser can abandon the fetch. */
  _wdReleasePreload() {
    this._wdPreloadPending = false;
    this._wdPreloadSrc = '';
    if (this._wdPreloadEl) {
      this._wdPreloadEl.removeAttribute('src');
      this._wdPreloadEl.load();
    }
  },
  /* REPEAT CURE (2026-12-29): the single door into the anti-burn
     hold — every conviction class (never-played streak,
     repeat-one conviction, played-then-died streak, march fuse)
     enters the same hold the QUEUE CURE built: flag set, retry
     stamped 20s out, holding face shown. The watchdog's hold
     leg (in _wdTick) does the retrying. */
  _wdEnterNetHold(kind, extra) {
    this._wdNetHold = true;
    this._wdNetRetryAt = this._wdNow() + 20000;
    this._wdLog(kind, extra || {});
    const holdMsg = 'Connection lost \u2014 holding your place. Playback resumes when the network returns.';
    this.subEl.textContent = holdMsg;
    this.stageSubEl.textContent = holdMsg;
    this.npSubEl.textContent = holdMsg;
  },
  /* ADVANCE CURE 2026-12-12: a track whose file fails to load or
     decode fires 'error', never 'ended' — and until this method
     existed nothing listened, so one bad file killed the whole
     queue in silence (founder report 2026-12-12: an album stopped
     dead at 0:00 with the spinner lit). One silent reload, then
     skip to the next track and say so on the face; at the queue's
     end, fall into the normal ended state. Repeat-one never loops
     a broken file. The retry marker rides the queue entry, so a
     track gets at most one reload per queue session — no error
     loops. A stray error with nothing loaded (e.g. close()
     clearing the src) is ignored. */
  onTrackError() {
    if (!this.current) return;
    this.setBuffering(false);
    const t = this.qIndex >= 0 ? this.queue[this.qIndex] : null;
    if (t && !t._retried && this.engine === 'audio') {
      t._retried = true;
      /* QUEUE CURE (2026-12-28): a mid-song death keeps its place —
         capture the position before the reload and restore it when
         the fresh metadata lands, so the song resumes where it
         died instead of restarting at 0:00. */
      const resumePos = this.audio.currentTime || 0;
      if (resumePos > 3) {
        const el = this.audio;
        const restorePos = () => {
          el.removeEventListener('loadedmetadata', restorePos);
          try { el.currentTime = resumePos; } catch (e) { /* best effort — a refused seek never blocks the reload */ }
        };
        el.addEventListener('loadedmetadata', restorePos);
      }
      this.audio.load();
      const rp = this.audio.play();
      const rpGen = this._wdGen; // ADVANCE CURE v2 (G3): the reload's rejection is judged against this generation
      if (rp && rp.catch) rp.catch((e) => this._wdPlayRejected(e, rpGen));
      return;
    }
    /* REPEAT CURE (2026-12-29) — REPEAT HOLD: repeat-one is an
       explicit listener choice; the funnel never advances away
       from the repeated track. A convicted repeated track is
       HELD, not skipped: its reload is re-earned, the in-place
       resume budget refilled, and the watchdog retries the same
       track on the NET HOLD cadence (20s) with the holding
       face. This branch sits ahead of every skip/ended leg
       below, for every engine — the video and YouTube funnels
       share this method, and repeat-one means the same thing
       on all of them. (Investigation RECORD §7.1) */
    if (this.repeatMode === 'one' && this.current) {
      if (t) t._retried = false;
      this._wdResumeCount = 0;
      this._wdEnterNetHold('repeat-hold', {});
      return;
    }
    /* QUEUE CURE (2026-12-28) — ANTI-BURN GATE: this failure spent
       the track's one reload. If the track never reached playback
       at all, the failure is network-class far more often than a
       bad file. Three never-played failures in a row — or any one
       while the browser reports offline — means the NETWORK is
       down, not the album: hold on this track and let the
       watchdog retry it (see _wdTick), rather than skipping
       through the remaining queue into the ended state. A track
       that DID play and then died keeps the announced skip. */
    if (this.engine === 'audio' && t && this._wdPlayedGen !== this._wdGen) {
      this._wdConsecFails++;
      if (this._wdConsecFails >= 3 || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
        this._wdEnterNetHold('net-hold', { fails: this._wdConsecFails });
        return;
      }
    }
    /* REPEAT CURE (2026-12-29) — PLAYED-THEN-DIED STREAK +
       MARCH FUSE (investigation RECORD §7.4/§7.5). What reaches
       here has spent its reload and is not a never-played
       failure: the track played (this generation or an earlier
       one) and died anyway. A death before meaningful progress
       — under 30s played AND under 25% of the track — counts
       toward a streak; three in a row engage the same NET HOLD
       instead of marching the queue into the ended state. And
       whatever the class, more than 3 skips inside 10s engage
       the hold outright: the sub-second queue burn is
       structurally impossible. A hold's retry is playAt() on
       this same track, so a streak victim is retried in place,
       not abandoned. */
    if (this.engine === 'audio' && t) {
      const aPos = this.audio.currentTime || 0;
      const aDur = this.audio.duration || 0;
      const playedSecs = Math.max(0, aPos - this._wdPlayStartPos);
      if (playedSecs < 30 && !(aDur > 0 && playedSecs >= aDur * 0.25)) {
        this._wdDiedStreak++;
        if (this._wdDiedStreak >= 3) { this._wdEnterNetHold('died-hold', { streak: this._wdDiedStreak }); return; }
      }
      const skipNow = this._wdNow();
      this._wdSkipTimes = this._wdSkipTimes.filter((ts) => skipNow - ts < 10000);
      this._wdSkipTimes.push(skipNow);
      if (this._wdSkipTimes.length > 3) { this._wdEnterNetHold('march-hold', { skips: this._wdSkipTimes.length }); return; }
    }
    if (this.qIndex + 1 < this.queue.length) {
      const bad = this.current.title || 'That track';
      this.playAt(this.qIndex + 1);
      this.subEl.textContent = `${bad} couldn\u2019t load \u2014 skipped`;
      return;
    }
    this.enterEnded();
  },
  /* G-06: the ended state is a place — cover held, replay offered, and
     the next title named whenever one exists. Never a cold stop. */
  enterEnded() {
    this.ended = true;
    this._wdDisarm(); // ADVANCE CURE v2 (G1): the queue completed naturally — intent off
    this.setPlayingUI(false);
    const nextT = this.qIndex + 1 < this.queue.length ? this.queue[this.qIndex + 1] : null;
    const title = this.current ? (this.current.title || 'Untitled') : '';
    this.subEl.textContent = nextT ? `Ended — next: ${nextT.title}` : 'Ended';
    this.stageEndedLineEl.textContent = nextT
      ? `“${title}” ended — next: ${nextT.title}` : `“${title}” ended`;
    this.npEndedLineEl.textContent = this.stageEndedLineEl.textContent;
    this.stageEndedEl.hidden = false;
    this.npEndedEl.hidden = false;
    this.syncTransport(false);
    this.emit();
  },
  replay() {
    if (!this.current) return;
    this._wdArm(); // ADVANCE CURE v2 (G1): replay is a play decision — intent armed
    this._wdEndedGen = -1; // PLAYTHROUGH CURE: a replayed track may end honestly again — its end is not yet consumed
    this.ended = false;
    this.stageEndedEl.hidden = true;
    this.npEndedEl.hidden = true;
    this.subEl.textContent = this.current.sub || '';
    if (this.engine === 'yt' && this.qIndex >= 0) { this.playAt(this.qIndex); return; }
    if (this.engine === 'yt' && this.current.youtubeId) {
      this.setFace(this.current);
      this._ytLoad(this.current.youtubeId);
      return;
    }
    if (this.engine === 'video' && this.videoEl) { this.videoEl.currentTime = 0; this.videoEl.play(); return; }
    if (this.engine === 'audio') { this.audio.currentTime = 0; const rpGen2 = this._wdGen; const rp2 = this.audio.play(); if (rp2 && rp2.catch) rp2.catch((e) => this._wdPlayRejected(e, rpGen2)); }
  },
  close() {
    if (this.yt && this.ytReady) this.yt.stopVideo();
    this._wdDisarm();           // ADVANCE CURE v2 (G1): player closed — intent off
    this._wdGen++;              // ADVANCE CURE v2 (G3): the closed session's callbacks no-op
    this.seeking = false;       // ADVANCE CURE v2 (G4): seek state cleared on close
    this._wdSeekSince = 0;
    this._wdReleasePreload();   // ADVANCE CURE v2 (G6): the secondary request is released on close
    this.audio.pause(); this.audio.removeAttribute('src'); this.audio.load();
    this._stopVideo();
    this.engine = null; this.queue = []; this.qIndex = -1; this.queueLabel = '';
    this.current = null;
    if (this._msOk()) { try { navigator.mediaSession.metadata = null; navigator.mediaSession.playbackState = 'none'; } catch (e) {} }
    this.repeatMode = 'off'; this.ended = false;
    this.setBuffering(false);
    this.closeStage();
    this.closeNowPlaying();
    this.syncVideoSurface();
    this.npQueueOpen = false;
    this.npLyricsOpen = false;
    this.syncLyrics();
    this.titleEl.textContent = 'Nothing playing';
    this.subEl.textContent = 'Pick a song in the Listen hub';
    this.coverEl.innerHTML = '<span>16:3</span>';
    this.stageTitleEl.textContent = 'Nothing playing';
    this.stageSubEl.textContent = '';
    this.stageCoverEl.innerHTML = '<span>16:3</span>';
    this.npTitleEl.textContent = 'Nothing playing';
    this.syncLibHeart(null);
    this.shuffle = false; this.shuffleOrder = null; this.syncShuffle();
    this.npSubEl.textContent = '';
    this.npCoverEl.innerHTML = '<span>16:3</span>';
    this.provEl.hidden = true;
    this.stageProvEl.hidden = true;
    this.npProvEl.hidden = true;
    this.stageEndedEl.hidden = true;
    this.npEndedEl.hidden = true;
    this.coverEl.disabled = true;
    this.titleEl.disabled = true;
    for (const el of [this.seekEl, this.stageSeekEl, this.npSeekEl]) { el.value = 0; el.disabled = true; }
    this.elapsedEl.textContent = '0:00'; this.totalEl.textContent = '';
    this.stageElapsedEl.textContent = '0:00'; this.stageTotalEl.textContent = '';
    this.npElapsedEl.textContent = '0:00'; this.npTotalEl.textContent = '';
    this.setPlayingUI(false);
    this.syncTransport(false);
    this.syncDock();
    this.renderQueue();
    this.renderNpQueue();
    this.syncEqFace();
    this.syncViz();
    this.emit();
  },
  position() {
    if (this.engine === 'yt' && this.ytReady) {
      return { t: this.yt.getCurrentTime() || 0, d: this.yt.getDuration() || 0 };
    }
    if (this.engine === 'audio') return { t: this.audio.currentTime || 0, d: this.audio.duration || 0 };
    if (this.engine === 'video' && this.videoEl) return { t: this.videoEl.currentTime || 0, d: this.videoEl.duration || 0 };
    return { t: 0, d: 0 };
  },
  state() {
    const p = this.position();
    return {
      engine: this.engine,
      youtubeId: this.current ? (this.current.youtubeId || null) : null,
    src: this.current ? (this.current.src || null) : null,
      video: this.current ? (this.current.video || null) : null,
      title: this.current ? this.current.title : null,
      queueLength: this.queue.length, qIndex: this.qIndex, queueLabel: this.queueLabel,
      currentTime: p.t, duration: p.d,
      paused: this.engine === 'yt' ? (this.ytReady ? this.yt.getPlayerState() !== 1 : null)
        : this.engine === 'audio' ? this.audio.paused
        : this.engine === 'video' && this.videoEl ? this.videoEl.paused : null,
      ytState: this.engine === 'yt' && this.ytReady ? this.yt.getPlayerState() : null,
      repeatMode: this.repeatMode, repeatOne: this.repeatMode === 'one', ended: this.ended,
      buffering: this.buffering, stageOpen: this.stageOpen,
      npOpen: this.npOpen, npContext: this.npContext, volume: this.volume,
      npLyricsOpen: this.npLyricsOpen, hasLyrics: !!this.lyricsEntry(),
    };
  },
  /* MEDIASESSION PACKET 2026-12-21: OS / lock-screen / headphone
     transport. shell.js shipped with NO MediaSession wiring at all
     (skip audit observation 1) — this block is the whole surface.
     Every handler calls the LIVE player method at press time — the
     same toggle()/next()/prev()/skipBy()/seekTo() the on-screen
     buttons call — so OS transport reads the same queue/repeat state
     the buttons use and can never act on a stale snapshot. All of it
     is guarded: no MediaSession, no wiring, no error. */
  _msOk() { return typeof navigator !== 'undefined' && 'mediaSession' in navigator; },
  _msInit() {
    if (!this._msOk() || this._msWired) return;
    this._msWired = true;
    const P = this;
    const ms = navigator.mediaSession;
    const wire = (action, fn) => { try { ms.setActionHandler(action, fn); } catch (e) { /* action unsupported on this browser — the rest still wire */ } };
    /* play/pause route through toggle() — the button path — gated on
       the live paused state so an OS play on a playing track (or an
       OS pause on a paused one) is a no-op, never a flip. */
    wire('play', () => { if (P.state().paused) P.toggle(); });
    wire('pause', () => { if (P.state().paused === false) P.toggle(); });
    wire('nexttrack', () => P.next());
    wire('previoustrack', () => P.prev());
    /* The NP face's +/-10s buttons call skipBy(+/-10); the OS seek
       actions call the same function, honoring the OS seekOffset
       when one is supplied. seekto rides seekTo() — the same call
       the seek sliders make. */
    wire('seekbackward', (d) => P.skipBy(-((d && d.seekOffset) || 10)));
    wire('seekforward', (d) => P.skipBy((d && d.seekOffset) || 10));
    wire('seekto', (d) => { if (d && typeof d.seekTime === 'number' && isFinite(d.seekTime)) P.seekTo(Math.max(0, d.seekTime)); });
  },
  /* Metadata on track change, from the player's own data: the face
     track (this.current) carries title/sub/cover/artistArt — the
     exact sources setFace() paints — and the raw queue entry carries
     records' own encoding (title "Song — Artist", sub = album
     title), which is decoded back apart here and nowhere else. */
  _msMetadata() {
    if (!this._msOk()) return;
    const cur = this.current;
    if (!cur) return;
    const entry = (this.qIndex >= 0 && this.qIndex < this.queue.length) ? this.queue[this.qIndex] : null;
    const rawTitle = (entry && entry.title) || cur.title || '';
    /* FOUNDER DEFECT CURE (2026-12-30): the header identity is the
       playing track's FULL title — and so is the OS surface's. The
       old split at the billing dash fed the lock screen a fragment
       of the title; the title now goes out verbatim, the billing
       name rides as the artist. */
    const title = rawTitle;
    const cut = rawTitle.lastIndexOf(' — ');
    const artist = cut > 0 ? rawTitle.slice(cut + 3) : (cur.sub || '');
    const album = (entry && entry.sub) || this.queueLabel || '';
    const art = [];
    const seen = {};
    for (const src of [cur.cover, cur.artistArt]) {
      if (!src || seen[src]) continue;
      seen[src] = true;
      const ext = (src.split('?')[0].split('.').pop() || '').toLowerCase();
      const type = ext === 'webp' ? 'image/webp' : ext === 'png' ? 'image/png'
        : (ext === 'jpg' || ext === 'jpeg') ? 'image/jpeg' : null;
      art.push(type ? { src, type } : { src });
    }
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: title || 'Untitled', artist, album, artwork: art,
      });
    } catch (e) { /* a metadata shape this browser rejects must never break playback */ }
  },
  /* playbackState, from the same state() the faces read. Called from
     setPlayingUI (the single play/pause funnel for every engine) and
     from setFace (a fresh track resets the ended flag). */
  _msPlayback() {
    if (!this._msOk()) return;
    const paused = this.state().paused;
    if (paused === null) return;
    try { navigator.mediaSession.playbackState = this.ended ? 'none' : (paused ? 'paused' : 'playing'); } catch (e) {}
  },
  /* Position state, from position() — the ticker's own source. Only
     set when the engine reports a real duration (the G-09 rule the
     seek sliders already live by). Called from the 500 ms ticker. */
  _msPosition() {
    if (!this._msOk() || !this.current) return;
    const p = this.position();
    if (!(p.d > 0) || !isFinite(p.d)) return;
    try {
      navigator.mediaSession.setPositionState({
        duration: p.d,
        playbackPosition: Math.min(Math.max(p.t || 0, 0), p.d),
        playbackRate: 1,
      });
    } catch (e) {}
  },
};
Player.syncDock(); /* idle at first paint: no track, no dock */
Player.syncRepeat(); /* repeat faces paint their mode from first load */
Player._msInit(); /* MEDIASESSION PACKET: OS transport handlers, registered once */
Player.audio.crossOrigin = 'anonymous'; /* PARITY P3: every house file is served CORS-open to this origin — the EQ graph must hear the real signal (set before any src loads) */
Player._wdStart(); /* ADVANCE CURE v2: the stall watchdog runs for the page's life */
Player.audio.addEventListener('play', () => Player.setPlayingUI(true));
Player.audio.addEventListener('pause', () => Player.setPlayingUI(false));
Player.audio.addEventListener('ended', () => {
  /* PLAYTHROUGH CURE — HUNK 1: if the watchdog reconcile already
     consumed this generation's end (the event was swallowed and
     the page healed first), a late delivery of the real event
     must not advance a second time. An event whose element no
     longer sits in the ended state is likewise stale — the
     advance it belonged to has already happened. */
  if (!Player.audio.ended) return;
  if (Player._wdEndedGen === Player._wdGen) return;
  Player._wdEndedGen = Player._wdGen;
  Player.onEnded();
});
Player.audio.addEventListener('error', () => Player.onTrackError());
/* ADVANCE CURE v2: 'stalled' / 'waiting' are the browser's own
   distress signals — they feed the watchdog an extra observation
   tick and nothing more. The buffering face stays owned by the
   wiring above (waiting -> spinner on; playing / canplay -> off);
   v2 adds no second UI path. */
Player.audio.addEventListener('stalled', () => Player._wdTick());
Player.audio.addEventListener('waiting', () => Player._wdTick());
/* ADVANCE CURE v2 (G2): on return from suspension, revalidate
   position + intent BEFORE any tick can judge the gap — a long
   suspension alone never declares a stall. 'resume' is the
   page-lifecycle event (Chrome); the listener is inert where the
   event never fires. */
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') Player._wdRevalidate(); });
window.addEventListener('pageshow', () => Player._wdRevalidate());
document.addEventListener('resume', () => Player._wdRevalidate());
Player.audio.addEventListener('waiting', () => Player.setBuffering(true));
Player.audio.addEventListener('playing', () => Player.setBuffering(false));
/* QUEUE CURE (2026-12-28): real playback reached — the never-played
   failure streak and any anti-burn hold clear; the album is alive. */
Player.audio.addEventListener('playing', () => {
  Player._wdPlayedGen = Player._wdGen;
  Player._wdConsecFails = 0;
  Player._wdBlockedRetries = 0; /* REPEAT CURE (2026-12-29): a healed block closes the un-park episode — */
  Player._wdBlocked = false;    /* the retry budget resets AND the block itself clears: while the flag stood, the watchdog stayed in its blocked branch re-calling play() on a playing element and never resumed stall duty for that track */
  if (Player._wdNetHold) { Player._wdNetHold = false; Player._wdLog('net-hold-clear', {}); }
});
Player.audio.addEventListener('canplay', () => Player.setBuffering(false));
/* The video engine's element carries the same transport wiring as the
   <audio> element — one face, three engines. */
if (Player.videoEl) {
  Player.videoEl.addEventListener('play', () => Player.setPlayingUI(true));
  Player.videoEl.addEventListener('pause', () => Player.setPlayingUI(false));
  Player.videoEl.addEventListener('ended', () => {
    /* PLAYTHROUGH CURE — HUNK 3: the identical consumed-end
       guard as the audio element's listener, above. */
    if (!Player.videoEl.ended) return;
    if (Player._wdEndedGen === Player._wdGen) return;
    Player._wdEndedGen = Player._wdGen;
    Player.onEnded();
  });
  Player.videoEl.addEventListener('error', () => Player.onTrackError());
  /* PLAYTHROUGH CURE 2: the video element's own distress
     signals feed the watchdog the same extra observation
     ticks the audio element's do (v2 wired them for audio
     only) — a hanging premiere announces itself here long
     before the interval's next pass. */
  Player.videoEl.addEventListener('stalled', () => Player._wdTick());
  Player.videoEl.addEventListener('waiting', () => Player._wdTick());
  Player.videoEl.addEventListener('waiting', () => Player.setBuffering(true));
  Player.videoEl.addEventListener('playing', () => Player.setBuffering(false));
  /* QUEUE CURE (2026-12-28): the same hold-clear as the audio
     element's listener — a queue entry retried as video after an
     audio-side hold must not leave the hold flag stale. */
  Player.videoEl.addEventListener('playing', () => {
    Player._wdPlayedGen = Player._wdGen;
    Player._wdConsecFails = 0;
    Player._wdBlockedRetries = 0; /* REPEAT CURE (2026-12-29): parity with the audio listener — */
    Player._wdBlocked = false;    /* a healed block closes the un-park episode on this engine too */
    if (Player._wdNetHold) { Player._wdNetHold = false; Player._wdLog('net-hold-clear', {}); }
  });
  Player.videoEl.addEventListener('canplay', () => Player.setBuffering(false));
}
$('btn-play').addEventListener('click', () => Player.toggle());
$('btn-next').addEventListener('click', () => Player.next());
$('btn-prev').addEventListener('click', () => Player.prev());
$('btn-close').addEventListener('click', () => Player.close());
/* Dock repeat: guarded like the lyrics wiring — an older
   index.html without the button leaves the path a no-op. */
const barRepeatBtn = $('btn-bar-repeat');
if (barRepeatBtn) barRepeatBtn.addEventListener('click', () => Player.cycleRepeat());
/* PLAYER PARITY (2026-12-29): ONE tap from the bar opens THE player
   (the Stage tier is retired — Kairo's one-tap road, gap #7). */
$('player-cover').addEventListener('click', () => Player.openNowPlaying());
$('player-title').addEventListener('click', () => Player.openNowPlaying());
/* Now Playing page controls — same engine, same transport functions. */
$('btn-np-play').addEventListener('click', () => Player.toggle());
$('btn-np-next').addEventListener('click', () => Player.next());
$('btn-np-prev').addEventListener('click', () => Player.prev());
$('btn-np-repeat').addEventListener('click', () => Player.cycleRepeat());
$('btn-np-replay').addEventListener('click', () => Player.replay());
$('btn-np-back10').addEventListener('click', () => Player.skipBy(-10));
$('btn-np-fwd10').addEventListener('click', () => Player.skipBy(10));
$('btn-np-back').addEventListener('click', () => Player.closeNowPlaying());
$('np-volume').addEventListener('input', (e) => Player.setVolume(+e.target.value));
/* PARITY P2: the hold face's retry rides the hold's own road — a
   fresh play decision on the held track (the same retry the hold's
   timer and a gesture take). */
const npRetryBtn = $('btn-np-retry');
if (npRetryBtn) npRetryBtn.addEventListener('click', () => { if (Player.qIndex >= 0) Player.playAt(Player.qIndex); });
/* PARITY P3: the EQ console toggle + bypass. Opening the console is
   the gesture that builds the WebAudio graph. */
const npEqBtn = $('btn-np-eq');
if (npEqBtn) npEqBtn.addEventListener('click', () => {
  Player.eqOpen = !Player.eqOpen;
  if (Player.eqOpen) Player.ensureEqGraph();
  Player.syncEqFace();
});
const npEqBypassBtn = $('btn-np-eq-bypass');
if (npEqBypassBtn) npEqBypassBtn.addEventListener('click', () => { Player.eqBypass = !Player.eqBypass; Player.applyEq(); });
/* PARITY P4: the video-mode switch flips the standing choice. */
const npVmodeBtn = $('btn-np-vmode');
if (npVmodeBtn) npVmodeBtn.addEventListener('click', () => Player.setVideoMode(Player.videoMode === 'video' ? 'audio' : 'video'));
/* Lyrics toggle: pure panel show/hide — playback is never touched. */
const npLyricsBtn = $('btn-np-lyrics');
if (npLyricsBtn) npLyricsBtn.addEventListener('click', () => {
  Player.npLyricsOpen = !Player.npLyricsOpen;
  Player.syncLyrics();
});
/* The backdrop film's 'playing' listener retired with its element
   (founder defect cure 2026-12-30): #np-film no longer exists in the
   markup, and an unguarded lookup here halted the whole shell. */
/* NOW-PLAYING STAGE: a hidden tab pauses the cinematic; a visible
   one re-syncs it (syncCine re-reads every gate). */
document.addEventListener('visibilitychange', () => { Player.syncCine(); Player.syncMiniCine(); });
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (Player.npOpen) Player.closeNowPlaying();
  else if (Player.stageOpen) Player.closeStage();
});
/* Seek wiring, all three faces. G-09: a seek control is only live once
   the engine reports a real duration — until then the row shows elapsed
   only and offers no false total. */
for (const el of [...new Set([Player.seekEl, Player.stageSeekEl, Player.npSeekEl])]) {
  el.addEventListener('input', () => {
    const { d } = Player.position();
    if (d > 0) Player.seekTo((el.value / 1000) * d);
  });
  el.addEventListener('pointerdown', () => { Player.seeking = true; });
  el.addEventListener('keydown', () => { Player.seeking = true; });
  el.addEventListener('change', () => { Player.seeking = false; });
}
setInterval(() => {
  if (!Player.current) return;
  const { t, d } = Player.position();
  const elapsed = fmt(t);
  Player.elapsedEl.textContent = elapsed;
  Player.stageElapsedEl.textContent = elapsed;
  Player.npElapsedEl.textContent = elapsed;
  const known = d > 0;
  for (const [seek, total] of [[Player.seekEl, Player.totalEl], [Player.stageSeekEl, Player.stageTotalEl], [Player.npSeekEl, Player.npTotalEl]]) {
    total.textContent = known ? fmt(d) : '';
    seek.disabled = !known;
    seek.classList.toggle('seek-static', !known);
    if (known && !Player.seeking) seek.value = Math.round((t / d) * 1000);
    if (!known) seek.value = 0;
  }
  Player._msPosition();
  Player.syncFaceTruth(); /* PARITY P2: the hold engages inside watchdog ticks — the face follows within a beat */
  if (Player.npOpen && Player._cineAudioState !== Player.audioState()) Player.syncCine();
}, 500);
window.FaithPlayer = Player;

/* ---------- AMP-UP PHASE 2B (2026-11-22): shared film slot + motion
   + the FaithGuide host ----------
   FaithFilm: one cinematic film at the top of every hub (founder
   order 17:47). slotHtml paints the poster first (a still frame
   under reduced motion — no video element at all); wire() runs the
   play/pause discipline: a film plays only while it is on screen.
   Films are presentation atmosphere over the hub's real content;
   a hub whose film is still owed (see the Phase 2B record's CP-F5
   table) renders the slot with its poster still and an honest note. */
const MOTION_REDUCED = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const filmEsc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
window.FaithFilm = {
  reduced: MOTION_REDUCED,
  slotHtml({ src = null, poster, title, note = '' }) {
    const media = (src && !MOTION_REDUCED)
      ? `<video muted loop playsinline autoplay preload="metadata" poster="${filmEsc(poster)}" aria-hidden="true"><source src="${filmEsc(src)}" type="video/mp4"></video>`
      : `<img class="hubfilm-still" src="${filmEsc(poster)}" alt="" aria-hidden="true">`;
    return `<section class="hubfilm gold-frame" data-hubfilm aria-label="16:3 Faith presents — a film for this room">
      ${media}<span class="hubfilm-shade"></span><span class="glow-sweep" aria-hidden="true"></span>
      <span class="hubfilm-cap"><span><span class="hubfilm-brand">16:3 Faith Presents</span>
      <span class="hubfilm-title" style="display:block">${filmEsc(title)}</span></span>
      ${note ? `<span class="hubfilm-note">${filmEsc(note)}</span>` : ''}</span></section>`;
  },
  wire(scope) {
    if (!scope || MOTION_REDUCED || typeof IntersectionObserver !== 'function') return;
    scope.querySelectorAll('[data-hubfilm] video').forEach((v) => {
      /* BLINK CURE (2026-11-22): wiring is idempotent — a film element
         preserved across a hub repaint (community's settle paint keeps
         the very element) must never collect a second observer/retry
         stack; the first wiring owns it for its whole life. */
      if (v.dataset.filmWired) return;
      v.dataset.filmWired = '1';
      /* Phase 2B live-walk cure (2026-11-22): a rejected play() or a
         media error used to leave the poster up SILENTLY forever (the
         live walk watched two film slots sit static for minutes with
         nothing logged). Playback failure now retries with a reload
         between attempts (max 3) and logs every failure; the poster
         remains the honest still face only after the retries are
         spent — never a silent dead slot. */
      let tries = 0, onScreen = false;
      const attempt = () => {
        if (!onScreen) return;
        const p = v.play();
        if (p && typeof p.catch === 'function') p.catch((err) => retry('play() rejected: ' + (err?.name || err)));
      };
      const retry = (why) => {
        if (tries >= 3) { console.warn('[FaithFilm] playback failed after 3 retries; poster stands —', why, v.currentSrc || v.querySelector('source')?.src || ''); return; }
        tries += 1;
        console.warn(`[FaithFilm] playback retry ${tries}/3 —`, why);
        setTimeout(() => { if (!v.isConnected) return; try { v.load(); } catch { /* load is best-effort */ } attempt(); }, 1200 * tries);
      };
      v.addEventListener('error', () => retry('media error ' + (v.error?.code ?? '')), { passive: true });
      const srcEl = v.querySelector('source');
      if (srcEl) srcEl.addEventListener('error', () => retry('source failed to load'), { passive: true });
      const io = new IntersectionObserver((es) => es.forEach((e) => {
        onScreen = e.isIntersecting;
        if (e.isIntersecting) { attempt(); } else { v.pause(); }
      }), { threshold: 0.15 });
      io.observe(v);
    });
  },
};
window.FaithMotion = {
  reduced: MOTION_REDUCED,
  armReveals(scopeRoot) {
    if (!scopeRoot || MOTION_REDUCED || typeof IntersectionObserver !== 'function') return;
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: 0.08 });
    scopeRoot.querySelectorAll('.reveal').forEach((el) => io.observe(el));
  },
};

/* FaithGuide — the persistent AI host (consult ruling (c)): the
   button opens a small panel (FAQs, door shortcuts, feature notes,
   the pastoral routing line). It never routes into Faith Answers
   and never speaks for a person: where a person is needed, it says
   so and points at the pastoral team. The greeting bubble shows
   until dismissed once; the dismissal is remembered. */
(function mountFaithGuide() {
  const wrap = document.createElement('div');
  wrap.id = 'faithguide';
  const dismissed = (() => { try { return localStorage.getItem('fg-dismissed') === '1'; } catch { return false; } })();
  wrap.innerHTML = `
    <div class="fg-bubble" data-fg-bubble ${dismissed ? 'hidden' : ''}><b>✦ FaithGuide here.</b><br>I'm the house's AI host — doors, questions, and the way around. Tap my name any time.<button type="button" data-fg-dismiss>Got it</button></div>
    <section id="fg-panel" data-fg-panel hidden aria-label="FaithGuide — the house AI host">
      <h3>Faith<span>Guide</span></h3><p class="fg-sub">The house AI host · Powered by AI</p>
      <p>Welcome home. I keep the doors of this house —<b> Watch, Listen, Read, Pray, Community, Give, Shop</b> — and I can tell you how each room works. I'm a program, labeled as one; I never pretend to be a person.</p>
      <div class="fg-doors">${HUB_ORDER.map((h) => `<button type="button" data-fg-door="${h === 'pray' ? 'devotionals' : h}">${h === 'pray' ? 'Daily Devotional' : h === 'read' ? 'Bible' : h[0].toUpperCase() + h.slice(1)}</button>`).join('')}</div>
      <p class="fg-q">Is membership free?</p>
      <p>Yes. Joining the house is free — the Join button at the top opens your account. Ministry here is never paywalled.</p>
      <p class="fg-q">What is 16:3?</p>
      <p>Proverbs 16:3 — “Commit thy works unto the LORD, and thy thoughts shall be established.” It's the verse this whole house is built on.</p>
      <p class="fg-q">Who leads the house?</p>
      <p>Pastor Jeremy “Chico” Mills — founder and pastor of 16:3 Faith, and a USAF veteran. You'll find him on the home page, under Meet the Pastor.</p>
      <button type="button" class="fg-close" data-fg-close>Close</button>
    </section>
    <button type="button" id="fg-btn" data-fg-btn aria-haspopup="dialog"><span class="fg-spark">✦</span>FaithGuide</button>`;
  document.body.appendChild(wrap);
  const panel = wrap.querySelector('[data-fg-panel]');
  wrap.querySelector('[data-fg-btn]').addEventListener('click', () => { panel.hidden = !panel.hidden; });
  wrap.querySelector('[data-fg-close]').addEventListener('click', () => { panel.hidden = true; });
  wrap.querySelector('[data-fg-dismiss]').addEventListener('click', () => {
    wrap.querySelector('[data-fg-bubble]').hidden = true;
    try { localStorage.setItem('fg-dismissed', '1'); } catch { /* private mode: the bubble simply returns next visit */ }
  });
  wrap.querySelectorAll('[data-fg-door]').forEach((b) => b.addEventListener('click', () => {
    panel.hidden = true;
    const target = '#/' + b.dataset.fgDoor;
    if (location.hash !== target) location.hash = target;
  }));
})();

/* ---------- FRESHNESS PILL (2026-12-19, Rev 2) ----------
   THE DEFECT (founder's phone, 2026-12-18): an open tab kept executing a
   pre-landing copy of the site for hours — records.js answers with
   Cache-Control max-age=600 and the app-shell service worker serves JS
   stale-while-revalidate — so songs that had already landed rendered as
   "not yet playable." Nothing ever told the tab it was old.
   THE CURE, in two halves:
   1. VERSION CHECK. assets/build-stamp.json carries the build stamp of
      the current deploy. This module fetches it (unique query + no-store,
      so neither the HTTP cache nor the service worker can hand back a
      stale copy — the SW passes .json through untouched) once at boot to
      pin the stamp this page load belongs to, then again whenever the
      tab becomes visible (and on a bfcache restore). When the served
      stamp has moved past the pinned one, this tab is running an old
      deploy: a discreet gold-on-black pill appears — "Something new just
      landed — tap to refresh" (generic copy: the stamp also moves for
      non-music deployments) — and tapping it reloads the page exactly
      once for that stamp. Dismissing hides it for that stamp only.
      PLAYBACK GUARD (Rev 2): if the shell's Player is actively playing
      (or buffering a YouTube track) when the pill is tapped, the first
      tap only flips the pill to a warning — "Refreshing will pause your
      music — tap again to refresh" — and a second tap reloads. Nothing
      ever auto-reloads, and the pill appearing never interrupts playback.
   2. CACHE-BUSTED HUBS. loadHub() loads every hub module — records.js
      included — under ?v=<boot stamp>, so a fresh load after a deploy
      can never execute a cached module from the previous deploy, and the
      pill's reload genuinely arrives on the new code. The shell entry
      point itself is versioned the same way in index.html
      (assets/js/shell.js?v=<stamp>) so a returning visitor's cached
      shell cannot predate this mechanism unnoticed.
   CHECK DISCIPLINE (Rev 2): re-checks are throttled (30 s minimum gap),
   never overlap (an in-flight check suppresses new ones), and are
   bounded — a check fetch that has not settled in 4 s is abandoned as
   "no stamp," so a hung fetch can never suppress checks for the rest of
   the page's life.
   FUTURE NOTE (not built): build-stamp.json may one day carry a
   release-type flag (e.g. "kind": "music"); the pill copy could then
   branch to music-specific wording. Today the code reads only `build`
   and always uses the generic copy.
   FAIL-SOFT LAW (the Living Cards lesson): if the stamp fetch fails,
   hangs, or returns junk, this module does nothing at all — no pill, no
   bust, hub loading proceeds exactly as it did before the cure. Storage
   failures (sessionStorage throwing) degrade the same way: the reload
   still happens, guarded by the boot re-pin after it. The check never
   gates content, never touches the hash router, and consults the Player
   read-only; diagnostics live on window.__faithBuild for field proof. */
(function faithFreshness() {
  var STAMP_URL = 'assets/build-stamp.json';
  var FIRST_WAIT_MS = 900;         /* loadHub never waits longer than this for the boot stamp */
  var CHECK_GAP_MS = 30000;        /* minimum gap between visibility checks */
  var CHECK_FETCH_TIMEOUT_MS = 4000; /* a re-check fetch is abandoned after this */
  var PILL_COPY = 'Something new just landed — tap to refresh';
  var PILL_WARN_COPY = 'Refreshing will pause your music — tap again to refresh';
  var bootStamp = null;       /* the stamp this page load pinned at boot */
  var firstDone = false;
  var resolveFirst = null;
  var firstPromise = new Promise(function (res) { resolveFirst = res; });
  var lastCheckAt = 0;
  var checkInFlight = false;
  var pillEl = null;
  var pillStamp = null;       /* served stamp the visible pill belongs to */
  var pillWarned = false;     /* the visible pill has flipped to its playback warning */
  var dismissedFor = null;    /* served stamp the user dismissed */

  function settleFirst() {
    if (!firstDone) { firstDone = true; resolveFirst(bootStamp); }
  }

  /* timeoutMs > 0 bounds the wait: the race resolves null when the fetch
     has not settled in time (the fetch itself is left to finish into the
     void — its value is discarded, never applied twice). */
  function fetchStamp(timeoutMs) {
    var u = STAMP_URL + '?t=' + Date.now();
    var got = fetch(u, { cache: 'no-store' }).then(function (r) {
      return r && r.ok ? r.json() : null;
    }).then(function (j) {
      return (j && typeof j.build === 'string' && j.build) ? j.build : null;
    }).catch(function () { return null; });
    if (!timeoutMs) return got;
    return Promise.race([got, new Promise(function (res) {
      setTimeout(function () { res(null); }, timeoutMs);
    })]);
  }

  /* Boot: pin this load's stamp. settleFirst also fires on the timeout
     below, so a hung fetch can never hold hub loading hostage. */
  fetchStamp(0).then(function (v) { if (v) bootStamp = v; settleFirst(); });
  setTimeout(settleFirst, FIRST_WAIT_MS);

  function bust(url) {
    return bootStamp ? url + '?v=' + encodeURIComponent(bootStamp) : url;
  }

  /* Playback state comes from the shell's own Player (read-only):
     Player.state() reports `paused` per engine — false while an audio
     or video track plays, and for the YouTube engine false exactly when
     the player state is PLAYING; a YouTube track BUFFERING (ytState 3)
     counts as active too, since a refresh would discard it mid-load.
     Any failure to read the Player degrades to "not playing." */
  function playbackActive() {
    try {
      if (typeof Player === 'undefined' || !Player || typeof Player.state !== 'function') return false;
      var s = Player.state();
      if (!s) return false;
      if (s.paused === false) return true;
      if (s.engine === 'yt' && (s.ytState === 1 || s.ytState === 3)) return true;
      return false;
    } catch (e) { return false; }
  }

  function ensureStyle() {
    if (document.getElementById('faith-pill-style')) return;
    var st = document.createElement('style');
    st.id = 'faith-pill-style';
    st.textContent = [
      '#faith-pill{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(var(--bottombar-h,62px) + 14px + env(safe-area-inset-bottom,0px));z-index:66;display:flex;align-items:center;gap:10px;max-width:calc(100vw - 32px);background:#0a0a0a;border:1px solid #d4af37;border-radius:999px;padding:10px 8px 10px 16px;box-shadow:0 6px 24px rgba(0,0,0,.55);cursor:pointer;}',
      'body.player-on #faith-pill{bottom:calc(var(--bottombar-h,62px) + var(--player-h,96px) + 18px + env(safe-area-inset-bottom,0px));}',
      '@media(min-width:861px){body.player-on #faith-pill{bottom:calc(var(--player-h,96px) + 26px);}}',
      '#faith-pill .fp-label{color:#d4af37;font-size:14px;font-weight:600;letter-spacing:.02em;white-space:nowrap;}',
      '#faith-pill.fp-warn .fp-label{white-space:normal;}',
      '#faith-pill .fp-close{flex:none;width:26px;height:26px;border-radius:50%;border:1px solid rgba(212,175,55,.5);background:transparent;color:#d4af37;font-size:14px;line-height:1;cursor:pointer;padding:0;}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function hidePill() {
    if (pillEl) { pillEl.remove(); pillEl = null; pillStamp = null; pillWarned = false; }
  }

  function reloadOnce(stamp) {
    var KEY = 'faith-pill-reloaded-for';
    try {
      if (sessionStorage.getItem(KEY) === stamp) { hidePill(); return; }
      sessionStorage.setItem(KEY, stamp);
    } catch (e) { /* storage unavailable: reload anyway — after it, the boot stamp re-pins to the served stamp, so no loop forms */ }
    window.location.reload();
  }

  function showPill(stamp) {
    if (pillEl && pillStamp === stamp) return;
    hidePill();
    ensureStyle();
    var el = document.createElement('div');
    el.id = 'faith-pill';
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');
    el.setAttribute('aria-label', PILL_COPY);
    var label = document.createElement('span');
    label.className = 'fp-label';
    label.textContent = PILL_COPY;
    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'fp-close';
    close.setAttribute('aria-label', 'Dismiss');
    close.textContent = '✕';
    close.addEventListener('click', function (ev) {
      if (ev && ev.stopPropagation) ev.stopPropagation();
      dismissedFor = stamp;
      hidePill();
    });
    el.appendChild(label);
    el.appendChild(close);
    el.addEventListener('click', function () {
      /* Playback guard: a tap during active playback warns first; only
         the second tap reloads. With nothing playing, one tap reloads. */
      if (!pillWarned && playbackActive()) {
        pillWarned = true;
        el.className = 'fp-warn';
        label.textContent = PILL_WARN_COPY;
        el.setAttribute('aria-label', PILL_WARN_COPY);
        return;
      }
      reloadOnce(stamp);
    });
    document.body.appendChild(el);
    pillEl = el;
    pillStamp = stamp;
    pillWarned = false;
  }

  function runCheck() {
    if (checkInFlight) return;             /* never overlap checks */
    var now = Date.now();
    if (now - lastCheckAt < CHECK_GAP_MS) return;
    lastCheckAt = now;
    checkInFlight = true;
    fetchStamp(CHECK_FETCH_TIMEOUT_MS).then(function (served) {
      checkInFlight = false;
      if (!served) return;
      if (!bootStamp) { bootStamp = served; return; }  /* first success pins late; never a pill */
      if (served !== bootStamp && served !== dismissedFor) showPill(served);
    });
  }

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') runCheck();
  });
  window.addEventListener('pageshow', function (e) {
    if (e && e.persisted) runCheck();
  });

  window.__faithBuild = {
    first: function () { return firstPromise; },
    stamp: function () { return bootStamp; },
    bust: bust,
    check: runCheck,
    pillStamp: function () { return pillStamp; },
    warned: function () { return pillWarned; },
    playing: playbackActive
  };
})();

function setActiveNav(name) {
  document.querySelectorAll('[data-nav]').forEach((a) => {
    a.classList.toggle('on', a.dataset.nav === (name === 'read' && /^#\/read\/(devotional|word)/.test(location.hash) ? 'devotionals' : name));
  });
}

async function loadHub(name) {
  if (!loaded.has(name)) {
    const t0 = performance.now();
    /* SIGN-IN PAGE (2026-11-24): #/join is the same module as #/signin —
       hubs/signin.js reads the hash to pick its mode. */
    const file = name === 'join' ? 'signin' : name === 'ministry' ? 'home' : name;
    /* FRESHNESS PILL (2026-12-19): hub modules load under the boot build
       stamp so a fresh load after a deploy never executes a stale cached
       module (records.js included). No stamp — the fetch failed — means
       the plain URL, exactly the pre-cure behavior. */
    if (window.__faithBuild) await window.__faithBuild.first();
    const module = await import(window.__faithBuild ? window.__faithBuild.bust(`./hubs/${file}.js`) : `./hubs/${file}.js`);
    loaded.set(name, { module, loadedAt: performance.now(), loadMs: performance.now() - t0 });
  }
  return loaded.get(name).module;
}

/* ---------- HUB PREFETCH (SPA SPEED P1, 2026-12-23) ----------
   Route changes used to pay the full module download + parse at tap
   time: navigate() awaits loadHub() before it may swap the view, and
   nothing anywhere warmed a module early. Now, once the first render
   lands, an idle sweep warms the hub modules — records and films first
   (the two heaviest doors), then the rest of HUB_ORDER, people, pastor
   and home — through the SAME loadHub() the tap uses, so the `loaded`
   map dedupes and a later tap reuses the parsed module; the import is
   never fetched twice. A pointerdown / hover on any [data-nav] link
   warms that link's hub immediately, ahead of the click. The idle
   sweep spends nothing on a constrained link: Save-Data or a 2g-class
   effectiveType — the same gate the Player's preload reads — skips it
   (intent warming still answers an actual touch). Fail-soft: a failed
   warm is swallowed; the tap path retries through loadHub as before. */
const Prefetch = {
  armed: false,
  warming: new Set(),
  constrained() {
    const conn = (typeof navigator !== 'undefined' && navigator.connection) || null;
    return !!(conn && (conn.saveData || conn.effectiveType === '2g' || conn.effectiveType === 'slow-2g'));
  },
  warm(name) {
    if (name === 'devotionals') name = 'read';
    if (name === 'listen') name = 'records';
    if (!name || loaded.has(name) || this.warming.has(name)) return;
    this.warming.add(name);
    loadHub(name).catch(() => { /* best-effort: the real tap retries */ })
      .finally(() => this.warming.delete(name));
  },
  schedule(fn) {
    if ('requestIdleCallback' in window) window.requestIdleCallback(fn, { timeout: 5000 });
    else setTimeout(fn, 1500);
  },
  arm() {
    if (this.armed) return;
    this.armed = true;
    const intent = (e) => {
      const a = e.target && e.target.closest ? e.target.closest('[data-nav]') : null;
      if (a) this.warm(a.dataset.nav);
    };
    document.addEventListener('pointerdown', intent, { passive: true });
    document.addEventListener('mouseover', intent);
    if (this.constrained()) return; /* metered link: no idle sweep */
    const queue = [...new Set(['records', 'films', ...HUB_ORDER, 'people', 'pastor', 'home'])];
    let i = 0;
    const step = () => {
      if (i >= queue.length) return;
      this.warm(queue[i]);
      i += 1;
      if (i < queue.length) this.schedule(step);
    };
    this.schedule(step);
  },
};

let currentHub = null;

/* ---------- PAGE-TURN SHELL (founder directive 2026-11-23 19:12 MST:
   "switching between hubs, like a book. it goes from page to page like
   the bible") ---------- The whole site is ONE BOOK; HOME is its cover,
   the seven hubs its chapters in nav order. A hub-to-hub switch sweeps
   a gold-edged page plane across the viewport (shell.css #pt-wrap),
   carrying the destination's chapter title at the cover point. The
   turn is an OVERLAY ONLY: navigate()'s render path below is exactly
   as it was — the swap lands underneath the covered moment, the player
   (outside #hub-root) is never touched, no film element is created or
   recreated by a transition, and the plane is pointer-events:none at
   all times, so a tap mid-turn passes straight through to the nav and
   retargets the turn. Same-hub hash changes (artist / person / profile
   pages) are not chapter turns; the first load is not a turn;
   prefers-reduced-motion gets a plain fade of the hub root instead. */
const BOOK_ORDER = ['home', ...HUB_ORDER];
const PageTurn = {
  wrap: null, plane: null, chapterEl: null, titleEl: null, timer: 0, target: null, dir: null,
  ensure() {
    if (this.wrap) return;
    const wrap = document.createElement('div');
    wrap.id = 'pt-wrap';
    wrap.setAttribute('aria-hidden', 'true');
    wrap.innerHTML = '<div class="pt-plane"><div class="pt-chapter"><div class="pt-kicker">16:3 Faith</div><div class="pt-title"></div><div class="pt-rule"></div></div></div>';
    document.body.appendChild(wrap);
    this.wrap = wrap;
    this.plane = wrap.querySelector('.pt-plane');
    this.chapterEl = wrap.querySelector('.pt-chapter');
    this.titleEl = wrap.querySelector('.pt-title');
  },
  cancel() {
    clearTimeout(this.timer);
    this.target = null; this.dir = null;
    if (this.wrap) { this.wrap.remove(); this.wrap = null; this.plane = null; this.chapterEl = null; this.titleEl = null; }
  },
  /* Called at the head of every navigate(): `from` is the hub being
     left (null on first load). A hub change starts a turn — or, if one
     is already sweeping the same direction, retargets it: the sweep
     continues and only the chapter it carries changes. */
  begin(to, from) {
    if (MOTION_REDUCED || from === null || to === from) { this.cancel(); return; }
    /* A destination outside BOOK_ORDER (e.g. a hub added by another
       crew before the book order formally gains its chapter) turns
       forward — a new chapter opening — never a broken index. */
    const fi = BOOK_ORDER.indexOf(from), ti = BOOK_ORDER.indexOf(to);
    const dir = (ti === -1 || fi === -1 || ti >= fi) ? 'fwd' : 'back';
    if (this.wrap && this.dir === dir) {
      this.target = to;
      this.titleEl.textContent = to.toUpperCase();
      this.chapterEl.style.animation = 'none';
      void this.chapterEl.offsetWidth;
      this.chapterEl.style.animation = '';
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.cancel(), 620);
      return;
    }
    this.cancel();
    this.ensure();
    this.target = to; this.dir = dir;
    this.titleEl.textContent = to.toUpperCase();
    this.plane.classList.add(dir === 'fwd' ? 'pt-fwd' : 'pt-back');
    this.timer = setTimeout(() => this.cancel(), 620);
  },
  /* Reduced motion: no plane — a plain short fade of the hub root as
     the new chapter lands. */
  fadeRoot() {
    try { root.animate([{ opacity: 0.15 }, { opacity: 1 }], { duration: 170, easing: 'ease-out' }); } catch { /* WAAPI is best-effort */ }
  },
};

/* HASH-NAV CURE (2026-11-19): two structural guards so a stale render can
   never win. (1) A monotonic navigation token: navigate() awaits the hub
   module, and a slow module for an earlier navigation must not commit
   after a newer navigation has started. (2) A per-navigation view
   container: each hub renders into its own element inside #hub-root.
   Hubs hold module-level state and repaint asynchronously when live data
   lands (community's cursor chain, pray's counters leg) — those paints
   write into the element they were handed, so once a newer navigation
   replaces the container, every late paint from the old hub lands in a
   detached node and can never appear over the hub the user is on.
   display:contents keeps the wrapper layout-transparent: hub content
   lays out exactly as if it were a direct child of #hub-root. */
let navSeq = 0;
async function navigate(name) {
  /* LABEL-ONLY TRANSITION (founder ruling 2026-12-11): the Listen door
     now lands on the Label — 16:3 Faith Records is the only music
     surface of this house. Every #/listen route (hub, doors, artist
     pages; routeFromHash keeps only the first segment) -> records. */
  if (name === 'listen') name = 'records';
  if (name === 'account') { /* the account desk IS Settings — the guessed #/account URL rendered a blank main area; land on the real page */ history.replaceState(null, '', '#/settings'); name = 'settings'; }
  if (name === 'devotionals') { /* the legacy devotionals URL silently fell back to Home (daily review 2026-12-28) — land on the real Daily Fuel archive */ history.replaceState(null, '', '#/read/devotionals'); name = 'read'; }
  if (name === 'watch') { /* retired door — every old link lands on the house Films section */ const rest = window.location.hash.slice('#/watch'.length); history.replaceState(null, '', '#/films' + (rest && rest.startsWith('/') ? rest : '')); name = 'films'; } if (![...HUB_ORDER, 'home', 'ministry', 'people', 'pastor', 'signin', 'join', 'records', 'settings', 'privacy', 'moderation'].includes(name)) name = 'home';
  /* CLERK LOOP CURE (2026-12-24): Clerk's sign-in URL builder deposits
     redirect_url=<the entire current href> inside the fragment, where no
     reader consumes it; every failed pass wraps the href again. Strip the
     in-fragment query once, here at the route head — before loadHub, render
     or any Clerk mount — so a mount always starts from the clean route and
     later wraps stay at depth <= 1. Only the '?' portion is removed: the
     route and any fragment path segments are preserved, and no other
     route's hash is touched. */
  if ((name === 'signin' || name === 'join') && routeFromHash() === name && window.location.hash.includes('?')) {
    /* MOUNT-LOOP CURE (2026-12-27): Clerk's component deposits that
       redirect_url param in the fragment as part of its mount, and the
       hashchange lands back here. When we are ALREADY on this account
       page, that deposit is Clerk's own route state — leave the URL
       exactly as Clerk wrote it and do not re-render: re-rendering
       detaches the very node Clerk is mounting into, and every remount
       re-deposits the param (the mount dies mid-init forever and the
       card stays an empty gold frame — proven live 2026-12-27), and
       stripping the param out from under the component starves its
       router of the route it just navigated to. Arrivals from any
       OTHER page still get the strip below, so a wrapped URL pasted
       or carried in is cleaned on entry as before. */
    if (currentHub === name) return;
    history.replaceState(null, '', window.location.hash.split('?')[0]);
  }
  root.classList.remove('hub-wide');
  const from = currentHub;
  /* The account page is a desk, not a chapter: no page-turn plane. */
  if (name === 'signin' || name === 'join' || name === 'settings' || name === 'privacy' || name === 'moderation') PageTurn.cancel();
  else PageTurn.begin(name, from);
  const seq = ++navSeq;
  const mod = await loadHub(name);
  if (seq !== navSeq) return; // superseded while the module loaded
  const view = document.createElement('div');
  view.className = 'hub-view';
  view.dataset.hub = name;
  view.style.display = 'contents';
  root.replaceChildren(view);
  if (MOTION_REDUCED && from !== null && name !== from) PageTurn.fadeRoot();
  mod.render(view, { navigate, player: Player, isCurrent: () => seq === navSeq });
  /* CP5: the face-wide motion system — the container carries .motion
     (unless reduced motion), and landing sections marked .reveal
     rise in once. Hubs that repaint (community, listen, shop) re-arm
     for their own later paints. */
  if (!MOTION_REDUCED) {
    view.classList.add('motion');
    requestAnimationFrame(() => window.FaithMotion.armReveals(view));
  }
  currentHub = name;
  if (from === null) Prefetch.arm(); /* SPA SPEED P1: first render landed — start warming the other doors */
  setActiveNav(name);
  root.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function routeFromHash() {
  const m = window.location.hash.match(/^#\/([a-z]+)/);
  if (m) return m[1];
  /* PATH-PIN CURE (2026-12-27): Clerk's component lives on its
     sign-in PATH — with the path pin it full-navigates the browser
     to /signin (resp. /join) and paints only there. The rewrite
     rules serve this same shell at those paths, so when the URL
     carries the account route in its path instead of its fragment,
     the pathname IS the route. */
  const p = window.location.pathname.match(/^\/(signin|join)\/?$/);
  return p ? p[1] : 'home';
}
window.addEventListener('hashchange', () => navigate(routeFromHash()));
/* A bfcache restore revives the DOM exactly as it was frozen, which can
   disagree with the hash in the restored URL; reconcile on restore. */
window.addEventListener('pageshow', (e) => {
  if (e.persisted && routeFromHash() !== currentHub) 


navigate(routeFromHash());
});

/* ---------- ACCOUNT / AUTH (F-CLERK, 2026-11-22) ----------
   The cure for the scaffold placeholders (diagnosis: records/
   CLERK-SIGNUP-CHECK-2026-11-22.md, cure list C1–C6). ClerkJS is pinned
   and loaded DIRECTLY from the production FAPI host — never the dead
   /api/__clerk proxy, whose registered URL now lands on GitHub Pages.
   ClerkJS v6 also needs its UI package (@clerk/ui): without the ctor
   handed to Clerk.load(), every open/mount throws "Clerk was not loaded
   with Ui components" — the MOUNT CURE of 2026-11-22 loads it first.
   Loading is async and FAIL-SOFT: the shell renders fully for guests
   whether or not the Clerk host answers; if it never loads, the buttons
   give an honest unavailable note — never a hang, never a blank page.
   What lives here:
   - window.FaithAuth — the one auth surface the hubs use:
       getToken() → the Clerk session JWT (null for guests)
       apiFetch() → fetch with the session token attached; on the terms
                    gate's 403 it routes the member to the acceptance
                    step and retries the call once on accept
       signedIn() → the same signal the hubs read via window.Clerk.user
   - the terms step (JOIN gate): shown right after a join, and whenever
     a member write answers 403 TERMS_ACCEPTANCE_REQUIRED. Accepting
     POSTs /api/terms/acceptance with the session token; the server
     records its own current terms version (201 = membership open).
   - signed-in chrome: avatar/name + sign-out replace the guest buttons.
   - the sign-in PAGE (2026-11-24): openAuth navigates to #/signin /
     #/join (hubs/signin.js) — no modal, no overlay; mountIntoPage
     embeds the Clerk component there and the page returns the visitor
     to the hub they came from. The #auth-overlay DOM in index.html is
     retired furniture: nothing opens it anymore. */
const Auth = {
  PK: 'pk_live_Y2xlcmsuMTYzZmFpdGguY29tJA',
  SRC: 'https://clerk.163faith.com/npm/@clerk/clerk-js@6/dist/clerk.browser.js',
  UI_SRC: 'https://clerk.163faith.com/npm/@clerk/ui@1/dist/ui.browser.js',
  API: 'https://faith-hub-api-railway-production.up.railway.app',
  state: 'loading',        // 'loading' | 'ready' | 'error'
  pendingIntent: null,     // legacy field (pre-page openAuth); cleared on load, no longer set
  _readyWaiters: [],       // mountIntoPage callbacks settled when Clerk load resolves/fails
  _pageNode: null,         // the sign-in page's Clerk mount node (for clean unmount on re-mount)
  FAILSOFT_MS: 8000, // FAIL-SOFT CURE (2026-11-30): bounded wait on the account page — if Clerk is still not ready this long after the page asks, the honest note + retry replaces the wait text. The load keeps running underneath; a late success still mounts over the note.
  lastUserId: null,
  termsPromise: null,      // in-flight terms step, shared by concurrent 403s

  appearance: {
    variables: {
      colorPrimary: '#d4af37', colorBackground: '#0d0d0d', colorText: '#efe9dc',
      colorTextSecondary: '#a89f8d', colorMutedForeground: '#a89f8d', colorInputBackground: '#121212',
      colorInputText: '#efe9dc', colorDanger: '#e3472e', borderRadius: '10px',
      fontFamily: "-apple-system,'Segoe UI',Helvetica,Arial,sans-serif",
    },
    elements: {
      card: { background: 'transparent', boxShadow: 'none', border: 'none', padding: '0' },
      headerTitle: { fontFamily: "Georgia,'Times New Roman',serif", color: '#efe9dc' },
      headerSubtitle: { color: '#a89f8d' },
      /* CONTRAST CURE (2026-12-27): the social-button text, the 'or'
         divider and the footer action lines ignored the colorText /
         colorTextSecondary variables and rendered dark on the dark card
         (two-vantage paint proof, 2026-12-27 ~18:07 MST). Pin them to
         the card palette explicitly: near-white / warm-grey text on the
         near-black card gradient (#141005 -> #0a0805), gold accents. */
      socialButtonsBlockButton: { background: 'rgba(239,233,220,.06)', border: '1px solid rgba(212,175,55,.42)', color: '#efe9dc' },
      socialButtonsBlockButtonText: { color: '#efe9dc' },
      dividerLine: { background: 'rgba(212,175,55,.35)' },
      dividerText: { color: '#a89f8d' },
      footerActionText: { color: '#a89f8d' },
      footerActionLink: { color: '#d4af37', fontWeight: '700' },
      footer: { background: 'transparent', color: '#a89f8d' },
      /* CONTRAST CURE 2 (2026-12-27): the field labels and the
         'Secured by Clerk' line were still faint after cure 1 (rendered
         proof addendum). The labels carry Clerk UI's formFieldLabel
         descriptor and take no color from colorText - pin them to the
         text tone here. The badge line is colored by Clerk UI's
         $colorMutedForeground token on the branding row's own explicit
         style - beyond the footer element's reach (cure 1's footer
         color could not lift it) - and that token is governed by the
         colorMutedForeground variable pinned in variables above. */
      formFieldLabel: { color: '#efe9dc' },
    },
  },

  signedIn() { try { return !!(window.Clerk && window.Clerk.user); } catch { return false; } },

  async getToken() {
    try {
      if (window.Clerk && window.Clerk.session) return await window.Clerk.session.getToken();
    } catch { /* a token hiccup reads as guest, never as a hang */ }
    return null;
  },
  async authHeader() {
    const tok = await this.getToken();
    return tok ? { Authorization: `Bearer ${tok}` } : {};
  },

  /* fetch with the member's session attached. On the terms gate's 403,
     the member is routed to the acceptance step; accepting retries the
     original call once with the same arguments. */
  async apiFetch(url, opts = {}) {
    const exec = async () => {
      const headers = { ...(opts.headers || {}), ...(await this.authHeader()) };
      return fetch(url, { credentials: 'include', ...opts, headers });
    };
    let res = await exec();
    if (res.status === 403 && this.signedIn()) {
      let code = null;
      try { const j = await res.clone().json(); code = j && (j.error || j.code); } catch { /* non-JSON 403 — not the gate */ }
      if (code === 'TERMS_ACCEPTANCE_REQUIRED') {
        const accepted = await this.openTerms();
        if (accepted) res = await exec();
      }
    }
    return res;
  },

  /* ----- overlay furniture ----- */
  showNote(html) {
    const st = $('auth-status');
    if (st) { st.hidden = false; st.innerHTML = html; }
  },
  openOverlay() { const o = $('auth-overlay'); if (o) o.hidden = false; },
  closeOverlay() {
    const o = $('auth-overlay');
    if (o) o.hidden = true;
    const node = $('auth-mount');
    try { window.Clerk?.unmountSignIn?.(node); } catch { /* noop */ }
    try { window.Clerk?.unmountSignUp?.(node); } catch { /* noop */ }
  },

  /* ----- the dedicated sign-in page (founder directive 2026-11-24
     17:48 MST: "The sign in page, needs to be an independent sign in
     page") ----- Sign-in/join is its own PAGE now (#/signin, #/join;
     module hubs/signin.js). openAuth NO LONGER opens Clerk's modal or
     the house overlay from anywhere: it remembers where the visitor
     was and navigates to the page, which mounts the Clerk component
     embedded in its own gold-framed card via mountIntoPage. Every
     caller funnels here — the header buttons directly, and the hubs'
     in-page doors by clicking those buttons — so every door in the
     house lands on the page. After sign-in, the page returns the
     visitor to the stored target (default: home). */
  returnKey: 'faith-auth-return',

  storeReturn() {
    try {
      // Clerk's own hash may contain a redirect query on the canonical
      // account path. Never store that as the member's originating hub.
      if (/^\/(signin|join)\/?$/.test(location.pathname)) return;
      const path = location.hash.replace(/^#/, '');
      /* On the account page itself, keep whatever target is stored —
         switching modes must not overwrite the real origin. */
      if (!path || path === '/' || /^\/(signin|join)(\/|$)/.test(path)) return;
      sessionStorage.setItem(this.returnKey, path);
    } catch { /* private mode — the return simply defaults to home */ }
  },

  takeReturn() {
    let path = null;
    try { path = sessionStorage.getItem(this.returnKey); sessionStorage.removeItem(this.returnKey); } catch { /* noop */ }
    if (!path || !/^\/(home|ministry|films|watch|records|listen|read|devotionals|pray|community|give|shop|people|pastor|settings|privacy|moderation)(\/|$)/.test(path)) path = '/home';
    return `#${path}`;
  },

  openAuth(kind) {
    // An old guest control must never restart OAuth for an active session.
    if (this.accountPhase() === 'member') { this.onAuthChange(); return; }
    if (kind === 'join') { try { sessionStorage.setItem('faith-just-joined', '1'); } catch { /* private mode */ } }
    this.storeReturn();
    const route = kind === 'join' ? 'join' : 'signin';
    // Clerk owns the fragment on its canonical account paths. Switching
    // to the other account mode must navigate to that path, not replace
    // Clerk's hash and make its component redirect back to the old mode.
    const accountPath = location.pathname.match(/^\/(signin|join)\/?$/);
    if (accountPath && accountPath[1] !== route) {
      location.assign('/' + route);
      return;
    }
    if (routeFromHash() === route) navigate(route);
    else location.hash = `#/${route}`;
  },

  /* Readiness for the page: cb(null) once Clerk is usable, cb(err)
     when the load has failed. Fires immediately when already settled. */
  whenReady(cb) {
    if (this.state === 'ready') { cb(null); return; }
    if (this.state === 'error') { cb(new Error('clerk-unavailable')); return; }
    this._readyWaiters.push(cb);
  },
  _settleReady(err) {
    const ws = this._readyWaiters.splice(0);
    ws.forEach((cb) => { try { cb(err); } catch { /* a page waiter never breaks the shell */ } });
  },

  /* Called by hubs/signin.js on render (and on its Try again). Waits
     out the Clerk load, then mounts the component into the page node;
     on failure the page carries the house's honest note — never a
     hang, never a blank card. */
  mountIntoPage(node, kind) {
    if (!node) return;
    const seq = (node._siSeq = (node._siSeq || 0) + 1);
    if (this.state === 'error') this.load(); // retry a failed Clerk load
    if (this.state === 'ready' && window.Clerk) { this._mountPage(node, kind); this._armMountWatchdog(node, kind, seq); return; }
    node.innerHTML = '<p class="si-wait">One moment — the sign-in desk is opening…</p>';
    let settled = false;
    const wd = setTimeout(() => {
      if (settled || (node._siSeq || 0) !== seq || !node.isConnected) return;
      this._pageNote(node, kind);
    }, this.FAILSOFT_MS);
    this.whenReady((err) => {
      settled = true;
      clearTimeout(wd);
      if (!node.isConnected) return; // the visitor moved on; the new page mounts its own node
      if ((node._siSeq || 0) !== seq) return; // a newer mount call owns this node now
      if (err || !window.Clerk) { this._pageNote(node, kind); return; }
      if (this.signedIn()) { node.innerHTML = '<p class="si-wait">You are signed in — taking you back…</p>'; return; }
      this._mountPage(node, kind);
      this._armMountWatchdog(node, kind, seq);
    });
  },

  _mountPage(node, kind) {
    const C = window.Clerk;
    if (!C) { this._pageNote(node, kind); return; }
    if (this._pageNode && this._pageNode !== node) {
      try { C.unmountSignIn?.(this._pageNode); } catch { /* noop */ }
      try { C.unmountSignUp?.(this._pageNode); } catch { /* noop */ }
    }
    try { C.unmountSignIn?.(node); } catch { /* noop */ }
    try { C.unmountSignUp?.(node); } catch { /* noop */ }
    node.innerHTML = '';
    this._pageNode = node;
    try {
      if (kind === 'join' && typeof C.mountSignUp === 'function') C.mountSignUp(node, { appearance: this.appearance, fallbackRedirectUrl: 'https://www.163faith.com/#/home' });
      else if (typeof C.mountSignIn === 'function') C.mountSignIn(node, { appearance: this.appearance, fallbackRedirectUrl: 'https://www.163faith.com/#/home' });
      else { this._pageNote(node, kind); return; }
    } catch (err) {
      /* never swallow silently — the hidden throw behind a silent note
         cost a full live cycle (MOUNT CURE, 2026-11-22) */
      console.warn('[FaithAuth] Clerk page mount failed:', err);
      this._pageNote(node, kind);
    }
  },
  /* FAIL-SOFT CURE (2026-11-30): post-mount watchdog. Clerk reported
     ready and the mount call returned, yet nothing rendered into the
     page node (its internal calls stalled): after a bounded wait with
     a still-empty node — and the visitor still on an account route —
     the honest note takes the card instead of an empty gold frame.
     If Clerk's own runtime navigates to the hosted pages (its working
     path), the document unloads and this timer dies with it. */
  /* Form-control test for the mount watchdog (strengthened 2026-12-24 on
     the Kairo seat's parallel trace, chair-ruled): a Clerk root element by
     itself is not a render, and neither is a partial mount — the Kairo
     sentinel has repeatedly seen the Google button paint while the email
     input never mounts, a shape an any-content test would pass while the
     sign-in stays unusable. The subtree (light DOM plus every shadow root
     it contains) counts as painted only when it holds a form control. */
  /* REFINEMENT (2026-12-24, joint-review principles A–C): the watchdog
     judges a USABLE form — a form control that is rendered visible and
     enabled. A disabled or invisible input is not a sign-in anyone can
     use, so mere DOM existence no longer stands the watchdog down. The
     subtree walk (light DOM plus every shadow root it contains) is
     shared by all the mount tests below. */
  _mountEls(root) {
    const out = [];
    const stack = [root];
    while (stack.length) {
      const scope = stack.pop();
      if (!scope) continue;
      if (scope.shadowRoot) stack.push(scope.shadowRoot);
      if (typeof scope.querySelectorAll === 'function') {
        scope.querySelectorAll('*').forEach((el) => { out.push(el); if (el.shadowRoot) stack.push(el.shadowRoot); });
      }
    }
    return out;
  },

  _mountVisible(el) {
    if (!el || el.hidden === true) return false;
    const st = el.style || {};
    if (st.display === 'none' || st.visibility === 'hidden' || st.visibility === 'collapse') return false;
    try { if (typeof el.getAttribute === 'function' && el.getAttribute('aria-hidden') === 'true') return false; } catch { /* noop */ }
    try {
      const cs = window.getComputedStyle && window.getComputedStyle(el);
      if (cs && (cs.display === 'none' || cs.visibility === 'hidden' || cs.visibility === 'collapse')) return false;
    } catch { /* noop */ }
    try { if (typeof el.getClientRects === 'function' && el.getClientRects().length === 0) return false; } catch { /* noop */ }
    return true;
  },

  _mountHasControl(root) {
    return this._mountEls(root).some((el) => {
      const tag = (el.tagName || '').toLowerCase();
      if (tag !== 'input' && tag !== 'select' && tag !== 'textarea') return false;
      if (el.disabled) return false;
      if (tag === 'input' && String(el.type || '').toLowerCase() === 'hidden') return false;
      return this._mountVisible(el);
    });
  },

  /* A working auth method: a visible, enabled button or link a member
     can actually take (the Google-button-only shape is the known case).
     The house's own retry buttons never count — they are recovery
     furniture, not an auth method. */
  _mountHasWorkingMethod(root) {
    return this._mountEls(root).some((el) => {
      const tag = (el.tagName || '').toLowerCase();
      const role = typeof el.getAttribute === 'function' ? el.getAttribute('role') : null;
      if (tag !== 'button' && tag !== 'a' && role !== 'button') return false;
      if (el.disabled) return false;
      let n = el;
      while (n && n !== root) {
        const cls = String(n.className || '');
        if (cls.includes('si-retry') || cls.includes('si-degraded-note')) return false;
        n = n.parentElement;
      }
      return this._mountVisible(el);
    });
  },

  /* Principle A — a step is progressing, so the watchdog suspends
     instead of judging. Every signal is live and self-clearing; none
     is a latch that can suspend the watchdog forever:
     - Clerk's own flow resource has moved past the identifier step
       (first/second factor, new password, protect check), or a
       verification carries an external (OAuth) redirect;
     - a visible frame is painted in the mount (CAPTCHA widget, OAuth
       surface), or the mount reports itself busy (aria-busy, a
       progress indicator);
     - the member has engaged a control in the mount AND focus is
       currently away from the document (an OAuth popup or a passkey
       dialog holds it) — when the popup/dialog closes, focus returns
       and this signal clears on its own. */
  _mountStepInProgress(node) {
    try {
      const C = window.Clerk;
      const flows = C && C.client ? [C.client.signIn, C.client.signUp] : [];
      for (const f of flows) {
        if (!f) continue;
        if (f.status && f.status !== 'needs_identifier') return true;
        const vv = f.firstFactorVerification || f.secondFactorVerification;
        if (vv && (vv.externalVerificationRedirectURL || vv.status === 'verified' || vv.status === 'transferable')) return true;
      }
    } catch { /* a Clerk state hiccup reads as no signal, never as a stall */ }
    const els = this._mountEls(node);
    if (els.some((el) => (el.tagName || '').toLowerCase() === 'iframe' && this._mountVisible(el))) return true;
    if (els.some((el) => typeof el.getAttribute === 'function'
      && (el.getAttribute('aria-busy') === 'true' || el.getAttribute('role') === 'progressbar')
      && this._mountVisible(el))) return true;
    if (node._siFlowEngaged && typeof document.hasFocus === 'function' && !document.hasFocus()) return true;
    return false;
  },

  /* Engagement is recorded from real member input inside the mount
     (installed once per node, capture phase, before Clerk's own
     handlers run). It only ever feeds the focus-away signal above. */
  _watchMountEngagement(node) {
    if (!node || node._siFlowListen || typeof node.addEventListener !== 'function') return;
    node._siFlowListen = true;
    const mark = (e) => {
      let el = e && e.target;
      while (el && el !== node) {
        const tag = (el.tagName || '').toLowerCase();
        const role = typeof el.getAttribute === 'function' ? el.getAttribute('role') : null;
        if (tag === 'button' || tag === 'a' || tag === 'input' || tag === 'select' || tag === 'textarea' || role === 'button') { node._siFlowEngaged = true; return; }
        el = el.parentElement;
      }
    };
    node.addEventListener('pointerdown', mark, true);
    node.addEventListener('click', mark, true);
    node.addEventListener('keydown', mark, true);
  },

  /* Principle B — degraded is not dead. When a working auth method
     painted but the form never completed, the recovery note is added
     ALONGSIDE the mount (a sibling in the card, or inside the mount
     container when there is no parent to hold it) and the working
     method is left exactly where it was: no remount, no clearing, no
     replacement. Try again is the member's own tap — it starts a
     fresh attempt through mountIntoPage, as the fail-soft note's
     retry always has. */
  _degradedNote(node, kind) {
    const host = node.parentElement || node;
    if (host.querySelector && host.querySelector('.si-degraded-note')) return;
    const note = document.createElement('p');
    note.className = 'si-note si-degraded-note';
    note.innerHTML = '<b>Part of sign-in did not finish loading.</b><br>What is on the card still works — you can keep going with it, or reload the whole desk. <button type="button" class="si-retry">Try again</button>';
    note.querySelector('.si-retry')?.addEventListener('click', () => this.mountIntoPage(node, kind));
    host.appendChild(note);
  },

  /* Principles A + C — the watchdog clock starts where it always has
     (armed immediately after the mount call, which mountIntoPage only
     reaches once Clerk is loaded), but it now counts FOREGROUND time
     only: 250 ms ticks accumulate solely while the document is
     visible, so a backgrounded tab cannot burn the window. Guards are
     re-checked on every tick, and an authenticated transition disarms
     the watchdog outright — once a session exists it takes no action
     of any kind. The recovery budget is unchanged and shared with the
     route-head strip (principle D): exactly one automatic remount per
     failed attempt, carried by the remounted flag; suspension for a
     progressing step re-arms WITHOUT consuming it, and nothing in
     this flow ever reloads the page. */
  _armMountWatchdog(node, kind, seq, remounted = false) {
    this._watchMountEngagement(node);
    const WINDOW_MS = 6500;
    const TICK_MS = 250;
    let elapsed = 0;
    const stop = () => { if (typeof clearInterval === 'function') clearInterval(timer); };
    const tick = () => {
      if (!node.isConnected || (node._siSeq || 0) !== seq) { stop(); return; }
      if (!(routeFromHash() === 'signin' || routeFromHash() === 'join')) { stop(); return; }
      if (this.signedIn()) { stop(); return; }
      const hidden = (typeof document !== 'undefined')
        && (document.hidden === true || document.visibilityState === 'hidden');
      if (hidden) return;
      elapsed += TICK_MS;
      if (elapsed < WINDOW_MS) return;
      stop();
      if (this._mountHasControl(node)) return;
      if (this._mountStepInProgress(node)) { this._armMountWatchdog(node, kind, seq, remounted); return; }
      if (this._mountHasWorkingMethod(node)) { this._degradedNote(node, kind); return; }
      if (!remounted) {
        /* One clean remount: _mountPage unmounts any prior component
           and clears the node before mounting again. The re-armed
           watchdog judges the new mount on its own foreground
           window; a usable form stands it down silently. */
        this._mountPage(node, kind);
        if (!node.isConnected || (node._siSeq || 0) !== seq) return;
        if (!(routeFromHash() === 'signin' || routeFromHash() === 'join')) return;
        if (this.signedIn()) return;
        this._armMountWatchdog(node, kind, seq, true);
        return;
      }
      this._pageNote(node, kind);
    };
    const timer = setInterval(tick, TICK_MS);
  },

  _pageNote(node, kind) {
    node.innerHTML = '<p class="si-note"><b>Sign-in couldn\'t load from this network.</b><br>The whole house stays open to read — nothing here is locked. <button type="button" class="si-retry">Try again</button></p>';
    node.querySelector('.si-retry')?.addEventListener('click', () => this.mountIntoPage(node, kind));
  },

  /* ----- the terms step (JOIN gate) ----- */
  openTerms() {
    if (this.termsPromise) return this.termsPromise;
    this.termsPromise = new Promise((resolve) => {
      const ov = $('terms-overlay');
      if (!ov) { this.termsPromise = null; resolve(false); return; }
      ov.hidden = false;
      const status = $('terms-status');
      if (status) status.hidden = true;
      const done = (v) => { ov.hidden = true; this.termsPromise = null; resolve(v); };
      $('btn-terms-later').onclick = () => done(false);
      $('btn-terms-accept').onclick = async () => {
        const btn = $('btn-terms-accept');
        btn.disabled = true;
        if (status) { status.hidden = false; status.textContent = 'Recording your yes…'; }
        try {
          const res = await fetch(`${this.API}/api/terms/acceptance`, {
            method: 'POST', credentials: 'include',
            headers: { 'Content-Type': 'application/json', ...(await this.authHeader()) },
            body: '{}',
          });
          if (res.ok) { done(true); return; }
          if (status) status.textContent = `The house couldn't record that just now (HTTP ${res.status}). Your account is fine — try again.`;
        } catch {
          if (status) status.textContent = 'The house couldn\'t be reached just now. Your account is fine — try again.';
        }
        btn.disabled = false;
      };
    });
    return this.termsPromise;
  },

  /* ----- chrome + session transitions ----- */
  // Clerk distinguishes an uninitialized session (undefined) from a
  // confirmed signed-out session (null). Never render the guest controls
  // while its client/session is still loading after an OAuth return.
  accountPhase() {
    const C = window.Clerk;
    if (C && C.loaded && C.user && C.session) return 'member';
    if (this.state === 'error') return 'error';
    if (this.state !== 'ready' || !C || !C.loaded) return 'checking';
    if (C.user === null && C.session === null && C.status !== 'degraded') return 'guest';
    if (C.status === 'degraded' || C.status === 'error' || this._accountCheckExpired) return 'error';
    return 'checking';
  },

  paintChrome() {
    const member = $('acct-member');
    if (!member) return;
    const phase = this.accountPhase();
    const user = phase === 'member' ? window.Clerk.user : null;
    const guestBtns = [$('btn-signin'), $('btn-join')];
    guestBtns.forEach((b) => { if (b) b.hidden = phase !== 'guest'; });
    const checking = $('acct-checking');
    const retry = $('btn-auth-retry');
    if (checking) checking.hidden = phase !== 'checking';
    if (retry) retry.hidden = phase !== 'error';
    member.hidden = phase !== 'member';
    if (user) {
      const name = user.fullName || user.firstName
        || (user.primaryEmailAddress && user.primaryEmailAddress.emailAddress) || 'Member';
      $('acct-name').textContent = name;
      /* AUDIT CURE D-PAINT-1 (2026-11-24): the account avatar <img>
         is created only when a real image URL exists. The static
         shell used to carry a src-less <img id="acct-avatar"> in the
         DOM on every page — the one broken image the paint census
         found on all seven hubs. No URL, no element; the initials
         disc carries the member otherwise. */
      const ini = $('acct-initials');
      let img = $('acct-avatar');
      if (user.imageUrl) {
        if (!img) {
          img = document.createElement('img');
          img.id = 'acct-avatar'; img.className = 'acct-avatar'; img.alt = '';
          ini.parentNode.insertBefore(img, ini);
        }
        img.src = user.imageUrl; img.hidden = false; ini.hidden = true;
      } else {
        if (img) img.remove();
        ini.hidden = false;
        ini.textContent = name.split(/\s+/).slice(0, 2).map((w) => (w[0] || '').toUpperCase()).join('');
      }
    }
  },

  onAuthChange() {
    const phase = this.accountPhase();
    this.paintChrome();
    // A transient/incomplete SDK state is not a confirmed sign-out.
    if (phase !== 'member' && phase !== 'guest') return;
    const user = phase === 'member' ? window.Clerk.user : null;
    const id = user ? user.id : null;
    if (id === this.lastUserId) return;
    const was = !!this.lastUserId;
    this.lastUserId = id;
    window.dispatchEvent(new CustomEvent('faithauth', { detail: { signedIn: !!id } }));
    this.refreshDeletionStatus();
    if (id && !was) {
      this.closeOverlay();
      let justJoined = false;
      try { justJoined = !!sessionStorage.getItem('faith-just-joined'); sessionStorage.removeItem('faith-just-joined'); } catch { /* noop */ }
      if (justJoined) this.openTerms();
      if (currentHub) navigate(currentHub);
    } else if (!id && was) {
      if (currentHub) navigate(currentHub);
    }
  },

  /* CURE BUILD (2026-12-20): the deletion-status probe. GET
     /compliance/delete/status already carries { scheduled,
     deletionDate, daysLeft }; the answer is stashed on
     window.FaithDeletion so the community hub can pause posting for
     a pending-deletion account (the verdict's lifecycle rule) and
     Settings can open on the truth. Fail-soft by design: an
     unanswered probe leaves FaithDeletion null — no suspension is
     ever faked from a guess; the server enforces the pause itself. */
  deletionStatus: undefined,
  async refreshDeletionStatus() {
    if (!this.signedIn()) { this.deletionStatus = null; window.FaithDeletion = null; return; }
    try {
      const res = await this.apiFetch(`${this.API}/api/compliance/delete/status`);
      if (!res.ok) { this.deletionStatus = null; window.FaithDeletion = null; return; }
      const j = await res.json().catch(() => null);
      this.deletionStatus = j || null;
      window.FaithDeletion = this.deletionStatus;
    } catch { this.deletionStatus = null; window.FaithDeletion = null; }
  },

  load() {
    if (this.state === 'ready' || this._loading) return;
    this._loading = true;
    this._accountCheckExpired = false;
    this.state = 'loading';
    this.paintChrome();
    const showUnavailable = () => {
      if (this.state === 'ready') {
        if (this.accountPhase() !== 'checking') return;
        this._accountCheckExpired = true;
      } else {
        this.state = 'error';
      }
      this.paintChrome();
      this._settleReady(new Error('Clerk failed to load'));
    };
    // The timeout changes the UI, not the in-flight SDK initialization.
    // In particular, never launch two simultaneous Clerk loads on a slow
    // mobile OAuth return. The pending load can still finish successfully.
    const fail = () => { this._loading = false; showUnavailable(); };
    const guard = setTimeout(showUnavailable, 25000);
    const loadScript = (src, attrs = {}) => new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      for (const [k, v] of Object.entries(attrs)) s.setAttribute(k, v);
      s.onload = () => resolve();
      s.onerror = () => reject(new Error(`script failed: ${src}`));
      document.head.appendChild(s);
    });
    (async () => {
      try {
        /* ClerkJS v6 splits the UI into its own package (@clerk/ui): the
           core bundle alone loads fine, but EVERY open/mount call then
           throws "Clerk was not loaded with Ui components" (proven in-page,
           cure-work/evidence-before.json). The UI script registers
           window.__internal_ClerkUICtor, and it must be handed to the
           FIRST Clerk.load() call — load() consumes its options once.
           So: UI script first, core second, then load() with the ctor. */
        if (!window.__internal_ClerkUICtor) await loadScript(this.UI_SRC);
        if (!window.Clerk) await loadScript(this.SRC, { 'data-clerk-publishable-key': this.PK });
        if (!window.Clerk) throw new Error('Clerk core did not arrive');
        if (!window.__internal_ClerkUICtor) throw new Error('Clerk UI did not arrive');
        if (typeof window.Clerk.load === 'function' && !window.Clerk.loaded) {
          await window.Clerk.load({ publishableKey: this.PK, ui: { ClerkUI: window.__internal_ClerkUICtor }, signInUrl: 'https://www.163faith.com/signin', signUpUrl: 'https://www.163faith.com/join' });
        }
        this.state = 'ready';
        this._loading = false;
        window.Clerk.addListener(() => this.onAuthChange());
        this.onAuthChange();
        this.pendingIntent = null;
        this._settleReady(null);
        /* FAIL-SOFT RECOVERY (2026-12-27): a slow Clerk arrival can land
           AFTER this load's own 25s guard already settled the account
           page's waiter with an error — the fail-soft note is then the
           end of that mount ask, and nothing ever asks again: the card
           sits on the note forever with Clerk ready (proven live
           2026-12-27: note at +37s, ready at +53s, no mount followed).
           If we are still on an account page whose mount node never
           received the component, ask once more now that Clerk is here. */
        if (currentHub === 'signin' || currentHub === 'join') {
          const liveNode = document.querySelector('.si-mount');
          if (liveNode && liveNode.isConnected
              && !(this._pageNode && this._pageNode.isConnected)
              && (liveNode.querySelector('.si-note') || liveNode.querySelector('.si-wait'))) {
            this.mountIntoPage(liveNode, currentHub);
          }
        }
      } catch { fail(); }
      finally { 
        // Some SDKs emit session resources just after load() resolves.
        // Keep a bounded retry affordance if the account is still unknown.
        if (this.accountPhase() !== 'checking') clearTimeout(guard);
      }
    })();
  },
};
$('btn-signin').addEventListener('click', () => Auth.openAuth('signin'));
$('btn-join').addEventListener('click', () => Auth.openAuth('join'));
$('btn-auth-retry')?.addEventListener('click', () => location.reload());
// The browser may restore the house from back/forward cache after an
// external provider returns. Repaint from the SDK, never from cached UI.
window.addEventListener('pageshow', () => Auth.onAuthChange());
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') Auth.onAuthChange();
});
$('btn-signout')?.addEventListener('click', async () => {
  try { await window.Clerk.signOut(); } catch { /* the listener paints the guest chrome either way */ }
});
$('btn-auth-close')?.addEventListener('click', () => Auth.closeOverlay());
document.querySelector('[data-auth-close]')?.addEventListener('click', () => Auth.closeOverlay());
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !$('auth-overlay').hidden) Auth.closeOverlay();
});
window.FaithAuth = Auth;
window.FaithTerms = () => Auth.openTerms();
Auth.load();

/* ================= CURE BUILD (2026-12-20) — HOUSE RULES, ONE SOURCE ====
   The community standard lives HERE, once (ChatGPT verdict Q-E: the
   same rules in the lobby, the membership gate, Settings, and the
   footer). window.FaithHouseRules is the data; window.FaithRules
   renders it. The membership gate's overlay body is rebuilt from
   this source at boot, so the text a member accepts is the text
   every surface shows — the server records the acceptance version
   (POST /api/terms/acceptance); the API lane keeps its terms
   version in step with HOUSE_RULES.version (DOOR-MANIFEST). */
const HOUSE_RULES = {
  version: '2026-12-20',
  title: 'ONE HOUSE. ONE STANDARD.',
  lead: 'Speak life. Come as you are. Treat every person here with dignity.',
  zero: 'We have zero tolerance for abusive or exploitative behavior.',
  rules: [
    'No harassment, bullying, hate or discrimination.',
    'No threats, intimidation or encouragement of violence or self-harm.',
    'No sexually explicit or exploitative material.',
    'No abuse or exploitation of children.',
    'No spam, scams, impersonation or deceptive activity.',
    "No sharing another person's private information without permission.",
    'No targeting someone because of their beliefs, doubts or personal circumstances.',
  ],
  freedom: 'You may disagree. You may ask difficult questions. You may come here carrying something heavy. You may never use this house to harm somebody else.',
  enforcement: 'Content that violates these rules may be removed. Accounts may be restricted or permanently removed.',
  tools: 'Use Report to bring a concern to our team. Use Block to protect your personal boundaries.',
  contact: 'hello@163faith.com',
  entity: '16:3 Faith LLC',
};
const rulesEsc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function houseRulesHtml() {
  return `<h2 class="terms-h">One house. <span>One standard.</span></h2>
    <p class="terms-p">${rulesEsc(HOUSE_RULES.lead)}</p>
    <p class="terms-p">${rulesEsc(HOUSE_RULES.zero)}</p>
    <ul class="terms-list">${HOUSE_RULES.rules.map((r) => `<li>${rulesEsc(r)}</li>`).join('')}</ul>
    <p class="terms-p">${rulesEsc(HOUSE_RULES.freedom)}</p>
    <p class="terms-p">${rulesEsc(HOUSE_RULES.enforcement)}</p>
    <p class="terms-p">${rulesEsc(HOUSE_RULES.tools)}</p>
    <p class="terms-p">Community safety contact — <a href="mailto:${rulesEsc(HOUSE_RULES.contact)}">${rulesEsc(HOUSE_RULES.contact)}</a><br>${rulesEsc(HOUSE_RULES.entity)}</p>`;
}
let rulesOverlayNode = null;
function openHouseRules() {
  if (!rulesOverlayNode) {
    const d = document.createElement('div');
    d.id = 'rules-overlay'; d.hidden = true;
    d.innerHTML = `<div class="auth-scrim" data-rules-close></div>
      <div class="auth-card terms-card" role="dialog" aria-modal="true" aria-label="Community rules">
        <div class="auth-brand">16:3<b> FAITH</b></div>
        <div data-rules-body></div>
        <div class="terms-bar"><button type="button" class="acct-btn gold" data-rules-close>CLOSE</button></div>
      </div>`;
    d.querySelector('[data-rules-body]').innerHTML = houseRulesHtml();
    d.querySelectorAll('[data-rules-close]').forEach((n) => n.addEventListener('click', () => { d.hidden = true; }));
    document.body.appendChild(d);
    rulesOverlayNode = d;
  }
  rulesOverlayNode.hidden = false;
}
window.FaithHouseRules = HOUSE_RULES;
window.FaithRules = { version: HOUSE_RULES.version, data: HOUSE_RULES, html: houseRulesHtml, open: openHouseRules };

/* Boot furniture for the cure build — every piece fail-soft: a
   failure here never takes the shell down with it. */
try {
  /* The gate speaks the canonical standard: rebuild the terms
     overlay's standard (heading + intro + list) from HOUSE_RULES,
     keeping the overlay's own status line and accept/later bar. */
  const termsCard = document.querySelector('#terms-overlay .terms-card');
  if (termsCard) {
    const statusEl = termsCard.querySelector('#terms-status');
    const holder = document.createElement('div');
    holder.innerHTML = houseRulesHtml();
    termsCard.querySelectorAll('.terms-h, .terms-p, .terms-list').forEach((n) => n.remove());
    termsCard.insertBefore(holder, statusEl || termsCard.querySelector('.terms-bar'));
  }
  /* The shell footer — Privacy beside Rules, per the verdict: the
     policy is one tap from every surface, and the rules stand
     beside it. Injected (not baked) so this packet touches no
     index.html region another packet owns. */
  if (!document.querySelector('.house-footer')) {
    const f = document.createElement('footer');
    f.className = 'house-footer';
    f.innerHTML = `<span class="hf-brand">16:3 FAITH LLC</span>
      <a href="#/privacy">Privacy Policy</a>
      <a href="#/settings">Settings</a>
      <button type="button" class="hf-rules" data-footer-rules>Community Rules</button>
      <a href="mailto:hello@163faith.com">Safety contact</a>`;
    f.querySelector('[data-footer-rules]')?.addEventListener('click', () => openHouseRules());
    document.body.appendChild(f);
  }
  /* The account chrome leads somewhere now: name / initials /
     avatar open Settings (the sign-out button keeps its own job). */
  const memberChrome = document.getElementById('acct-member');
  if (memberChrome) {
    memberChrome.addEventListener('click', (e) => {
      if (memberChrome.hidden) return;
      if (e.target?.closest?.('#btn-signout')) return;
      if (e.target?.closest?.('#acct-name, #acct-initials, #acct-avatar')) location.hash = '#/settings';
    });
    memberChrome.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target?.closest?.('#acct-name, #acct-initials')) { e.preventDefault(); location.hash = '#/settings'; }
    });
    const nm = document.getElementById('acct-name');
    if (nm) { nm.setAttribute('role', 'link'); nm.setAttribute('tabindex', '0'); nm.title = 'Your settings'; }
    const ini = document.getElementById('acct-initials');
    if (ini) { ini.setAttribute('role', 'link'); ini.setAttribute('tabindex', '0'); ini.title = 'Your settings'; }
  }
} catch { /* fail-soft: the shell stands without the new furniture */ }



/* ---------- FAITH ANSWERS (amp-up P1-AI-2, 2026-11-22) ----------
   The AI consult's queue-jumper: a site-wide answer bar, labeled AI,
   answering ONLY from this house's own carried data. The guardrails
   are structural, not cosmetic: pastoral care / crisis / doctrine
   disputes get the pastoral routing line and no AI answer; scripture
   is quoted only from the carried devotional verse (KJV); artists,
   films, groups, and counts come from the baked catalogs/counters —
   or the bar says plainly that it doesn't know. Data loads lazily on
   the first ask, so the bar costs nothing until it is used. */
const FA = { data: null, loading: null };
const faEsc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
async function faLoad() {
  if (FA.data) return FA.data;
  if (!FA.loading) FA.loading = (async () => {
    const get = async (u) => { try { const r = await fetch(u); return r.ok ? await r.json() : null; } catch { return null; } };
    const [films, devo, meta, groups] = await Promise.all([
      get('assets/data/films.json'),
      get('assets/data/read/devotionals.json'), get('assets/data/community/meta.json'),
      get('assets/data/community/groups.json')]);
    FA.data = { films, devo, meta, groups };
    return FA.data;
  })();
  return FA.loading;
}
const FA_PASTORAL = 'That is beyond what an answer bar should carry. For personalized guidance, please contact our pastoral team — a person, not a program, will walk with you.';
const FA_CRISIS = 'Please reach a person right now: call or text<b> 988</b> — the Suicide and Crisis Lifeline (US), free, 24/7. And let our pastoral team stand with you too: for personalized guidance, please contact our pastoral team.';

async function faScripture(low) {
  if (!/\d+\s*:\s*\d+/.test(low)) return null;
  try {
    const response = await fetch('assets/data/read/books.json');
    if (!response.ok) return null;
    const {books} = await response.json();
    for (const b of [...books].sort((a,b)=>b.name.length-a.name.length)) {
      const book = b.name.toLowerCase();
      const re = new RegExp('(?:^|[^a-z0-9])'+(book==='psalms'?'psalms?':book)+'\\s+(\\d+)\\s*:\\s*(\\d+)(?:\\s*[-–]\\s*(\\d+))?');
      const m = low.match(re); if (!m) continue;
      const chapter=Number(m[1]), first=Number(m[2]), last=Math.min(Number(m[3]||m[2]),first+11);
      if(chapter<1 || chapter>b.chapters || first<1 || last<first) return null;
      let d=null;
      for(const url of ['https://faith-hub-api-railway-production.up.railway.app/api/bible/KJV/'+b.nr+'/'+chapter,'assets/data/read/chapters/kjv-'+b.nr+'-'+chapter+'.json']) {
        try { const r=await fetch(url); if(r.ok){d=await r.json();if(d.verses?.length)break;} } catch {}
      }
      const verses=(d?.verses||[]).filter(v=>v.verse>=first&&v.verse<=last&&typeof v.text==='string');
      if(!verses.length || verses.some((v,i)=>Number(v.verse)!==first+i))return null;
      // Cite only verses actually returned (a range may end beyond this chapter).
      const actualLast=first+verses.length-1;
      return {name:b.name+' '+chapter+':'+first+(actualLast>first?'-'+actualLast:''),verses};
    }
  } catch {}
  return null;
}

async function faithAnswer(raw) {
  const panel = $('fa-panel');
  if (!panel) return;
  const show = (html, hub, label) => {
    panel.hidden = false;
    panel.innerHTML = `<div class="fa-a">${html}</div>` + (hub ? `<button type="button" class="fa-go" data-fago="${hub}">${faEsc(label || 'Open ' + hub)} ↗</button>` : '') + '<p class="fa-note">Scripture and ministry guide — answers use published site content and the KJV Bible; this is not pastoral counseling.</p>';
    panel.querySelector('[data-fago]')?.addEventListener('click', () => { if (location.hash !== '#/' + hub) location.hash = '#/' + hub; });
  };
  const q = String(raw || '').trim();
  if (!q) { panel.hidden = true; return; }
  const low = q.toLowerCase();
  show('<span class="fa-thinking">Faith Answers is checking the house\'s own shelves…</span>');
  /* Guardrail routes first — before any data answer. */
  if (/(suicide|kill myself|self[-\s]?harm|hurt myself|end my life|want to die)/.test(low)) return show(FA_CRISIS);
  if (/(pastoral|talk to (a |the )?pastor|speak to (a |the )?pastor|counsel|crisis|depress|anxiet|grief|addict|abuse)/.test(low)) return show(FA_PASTORAL);
  if (/(doctrine|denomination|calvinis|arminian|once saved|speaking in tongues|predestination|the rapture|end times prophecy)/.test(low)) return show(FA_PASTORAL + ' The Bible Room carries the KJV Scripture.', 'read');
  /* House identity (amp-up P1-AI-2 cure, 2026-11-22) — composed ONLY from
     the house's own published words: the meta description ("the futuristic
     hip-hop church… Commit thy works unto the LORD. — Proverbs 16:3", the
     seven hubs), the hero line ("One faith. Many voices. A place to
     belong."), Meet the Pastor (Founder & Pastor Jeremy "Chico" Mills,
     USAF veteran), and the index honesty list ("Membership is free.").
     Nothing aspirational, nothing invented. */
  if (/(what is|what's|who are you|who is|tell me about|about)\s+(16:3|163|this (church|house|site|ministry)|the house|your church)|^(16:3|163)( faith)?[?.!]?$|about 16:3/.test(low)) {
    return show('<b>16:3 Faith is the futuristic hip-hop church</b> — “Commit thy works unto the LORD” (Proverbs 16:3). One faith. Many voices. A place to belong. The house has six hubs:<b> Films · Bible · Daily Devotional · Community · Give · Shop</b> — and one label,<b> 16:3 Faith Records</b>, whose own signed artists are the music of this house. It is pastored by its founder,<b> Pastor Jeremy “Chico” Mills</b>, a USAF veteran. Membership is free.', 'community');
  }
  const d = await faLoad();
  if (/today'?s word|verse of the day|daily word|devotional/.test(low)) {
    const t = new Date();
    const iso = `${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`;
    const e = (d.devo?.entries || []).filter(x=>x.date<=iso).sort((a,b)=>b.date.localeCompare(a.date))[0];
    if (e) return show(`<b>${e.date===iso?'Today’s devotional':'Latest published devotional'} — ${faEsc(e.title)}</b> (${faEsc(e.date)} · ${faEsc(e.reference)})<br>${faEsc(e.body?.[0] || e.verse)}`, 'read/devotionals', 'Read devotional');
    return show('No published devotional is available yet.', 'read/devotionals', 'Daily Devotional');
  }
  /* A reference lookup quotes actual numbered KJV verses, not devotional paraphrases. */
  const ref = await faScripture(low);
  if (ref) {
    const reflection = (d.devo?.entries || []).find(e => e.date <= new Date().toISOString().slice(0,10) && e.reference?.toLowerCase() === ref.name.toLowerCase());
    let html = `<b>${faEsc(ref.name)} · King James Version</b><br>${ref.verses.map(v=>`<span>${v.verse}. ${faEsc(v.text)}</span>`).join('<br>')}`;
    if (reflection && /meaning|mean|explain|understand/.test(low)) html += `<p><b>From the published devotional “${faEsc(reflection.title)}”:</b> ${faEsc(reflection.body?.[0] || '')}</p>`;
    return show(html, 'read/passage/'+encodeURIComponent(ref.name), 'Read in Bible');
  }
  if (/\b(?:[1-3]\s*)?[a-z]+\s+\d+:\d+/.test(low)) return show('I could not verify that verse right now. Open the Bible and search for the reference.', 'read', 'Open Bible');
  /* Counters live-first — the same one-source rule as Home's strip:
     the baked meta snapshot (livePulse20261119: 84 requests / 21 lifted)
     stood still while the live pulse moved (89 / 28 on 2026-12-22), so
     Faith Answers quoted stale totals. Try the live pulse first; the
     baked snapshot stands only when the API does not answer. */
  let counters = d.meta?.counters?.livePulse20261119 || d.meta?.counters || {};
  try {
    const pr = await fetch('https://faith-hub-api-railway-production.up.railway.app/api/community/pulse');
    if (pr.ok) {
      const lp = await pr.json();
      if ([lp.members, lp.prayerRequests, lp.prayersLifted].every((n) => Number.isFinite(n))) {
        counters = { members: lp.members, testimoniesCounter: lp.testimonies, prayerRequests: lp.prayerRequests, prayersLifted: lp.prayersLifted };
      }
    }
  } catch { /* live pulse unreachable — the baked snapshot stands */ }

  /* Counts — the production counters, named as such. */
  if (/how many members|member count/.test(low) && counters.members) return show(`The family stands at<b> ${counters.members} members</b> (production counters).`, 'community');
  if (/testimon/.test(low) && counters.testimoniesCounter) return show(`The house counters carry<b> ${counters.testimoniesCounter} testimonies</b>; the Label's tape lists the testimonies the wall itself serves.`, 'community');
  if (/prayer|pray/.test(low) && counters.prayerRequests) return show(`The wall carries<b> ${counters.prayerRequests} prayer requests</b>, with<b> ${counters.prayersLifted} prayers lifted</b> (production counters). Bring what you carry.`, 'pray');
  /* Groups — the real list. */
  if (/(groups| circles)/.test(low) && d.groups?.groups?.length) return show(`The house has<b> ${d.groups.groups.length} groups</b>: ${d.groups.groups.map((g) => faEsc(g.name)).join(' · ')}.`, 'community');
  /* LABEL-ONLY TRANSITION: no outside-artist lookup — Faith Answers
     speaks for the music of this house's own label only (door answer below). */

  /* Films — title match against the house Films catalog (every film ours). */
  const titles = d.films?.films || [];
  const thit = titles.find((t) => low.includes(t.title.toLowerCase()))
    || (low.length >= 5 ? titles.find((t) => t.title.toLowerCase().includes(low)) : null);
  if (thit) return show(`<b>${faEsc(thit.title)}</b> is a 16:3 Faith film${thit.state === 'playable' ? ' — playing now in the Films hub' : ` — ${faEsc(thit.progress || 'in production')}`}. ${faEsc(String(thit.logline || '').slice(0, 160))}`, 'films');
  /* Door-level answers. */
  if (/artist|music|song|listen|album/.test(low)) return show(`The music of this house is<b> 16:3 Faith Records</b> — our own signed artists, and only them. Hear them on the Label page.`, 'records');
  if (/film|movie|watch/.test(low)) return show(`The Films hub carries<b> ${titles.length} films — every one made by this house</b>. Ask me about one by name.`, 'films');
  if (/give|donat|offering|tithe/.test(low)) return show('The Give hub carries the house\'s giving doors — every option, and the honesty line, stated there plainly.', 'give');
  if (/shop|store|buy|merch|shirt|hoodie/.test(low)) return show('The Shop hub carries the house\'s real products — every piece a real, fulfillable product.', 'shop');
  return show('Ask Faith can look up a Bible verse (try John 3:16), show the daily devotional, and help you find ministry resources. I cannot answer that question reliably.');
}
$('fa-form')?.addEventListener('submit', (e) => { e.preventDefault(); faithAnswer($('fa-input')?.value); });

navigate(routeFromHash());

/* ---------- Self-test (proof harness; runs only with ?selftest=1) ----------
   Drives the real shell: starts playback, walks every hub, and verifies the
   player node + audio position survive, every hub module loaded lazily, and
   each hub rendered content. Then the LISTEN battery: doors → genre shelf →
   artist view → track tap → YouTube player state, then hub switches mid-play.
   Results land in <pre id="selftest-report">. */
if (new URLSearchParams(location.search).has('selftest')) {
  (async () => {
    const report = { startedAt: new Date().toISOString(), checks: [] };
    const ok = (name, pass, detail) => report.checks.push({ name, pass: !!pass, detail });
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const waitFor = async (fn, timeout = 12000, step = 250) => {
      const t0 = Date.now();
      while (Date.now() - t0 < timeout) { const v = fn(); if (v) return v; await sleep(step); }
      return null;
    };
    try {
      await sleep(600);
      const audioNode = Player.audio;
      Player.play({ title: 'Self-test tone', sub: 'scaffold proof track', src: 'https://storage.googleapis.com/faith-films/assets/audio/demo-tone.wav' });
      await sleep(1400);
      for (const hub of HUB_ORDER) {
        location.hash = `#/${hub}`;
        await sleep(450);
        ok(`hub ${hub} rendered`, root.children.length > 0 && currentHub === hub, `children=${root.children.length}`);
        ok(`hub ${hub} module lazy-loaded once`, loaded.has(hub), `loadMs=${loaded.get(hub) ? loaded.get(hub).loadMs.toFixed(1) : 'n/a'}`);
      }
      location.hash = '#/home';
      await sleep(450);
      ok('player node identity survives all hub switches', Player.audio === audioNode, 'same <audio> element reference');
      const playedThrough = audioNode.ended && audioNode.currentTime >= audioNode.duration - 0.25;
      ok('playback uninterrupted across all switches', (!audioNode.paused && audioNode.currentTime > 0.1) || playedThrough, `t=${audioNode.currentTime.toFixed(2)}s duration=${audioNode.duration.toFixed(2)}s paused=${audioNode.paused} ended=${audioNode.ended}`);

      /* ---- F-CLERK battery (2026-11-22) ----
         Guest state: the account chrome shows Sign in / Join, the member
         chrome stays hidden, FaithAuth exists, and a guest token reads
         null. Then the sign-in door itself (SIGN-IN PAGE, 2026-11-24):
         clicking Sign in must NAVIGATE to the dedicated #/signin page,
         where the Clerk form mounts inside the page's card (this
         sandbox's route to the Clerk host permitting) or the honest
         note renders — and the old #auth-overlay must NEVER open.
         A hang, a blank page, or an opened overlay fails. */
      const fa = window.FaithAuth;
      ok('F-CLERK: FaithAuth surface exists', !!fa && typeof fa.getToken === 'function' && typeof fa.apiFetch === 'function', fa ? `state=${fa.state}` : 'window.FaithAuth missing');
      const guestTok = fa ? await fa.getToken() : undefined;
      ok('F-CLERK: guest token reads null (no fake session)', guestTok === null, `token=${guestTok === null ? 'null' : typeof guestTok}`);
      const signinBtn = document.getElementById('btn-signin');
      const memberChrome = document.getElementById('acct-member');
      ok('F-CLERK: guest chrome — Sign in/Join visible, member chrome hidden',
        !!signinBtn && !signinBtn.hidden && !!memberChrome && memberChrome.hidden,
        `signinHidden=${signinBtn && signinBtn.hidden} memberHidden=${memberChrome && memberChrome.hidden}`);
      if (signinBtn) {
        signinBtn.click();
        const opened = await waitFor(() => {
          if (location.hash !== '#/signin') return null;
          const ov = document.getElementById('auth-overlay');
          if (ov && !ov.hidden) return null; // the retired overlay must never open
          if (document.querySelector('.cl-modalBackdrop, .cl-modal, [data-clerk-modal]')) return null; // nor Clerk's modal
          const m = document.querySelector('.si-mount');
          if (!m) return null;
          if (m.querySelector('.si-note')) return 'page-honest-note';
          if (m.children.length > 0 && !m.querySelector('.si-wait')) return 'page-form';
          return null;
        }, 30000);
        ok('F-CLERK: sign-in door lands on the dedicated page (form or honest note, overlay never opens)', !!opened, opened ? `via=${opened}` : 'page never settled for 30s');
        location.hash = '#/home';
        await sleep(450);
      }
      const resources = performance.getEntriesByType('resource')
        .filter((e) => /\.(js|css)(\?|$)/.test(e.name) || /listen-index\.json/.test(e.name))
        .map((e) => ({ file: e.name.split('/').slice(-2).join('/'), bytes: e.transferSize || e.encodedBodySize || 0 }));
      report.resources = resources;
      report.listenEntryBytes = resources
        .filter((r) => !/hubs\/(watch|read|pray|community|give|shop)\.js/.test(r.file))
        .reduce((s, r) => s + r.bytes, 0);
      ok('LISTEN entry payload <= 1 MB (SPEC §4)', report.listenEntryBytes <= 1_000_000, `${report.listenEntryBytes} bytes (shell+css+listen module+artist index)`);

      /* ---- LISTEN battery (v1 wiring) ---- */
      location.hash = '#/listen';
      const L = await waitFor(() => window.__listen && window.__listen.ready ? window.__listen : null, 20000);
      ok('LISTEN data index loaded', !!L, L ? `${L.index.artists.length} artists · ${L.index.doors.length} doors` : 'window.__listen never became ready');
      if (L) {
        const doorCards = await waitFor(() => root.querySelectorAll('[data-door]').length === 17 && root.querySelectorAll('[data-door]'), 10000);
        ok('LISTEN genre doors render (17)', !!doorCards, `${root.querySelectorAll('[data-door]').length} door cards`);
        ok('LISTEN roster shelf renders artist cards', root.querySelectorAll('[data-artist]').length > 0, `${root.querySelectorAll('[data-artist]').length} cards on doors view`);
        /* CORS probe — evidence for the runtime-fd route from this origin. */
        try {
          const r = await fetch('https://faith-hub-api-railway-production.up.railway.app/api/sanctuary/full-discography?artist=Lecrae');
          const j = await r.json();
          report.corsFd = { ok: true, status: r.status, releases: (j.releases || []).length };
        } catch (e) { report.corsFd = { ok: false, error: String(e) }; }
        /* genre door → shelf */
        const doorCard = root.querySelector('[data-door="hip-hop"]');
        doorCard.click();
        const shelfCards = await waitFor(() => root.querySelectorAll('[data-artist]').length > 0 && root.querySelectorAll('[data-artist]'), 8000);
        ok('genre door → artist shelf renders', !!shelfCards, shelfCards ? `${shelfCards.length} artist cards in Hip-Hop` : 'no cards');
        const lecraeCard = root.querySelector('[data-artist="lecrae"]');
        ok('shelf contains Lecrae (named sample)', !!lecraeCard, lecraeCard ? 'card present' : 'absent');
        if (lecraeCard) {
          lecraeCard.click();
          const rows = await waitFor(() => root.querySelectorAll('[data-track]').length > 0 && root.querySelectorAll('[data-track]'), 15000);
          ok('artist view → playable track rows render', !!rows, rows ? `${rows.length} playable rows` : 'none');
          const relState = await waitFor(() => { const el = root.querySelector('[data-releases]'); return el && el.dataset.releases !== 'loading' ? el : null; }, 30000);
          ok('artist view → Albums & Projects resolves (API or honest fallback)', !!relState, relState ? relState.dataset.releases : 'section never resolved');
          if (rows) {
            const first = rows[0];
            const wantId = first.dataset.track;
            const ytIframeBefore = document.querySelector('#yt-holder iframe');
            first.click();
            const srcSet = await waitFor(() => {
              const st = Player.state();
              return st.youtubeId === wantId ? st : null;
            }, 10000);
            ok('track tap → player source set (YouTube id)', !!srcSet, srcSet ? `id=${srcSet.youtubeId} engine=${srcSet.engine} queue=${srcSet.queueLength}` : `player=${JSON.stringify(Player.state())}`);
            ok('player face shows the tapped track + cover', Player.titleEl.textContent === first.dataset.title && !!(Player.current && Player.current.cover), `title="${Player.titleEl.textContent}" coverUrl=${Player.current ? Player.current.cover : null} (img element rides transport; state carries the exact cover)`);
            const playing = await waitFor(() => { const s = Player.state(); return (s.ytState === 1 || s.ytState === 3) ? s : null; }, 9000);
            ok('YouTube playback starts (PLAYING/BUFFERING)', !!playing, playing ? `ytState=${playing.ytState}` : `ytState=${Player.state().ytState} (headless may refuse; founder-device proof is the audible standard)`);
            /* hub switch mid-play */
            const ytIframe = document.querySelector('#yt-holder iframe');
            const qBefore = Player.state();
            location.hash = '#/watch'; await sleep(700);
            location.hash = '#/home'; await sleep(700);
            const qAfter = Player.state();
            ok('YT iframe node identity survives hub switches', !!ytIframe && document.querySelector('#yt-holder iframe') === ytIframe, ytIframeBefore ? 'iframe existed pre-tap' : 'iframe created by tap, same node after switches');
            ok('queue + position survive hub switches', qAfter.queueLength === qBefore.queueLength && qAfter.qIndex === qBefore.qIndex && qAfter.youtubeId === qBefore.youtubeId, `q=${qAfter.queueLength} idx=${qAfter.qIndex} id=${qAfter.youtubeId}`);
          }
        }
      }
      report.pass = report.checks.every((c) => c.pass);
    } catch (err) {
      report.pass = false;
      report.error = String(err && err.stack || err);
    }
    const pre = document.createElement('pre');
    pre.id = 'selftest-report';
    pre.textContent = JSON.stringify(report, null, 2);
    document.body.appendChild(pre);
    document.title = report.pass ? 'SELFTEST PASS' : 'SELFTEST FAIL';
  })();
}
