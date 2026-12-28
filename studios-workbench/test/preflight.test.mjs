import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DossierRegistry, CompositionRegistry } from '../src/lib/dossiers.js';
import { compileInput } from '../src/lib/input-compiler.js';
import { preflightReport } from '../src/lib/preflight.js';

const WB = join(dirname(fileURLToPath(import.meta.url)), '..');
const dossiers = DossierRegistry.load(WB);
const compositions = CompositionRegistry.load(WB);
const store = JSON.parse(readFileSync(join(WB, 'data', 'store.json'), 'utf8'));
const registry = { artists: store.artists };

const miriamPayload = () => compileInput({ dossier: dossiers.get('miriam-shiloh'), composition: compositions.get('KS-PILOT-10'), engine: 'ace-step', seed: 2601 });
const byId = (report, id) => report.checks.find((c) => c.id === id);
const transcriptOf = (payload) => payload.transmitted.lyrics.replace(/^\[[^\]]+\]\s*$/gm, '').trim();

/* ---------- the clear report ---------- */
test('a clean compile passes preflight (render legs NOT_EVALUATED, grid conflict warned, not hidden)', () => {
  const r = preflightReport({ payload: miriamPayload(), registry });
  assert.equal(r.blocked, false, r.verdict);
  assert.equal(byId(r, 'artist_registry_resolved').status, 'PASS');
  assert.equal(byId(r, 'dossier_complete').status, 'PASS');
  assert.equal(byId(r, 'voice_block_verbatim').status, 'PASS');
  assert.equal(byId(r, 'signature_sections_present').status, 'PASS');
  assert.equal(byId(r, 'lyrics_fully_expanded').status, 'PASS');
  assert.equal(byId(r, 'annotations_preserved').status, 'PASS');
  assert.equal(byId(r, 'section_schedule_intact').status, 'PASS');
  assert.equal(byId(r, 'negative_prompt_present').status, 'PASS');
  assert.equal(byId(r, 'adapter_selected').status, 'PASS');
  assert.equal(byId(r, 'reference_audio_excluded').status, 'PASS');
  assert.equal(byId(r, 'duration_within_tolerance').status, 'PASS');
  assert.equal(byId(r, 'final_hook_complete').status, 'PASS');
  assert.equal(byId(r, 'review_pair_preserved').status, 'NOT_EVALUATED');
  // The brief declares ≈260s; its bar map computes 200s. The map
  // governs and the conflict is ON the report, not silently absorbed.
  assert.ok(r.warnings.some((w) => w.id === 'brief_grid_conflict'));
});

/* ---------- the named catches ---------- */
test('preflight CATCHES a dropped final hook in a render transcript', () => {
  const p = miriamPayload();
  const lines = transcriptOf(p).split('\n');
  // Drop the closing section (the outro's only line) from the render.
  const truncated = lines.slice(0, -1).join('\n');
  const r = preflightReport({
    payload: p, registry,
    render: { duration_s: 200, transcript: truncated, artifacts: [{ kind: 'raw' }, { kind: 'review', level_matched: true }] },
  });
  assert.equal(byId(r, 'final_hook_complete').status, 'FAIL');
  assert.match(byId(r, 'final_hook_complete').detail, /FINAL HOOK/);
  assert.equal(r.blocked, true);
});

test('preflight CATCHES a missing negative prompt', () => {
  const p = structuredClone(miriamPayload());
  p.compiled.negative_prompt = '';
  const r = preflightReport({ payload: p, registry });
  assert.equal(byId(r, 'negative_prompt_present').status, 'FAIL');
  assert.equal(r.blocked, true);
});

test('preflight CATCHES unexpanded repeat shorthand reaching the engine', () => {
  const p = structuredClone(miriamPayload());
  p.transmitted.lyrics = p.authored.lyrics; // the authored shorthand, unexpanded
  const r = preflightReport({ payload: p, registry });
  assert.equal(byId(r, 'lyrics_fully_expanded').status, 'FAIL');
  assert.equal(r.blocked, true);
});

