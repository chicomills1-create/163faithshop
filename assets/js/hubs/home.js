/* HOME-HERO AMENDMENT 2026-12-22 (home-hero packet, founder order
   2026-12-22 14:06 MST, mirroring the kairobot.ai homepage Jeremy
   screenshotted the same hour): the house hero is RETIRED. The top of
   Home is now the LABEL hero — four label artists side by side
   (Gideon Vale · Rebekah Acheampong · Miriam Shiloh · Titus Oyelaran) as
   one composed strip, a low caption in the Kairo position (label name
   + a "New:" line, NOT a headline across faces), and the WHOLE hero
   is one link to #/records. Below it, the door grid carries the six
   remaining doors — FILMS · READ · PRAY · COMMUNITY · PEOPLE ·
   ASK FAITH — as image cards with a small label at bottom-left
   (Kairo's card form; the number chips and blurbs retire). THE LABEL
   door leaves the grid (promoted to the hero); the GIVE and SHOP
   grid cards retire with this layout (their hubs and routes are
   untouched — Give stays in the shell's HUB_ORDER; Shop stays CUT
   for v1). ASK FAITH has no hub route (the shell router's whitelist
   carries no 'ask'); its card drives the shell's own Faith Answers
   strip in index.html — scroll + focus #fa-input. Everything below
   the grid is UNCHANGED: Today's Word, the showcase row, the
   counters, Meet the Pastor. The hero composites are built from the
   bucket-verified label portraits (build-hero.py in the packet);
   slot 4 is Titus Oyelaran, standing in a true portrait generated
   2026-12-22 for this hero (PORTRAIT-ADDENDUM.md in the packet) —
   his data portrait was his album cover, which carries burned-in
   name text. The "New:" title is DERIVED, never hand-picked: the
   records hub's own newReleaseCards() ordering (ALBUM_RELEASE_META
   siteReleasedAt, newest first, ALBUMS order breaking ties) puts
   "Every Instrument in the House" (Titus Oyelaran, 2026-12-20,
   first of the five families tied that day) at the head of the
   label's own New row. If the label's newest changes, the landing
   seat re-derives and updates the two caption strings + aria-label
   in render() — the derivation recipe is in the packet. */
/* KAIRO-FORM REBUILD 2026-12-15 (home-kairo-form packet): the homepage
   takes the Kairo form — ONE big cinematic stage box on top, then a grid
   of door boxes below it (founder direction 2026-12-15, matching the
   label hub's grid rebuild of 2026-12-14). The rotating slider is
   retired: slide 1 (the house hero) becomes the static stage with its
   copy byte-verbatim; the data legs that fed slides 2–5 now feed ONLY
   the showcase row, mounted per-leg below the door grid. Folded in:
   the home-side hunks of the first-load cure (home-first-load-cure/
   CURE.md — Door H + the home half of Door I): Cure 2 (door grid never
   reveal-gated; armReveals fail-open sweep), Cure 3 (no autoplay at
   injection, no transforms on video layers), Cure 4+6 (one shared
   devotional fetch; per-leg showcase mounting), Cure 7a+7b+7c (the
   LOOP_HUBS mechanism; the Films door runs the dedicated loop-films
   loop cut from the featured film's own preview). The films door is
   keyed `films` (#/films) — the retired `watch` key appears nowhere.
   Base: home-reorder/home.js (tile-loops lineage, 567 lines) — a
   PRE-films-swap lineage copy; RE-PIN.md lists every anchor the
   landing seat must verify against live bytes, fail-closed. */

/* HOME — the visual hub selector (SPEC §3.0). A cinematic featured
   SLIDER ("THE MOVEMENT" — ChatGPT art direction, founder visual ruling
   2026-11-19; dynamic rotation added by AMP-UP Phase 2A, 2026-11-22,
   consult chatcmpl-EnBxxtenrx110NE7NnQxbVxRNfdpg), a cinematic SHOWCASE
   row under the hero (founder, 2026-11-22: "make each one of these cards
   cinematic cards… they are all moving?" — showcase row only; working
   cards stay still), seven full-bleed PHOTO tile doors, Today's Word,
   live counters (count-up under the motion system), and the Meet the
   Pastor piece at selector level (row MTP).
   The flat gold-gradient + glyph-icon tiles are DELETED by that ruling.
   Tile photography is AI-generated presentation imagery (founder: "clean
   pics, AI pics"), EXCEPT Shop, which carries the REAL Printful product
   photo — real product only, per the shop law.
   SLIDER + SHOWCASE data law: every slide/card is built from real
   carried data (devotionals.json, listen-index.json artist art,
   community feed.json testimonies, watch.json's own featured picks).
   A data leg that fails drops its slide/card — nothing is fabricated
   to fill the rotation. Slide 1 (the house hero) is painted statically
   so first paint never waits on data.
   MOTION law (consult ranking): crossfades > entrance reveals >
   count-up counters > Ken Burns (sparing). CSS transform/opacity only;
   prefers-reduced-motion kills autoplay, Ken Burns, reveals and
   count-up in both CSS and JS.
   Today's Word (ledger row HTW): the card below is fed by the SAME
   data file the READ hub uses — assets/data/read/devotionals.json — with
   READ's own selection (latest entry published as of today; no dedicated
   daily-word API exists, the word rides the devotional data). One data
   source, no second copy to drift. If the data cannot load, the section
   says so and points at the Read hub — nothing is fabricated. */
/* HOME-HERO AMENDMENT: the Shop tile (and its Printful product-photo
   const) retires with the six-door grid — Shop is CUT for v1 and
   carries no card. The shop hub itself is untouched. */
const TILES = [
  { hub: 'films',     name: 'FILMS',     label: 'Every film here was made by this house', film: 'https://storage.googleapis.com/faith-films/assets/video/loop-films.mp4', poster: 'https://storage.googleapis.com/faith-films/assets/video/loop-films-poster.webp', img: 'https://storage.googleapis.com/faith-films/assets/video/loop-films-poster.webp', alt: 'Jesus praying in Gethsemane at night — a 16:3 Faith film' },
  { hub: 'read',      name: 'BIBLE ROOM', label: 'Read and search the King James Bible', film: 'https://storage.googleapis.com/faith-films/assets/video/loop-read.mp4', img: 'https://storage.googleapis.com/faith-films/assets/img/home/tile-read.webp',     alt: 'A young woman with long braids reading an open book in warm window light' },
  { hub: 'devotionals', name: 'DAILY DEVOTIONAL', label: 'Read or listen to a new reflection each day',              film: 'https://storage.googleapis.com/faith-films/assets/video/tile-pray-loop.mp4', img: 'https://storage.googleapis.com/faith-films/assets/img/home/tile-pray.webp',      alt: 'A young man in a black hoodie praying by a window, hands open in golden light' },
  { hub: 'community', name: 'COMMUNITY', label: 'Feed, testimonies & members',  film: 'https://storage.googleapis.com/faith-films/assets/video/loop-community.mp4', img: 'https://storage.googleapis.com/faith-films/assets/img/home/tile-community.webp', alt: 'Friends laughing together around a shared table of food' },
  { hub: 'people',    name: 'PEOPLE',    label: 'The Hall of Faith — their stories, words & films', film: 'https://storage.googleapis.com/faith-films/assets/video/tile-people-loop.mp4', img: 'https://storage.googleapis.com/faith-films/assets/img/people/tree-of-life.webp', alt: 'The Tree of Life — a great golden tree with a river of light winding from its roots' },
  { ask: true,        name: 'ASK FAITH', label: 'Find Scripture, devotionals, and ministry resources', img: 'https://storage.googleapis.com/faith-films/assets/img/people/scene-thaddaeus-question.webp', alt: 'Thaddaeus asks his question at the table and the Lord answers — the upper room by candlelight' },
];
/* MINISTRY DOORS (CONSULT-2, 2026-12-31): the Ministry surface's five
   primary doors are EXPLICIT — ruled set and order: Bible, Daily
   Devotional, Community, Hall of Faith, Films. They are no longer
   derived from TILES: the founder's #38 reframe replaced the front
   'pray' tile with the Devotional tile, and a derived set would have
   silently swapped doors on this surface. The Prayer Room is NOT a
   primary door here (founder ruling via Chat, CONSULT-2 Q1): the
   prayer wall stays alive at #/pray, reached from Community's own
   prominent Prayer Room entrances and the shell's legacy links.
   Door art/films are the estate's own tile assets, unchanged. */
