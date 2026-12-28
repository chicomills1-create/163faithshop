// Seed the Slice 2 registries — data/dossiers.json + data/compositions.json
// — from the records of record (the shared packet's Faith pilot briefs
// KS-PILOT-10/11/12/15 and Tone Census dossier 005). Same pattern as
// seed.mjs: reads the packet at seed time only; the OUTPUT JSON is what
// ships on the branch, so the deployed service never touches packet
// paths. Dossier prose blocks are authored here from the briefs' own
// "Voice target" lines and the census dossier's facts — the sources are
// cited per dossier, and open record conflicts are carried as conflicts,
// never silently averaged (Tone Census dossier 005 §7 law).
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const WB = join(dirname(fileURLToPath(import.meta.url)), '..');
const PKT = process.env.FAITH_WB_PACKET_DIR
  || '/home/hatch/workspace/kairobot-overhaul-2026-10-18/td-overhaul/packet-own-music-engine';
const FAITH_LABEL = '16:3 Faith Records';
const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));

// ---------- compositions: parse the briefs of record ----------
function parseBrief(file) {
  const md = readFileSync(join(PKT, 'pilot', 'briefs', file), 'utf8');
  const head = (re) => (re.exec(md) || [])[1] || null;
  const brief_id = head(/#\s+(KS-PILOT-\d+)/);
  const title = head(/#\s+KS-PILOT-\d+\s+—\s+"([^"]+)"/);
  const artist = head(/\*\*Artist:\*\*\s+([^·\n]+)/).trim();
  const genre_class = head(/\*\*Genre class:\*\*\s+([^·\n]+)/).trim();
  const label = head(/\*\*Label:\*\*\s+([^\n]+)/).trim();
  const key = head(/\*\*Key \/ tempo:\*\*\s+([^·\n]+)/).trim();
  const bpm = Number(head(/(\d+)\s+BPM/));
  const declared = head(/\*\*Target duration:\*\*\s+≈?([\d:]+)/);
  const declared_target_s = declared
    ? declared.split(':').reduce((s, x) => s * 60 + Number(x), 0)
    : null;
  const guest_artist = (() => {
    const g = head(/\*\*Designated sung guest:\*\*\s+\*\*([^*]+)\*\*/);
    return g ? g.trim() : null;
  })();

  // Lyrics block: between "## Lyrics" and "## Arrangement plan", with the
  // bold markers stripped exactly as seed.mjs strips them. Authored form
  // is preserved verbatim otherwise — (repeat) markers included; expanding
  // them is the input compiler's job, never the seed's.
  const lm = /## Lyrics[^\n]*\n([\s\S]*?)\n## /.exec(md);
  const lyrics = lm[1]
    .replace(/\*\*(\[[^\]]+\][^*]*)\*\*/g, '$1')
    .replace(/\*\*/g, '')
    .trim();

  // Arrangement table: | bars | section | vocalist | notes/stem |
  const sections = [];
  for (const row of md.matchAll(/\|\s*(\d+)\s*[–-]\s*(\d+)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*([^|]*?)\s*\|/g)) {
    const [, from, to, name, vocalist, notes] = row;
    sections.push({
      name: name.trim(),
      bars: Number(to) - Number(from) + 1,
      vocalist: vocalist.replace(/\*\*/g, '').trim(),
      notes: notes.replace(/\*\*/g, '').trim(),
    });
  }
  // Modes: the lyric headers carry the delivery annotations
  // ("[Intro — spoken]", "[Hook — congregational, shouted in unison]").
  const headerMode = {};
  for (const h of lyrics.matchAll(/\[([^\]—]+)(?:\s+—\s+([^\]]+))?\]/g)) {
    const fam = h[1].trim().toLowerCase();
    if (h[2] && !headerMode[fam]) headerMode[fam] = h[2].trim();
  }
  for (const s of sections) {
    const fam = s.name.toLowerCase().replace(/^final\s+/, '');
    const paren = /\(([^)]+)\)/.exec(s.vocalist);
    s.mode = headerMode[fam] || (paren ? paren[1] : null) || 'as briefed';
    if (paren) s.vocalist = s.vocalist.replace(/\s*\([^)]+\)/, '').trim();
  }
  return {
    brief_id, title, artist,
    artist_slug: artist.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    label, genre_class, key, bpm, time_signature: '4/4',
    declared_target_s, guest_artist,
    lyrics_version: 'v1', instrumental: false,
    lyrics, sections,
    source: `pilot/briefs/${file}`,
  };
}

