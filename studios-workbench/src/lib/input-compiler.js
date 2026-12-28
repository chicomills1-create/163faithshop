// INPUT COMPILER (Slice 2) — the component the 2026-12-26 diagnosis
// found missing and Chat Round 1 made P0: "The missing component is the
// input compiler. Build it before investing heavily in fine-tuning."
//
// The pilot's failure was an input failure: a ≤19-word tag string
// reached every engine; artist briefs were read by NO code; lyric
// annotations were dropped; there was no negative prompt; the adapter
// slots were never invoked. This compiler is the cure, as law:
//
//   DOSSIER + COMPOSITION → (per-engine adapter) → ENGINE PAYLOAD
//
// - NO DOSSIER, NO FIRING: a missing or incomplete dossier refuses the
//   compile (DOSSIER_INCOMPLETE, missing fields named). A composition
//   with no sections, or lyrics neither present nor declared
//   instrumental, refuses too.
// - The dossier's voice block enters the payload VERBATIM (keeper-
//   corpus standard: a ≈120-word prose prompt with the voice block
//   intact — never a tag string) on the prose-caption engines.
// - Lyrics are transmitted FULLY EXPANDED: every (repeat) marker and
//   every empty repeat block is filled from its section family before
//   anything reaches an engine, and any block that cannot be sourced
//   is recorded as a LOSS — visible before any firing, never silent.
// - Section annotations (vocalist + mode per section) ride the
//   schedule into every engine format.
// - A negative prompt is compiled from the dossier's exclusions and
//   always present (ACE carries it in the dedicated negative field —
//   positive caption first, per Chat Round 1; the other engines carry
//   it as their exclusion block).
// - Reference audio is FORBIDDEN as an input (the copy-Suno line:
//   designs, dossiers, lyrics and patterns are ours; Suno audio never
//   enters an engine). Attempting it refuses the compile outright.
// - Every payload records THREE VERSIONS of the brief (Chat Round 1):
//   what the production seat authored, what the compiler translated
//   for the selected engine, and what the engine receives after
//   preprocessing — with losses itemized.
//
// This module compiles and reports. It fires nothing: production is
// frozen until EARS qualifies, and firing stays a separate, gated act.
import { durationFromBarMap } from './compiler.js';
import { dossierCompleteness } from './dossiers.js';
import { sha256Buffer } from './contract.js';

export class InputCompileError extends Error {
  constructor(code, message, extra = {}) {
    super(message);
    this.name = 'InputCompileError';
    this.code = code;
    Object.assign(this, extra);
  }
}

// ---------- lyric block machinery ----------
// Authored lyrics are section blocks: a "[Header — annotation]" line
// followed by lyric lines. (Repeat) markers and empty repeat blocks
// are authored shorthand — the compiler expands them, the engines
// never see the shorthand.
export function parseLyricBlocks(lyrics) {
  const blocks = [];
  let cur = null;
  for (const raw of String(lyrics || '').split('\n')) {
    const line = raw.trim();
    const h = /^\[([^\]]+)\]\s*(\(repeat[^)]*\))?\s*(.*)$/.exec(line);
    if (h && !line.startsWith('[0') && h[1].length <= 90) {
      cur = { header: h[1].trim(), repeatMarker: h[2] || null, lines: h[3] ? [h[3]] : [] };
      blocks.push(cur);
    } else if (cur) {
      if (line) cur.lines.push(line);
    } else if (line) {
      cur = { header: 'Full', repeatMarker: null, lines: [line] };
      blocks.push(cur);
    }
  }
  return blocks;
}

export function sectionFamily(header) {
  const base = String(header || '').split('—')[0].trim().toLowerCase();
  if (base.startsWith('final chorus')) return 'chorus';
  if (base.startsWith('final hook')) return 'hook';
  return base;
}

function expandBlocks(blocks) {
  const losses = [];
  const sourceByFamily = new Map();
  for (const b of blocks) {
    const fam = sectionFamily(b.header);
    if (b.lines.length && !sourceByFamily.has(fam)) sourceByFamily.set(fam, b.lines);
  }
  const expanded = blocks.map((b) => {
    const fam = sectionFamily(b.header);
    if (b.lines.length) return { ...b, family: fam, expandedFrom: null };
    // Empty block: a repeat (possibly a reprise of named lines).
    const annotation = (b.header.split('—')[1] || '').trim();
    const reprise = /first\s+(\w+)\s+lines?\s+of\s+(.+?)\s+reprised/i.exec(annotation);
    if (reprise) {
      const n = { two: 2, three: 3, four: 4 }[reprise[1].toLowerCase()] || Number(reprise[1]) || 2;
      const srcName = reprise[2].trim().toLowerCase();
      const src = blocks.find((x) => x.header.split('—')[0].trim().toLowerCase() === srcName && x.lines.length);
      if (src) return { ...b, family: fam, lines: src.lines.slice(0, n), expandedFrom: src.header };
      losses.push({ section: b.header, loss: `reprise source "${reprise[2].trim()}" not found — block cannot be expanded` });
      return { ...b, family: fam, expandedFrom: null };
    }
    const src = sourceByFamily.get(fam);
    if (src) return { ...b, family: fam, lines: [...src], expandedFrom: fam };
    losses.push({ section: b.header, loss: `no source text for section family "${fam}" — repeat cannot be expanded` });
    return { ...b, family: fam, expandedFrom: null };
  });
  return { expanded, losses };
}

