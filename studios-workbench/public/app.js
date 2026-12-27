// 16:3 FAITH STUDIOS Workbench front end. (Faith twin of the KAIRO
// STUDIOS front end — same player law, same views; Faith copy + seed.)
// Player law (design §8): ONE media element, one state machine, immutable
// queue snapshot, advance on `ended` exactly once (guarded), preload of
// the next item by range-warming its byte-range endpoint. Queue entries
// reference asset revisions (take ids), never expiring URLs.
const $ = (s) => document.querySelector(s);
const state = { data: null, label: '16:3 Faith Records', view: 'today' };

async function api(path, opts) {
  const r = await fetch(path, opts);
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || r.statusText);
  return j;
}
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = (s) => { s = Math.max(0, Math.floor(s || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

/* ---------------- player state machine ---------------- */
const audio = $('#player');
const Player = {
  queue: [], index: -1, status: 'idle', _advanceGuard: 0,
  setStatus(s) { this.status = s; $('#p-state').textContent = s; },
  playQueue(takeIds, start = 0) {
    this.queue = [...takeIds]; // immutable snapshot
    this.load(start, true);
  },
  load(i, autoplay) {
    if (i < 0 || i >= this.queue.length) { this.setStatus('ended'); return; }
    this.index = i;
    const take = state.data.takes.find((t) => t.id === this.queue[i]);
    const track = state.data.tracks.find((t) => t.id === take?.track_id);
    this.setStatus('loading');
    audio.src = `/media/${take.id}`; // revision reference, not a signed URL
    $('#p-title').textContent = track ? track.title : take.id;
    $('#p-sub').textContent = `${track?.artist || ''} · ${take.engine || ''} ${take.model_version || ''} · sha ${take.asset.sha256.slice(0, 8)}`;
    $('#p-play').textContent = '⏸';
    if (autoplay) audio.play().catch(() => this.setStatus('error'));
    this.preloadNext();
  },
  preloadNext() {
    const next = this.queue[this.index + 1];
    if (!next) return;
    fetch(`/media/${next}`, { headers: { Range: 'bytes=0-65535' } }).catch(() => {}); // warm bytes; never a second playing element
  },
  advance() {
    const now = Date.now();
    if (now - this._advanceGuard < 400) return; // duplicate `ended` protection
    this._advanceGuard = now;
    this.setStatus('advancing');
    this.load(this.index + 1, true);
  },
  next() { this.load(this.index + 1, true); },
  prev() { this.load(this.index - 1, true); },
};
audio.addEventListener('ended', () => Player.advance());
audio.addEventListener('playing', () => Player.setStatus('playing'));
audio.addEventListener('pause', () => { if (Player.status !== 'advancing') Player.setStatus('paused'); });
audio.addEventListener('waiting', () => Player.setStatus('retrying'));
audio.addEventListener('error', () => Player.setStatus('error'));
audio.addEventListener('timeupdate', () => {
  if (audio.duration) { $('#p-seek').value = Math.floor((audio.currentTime / audio.duration) * 1000); $('#p-cur').textContent = fmt(audio.currentTime); $('#p-dur').textContent = fmt(audio.duration); }
});
$('#p-play').onclick = () => { if (audio.paused) { audio.play(); $('#p-play').textContent = '⏸'; } else { audio.pause(); $('#p-play').textContent = '▶'; } };
$('#p-next').onclick = () => Player.next();
$('#p-prev').onclick = () => Player.prev();
$('#p-seek').oninput = (e) => { if (audio.duration) audio.currentTime = (e.target.value / 1000) * audio.duration; };

/* ---------------- views ---------------- */
function trackOf(take) { return state.data.tracks.find((t) => t.id === take.track_id); }
function visibleTracks() { return state.data.tracks.filter((t) => !state.label || t.label === state.label); }

function renderToday() {
  const d = state.data;
  const staged = d.jobs.filter((j) => j.state === 'staged');
  const queued = d.jobs.filter((j) => j.state === 'queued');
  const rejected = d.takes.filter((t) => t.state === 'rejected');
  const ws = d.worker_status || { online: false, banner: 'WORKER OFFLINE — YOUR JOBS ARE SAVED', counts: {} };
  $('#view-today').innerHTML = `
    <h1>Today at Faith Studios</h1>
    <p class="sub">Watchable production — real work only. ${esc(d.access_posture)}.</p>
    ${ws.online
      ? `<div class="card" style="border-color:#274d36;margin-bottom:14px"><h3>● Engine online</h3><div class="meta">Active claim: ${esc(ws.active_claim?.job_id || 'none')} · last heartbeat ${esc(ws.last_heartbeat_at || '')} · spend by class: ${esc(JSON.stringify(ws.spent_by_class || {}))}</div></div>`
      : `<div class="card" style="border-color:#57451c;margin-bottom:14px"><h3>${esc(ws.banner)}</h3><div class="meta">No worker heartbeat in the last minute. Queued work is durable in the transport ledger — nothing is lost, nothing is faked. States: ${esc(JSON.stringify(ws.counts))}</div></div>`}
    <div class="cards">
      <div class="card"><h3>${d.counts.research_jobs} research jobs</h3><div class="meta">Faith's slice of the shared bake-off registry (Research workspace, verdict R2) — the four Faith pilot briefs × ACE-Step 1.5 · YuE v1 · HeartMuLa.</div></div>
      <div class="card"><h3>${staged.length} staged jobs</h3><div class="meta">${staged.length ? esc([...new Set(staged.map((j) => j.brief_id))].join(' · ')) : 'Nothing staged.'}</div></div>
      <div class="card"><h3>${queued.length} queued jobs</h3><div class="meta">Created in this Workbench, sitting in the GCS outbox.</div></div>
      <div class="card"><h3>${rejected.length} rejected takes</h3><div class="meta">Every rejection carries R1 failure reasons — the corpus's negative signal is kept, not deleted.</div></div>
      <div class="card"><h3>${d.counts.artists} census artists</h3><div class="meta">16:3 Faith Records Tone Census VoiceProfiles feed the Create artist picker.</div></div>
      <div class="card"><h3>${d.counts.decisions} keeper decisions</h3><div class="meta">Append-only KeeperDecision log is the authority; the keeper is its projection. Keepers feed the 163faith.com site + DistroKid pipeline.</div></div>
    </div>
    <h2>Production events</h2>
    ${d.events.map((e) => `<div class="event"><b>${esc(e.kind)}</b> · ${esc(new Date(e.at).toLocaleString())}<br>${esc(JSON.stringify(e.payload))}</div>`).join('') || '<p class="sub">No events yet.</p>'}`;
}

function renderQueue() {
  const d = state.data;
  const rows = d.jobs.map((j) => `<tr><td>${esc(j.job_id)}</td><td>${esc(j.stage)}</td><td>${esc(j.model_id)}</td><td>${esc(j.vocalist || '—')}</td><td><span class="chip ${j.state === 'staged' ? 'blue' : 'ok'}">${esc(j.state)}</span></td><td>${esc(j.source || '')}</td></tr>`).join('');
  const hist = Object.entries(d.queue_history.by_brief).map(([k, v]) => `<span class="chip">${esc(k)} × ${v}</span>`).join('');
  const trows = (d.transport_jobs || []).map((j) => `<tr><td>${esc(j.job_id)}</td><td>${esc(j.scheduling_class)}</td><td><span class="chip ${j.state === 'READY FOR REVIEW' ? 'ok' : j.state === 'FAILED' || j.state === 'QUARANTINED' ? 'bad' : 'blue'}">${esc(j.state)}</span></td><td>${j.claim ? `${esc(j.claim.worker_id)} · gen ${j.claim.generation}` : '—'}</td><td><button class="ghost" onclick="cancelTransport('${esc(j.job_id)}')">Cancel</button></td></tr>`).join('');
  $('#view-queue').innerHTML = `
    <h1>Queue — the floor</h1><p class="sub">Live status for Workbench jobs; the 411-job bake-off registry rides below as research history (isolated budget, lower priority).</p>
    <h2>Transport ledger (R1–R7)</h2>
    <table><tr><th>Job</th><th>Class</th><th>Honest state</th><th>Claim</th><th>Stop</th></tr>${trows || '<tr><td colspan="5">No transport jobs yet.</td></tr>'}</table>
    <p><button class="ghost" onclick="fleetStop(true)">⛔ Fleet emergency stop</button> <button class="ghost" onclick="fleetStop(false)">Resume fleet</button></p>
    <h2>Outbox jobs</h2>
    <table><tr><th>Job</th><th>Stage</th><th>Engine</th><th>Vocalist</th><th>State</th><th>Source</th></tr>${rows || '<tr><td colspan="6">No workbench jobs yet — create one.</td></tr>'}</table>
    <h2>Research registry — ${d.queue_history.total} jobs</h2><p>${hist}</p>
    <p class="sub">${esc(d.queue_history.note)}</p>`;
}

function renderReview() {
  const d = state.data;
  const takes = d.takes.filter((t) => !state.label || trackOf(t)?.label === state.label);
  $('#review-badge').textContent = takes.filter((t) => t.state === 'unreviewed').length || '';
  $('#view-review').innerHTML = `
    <h1>Listen &amp; Decide</h1><p class="sub">Slice 1 + Keeper Desk: hash-verified takes, one player, append-only decisions. A keeper is bound to the take's final mix hash.</p>
    ${takes.map((t) => { const tr = trackOf(t); const keeper = d.decisions.find((x) => x.take_id === t.id && (x.action === 'designate' || x.action === 'supersede')); return `
    <div class="card" style="margin-bottom:12px">
      <h3>${esc(tr?.title || t.id)} <span class="chip ${t.state === 'rejected' ? 'bad' : t.state === 'keeper' ? 'ok' : 'blue'}">${esc(t.state)}</span></h3>
      <div class="meta">${esc(tr?.artist || '')} · ${esc(t.engine || '')} ${esc(t.model_version || '')} · ${esc(t.asset.format)} · ${t.asset.duration_s ? fmt(t.asset.duration_s) : ''} · sha256 ${esc(t.asset.sha256.slice(0, 16))}… · ${esc(t.eligibility_tag)}</div>
      ${t.rejection ? `<p>${t.rejection.reasons.map((r) => `<span class="chip bad">${esc(r)}</span>`).join('')}<br><span class="meta">${esc(t.rejection.note)}</span></p>` : ''}
      <p>
        <button class="act" onclick="playTake('${t.id}')">▶ Play</button>
        <button class="ghost" onclick="playAll()">Play stack</button>
        <button class="act" onclick="decide('designate','${t.id}')" ${t.state === 'rejected' || t.state === 'keeper' ? 'disabled' : ''}>Designate keeper</button>
        <button class="ghost" onclick="rejectTake('${t.id}')">Reject…</button>
        <button class="ghost" onclick="decide('veto','${t.id}')">Founder veto</button>
      </p>
      ${tr ? `<details><summary>Lyrics (${esc(tr.lyrics_version || 'v1')})</summary><div class="lyrics" id="lyr-${t.id}">${tr.lyrics ? esc(tr.lyrics) : `Lyrics live with the brief of record — ${esc(tr.brief_id)}.`}</div></details>` : ''}
    </div>`; }).join('') || '<p class="sub">No takes in this label yet.</p>'}`;
}
window.cancelTransport = async (jobId) => { try { await api('/api/transport/cancel', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ job_id: jobId }) }); await refresh(); } catch (e) { alert(e.message); } };
window.fleetStop = async (stopped) => { try { await api('/api/transport/stop', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ stopped }) }); await refresh(); } catch (e) { alert(e.message); } };
window.playTake = (id) => Player.playQueue([id]);
window.playAll = () => Player.playQueue(state.data.takes.map((t) => t.id));
window.decide = async (action, takeId) => {
  const take = state.data.takes.find((t) => t.id === takeId);
  try {
    await api('/api/decisions', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action, track_id: take.track_id, take_id: takeId, actor: action === 'veto' ? 'Jeremy Mills (founder)' : 'ops', reason: '' }) });
    await refresh();
  } catch (e) { alert(e.message); }
};
window.rejectTake = async (takeId) => {
  const reasons = prompt(`R1 failure reasons (comma-separated):\n${state.data.failure_vocab.join(', ')}`, 'ARTISTIC_VETO');
  if (!reasons) return;
  const take = state.data.takes.find((t) => t.id === takeId);
  try {
    await api('/api/decisions', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'reject', track_id: take.track_id, take_id: takeId, actor: 'ops', reasons: reasons.split(',').map((s) => s.trim()) }) });
    await refresh();
  } catch (e) { alert(e.message); }
};

