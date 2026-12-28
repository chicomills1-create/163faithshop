// Dossier registry (Slice 2): the artist of record for the INPUT
// COMPILER. A dossier carries the artist's voice profile (with the
// verbatim prose voice block), keeper pattern, tempo/key law, identity
// descriptors, signature requirements and exclusions — the material the
// 2026-12-26 diagnosis found never reached the engines (a ≤19-word tag
// string did). Data of record: data/dossiers.json, seeded from the
// pilot briefs and the Tone Census by scripts/seed-dossiers.mjs.
//
// NO DOSSIER, NO FIRING is a completeness contract, enforced here and
// again in the compiler: a dossier is COMPLETE only when every required
// field is present and non-empty. Open record conflicts ride in
// `conflicts` — surfaced, never silently reconciled (dossier 005 law).
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const WB = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

export const REQUIRED_DOSSIER_FIELDS = [
  ['voice_profile.prose', (d) => typeof d.voice_profile?.prose === 'string' && d.voice_profile.prose.trim().length >= 80],
  ['voice_profile.register', (d) => nonEmpty(d.voice_profile?.register)],
  ['voice_profile.delivery', (d) => nonEmpty(d.voice_profile?.delivery)],
  ['voice_profile.modes', (d) => Array.isArray(d.voice_profile?.modes) && d.voice_profile.modes.length >= 1 && d.voice_profile.modes.every((m) => nonEmpty(m?.name) && nonEmpty(m?.summary))],
  ['keeper_pattern', (d) => Array.isArray(d.keeper_pattern) && d.keeper_pattern.length >= 1 && d.keeper_pattern.every(nonEmpty)],
  ['tempo_key_law.statement', (d) => nonEmpty(d.tempo_key_law?.statement)],
  ['identity_descriptors', (d) => Array.isArray(d.identity_descriptors) && d.identity_descriptors.length >= 1 && d.identity_descriptors.every(nonEmpty)],
  ['exclusions', (d) => Array.isArray(d.exclusions) && d.exclusions.length >= 1 && d.exclusions.every(nonEmpty)],
];

function nonEmpty(v) { return typeof v === 'string' && v.trim().length > 0; }

export function dossierCompleteness(dossier) {
  if (!dossier) return { complete: false, missing: ['dossier (no dossier of record for this artist)'] };
  const missing = REQUIRED_DOSSIER_FIELDS.filter(([, ok]) => !ok(dossier)).map(([name]) => name);
  if (dossier.status && dossier.status !== 'COMPLETE') missing.push(`status (${dossier.status} — not COMPLETE)`);
  return { complete: missing.length === 0, missing };
}

export class DossierRegistry {
  constructor(dossiers = []) {
    this.bySlug = new Map(dossiers.map((d) => [d.artist_slug, d]));
  }
  static load(dir = WB) {
    const p = join(dir, 'data', 'dossiers.json');
    if (!existsSync(p)) return new DossierRegistry([]);
    return new DossierRegistry(JSON.parse(readFileSync(p, 'utf8')).dossiers || []);
  }
  get(artistSlug) { return this.bySlug.get(artistSlug) || null; }
  list() {
    return [...this.bySlug.values()].map((d) => {
      const c = dossierCompleteness(d);
      return { artist_slug: d.artist_slug, artist: d.artist, label: d.label, status: d.status, complete: c.complete, missing: c.missing, conflicts: (d.conflicts || []).length };
    });
  }
}

export class CompositionRegistry {
  constructor(compositions = []) {
    this.byBrief = new Map(compositions.map((c) => [c.brief_id, c]));
  }
  static load(dir = WB) {
    const p = join(dir, 'data', 'compositions.json');
    if (!existsSync(p)) return new CompositionRegistry([]);
    return new CompositionRegistry(JSON.parse(readFileSync(p, 'utf8')).compositions || []);
  }
  get(briefId) { return this.byBrief.get(briefId) || null; }
  list() { return [...this.byBrief.values()].map((c) => ({ brief_id: c.brief_id, title: c.title, artist: c.artist, artist_slug: c.artist_slug })); }
}
