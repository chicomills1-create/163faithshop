// GCS outbox sync — STUB with a real dry-run (Faith twin).
// Storage law (design §10): masters live under gs://kairo-masters/
// studio/{workspace}/… — this workbench's workspace is `faith-records`,
// so its outbox prefix is studio/faith-records/workbench. The bake-off
// box reads the shared gs://kairo-masters/studio-bakeoff/ tree; tonight's
// pilot results are pulled from there by the chair into
// pilot/results/ and ingested via scripts/ingest-results.mjs.
// Transport to the box is deliberately NOT chair SSH (founder
// direction, 2026-12-26).
// Default: dry-run (prints the gsutil commands, moves nothing).
// --execute: runs them via gsutil (must be installed + authenticated).
import { readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const WB = join(dirname(fileURLToPath(import.meta.url)), '..');
const BUCKET = process.env.WORKBENCH_GCS_BUCKET || 'gs://kairo-masters/studio/faith-records/workbench';
const execute = process.argv.includes('--execute');

const cmds = [];
const outJobs = join(WB, 'outbox', 'jobs');
const outBriefs = join(WB, 'outbox', 'briefs');
if (existsSync(outJobs)) for (const f of readdirSync(outJobs)) cmds.push(['cp', join(outJobs, f), `${BUCKET}/jobs/${f}`]);
if (existsSync(outBriefs)) for (const f of readdirSync(outBriefs)) cmds.push(['cp', join(outBriefs, f), `${BUCKET}/briefs/${f}`]);
cmds.push(['cp', '-r', `${BUCKET}/results`, join(WB, 'inbox')]);
cmds.push(['cp', `${BUCKET}/ledger.jsonl`, join(WB, 'inbox', 'ledger.jsonl')]);

if (!cmds.length) { console.log('outbox empty — nothing to sync'); process.exit(0); }
for (const args of cmds) {
  console.log(`${execute ? 'RUN' : 'DRY'}  gsutil ${args.join(' ')}`);
  if (execute) {
    const r = spawnSync('gsutil', args, { stdio: 'inherit' });
    if (r.status !== 0) { console.error(`gsutil failed (${r.status}) on: ${args.join(' ')}`); process.exit(r.status || 1); }
  }
}
console.log(execute ? 'sync complete' : 'dry-run only — re-run with --execute to move files');