const MINISTRY_DOORS = [
  { goto: 'read',             name: 'BIBLE',           label: 'Read and search the King James Bible', film: 'https://storage.googleapis.com/faith-films/assets/video/loop-read.mp4', img: 'https://storage.googleapis.com/faith-films/assets/img/home/tile-read.webp',     alt: 'A young woman with long braids reading an open book in warm window light' },
  { goto: 'read/devotionals', name: 'DAILY DEVOTIONAL', label: 'Read or listen to a new reflection each day', film: 'https://storage.googleapis.com/faith-films/assets/video/tile-pray-loop.mp4', img: 'https://storage.googleapis.com/faith-films/assets/img/home/tile-pray.webp',      alt: 'A young man in a black hoodie praying by a window, hands open in golden light' },
  { goto: 'community',        name: 'COMMUNITY',       label: 'Feed, testimonies & members',  film: 'https://storage.googleapis.com/faith-films/assets/video/loop-community.mp4', img: 'https://storage.googleapis.com/faith-films/assets/img/home/tile-community.webp', alt: 'Friends laughing together around a shared table of food' },
  { goto: 'people',           name: 'HALL OF FAITH',   label: 'The Hall of Faith — their stories, words & films', film: 'https://storage.googleapis.com/faith-films/assets/video/tile-people-loop.mp4', img: 'https://storage.googleapis.com/faith-films/assets/img/people/tree-of-life.webp', alt: 'The Tree of Life — a great golden tree with a river of light winding from its roots' },
  { goto: 'films',            name: 'FILMS',           label: 'Every film here was made by this house', film: 'https://storage.googleapis.com/faith-films/assets/video/loop-films.mp4', poster: 'https://storage.googleapis.com/faith-films/assets/video/loop-films-poster.webp', img: 'https://storage.googleapis.com/faith-films/assets/video/loop-films-poster.webp', alt: 'Jesus praying in Gethsemane at night — a 16:3 Faith film' },
];
/* Counters — ONE SOURCE for every surface in the house (SPEC §2 D4): the
   live pulse, GET /api/community/pulse on the production API (members /
   testimonies / prayerRequests / prayersLifted), with the baked fallback
   assets/data/pray/counters.json — the SAME fallback file the PRAY hub
   reads, refreshed 2026-11-19 from two agreeing live reads (126 · 50 ·
   84 · 21). This strip used to hardcode the 2026-11-18 census values;
   when the pulse moved (prayersLifted 19 → 21) the literal did not, and
   the home strip disagreed with the Prayer Room on the 2026-11-19
   preview walk. No counter literal lives in this file anymore: the
   strip paints a loading glyph and fills from the one source, the same
   lazy-fill discipline as Today's Word below. */
const API = 'https://faith-hub-api-railway-production.up.railway.app';
/* CURE 4(a)/6 (first-load cure): ONE shared devotional fetch for both
   consumers (Today's Word + the showcase word leg), run through
   fetchJSON's 6s timeout discipline. The base fetched this 266 KB file
   twice per load, and Today's Word's own fetch had no timeout at all.
   (fetchJSON is a hoisted function declaration — safe to call here.) */
const devoPromise = fetchJSON('assets/data/read/devotionals.json').catch(() => null);
const COUNTER_LABELS = [
  ['members', 'Members'],
  ['testimonies', 'Testimonies'],
  ['requests', 'Prayer requests'],
  ['lifted', 'Prayers lifted'],
];

const REDUCED = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