function renderLibrary() {
  const rows = visibleTracks().map((t) => `<tr><td>${esc(t.title)}</td><td>${esc(t.artist)}</td><td>${esc(t.label)}</td><td>${esc(t.genre_class)}</td><td>${esc(t.key)} · ${t.bpm} BPM · ${fmt(t.duration_s)}</td><td><span class="chip blue">${esc(t.state)}</span></td><td>${t.current_keeper_take_id ? '<span class="chip ok">keeper set</span>' : '—'}</td></tr>`).join('');
  $('#view-library').innerHTML = `<h1>Library</h1><p class="sub">Albums complete at 15 tracks minimum; a track earns a keeper only through Listen &amp; Decide.</p>
    <table><tr><th>Title</th><th>Artist</th><th>Label</th><th>Genre</th><th>Grid</th><th>State</th><th>Keeper</th></tr>${rows}</table>`;
}

async function renderCreate() {
  const artists = state.data ? state.data.artistsCache || [] : [];
  $('#view-create').innerHTML = `
    <h1>Create</h1><p class="sub">Brief-true front door. The preview is the exact harness job JSON the box already runs; queueing writes canonical job files to the GCS outbox.</p>
    <form class="grid" id="create-form">
      <label>Artist (Tone Census VoiceProfile)
        <input id="f-artist" list="artist-list" placeholder="Start typing — e.g. Miriam Shiloh" required>
        <datalist id="artist-list">${artists.map((a) => `<option value="${esc(a.name)}" data-slug="${esc(a.slug)}">`).join('')}</datalist>
      </label>
      <label>Guest artist (optional)<input id="f-guest" list="artist-list" placeholder="Designated guest"></label>
      <label>Title<input id="f-title" required placeholder="Song title"></label>
      <label>Genre class<input id="f-genre" required placeholder="soul ballad / orchestral soul"></label>
      <label class="full">Style tags (mode-map aware — assign the artist's census modes)<input id="f-tags" required placeholder="sung soul ballad, sparse piano, intimate male singing, powerful sung chorus"></label>
      <label>Key<input id="f-key" value="G major" required></label>
      <label>Tempo (BPM)<input id="f-bpm" type="number" value="72" required></label>
      <label>Bars (duration = bars × beats × 60/BPM)<input id="f-bars" type="number" value="60" required></label>
      <label>Beats per bar<input id="f-beats" type="number" value="4" required></label>
      <label class="full">Lyrics (bracketed sections, one vocalist per section)
        <textarea id="f-lyrics" rows="9" placeholder="[Verse 1] — Mode: soft singing&#10;..."></textarea></label>
      <label class="full">Section map (one line per section: bars | name | mode)
        <textarea id="f-sections" rows="4" placeholder="8 | Verse 1 | Soft singing (confession)&#10;8 | Chorus | Power singing"></textarea></label>
    </form>
    <p><button class="act" id="btn-preview">Preview job JSON</button> <button class="ghost" id="btn-queue">Queue jobs → outbox</button> <span id="create-msg" class="sub"></span></p>
    <div id="preview"></div>
    <h2>Album batch</h2>
    <p class="sub">Batch over the Library's tracks with the shared brief above. Keepers are auto-protected. The pre-submit summary shows tracks, attempts, est. GPU time, est. cost and your authorized max before anything fires.</p>
    <form class="grid">
      <label>Batch mode
        <select id="b-mode"><option value="all">Whole album (all tracks)</option><option value="missing">Missing tracks only</option><option value="retry_failed">Retry failed</option><option value="regen_rejects">Regenerate selected rejects</option></select></label>
      <label>Attempts per track<input id="b-attempts" type="number" value="1" min="1" max="8"></label>
      <label>Authorized max (USD)<input id="b-max" type="number" step="0.01" value="5"></label>
    </form>
    <p><button class="act" id="btn-batch-preview">Pre-submit summary</button> <button class="ghost" id="btn-batch">Submit batch</button> <span id="batch-msg" class="sub"></span></p>
    <div id="batch-summary"></div>`;
  const briefFromForm = () => {
    const name = $('#f-artist').value;
    const a = artists.find((x) => x.name === name) || { slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), label: '16:3 Faith Records' };
    const guestName = $('#f-guest').value || null;
    const g = guestName ? artists.find((x) => x.name === guestName) : null;
    const sections = $('#f-sections').value.split('\n').filter(Boolean).map((line) => { const [bars, nm, mode] = line.split('|').map((s) => s.trim()); return { bars, name: nm, mode, vocalist: name }; });
    return {
      brief_id: `KS-WB-${Date.now().toString(36).toUpperCase()}`, title: $('#f-title').value, artist: name, artist_slug: a.slug,
      label: a.label, genre_class: $('#f-genre').value, style_tags: $('#f-tags').value, key: $('#f-key').value,
      bpm: Number($('#f-bpm').value), bars: Number($('#f-bars').value), beats_per_bar: Number($('#f-beats').value),
      time_signature: '4/4', lyrics: $('#f-lyrics').value || null, lyrics_version: 'v1',
      lyrics_authorship: 'house — workbench, independently authored', guest_artist: guestName, guest_slug: g?.slug || null,
      seed: 20261227, sections,
    };
  };
  $('#btn-preview').onclick = async () => {
    try { const out = await api('/api/jobs/preview', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(briefFromForm()) });
      $('#preview').innerHTML = `<h2>Job preview — duration ${out.duration_s}s · ${out.jobs.length} jobs</h2><pre class="job">${esc(JSON.stringify(out.jobs[0], null, 1))}</pre>`;
    } catch (e) { alert(e.message); }
  };
  $('#btn-queue').onclick = async () => {
    try { const out = await api('/api/jobs', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(briefFromForm()) });
      $('#create-msg').textContent = `Queued ${out.jobs.length} jobs (${out.duration_s}s) → ${out.outbox}. Push with: npm run sync`;
      await refresh();
    } catch (e) { alert(e.message); }
  };
  const batchPayload = () => {
    const shared = briefFromForm();
    return { shared, tracks: state.data.tracks, mode: $('#b-mode').value, attempts: Number($('#b-attempts').value), authorized_max_usd: Number($('#b-max').value) };
  };
  const showSummary = (s) => { $('#batch-summary').innerHTML = `<div class="card"><h3>Pre-submit summary</h3><div class="meta">Tracks: ${s.track_count} · Attempts/track: ${s.attempts_per_track} · Jobs: ${s.job_count} · Est. GPU time: ${Math.round(s.est_gpu_seconds / 60)} min · Est. cost: $${s.est_cost_usd} · Authorized max: $${s.authorized_max_usd} · Keepers protected: ${s.protected_keepers}</div></div>`; };
  $('#btn-batch-preview').onclick = async () => {
    try { const out = await api('/api/batches/preview', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(batchPayload()) }); showSummary(out.summary); }
    catch (e) { alert(e.message); }
  };
  $('#btn-batch').onclick = async () => {
    try { const out = await api('/api/batches', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(batchPayload()) }); showSummary(out.summary); $('#batch-msg').textContent = `Submitted — ${out.jobs_written} job files written to the outbox.`; await refresh(); }
    catch (e) { alert(e.message); }
  };
}

async function refresh() {
  state.data = await api('/api/state');
  if (!state.data.artistsCache) {
    // Faith twin is label-scoped: the picker carries 16:3 Faith Records only.
    const f = await api('/api/artists?label=16%3A3%20Faith%20Records');
    state.data.artistsCache = f.artists;
  }
  renderToday(); renderQueue(); renderReview(); renderLibrary();
  if (state.view === 'create') renderCreate();
}
document.querySelectorAll('#sidebar nav button').forEach((b) => b.onclick = () => {
  document.querySelectorAll('#sidebar nav button').forEach((x) => x.classList.remove('active'));
  b.classList.add('active');
  state.view = b.dataset.view;
  document.querySelectorAll('.view').forEach((v) => v.classList.add('hidden'));
  $(`#view-${state.view}`).classList.remove('hidden');
  if (state.view === 'create') renderCreate();
});
$('#label-switch').onchange = (e) => { state.label = e.target.value; renderReview(); renderLibrary(); };
refresh().catch((e) => { document.body.insertAdjacentHTML('beforeend', `<p style="padding:20px;color:#ff6b5e">${esc(e.message)}</p>`); });
