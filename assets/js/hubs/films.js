/* FILMS — 16:3 Faith Films, the house movie section (DESIGN: watch-our-own/DESIGN.md).
   Every film here was made by this house. One house-owned data file
   (assets/data/films.json) is the whole catalog — no runtime fetch to the
   cinema-hub API, no outside titles, no borrowed-catalog language.
   Shelves (DESIGN §3.2): the Big Three flagship row → the Features shelf
   (all playable features) → In Production (honest coming states,
   no play affordance). Film playback lives on the film's own page only;
   shelves and cards carry posters, never inline video (DESIGN §3.3).
   Brand: gold on black, the 16:3 Faith mark on the section head, credits
   line in brand-stack order — Jesus → Pastor Chico Mills → the artists →
   16:3 Faith (founder addendum 2026-12-12: "163 Faith Strong").
   DESIGN UPGRADE 2026-12-13 (DESIGN-UPGRADE.md): cinematic hero — the
   Jesus feature as the featured screening, poster-forward cards, dramatic
   type. Look only: routing, player wiring, states and data flow are
   byte-for-byte the built payload's behavior. The hero is data-driven —
   when the Jesus record flips to playable on the hosting flip, the hero
   CTA becomes WATCH THE FILM with no code change.
   THEATER REDESIGN 2026-12-17 (films-theater/DESIGN-SPEC.md, ChatGPT
   consult GO WITH REQUIRED GUARDS): the hub becomes a movie theater —
   a steady-burn marquee, the hero dressed as the big screen with a
   caption strip, and every shelf rebuilt as lit 2:3 one-sheet frames
   with theater billing UNDER the sheet (title, scripture · runtime,
   the ADMIT pill on playable cards) — nothing printed across the art.
   Render-time dedupe by slug: the hero film and the Big Three never
   repeat as cards further down the page. The in-production shelf dims
   its frames and wears corner ribbons; its state badges and progress
   lines print word for word. Presentation only: data fetch, routing,
   shelf membership, the film page's video wiring, stateBadge strings,
   the link-vs-article rule, and films.json are untouched.
   PREMIERE ADDENDUM 2026-12-17 (premiere-gideon packet): a PREMIERE
   band under the featured screening presents Tier 2 label music-video
   premieres, driven by the PREMIERES registry in this file — a music
   video is a LABEL release, not a house film, so it never enters
   films.json and never renders as a film card. The band gates on the
   premiere's own video value: set = PREMIERING NOW (the CTA routes
   to the album page, where the track's video field makes the house
   player own the Now Playing page); empty = IN THE CUTTING ROOM
   (honest coming state, no watch claim). The catalog render above
   is untouched: 21 films, each exactly once. */

const DATA_URL = new URL('../../data/films.json', import.meta.url).href;

let rootEl = null;
let catalog = null; // parsed films.json

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const bySlug = (slug) => (catalog?.films || []).find((f) => f.slug === slug);
const shelfOf = (name) => (catalog?.films || []).filter((f) => f.shelf === name);