async function fetchJSON(url, timeoutMs = 6000) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const r = await fetch(url, { signal: ctl.signal });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return await r.json();
  } finally { clearTimeout(t); }
}

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const excerpt = (s, n) => { const t = String(s ?? '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t; };

/* Count-up (motion system): display-only — the value painted is always
   the source value; the animation just walks the digits to it. Reduced
   motion (or a non-number) paints instantly. */
function countUp(el, to) {
  if (!el) return;
  if (REDUCED || !Number.isFinite(to)) { el.textContent = String(to); return; }
  const t0 = performance.now(), dur = 900;
  const step = (t) => {
    if (!el.isConnected) return;
    const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
    el.textContent = String(Math.round(to * e));
    if (p < 1) requestAnimationFrame(step); else el.textContent = String(to);
  };
  requestAnimationFrame(step);
}

/* Fill the counters strip from the one source: live pulse first, the
   shared baked counters file second (its values carry their own
   provenance in the file). If neither answers, the strip keeps its
   loading glyphs and the note points at the hubs that carry the
   totals — an unloaded counter never renders as a number it does
   not know, and never as 0. */
async function fillCounters(box, note) {
  const paint = (c, source) => {
    if (!box.isConnected) return;
    /* BLINK CURE (2026-11-22): the strip's structure is already on
       the page from first paint — update the value nodes in place
       (count-up included) instead of rebuilding the box when the
       totals land. The rebuild remains only as the fallback if the
       painted structure is ever not the expected one. */
    const bs = box.querySelectorAll('.counter b');
    if (bs.length === COUNTER_LABELS.length) {
      COUNTER_LABELS.forEach(([k], i) => { bs[i].dataset.count = c[k]; countUp(bs[i], Number(c[k])); });
    } else {
      box.innerHTML = COUNTER_LABELS.map(([k, label]) => `<div class="counter"><b data-count="${c[k]}">0</b><span>${label}</span></div>`).join('');
      box.querySelectorAll('[data-count]').forEach((el) => countUp(el, Number(el.dataset.count)));
    }
    if (note) note.textContent = `Totals · one source: ${source}`;
  };
  try {
    const p = await fetchJSON(`${API}/api/community/pulse`);
    const c = { members: p.members, testimonies: p.testimonies, requests: p.prayerRequests, lifted: p.prayersLifted };
    if (!Object.values(c).every((n) => Number.isFinite(n))) throw new Error('unexpected pulse payload');
    paint(c, 'live production API · GET /api/community/pulse');
  } catch {
    try {
      const d = await fetchJSON('assets/data/pray/counters.json');
      const c = { members: d.members, testimonies: d.testimonies, requests: d.requests, lifted: d.lifted };
      if (!Object.values(c).every((n) => Number.isFinite(n))) throw new Error('unexpected counters payload');
      paint(c, `snapshot ${d.asOf} (production API unreachable from this network)`);
    } catch {
      if (note && note.isConnected) note.textContent = 'The house totals live in the Prayer Room and The Sanctuary — one tap away.';
    }
  }
}

const HW_STYLE = `<style>
/* SITE-WIDE AI INTENSITY (2026-11-23, consult chatcmpl-EnXUONbVHMo4IMZGg0P2PVyM96dHg):
   Today's Word opens as a pictured world — dedicated dawn-Bible art as the
   card's side (NEW art; word-slide.webp already rides the slider + Read's
   film poster, and the no-repeat law bars a third use). The pastor card's
   TEXT side carries a faint cinematic crowd backdrop under a heavy dark
   wash — atmosphere around the REAL photo, never over it. */
.hw-card{margin-top:38px;border:1px solid var(--line);border-radius:20px;background:linear-gradient(160deg,#141105,#0a0a0a 55%);padding:0;overflow:hidden;display:grid;grid-template-columns:1fr}
.hw-art{width:100%;height:190px;object-fit:cover;display:block}
.hw-main{padding:24px 28px 26px}
@media(min-width:861px){.hw-card{grid-template-columns:38% 1fr}.hw-art{height:100%;min-height:280px}}
section.pastor{box-shadow:0 0 0 1px rgba(212,175,55,.12),0 18px 50px rgba(0,0,0,.55)}
.pastor .pastor-body{background:linear-gradient(100deg,rgba(10,9,5,.93),rgba(10,9,5,.86) 60%,rgba(10,9,5,.78)),url('https://storage.googleapis.com/faith-films/assets/video/concert-crowd-poster.webp') center 30%/cover no-repeat}
/* CROWD FILM SWAP 2026-11-25 (Living-Site census Wave 2, zero-gen): the
   pastor card's text side now carries the crowd FILM itself playing
   under the same heavy dark wash — the poster above remains the
   reduced-motion / no-video face. The REAL photo is untouched. */
.pastor .pastor-body{position:relative;overflow:hidden}
.pastor .pastor-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 30%;z-index:0}
.pastor .pastor-wash{position:absolute;inset:0;background:linear-gradient(100deg,rgba(10,9,5,.88),rgba(10,9,5,.66) 55%,rgba(10,9,5,.36));z-index:1}
/* WASH CURE 2026-11-25: the .93/.86/.78 wash buried the crowd film at ~15% strength —
   pixel walks saw only the light sweep, never the crowd. Text side stays dark for
   legibility; the open side drops to .36 so the film reads as MOTION. */
.pastor .pastor-body>:not(.pastor-bg):not(.pastor-wash){position:relative;z-index:2}
.hw-meta{font-size:12px;color:var(--mute);letter-spacing:.06em}
.hw-title{margin-top:8px}
.hw-quote{border-left:2px solid var(--gold);padding:6px 0 6px 16px;font-family:var(--serif);font-style:italic;font-size:18px;line-height:1.6;margin-top:14px}
.hw-note{color:var(--mute);line-height:1.6;font-size:15px}
.hw-intro{color:var(--bone);font-size:16px;line-height:1.65;margin-top:14px}
.hw-btn{margin-top:18px;background:transparent;border:1px solid var(--gold);color:var(--gold-hi);border-radius:999px;padding:9px 18px;font-size:13.5px;cursor:pointer}
.hw-btn:hover{background:rgba(212,175,55,.08)}
.counters-note{color:var(--mute);font-size:12.5px;line-height:1.5;margin-top:10px}
/* ---------- PHASE 2A: SLIDER + SHOWCASE + MOTION SYSTEM (home scope) ----
   Transform/opacity only. The slider reuses the .hero frame dimensions;
   slides crossfade (consult rank #1), active-slide type slides in,
   showcase art drifts with a slow Ken Burns (rank #4, sparing, slower
   than the slider per consult (c)). Reduced motion: everything static. */
/* KAIRO-FORM STAGE (2026-12-15): one big cinematic box. The band
   geometry follows the label grid packet's stage discipline — 1/1 on
   phone (the square stage), 4/3 in the tablet band, 16/9 on desktop —
   over a reserved dark ground (#070707) so the type renders even if
   the art fails (the W-FALL discipline). Gold edge-glow on the panel,
   per the label packet's new-age register. */
/* HOME-HERO LANDING — founder typography ruling 2026-12-22 14:23 MST
   (packet PORTRAIT-ADDENDUM): the hero caption/wordmark consumes the
   site's locked ANTON display token — the same stack and self-hosted
   woff2 the label hub carries — scoped to the hero, which holds the
   caption. No separate hero font. */
@font-face{font-family:'Anton';src:url('assets/fonts/anton-400-latin-v1.woff2') format('woff2');font-weight:400;font-style:normal;font-display:swap}
.kf-hero{--anton:'Anton',Impact,Haettenschweiler,'Arial Narrow Bold','Franklin Gothic Condensed',sans-serif}
.kf-hero{position:relative;display:block;text-decoration:none;color:var(--bone);border:1px solid rgba(212,175,55,.35);border-radius:20px;overflow:hidden;background:#070707;aspect-ratio:4/3;box-shadow:0 0 42px rgba(212,175,55,.14),0 24px 60px rgba(0,0,0,.55)}
@media(min-width:641px){.kf-hero{aspect-ratio:16/9}}
/* HOME-HERO AMENDMENT: the low caption (Kairo position — bottom-left,
   over the shade, never across a face). The label name rides the
   serif in bone with the mark + RECORDS in gold; the New line is
   small gold beneath it. */
.kf-cap{position:absolute;left:0;bottom:0;z-index:3;padding:18px 20px 20px;display:block}
.kf-cap-name{display:flex;align-items:center;gap:10px;font-family:var(--anton);font-size:clamp(21px,3.4vw,34px);letter-spacing:.04em;color:var(--bone);text-shadow:0 2px 18px rgba(0,0,0,.85)}
.kf-cap-name .gold{color:var(--gold);text-shadow:0 0 22px rgba(212,175,55,.5)}
.kf-cap-new{display:block;margin-top:5px;font-family:var(--anton);font-size:13.5px;letter-spacing:.02em;color:var(--gold-hi);text-shadow:0 1px 10px rgba(0,0,0,.9)}
.kf-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 38%;animation:hkenburns 16s ease-in-out infinite alternate}
/* The hero loop — a real cinematic video layer over the still photo
   (the photo is first paint + the reduced-motion face). The video
   fades in when it can play; JS starts it after first paint and the
   stage observer pauses it off-screen (CURE 3a: no autoplay at
   injection). CURE 3(c): no transform animation on ANY video layer —
   the still beneath carries the Ken Burns drift. */
.kf-vid{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .9s ease;pointer-events:none}
.kf-vid.on{opacity:1}
.showcard-vid{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
@keyframes hkenburns{from{transform:scale(1)}to{transform:scale(1.07)}}
.kf-shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,5,5,.42),rgba(5,5,5,0) 32%,rgba(5,5,5,0) 42%,rgba(5,5,5,.92))}
/* The breathing gold glow behind the stage type (label packet §7
   register) — a radial gold light rising from bottom-left; it dies
   under prefers-reduced-motion (see the reduce block below). */
.kf-glow{position:absolute;inset:0;background:radial-gradient(ellipse 62% 52% at 22% 88%,rgba(212,175,55,.30),rgba(212,175,55,0) 62%);animation:kfglow 7s ease-in-out infinite alternate;pointer-events:none}
@keyframes kfglow{from{opacity:.72}to{opacity:1}}
.kf-type{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;padding:20px 22px 24px}
@media(min-width:861px){.kf-type{padding:26px 30px 30px}}
.kf-in{animation:hslidein .8s ease both}
@keyframes hslidein{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
.kf-head{font-family:var(--serif);font-size:clamp(38px,8.6vw,76px);line-height:1.05;text-shadow:0 2px 24px rgba(0,0,0,.65);margin-top:8px}
.kf-head .gold{color:var(--gold);text-shadow:0 0 26px rgba(212,175,55,.45)}
.kf-line{margin-top:10px;font-size:15.5px;color:var(--bone);line-height:1.5;max-width:34em}
/* Vertical side label at the stage's right edge — the label packet's
   numbering device, carried to the house door (01 / THE HOUSE). */
.kf-side{position:absolute;top:50%;right:14px;transform:translateY(-50%);writing-mode:vertical-rl;font-size:10.5px;letter-spacing:.34em;color:var(--gold-hi);text-transform:uppercase;opacity:.85;z-index:2}
@media(max-width:640px){.kf-side{display:none}}
/* ---------- THE DOOR GRID (Kairo form, 2026-12-15) ----------
   Big boxes, 2 across on phone, 3 across on desktop — fewer doors
   than Kairo's home means the boxes stay generous. Door name HUGE at
   the bottom over a shade, number chip top-left, the door's own
   loop/poster visual as the face. Lit gold edges + a gold-halo hover
   (the label packet's register). The grid is NEVER reveal-gated
   (CURE 2): the doors are the page's core content and paint with
   the DOM. */
.kf-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:12px;margin-top:14px}
@media(min-width:861px){.kf-grid{grid-template-columns:repeat(3,1fr);gap:14px}}
.kf-door{position:relative;aspect-ratio:4/3;border:1px solid rgba(212,175,55,.28);border-radius:18px;overflow:hidden;background:#000;color:var(--bone);text-align:left;padding:0;cursor:pointer;transition:box-shadow .3s ease}
@media(min-width:861px){.kf-door{aspect-ratio:16/10}}
.kf-door:hover{box-shadow:0 0 28px rgba(212,175,55,.28),0 18px 40px rgba(0,0,0,.5)}
.kf-door-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.kf-door-vid{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.kf-door-shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,5,5,.16),rgba(5,5,5,0) 38%,rgba(5,5,5,.92))}
.kf-door-num{position:absolute;top:12px;left:12px;font-size:10px;letter-spacing:.26em;color:var(--gold-hi);background:rgba(5,5,5,.55);border:1px solid rgba(212,175,55,.4);border-radius:999px;padding:4px 9px;text-transform:uppercase}
/* HOME-HERO AMENDMENT: Kairo card form — a small label at bottom-left
   (gold mark + name), no number chip, no blurb. The blurb text lives
   on in each door's aria-label. */
.kf-door-name{position:absolute;left:0;right:0;bottom:0;padding:12px 14px}
.kf-door-name h3{display:flex;align-items:center;gap:8px;font-family:var(--serif);font-size:clamp(15px,2vw,20px);line-height:1.12;letter-spacing:.06em;text-transform:uppercase;text-shadow:0 2px 14px rgba(0,0,0,.8)}
.kf-door-mark{color:var(--gold);font-size:.82em;text-shadow:0 0 14px rgba(212,175,55,.55)}
.showcase{margin-top:26px}
.showcase-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px}
.showcase-row{display:flex;gap:12px;overflow-x:auto;padding:14px 2px 8px;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch}
@media(min-width:861px){.showcase-row{display:grid;grid-template-columns:repeat(4,1fr);overflow:visible}}
.showcard{position:relative;flex:0 0 72%;scroll-snap-align:start;height:300px;border:1px solid rgba(212,175,55,.35);border-radius:18px;overflow:hidden;background:#000;color:var(--bone);text-align:left;padding:0;cursor:pointer}
@media(min-width:861px){.showcard{flex:none;height:340px}}
.showcard-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;animation:hkenburns 22s ease-in-out infinite alternate}
.showcard-shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,5,5,.18),rgba(5,5,5,0) 40%,rgba(5,5,5,.92))}
.showcard-type{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:flex-end;padding:16px}
.showcard-chip{align-self:flex-start;font-size:10px;letter-spacing:.26em;color:#050505;background:var(--gold);border-radius:999px;padding:4px 9px;text-transform:uppercase;font-weight:700}
.showcard-title{font-family:var(--serif);font-size:21px;line-height:1.2;margin-top:10px;text-shadow:0 2px 14px rgba(0,0,0,.7)}
.showcard-sub{font-size:13px;color:var(--bone);line-height:1.45;margin-top:5px;opacity:.92}
/* 390 CURE (2026-11-30, ticket-4 Leg G): at phone width two WHOLE showcase cards stand in the row — no card is cut at the frame's edge — and the row's own scrollbar never shows. Cards 3-4 stay one swipe away (snap unchanged). */
@media(max-width:560px){.showcard{flex:0 0 calc(50% - 6px)}.showcase-row{scrollbar-width:none}.showcase-row::-webkit-scrollbar{display:none}}
.motion .reveal{opacity:0;transform:translateY(14px);transition:opacity .7s ease,transform .7s ease}
.motion .reveal.in{opacity:1;transform:none}
@media (prefers-reduced-motion: reduce){
  .kf-img,.showcard-img{animation:none}
  .kf-in{animation:none}
  .kf-glow{animation:none}
  .motion .reveal{opacity:1;transform:none;transition:none}
}
/* ---------- HOME ATMOSPHERE (2026-11-24, founder order) ----------
   The Home face sat on flat black — on a wide screen the flanks were
   dead space ("the dead space is just so blah"). A fixed haze of
   the house's own crowd art — the sanctuary crowd under gold
   stage light (concert-crowd-poster, the same art the Listen
   pilot breathes). Home is the front door, so it carries the
   master treatment at the top of the system's weight band
   now breathes behind the Home face (the hub's single view): painted as the first node of the
   view, so it leaves with the view and never reaches the hub's other
   rooms. A haze you feel, not a picture you look at: heavy blur +
   darkness at low opacity, radial-masked to nothing across the center
   content column and at every edge. pointer-events none, aria-hidden
   in the markup, fixed + inset 0 inside an overflow-hidden shell, so
   it can never add a pixel of scroll. The drift is barely perceptible
   and dies under prefers-reduced-motion; phones get a fainter, still
   layer (their dead space is minimal). Same system as the Listen
   pilot (.lsn-atmo), geared to this hub's own art. */
.hm-atmo{position:fixed;inset:0;z-index:-1;overflow:hidden;pointer-events:none;background:#050505}
.hm-atmo::before{content:"";position:absolute;inset:-48px;background:url('https://storage.googleapis.com/faith-films/assets/video/concert-crowd-poster.webp') center 38%/cover no-repeat;opacity:.18;filter:blur(9px) brightness(.5) saturate(.85);-webkit-mask-image:radial-gradient(ellipse 78% 68% at 50% 42%,transparent 34%,rgba(0,0,0,.85) 56%,rgba(0,0,0,.45) 80%,transparent 97%);mask-image:radial-gradient(ellipse 78% 68% at 50% 42%,transparent 34%,rgba(0,0,0,.85) 56%,rgba(0,0,0,.45) 80%,transparent 97%);animation:hmAtmoDrift 90s ease-in-out infinite alternate}
@keyframes hmAtmoDrift{from{transform:scale(1.03) translate3d(0,0,0)}to{transform:scale(1.09) translate3d(-1.2%,1%,0)}}
@media(max-width:768px){.hm-atmo::before{opacity:.08;animation:none}}
@media(prefers-reduced-motion:reduce){.hm-atmo::before{animation:none}}
.kf-season{margin-top:38px;display:flex;gap:18px;align-items:center;border:1px solid rgba(212,175,55,.4);border-radius:20px;background:linear-gradient(120deg,#141105,#0a0a0a 60%);padding:16px 18px;text-decoration:none;color:var(--bone);transition:box-shadow .3s ease}
.kf-season:hover{box-shadow:0 0 28px rgba(212,175,55,.28),0 18px 40px rgba(0,0,0,.5)}
.kf-season-img{width:84px;height:84px;object-fit:cover;border-radius:14px;border:1px solid rgba(212,175,55,.35);flex:none}
.kf-season-body{display:flex;flex-direction:column;gap:3px}
.kf-season-kicker{font-size:10px;letter-spacing:.26em;color:var(--gold-hi);text-transform:uppercase}
.kf-season-name{font-family:var(--serif);font-size:clamp(19px,2.6vw,26px);letter-spacing:.05em;text-transform:uppercase;line-height:1.12}
.kf-season-line{opacity:.85}
.kf-season-open{color:var(--gold);font-weight:600}

/* Matched two-door home; gold Faith identity, original four-human artist portrait.
   A poster/montage is the honest fallback until the commissioned performance film lands. */
.heritage-pair{display:grid;gap:16px}
.heritage-door{position:relative;isolation:isolate;border:1px solid rgba(212,175,55,.42);border-radius:20px;overflow:hidden;background:#090704;aspect-ratio:16/9;min-height:200px;box-shadow:0 20px 65px rgba(0,0,0,.5),0 0 24px rgba(212,175,55,.14)}
@media(min-width:850px){.heritage-door{aspect-ratio:16/9}}
.heritage-link{position:absolute;inset:0;display:block;text-decoration:none;color:#fff;overflow:hidden}
.heritage-link:focus-visible,.heritage-pause:focus-visible{outline:3px solid #fff;outline-offset:-5px}
.heritage-scene,.heritage-end,.heritage-cover{position:absolute;inset:0}
.heritage-scene{overflow:hidden;background:#090704;opacity:1;transition:opacity .9s ease}
.heritage-cover{width:100%;height:100%;object-fit:cover;object-position:center 30%;animation:heritage-drift 32s ease-in-out infinite}
.heritage-door[data-four="true"] .heritage-cover{object-fit:contain;object-position:center}
.heritage-cover[data-extra]{opacity:0;animation:heritage-shot 32s linear infinite}
.heritage-video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}\n.heritage-door[data-four=\"true\"] .heritage-video{object-fit:contain}\n.heritage-shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.12),transparent 32%,rgba(0,0,0,.82))}
.heritage-caption{position:absolute;left:clamp(16px,3vw,38px);right:20px;bottom:clamp(16px,3vw,38px);display:flex;align-items:end;justify-content:space-between;gap:14px;text-shadow:0 2px 16px #000}
.heritage-caption strong{display:block;font-family:var(--serif);font-size:clamp(24px,4.4vw,48px);font-weight:700;line-height:1.05;letter-spacing:-.025em}
.heritage-caption small{display:block;font-size:clamp(12px,1.7vw,16px);margin-top:6px;color:#f2e6ca;line-height:1.4}
.heritage-arrow{display:grid;place-items:center;flex:none;border:1px solid #d4af3780;border-radius:50%;width:44px;height:44px;font-size:24px;background:#090704b8;color:var(--gold-hi)}
.heritage-end{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:15px 42px;gap:12px;color:#fff;background:radial-gradient(ellipse at 50% 44%,rgba(212,175,55,.22),transparent 68%),#090704;opacity:0;transition:opacity .9s ease;pointer-events:none}
.heritage-brand-logo{display:block;max-width:min(30%,112px);max-height:112px;object-fit:contain;filter:drop-shadow(0 4px 22px rgba(212,175,55,.32))}\n.heritage-mark{font-family:var(--serif);font-size:clamp(18px,3vw,31px);letter-spacing:.14em;font-weight:bold;color:var(--gold-hi)}
.heritage-end strong{font-family:var(--serif);font-size:clamp(24px,4.5vw,48px);line-height:1.04;font-weight:700}
.heritage-end small{color:var(--gold-hi);font-size:clamp(13px,2vw,19px)}
.heritage-end-eyebrow{font-size:clamp(11px,1.6vw,14px);letter-spacing:.28em;font-weight:600;color:var(--gold-hi)}
.heritage-end-action{border:1px solid #d4af3780;border-radius:999px;padding:8px 18px;font-size:clamp(13px,1.8vw,16px);color:var(--gold-hi);background:#090704b8}
.heritage-pause{position:absolute;z-index:2;top:12px;right:12px;width:44px;height:44px;border:1px solid #d4af3780;background:#090704b8;color:#fff;border-radius:50%;font-size:17px;display:grid;place-items:center;cursor:pointer}
.heritage-door[data-paused="true"] *{animation-play-state:paused!important}
.heritage-door[data-phase=brand] .heritage-scene{opacity:0}\n.heritage-door[data-phase=brand] .heritage-end{opacity:1;transition-delay:.7s}\n@keyframes heritage-scene{0%,75%{opacity:1}78.125%,96.875%{opacity:0}100%{opacity:1}}
@keyframes heritage-end{0%,75%{opacity:0}78.125%,96.875%{opacity:1}100%{opacity:0}}
@keyframes heritage-drift{0%{transform:scale(1)}78.125%,100%{transform:scale(1.045)}}
@keyframes heritage-shot{0%{opacity:0}3%,18.5%{opacity:1}21.875%,100%{opacity:0}}
@media(prefers-reduced-motion:reduce){.heritage-door *{animation:none!important}.heritage-scene{opacity:1}.heritage-end,.heritage-cover[data-extra],.heritage-pause{display:none}}
.ministry-heading{margin:8px 0 22px}.ministry-heading h1{font-family:var(--serif);font-size:clamp(32px,6vw,54px);line-height:1.1;margin:14px 0 8px}.ministry-heading p{color:var(--mute);font-size:16px;line-height:1.6}
.ministry-dir{display:grid;gap:10px;margin-top:26px}
.ministry-dir a{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:15px 18px;border:1px solid rgba(212,175,55,.28);border-radius:14px;color:var(--bone);text-decoration:none;font-family:var(--serif);font-size:17px;letter-spacing:.04em;background:rgba(212,175,55,.04)}
.ministry-dir a:hover{box-shadow:0 0 22px rgba(212,175,55,.22)}
.ministry-dir a span:last-child{color:var(--gold-hi)}
</style>`;

function hwFallback(body) {
  body.innerHTML = `
    <p class="hw-note">Today's devotional lives in the Devotional Room — one tap away.</p>
    <button class="hw-btn" type="button" data-hw-open>Open today's devotional →</button>`;
  body.querySelector('[data-hw-open]').addEventListener('click', () => { location.hash = '#/read/devotionals'; });
}

/* CONSULT-2 (Q2): Today's Word is the daily invitation INTO the
   devotional room. The short introduction is the entry's own first
   sentence — the same entry, the same devotionals.json source and
   the same latest-published selection the Devotional Room itself
   renders (read.js showDevotionals / publishedDev). Nothing is
   written for this block; the text is the devotional's own. */
function hwIntro(e) {
  const p = Array.isArray(e?.body) ? String(e.body[0] || '').trim() : '';
  if (!p) return '';
  const m = p.match(/^.*?[.!?](?=\s|$)/);
  let s = (m ? m[0] : p).trim();
  if (s.length > 200) { s = s.slice(0, 200).replace(/\s+\S*$/, '') + '…'; }
  return s;
}

/* Fill the Today's Word section from the shared devotional data (the same
   file + selection READ's Today's Word door uses). Runs after the face is
   painted so the selector never waits on data (§4 no-lag). */
async function fillTodaysWord(body) {
  try {
    /* CURE 4(a)/6: the shared devoPromise (fetchJSON discipline, 6s
       timeout) replaces this function's old bare fetch, which had no
       timeout and duplicated the showcase leg's download. */
    const d = await devoPromise;
    if (!d) throw new Error('devotional data unavailable');
    const entries = Array.isArray(d.entries) ? d.entries : [];
    const e = entries.filter((x) => x.date <= todayISO()).sort((a, b) => (a.date < b.date ? 1 : -1))[0] || null;
    if (!body.isConnected) return; // visitor already moved on — nothing to fill
    if (!e) { hwFallback(body); return; }
    const dstr = new Date(e.date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    const intro = hwIntro(e);
    body.innerHTML = `
      <p class="hw-meta">${esc(dstr.toUpperCase())}</p>
      <h2 class="hw-title" data-testid="home-word-title">${esc(e.title.toUpperCase())}</h2>
      <p class="hw-meta" style="margin-top:6px">${esc(e.reference)}</p>
      <div class="hw-quote" data-testid="home-word-verse">“${esc(e.verse)}”</div>
      ${intro ? `<p class="hw-intro">${esc(intro)}</p>` : ''}
      <button class="hw-btn" type="button" data-hw-open>Read Today's Devotional →</button>`;
    body.querySelector('[data-hw-open]').addEventListener('click', () => { location.hash = '#/read/devotionals'; });
  } catch {
    if (body.isConnected) hwFallback(body);
  }
}

/* ---------- PHASE 2A: slider + showcase data legs ----------
   Each leg is independent: it returns a built element or null, and a
   null simply never enters the rotation/row. Selections are
   deterministic (daily rotation) so every visitor sees the same
   featured house on a given day. */
const dayIndex = () => Math.floor(Date.now() / 86400000);

function pickWord(devo) {
  const entries = Array.isArray(devo?.entries) ? devo.entries : [];
  return entries.filter((x) => x.date <= todayISO()).sort((a, b) => (a.date < b.date ? 1 : -1))[0] || null;
}
/* ONE-RULER CURE (2026-11-23, PLAYABLE-COUNT-ADJUDICATION): the one
   visitor ruler is ROWS THAT PLAY — playableRows + morePlayable.
   The pool field a.playable (unique recordings) renders nowhere as
   a playable count. Same helper as hubs/listen.js. */
const rowsPlayable = (a) => (a.playableRows || 0) + (a.morePlayable || 0);
function pickArtists(listen) {
  const eligible = (listen?.artists || []).filter((a) => a.art && rowsPlayable(a) > 0);
  if (!eligible.length) return [null, null];
  const i = dayIndex() % eligible.length;
  return [eligible[i], eligible[(i + 1) % eligible.length]];
}
function pickTestimonies(feed) {
  const ts = (feed?.posts || []).filter((p) => p.type === 'testimony')
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  const member = ts.filter((p) => !/^(official_|system_)/.test(p.authorId || ''));
  return [member[0] || ts[0] || null, member[1] || null];
}
/* Films leg data (post-swap): the Films hub's own catalog,
   assets/data/films.json — { films: [{ slug, title, logline, poster,
   state, shelf }] }. The card pick is the featured screening (the
   first flagship with a poster — the Jesus feature), falling back to
   the first playable film with a poster. The retired watch.json
   heroId/featuredIds mechanism is gone with the Watch hub. */
function pickFilm(data) {
  const films = Array.isArray(data?.films) ? data.films : [];
  return films.find((f) => f.shelf === 'flagship' && f.poster)
      || films.find((f) => f.state === 'playable' && f.poster)
      || null;
}

/* Loops that actually exist in assets/video/ (CURE 7a). A hub not in
   this set gets a poster-still card (the pick's own art) — never a
   guessed loop URL. 'films' joined the set when the dedicated Films
   loop was cut (CURE 7c: loop-films.mp4 — Jesus praying in
   Gethsemane, from the featured film's own preview — plus its poster).
   'watch' left the set with the retired Watch hub: nothing on this
   page points at loop-watch anymore. */
const LOOP_HUBS = new Set(['films', 'listen', 'read', 'community']);

/* CP-E2 observer, factored out (CURE 4(b)) + CURE 3(b): showcase loops
   carry preload="none" and no autoplay — the observer loads, then
   plays, only while the card is on screen. */
function armCardVideos(scope) {
  if (REDUCED || typeof IntersectionObserver !== 'function') return;
  const vio = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target.querySelector('video.showcard-vid'); if (!v) return;
    if (e.isIntersecting) { if (v.readyState === 0) v.load(); v.play().catch(() => {}); } else v.pause();
  }), { threshold: 0.2 });
  scope.querySelectorAll('.showcard').forEach((c) => vio.observe(c));
}

