// Worker transport — re-sequence verdict R1–R7, implemented as the
// authoritative job-ledger logic. GCS carries requests + artifacts; this
// ledger is the authority (verdict: "DB job ledger authoritative").
// The claim protocol mirrors GCS semantics 1:1:
//   - a claim object is created ONLY if none exists (the local analog of
//     ifGenerationMatch=0 on the claim file) — creation is the atomic act;
//   - every claim carries a monotonically increasing generation;
//   - leases are 180s, renewable by heartbeat (30s cadence) with the
//     generation checked — a worker that lost ownership cannot write.
// The gsutil wiring lives in scripts/sync_gcs.mjs; this module is the
// state machine both sides obey.

export const JOB_STATES = Object.freeze([
  'SUBMITTED', 'QUEUED', 'CLAIMED', 'RENDERING', 'VALIDATING', 'READY FOR REVIEW',
  'RETRY WAIT', 'CANCEL REQUESTED', 'FAILED', 'CANCELED', 'QUARANTINED',
]);

// R6 scheduling classes + budget ceilings (USD). The bake-off's 411-job
// queue is its own protected class: this ledger refuses to mutate it.
export const CLASS_CEILINGS_USD = Object.freeze({
  qualification: 25,
  album_finishing: 25,
  routine: 25,
  background: 10,
  bakeoff: 0, // protected — untouchable, not a budget
});
export const ALLOWED_MODELS = Object.freeze(['ace-step-1.5', 'yue-v1', 'heartmula']);
export const LEASE_S = 180;
export const HEARTBEAT_S = 30;