test('preflight CATCHES a render outside the ±10% duration gate — and passes one inside it', () => {
  const p = miriamPayload();
  const base = { transcript: transcriptOf(p), artifacts: [{ kind: 'raw' }, { kind: 'review', level_matched: true }] };
  const inside = preflightReport({ payload: p, registry, render: { ...base, duration_s: 210 } });
  assert.equal(byId(inside, 'duration_within_tolerance').status, 'PASS');
  const outside = preflightReport({ payload: p, registry, render: { ...base, duration_s: 260 } });
  assert.equal(byId(outside, 'duration_within_tolerance').status, 'FAIL');
  assert.equal(outside.blocked, true);
});

test('preflight CATCHES a render package missing its RAW + REVIEW pair', () => {
  const p = miriamPayload();
  const r = preflightReport({
    payload: p, registry,
    render: { duration_s: 200, transcript: transcriptOf(p), artifacts: [{ kind: 'raw' }] },
  });
  assert.equal(byId(r, 'review_pair_preserved').status, 'FAIL');
  assert.equal(r.blocked, true);
});

/* ---------- signature law (Zipporah) ---------- */
function zipporahComposition({ withPreChorus = true } = {}) {
  const sections = [
    { name: 'Verse 1', bars: 8, vocalist: 'Zipporah Nwankwo', mode: 'sung worship-poetry' },
    ...(withPreChorus ? [{ name: 'Pre-chorus', bars: 4, vocalist: 'Zipporah Nwankwo', mode: 'spoken-word, soft and close' }] : []),
    { name: 'Chorus', bars: 8, vocalist: 'Zipporah Nwankwo', mode: 'sung hook' },
    { name: 'Bridge', bars: 8, vocalist: 'Zipporah Nwankwo', mode: 'KJV anchor, sung' },
    { name: 'Outro', bars: 4, vocalist: 'Zipporah Nwankwo', mode: 'locked outro cluster' },
  ];
  const lyrics = [
    '[Verse 1]\nYou found me thirsty at the well at noon,',
    ...(withPreChorus ? ['[Pre-chorus — spoken-word]\nYou did not give me a cup, Lord — You gave me a spring.'] : []),
    '[Chorus]\nThe well that never runs dry,',
    '[Bridge]\nWhosoever drinketh of the water that I shall give him shall never thirst.',
    '[Outro]\nJesus — You are the well that never runs dry.',
  ].join('\n\n');
  return {
    brief_id: 'KS-TEST-ZIPPORAH', title: 'The Well (qualification fixture)', artist: 'Zipporah Nwankwo',
    artist_slug: 'zipporah-nwankwo', label: '16:3 Faith Records', genre_class: 'Christian/Gospel',
    key: 'UNSOURCED', bpm: 84, time_signature: '4/4', declared_target_s: null, guest_artist: null,
    lyrics_version: 'v1', instrumental: false, lyrics, sections,
  };
}

test('Zipporah WITH her spoken-word pre-chorus: signature gate passes', () => {
  const p = compileInput({ dossier: dossiers.get('zipporah-nwankwo'), composition: zipporahComposition(), engine: 'ace-step' });
  const r = preflightReport({ payload: p, registry });
  assert.equal(byId(r, 'signature_sections_present').status, 'PASS');
});

test('Zipporah WITHOUT her spoken-word pre-chorus: preflight BLOCKS on the signature gate', () => {
  const p = compileInput({ dossier: dossiers.get('zipporah-nwankwo'), composition: zipporahComposition({ withPreChorus: false }), engine: 'ace-step' });
  const r = preflightReport({ payload: p, registry });
  const sig = byId(r, 'signature_sections_present');
  assert.equal(sig.status, 'FAIL');
  assert.match(sig.detail, /spoken-word pre-chorus/i);
  assert.equal(r.blocked, true);
});

/* ---------- D4: telemetry never gates ---------- */
test('band-energy telemetry below the withdrawn thresholds does NOT block (D4 law)', () => {
  const p = miriamPayload();
  const r = preflightReport({
    payload: p, registry,
    render: {
      duration_s: 200, transcript: transcriptOf(p),
      artifacts: [{ kind: 'raw' }, { kind: 'review', level_matched: true }],
      telemetry: { mid_band_energy_share: 0.02, vocal_band_window_share: 0.10 },
    },
  });
  assert.equal(r.blocked, false, r.verdict);
  assert.deepEqual(r.telemetry, { mid_band_energy_share: 0.02, vocal_band_window_share: 0.10 });
  assert.match(r.telemetry_law, /never gates/);
});