/* Door loops follow the same discipline as the showcase (CURE 3
   extended to the grid): preload="none", observer-loaded, playing
   only while the door box is on screen. A door whose loop file is
   missing keeps its poster still — the <img> under the video is the
   face, and a failed video never blanks the box. */
function armDoorVideos(scope) {
  if (REDUCED || typeof IntersectionObserver !== 'function') return;
  const vio = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target.querySelector('video.kf-door-vid'); if (!v) return;
    if (e.isIntersecting) { if (v.readyState === 0) v.load(); v.play().catch(() => {}); } else v.pause();
  }), { threshold: 0.2 });
  scope.querySelectorAll('.kf-door').forEach((c) => vio.observe(c));
}

/* HOME-HERO AMENDMENT: armHeroVideo retired with the house hero's
   video layer — the label hero is a still composition (the kf-img
   Ken Burns drift is its only motion, and it dies under
   prefers-reduced-motion with the rest of the motion system). */

/* Build the showcase row from the carried data — PER-LEG MOUNTING
   (CURE 4(b)): the base awaited one Promise.all of ~530 KB of JSON
   before building anything; now each card depends on exactly ONE leg
   and mounts on arrival, in the standing card order (film → artist →
   testimony → word), and the row appears as soon as two cards have
   landed. The picks are the base's own (daily rotation, real carried
   data; a failed leg drops its card — nothing is fabricated). The
   slider offsets are gone with the slider: each card takes its leg's
   primary pick. */