const briefsDoc = readJson(join(PKT, 'pilot', 'briefs', 'briefs.json'));
const faithBriefs = briefsDoc.briefs.filter((b) => b.label === FAITH_LABEL);
const styleByBrief = new Map(faithBriefs.map((b) => [b.brief_id, b.style_tags]));
const compositions = faithBriefs.map((b) => {
  const c = parseBrief(b.file);
  if (styleByBrief.get(c.brief_id)) c.style_tags = styleByBrief.get(c.brief_id);
  return c;
});

// ---------- dossiers: authored from the records of record ----------
const dossiers = [
  {
    artist_slug: 'miriam-shiloh', artist: 'Miriam Shiloh', label: FAITH_LABEL,
    status: 'COMPLETE',
    voice_profile: {
      prose: 'Unhurried worship lead: prayer-register verses opening into a full-voice chorus. She is the house\u2019s worship-ballad lead \u2014 warm, unforced, close to the prayer she is singing. Choir swells answer her and never cover her; she stays distinguishable from her own choir stack at every moment. Piano-led tenderness underneath, strings entering as the song opens. She carries the room by stillness and conviction, never by volume or ornament.',
      register: 'female worship lead \u2014 prayer register opening to full voice',
      delivery: 'unhurried, unforced, intimate; conviction over volume',
      modes: [
        { name: 'Worship-ballad lead', summary: 'Prayer-register verses, full-voice chorus; the pilot\u2019s designated Faith worship lead' },
        { name: 'Choir-stack answer', summary: 'A harmony stack answers her \u2014 it is a stack, not a guest, and never covers the lead' },
      ],
    },
    keeper_pattern: [
      'Lyrics rendered exactly as written (transcript-verified)',
      'The 72 BPM worship map holds \u2014 no drag in the long chorus',
      'Lead stays distinguishable from her own choir stack in blind scoring (\u226595% gate)',
      'Credits solo: choir is a stack, never a guest credit',
    ],
    tempo_key_law: {
      statement: 'Worship ballads on the brief\u2019s bar map; pacing is law \u2014 the map\u2019s tempo holds end to end, no drag in long choruses.',
      bpm: [72, 72], keys: ['C major'],
    },
    identity_descriptors: ['female worship lead', 'prayer-register verses', 'full-voice chorus', 'choir swells as answer, never cover'],
    signature: [
      { requirement: 'The chorus is sung full-voice by her', section_match: 'chorus' },
      { requirement: 'The record closes on voice and piano alone', section_match: 'outro' },
    ],
    exclusions: ['choir covering the lead', 'any guest vocalist (the choir is a stack, not a guest)', 'tempo drag under the bar map', 'ornamental melisma over the prayer register'],
    conflicts: [],
    sources: ['pilot/briefs/brief-10.md (artist profile + voice target, verbatim basis)', 'tone-census/INDEX.json entry: miriam-shiloh'],
  },
  {
    artist_slug: 'of-the-heavens', artist: 'Of The Heavens', label: FAITH_LABEL,
    status: 'COMPLETE',
    voice_profile: {
      prose: 'A sister duo in close harmony \u2014 two young voices blended as one instrument. Verses and choruses are carried together; their sound is kitchen-table worship grown into eternity, warm, familial, unhurried. When a designated guest answers them, the duo remains the lead and the guest is the answering voice. The interplay is planned on the bar map, never left to chance: counter-lines interlock, with no collisions and no dead air.',
      register: 'female duo, sister harmonies blended as one lead',
      delivery: 'warm, familial, unhurried; planned call-and-response interplay',
      modes: [
        { name: 'Duo harmony lead', summary: 'Sisters in harmony carry verses and choruses together' },
        { name: 'Guest answering voice', summary: 'The designated guest sings his own sections and answers the duo\u2019s line-ends' },
      ],
    },
    keeper_pattern: [
      'Designated guest present and SUNG \u2014 a distinct voice answering the duo (guest-presence gate: 100%)',
      'Bridge counter-lines interlock on the shared bar map \u2014 no collisions, no dead air',
      'Lyrics rendered exactly as written for ALL vocalists (per-stem transcript verification)',
      'The duet feels alive \u2014 interplay is a keeper criterion, not just presence',
    ],
    tempo_key_law: {
      statement: 'Duo records on the brief\u2019s bar map; the guest\u2019s entries land on the shared grid \u2014 counter-lines are mapped, never improvised over the duo.',
      bpm: [76, 76], keys: ['G major'],
    },
    identity_descriptors: ['female sister duo', 'close two-voice harmony', 'warm R&B tenor designated guest as answering voice'],
    signature: [
      { requirement: 'Verses and choruses are carried by the duo in harmony', section_match: 'chorus' },
      { requirement: 'The bridge is planned counter-lines \u2014 duo and guest interlocking', section_match: 'bridge' },
    ],
    exclusions: ['a lifeless duet (interplay is a keeper criterion)', 'the guest covering the duo lead', 'an uncredited or spoken-only designated guest', 'counter-line collisions or dead air'],
    conflicts: [],
    sources: ['pilot/briefs/brief-11.md (artist profiles + voice targets, verbatim basis)', 'tone-census/INDEX.json entry: of-the-heavens', 'Ordinary artist dossier \u2014 no reference or qualification status (Phase-1 plan standing)'],
  },
  {
    artist_slug: 'gideon-vale', artist: 'Gideon Vale', label: FAITH_LABEL,
    status: 'COMPLETE',
    voice_profile: {
      prose: 'Marching, declarative faith rap \u2014 authority over ornament, no melisma. Verses are tight and percussive, chest-forward over a marching kit, every line landed like a boot on pavement. The hook is congregational, shouted in unison so a crowd can carry it: call-and-response with the answers on the off-beats. A spoken intro and a spoken outro frame the record like a drill command. The unison layer is his own voice multiplied \u2014 never a guest.',
      register: 'male faith rapper \u2014 declarative, chest-forward',
      delivery: 'marching and percussive; spoken frame; congregational shouted hook',
      modes: [
        { name: 'Faith rap verses', summary: 'Marching, declarative verses over a marching kit with brass stabs' },
        { name: 'Congregational hook', summary: 'Shouted unison call-and-response; answers land on the off-beats' },
        { name: 'Spoken frame', summary: 'Spoken intro and outro; half-time spoken-cadence bridge' },
      ],
    },
    keeper_pattern: [
      'Lyrics rendered exactly as written (transcript-verified)',
      'The hook\u2019s call-and-response timing lands on the grid \u2014 parenthetical answers on the off-beats as mapped',
      'Credits solo: the unison layer is his own voice, never a guest credit',
      'Vocalist recognizable in blind scoring (\u226595% gate)',
    ],
    tempo_key_law: {
      statement: 'Faith rap on the marching map (90 BPM, E minor for Armor Check); the bridge drops to half-time spoken cadence and the hook returns at full march.',
      bpm: [90, 90], keys: ['E minor'],
    },
    identity_descriptors: ['male faith rapper', 'marching declarative delivery', 'congregational shouted hook', 'spoken intro and outro frame'],
    signature: [
      { requirement: 'The hook is a congregational shout in unison', section_match: 'hook' },
      { requirement: 'A spoken intro opens the record', section_match: 'intro' },
      { requirement: 'A spoken outro closes the record', section_match: 'outro' },
    ],
    exclusions: ['melisma or ornament over the declarative delivery', 'any guest credit (the unison layer is his own voice)', 'hook answers off the grid', 'a sung (non-spoken) intro or outro frame'],
    conflicts: [],
    sources: ['pilot/briefs/brief-12.md (artist profile + voice target, verbatim basis)', 'tone-census/INDEX.json entry: gideon-vale'],
  },
  {
    artist_slug: 'june-abernathy', artist: 'June Abernathy', label: FAITH_LABEL,
    status: 'COMPLETE',
    voice_profile: {
      prose: 'Clear country-folk alto with a storyteller\u2019s timing \u2014 gratitude without sentimentality overload. Small-town country warmth with a faith center: acoustic guitar-led, mandolin sparkle, soft fiddle, the arrangement sparse as mapped. Her voice sits close and plain-spoken, a lantern rather than a floodlight, and the record stays inside the folk frame from the first verse to the single-guitar outro. No pop gloss ever creeps over it.',
      register: 'female country-folk alto',
      delivery: 'plain-spoken storyteller\u2019s timing; close and unhurried',
      modes: [
        { name: 'Country-folk storytelling lead', summary: 'Verses and choruses carried conversationally over an acoustic palette' },
        { name: 'Soft outro', summary: 'Single guitar, voice soft \u2014 the record dims to a lantern' },
      ],
    },
    keeper_pattern: [
      'Lyrics rendered exactly as written (transcript-verified)',
      'The folk arrangement stays sparse as mapped \u2014 no pop gloss creep (arrangement-fidelity check)',
      'Credits solo',
      'Vocalist recognizable in blind scoring (\u226595% gate)',
    ],
    tempo_key_law: {
      statement: 'Country/folk on the brief\u2019s map (88 BPM, D major for Mason Jar Sky); percussion (cajon) enters only from the second chorus.',
      bpm: [88, 88], keys: ['D major'],
    },
    identity_descriptors: ['female country-folk alto', 'storyteller\u2019s timing', 'acoustic guitar, mandolin and fiddle palette', 'faith-centered small-town warmth'],
    signature: [
      { requirement: 'The bridge is an acoustic break \u2014 guitar alone under the voice', section_match: 'bridge' },
      { requirement: 'The record closes soft, single guitar and voice', section_match: 'outro' },
    ],
    exclusions: ['pop gloss over the folk frame', 'drums before the second chorus', 'sentimentality overload', 'a full-band outro (the close is single guitar, voice soft)'],
    conflicts: [],
    sources: ['pilot/briefs/brief-15.md (artist profile + voice target, verbatim basis)', 'tone-census/INDEX.json entry: june-abernathy'],
  },
  {
    artist_slug: 'zipporah-nwankwo', artist: 'Zipporah Nwankwo', label: FAITH_LABEL,
    status: 'COMPLETE',
    voice_profile: {
      prose: 'A Nigerian-American worship poet whose records run on living water: sung worship-poetry verses in a clear soprano, a spoken-word pre-chorus she speaks herself \u2014 soft and close \u2014 on every record, and a real sung hook, warm, intimate and unhurried. Intensity comes from intimacy and conviction, never from force, inside Mother Hattie\u2019s warm standard: warm piano, soft strings, brushed drums, and a featured instrument standing front as second witness.',
      register: 'clear soprano (Music-lane record of record; see conflicts)',
      delivery: 'warm, intimate, unhurried; spoken-word pre-chorus soft and close',
      modes: [
        { name: 'Sung worship-poetry verses', summary: 'Clear soprano, sung-verse worship-poetry delivery \u2014 wells-and-waters imagery sung plain' },
        { name: 'Spoken-word pre-chorus (signature)', summary: 'A spoken-word pre-chorus she speaks HERSELF on every record, soft and close; a take missing it is NOT a keeper' },
        { name: 'Sung hook', summary: 'A real sung hook on the same record \u2014 warm, intimate, unhurried' },
      ],
    },
    keeper_pattern: [
      'Her spoken-word pre-chorus is present, spoken by HER, on every record \u2014 missing it fails the take on the spot',
      'KJV anchor fragment exactly once, in the bridge only, verbatim \u2014 reworded, repeated or misplaced fails the take',
      'Bookends verbatim: the Mother Hattie tag and shared stamp at the open; the locked outro cluster (Jesus \u2192 Pastor Chico Mills \u2192 163 Faith) at the close',
      'Warm standard holds: featured instrument front as second witness; never trap-hard',
    ],
    tempo_key_law: {
      statement: 'No single tempo or key is artist law for Zipporah: the firing sheets spec 76\u201392 BPM per track and the site sound line cites 72 BPM for the debut; the reference track\u2019s tempo and key are UNSOURCED in the records. Per-sheet tempo governs.',
      bpm: null, keys: [],
    },
    identity_descriptors: ['Nigerian-American worship poet', 'clear soprano (governing record)', 'spoken-word pre-chorus signature', 'Mother Hattie warm standard', 'wells-and-waters testimony'],
    signature: [
      { requirement: 'A spoken-word pre-chorus, spoken by her, on every record', section_match: 'pre-chorus' },
      { requirement: 'The KJV anchor fragment sits in the bridge, exactly once, verbatim', section_match: 'bridge' },
      { requirement: 'The locked outro cluster closes the record verbatim, in house order', section_match: 'outro' },
    ],
    exclusions: ['a record without her spoken word', 'trap-hard production (the warm standard bars the hard edge)', 'a reworded, repeated or misplaced KJV fragment', 'fabricated personal testimony (present-tense faith only)', 'a reworded bookend \u2014 tag, stamp or outro cluster'],
    conflicts: [
      {
        field: 'genre and voice description',
        note: 'The site/registry record shelves her R&B/Soul and describes a smoked-honey alto; the filing packet (Primary genre Christian/Gospel) and the Music-lane record govern for her slot per PHASE-1-BUILD-PLAN \u00a74, and this dossier follows the governing record. The divergence stands unresolved on the record (tone-census/005-ZIPPORAH-NWANKWO.md \u00a77) \u2014 it is carried here, not averaged away.',
      },
    ],
    sources: ['tone-census/005-ZIPPORAH-NWANKWO.md (dossier of record, \u00a71\u2013\u00a76)', 'tone-census/INDEX.json entry 005'],
  },
];

writeFileSync(join(WB, 'data', 'dossiers.json'), JSON.stringify({
  schema: 'faith-studios/dossiers@1',
  law: 'A dossier is the artist of record for the input compiler: voice profile, keeper pattern, tempo/key law, identity descriptors, signature requirements, exclusions. NO DOSSIER, NO FIRING \u2014 the compiler refuses an artist whose dossier is missing or incomplete. Open record conflicts are carried in `conflicts`, never silently reconciled.',
  generated_by: 'scripts/seed-dossiers.mjs',
  dossiers,
}, null, 1));
writeFileSync(join(WB, 'data', 'compositions.json'), JSON.stringify({
  schema: 'faith-studios/compositions@1',
  law: 'Compositions of record for the input compiler, parsed from the pilot briefs: authored lyrics WITH their annotations and (repeat) markers intact, plus the arrangement section map. Expanding repeats is the compiler\u2019s job.',
  generated_by: 'scripts/seed-dossiers.mjs',
  compositions,
}, null, 1));
console.log(`dossiers: ${dossiers.length} · compositions: ${compositions.length} (${compositions.map((c) => c.brief_id).join(', ')})`);
