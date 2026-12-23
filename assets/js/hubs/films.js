/* FILMS — 16:3 Faith Films, the house movie section (DESIGN: watch-our-own/DESIGN.md).
   HYPE BUILD 2026-12-19 (films-hype packet; ChatGPT verdict GO WITH REQUIRED
   CHANGES): Anton display type for statement lines + major headings only
   (Georgia keeps Scripture/editorial/body); the Big Three as numbered
   attraction bands 01 JESUS (the hero) / 02 ADAM / 03 EVE with the heading
   before the first attraction and the Gideon premiere OUTSIDE the sequence;
   the hero state pill becomes the statement bar; NOW SHOWING gains a jumbo
   first card + a render-derived count line; the SAVE THE 1 statement section
   stands between NOW SHOWING and IN PRODUCTION; Jacob's progress renders as
   a derived field report (bar + %); film pages gain pull-quote loglines,
   scene-painting art bands, one-sheet prev/next cards, and a preview block
   gated on PREVIEW_VERIFIED (see preview-reconciliation.json — with the
   current catalog NO unstreamable film has a verified hosted preview, so
   the block renders nowhere until the hosting lane verifies one). No new
   motion classes: the only animation remains the base marquee entry fade.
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
   when the Jesus record flips to playable, the hero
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
  @font-face{font-family:'Anton';src:url('assets/fonts/anton-400-latin-v1.woff2') format('woff2');font-weight:400;font-style:normal;font-display:swap}
  .fl-display{font-family:'Anton',Impact,Haettenschweiler,'Arial Narrow Bold','Franklin Gothic Condensed',sans-serif;font-weight:400}
  .fl-wrap{max-width:1240px;margin:0 auto;padding:26px 18px calc(132px + env(safe-area-inset-bottom,0px));color:var(--ink,#f3ead2);background:radial-gradient(1100px 480px at 50% -60px,rgba(212,167,44,.14),rgba(212,167,44,0) 62%)}
  .fl-mark{font-family:var(--serif,Georgia,serif);font-size:15px;letter-spacing:.42em;color:var(--gold,#d4a72c);text-transform:uppercase}
  .fl-title{font-family:'Anton',Impact,Haettenschweiler,'Arial Narrow Bold','Franklin Gothic Condensed',sans-serif;font-weight:400;font-size:clamp(46px,9vw,86px);line-height:1.02;margin:12px 0 8px;color:#fff;text-shadow:0 0 18px rgba(255,217,100,.35),0 0 46px rgba(212,167,44,.25)}
  .fl-title em{color:var(--gold,#d4a72c);font-style:normal}
  .fl-tag{color:var(--gold,#d4a72c);letter-spacing:.22em;font-size:clamp(14px,2.4vw,19px);margin:0;opacity:.92}
  .fl-loading{text-align:center;color:var(--gold,#d4a72c);letter-spacing:.22em;font-size:clamp(13px,2.2vw,16px);text-transform:uppercase;margin:34px 0 10px;animation:fl-mq-in 2.4s ease-out 1}
  .fl-marquee-one{font-family:'Anton',Impact,Haettenschweiler,'Arial Narrow Bold','Franklin Gothic Condensed',sans-serif;font-size:clamp(26px,6.4vw,52px);line-height:1.04;margin:14px 0 2px;color:#fff;text-shadow:0 0 16px rgba(255,217,100,.3),0 0 40px rgba(212,167,44,.22)}
  .fl-marquee-one span{display:block}
  .fl-marquee-one span:last-child{color:var(--gold,#d4a72c)}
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
  .fl-hero-body{position:relative;display:flex;flex-direction:column;justify-content:flex-end;gap:10px;min-height:min(82vh,680px);padding:clamp(20px,4.5vw,52px)}
  .fl-hero-mark{position:absolute;top:6px;right:10px;font-family:'Anton',Impact,Haettenschweiler,'Arial Narrow Bold',sans-serif;font-size:clamp(64px,17vw,220px);line-height:1;color:transparent;-webkit-text-stroke:1px rgba(212,167,44,.34);letter-spacing:.02em;pointer-events:none;user-select:none}
  .fl-eyebrow{font-size:12.5px;letter-spacing:.34em;text-transform:uppercase;color:var(--gold,#d4a72c)}
  .fl-eyebrow b{color:#fff;font-weight:600}
  .fl-hero h2{font-family:'Anton',Impact,Haettenschweiler,'Arial Narrow Bold','Franklin Gothic Condensed',sans-serif;font-weight:400;font-size:clamp(44px,8.6vw,92px);line-height:.99;margin:0;color:#fff;text-shadow:0 4px 34px rgba(0,0,0,.8)}
  .fl-hero h2 em{color:var(--gold,#d4a72c);font-style:normal}
  .fl-hero-log{max-width:560px;font-size:clamp(15.5px,2.4vw,19px);line-height:1.5;margin:0;color:#f3ead2;text-shadow:0 2px 14px rgba(0,0,0,.85)}
  .fl-hero-meta{display:flex;flex-wrap:wrap;gap:16px;font-size:13.5px;color:var(--gold,#d4a72c);letter-spacing:.1em;text-transform:uppercase}
  .fl-hero-row{display:flex;flex-wrap:wrap;align-items:center;gap:14px;margin-top:6px}
  .fl-cta{display:inline-flex;align-items:center;gap:10px;background:var(--gold,#d4a72c);color:#14100a;font-weight:700;letter-spacing:.14em;text-transform:uppercase;font-size:14px;padding:14px 26px;border-radius:999px;text-decoration:none;box-shadow:0 10px 30px rgba(212,167,44,.35)}
  .fl-cta.ghost{background:rgba(0,0,0,.45);color:var(--gold,#d4a72c);border:1px solid rgba(212,167,44,.7);box-shadow:none;font-weight:600}
  .fl-hero-state{font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:#f3ead2;opacity:.92;border:1px solid rgba(243,234,210,.35);border-radius:999px;padding:9px 15px;background:rgba(0,0,0,.45)}
  .fl-statebar{margin-top:8px;border:1px solid rgba(212,167,44,.75);border-radius:10px;background:rgba(0,0,0,.55);padding:12px 16px;font-family:'Anton',Impact,Haettenschweiler,'Arial Narrow Bold',sans-serif;font-size:clamp(19px,3.6vw,30px);line-height:1.12;letter-spacing:.02em;color:#fff;text-transform:uppercase}
  .fl-statebar span{display:block}
  .fl-statebar span:last-child{color:var(--gold,#d4a72c)}
  .fl-film .fl-statebar{margin:14px 0 4px}
  .fl-screen-cap{display:flex;justify-content:space-between;gap:14px;margin:0 2px 4px;font-size:12px;letter-spacing:.3em;text-transform:uppercase;color:var(--gold,#d4a72c)}
  /* — the premiere band (Tier 2 music-video premieres; registry-driven, NOT films.json) — */
  .fl-premiere{display:flex;gap:22px;align-items:center;border:2px solid rgba(212,167,44,.65);border-radius:16px;background:radial-gradient(620px 210px at 18% 0,rgba(212,167,44,.12),rgba(212,167,44,0) 70%),#050403;box-shadow:0 0 34px rgba(212,167,44,.13),inset 0 0 34px rgba(0,0,0,.8);padding:18px;margin:22px 0 6px}
  .fl-premiere-art{flex:none;width:132px;aspect-ratio:1/1;padding:8px;background:linear-gradient(180deg,#1a1408,#0d0b06);border:1px solid rgba(212,167,44,.55);border-radius:10px;box-shadow:0 14px 34px rgba(0,0,0,.6),0 0 18px rgba(212,167,44,.14),inset 0 1px 0 rgba(255,217,100,.35)}
  .fl-premiere-art img{width:100%;height:100%;object-fit:cover;display:block;border-radius:4px;background:#000}
  .fl-premiere-body{flex:1;min-width:0}
  .fl-premiere-body h3{font-family:'Anton',Impact,Haettenschweiler,'Arial Narrow Bold','Franklin Gothic Condensed',sans-serif;font-weight:400;font-size:clamp(28px,4.4vw,42px);line-height:1.05;margin:8px 0 6px;color:#fff}
  .fl-premiere-body h3 em{color:var(--gold,#d4a72c);font-style:normal}
  .fl-premiere-line{font-size:clamp(14.5px,2.2vw,16.5px);line-height:1.5;margin:0 0 10px;color:#f3ead2}
  .fl-premiere .fl-hero-row{margin-top:12px}
  /* — shelves — */
  .fl-shelfhead{display:flex;align-items:baseline;gap:14px;margin:44px 0 16px;border-bottom:1px solid rgba(212,167,44,.35);padding-bottom:9px;box-shadow:inset 3px 0 0 var(--gold,#d4a72c);padding-left:14px}
  .fl-shelfhead h2{font-family:'Anton',Impact,Haettenschweiler,'Arial Narrow Bold','Franklin Gothic Condensed',sans-serif;font-weight:400;font-size:clamp(30px,5.6vw,46px);line-height:1.04;margin:0;color:#fff}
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
  .fl-sheet .fl-ribbon{position:absolute;display:block;white-space:nowrap;top:35px;right:-38px;transform:rotate(45deg);background:var(--gold,#d4a72c);color:#14100a;font-size:10.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;padding:5px 40px;box-shadow:0 4px 14px rgba(0,0,0,.5);z-index:5;pointer-events:none}
  /* — theater billing, under the sheet — */
  .fl-billing{padding:12px 4px 4px}
  .fl-cardname{font-family:var(--serif,Georgia,serif);font-size:clamp(17px,2.2vw,19px);line-height:1.15;color:#fff;margin-bottom:6px}
  .fl-meta{display:flex;gap:14px;font-size:13px;color:var(--gold,#d4a72c);letter-spacing:.06em}
  .fl-billing .fl-meta{text-transform:uppercase;letter-spacing:.14em;font-size:12px}
  .fl-admit{display:flex;align-items:center;justify-content:center;margin-top:12px;min-height:44px;padding:10px 14px;background:var(--gold,#d4a72c);color:#14100a;font-weight:700;letter-spacing:.12em;text-transform:uppercase;font-size:13.5px;border-radius:999px;box-shadow:0 8px 22px rgba(212,167,44,.3);text-align:center}
  .fl-state{position:absolute;left:10px;top:10px;background:rgba(0,0,0,.78);color:var(--gold,#d4a72c);border:1px solid rgba(212,167,44,.6);border-radius:999px;padding:4px 11px;font-size:12px;letter-spacing:.14em;text-transform:uppercase}
  .fl-billing .fl-state{position:static;display:inline-block;margin:2px 0 8px}
  .fl-progress{font-size:13.5px;opacity:.8;border-top:1px dashed rgba(212,167,44,.35);padding-top:8px;margin:0}
  /* — the Big Three attraction bands (numbered; one-sheet whole at 2:3) — */
  .fl-attraction{display:grid;grid-template-columns:minmax(210px,300px) 1fr;gap:26px;align-items:center;border:2px solid rgba(212,167,44,.65);border-radius:16px;background:radial-gradient(620px 260px at 12% 0,rgba(212,167,44,.12),rgba(212,167,44,0) 70%),#050403;box-shadow:0 0 34px rgba(212,167,44,.13),inset 0 0 34px rgba(0,0,0,.8);padding:20px;margin:0 0 22px}
  .fl-attraction .fl-sheet{max-width:300px}
  .fl-attraction-num{font-family:'Anton',Impact,Haettenschweiler,'Arial Narrow Bold',sans-serif;font-size:clamp(52px,8vw,96px);line-height:1;color:transparent;-webkit-text-stroke:1px rgba(212,167,44,.55)}
  .fl-attraction h3{font-family:'Anton',Impact,Haettenschweiler,'Arial Narrow Bold','Franklin Gothic Condensed',sans-serif;font-weight:400;font-size:clamp(36px,6vw,62px);line-height:1.02;margin:6px 0 8px;color:#fff}
  .fl-attraction h3 em{color:var(--gold,#d4a72c);font-style:normal}
  .fl-attraction-log{max-width:560px;font-size:clamp(15.5px,2.4vw,19px);line-height:1.5;margin:0 0 12px;color:#f3ead2}
  /* — NOW SHOWING jumbo first card — */
  .fl-jumbo{display:grid;grid-template-columns:minmax(210px,300px) 1fr;gap:26px;align-items:center;background:#0d0b06;border:2px solid rgba(212,167,44,.65);border-radius:16px;padding:16px;text-decoration:none;color:inherit;margin:0 0 26px;box-shadow:0 0 0 1px rgba(212,167,44,.25),0 18px 44px rgba(0,0,0,.55)}
  .fl-jumbo h3{font-family:'Anton',Impact,Haettenschweiler,'Arial Narrow Bold','Franklin Gothic Condensed',sans-serif;font-weight:400;font-size:clamp(32px,5.4vw,54px);line-height:1.03;margin:6px 0 8px;color:#fff}
  .fl-jumbo h3 em{color:var(--gold,#d4a72c);font-style:normal}
  .fl-jumbo-log{max-width:560px;font-size:clamp(15.5px,2.4vw,18px);line-height:1.55;margin:0 0 12px;color:#f3ead2}
  .fl-jumbo .fl-admit{display:inline-flex;margin-top:4px;padding:12px 22px}
  /* — SAVE THE 1 statement section — */
  .fl-one{position:relative;border:2px solid rgba(212,167,44,.65);border-radius:18px;overflow:hidden;background:#000;box-shadow:0 0 54px rgba(212,167,44,.2),0 30px 70px rgba(0,0,0,.6);margin:52px 0 6px}
  .fl-one-art{position:relative;max-width:760px;margin:0 auto}
  .fl-one-art img{width:100%;height:auto;display:block}
  .fl-one-scrim{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.25) 0%,rgba(0,0,0,0) 40%,rgba(0,0,0,.88) 100%)}
  .fl-one-mark{position:absolute;top:4px;right:12px;font-family:'Anton',Impact,Haettenschweiler,'Arial Narrow Bold',sans-serif;font-size:clamp(60px,16vw,200px);line-height:1;color:transparent;-webkit-text-stroke:1px rgba(212,167,44,.32);pointer-events:none;user-select:none}
  .fl-one-body{position:relative;padding:clamp(20px,4.5vw,48px)}
  .fl-one-stack{font-family:'Anton',Impact,Haettenschweiler,'Arial Narrow Bold','Franklin Gothic Condensed',sans-serif;font-size:clamp(46px,11vw,108px);line-height:.99;margin:0 0 18px;color:#fff;text-transform:uppercase}
  .fl-one-stack span{display:block}
  .fl-one-stack .gold{color:var(--gold,#d4a72c);text-shadow:0 0 18px rgba(255,217,100,.35),0 0 46px rgba(212,167,44,.25)}
  .fl-one-verse{border-left:3px solid var(--gold,#d4a72c);padding-left:16px;margin:0 0 16px;font-family:var(--serif,Georgia,serif);font-size:clamp(20px,3.4vw,28px);line-height:1.4;color:#f3ead2}
  .fl-one-verse b{color:var(--gold,#d4a72c)}
  .fl-one-copy{max-width:640px;font-size:clamp(15.5px,2.4vw,18px);line-height:1.6;margin:0 0 20px;color:#f3ead2}
  .fl-one-exits{display:flex;flex-wrap:wrap;gap:14px}
  /* — IN PRODUCTION field reports — */
  .fl-field{border-top:1px dashed rgba(212,167,44,.35);padding-top:10px;margin-top:2px}
  .fl-field-line{font-size:15px;letter-spacing:.14em;text-transform:uppercase;color:#fff;margin:0 0 8px}
  .fl-field-line b{color:var(--gold,#d4a72c)}
  .fl-field-bar{height:10px;border:1px solid rgba(212,167,44,.55);border-radius:999px;background:rgba(0,0,0,.6);overflow:hidden}
  .fl-field-fill{height:100%;background:linear-gradient(90deg,#8a6414,var(--gold,#d4a72c),#ffd964)}
  .fl-field-text{font-size:13.5px;line-height:1.55;margin:0;color:#f3ead2}
  .fl-credits{margin:52px auto 0;max-width:760px;text-align:center;border-top:1px solid rgba(212,167,44,.35);padding-top:22px;line-height:1.7;opacity:.92}
  .fl-credits .fl-mark{font-size:13px}
  .fl-credits p{margin:0 0 10px}
  .fl-closing{font-family:'Anton',Impact,Haettenschweiler,'Arial Narrow Bold','Franklin Gothic Condensed',sans-serif;font-weight:400;font-size:clamp(28px,5vw,44px);color:#fff;line-height:1.16;letter-spacing:.01em}
  /* — film page — */
  .fl-film{max-width:960px;margin:0 auto;padding:22px 18px calc(120px + env(safe-area-inset-bottom,0px));color:var(--ink,#f3ead2)}
  .fl-back{color:var(--gold,#d4a72c);text-decoration:none;letter-spacing:.08em}
  .fl-frame{position:relative;margin:16px 0;background:#000;border:1px solid rgba(212,167,44,.5);border-radius:14px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.6),0 0 0 1px rgba(212,167,44,.18)}
  .fl-frame video{width:100%;aspect-ratio:16/9;display:block;background:#000}
  .fl-disc{position:absolute;inset:0;margin:auto;width:96px;height:96px;border-radius:50%;border:2px solid var(--gold,#d4a72c);background:rgba(0,0,0,.55);color:var(--gold,#d4a72c);font-size:13px;letter-spacing:.12em;cursor:pointer}
  .fl-frame.playing .fl-disc{display:none}
  .fl-film h1{font-family:'Anton',Impact,Haettenschweiler,'Arial Narrow Bold','Franklin Gothic Condensed',sans-serif;font-weight:400;color:#fff;font-size:clamp(36px,6.4vw,58px);line-height:1.03;margin:10px 0 8px}
  .fl-logline{font-family:var(--serif,Georgia,serif);font-size:clamp(22px,4vw,30px);line-height:1.35;color:#fff;border-left:3px solid var(--gold,#d4a72c);padding-left:16px;margin:20px 0}
  .fl-artband{margin:20px 0}
  .fl-artband img{width:100%;aspect-ratio:3/2;object-fit:cover;display:block;border:1px solid rgba(212,167,44,.55);border-radius:12px;box-shadow:0 14px 34px rgba(0,0,0,.6),0 0 18px rgba(212,167,44,.14)}
  .fl-preview{margin:18px 0;border:2px solid rgba(212,167,44,.65);border-radius:14px;background:#050403;padding:16px}
  .fl-preview-btn{display:inline-flex;align-items:center;gap:10px;background:var(--gold,#d4a72c);color:#14100a;font-weight:700;letter-spacing:.12em;text-transform:uppercase;font-size:14px;padding:14px 24px;border:none;border-radius:999px;cursor:pointer;box-shadow:0 10px 30px rgba(212,167,44,.35)}
  .fl-preview video{width:100%;aspect-ratio:16/9;display:block;background:#000;border-radius:10px;margin-top:14px}
  .fl-preview-note{font-size:13px;letter-spacing:.1em;text-transform:uppercase;color:var(--gold,#d4a72c);margin:10px 0 0}
  .fl-feature{margin:18px 0;border:2px solid rgba(212,167,44,.65);border-radius:14px;background:#050403;padding:16px}
  .fl-feature-btn{display:inline-flex;align-items:center;gap:10px;background:var(--gold,#d4a72c);color:#14100a;font-weight:700;letter-spacing:.12em;text-transform:uppercase;font-size:15px;padding:16px 28px;border:none;border-radius:999px;cursor:pointer;box-shadow:0 10px 30px rgba(212,167,44,.35)}
  .fl-feature video{width:100%;aspect-ratio:16/9;display:block;background:#000;border-radius:10px;margin-top:14px}
  .fl-feature-note{font-size:13px;letter-spacing:.1em;text-transform:uppercase;color:var(--gold,#d4a72c);margin:10px 0 0}
  .fl-navcards{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:30px}
  .fl-navcard{display:flex;gap:12px;align-items:center;background:#0d0b06;border:1px solid rgba(212,167,44,.45);border-radius:12px;padding:10px;text-decoration:none;color:inherit}
  .fl-navcard.next{flex-direction:row-reverse;text-align:right}
  .fl-navthumb{flex:none;width:52px;aspect-ratio:2/3;background:#000;border:1px solid rgba(212,167,44,.55);border-radius:6px;overflow:hidden}
  .fl-navthumb img{width:100%;height:100%;object-fit:contain;display:block}
  .fl-navcard small{display:block;color:var(--gold,#d4a72c);letter-spacing:.18em;font-size:11px;text-transform:uppercase;margin-bottom:4px}
  .fl-navcard b{font-family:var(--serif,Georgia,serif);color:#fff;font-size:15px;line-height:1.2}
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
    .fl-hero-body{min-height:min(68vh,560px)}
    .fl-attraction{grid-template-columns:1fr;gap:16px;padding:14px}
    .fl-attraction .fl-sheet{max-width:250px}
    .fl-jumbo{grid-template-columns:1fr;gap:16px;padding:12px}
    .fl-jumbo .fl-sheet{max-width:250px}
    .fl-one-art img{width:100%;height:auto}
    .fl-navcards{grid-template-columns:1fr}
    .fl-grid{grid-template-columns:repeat(2,1fr);gap:14px}
    .fl-grid.flagship{grid-template-columns:1fr;gap:20px}
    .fl-card{padding:8px}
    .fl-sheet{padding:6px}
    .fl-card.flagship .fl-sheet{padding:8px}
    .fl-billing{padding:9px 2px 2px}
    .fl-cardname{font-size:15px}
    .fl-admit{font-size:12px;padding:10px 8px;white-space:normal}
    .fl-sheet .fl-ribbon{top:35px;right:-40px}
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
    ${f.scripture ? `<div class="fl-hero-mark" aria-hidden="true">${esc(f.scripture.toUpperCase())}</div>` : ''}
    <div class="fl-hero-scrim" aria-hidden="true"></div>
    <div class="fl-hero-body">
      <div class="fl-eyebrow">01 · 16:3 Faith Presents ·<b> The Featured Screening</b></div>
      <h2>${esc(name)}${rest ? ` —<em> ${esc(rest)}</em>` : ''}</h2>
      <p class="fl-hero-log">${esc(f.logline)}</p>
      <div class="fl-hero-meta"><span>${esc(f.scripture)}</span>${f.runtime ? `<span>${esc(f.runtime.label)}</span>` : ''}<span>A 16:3 Faith Film</span></div>
      <div class="fl-hero-row">
        ${playable
          ? `<a class="fl-cta" href="#/films/${esc(f.slug)}">▶ Watch the Film</a>`
          : `<a class="fl-cta ghost" href="#/films/${esc(f.slug)}">About This Film →</a>`}
      </div>
      ${playable ? '' : `<div class="fl-statebar" role="note"><span>THE FILM IS COMPLETE.</span><span>AWAITING ITS PREMIERE.</span></div>`}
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
      ${playable ? '<span class="fl-admit">▶ ADMIT — WATCH NOW</span>' : `${stateBadge(f)}${slate ? fieldReportHtml(f) : (f.progress ? `<p class="fl-progress">${esc(f.progress)}</p>` : '')}`}
    </div>`;
  if (f.state === 'playable' || f.state === 'coming') {
    return `<a class="fl-card${f.shelf === 'flagship' ? ' flagship' : ''}${slate ? ' slate' : ''}" href="#/films/${esc(f.slug)}">${inner}</a>`;
  }
  return `<article class="fl-card${f.shelf === 'flagship' ? ' flagship' : ''}${slate ? ' slate' : ''}" aria-label="${esc(f.title)} — ${esc(f.progress || 'in production')}">${inner}</article>`;
}
function stateBarHtml() {
  return `<div class="fl-statebar" role="note"><span>THE FILM IS COMPLETE.</span><span>AWAITING ITS PREMIERE.</span></div>`;
}
/* The Big Three attractions 02 + 03 (01 is the hero). The one-sheet stays
   whole at 2:3 inside the lit frame — never cropped, never stretched. */
function attractionHtml(f, n) {
  const name = f.title.split(' — ')[0];
  const rest = f.title.includes(' — ') ? f.title.split(' — ').slice(1).join(' — ') : '';
  return `<article class="fl-attraction" aria-label="Attraction ${n} — ${esc(f.title)}">
    <div class="fl-sheet">${posterHtml(f)}</div>
    <div>
      <div class="fl-attraction-num" aria-hidden="true">${n}</div>
      <div class="fl-eyebrow">16:3 Faith Presents ·<b> Attraction ${n}</b></div>
      <h3>${esc(name)}${rest ? ` —<em> ${esc(rest)}</em>` : ''}</h3>
      <p class="fl-attraction-log">${esc(f.logline)}</p>
      <div class="fl-hero-meta"><span>${esc(f.scripture)}</span>${f.runtime ? `<span>${esc(f.runtime.label)}</span>` : ''}<span>A 16:3 Faith Film</span></div>
      <div class="fl-hero-row">
        ${stateBadge(f) ? '' : ''}
        <a class="fl-cta ghost" href="#/films/${esc(f.slug)}">About This Film →</a>
      </div>
    </div>
  </article>`;
}
/* NOW SHOWING jumbo first card — the wall's "start here". */
function jumboHtml(f) {
  const name = f.title.split(' — ')[0];
  const rest = f.title.includes(' — ') ? f.title.split(' — ').slice(1).join(' — ') : '';
  return `<a class="fl-jumbo" href="#/films/${esc(f.slug)}" aria-label="Start here — ${esc(f.title)}">
    <div class="fl-sheet">${posterHtml(f)}</div>
    <div>
      <div class="fl-eyebrow">Now Showing ·<b> Start Here</b></div>
      <h3>${esc(name)}${rest ? ` —<em> ${esc(rest)}</em>` : ''}</h3>
      <p class="fl-jumbo-log">${esc(f.logline)}</p>
      <div class="fl-hero-meta"><span>${esc(f.scripture)}</span>${f.runtime ? `<span>${esc(f.runtime.label)}</span>` : ''}</div>
      <span class="fl-admit">▶ ADMIT — WATCH NOW</span>
    </div>
  </a>`;
}
/* SAVE THE 1 — the statement section. Founder-review copy (see MANIFEST). */
const ONE_ART = 'https://storage.googleapis.com/faith-films/assets/img/films/save-the-1-key-art.webp';
function oneHtml() {
  return `<section class="fl-one" aria-label="Save the 1">
    <div class="fl-one-art">
      <img src="${ONE_ART}" alt="A shepherd with a gold lantern descending rocky ground at night toward one lost sheep, the flock held safe in stone folds behind him" loading="lazy" width="1080" height="2160">
      <div class="fl-one-scrim" aria-hidden="true"></div>
      <div class="fl-one-mark" aria-hidden="true">LUKE 15</div>
    </div>
    <div class="fl-one-body">
      <h2 class="fl-one-stack"><span>WE ARE HERE</span><span>TO SAVE</span><span class="gold">THE 1.</span></h2>
      <p class="fl-one-verse">“I say unto you, that likewise<b> joy shall be in heaven over one sinner that repenteth</b>, more than over ninety and nine just persons, which need no repentance.”<b> — LUKE 15:7 (KJV)</b></p>
      <p class="fl-one-copy">Ninety-nine safe in the fold is not the win. The win is the one still out there — the one everybody else walked past. Every film in this house is a search party. Every story is us going back out the door.</p>
      <div class="fl-one-exits">
        <a class="fl-cta" href="#/people">MEET THE PEOPLE</a>
        <a class="fl-cta ghost" href="#/records">HEAR THE MUSIC</a>
      </div>
    </div>
  </section>`;
}
/* IN PRODUCTION field report — numbers derived from the record's own
   progress string ("Filming — 41 of 125 scenes banked; …"). Scene
   completion ONLY; a record whose numbers do not parse falls back to
   its progress text, word for word. */
function fieldReportHtml(f) {
  if (!f.progress) return '';
  const m = String(f.progress).match(/(\d+)\s+of\s+(\d+)\s+scenes/i);
  if (m) {
    const done = parseInt(m[1], 10), total = parseInt(m[2], 10);
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return `<div class="fl-field">
      <p class="fl-field-line"><b>${done} OF ${total} SCENES</b> · ${pct}%</p>
      <div class="fl-field-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}" aria-label="${esc(f.title)} — ${done} of ${total} scenes complete, ${pct} percent"><div class="fl-field-fill" style="width:${pct}%"></div></div>
      <span class="fl-progress">${esc(f.progress)}</span>
    </div>`;
  }
  return `<div class="fl-field"><p class="fl-field-text">${esc(f.progress)}</p></div>`;
}
/* Scene paintings bank (assets/img/people/) — film-specific matches only.
   'pentecost' stays banked: no single film owns it. */
const SCENE_ART = {
  'jesus': 'scene-jesus-resurrection.webp',
  'adam': null,
  'eve': null,
  'david': 'scene-david-goliath.webp',
  'john-the-baptist': 'scene-john-jordan.webp',
  'moses': 'scene-moses-red-sea.webp',
  'abraham': 'scene-abraham-stars.webp',
  'joseph': 'scene-joseph-brothers.webp',
  'daniel': 'scene-daniel-lions.webp',
  'mary': 'scene-mary-annunciation.webp',
  'ruth': 'scene-ruth-fields.webp',
  'esther': 'scene-esther-king.webp',
  'peter': 'scene-peter-water.webp',
  'paul': 'scene-paul-damascus.webp',
  'mary-magdalene': 'scene-jesus-cross.webp',
};
function sceneArtHtml(f) {
  const art = SCENE_ART[f.slug];
  if (!art) return '';
  return `<figure class="fl-artband"><img src="https://storage.googleapis.com/faith-films/assets/img/people/${art}" alt="Scene painting — ${esc(f.title)}" loading="lazy" width="1600" height="1067"></figure>`;
}
/* Preview eligibility — filled ONLY from preview-reconciliation.json.
   Reconciliation result on the current catalog: EMPTY. All 15 hosted
   previews in films.json belong to the 15 playable features (whose pages
   carry the full film); no unstreamable film has a verified hosted
   preview URL (Jesus/Adam/Eve: preview null, no bucket object verified;
   Mary Magdalene: a local preview master exists on disk but no hosted
   URL is verified, and no URL is ever constructed). An entry lands here
   only as { seconds: <confirmed media duration> } beside a non-null
   preview URL on that film's own record. */
const PREVIEW_VERIFIED = {
  jesus: { seconds: 90 },
  adam: { seconds: 90 },
  eve: { seconds: 90 },
  'mary-magdalene': { seconds: 90 },
};
function previewSecondsLabel(sec) {
  const s = Math.max(0, Math.round(sec || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
function previewHtml(f) {
  const v = PREVIEW_VERIFIED[f.slug];
  if (!v || f.state === 'playable' || !f.preview) return '';
  return `<div class="fl-preview" data-preview>
    <div class="fl-eyebrow">16:3 Faith Films ·<b> Preview</b></div>
    <p class="fl-preview-note">A preview — not the full screening.</p>
    <button class="fl-preview-btn" type="button" data-preview-btn aria-label="Watch the preview of ${esc(f.title)}">▶ WATCH THE PREVIEW · ${previewSecondsLabel(v.seconds)}</button>
    <video controls preload="none" hidden ${f.poster ? `poster="${esc(f.poster)}"` : ''} aria-label="${esc(f.title)} — preview">
      <source src="${esc(f.preview)}" type="video/mp4">
      ${f.captions ? `<track kind="captions" src="${esc(f.captions)}" srclang="en" label="English">` : ''}
    </video>
    <p class="fl-preview-note" data-preview-fallback hidden>The preview could not load — the rest of this page still stands.</p>
  </div>`;
}
/* Feature eligibility — the full-film door (feature-streaming packet).
   An entry lands here ONLY as { seconds: <ffprobe-measured duration> }
   beside a non-null `feature` URL on that film's own record, and only
   after the bucket object at that URL has been verified (the freight
   manifest is the evidence — the same discipline as PREVIEW_VERIFIED).
   The four entries are armed on the masters ffprobe-verified on disk
   2026-12-21 (jesus 2310.106s · adam 2369.216s · eve 2267.210s ·
   mary-magdalene 2335.210s, each the complete scored feature). The
   landing-day gate re-verifies every bucket object (HEAD 200 + exact
   Content-Length + metadata MD5 against the manifest) before the
   commit — an entry whose object does not verify comes out. */
const FEATURE_VERIFIED = {
  jesus: { seconds: 2310 },
  adam: { seconds: 2369 },
  eve: { seconds: 2267 },
  'mary-magdalene': { seconds: 2335 },
};
function featureHtml(f) {
  const v = FEATURE_VERIFIED[f.slug];
  if (!v || f.state === 'playable' || !f.feature) return '';
  return `<div class="fl-feature" data-feature>
    <div class="fl-eyebrow">16:3 Faith Films ·<b> The Full Film</b></div>
    <p class="fl-feature-note">The complete film — the whole story, free.</p>
    <button class="fl-feature-btn" type="button" data-feature-btn aria-label="Watch the full film of ${esc(f.title)}">▶ WATCH THE FULL FILM · ${previewSecondsLabel(v.seconds)}</button>
    <video controls preload="none" hidden ${f.poster ? `poster="${esc(f.poster)}"` : ''} aria-label="${esc(f.title)} — the full film">
      <source src="${esc(f.feature)}" type="video/mp4">
      ${f.captions ? `<track kind="captions" src="${esc(f.captions)}" srclang="en" label="English">` : ''}
    </video>
    <p class="fl-feature-note" data-feature-fallback hidden>The film could not load — the rest of this page still stands.</p>
  </div>`;
}
function creditsHtml() {
  /* Closing statement — approved replacement text (ChatGPT theater
     verdict 2026-12-17, Q5). Brand stack: Jesus → Pastor Jeremy
     "Chico" Mills → 16:3 Faith. */
  return `<footer class="fl-credits">
    <div class="fl-mark">16:3 Faith Films</div>
    <p class="fl-closing"><b>WE MAKE FILMS FOR THE GLORY OF JESUS CHRIST.</b></p>
    <p>For the broken. For the forgotten. For the one who still needs to know that God has not given up on them.</p>
    <p><b>16:3 Faith</b><br>Founded and led by<b> Pastor Jeremy “Chico” Mills</b>.</p>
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
    cover: 'https://storage.googleapis.com/faith-films/assets/img/label/war-with-these-strings-cover.webp',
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
      <div class="fl-eyebrow">16:3 Faith Records ·<b> Music Video Premiere</b></div>
      <h3>${esc(p.trackTitle)}</h3>
      <p class="fl-premiere-line"><b>${esc(p.artist)}</b> — from the album<b> ${esc(p.albumTitle)}</b>. The violin played like it means war — now it goes to war on screen.</p>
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
     each film renders exactly once on the hub — keyed on the film's slug.
     The Big Three are numbered attractions: 01 = the hero (featured
     screening), 02 + 03 = the remaining flagship bands. The Gideon
     premiere band renders OUTSIDE the numbered sequence. */
  const shown = new Set(hero ? [hero.slug] : []);
  const bigBands = flagship.filter((f) => !shown.has(f.slug));
  bigBands.forEach((f) => shown.add(f.slug));
  const feats = features.filter((f) => !shown.has(f.slug));
  feats.forEach((f) => shown.add(f.slug));
  const slateFilms = slate.filter((f) => !shown.has(f.slug));
  /* NOW SHOWING count — derived at render from distinct publicly playable
     FULL films (state playable + a stream). Previews, music-video
     premieres and unavailable features never count. Never hard-coded. */
  const playableCount = (catalog?.films || []).filter((f) => f.state === 'playable' && f.stream).length;
  const jumbo = feats[0] || null;
  const wall = jumbo ? feats.slice(1) : feats;
  rootEl.innerHTML = `<div class="fl-wrap">
    <header class="fl-marquee">
      <div class="fl-bulbs" aria-hidden="true"></div>
      <div class="fl-mark">16:3 Faith</div>
      <h1 class="fl-title">16:3 FAITH<em> FILMS</em></h1>
      <p class="fl-tag">STORIES FOR THE GLORY OF GOD.</p>
      <p class="fl-marquee-one"><span>WE LEAVE THE 99.</span><span>WE GO GET THE 1.</span></p>
      <div class="fl-bulbs" aria-hidden="true"></div>
    </header>
    <section aria-label="The Big Three">
      <div class="fl-shelfhead"><h2>THE BIG THREE</h2><span>Three flagship films from 16:3 Faith.</span></div>
      ${heroHtml(hero)}
      ${bigBands.map((f, i) => attractionHtml(f, `0${i + 2}`)).join('')}
    </section>
    ${PREMIERES.map(premiereHtml).join('')}
    <section aria-label="Now showing">
      <div class="fl-shelfhead"><h2>NOW SHOWING</h2><span>${playableCount} FILMS. ALL FREE. ALL OURS.</span></div>
      ${jumbo ? jumboHtml(jumbo) : ''}
      <div class="fl-grid">${wall.map(cardHtml).join('')}</div>
    </section>
    ${oneHtml()}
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
  const feat = featureHtml(f);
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
    <div class="fl-frame"><div class="fl-poster fl-litframe" style="aspect-ratio:2/3">${posterHtml(f)}${feat ? '' : stateBadge(f)}</div></div>
    ${feat}${f.state === 'coming' && !feat ? stateBarHtml() : ''}
    ${previewHtml(f)}
    ${!feat && f.progress ? `<p class="fl-progress">${esc(f.progress)}</p>` : ''}`}
    ${sceneArtHtml(f)}
    <p class="fl-logline">${esc(f.logline)}</p>
    ${f.peopleSlug ? `<p><a class="fl-back" href="#/people/${esc(f.peopleSlug)}">Meet ${esc(f.title.split(' — ')[0])} in the People hall →</a></p>` : ''}
    <nav class="fl-navcards" aria-label="More films">
      <a class="fl-navcard prev" href="#/films/${esc(prev.slug)}"><span class="fl-navthumb">${posterHtml(prev)}</span><span><small>← Previous Film</small><b>${esc(prev.title)}</b></span></a>
      <a class="fl-navcard next" href="#/films/${esc(next.slug)}"><span class="fl-navthumb">${posterHtml(next)}</span><span><small>Next Film →</small><b>${esc(next.title)}</b></span></a>
    </nav>
    ${creditsHtml()}
  </div>`;
  const pv = rootEl.querySelector('[data-preview]');
  if (pv) {
    const pbtn = pv.querySelector('[data-preview-btn]');
    const pvideo = pv.querySelector('video');
    const pfallback = pv.querySelector('[data-preview-fallback]');
    pbtn.addEventListener('click', () => {
      /* Music yields: every other media element on the page pauses. */
      document.querySelectorAll('audio,video').forEach((m) => { if (m !== pvideo) { try { m.pause(); } catch {} } });
      pvideo.hidden = false;
      pbtn.hidden = true;
      const played = pvideo.play();
      if (played && played.catch) played.catch(() => { pfallback.hidden = false; });
    });
    pvideo.addEventListener('error', () => { pfallback.hidden = false; }, true);
  }
  const fv = rootEl.querySelector('[data-feature]');
  if (fv) {
    const fbtn = fv.querySelector('[data-feature-btn]');
    const fvideo = fv.querySelector('video');
    const ffallback = fv.querySelector('[data-feature-fallback]');
    fbtn.addEventListener('click', () => {
      /* Music yields: every other media element on the page pauses. */
      document.querySelectorAll('audio,video').forEach((m) => { if (m !== fvideo) { try { m.pause(); } catch {} } });
      fvideo.hidden = false;
      fbtn.hidden = true;
      const played = fvideo.play();
      if (played && played.catch) played.catch(() => { ffallback.hidden = false; });
    });
    fvideo.addEventListener('error', () => { ffallback.hidden = false; }, true);
  }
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
/* SPA SPEED P6 (2026-12-23): paint before data. render() used to await
   the films.json fetch before painting anything, so a Films tap sat on
   the previous hub for the whole round trip. Now the hub frame — the
   marquee, which is data-free — paints in the same tick as the tap,
   and the catalog fill replaces it when films.json lands (the pattern
   pray and community already use). A fill only ever paints into the
   view it was started for: navigate() hands every hub its own
   container inside #hub-root, so a late fill after a hub switch lands
   in a detached node and can never appear over the hub the visitor is
   on; the rootEl guard below is the second lock. Film deep links hold
   the frame until the catalog resolves their slug — the page paints
   whole, never half. A failed fetch resolves to the empty catalog,
   exactly the pre-cure failure shape. */
let catalogPromise = null;
function loadCatalog() {
  if (catalog) return Promise.resolve(catalog);
  if (!catalogPromise) {
    catalogPromise = fetch(DATA_URL)
      .then((r) => r.json())
      .then((j) => { catalog = j; return catalog; })
      .catch(() => { catalog = { films: [] }; return catalog; });
  }
  return catalogPromise;
}

function paintFrame(root) {
  root.innerHTML = `<div class="fl-wrap">
    <header class="fl-marquee">
      <div class="fl-bulbs" aria-hidden="true"></div>
      <div class="fl-mark">16:3 Faith</div>
      <h1 class="fl-title">16:3 FAITH<em> FILMS</em></h1>
      <p class="fl-tag">STORIES FOR THE GLORY OF GOD.</p>
      <p class="fl-marquee-one"><span>WE LEAVE THE 99.</span><span>WE GO GET THE 1.</span></p>
      <div class="fl-bulbs" aria-hidden="true"></div>
    </header>
    <p class="fl-loading" role="status">The house lights are dimming — the films are loading…</p>
  </div>`;
}

function paint() {
  const m = window.location.hash.match(/^#\/films\/([a-z0-9-]+)/);
  const f = m ? bySlug(m[1]) : null;
  if (f) renderFilm(f); else renderHub();
}

export function render(root) {
  ensureStyle();
  rootEl = root;
  if (catalog) { paint(); return; }
  paintFrame(root);
  loadCatalog().then(() => { if (rootEl === root) paint(); });
}