async function fillShowcase(showBox) {
  if (!showBox) return;
  const cards = { film: null, artist: null, testimony: null, word: null };
  const mount = () => {
    if (!showBox.isConnected) return;
    const row = ['film', 'artist', 'testimony', 'word'].map((k) => cards[k]).filter(Boolean);
    if (row.length < 2) return;
    showBox.innerHTML = `
      <div class="showcase-head"><p class="kicker">Showcase</p><p class="hw-meta">Living cards — every one a door</p></div>
      <div class="showcase-row">${row.join('')}</div>`;
    showBox.hidden = false;
    showBox.querySelectorAll('[data-showhub]').forEach((el) => el.addEventListener('click', () => { location.hash = `#/${el.dataset.showhub}`; }));
    armCardVideos(showBox);
  };
  /* CP-E2 + CURE 7a: the showcase face is the hub's cinematic LOOP
     when the hub has one (LOOP_HUBS) — the chip/title/sub still name
     the real pick, and the pick's own posters/covers live untouched
     inside its hub. A hub with no loop gets the pick's own art as a
     still — never a guessed loop URL. CURE 3(b): preload="none", no
     autoplay; armCardVideos drives play on intersection. */
  const card = ({ chip, title, sub, hub, img }) => `
    <button class="showcard gold-frame" type="button" data-showhub="${hub}" aria-label="${esc(chip)}: ${esc(title)}">
      ${LOOP_HUBS.has(hub)
        ? `<img class="showcard-img" src="https://storage.googleapis.com/faith-films/assets/video/loop-${hub}-poster.webp" alt="" aria-hidden="true" loading="lazy">
      ${REDUCED ? '' : `<video class="showcard-vid" muted loop playsinline preload="none" poster="https://storage.googleapis.com/faith-films/assets/video/loop-${hub}-poster.webp" aria-hidden="true"><source src="https://storage.googleapis.com/faith-films/assets/video/loop-${hub}.mp4" type="video/mp4"></video>`}`
        : `<img class="showcard-img" src="${esc(img || '')}" alt="" aria-hidden="true" loading="lazy">`}
      <span class="glow-sweep" aria-hidden="true"></span>
      <span class="showcard-shade"></span>
      <span class="showcard-type">
        <span class="showcard-chip">${esc(chip)}</span>
        <span class="showcard-title">${esc(title)}</span>
        ${sub ? `<span class="showcard-sub">${esc(sub)}</span>` : ''}
      </span>
    </button>`;
  devoPromise.then((devo) => {
    const w = pickWord(devo);
    if (w) cards.word = card({ chip: 'Read', title: w.title, sub: `${w.reference} (KJV)`, hub: 'read', img: 'https://storage.googleapis.com/faith-films/assets/img/home/tile-read.webp' });
    mount();
  });
  fetchJSON('assets/data/listen-index.json').catch(() => null).then((listen) => {
    const [a1] = pickArtists(listen);
    if (a1) cards.artist = card({ chip: 'Listen', title: a1.name, sub: `${a1.releases} releases · ${rowsPlayable(a1)} playable`, hub: 'listen', img: a1.art });
    mount();
  });
  fetchJSON('assets/data/community/feed.json').catch(() => null).then((feed) => {
    const [t1] = pickTestimonies(feed);
    if (t1) cards.testimony = card({ chip: 'Community', title: t1.authorName || 'From the wall', sub: excerpt(t1.body, 90), hub: 'community', img: 'https://storage.googleapis.com/faith-films/assets/img/home/tile-community.webp' });
    mount();
  });
  fetchJSON('assets/data/films.json').catch(() => null).then((data) => {
    const f = pickFilm(data);
    if (f) cards.film = card({ chip: 'Films', title: f.title, sub: excerpt(f.logline, 90), hub: 'films', img: f.poster });
    mount();
  });
}