/* ---------- styles (hub-owned; shell.css is the coordinator's) ---------- */
function ensureStyle() {
  if (document.getElementById('films-style')) return;
  const st = document.createElement('style');
  st.id = 'films-style';
  st.textContent = `
  .fl-wrap{max-width:1240px;margin:0 auto;padding:26px 18px calc(132px + env(safe-area-inset-bottom,0px));color:var(--ink,#f3ead2);background:radial-gradient(1100px 480px at 50% -60px,rgba(212,167,44,.14),rgba(212,167,44,0) 62%)}
  .fl-mark{font-family:var(--serif,Georgia,serif);font-size:15px;letter-spacing:.42em;color:var(--gold,#d4a72c);text-transform:uppercase}
  .fl-title{font-family:var(--serif,Georgia,serif);font-size:clamp(34px,6vw,54px);margin:10px 0 6px;color:#fff}
  .fl-title em{color:var(--gold,#d4a72c);font-style:normal}
  .fl-tag{color:var(--gold,#d4a72c);letter-spacing:.22em;font-size:clamp(12px,2vw,15px);margin:0;opacity:.92}
  /* — the marquee (steady burn; one restrained entry fade, opacity only) — */
  .fl-marquee{position:relative;text-align:center;border:2px solid rgba(212,167,44,.65);border-radius:16px;background:radial-gradient(620px 210px at 50% 0,rgba(212,167,44,.12),rgba(212,167,44,0) 70%),#050403;box-shadow:0 0 44px rgba(212,167,44,.16),inset 0 0 34px rgba(0,0,0,.8);padding:20px 16px 22px;margin:6px 0 26px;animation:fl-mq-in 2.4s ease-out 1}
  .fl-bulbs{height:14px;background-image:radial-gradient(circle,#ffd964 2.5px,rgba(255,217,100,0) 3.5px);background-size:26px 14px;background-repeat:repeat-x;background-position:center;filter:drop-shadow(0 0 6px rgba(255,217,100,.55))}
  .fl-bulbs:first-child{margin-bottom:14px}
  .fl-bulbs:last-child{margin-top:16px}
  @keyframes fl-mq-in{from{opacity:.15}to{opacity:1}}
  /* — the featured screening (the big screen) — */
  .fl-hero{position:relative;border:2px solid rgba(212,167,44,.65);border-radius:18px;overflow:hidden;background:#000;box-shadow:0 0 0 1px rgba(212,167,44,.22),0 0 54px rgba(212,167,44,.25),0 30px 70px rgba(0,0,0,.65);margin:6px 0 10px}
  .fl-hero::after{content:'';position:absolute;inset:6px;border:1px solid rgba(255,217,100,.28);border-radius:12px;pointer-events:none}
  .fl-hero-art{position:absolute;inset:0}
  .fl-hero-art img{width:100%;height:100%;object-fit:cover;display:block}
  .fl-hero-art .fl-markframe{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-family:var(--serif,Georgia,serif);letter-spacing:.4em;color:var(--gold,#d4a72c);font-size:clamp(20px,4vw,34px)}
  .fl-hero-scrim{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.38) 0%,rgba(0,0,0,.06) 34%,rgba(0,0,0,.66) 68%,rgba(0,0,0,.93) 100%),linear-gradient(90deg,rgba(0,0,0,.55) 0%,rgba(0,0,0,0) 55%)}
  .fl-hero-body{position:relative;display:flex;flex-direction:column;justify-content:flex-end;gap:10px;min-height:min(72vh,620px);padding:clamp(20px,4.5vw,52px)}
  .fl-eyebrow{font-size:12.5px;letter-spacing:.34em;text-transform:uppercase;color:var(--gold,#d4a72c)}
  .fl-eyebrow b{color:#fff;font-weight:600}
  .fl-hero h2{font-family:var(--serif,Georgia,serif);font-size:clamp(42px,8.4vw,88px);line-height:.98;margin:0;color:#fff;text-shadow:0 4px 34px rgba(0,0,0,.8)}
  .fl-hero h2 em{color:var(--gold,#d4a72c);font-style:normal}
  .fl-hero-log{max-width:560px;font-size:clamp(15.5px,2.4vw,19px);line-height:1.5;margin:0;color:#f3ead2;text-shadow:0 2px 14px rgba(0,0,0,.85)}
  .fl-hero-meta{display:flex;flex-wrap:wrap;gap:16px;font-size:13.5px;color:var(--gold,#d4a72c);letter-spacing:.1em;text-transform:uppercase}
  .fl-hero-row{display:flex;flex-wrap:wrap;align-items:center;gap:14px;margin-top:6px}
  .fl-cta{display:inline-flex;align-items:center;gap:10px;background:var(--gold,#d4a72c);color:#14100a;font-weight:700;letter-spacing:.14em;text-transform:uppercase;font-size:14px;padding:14px 26px;border-radius:999px;text-decoration:none;box-shadow:0 10px 30px rgba(212,167,44,.35)}
  .fl-cta.ghost{background:rgba(0,0,0,.45);color:var(--gold,#d4a72c);border:1px solid rgba(212,167,44,.7);box-shadow:none;font-weight:600}
  .fl-hero-state{font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:#f3ead2;opacity:.92;border:1px solid rgba(243,234,210,.35);border-radius:999px;padding:9px 15px;background:rgba(0,0,0,.45)}
  .fl-screen-cap{display:flex;justify-content:space-between;gap:14px;margin:0 2px 4px;font-size:12px;letter-spacing:.3em;text-transform:uppercase;color:var(--gold,#d4a72c)}
  /* — the premiere band (Tier 2 music-video premieres; registry-driven, NOT films.json) — */
  .fl-premiere{display:flex;gap:22px;align-items:center;border:2px solid rgba(212,167,44,.65);border-radius:16px;background:radial-gradient(620px 210px at 18% 0,rgba(212,167,44,.12),rgba(212,167,44,0) 70%),#050403;box-shadow:0 0 34px rgba(212,167,44,.13),inset 0 0 34px rgba(0,0,0,.8);padding:18px;margin:22px 0 6px}
  .fl-premiere-art{flex:none;width:132px;aspect-ratio:1/1;padding:8px;background:linear-gradient(180deg,#1a1408,#0d0b06);border:1px solid rgba(212,167,44,.55);border-radius:10px;box-shadow:0 14px 34px rgba(0,0,0,.6),0 0 18px rgba(212,167,44,.14),inset 0 1px 0 rgba(255,217,100,.35)}
  .fl-premiere-art img{width:100%;height:100%;object-fit:cover;display:block;border-radius:4px;background:#000}
  .fl-premiere-body{flex:1;min-width:0}
  .fl-premiere-body h3{font-family:var(--serif,Georgia,serif);font-size:clamp(24px,3.6vw,34px);line-height:1.05;margin:8px 0 6px;color:#fff}
  .fl-premiere-body h3 em{color:var(--gold,#d4a72c);font-style:normal}
  .fl-premiere-line{font-size:clamp(14.5px,2.2vw,16.5px);line-height:1.5;margin:0 0 10px;color:#f3ead2}
  .fl-premiere .fl-hero-row{margin-top:12px}
  /* — shelves — */
  .fl-shelfhead{display:flex;align-items:baseline;gap:14px;margin:44px 0 16px;border-bottom:1px solid rgba(212,167,44,.35);padding-bottom:9px;box-shadow:inset 3px 0 0 var(--gold,#d4a72c);padding-left:14px}
  .fl-shelfhead h2{font-family:var(--serif,Georgia,serif);font-size:clamp(23px,3.8vw,32px);margin:0;color:#fff}
  .fl-shelfhead span{color:var(--gold,#d4a72c);font-size:13px;letter-spacing:.18em;text-transform:uppercase}
  .fl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:26px}
  .fl-grid.flagship{grid-template-columns:repeat(auto-fit,minmax(320px,1fr))}
  .fl-card{display:block;background:#0d0b06;border:1px solid rgba(212,167,44,.45);border-radius:14px;padding:12px;text-decoration:none;color:inherit;transition:transform .25s ease,box-shadow .25s ease,border-color .25s ease}
  a.fl-card:hover,a.fl-card:focus-visible{transform:translateY(-4px);border-color:rgba(212,167,44,.9);box-shadow:0 18px 44px rgba(0,0,0,.6),0 0 0 1px rgba(212,167,44,.35)}
  .fl-card.flagship{border-width:2px;box-shadow:0 0 0 1px rgba(212,167,44,.25),0 18px 44px rgba(0,0,0,.55)}
  /* — the lit one-sheet frame (uniform 2:3; the whole sheet shows) — */
  .fl-sheet{position:relative;aspect-ratio:2/3;padding:10px;background:linear-gradient(180deg,#1a1408,#0d0b06);border:1px solid rgba(212,167,44,.55);border-radius:10px;box-shadow:0 14px 34px rgba(0,0,0,.6),0 0 18px rgba(212,167,44,.14),inset 0 1px 0 rgba(255,217,100,.35);overflow:hidden;transition:box-shadow .25s ease,border-color .25s ease}
  a.fl-card:hover .fl-sheet,a.fl-card:focus-visible .fl-sheet{border-color:rgba(212,167,44,.9);box-shadow:0 16px 38px rgba(0,0,0,.62),0 0 28px rgba(212,167,44,.28),inset 0 1px 0 rgba(255,217,100,.45)}
  .fl-sheet img{width:100%;height:100%;object-fit:contain;display:block;background:#000;border-radius:4px}
  .fl-sheet .fl-markframe{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-family:var(--serif,Georgia,serif);letter-spacing:.4em;color:var(--gold,#d4a72c);font-size:20px}
  .fl-card.flagship .fl-sheet{border-width:2px;padding:12px;box-shadow:0 18px 44px rgba(0,0,0,.6),0 0 26px rgba(212,167,44,.2),inset 0 1px 0 rgba(255,217,100,.4)}
  .fl-sheet.dim{border-color:rgba(212,167,44,.3);background:linear-gradient(180deg,#100c06,#090705);box-shadow:0 10px 26px rgba(0,0,0,.55)}
  .fl-sheet.dim img{filter:brightness(.88) saturate(.85)}
  .fl-sheet .fl-ribbon{position:absolute;display:block;white-space:nowrap;top:16px;right:-38px;transform:rotate(45deg);background:var(--gold,#d4a72c);color:#14100a;font-size:10.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;padding:5px 40px;box-shadow:0 4px 14px rgba(0,0,0,.5);z-index:5;pointer-events:none}
  /* — theater billing, under the sheet — */
  .fl-billing{padding:12px 4px 4px}
  .fl-cardname{font-family:var(--serif,Georgia,serif);font-size:clamp(17px,2.2vw,19px);line-height:1.15;color:#fff;margin-bottom:6px}
  .fl-meta{display:flex;gap:14px;font-size:13px;color:var(--gold,#d4a72c);letter-spacing:.06em}
  .fl-billing .fl-meta{text-transform:uppercase;letter-spacing:.14em;font-size:12px}
  .fl-admit{display:flex;align-items:center;justify-content:center;margin-top:12px;min-height:44px;padding:10px 14px;background:var(--gold,#d4a72c);color:#14100a;font-weight:700;letter-spacing:.12em;text-transform:uppercase;font-size:13.5px;border-radius:999px;box-shadow:0 8px 22px rgba(212,167,44,.3);text-align:center}
  .fl-state{position:absolute;left:10px;top:10px;background:rgba(0,0,0,.78);color:var(--gold,#d4a72c);border:1px solid rgba(212,167,44,.6);border-radius:999px;padding:4px 11px;font-size:12px;letter-spacing:.14em;text-transform:uppercase}
  .fl-billing .fl-state{position:static;display:inline-block;margin:2px 0 8px}
  .fl-progress{font-size:13.5px;opacity:.8;border-top:1px dashed rgba(212,167,44,.35);padding-top:8px;margin:0}
  .fl-credits{margin:52px auto 0;max-width:760px;text-align:center;border-top:1px solid rgba(212,167,44,.35);padding-top:22px;line-height:1.7;opacity:.92}
  .fl-credits .fl-mark{font-size:13px}
  .fl-credits p{margin:0 0 10px}
  .fl-closing{font-family:var(--serif,Georgia,serif);font-size:clamp(19px,3vw,25px);color:#fff;line-height:1.3}
  /* — film page — */
  .fl-film{max-width:960px;margin:0 auto;padding:22px 18px calc(120px + env(safe-area-inset-bottom,0px));color:var(--ink,#f3ead2)}
  .fl-back{color:var(--gold,#d4a72c);text-decoration:none;letter-spacing:.08em}
  .fl-frame{position:relative;margin:16px 0;background:#000;border:1px solid rgba(212,167,44,.5);border-radius:14px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.6),0 0 0 1px rgba(212,167,44,.18)}
  .fl-frame video{width:100%;aspect-ratio:16/9;display:block;background:#000}
  .fl-disc{position:absolute;inset:0;margin:auto;width:96px;height:96px;border-radius:50%;border:2px solid var(--gold,#d4a72c);background:rgba(0,0,0,.55);color:var(--gold,#d4a72c);font-size:13px;letter-spacing:.12em;cursor:pointer}
  .fl-frame.playing .fl-disc{display:none}
  .fl-film h1{font-family:var(--serif,Georgia,serif);color:#fff;font-size:clamp(32px,5.6vw,50px);line-height:1.04;margin:10px 0 8px}
  .fl-film .fl-eyebrow{margin-top:14px}
  .fl-poster{position:relative;aspect-ratio:2/3;background:#000;overflow:hidden}
  .fl-poster img{width:100%;height:100%;object-fit:cover;display:block}
  .fl-poster .fl-markframe{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-family:var(--serif,Georgia,serif);letter-spacing:.4em;color:var(--gold,#d4a72c);font-size:20px}
  .fl-poster.fl-litframe{max-width:430px;margin:0 auto;border:1px solid rgba(212,167,44,.55);box-shadow:inset 0 1px 0 rgba(255,217,100,.35),0 0 18px rgba(212,167,44,.14);background:linear-gradient(180deg,#1a1408,#0d0b06)}
  .fl-navrow{display:flex;justify-content:space-between;gap:12px;margin-top:30px}
  .fl-navrow a{color:var(--gold,#d4a72c);text-decoration:none}
  @media (max-width:640px){
    .fl-wrap{padding:18px 12px calc(120px + env(safe-area-inset-bottom,0px))}
    .fl-marquee{padding:16px 10px 18px}
    .fl-hero-body{min-height:min(58vh,480px)}
    .fl-grid{grid-template-columns:repeat(2,1fr);gap:14px}
    .fl-grid.flagship{grid-template-columns:1fr;gap:20px}
    .fl-card{padding:8px}
    .fl-sheet{padding:6px}
    .fl-card.flagship .fl-sheet{padding:8px}
    .fl-billing{padding:9px 2px 2px}
    .fl-cardname{font-size:15px}
    .fl-admit{font-size:12px;padding:10px 8px;white-space:normal}
    .fl-sheet .fl-ribbon{top:14px;right:-40px}
    .fl-screen-cap{letter-spacing:.22em}
    .fl-premiere{flex-direction:column;align-items:flex-start;gap:14px;padding:14px}
    .fl-premiere-art{width:104px}
  }
  @media (prefers-reduced-motion:reduce){.fl-card{transition:none}a.fl-card:hover,a.fl-card:focus-visible{transform:none}.fl-marquee{animation:none}.fl-sheet{transition:none}}
  `;
  document.head.appendChild(st);
}

