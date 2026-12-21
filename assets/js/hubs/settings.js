/* ================= SETTINGS — the member's desk (CURE BUILD, 2026-12-20)
   #/settings is a DESK route (shell whitelist + PageTurn-cancel,
   beside signin/join — never a nav chapter). It exists because the
   Play filing declares https://163faith.com/settings as the account
   deletion URL: the physical settings/index.html stub lands the
   visitor here, signed-out visitors get the branded deletion
   explanation + a sign-in that returns to the deletion section
   (verdict Q-A), and members get, in the locked order:
     My Account → Blocked Members → Community Rules →
     Privacy & Data (export row last, immediately above deletion)
     → Delete My Account (visually separated danger zone).
   Every write rides the ONE auth seam — window.FaithAuth.apiFetch
   (bound; the community.js postJson discipline) — and every state
   on this page is the server's own answer: a control whose call
   fails shows the server's words or the house fallback, never a
   faked success. The deletion lifecycle is the API's (routes/
   compliance.ts): GET /compliance/delete/status carries
   { scheduled, deletionDate, daysLeft }; the purge date is ALWAYS
   the server's — this page never computes one. */
const API_BASE = 'https://faith-hub-api-railway-production.up.railway.app';

/* Landing config, same discipline as community's FORUM_FLAGS: the
   block list renders only when the verification pass has proven
   mutual block enforcement (DOOR-MANIFEST flip line). */
const SETTINGS_FLAGS = {
  block: false, /* GET/DELETE /community/blocks — flips with FORUM_FLAGS.block in community.js */
};

const CSS = `
.st{max-width:760px;margin:0 auto;padding:26px 18px 60px;color:#efe9dc;font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif}
.st h1{font-family:Georgia,'Times New Roman',serif;font-size:30px;margin:0 0 4px;color:#efe9dc}
.st h1 b{color:#d4af37}
.st .st-sub{color:#a89f8d;font-size:13px;margin:0 0 22px;line-height:1.55}
.st-sec{border:1px solid #353027;border-radius:14px;padding:18px;margin:0 0 16px;background:#101010}
.st-sec h2{font-size:11px;letter-spacing:2px;color:#d4af37;margin:0 0 12px;text-transform:uppercase}
.st-sec p{font-size:13.5px;line-height:1.65;color:#ddd5c0;margin:0 0 10px}
.st-sec p:last-child{margin-bottom:0}
.st-sec .dim{color:#a89f8d;font-size:12.5px}
.st-acct{display:flex;gap:14px;align-items:center}
.st-ava{width:52px;height:52px;border-radius:50%;background:#241d0d;color:#d4af37;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:17px;overflow:hidden;flex:none;border:1px solid #4a4231}
.st-ava img{width:100%;height:100%;object-fit:cover}
.st-acct b{display:block;font-size:16px}
.st-acct small{display:block;color:#a89f8d;font-size:12px;margin-top:2px}
.st-banner{border:1px solid #8a6d1f;background:#1d1707;border-radius:12px;padding:13px 14px;margin:0 0 16px;font-size:13px;line-height:1.6;color:#f0dfae}
.st-banner b{color:#ffd968}
.st-btn{display:inline-block;border:1px solid #4a4231;background:#171510;color:#efe9dc;border-radius:30px;padding:10px 18px;font-size:11.5px;font-weight:900;letter-spacing:1px;cursor:pointer;text-transform:uppercase}
.st-btn:hover{border-color:#d4af37;color:#d4af37}
.st-btn.gold{background:linear-gradient(180deg,#ffe083,#e9b83c);color:#241a05;border-color:#e9b83c}
.st-btn.gold:hover{color:#241a05;filter:brightness(1.05)}
.st-btn.danger{background:#2a0f0a;color:#ff9a86;border-color:#7a2d1e}
.st-btn.danger:hover{border-color:#e3472e;color:#ffb4a3}
.st-btn[disabled]{opacity:.55;cursor:wait}
.st-row{display:flex;gap:12px;align-items:center;padding:10px 0;border-top:1px solid #262219}
.st-row:first-of-type{border-top:0}
.st-row .who{flex:1;min-width:0}
.st-row .who b{display:block;font-size:13.5px}
.st-row .who small{color:#a89f8d;font-size:11.5px}
.st-err{color:#ff9a86;font-size:12.5px;line-height:1.55;margin:10px 0 0}
.st-note{color:#a89f8d;font-size:12.5px;line-height:1.6}
.st-danger{border-color:#7a2d1e;background:#140b09}
.st-danger h2{color:#ff9a86}
.st-flash{outline:2px solid #d4af37;outline-offset:3px}
.st-rules .terms-h{font-family:Georgia,'Times New Roman',serif;color:#efe9dc}
.st-rules ul{margin:8px 0 10px;padding-left:18px}
.st-rules li{font-size:13px;line-height:1.6;color:#ddd5c0;margin:0 0 4px}
.st-rules .terms-p{font-size:13px;line-height:1.65;color:#ddd5c0}
.st a{color:#d4af37}
.st-termbox{border:1px solid #4a4231;border-radius:12px;padding:14px;margin:12px 0;background:#0d0d0d}
.st-bigdate{font-size:17px;color:#ffd968;font-weight:700}
`;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtDate = (iso) => { const t = new Date(iso); return isFinite(t) ? t.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : ''; };
const isSignedIn = () => { try { return !!(window.Clerk && window.Clerk.user); } catch { return false; } };
const clerkUser = () => { try { return window.Clerk?.user || null; } catch { return null; } };