/* Entrance reveals (motion system): sections rise in once, as they
   enter the viewport. Under reduced motion the CSS keeps everything
   visible and this observer is never armed. */
function armReveals(root) {
  if (REDUCED || typeof IntersectionObserver !== 'function') return;
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.1 });
  root.querySelectorAll('.reveal').forEach((el) => io.observe(el));
  /* FAIL-OPEN (CURE 2): a reveal that has not fired within 1.2s is
     shown anyway — content must never depend on an observer callback
     arriving. */
  setTimeout(() => {
    root.querySelectorAll('.reveal:not(.in)').forEach((el) => el.classList.add('in'));
  }, 1200);
}

/* SEASONAL CARD — 163 FAITH CHRISTMAS (Director's Christmas Eve ask
   2026-12-24, founder's Nov 19 holiday order behind it: the holiday
   surface lives through the holidays and comes down Jan 2).
   SELF-EXPIRING: the card renders only while the visitor's
   America/Phoenix date is on or before 2027-01-02; after that it
   renders nothing and no removal landing is needed. A code cleanup
   files for later. The card is an anchor in the hero's own form —
   the hash router carries it to the EP's page, no new wiring. */
function seasonalChristmasCard() {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Phoenix', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
  const got = {};
  for (const p of parts) got[p.type] = p.value;
  if (`${got.year}-${got.month}-${got.day}` > '2027-01-02') return '';
  return `
    <a class="kf-season reveal" href="#/records/163-faith-christmas" aria-label="163 Faith Christmas — the Christmas EP. Open the EP.">
      <img class="kf-season-img" src="https://storage.googleapis.com/faith-films/assets/img/label/christmas-cover.webp" alt="" loading="lazy" onerror="this.remove()">
      <span class="kf-season-body">
        <span class="kf-season-kicker">✦ 16:3 Faith Records</span>
        <span class="kf-season-name">163 Faith Christmas</span>
        <span class="kf-season-line">The Christmas EP — 7 songs, two takes of each</span>
        <span class="kf-season-open">Open the EP <span aria-hidden="true">→</span></span>
      </span>
    </a>`;
}