/* ---------- hero — the featured screening ---------- */
function heroHtml(f) {
  if (!f) return '';
  const playable = f.state === 'playable';
  const name = f.title.split(' — ')[0];
  const rest = f.title.includes(' — ') ? f.title.split(' — ').slice(1).join(' — ') : '';
  return `<section class="fl-hero" aria-label="The featured screening — ${esc(f.title)}">
    <div class="fl-hero-art">${posterHtml({ ...f, poster: (f.hero || f.poster) })}</div>
    <div class="fl-hero-scrim" aria-hidden="true"></div>
    <div class="fl-hero-body">
      <div class="fl-eyebrow">16:3 Faith Presents · <b>The Featured Screening</b></div>
      <h2>${esc(name)}${rest ? ` — <em>${esc(rest)}</em>` : ''}</h2>
      <p class="fl-hero-log">${esc(f.logline)}</p>
      <div class="fl-hero-meta"><span>${esc(f.scripture)}</span>${f.runtime ? `<span>${esc(f.runtime.label)}</span>` : ''}<span>A 16:3 Faith Film</span></div>
      <div class="fl-hero-row">
        ${playable
          ? `<a class="fl-cta" href="#/films/${esc(f.slug)}">▶ Watch the Film</a>`
          : `<a class="fl-cta ghost" href="#/films/${esc(f.slug)}">About This Film →</a><span class="fl-hero-state">Film complete — arrives with the hosting flip</span>`}
      </div>
    </div>
  </section>
  <div class="fl-screen-cap" aria-hidden="true"><span>THE FEATURED SCREENING</span>${f.runtime ? `<span>${esc(f.runtime.label)}</span>` : ''}</div>`;
}

