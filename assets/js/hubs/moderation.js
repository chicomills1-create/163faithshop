/* ================= MODERATION DESK — #/moderation (CURE BUILD, 2026-12-20;
   CHAIR ADDENDUM REWIRES APPLIED AT THE ITEM 7 RE-BASE, 2026-12-20)
   The staff queue surface the A07 walk found missing (points 6–8:
   reports must LAND somewhere a named human works them). A desk
   route like Settings (shell whitelist + PageTurn-cancel), over the
   admin routes that exist in routes/community.ts — shapes verified
   against the live API branch (fresh-build/api-railway @ 254d5891,
   the Item 6 head) at the re-base:
     GET    /community/admin/reports
     DELETE /community/admin/reports/:postId        = DISMISS: stamps
            reviewed_at on the post's pending reports; the post itself
            is NOT touched (addendum M-2)
     GET    /community/admin/user-reports           (desk READ-ONLY:
            DELETE /admin/user-reports/:id hard-deletes the record, so
            the desk offers no action on member reports — addendum M-3)
     GET    /community/admin/safety-reports
     PATCH  /community/admin/safety-reports/:reportId
            { status: investigating|dismissed|removed, note, severity,
              assignTo } — 'removed' removes the target content
              atomically (Job A live-proved {status:"removed"});
              GET …/:reportId/actions is the audit trail, GET-only —
              the desk never posts to it (addendum safety shapes)
     POST   /community/admin/members/:userId/moderate
            { action: ban|unban|mute|unmute, reason?, minutes? } —
            owner-gated server-side; the desk surfaces the server's
            answer in the row when it is refused
     GET    /community/admin/rejected-content       (owner-gated;
            { posts: [...] } — submissions the house filter rejected)
     POST   /community/admin/rejected-content/:id/restore        (posts)
     PATCH  /community/admin/rejected-content/comments/:id/restore
   Authorization is SERVER-enforced on every one of those calls —
   this page's staff-only state is a courtesy surface over the
   server's 401/403, never the gate itself (verdict C: hiding a
   link is not authorization). Sections stand in the verdict's
   consolidation order: immediate safety concerns → held content →
   member reports → post/comment reports.
   LABEL LAW (verdict C): dismissing a report, removing reported
   content, and deleting moderation evidence are three different
   operations. Buttons are labeled by the operation they call. */
const API_BASE = 'https://faith-hub-api-railway-production.up.railway.app';

