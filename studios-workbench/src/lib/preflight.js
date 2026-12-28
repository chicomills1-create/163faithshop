// PREFLIGHT (Slice 2) — every Create request receives a preflight
// report before a Generate action can exist (Chat Round 1 §5: "The
// original Mack job should never have reached a GPU"). The report is
// the gate: dossier → compile → PREFLIGHT → (firing, separately
// authorized and currently frozen).
//
// Gate set (adopted, chair note 2026-12-26 + the founder's Slice 2
// brief): artist registry resolved · dossier complete · voice block
// transmitted verbatim · signature sections present · lyrics fully
// expanded (no repeat shorthand survives) · section annotations
// preserved · section schedule intact (parsed == scheduled — the YuE
// segment-scheduler assertion) · negative prompt present · adapter
// slot selected · reference audio excluded · duration within ±10% of
// the bar-map target · transcript completeness INCLUDING the final
// hook (render packages) · RAW + level-matched REVIEW pair preserved
// (render packages).
//
// D4 LAW: band-energy figures are diagnostic TELEMETRY only — the
// universal hard gates built on them were withdrawn. Telemetry is
// recorded on the report and can never block.
import { ENGINE_ADAPTERS, parseLyricBlocks, sectionFamily } from './input-compiler.js';
import { durationFromBarMap } from './compiler.js';

const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();

function check(id, label, status, detail) { return { id, label, status, detail }; }
const PASS = 'PASS'; const FAIL = 'FAIL'; const NOT_EVALUATED = 'NOT_EVALUATED';