/* ---------- cards & shelves ---------- */
function posterHtml(f) {
  if (f.poster) return `<img src="${esc(f.poster)}" alt="${esc(f.title)} — a 16:3 Faith film" loading="lazy">`;
  return `<span class="fl-markframe" aria-hidden="true">16:3 FAITH</span>`;
}
function stateBadge(f) {
  if (f.state === 'playable') return '';
  const label = f.state === 'coming' ? 'Coming to the Films page' : f.state === 'in-treatment' ? 'In treatment' : 'In production';
  return `<span class="fl-state">${label}</span>`;
}
function cardHtml(f) {
  const playable = f.state === 'playable';
  const slate = f.shelf === 'in-production';
  const ribbon = slate ? `<span class="fl-ribbon" aria-hidden="true">${f.state === 'coming' ? 'Coming Soon' : 'In Production'}</span>` : '';
  const inner = `
    <div class="fl-sheet${slate ? ' dim' : ''}">${posterHtml(f)}${ribbon}</div>
    <div class="fl-billing">
      <div class="fl-cardname">${esc(f.title)}</div>
      <div class="fl-meta"><span>${esc(f.scripture)}</span>${f.runtime ? `<span>${esc(f.runtime.label)}</span>` : ''}</div>
      ${playable ? '<span class="fl-admit">▶ ADMIT — WATCH NOW</span>' : `${stateBadge(f)}${f.progress ? `<p class="fl-progress">${esc(f.progress)}</p>` : ''}`}
    </div>`;
  if (f.state === 'playable' || f.state === 'coming') {
    return `<a class="fl-card${f.shelf === 'flagship' ? ' flagship' : ''}${slate ? ' slate' : ''}" href="#/films/${esc(f.slug)}">${inner}</a>`;
  }
  return `<article class="fl-card${f.shelf === 'flagship' ? ' flagship' : ''}${slate ? ' slate' : ''}" aria-label="${esc(f.title)} — ${esc(f.progress || 'in production')}">${inner}</article>`;
}
function creditsHtml() {
  /* Closing statement — approved replacement text (ChatGPT theater
     verdict 2026-12-17, Q5). Brand stack: Jesus → Pastor Jeremy
     "Chico" Mills → 16:3 Faith. */
  return `<footer class="fl-credits">
    <div class="fl-mark">16:3 Faith Films</div>
    <p class="fl-closing"><b>WE MAKE FILMS FOR THE GLORY OF JESUS CHRIST.</b></p>
    <p>For the broken. For the forgotten. For the one who still needs to know that God has not given up on them.</p>
    <p><b>16:3 Faith</b><br>Founded and led by <b>Pastor Jeremy “Chico” Mills</b>.</p>
  </footer>`;
}
/* ---------- premieres (Tier 2 — label music-video premieres) ----------
   A music video is a LABEL release, not a house film: it never enters
   films.json and never renders as a film card. This registry is the
   whole presentation surface — one entry per premiere, in premiere
   order. The band gates on the entry's own `video` value:
   - non-empty = PREMIERING NOW: the video exists at that URL and the
     track's RELEASES row carries the same value as its `video` field
     (records.js, PREMIERE_VIDEO_GIDEON_084), so the CTA routes to the
     album page, where the house player owns the Now Playing page.
   - empty = IN THE CUTTING ROOM: the honest pre-premiere state — the
     band presents the song and the album, claims no watch, and the
     CTA is the album itself (the song plays there today, audio only).
   LANDING LAW (premiere-gideon/LANDING-BRIEF.md): the `video` string
   below and records.js's PREMIERE_VIDEO_GIDEON_084 are set from the
   SAME verified served URL in the SAME landing, and neither file
   lands until the brief's video-exists gate has verified that URL
   serves the banked, QA-passed deliverable byte-for-byte. */