const CSS = `
.md{max-width:860px;margin:0 auto;padding:26px 18px 60px;color:#efe9dc;font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif}
.md h1{font-family:Georgia,'Times New Roman',serif;font-size:30px;margin:0 0 4px}
.md h1 b{color:#d4af37}
.md .md-sub{color:#a89f8d;font-size:13px;margin:0 0 22px;line-height:1.55}
.md-sec{border:1px solid #353027;border-radius:14px;padding:18px;margin:0 0 16px;background:#101010}
.md-sec h2{font-size:11px;letter-spacing:2px;color:#d4af37;margin:0 0 6px;text-transform:uppercase}
.md-sec .md-secnote{color:#a89f8d;font-size:12px;line-height:1.55;margin:0 0 10px}
.md-row{border-top:1px solid #262219;padding:12px 0}
.md-row:first-of-type{border-top:0}
.md-row .md-meta{color:#a89f8d;font-size:11.5px;letter-spacing:.4px;margin:0 0 5px}
.md-row .md-body{font-size:13.5px;line-height:1.6;color:#ddd5c0;margin:0 0 8px;white-space:pre-wrap;word-break:break-word}
.md-row .md-cat{display:inline-block;border:1px solid #8a6d1f;color:#ffd968;border-radius:20px;padding:2px 9px;font-size:10.5px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;margin-right:6px}
.md-acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
.md-btn{border:1px solid #4a4231;background:#171510;color:#efe9dc;border-radius:30px;padding:7px 13px;font-size:10.5px;font-weight:900;letter-spacing:1px;cursor:pointer;text-transform:uppercase}
.md-btn:hover{border-color:#d4af37;color:#d4af37}
.md-btn.danger{background:#2a0f0a;color:#ff9a86;border-color:#7a2d1e}
.md-btn.armed{background:#e9b83c;color:#241a05;border-color:#e9b83c}
.md-btn[disabled]{opacity:.55;cursor:wait}
.md-err{color:#ff9a86;font-size:12.5px;line-height:1.55;margin:8px 0 0}
.md-note{color:#a89f8d;font-size:12.5px;line-height:1.6}
.md details{margin-top:6px}
.md summary{color:#8a8474;font-size:11px;letter-spacing:1px;cursor:pointer;text-transform:uppercase}
.md pre{white-space:pre-wrap;word-break:break-word;font-size:11px;color:#a89f8d;background:#0d0d0d;border:1px solid #262219;border-radius:8px;padding:10px;margin:6px 0 0}
.md-btn2{display:inline-block;border:1px solid #4a4231;background:#171510;color:#efe9dc;border-radius:30px;padding:10px 18px;font-size:11.5px;font-weight:900;letter-spacing:1px;cursor:pointer;text-transform:uppercase}
`;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtWhen = (iso) => { const t = new Date(iso); return isFinite(t) ? t.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : ''; };
const isSignedIn = () => { try { return !!(window.Clerk && window.Clerk.user); } catch { return false; } };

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
const rowsOf = (j, keys) => {
  if (Array.isArray(j)) return j;
  for (const k of keys) if (Array.isArray(j?.[k])) return j[k];
  return [];
};
const catOf = (r) => (typeof r?.reason === 'object' && r.reason ? (r.reason.category || '') : '') || r?.category || r?.reasonCode || (typeof r?.reason === 'string' ? r.reason : '') || '';
const detailOf = (r) => (typeof r?.reason === 'object' && r.reason ? (r.reason.detail || '') : '') || r?.detail || r?.details || '';
const bodyOf = (r) => r?.body || r?.excerpt || r?.content || r?.postBody || r?.targetBody || '';
const whenOf = (r) => r?.createdAt || r?.reportedAt || r?.lastReportedAt || r?.created_at || r?.timestamp || null;

const S = { root: null, state: 'loading', err: '', feeds: null, busyKey: '' };

