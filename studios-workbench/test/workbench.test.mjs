import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ingestTake, sha256Buffer } from '../src/lib/contract.js';
import { designateKeeper, rejectTake, currentKeeper, invalidateIfMixChanged, promoteToProduction } from '../src/lib/keeper.js';
import { compileJobs, durationFromBarMap } from '../src/lib/compiler.js';
import { Store } from '../src/lib/store.js';

function makeWav(seconds = 1, sampleRate = 8000) {
  const dataBytes = seconds * sampleRate * 2;
  const buf = Buffer.alloc(44 + dataBytes);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + dataBytes, 4); buf.write('WAVE', 8);
  buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22); buf.writeUInt32LE(sampleRate, 24); buf.writeUInt32LE(sampleRate * 2, 28);
  buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(dataBytes, 40);
  return buf;
}
function freshStore() {
  const dir = mkdtempSync(join(tmpdir(), 'wb-'));
  const s = new Store(join(dir, 'store.json'));
  s.data.tracks.push({ id: 'trk_1', title: 'T', current_keeper_take_id: null });
  return s;
}
function addTake(store, { qa = [], tag = 'house-engine', seconds = 2 } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'wb-a-'));
  const path = join(dir, 'take.wav');
  writeFileSync(path, makeWav(seconds));
  const take = ingestTake({ track_id: 'trk_1', file_path: path, eligibility_tag: tag, qa, mode: 'production' });
  store.data.takes.push(take);
  return take;
}

/* ---------- ingestion contract ---------- */
test('ingest verifies hash and parses WAV facts', () => {
  const dir = mkdtempSync(join(tmpdir(), 'wb-i-'));
  const path = join(dir, 'a.wav');
  const buf = makeWav(3);
  writeFileSync(path, buf);
  const take = ingestTake({ track_id: 'trk_1', file_path: path, eligibility_tag: 'house-engine', expected_sha256: sha256Buffer(buf) });
  assert.equal(take.asset.duration_s, 3);
  assert.equal(take.asset.sample_rate, 8000);
  assert.equal(take.state, 'unreviewed');
});

test('ingest refuses a wrong expected hash', () => {
  const dir = mkdtempSync(join(tmpdir(), 'wb-i-'));
  const path = join(dir, 'a.wav');
  writeFileSync(path, makeWav(1));
  assert.throws(() => ingestTake({ track_id: 'trk_1', file_path: path, eligibility_tag: 'house-engine', expected_sha256: '0'.repeat(64) }), /hash mismatch/);
});

test('ingest refuses suno-output anywhere in the record', () => {
  const dir = mkdtempSync(join(tmpdir(), 'wb-i-'));
  const path = join(dir, 'a.wav');
  writeFileSync(path, makeWav(1));
  assert.throws(() => ingestTake({ track_id: 'trk_1', file_path: path, eligibility_tag: 'suno-output' }), (e) => e.code === 'RIGHTS_BLOCKED');
  assert.throws(() => ingestTake({ track_id: 'trk_1', file_path: path, eligibility_tag: 'house-engine', provenance: { source: 'suno-output' } }), (e) => e.code === 'RIGHTS_BLOCKED');
});

test('ingest refuses an unknown eligibility tag', () => {
  const dir = mkdtempSync(join(tmpdir(), 'wb-i-'));
  const path = join(dir, 'a.wav');
  writeFileSync(path, makeWav(1));
  assert.throws(() => ingestTake({ track_id: 'trk_1', file_path: path, eligibility_tag: 'scraped' }), /eligibility_tag/);
});

/* ---------- keeper law ---------- */
test('one keeper per track; replacement supersedes, log stays append-only', () => {
  const s = freshStore();
  const t1 = addTake(s); const t2 = addTake(s, { seconds: 3 });
  const d1 = designateKeeper(s, { track_id: 'trk_1', take_id: t1.id, actor: 'ops' });
  assert.equal(currentKeeper(s.data.decisions, 'trk_1').take_id, t1.id);
  const d2 = designateKeeper(s, { track_id: 'trk_1', take_id: t2.id, actor: 'ops', reason: 'better take' });
  assert.equal(d2.action, 'supersede'); assert.equal(d2.supersedes, d1.id);
  assert.equal(currentKeeper(s.data.decisions, 'trk_1').take_id, t2.id);
  assert.equal(s.data.takes.find((t) => t.id === t1.id).state, 'superseded');
  assert.equal(s.data.decisions.length, 2); // nothing overwritten
});

test('keeper is bound to the final mix hash; a mix change invalidates it', () => {
  const s = freshStore();
  const t1 = addTake(s);
  designateKeeper(s, { track_id: 'trk_1', take_id: t1.id, actor: 'ops' });
  t1.asset.sha256 = 'f'.repeat(64); // mix replaced
  assert.equal(invalidateIfMixChanged(s, t1), true);
  assert.equal(currentKeeper(s.data.decisions, 'trk_1'), null);
  assert.equal(s.data.tracks[0].current_keeper_take_id, null);
});

