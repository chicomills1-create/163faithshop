// Ingest Faith takes from the bake-off results folder into the Faith
// Workbench store — the same canonical contract the Kairo twin uses
// (src/lib/contract.js: hash-verified, eligibility-checked, suno-output
// refused). Run it whenever new renders land in pilot/results/; it is
// idempotent (a take whose id is already in the store is skipped).
//
//   node scripts/ingest-results.mjs [--dir <results-dir>]
//
// The box pulls tonight's takes to packet-own-music-engine/pilot/results/
// (REPAIR-COMMAND-SET Phase 3D); this script is the Faith-side door from
// that folder into this workbench's Library. Kairo-brief takes in the
// same folder are ignored here — they belong to the Kairo workbench
// (each label sees its own artists; the contract is shared, the
// catalogs are label-scoped).
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Store } from '../src/lib/store.js';
import { ingestTake } from '../src/lib/contract.js';

const WB = join(dirname(fileURLToPath(import.meta.url)), '..');
const PKT = process.env.FAITH_WB_PACKET_DIR
  || '/home/hatch/workspace/kairobot-overhaul-2026-10-18/td-overhaul/packet-own-music-engine';
const dirFlag = process.argv.indexOf('--dir');
const resultsDir = dirFlag > 0 ? process.argv[dirFlag + 1] : join(PKT, 'pilot', 'results');

const store = new Store(join(WB, 'data', 'store.json'));
const ENGINE_OF = { 'ace-step-1.5': ['ACE-Step', '1.5'], 'yue-v1': ['YuE', 'v1'], 'heartmula': ['HeartMuLa', 'oss-3B'] };
const known = new Set(store.data.takes.map((t) => t.id));
let added = 0, skipped = 0, foreign = 0;

for (const f of readdirSync(resultsDir).filter((x) => /\.(mp3|wav)$/.test(x)).sort()) {
  const m = /^(KS-PILOT-\d+)__([a-z0-9.-]+)__([a-z_]+)__a(\d+)\.(mp3|wav)$/.exec(f);
  if (!m) continue;
  const track = store.data.tracks.find((t) => t.brief_id === m[1]);
  if (!track) { foreign++; continue; } // not a Faith track — the other twin's door
  const [engine, modelVersion] = ENGINE_OF[m[2]] || [m[2], null];
  const take = ingestTake({
    track_id: track.id, job_id: `${m[1]}__${m[2]}__${m[3]}__a${m[4]}`,
    kind: m[3] === 'full_render' ? 'full' : m[3], role: 'master', eligibility_tag: 'house-engine',
    file_path: join(resultsDir, f), engine, model_version: modelVersion,
    lyrics_version: track.lyrics_version,
  });
  if (known.has(take.id)) { skipped++; continue; }
  store.data.takes.push(take);
  store.event('take_ingested', { take_id: take.id, track_id: take.track_id, sha256: take.asset.sha256, via: 'ingest-results' });
  known.add(take.id);
  added++;
  console.log(`ingested ${f} -> ${take.id} (${take.asset.duration_s ?? '?'}s, sha ${take.asset.sha256.slice(0, 12)}…)`);
}
if (added) store.save();
console.log(`done: ${added} new · ${skipped} already in store · ${foreign} non-Faith files left for the Kairo twin`);