/* The two matched home entrances (RULINGS-ALIGNMENT PASS 2026-12-31,
   stamp 2026-12-31-align): the Chat-reviewed design from the two-doors
   packet (CONSULT-RESULT.md governs) on top of the parallel build's
   structural core. The Records card keeps its photographic hero and
   the live "New:" line; the Ministry card carries the bespoke prayer
   still (bucket-freighted, MD5-verified) and the invitation line;
   both end cards carry the ruled words over an eight-second hold.
   Founder explicitly authorized these existing two 25s OpenArt films.
   Restore only the two slots over the aligned design; retain posters,
   ruled copy, routes and the Ministry surface. No new generation.
   Below the pair: the Christmas card
   while its season stands, then Meet the Pastor on the front
   (Chat Q4). The ministry route renders the doors-only surface —
   Today's Word, the house counters, the five doors, the secondary
   directory. No held destination is reopened and no player DOM is
   recreated here. */
const FAITH_ART = 'https://storage.googleapis.com/faith-films/assets/img/home/';
const FAITH_RECORDS_CINEMA = 'https://cdn.openart.ai/openart-ai/production/2026-12/create-video/yc3HEmVGugfM2cdPDGb0/e42596b576d4212128893d6b54a4ebe3-7e6c9065-a7b4-43ca-b26c-60ceaa177270_c2pa_1798693973771_db8e1db5.mp4';
const FAITH_MINISTRY_CINEMA = 'https://cdn.openart.ai/openart-ai/production/2026-12/create-video/yc3HEmVGugfM2cdPDGb0/60543a79ff1fa5e22b9f1251e337c265-42a9151f-18af-4daa-9c74-9abcbac8a1b9_c2pa_1798694033056_4467d9cd.mp4';
function heritageDoor({title, subtitle, href, poster, four=false, images=[], film=null, logo=null, srcset=null, endEyebrow=null, endTitle=null, endLine=null, endSub=null, endAction=null}) {
  return `<article class="heritage-door" data-four="${four}" data-paused="false" data-phase="scene">
    <a class="heritage-link" href="${esc(href)}" aria-label="${esc(title + ' — ' + subtitle)}">
      <span class="heritage-scene" aria-hidden="true">
        ${four ? `<img class="heritage-cover" src="${FAITH_ART}hero-label-phone.webp" srcset="${FAITH_ART}hero-label-phone-1170.webp 1170w, ${FAITH_ART}hero-label-phone.webp 1560w, ${FAITH_ART}hero-label-wide.webp 2560w" sizes="100vw" alt="" fetchpriority="high">` : `<img class="heritage-cover" src="${esc(poster)}"${srcset ? ` srcset="${esc(srcset)}" sizes="100vw"` : ''} alt="" decoding="async">`}
        ${images.map((src,i)=>`<img class="heritage-cover" data-extra src="${esc(src)}" alt="" decoding="async" style="animation-delay:${(i+1)*6}s">`).join('')}
        ${film && !REDUCED ? `<video class="heritage-video" src="${esc(film)}" poster="${esc(poster || FAITH_ART+'hero-label-phone.webp')}" muted playsinline preload="metadata" aria-hidden="true"></video>` : ''}
        <span class="heritage-shade"></span><span class="heritage-caption"><span><strong>${esc(title)}</strong><small>${esc(subtitle)}</small></span><span class="heritage-arrow">→</span></span>
      </span>
      <span class="heritage-end" aria-hidden="true">${logo ? `<img class="heritage-brand-logo" src="${esc(logo)}" alt="" aria-hidden="true">` : `<span class="heritage-mark" aria-label="16:3 Faith"><span>16:3</span> <b>FAITH</b></span>`}${endEyebrow ? `<span class="heritage-end-eyebrow">${esc(endEyebrow)}</span>` : ''}<strong>${esc(endTitle || title)}</strong><small>${esc(endLine || subtitle)}</small>${endSub ? `<small>${esc(endSub)}</small>` : ''}${endAction ? `<span class="heritage-end-action">${esc(endAction)}</span>` : ''}</span>
    </a>
    <button type="button" class="heritage-pause" aria-pressed="false" aria-label="Pause ${esc(title)} cinematic">Ⅱ</button>
  </article>`;
}
function renderTwoDoors(root) {
  root.innerHTML = `${HW_STYLE}<div class="hm-atmo" aria-hidden="true"></div>
    <div class="heritage-pair">
      ${heritageDoor({title:'16:3 FAITH RECORDS', subtitle:'New: Every Instrument in the House', href:'#/records', four:true, film:FAITH_RECORDS_CINEMA, logo:'https://storage.googleapis.com/faith-films/assets/img/label/label-seal.webp', endEyebrow:'16:3 FAITH PRESENTS', endTitle:'16:3 FAITH RECORDS', endLine:'The Sound of Faith Starts Here.', endAction:'Explore Music →'})}
      ${heritageDoor({title:'THE MINISTRY', subtitle:'Come as you are. We saved you a seat.', href:'#/ministry', film:FAITH_MINISTRY_CINEMA, poster:FAITH_ART+'hero-ministry.webp', srcset:FAITH_ART+'hero-ministry-1170.webp 1170w, '+FAITH_ART+'hero-ministry.webp 1560w, '+FAITH_ART+'hero-ministry-wide.webp 2048w', endTitle:'THE MINISTRY', endLine:'We Leave the 99 for the 1.', endSub:'You Could Be the One.', endAction:'Enter the Ministry →'})}
    </div>
${seasonalChristmasCard()}

    <section class="pastor reveal" id="meet-the-pastor">
      <div class="pastor-photo">
        <span class="mono">JM</span>
        <img src="https://storage.googleapis.com/faith-films/assets/img/home/pastor.webp" alt="Pastor Jeremy Mills preaching — microphone in hand, arm raised, wearing a black “It Is FINISHED” 16:3 Faith shirt" loading="lazy" onerror="this.remove()">
      </div>
      <div class="pastor-body" data-hubfilm>
        ${(window.FaithFilm && window.FaithFilm.reduced) ? '' : '<video class="pastor-bg" muted loop playsinline autoplay preload="metadata" poster="https://storage.googleapis.com/faith-films/assets/video/concert-crowd-poster.webp" aria-hidden="true"><source src="https://storage.googleapis.com/faith-films/assets/video/concert-crowd.mp4" type="video/mp4"></video><span class="pastor-wash" aria-hidden="true"></span>'}
        <p class="kicker">Meet the Pastor</p>
        <h2>Pastor Jeremy <span class="g">“Chico” Mills</span></h2>
        <p><b>Founder &amp; Pastor of 16:3 Faith</b> — and a USAF veteran who believes the church should sound like the future and feel like family. No suit, no tie, no distance: just the Word, the music, and a house where everybody can walk in as they are.</p>
        <p>Every hub in this house carries his conviction from Proverbs 16:3 — commit the work, and let God establish it.</p>
        <p class="pastor-sign">— Pastor Jeremy</p>
        <p style="margin-top:16px"><a class="btn-gold" href="#/pastor" style="display:inline-block;text-decoration:none">Discover more about Pastor Jeremy →</a></p>
      </div>
    </section>`;
  const cleanups = [];
  root.querySelectorAll('.heritage-door').forEach(card => {
    const button = card.querySelector('.heritage-pause');
    const film = card.querySelector('video.heritage-video');
    const title = card.querySelector('.heritage-caption strong').textContent;
    let phase = 'scene', paused = false, visible = true;
    let remaining = 25000, startedAt = 0, timer = null;
    const stop = () => {
      if (timer !== null) {
        clearTimeout(timer);
        remaining = Math.max(0, remaining - (Date.now() - startedAt));
        timer = null;
      }
      if (film) film.pause();
    };
    const sync = () => {
      stop();
      if (paused || !visible || document.hidden || REDUCED || !card.isConnected) return;
      if (film && !film.dataset.failed) {
        if (phase === 'scene') {
          film.defaultMuted = true;
          film.muted = true;
          if (film.volume !== 0) film.volume = 0;
          const p = film.play(); if (p && p.catch) p.catch(() => { /* poster remains */ });
        } else {
          film.pause(); try { film.currentTime = 0; } catch {}
        }
      }
      startedAt = Date.now();
      timer = setTimeout(() => {
        timer = null;
        phase = phase === 'scene' ? 'brand' : 'scene';
        remaining = phase === 'scene' ? 25000 : 8000;
        card.dataset.phase = phase;
        sync();
      }, Math.max(1, remaining));
    };
    if (film) film.addEventListener('volumechange', () => {
      film.defaultMuted = true;
      if (!film.muted) film.muted = true;
      if (film.volume !== 0) film.volume = 0;
    });
    if (film) film.addEventListener('error', () => {
      film.dataset.failed = '1';
      film.pause();
      film.removeAttribute('src');
      film.hidden = true;
    });
    button.addEventListener('click', () => {
      paused = !paused;
      card.dataset.paused = String(paused);
      button.setAttribute('aria-pressed', String(paused));
      button.setAttribute('aria-label', (paused ? 'Resume ' : 'Pause ') + title + ' cinematic');
      button.textContent = paused ? '▶' : 'Ⅱ';
      sync();
    });
    const visibility = () => sync();
    document.addEventListener('visibilitychange', visibility);
    const io = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(entries => { visible = entries[0].isIntersecting; sync(); }, {threshold: .05})
      : null;
    if (io) io.observe(card);
    cleanups.push(() => { stop(); document.removeEventListener('visibilitychange', visibility); if (io) io.disconnect(); });
    sync();
  });
  const detach = typeof MutationObserver !== 'undefined'
    ? new MutationObserver(() => {
        if (!root.querySelector('.heritage-pair')) {
          if (root.__heritageCinemaCleanup) root.__heritageCinemaCleanup();
          root.__heritageCinemaCleanup = null;
        }
      })
    : null;
  if (detach) detach.observe(root, {childList:true});
  root.__heritageCinemaCleanup = () => {
    if (detach) detach.disconnect();
    cleanups.forEach(fn => fn());
  };
}

