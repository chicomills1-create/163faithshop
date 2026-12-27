// Keeper law (design §6.5, verdict §4): KeeperDecision is APPEND-ONLY and is
// the authority. The track's current keeper is a projection of the log.
// - at most ONE current keeper per track;
// - a keeper is bound to the take's final mix hash — any mix change
//   invalidates it and re-approval is required;
// - designation is refused when QA shows a designated guest absent, lyrics
//   or credits incorrect, critical audio defects, or rights defects;
// - a founder veto revokes eligibility and blocks export of that revision.
import { assertFailureReasons } from './vocab.js';

export function currentKeeper(decisions, trackId) {
  let keeper = null;
  for (const d of decisions) {
    if (d.track_id !== trackId) continue;
    if (d.action === 'designate' || d.action === 'supersede') keeper = d;
    if (d.action === 'veto' || d.action === 'reopen' || d.action === 'invalidate') {
      if (keeper && d.take_id === keeper.take_id) keeper = null;
    }
  }
  return keeper;
}

export function designateKeeper(store, { track_id, take_id, actor, reason = '' }) {
  const track = store.tracks.find((t) => t.id === track_id);
  if (!track) throw new Error(`unknown track: ${track_id}`);
  const take = store.takes.find((t) => t.id === take_id && t.track_id === track_id);
  if (!take) throw new Error(`take ${take_id} does not belong to track ${track_id}`);
  if (take.state === 'quarantined_rights' || take.eligibility_tag === 'suno-output') {
    throw new Error('keeper refused: rights defect on take');
  }
  // Re-sequence verdict, Research mode: an experimental render can NEVER
  // silently become a production keeper. Promotion is an explicit,
  // audited act (promoteToProduction) — designation alone cannot do it.
  if (take.mode !== 'production' || take.production_eligible !== true) {
    throw new Error('keeper refused: research-mode take is not production-eligible (explicit promotion required)');
  }
  const critical = (take.qa || []).filter((q) => q.result === 'fail' && q.critical);
  if (critical.length) {
    throw new Error(`keeper refused: critical QA failures: ${critical.map((q) => q.check).join(', ')}`);
  }
  const prior = currentKeeper(store.decisions, track_id);
  const decision = {
    id: `kd_${String(store.decisions.length + 1).padStart(5, '0')}`,
    track_id,
    take_id,
    action: prior ? 'supersede' : 'designate',
    supersedes: prior ? prior.id : null,
    actor,
    reason,
    final_mix_sha256: take.asset.sha256, // keeper is bound to THIS mix hash
    at: new Date().toISOString(),
  };
  store.decisions.push(decision); // append-only: never edited, never deleted
  take.state = 'keeper';
  if (prior) {
    const old = store.takes.find((t) => t.id === prior.take_id);
    if (old && old.state === 'keeper') old.state = 'superseded';
  }
  track.current_keeper_take_id = take_id;
  return decision;
}

// Explicit, audited promotion of a research take to production
// eligibility. This is the ONLY door from Research mode to a keeper.
export function promoteToProduction(store, { take_id, actor, reason }) {
  if (!reason) throw new Error('promotion requires a recorded reason (never silent)');
  const take = store.takes.find((t) => t.id === take_id);
  if (!take) throw new Error(`unknown take: ${take_id}`);
  take.mode = 'production';
  take.production_eligible = true;
  store.decisions.push({
    id: `kd_${String(store.decisions.length + 1).padStart(5, '0')}`,
    track_id: take.track_id, take_id, action: 'promote', supersedes: null,
    actor, reason, final_mix_sha256: take.asset.sha256, at: new Date().toISOString(),
  });
  return take;
}

export function rejectTake(store, { take_id, actor, reasons, note = '' }) {
  assertFailureReasons(reasons);
  const take = store.takes.find((t) => t.id === take_id);
  if (!take) throw new Error(`unknown take: ${take_id}`);
  take.state = 'rejected';
  take.rejection = { reasons, note, actor, at: new Date().toISOString() };
  const keeper = currentKeeper(store.decisions, take.track_id);
  if (keeper && keeper.take_id === take_id) {
    store.decisions.push({
      id: `kd_${String(store.decisions.length + 1).padStart(5, '0')}`,
      track_id: take.track_id, take_id, action: 'reopen', supersedes: keeper.id,
      actor, reason: note || reasons.join(', '), final_mix_sha256: keeper.final_mix_sha256,
      at: new Date().toISOString(),
    });
    const track = store.tracks.find((t) => t.id === take.track_id);
    if (track) track.current_keeper_take_id = null;
  }
  return take;
}

export function vetoTake(store, { take_id, actor, note = '' }) {
  const take = rejectTake(store, { take_id, actor, reasons: ['ARTISTIC_VETO'], note });
  take.vetoed = true; // verdict §4: veto revokes eligibility + blocks export
  return take;
}

// If a take's mix bytes change, its keeper decision no longer describes the
// current mix: invalidate (append-only) and clear the projection.
export function invalidateIfMixChanged(store, take) {
  const keeper = currentKeeper(store.decisions, take.track_id);
  if (keeper && keeper.take_id === take.id && keeper.final_mix_sha256 !== take.asset.sha256) {
    store.decisions.push({
      id: `kd_${String(store.decisions.length + 1).padStart(5, '0')}`,
      track_id: take.track_id, take_id: take.id, action: 'invalidate',
      supersedes: keeper.id, actor: 'system',
      reason: 'final mix hash changed after designation; re-approval required',
      final_mix_sha256: keeper.final_mix_sha256, at: new Date().toISOString(),
    });
    take.state = 'unreviewed';
    const track = store.tracks.find((t) => t.id === take.track_id);
    if (track) track.current_keeper_take_id = null;
    return true;
  }
  return false;
}
