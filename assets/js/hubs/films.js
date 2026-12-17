/* FILMS — 16:3 Faith Films, the house movie section (DESIGN: watch-our-own/DESIGN.md).
   Every film here was made by this house. One house-owned data file
   (assets/data/films.json) is the whole catalog — no runtime fetch to the
   cinema-hub API, no outside titles, no borrowed-catalog language.
   Shelves (DESIGN §3.2): the Big Three flagship row → the Features shelf
   (all finished films, playable) → In Production (honest coming states,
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
   CTA becomes WATCH THE FILM with no code change. */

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
  .fl-wrap{max-width:1240px;margin:0 auto;padding:26px 18px 64px;color:var(--ink,#f3ead2);background:radial-gradient(1100px 480px at 50% -60px,rgba(212,167,44,.14),rgba(212,167,44,0) 62%)}
  .fl-head{text-align:center;padding:18px 0 20px}
  .fl-mark{font-family:var(--serif,Georgia,serif);font-size:15px;letter-spacing:.42em;color:var(--gold,#d4a72c);text-transform:uppercase}
  .fl-title{font-family:var(--serif,Georgia,serif);font-size:clamp(34px,6vw,54px);margin:10px 0 6px;color:#fff}
  .fl-title em{color:var(--gold,#d4a72c);font-style:normal}
  .fl-tag{opacity:.85;font-size:clamp(15px,2.4vw,18px);margin:0}
  /* — the featured screening — */
  .fl-hero{position:relative;border:2px solid rgba(212,167,44,.65);border-radius:18px;overflow:hidden;background:#000;box-shadow:0 0 0 1px rgba(212,167,44,.22),0 30px 70px rgba(0,0,0,.65);margin:6px 0 10px}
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
  /* — shelves — */
  .fl-shelfhead{display:flex;align-items:baseline;gap:14px;margin:44px 0 16px;border-bottom:1px solid rgba(212,167,44,.35);padding-bottom:9px;box-shadow:inset 3px 0 0 var(--gold,#d4a72c);padding-left:14px}
  .fl-shelfhead h2{font-family:var(--serif,Georgia,serif);font-size:clamp(23px,3.8vw,32px);margin:0;color:#fff}
  .fl-shelfhead span{color:var(--gold,#d4a72c);font-size:13px;letter-spacing:.18em;text-transform:uppercase}
  .fl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:20px}
  .fl-grid.flagship{grid-template-columns:repeat(auto-fit,minmax(320px,1fr))}
  .fl-card{display:block;background:#0d0b06;border:1px solid rgba(212,167,44,.45);border-radius:14px;overflow:hidden;text-decoration:none;color:inherit;transition:transform .25s ease,box-shadow .25s ease,border-color .25s ease}
  a.fl-card:hover,a.fl-card:focus-visible{transform:translateY(-4px);border-color:rgba(212,167,44,.9);box-shadow:0 18px 44px rgba(0,0,0,.6),0 0 0 1px rgba(212,167,44,.35)}
  .fl-card.flagship{border-width:2px;box-shadow:0 0 0 1px rgba(212,167,44,.25),0 18px 44px rgba(0,0,0,.55)}
  .fl-poster{position:relative;aspect-ratio:2/3;background:#000;overflow:hidden}
  .fl-poster img{width:100%;height:100%;object-fit:cover;display:block}
  .fl-poster .fl-markframe{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-family:var(--serif,Georgia,serif);letter-spacing:.4em;color:var(--gold,#d4a72c);font-size:20px}
  .fl-poster-scrim{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.16) 0%,rgba(0,0,0,0) 38%,rgba(0,0,0,.88) 100%)}
  .fl-cardtitle{position:absolute;left:14px;right:14px;bottom:10px;font-family:var(--serif,Georgia,serif);font-size:clamp(19px,2.4vw,23px);line-height:1.12;color:#fff;text-shadow:0 2px 16px rgba(0,0,0,.9)}
  .fl-discbadge{position:absolute;right:12px;top:12px;width:42px;height:42px;border-radius:50%;border:2px solid var(--gold,#d4a72c);background:rgba(0,0,0,.55);color:var(--gold,#d4a72c);display:flex;align-items:center;justify-content:center;font-size:15px;padding-left:3px}
  .fl-state{position:absolute;left:10px;top:10px;background:rgba(0,0,0,.78);color:var(--gold,#d4a72c);border:1px solid rgba(212,167,44,.6);border-radius:999px;padding:4px 11px;font-size:12px;letter-spacing:.14em;text-transform:uppercase}
  .fl-body{padding:13px 16px 16px}
  .fl-body p{margin:0 0 8px;opacity:.88;line-height:1.45}
  .fl-meta{display:flex;gap:14px;font-size:13px;color:var(--gold,#d4a72c);letter-spacing:.06em}
  .fl-progress{font-size:13.5px;opacity:.8;border-top:1px dashed rgba(212,167,44,.35);padding-top:8px}
  .fl-credits{margin:52px auto 0;max-width:760px;text-align:center;border-top:1px solid rgba(212,167,44,.35);padding-top:22px;line-height:1.7;opacity:.92}
  .fl-credits .fl-mark{font-size:13px}
  /* — film page — */
  .fl-film{max-width:960px;margin:0 auto;padding:22px 18px 64px;color:var(--ink,#f3ead2)}
  .fl-back{color:var(--gold,#d4a72c);text-decoration:none;letter-spacing:.08em}
  .fl-frame{position:relative;margin:16px 0;background:#000;border:1px solid rgba(212,167,44,.5);border-radius:14px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.6),0 0 0 1px rgba(212,167,44,.18)}
  .fl-frame video{width:100%;aspect-ratio:16/9;display:block;background:#000}
  .fl-disc{position:absolute;inset:0;margin:auto;width:96px;height:96px;border-radius:50%;border:2px solid var(--gold,#d4a72c);background:rgba(0,0,0,.55);color:var(--gold,#d4a72c);font-size:13px;letter-spacing:.12em;cursor:pointer}
  .fl-frame.playing .fl-disc{display:none}
  .fl-film h1{font-family:var(--serif,Georgia,serif);color:#fff;font-size:clamp(32px,5.6vw,50px);line-height:1.04;margin:10px 0 8px}
  .fl-film .fl-eyebrow{margin-top:14px}
  .fl-navrow{display:flex;justify-content:space-between;gap:12px;margin-top:30px}
  .fl-navrow a{color:var(--gold,#d4a72c);text-decoration:none}
  @media (prefers-reduced-motion:reduce){.fl-card{transition:none}a.fl-card:hover,a.fl-card:focus-visible{transform:none}}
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
    <div class="fl-hero-art">${posterHtml({...f, poster: (f.hero || f.poster)})}</div>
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
  </section>`;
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
  const inner = `
    <div class="fl-poster">${posterHtml(f)}<span class="fl-poster-scrim" aria-hidden="true"></span>${f.state === 'playable' ? '<span class="fl-discbadge" aria-hidden="true">▶</span>' : ''}${stateBadge(f)} </div>
    <div class="fl-body">
      <p class="fl-card-caption">${esc(f.title)}</p><p>${esc(f.logline)}</p>
      <div class="fl-meta"><span>${esc(f.scripture)}</span>${f.runtime ? `<span>${esc(f.runtime.label)}</span>` : ''}</div>
      ${f.state !== 'playable' && f.progress ? `<p class="fl-progress">${esc(f.progress)}</p>` : ''}
    </div>`;
  if (f.state === 'playable' || f.state === 'coming') {
    return `<a class="fl-card${f.shelf === 'flagship' ? ' flagship' : ''}" href="#/films/${esc(f.slug)}">${inner}</a>`;
  }
  return `<article class="fl-card${f.shelf === 'flagship' ? ' flagship' : ''}" aria-label="${esc(f.title)} — ${esc(f.progress || 'in production')}">${inner}</article>`;
}
function creditsHtml() {
  /* Brand stack (founder law): Jesus → Pastor Chico Mills → the artists → 16:3 Faith. */
  return `<footer class="fl-credits">
    <div class="fl-mark">16:3 Faith Films</div>
    <p>Every film on this page was made by this house, for the glory of <b>Jesus</b> —
    founded and led by <b>Pastor Chico Mills</b>, home of the artists of 16:3 Faith Records.
    <b>16:3 Faith</b> — Commit thy works unto the LORD. (Proverbs 16:3)</p>
  </footer>`;
}
function renderHub() {
  const flagship = shelfOf('flagship');
  const features = shelfOf('features');
  const slate = shelfOf('in-production');
  const hero = bySlug('jesus') || flagship[0] || null;
  rootEl.innerHTML = `<div class="fl-wrap">
    <header class="fl-head">
      <div class="fl-mark">16:3 Faith</div>
      <h1 class="fl-title">16:3 FAITH <em>FILMS</em></h1>
      <p class="fl-tag">Every film here was made by this house.</p>
    </header>
    ${heroHtml(hero)}
    <section aria-label="The flagship films">
      <div class="fl-shelfhead"><h2>The Big Three</h2><span>Flagship features</span></div>
      <div class="fl-grid flagship">${flagship.map(cardHtml).join('')}</div>
    </section>
    <section aria-label="The finished features">
      <div class="fl-shelfhead"><h2>The Features</h2><span>${features.length} finished films — playing now</span></div>
      <div class="fl-grid">${features.map(cardHtml).join('')}</div>
    </section>
    <section aria-label="In production">
      <div class="fl-shelfhead"><h2>Coming From the Studio</h2><span>In production</span></div>
      <div class="fl-grid">${slate.map(cardHtml).join('')}</div>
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
    <div class="fl-frame"><div class="fl-poster" style="aspect-ratio:2/3;max-width:430px;margin:0 auto">${posterHtml(f)}${stateBadge(f)}</div></div>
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