function rowShell(r, metaBits, actsHtml) {
  const cat = catOf(r);
  return `<div class="md-row">
    <p class="md-meta">${cat ? `<span class="md-cat">${esc(cat)}</span>` : ''}${metaBits.filter(Boolean).map(esc).join(' · ')}</p>
    ${bodyOf(r) ? `<p class="md-body">${esc(bodyOf(r))}</p>` : ''}
    ${detailOf(r) ? `<p class="md-body" style="color:#a89f8d">“${esc(detailOf(r))}”</p>` : ''}
    ${actsHtml || ''}
    <details><summary>Record</summary><pre>${esc(JSON.stringify(r, null, 2))}</pre></details>
  </div>`;
}
function safetyRow(r) {
  const rid = r.reportId ?? r.id;
  /* The member a report is about exists only when the target IS a
     member (targetType 'profile' → targetId is the member's id). The
     mute control renders only then — never against a reporter. */
  const memberId = (r.targetType === 'profile' || r.targetType === 'user' || r.targetType === 'member') ? (r.targetId ?? r.target_id ?? null) : null;
  const acts = rid != null ? `<div class="md-acts">
    <button type="button" class="md-btn" data-safetypatch="dismissed" data-rid="${esc(rid)}">Dismiss</button>
    <button type="button" class="md-btn danger" data-safetypatch="removed" data-rid="${esc(rid)}">Remove content</button>
    <button type="button" class="md-btn" data-safetypatch="investigating" data-rid="${esc(rid)}">Mark investigating</button>
    ${memberId ? `<button type="button" class="md-btn danger" data-membermute="${esc(memberId)}">Mute member — 1 hour</button>` : ''}
  </div><p class="md-err" data-rowerr hidden></p>` : '<p class="md-note">This record carries no id the desk can act on — it is shown for the record.</p>';
  return rowShell(r, [whenOf(r) ? fmtWhen(whenOf(r)) : '', r.status ? `status: ${r.status}` : '', r.severity ? `severity: ${r.severity}` : '', r.priority ? `priority: ${r.priority}` : '', r.targetType ? `target: ${r.targetType}` : '', r.reporterId ? `reporter: ${r.reporterId}` : ''], acts);
}
function postReportRow(r) {
  const pid = r.postId ?? r.targetId ?? r.id;
  const acts = pid != null ? `<div class="md-acts">
    <button type="button" class="md-btn danger" data-reportdelete="${esc(pid)}">DISMISS — REPORTS ONLY</button>
  </div><p class="md-err" data-rowerr hidden></p>` : '<p class="md-note">This record carries no post id the desk can act on — it is shown for the record.</p>';
  return rowShell(r, [whenOf(r) ? fmtWhen(whenOf(r)) : '', pid != null ? `post: ${pid}` : '', r.reportCount ? `reports: ${r.reportCount}` : '', r.postStatus ? `post status: ${r.postStatus}` : '', r.postAuthorName ? `author: ${r.postAuthorName}` : '', r.commentId ? `comment: ${r.commentId}` : ''], acts);
}
function userReportRow(r) {
  /* Addendum M-3: the only delete route behind member reports
     HARD-DELETES the record (DELETE FROM user_reports) — it destroys
     evidence, so this desk stays READ-ONLY for member reports until
     the API converts that route to a dismiss stamp. No control here
     is ever labeled a dismissal it does not perform. */
  const reported = r.reportedUserId ?? r.reported_id ?? r.targetUserId ?? '';
  const reporter = r.reporter_id ?? r.userId ?? '';
  const ctx = r.context ? `<p class="md-body" style="color:#a89f8d">“${esc(r.context)}”</p>` : '';
  return rowShell(r, [whenOf(r) ? fmtWhen(whenOf(r)) : '', reported ? `reported member: ${reported}` : '', r.reported_name ? `(${r.reported_name})` : '', reporter ? `reporter: ${reporter}` : '', r.report_count ? `reports on this member: ${r.report_count}` : ''],
    ctx + '<p class="md-note">Read-only at this desk: the route behind member reports deletes the record outright, and the house does not destroy report evidence — nothing here is simulated.</p>');
}
function rejectedRow(r, kind) {
  const id = r.id;
  const acts = id != null ? `<div class="md-acts">
    <button type="button" class="md-btn" data-restore${kind === 'comment' ? 'comment' : 'post'}="${esc(id)}">Restore to the wall</button>
  </div><p class="md-err" data-rowerr hidden></p>` : '<p class="md-note">This record carries no id the desk can act on — it is shown for the record.</p>';
  return rowShell(r, [`held back · rejected ${kind}`, whenOf(r) ? fmtWhen(whenOf(r)) : '', r.moderationReason ? `filter: ${r.moderationReason}` : '', r.authorName ? `author: ${r.authorName}` : (r.authorId ? `author: ${r.authorId}` : ''), r.postId ? `post: ${r.postId}` : ''], acts);
}