export function render(root, { navigate }) {
  if (root.__heritageCinemaCleanup) { root.__heritageCinemaCleanup(); root.__heritageCinemaCleanup = null; }
  if (root.dataset.hub !== 'ministry') { renderTwoDoors(root); if (window.FaithFilm) window.FaithFilm.wire(root); armReveals(root); return; }
  root.innerHTML = `
    ${HW_STYLE}
    <div class="hm-atmo" aria-hidden="true"></div>
    <div class="${REDUCED ? '' : 'motion'}">
    <header class="ministry-heading">
      <a class="btn-gold" href="#/home" style="display:inline-block;text-decoration:none">← Home</a>
      <h1>The <span class="g">Ministry</span></h1>
      <p>Bible · Daily Devotional · Community · The Hall of Faith · Films — every ministry door of this house, in one place.</p>
    </header>

<section class="hw-card reveal" id="todays-word" data-testid="home-todays-word">
      <img class="hw-art" src="https://storage.googleapis.com/faith-films/assets/img/home/word-card.webp" alt="" aria-hidden="true" loading="lazy">
      <div class="hw-main">
      <p class="kicker">Today's Word</p>
      <div data-hw-body><p class="hw-note">Loading today's word…</p></div>
      </div>
    </section>

    <div class="counters reveal" data-counters>${COUNTER_LABELS.map(([, label]) => `<div class="counter"><b>…</b><span>${label}</span></div>`).join('')}</div>
    <p class="counters-note" data-counters-note>Loading the house totals…</p>

    <div class="kf-grid">
      ${MINISTRY_DOORS.map((t) => `
        <button class="kf-door" type="button" data-goto="${t.goto}"${t.film ? ' data-hubfilm' : ''} aria-label="${esc(t.name)} — ${esc(t.label)}">
          <img class="kf-door-img" src="${esc(t.img)}" alt="${esc(t.alt)}" loading="lazy">
          ${t.film && !REDUCED ? `<video class="kf-door-vid" muted loop playsinline preload="none" poster="${esc(t.poster || t.img)}" aria-hidden="true"><source src="${t.film}" type="video/mp4"></video>` : ''}
          <span class="glow-sweep" aria-hidden="true"></span>
          <span class="kf-door-shade"></span>
          <span class="kf-door-name"><h3><span class="kf-door-mark" aria-hidden="true">✦</span>${t.name}</h3></span>
        </button>`).join('')}
    </div>

    <nav class="ministry-dir reveal" aria-label="More of the house">
      <a href="#/pastor"><span>Meet the Pastor</span><span aria-hidden="true">→</span></a>
      <a href="#/give"><span>Give</span><span aria-hidden="true">→</span></a>
      <a href="#/shop"><span>Shop</span><span aria-hidden="true">→</span></a>
      <a href="#/records"><span>16:3 Faith Records</span><span aria-hidden="true">→</span></a>
    </nav>
    </div>`;
  if (window.FaithFilm) window.FaithFilm.wire(root);
  root.querySelectorAll('[data-hub]').forEach((el) => {
    el.addEventListener('click', () => { location.hash = `#/${el.dataset.hub}`; });
  });
  /* CONSULT-2: the ministry doors carry explicit goto targets (one is a
     two-segment route, #/read/devotionals) — same hash mechanism. */
  root.querySelectorAll('[data-goto]').forEach((el) => {
    el.addEventListener('click', () => { location.hash = `#/${el.dataset.goto}`; });
  });
  armDoorVideos(root);
  /* ASK FAITH: no hub route exists — the card drives the shell's own
     Faith Answers strip (index.html #faith-answers / #fa-input),
     scrolling it into view and putting the visitor's cursor in the
     question box. */
  root.querySelectorAll('[data-ask]').forEach((el) => {
    el.addEventListener('click', () => {
      const inp = document.getElementById('fa-input');
      if (!inp) return;
      inp.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' });
      inp.focus({ preventScroll: true });
    });
  });
  fillTodaysWord(root.querySelector('[data-hw-body]'));
  fillCounters(root.querySelector('[data-counters]'), root.querySelector('[data-counters-note]'));
  armReveals(root);
}