// ---------- engine adapters ----------
// Each adapter translates the compiled brief into the engine's own
// supported format (Chat Round 1, per-engine surfaces). The schedule —
// section order, vocalist, mode, bars — survives every translation.
function proseCaption(dossier, composition) {
  const vp = dossier.voice_profile;
  const sections = composition.sections.map((s) => s.name.toLowerCase()).join(', ');
  const palette = composition.style_tags || composition.genre_class;
  return [
    vp.prose,
    `The record is "${composition.title}" \u2014 ${composition.genre_class}, ${composition.key}, ${composition.bpm} BPM, arranged as ${sections}. Palette: ${palette}.`,
    dossier.signature?.length
      ? `Non-negotiables: ${dossier.signature.map((s) => s.requirement.charAt(0).toLowerCase() + s.requirement.slice(1)).join('; ')}.`
      : null,
    'Keep the lead centered and recognizable throughout; finish on the final written line.',
  ].filter(Boolean).join(' ');
}

function tagString(dossier, composition) {
  const words = [
    composition.genre_class,
    ...dossier.identity_descriptors,
    dossier.voice_profile.register,
    `${composition.bpm} bpm`,
    composition.key,
  ].join(' ').toLowerCase().replace(/[^a-z0-9# ]+/g, ' ').replace(/\s+/g, ' ').trim();
  return words;
}

function commaTags(dossier, composition) {
  return [
    composition.genre_class,
    ...dossier.identity_descriptors,
    `${composition.bpm} bpm`,
    composition.key,
  ].join(', ');
}

const YUE_LABEL = (family) => family.replace(/[^a-z0-9]+/g, '');
const TITLE_LABEL = (family) => family.replace(/\b\w/g, (c) => c.toUpperCase());

export const ENGINE_ADAPTERS = {
  'ace-step': {
    id: 'ace-step', label: 'ACE-Step 1.5', slot: 'vocal-engine',
    promptKind: 'prose-caption',
    buildPrompt: (d, c) => proseCaption(d, c),
    labelFor: (block) => block.header, // descriptive authored labels are ACE's surface
    negativePlacement: 'dedicated negative-prompt field (LM negative); the positive caption stays positive-only',
  },
  'yue': {
    id: 'yue', label: 'YuE', slot: 'vocal-engine',
    promptKind: 'genre-tag-string',
    buildPrompt: (d, c) => tagString(d, c),
    // Published YuE parser matches single-word section labels; anything
    // richer risks losing the section entirely (Chat Round 1, X2).
    labelFor: (block) => YUE_LABEL(block.family),
    negativePlacement: 'exclusion block appended to the run manifest (YuE has no negative field)',
    // The published per-pass ceiling. NOT a tunable: 30000 produced an
    // invalid negative context budget in the published implementation.
    max_new_tokens: 3000,
  },
  'heartmula': {
    id: 'heartmula', label: 'HeartMuLa', slot: 'vocal-engine',
    promptKind: 'comma-tags',
    buildPrompt: (d, c) => commaTags(d, c),
    labelFor: (block) => TITLE_LABEL(block.family),
    negativePlacement: 'exclusion block appended to the run manifest (HeartMuLa has no negative field)',
  },
};

function renderLyrics(schedule) {
  // Rendered from the schedule's own computed labels, so the text an
  // engine receives and the schedule of record can never drift apart.
  return schedule.map((s) => `[${s.label}]\n${s.lines.join('\n')}`).join('\n\n');
}

// ---------- the compile ----------
export function compileInput({ dossier, composition, engine = 'ace-step', seed = null, reference_audio = null } = {}) {
  if (reference_audio) {
    throw new InputCompileError('REFERENCE_AUDIO_FORBIDDEN',
      'reference audio is a barred input: Suno audio never enters an engine (designs, dossiers, lyrics and patterns are ours; audio is the line)');
  }
  const completeness = dossierCompleteness(dossier);
  if (!dossier) {
    throw new InputCompileError('DOSSIER_MISSING', 'no dossier of record for this artist — NO DOSSIER, NO FIRING', { missing: completeness.missing });
  }
  if (!completeness.complete) {
    throw new InputCompileError('DOSSIER_INCOMPLETE',
      `dossier for ${dossier.artist} is incomplete — NO DOSSIER, NO FIRING. Missing: ${completeness.missing.join(', ')}`,
      { missing: completeness.missing });
  }
  if (!composition) {
    throw new InputCompileError('COMPOSITION_MISSING', 'no composition of record — the compiler needs the authored composition (lyrics + section map)');
  }
  if (!Array.isArray(composition.sections) || composition.sections.length === 0) {
    throw new InputCompileError('COMPOSITION_INCOMPLETE', `composition ${composition.brief_id || ''} carries no section map — arrangement is a required input`, { missing: ['sections'] });
  }
  if (!composition.instrumental && !composition.lyrics) {
    throw new InputCompileError('COMPOSITION_INCOMPLETE', `composition ${composition.brief_id || ''} carries no lyrics and is not declared instrumental`, { missing: ['lyrics'] });
  }
  const adapter = ENGINE_ADAPTERS[engine];
  if (!adapter) {
    throw new InputCompileError('ADAPTER_UNKNOWN', `no adapter registered for engine "${engine}" — an adapter slot must be selected from: ${Object.keys(ENGINE_ADAPTERS).join(', ')}`);
  }
  if (composition.label && dossier.label && composition.label !== dossier.label) {
    throw new InputCompileError('LABEL_MISMATCH', `composition label "${composition.label}" does not match dossier label "${dossier.label}" — cross-label compiles are refused`);
  }

  const beatsPerBar = Number((composition.time_signature || '4/4').split('/')[0]) || 4;
  const totalBars = composition.sections.reduce((s, x) => s + (x.bars || 0), 0);
  const target_duration_s = durationFromBarMap({ bars: totalBars, bpm: composition.bpm, beats_per_bar: beatsPerBar });

  const authoredBlocks = parseLyricBlocks(composition.lyrics || '');
  const { expanded, losses } = expandBlocks(authoredBlocks);
  // Align lyric blocks to the section map by order; the map is the
  // schedule of record, the blocks carry its text.
  const schedule = composition.sections.map((s, i) => {
    const block = expanded[i] || { header: s.name, family: sectionFamily(s.name), lines: [], expandedFrom: null };
    return {
      index: i,
      name: s.name,
      family: sectionFamily(s.name),
      label: adapter.labelFor(block),
      vocalist: s.vocalist || composition.artist,
      mode: s.mode || 'as briefed',
      bars: s.bars || 0,
      lines: block.lines,
      expanded_from: block.expandedFrom,
    };
  });
  if (expanded.length !== composition.sections.length) {
    losses.push({ section: '(whole composition)', loss: `lyric blocks (${expanded.length}) and section map (${composition.sections.length}) disagree in count — schedule follows the section map` });
  }
  const transmittedLyrics = renderLyrics(schedule);
  const parsedLabels = parseLyricBlocks(transmittedLyrics).map((b) => adapter.labelFor({ header: b.header, family: sectionFamily(b.header) }));
  const schedule_assertion = {
    parsed_sections: parsedLabels.length,
    scheduled_sections: schedule.length,
    parsed_labels: parsedLabels,
    scheduled_labels: schedule.map((s) => s.label),
    intact: parsedLabels.length === schedule.length && parsedLabels.every((l, i) => l === schedule[i].label),
  };

  const prompt = adapter.buildPrompt(dossier, composition);
  const negative_prompt = `Excluded, without exception: ${dossier.exclusions.join('; ')}.`;
  const settings = { seed };
  if (adapter.max_new_tokens) settings.max_new_tokens = adapter.max_new_tokens;

  const payload = {
    payload_id: `payload_${composition.brief_id}__${adapter.id}`,
    brief_id: composition.brief_id,
    title: composition.title,
    artist: dossier.artist,
    artist_slug: dossier.artist_slug,
    label: dossier.label,
    engine: adapter.id,
    engine_label: adapter.label,
    adapter_slot: adapter.slot,
    prompt_kind: adapter.promptKind,
    seed,
    bar_map: { bars: totalBars, bpm: composition.bpm, beats_per_bar: beatsPerBar, key: composition.key, time_signature: composition.time_signature || '4/4' },
    target_duration_s,
    declared_target_s: composition.declared_target_s ?? null,
    dossier_status: dossier.status,
    dossier_completeness: completeness,
    required_sections: (dossier.signature || []).map((s) => ({ requirement: s.requirement, section_match: s.section_match })),
    reference_audio: null,
    authored: {
      voice_prose: dossier.voice_profile.prose,
      identity_descriptors: dossier.identity_descriptors,
      register: dossier.voice_profile.register,
      lyrics: composition.lyrics || null,
      sections: composition.sections.map((s) => ({ name: s.name, vocalist: s.vocalist || composition.artist, mode: s.mode || 'as briefed', bars: s.bars || 0 })),
    },
    compiled: {
      prompt,
      prompt_words: prompt.split(/\s+/).filter(Boolean).length,
      lyrics: transmittedLyrics,
      negative_prompt,
      negative_placement: adapter.negativePlacement,
      settings,
    },
    transmitted: {
      prompt,
      lyrics: transmittedLyrics,
      schedule: schedule.map(({ lines, ...rest }) => ({ ...rest, lines_count: lines.length })),
      schedule_assertion,
      losses,
    },
    compiled_at: new Date().toISOString(),
  };
  payload.input_hash = sha256Buffer(Buffer.from(JSON.stringify({
    dossier: dossier.artist_slug, brief: composition.brief_id, engine: adapter.id,
    prompt: payload.compiled.prompt, lyrics: transmittedLyrics,
  })));
  return payload;
}
