// Create compiler: a Workbench brief compiles to job files in the EXACT
// harness job-JSON format (pilot/jobs/ is the format authority — same keys,
// same params block, sorted keys like the harness writes).
// Duration is bar-map math, never padding (KS-BUILD-001 discipline):
//   duration_s = bars × beatsPerBar × 60 / bpm

export const STAGE_VOCALIST = {
  full_render: 'lead',
  lead_vocal: 'lead',
  guest_vocal: 'guest',
  instrumental: null,
  assembly: null,
};

export function durationFromBarMap({ bars, bpm, beats_per_bar = 4 }) {
  if (!(bars > 0) || !(bpm > 0)) throw new Error('bars and bpm must be positive');
  return Math.round(bars * beats_per_bar * (60 / bpm) * 10) / 10;
}

export function compileJobs(brief) {
  const {
    brief_id, title, artist, artist_slug, label, genre_class, style_tags,
    key, bpm, time_signature = '4/4', bars, beats_per_bar = 4,
    lyrics = null, lyrics_version = 'v1', lyrics_authorship,
    guest_artist = null, guest_slug = null,
    model_id = 'ace-step-1.5', model_name = 'ACE-Step', model_version = '1.5',
    seed, attempt = 1, stages = ['full_render', 'lead_vocal', 'instrumental', 'assembly'],
  } = brief;
  if (!brief_id || !artist || !title) throw new Error('brief_id, artist and title are required');
  const duration_s = durationFromBarMap({ bars, bpm, beats_per_bar });
  const tags = Array.isArray(style_tags) ? style_tags.join(', ') : style_tags;
  const wanted = guest_artist ? [...stages.slice(0, 2), 'guest_vocal', ...stages.slice(2)] : stages;
  const jobs = [];
  for (const stage of wanted) {
    const who = STAGE_VOCALIST[stage];
    const vocalist = who === 'lead' ? artist : who === 'guest' ? guest_artist : null;
    const job = {
      attempt,
      brief_file: brief.brief_file || `${brief_id.toLowerCase()}.md`,
      brief_id,
      genre_class,
      job_id: `${brief_id}__${model_id}__${stage}__a${attempt}`,
      label,
      ledger_stub: {
        artist_id: artist_slug,
        brief_id,
        eligibility_tag: 'house-engine',
        label,
        lyrics_authorship: lyrics_authorship || 'house — workbench, independently authored',
        lyrics_version,
      },
      model_id,
      model_name,
      model_version,
      params: {
        batch_size: 4,
        bpm,
        duration_s,
        genre_tags: tags,
        guidance_scale: 15.0,
        infer_steps: 60,
        key,
        lyrics,
        multitrack: true,
        seed,
        style_tags: tags,
        tags,
        time_signature,
        use_lm_planner: true,
      },
      stage,
      vocalist,
    };
    if (guest_artist && stage === 'full_render') job.designated_guest = guest_artist;
    jobs.push(sortKeys(job));
  }
  return { duration_s, jobs };
}

function sortKeys(obj) {
  if (Array.isArray(obj)) return obj.map(sortKeys);
  if (obj && typeof obj === 'object') {
    return Object.fromEntries(Object.keys(obj).sort().map((k) => [k, sortKeys(obj[k])]));
  }
  return obj;
}

// ---- Album batch creation (re-sequence verdict addition) ----
// Modes: 'all' (whole album) · 'missing' (tracks with no jobs yet) ·
// 'retry_failed' · 'regen_rejects'. KEEPER PROTECTION IS AUTOMATIC:
// a track with a current keeper is excluded unless include_keepers is
// explicitly true — a batch can never silently overwrite a keeper.
export const STAGE_GPU_SECONDS = { full_render: 0.55, lead_vocal: 0.30, guest_vocal: 0.30, instrumental: 0.30, assembly: 15 };
export const GPU_USD_PER_HOUR = 0.8536; // bake-off watchdog accounting rate

export function estimateJobSeconds(job) {
  const f = STAGE_GPU_SECONDS[job.stage];
  return job.stage === 'assembly' ? f : Math.ceil(job.params.duration_s * f);
}

export function batchTargets(store, tracks, mode, include_keepers = false) {
  return tracks.filter((t) => {
    const hasKeeper = !!t.current_keeper_take_id;
    if (hasKeeper && !include_keepers) return false; // keeper protection
    if (mode === 'all') return true;
    if (mode === 'missing') return !store.jobs.some((j) => j.brief_id === t.brief_id);
    if (mode === 'retry_failed') return store.jobs.some((j) => j.brief_id === t.brief_id && String(j.state).toUpperCase() === 'FAILED');
    if (mode === 'regen_rejects') {
      const takes = store.takes.filter((x) => x.track_id === t.id);
      return takes.length > 0 && takes.every((x) => x.state === 'rejected');
    }
    throw new Error(`unknown batch mode: ${mode}`);
  });
}

export function compileBatch(store, { shared, tracks, mode = 'all', include_keepers = false, attempts = 1, authorized_max_usd }) {
  const targets = batchTargets(store, tracks, mode, include_keepers);
  const allJobs = [];
  for (const t of targets) {
    for (let a = 1; a <= attempts; a++) {
      const { jobs } = compileJobs({ ...shared, ...t, attempt: a, brief_id: t.brief_id });
      allJobs.push(...jobs);
    }
  }
  const est_gpu_seconds = allJobs.reduce((s, j) => s + estimateJobSeconds(j), 0);
  const est_cost_usd = +(est_gpu_seconds * (GPU_USD_PER_HOUR / 3600)).toFixed(4);
  const summary = {
    mode, track_count: targets.length, attempts_per_track: attempts,
    job_count: allJobs.length, est_gpu_seconds, est_cost_usd,
    authorized_max_usd: authorized_max_usd ?? null,
    protected_keepers: tracks.filter((t) => t.current_keeper_take_id).length,
  };
  if (authorized_max_usd != null && est_cost_usd > authorized_max_usd) {
    throw new Error(`batch estimate $${est_cost_usd} exceeds authorized max $${authorized_max_usd} — not submitted`);
  }
  return { summary, jobs: allJobs, targets };
}

export function renderBriefMarkdown(brief, duration_s) {
  const sections = (brief.sections || [])
    .map((s) => `| ${s.bars} | ${s.name} | ${s.vocalist || brief.artist}${s.mode ? ` — ${s.mode}` : ''} | ${s.notes || ''} |`)
    .join('\n');
  return `# ${brief.brief_id} — "${brief.title}" — ${brief.artist}

- **Brief ID:** ${brief.brief_id} · **Genre class:** ${brief.genre_class} · **Label:** ${brief.label}
- **Artist:** ${brief.artist} (${brief.artist_slug})${brief.guest_artist ? ` · **Designated guest:** ${brief.guest_artist}` : ''}
- **Key / tempo:** ${brief.key} · ${brief.bpm} BPM · **Target duration:** ${duration_s}s (bar-map math: ${brief.bars} bars × ${brief.beats_per_bar || 4} × 60/${brief.bpm})
- **Lyrics:** ${brief.lyrics_version || 'v1'} — independently authored in-house via FAITH STUDIOS Workbench. No Suno-era text.

## Lyrics

${brief.lyrics || '_(instrumental — declared)_'}

## Arrangement plan

| Bars | Section | Vocalist / mode | Notes |
|---|---|---|---|
${sections}
`;
}
