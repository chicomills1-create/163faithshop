import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Transport, validateManifest } from '../src/lib/transport.js';
import { compileBatch } from '../src/lib/compiler.js';

const manifest = (over = {}) => ({
  workspace_id: 'faith-records', label: 'faith-records', artist_id: 'miriam-shiloh', track_id: 'trk_1',
  model_id: 'ace-step-1.5', adapter_version: '1.5', prompt: 'sung soul ballad', lyrics_version: 'v1',
  lyrics_text: '[Verse] stay', section_vocal_delivery: [{ section: 'Verse', vocalist: 'Miriam Shiloh', mode: 'sung' }],
  arrangement: { key: 'G major', bpm: 72 }, duration_s: 200, voice_profile_version: 'vp_miriam-shiloh:1',
  rights_disposition: 'house-engine', attempt_limit: 4, approved_budget_usd: 1.0,
  input_hashes: { brief: 'a'.repeat(64) }, ...over,
});
const submit = (t, over = {}) => t.submit({ job_id: over.job_id || 'job_1', idempotency_key: over.key || 'k1', scheduling_class: over.cls || 'routine', est_cost_usd: over.est ?? 0.5, manifest: manifest(over.manifest || {}) });

test('R3: incomplete manifest cannot publish', () => {
  const m = manifest(); delete m.lyrics_version;
  assert.throws(() => validateManifest(m), /lyrics_version/);
  assert.throws(() => validateManifest(manifest({ section_vocal_delivery: [] })), /section_vocal_delivery/);
});

test('R7: shell/executable content and unknown models are refused', () => {
  assert.throws(() => validateManifest(manifest({ command: 'rm -rf /' })), /executable|schema/);
  assert.throws(() => validateManifest(manifest({ prompt: 'sing; rm -rf /' })), /shell-like/);
  assert.throws(() => validateManifest(manifest({ model_id: 'suno-v5' })), /allowlisted/);
});

test('R1: double-submit with one idempotency key = one execution', () => {
  const t = new Transport();
  const a = submit(t);
  const b = submit(t, { job_id: 'job_other' });
  assert.equal(a.duplicate, false); assert.equal(b.duplicate, true);
  assert.equal(b.job.job_id, 'job_1');
  assert.equal(t.state.jobs.length, 1);
});

test('R2: claim lease, monotonic generation, loser cannot write, restart recovers', () => {
  const t = new Transport();
  submit(t);
  const now = 1_000_000;
  const j1 = t.claimNext('worker-A', now);
  assert.equal(j1.claim.generation, 1);
  assert.equal(t.claimNext('worker-B', now + 1000), null); // live lease — owned
  t.heartbeat('job_1', 'worker-A', 1, now + 30_000);
  assert.throws(() => t.transition('job_1', 'worker-B', 1, 'RENDERING'), /ownership lost/);
  // worker-A dies; lease (renewed to now+210s) expires; worker-B reclaims, generation 2
  const j2 = t.claimNext('worker-B', now + 220_000);
  assert.equal(j2.claim.generation, 2);
  assert.throws(() => t.heartbeat('job_1', 'worker-A', 1, now + 221_000), /ownership lost/);
  t.transition('job_1', 'worker-B', 2, 'READY FOR REVIEW', { cost_usd: 0.4 });
  assert.equal(t.state.spent_by_class.routine, 0.4);
});

test('R5: cancel preserves history; workspace pause holds claims; fleet stop refuses submits', () => {
  const t = new Transport();
  submit(t);
  const j = t.cancel('job_1');
  assert.equal(j.state, 'CANCELED'); assert.ok(j.history.length >= 2);
  const t2 = new Transport();
  t2.pauseWorkspace('faith-records');
  const held = submit(t2);
  assert.equal(held.job.state, 'SUBMITTED'); // accepted, not queued, while paused
  assert.equal(t2.claimNext('w', Date.now()), null);
  t2.emergencyStop(true);
  assert.throws(() => submit(t2, { key: 'k2', job_id: 'job_2' }), /emergency stop/);
});

test('R6: bake-off class is untouchable; over-budget and cross-label are rejected', () => {
  const t = new Transport();
  assert.throws(() => submit(t, { cls: 'bakeoff' }), /protected/);
  assert.throws(() => submit(t, { cls: 'background', est: 99 }), /over-budget/);
  assert.throws(() => submit(t, { manifest: { workspace_id: 'kairobot-records' } }), /cross-label/);
});

test('worker status is honest when offline', () => {
  const t = new Transport();
  const s = t.workerStatus(Date.now());
  assert.equal(s.online, false);
  assert.equal(s.banner, 'WORKER OFFLINE — YOUR JOBS ARE SAVED');
});

/* ---------- album batch ---------- */
test('batch: pre-submit summary math + automatic keeper protection', () => {
  const store = { jobs: [], takes: [], tracks: [] };
  const shared = { artist: 'Miriam Shiloh', artist_slug: 'miriam-shiloh', label: '16:3 Faith Records', genre_class: 'faith worship/gospel', style_tags: 'worship ballad', key: 'C major', bpm: 72, bars: 78, seed: 7 };
  const tracks = [
    { brief_id: 'B1', title: 'One', current_keeper_take_id: null, id: 'trk_1' },
    { brief_id: 'B2', title: 'Two', current_keeper_take_id: 'take_keeper', id: 'trk_2' },
  ];
  const { summary, jobs } = compileBatch(store, { shared, tracks, mode: 'all', attempts: 2, authorized_max_usd: 5 });
  assert.equal(summary.track_count, 1); // keeper track protected out
  assert.equal(summary.protected_keepers, 1);
  assert.equal(summary.job_count, 8); // 4 stages × 2 attempts
  assert.ok(summary.est_gpu_seconds > 0 && summary.est_cost_usd > 0);
  assert.throws(() => compileBatch(store, { shared, tracks, mode: 'all', attempts: 2, authorized_max_usd: 0.001 }), /exceeds authorized max/);
});
