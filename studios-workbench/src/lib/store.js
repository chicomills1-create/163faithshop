// Catalog store: one JSON document (Slice-1 scale), written atomically.
// Decisions inside it are append-only (keeper.js enforces the law; this
// layer just persists). PostgreSQL is the design's production store
// (WORKBENCH-DESIGN §3.2) — the JSON store keeps the same entity shapes
// so the swap is a persistence change, not a model change.
import { readFileSync, writeFileSync, existsSync, mkdirSync, renameSync } from 'node:fs';
import { dirname } from 'node:path';

export const EMPTY_STORE = {
  version: 1,
  artists: [],   // Tone Census VoiceProfiles (INDEX.json projection)
  tracks: [],    // songs (draft / in_review / keeper_selected ...)
  takes: [],     // ingested renders (canonical contract output)
  decisions: [], // KeeperDecision log — APPEND-ONLY, the authority
  jobs: [],      // workbench-created jobs (outbox-backed)
  queue_history: { total: 0, by_brief: {}, by_model: {}, by_stage: {}, note: '' },
  events: [],    // production events (Watchable Production feed)
};

export class Store {
  constructor(path) {
    this.path = path;
    this.data = existsSync(path)
      ? { ...structuredClone(EMPTY_STORE), ...JSON.parse(readFileSync(path, 'utf8')) }
      : structuredClone(EMPTY_STORE);
  }
  save() {
    mkdirSync(dirname(this.path), { recursive: true });
    const tmp = `${this.path}.tmp`;
    writeFileSync(tmp, JSON.stringify(this.data, null, 1));
    renameSync(tmp, this.path);
  }
  event(kind, payload) {
    this.data.events.push({ kind, payload, at: new Date().toISOString() });
  }
  get tracks() { return this.data.tracks; }
  get takes() { return this.data.takes; }
  get decisions() { return this.data.decisions; }
}
