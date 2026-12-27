// Seed the FAITH STUDIOS Workbench with REAL Faith state (the founder's
// first open shows real work — same law as the Kairo twin's seed):
//  - Tone Census VoiceProfiles for 16:3 Faith Records ONLY (177 artists)
//    — each label's workbench sees its own artists.
//  - The four Faith pilot briefs from the shared bake-off packet
//    (KS-PILOT-10 Miriam Shiloh · KS-PILOT-11 Of The Heavens ·
//     KS-PILOT-12 Gideon Vale · KS-PILOT-15 June Abernathy), with the
//    full lyrics parsed from the briefs of record.
//    NOTE: KS-PILOT-13 (Hattie Barlow) is labeled Kairobot Records in
//    both briefs.json and the Tone Census, so it seeds the KAIRO
//    workbench, not this one — the packet's own label data governs.
//  - Faith's slice of the bake-off queue history (the Faith briefs'
//    job files in the shared 411-job registry).
//  - Any Faith takes already rendered into pilot/results/, ingested
//    through the canonical contract (hash-verified, house-engine only).
// Reads JSON/markdown data files only; runs no packet code.
import { readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ingestTake } from '../src/lib/contract.js';

const WB = join(dirname(fileURLToPath(import.meta.url)), '..');
// The packet lives in the Kairo overhaul tree; the Faith workbench reads
// it as its seed source until the Faith repo carries its own copy.
// Override with FAITH_WB_PACKET_DIR when the layout moves.
const PKT = process.env.FAITH_WB_PACKET_DIR
  || '/home/hatch/workspace/kairobot-overhaul-2026-10-18/td-overhaul/packet-own-music-engine';
const FAITH_LABEL = '16:3 Faith Records';
const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));

// --- artists: Faith's side of the Tone Census ---
const census = readJson(join(PKT, 'tone-census', 'INDEX.json'));
const artists = census.entries
  .filter((e) => e.label === FAITH_LABEL)
  .map((e) => ({
    slug: e.slug, name: e.artist, label: e.label, tier: e.tier,
    genre_identity: e.genre_identity || null,
    modes: (e.modes || []).map((m) => m.name),
    dossier_status: e.status,
  }));

// --- the Faith pilot briefs ---
const briefsDoc = readJson(join(PKT, 'pilot', 'briefs', 'briefs.json'));
const faithBriefs = briefsDoc.briefs.filter((b) => b.label === FAITH_LABEL);

function lyricsFromBriefMd(file) {
  const md = readFileSync(join(PKT, 'pilot', 'briefs', file), 'utf8');
  const m = /## Lyrics[^\n]*\n([\s\S]*?)\n## /.exec(md);
  if (!m) return null;
  return m[1]
    .replace(/\*\*(\[[^\]]+\][^*]*)\*\*/g, '$1') // **[Chorus]** -> [Chorus]
    .replace(/\*\*/g, '')
    .trim();
}
function barsFromBriefMd(file, duration_s, bpm) {
  const md = readFileSync(join(PKT, 'pilot', 'briefs', file), 'utf8');
  const rows = [...md.matchAll(/\|\s*\d+\s*[–-]\s*(\d+)\s*\|/g)];
  if (rows.length) return Number(rows[rows.length - 1][1]);
  return Math.round((duration_s * bpm) / 240); // duration × bpm / (4 beats × 60)
}

const slugify = (title) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const tracks = faithBriefs.map((b) => ({
  id: `trk_${slugify(b.title)}`,
  brief_id: b.brief_id,
  title: b.title,
  artist: b.artist,
  artist_slug: b.artist_slug,
  label: FAITH_LABEL,
  genre_class: b.genre_class,
  key: b.key,
  bpm: b.tempo_bpm,
  bars: barsFromBriefMd(b.file, b.target_duration_s, b.tempo_bpm),
  duration_s: b.target_duration_s,
  style_tags: b.style_tags,
  guest_artist: b.guest_artist || null,
  state: 'brief_ready',
  current_keeper_take_id: null,
  workspace: 'research',
  lyrics_version: b.lyrics_version || 'v1',
  lyrics: lyricsFromBriefMd(b.file),
  note: 'Faith pilot brief in the shared Studio bake-off (Research workspace, R2/R6). Takes land in pilot/results/ and ingest through the canonical contract — see scripts/ingest-results.mjs.',
}));

// --- Faith's slice of the bake-off queue history ---
const jobsDir = join(PKT, 'pilot', 'jobs');
const faithBriefIds = new Set(faithBriefs.map((b) => b.brief_id));
const queue_history = { total: 0, by_brief: {}, by_model: {}, by_stage: {}, note: 'Research workspace (verdict R2): Faith\'s slice of the shared 411-job bake-off registry — the four Faith pilot briefs. Isolated budget, lower priority than production; the registry itself is protected (R6) and shared with the Kairo twin.' };
for (const f of readdirSync(jobsDir).filter((x) => x.endsWith('.json'))) {
  const j = readJson(join(jobsDir, f));
  if (!faithBriefIds.has(j.brief_id)) continue;
  queue_history.total++;
  queue_history.by_brief[j.brief_id] = (queue_history.by_brief[j.brief_id] || 0) + 1;
  queue_history.by_model[j.model_id] = (queue_history.by_model[j.model_id] || 0) + 1;
  queue_history.by_stage[j.stage] = (queue_history.by_stage[j.stage] || 0) + 1;
}

// --- any Faith takes already rendered, through the canonical contract ---
const takes = [];
const resultsDir = join(PKT, 'pilot', 'results');
const ENGINE_OF = { 'ace-step-1.5': ['ACE-Step', '1.5'], 'yue-v1': ['YuE', 'v1'], 'heartmula': ['HeartMuLa', 'oss-3B'] };
if (existsSync(resultsDir)) {
  for (const f of readdirSync(resultsDir).filter((x) => /\.(mp3|wav)$/.test(x)).sort()) {
    const m = /^(KS-PILOT-\d+)__([a-z0-9.-]+)__([a-z_]+)__a(\d+)\.(mp3|wav)$/.exec(f);
    if (!m || !faithBriefIds.has(m[1])) continue;
    const track = tracks.find((t) => t.brief_id === m[1]);
    const [engine, modelVersion] = ENGINE_OF[m[2]] || [m[2], null];
    takes.push(ingestTake({
      track_id: track.id, job_id: `${m[1]}__${m[2]}__${m[3]}__a${m[4]}`,
      kind: m[3] === 'full_render' ? 'full' : m[3], role: 'master', eligibility_tag: 'house-engine',
      file_path: join(resultsDir, f), engine, model_version: modelVersion,
      lyrics_version: track.lyrics_version,
    }));
  }
}

const store = {
  version: 1, artists, tracks, takes, decisions: [], jobs: [], queue_history,
  events: [
    { kind: 'seed', payload: { note: `Seeded: ${artists.length} Faith census artists, ${tracks.length} Faith pilot tracks, ${queue_history.total} Faith research jobs, ${takes.length} takes ingested.` }, at: new Date().toISOString() },
  ],
};
mkdirSync(join(WB, 'data'), { recursive: true });
writeFileSync(join(WB, 'data', 'store.json'), JSON.stringify(store, null, 1));
console.log(`seeded: ${artists.length} artists · ${tracks.length} tracks · ${queue_history.total} research jobs · ${takes.length} takes`);
for (const t of tracks) console.log(`  track ${t.brief_id} "${t.title}" — ${t.artist} · ${t.key} · ${t.bpm} BPM · ${t.duration_s}s · lyrics ${t.lyrics ? `${t.lyrics.length} chars` : 'MISSING'}`);
