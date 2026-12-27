// Chat-verdict R1 failure vocabulary — the only rejection/failure reasons
// a non-keeper take may carry. Multiple reasons + timestamped notes allowed.
export const FAILURE_VOCAB = Object.freeze([
  'VOCAL_MODE_MISMATCH',
  'VOICE_IDENTITY_DRIFT',
  'VOCAL_BALANCE',
  'LYRIC_DEVIATION',
  'GUEST_MISSING',
  'GUEST_IDENTITY_MISMATCH',
  'ARRANGEMENT_FAILURE',
  'AUDIO_ARTIFACT',
  'RIGHTS_BLOCKED',
  'ARTISTIC_VETO',
]);

// Eligibility law (design §6.5 invariant 2): nothing else enters, ever.
// A record tagged `suno-output` is refused by every ingest path.
export const ELIGIBILITY_TAGS = Object.freeze([
  'house-engine',
  'independent',
  'reference-cleared',
]);

export const BARRED_TAG = 'suno-output';

export function assertFailureReasons(reasons) {
  if (!Array.isArray(reasons) || reasons.length === 0) {
    throw new Error('at least one R1 failure reason is required');
  }
  for (const r of reasons) {
    if (!FAILURE_VOCAB.includes(r)) throw new Error(`unknown failure reason: ${r}`);
  }
  return reasons;
}