export function preflightReport({ payload, registry = null, render = null } = {}) {
  if (!payload || typeof payload !== 'object') throw new Error('preflight requires a compiled payload');
  const checks = [];
  const warnings = [];
  const t = payload.transmitted || {};
  const schedule = t.schedule || [];
  const transmittedBlocks = parseLyricBlocks(t.lyrics || '');

  // Artist registry resolved — the payload's artist is an artist of
  // record on THIS label's registry (the store the twin serves).
  if (registry) {
    const found = registry.artists?.find((a) => a.slug === payload.artist_slug);
    checks.push(found && found.label === payload.label
      ? check('artist_registry_resolved', 'Artist registry resolved', PASS, `${payload.artist} (${payload.artist_slug}) resolves on the ${payload.label} registry`)
      : check('artist_registry_resolved', 'Artist registry resolved', FAIL, `${payload.artist_slug} does not resolve on the ${payload.label} registry`));
  } else {
    checks.push(check('artist_registry_resolved', 'Artist registry resolved', NOT_EVALUATED, 'no registry supplied to this report'));
  }

  // Dossier complete — the compile only runs on a complete dossier;
  // the report re-verifies the claim the payload carries.
  const dc = payload.dossier_completeness || {};
  checks.push(dc.complete
    ? check('dossier_complete', 'Dossier complete (NO DOSSIER, NO FIRING)', PASS, `dossier for ${payload.artist} is COMPLETE`)
    : check('dossier_complete', 'Dossier complete (NO DOSSIER, NO FIRING)', FAIL, `dossier incomplete — missing: ${(dc.missing || []).join(', ') || 'unrecorded'}`));

  // Voice block verbatim — the dossier's prose voice block survives
  // into the transmitted prompt byte-for-byte on prose engines; on
  // tag-string engines the identity descriptors + register must all
  // survive into the transmitted prompt instead (the engine's own
  // supported format is the translation, and the loss is named).
  const prose = payload.authored?.voice_prose || '';
  if (payload.prompt_kind === 'prose-caption') {
    checks.push(prose && (t.prompt || '').includes(prose)
      ? check('voice_block_verbatim', 'Voice description transmitted verbatim', PASS, 'the dossier voice block appears verbatim in the transmitted prompt')
      : check('voice_block_verbatim', 'Voice description transmitted verbatim', FAIL, 'the dossier voice block does NOT appear verbatim in the transmitted prompt'));
  } else {
    const tp = norm(t.prompt);
    const carried = (payload.authored?.identity_descriptors || []).filter((d) => tp.includes(norm(d)));
    const expected = (payload.authored?.identity_descriptors || []).length;
    checks.push(expected > 0 && carried.length === expected
      ? check('voice_block_verbatim', 'Voice identity carried into the engine format', PASS, `all ${expected} identity descriptors survive in the ${payload.engine_label} prompt format`)
      : check('voice_block_verbatim', 'Voice identity carried into the engine format', FAIL, `only ${carried.length}/${expected} identity descriptors survive in the ${payload.engine_label} prompt format`));
  }

  // Signature sections present — every dossier signature requirement
  // maps to a section family that actually appears in the schedule.
  const reqs = payload.required_sections || [];
  if (reqs.length) {
    const families = new Set(schedule.map((s) => s.family));
    const missingReqs = reqs.filter((r) => !families.has(r.section_match));
    checks.push(missingReqs.length === 0
      ? check('signature_sections_present', 'Signature requirements present in the arrangement', PASS, reqs.map((r) => r.requirement).join(' · '))
      : check('signature_sections_present', 'Signature requirements present in the arrangement', FAIL, `missing sections for: ${missingReqs.map((r) => `${r.requirement} (needs a "${r.section_match}" section)`).join(' · ')}`));
  } else {
    checks.push(check('signature_sections_present', 'Signature requirements present in the arrangement', NOT_EVALUATED, 'the dossier declares no signature section requirements'));
  }

  // Lyrics fully expanded — no (repeat) shorthand and no empty section
  // reaches the engine; compiler losses are failures here, by name.
  const losses = t.losses || [];
  const emptyBlocks = transmittedBlocks.filter((b) => b.lines.length === 0);
  const shorthand = /\(repeat/i.test(t.lyrics || '');
  checks.push(losses.length === 0 && emptyBlocks.length === 0 && !shorthand
    ? check('lyrics_fully_expanded', 'All repeated lyrics expanded', PASS, 'every section reaches the engine with full text; no repeat shorthand survives')
    : check('lyrics_fully_expanded', 'All repeated lyrics expanded', FAIL, [
      ...losses.map((l) => `${l.section}: ${l.loss}`),
      ...emptyBlocks.map((b) => `${b.header}: section transmitted empty`),
      ...(shorthand ? ['repeat shorthand survives in the transmitted lyrics'] : []),
    ].join(' · ')));

  // Annotations preserved — the authored per-section vocalist + mode
  // sequence equals the transmitted schedule's, section for section.
  const authored = payload.authored?.sections || [];
  const annOk = authored.length === schedule.length
    && authored.every((a, i) => a.vocalist === schedule[i].vocalist && (a.mode || 'as briefed') === (schedule[i].mode || 'as briefed'));
  checks.push(annOk
    ? check('annotations_preserved', 'Section annotations preserved', PASS, 'vocalist + mode survive for every section, in order')
    : check('annotations_preserved', 'Section annotations preserved', FAIL, 'the transmitted schedule\u2019s vocalist/mode sequence differs from the authored composition'));

  // Section schedule intact — what the engine-side parser reads back
  // equals what was scheduled (the YuE segment-scheduler assertion,
  // applied to every engine's transmitted form).
  const sa = t.schedule_assertion || {};
  checks.push(sa.intact
    ? check('section_schedule_intact', 'Section schedule intact (parsed == scheduled)', PASS, `${sa.parsed_sections}/${sa.scheduled_sections} sections parse back in order`)
    : check('section_schedule_intact', 'Section schedule intact (parsed == scheduled)', FAIL, `parsed ${sa.parsed_sections ?? '?'} vs scheduled ${sa.scheduled_sections ?? '?'} sections — a section would be lost or reordered before generation`));

  // Negative prompt present.
  const neg = payload.compiled?.negative_prompt || '';
  checks.push(neg.trim().length > 0
    ? check('negative_prompt_present', 'Negative prompt present', PASS, `carried via ${payload.compiled?.negative_placement || 'the payload negative field'}`)
    : check('negative_prompt_present', 'Negative prompt present', FAIL, 'the payload carries NO negative prompt — the dossier exclusions never reached the engine'));

  // Adapter slot selected — a registered adapter, slot named.
  const adapter = ENGINE_ADAPTERS[payload.engine];
  checks.push(adapter && payload.adapter_slot === adapter.slot
    ? check('adapter_selected', 'Adapter slot selected', PASS, `${adapter.label} on the "${adapter.slot}" slot`)
    : check('adapter_selected', 'Adapter slot selected', FAIL, `engine "${payload.engine}" is not a registered adapter slot`));

  // Reference audio excluded — the copy-Suno line, verified on the
  // payload of record (the compiler refuses it; the report re-verifies).
  checks.push(payload.reference_audio == null
    ? check('reference_audio_excluded', 'Reference-audio exclusion', PASS, 'no reference audio in the payload — designs and dossiers only')
    : check('reference_audio_excluded', 'Reference-audio exclusion', FAIL, 'the payload carries reference audio — a barred input'));

  // Duration — the payload target must be the bar-map math (never
  // padding), and a render's actual duration must land within ±10%
  // of that target. A declared ≈ target that disagrees with the map
  // is surfaced as a BRIEF_GRID_CONFLICT warning; the map governs.
  const bm = payload.bar_map || {};
  let mapTarget = null;
  try { mapTarget = durationFromBarMap({ bars: bm.bars, bpm: bm.bpm, beats_per_bar: bm.beats_per_bar }); } catch { /* named below */ }
  if (payload.declared_target_s && mapTarget && Math.abs(payload.declared_target_s - mapTarget) > 0.10 * mapTarget) {
    warnings.push({
      id: 'brief_grid_conflict',
      detail: `BRIEF_GRID_CONFLICT: the brief declares ≈${payload.declared_target_s}s but its bar map computes ${mapTarget}s — the bar map governs (duration is bar-map math, never padding); the brief\u2019s grid and its declared duration disagree and the discrepancy is on the record.`,
    });
  }
  if (render?.duration_s != null) {
    const dev = Math.abs(render.duration_s - payload.target_duration_s) / payload.target_duration_s;
    checks.push(dev <= 0.10
      ? check('duration_within_tolerance', 'Duration within ±10% of the bar-map target', PASS, `render ${render.duration_s}s vs target ${payload.target_duration_s}s (${(dev * 100).toFixed(1)}% off)`)
      : check('duration_within_tolerance', 'Duration within ±10% of the bar-map target', FAIL, `render ${render.duration_s}s vs target ${payload.target_duration_s}s (${(dev * 100).toFixed(1)}% off — beyond the ±10% gate)`));
  } else {
    checks.push(mapTarget != null && mapTarget === payload.target_duration_s
      ? check('duration_within_tolerance', 'Duration is bar-map math', PASS, `target ${payload.target_duration_s}s recomputes exactly from the bar map (${bm.bars} bars × ${bm.beats_per_bar} × 60/${bm.bpm})`)
      : check('duration_within_tolerance', 'Duration is bar-map math', FAIL, `target ${payload.target_duration_s}s does not recompute from the bar map (${mapTarget}s) — a padded or hand-set duration`));
  }

  // Final hook + transcript completeness.
  if (render?.transcript != null) {
    // Sequential full-section matching: every section's complete text
    // must appear in the transcript, in schedule order, each consumed
    // before the next is sought — so a repeated chorus cannot lend its
    // closing line to a missing outro (the exact ambiguity this gate
    // exists to catch). Matching is exact after normalization: the
    // house keeper criterion is lyrics rendered EXACTLY as written,
    // transcript-verified; a near-miss flags the section by name for
    // human review rather than passing silently.
    const transcript = norm(render.transcript);
    const sung = schedule.filter((s) => (transmittedBlocks[s.index]?.lines || []).length > 0);
    const missingSections = [];
    let cursor = 0;
    for (const s of sung) {
      const text = norm(transmittedBlocks[s.index].lines.join(' '));
      const at = text ? transcript.indexOf(text, cursor) : -1;
      if (at < 0) missingSections.push(s.name); else cursor = at + text.length;
    }
    const lastName = sung[sung.length - 1]?.name;
    const remainder = transcript.slice(cursor).trim();
    const hookAtTail = !missingSections.includes(lastName) && remainder === '';
    checks.push(missingSections.length === 0 && hookAtTail
      ? check('final_hook_complete', 'Transcript complete, final hook present', PASS, 'every section appears complete and in order, and the final hook closes the transcript')
      : check('final_hook_complete', 'Transcript complete, final hook present', FAIL, [
        ...(missingSections.length ? [`sections absent or incomplete in the transcript: ${missingSections.join(', ')}`] : []),
        ...(!hookAtTail && !missingSections.includes(lastName) ? ['the FINAL HOOK does not close the transcript — material follows it or its closing text is missing'] : []),
        ...(missingSections.includes(lastName) ? ['the FINAL HOOK section itself is absent from the transcript'] : []),
      ].join(' · ')));
  } else {
    // Pre-fire form of the same law: the final scheduled vocal section
    // carries the authored closing text (final vocal and outro agree).
    const lastIdx = schedule.length - 1;
    const lastBlock = transmittedBlocks[lastIdx];
    const authoredBlocks = parseLyricBlocks(payload.authored?.lyrics || '');
    const authoredLast = authoredBlocks[authoredBlocks.length - 1];
    const agrees = !!lastBlock && lastBlock.lines.length > 0
      && (!authoredLast || authoredLast.lines.length === 0 || norm(lastBlock.lines[lastBlock.lines.length - 1]) === norm(authoredLast.lines[authoredLast.lines.length - 1]) || lastBlock.lines.length >= authoredLast.lines.length);
    checks.push(agrees
      ? check('final_hook_complete', 'Final vocal and outro agree', PASS, 'the schedule closes on the authored final section, fully expanded')
      : check('final_hook_complete', 'Final vocal and outro agree', FAIL, 'the transmitted schedule does not close on the authored final section'));
  }

  // RAW + level-matched REVIEW pair — a render-package property.
  if (render) {
    const arts = render.artifacts || [];
    const hasRaw = arts.some((a) => a.kind === 'raw');
    const hasReview = arts.some((a) => a.kind === 'review' && a.level_matched === true);
    checks.push(hasRaw && hasReview
      ? check('review_pair_preserved', 'RAW + level-matched REVIEW pair preserved', PASS, 'the render package preserves the raw master and its level-matched review copy')
      : check('review_pair_preserved', 'RAW + level-matched REVIEW pair preserved', FAIL, `render package is missing ${!hasRaw ? 'the RAW master' : ''}${!hasRaw && !hasReview ? ' and ' : ''}${!hasReview ? 'a level-matched REVIEW copy' : ''} — blind review at matched loudness is impossible without the pair`));
  } else {
    checks.push(check('review_pair_preserved', 'RAW + level-matched REVIEW pair preserved', NOT_EVALUATED, 'no render package supplied — evaluated when a render lands'));
  }

  const failures = checks.filter((c) => c.status === FAIL);
  return {
    brief_id: payload.brief_id,
    artist: payload.artist,
    engine: payload.engine,
    generated_at: new Date().toISOString(),
    checks,
    warnings,
    // D4: telemetry is recorded, never gated. Band-energy figures ride
    // here when a render supplies them; they cannot block.
    telemetry: render?.telemetry || null,
    telemetry_law: 'diagnostic only — band-energy telemetry never gates (Chat Round 1 §D4)',
    blocked: failures.length > 0,
    failures: failures.map((f) => f.id),
    verdict: failures.length > 0
      ? `GENERATION BLOCKED — resolve ${failures.length} failed check${failures.length === 1 ? '' : 's'}: ${failures.map((f) => f.label).join(' · ')}`
      : 'PREFLIGHT CLEAR — every gate passes (firing remains a separate, separately-authorized act)',
  };
}
