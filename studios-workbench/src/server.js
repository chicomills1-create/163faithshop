// FAITH STUDIOS Workbench — server. (Faith twin of the KAIRO STUDIOS
// Workbench: same system, same contract, 16:3 Faith Records skin and
// seed. See ../DESIGN-DELTA.md in the packet folder for every delta.)
// ACCESS POSTURE (pre-Identity, design §11.1 interim stage): binds
// 127.0.0.1 ONLY by default and, when WORKBENCH_TOKEN is set, requires it
// on every API/media request. This is a local/dev gate, clearly marked in
// the UI. It is NOT the production posture: the target is the Kairo
// Identity ops pool with passkey step-up for privileged actions. Never
// expose this server publicly in this posture.
import { createServer } from 'node:http';
import { readFileSync, existsSync, createReadStream, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Store } from './lib/store.js';
import { ingestTake, sha256File, sha256Buffer } from './lib/contract.js';
import { designateKeeper, rejectTake, vetoTake, currentKeeper } from './lib/keeper.js';
import { compileJobs, compileBatch, renderBriefMarkdown } from './lib/compiler.js';
import { DossierRegistry, CompositionRegistry } from './lib/dossiers.js';
import { compileInput } from './lib/input-compiler.js';
import { preflightReport } from './lib/preflight.js';
import { FAILURE_VOCAB } from './lib/vocab.js';
import { Transport } from './lib/transport.js';
import { randomUUID } from 'node:crypto';
import { authConfig, verifyClerkJwt, clerkUserEmail, allowlist, issueSessionCookie, readSession, revokeSession, clearSessionCookie, startEmailCode, attemptEmailCode, fetchSessionToken, putEmailFlow, getEmailFlow, deleteEmailFlow, rateLimitHit, issueFlowCookie, clearFlowCookie, readFlowId, EMAIL_FLOW_TTL_MS, EMAIL_FLOW_MAX_ATTEMPTS, ClerkFlowError } from './lib/auth.js';

const WB = join(dirname(fileURLToPath(import.meta.url)), '..');
// Render sets PORT and expects 0.0.0.0; local dev defaults to loopback.
const HOST = process.env.WORKBENCH_HOST || (process.env.PORT ? '0.0.0.0' : '127.0.0.1');
const PORT = Number(process.env.PORT || process.env.WORKBENCH_PORT || 4310);
const TOKEN = process.env.WORKBENCH_TOKEN || '';
const store = new Store(join(WB, 'data', 'store.json'));
if (!existsSync(join(WB, 'data', 'store.json'))) store.save();
// Slice 2 registries (input compiler + preflight): dossiers and
// compositions of record, loaded from their own data files — the
// store's seeded state is never touched by the Slice 2 lane.
const dossierRegistry = DossierRegistry.load(WB);
const compositionRegistry = CompositionRegistry.load(WB);
const transport = new Transport(store.data.transport);
store.data.transport = transport.state;
const OUTBOX = join(WB, 'outbox');
const WORKSPACE_OF_LABEL = { 'Kairobot Records': 'kairobot-records', '16:3 Faith Records': 'faith-records' };

function manifestFor(brief, job, briefMarkdown) {
  return {
    workspace_id: WORKSPACE_OF_LABEL[brief.label] || 'faith-records',
    label: WORKSPACE_OF_LABEL[brief.label] || 'faith-records',
    artist_id: brief.artist_slug, track_id: brief.brief_id, model_id: job.model_id,
    adapter_version: job.model_version, prompt: job.params.tags,
    lyrics_version: brief.lyrics_version || 'v1', lyrics_text: brief.lyrics || '(instrumental — declared)',
    section_vocal_delivery: (brief.sections && brief.sections.length ? brief.sections : [{ name: 'Full', mode: 'as briefed' }])
      .map((s) => ({ section: s.name, vocalist: s.vocalist || brief.artist, mode: s.mode || 'as briefed' })),
    arrangement: { key: brief.key, bpm: brief.bpm, time_signature: brief.time_signature || '4/4', bars: brief.bars },
    duration_s: job.params.duration_s, voice_profile_version: `vp_${brief.artist_slug}:1`,
    rights_disposition: 'house-engine', attempt_limit: 4, approved_budget_usd: 1.0,
    input_hashes: { brief_sha256: sha256Buffer(Buffer.from(briefMarkdown)), job_sha256: sha256Buffer(Buffer.from(JSON.stringify(job))) },
  };
}
function submitToTransport(brief, job, briefMarkdown) {
  try {
    const { duplicate } = transport.submit({
      job_id: job.job_id, idempotency_key: `${job.brief_id}:${job.stage}:a${job.attempt}`,
      scheduling_class: 'routine', est_cost_usd: 0.05, manifest: manifestFor(brief, job, briefMarkdown),
    });
    return duplicate ? 'QUEUED (idempotent)' : 'QUEUED';
  } catch (e) {
    return `QUARANTINED: ${e.message}`;
  }
}

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.m4a': 'audio/mp4', '.svg': 'image/svg+xml' };