function paint() {
  const view = S.root; if (!view) return;
  if (S.state === 'loading') { view.innerHTML = `<style>${CSS}</style><div class="md"><h1>The moderation <b>desk.</b></h1><p class="md-sub">Loading the queue from the house…</p></div>`; return; }
  if (S.state === 'signin') {
    view.innerHTML = `<style>${CSS}</style><div class="md"><h1>The moderation <b>desk.</b></h1>
      <p class="md-sub">This desk belongs to the house moderation team. Sign in with a staff account — the server itself decides whose queue this is; this page only asks.</p>
      <p><button type="button" class="md-btn2" data-mdsignin>SIGN IN</button></p></div>`;
    view.querySelector('[data-mdsignin]')?.addEventListener('click', () => window.FaithAuth?.openAuth?.('signin'));
    return;
  }
  if (S.state === 'denied') {
    view.innerHTML = `<style>${CSS}</style><div class="md"><h1>The moderation <b>desk.</b></h1>
      <p class="md-sub">The house answered: this account is not on the moderation team, so the queue stays closed here. That decision is the server\u2019s, enforced on the endpoints themselves — not a hidden link.</p>
      ${S.err ? `<p class="md-err">${esc(S.err)}</p>` : ''}</div>`;
    return;
  }
  if (S.state === 'error') {
    view.innerHTML = `<style>${CSS}</style><div class="md"><h1>The moderation <b>desk.</b></h1>
      <p class="md-sub">The queue couldn\u2019t be read just now.</p><p class="md-err">${esc(S.err)}</p>
      <p><button type="button" class="md-btn2" data-mdretry>TRY AGAIN</button></p></div>`;
    view.querySelector('[data-mdretry]')?.addEventListener('click', () => { S.state = 'loading'; paint(); load(); });
    return;
  }
  const f = S.feeds;
  const heldInner = f.rejectedErr ? `<p class="md-err">${esc(f.rejectedErr)}</p>`
    : ((f.rejectedPosts.length || f.rejectedComments.length)
      ? f.rejectedPosts.map((r) => rejectedRow(r, 'post')).join('') + f.rejectedComments.map((r) => rejectedRow(r, 'comment')).join('')
      : '<p class="md-note">Nothing is held back right now.</p>');
  const sec = (title, note, inner) => `<section class="md-sec"><h2>${title}</h2>${note ? `<p class="md-secnote">${note}</p>` : ''}${inner}</section>`;
  view.innerHTML = `<style>${CSS}</style><div class="md">
    <h1>The moderation <b>desk.</b></h1>
    <p class="md-sub">Reports land here and are worked here — owner of record Leslie Johnson, queue worked by Josh Gordon, 24-hour review standard. Every action below is the server\u2019s own record of what was done.</p>
    ${sec('Immediate safety concerns', 'Child safety, self-harm, threats — these move first, always.', f.safetyErr ? `<p class="md-err">${esc(f.safetyErr)}</p>` : (f.safety.length ? f.safety.map(safetyRow).join('') : '<p class="md-note">No open safety reports.</p>'))}
    ${sec('Held content', 'Submissions the house filter rejected before they reached the wall — held here for a human look. Restoring returns one to the wall; the server keeps the record of every restore.', heldInner)}
    ${sec('Member reports', 'Reports against a member (not a single post).', f.userErr ? `<p class="md-err">${esc(f.userErr)}</p>` : (f.userReports.length ? f.userReports.map(userReportRow).join('') : '<p class="md-note">No open member reports.</p>'))}
    ${sec('Post &amp; comment reports', 'Reports against a post or a comment, with the member\u2019s stated reason. Dismissing clears the post\u2019s reports only — the post itself is not touched.', f.reportsErr ? `<p class="md-err">${esc(f.reportsErr)}</p>` : (f.reports.length ? f.reports.map(postReportRow).join('') : '<p class="md-note">No open post reports.</p>'))}
  </div>`;
  wireActions();
}
function rowErr(btn, msg) {
  const row = btn.closest('.md-row'); const e = row?.querySelector('[data-rowerr]');
  if (e) { e.hidden = false; e.textContent = msg; }
}
function wireActions() {
  const view = S.root;
  /* Safety dispositions — the real shape: PATCH the report with a
     workflow status (addendum safety shapes; {status:"removed"} is
     the Job A-proven removal). The …/actions path is the GET-only
     audit trail and is never posted to. */
  view.querySelectorAll('[data-safetypatch]').forEach((b) => b.addEventListener('click', async () => {
    if (S.busyKey) return; S.busyKey = 's' + b.dataset.rid; b.disabled = true;
    try { await apiJson('PATCH', `/api/community/admin/safety-reports/${encodeURIComponent(b.dataset.rid)}`, { status: b.dataset.safetypatch }); S.busyKey = ''; load(); }
    catch (err) { S.busyKey = ''; b.disabled = false; rowErr(b, err.message); }
  }));
  /* Member restriction — POST the members moderate route with
     {action:'mute'} and NO minutes, so the server's own 60-minute
     default applies (the label says exactly that). Owner-gated
     server-side; a refusal surfaces in the row. Arm-to-confirm,
     like every destructive control on this desk. */
  view.querySelectorAll('[data-membermute]').forEach((b) => b.addEventListener('click', async () => {
    if (!b.classList.contains('armed')) {
      b.classList.add('armed');
      b.textContent = 'CONFIRM — MUTE THIS MEMBER FOR 1 HOUR';
      return;
    }
    if (S.busyKey) return; S.busyKey = 'm' + b.dataset.membermute; b.disabled = true;
    try { await apiJson('POST', `/api/community/admin/members/${encodeURIComponent(b.dataset.membermute)}/moderate`, { action: 'mute' }); S.busyKey = ''; load(); }
    catch (err) { S.busyKey = ''; b.disabled = false; b.classList.remove('armed'); b.textContent = 'Mute member — 1 hour'; rowErr(b, err.message); }
  }));
  /* Held-content restores — the rejected-content family (M-4). */
  view.querySelectorAll('[data-restorepost]').forEach((b) => b.addEventListener('click', async () => {
    if (S.busyKey) return; S.busyKey = 'rp' + b.dataset.restorepost; b.disabled = true;
    try { await apiJson('POST', `/api/community/admin/rejected-content/${encodeURIComponent(b.dataset.restorepost)}/restore`); S.busyKey = ''; load(); }
    catch (err) { S.busyKey = ''; b.disabled = false; rowErr(b, err.message); }
  }));
  view.querySelectorAll('[data-restorecomment]').forEach((b) => b.addEventListener('click', async () => {
    if (S.busyKey) return; S.busyKey = 'rc' + b.dataset.restorecomment; b.disabled = true;
    try { await apiJson('PATCH', `/api/community/admin/rejected-content/comments/${encodeURIComponent(b.dataset.restorecomment)}/restore`); S.busyKey = ''; load(); }
    catch (err) { S.busyKey = ''; b.disabled = false; rowErr(b, err.message); }
  }));
  /* Post-report dismiss (M-2): the DELETE on the reports route
     stamps reviewed_at — reports only, content untouched. The
     label says so; the arm step repeats it before the call. */
  view.querySelectorAll('[data-reportdelete]').forEach((b) => b.addEventListener('click', async () => {
    if (!b.classList.contains('armed')) {
      b.classList.add('armed');
      b.textContent = 'CONFIRM — DISMISS THESE REPORTS ONLY (THE POST IS NOT TOUCHED)';
      return;
    }
    if (S.busyKey) return; S.busyKey = 'd' + b.dataset.reportdelete; b.disabled = true;
    try { await apiJson('DELETE', `/api/community/admin/reports/${encodeURIComponent(b.dataset.reportdelete)}`); S.busyKey = ''; load(); }
    catch (err) { S.busyKey = ''; b.disabled = false; b.classList.remove('armed'); b.textContent = 'DISMISS — REPORTS ONLY'; rowErr(b, err.message); }
  }));
}
async function load() {
  let reports;
  try { reports = rowsOf(await apiJson('GET', '/api/community/admin/reports'), ['reports', 'items', 'rows']); }
  catch (err) {
    if (!isSignedIn()) { S.state = 'signin'; paint(); return; }
    if (err.status === 401 || err.status === 403) { S.state = 'denied'; S.err = err.message; paint(); return; }
    S.state = 'error'; S.err = err.message; paint(); return;
  }
  const grab = async (path, keys) => {
    try { return { rows: rowsOf(await apiJson('GET', path), keys), err: '' }; }
    catch (err) { return { rows: [], err: err.message }; }
  };
  const grabRejected = async () => {
    try {
      const j = await apiJson('GET', '/api/community/admin/rejected-content');
      return { posts: Array.isArray(j?.posts) ? j.posts : [], comments: Array.isArray(j?.comments) ? j.comments : [], err: '' };
    } catch (err) { return { posts: [], comments: [], err: err.message }; }
  };
  const [safety, userReports, rejected] = await Promise.all([
    grab('/api/community/admin/safety-reports', ['reports', 'items', 'rows', 'safetyReports']),
    grab('/api/community/admin/user-reports', ['reports', 'items', 'rows', 'userReports']),
    grabRejected(),
  ]);
  S.feeds = { reports, reportsErr: '', safety: safety.rows, safetyErr: safety.err, userReports: userReports.rows, userErr: userReports.err, rejectedPosts: rejected.posts, rejectedComments: rejected.comments, rejectedErr: rejected.err };
  S.state = 'ready'; paint();
}
export function render(view, ctx) {
  S.root = view; S.state = 'loading'; S.feeds = null; S.busyKey = '';
  paint(); load();
}