const PREMIERES = [
  {
    key: 'gideon-vale-war-with-these-strings',
    artist: 'Gideon Vale',
    trackTitle: "I'm Coming to War With These Strings",
    catalog: '163FR-084',
    albumTitle: 'War With These Strings',
    albumSlug: 'war-with-these-strings',
    cover: 'assets/img/label/war-with-these-strings-cover.webp',
    scripture: 'Proverbs 16:3',
    runtime: '3:57',
    video: 'https://storage.googleapis.com/faith-films/gideon-vale-war-with-these-strings-music-video.mp4',
  },
];
function premiereHtml(p) {
  if (!p) return '';
  const live = !!(p.video && String(p.video).trim());
  return `<section class="fl-premiere" aria-label="Music video premiere — ${esc(p.trackTitle)} by ${esc(p.artist)}">
    <div class="fl-premiere-art"><img src="${esc(p.cover)}" alt="${esc(p.albumTitle)} — the album cover" loading="lazy"></div>
    <div class="fl-premiere-body">
      <div class="fl-eyebrow">16:3 Faith Records · <b>Music Video Premiere</b></div>
      <h3>${esc(p.trackTitle)}</h3>
      <p class="fl-premiere-line"><b>${esc(p.artist)}</b> — from the album <b>${esc(p.albumTitle)}</b>. The violin played like it means war — now it goes to war on screen.</p>
      <div class="fl-hero-meta"><span>${esc(p.scripture)}</span><span>${esc(p.runtime)}</span><span>Official Music Video</span></div>
      <div class="fl-hero-row">
        ${live
          ? `<a class="fl-cta" href="#/records/${esc(p.albumSlug)}">▶ Watch the Premiere</a><span class="fl-hero-state">Premiere — playing now on the album page</span>`
          : `<span class="fl-hero-state">In the cutting room — the film is being made</span><a class="fl-cta ghost" href="#/records/${esc(p.albumSlug)}">Hear the Album →</a>`}
      </div>
    </div>
  </section>`;
}