test('keeper refused on critical QA failure (guest missing)', () => {
  const s = freshStore();
  const t1 = addTake(s, { qa: [{ check: 'guest_presence', result: 'fail', critical: true }] });
  assert.throws(() => designateKeeper(s, { track_id: 'trk_1', take_id: t1.id, actor: 'ops' }), /critical QA/);
});

test('rejection requires R1 vocabulary; veto reopens a keeper', () => {
  const s = freshStore();
  const t1 = addTake(s);
  assert.throws(() => rejectTake(s, { take_id: t1.id, actor: 'ops', reasons: ['SOUNDS_MEH'] }), /unknown failure reason/);
  designateKeeper(s, { track_id: 'trk_1', take_id: t1.id, actor: 'ops' });
  rejectTake(s, { take_id: t1.id, actor: 'Jeremy Mills (founder)', reasons: ['ARTISTIC_VETO'] });
  assert.equal(currentKeeper(s.data.decisions, 'trk_1'), null);
});

test('research-mode take cannot become a keeper without explicit promotion', () => {
  const s = freshStore();
  const dir = mkdtempSync(join(tmpdir(), 'wb-r-'));
  const path = join(dir, 'r.wav');
  writeFileSync(path, makeWav(2));
  const take = ingestTake({ track_id: 'trk_1', file_path: path, eligibility_tag: 'house-engine' }); // default: research
  s.data.takes.push(take);
  assert.equal(take.mode, 'research');
  assert.throws(() => designateKeeper(s, { track_id: 'trk_1', take_id: take.id, actor: 'ops' }), /research-mode/);
  assert.throws(() => promoteToProduction(s, { take_id: take.id, actor: 'ops', reason: '' }), /never silent/);
  promoteToProduction(s, { take_id: take.id, actor: 'ops', reason: 'genre lane qualified 2026-12-26' });
  const d = designateKeeper(s, { track_id: 'trk_1', take_id: take.id, actor: 'ops' });
  assert.equal(d.action, 'designate');
  assert.equal(s.data.decisions[0].action, 'promote'); // audited, in the log
});

/* ---------- job compiler ---------- */
test('duration is bar-map math (KS-PILOT-10: 78 bars @72bpm 4/4 = 260s)', () => {
  assert.equal(durationFromBarMap({ bars: 78, bpm: 72, beats_per_bar: 4 }), 260);
  assert.equal(durationFromBarMap({ bars: 60, bpm: 72, beats_per_bar: 4 }), 200);
});

test('compiled jobs match the harness job-JSON format exactly', () => {
  const { jobs } = compileJobs({
    brief_id: 'KS-PILOT-10', title: 'Oil and Wine', artist: 'Miriam Shiloh', artist_slug: 'miriam-shiloh',
    label: '16:3 Faith Records', genre_class: 'faith worship/gospel', style_tags: 'worship ballad, piano and strings',
    key: 'C major', bpm: 72, bars: 78, seed: 20261226, brief_file: 'brief-10.md',
    lyrics_authorship: 'house — pilot brief, independently authored 2026-12-25',
  });
  const full = jobs.find((j) => j.stage === 'full_render');
  assert.deepEqual(Object.keys(full), ['attempt', 'brief_file', 'brief_id', 'genre_class', 'job_id', 'label', 'ledger_stub', 'model_id', 'model_name', 'model_version', 'params', 'stage', 'vocalist']);
  assert.deepEqual(Object.keys(full.params), ['batch_size', 'bpm', 'duration_s', 'genre_tags', 'guidance_scale', 'infer_steps', 'key', 'lyrics', 'multitrack', 'seed', 'style_tags', 'tags', 'time_signature', 'use_lm_planner']);
  assert.equal(full.params.duration_s, 260);
  assert.equal(full.job_id, 'KS-PILOT-10__ace-step-1.5__full_render__a1');
  assert.equal(jobs.find((j) => j.stage === 'instrumental').vocalist, null);
  assert.equal(full.ledger_stub.eligibility_tag, 'house-engine');
});

test('a designated guest adds a guest_vocal job and the guest credit field', () => {
  // KS-PILOT-11's real pairing: Of The Heavens with designated guest Micah Sterling.
  const { jobs } = compileJobs({
    brief_id: 'KS-PILOT-11', title: 'Heaven Has a Harmony', artist: 'Of The Heavens', artist_slug: 'of-the-heavens', label: '16:3 Faith Records',
    genre_class: 'faith worship/gospel', style_tags: 'worship duet', key: 'G major', bpm: 76, bars: 10, seed: 1,
    guest_artist: 'Micah Sterling', guest_slug: 'micah-sterling',
  });
  assert.ok(jobs.some((j) => j.stage === 'guest_vocal' && j.vocalist === 'Micah Sterling'));
  assert.equal(jobs.find((j) => j.stage === 'full_render').designated_guest, 'Micah Sterling');
});
