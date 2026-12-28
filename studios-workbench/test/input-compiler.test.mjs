import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DossierRegistry, CompositionRegistry, dossierCompleteness } from '../src/lib/dossiers.js';
import { compileInput, InputCompileError, ENGINE_ADAPTERS } from '../src/lib/input-compiler.js';

const WB = join(dirname(fileURLToPath(import.meta.url)), '..');
const dossiers = DossierRegistry.load(WB);
const compositions = CompositionRegistry.load(WB);
const store = JSON.parse(readFileSync(join(WB, 'data', 'store.json'), 'utf8'));

const miriam = () => dossiers.get('miriam-shiloh');
const oilAndWine = () => compositions.get('KS-PILOT-10');

/* ---------- the registry of record ---------- */
test('the five Faith dossiers of record are COMPLETE', () => {
  for (const slug of ['miriam-shiloh', 'of-the-heavens', 'gideon-vale', 'june-abernathy', 'zipporah-nwankwo']) {
    const d = dossiers.get(slug);
    assert.ok(d, `${slug} has a dossier`);
    assert.deepEqual(dossierCompleteness(d), { complete: true, missing: [] }, slug);
  }
  assert.equal(compositions.list().length, 4);
});

test('a census-thin artist has NO dossier — the registry says so plainly', () => {
  const thin = store.artists.find((a) => !dossiers.get(a.slug));
  assert.ok(thin, 'the census carries artists beyond the dossier registry');
  assert.equal(dossiers.get(thin.slug), null);
  assert.equal(dossierCompleteness(null).complete, false);
});

/* ---------- the compile: keeper-corpus standard ---------- */
test('a complete Faith dossier compiles to a full payload with the voice block VERBATIM', () => {
  const p = compileInput({ dossier: miriam(), composition: oilAndWine(), engine: 'ace-step', seed: 2601 });
  // The verbatim voice block — byte-for-byte inside the transmitted prompt.
  assert.ok(p.transmitted.prompt.includes(miriam().voice_profile.prose));
  assert.equal(p.compiled.prompt, p.transmitted.prompt);
  // Keeper-corpus standard: a prose prompt, not a tag string.
  assert.ok(p.compiled.prompt_words >= 90 && p.compiled.prompt_words <= 170, `prompt_words=${p.compiled.prompt_words}`);
  // Three versions of the brief are recorded.
  assert.ok(p.authored.voice_prose && p.authored.lyrics && p.authored.sections.length === 9);
  assert.ok(p.compiled.lyrics && p.transmitted.schedule.length === 9);
  // Negative prompt present, compiled from the dossier exclusions.
  assert.ok(p.compiled.negative_prompt.includes('choir covering the lead'));
  // Adapter slot selected; bar-map duration (60 bars × 4 × 60/72 = 200s).
  assert.equal(p.adapter_slot, 'vocal-engine');
  assert.equal(p.target_duration_s, 200);
  // Repeats fully expanded before anything reaches an engine.
  assert.ok(!/\(repeat/i.test(p.transmitted.lyrics));
  assert.equal((p.transmitted.lyrics.match(/Pour the oil, pour the wine/g) || []).length, 6);
  assert.deepEqual(p.transmitted.losses, []);
  assert.equal(p.transmitted.schedule_assertion.intact, true);
  assert.equal(p.reference_audio, null);
});

test('YuE translation: single-word section labels, schedule assertion intact, published token ceiling', () => {
  const p = compileInput({ dossier: miriam(), composition: oilAndWine(), engine: 'yue' });
  const labels = [...p.transmitted.lyrics.matchAll(/^\[([^\]]+)\]$/gm)].map((m) => m[1]);
  assert.ok(labels.length === 9 && labels.every((l) => /^[a-z0-9]+$/.test(l)), labels.join(','));
  assert.equal(p.transmitted.schedule_assertion.intact, true);
  assert.equal(p.compiled.settings.max_new_tokens, 3000);
});

test('HeartMuLa translation: comma-tag prompt carries the identity descriptors', () => {
  const p = compileInput({ dossier: miriam(), composition: oilAndWine(), engine: 'heartmula' });
  for (const d of miriam().identity_descriptors) assert.ok(p.transmitted.prompt.includes(d), d);
  assert.equal(p.transmitted.schedule_assertion.intact, true);
});

test('Of The Heavens compiles through the SAME path — an ordinary artist dossier, guest sections intact', () => {
  const p = compileInput({ dossier: dossiers.get('of-the-heavens'), composition: compositions.get('KS-PILOT-11'), engine: 'ace-step' });
  const guest = p.transmitted.schedule.find((s) => s.name === 'Verse 2');
  assert.equal(guest.vocalist, 'Micah Sterling');
  // No reference/qualification standing is claimed anywhere in the payload.
  assert.ok(!('reference_status' in p) && !('qualification_status' in p));
  assert.equal(p.dossier_status, 'COMPLETE');
  // The outro reprise (first two lines of verse 1) is expanded, not lost.
  const outro = p.transmitted.schedule[p.transmitted.schedule.length - 1];
  assert.equal(outro.lines_count, 2);
  assert.deepEqual(p.transmitted.losses, []);
});

/* ---------- NO DOSSIER, NO FIRING ---------- */
test('a missing dossier REFUSES the compile', () => {
  assert.throws(
    () => compileInput({ dossier: null, composition: oilAndWine(), engine: 'ace-step' }),
    (e) => e instanceof InputCompileError && e.code === 'DOSSIER_MISSING',
  );
});

test('an incomplete dossier REFUSES the compile, naming the missing fields', () => {
  const partial = structuredClone(miriam());
  delete partial.keeper_pattern;
  partial.voice_profile.prose = '';
  assert.throws(
    () => compileInput({ dossier: partial, composition: oilAndWine(), engine: 'ace-step' }),
    (e) => e.code === 'DOSSIER_INCOMPLETE' && e.missing.includes('keeper_pattern') && e.missing.includes('voice_profile.prose'),
  );
});

test('reference audio REFUSES the compile outright (the copy-Suno line)', () => {
  assert.throws(
    () => compileInput({ dossier: miriam(), composition: oilAndWine(), engine: 'ace-step', reference_audio: { path: 'master.mp3' } }),
    (e) => e.code === 'REFERENCE_AUDIO_FORBIDDEN',
  );
});

test('an unregistered engine REFUSES — an adapter slot must be selected', () => {
  assert.throws(
    () => compileInput({ dossier: miriam(), composition: oilAndWine(), engine: 'suno' }),
    (e) => e.code === 'ADAPTER_UNKNOWN',
  );
  assert.deepEqual(Object.keys(ENGINE_ADAPTERS), ['ace-step', 'yue', 'heartmula']);
});
