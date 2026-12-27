// Canonical ingestion contract (WORKBENCH-DESIGN §6.5/§7, verdict §2/§3).
// Takes enter ONLY through here: hash-verified, eligibility-checked,
// `suno-output` refused at the boundary — by construction, not convention.
import { createHash } from 'node:crypto';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { ELIGIBILITY_TAGS, BARRED_TAG } from './vocab.js';

export function sha256Buffer(buf) {
  return createHash('sha256').update(buf).digest('hex');
}

export function sha256File(path) {
  return sha256Buffer(readFileSync(path));
}

// Deep scan: a barred tag anywhere in the submitted record refuses ingest.
export function findBarredTag(value, path = '$') {
  if (typeof value === 'string') {
    return value.toLowerCase() === BARRED_TAG ? path : null;
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) {
      const hit = findBarredTag(value[i], `${path}[${i}]`);
      if (hit) return hit;
    }
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      if (k.toLowerCase().includes(BARRED_TAG)) return `${path}.${k}`;
      const hit = findBarredTag(v, `${path}.${k}`);
      if (hit) return hit;
    }
  }
  return null;
}

// Minimal WAV header parse (PCM): duration + format facts without ffprobe.
export function wavFacts(buf) {
  if (buf.length < 44 || buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WAVE') return null;
  let offset = 12, fmt = null, dataBytes = null;
  while (offset + 8 <= buf.length) {
    const id = buf.toString('ascii', offset, offset + 4);
    const size = buf.readUInt32LE(offset + 4);
    if (id === 'fmt ') {
      fmt = {
        audioFormat: buf.readUInt16LE(offset + 8),
        channels: buf.readUInt16LE(offset + 10),
        sampleRate: buf.readUInt32LE(offset + 12),
        byteRate: buf.readUInt32LE(offset + 16),
        bitsPerSample: buf.readUInt16LE(offset + 22),
      };
    }
    if (id === 'data') dataBytes = size;
    if (fmt && dataBytes != null) break;
    offset += 8 + size + (size % 2);
  }
  if (!fmt || !fmt.byteRate) return null;
  return { ...fmt, duration_s: dataBytes != null ? +(dataBytes / fmt.byteRate).toFixed(3) : null };
}

/**
 * Ingest one take through the canonical contract.
 * input: { track_id, job_id?, kind, role, eligibility_tag, file_path,
 *          expected_sha256?, engine?, model_version?, seed?, lyrics_version? }
 * Returns a Take record (state: unreviewed) or throws with a stable code.
 */
export function ingestTake(input) {
  const barredAt = findBarredTag(input);
  if (barredAt) {
    const err = new Error(`ingest refused: barred eligibility material at ${barredAt}`);
    err.code = 'RIGHTS_BLOCKED';
    throw err;
  }
  if (!ELIGIBILITY_TAGS.includes(input.eligibility_tag)) {
    const err = new Error(`ingest refused: eligibility_tag must be one of ${ELIGIBILITY_TAGS.join(', ')}`);
    err.code = 'RIGHTS_BLOCKED';
    throw err;
  }
  if (!input.track_id || !input.file_path) throw new Error('track_id and file_path are required');
  if (!existsSync(input.file_path)) throw new Error(`asset not found: ${input.file_path}`);
  const buf = readFileSync(input.file_path);
  const sha256 = sha256Buffer(buf);
  if (input.expected_sha256 && input.expected_sha256 !== sha256) {
    const err = new Error(`hash mismatch: expected ${input.expected_sha256}, got ${sha256}`);
    err.code = 'HASH_MISMATCH';
    throw err;
  }
  const ext = (input.file_path.split('.').pop() || '').toLowerCase();
  const facts = ext === 'wav' ? wavFacts(buf) : null;
  // Research mode (re-sequence verdict): a take is RESEARCH unless the
  // brief that produced it was a production brief. Research renders can
  // never silently become production keepers (keeper.js enforces).
  const mode = input.mode === 'production' ? 'production' : 'research';
  return {
    mode,
    production_eligible: mode === 'production',
    id: `take_${sha256.slice(0, 12)}`,
    track_id: input.track_id,
    job_id: input.job_id || null,
    kind: input.kind || 'full',
    role: input.role || 'master',
    eligibility_tag: input.eligibility_tag,
    engine: input.engine || null,
    model_version: input.model_version || null,
    seed: input.seed ?? null,
    lyrics_version: input.lyrics_version || null,
    asset: {
      path: input.file_path,
      sha256,
      size: statSync(input.file_path).size,
      format: ext,
      duration_s: facts?.duration_s ?? input.duration_s ?? null,
      sample_rate: facts?.sampleRate ?? null,
      channels: facts?.channels ?? null,
    },
    state: 'unreviewed',
    qa: input.qa || [],
    ingested_at: new Date().toISOString(),
  };
}