function json(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, { 'content-type': 'application/json', 'content-length': Buffer.byteLength(body) });
  res.end(body);
}
async function bodyJson(req) {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  return chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {};
}
function authed(req) {
  // Deployed posture: Clerk session cookie (auth.js). Local dev fallback:
  // loopback + optional shared token. The gate is server-side either way —
  // the UI hiding a button is never the control.
  if (authConfig().provider === 'clerk-email-code') return !!readSession(req);
  if (!TOKEN) return true;
  return req.headers['x-ops-token'] === TOKEN;
}

// Byte-range media endpoint (verdict §5): queue entries reference asset
// revisions (take ids), never expiring URLs; ranges keep playback
// continuity and let the player preload/advance without a new element.
function serveMedia(req, res, take) {
  const path = take.asset.path;
  if (!existsSync(path)) return json(res, 404, { error: 'asset missing on disk' });
  // Verify the served bytes are still the ingested revision.
  if (sha256File(path) !== take.asset.sha256) return json(res, 409, { error: 'asset bytes differ from ingested hash — revision changed' });
  const size = statSync(path).size;
  const type = MIME[extname(path).toLowerCase()] || 'application/octet-stream';
  const range = req.headers.range;
  if (range) {
    const m = /bytes=(\d*)-(\d*)/.exec(range);
    if (!m) { res.writeHead(416, { 'content-range': `bytes */${size}` }); return res.end(); }
    const start = m[1] === '' ? Math.max(0, size - Number(m[2])) : Number(m[1]);
    const end = m[2] === '' || m[1] === '' ? size - 1 : Math.min(Number(m[2]), size - 1);
    res.writeHead(206, { 'content-type': type, 'content-range': `bytes ${start}-${end}/${size}`, 'accept-ranges': 'bytes', 'content-length': end - start + 1 });
    return createReadStream(path, { start, end }).pipe(res);
  }
  res.writeHead(200, { 'content-type': type, 'accept-ranges': 'bytes', 'content-length': size });
  return createReadStream(path).pipe(res);
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const p = url.pathname;
  try {
    // Public gate surface only: config + the Clerk email-code exchange.
    if (p === '/api/config') return json(res, 200, authConfig());
    if (p === '/api/auth/clerk' && req.method === 'POST') {
      const { token } = await bodyJson(req);
      const payload = await verifyClerkJwt(token);
      const email = await clerkUserEmail(payload.sub);
      if (!email || !allowlist().includes(email.toLowerCase())) {
        return json(res, 403, { error: 'not on the ops allowlist' });
      }
      res.setHeader('set-cookie', issueSessionCookie({ id: payload.sub, email }));
      return json(res, 200, { ok: true, email });
    }
    // Server-side email-code flow (round 2, FAITH PORT staged
    // 2026-12-27): the browser never talks to Clerk — this server runs
    // the FAPI flow itself (see lib/auth.js for the origin-lock
    // evidence). Same allowlist, same session issuance as the exchange
    // above. Identical to the Kairo twin's round-2 routes.
    if (p === '/api/auth/email/start' && req.method === 'POST') {
      if (authConfig().provider !== 'clerk-email-code') return json(res, 400, { error: 'email sign-in is not configured on this host' });
      const { email: rawEmail } = await bodyJson(req);
      const email = String(rawEmail || '').trim().toLowerCase();
      const ip = req.socket?.remoteAddress || 'unknown';
      if (rateLimitHit(`start:ip:${ip}`, 15, EMAIL_FLOW_TTL_MS) || (email && rateLimitHit(`start:email:${email}`, 5, EMAIL_FLOW_TTL_MS))) {
        return json(res, 429, { error: 'Too many code requests — wait a few minutes, then try again.' });
      }
      if (!email || !allowlist().includes(email)) return json(res, 403, { error: 'not on the ops allowlist' });
      try {
        const started = await startEmailCode(email);
        const flowId = randomUUID();
        putEmailFlow(flowId, {
          email, signInId: started.signInId, jar: started.jar, attempts: 0,
          expiresAtMs: Math.min(Date.now() + EMAIL_FLOW_TTL_MS, started.expireAt || Infinity),
        });
        res.setHeader('set-cookie', issueFlowCookie(flowId));
        return json(res, 200, { ok: true });
      } catch (e) {
        return json(res, 400, { error: e.message, code: e instanceof ClerkFlowError ? e.clerkCode : null });
      }
    }
    if (p === '/api/auth/email/verify' && req.method === 'POST') {
      const flowId = readFlowId(req);
      const flow = flowId ? getEmailFlow(flowId) : null;
      if (!flow) {
        res.setHeader('set-cookie', clearFlowCookie());
        return json(res, 400, { error: 'That code has expired — request a new one.', code: 'FLOW_EXPIRED' });
      }
      const { code } = await bodyJson(req);
      const digits = String(code || '').trim();
      if (!/^\d{6}$/.test(digits)) return json(res, 400, { error: 'Enter the 6-digit code from the email.' });
      if (flow.attempts >= EMAIL_FLOW_MAX_ATTEMPTS) {
        deleteEmailFlow(flowId);
        res.setHeader('set-cookie', clearFlowCookie());
        return json(res, 429, { error: 'Too many incorrect codes — request a new one.', code: 'FLOW_EXPIRED' });
      }
      try {
        const out = await attemptEmailCode(flow, digits);
        if (!out.sessionId) return json(res, 400, { error: `Sign-in not complete (status: ${out.status}).` });
        const token = await fetchSessionToken(flow, out.sessionId);
        const payload = await verifyClerkJwt(token);
        const email = await clerkUserEmail(payload.sub);
        if (!email || !allowlist().includes(email.toLowerCase())) return json(res, 403, { error: 'not on the ops allowlist' });
        deleteEmailFlow(flowId);
        res.setHeader('set-cookie', [clearFlowCookie(), issueSessionCookie({ id: payload.sub, email })]);
        return json(res, 200, { ok: true, email });
      } catch (e) {
        if (e instanceof ClerkFlowError && e.clerkCode === 'form_code_incorrect') {
          flow.attempts += 1;
          return json(res, 401, { error: 'Incorrect code — check the newest email and try again.', code: e.clerkCode });
        }
        return json(res, 400, { error: e.message, code: e instanceof ClerkFlowError ? e.clerkCode : null });
      }
    }
    if (p === '/api/auth/logout' && req.method === 'POST') {
      // Server-side invalidation FIRST (the presented credential is
      // dead from this moment, on every route), then clear the cookie.
      const revoked = revokeSession(req);
      res.setHeader('set-cookie', clearSessionCookie());
      return json(res, 200, { ok: true, revoked });
    }
    if ((p.startsWith('/api/') || p.startsWith('/media/')) && p !== '/api/me') {
      if (!authed(req)) return json(res, 401, { error: 'sign-in required (Clerk email-code gate)' });
    }
    if (p === '/api/me') {
      const s = readSession(req);
      return json(res, s ? 200 : 401, s ? { email: s.email, sub: s.sub } : { error: 'not signed in' });
    }
    if (p === '/api/state') {
      const d = store.data;
      return json(res, 200, {
        brand: '16:3 FAITH STUDIOS',
        access_posture: authConfig().provider === 'clerk-email-code' ? 'Clerk email-code gate (interim; → house Identity ops pool)' : 'local dev gate (loopback) — Clerk not configured on this host',
        failure_vocab: FAILURE_VOCAB,
        counts: { artists: d.artists.length, tracks: d.tracks.length, takes: d.takes.length, decisions: d.decisions.length, jobs: d.jobs.length, research_jobs: d.queue_history.total },
        tracks: d.tracks, takes: d.takes, decisions: d.decisions, jobs: d.jobs,
        queue_history: d.queue_history, events: d.events.slice(-30).reverse(),
        transport_jobs: transport.state.jobs, worker_status: transport.workerStatus(),
      });
    }
    if (p === '/api/artists') {
      const q = (url.searchParams.get('q') || '').toLowerCase();
      const label = url.searchParams.get('label') || '';
      const list = store.data.artists.filter((a) => (!q || a.name.toLowerCase().includes(q) || a.slug.includes(q)) && (!label || a.label === label));
      return json(res, 200, { artists: list.slice(0, 600), total: list.length });
    }
    if (p === '/api/dossiers' && req.method === 'GET') {
      return json(res, 200, { dossiers: dossierRegistry.list(), compositions: compositionRegistry.list() });
    }
    if (p === '/api/input/compile' && req.method === 'POST') {
      // Slice 2: dossier + composition → engine payload. Compile ONLY —
      // this route queues nothing and fires nothing; production stays
      // frozen until EARS qualifies and firing is separately authorized.
      const { brief_id, engine = 'ace-step', seed = null, reference_audio = null } = await bodyJson(req);
      const track = store.data.tracks.find((x) => x.brief_id === brief_id);
      if (!track) return json(res, 404, { error: `unknown brief_id: ${brief_id}` });
      const composition = compositionRegistry.get(brief_id);
      if (!composition) return json(res, 404, { error: `no composition of record for ${brief_id}`, code: 'COMPOSITION_MISSING' });
      const dossier = dossierRegistry.get(track.artist_slug);
      const payload = compileInput({ dossier, composition, engine, seed, reference_audio });
      store.event('input_compiled', { brief_id, engine, payload_id: payload.payload_id, input_hash: payload.input_hash });
      store.save();
      return json(res, 201, { payload });
    }
    if (p === '/api/input/preflight' && req.method === 'POST') {
      // The preflight report is the gate's product: 200 with the full
      // report; `blocked` carries the verdict (a report is not an error).
      const { payload, render = null } = await bodyJson(req);
      const report = preflightReport({ payload, registry: { artists: store.data.artists }, render });
      return json(res, 200, { report });
    }
    if (p === '/api/jobs/preview' && req.method === 'POST') {
      const brief = await bodyJson(req);
      const { duration_s, jobs } = compileJobs(brief);
      return json(res, 200, { duration_s, jobs });
    }
    if (p === '/api/jobs' && req.method === 'POST') {
      const brief = await bodyJson(req);
      const { duration_s, jobs } = compileJobs(brief);
      mkdirSync(join(OUTBOX, 'jobs'), { recursive: true });
      mkdirSync(join(OUTBOX, 'briefs'), { recursive: true });
      const md = renderBriefMarkdown(brief, duration_s);
      writeFileSync(join(OUTBOX, 'briefs', brief.brief_file || `${brief.brief_id.toLowerCase()}.md`), md);
      for (const job of jobs) {
        writeFileSync(join(OUTBOX, 'jobs', `${job.job_id}.json`), JSON.stringify(job, null, 1));
        const tState = submitToTransport(brief, job, md);
        store.data.jobs.push({ job_id: job.job_id, brief_id: job.brief_id, stage: job.stage, model_id: job.model_id, vocalist: job.vocalist, state: tState.toLowerCase(), source: 'workbench outbox → GCS transport' });
      }
      store.event('job_created', { brief_id: brief.brief_id, title: brief.title, jobs: jobs.length, duration_s });
      store.save();
      return json(res, 201, { duration_s, jobs, outbox: 'outbox/jobs/' });
    }
    if (p === '/api/batches/preview' && req.method === 'POST') {
      const { shared, tracks, mode, attempts, authorized_max_usd, include_keepers } = await bodyJson(req);
      const resolved = (tracks || []).map((t) => store.data.tracks.find((x) => x.brief_id === t.brief_id) || t);
      const { summary } = compileBatch(store.data, { shared, tracks: resolved, mode: mode || 'all', attempts: attempts || 1, authorized_max_usd, include_keepers: !!include_keepers });
      return json(res, 200, { summary });
    }
    if (p === '/api/batches' && req.method === 'POST') {
      const { shared, tracks, mode, attempts, authorized_max_usd, include_keepers } = await bodyJson(req);
      const resolved = (tracks || []).map((t) => store.data.tracks.find((x) => x.brief_id === t.brief_id) || t);
      const { summary, jobs, targets } = compileBatch(store.data, { shared, tracks: resolved, mode: mode || 'all', attempts: attempts || 1, authorized_max_usd, include_keepers: !!include_keepers });
      mkdirSync(join(OUTBOX, 'jobs'), { recursive: true });
      mkdirSync(join(OUTBOX, 'briefs'), { recursive: true });
      for (const t of targets) {
        const tj = jobs.filter((j) => j.brief_id === t.brief_id);
        const { duration_s } = compileJobs({ ...shared, ...t });
        const md = renderBriefMarkdown({ ...shared, ...t }, duration_s);
        writeFileSync(join(OUTBOX, 'briefs', `${t.brief_id.toLowerCase()}.md`), md);
        for (const job of tj) {
          writeFileSync(join(OUTBOX, 'jobs', `${job.job_id}.json`), JSON.stringify(job, null, 1));
          const tState = submitToTransport({ ...shared, ...t }, job, md);
          store.data.jobs.push({ job_id: job.job_id, brief_id: job.brief_id, stage: job.stage, model_id: job.model_id, vocalist: job.vocalist, state: tState.toLowerCase(), source: `batch (${summary.mode}) → GCS transport` });
        }
      }
      store.event('batch_created', summary);
      store.save();
      return json(res, 201, { summary, jobs_written: jobs.length });
    }
    if (p === '/api/transport' && req.method === 'GET') {
      return json(res, 200, { jobs: transport.state.jobs, worker_status: transport.workerStatus(), events: transport.state.events.slice(-30).reverse() });
    }
    if (p === '/api/transport/cancel' && req.method === 'POST') {
      const { job_id } = await bodyJson(req);
      const job = transport.cancel(job_id);
      store.save();
      return json(res, 200, { job });
    }
    if (p === '/api/transport/pause' && req.method === 'POST') {
      const { workspace_id, paused } = await bodyJson(req);
      transport.pauseWorkspace(workspace_id, paused !== false);
      store.save();
      return json(res, 200, { paused_workspaces: transport.state.paused_workspaces });
    }
    if (p === '/api/transport/stop' && req.method === 'POST') {
      const { stopped } = await bodyJson(req);
      transport.emergencyStop(stopped !== false);
      store.save();
      return json(res, 200, { fleet_stopped: transport.state.fleet_stopped });
    }
    if (p === '/api/ingest' && req.method === 'POST') {
      const input = await bodyJson(req);
      const take = ingestTake(input);
      store.data.takes.push(take);
      store.event('take_ingested', { take_id: take.id, track_id: take.track_id, sha256: take.asset.sha256 });
      store.save();
      return json(res, 201, { take });
    }
    if (p === '/api/decisions' && req.method === 'POST') {
      const { action, actor = 'ops', ...rest } = await bodyJson(req);
      let out;
      if (action === 'designate') out = designateKeeper(store, { actor, ...rest });
      else if (action === 'reject') out = rejectTake(store, { actor, ...rest });
      else if (action === 'veto') out = vetoTake(store, { actor, ...rest });
      else return json(res, 400, { error: `unknown action: ${action}` });
      store.event(`keeper_${action}`, { track_id: rest.track_id, take_id: rest.take_id, actor });
      store.save();
      return json(res, 201, { result: out, keeper: currentKeeper(store.decisions, rest.track_id || out.track_id) });
    }
    if (p.startsWith('/media/')) {
      const take = store.data.takes.find((t) => t.id === p.slice('/media/'.length));
      if (!take) return json(res, 404, { error: 'unknown take' });
      return serveMedia(req, res, take);
    }
    if (p.startsWith('/api/')) return json(res, 404, { error: 'unknown api route' });
    // static front end
    const file = p === '/' ? join(WB, 'public', 'index.html') : join(WB, 'public', p);
    if (!file.startsWith(join(WB, 'public')) || !existsSync(file)) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'content-type': MIME[extname(file).toLowerCase()] || 'application/octet-stream', 'x-robots-tag': 'noindex, nofollow' });
    return res.end(readFileSync(file));
  } catch (err) {
    return json(res, 400, { error: err.message, code: err.code || null });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`16:3 FAITH STUDIOS Workbench — http://${HOST}:${PORT} (pre-Identity dev gate; loopback by default)`);
});