/* The one transport — bound FaithAuth.apiFetch (the community.js
   postJson discipline), extended with the server's `code` on the
   thrown error so callers can branch on REAUTH/CONTENT_FILTERED
   without parsing prose. */
async function apiJson(method, path, body) {
  const doFetch = window.FaithAuth?.apiFetch ? window.FaithAuth.apiFetch.bind(window.FaithAuth) : fetch;
  let r;
  try {
    r = await doFetch(`${API_BASE}${path}`, {
      method, credentials: 'include',
      headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch { const e = new Error('The house could not be reached just now — try again.'); e.status = 0; throw e; }
  let j = null;
  try { j = await r.json(); } catch { /* non-JSON body */ }
  if (!r.ok) {
    const e = new Error((j && (j.error || j.message)) || `That didn't go through (HTTP ${r.status}).`);
    e.status = r.status; e.code = (j && j.code) || null; throw e;
  }
  return j || {};
}

const S = {
  root: null,
  deletion: undefined,      // undefined = probing · null = unreachable · object = the status payload
  delStep: 0,               // 0 resting · 1 explanation/confirm
  delBusy: false,
  delNote: '',
  blocked: undefined,       // undefined = not loaded · null = unreachable · array = rows
  blockBusy: '',
  exportState: 'idle',      // idle | busy | ready | received | error | unavailable (API gate closed)
  exportLink: null, exportMsg: '',
};

const initialsOf = (name) => {
  const w = String(name || '?').replace(/[^A-Za-z0-9: ]/g, '').split(/\s+/).filter(Boolean);
  return ((w[0]?.[0] || '?') + (w[1]?.[0] || '')).toUpperCase();
};

/* ---------------- deletion ---------------- */
async function loadDeletion() {
  try { S.deletion = await apiJson('GET', '/api/compliance/delete/status'); }
  catch { S.deletion = null; }
  paintDeletion(); paintBanner();
}
function deletionPending() { return !!(S.deletion && (S.deletion.scheduled === true || S.deletion.status === 'pending')); }
function paintBanner() {
  const b = S.root?.querySelector('[data-delbanner]'); if (!b) return;
  if (deletionPending()) {
    b.hidden = false;
    b.innerHTML = `<b>Your account is scheduled for deletion${S.deletion.deletionDate ? ` on ${esc(fmtDate(S.deletion.deletionDate))}` : ''}.</b> You can cancel any time before that date, right here in Settings. While the request stands, posting in the community is paused.`;
  } else { b.hidden = true; b.innerHTML = ''; }
}
function delTermsHtml() {
  const d = S.deletion;
  const dateLine = d?.deletionDate
    ? `<p>Your account will be scheduled for permanent deletion on <span class="st-bigdate">${esc(fmtDate(d.deletionDate))}</span>.</p>`
    : `<p>When you confirm, your account is scheduled for permanent deletion <b>30 days</b> later. The exact date appears here the moment it's scheduled — your 30 days run from that date, and confirming again never restarts them.</p>`;
  return `<div class="st-termbox">
    <p><b>DELETE MY ACCOUNT</b></p>
    ${dateLine}
    <p>You have 30 days to change your mind. You can cancel your request at any time before that date through Settings — signing in never cancels it by itself.</p>
    <p>Once deletion is complete, your account and associated personal information will be permanently removed as described in our Privacy Policy: your sign-in identity, your profile, your uploads, and your community posts, testimonies and prayer requests (where a thread needs a marker to make sense, only a neutral "deleted" marker remains). This cannot be undone.</p>
    <p>While your request stands, your account stays open for cancelling and for your information, but ordinary community posting is paused.</p>
    <p class="dim">Saved Bible chapters and highlights stored on this device remain here until you clear your browser data — they are not account data and deletion does not reach them.</p>
  </div>`;
}
function paintDeletion() {
  const zone = S.root?.querySelector('[data-delzone]'); if (!zone) return;
  const d = S.deletion;
  /* Mirror the probe onto the shell's surface so the community
     composer's participation pause engages in-session, not only
     at the next sign-in (the server enforces the same pause).
     paintDeletion is the choke point every state change crosses. */
  try {
    window.FaithDeletion = d
      ? { scheduled: !!d.scheduled, deletionDate: d.deletionDate ?? null, daysLeft: d.daysLeft ?? null }
      : null;
  } catch { /* the shell re-probes at sign-in regardless */ }
  if (d === undefined) { zone.innerHTML = '<p class="st-note">Loading your account status…</p>'; return; }
  if (d === null) {
    zone.innerHTML = `<p>Account deletion isn't reachable from this page just now — nothing about your account has changed.</p>
      <p>To delete your account today, write to <a href="mailto:hello@163faith.com">hello@163faith.com</a> and a person will walk it through with you.</p>`;
    return;
  }
  if (deletionPending()) {
    zone.innerHTML = `<p><b>YOUR ACCOUNT IS SCHEDULED FOR DELETION</b></p>
      <p>Purge date: <span class="st-bigdate">${esc(fmtDate(d.deletionDate))}</span>${typeof d.daysLeft === 'number' ? ` — <b>${d.daysLeft} day${d.daysLeft === 1 ? '' : 's'}</b> left to change your mind.` : ''}</p>
      ${d.requestedAt ? `<p class="dim">Requested ${esc(fmtDate(d.requestedAt))}.</p>` : ''}
      <p>Until then your account stays open for cancelling and for your information; ordinary community posting is paused. Signing in does not cancel this request — only the button below does.</p>
      ${S.delNote ? `<p class="st-note">${esc(S.delNote)}</p>` : ''}
      <p><button type="button" class="st-btn gold" data-delcancel ${S.delBusy ? 'disabled' : ''}>CANCEL DELETION</button></p>
      <p class="st-err" data-delerr hidden></p>`;
    zone.querySelector('[data-delcancel]')?.addEventListener('click', cancelDeletion);
    return;
  }
  if (S.delStep === 0) {
    zone.innerHTML = `<p>Deleting your account is permanent once the grace period runs out. The full terms stand in front of the confirm — no pitch, no maze.</p>
      ${S.delNote ? `<p class="st-note">${esc(S.delNote)}</p>` : ''}
      <p><button type="button" class="st-btn danger" data-delstart>DELETE MY ACCOUNT</button></p>`;
    zone.querySelector('[data-delstart]')?.addEventListener('click', () => { S.delStep = 1; S.delNote = ''; paintDeletion(); });
    return;
  }
  zone.innerHTML = `${delTermsHtml()}
    <p><button type="button" class="st-btn" data-delkeep>KEEP MY ACCOUNT</button>
    <button type="button" class="st-btn danger" data-delconfirm ${S.delBusy ? 'disabled' : ''}>SCHEDULE ACCOUNT DELETION</button></p>
    <p class="st-err" data-delerr hidden></p>
    <div data-delreauth></div>`;
  zone.querySelector('[data-delkeep]')?.addEventListener('click', () => { S.delStep = 0; paintDeletion(); });
  zone.querySelector('[data-delconfirm]')?.addEventListener('click', confirmDeletion);
}
function delSay(html) {
  const e = S.root?.querySelector('[data-delerr]'); if (e) { e.hidden = false; e.innerHTML = html; }
}
async function confirmDeletion() {
  if (S.delBusy) return;
  S.delBusy = true; paintDeletion();
  try {
    const j = await apiJson('POST', '/api/compliance/delete/request', { confirm: true });
    /* The request response carries the real purge date — settle the
       panel from the status endpoint so what the member reads is
       the lifecycle's own current truth. */
    S.deletion = { ...(S.deletion || {}), ...j, scheduled: true };
    try { S.deletion = await apiJson('GET', '/api/compliance/delete/status'); } catch { /* the response stands */ }
    if (window.FaithAuth?.refreshDeletionStatus) window.FaithAuth.refreshDeletionStatus();
    S.delStep = 0; S.delNote = 'Your deletion is scheduled. The date above is the house\u2019s own — a confirmation email follows from the house as well.';
  } catch (err) {
    if (err.status === 401 || (err.status === 403 && /REAUTH|RECENT/i.test(err.code || ''))) {
      const slot = S.root?.querySelector('[data-delreauth]');
      if (slot) slot.innerHTML = `<p class="st-note"><b>For your protection, this step needs a fresh sign-in.</b> Sign in once more, then confirm — your place here is kept.</p><p><button type="button" class="st-btn gold" data-delreauthbtn>SIGN IN AGAIN</button></p>`;
      slot?.querySelector('[data-delreauthbtn]')?.addEventListener('click', () => {
        try { sessionStorage.setItem('faith-settings-anchor', 'delete'); } catch { /* noop */ }
        if (window.Clerk?.openSignIn) window.Clerk.openSignIn({});
        else window.FaithAuth?.openAuth?.('signin');
      });
    } else delSay(esc(err.message));
  }
  S.delBusy = false; paintDeletion();
}
async function cancelDeletion() {
  if (S.delBusy) return;
  S.delBusy = true; paintDeletion();
  try {
    await apiJson('DELETE', '/api/compliance/delete/cancel');
    try { S.deletion = await apiJson('GET', '/api/compliance/delete/status'); } catch { S.deletion = { scheduled: false }; }
    if (window.FaithAuth?.refreshDeletionStatus) window.FaithAuth.refreshDeletionStatus();
    S.delStep = 0; S.delNote = 'Your deletion request is canceled. Your account is fully active — nothing was lost.';
  } catch (err) { delSay(esc(err.message)); }
  S.delBusy = false; paintDeletion(); paintBanner();
}

/* ---------------- blocked members ---------------- */
async function loadBlocked() {
  if (!SETTINGS_FLAGS.block) return;
  try {
    const j = await apiJson('GET', '/api/community/blocks');
    const rows = Array.isArray(j) ? j : (j.blocks || j.blocked || []);
    S.blocked = rows.map((r) => ({ userId: r.userId ?? r.id ?? r.blockedUserId ?? null, displayName: r.displayName ?? r.name ?? 'Member', avatarUrl: r.avatarUrl ?? r.avatar ?? null, blockedAt: r.blockedAt ?? r.createdAt ?? null })).filter((r) => r.userId);
  } catch { S.blocked = null; }
  paintBlocked();
}
function paintBlocked() {
  const zone = S.root?.querySelector('[data-blockzone]'); if (!zone) return;
  if (!SETTINGS_FLAGS.block) {
    zone.innerHTML = '<p class="st-note">Blocking opens with the house\u2019s next community update — when it does, the members you\u2019ve blocked will be listed here, each with its way back. Nothing on this page is simulated.</p>';
    return;
  }
  if (S.blocked === undefined) { zone.innerHTML = '<p class="st-note">Loading your blocked list…</p>'; return; }
  if (S.blocked === null) { zone.innerHTML = '<p class="st-note">Your blocked list couldn\u2019t be read just now — the house didn\u2019t answer. Try again in a moment.</p>'; return; }
  if (!S.blocked.length) { zone.innerHTML = '<p class="st-note">You haven\u2019t blocked anyone. Blocking is mutual: a blocked member\u2019s posts, comments, testimonies and prayers leave your surfaces, and yours leave theirs.</p>'; return; }
  zone.innerHTML = S.blocked.map((r) => `<div class="st-row"><span class="st-ava" style="width:38px;height:38px;font-size:13px">${r.avatarUrl ? `<img src="${esc(r.avatarUrl)}" alt="">` : esc(initialsOf(r.displayName))}</span><span class="who"><b>${esc(r.displayName)}</b>${r.blockedAt ? `<small>Blocked ${esc(fmtDate(r.blockedAt))}</small>` : ''}</span><button type="button" class="st-btn" data-unblock="${esc(r.userId)}" ${S.blockBusy === r.userId ? 'disabled' : ''}>UNBLOCK</button></div>`).join('')
    + '<p class="st-err" data-blockerr hidden></p>';
  zone.querySelectorAll('[data-unblock]').forEach((b) => b.addEventListener('click', () => unblockMember(b.dataset.unblock)));
}
async function unblockMember(userId) {
  if (S.blockBusy) return;
  S.blockBusy = userId; paintBlocked();
  try {
    await apiJson('DELETE', `/api/community/blocks/${encodeURIComponent(userId)}`);
    S.blocked = (S.blocked || []).filter((r) => r.userId !== userId);
  } catch (err) {
    const e = S.root?.querySelector('[data-blockerr]'); if (e) { e.hidden = false; e.textContent = err.message; }
  }
  S.blockBusy = ''; paintBlocked();
}

/* ---------------- data export (verdict B: IN) ----------------
   ITEM-7 DOOR DELTA (2026-12-20): the API export is independently
   gated (COMPLIANCE_EXPORT_ENABLED, Item 5 — default OFF). While
   the gate is closed both export routes answer 503
   { error: 'export_unavailable' }; the row renders that state
   honestly below ('unavailable') — never a raw machine slug, never
   a faked success — and keeps its button so the row heals itself
   the day the gate opens, with no redeploy. */
function paintExport() {
  const zone = S.root?.querySelector('[data-exportzone]'); if (!zone) return;
  if (S.exportState === 'unavailable') {
    zone.innerHTML = `<p><b>Data export isn’t open yet.</b> The house is still preparing member data exports, so your copy can’t be prepared just now. If you need your information sooner, write to <a href="mailto:hello@163faith.com">hello@163faith.com</a> and the house will help.</p>
    <p><button type="button" class="st-btn" data-exportreq>REQUEST A COPY OF MY DATA</button></p>`;
    zone.querySelector('[data-exportreq]')?.addEventListener('click', requestExport);
    return;
  }
  if (S.exportState === 'ready' && S.exportLink) {
    zone.innerHTML = `<p><b>Your copy is ready.</b> The link below is yours alone — it expires, and it is never shared or tracked.</p>
      <p><a class="st-btn gold" href="${esc(S.exportLink)}" target="_blank" rel="noopener noreferrer">DOWNLOAD MY DATA</a></p>
      ${S.exportMsg ? `<p class="st-note">${esc(S.exportMsg)}</p>` : ''}`;
    return;
  }
  if (S.exportState === 'received') {
    zone.innerHTML = `<p><b>Request received.</b> ${S.exportMsg ? esc(S.exportMsg) : 'The house is preparing your copy — when a download is ready it will be delivered the way the house\u2019s answer to your request names.'}</p>`;
    return;
  }
  zone.innerHTML = `<p>A copy of the data the house holds on your account — your profile and your community contributions — prepared for you by the house.</p>
    <p><button type="button" class="st-btn" data-exportreq ${S.exportState === 'busy' ? 'disabled' : ''}>REQUEST A COPY OF MY DATA</button></p>
    ${S.exportState === 'error' ? `<p class="st-err">${esc(S.exportMsg)}</p>` : ''}`;
  zone.querySelector('[data-exportreq]')?.addEventListener('click', requestExport);
}
async function requestExport() {
  if (S.exportState === 'busy') return;
  S.exportState = 'busy'; paintExport();
  try {
    const j = await apiJson('POST', '/api/compliance/export/request', {});
    const token = j.token || j.downloadToken || null;
    const url = j.downloadUrl || j.url || null;
    if (token) { S.exportLink = `${API_BASE}/api/compliance/export/download/${encodeURIComponent(token)}`; S.exportMsg = j.expiresAt ? `Link expires ${fmtDate(j.expiresAt)}.` : ''; S.exportState = 'ready'; }
    else if (url) { S.exportLink = url; S.exportMsg = ''; S.exportState = 'ready'; }
    else { S.exportMsg = (j && (j.message || '')) || ''; S.exportState = 'received'; }
  } catch (err) {
    if (err.status === 503 || /export_unavailable/i.test(err.message || '')) { S.exportState = 'unavailable'; S.exportMsg = ''; }
    else { S.exportState = 'error'; S.exportMsg = err.message; }
  }
  paintExport();
}

/* ---------------- render ---------------- */
function rulesSectionHtml() {
  const inner = window.FaithRules?.html ? window.FaithRules.html() : '<p class="st-note">The house rules stand in the Community lobby and at the membership gate.</p>';
  return `<div class="st-rules">${inner}</div>`;
}
export function render(view, ctx) {
  S.root = view;
  S.deletion = undefined; S.delStep = 0; S.delNote = ''; S.blocked = undefined; S.exportState = 'idle'; S.exportLink = null; S.exportMsg = '';
  const user = clerkUser();
  if (!isSignedIn() || !user) {
    view.innerHTML = `<style>${CSS}</style><div class="st">
      <h1>Your <b>settings.</b></h1>
      <p class="st-sub">Account, boundaries, and the door out — plainly, in one place.</p>
      <section class="st-sec st-danger" data-delsection>
        <h2>Delete my account</h2>
        <p>Any member can delete their 16:3 Faith account, free, at any time — no call, no retention pitch. Deleting is a two-step request made here in Settings: the full terms stand in front of the confirm, the request opens a <b>30-day grace period</b>, and you can cancel any time before it runs out. When the period ends, the account, its sign-in identity, and its community content are permanently removed, exactly as the Privacy Policy describes.</p>
        <p>Sign in and the deletion desk opens on this page, with your own dates.</p>
        <p><button type="button" class="st-btn gold" data-stsignin>SIGN IN TO MANAGE YOUR ACCOUNT</button></p>
      </section>
      <section class="st-sec"><h2>Community rules</h2>${rulesSectionHtml()}</section>
      <section class="st-sec"><h2>Privacy &amp; data</h2>
        <p>What the house holds, why, and how deletion works live in the <a href="#/privacy">Privacy Policy</a>. Privacy requests: <a href="mailto:hello@163faith.com">hello@163faith.com</a>.</p>
      </section>
    </div>`;
    view.querySelector('[data-stsignin]')?.addEventListener('click', () => {
      try { sessionStorage.setItem('faith-settings-anchor', 'delete'); } catch { /* noop */ }
      window.FaithAuth?.openAuth?.('signin');
    });
    return;
  }
  const name = user.fullName || user.firstName || (user.primaryEmailAddress?.emailAddress) || 'Member';
  const email = user.primaryEmailAddress?.emailAddress || '';
  view.innerHTML = `<style>${CSS}</style><div class="st">
    <h1>Your <b>settings.</b></h1>
    <p class="st-sub">Account, boundaries, and the door out — plainly, in one place.</p>
    <div class="st-banner" data-delbanner hidden></div>
    <section class="st-sec"><h2>My account</h2>
      <div class="st-acct"><span class="st-ava">${user.imageUrl ? `<img src="${esc(user.imageUrl)}" alt="">` : esc(initialsOf(name))}</span>
      <span><b>${esc(name)}</b><small>${esc(email)}</small>${user.createdAt ? `<small>Member since ${esc(fmtDate(user.createdAt))}</small>` : ''}</span></div>
      <p class="dim" style="margin-top:12px">This page is your account desk. Your public profile face lives in the <a href="#/community/profile/${esc(user.id)}">Community</a> — profile editing is the next member build; nothing here is simulated.</p>
    </section>
    <section class="st-sec"><h2>Blocked members</h2><div data-blockzone></div></section>
    <section class="st-sec"><h2>Community rules</h2>${rulesSectionHtml()}</section>
    <section class="st-sec"><h2>Privacy &amp; data</h2>
      <p>What the house holds, why, and how long live in the <a href="#/privacy">Privacy Policy</a>. Privacy requests: <a href="mailto:hello@163faith.com">hello@163faith.com</a>.</p>
      <div data-exportzone></div>
    </section>
    <section class="st-sec st-danger" data-delsection><h2>Delete my account</h2><div data-delzone></div></section>
  </div>`;
  paintExport(); paintBlocked(); paintDeletion();
  loadDeletion(); loadBlocked();
  /* The sign-in page returns a member here with the anchor set when
     they came for the deletion desk (verdict Q-A). */
  try {
    if (sessionStorage.getItem('faith-settings-anchor') === 'delete') {
      sessionStorage.removeItem('faith-settings-anchor');
      setTimeout(() => { const z = view.querySelector('[data-delsection]'); if (z) { z.scrollIntoView({ block: 'start' }); z.classList.add('st-flash'); setTimeout(() => z.classList.remove('st-flash'), 2400); } }, 60);
    }
  } catch { /* private mode — the desk is one scroll away regardless */ }
}