function renderHub() {
  const flagship = shelfOf('flagship');
  const features = shelfOf('features');
  const slate = shelfOf('in-production');
  const hero = bySlug('jesus') || flagship[0] || null;
  /* Render-time dedupe (theater verdict Q5): collections stay intact;
     each film renders exactly once on the hub — the hero first, then
     the Big Three, then the walls — keyed on the film's slug. */
  const shown = new Set(hero ? [hero.slug] : []);
  const bigThree = flagship.filter((f) => !shown.has(f.slug));
  bigThree.forEach((f) => shown.add(f.slug));
  const feats = features.filter((f) => !shown.has(f.slug));
  feats.forEach((f) => shown.add(f.slug));
  const slateFilms = slate.filter((f) => !shown.has(f.slug));
  rootEl.innerHTML = `<div class="fl-wrap">
    <header class="fl-marquee">
      <div class="fl-bulbs" aria-hidden="true"></div>
      <div class="fl-mark">16:3 Faith</div>
      <h1 class="fl-title">16:3 FAITH <em>FILMS</em></h1>
      <p class="fl-tag">STORIES FOR THE GLORY OF GOD.</p>
      <div class="fl-bulbs" aria-hidden="true"></div>
    </header>
    ${heroHtml(hero)}
    ${PREMIERES.map(premiereHtml).join('')}
    <section aria-label="The flagship films">
      <div class="fl-shelfhead"><h2>THE BIG THREE</h2><span>Three flagship films from 16:3 Faith. Coming to the Films page.</span></div>
      <div class="fl-grid flagship">${bigThree.map(cardHtml).join('')}</div>
    </section>
    <section aria-label="Now showing">
      <div class="fl-shelfhead"><h2>NOW SHOWING</h2><span>Watch free. Right here at 16:3 Faith.</span></div>
      <div class="fl-grid">${feats.map(cardHtml).join('')}</div>
    </section>
    <section aria-label="In production">
      <div class="fl-shelfhead"><h2>IN PRODUCTION</h2><span>The next stories are taking shape.</span></div>
      <div class="fl-grid">${slateFilms.map(cardHtml).join('')}</div>
    </section>
    ${creditsHtml()}
  </div>`;
}