// R3 complete-manifest pinning: ALL of these must be present before a
// manifest may publish. Reviewers see the submitted brief beside the audio.
export const MANIFEST_FIELDS = Object.freeze([
  'workspace_id', 'label', 'artist_id', 'track_id', 'model_id', 'adapter_version',
  'prompt', 'lyrics_version', 'lyrics_text', 'section_vocal_delivery',
  'arrangement', 'duration_s', 'voice_profile_version', 'rights_disposition',
  'attempt_limit', 'approved_budget_usd', 'input_hashes',
]);
const FORBIDDEN_KEYS = new Set(['command', 'cmd', 'shell', 'exec', 'script', 'executable', 'entrypoint', 'argv']);
const SHELL_CHARS = /[`$\\]|&&|\|\||;\s*(rm|sh|bash|curl|wget|python|node)\b/;

export function validateManifest(m) {
  if (!m || typeof m !== 'object' || Array.isArray(m)) throw new Error('manifest must be an object');
  for (const k of Object.keys(m)) {
    if (!MANIFEST_FIELDS.includes(k)) throw new Error(`manifest schema violation: unknown field "${k}" (strict schema, R7)`);
    if (FORBIDDEN_KEYS.has(k.toLowerCase())) throw new Error(`manifest refused: executable field "${k}" (R7 — no shell content in manifests)`);
  }
  for (const f of MANIFEST_FIELDS) {
    if (m[f] === undefined || m[f] === null || m[f] === '') throw new Error(`manifest incomplete: missing "${f}" (R3 complete-manifest pinning)`);
  }
  if (!ALLOWED_MODELS.includes(m.model_id)) throw new Error(`model not allowlisted: ${m.model_id} (R7)`);
  // Shell-content scan on every field except the lyrics themselves
  // (lyrics are sung text; they are never executed — and are scanned for
  // the executable KEY rule above like everything else).
  for (const [k, v] of Object.entries(m)) {
    if (k === 'lyrics_text') continue;
    const s = typeof v === 'string' ? v : JSON.stringify(v);
    if (SHELL_CHARS.test(s)) throw new Error(`manifest refused: shell-like content in "${k}" (R7)`);
  }
  if (!Array.isArray(m.section_vocal_delivery) || m.section_vocal_delivery.length === 0) {
    throw new Error('manifest incomplete: section_vocal_delivery must name a vocalist per section (R3)');
  }
  if (!m.input_hashes || typeof m.input_hashes !== 'object' || Object.keys(m.input_hashes).length === 0) {
    throw new Error('manifest incomplete: input_hashes required (R3)');
  }
  return m;
}

export class Transport {
  constructor(state) {
    this.state = state || { jobs: [], paused_workspaces: [], fleet_stopped: false, spent_by_class: {}, events: [] };
  }
  _event(kind, payload) { this.state.events.push({ kind, payload, at: new Date().toISOString() }); }
  _job(job_id) { return this.state.jobs.find((j) => j.job_id === job_id); }

  // R1 idempotency: same idempotency_key → the SAME job, never a second
  // execution. Intentional regeneration = a new attempt id + new key.
  submit({ job_id, idempotency_key, scheduling_class = 'routine', est_cost_usd = 0, manifest }) {
    validateManifest(manifest);
    if (scheduling_class === 'bakeoff') throw new Error('bake-off queue is a protected scheduling class — untouchable (R6)');
    if (!(scheduling_class in CLASS_CEILINGS_USD)) throw new Error(`unknown scheduling class: ${scheduling_class}`);
    if (manifest.workspace_id && manifest.label && manifest.workspace_id !== manifest.label) {
      throw new Error(`cross-label request rejected: workspace "${manifest.workspace_id}" vs label "${manifest.label}"`);
    }
    const existing = this.state.jobs.find((j) => j.idempotency_key === idempotency_key);
    if (existing) return { job: existing, duplicate: true };
    if (this.state.fleet_stopped) throw new Error('fleet emergency stop is active — submissions refused (R5)');
    const spent = this.state.spent_by_class[scheduling_class] || 0;
    if (spent + est_cost_usd > CLASS_CEILINGS_USD[scheduling_class]) {
      throw new Error(`over-budget: class "${scheduling_class}" ceiling $${CLASS_CEILINGS_USD[scheduling_class]} would be exceeded (spent $${spent}, est $${est_cost_usd})`);
    }
    const paused = this.state.paused_workspaces.includes(manifest.workspace_id);
    const job = {
      job_id, idempotency_key, scheduling_class, manifest,
      state: paused ? 'SUBMITTED' : 'QUEUED', // R4 honest states: a file existing ≠ rendering
      claim: null, attempts: 0, est_cost_usd, cost_usd: 0, history: [{ state: paused ? 'SUBMITTED' : 'QUEUED', at: new Date().toISOString() }],
    };
    this.state.jobs.push(job);
    this._event('transport_submit', { job_id, scheduling_class, duplicate: false });
    return { job, duplicate: false };
  }

  // Atomic claim: succeeds only when no live claim exists (the
  // ifGenerationMatch=0 analog). Expired leases may be reclaimed —
  // that is the worker-restart recovery path — with generation+1.
  claimNext(worker_id, now = Date.now()) {
    if (this.state.fleet_stopped) return null;
    for (const job of this.state.jobs) {
      if (job.state !== 'QUEUED' && job.state !== 'CLAIMED') continue;
      if (this.state.paused_workspaces.includes(job.manifest.workspace_id)) continue;
      if (job.claim && job.claim.lease_expires_at > now) continue; // live claim — owned
      const generation = (job.claim?.generation || 0) + 1; // monotonic
      job.claim = { worker_id, generation, claimed_at: now, heartbeat_at: now, lease_expires_at: now + LEASE_S * 1000 };
      job.state = 'CLAIMED';
      job.attempts += 1;
      job.history.push({ state: 'CLAIMED', worker_id, generation, at: new Date(now).toISOString() });
      this._event('transport_claim', { job_id: job.job_id, worker_id, generation });
      return job;
    }
    return null;
  }

  _assertOwner(job, worker_id, generation) {
    if (!job.claim || job.claim.worker_id !== worker_id || job.claim.generation !== generation) {
      throw new Error(`ownership lost: ${worker_id} gen ${generation} does not hold the claim on ${job.job_id} — write refused (R2)`);
    }
  }

  heartbeat(job_id, worker_id, generation, now = Date.now()) {
    const job = this._job(job_id);
    if (!job) throw new Error(`unknown job: ${job_id}`);
    this._assertOwner(job, worker_id, generation);
    job.claim.heartbeat_at = now;
    job.claim.lease_expires_at = now + LEASE_S * 1000;
    return job;
  }

  transition(job_id, worker_id, generation, to, { cost_usd } = {}) {
    const job = this._job(job_id);
    if (!job) throw new Error(`unknown job: ${job_id}`);
    this._assertOwner(job, worker_id, generation);
    if (!JOB_STATES.includes(to)) throw new Error(`unknown job state: ${to}`);
    job.state = to;
    if (typeof cost_usd === 'number') {
      job.cost_usd = cost_usd;
      this.state.spent_by_class[job.scheduling_class] = (this.state.spent_by_class[job.scheduling_class] || 0) + cost_usd;
    }
    if (to === 'READY FOR REVIEW' || to === 'FAILED' || to === 'CANCELED') job.claim = null;
    job.history.push({ state: to, worker_id, generation, at: new Date().toISOString() });
    this._event('transport_transition', { job_id, to });
    return job;
  }

  // R5 stop controls. Cancel never erases history or consumed compute.
  cancel(job_id, actor = 'ops') {
    const job = this._job(job_id);
    if (!job) throw new Error(`unknown job: ${job_id}`);
    if (job.scheduling_class === 'bakeoff') throw new Error('bake-off queue is protected — untouchable (R6)');
    job.state = (job.state === 'CLAIMED' || job.state === 'RENDERING') ? 'CANCEL REQUESTED' : 'CANCELED';
    if (job.state === 'CANCELED') job.claim = null;
    job.history.push({ state: job.state, actor, at: new Date().toISOString() });
    this._event('transport_cancel', { job_id, actor, state: job.state });
    return job;
  }
  pauseWorkspace(workspace_id, paused = true) {
    const set = new Set(this.state.paused_workspaces);
    paused ? set.add(workspace_id) : set.delete(workspace_id);
    this.state.paused_workspaces = [...set];
    this._event(paused ? 'workspace_paused' : 'workspace_resumed', { workspace_id });
  }
  emergencyStop(stopped = true, actor = 'founder') {
    this.state.fleet_stopped = stopped;
    this._event(stopped ? 'fleet_emergency_stop' : 'fleet_resumed', { actor });
  }

  // Watchable Production feed: heartbeat-driven, honest when offline.
  workerStatus(now = Date.now()) {
    let lastHeartbeat = 0, active = null;
    for (const job of this.state.jobs) {
      if (job.claim) {
        lastHeartbeat = Math.max(lastHeartbeat, job.claim.heartbeat_at);
        if (job.state === 'CLAIMED' || job.state === 'RENDERING') active = { job_id: job.job_id, state: job.state, worker_id: job.claim.worker_id };
      }
    }
    const online = lastHeartbeat > 0 && now - lastHeartbeat < 60_000;
    return {
      online,
      banner: online ? null : 'WORKER OFFLINE — YOUR JOBS ARE SAVED',
      last_heartbeat_at: lastHeartbeat ? new Date(lastHeartbeat).toISOString() : null,
      active_claim: active,
      counts: Object.fromEntries(JOB_STATES.map((s) => [s, this.state.jobs.filter((j) => j.state === s).length])),
      fleet_stopped: this.state.fleet_stopped,
      paused_workspaces: this.state.paused_workspaces,
      spent_by_class: this.state.spent_by_class,
    };
  }
}