/* ---------- film page ---------- */
function renderFilm(f) {
  const films = catalog.films;
  const i = films.indexOf(f);
  const prev = films[(i - 1 + films.length) % films.length];
  const next = films[(i + 1) % films.length];
  const playable = f.state === 'playable';
  rootEl.innerHTML = `<div class="fl-film">
    <a class="fl-back" href="#/films">← All 16:3 Faith Films</a>
    <div class="fl-eyebrow">16:3 Faith Presents</div>
    <h1>${esc(f.title)}</h1>
    <div class="fl-meta"><span>${esc(f.scripture)}</span>${f.runtime ? `<span>${esc(f.runtime.label)}</span>` : ''}</div>
    ${playable ? `
    <div class="fl-frame" data-frame>
      <video controls preload="none" ${f.poster ? `poster="${esc(f.poster)}"` : ''} aria-label="${esc(f.title)} — a 16:3 Faith film">
        <source src="${esc(f.stream)}" type="video/mp4">
        ${f.captions ? `<track kind="captions" src="${esc(f.captions)}" srclang="en" label="English">` : ''}
      </video>
      <button class="fl-disc" type="button" data-play aria-label="Watch the film">WATCH<br>THE FILM</button>
    </div>` : `
    <div class="fl-frame"><div class="fl-poster fl-litframe" style="aspect-ratio:2/3">${posterHtml(f)}${stateBadge(f)}</div></div>
    ${f.progress ? `<p class="fl-progress">${esc(f.progress)}</p>` : ''}`}
    <p>${esc(f.logline)}</p>
    ${f.peopleSlug ? `<p><a class="fl-back" href="#/people/${esc(f.peopleSlug)}">Meet ${esc(f.title.split(' — ')[0])} in the People hall →</a></p>` : ''}
    <nav class="fl-navrow" aria-label="More films">
      <a href="#/films/${esc(prev.slug)}">← ${esc(prev.title)}</a>
      <a href="#/films/${esc(next.slug)}">${esc(next.title)} →</a>
    </nav>
    ${creditsHtml()}
  </div>`;
  const frame = rootEl.querySelector('[data-frame]');
  if (frame) {
    const video = frame.querySelector('video');
    const btn = frame.querySelector('[data-play]');
    btn.addEventListener('click', () => { video.play(); });
    video.addEventListener('play', () => frame.classList.add('playing'));
    video.addEventListener('ended', () => frame.classList.remove('playing'));
  }
}

/* ---------- entry ---------- */
export async function render(root) {
  ensureStyle();
  rootEl = root;
  if (!catalog) {
    try { catalog = await (await fetch(DATA_URL)).json(); }
    catch { catalog = { films: [] }; }
  }
  const m = window.location.hash.match(/^#\/films\/([a-z0-9-]+)/);
  const f = m ? bySlug(m[1]) : null;
  if (f) renderFilm(f); else renderHub();
}
