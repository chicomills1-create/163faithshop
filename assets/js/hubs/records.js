/* 16:3 FAITH RECORDS — the label hub (route #/records). REDESIGN 2026-11-28.
   Founder verdict on the landed page (2026-11-28, his own screenshot):
   "This is ugly though. I think we need to do a better job with the
   label page itself." This module replaces the landed design while
   keeping its data discipline and its submission door intact.

   WHAT CHANGED vs the landed page (base: label-page-final/landing-files
   records.js, md5 862d102553a03453be91d4187853e2f0):
   - HERO: the founder-approved SEAL (assets/img/label/label-seal.webp)
     large and centered, the imprint line, the loud headline, one line
     on what the label is. No banner split, no genre wall above the
     fold, no headline clipped under the fixed topbar (top spacing +
     scroll-margin now clear --topbar-h with room to spare).
   - THE ARTISTS: the full roster as artwork-led cards — real
     generated portraits from each act's GENERATION-PREP locked
     descriptors (founder amendment 2026-11-28: "make real pics go
     there, with each created artist as the face for each box"). The
     duo leads, featured, with its real cover + member portraits.
     Every other act carries its own portrait — never a stock face,
     never a fabricated wrong face, never an initials placeholder.
   - THE RELEASES: three honest cards — 163FR-001 "We Are Coming"
     (Silas Reed feat. Amara Grace, NOT YET PLAYABLE), Malachi's
     single "16:3 (God So Loved)" (Malachi feat. Amara Grace, NOT YET
     PLAYABLE on this page — its play wiring is a named landing step,
     see LANDING.md), 163FR-005 the John film score (arrives with the
     film). The old card that billed the duo song as 163FR-001 is
     corrected per the FOUNDER RULINGS 2026-11-28 in ROSTER.md.
   - THE SOUNDS: the 16 genre tiles are DEMOTED from a wall of boxes
     to one refined list — tap a row, read its vision in the detail
     panel, pitch it into the introduction form with the lane chosen.
     The door's behavior is the landed door's behavior, unchanged:
     select → detail → pitch prefills the form's genre select and
     scrolls to it; the form prepares a mailto to hello@163faith.com
     in the visitor's own email app. Nothing is uploaded, stored, or
     sent by this page, and the copy promises no A&R review, signing,
     or response.
   - This redesign ABSORBS the queued records.js presentation copy-fix:
     every instance of the retired AI-artist framing is gone; artists
     are presented as "Signed to 16:3 Faith Records" throughout.

   STRUCTURE (kept from the landed module): DATA layer (LABEL, ACTS,
   RELEASES, STORY, VALUES, GENRES — every word of copy and every
   catalog fact lives here and only here) / PRESENTATION (the CSS
   string; the standalone extract ships beside the module as
   assets/css/records.css, byte-identical) / STRUCTURE + RENDER.
   Every class is rec- prefixed and scoped to this hub.

   HONESTY LAW (binding):
   - Play states are stated, never implied: a release with no live,
     wired master on this page reads NOT YET PLAYABLE. Never a fake
     play button, never an invented count, never a second player.
   - Portraits are the acts' own generated faces, built from their
     locked descriptors and graded against them (packet checker leg).
   - The submissions form is an INTRODUCTION door only (see above).

   PLACEMENT: route #/records (door name "The Label" in shell nav),
   unchanged.

   ARTIST PAGES (this packet, 2026-11-28 — founder direction: "like
   kairo.. each artist will have their own personal page on 163 faith
   label page" + "id use kairo as the template for all music"): every
   act card now opens the act's own page at #/records/<slug>, using
   the shell's sub-route pattern exactly as people.js does — the
   shell routes the first hash segment, this module parses the rest.
   Page content lives in assets/data/label-artists.json (fetched and
   cached, the people.js data pattern), so copy and play states are
   data, not code. Page anatomy follows the Kairo music artist-page
   template: the host presents the artist (the Seal + the imprint
   line), the big portrait hero, the act's releases sequenced as the
   page's core with honest play states, then the story / the sound /
   the Scripture anchor, and a closing rail of fellow acts ("More
   from The Label") as portrait cards. A release plays only when its
   data play field says playable and carries a src — through the
   house Player's direct-file call, player.play({title, sub, src}),
   the mechanism the house Player uses for file tracks. No second player, no
   fake play buttons. If the data file cannot be loaded, the hub
   renders exactly as the redesign built it and an artist-page hash
   falls back to the hub — fail-soft, never a blank page. */

/* ================= DATA LAYER ================= */

const LABEL = {
  name: '16:3 Faith Records',
  imprint: '16:3 Faith Records presents…',
  seal: 'assets/img/label/label-seal.webp',
  compact: 'assets/img/label/label-compact.webp',
  /* Spec: "the label in a sentence" — the meaning may not drift. */
  tagline: 'The record label of 16:3 Faith — the futuristic hip hop church sound, made in this house.',
  whatItIs: '16:3 Faith Records is 16:3 Faith\u2019s own imprint — the standing home for every Faith-owned recording, filed in order under the 163FR catalog.',
  /* Entity association (founder order 2026-12-06; ChatGPT gate cleared 2026-12-10): the owner text — verbatim everywhere it appears: this hero, llms.txt, llms-full.txt, and the JSON-LD label description. */
  ownerLine: '16:3 Faith Records is the record label of 16:3 Faith, a roster of artists signed to 16:3 Faith Records who make Scripture-anchored music for the futuristic hip hop church. 16:3 Faith Records was founded and is owned by Pastor Jeremy "Chico" Mills.',
  footerLine: '16:3 Faith Records · A 16:3 Faith label',
  credits: ['\u2117 2026 16:3 Faith Records', '\u00a9 2026 16:3 Faith Records'],
};

/* THE ARTISTS — catalog order (ROSTER.md): the founding duo first and
   featured, then every signed act by catalog debut. Portraits live at
   assets/img/label/<slug>.webp, generated from each act's
   GENERATION-PREP locked descriptors and graded in the packet. */
const ACTS = [
  {
    slug: 'malachi-amara',
    billing: 'Malachi & Amara Grace',
    catalog: 'The founding act',
    lane: 'His verses · her voice',
    single: null,
    art: 'assets/img/label/malachi-amara-duo-cover-163.webp',
    featured: true,
    chip: 'Signed to 16:3 Faith Records',
    /* The act's approved one-line bio, verbatim from ARTIST.md. */
    actBio: 'Malachi & Amara Grace — his verses, her voice, one anthem: the 16:3 sound, on 16:3 Faith Records.',
    artistHash: '#/records/malachi-amara',
    members: [
      {
        name: 'Malachi',
        role: 'His verses',
        portrait: 'assets/img/label/malachi-portrait.webp',
        /* Approved one-line bio, verbatim from ARTIST.md. */
        bio: 'Malachi is an artist signed to 16:3 Faith Records — a herald\u2019s voice for the futuristic hip hop church, carrying the word in rap beside Amara Grace.',
      },
      {
        name: 'Amara Grace',
        role: 'Her voice',
        portrait: 'assets/img/label/amara-grace-portrait.webp',
        /* Approved one-line bio, verbatim from ARTIST.md. */
        bio: 'Amara Grace is an artist signed to 16:3 Faith Records — a voice for the futuristic hip hop church, carrying the 16:3 sound.',
      },
    ],
  },
  { slug: 'miriam-shiloh', billing: 'Miriam Shiloh', catalog: '163FR-002', lane: 'Worship ballads — a soaring mezzo, unhurried', single: 'More of You (He Must Increase)', art: 'assets/img/label/miriam-shiloh.webp' },
  { slug: 'silas-reed', billing: 'Silas Reed', catalog: '163FR-003', lane: 'Gospel hip-hop — gritty rap, sung hooks', single: 'Born Again (Ye Must Be)', art: 'assets/img/label/silas-reed.webp' },
  { slug: 'multitude', billing: 'Multitude', catalog: '163FR-004', lane: 'The house choir — thirty voices, one sound', single: 'Let There Be Light', art: 'assets/img/label/multitude.webp' },
  { slug: 'cornerstone-collective', billing: 'Cornerstone Collective', catalog: '163FR-006', lane: 'Worship band — five voices, two leads', single: 'In the Beginning', art: 'assets/img/label/cornerstone-collective.webp' },
  { slug: 'imani-rose', billing: 'Imani Rose', catalog: '163FR-007', lane: 'Gospel R&B — a smooth, warm alto', single: 'Not to Condemn', art: 'assets/img/label/imani-rose.webp' },
  { slug: 'malik-turner', billing: 'Malik Turner', catalog: '163FR-008', lane: 'Gospel R&B — silk-and-grit tenor', single: 'Come to the Light', art: 'assets/img/label/malik-turner.webp' },
  { slug: 'nova-reign', billing: 'Nova Reign', catalog: '163FR-009', lane: 'Christian hip-hop — fast, precise flow', single: 'Where the Wind Blows', art: 'assets/img/label/nova-reign.webp' },
  { slug: 'the-ebenezer-four', billing: 'The Ebenezer Four', catalog: '163FR-010', lane: 'Gospel quartet — four-part close harmony', single: 'In His Image', art: 'assets/img/label/the-ebenezer-four.webp' },
  { slug: 'ember-choir', billing: 'Ember Choir', catalog: '163FR-011', lane: 'Youth choir — bright, high, in motion', single: 'Lights in the Heaven', art: 'assets/img/label/ember-choir.webp' },
  { slug: 'obadiah-grant', billing: 'Obadiah Grant', catalog: '163FR-012', lane: 'Soul gospel — a weathered baritone', single: 'Whosoever Believeth', art: 'assets/img/label/obadiah-grant.webp' },
  { slug: 'ezra-the-scribe', billing: 'Ezra the Scribe', catalog: '163FR-013', lane: 'Spoken word — a reader\u2019s voice', single: 'The Words of God', art: 'assets/img/label/ezra-the-scribe.webp' },
  { slug: 'sadie-lark', billing: 'Sadie Lark', catalog: '163FR-014', lane: 'Folk worship — guitar and story', single: 'It Was Very Good', art: 'assets/img/label/sadie-lark.webp' },
  { slug: 'elias-thorne', billing: 'Elias Thorne', catalog: '163FR-015', lane: 'Gospel blues — resonator and grain', single: 'Everlasting Life', art: 'assets/img/label/elias-thorne.webp' },
  { slug: 'the-brightwell-family', billing: 'The Brightwell Family', catalog: '163FR-016', lane: 'Family worship — four voices at one table', single: 'All the Animals God Made', art: 'assets/img/label/the-brightwell-family.webp' },
  { slug: 'bars-and-benediction', billing: 'Bars & Benediction', catalog: '163FR-017', lane: 'CHH duo — verses traded bar for bar', single: 'Given From Heaven', art: 'assets/img/label/bars-and-benediction.webp' },
  { slug: 'celestine-ward', billing: 'Celestine Ward', catalog: '163FR-018', lane: 'Soprano worship — lifted and soaring', single: 'Joy at His Voice', art: 'assets/img/label/celestine-ward.webp' },
  { slug: 'the-meridian-sound', billing: 'The Meridian Sound', catalog: '163FR-019', lane: 'Gospel jazz — a singer and her band', single: 'Sealed True', art: 'assets/img/label/the-meridian-sound.webp' },
  { slug: 'one-accord', billing: 'One Accord', catalog: '163FR-020', lane: 'A cappella — five voices, no instruments', single: 'We Speak, We Testify', art: 'assets/img/label/one-accord.webp' },
  { slug: 'marisol-vega', billing: 'Marisol Vega', catalog: '163FR-021', lane: 'Bilingual worship — English y español', single: 'Loved by the Father', art: 'assets/img/label/marisol-vega.webp' },
  { slug: 'jonah-pierce', billing: 'Jonah Pierce', catalog: '163FR-022', lane: 'Melodic pop-gospel — hooks that stick', single: 'Lifted Up', art: 'assets/img/label/jonah-pierce.webp' },
  { slug: 'zaire-cole', billing: 'Zaire Cole', catalog: '163FR-023', lane: 'Melodic R&B / pop-soul — pain-to-praise, hook first', single: 'Beauty for Ashes', art: 'assets/img/label/zaire-cole.webp' },
  { slug: 'micah-sterling', billing: 'Micah Sterling', catalog: '163FR-035', lane: 'Slow acoustic R&B — a light honeyed tenor', single: 'You Stayed', art: 'assets/img/label/micah-sterling.webp' },
    { slug: 'caleb-hale', billing: 'Caleb Hale', catalog: '163FR-060', lane: 'Melodic hip-hop — rap cadence carried entirely on pitch', single: 'You Go Before Me', art: 'assets/img/label/caleb-hale.webp' },
  { slug: 'selah-brooks', billing: 'Selah Brooks', catalog: '163FR-061', lane: 'Slow R&B — a velvet contralto, stillness as strength', single: 'They That Wait', art: 'assets/img/label/selah-brooks.webp' },
  { slug: 'tobias-kane', billing: 'Tobias Kane', catalog: '163FR-062', lane: 'Pop-soul R&B — a falsetto-led tenor, airborne', single: 'Clean Heart', art: 'assets/img/label/tobias-kane.webp' },
  { slug: 'hadassah-wynn', billing: 'Hadassah Wynn', catalog: '163FR-063', lane: 'Poised R&B — a warm mezzo, phrases placed like decisions', single: 'For Such a Time', art: 'assets/img/label/hadassah-wynn.webp' },
  { slug: 'kingdom-sound', billing: 'Kingdom Sound', catalog: '163FR-064', lane: 'R&B vocal trio — three voices in close harmony, one blend', single: 'Dwell Together', art: 'assets/img/label/kingdom-sound.webp' },
  { slug: 'ruth-selene', billing: 'Ruth Selene', catalog: '163FR-065', lane: 'Intimate acoustic R&B — fingerpicked guitar, whisper-distance alto', single: 'Where You Go', art: 'assets/img/label/ruth-selene.webp' },
  { slug: 'judah-cross', billing: 'Judah Cross', catalog: '163FR-066', lane: 'Chant-led R&B — baritone praise-chant, praise out front', single: 'Singers Out Front', art: 'assets/img/label/judah-cross.webp' },
  { slug: 'talitha-grey', billing: 'Talitha Grey', catalog: '163FR-067', lane: 'Pop-R&B — breathy alto, whisper to bloom', single: 'Talitha, Arise', art: 'assets/img/label/talitha-grey.webp' },
  { slug: 'asher-blake', billing: 'Asher Blake', catalog: '163FR-068', lane: 'Pop-R&B gratitude groove — sunlit tenor, handclap-and-strum', single: 'Joy Is My Strength', art: 'assets/img/label/asher-blake.webp' },
  { slug: 'harbor-lights', billing: 'Harbor Lights', catalog: '163FR-069', lane: 'Female-group R&B — three voices, stacks like a skyline', single: 'City on a Hill', art: 'assets/img/label/harbor-lights.webp' },
  { slug: 'ezekiel-ford', billing: 'Ezekiel Ford', catalog: '163FR-070', lane: 'Deep bass-baritone R&B — a young croon from the cellar', single: 'You Shall Live', art: 'assets/img/label/ezekiel-ford.webp' },
  { slug: 'priscilla-aquila', billing: 'Priscilla & Aquila', catalog: '163FR-071', lane: 'Duet R&B — line for line, every hook in unison', single: 'Peace That Guards', art: 'assets/img/label/priscilla-aquila.webp' },
  { slug: 'mara-naomi', billing: 'Mara & Naomi', catalog: '163FR-072', lane: 'Generations-duet R&B — an elder\'s alto, a granddaughter\'s answer', single: 'Two Are Better', art: 'assets/img/label/mara-naomi.webp' },
  { slug: 'barnabas-wells', billing: 'Barnabas Wells', catalog: '163FR-073', lane: 'Warm tenor R&B — sung to one person in the room', single: 'One Another', art: 'assets/img/label/barnabas-wells.webp' },
  { slug: 'chloe-bennett', billing: 'Chloe Bennett', catalog: '163FR-074', lane: 'Youth pop-R&B — the youngest voice, all morning light', single: 'Young and Believing', art: 'assets/img/label/chloe-bennett.webp' },
{ slug: 'gideon-vale', billing: 'Gideon Vale', catalog: '163FR-075', lane: 'Christian hip-hop — classical violin, bars like orders', single: 'Heartstrings', art: 'assets/img/label/gideon-vale.webp' },
{ slug: 'adaeze-okafor', billing: 'Adaeze Okafor', catalog: '163FR-100', lane: 'Afrobeats / Amapiano — Bright Nigerian female lead — quick melodic rap on the log drum, hooks for the whole room', single: 'Praise in the Dance', art: 'assets/img/label/adaeze-okafor.webp' },
{ slug: 'kwame-asante', billing: 'Kwame Asante', catalog: '163FR-101', lane: 'Afrobeats / Amapiano — Warm Ghanaian baritone-tenor — laid-back commanding rap in the deep pocket, hooks sung full', single: 'With All My Might', art: 'assets/img/label/kwame-asante.webp' },
{ slug: 'efua-mensah', billing: 'Efua Mensah', catalog: '163FR-102', lane: 'Afrobeats / Amapiano — Smooth Ghanaian alto — honest melodic rap through the heavy season, tender wide hooks', single: 'Garment of Praise', art: 'assets/img/label/efua-mensah.webp' },
{ slug: 'mateo-delgado', billing: 'Mateo Delgado', catalog: '163FR-103', lane: 'Latin / Reggaetón — Spanish-accented male lead — hard rap on the dembow, English-led with Spanish praise woven in', single: 'Come With Singing', art: 'assets/img/label/mateo-delgado.webp' },
{ slug: 'lucia-herrera', billing: 'Lucia Herrera', catalog: '163FR-104', lane: 'Latin / Reggaetón — Clear warm mezzo — close sung night verse, melodic rap rising, hooks like sunrise', single: 'Joy Comes in the Morning', art: 'assets/img/label/lucia-herrera.webp' },
{ slug: 'ivy-callahan', billing: 'Ivy Callahan', catalog: '163FR-105', lane: 'Pop — Bright clear mezzo — piano-led pop, questioning rap verses, invitation hooks', single: 'Taste and See', art: 'assets/img/label/ivy-callahan.webp' },
{ slug: 'owen-beckett', billing: 'Owen Beckett', catalog: '163FR-106', lane: 'Pop — Warm tenor — guitar-pop, grateful rap verses, benediction hooks', single: 'Overflow', art: 'assets/img/label/owen-beckett.webp' },
{ slug: 'josiah-renn', billing: 'Josiah Renn', catalog: '163FR-107', lane: 'EDM / Electronic — A producer who builds festival-scale electronic tracks like temple instruments and then raps over his own builds', single: 'Skillful Noise', art: 'assets/img/label/josiah-renn.webp' },
{ slug: 'aria-monroe', billing: 'Aria Monroe', catalog: '163FR-108', lane: 'EDM / Electronic — A dance-floor worshipper in the line of David', single: 'Timbrel and Harp', art: 'assets/img/label/aria-monroe.webp'},
{ slug: 'otis-beaumont', billing: 'Otis Beaumont', catalog: '163FR-109', lane: 'Jazz / Blues — Tenor saxophone lead — the horn carries the praise', single: 'Sound of the Cornet', art: 'assets/img/label/otis-beaumont.webp'},
{ slug: 'dinah-reyes', billing: 'Dinah Reyes', catalog: '163FR-110', lane: 'Jazz / Blues — Grand piano lead — the keys that drove the shadow out', single: 'Until the Shadow Left', art: 'assets/img/label/dinah-reyes.webp'},
{ slug: 'theo-marchetti', billing: 'Theo Marchetti', catalog: '163FR-111', lane: 'Lo-Fi / Ambient — A light honeyed tenor singing over dusty felt-piano loops and vinyl crackle', single: 'Be Still', art: 'assets/img/label/theo-marchetti.webp'},
{ slug: 'wren-ellison', billing: 'Wren Ellison', catalog: '163FR-112', lane: 'Lo-Fi / Ambient — A light honeyed voice singing lullabies that refuse to be weak', single: 'As a Child', art: 'assets/img/label/wren-ellison.webp'},
{ slug: 'darius-osei', billing: 'Darius Osei', catalog: '163FR-113', lane: 'Spoken Word — A spoken-word artist whose instrument is the unaccompanied force of his own voice', single: 'Fire in My Bones', art: 'assets/img/label/darius-osei.webp'},
{ slug: 'ambrose-keller', billing: 'Ambrose Keller', catalog: '163FR-114', lane: 'Rock / Alternative — Low spoken-sung night voice over washed-guitar texture, hooks opening like morning', single: 'Fail Not', art: 'assets/img/label/ambrose-keller.webp'},
{ slug: 'iona-marlowe', billing: 'Iona Marlowe', catalog: '163FR-115', lane: 'Rock / Alternative — Calm spoken-sung verses, blooming hooks, guitar swells like weather over water', single: 'Through the Waters', art: 'assets/img/label/iona-marlowe.webp'},
{ slug: 'hollis-truett', billing: 'Hollis Truett', catalog: '163FR-116', lane: 'Country / Folk — Deep baritone storyteller — dobro and harmonica answering', single: 'Out of the Pit', art: 'assets/img/label/hollis-truett.webp'},
{ slug: 'the-holloway-family', billing: 'The Holloway Family', catalog: '163FR-117', lane: 'Choir & Harmony — Three generations around one upright piano — hard chant lead over blood harmony', single: 'Joyful Noise', art: 'assets/img/label/the-holloway-family.webp'},
{ slug: 'desta-rowe', billing: 'Desta Rowe', catalog: '163FR-118', lane: 'Hip-Hop — Gritty hardcore bars, self-sung soulful hooks, militant piano', single: 'Clothed by the King', art: 'assets/img/label/desta-rowe.webp'},
{ slug: 'dario-mendoza', billing: 'Dario Mendoza', catalog: '163FR-119', lane: 'R&B / Soul — Light honeyed tenor crooner, synth-doubled phrases, a low spoken command passage', single: 'My Lips Shall Praise Thee', art: 'assets/img/label/dario-mendoza.webp'},
{ slug: 'noelle-sandoval', billing: 'Noelle Sandoval', catalog: '163FR-120', lane: 'Pop — A bright honeyed soprano turning every morning into a holiday', single: 'This Is the Day', art: 'assets/img/label/noelle-sandoval.webp'},
{ slug: 'ethan-alden', billing: 'Ethan Alden', catalog: '163FR-121', lane: 'Pop — A feather-light tenor with a song in his mouth he didn\'t write', single: 'The Song He Gave Me', art: 'assets/img/label/ethan-alden.webp'},
{ slug: 'clara-jude', billing: 'Clara & Jude Winslow', catalog: '163FR-122', lane: 'Pop — A sister and brother who learned harmony at the same kitchen table', single: 'Magnify With Me', art: 'assets/img/label/clara-jude.webp'},
{ slug: 'hannah-whitfield', billing: 'Hannah Whitfield', catalog: '163FR-123', lane: 'Worship — A worship leader with one desire on the record', single: 'One Thing', art: 'assets/img/label/hannah-whitfield.webp'},
{ slug: 'samuel-whitaker', billing: 'Samuel Whitaker', catalog: '163FR-124', lane: 'Worship — A grey-headed worship pastor in his eighth decade, still planting, still singing', single: 'Still Fruitful', art: 'assets/img/label/samuel-whitaker.webp'},
{ slug: 'the-upper-room-choir', billing: 'The Upper Room Choir', catalog: '163FR-125', lane: 'Choir & Harmony — A full church choir that sings like a procession', single: 'Bless Ye God', art: 'assets/img/label/the-upper-room-choir.webp'},
{ slug: 'the-solano-family', billing: 'The Solano Family', catalog: '163FR-126', lane: 'Choir & Harmony — A mother, a father, and their two grown children singing around one piano the way they learned at one table', single: 'Singing With Grace', art: 'assets/img/label/the-solano-family.webp'},
{ slug: 'naledi-khumalo', billing: 'Naledi Khumalo', catalog: '163FR-127', lane: 'Afrobeats / Amapiano — Hushed South African alto-soprano — breathy confessional spoken-rap deep in the log-drum pocket, hooks floating up like morning', single: 'Never Left Me', art: 'assets/img/label/naledi-khumalo.webp'},
{ slug: 'tunde-adeyemi', billing: 'Tunde Adeyemi', catalog: '163FR-128', lane: 'Afrobeats / Amapiano — Urgent Nigerian tenor — double-time melodic rap testimony, Yoruba praise woven in, glad wide hooks', single: 'Great Things', art: 'assets/img/label/tunde-adeyemi.webp'},
{ slug: 'valentina-rojas', billing: 'Valentina Rojas', catalog: '163FR-129', lane: 'Latin / Reggaetón — Dominican female MC — hard Spanish-led dembow rap lead, fierce and commanding, anthemic sung hooks', single: 'No Spirit of Fear', art: 'assets/img/label/valentina-rojas.webp'},
{ slug: 'andres-paula-leon', billing: 'Andrés & Paula León', catalog: '163FR-130', lane: 'Latin / Reggaetón — Married duo — his warm melodic rap traded line-for-line with her bright sung leads, harmony hooks together', single: 'Joined Together', art: 'assets/img/label/andres-paula-leon.webp'},
{ slug: 'lorene-calloway', billing: 'Lorene Calloway', catalog: '163FR-131', lane: 'Country / Folk — Elder Appalachian alto — smoky storyteller verses, dulcimer-led, family-harmony hooks', single: 'Still Telling', art: 'assets/img/label/lorene-calloway.webp'},
{ slug: 'wyatt-pruitt', billing: 'Wyatt Pruitt', catalog: '163FR-132', lane: 'Country / Folk — Young Kentucky high lonesome tenor — banjo-led bluegrass, fast recitation verses, close-harmony hooks', single: 'My Help Cometh', art: 'assets/img/label/wyatt-pruitt.webp'},
{ slug: 'odessa-merritt', billing: 'Odessa Merritt', catalog: '163FR-133', lane: 'Roots & Word — Cavern-deep contralto hymn-keeper — harmonium and handclaps, hymn-shaped originals, spoken testimony breaks', single: 'Sing of His Mercies', art: 'assets/img/label/odessa-merritt.webp'},
{ slug: 'cornelius-boone', billing: 'Cornelius Boone', catalog: '163FR-134', lane: 'Hip-Hop / Trap — HARD register — gravel-road baritone MC', single: 'Good Soldier', art: 'assets/img/label/cornelius-boone.webp'},
{ slug: 'keziah-lawson', billing: 'Keziah Lawson', catalog: '163FR-135', lane: 'Hip-Hop / Trap — HARD register — bright contralto MC, fastest flow in the house', single: 'Strength and Honour', art: 'assets/img/label/keziah-lawson.webp'},
{ slug: 'althea-simmons', billing: 'Althea Simmons', catalog: '163FR-136', lane: 'R&B / Neo-Soul — Deep honeyed alto — testimony register', single: 'He Sings Over Me', art: 'assets/img/label/althea-simmons.webp'},
{ slug: 'julian-ashe', billing: 'Julian Ashe', catalog: '163FR-137', lane: 'R&B / Neo-Soul — Silk tenor — legato croon, falsetto breaks', single: 'Better Than Life', art: 'assets/img/label/julian-ashe.webp'},
{ slug: 'cyrus-delacroix', billing: 'Cyrus Delacroix', catalog: '163FR-138', lane: 'Jazz / Blues — Weathered growl-baritone — trumpet played as a weapon', single: 'Rally to the Sound', art: 'assets/img/label/cyrus-delacroix.webp'},
{ slug: 'seth-rowan', billing: 'Seth Rowan', catalog: '163FR-139', lane: 'Lo-Fi / Ambient — ZERO register — whisper-close honeyed tenor', single: 'Stayed on Thee', art: 'assets/img/label/seth-rowan.webp'},
{ slug: 'of-the-heavens', billing: 'Of The Heavens', catalog: '163FR-360', lane: 'Worship / R&B — Sister duo — one voice grounds, one soars, harmony is the signature', single: 'Called His Own', art: 'assets/img/label/of-the-heavens.webp'},
   { slug: 'levi-hart', billing: 'Levi Hart', catalog: '163FR-085', lane: 'Christian hip-hop — piano as a weapon, bars like orders', single: 'Teach My Hands to War', art: 'assets/img/label/levi-hart.webp' },
   { slug: 'jubal-banks', billing: 'Jubal Banks', catalog: '163FR-086', lane: 'Christian hip-hop — tenor saxophone, bars like the shout', single: 'The Seventh Time', art: 'assets/img/label/jubal-banks.webp' },
  { slug: 'alondra-solana', billing: 'Alondra Solana', catalog: '163FR-395', lane: 'Spanish Pop — rich lower-register lead with a crystalline upper register; soaring controlled highs, expressive melisma, layered Spanish harmonies', single: 'Cielo Abierto', art: 'assets/img/label/alondra-solana.webp' },
];

/* ================= PREMIERE — TIER 2 PREMIERE #1 =================
   GIDEON VALE — "I'm Coming to War With These Strings" (163FR-084),
   the title track of WAR WITH THESE STRINGS, carries this house's
   first official music video (premiere-gideon packet, 2026-12-17).
   The video field on its RELEASES row below reads THIS constant and
   nothing else, so the value lives in exactly one place in this
   file. LANDING SEAT: this constant must hold the delivered video's
   final served URL before this file lands, and the landing brief's
   video-exists gate must verify that exact URL serves the banked,
   QA-passed deliverable byte-for-byte (banked at cine-delivery/
   premieres/gideon-vale-war-with-these-strings.mp4; QA record
   cine-delivery/qa/gideon-vale-premiere.json). Placement is ruled
   in premiere-gideon/DESIGN.md §3 — the film lane's GCS bucket, the
   player-video-upgrade DESIGN's named form for this field. If the
   chair re-rules placement, change this one string only; the
   Films hub premiere block (films.js PREMIERES registry) carries
   the same string and must match it byte-for-byte. */
const PREMIERE_VIDEO_GIDEON_084 = 'https://storage.googleapis.com/faith-films/gideon-vale-war-with-these-strings-music-video.mp4';
const PREMIERE_VIDEO_JUNE_194 = 'https://storage.googleapis.com/faith-films/june-abernathy-tell-the-children-music-video.mp4';

/* THE RELEASES — states are honest at build time and flip only by a
   landing step, never by implication. */
const RELEASES = [

/* 163 FAITH CHRISTMAS — the EP (16:3 Faith Records), landed as one block in EP order, featured above the album. Both takes of every song are carried, mirroring the album's both-options structure. Catalog 163FR-029 (Go Tell It on the Mountain) is not in this block — the song is not yet created; its two cards slot between O Holy Night and Hark! when it exists. */
{
 catalog: '163FR-027',
 title: 'Joy to the World',
 artistName: 'The Multitude',
 kind: 'EP \u00b7 "163 Faith Christmas" \u00b7 Track 1',
 art: 'assets/img/label/multitude.webp',
 state: 'playable',
 src: 'assets/audio/christmas-joy-to-the-world-multitude-v1.mp3',
 note: 'The house choir opens the doors \u2014 the Watts carol at full celebration, piano-led, violin over gospel drums.',
},
{
 catalog: '163FR-027',
 title: 'Joy to the World (Remix)',
 artistName: 'The Multitude',
 kind: 'EP \u00b7 "163 Faith Christmas" \u00b7 Track 2',
 art: 'assets/img/label/multitude.webp',
 state: 'playable',
 src: 'assets/audio/christmas-joy-to-the-world-multitude-v2.mp3',
 note: 'The second take \u2014 the choir opens the doors again, another way through the same joy.',
},
{
 catalog: '163FR-028',
 title: 'O Holy Night',
 artistName: 'Miriam Shiloh',
 kind: 'EP \u00b7 "163 Faith Christmas" \u00b7 Track 3',
 art: 'assets/img/label/miriam-shiloh.webp',
 state: 'playable',
 src: 'assets/audio/christmas-o-holy-night-miriam-v1.mp3',
 note: 'Miriam carries the carol to its summit \u2014 fall on your knees.',
},
{
 catalog: '163FR-028',
 title: 'O Holy Night (Remix)',
 artistName: 'Miriam Shiloh',
 kind: 'EP \u00b7 "163 Faith Christmas" \u00b7 Track 4',
 art: 'assets/img/label/miriam-shiloh.webp',
 state: 'playable',
 src: 'assets/audio/christmas-o-holy-night-miriam-v2.mp3',
 note: 'The second take \u2014 Miriam climbs to the same summit by another road.',
},
{
 catalog: '163FR-030',
 title: 'Hark! The Herald Angels Sing',
 artistName: 'Malachi Reed & Amara Grace',
 kind: 'EP \u00b7 "163 Faith Christmas" \u00b7 Track 5',
 art: 'assets/img/label/malachi-amara-duo-cover-163.webp',
 state: 'playable',
 src: 'assets/audio/christmas-hark-malachi-amara-v1.mp3',
 note: 'Amara sings the carol; Malachi\'s verses weave between hers \u2014 herald verses, herald bars.',
},
{
 catalog: '163FR-030',
 title: 'Hark! The Herald Angels Sing (Remix)',
 artistName: 'Malachi Reed & Amara Grace',
 kind: 'EP \u00b7 "163 Faith Christmas" \u00b7 Track 6',
 art: 'assets/img/label/malachi-amara-duo-cover-163.webp',
 state: 'playable',
 src: 'assets/audio/christmas-hark-malachi-amara-v2.mp3',
 note: 'The second take \u2014 the herald song, sung and rapped again.',
},
{
 catalog: '163FR-031',
 title: 'Silent Night',
 artistName: 'Amara Grace',
 kind: 'EP \u00b7 "163 Faith Christmas" \u00b7 Track 7',
 art: 'assets/img/label/amara-grace-portrait.webp',
 state: 'playable',
 src: 'assets/audio/christmas-silent-night-amara-v1.mp3',
 note: 'The tender one \u2014 Amara, piano and violin, and the soft 163 Faith tag whispered on the outro.',
},
{
 catalog: '163FR-031',
 title: 'Silent Night (Remix)',
 artistName: 'Amara Grace',
 kind: 'EP \u00b7 "163 Faith Christmas" \u00b7 Track 8',
 art: 'assets/img/label/amara-grace-portrait.webp',
 state: 'playable',
 src: 'assets/audio/christmas-silent-night-amara-v2.mp3',
 note: 'The second take \u2014 the same hush, breathed differently.',
},
{
 catalog: '163FR-032',
 title: 'Angels We Have Heard on High',
 artistName: 'Zaire Cole',
 kind: 'EP \u00b7 "163 Faith Christmas" \u00b7 Track 9',
 art: 'assets/img/label/zaire-cole.webp',
 state: 'playable',
 src: 'assets/audio/christmas-angels-zaire-v1.mp3',
 note: 'Zaire\'s showcase \u2014 the Gloria carried on melisma and falsetto.',
},
{
 catalog: '163FR-032',
 title: 'Angels We Have Heard on High (Remix)',
 artistName: 'Zaire Cole',
 kind: 'EP \u00b7 "163 Faith Christmas" \u00b7 Track 10',
 art: 'assets/img/label/zaire-cole.webp',
 state: 'playable',
 src: 'assets/audio/christmas-angels-zaire-v2.mp3',
 note: 'The second take \u2014 the Gloria again, another flight.',
},
{
 catalog: '163FR-033',
 title: 'What Child Is This',
 artistName: 'Jonah Pierce & Bars & Benediction',
 kind: 'EP \u00b7 "163 Faith Christmas" \u00b7 Track 11',
 art: 'assets/img/label/jonah-pierce.webp',
 state: 'playable',
 src: 'assets/audio/christmas-what-child-jonah-bars-v1.mp3',
 note: 'Jonah sings the question in a grown soul register; Bars & Benediction answer between the verses.',
},
{
 catalog: '163FR-033',
 title: 'What Child Is This (Remix)',
 artistName: 'Jonah Pierce & Bars & Benediction',
 kind: 'EP \u00b7 "163 Faith Christmas" \u00b7 Track 12',
 art: 'assets/img/label/jonah-pierce.webp',
 state: 'playable',
 src: 'assets/audio/christmas-what-child-jonah-bars-v2.mp3',
 note: 'The second take \u2014 the question asked again, the answer standing.',
},
{
 catalog: '163FR-034',
 title: 'Christmas at the House',
 artistName: '16:3 Faith Records Family',
 kind: 'EP \u00b7 "163 Faith Christmas" \u00b7 Track 13',
 art: 'assets/img/label/label-compact.webp',
 state: 'playable',
 src: 'assets/audio/christmas-at-the-house-family-v1.mp3',
 note: 'The original finale \u2014 the whole family in one song: nobody God loves sits outside in the cold.',
},
{
 catalog: '163FR-034',
 title: 'Christmas at the House (Remix)',
 artistName: '16:3 Faith Records Family',
 kind: 'EP \u00b7 "163 Faith Christmas" \u00b7 Track 14',
 art: 'assets/img/label/label-compact.webp',
 state: 'playable',
 src: 'assets/audio/christmas-at-the-house-family-v2.mp3',
 note: 'The second take \u2014 the family finale again, the door still open.',
},

/* THE ONE — the album (16:3 Faith Presents 'The One'), landed as one block in album order. */
{
 catalog: null,
 title: 'For the One (Intro)',
 artistName: 'Pastor Chico Mills',
 kind: 'Album · "The One" · Track 1',
 art: 'assets/img/label/label-seal.webp',
 state: 'playable',
 src: 'assets/audio/for-the-one-intro-163FR-ALB.mp3',
 note: 'The shepherd opens the album in his own voice — Luke 15, the one sheep, and why this house goes after the one.',
},
{
 catalog: null,
 title: '16:3 (God So Loved)',
 artistName: 'Malachi Reed & Amara Grace',
 kind: 'Album · "The One" · Track 2',
 art: 'assets/img/label/malachi-amara-duo-cover-163.webp',
 state: 'playable',
 src: 'assets/audio/god-so-loved-the-one-duet.mp3',
 note: 'The founding song, sung together — his verses, her voice, one song.',
},
{
 catalog: null,
 title: '16:3 (God So Loved) — Malachi Solo',
 artistName: 'Malachi Reed',
 kind: 'Album · "The One" · Track 3',
 art: 'assets/img/label/malachi-portrait.webp',
 state: 'playable',
 src: 'assets/audio/god-so-loved-malachi-solo.mp3',
 note: 'Malachi carries the house song alone.',
},
{
 catalog: null,
 title: '16:3 (God So Loved) — Amara Solo',
 artistName: 'Amara Grace',
 kind: 'Album · "The One" · Track 4',
 art: 'assets/img/label/amara-grace-portrait.webp',
 state: 'playable',
 src: 'assets/audio/god-so-loved-amara-solo.mp3',
 note: 'Amara carries the house song alone.',
},
{
 catalog: '163FR-026',
 title: '16:3 (God So Loved)',
 artistName: 'Amara Grace',
 kind: 'Album · "The One" · Track 5',
 art: 'assets/img/label/amara-grace-portrait.webp',
 state: 'playable',
 src: 'assets/audio/god-so-loved-amara-163FR-026.mp3',
 note: 'Her solo record of the song that named the house.',
},
{
 catalog: '163FR-002',
 title: 'More of You (He Must Increase)',
 artistName: 'Miriam Shiloh',
 kind: 'Album · "The One" · Track 6',
 art: 'assets/img/label/miriam-shiloh.webp',
 state: 'playable',
 src: 'assets/audio/more-of-you-163FR-002.mp3',
 note: 'He must increase — Miriam leads the house into worship.',
},
{
 catalog: '163FR-003',
 title: 'Born Again (Ye Must Be)',
 artistName: 'Silas Reed',
 kind: 'Album · "The One" · Track 7',
 art: 'assets/img/label/silas-reed.webp',
 state: 'playable',
 src: 'assets/audio/born-again-163FR-003.mp3',
 note: 'Ye must be born again — the new-birth record.',
},
{
 catalog: '163FR-001',
 title: 'We Are Coming',
 artistName: 'Silas Reed',
 kind: 'Album · "The One" · Track 8',
 art: 'assets/img/label/label-compact.webp',
 state: 'playable',
 src: 'assets/audio/we-are-coming-163FR-001-v9.mp3',
 note: 'Silas leads the house anthem.',
},
{
 catalog: null,
 title: 'We Are Coming',
 artistName: 'Silas Reed feat. Amara Grace',
 kind: 'Album · "The One" · Track 9',
 art: 'assets/img/label/label-compact.webp',
 state: 'playable',
 src: 'assets/audio/we-are-coming-v2-silas-amara.mp3',
 note: 'The anthem with Amara singing the hook — the R&B heart of it.',
},
{
 catalog: null,
 title: 'Lifted Up',
 artistName: 'Jonah Pierce',
 kind: 'Album · "The One" · Track 10',
 art: 'assets/img/label/jonah-pierce.webp',
 state: 'playable',
 src: 'assets/audio/lifted-up-v2-jonah.mp3',
 note: 'Grown and soulful — Jonah lifts Him up.',
},
{
 catalog: '163FR-023',
 title: 'Beauty for Ashes',
 artistName: 'Zaire Cole',
 kind: 'Album · "The One" · Track 11',
 art: 'assets/img/label/zaire-cole.webp',
 state: 'playable',
 src: 'assets/audio/beauty-for-ashes-163FR-023-zaire-cole.mp3',
 note: 'Isaiah 61:3 — beauty for ashes, the oil of joy for mourning.',
},
{
 catalog: null,
 title: 'Always You',
 artistName: 'Silas Reed',
 kind: 'Album · "The One" · Track 12',
 art: 'assets/img/label/silas-reed.webp',
 state: 'playable',
 src: 'assets/audio/always-you-silas-solo.mp3',
 note: 'Silas alone — every "You" in this song is the Lord.',
},
{
 catalog: null,
 title: 'Always You',
 artistName: 'Miriam Shiloh',
 kind: 'Album · "The One" · Track 13',
 art: 'assets/img/label/miriam-shiloh.webp',
 state: 'playable',
 src: 'assets/audio/always-you-miriam-solo.mp3',
 note: 'Miriam alone — a love song to the Lord, and only to Him.',
},
{
 catalog: null,
 title: 'Bars & Benediction',
 artistName: 'Bars & Benediction',
 kind: 'Album · "The One" · Track 14',
 art: 'assets/img/label/bars-and-benediction.webp',
 state: 'playable',
 src: 'assets/audio/bars-and-benediction-track.mp3',
 note: 'Bars first — then the benediction sung over everybody.',
},
{
 catalog: null,
 title: 'Every Tribe, Every Tongue',
 artistName: 'The Multitude',
 kind: 'Album · "The One" · Track 15',
 art: 'assets/img/label/multitude.webp',
 state: 'playable',
 src: 'assets/audio/every-tribe-every-tongue-multitude.mp3',
 note: 'Revelation 7:9 — every tribe, every tongue, one voice.',
},
{
 catalog: null,
 title: 'Lighters in the Air',
 artistName: 'Zaire Cole',
 kind: 'Album · "The One" · Track 16',
 art: 'assets/img/label/zaire-cole.webp',
 state: 'playable',
 src: 'assets/audio/lighters-in-the-air-zaire.mp3',
 note: 'Let your light so shine — for the ones still finding their way home.',
},
{
 catalog: null,
 title: 'Where Two Agree',
 artistName: 'Miriam Shiloh & Amara Grace',
 kind: 'Album · "The One" · Track 17',
 art: 'assets/img/label/miriam-shiloh.webp',
 state: 'playable',
 src: 'assets/audio/where-two-agree-miriam-amara.mp3',
 note: 'Matthew 18:20 — where two agree, He is in the midst.',
},
{
 catalog: null,
 title: 'For the Shepherd',
 artistName: 'Miriam Shiloh, Amara Grace, Silas Reed & The Multitude',
 kind: 'Album · "The One" · Track 18',
 art: 'assets/img/label/label-seal.webp',
 state: 'playable',
 src: 'assets/audio/for-the-shepherd-dedication.mp3',
 note: 'The flock thanks God for their shepherd — Jesus first, and the man He gave this house.',
},
{
 catalog: null,
 title: 'We Are Coming (Anthem)',
 artistName: '16:3 Faith Records Family',
 kind: 'Album · "The One" · Track 19',
 art: 'assets/img/label/label-compact.webp',
 state: 'playable',
 src: 'assets/audio/we-are-coming-anthem-finale.mp3',
 note: 'The whole family on one song — the album finale.',
},
{
 catalog: null,
 title: 'We Are Coming (Anthem) — Reprise',
 artistName: '16:3 Faith Records Family',
 kind: 'Album · "The One" · Track 20',
 art: 'assets/img/label/label-compact.webp',
 state: 'playable',
 src: 'assets/audio/we-are-coming-anthem-reprise.mp3',
 note: 'The reprise — we are coming, again. Commit it all to Him.',
},
  {
    catalog: '163FR-001',
    title: 'We Are Coming',
    artistName: 'Silas Reed',
    kind: 'Single · 1 track',
    art: 'assets/img/label/label-compact.webp',
    state: 'playable',
     src: 'assets/audio/we-are-coming-163FR-001.mp3',
    note: 'The house anthem — Silas leads it hard, Amara sings behind it. The founder hears every master first; when this one passes his ear, it plays here through the house player.',
  },
  {
    catalog: null,
    title: '16:3 (God So Loved)',
    artistName: 'Malachi feat. Amara Grace',
    kind: 'Single · 1 track',
    art: 'assets/img/label/malachi-amara-duo-cover-163.webp',
    state: 'playable',
     src: 'assets/audio/16-3-god-so-loved-163FR-001.mp3',
    /* LANDING WIRING STEP (named, per packet): this card flips to
       playable only when the original single landing's audio file is
       live in the repo at assets/audio/16-3-god-so-loved-163FR-001.mp3 AND the
       play control is wired exactly as that landing wired it
       (the house player pattern). Until both are verified on
       served bytes, this card stays NOT YET PLAYABLE — see
       LANDING.md step R-2. No play control is rendered before then. */
    note: 'Malachi\u2019s single — his verses, Amara on the hook. The moment that audio is live on this site, this card plays it too.',
  },
  {
    catalog: '163FR-005',
    title: 'Music from 163 Faith Presents: John the Baptist',
    artistName: '16:3 Faith Records',
    kind: 'Film score',
    art: 'assets/img/label/label-compact.webp',
    state: 'coming',
    note: 'The score of the John the Baptist feature — it arrives with the film, when the film lands in Watch.',
  },
/* WAR WITH THESE STRINGS — the album (Gideon Vale), landed as one block in album order. One version per song — the album versions only; the counterpart takes ride the singles on his artist page. */
{
 catalog: '163FR-075',
 title: 'Heartstrings',
 artistName: 'Gideon Vale',
 kind: 'Album · "War With These Strings" · Track 1',
 art: 'assets/img/label/gideon-vale.webp',
 state: 'playable',
 src: 'assets/audio/heartstrings-163FR-075.mp3',
 note: 'The signature debut — the song this whole identity was built on. The violin cries first, before a single bar of war.',
},
{
 catalog: '163FR-078',
 title: 'Hands Strengthened',
 artistName: 'Gideon Vale',
 kind: 'Album · "War With These Strings" · Track 2',
 art: 'assets/img/label/gideon-vale.webp',
 state: 'playable',
 src: 'assets/audio/hands-strengthened-163FR-078.mp3',
 note: 'The work of rebuilding under threat — hands strengthened, and the work goes on.',
},
{
 catalog: '163FR-080',
 title: 'One Hand on the Wall',
 artistName: 'Gideon Vale',
 kind: 'Album · "War With These Strings" · Track 3',
 art: 'assets/img/label/gideon-vale.webp',
 state: 'playable',
 src: 'assets/audio/one-hand-on-the-wall-163FR-080.mp3',
 note: 'One hand on the work, one hand on the weapon — and the wall still rises.',
},
{
 catalog: '163FR-084',
 title: 'I\'m Coming to War With These Strings',
 artistName: 'Gideon Vale',
 kind: 'Album · "War With These Strings" · Track 4',
 art: 'assets/img/label/gideon-vale.webp',
 state: 'playable',
 src: 'assets/audio/im-coming-to-war-with-these-strings-163FR-084.mp3',
 video: PREMIERE_VIDEO_GIDEON_084,
 note: 'The title track, and the standard this label is now held to — hardcore rap, beautiful soulful singing, and the violin played as a weapon.',
},
{
 catalog: '163FR-079',
 title: 'Still Small Voice',
 artistName: 'Gideon Vale',
 kind: 'Album · "War With These Strings" · Track 5',
 art: 'assets/img/label/gideon-vale.webp',
 state: 'playable',
 src: 'assets/audio/still-small-voice-163FR-079.mp3',
 note: 'The hush after the war peak — the sound after the trumpet.',
},
{
 catalog: '163FR-081',
 title: 'Change of Raiment',
 artistName: 'Gideon Vale',
 kind: 'Album · "War With These Strings" · Track 6',
 art: 'assets/img/label/gideon-vale.webp',
 state: 'playable',
 src: 'assets/audio/change-of-raiment-163FR-081.mp3',
 note: 'The old garments off — clothed in change of raiment.',
},
{
 catalog: '163FR-082',
 title: 'More Are With Us',
 artistName: 'Gideon Vale',
 kind: 'Album · "War With These Strings" · Track 7',
 art: 'assets/img/label/gideon-vale.webp',
 state: 'playable',
 src: 'assets/audio/more-are-with-us-163FR-082.mp3',
 note: 'The eyes opened — they that be with us are more than they that be with them.',
},
{
 catalog: '163FR-083',
 title: 'Ransomed',
 artistName: 'Gideon Vale',
 kind: 'Album · "War With These Strings" · Track 8',
 art: 'assets/img/label/gideon-vale.webp',
 state: 'playable',
 src: 'assets/audio/ransomed-163FR-083.mp3',
 note: 'Redemption is the last word on this album — ransomed, and brought home.',
},
/* THE ONE — VOLUME 2 — the album (16:3 Faith Records), landed as one block in filed album order. One version per song — the album versions only. Order is the DistroKid-filed order (UPC 722000610330), never a reconstruction. */
{
 catalog: '163FR-037',
 title: 'Closer Still',
 artistName: 'Micah Sterling',
 kind: 'Album · "The One" Volume 2 · Track 1',
 art: 'assets/img/label/micah-sterling.webp',
 state: 'playable',
 src: 'assets/audio/closer-still-163FR-037.mp3',
 note: 'The album opens in the signature register — the thesis of the whole record is nearness, and Micah is the mold.',
},
{
 catalog: '163FR-038',
 title: 'Love Came Down Looking for Me',
 artistName: 'Malachi & Amara Grace',
 kind: 'Album · "The One" Volume 2 · Track 2',
 art: 'assets/img/label/malachi-amara-duo-cover-163.webp',
 state: 'playable',
 src: 'assets/audio/love-came-down-looking-for-me-163FR-038.mp3',
 note: 'The founding duo comes early — the Shepherd who leaves the ninety-nine and comes looking sets the album\'s story in motion.',
},
{
 catalog: '163FR-041',
 title: 'Ten Thousand Voices',
 artistName: 'The Multitude',
 kind: 'Album · "The One" Volume 2 · Track 3',
 art: 'assets/img/label/multitude.webp',
 state: 'playable',
 src: 'assets/audio/ten-thousand-voices-163FR-041.mp3',
 note: 'The first full-ensemble lift — the room widens from one voice to the throne-room choir.',
},
{
 catalog: '163FR-040',
 title: 'New Name',
 artistName: 'Silas Reed',
 kind: 'Album · "The One" Volume 2 · Track 4',
 art: 'assets/img/label/silas-reed.webp',
 state: 'playable',
 src: 'assets/audio/new-name-163FR-040.mp3',
 note: 'The energy stays up — Silas carries the renamed-identity proclamation in the light melodic register.',
},
{
 catalog: '163FR-043',
 title: 'Mercy in the Morning',
 artistName: 'Imani Rose',
 kind: 'Album · "The One" Volume 2 · Track 5',
 art: 'assets/img/label/imani-rose.webp',
 state: 'playable',
 src: 'assets/audio/mercy-in-the-morning-163FR-043.mp3',
 note: 'The first exhale — Imani\'s warm alto brings the tempo of the heart down without dropping the pocket.',
},
{
 catalog: '163FR-042',
 title: 'Built on the Rock',
 artistName: 'Cornerstone Collective',
 kind: 'Album · "The One" Volume 2 · Track 6',
 art: 'assets/img/label/cornerstone-collective.webp',
 state: 'playable',
 src: 'assets/audio/built-on-the-rock-163FR-042.mp3',
 note: 'The band record — congregational footing: the house built on the Rock stands.',
},
{
 catalog: '163FR-045',
 title: 'Unshaken',
 artistName: 'Nova Reign',
 kind: 'Album · "The One" Volume 2 · Track 7',
 art: 'assets/img/label/nova-reign.webp',
 state: 'playable',
 src: 'assets/audio/unshaken-163FR-045.mp3',
 note: 'Nova\'s motion record — pressure answered, feet planted: I shall not be moved.',
},
{
 catalog: '163FR-039',
 title: 'Quiet Waters',
 artistName: 'Miriam Shiloh',
 kind: 'Album · "The One" Volume 2 · Track 8',
 art: 'assets/img/label/miriam-shiloh.webp',
 state: 'playable',
 src: 'assets/audio/quiet-waters-163FR-039.mp3',
 note: 'The altar-call center of the front half — Miriam\'s stillness resets the ear before the turn.',
},
{
 catalog: '163FR-059',
 title: 'Mourning Into Dancing',
 artistName: 'Zaire Cole',
 kind: 'Album · "The One" Volume 2 · Track 9',
 art: 'assets/img/label/zaire-cole.webp',
 state: 'playable',
 src: 'assets/audio/mourning-into-dancing-163FR-059.mp3',
 note: 'The album\'s emotional turn, placed at the hinge — sorrow in the verses, dancing in the hook.',
},
{
 catalog: '163FR-046',
 title: 'Stone of Help',
 artistName: 'The Ebenezer Four',
 kind: 'Album · "The One" Volume 2 · Track 10',
 art: 'assets/img/label/the-ebenezer-four.webp',
 state: 'playable',
 src: 'assets/audio/stone-of-help-163FR-046.mp3',
 note: 'Looking back with gratitude right after the turn — the quartet raises its marker stone: hitherto hath the LORD helped us.',
},
{
 catalog: '163FR-058',
 title: 'A New Song',
 artistName: 'Jonah Pierce',
 kind: 'Album · "The One" Volume 2 · Track 11',
 art: 'assets/img/label/jonah-pierce.webp',
 state: 'playable',
 src: 'assets/audio/a-new-song-163FR-058.mp3',
 note: 'The brightest pure-hook record, dead center — the earworm the album is remembered by.',
},
{
 catalog: '163FR-044',
 title: 'Walking in the Light',
 artistName: 'Malik Turner',
 kind: 'Album · "The One" Volume 2 · Track 12',
 art: 'assets/img/label/malik-turner.webp',
 state: 'playable',
 src: 'assets/audio/walking-in-the-light-163FR-044.mp3',
 note: 'The walk out of the center — unhidden, step by step, together.',
},
{
 catalog: '163FR-047',
 title: 'Shine Like the Stars',
 artistName: 'Ember Choir',
 kind: 'Album · "The One" Volume 2 · Track 13',
 art: 'assets/img/label/ember-choir.webp',
 state: 'playable',
 src: 'assets/audio/shine-like-the-stars-163FR-047.mp3',
 note: 'The youth choir lifts the back half open — young fire after the walk.',
},
{
 catalog: '163FR-053',
 title: 'Not of Works',
 artistName: 'Bars & Benediction',
 kind: 'Album · "The One" Volume 2 · Track 14',
 art: 'assets/img/label/bars-and-benediction.webp',
 state: 'playable',
 src: 'assets/audio/not-of-works-163FR-053.mp3',
 note: 'The duo\'s traded bars keep the back half moving — grace stated as doctrine, joyfully: not of works, lest any man should boast.',
},
{
 catalog: '163FR-057',
 title: 'Safe in His Hand',
 artistName: 'Marisol Vega',
 kind: 'Album · "The One" Volume 2 · Track 15',
 art: 'assets/img/label/marisol-vega.webp',
 state: 'playable',
 src: 'assets/audio/safe-in-his-hand-163FR-057.mp3',
 note: 'Tenderness after doctrine — held, and no man able to pluck them out of His hand.',
},
{
 catalog: '163FR-048',
 title: 'Whom Shall I Fear',
 artistName: 'Obadiah Grant',
 kind: 'Album · "The One" Volume 2 · Track 16',
 art: 'assets/img/label/obadiah-grant.webp',
 state: 'playable',
 src: 'assets/audio/whom-shall-i-fear-163FR-048.mp3',
 note: 'The elder\'s stillness — the back half\'s deep breath: the LORD is the strength of my life.',
},
{
 catalog: '163FR-052',
 title: 'As for Me and My House',
 artistName: 'The Brightwell Family',
 kind: 'Album · "The One" Volume 2 · Track 17',
 art: 'assets/img/label/the-brightwell-family.webp',
 state: 'playable',
 src: 'assets/audio/as-for-me-and-my-house-163FR-052.mp3',
 note: 'Warmth and handclaps — the household answers the elder\'s verdict together: we will serve the LORD.',
},
{
 catalog: '163FR-054',
 title: 'Above the Heavens',
 artistName: 'Celestine Ward',
 kind: 'Album · "The One" Volume 2 · Track 18',
 art: 'assets/img/label/celestine-ward.webp',
 state: 'playable',
 src: 'assets/audio/above-the-heavens-163FR-054.mp3',
 note: 'The soprano\'s register lift — the album\'s highest voice, placed where the arc turns upward.',
},
{
 catalog: '163FR-049',
 title: 'Written on My Heart',
 artistName: 'Ezra the Scribe',
 kind: 'Album · "The One" Volume 2 · Track 19',
 art: 'assets/img/label/ezra-the-scribe.webp',
 state: 'playable',
 src: 'assets/audio/written-on-my-heart-163FR-049.mp3',
 note: 'Spoken word as a palate cleanser — the poem slows the room to listening.',
},
{
 catalog: '163FR-055',
 title: 'There Is a River',
 artistName: 'The Meridian Sound',
 kind: 'Album · "The One" Volume 2 · Track 20',
 art: 'assets/img/label/the-meridian-sound.webp',
 state: 'playable',
 src: 'assets/audio/there-is-a-river-163FR-055.mp3',
 note: 'Gladness flowing back in, jazz-colored, after the quiet — the streams whereof make glad the city of God.',
},
{
 catalog: '163FR-050',
 title: 'Consider the Lilies',
 artistName: 'Sadie Lark',
 kind: 'Album · "The One" Volume 2 · Track 21',
 art: 'assets/img/label/sadie-lark.webp',
 state: 'playable',
 src: 'assets/audio/consider-the-lilies-163FR-050.mp3',
 note: 'The unworried life, fingerpicked and plainspoken — the landing begins.',
},
{
 catalog: '163FR-051',
 title: 'Lead Me to the Rock',
 artistName: 'Elias Thorne',
 kind: 'Album · "The One" Volume 2 · Track 22',
 art: 'assets/img/label/elias-thorne.webp',
 state: 'playable',
 src: 'assets/audio/lead-me-to-the-rock-163FR-051.mp3',
 note: 'The overwhelmed heart\'s prayer, second to last — the oldest voice carries the last solo.',
},
{
 catalog: '163FR-056',
 title: 'With One Mouth',
 artistName: 'One Accord',
 kind: 'Album · "The One" Volume 2 · Track 23',
 art: 'assets/img/label/one-accord.webp',
 state: 'playable',
 src: 'assets/audio/with-one-mouth-163FR-056.mp3',
 note: 'The close, a cappella — five voices, no instruments, one mouth glorifying God: the whole roster\'s unity, stated by the act whose form is unity itself.',
},
/* SING, O HEAVENS — the debut album (Of The Heavens, 163FR-360), inserted as one block at the TRUE END of RELEASES, in album order. One version per song — the locked album takes only. Track 5 is deliberately not playable: its take pick is still at the founder's ear. All album tracks ride the act/album catalog 163FR-360 per ai-artist-work/of-the-heavens/ALBUM.md. */
{
 catalog: '163FR-360',
 title: 'Sing, O Heavens',
 artistName: 'Of The Heavens feat. Micah Sterling',
 kind: 'Album · "Sing, O Heavens" · Track 1',
 art: 'assets/img/label/of-the-heavens.webp',
 state: 'playable',
 src: 'assets/audio/sing-o-heavens-163FR-360.mp3',
 note: 'The title track opens the record — Isaiah 49:13, the heavens themselves told to sing.',
},
{
 catalog: '163FR-360',
 title: 'He Will Joy Over Thee',
 artistName: 'Of The Heavens',
 kind: 'Album · "Sing, O Heavens" · Track 2',
 art: 'assets/img/label/of-the-heavens.webp',
 state: 'playable',
 src: 'assets/audio/he-will-joy-over-thee-163FR-360.mp3',
 note: 'The soul ballad — Zephaniah 3:17: the Father joying over His own with singing, answered back.',
},
{
 catalog: '163FR-360',
 title: 'Called His Own',
 artistName: 'Of The Heavens',
 kind: 'Album · "Sing, O Heavens" · Track 3',
 art: 'assets/img/label/of-the-heavens.webp',
 state: 'playable',
 src: 'assets/audio/called-his-own-163FR-360.mp3',
 note: 'The lead single in its album home — 1 John 3:1: called the sons of God.',
},
{
 catalog: '163FR-360',
 title: 'Having Done All, Stand',
 artistName: 'Of The Heavens',
 kind: 'Album · "Sing, O Heavens" · Track 4',
 art: 'assets/img/label/of-the-heavens.webp',
 state: 'playable',
 src: 'assets/audio/having-done-all-stand-163FR-360.mp3',
 note: 'The album\'s hard praise record — Ephesians 6:13: having done all, to stand.',
},
{
 catalog: '163FR-360',
 title: 'When We Began to Sing',
 artistName: 'Of The Heavens feat. Gideon Vale',
 kind: 'Album · "Sing, O Heavens" · Track 5',
 art: 'assets/img/label/of-the-heavens.webp',
 /* PENDING — FOUNDER TAKE PICK STILL OPEN. Activation is the one-line state/src replacement named in PACKET.md §7. Do not add a src before the chosen take is picked, banked, uploaded, and probed. */
 state: 'notyet', src: null,
 note: 'Still awaiting the final take pick — listed honestly, with no play control, until the chosen master is banked. 2 Chronicles 20:22: when they began to sing, the battle turned.',
},
{
 catalog: '163FR-360',
 title: 'Still Waters',
 artistName: 'Of The Heavens feat. Silas Reed',
 kind: 'Album · "Sing, O Heavens" · Track 6',
 art: 'assets/img/label/of-the-heavens.webp',
 state: 'playable',
 src: 'assets/audio/still-waters-163FR-360.mp3',
 note: 'The quietest record on the album — Psalm 23:2, with Silas Reed in his soft register only.',
},
{
 catalog: '163FR-360',
 title: 'His Song in the Night',
 artistName: 'Of The Heavens feat. Micah Sterling',
 kind: 'Album · "Sing, O Heavens" · Track 7',
 art: 'assets/img/label/of-the-heavens.webp',
 state: 'playable',
 src: 'assets/audio/his-song-in-the-night-163FR-360.mp3',
 note: 'The piano ballad — Psalm 42:8, Micah Sterling at the piano: in the night, His song.',
},
{
 catalog: '163FR-360',
 title: 'Great Is Thy Faithfulness',
 artistName: 'Of The Heavens',
 kind: 'Album · "Sing, O Heavens" · Track 8',
 art: 'assets/img/label/of-the-heavens.webp',
 state: 'playable',
 src: 'assets/audio/great-is-thy-faithfulness-163FR-360.mp3',
 note: 'The morning song answering the night song — Lamentations 3:22–23: new every morning.',
},
{
 catalog: '163FR-360',
 title: 'Miriam\'s Song',
 artistName: 'Of The Heavens feat. Micah Sterling',
 kind: 'Album · "Sing, O Heavens" · Track 9',
 art: 'assets/img/label/of-the-heavens.webp',
 state: 'playable',
 src: 'assets/audio/miriams-song-163FR-360.mp3',
 note: 'The celebration — Exodus 15:21: sing ye to the LORD, for He hath triumphed gloriously.',
},
{
 catalog: '163FR-360',
 title: 'The Heavens Declare',
 artistName: 'Of The Heavens feat. Micah Sterling',
 kind: 'Album · "Sing, O Heavens" · Track 10',
 art: 'assets/img/label/of-the-heavens.webp',
 state: 'playable',
 src: 'assets/audio/the-heavens-declare-163FR-360.mp3',
 note: 'The benediction — Psalm 19:1: the heavens declare the glory of God.',
},
{
 catalog: '163FR-360',
 title: 'My Father, Our Pastor',
 artistName: 'Of The Heavens',
 kind: 'Album · "Sing, O Heavens" · Track 11',
 art: 'assets/img/label/of-the-heavens.webp',
 state: 'playable',
 src: 'assets/audio/my-father-our-pastor-163FR-360.mp3',
 note: 'The bonus track — Joshua 24:15 sung back: as for me and my house, we will serve the LORD.',
},
/* THE SOUND OF THE SEVENTH — the ORIGINAL album (Jubal Banks), inserted as one block at the TRUE END of RELEASES, in album order. TWO-ALBUM MODEL (founder ruling 2026-12-13 16:29 MST, the Kairo pattern): this album carries the designated MAIN takes only — the V2 file of each song (version law: V2 = album/main). The V1 alternates ride the companion album "The Sound of the Seventh — The Remix" (releases-block-remix.js) under their own kind prefix, so the two tracklists derive separately and never mix. The album is COMPLETE (founder cover-first doctrine, 2026-12-13): all 10 songs are banked — the first four on 2026-12-13, the last six (163FR-371–376) on 2026-12-18, wired the same day. Each flips in place when Faith Music banks the song: the row takes the designated main take's file (V2 by default — designation is ops' call under the founder's no-approval album flow, 2026-12-13 16:34 MST; a founder pick, when he makes one, overrides and is applied as a row correction at landing — standing instruction, PACKET.md §2). Sheet: albums/jubal-banks/FIRING-PACKET-THE-SOUND-OF-THE-SEVENTH.md — the first-banked four sit at tracks 3, 4, 6, 7. */
/* — Track 1 · BANKED 163FR-371, main take (V2) — */
{
 catalog: '163FR-371',
 title: 'The Long Blast',
 artistName: 'Jubal Banks',
 kind: 'Album · "The Sound of the Seventh" · Track 1',
 art: 'assets/img/label/jubal-banks.webp',
 state: 'playable',
 src: 'assets/audio/the-long-blast-163FR-371-v2.mp3',
 note: 'The opener — the horn announces the album (Joshua 6:5). The album version — the main take; its other take carries the companion remix album.',
},
/* — Track 2 · BANKED 163FR-372, main take (V2) — */
{
 catalog: '163FR-372',
 title: 'Man of War',
 artistName: 'Jubal Banks',
 kind: 'Album · "The Sound of the Seventh" · Track 2',
 art: 'assets/img/label/jubal-banks.webp',
 state: 'playable',
 src: 'assets/audio/man-of-war-163FR-372-v2.mp3',
 note: 'Early warrior identity — whose army this is (Exodus 15:3). The album version — the main take; its other take carries the companion remix album.',
},
/* — Track 3 · BANKED 163FR-086, main take (V2) — */
{
 catalog: '163FR-086',
 title: 'The Seventh Time',
 artistName: 'Jubal Banks',
 kind: 'Album · "The Sound of the Seventh" · Track 3',
 art: 'assets/img/label/jubal-banks.webp',
 state: 'playable',
 src: 'assets/audio/the-seventh-time-163FR-086-v2.mp3',
 note: 'The persistence anthem — seven laps around the wall, and the shout on the seventh (Joshua 6:16). The album version — the main take; its other take carries the companion remix album.',
},
/* — Track 4 · BANKED 163FR-089, main take (V2) — */
{
 catalog: '163FR-089',
 title: 'The Armor of God',
 artistName: 'Jubal Banks',
 kind: 'Album · "The Sound of the Seventh" · Track 4',
 art: 'assets/img/label/jubal-banks.webp',
 state: 'playable',
 src: 'assets/audio/the-armor-of-god-163FR-089-v2.mp3',
 note: 'Dressed for the battle — having done all, to stand (Ephesians 6:13). The album version — the main take; its other take carries the companion remix album.',
},
/* — Track 5 · BANKED 163FR-373, main take (V2) — */
{
 catalog: '163FR-373',
 title: 'We Will Not Bow',
 artistName: 'Jubal Banks',
 kind: 'Album · "The Sound of the Seventh" · Track 5',
 art: 'assets/img/label/jubal-banks.webp',
 state: 'playable',
 src: 'assets/audio/we-will-not-bow-163FR-373-v2.mp3',
 note: 'Standing when the battle returns — the fire cut that leads down toward the valley (Daniel 3:18). The album version — the main take; its other take carries the companion remix album.',
},
/* — Track 6 · BANKED 163FR-087 (tender original), main take (V2) — */
{
 catalog: '163FR-087',
 title: 'I Will Give You Rest',
 artistName: 'Jubal Banks',
 kind: 'Album · "The Sound of the Seventh" · Track 6',
 art: 'assets/img/label/jubal-banks.webp',
 state: 'playable',
 src: 'assets/audio/i-will-give-you-rest-163FR-087-v2.mp3',
 note: 'The valley at the album\u2019s center — the tender original (Matthew 11:28). The album version — the main take; its other take carries the companion remix album.',
},
/* — Track 7 · BANKED 163FR-088, main take (V2) — */
{
 catalog: '163FR-088',
 title: 'Look Unto Me',
 artistName: 'Jubal Banks',
 kind: 'Album · "The Sound of the Seventh" · Track 7',
 art: 'assets/img/label/jubal-banks.webp',
 state: 'playable',
 src: 'assets/audio/look-unto-me-163FR-088-v2.mp3',
 note: 'Eyes up out of the valley — direction (Isaiah 45:22). The album version — the main take; its other take carries the companion remix album.',
},
/* — Track 8 · BANKED 163FR-374, main take (V2) — */
{
 catalog: '163FR-374',
 title: 'They Shall Not Prevail',
 artistName: 'Jubal Banks',
 kind: 'Album · "The Sound of the Seventh" · Track 8',
 art: 'assets/img/label/jubal-banks.webp',
 state: 'playable',
 src: 'assets/audio/they-shall-not-prevail-163FR-374-v2.mp3',
 note: 'Second wind — the promise that the fight cannot finish him (Jeremiah 1:19). The album version — the main take; its other take carries the companion remix album.',
},
/* — Track 9 · BANKED 163FR-375, main take (V2) — */
{
 catalog: '163FR-375',
 title: 'The Battle Is the Lord\u2019s',
 artistName: 'Jubal Banks',
 kind: 'Album · "The Sound of the Seventh" · Track 9',
 art: 'assets/img/label/jubal-banks.webp',
 state: 'playable',
 src: 'assets/audio/the-battle-is-the-lords-163FR-375-v2.mp3',
 note: 'The late war cut — the strongest hard-and-heart record on the album (1 Samuel 17:47). The album version — the main take; its other take carries the companion remix album.',
},
/* — Track 10 · BANKED 163FR-376, main take (V2) — */
{
 catalog: '163FR-376',
 title: 'Finished My Course',
 artistName: 'Jubal Banks',
 kind: 'Album · "The Sound of the Seventh" · Track 10',
 art: 'assets/img/label/jubal-banks.webp',
 state: 'playable',
 src: 'assets/audio/finished-my-course-163FR-376-v2.mp3',
 note: 'The closer — victory through perseverance (2 Timothy 4:7). The album version — the main take; its other take carries the companion remix album.',
},
/* THE SOUND OF THE SEVENTH — THE REMIX — the companion album (Jubal Banks), inserted as one block at the TRUE END of RELEASES, directly after the Original's block, in the same album order. TWO-ALBUM MODEL (founder ruling 2026-12-13 16:29 MST, the Kairo pattern): this album carries the ALTERNATE takes only — the V1 file of each song (version law: V1 = remix). Its kind prefix is its own — 'Album · "The Sound of the Seventh — The Remix" · Track ' — which neither starts with nor is started by the Original's prefix ('Album · "The Sound of the Seventh" · Track '), so albumRows() derives the two tracklists separately and they never mix (harness-proven, PACKET.md §5). Rows carry the songs' plain titles — the album itself is the remix; no "(Remix)" row suffixes. The album is COMPLETE: all 10 songs are banked — the first four on 2026-12-13, four more on 2026-12-18 with the album finish, and the last two (163FR-371 / 163FR-376, alternate takes) on 2026-12-18 in the free re-pull, wired the same day. Each flips in place when Faith Music banks the song: the row takes the alternate take's file (the V1 by default — designation is ops' call under the founder's no-approval album flow, 2026-12-13 16:34 MST; a designation change or founder pick that flips a track swaps which take is "main" — the correction is applied to BOTH albums' rows at landing so the pair never carries the same take twice — standing instruction, PACKET.md §2). */
/* — Track 1 · BANKED 163FR-371, alternate take (V1) — */
{
 catalog: '163FR-371',
 title: 'The Long Blast',
 artistName: 'Jubal Banks',
 kind: 'Album · "The Sound of the Seventh — The Remix" · Track 1',
 art: 'assets/img/label/jubal-banks.webp',
 state: 'playable',
 src: 'assets/audio/the-long-blast-163FR-371-v1.mp3',
 note: 'The opener in its other take — the horn announces the album (Joshua 6:5).',
},
/* — Track 2 · BANKED 163FR-372, alternate take (V1) — */
{
 catalog: '163FR-372',
 title: 'Man of War',
 artistName: 'Jubal Banks',
 kind: 'Album · "The Sound of the Seventh — The Remix" · Track 2',
 art: 'assets/img/label/jubal-banks.webp',
 state: 'playable',
 src: 'assets/audio/man-of-war-163FR-372-v1.mp3',
 note: 'Early warrior identity — whose army this is (Exodus 15:3), in the other take.',
},
/* — Track 3 · BANKED 163FR-086, alternate take (V1) — */
{
 catalog: '163FR-086',
 title: 'The Seventh Time',
 artistName: 'Jubal Banks',
 kind: 'Album · "The Sound of the Seventh — The Remix" · Track 3',
 art: 'assets/img/label/jubal-banks.webp',
 state: 'playable',
 src: 'assets/audio/the-seventh-time-163FR-086-v1.mp3',
 note: 'The persistence anthem, the other take — seven laps around the wall, and the shout on the seventh (Joshua 6:16). This album carries the alternate take of every song, in the album\u2019s order.',
},
/* — Track 4 · BANKED 163FR-089, alternate take (V1) — */
{
 catalog: '163FR-089',
 title: 'The Armor of God',
 artistName: 'Jubal Banks',
 kind: 'Album · "The Sound of the Seventh — The Remix" · Track 4',
 art: 'assets/img/label/jubal-banks.webp',
 state: 'playable',
 src: 'assets/audio/the-armor-of-god-163FR-089-v1.mp3',
 note: 'Dressed for the battle — having done all, to stand (Ephesians 6:13), in the other take.',
},
/* — Track 5 · BANKED 163FR-373, alternate take (V1) — */
{
 catalog: '163FR-373',
 title: 'We Will Not Bow',
 artistName: 'Jubal Banks',
 kind: 'Album · "The Sound of the Seventh — The Remix" · Track 5',
 art: 'assets/img/label/jubal-banks.webp',
 state: 'playable',
 src: 'assets/audio/we-will-not-bow-163FR-373-v1.mp3',
 note: 'Standing when the battle returns — the fire cut that leads down toward the valley (Daniel 3:18), in the other take.',
},
/* — Track 6 · BANKED 163FR-087 (tender original), alternate take (V1) — */
{
 catalog: '163FR-087',
 title: 'I Will Give You Rest',
 artistName: 'Jubal Banks',
 kind: 'Album · "The Sound of the Seventh — The Remix" · Track 6',
 art: 'assets/img/label/jubal-banks.webp',
 state: 'playable',
 src: 'assets/audio/i-will-give-you-rest-163FR-087-v1.mp3',
 note: 'The valley at the album\u2019s center — the tender original (Matthew 11:28), in its other take.',
},
/* — Track 7 · BANKED 163FR-088, alternate take (V1) — */
{
 catalog: '163FR-088',
 title: 'Look Unto Me',
 artistName: 'Jubal Banks',
 kind: 'Album · "The Sound of the Seventh — The Remix" · Track 7',
 art: 'assets/img/label/jubal-banks.webp',
 state: 'playable',
 src: 'assets/audio/look-unto-me-163FR-088-v1.mp3',
 note: 'Eyes up out of the valley — direction (Isaiah 45:22), in the other take.',
},
/* — Track 8 · BANKED 163FR-374, alternate take (V1) — */
{
 catalog: '163FR-374',
 title: 'They Shall Not Prevail',
 artistName: 'Jubal Banks',
 kind: 'Album · "The Sound of the Seventh — The Remix" · Track 8',
 art: 'assets/img/label/jubal-banks.webp',
 state: 'playable',
 src: 'assets/audio/they-shall-not-prevail-163FR-374-v1.mp3',
 note: 'Second wind — the promise that the fight cannot finish him (Jeremiah 1:19), in the other take.',
},
/* — Track 9 · BANKED 163FR-375, alternate take (V1) — */
{
 catalog: '163FR-375',
 title: 'The Battle Is the Lord\u2019s',
 artistName: 'Jubal Banks',
 kind: 'Album · "The Sound of the Seventh — The Remix" · Track 9',
 art: 'assets/img/label/jubal-banks.webp',
 state: 'playable',
 src: 'assets/audio/the-battle-is-the-lords-163FR-375-v1.mp3',
 note: 'The late war cut — the strongest hard-and-heart record on the album (1 Samuel 17:47), in its other take.',
},
/* — Track 10 · BANKED 163FR-376, alternate take (V1) — */
{
 catalog: '163FR-376',
 title: 'Finished My Course',
 artistName: 'Jubal Banks',
 kind: 'Album · "The Sound of the Seventh — The Remix" · Track 10',
 art: 'assets/img/label/jubal-banks.webp',
 state: 'playable',
 src: 'assets/audio/finished-my-course-163FR-376-v1.mp3',
 note: 'The closer — victory through perseverance (2 Timothy 4:7), in its other take.',
},
/* HANDS THAT HOLD THE LINE — the ORIGINAL album (Levi Hart), inserted as one block at the TRUE END of RELEASES, in album order. TWO-ALBUM MODEL (founder ruling 2026-12-13 16:29 MST, the Kairo pattern): this album carries the designated MAIN takes only — the V2 file of each song (version law: V2 = album/main). The V1 alternates ride the companion album "Hands That Hold the Line — The Remix" (releases-block-remix.js) under their own kind prefix, so the two tracklists derive separately and never mix. The album is COMPLETE (founder cover-first doctrine, 2026-12-13): all 10 songs are banked — nine first, and the last one, Track 5 ("Higher Than I", 163FR-385), on 2026-12-18: the song's original takes were never banked as masters, so Faith Music re-fired it and banked NEW takes the same day; the designated main take (V2) rides here — the same take designated for the All Stars album. Each flips in place when Faith Music banks the song: the row takes the designated main take's file (V2 by default — designation is ops' call under the founder's no-approval album flow, 2026-12-13 16:34 MST; a founder pick, when he makes one, overrides and is applied as a row correction at landing — standing instruction, PACKET.md §2). GUEST FEATURES (founder law 2026-12-16 — exactly 5 per album, credited IN THE TITLE): Track 1 ft. Gideon Vale · Track 3 ft. Titus Oyelaran · Track 7 ft. Micah Sterling · Track 9 ft. Jubal Banks · Track 10 ft. Miriam Shiloh — per FEATURE-PASS-HANDS-THAT-HOLD-THE-LINE.md, folded into FIRING-PACKET-HANDS-THAT-HOLD-THE-LINE-WITH-FEATURES.md. Sheet: albums/levi-hart/FIRING-PACKET-HANDS-THAT-HOLD-THE-LINE-WITH-FEATURES.md. */
/* — Track 1 · BANKED 163FR-377, main take (V2) · ft. Gideon Vale — */
{
 catalog: '163FR-377',
 title: 'A Bow of Steel ft. Gideon Vale',
 artistName: 'Levi Hart',
 kind: 'Album · "Hands That Hold the Line" · Track 1',
 art: 'assets/img/label/levi-hart.webp',
 state: 'playable',
 src: 'assets/audio/a-bow-of-steel-163FR-377-v2.mp3',
 note: 'The opener — the piano attacks from the first bar, no warning: hands trained until the arms bend a bow of steel (Psalm 18:34). Gideon Vale answers the keys with the violin, two weapons in one warfare. The album version — the main take; its other take carries the companion remix album.',
},
/* — Track 2 · BANKED 163FR-085, main take (V2) — */
{
 catalog: '163FR-085',
 title: 'Teach My Hands to War',
 artistName: 'Levi Hart',
 kind: 'Album · "Hands That Hold the Line" · Track 2',
 art: 'assets/img/label/levi-hart.webp',
 state: 'playable',
 src: 'assets/audio/teach-my-hands-to-war-163FR-085-v2.mp3',
 note: 'The identity record — ten fingers taught to fight on eighty-eight keys (Psalm 144:1). The song this album was built around. The album version — the main take; its other take carries the companion remix album.',
},
/* — Track 3 · BANKED 163FR-378, main take (V2) · ft. Titus Oyelaran — */
{
 catalog: '163FR-378',
 title: 'Five Smooth Stones ft. Titus Oyelaran',
 artistName: 'Levi Hart',
 kind: 'Album · "Hands That Hold the Line" · Track 3',
 art: 'assets/img/label/levi-hart.webp',
 state: 'playable',
 src: 'assets/audio/five-smooth-stones-163FR-378-v2.mp3',
 note: 'The most aggressive record on the album — the five-stones cadence made literal, bars gathered slow then released double-time (1 Samuel 17:40). Titus Oyelaran counts the stones in his own hard cadence. The album version — the main take; its other take carries the companion remix album.',
},
/* — Track 4 · BANKED 163FR-379, main take (V2) — */
{
 catalog: '163FR-379',
 title: 'Run Through a Troop',
 artistName: 'Levi Hart',
 kind: 'Album · "Hands That Hold the Line" · Track 4',
 art: 'assets/img/label/levi-hart.webp',
 state: 'playable',
 src: 'assets/audio/run-through-a-troop-163FR-379-v2.mp3',
 note: 'First-half war momentum — by my God have I run through a troop, and leaped over a wall (Psalm 18:29). The album version — the main take; its other take carries the companion remix album.',
},
/* — Track 5 · BANKED 163FR-385, main take (V2) — */
{
 catalog: '163FR-385',
 title: 'Higher Than I',
 artistName: 'Levi Hart',
 kind: 'Album · "Hands That Hold the Line" · Track 5',
 art: 'assets/img/label/levi-hart.webp',
 state: 'playable',
 src: 'assets/audio/higher-than-i-163FR-385-v2.mp3',
 note: 'Elevation — the overwhelmed heart\u2019s one prayer: lead me to the rock that is higher than I (Psalm 61:2). The album version — the main take; its other take carries the companion remix album.',
},
/* — Track 6 · BANKED 163FR-380, main take (V2) — */
{
 catalog: '163FR-380',
 title: 'Robed in Mercy',
 artistName: 'Levi Hart',
 kind: 'Album · "Hands That Hold the Line" · Track 6',
 art: 'assets/img/label/levi-hart.webp',
 state: 'playable',
 src: 'assets/audio/robed-in-mercy-163FR-380-v2.mp3',
 note: 'The turn at the album\u2019s center — filthy garments taken off, change of raiment put on (Zechariah 3:4); the piano itself gets reclothed, sparse and broken opening into full warm chords. The album version — the main take; its other take carries the companion remix album.',
},
/* — Track 7 · BANKED 163FR-381, main take (V2) · ft. Micah Sterling — */
{
 catalog: '163FR-381',
 title: 'A Broken Spirit ft. Micah Sterling',
 artistName: 'Levi Hart',
 kind: 'Album · "Hands That Hold the Line" · Track 7',
 art: 'assets/img/label/levi-hart.webp',
 state: 'playable',
 src: 'assets/audio/a-broken-spirit-163FR-381-v2.mp3',
 note: 'Humility — the heart mercy makes: a broken spirit, a broken and a contrite heart He will not despise (Psalm 51:17). Micah Sterling carries the confession one step further over the felt piano. The album version — the main take; its other take carries the companion remix album.',
},
/* — Track 8 · BANKED 163FR-382, main take (V2) — */
{
 catalog: '163FR-382',
 title: 'My Strength and Song',
 artistName: 'Levi Hart',
 kind: 'Album · "Hands That Hold the Line" · Track 8',
 art: 'assets/img/label/levi-hart.webp',
 state: 'playable',
 src: 'assets/audio/my-strength-and-song-163FR-382-v2.mp3',
 note: 'Strength redefined by mercy — the LORD is my strength and song, and is become my salvation (Psalm 118:14). The album version — the main take; its other take carries the companion remix album.',
},
/* — Track 9 · BANKED 163FR-383, main take (V2) · ft. Jubal Banks — */
{
 catalog: '163FR-383',
 title: 'Stand Fast in the Faith ft. Jubal Banks',
 artistName: 'Levi Hart',
 kind: 'Album · "Hands That Hold the Line" · Track 9',
 art: 'assets/img/label/levi-hart.webp',
 state: 'playable',
 src: 'assets/audio/stand-fast-in-the-faith-163FR-383-v2.mp3',
 note: 'Holding the line — the album title\u2019s own record: stand fast in the faith, quit you like men, be strong (1 Corinthians 16:13). Jubal Banks stands as the second sentry, his saxophone answering the militant keys. The album version — the main take; its other take carries the companion remix album.',
},
/* — Track 10 · BANKED 163FR-384, main take (V2) · ft. Miriam Shiloh — */
{
 catalog: '163FR-384',
 title: 'I Shall Not Die ft. Miriam Shiloh',
 artistName: 'Levi Hart',
 kind: 'Album · "Hands That Hold the Line" · Track 10',
 art: 'assets/img/label/levi-hart.webp',
 state: 'playable',
 src: 'assets/audio/i-shall-not-die-163FR-384-v2.mp3',
 note: 'The closer — not another battle declaration but a declaration of life: I shall not die, but live, and declare the works of the LORD (Psalm 118:17). Miriam Shiloh answers line for line through the final chorus. The album version — the main take; its other take carries the companion remix album.',
},
/* HANDS THAT HOLD THE LINE — THE REMIX — the companion album (Levi Hart), inserted as one block at the TRUE END of RELEASES, directly after the Original's block, in the same album order. TWO-ALBUM MODEL (founder ruling 2026-12-13 16:29 MST, the Kairo pattern): this album carries the ALTERNATE takes only — the V1 file of each song (version law: V1 = remix). Its kind prefix is its own — 'Album · "Hands That Hold the Line — The Remix" · Track ' — which neither starts with nor is started by the Original's prefix ('Album · "Hands That Hold the Line" · Track '), so albumRows() derives the two tracklists separately and they never mix (harness-proven, PACKET.md §5). Rows carry the songs' plain titles — including their ft. credits, which are part of the songs' titles under the founder's feature law (2026-12-16) — the album itself is the remix; no "(Remix)" row suffixes. The album is COMPLETE: all 10 songs are banked — the same nine as the Original first, and Track 5's alternate take on 2026-12-18 with the Original's banking of "Higher Than I" (163FR-385, NEW takes — the original takes were never banked as masters); the V1 alternate rides here. Each flips in place when Faith Music banks the song: the row takes the alternate take's file (the V1 by default — designation is ops' call under the founder's no-approval album flow, 2026-12-13 16:34 MST; a designation change or founder pick that flips a track swaps which take is "main" — the correction is applied to BOTH albums' rows at landing so the pair never carries the same take twice — standing instruction, PACKET.md §2). */
/* — Track 1 · BANKED 163FR-377, alternate take (V1) · ft. Gideon Vale — */
{
 catalog: '163FR-377',
 title: 'A Bow of Steel ft. Gideon Vale',
 artistName: 'Levi Hart',
 kind: 'Album · "Hands That Hold the Line — The Remix" · Track 1',
 art: 'assets/img/label/levi-hart.webp',
 state: 'playable',
 src: 'assets/audio/a-bow-of-steel-163FR-377-v1.mp3',
 note: 'The opener in its other take — the piano attacks from the first bar: hands trained until the arms bend a bow of steel (Psalm 18:34). Gideon Vale answers the keys with the violin. This album carries the alternate take of every song, in the album\u2019s order.',
},
/* — Track 2 · BANKED 163FR-085, alternate take (V1) — */
{
 catalog: '163FR-085',
 title: 'Teach My Hands to War',
 artistName: 'Levi Hart',
 kind: 'Album · "Hands That Hold the Line — The Remix" · Track 2',
 art: 'assets/img/label/levi-hart.webp',
 state: 'playable',
 src: 'assets/audio/teach-my-hands-to-war-163FR-085-v1.mp3',
 note: 'The identity record, the other take — ten fingers taught to fight on eighty-eight keys (Psalm 144:1).',
},
/* — Track 3 · BANKED 163FR-378, alternate take (V1) · ft. Titus Oyelaran — */
{
 catalog: '163FR-378',
 title: 'Five Smooth Stones ft. Titus Oyelaran',
 artistName: 'Levi Hart',
 kind: 'Album · "Hands That Hold the Line — The Remix" · Track 3',
 art: 'assets/img/label/levi-hart.webp',
 state: 'playable',
 src: 'assets/audio/five-smooth-stones-163FR-378-v1.mp3',
 note: 'The most aggressive record on the album, the other take — the five-stones cadence made literal (1 Samuel 17:40). Titus Oyelaran counts the stones in his own hard cadence.',
},
/* — Track 4 · BANKED 163FR-379, alternate take (V1) — */
{
 catalog: '163FR-379',
 title: 'Run Through a Troop',
 artistName: 'Levi Hart',
 kind: 'Album · "Hands That Hold the Line — The Remix" · Track 4',
 art: 'assets/img/label/levi-hart.webp',
 state: 'playable',
 src: 'assets/audio/run-through-a-troop-163FR-379-v1.mp3',
 note: 'First-half war momentum, in the other take — by my God have I run through a troop, and leaped over a wall (Psalm 18:29).',
},
/* — Track 5 · BANKED 163FR-385, alternate take (V1) — */
{
 catalog: '163FR-385',
 title: 'Higher Than I',
 artistName: 'Levi Hart',
 kind: 'Album · "Hands That Hold the Line — The Remix" · Track 5',
 art: 'assets/img/label/levi-hart.webp',
 state: 'playable',
 src: 'assets/audio/higher-than-i-163FR-385-v1.mp3',
 note: 'Elevation, in its other take — lead me to the rock that is higher than I (Psalm 61:2).',
},
/* — Track 6 · BANKED 163FR-380, alternate take (V1) — */
{
 catalog: '163FR-380',
 title: 'Robed in Mercy',
 artistName: 'Levi Hart',
 kind: 'Album · "Hands That Hold the Line — The Remix" · Track 6',
 art: 'assets/img/label/levi-hart.webp',
 state: 'playable',
 src: 'assets/audio/robed-in-mercy-163FR-380-v1.mp3',
 note: 'The turn at the album\u2019s center, the other take — filthy garments taken off, change of raiment put on (Zechariah 3:4); the piano itself gets reclothed.',
},
/* — Track 7 · BANKED 163FR-381, alternate take (V1) · ft. Micah Sterling — */
{
 catalog: '163FR-381',
 title: 'A Broken Spirit ft. Micah Sterling',
 artistName: 'Levi Hart',
 kind: 'Album · "Hands That Hold the Line — The Remix" · Track 7',
 art: 'assets/img/label/levi-hart.webp',
 state: 'playable',
 src: 'assets/audio/a-broken-spirit-163FR-381-v1.mp3',
 note: 'Humility, in the other take — a broken spirit, a broken and a contrite heart He will not despise (Psalm 51:17). Micah Sterling carries the confession one step further over the felt piano.',
},
/* — Track 8 · BANKED 163FR-382, alternate take (V1) — */
{
 catalog: '163FR-382',
 title: 'My Strength and Song',
 artistName: 'Levi Hart',
 kind: 'Album · "Hands That Hold the Line — The Remix" · Track 8',
 art: 'assets/img/label/levi-hart.webp',
 state: 'playable',
 src: 'assets/audio/my-strength-and-song-163FR-382-v1.mp3',
 note: 'Strength redefined by mercy, the other take — the LORD is my strength and song, and is become my salvation (Psalm 118:14).',
},
/* — Track 9 · BANKED 163FR-383, alternate take (V1) · ft. Jubal Banks — */
{
 catalog: '163FR-383',
 title: 'Stand Fast in the Faith ft. Jubal Banks',
 artistName: 'Levi Hart',
 kind: 'Album · "Hands That Hold the Line — The Remix" · Track 9',
 art: 'assets/img/label/levi-hart.webp',
 state: 'playable',
 src: 'assets/audio/stand-fast-in-the-faith-163FR-383-v1.mp3',
 note: 'Holding the line, in the other take — stand fast in the faith, quit you like men, be strong (1 Corinthians 16:13). Jubal Banks stands as the second sentry, his saxophone answering the militant keys.',
},
/* — Track 10 · BANKED 163FR-384, alternate take (V1) · ft. Miriam Shiloh — */
{
 catalog: '163FR-384',
 title: 'I Shall Not Die ft. Miriam Shiloh',
 artistName: 'Levi Hart',
 kind: 'Album · "Hands That Hold the Line — The Remix" · Track 10',
 art: 'assets/img/label/levi-hart.webp',
 state: 'playable',
 src: 'assets/audio/i-shall-not-die-163FR-384-v1.mp3',
 note: 'The closer, the other take — I shall not die, but live, and declare the works of the LORD (Psalm 118:17). Miriam Shiloh answers line for line through the final chorus.',
},
/* CLOSER THAN THE SILENCE — the ORIGINAL album (Micah Sterling), inserted as one block at the TRUE END of RELEASES, in album order. TWO-ALBUM MODEL (founder ruling 2026-12-13 16:29 MST, the Kairo pattern): this album carries the designated MAIN takes only — the V2 file of each song (version law: V2 = album/main). The V1 alternates ride the companion album "Closer Than the Silence — The Remix" (releases-block-remix.js) under their own kind prefix, so the two tracklists derive separately and never mix. All 10 of this album's songs are banked (founder cover-first doctrine, 2026-12-13): nine when the album was built, and Track 6 ("You Never Let Me Go", 163FR-036) on 2026-12-18 — the placed song's original takes were never banked as masters, so Faith Music re-fired it from its original sheet and banked new takes; the designated main take (Create 2 Take 2) rides here as the V2 file. One row remains open across the pair — the companion Remix's Track 7 alternate take (163FR-389 V1) is not yet banked — so the two albums stand at 19 of 20. TWO PLACED SONGS ride this album from the bank: Track 2 ("Closer Still", 163FR-037) is a single-master song — its one banked master already serves in this repo (The One, Volume 2, Track 1; Micah's artist page) and the row reuses that src; no alternate take exists, so the same master carries the companion album's Track 2 row as well. Track 3 ("You Stayed", 163FR-035) is carried in its designated takes per Faith Music's designation audit (BANKED-AUDIO-FREIGHT-2026-12-16): the V2 file is the main take here, the V1 file is the remix-side take there; the V3/V4 re-roll takes stay in the bank undesignated — a founder grade, when he makes one, lands as a row correction (§2). GUEST FEATURES (founder law 2026-12-16 — exactly 5 per album, credited IN THE TITLE): Track 1 ft. Dario Mendoza · Track 4 ft. Imani Rose · Track 5 ft. Miriam Shiloh · Track 8 ft. Silas Reed · Track 10 ft. Althea Simmons — per FIRING-PACKET-CLOSER-THAN-THE-SILENCE-WITH-FEATURES.md. Sheet: albums/micah-sterling/FIRING-PACKET-CLOSER-THAN-THE-SILENCE-WITH-FEATURES.md. Producer chair for the whole album: Mother Hattie (locked). */
/* — Track 1 · BANKED 163FR-386, main take (V2) · ft. Dario Mendoza — */
{
 catalog: '163FR-386',
 title: 'Thou Art There ft. Dario Mendoza',
 artistName: 'Micah Sterling',
 kind: 'Album · "Closer Than the Silence" · Track 1',
 art: 'assets/img/label/micah-sterling.webp',
 state: 'playable',
 src: 'assets/audio/thou-art-there-163FR-386-v2.mp3',
 note: 'The opener — if I take the wings of the morning, and dwell in the uttermost parts of the sea, even there shall thy hand lead me (Psalm 139:9–10). Dario Mendoza flies to the edge of the evening in the guest verse and finds the darkness shining like daylight. The album version — the main take; its other take carries the companion remix album.',
},
/* — Track 2 · PLACED + BANKED 163FR-037, single master (already in the repo — The One, Volume 2) — */
{
 catalog: '163FR-037',
 title: 'Closer Still',
 artistName: 'Micah Sterling',
 kind: 'Album · "Closer Than the Silence" · Track 2',
 art: 'assets/img/label/micah-sterling.webp',
 state: 'playable',
 src: 'assets/audio/closer-still-163FR-037.mp3',
 note: 'The thesis, placed early — God\u2019s nearness stated plain: closer than breath, closer than the doubt is loud. The song this album is named for, in its one banked master — a single-take song, carried whole on both albums.',
},
/* — Track 3 · PLACED + BANKED 163FR-035, main take (V2, designated) — */
{
 catalog: '163FR-035',
 title: 'You Stayed',
 artistName: 'Micah Sterling',
 kind: 'Album · "Closer Than the Silence" · Track 3',
 art: 'assets/img/label/micah-sterling.webp',
 state: 'playable',
 src: 'assets/audio/micah-sterling-you-stayed-v2.mp3',
 note: 'Presence deepens — him that cometh to me I will in no wise cast out (John 6:37): He stayed. Micah\u2019s debut song, carried here in its designated main take. The album version — the main take; its V1 take carries the companion remix album.',
},
/* — Track 4 · BANKED 163FR-387, main take (V2) · ft. Imani Rose — */
{
 catalog: '163FR-387',
 title: 'Hold My Right Hand ft. Imani Rose',
 artistName: 'Micah Sterling',
 kind: 'Album · "Closer Than the Silence" · Track 4',
 art: 'assets/img/label/micah-sterling.webp',
 state: 'playable',
 src: 'assets/audio/hold-my-right-hand-163FR-387-v2.mp3',
 note: 'For I the LORD thy God will hold thy right hand, saying unto thee, Fear not; I will help thee (Isaiah 41:13). Imani Rose answers the final chorus in warm alto harmony — You hold me, steady, steady. The album version — the main take; its other take carries the companion remix album.',
},
/* — Track 5 · BANKED 163FR-388, main take (V2) · ft. Miriam Shiloh — */
{
 catalog: '163FR-388',
 title: 'Followeth Hard After Thee ft. Miriam Shiloh',
 artistName: 'Micah Sterling',
 kind: 'Album · "Closer Than the Silence" · Track 5',
 art: 'assets/img/label/micah-sterling.webp',
 state: 'playable',
 src: 'assets/audio/followeth-hard-after-thee-163FR-388-v2.mp3',
 note: 'The strongest ballad, at the album\u2019s midpoint — my soul followeth hard after thee: thy right hand upholdeth me (Psalm 63:8). Miriam Shiloh sings her passage plain over the piano after the bridge. The album version — the main take; its other take carries the companion remix album.',
},
/* — Track 6 · BANKED 163FR-036, main take (V2) — */
{
 catalog: '163FR-036',
 title: 'You Never Let Me Go',
 artistName: 'Micah Sterling',
 kind: 'Album · "Closer Than the Silence" · Track 6',
 art: 'assets/img/label/micah-sterling.webp',
 state: 'playable',
 src: 'assets/audio/you-never-let-me-go-163FR-036-v2.mp3',
 note: 'The held life, answered — the song of a love that never lets go. The album version — the main take; its other take carries the companion remix album.',
},
/* — Track 7 · BANKED 163FR-389, main take (V2) — */
{
 catalog: '163FR-389',
 title: 'Held in Thy Hand',
 artistName: 'Micah Sterling',
 kind: 'Album · "Closer Than the Silence" · Track 7',
 art: 'assets/img/label/micah-sterling.webp',
 state: 'playable',
 src: 'assets/audio/held-in-thy-hand-163FR-389-v2.mp3',
 note: 'Security — they shall never perish, neither shall any man pluck them out of my hand (John 10:28). The final third opens on the safest hiding place there is. The album version — the main take; its other take is still being banked and joins the companion remix album when it lands.',
},
/* — Track 8 · BANKED 163FR-390, main take (V2) · ft. Silas Reed — */
{
 catalog: '163FR-390',
 title: 'Thou Art Mine ft. Silas Reed',
 artistName: 'Micah Sterling',
 kind: 'Album · "Closer Than the Silence" · Track 8',
 art: 'assets/img/label/micah-sterling.webp',
 state: 'playable',
 src: 'assets/audio/thou-art-mine-163FR-390-v2.mp3',
 note: 'The deepest performance on the album — fear not: for I have redeemed thee, I have called thee by thy name; thou art mine (Isaiah 43:1). Silas Reed answers the final chorus, call and response. The album version — the main take; its other take carries the companion remix album.',
},
/* — Track 9 · BANKED 163FR-391, main take (V2) — */
{
 catalog: '163FR-391',
 title: 'Still With Thee',
 artistName: 'Micah Sterling',
 kind: 'Album · "Closer Than the Silence" · Track 9',
 art: 'assets/img/label/micah-sterling.webp',
 state: 'playable',
 src: 'assets/audio/still-with-thee-163FR-391-v2.mp3',
 note: 'The Psalm 139 bookend — when I awake, I am still with thee (Psalm 139:18). The morning after the long night, and He is still there. The album version — the main take; its other take carries the companion remix album.',
},
/* — Track 10 · BANKED 163FR-392, main take (V2) · ft. Althea Simmons — */
{
 catalog: '163FR-392',
 title: 'Rest in His Love ft. Althea Simmons',
 artistName: 'Micah Sterling',
 kind: 'Album · "Closer Than the Silence" · Track 10',
 art: 'assets/img/label/micah-sterling.webp',
 state: 'playable',
 src: 'assets/audio/rest-in-his-love-163FR-392-v2.mp3',
 note: 'The quiet close — the LORD thy God in the midst of thee is mighty; he will rest in his love, he will joy over thee with singing (Zephaniah 3:17). Althea Simmons sings the third verse hushed and close. The album version — the main take; its other take carries the companion remix album.',
},
/* CLOSER THAN THE SILENCE — THE REMIX — the companion album (Micah Sterling), inserted as one block at the TRUE END of RELEASES, directly after the Original's block, in the same album order. TWO-ALBUM MODEL (founder ruling 2026-12-13 16:29 MST, the Kairo pattern): this album carries the ALTERNATE takes only — the V1 file of each song (version law: V1 = remix). Its kind prefix is its own — 'Album · "Closer Than the Silence — The Remix" · Track ' — which neither starts with nor is started by the Original's prefix ('Album · "Closer Than the Silence" · Track '), so albumRows() derives the two tracklists separately and they never mix (harness-proven, PACKET.md §5). Rows carry the songs' plain titles — including their ft. credits, which are part of the songs' titles under the founder's feature law (2026-12-16) — the album itself is the remix; no "(Remix)" row suffixes. The album is NEARLY COMPLETE: 9 of 10 songs are banked here (tracks 1, 2, 3, 4, 5, 6, 8, 9, 10). Track 6 (163FR-036) banked on 2026-12-18 alongside the Original — re-fired from its original sheet after the placed takes were never banked as masters; the alternate take (Create 2 Take 1) rides here as the V1 file. Track 7's alternate take (163FR-389 V1) is not yet banked — freight pending from Faith Music — so its row is honest: state 'notyet', no src, catalog carried, no duration claimed; it flips in place the hour the file banks. It is the last open row on either of Micah's albums: the pair stands at 19 of 20. Track 2 is the pair's one single-master song (163FR-037): the same banked master carries both albums' rows — no alternate take exists and none is invented. Track 3 carries the V1 take designated remix-side in Faith Music's designation audit (BANKED-AUDIO-FREIGHT-2026-12-16); the V3/V4 re-roll takes stay in the bank undesignated. Designation is ops' call under the founder's no-approval album flow (2026-12-13 16:34 MST); a designation change or founder pick that flips a track swaps which take is "main" — the correction is applied to BOTH albums' rows at landing so the pair never carries the same take twice — standing instruction, PACKET.md §2. */
/* — Track 1 · BANKED 163FR-386, alternate take (V1) · ft. Dario Mendoza — */
{
 catalog: '163FR-386',
 title: 'Thou Art There ft. Dario Mendoza',
 artistName: 'Micah Sterling',
 kind: 'Album · "Closer Than the Silence — The Remix" · Track 1',
 art: 'assets/img/label/micah-sterling.webp',
 state: 'playable',
 src: 'assets/audio/thou-art-there-163FR-386-v1.mp3',
 note: 'The opener in its other take — even there shall thy hand lead me, and thy right hand shall hold me (Psalm 139:9–10). Dario Mendoza answers in the guest verse. This album carries the alternate take of every song, in the album\u2019s order.',
},
/* — Track 2 · PLACED + BANKED 163FR-037, single master (the pair's one shared master — no alternate take exists) — */
{
 catalog: '163FR-037',
 title: 'Closer Still',
 artistName: 'Micah Sterling',
 kind: 'Album · "Closer Than the Silence — The Remix" · Track 2',
 art: 'assets/img/label/micah-sterling.webp',
 state: 'playable',
 src: 'assets/audio/closer-still-163FR-037.mp3',
 note: 'The thesis, in the same single master — the song exists in one take, and it rides both albums whole: nearness, closer than breath, closer than the doubt is loud.',
},
/* — Track 3 · PLACED + BANKED 163FR-035, alternate take (V1, designated remix-side) — */
{
 catalog: '163FR-035',
 title: 'You Stayed',
 artistName: 'Micah Sterling',
 kind: 'Album · "Closer Than the Silence — The Remix" · Track 3',
 art: 'assets/img/label/micah-sterling.webp',
 state: 'playable',
 src: 'assets/audio/micah-sterling-you-stayed-v1.mp3',
 note: 'Presence deepens, the other take — him that cometh to me I will in no wise cast out (John 6:37). The V1 take of the debut song; the V2 main take carries the album.',
},
/* — Track 4 · BANKED 163FR-387, alternate take (V1) · ft. Imani Rose — */
{
 catalog: '163FR-387',
 title: 'Hold My Right Hand ft. Imani Rose',
 artistName: 'Micah Sterling',
 kind: 'Album · "Closer Than the Silence — The Remix" · Track 4',
 art: 'assets/img/label/micah-sterling.webp',
 state: 'playable',
 src: 'assets/audio/hold-my-right-hand-163FR-387-v1.mp3',
 note: 'The held hand, the other take — for I the LORD thy God will hold thy right hand, saying unto thee, Fear not; I will help thee (Isaiah 41:13). Imani Rose answers the final chorus.',
},
/* — Track 5 · BANKED 163FR-388, alternate take (V1) · ft. Miriam Shiloh — */
{
 catalog: '163FR-388',
 title: 'Followeth Hard After Thee ft. Miriam Shiloh',
 artistName: 'Micah Sterling',
 kind: 'Album · "Closer Than the Silence — The Remix" · Track 5',
 art: 'assets/img/label/micah-sterling.webp',
 state: 'playable',
 src: 'assets/audio/followeth-hard-after-thee-163FR-388-v1.mp3',
 note: 'The strongest ballad, the other take — my soul followeth hard after thee: thy right hand upholdeth me (Psalm 63:8). Miriam Shiloh sings her passage plain over the piano.',
},
/* — Track 6 · BANKED 163FR-036, alternate take (V1) — */
{
 catalog: '163FR-036',
 title: 'You Never Let Me Go',
 artistName: 'Micah Sterling',
 kind: 'Album · "Closer Than the Silence — The Remix" · Track 6',
 art: 'assets/img/label/micah-sterling.webp',
 state: 'playable',
 src: 'assets/audio/you-never-let-me-go-163FR-036-v1.mp3',
 note: 'The held life, answered, in its other take — the song of a love that never lets go.',
},
/* — Track 7 · NOT YET BANKED 163FR-389 alternate take (V1) — freight pending; mirrors nothing on the Original, whose main take is banked — */
{
 catalog: '163FR-389',
 title: 'Held in Thy Hand',
 artistName: 'Micah Sterling',
 kind: 'Album · "Closer Than the Silence — The Remix" · Track 7',
 art: 'assets/img/label/micah-sterling.webp',
 state: 'notyet',
 note: 'Security, in its other take — they shall never perish, neither shall any man pluck them out of my hand (John 10:28). This take is still being banked, and it joins this page the moment it lands.',
},
/* — Track 8 · BANKED 163FR-390, alternate take (V1) · ft. Silas Reed — */
{
 catalog: '163FR-390',
 title: 'Thou Art Mine ft. Silas Reed',
 artistName: 'Micah Sterling',
 kind: 'Album · "Closer Than the Silence — The Remix" · Track 8',
 art: 'assets/img/label/micah-sterling.webp',
 state: 'playable',
 src: 'assets/audio/thou-art-mine-163FR-390-v1.mp3',
 note: 'The deepest performance, the other take — I have redeemed thee, I have called thee by thy name; thou art mine (Isaiah 43:1). Silas Reed answers the final chorus.',
},
/* — Track 9 · BANKED 163FR-391, alternate take (V1) — */
{
 catalog: '163FR-391',
 title: 'Still With Thee',
 artistName: 'Micah Sterling',
 kind: 'Album · "Closer Than the Silence — The Remix" · Track 9',
 art: 'assets/img/label/micah-sterling.webp',
 state: 'playable',
 src: 'assets/audio/still-with-thee-163FR-391-v1.mp3',
 note: 'The Psalm 139 bookend, the other take — when I awake, I am still with thee (Psalm 139:18).',
},
/* — Track 10 · BANKED 163FR-392, alternate take (V1) · ft. Althea Simmons — */
{
 catalog: '163FR-392',
 title: 'Rest in His Love ft. Althea Simmons',
 artistName: 'Micah Sterling',
 kind: 'Album · "Closer Than the Silence — The Remix" · Track 10',
 art: 'assets/img/label/micah-sterling.webp',
 state: 'playable',
 src: 'assets/audio/rest-in-his-love-163FR-392-v1.mp3',
 note: 'The quiet close, the other take — he will rest in his love, he will joy over thee with singing (Zephaniah 3:17). Althea Simmons sings the third verse hushed and close.',
},
/* CIELO ABIERTO — the ORIGINAL album (Alondra Solana), her debut. TWO-ALBUM MODEL: MAIN takes only (V2); alternates ride the companion remix album under their own kind prefix. All-Spanish gospel pop (Casa Dorada chair); the two rap verses are the packets' own design — Track 5's guest verse in English (Jabari Sarpong), Track 6's entirely in Spanish (Rafael Cabrera). The album is COMPLETE: all ten tracks banked 2026-12-18 (main takes, V2 — Take 2 = main on all) and are wired below, carrying their assigned catalogs (163FR-395 · 163FR-600 · 163FR-601 · 163FR-602 · 163FR-603 · 163FR-604 · 163FR-605 · 163FR-606 · 163FR-607 · 163FR-608 — Faith Music freight, 2026-12-18). Sheet: albums/alondra-solana/FIRING-PACKET-CIELO-ABIERTO.md. */
/* — Track 1 · BANKED 163FR-395, main take (V2) — */
{
 catalog: '163FR-395',
 title: 'Cielo Abierto',
 artistName: 'Alondra Solana',
 kind: 'Album \u00b7 "Cielo Abierto" \u00b7 Track 1',
 art: 'assets/img/label/alondra-solana.webp',
 state: 'playable',
 src: 'assets/audio/cielo-abierto-163FR-395-v2.mp3',
 note: 'Her placed debut and the title track \u2014 a full-pop opener: the heavens opened over the exile, and the King descended (Ezekiel 1:1).',
},
/* — Track 2 · BANKED 163FR-600, main take (V2) — */
{
 catalog: '163FR-600',
 title: 'Gloria a Tu Nombre',
 artistName: 'Alondra Solana',
 kind: 'Album \u00b7 "Cielo Abierto" \u00b7 Track 2',
 art: 'assets/img/label/alondra-solana.webp',
 state: 'playable',
 src: 'assets/audio/gloria-a-tu-nombre-163FR-600-v2.mp3',
 note: 'Bright, infectious Latin pop praise \u2014 not unto us, but unto His name give glory (Psalm 115:1).',
},
/* — Track 3 · BANKED 163FR-601, main take (V2) — */
{
 catalog: '163FR-601',
 title: 'Grande Es Tu Fidelidad',
 artistName: 'Alondra Solana',
 kind: 'Album \u00b7 "Cielo Abierto" \u00b7 Track 3',
 art: 'assets/img/label/alondra-solana.webp',
 state: 'playable',
 src: 'assets/audio/grande-es-tu-fidelidad-163FR-601-v2.mp3',
 note: 'Her vocal showcase \u2014 a piano and orchestral power ballad of pure tone and big highs: His mercies never fail, new every morning (Lamentations 3:22–23).',
},
/* — Track 4 · BANKED 163FR-602, main take (V2) — */
{
 catalog: '163FR-602',
 title: 'Cantaré Mientras Viva',
 artistName: 'Alondra Solana',
 kind: 'Album \u00b7 "Cielo Abierto" \u00b7 Track 4',
 art: 'assets/img/label/alondra-solana.webp',
 state: 'playable',
 src: 'assets/audio/cantare-mientras-viva-163FR-602-v2.mp3',
 note: 'Joyful rhythmic summer-pop \u2014 I will sing unto the LORD as long as I live (Psalm 104:33).',
},
/* — Track 5 · BANKED 163FR-603, main take (V2) — */
{
 catalog: '163FR-603',
 title: 'Sin Miedo ft. Jabari Sarpong',
 artistName: 'Alondra Solana',
 kind: 'Album \u00b7 "Cielo Abierto" \u00b7 Track 5',
 art: 'assets/img/label/alondra-solana.webp',
 state: 'playable',
 src: 'assets/audio/sin-miedo-163FR-603-v2.mp3',
 note: 'The American rapper slot \u2014 Jabari Sarpong\'s hard English verse inside her Spanish hook: power, and love, and a sound mind (2 Timothy 1:7).',
},
/* — Track 6 · BANKED 163FR-604, main take (V2) — */
{
 catalog: '163FR-604',
 title: 'Arde en Mí ft. Rafael Cabrera',
 artistName: 'Alondra Solana',
 kind: 'Album \u00b7 "Cielo Abierto" \u00b7 Track 6',
 art: 'assets/img/label/alondra-solana.webp',
 state: 'playable',
 src: 'assets/audio/arde-en-mi-163FR-604-v2.mp3',
 note: 'The Spanish rapper slot \u2014 Rafael Cabrera\'s verse entirely in Spanish, native and fast: the heart burning on the road while He opened the Scriptures (Luke 24:32).',
},
/* — Track 7 · BANKED 163FR-605, main take (V2) — */
{
 catalog: '163FR-605',
 title: 'Mi Amado ft. Marisol Vega',
 artistName: 'Alondra Solana',
 kind: 'Album \u00b7 "Cielo Abierto" \u00b7 Track 7',
 art: 'assets/img/label/alondra-solana.webp',
 state: 'playable',
 src: 'assets/audio/mi-amado-163FR-605-v2.mp3',
 note: 'The duet ballad \u2014 Marisol Vega\'s warm alto grounded against Alondra\'s soaring lead: my beloved is mine, and I am his (Song of Solomon 2:16).',
},
/* — Track 8 · BANKED 163FR-606, main take (V2) — */
{
 catalog: '163FR-606',
 title: 'Digno ft. Valentina Rojas',
 artistName: 'Alondra Solana',
 kind: 'Album \u00b7 "Cielo Abierto" \u00b7 Track 8',
 art: 'assets/img/label/alondra-solana.webp',
 state: 'playable',
 src: 'assets/audio/digno-163FR-606-v2.mp3',
 note: 'The worship anthem and the vocal summit \u2014 Valentina Rojas joins at the highest highs on the record: Worthy is the Lamb (Revelation 5:12).',
},
/* — Track 9 · BANKED 163FR-607, main take (V2) — */
{
 catalog: '163FR-607',
 title: 'Ríos de Agua Viva ft. Camila Serrano',
 artistName: 'Alondra Solana',
 kind: 'Album \u00b7 "Cielo Abierto" \u00b7 Track 9',
 art: 'assets/img/label/alondra-solana.webp',
 state: 'playable',
 src: 'assets/audio/rios-de-agua-viva-163FR-607-v2.mp3',
 note: 'Flowing gospel-pop \u2014 Camila Serrano joins: out of his belly shall flow rivers of living water (John 7:38).',
},
/* — Track 10 · BANKED 163FR-608, main take (V2) — */
{
 catalog: '163FR-608',
 title: 'Amén',
 artistName: 'Alondra Solana',
 kind: 'Album \u00b7 "Cielo Abierto" \u00b7 Track 10',
 art: 'assets/img/label/alondra-solana.webp',
 state: 'playable',
 src: 'assets/audio/amen-163FR-608-v2.mp3',
 note: 'The closer \u2014 entirely Alondra, her own layered voice resolving the whole record: Even so, come, Lord Jesus (Revelation 22:20).',
},
/* CIELO ABIERTO — THE REMIX — the companion album (Alondra Solana): the same ten songs, same order, each remix its own dedicated create under the Dec 17 Remix-Open Rule (Xavi's open baked in), under its own kind prefix. Rows carry the songs' plain titles including their ft. credits; no "(Remix)" row suffixes. The album is COMPLETE: all ten songs are banked here — their dedicated remix generations, banked 2026-12-18 (Faith Music freight), Take 2 the remix keeper on all ten, carrying their pair-carried catalogs (163FR-395 · 163FR-600 · 163FR-601 · 163FR-602 · 163FR-603 · 163FR-604 · 163FR-605 · 163FR-606 · 163FR-607 · 163FR-608). */
/* — Track 1 · BANKED 163FR-395, remix keeper (Take 2) — */
{
 catalog: '163FR-395',
 title: 'Cielo Abierto',
 artistName: 'Alondra Solana',
 kind: 'Album \u00b7 "Cielo Abierto \u2014 The Remix" \u00b7 Track 1',
 art: 'assets/img/label/alondra-solana.webp',
 state: 'playable',
 src: 'assets/audio/cielo-abierto-remix-163FR-395-v2.mp3',
 note: 'Her placed debut and the title track \u2014 a full-pop opener: the heavens opened over the exile, and the King descended (Ezekiel 1:1), in its other take.',
},
/* — Track 2 · BANKED 163FR-600, remix keeper (Take 2) — */
{
 catalog: '163FR-600',
 title: 'Gloria a Tu Nombre',
 artistName: 'Alondra Solana',
 kind: 'Album \u00b7 "Cielo Abierto \u2014 The Remix" \u00b7 Track 2',
 art: 'assets/img/label/alondra-solana.webp',
 state: 'playable',
 src: 'assets/audio/gloria-a-tu-nombre-remix-163FR-600-v2.mp3',
 note: 'Bright, infectious Latin pop praise \u2014 not unto us, but unto His name give glory (Psalm 115:1), in its other take.',
},
/* — Track 3 · BANKED 163FR-601, remix keeper (Take 2) — */
{
 catalog: '163FR-601',
 title: 'Grande Es Tu Fidelidad',
 artistName: 'Alondra Solana',
 kind: 'Album \u00b7 "Cielo Abierto \u2014 The Remix" \u00b7 Track 3',
 art: 'assets/img/label/alondra-solana.webp',
 state: 'playable',
 src: 'assets/audio/grande-es-tu-fidelidad-remix-163FR-601-v2.mp3',
 note: 'Her vocal showcase \u2014 a piano and orchestral power ballad of pure tone and big highs: His mercies never fail, new every morning (Lamentations 3:22–23), in its other take.',
},
/* — Track 4 · BANKED 163FR-602, remix keeper (Take 2) — */
{
 catalog: '163FR-602',
 title: 'Cantaré Mientras Viva',
 artistName: 'Alondra Solana',
 kind: 'Album \u00b7 "Cielo Abierto \u2014 The Remix" \u00b7 Track 4',
 art: 'assets/img/label/alondra-solana.webp',
 state: 'playable',
 src: 'assets/audio/cantare-mientras-viva-remix-163FR-602-v2.mp3',
 note: 'Joyful rhythmic summer-pop \u2014 I will sing unto the LORD as long as I live (Psalm 104:33), in its other take.',
},
/* — Track 5 · BANKED 163FR-603, remix keeper (Take 2) — */
{
 catalog: '163FR-603',
 title: 'Sin Miedo ft. Jabari Sarpong',
 artistName: 'Alondra Solana',
 kind: 'Album \u00b7 "Cielo Abierto \u2014 The Remix" \u00b7 Track 5',
 art: 'assets/img/label/alondra-solana.webp',
 state: 'playable',
 src: 'assets/audio/sin-miedo-remix-163FR-603-v2.mp3',
 note: 'The American rapper slot \u2014 Jabari Sarpong\'s hard English verse inside her Spanish hook: power, and love, and a sound mind (2 Timothy 1:7), in its other take.',
},
/* — Track 6 · BANKED 163FR-604, remix keeper (Take 2) — */
{
 catalog: '163FR-604',
 title: 'Arde en Mí ft. Rafael Cabrera',
 artistName: 'Alondra Solana',
 kind: 'Album \u00b7 "Cielo Abierto \u2014 The Remix" \u00b7 Track 6',
 art: 'assets/img/label/alondra-solana.webp',
 state: 'playable',
 src: 'assets/audio/arde-en-mi-remix-163FR-604-v2.mp3',
 note: 'The Spanish rapper slot \u2014 Rafael Cabrera\'s verse entirely in Spanish, native and fast: the heart burning on the road while He opened the Scriptures (Luke 24:32), in its other take.',
},
/* — Track 7 · BANKED 163FR-605, remix keeper (Take 2) — */
{
 catalog: '163FR-605',
 title: 'Mi Amado ft. Marisol Vega',
 artistName: 'Alondra Solana',
 kind: 'Album \u00b7 "Cielo Abierto \u2014 The Remix" \u00b7 Track 7',
 art: 'assets/img/label/alondra-solana.webp',
 state: 'playable',
 src: 'assets/audio/mi-amado-remix-163FR-605-v2.mp3',
 note: 'The duet ballad \u2014 Marisol Vega\'s warm alto grounded against Alondra\'s soaring lead: my beloved is mine, and I am his (Song of Solomon 2:16), in its other take.',
},
/* — Track 8 · BANKED 163FR-606, remix keeper (Take 2) — */
{
 catalog: '163FR-606',
 title: 'Digno ft. Valentina Rojas',
 artistName: 'Alondra Solana',
 kind: 'Album \u00b7 "Cielo Abierto \u2014 The Remix" \u00b7 Track 8',
 art: 'assets/img/label/alondra-solana.webp',
 state: 'playable',
 src: 'assets/audio/digno-remix-163FR-606-v2.mp3',
 note: 'The worship anthem and the vocal summit \u2014 Valentina Rojas joins at the highest highs on the record: Worthy is the Lamb (Revelation 5:12), in its other take.',
},
/* — Track 9 · BANKED 163FR-607, remix keeper (Take 2) — */
{
 catalog: '163FR-607',
 title: 'Ríos de Agua Viva ft. Camila Serrano',
 artistName: 'Alondra Solana',
 kind: 'Album \u00b7 "Cielo Abierto \u2014 The Remix" \u00b7 Track 9',
 art: 'assets/img/label/alondra-solana.webp',
 state: 'playable',
 src: 'assets/audio/rios-de-agua-viva-remix-163FR-607-v2.mp3',
 note: 'Flowing gospel-pop \u2014 Camila Serrano joins: out of his belly shall flow rivers of living water (John 7:38), in its other take.',
},
/* — Track 10 · BANKED 163FR-608, remix keeper (Take 2) — */
{
 catalog: '163FR-608',
 title: 'Amén',
 artistName: 'Alondra Solana',
 kind: 'Album \u00b7 "Cielo Abierto \u2014 The Remix" \u00b7 Track 10',
 art: 'assets/img/label/alondra-solana.webp',
 state: 'playable',
 src: 'assets/audio/amen-remix-163FR-608-v2.mp3',
 note: 'The closer \u2014 entirely Alondra, her own layered voice resolving the whole record: Even so, come, Lord Jesus (Revelation 22:20), in its other take.',
},
/* EIGHTY YEARS AT THE TABLE — the ORIGINAL album (June Abernathy). TWO-ALBUM MODEL: this album carries the designated MAIN takes only (V2 = album/main); the V1 alternates ride the companion remix album under their own kind prefix, so the two tracklists derive separately and never mix. PURE-COUNTRY LAW (founder ruling 2026-12-17): no rap anywhere on this record, by any voice, including the guests — every guest SINGS. The album is COMPLETE: all ten songs are banked — the nine new mains fired 2026-12-18 (Take 2 = main on all) and Track 2 (163FR-194, her placed debut, live as her single since 2026-12-15) referenced from its live file. The nine new tracks carry the 163FR-2340–2348 block, registry-entered 2026-12-18; Track 2 keeps 163FR-194. Sheet: albums/june-abernathy/FIRING-PACKET-EIGHTY-YEARS-AT-THE-TABLE.md. */
/* — Track 1 · BANKED 163FR-2340, main take (V2) — */
{
 catalog: '163FR-2340',
 title: 'Eighty Years at the Table',
 artistName: 'June Abernathy',
 kind: 'Album \u00b7 "Eighty Years at the Table" \u00b7 Track 1',
 art: 'assets/img/label/june-abernathy.webp',
 state: 'playable',
 src: 'assets/audio/eighty-years-at-the-table-163FR-2340-v2.mp3',
 note: 'The opener \u2014 the table is set and the charge is laid on the teller herself first: what her eyes have seen must not depart from her heart (Deuteronomy 4:9). The album version \u2014 the main take; its other take carries the companion remix album.',
},
/* — Track 2 · BANKED 163FR-194, main take — the placed debut, already live as her single — */
{
 catalog: '163FR-194',
 title: 'Tell the Children',
 artistName: 'June Abernathy',
 kind: 'Album \u00b7 "Eighty Years at the Table" \u00b7 Track 2',
 art: 'assets/img/label/june-abernathy.webp',
 state: 'playable',
 src: 'assets/audio/wave-d/tell-the-children-163FR-194.mp3',
 video: PREMIERE_VIDEO_JUNE_194,
 note: 'Her designed debut, placed inside the album \u2014 the hook issues the charge, one spoken testimony verse serves the stories plain, and family voices join the final hook (Psalm 78:4).',
},
/* — Track 3 · BANKED 163FR-2341, main take (V2) — */
{
 catalog: '163FR-2341',
 title: 'Multitude of Years ft. Lorene Calloway',
 artistName: 'June Abernathy',
 kind: 'Album \u00b7 "Eighty Years at the Table" \u00b7 Track 3',
 art: 'assets/img/label/june-abernathy.webp',
 state: 'playable',
 src: 'assets/audio/multitude-of-years-163FR-2341-v2.mp3',
 note: 'Two grandmothers at one table \u2014 Lorene Calloway trades storyteller verses with June, her dulcimer answering June\'s fiddle (Job 32:7). The album version \u2014 the main take; its other take carries the companion remix album.',
},
/* — Track 4 · BANKED 163FR-2342, main take (V2) — */
{
 catalog: '163FR-2342',
 title: 'The Field That Wouldn\'t Rain',
 artistName: 'June Abernathy',
 kind: 'Album \u00b7 "Eighty Years at the Table" \u00b7 Track 4',
 art: 'assets/img/label/june-abernathy.webp',
 state: 'playable',
 src: 'assets/audio/the-field-that-wouldnt-rain-163FR-2342-v2.mp3',
 note: 'The plainest story on the record \u2014 a granddaddy praying over a dry field, and heaven answering in its own good time (James 5:18). The album version \u2014 the main take; its other take carries the companion remix album.',
},
/* — Track 5 · BANKED 163FR-2343, main take (V2) — */
{
 catalog: '163FR-2343',
 title: 'The Night Shineth as the Day ft. Garrett Mercer',
 artistName: 'June Abernathy',
 kind: 'Album \u00b7 "Eighty Years at the Table" \u00b7 Track 5',
 art: 'assets/img/label/june-abernathy.webp',
 state: 'playable',
 src: 'assets/audio/the-night-shineth-as-the-day-163FR-2343-v2.mp3',
 note: 'The valley track \u2014 Garrett Mercer\'s pedal steel leads and cries; two people who walked the dark reporting it never hid them from Him (Psalm 139:12). The album version \u2014 the main take; its other take carries the companion remix album.',
},
/* — Track 6 · BANKED 163FR-2344, main take (V2) — */
{
 catalog: '163FR-2344',
 title: 'The Little Hills Rejoice ft. Wyatt Pruitt',
 artistName: 'June Abernathy',
 kind: 'Album \u00b7 "Eighty Years at the Table" \u00b7 Track 6',
 art: 'assets/img/label/june-abernathy.webp',
 state: 'playable',
 src: 'assets/audio/the-little-hills-rejoice-163FR-2344.mp3',
 note: 'The lift \u2014 Wyatt Pruitt sings in the high lonesome gear while his five-string rolls under the band; his recitation gear stays parked for this record (Psalm 65:12). The album version \u2014 the main take; its other take carries the companion remix album.',
},
/* — Track 7 · BANKED 163FR-2345, main take (V2) — */
{
 catalog: '163FR-2345',
 title: 'Loved the Habitation ft. Ida Pennington',
 artistName: 'June Abernathy',
 kind: 'Album \u00b7 "Eighty Years at the Table" \u00b7 Track 7',
 art: 'assets/img/label/june-abernathy.webp',
 state: 'playable',
 src: 'assets/audio/loved-the-habitation-163FR-2345.mp3',
 note: 'The little church at the head of the holler \u2014 Ida Pennington\'s clawhammer banjo leads, fifty years of playing in that little room (Psalm 26:8). The album version \u2014 the main take; its other take carries the companion remix album.',
},
/* — Track 8 · BANKED 163FR-2346, main take (V2) — */
{
 catalog: '163FR-2346',
 title: 'Born for Adversity ft. Beau & Daisy Larkin',
 artistName: 'June Abernathy',
 kind: 'Album \u00b7 "Eighty Years at the Table" \u00b7 Track 8',
 art: 'assets/img/label/june-abernathy.webp',
 state: 'playable',
 src: 'assets/audio/born-for-adversity-163FR-2346.mp3',
 note: 'The family track \u2014 Beau & Daisy Larkin\'s blood harmony braids with June\'s alto on the final hook (Proverbs 17:17). The album version \u2014 the main take; its other take carries the companion remix album.',
},
/* — Track 9 · BANKED 163FR-2347, main take (V2) — */
{
 catalog: '163FR-2347',
 title: 'Unto Children\'s Children',
 artistName: 'June Abernathy',
 kind: 'Album \u00b7 "Eighty Years at the Table" \u00b7 Track 9',
 art: 'assets/img/label/june-abernathy.webp',
 state: 'playable',
 src: 'assets/audio/unto-childrens-children-163FR-2347.mp3',
 note: 'The handing-down stated as doctrine \u2014 His mercy landing on the grandchildren by name (Psalm 103:17). The quietest singing on the record. The album version \u2014 the main take; its other take carries the companion remix album.',
},
/* — Track 10 · BANKED 163FR-2348, main take (V2) — */
{
 catalog: '163FR-2348',
 title: 'Written in Heaven',
 artistName: 'June Abernathy',
 kind: 'Album \u00b7 "Eighty Years at the Table" \u00b7 Track 10',
 art: 'assets/img/label/june-abernathy.webp',
 state: 'playable',
 src: 'assets/audio/written-in-heaven-163FR-2348.mp3',
 note: 'The closer \u2014 the telling is done and the teller\'s joy is the Book: her name is written (Luke 10:20). Family voices join the final hook. The album version \u2014 the main take; its other take carries the companion remix album.',
},
/* EIGHTY YEARS AT THE TABLE — THE REMIX — the companion album (June Abernathy): the ALTERNATE takes only (V1 = remix), same ten songs, same order, under its own kind prefix. Rows carry the songs' plain titles including their ft. credits — the album itself is the remix; no "(Remix)" row suffixes. The album is COMPLETE: all 10 songs are banked here — tracks 6, 7, 8, 9, 10 on 2026-12-18 and tracks 1, 2, 3, 4, 5 on 2026-12-18 (Faith Music freight) — their own remix generations, Take 2 the remix keeper on all ten. June's pair stands complete with the Original: 20 of 20. */
/* — Track 1 · BANKED 163FR-2340, remix keeper (Take 2) — */
{
 catalog: '163FR-2340',
 title: 'Eighty Years at the Table',
 artistName: 'June Abernathy',
 kind: 'Album \u00b7 "Eighty Years at the Table \u2014 The Remix" \u00b7 Track 1',
 art: 'assets/img/label/june-abernathy.webp',
 state: 'playable',
 src: 'assets/audio/eighty-years-at-the-table-remix-163FR-2340-v2.mp3',
 note: 'The opener \u2014 the table is set and the charge is laid on the teller herself first: what her eyes have seen must not depart from her heart (Deuteronomy 4:9), in its other take.',
},
/* — Track 2 · BANKED 163FR-194, remix keeper (Take 2) — */
{
 catalog: '163FR-194',
 title: 'Tell the Children',
 artistName: 'June Abernathy',
 kind: 'Album \u00b7 "Eighty Years at the Table \u2014 The Remix" \u00b7 Track 2',
 art: 'assets/img/label/june-abernathy.webp',
 state: 'playable',
 src: 'assets/audio/tell-the-children-remix-163FR-194-v2.mp3',
 note: 'Her designed debut, placed inside the album \u2014 the hook issues the charge, one spoken testimony verse serves the stories plain, and family voices join the final hook (Psalm 78:4), in its other take.',
},
/* — Track 3 · BANKED 163FR-2341, remix keeper (Take 2) — */
{
 catalog: '163FR-2341',
 title: 'Multitude of Years ft. Lorene Calloway',
 artistName: 'June Abernathy',
 kind: 'Album \u00b7 "Eighty Years at the Table \u2014 The Remix" \u00b7 Track 3',
 art: 'assets/img/label/june-abernathy.webp',
 state: 'playable',
 src: 'assets/audio/multitude-of-years-remix-163FR-2341-v2.mp3',
 note: 'Two grandmothers at one table \u2014 Lorene Calloway trades storyteller verses with June, her dulcimer answering June\'s fiddle (Job 32:7), in its other take.',
},
/* — Track 4 · BANKED 163FR-2342, remix keeper (Take 2) — */
{
 catalog: '163FR-2342',
 title: 'The Field That Wouldn\'t Rain',
 artistName: 'June Abernathy',
 kind: 'Album \u00b7 "Eighty Years at the Table \u2014 The Remix" \u00b7 Track 4',
 art: 'assets/img/label/june-abernathy.webp',
 state: 'playable',
 src: 'assets/audio/the-field-that-wouldnt-rain-remix-163FR-2342-v2.mp3',
 note: 'The plainest story on the record \u2014 a granddaddy praying over a dry field, and heaven answering in its own good time (James 5:18), in its other take.',
},
/* — Track 5 · BANKED 163FR-2343, remix keeper (Take 2) — */
{
 catalog: '163FR-2343',
 title: 'The Night Shineth as the Day ft. Garrett Mercer',
 artistName: 'June Abernathy',
 kind: 'Album \u00b7 "Eighty Years at the Table \u2014 The Remix" \u00b7 Track 5',
 art: 'assets/img/label/june-abernathy.webp',
 state: 'playable',
 src: 'assets/audio/the-night-shineth-as-the-day-remix-163FR-2343-v2.mp3',
 note: 'The valley track \u2014 Garrett Mercer\'s pedal steel leads and cries; two people who walked the dark reporting it never hid them from Him (Psalm 139:12), in its other take.',
},
/* — Track 6 · BANKED 163FR-2344, remix keeper (Take 2) — */
{
 catalog: '163FR-2344',
 title: 'The Little Hills Rejoice ft. Wyatt Pruitt',
 artistName: 'June Abernathy',
 kind: 'Album \u00b7 "Eighty Years at the Table \u2014 The Remix" \u00b7 Track 6',
 art: 'assets/img/label/june-abernathy.webp',
 state: 'playable',
 src: 'assets/audio/the-little-hills-rejoice-remix-163FR-2344-v2.mp3',
 note: 'The lift \u2014 Wyatt Pruitt sings in the high lonesome gear while his five-string rolls under the band; his recitation gear stays parked for this record (Psalm 65:12), in its other take.',
},
/* — Track 7 · BANKED 163FR-2345, remix keeper (Take 2) — */
{
 catalog: '163FR-2345',
 title: 'Loved the Habitation ft. Ida Pennington',
 artistName: 'June Abernathy',
 kind: 'Album \u00b7 "Eighty Years at the Table \u2014 The Remix" \u00b7 Track 7',
 art: 'assets/img/label/june-abernathy.webp',
 state: 'playable',
 src: 'assets/audio/loved-the-habitation-remix-163FR-2345-v2.mp3',
 note: 'The little church at the head of the holler \u2014 Ida Pennington\'s clawhammer banjo leads, fifty years of playing in that little room (Psalm 26:8), in its other take.',
},
/* — Track 8 · BANKED 163FR-2346, remix keeper (Take 2) — */
{
 catalog: '163FR-2346',
 title: 'Born for Adversity ft. Beau & Daisy Larkin',
 artistName: 'June Abernathy',
 kind: 'Album \u00b7 "Eighty Years at the Table \u2014 The Remix" \u00b7 Track 8',
 art: 'assets/img/label/june-abernathy.webp',
 state: 'playable',
 src: 'assets/audio/born-for-adversity-remix-163FR-2346-v2.mp3',
 note: 'The family track \u2014 Beau & Daisy Larkin\'s blood harmony braids with June\'s alto on the final hook (Proverbs 17:17), in its other take.',
},
/* — Track 9 · BANKED 163FR-2347, remix keeper (Take 2) — */
{
 catalog: '163FR-2347',
 title: 'Unto Children\'s Children',
 artistName: 'June Abernathy',
 kind: 'Album \u00b7 "Eighty Years at the Table \u2014 The Remix" \u00b7 Track 9',
 art: 'assets/img/label/june-abernathy.webp',
 state: 'playable',
 src: 'assets/audio/unto-childrens-children-remix-163FR-2347-v2.mp3',
 note: 'The handing-down stated as doctrine \u2014 His mercy landing on the grandchildren by name (Psalm 103:17). The quietest singing on the record, in its other take.',
},
/* — Track 10 · BANKED 163FR-2348, remix keeper (Take 2) — */
{
 catalog: '163FR-2348',
 title: 'Written in Heaven',
 artistName: 'June Abernathy',
 kind: 'Album \u00b7 "Eighty Years at the Table \u2014 The Remix" \u00b7 Track 10',
 art: 'assets/img/label/june-abernathy.webp',
 state: 'playable',
 src: 'assets/audio/written-in-heaven-remix-163FR-2348-v2.mp3',
 note: 'The closer \u2014 the telling is done and the teller\'s joy is the Book: her name is written (Luke 10:20). Family voices join the final hook, in its other take.',
},
/* RITA & KEVIN — A DEDICATION (16:3 Faith Records), inserted as one block at the TRUE END of RELEASES, in album order. FOUNDER-DIRECTED FORM (ai-artist-work/albums/dedication-rita-kevin/FIRING-PACKET-RITA-KEVIN.md, 2026-12-17): a 2-song dedication release — NOT an album pair, no remix side. Each song carries its designated MAIN take only (Take 2 — version law: V2 = main; Faith Music designation on the 2026-12-18 banking); the V1 alternates stay in the house bank (ai-artist-work/audio/rita-163FR-393-v1.mp3 and kevin-163FR-394-v1.mp3), unwired. "Rita" (163FR-393) is Miriam Shiloh for his mom (Proverbs 31:28); "Kevin" (163FR-394) is Silas Reed for his dad (Proverbs 4:1) — both off the Mother Hattie chair. The INTRO slot rides the album entry's pendingBookends (the Of The Heavens pattern): Jeremy's own recorded voice, still to come — when it banks, the slot takes src + duration in place and joins the head of the queue. */
{
 catalog: '163FR-393',
 title: 'Rita',
 artistName: 'Miriam Shiloh',
 kind: 'Album \u00b7 "Rita & Kevin" \u00b7 Track 1',
 art: 'assets/img/label/miriam-shiloh.webp',
 state: 'playable',
 src: 'assets/audio/rita-163FR-393-v2.mp3',
 note: 'For his mom \u2014 \u201cHer children arise up, and call her blessed\u201d (Proverbs 31:28). Miriam Shiloh carries a son\u2019s thank-you off the Mother Hattie chair \u2014 parlor piano, soft organ, and every prayer she prayed in the night, answered out loud.',
},
{
 catalog: '163FR-394',
 title: 'Kevin',
 artistName: 'Silas Reed',
 kind: 'Album \u00b7 "Rita & Kevin" \u00b7 Track 2',
 art: 'assets/img/label/silas-reed.webp',
 state: 'playable',
 src: 'assets/audio/kevin-163FR-394-v2.mp3',
 note: 'For his dad \u2014 \u201cHear, ye children, the instruction of a father\u201d (Proverbs 4:1). Silas Reed sings the lectures back as what they always were: love in a strong man\u2019s voice.',
},
/* MORE OF YOU — the ORIGINAL album (Miriam Shiloh), her debut album, inserted as one block at the TRUE END of RELEASES, in album order. TWO-ALBUM MODEL: this album carries the designated MAIN takes only (V2 = album/main); the V1 alternates ride the companion album "More of You — The Remix" under their own kind prefix, so the two tracklists derive separately and never mix. Chair: Mother Hattie (locked — the dedication chair; she produced Miriam’s "Rita"). Title + tracklist per the ChatGPT amended verdict (2026-12-18): the album is MORE OF YOU — "He Must Increase" stays Track 1’s subtitle. LAUNCH (founder order 2026-12-18; exactly 5 guest appearances by law, credited IN THE TITLE: Track 3 ft. Amara Grace · Track 6 ft. Levi Hart · Track 7 ft. Gideon Vale · Track 8 ft. June Abernathy · Track 10 ft. Of The Heavens): THREE tracks ride banked masters already live on the site — Track 1 (163FR-002, her placed debut single), Track 3 ("Where Two Agree," her duet with Amara Grace from The One; no catalog of its own, the row references its served file) and Track 5 (163FR-025, "Always You," her SOLO master from The One — attribution verified 2026-12-18: the served file is md5-identical to her banked V2 pick; Silas Reed’s solo version of the shared number belongs to his album, not this one). The seven new songs carry the flagship-reserve block by slot (music seat, 2026-12-18): T2 610 · T4 611 · T6 612 · T7 613 · T8 614 · T9 615 · T10 616. "Miriam’s Song" 163FR-360 is NOT on this album and is NOT wired anywhere in it — that recording is Of The Heavens’ (Sing, O Heavens, feat. Micah Sterling; 163FR-360 is that album’s block), verified 2026-12-18. The album is COMPLETE: the seven new songs banked 2026-12-18 (main takes, V2 — Take 2 = main on all) and are wired below alongside the three placed masters, carrying the flagship-reserve block by slot (T2 610 · T4 611 · T6 612 · T7 613 · T8 614 · T9 615 · T10 616 — Faith Music freight, 2026-12-18). */
/* — Track 1 · PLACED 163FR-002, banked master — her debut single, live on the site — */
{
 catalog: '163FR-002',
 title: 'More of You (He Must Increase)',
 artistName: 'Miriam Shiloh',
 kind: 'Album \u00b7 "More of You" \u00b7 Track 1',
 art: 'assets/img/label/miriam-shiloh.webp',
 state: 'playable',
 src: 'assets/audio/more-of-you-163FR-002.mp3',
 note: 'Her placed debut and the thesis of the whole record — “He must increase, but I must decrease” (John 3:30). The song that named this album, opening it.',
},
/* — Track 2 · BANKED 163FR-610, main take (V2) — */
{
 catalog: '163FR-610',
 title: 'Yet Not I',
 artistName: 'Miriam Shiloh',
 kind: 'Album \u00b7 "More of You" \u00b7 Track 2',
 art: 'assets/img/label/miriam-shiloh.webp',
 state: 'playable',
 src: 'assets/audio/yet-not-i-163FR-610-v2.mp3',
 note: 'Galatians 2:20 — “yet not I, but Christ liveth in me”: the exchanged life, sung in the first person.',
},
/* — Track 3 · PLACED — her The One duet master, live on the site (no catalog of its own; the row references its served file) — */
{
 catalog: null,
 title: 'Where Two Agree ft. Amara Grace',
 artistName: 'Miriam Shiloh',
 kind: 'Album \u00b7 "More of You" \u00b7 Track 3',
 art: 'assets/img/label/miriam-shiloh.webp',
 state: 'playable',
 src: 'assets/audio/where-two-agree-miriam-amara.mp3',
 note: 'Matthew 18:20 — where two agree, He is in the midst. First heard on The One; on her own record it comes home.',
},
/* — Track 4 · BANKED 163FR-611, main take (V2) — */
{
 catalog: '163FR-611',
 title: 'We Are the Clay',
 artistName: 'Miriam Shiloh',
 kind: 'Album \u00b7 "More of You" \u00b7 Track 4',
 art: 'assets/img/label/miriam-shiloh.webp',
 state: 'playable',
 src: 'assets/audio/we-are-the-clay-163FR-611-v2.mp3',
 note: 'Isaiah 64:8 — “we are the clay, and thou our potter”: surrender in the Potter’s hands.',
},
/* — Track 5 · PLACED 163FR-025, banked SOLO master — her The One devotion, live on the site — */
{
 catalog: '163FR-025',
 title: 'Always You',
 artistName: 'Miriam Shiloh',
 kind: 'Album \u00b7 "More of You" \u00b7 Track 5',
 art: 'assets/img/label/miriam-shiloh.webp',
 state: 'playable',
 src: 'assets/audio/always-you-miriam-solo.mp3',
 note: 'Her solo devotion from The One — a love song to the Lord, and only to Him — at home at the heart of her own record.',
},
/* — Track 6 · BANKED 163FR-612, main take (V2) — */
{
 catalog: '163FR-612',
 title: 'Be Still ft. Levi Hart',
 artistName: 'Miriam Shiloh',
 kind: 'Album \u00b7 "More of You" \u00b7 Track 6',
 art: 'assets/img/label/miriam-shiloh.webp',
 state: 'playable',
 src: 'assets/audio/be-still-163FR-612-v2.mp3',
 note: 'Psalm 46:10 — “Be still, and know that I am God.” Levi Hart at the piano beneath her.',
},
/* — Track 7 · BANKED 163FR-613, main take (V2) — */
{
 catalog: '163FR-613',
 title: 'Lay Down the Bow ft. Gideon Vale',
 artistName: 'Miriam Shiloh',
 kind: 'Album \u00b7 "More of You" \u00b7 Track 7',
 art: 'assets/img/label/miriam-shiloh.webp',
 state: 'playable',
 src: 'assets/audio/lay-down-the-bow-163FR-613-v2.mp3',
 note: 'The war strings at rest — Gideon Vale lays the bow of his own record down at this altar.',
},
/* — Track 8 · BANKED 163FR-614, main take (V2) — */
{
 catalog: '163FR-614',
 title: 'At the Table, At the Altar ft. June Abernathy',
 artistName: 'Miriam Shiloh',
 kind: 'Album \u00b7 "More of You" \u00b7 Track 8',
 art: 'assets/img/label/miriam-shiloh.webp',
 state: 'playable',
 src: 'assets/audio/at-the-table-at-the-altar-163FR-614-v2.mp3',
 note: 'Two generations, one altar — June Abernathy, eighty years at her table, sings beside her.',
},
/* — Track 9 · BANKED 163FR-615, main take (V2) — */
{
 catalog: '163FR-615',
 title: 'Thou Wilt Not Despise',
 artistName: 'Miriam Shiloh',
 kind: 'Album \u00b7 "More of You" \u00b7 Track 9',
 art: 'assets/img/label/miriam-shiloh.webp',
 state: 'playable',
 src: 'assets/audio/thou-wilt-not-despise-163FR-615-v2.mp3',
 note: 'Psalm 51:17 — “a broken and a contrite heart, O God, thou wilt not despise.”',
},
/* — Track 10 · BANKED 163FR-616, main take (V2) — */
{
 catalog: '163FR-616',
 title: 'He Is Here ft. Of The Heavens',
 artistName: 'Miriam Shiloh',
 kind: 'Album \u00b7 "More of You" \u00b7 Track 10',
 art: 'assets/img/label/miriam-shiloh.webp',
 state: 'playable',
 src: 'assets/audio/he-is-here-163FR-616-v2.mp3',
 note: 'The close — Of The Heavens beside her, and the promise kept: He is in the midst (Matthew 18:20).',
},
/* MORE OF YOU — THE REMIX — the companion album (Miriam Shiloh): the ALTERNATE takes only (V1 = remix), same ten songs, same order, under its own kind prefix. Rows carry the songs’ plain titles including their ft. credits; no "(Remix)" row suffixes. The album is COMPLETE: all ten songs are banked here — their dedicated Remix-Open generations (each remix its own create under the Dec 17 Remix-Open Rule, Mother Hattie’s one-breath producer open baked in), banked 2026-12-18 (Faith Music freight), Take 2 the remix keeper on all ten, carrying their pair-carried catalogs (163FR-002 · 163FR-610 · 163FR-611 · 163FR-025 · 163FR-612 · 163FR-613 · 163FR-614 · 163FR-615 · 163FR-616; Track 3 carries no catalog of its own, as on the Original). Miriam’s pair stands complete with the Original: 20 of 20. */
/* — Track 1 · BANKED 163FR-002, remix keeper (Take 2) — */
{
 catalog: '163FR-002',
 title: 'More of You (He Must Increase)',
 artistName: 'Miriam Shiloh',
 kind: 'Album \u00b7 "More of You \u2014 The Remix" \u00b7 Track 1',
 art: 'assets/img/label/miriam-shiloh.webp',
 state: 'playable',
 src: 'assets/audio/more-of-you-remix-163FR-002-v2.mp3',
 note: 'Her placed debut and the thesis of the whole record — “He must increase, but I must decrease” (John 3:30), in its other take.',
},
/* — Track 2 · BANKED 163FR-610, remix keeper (Take 2) — */
{
 catalog: '163FR-610',
 title: 'Yet Not I',
 artistName: 'Miriam Shiloh',
 kind: 'Album \u00b7 "More of You \u2014 The Remix" \u00b7 Track 2',
 art: 'assets/img/label/miriam-shiloh.webp',
 state: 'playable',
 src: 'assets/audio/yet-not-i-remix-163FR-610-v2.mp3',
 note: 'Galatians 2:20 — “yet not I, but Christ liveth in me”: the exchanged life, in its other take.',
},
/* — Track 3 · BANKED 2026-12-18, remix keeper (Take 2) — no catalog of its own (as on the Original); the row references its served file — */
{
 catalog: null,
 title: 'Where Two Agree ft. Amara Grace',
 artistName: 'Miriam Shiloh',
 kind: 'Album \u00b7 "More of You \u2014 The Remix" \u00b7 Track 3',
 art: 'assets/img/label/miriam-shiloh.webp',
 state: 'playable',
 src: 'assets/audio/where-two-agree-remix-v2.mp3',
 note: 'Matthew 18:20 — where two agree, He is in the midst, in its other take.',
},
/* — Track 4 · BANKED 163FR-611, remix keeper (Take 2) — */
{
 catalog: '163FR-611',
 title: 'We Are the Clay',
 artistName: 'Miriam Shiloh',
 kind: 'Album \u00b7 "More of You \u2014 The Remix" \u00b7 Track 4',
 art: 'assets/img/label/miriam-shiloh.webp',
 state: 'playable',
 src: 'assets/audio/we-are-the-clay-remix-163FR-611-v2.mp3',
 note: 'Isaiah 64:8 — “we are the clay, and thou our potter,” in its other take.',
},
/* — Track 5 · BANKED 163FR-025, remix keeper (Take 2) — */
{
 catalog: '163FR-025',
 title: 'Always You',
 artistName: 'Miriam Shiloh',
 kind: 'Album \u00b7 "More of You \u2014 The Remix" \u00b7 Track 5',
 art: 'assets/img/label/miriam-shiloh.webp',
 state: 'playable',
 src: 'assets/audio/always-you-remix-163FR-025-v2.mp3',
 note: 'Her solo devotion from The One — a love song to the Lord, and only to Him — in its other take.',
},
/* — Track 6 · BANKED 163FR-612, remix keeper (Take 2) — */
{
 catalog: '163FR-612',
 title: 'Be Still ft. Levi Hart',
 artistName: 'Miriam Shiloh',
 kind: 'Album \u00b7 "More of You \u2014 The Remix" \u00b7 Track 6',
 art: 'assets/img/label/miriam-shiloh.webp',
 state: 'playable',
 src: 'assets/audio/be-still-remix-163FR-612-v2.mp3',
 note: 'Psalm 46:10 — “Be still, and know that I am God.” Levi Hart at the piano beneath her, in its other take.',
},
/* — Track 7 · BANKED 163FR-613, remix keeper (Take 2) — */
{
 catalog: '163FR-613',
 title: 'Lay Down the Bow ft. Gideon Vale',
 artistName: 'Miriam Shiloh',
 kind: 'Album \u00b7 "More of You \u2014 The Remix" \u00b7 Track 7',
 art: 'assets/img/label/miriam-shiloh.webp',
 state: 'playable',
 src: 'assets/audio/lay-down-the-bow-remix-163FR-613-v2.mp3',
 note: 'The war strings at rest — Gideon Vale lays the bow of his own record down at this altar, in its other take.',
},
/* — Track 8 · BANKED 163FR-614, remix keeper (Take 2) — */
{
 catalog: '163FR-614',
 title: 'At the Table, At the Altar ft. June Abernathy',
 artistName: 'Miriam Shiloh',
 kind: 'Album \u00b7 "More of You \u2014 The Remix" \u00b7 Track 8',
 art: 'assets/img/label/miriam-shiloh.webp',
 state: 'playable',
 src: 'assets/audio/at-the-table-at-the-altar-remix-163FR-614-v2.mp3',
 note: 'Two generations, one altar — June Abernathy, eighty years at her table, sings beside her, in its other take.',
},
/* — Track 9 · BANKED 163FR-615, remix keeper (Take 2) — */
{
 catalog: '163FR-615',
 title: 'Thou Wilt Not Despise',
 artistName: 'Miriam Shiloh',
 kind: 'Album \u00b7 "More of You \u2014 The Remix" \u00b7 Track 9',
 art: 'assets/img/label/miriam-shiloh.webp',
 state: 'playable',
 src: 'assets/audio/thou-wilt-not-despise-remix-163FR-615-v2.mp3',
 note: 'Psalm 51:17 — “a broken and a contrite heart, O God, thou wilt not despise,” in its other take.',
},
/* — Track 10 · BANKED 163FR-616, remix keeper (Take 2) — */
{
 catalog: '163FR-616',
 title: 'He Is Here ft. Of The Heavens',
 artistName: 'Miriam Shiloh',
 kind: 'Album \u00b7 "More of You \u2014 The Remix" \u00b7 Track 10',
 art: 'assets/img/label/miriam-shiloh.webp',
 state: 'playable',
 src: 'assets/audio/he-is-here-remix-163FR-616-v2.mp3',
 note: 'The close — Of The Heavens beside her, and the promise kept: He is in the midst (Matthew 18:20), in its other take.',
},
/* 16:3 FAITH ALL STARS — the album (Block Party Presents, 163FR-361), inserted as one block at the TRUE END of RELEASES, in album order. THE HOUSE COMPILATION: one producer (Block Party), the whole roster as the cast. SINGLE ALBUM — no Remix pair exists for this release and none is fabricated; the compilation carries the designated MAIN takes only (V2 = album/main), and each placed song's alternate take stays on its owner's own records. FIVE slots are PLACED — the same masters already live on the site under their owners' albums, wired here by reference to their served files (one master, two album homes — the compilation norm): Track 1 (163FR-385, Levi Hart — the take designated for this album when it banked on "Hands That Hold the Line") · Track 2 (163FR-084, Gideon Vale) · Track 3 (163FR-085, Levi Hart) · Track 4 (163FR-089, Jubal Banks) · Track 9 (163FR-360, Of The Heavens — Sing, O Heavens Track 4). FIVE slots are NEW masters banked 2026-12-18 (Take 2 = main throughout; their firing sheets assign no per-track catalog numbers — the album number only — so those rows carry catalog null): Track 7 "Two Weapons" · Track 8 "Strings Over the House" · Track 10 "Lay Hold on Eternal Life" · Track 11 "Dressed for the Day" · Track 12 "The Whole House". TWO slots are honestly NOT YET: Track 5 (163FR-100, Adaeze Okafor) and Track 6 (163FR-101, Kwame Asante) — their Wave B session takes were never banked as masters and no served file exists anywhere on the site (their singles stand not-yet in the label data); their rows flip in place the hour Faith Music banks the keepers. The pre-bench keepers (084, 085, 089) carry no producer tag and stand exactly as banked (bench law — never regenerated, never retro-tagged); the album's producer framing is the album-level credit and the Presents billing. Design: ai-artist-work/block-party-all-stars/PACKET.md + its firing sheets. */
/* — Track 1 · PLACED 163FR-385, main take (V2) — the All Stars designated take, live on Levi's album — */
{
 catalog: '163FR-385',
 title: 'Higher Than I',
 artistName: 'Levi Hart',
 kind: 'Album \u00b7 "16:3 Faith All Stars" \u00b7 Track 1',
 art: 'assets/img/label/levi-hart.webp',
 state: 'playable',
 src: 'assets/audio/higher-than-i-163FR-385-v2.mp3',
 note: 'The flagship producer\u2019s Faith debut firing opens the album \u2014 lead me to the rock that is higher than I (Psalm 61:2). Placed from Levi\u2019s own album, where this same take is the main version.',
},
/* — Track 2 · PLACED 163FR-084 (pre-bench keeper, untagged) — live on Gideon's album — */
{
 catalog: '163FR-084',
 title: 'I\'m Coming to War With These Strings',
 artistName: 'Gideon Vale',
 kind: 'Album \u00b7 "16:3 Faith All Stars" \u00b7 Track 2',
 art: 'assets/img/label/gideon-vale.webp',
 state: 'playable',
 src: 'assets/audio/im-coming-to-war-with-these-strings-163FR-084.mp3',
 note: 'The standard this label is held to \u2014 hardcore rap, beautiful soulful singing, and the violin played as a weapon. Placed from Gideon\u2019s own album, War With These Strings.',
},
/* — Track 3 · PLACED 163FR-085, main take (V2) (pre-bench keeper, untagged) — live on Levi's album — */
{
 catalog: '163FR-085',
 title: 'Teach My Hands to War',
 artistName: 'Levi Hart',
 kind: 'Album \u00b7 "16:3 Faith All Stars" \u00b7 Track 3',
 art: 'assets/img/label/levi-hart.webp',
 state: 'playable',
 src: 'assets/audio/teach-my-hands-to-war-163FR-085-v2.mp3',
 note: 'Levi\u2019s war anthem \u2014 blessed be the LORD my strength, which teacheth my hands to war, and my fingers to fight (Psalm 144:1). Placed from Levi\u2019s own album.',
},
/* — Track 4 · PLACED 163FR-089, main take (V2) (pre-bench keeper, untagged) — live on Jubal's album — */
{
 catalog: '163FR-089',
 title: 'The Armor of God',
 artistName: 'Jubal Banks',
 kind: 'Album \u00b7 "16:3 Faith All Stars" \u00b7 Track 4',
 art: 'assets/img/label/jubal-banks.webp',
 state: 'playable',
 src: 'assets/audio/the-armor-of-god-163FR-089-v2.mp3',
 note: 'The sax flagship in full armor \u2014 dressed for the battle, having done all, to stand (Ephesians 6:13). Placed from Jubal\u2019s own album.',
},
/* — Track 5 · BANKED 163FR-100, main take (V2) — re-fired from the locked Wave B packet, banked 2026-12-18 — */
{
 catalog: '163FR-100',
 title: 'Praise in the Dance',
 artistName: 'Adaeze Okafor',
 kind: 'Album \u00b7 "16:3 Faith All Stars" \u00b7 Track 5',
 art: 'assets/img/label/adaeze-okafor.webp',
 state: 'playable',
 src: 'assets/audio/praise-in-the-dance-163FR-100-v2.mp3',
 note: 'Wave B\u2019s first voice over a Block Party beat \u2014 praise His name in the dance (Psalm 149:3).',
},
/* — Track 6 · BANKED 163FR-101, main take (V2) — re-fired from the locked Wave B packet, banked 2026-12-18 — */
{
 catalog: '163FR-101',
 title: 'With All My Might',
 artistName: 'Kwame Asante',
 kind: 'Album \u00b7 "16:3 Faith All Stars" \u00b7 Track 6',
 art: 'assets/img/label/kwame-asante.webp',
 state: 'playable',
 src: 'assets/audio/with-all-my-might-163FR-101-v2.mp3',
 note: 'David-dancing abandon \u2014 and David danced before the LORD with all his might (2 Samuel 6:14).',
},
/* — Track 7 · BANKED 2026-12-18, main take (V2) — new master, album number only (no per-track catalog) — */
{
 catalog: null,
 title: 'Two Weapons',
 artistName: 'Levi Hart & Jubal Banks',
 kind: 'Album \u00b7 "16:3 Faith All Stars" \u00b7 Track 7',
 art: 'assets/img/label/levi-hart.webp',
 state: 'playable',
 src: 'assets/audio/two-weapons-163FR-361-v2.mp3',
 note: 'Piano and sax \u2014 the house\u2019s two flagship instruments trading whole verses over one Block Party beat (Psalm 144:1). Cut for this album.',
},
/* — Track 8 · BANKED 2026-12-18, main take (V2) — new master, album number only (no per-track catalog) — */
{
 catalog: null,
 title: 'Strings Over the House',
 artistName: 'Gideon Vale & Of The Heavens',
 kind: 'Album \u00b7 "16:3 Faith All Stars" \u00b7 Track 8',
 art: 'assets/img/label/gideon-vale.webp',
 state: 'playable',
 src: 'assets/audio/strings-over-the-house-163FR-361-v2.mp3',
 note: 'The flagship violin over the duo\u2019s two voices \u2014 appointed for song in the house of the Lord (1 Chronicles 25:6). Gideon leads; the heavens answer. Cut for this album.',
},
/* — Track 9 · PLACED 163FR-360 — the duo's own album Track 4; the SAME master rides both albums — */
{
 catalog: '163FR-360',
 title: 'Having Done All, Stand',
 artistName: 'Of The Heavens',
 kind: 'Album \u00b7 "16:3 Faith All Stars" \u00b7 Track 9',
 art: 'assets/img/label/of-the-heavens.webp',
 state: 'playable',
 src: 'assets/audio/having-done-all-stand-163FR-360.mp3',
 note: 'The duo\u2019s armor song \u2014 having done all, to stand (Ephesians 6:13). One master, two album homes: it stands on Sing, O Heavens, and it stands here.',
},
/* — Track 10 · BANKED 2026-12-18, main take (V2) — new master, album number only (no per-track catalog); title \u00a79-cleared 2026-12-13 — */
{
 catalog: null,
 title: 'Lay Hold on Eternal Life',
 artistName: 'Silas Reed',
 kind: 'Album \u00b7 "16:3 Faith All Stars" \u00b7 Track 10',
 art: 'assets/img/label/silas-reed.webp',
 state: 'playable',
 src: 'assets/audio/lay-hold-on-eternal-life-163FR-361-v2.mp3',
 note: 'Silas Reed in his hard register \u2014 fight the good fight of faith, lay hold on eternal life (1 Timothy 6:12). Cut for this album.',
},
/* — Track 11 · BANKED 2026-12-18, main take (V2) — new master, album number only (no per-track catalog); title \u00a79-cleared 2026-12-13 — */
{
 catalog: null,
 title: 'Dressed for the Day',
 artistName: 'Keziah Lawson & Tamara Eze',
 kind: 'Album \u00b7 "16:3 Faith All Stars" \u00b7 Track 11',
 art: 'assets/img/label/keziah-lawson.webp',
 state: 'playable',
 src: 'assets/audio/dressed-for-the-day-163FR-361-v2.mp3',
 note: 'The two hard-register women of the house, back to back over one beat \u2014 strength and honour are her clothing (Proverbs 31:25), under the charge of Joshua 1:9. Cut for this album.',
},
/* — Track 12 · BANKED 2026-12-18, main take (V2) — THE FINALE, new master, album number only (no per-track catalog) — */
{
 catalog: null,
 title: 'The Whole House',
 artistName: 'The Whole House',
 kind: 'Album \u00b7 "16:3 Faith All Stars" \u00b7 Track 12',
 art: 'assets/img/label/gideon-vale.webp',
 state: 'playable',
 src: 'assets/audio/the-whole-house-163FR-361-v2.mp3',
 note: 'The posse-cut closer \u2014 Gideon Vale, Levi Hart, Jubal Banks, Silas Reed and Bars & Benediction on one Block Party beat, the whole house closing the album together (1 Peter 2:5). Cut for this album.',
},
/* EVERY INSTRUMENT IN THE HOUSE — the ORIGINAL album (Titus Oyelaran, 163FR-362), inserted as one block at the TRUE END of RELEASES, in album order. TWO-ALBUM MODEL (founder ruling 2026-12-13, the Kairo pattern): this album carries the designated MAIN takes only — the V2 file of each song (version law: V2 = album/main). The V1 alternates ride the companion album “Every Instrument in the House — The Remix” under their own kind prefix, so the two tracklists derive separately and never mix. The album is COMPLETE: all 16 songs banked 2026-12-19 — 32 WAV masters + 32 MP3 320k verified on disk by the Music desk, ffprobe re-verified at this build. GUEST FEATURES: all 16 tracks carry the chair-holder for the track’s instrument as a featured artist, credited IN THE TITLE — per albums/titus-oyelaran/FIRING-PACKET-EVERY-INSTRUMENT-IN-THE-HOUSE.md. The firing sheets assign no per-track catalog numbers — the album number only (163FR-362) — so these rows carry catalog null (the All Stars precedent). */
/* — Track 1 · BANKED 163FR-362, main take (V2) · ft. Keiko Mori — */
{
 catalog: null,
 title: 'Pipe in the Company ft. Keiko Mori',
 artistName: 'Titus Oyelaran',
 kind: 'Album \u00b7 "Every Instrument in the House" \u00b7 Track 1',
 art: 'assets/img/label/every-instrument-in-the-house-cover.webp',
 state: 'playable',
 src: 'assets/audio/wave-d/titus-t01-pipe-in-the-company-v2.mp3',
 note: 'The opener \u2014 Keiko Mori\u2019s flute out front like a banner: a company of prophets coming down from the high place, and the errand-runner turned into another man (1 Samuel 10:5). The album version \u2014 the main take; its other take carries the companion remix album.',
},
/* — Track 2 · BANKED 163FR-362, main take (V2) · ft. Levi Hart — */
{
 catalog: null,
 title: 'Play Skilfully ft. Levi Hart',
 artistName: 'Titus Oyelaran',
 kind: 'Album \u00b7 "Every Instrument in the House" \u00b7 Track 2',
 art: 'assets/img/label/every-instrument-in-the-house-cover.webp',
 state: 'playable',
 src: 'assets/audio/wave-d/titus-t02-play-skilfully-v2.mp3',
 note: 'Levi Hart at the piano \u2014 sing unto him a new song; play skilfully with a loud noise (Psalm 33:3). The keys answer the bars line for line, a second witness at the instrument. The album version \u2014 the main take; its other take carries the companion remix album.',
},
/* — Track 3 · BANKED 163FR-362, main take (V2) · ft. Odell Harrington — */
{
 catalog: null,
 title: 'Voice Like a Trumpet ft. Odell Harrington',
 artistName: 'Titus Oyelaran',
 kind: 'Album \u00b7 "Every Instrument in the House" \u00b7 Track 3',
 art: 'assets/img/label/every-instrument-in-the-house-cover.webp',
 state: 'playable',
 src: 'assets/audio/wave-d/titus-t03-voice-like-a-trumpet-v2.mp3',
 note: 'Odell Harrington\u2019s saxophone lifts its voice like a trumpet \u2014 cry aloud, spare not (Isaiah 58:1). The horn preaches beside the bars. The album version \u2014 the main take; its other take carries the companion remix album.',
},
/* — Track 4 · BANKED 163FR-362, main take (V2) · ft. Gideon Vale — */
{
 catalog: null,
 title: 'The Lovely Song ft. Gideon Vale',
 artistName: 'Titus Oyelaran',
 kind: 'Album \u00b7 "Every Instrument in the House" \u00b7 Track 4',
 art: 'assets/img/label/every-instrument-in-the-house-cover.webp',
 state: 'playable',
 src: 'assets/audio/wave-d/titus-t04-the-lovely-song-v2.mp3',
 note: 'Gideon Vale\u2019s violin \u2014 lo, thou art unto them as a very lovely song of one that hath a pleasant voice, and can play well on an instrument (Ezekiel 33:32). The album version \u2014 the main take; its other take carries the companion remix album.',
},
/* — Track 5 · BANKED 163FR-362, main take (V2) · ft. Tomás Aguirre — */
{
 catalog: null,
 title: 'Songs to the Strings ft. Tom\u00e1s Aguirre',
 artistName: 'Titus Oyelaran',
 kind: 'Album \u00b7 "Every Instrument in the House" \u00b7 Track 5',
 art: 'assets/img/label/every-instrument-in-the-house-cover.webp',
 state: 'playable',
 src: 'assets/audio/wave-d/titus-t05-songs-to-the-strings-v2.mp3',
 note: 'Tom\u00e1s Aguirre\u2019s cello carries the vow of the healed king \u2014 we will sing my songs to the stringed instruments (Isaiah 38:20). The album version \u2014 the main take; its other take carries the companion remix album.',
},
/* — Track 6 · BANKED 163FR-362, main take (V2) · ft. Mairead Sullivan — */
{
 catalog: null,
 title: 'O God My God ft. Mairead Sullivan',
 artistName: 'Titus Oyelaran',
 kind: 'Album \u00b7 "Every Instrument in the House" \u00b7 Track 6',
 art: 'assets/img/label/every-instrument-in-the-house-cover.webp',
 state: 'playable',
 src: 'assets/audio/wave-d/titus-t06-o-god-my-god-v2.mp3',
 note: 'Mairead Sullivan\u2019s harp \u2014 upon the harp will I praise thee, O God my God (Psalm 43:4). The altar approached with the instrument in hand. The album version \u2014 the main take; its other take carries the companion remix album.',
},
/* — Track 7 · BANKED 163FR-362, main take (V2) · ft. Miles Okonkwo — */
{
 catalog: null,
 title: 'Make a Joyful Noise ft. Miles Okonkwo',
 artistName: 'Titus Oyelaran',
 kind: 'Album \u00b7 "Every Instrument in the House" \u00b7 Track 7',
 art: 'assets/img/label/every-instrument-in-the-house-cover.webp',
 state: 'playable',
 src: 'assets/audio/wave-d/titus-t07-make-a-joyful-noise-v2.mp3',
 note: 'Miles Okonkwo\u2019s trumpet \u2014 with trumpets and sound of cornet make a joyful noise before the LORD, the King (Psalm 98:6). The album version \u2014 the main take; its other take carries the companion remix album.',
},
/* — Track 8 · BANKED 163FR-362, main take (V2) · ft. Obed Ncube — */
{
 catalog: null,
 title: 'Upon Ten Strings ft. Obed Ncube',
 artistName: 'Titus Oyelaran',
 kind: 'Album \u00b7 "Every Instrument in the House" \u00b7 Track 8',
 art: 'assets/img/label/every-instrument-in-the-house-cover.webp',
 state: 'playable',
 src: 'assets/audio/wave-d/titus-t08-upon-ten-strings-v2.mp3',
 note: 'Obed Ncube\u2019s guitar \u2014 I will sing a new song unto thee, O God: upon a psaltery and an instrument of ten strings will I sing praises unto thee (Psalm 144:9). The album version \u2014 the main take; its other take carries the companion remix album.',
},
/* — Track 9 · BANKED 163FR-362, main take (V2) · ft. Booker Tate — */
{
 catalog: null,
 title: 'Praise Him with Organs ft. Booker Tate',
 artistName: 'Titus Oyelaran',
 kind: 'Album \u00b7 "Every Instrument in the House" \u00b7 Track 9',
 art: 'assets/img/label/every-instrument-in-the-house-cover.webp',
 state: 'playable',
 src: 'assets/audio/wave-d/titus-t09-praise-him-with-organs-v2.mp3',
 note: 'Booker Tate at the organ \u2014 praise him with stringed instruments and organs (Psalm 150:4). The big pipes carry the praise. The album version \u2014 the main take; its other take carries the companion remix album.',
},
/* — Track 10 · BANKED 163FR-362, main take (V2) · ft. Alvin Thibodeaux — */
{
 catalog: null,
 title: 'Praise His Name in the Dance ft. Alvin Thibodeaux',
 artistName: 'Titus Oyelaran',
 kind: 'Album \u00b7 "Every Instrument in the House" \u00b7 Track 10',
 art: 'assets/img/label/every-instrument-in-the-house-cover.webp',
 state: 'playable',
 src: 'assets/audio/wave-d/titus-t10-praise-his-name-in-the-dance-v2.mp3',
 note: 'Alvin Thibodeaux on the drums \u2014 let them praise his name in the dance: let them sing praises unto him with the timbrel and harp (Psalm 149:3). The war drums keep the saints moving. The album version \u2014 the main take; its other take carries the companion remix album.',
},
/* — Track 11 · BANKED 163FR-362, main take (V2) · ft. Ephraim Morrow — */
{
 catalog: null,
 title: 'Melody in the Heart ft. Ephraim Morrow',
 artistName: 'Titus Oyelaran',
 kind: 'Album \u00b7 "Every Instrument in the House" \u00b7 Track 11',
 art: 'assets/img/label/every-instrument-in-the-house-cover.webp',
 state: 'playable',
 src: 'assets/audio/wave-d/titus-t11-melody-in-the-heart-v2.mp3',
 note: 'Ephraim Morrow\u2019s bass \u2014 speaking to yourselves in psalms and hymns and spiritual songs, singing and making melody in your heart to the Lord (Ephesians 5:19). The low end carries the melody. The album version \u2014 the main take; its other take carries the companion remix album.',
},
/* — Track 12 · BANKED 163FR-362, main take (V2) · ft. Sidney Cresswell — */
{
 catalog: null,
 title: 'Rejoiced with Great Joy ft. Sidney Cresswell',
 artistName: 'Titus Oyelaran',
 kind: 'Album \u00b7 "Every Instrument in the House" \u00b7 Track 12',
 art: 'assets/img/label/every-instrument-in-the-house-cover.webp',
 state: 'playable',
 src: 'assets/audio/wave-d/titus-t12-rejoiced-with-great-joy-v2.mp3',
 note: 'Sidney Cresswell\u2019s clarinet \u2014 the people piped with pipes, and rejoiced with great joy, so that the earth rent with the sound of them (1 Kings 1:40). The album version \u2014 the main take; its other take carries the companion remix album.',
},
/* — Track 13 · BANKED 163FR-362, main take (V2) · ft. Grover Landry — */
{
 catalog: null,
 title: 'Sound an Alarm ft. Grover Landry',
 artistName: 'Titus Oyelaran',
 kind: 'Album \u00b7 "Every Instrument in the House" \u00b7 Track 13',
 art: 'assets/img/label/every-instrument-in-the-house-cover.webp',
 state: 'playable',
 src: 'assets/audio/wave-d/titus-t13-sound-an-alarm-v2.mp3',
 note: 'Grover Landry\u2019s trombone \u2014 blow ye the trumpet in Zion, and sound an alarm in my holy mountain (Joel 2:1). The slide answers every line the voice sings. The album version \u2014 the main take; its other take carries the companion remix album.',
},
/* — Track 14 · BANKED 163FR-362, main take (V2) · ft. Ida Pennington — */
{
 catalog: null,
 title: 'Awake, My Glory ft. Ida Pennington',
 artistName: 'Titus Oyelaran',
 kind: 'Album \u00b7 "Every Instrument in the House" \u00b7 Track 14',
 art: 'assets/img/label/every-instrument-in-the-house-cover.webp',
 state: 'playable',
 src: 'assets/audio/wave-d/titus-t14-awake-my-glory-v2.mp3',
 note: 'Ida Pennington\u2019s banjo \u2014 awake up, my glory; awake, psaltery and harp (Psalm 57:8). The morning instrument, played hard and front. The album version \u2014 the main take; its other take carries the companion remix album.',
},
/* — Track 15 · BANKED 163FR-362, main take (V2) · ft. Angelo Benedetti — */
{
 catalog: null,
 title: 'Even Thy Truth ft. Angelo Benedetti',
 artistName: 'Titus Oyelaran',
 kind: 'Album \u00b7 "Every Instrument in the House" \u00b7 Track 15',
 art: 'assets/img/label/every-instrument-in-the-house-cover.webp',
 state: 'playable',
 src: 'assets/audio/wave-d/titus-t15-even-thy-truth-v2.mp3',
 note: 'Angelo Benedetti\u2019s mandolin \u2014 I will also praise thee with the psaltery, even thy truth, O my God (Psalm 71:22). The album version \u2014 the main take; its other take carries the companion remix album.',
},
/* — Track 16 · BANKED 163FR-362, main take (V2) · ft. Leroy Ruffin — */
{
 catalog: null,
 title: 'Handle the Harp and Organ ft. Leroy Ruffin',
 artistName: 'Titus Oyelaran',
 kind: 'Album \u00b7 "Every Instrument in the House" \u00b7 Track 16',
 art: 'assets/img/label/every-instrument-in-the-house-cover.webp',
 state: 'playable',
 src: 'assets/audio/wave-d/titus-t16-handle-the-harp-and-organ-v2.mp3',
 note: 'The closer \u2014 Leroy Ruffin\u2019s harmonica at the head of the line: Jubal, the father of all such as handle the harp and organ (Genesis 4:21). The album ends where music begins. The album version \u2014 the main take; its other take carries the companion remix album.',
},

/* EVERY INSTRUMENT IN THE HOUSE — THE REMIX — the companion album (Titus Oyelaran, 163FR-362), inserted as one block at the TRUE END of RELEASES, after the Original block, in album order: the V1 alternate takes of the same sixteen songs, in the same order, under their own kind prefix. catalog null throughout — the album number only, as on the Original block. */
/* — Track 1 · BANKED 163FR-362, remix take (V1) · ft. Keiko Mori — */
{
 catalog: null,
 title: 'Pipe in the Company ft. Keiko Mori',
 artistName: 'Titus Oyelaran',
 kind: 'Album \u00b7 "Every Instrument in the House \u2014 The Remix" \u00b7 Track 1',
 art: 'assets/img/label/every-instrument-in-the-house-remix-cover.webp',
 state: 'playable',
 src: 'assets/audio/wave-d/titus-t01-pipe-in-the-company-v1.mp3',
 note: 'The opener \u2014 Keiko Mori\u2019s flute out front like a banner: a company of prophets coming down from the high place, and the errand-runner turned into another man (1 Samuel 10:5), in its other take.',
},
/* — Track 2 · BANKED 163FR-362, remix take (V1) · ft. Levi Hart — */
{
 catalog: null,
 title: 'Play Skilfully ft. Levi Hart',
 artistName: 'Titus Oyelaran',
 kind: 'Album \u00b7 "Every Instrument in the House \u2014 The Remix" \u00b7 Track 2',
 art: 'assets/img/label/every-instrument-in-the-house-remix-cover.webp',
 state: 'playable',
 src: 'assets/audio/wave-d/titus-t02-play-skilfully-v1.mp3',
 note: 'Levi Hart at the piano \u2014 sing unto him a new song; play skilfully with a loud noise (Psalm 33:3). The keys answer the bars line for line, a second witness at the instrument, in its other take.',
},
/* — Track 3 · BANKED 163FR-362, remix take (V1) · ft. Odell Harrington — */
{
 catalog: null,
 title: 'Voice Like a Trumpet ft. Odell Harrington',
 artistName: 'Titus Oyelaran',
 kind: 'Album \u00b7 "Every Instrument in the House \u2014 The Remix" \u00b7 Track 3',
 art: 'assets/img/label/every-instrument-in-the-house-remix-cover.webp',
 state: 'playable',
 src: 'assets/audio/wave-d/titus-t03-voice-like-a-trumpet-v1.mp3',
 note: 'Odell Harrington\u2019s saxophone lifts its voice like a trumpet \u2014 cry aloud, spare not (Isaiah 58:1). The horn preaches beside the bars, in its other take.',
},
/* — Track 4 · BANKED 163FR-362, remix take (V1) · ft. Gideon Vale — */
{
 catalog: null,
 title: 'The Lovely Song ft. Gideon Vale',
 artistName: 'Titus Oyelaran',
 kind: 'Album \u00b7 "Every Instrument in the House \u2014 The Remix" \u00b7 Track 4',
 art: 'assets/img/label/every-instrument-in-the-house-remix-cover.webp',
 state: 'playable',
 src: 'assets/audio/wave-d/titus-t04-the-lovely-song-v1.mp3',
 note: 'Gideon Vale\u2019s violin \u2014 lo, thou art unto them as a very lovely song of one that hath a pleasant voice, and can play well on an instrument (Ezekiel 33:32), in its other take.',
},
/* — Track 5 · BANKED 163FR-362, remix take (V1) · ft. Tomás Aguirre — */
{
 catalog: null,
 title: 'Songs to the Strings ft. Tom\u00e1s Aguirre',
 artistName: 'Titus Oyelaran',
 kind: 'Album \u00b7 "Every Instrument in the House \u2014 The Remix" \u00b7 Track 5',
 art: 'assets/img/label/every-instrument-in-the-house-remix-cover.webp',
 state: 'playable',
 src: 'assets/audio/wave-d/titus-t05-songs-to-the-strings-v1.mp3',
 note: 'Tom\u00e1s Aguirre\u2019s cello carries the vow of the healed king \u2014 we will sing my songs to the stringed instruments (Isaiah 38:20), in its other take.',
},
/* — Track 6 · BANKED 163FR-362, remix take (V1) · ft. Mairead Sullivan — */
{
 catalog: null,
 title: 'O God My God ft. Mairead Sullivan',
 artistName: 'Titus Oyelaran',
 kind: 'Album \u00b7 "Every Instrument in the House \u2014 The Remix" \u00b7 Track 6',
 art: 'assets/img/label/every-instrument-in-the-house-remix-cover.webp',
 state: 'playable',
 src: 'assets/audio/wave-d/titus-t06-o-god-my-god-v1.mp3',
 note: 'Mairead Sullivan\u2019s harp \u2014 upon the harp will I praise thee, O God my God (Psalm 43:4). The altar approached with the instrument in hand, in its other take.',
},
/* — Track 7 · BANKED 163FR-362, remix take (V1) · ft. Miles Okonkwo — */
{
 catalog: null,
 title: 'Make a Joyful Noise ft. Miles Okonkwo',
 artistName: 'Titus Oyelaran',
 kind: 'Album \u00b7 "Every Instrument in the House \u2014 The Remix" \u00b7 Track 7',
 art: 'assets/img/label/every-instrument-in-the-house-remix-cover.webp',
 state: 'playable',
 src: 'assets/audio/wave-d/titus-t07-make-a-joyful-noise-v1.mp3',
 note: 'Miles Okonkwo\u2019s trumpet \u2014 with trumpets and sound of cornet make a joyful noise before the LORD, the King (Psalm 98:6), in its other take.',
},
/* — Track 8 · BANKED 163FR-362, remix take (V1) · ft. Obed Ncube — */
{
 catalog: null,
 title: 'Upon Ten Strings ft. Obed Ncube',
 artistName: 'Titus Oyelaran',
 kind: 'Album \u00b7 "Every Instrument in the House \u2014 The Remix" \u00b7 Track 8',
 art: 'assets/img/label/every-instrument-in-the-house-remix-cover.webp',
 state: 'playable',
 src: 'assets/audio/wave-d/titus-t08-upon-ten-strings-v1.mp3',
 note: 'Obed Ncube\u2019s guitar \u2014 I will sing a new song unto thee, O God: upon a psaltery and an instrument of ten strings will I sing praises unto thee (Psalm 144:9), in its other take.',
},
/* — Track 9 · BANKED 163FR-362, remix take (V1) · ft. Booker Tate — */
{
 catalog: null,
 title: 'Praise Him with Organs ft. Booker Tate',
 artistName: 'Titus Oyelaran',
 kind: 'Album \u00b7 "Every Instrument in the House \u2014 The Remix" \u00b7 Track 9',
 art: 'assets/img/label/every-instrument-in-the-house-remix-cover.webp',
 state: 'playable',
 src: 'assets/audio/wave-d/titus-t09-praise-him-with-organs-v1.mp3',
 note: 'Booker Tate at the organ \u2014 praise him with stringed instruments and organs (Psalm 150:4). The big pipes carry the praise, in its other take.',
},
/* — Track 10 · BANKED 163FR-362, remix take (V1) · ft. Alvin Thibodeaux — */
{
 catalog: null,
 title: 'Praise His Name in the Dance ft. Alvin Thibodeaux',
 artistName: 'Titus Oyelaran',
 kind: 'Album \u00b7 "Every Instrument in the House \u2014 The Remix" \u00b7 Track 10',
 art: 'assets/img/label/every-instrument-in-the-house-remix-cover.webp',
 state: 'playable',
 src: 'assets/audio/wave-d/titus-t10-praise-his-name-in-the-dance-v1.mp3',
 note: 'Alvin Thibodeaux on the drums \u2014 let them praise his name in the dance: let them sing praises unto him with the timbrel and harp (Psalm 149:3). The war drums keep the saints moving, in its other take.',
},
/* — Track 11 · BANKED 163FR-362, remix take (V1) · ft. Ephraim Morrow — */
{
 catalog: null,
 title: 'Melody in the Heart ft. Ephraim Morrow',
 artistName: 'Titus Oyelaran',
 kind: 'Album \u00b7 "Every Instrument in the House \u2014 The Remix" \u00b7 Track 11',
 art: 'assets/img/label/every-instrument-in-the-house-remix-cover.webp',
 state: 'playable',
 src: 'assets/audio/wave-d/titus-t11-melody-in-the-heart-v1.mp3',
 note: 'Ephraim Morrow\u2019s bass \u2014 speaking to yourselves in psalms and hymns and spiritual songs, singing and making melody in your heart to the Lord (Ephesians 5:19). The low end carries the melody, in its other take.',
},
/* — Track 12 · BANKED 163FR-362, remix take (V1) · ft. Sidney Cresswell — */
{
 catalog: null,
 title: 'Rejoiced with Great Joy ft. Sidney Cresswell',
 artistName: 'Titus Oyelaran',
 kind: 'Album \u00b7 "Every Instrument in the House \u2014 The Remix" \u00b7 Track 12',
 art: 'assets/img/label/every-instrument-in-the-house-remix-cover.webp',
 state: 'playable',
 src: 'assets/audio/wave-d/titus-t12-rejoiced-with-great-joy-v1.mp3',
 note: 'Sidney Cresswell\u2019s clarinet \u2014 the people piped with pipes, and rejoiced with great joy, so that the earth rent with the sound of them (1 Kings 1:40), in its other take.',
},
/* — Track 13 · BANKED 163FR-362, remix take (V1) · ft. Grover Landry — */
{
 catalog: null,
 title: 'Sound an Alarm ft. Grover Landry',
 artistName: 'Titus Oyelaran',
 kind: 'Album \u00b7 "Every Instrument in the House \u2014 The Remix" \u00b7 Track 13',
 art: 'assets/img/label/every-instrument-in-the-house-remix-cover.webp',
 state: 'playable',
 src: 'assets/audio/wave-d/titus-t13-sound-an-alarm-v1.mp3',
 note: 'Grover Landry\u2019s trombone \u2014 blow ye the trumpet in Zion, and sound an alarm in my holy mountain (Joel 2:1). The slide answers every line the voice sings, in its other take.',
},
/* — Track 14 · BANKED 163FR-362, remix take (V1) · ft. Ida Pennington — */
{
 catalog: null,
 title: 'Awake, My Glory ft. Ida Pennington',
 artistName: 'Titus Oyelaran',
 kind: 'Album \u00b7 "Every Instrument in the House \u2014 The Remix" \u00b7 Track 14',
 art: 'assets/img/label/every-instrument-in-the-house-remix-cover.webp',
 state: 'playable',
 src: 'assets/audio/wave-d/titus-t14-awake-my-glory-v1.mp3',
 note: 'Ida Pennington\u2019s banjo \u2014 awake up, my glory; awake, psaltery and harp (Psalm 57:8). The morning instrument, played hard and front, in its other take.',
},
/* — Track 15 · BANKED 163FR-362, remix take (V1) · ft. Angelo Benedetti — */
{
 catalog: null,
 title: 'Even Thy Truth ft. Angelo Benedetti',
 artistName: 'Titus Oyelaran',
 kind: 'Album \u00b7 "Every Instrument in the House \u2014 The Remix" \u00b7 Track 15',
 art: 'assets/img/label/every-instrument-in-the-house-remix-cover.webp',
 state: 'playable',
 src: 'assets/audio/wave-d/titus-t15-even-thy-truth-v1.mp3',
 note: 'Angelo Benedetti\u2019s mandolin \u2014 I will also praise thee with the psaltery, even thy truth, O my God (Psalm 71:22), in its other take.',
},
/* — Track 16 · BANKED 163FR-362, remix take (V1) · ft. Leroy Ruffin — */
{
 catalog: null,
 title: 'Handle the Harp and Organ ft. Leroy Ruffin',
 artistName: 'Titus Oyelaran',
 kind: 'Album \u00b7 "Every Instrument in the House \u2014 The Remix" \u00b7 Track 16',
 art: 'assets/img/label/every-instrument-in-the-house-remix-cover.webp',
 state: 'playable',
 src: 'assets/audio/wave-d/titus-t16-handle-the-harp-and-organ-v1.mp3',
 note: 'The closer \u2014 Leroy Ruffin\u2019s harmonica at the head of the line: Jubal, the father of all such as handle the harp and organ (Genesis 4:21). The album ends where music begins, in its other take.',
},
];

/* ================= ALBUM PAGES =================
   The two house records get pages of their own — #/records/the-one
   and #/records/163-faith-christmas — checked in render() BEFORE the
   artist lookup, so the slugs stay reserved as the roster grows.
   A page's tracklist is DERIVED from RELEASES by kind prefix, never
   by array position: prepends and appends elsewhere in the list
   cannot shift a record's tracks. The Christmas EP's cards are the
   two takes of each song in sequence; its rows group the takes by
   catalog — the main take plays from the row, Version 2 is one more
   tap. Copy lives here and only here, like everything else in the
   data layer. */
const ALBUMS = [
  {
    slug: '163-faith-christmas',
    kindPrefix: 'EP \u00b7 "163 Faith Christmas" \u00b7 Track ',
    groupVersions: true,
    eyebrow: '16:3 FAITH RECORDS',
    name: '163 Faith Christmas',
    title: '163 Faith Christmas',
    docTitle: '163 Faith Christmas — The Label — 163 Faith',
    cover: 'assets/img/label/christmas-cover.webp',
    meta: '7 songs \u00b7 two takes of each \u00b7 27:11 \u00b7 \u2117 2026 16:3 Faith Records',
    hubLine: 'The Christmas EP — 7 songs, every one in two takes \u00b7 27:11',
    hubAction: 'Open the EP \u2197',
    aboutNo: 'The EP',
    playLabel: 'Play the EP',
    tracksBlurb: 'Every song in both its takes, the way this house keeps its music — one tap plays the main take; the remix is one more tap.',
    durations: ['4:10', '5:04', '3:12', '3:42', '3:08', '3:17', '4:39'],
    altDurations: ['3:22', '4:58', '3:09', '3:48', '3:14', '3:26', '4:52'],
    about: [
      '163 Faith Christmas is this house at Christmas — seven songs, and the old songs made new in this house\u2019s sound. The carols are the carols: sung as they were written, the way they have been sung for hundreds of years. What is new is who is carrying them — and the verses this house wove between theirs.',
      'The Multitude opens the doors with \u201cJoy to the World.\u201d Miriam carries \u201cO Holy Night\u201d to its summit. Malachi and Amara trade the herald song, verse and bars. Amara hushes the house with \u201cSilent Night,\u201d Zaire carries the Gloria on \u201cAngels We Have Heard on High,\u201d and Jonah asks \u201cWhat Child Is This\u201d with Bars & Benediction answering between the verses. Then the whole family closes it with an original — \u201cChristmas at the House\u201d — because nobody God loves sits outside in the cold.',
      'One more is still coming: \u201cGo Tell It on the Mountain,\u201d Silas Reed with The Multitude — it joins this record the moment it is made. And every song here is carried in two takes, the way this house keeps its music: hear it both ways.',
      '\u201cCommit thy works unto the LORD, and thy thoughts shall be established.\u201d — Proverbs 16:3 (KJV). Even at Christmas — especially at Christmas — that is the ground this house stands on.',
    ],
    credits: 'The carols are traditional (public domain), arranged by 16:3 Faith Records; the verses woven into them are original to this house. \u201cChristmas at the House\u201d is an original song of this house. Scripture quotations are from the King James Version (public domain). No third-party samples.',
    artists: [
      { name: 'The Multitude', tracks: 'Track 1', page: 'multitude', art: 'assets/img/label/multitude.webp' },
      { name: 'Miriam Shiloh', tracks: 'Track 2', page: 'miriam-shiloh', art: 'assets/img/label/miriam-shiloh.webp' },
      { name: 'Malachi & Amara Grace', tracks: 'Track 3 (together) \u00b7 Track 4 (Amara solo)', page: 'malachi-amara', art: 'assets/img/label/malachi-amara-duo-cover-163.webp' },
      { name: 'Zaire Cole', tracks: 'Track 5', page: 'zaire-cole', art: 'assets/img/label/zaire-cole.webp' },
      { name: 'Jonah Pierce', tracks: 'Track 6 (with Bars & Benediction)', page: 'jonah-pierce', art: 'assets/img/label/jonah-pierce.webp' },
      { name: 'Bars & Benediction', tracks: 'Track 6 (with Jonah Pierce)', page: 'bars-and-benediction', art: 'assets/img/label/bars-and-benediction.webp' },
      { name: 'Silas Reed', tracks: 'Go Tell It on the Mountain — still coming, with The Multitude', page: 'silas-reed', art: 'assets/img/label/silas-reed.webp' },
      { name: '16:3 Faith Records Family', tracks: 'Track 7 — the whole house', page: null, art: 'assets/img/label/label-compact.webp' },
    ],
  },
  {
    slug: 'the-one',
    kindPrefix: 'Album \u00b7 "The One" \u00b7 Track ',
    groupVersions: false,
    eyebrow: '16:3 FAITH PRESENTS',
    name: 'The One',
    title: "16:3 Faith Presents 'The One'",
    docTitle: "16:3 Faith Presents 'The One' — The Label — 163 Faith",
    cover: 'assets/img/label/the-one-cover.webp',
    meta: '20 tracks \u00b7 1:19:01 \u00b7 \u2117 2026 16:3 Faith Records',
    hubLine: 'The first album — 20 tracks \u00b7 1:19:01',
    hubAction: 'Open the album \u2197',
    aboutNo: 'The Album',
    playLabel: 'Play the album',
    tracksBlurb: 'All twenty, in album order — one tap on a row\u2019s Play and the track plays.',
    durations: ['2:32', '3:59', '3:53', '3:56', '4:30', '4:45', '4:00', '5:00', '3:53', '4:28', '4:00', '4:00', '4:05', '2:26', '3:07', '3:52', '3:49', '4:34', '3:58', '4:14'],
    altDurations: [],
    about: [
      'The One is the first album from this house — twenty tracks, and one thread running through all of them: the one who wandered off matters to God, and He goes after the one.',
      'It opens with Pastor Chico Mills in his own voice, telling the heart of Luke 15 — the shepherd who leaves the ninety-nine to find the one sheep. Everything after that is the house answering. The founding song, \u201c16:3 (God So Loved),\u201d is here sung together and carried solo, so you can hear it both ways. Miriam, Silas, Jonah, Zaire, and Bars & Benediction each take their own lane. Near the end, the flock turns around and sings \u201cFor the Shepherd\u201d — a thank you to God for their pastor — and then the whole family closes it with the anthem. Twice. Once wasn\u2019t enough.',
      'Some of these songs live in the catalog on their own. Here they sit in order, as one record, the way they were made to be heard — front to back, like a story.',
      '\u201cCommit thy works unto the LORD, and thy thoughts shall be established.\u201d — Proverbs 16:3 (KJV). That is the verse this house is named for, and it is the ground this album stands on.',
    ],
    credits: 'All songs — 16:3 Faith Records. Track 1 is Pastor Chico Mills\u2019 own recorded voice. Scripture quotations are from the King James Version (public domain). No third-party samples.',
    artists: [
      { name: 'Pastor Chico Mills', tracks: 'Track 1 — in his own voice', page: null, art: 'assets/img/label/label-seal.webp' },
      { name: 'Malachi & Amara Grace', tracks: 'Tracks 2 (together) \u00b7 3 (Malachi solo) \u00b7 4, 5 (Amara solo) \u00b7 9 (Amara, feat.) \u00b7 17 (Amara, with Miriam) \u00b7 18 (Amara)', page: 'malachi-amara', art: 'assets/img/label/malachi-amara-duo-cover-163.webp' },
      { name: 'Miriam Shiloh', tracks: 'Tracks 6 \u00b7 13 \u00b7 17 \u00b7 18', page: 'miriam-shiloh', art: 'assets/img/label/miriam-shiloh.webp' },
      { name: 'Silas Reed', tracks: 'Tracks 7 \u00b7 8 \u00b7 9 \u00b7 12 \u00b7 18', page: 'silas-reed', art: 'assets/img/label/silas-reed.webp' },
      { name: 'Jonah Pierce', tracks: 'Track 10', page: 'jonah-pierce', art: 'assets/img/label/jonah-pierce.webp' },
      { name: 'Zaire Cole', tracks: 'Tracks 11 \u00b7 16', page: 'zaire-cole', art: 'assets/img/label/zaire-cole.webp' },
      { name: 'Bars & Benediction', tracks: 'Track 14', page: 'bars-and-benediction', art: 'assets/img/label/bars-and-benediction.webp' },
      { name: 'The Multitude', tracks: 'Tracks 15 \u00b7 18', page: 'multitude', art: 'assets/img/label/multitude.webp' },
      { name: '16:3 Faith Records Family', tracks: 'Tracks 19 \u00b7 20 — the whole house', page: null, art: 'assets/img/label/label-compact.webp' },
    ],
  },
  {
    slug: 'war-with-these-strings',
    kindPrefix: 'Album \u00b7 "War With These Strings" \u00b7 Track ',
    groupVersions: false,
    eyebrow: '16:3 FAITH RECORDS',
    name: 'War With These Strings',
    title: 'War With These Strings \u2014 Gideon Vale',
    docTitle: 'War With These Strings \u2014 Gideon Vale \u2014 The Label \u2014 163 Faith',
    cover: 'assets/img/label/war-with-these-strings-cover.webp',
    meta: '8 tracks \u00b7 31:13 \u00b7 \u2117 2026 16:3 Faith Records',
    hubLine: 'Gideon Vale\u2019s debut album \u2014 8 tracks \u00b7 31:13',
    hubAction: 'Open the album \u2197',
    aboutNo: 'The Album',
    playLabel: 'Play the album',
    tracksBlurb: 'All eight, in album order \u2014 one tap on a row and the album plays through from that song.',
    durations: ['4:54', '3:29', '3:52', '3:57', '3:55', '3:51', '3:33', '3:42'],
    altDurations: [],
    about: [
      'War With These Strings is Gideon Vale\u2019s first album \u2014 eight tracks, and one sound at the center of all of them: a violin played like it means war, under bars that do not blink. This is the record the label\u2019s standard was named for.',
      'It opens with \u201cHeartstrings,\u201d the signature song \u2014 the heart tuned before a single shot is fired. Then the work songs rise: \u201cHands Strengthened\u201d and \u201cOne Hand on the Wall,\u201d one hand on the work and one on the weapon, until the title track lands at the album\u2019s exact center \u2014 the hardest record this house has made.',
      'The second half is the aftermath. \u201cStill Small Voice\u201d is the hush after the trumpet. \u201cChange of Raiment\u201d takes the old garments off, \u201cMore Are With Us\u201d opens the eyes, and \u201cRansomed\u201d has the last word \u2014 redemption, not the battle.',
      '\u201cCommit thy works unto the LORD, and thy thoughts shall be established.\u201d \u2014 Proverbs 16:3 (KJV). That is the verse this house is named for, and it is the ground this album stands on.',
    ],
    credits: 'All songs \u2014 Gideon Vale, 16:3 Faith Records. Scripture quotations are from the King James Version (public domain). No third-party samples.',
    artists: [
      { name: 'Gideon Vale', tracks: 'All 8 tracks', page: 'gideon-vale', art: 'assets/img/label/gideon-vale.webp' },
    ],
  },
  {
    slug: 'the-one-volume-2',
    kindPrefix: 'Album \u00b7 "The One" Volume 2 \u00b7 Track ',
    groupVersions: false,
    eyebrow: '16:3 FAITH PRESENTS',
    name: 'The One Volume 2',
    title: "16:3 Faith Presents 'The One' Volume 2",
    docTitle: "16:3 Faith Presents 'The One' Volume 2 \u2014 The Label \u2014 163 Faith",
    cover: 'assets/img/label/the-one-volume-2-cover.webp',
    meta: '23 tracks \u00b7 1:13:16 \u00b7 \u2117 2026 16:3 Faith Records',
    hubLine: 'The second album \u2014 23 tracks \u00b7 1:13:16',
    hubAction: 'Open the album \u2197',
    aboutNo: 'The Album',
    playLabel: 'Play the album',
    tracksBlurb: 'All twenty-three, in album order \u2014 one tap on a row and the album plays through from that song.',
    durations: ['3:15', '3:34', '3:07', '3:10', '3:30', '2:48', '3:06', '3:10', '3:18', '2:41', '2:32', '3:21', '3:15', '3:12', '3:13', '3:18', '3:14', '3:17', '3:34', '3:01', '3:22', '3:16', '3:02'],
    altDurations: [],
    about: [
      'The One Volume 2 is the second album from this house \u2014 twenty-three tracks, one for every voice on the roster, and one thread running through all of them: the God who comes near, and stays near.',
      'It opens with Micah Sterling\u2019s \u201cCloser Still,\u201d the sound this house is known for, and the founding duo follows \u2014 Malachi and Amara singing the Shepherd who comes looking. From there the record widens: The Multitude\u2019s throne-room choir, Silas with a new name, Imani\u2019s morning mercy, and Miriam\u2019s quiet waters at the center of the front half. Zaire Cole turns the album at its hinge \u2014 mourning into dancing \u2014 and the back half walks it home: doctrine with joy from Bars & Benediction, the elder\u2019s stillness from Obadiah Grant, the household\u2019s answer from the Brightwell Family, and Ezra the Scribe slowing the whole room down to listening.',
      'It closes the way this house closes everything \u2014 together. One Accord, five voices and no instruments, with one mouth glorifying God. One version of every song, the way the record was made to be heard \u2014 front to back, like a story.',
      '\u201cCommit thy works unto the LORD, and thy thoughts shall be established.\u201d \u2014 Proverbs 16:3 (KJV). That is the verse this house is named for, and it is the ground this album stands on.',
    ],
    credits: 'All songs \u2014 16:3 Faith Records. Scripture quotations are from the King James Version (public domain). No third-party samples.',
    artists: [
      { name: 'Micah Sterling', tracks: 'Track 1', page: 'micah-sterling', art: 'assets/img/label/micah-sterling.webp' },
      { name: 'Malachi & Amara Grace', tracks: 'Track 2', page: 'malachi-amara', art: 'assets/img/label/malachi-amara-duo-cover-163.webp' },
      { name: 'The Multitude', tracks: 'Track 3', page: 'multitude', art: 'assets/img/label/multitude.webp' },
      { name: 'Silas Reed', tracks: 'Track 4', page: 'silas-reed', art: 'assets/img/label/silas-reed.webp' },
      { name: 'Imani Rose', tracks: 'Track 5', page: 'imani-rose', art: 'assets/img/label/imani-rose.webp' },
      { name: 'Cornerstone Collective', tracks: 'Track 6', page: 'cornerstone-collective', art: 'assets/img/label/cornerstone-collective.webp' },
      { name: 'Nova Reign', tracks: 'Track 7', page: 'nova-reign', art: 'assets/img/label/nova-reign.webp' },
      { name: 'Miriam Shiloh', tracks: 'Track 8', page: 'miriam-shiloh', art: 'assets/img/label/miriam-shiloh.webp' },
      { name: 'Zaire Cole', tracks: 'Track 9', page: 'zaire-cole', art: 'assets/img/label/zaire-cole.webp' },
      { name: 'The Ebenezer Four', tracks: 'Track 10', page: 'the-ebenezer-four', art: 'assets/img/label/the-ebenezer-four.webp' },
      { name: 'Jonah Pierce', tracks: 'Track 11', page: 'jonah-pierce', art: 'assets/img/label/jonah-pierce.webp' },
      { name: 'Malik Turner', tracks: 'Track 12', page: 'malik-turner', art: 'assets/img/label/malik-turner.webp' },
      { name: 'Ember Choir', tracks: 'Track 13', page: 'ember-choir', art: 'assets/img/label/ember-choir.webp' },
      { name: 'Bars & Benediction', tracks: 'Track 14', page: 'bars-and-benediction', art: 'assets/img/label/bars-and-benediction.webp' },
      { name: 'Marisol Vega', tracks: 'Track 15', page: 'marisol-vega', art: 'assets/img/label/marisol-vega.webp' },
      { name: 'Obadiah Grant', tracks: 'Track 16', page: 'obadiah-grant', art: 'assets/img/label/obadiah-grant.webp' },
      { name: 'The Brightwell Family', tracks: 'Track 17', page: 'the-brightwell-family', art: 'assets/img/label/the-brightwell-family.webp' },
      { name: 'Celestine Ward', tracks: 'Track 18', page: 'celestine-ward', art: 'assets/img/label/celestine-ward.webp' },
      { name: 'Ezra the Scribe', tracks: 'Track 19', page: 'ezra-the-scribe', art: 'assets/img/label/ezra-the-scribe.webp' },
      { name: 'The Meridian Sound', tracks: 'Track 20', page: 'the-meridian-sound', art: 'assets/img/label/the-meridian-sound.webp' },
      { name: 'Sadie Lark', tracks: 'Track 21', page: 'sadie-lark', art: 'assets/img/label/sadie-lark.webp' },
      { name: 'Elias Thorne', tracks: 'Track 22', page: 'elias-thorne', art: 'assets/img/label/elias-thorne.webp' },
      { name: 'One Accord', tracks: 'Track 23', page: 'one-accord', art: 'assets/img/label/one-accord.webp' },
    ],
  },
  {
    slug: 'sing-o-heavens',
    kindPrefix: 'Album \u00b7 "Sing, O Heavens" \u00b7 Track ',
    groupVersions: false,
    eyebrow: '16:3 FAITH RECORDS',
    name: 'Sing, O Heavens',
    title: 'Sing, O Heavens \u2014 Of The Heavens',
    docTitle: 'Sing, O Heavens \u2014 Of The Heavens \u2014 The Label \u2014 163 Faith',
    cover: 'assets/img/label/sing-o-heavens-cover.webp',
    meta: '11 songs \u00b7 10 playable \u00b7 \u2117 2026 16:3 Faith Records',
    hubLine: 'Of The Heavens\u2019 debut album \u2014 11 songs \u00b7 10 playable',
    hubAction: 'Open the album \u2197',
    aboutNo: 'The Album',
    playLabel: 'Play the album',
    tracksBlurb: 'All eleven songs, in album order \u2014 one tap on a playable row and the album plays through from that song. The song still awaiting its final take stays listed, honestly, until it is chosen.',
    /* Durations measured at landing from the banked masters (ffprobe, 2026-12-13, house rounding). Track 5 stays '' until its activation. */
    durations: ['4:10', '3:33', '3:32', '2:56', '', '3:45', '3:38', '3:23', '2:52', '3:30', '3:50'],
    altDurations: [],
    pendingBookends: [
      { position: 'intro', title: 'Intro', artistName: 'Pastor Chico Mills \u2014 in his own voice', src: 'assets/audio/intro-163FR-360.mp3', duration: '1:13', note: 'Pastor Chico Mills opens his daughters\u2019 album in his own voice \u2014 the lean years, and how proud he is of the godly young ladies they have become \u2014 over piano and violin. He closes it himself: \u201cThanks, Jesus. 163 Faith.\u201d' },
      { position: 'outro', title: 'Outro', artistName: 'Their mom \u2014 in her own voice', note: 'Spoken closing blessing \u2014 the recording is still to come. This slot stays silent until the real recording is placed here; it is never filled with a generated voice.' },
    ],
    about: [
      'Sing, O Heavens is the debut album from Of The Heavens \u2014 eleven songs built on one command, the one Isaiah spoke first: Sing, O heavens. The title track opens the heavens, and the record walks from there \u2014 the Father joying over His own, the daughters called His, and a house learning to stand.',
      'The front of the record belongs to the duo alone. Then the house\u2019s players step in behind them, the way Psalm 68 tells it \u2014 the singers go before, the players follow after: Gideon Vale\u2019s strings on the battle song, Silas Reed soft beside the still waters, and Micah Sterling at the piano through the night song, carrying features across the back half as well.',
      'It closes the way it was built to close \u2014 the heavens declaring, and then the bonus: a song for the father of this house, sung back to him by his own. One version of every song, front to back, like a story.',
      '\u201cCommit thy works unto the LORD, and thy thoughts shall be established.\u201d \u2014 Proverbs 16:3 (KJV). That is the verse this house is named for, and it is the ground this album stands on.',
    ],
    credits: 'All songs \u2014 Of The Heavens, 16:3 Faith Records. Featured artists: Micah Sterling (Tracks 1, 7, 9, 10) \u00b7 Gideon Vale (Track 5) \u00b7 Silas Reed (Track 6). The spoken Intro is Pastor Chico Mills\u2019 own voice, recorded by him; the spoken Outro is still to be recorded by their mom, in hers. Scripture quotations are from the King James Version (public domain). No third-party samples.',
    artists: [
      { name: 'Of The Heavens', tracks: 'All 11 songs', page: 'of-the-heavens', art: 'assets/img/label/of-the-heavens.webp' },
      { name: 'Micah Sterling', tracks: 'Tracks 1 \u00b7 7 \u00b7 9 \u00b7 10 \u2014 featured', page: 'micah-sterling', art: 'assets/img/label/micah-sterling.webp' },
      { name: 'Gideon Vale', tracks: 'Track 5 \u2014 featured', page: 'gideon-vale', art: 'assets/img/label/gideon-vale.webp' },
      { name: 'Silas Reed', tracks: 'Track 6 \u2014 featured', page: 'silas-reed', art: 'assets/img/label/silas-reed.webp' },
    ],
  },
  {
    slug: 'the-sound-of-the-seventh',
    kindPrefix: 'Album \u00b7 "The Sound of the Seventh" \u00b7 Track ',
    groupVersions: false,
    eyebrow: '16:3 FAITH RECORDS',
    name: 'The Sound of the Seventh',
    title: 'The Sound of the Seventh \u2014 Jubal Banks',
    docTitle: 'The Sound of the Seventh \u2014 Jubal Banks \u2014 The Label \u2014 163 Faith',
    cover: 'assets/img/label/the-sound-of-the-seventh-cover.webp',
    meta: '10 tracks \u00b7 39:16 \u00b7 \u2117 2026 16:3 Faith Records',
    presave: { url: 'https://distrokid.com/hyperfollow/jubalbanks/the-sound-of-the-seventh', release: 'January 15, 2027' },
    hubLine: 'Jubal Banks\u2019 first album \u2014 10 tracks \u00b7 39:16',
    hubAction: 'Open the album \u2197',
    aboutNo: 'The Album',
    playLabel: 'Play the album',
    tracksBlurb: 'All ten songs are here \u2014 the album takes, one version of each song. Their other takes ride the companion album, The Sound of the Seventh \u2014 The Remix, in the same order.',
    durations: ['4:01', '3:40', '3:27', '4:16', '3:56', '4:42', '4:01', '4:01', '3:22', '3:50'],
    altDurations: [],
    about: [
      'The Sound of the Seventh is Jubal Banks\u2019 first album \u2014 ten tracks of hard rap and a tenor saxophone played like a weapon, with a sung hook on every song. Its subject is persistence: standing when the battle returns, and marching until the wall comes down.',
      'It opens with the horn\u2019s declaration and the warrior\u2019s identity, then the songs already here arrive \u2014 \u201cThe Seventh Time\u201d and \u201cThe Armor of God,\u201d each in its album take. At the center sits the valley: \u201cI Will Give You Rest,\u201d the tender original, before \u201cLook Unto Me\u201d lifts the eyes again. The back of the album is second wind and the last war cut, and it closes the way it was built to close \u2014 \u201cFinished My Course,\u201d victory through perseverance.',
      'The record is complete \u2014 all ten songs are here, each in its album take. No finished song waited for the rest of the record.',
      '\u201cCommit thy works unto the LORD, and thy thoughts shall be established.\u201d \u2014 Proverbs 16:3 (KJV). That is the verse this house is named for, and it is the ground this album stands on.',
    ],
    credits: 'All songs \u2014 Jubal Banks, 16:3 Faith Records \u00b7 Produced by Block Party. Scripture quotations are from the King James Version (public domain). No third-party samples.',
    artists: [
      { name: 'Jubal Banks', tracks: 'All 10 tracks', page: 'jubal-banks', art: 'assets/img/label/jubal-banks.webp' },
    ],
  },
  {
    slug: 'the-sound-of-the-seventh-remix',
    kindPrefix: 'Album \u00b7 "The Sound of the Seventh \u2014 The Remix" \u00b7 Track ',
    groupVersions: false,
    eyebrow: '16:3 FAITH RECORDS',
    name: 'The Sound of the Seventh \u2014 The Remix',
    title: 'The Sound of the Seventh \u2014 The Remix \u2014 Jubal Banks',
    docTitle: 'The Sound of the Seventh \u2014 The Remix \u2014 Jubal Banks \u2014 The Label \u2014 163 Faith',
    cover: 'assets/img/label/the-sound-of-the-seventh-remix-cover.webp',
    meta: '10 tracks \u00b7 37:50 \u00b7 \u2117 2026 16:3 Faith Records',
    presave: { url: 'https://distrokid.com/hyperfollow/jubalbanks1/the-sound-of-the-seventh--the-remix', release: 'January 22, 2027' },
    hubLine: 'Jubal Banks\u2019 remix album \u2014 10 tracks \u00b7 37:50',
    hubAction: 'Open the album \u2197',
    aboutNo: 'The Album',
    playLabel: 'Play the album',
    tracksBlurb: 'All ten songs are here \u2014 the other takes of the same ten songs, in the same order as the album \u2014 one version of each song, the alternate takes.',
    durations: ['3:42', '3:36', '3:38', '3:55', '3:59', '4:39', '4:03', '3:32', '3:14', '3:32'],
    altDurations: [],
    about: [
      'The Sound of the Seventh \u2014 The Remix is the companion to Jubal Banks\u2019 first album: the same ten songs, in the same order, in their other takes. Every song was recorded more than once; the album carries the main takes, and this record keeps the alternates whole.',
      'The journey is the same \u2014 the horn\u2019s declaration and the warrior\u2019s identity, the songs already here, the valley at the center, second wind and the last war cut, and the closer, \u201cFinished My Course.\u201d What changes is the performance. This house keeps both versions of Jubal\u2019s music \u2014 one on each record.',
      'The record is complete \u2014 all ten songs are here, each in its alternate take. No finished song waited for the rest of the record.',
      '\u201cCommit thy works unto the LORD, and thy thoughts shall be established.\u201d \u2014 Proverbs 16:3 (KJV). That is the verse this house is named for, and it is the ground this album stands on.',
    ],
    credits: 'All songs \u2014 Jubal Banks, 16:3 Faith Records \u00b7 Produced by Block Party. Scripture quotations are from the King James Version (public domain). No third-party samples.',
    artists: [
      { name: 'Jubal Banks', tracks: 'All 10 tracks', page: 'jubal-banks', art: 'assets/img/label/jubal-banks.webp' },
    ],
  },
  {
    slug: 'hands-that-hold-the-line',
    kindPrefix: 'Album \u00b7 "Hands That Hold the Line" \u00b7 Track ',
    groupVersions: false,
    eyebrow: '16:3 FAITH RECORDS',
    name: 'Hands That Hold the Line',
    title: 'Hands That Hold the Line \u2014 Levi Hart',
    docTitle: 'Hands That Hold the Line \u2014 Levi Hart \u2014 The Label \u2014 163 Faith',
    cover: 'assets/img/label/hands-that-hold-the-line-cover.webp',
    meta: '10 tracks \u00b7 34:24 \u00b7 \u2117 2026 16:3 Faith Records',
    presave: { url: 'https://distrokid.com/hyperfollow/levihart2/hands-that-hold-the-line', release: 'January 22, 2027' },
    hubLine: 'Levi Hart\u2019 first album \u2014 10 tracks \u00b7 34:24',
    hubAction: 'Open the album \u2197',
    aboutNo: 'The Album',
    playLabel: 'Play the album',
    tracksBlurb: 'All ten songs are here \u2014 the album takes, one version of each song. Their other takes ride the companion album, Hands That Hold the Line \u2014 The Remix, in the same order.',
    durations: ['3:37', '3:38', '3:27', '2:56', '3:42', '3:38', '3:36', '3:04', '3:22', '3:24'],
    altDurations: [],
    about: [
      'Hands That Hold the Line is Levi Hart\u2019 first album \u2014 ten tracks of piano played like a weapon: hard rhythmic keys and aggressive rap balanced by beautiful, memorable sung hooks. Its subject is the arc strength walks when mercy has had it \u2014 the war the hands were trained for, the turn at the center, and the standing that comes after.',
      'It opens with the attack \u2014 \u201cA Bow of Steel,\u201d with Gideon Vale\u2019s violin duelling the keys \u2014 and the identity record it was built around, \u201cTeach My Hands to War.\u201d The war runs through the stones and the troop until the album turns on \u201cRobed in Mercy,\u201d where the piano itself is reclothed. The back of the album is what strength looks like after mercy: broken, restored, standing fast \u2014 and it closes not with another battle but with a declaration of life, \u201cI Shall Not Die.\u201d',
      'The record is complete \u2014 all ten songs are here, each in its album take. No finished song waited for the rest of the record.',
      '\u201cCommit thy works unto the LORD, and thy thoughts shall be established.\u201d \u2014 Proverbs 16:3 (KJV). That is the verse this house is named for, and it is the ground this album stands on.',
    ],
    credits: 'All songs \u2014 Levi Hart, 16:3 Faith Records \u00b7 Produced by Block Party. Guest appearances \u2014 Gideon Vale, Titus Oyelaran, Micah Sterling, Jubal Banks and Miriam Shiloh. Scripture quotations are from the King James Version (public domain). No third-party samples.',
    artists: [
      { name: 'Levi Hart', tracks: 'All 10 tracks', page: 'levi-hart', art: 'assets/img/label/levi-hart.webp' },
    ],
  },
  {
    slug: 'hands-that-hold-the-line-remix',
    kindPrefix: 'Album \u00b7 "Hands That Hold the Line \u2014 The Remix" \u00b7 Track ',
    groupVersions: false,
    eyebrow: '16:3 FAITH RECORDS',
    name: 'Hands That Hold the Line \u2014 The Remix',
    title: 'Hands That Hold the Line \u2014 The Remix \u2014 Levi Hart',
    docTitle: 'Hands That Hold the Line \u2014 The Remix \u2014 Levi Hart \u2014 The Label \u2014 163 Faith',
    cover: 'assets/img/label/hands-that-hold-the-line-remix-cover.webp',
    meta: '10 tracks \u00b7 32:54 \u00b7 \u2117 2026 16:3 Faith Records',
    presave: { url: 'https://distrokid.com/hyperfollow/levihart2/hands-that-hold-the-line--the-remix', release: 'January 22, 2027' },
    hubLine: 'Levi Hart\u2019 remix album \u2014 10 tracks \u00b7 32:54',
    hubAction: 'Open the album \u2197',
    aboutNo: 'The Album',
    playLabel: 'Play the album',
    tracksBlurb: 'All ten songs are here \u2014 the other takes of the same ten songs, in the same order as the album \u2014 one version of each song, the alternate takes.',
    durations: ['3:26', '3:39', '3:18', '3:00', '3:15', '3:43', '3:30', '2:38', '3:07', '3:18'],
    altDurations: [],
    about: [
      'Hands That Hold the Line \u2014 The Remix is the companion to Levi Hart\u2019 first album: the same ten songs, in the same order, in their other takes. Every song was recorded more than once; the album carries the main takes, and this record keeps the alternates whole.',
      'The journey is the same \u2014 the piano attack and the identity record, the war through the stones and the troop, the turn at \u201cRobed in Mercy,\u201d the broken and restored standing of the back half, and the closer, \u201cI Shall Not Die.\u201d What changes is the performance. This house keeps both versions of Levi\u2019s music \u2014 one on each record.',
      'The record is complete \u2014 all ten songs are here, each in its alternate take. No finished song waited for the rest of the record.',
      '\u201cCommit thy works unto the LORD, and thy thoughts shall be established.\u201d \u2014 Proverbs 16:3 (KJV). That is the verse this house is named for, and it is the ground this album stands on.',
    ],
    credits: 'All songs \u2014 Levi Hart, 16:3 Faith Records \u00b7 Produced by Block Party. Guest appearances \u2014 Gideon Vale, Titus Oyelaran, Micah Sterling, Jubal Banks and Miriam Shiloh. Scripture quotations are from the King James Version (public domain). No third-party samples.',
    artists: [
      { name: 'Levi Hart', tracks: 'All 10 tracks', page: 'levi-hart', art: 'assets/img/label/levi-hart.webp' },
    ],
  },
  {
    slug: 'closer-than-the-silence',
    kindPrefix: 'Album \u00b7 "Closer Than the Silence" \u00b7 Track ',
    groupVersions: false,
    eyebrow: '16:3 FAITH RECORDS',
    name: 'Closer Than the Silence',
    title: 'Closer Than the Silence \u2014 Micah Sterling',
    docTitle: 'Closer Than the Silence \u2014 Micah Sterling \u2014 The Label \u2014 163 Faith',
    cover: 'assets/img/label/closer-than-the-silence-cover.webp',
    meta: '10 tracks \u00b7 ten songs here \u00b7 \u2117 2026 16:3 Faith Records',
    hubLine: 'Micah Sterling\u2019 first album \u2014 closer than the silence; ten songs here, one row left across the pair',
    hubAction: 'Open the album \u2197',
    aboutNo: 'The Album',
    playLabel: 'Play the album',
    tracksBlurb: 'Ten songs are here \u2014 the album takes, one version of each song. Their other takes ride the companion album, Closer Than the Silence \u2014 The Remix, in the same order \u2014 where one row still waits for its masters: across the pair, nineteen of twenty rows are banked.',
    durations: ['3:28', '3:15', '3:02', '3:43', '4:03', '2:55', '3:17', '4:17', '4:03', '3:57'],
    altDurations: [],
    about: [
      'Closer Than the Silence is Micah Sterling\u2019 first album \u2014 ten slow acoustic R&B piano ballads in the register he owns for this house: a light honeyed tenor, tender first, the soul kept light. Its subject is one thing stated ten ways \u2014 the nearness of God: closer than breath, closer than the doubt is loud, closer than the silence.',
      'It opens inside Psalm 139 \u2014 \u201cThou Art There,\u201d with Dario Mendoza \u2014 states its thesis early in \u201cCloser Still,\u201d and deepens it in \u201cYou Stayed\u201d: He did not leave, and He will not cast out. The middle of the album is held \u2014 a right hand held through fear, a soul following hard after God at the midpoint \u2014 and the final third is security: held in His hand, called by name, and waking still with Him, before the quiet close of \u201cRest in His Love.\u201d',
      'Every song on this album is here today \u2014 the last of them, \u201cYou Never Let Me Go,\u201d re-fired from its original sheet and banked on 2026-12-18. One row remains open across the pair \u2014 the companion remix album still waits on the alternate take of \u201cHeld in Thy Hand\u201d (163FR-389) \u2014 so the two albums stand at nineteen of twenty.',
      '\u201cCommit thy works unto the LORD, and thy thoughts shall be established.\u201d \u2014 Proverbs 16:3 (KJV). That is the verse this house is named for, and it is the ground this album stands on.',
    ],
    credits: 'All songs \u2014 Micah Sterling, 16:3 Faith Records \u00b7 Produced by Mother Hattie. Guest appearances \u2014 Dario Mendoza, Imani Rose, Miriam Shiloh, Silas Reed and Althea Simmons. Scripture quotations are from the King James Version (public domain). No third-party samples.',
    artists: [
      { name: 'Micah Sterling', tracks: 'All 10 tracks', page: 'micah-sterling', art: 'assets/img/label/micah-sterling.webp' },
    ],
  },
  {
    slug: 'closer-than-the-silence-remix',
    kindPrefix: 'Album \u00b7 "Closer Than the Silence \u2014 The Remix" \u00b7 Track ',
    groupVersions: false,
    eyebrow: '16:3 FAITH RECORDS',
    name: 'Closer Than the Silence \u2014 The Remix',
    title: 'Closer Than the Silence \u2014 The Remix \u2014 Micah Sterling',
    docTitle: 'Closer Than the Silence \u2014 The Remix \u2014 Micah Sterling \u2014 The Label \u2014 163 Faith',
    cover: 'assets/img/label/closer-than-the-silence-remix-cover.webp',
    meta: '10 tracks \u00b7 nine songs here, one on the way \u00b7 \u2117 2026 16:3 Faith Records',
    hubLine: 'Micah Sterling\u2019 remix album \u2014 the other takes of the same ten songs, in the same order',
    hubAction: 'Open the album \u2197',
    aboutNo: 'The Album',
    playLabel: 'Play the album',
    tracksBlurb: 'The other takes of the same ten songs, in the same order as the album \u2014 one version of each song, the alternate takes. Nine are here; one joins the moment its masters are banked.',
    durations: ['3:34', '3:15', '2:58', '3:42', '4:18', '3:05', '', '4:17', '3:53', '4:00'],
    altDurations: [],
    about: [
      'Closer Than the Silence \u2014 The Remix is the companion to Micah Sterling\u2019 first album: the same ten songs, in the same order, in their other takes. Every song was recorded more than once; the album carries the main takes, and this record keeps the alternates whole.',
      'The journey is the same \u2014 the Psalm 139 opener and the thesis, the staying and the held hand, the midpoint ballad, and the final third of security, name, morning and rest. What changes is the performance. This house keeps both versions of Micah\u2019s music \u2014 one on each record. One song, \u201cCloser Still,\u201d exists in a single master, and it rides both records whole.',
      'This album is nearly complete, and this page grows with it: songs land here one by one as they are finished \u2014 no finished song waits for the rest of the record. Nine are here today; one is on the way.',
      '\u201cCommit thy works unto the LORD, and thy thoughts shall be established.\u201d \u2014 Proverbs 16:3 (KJV). That is the verse this house is named for, and it is the ground this album stands on.',
    ],
    credits: 'All songs \u2014 Micah Sterling, 16:3 Faith Records \u00b7 Produced by Mother Hattie. Guest appearances \u2014 Dario Mendoza, Imani Rose, Miriam Shiloh, Silas Reed and Althea Simmons. Scripture quotations are from the King James Version (public domain). No third-party samples.',
    artists: [
      { name: 'Micah Sterling', tracks: 'All 10 tracks', page: 'micah-sterling', art: 'assets/img/label/micah-sterling.webp' },
    ],
  },
  {
    slug: 'cielo-abierto',
    kindPrefix: 'Album \u00b7 "Cielo Abierto" \u00b7 Track ',
    groupVersions: false,
    eyebrow: '16:3 FAITH RECORDS',
    name: 'Cielo Abierto',
    title: 'Cielo Abierto \u2014 Alondra Solana',
    docTitle: 'Cielo Abierto \u2014 Alondra Solana \u2014 The Label \u2014 163 Faith',
    cover: 'assets/img/label/cielo-abierto-cover.webp',
    meta: '10 tracks \u00b7 36:36 \u00b7 \u2117 2026 16:3 Faith Records',
    hubLine: 'Alondra Solana\u2019s first album \u2014 10 tracks \u00b7 36:36',
    hubAction: 'Open the album \u2197',
    aboutNo: 'The Album',
    playLabel: 'Play the album',
    tracksBlurb: 'All ten songs are here \u2014 the album takes, one version of each song. Their other takes ride the companion album, Cielo Abierto \u2014 The Remix, in the same order.',
    durations: ['3:36', '3:30', '3:36', '3:57', '3:54', '3:29', '3:32', '4:08', '3:36', '3:18'],
    altDurations: [],
    about: [
      'Cielo Abierto is Alondra Solana\u2019s first album \u2014 ten tracks of Spanish gospel pop, every word in Spanish: some full pop, some pure beautiful-tone ballads, built on a rich lower-register lead with a crystalline upper register and highs that soar. It is the record that opens this label\u2019s Spanish pop style.',
      'The first four tracks are Alondra alone \u2014 the open heaven of the title track, praise that gives the glory to His name, His great faithfulness sung as her vocal showcase, and a vow to sing while she lives. Then the styles open exactly as designed: Jabari Sarpong\u2019s English rap verse inside \u201cSin Miedo,\u201d Rafael Cabrera\u2019s Spanish verse on \u201cArde en Mí,\u201d and three Spanish singers \u2014 Marisol Vega on the duet ballad, Valentina Rojas at the worship summit, and Camila Serrano beside the rivers of living water. It closes with Alondra entirely alone: \u201cAmén.\u201d',
      'The record is complete \u2014 all ten songs are here, each in its album take. No finished song waited for the rest of the record.',
      '\u201cCommit thy works unto the LORD, and thy thoughts shall be established.\u201d \u2014 Proverbs 16:3 (KJV). That is the verse this house is named for, and it is the ground this album stands on.',
    ],
    credits: 'All songs \u2014 Alondra Solana, 16:3 Faith Records \u00b7 Produced by Casa Dorada \u2014 16:3 Faith Records. Guest appearances \u2014 Jabari Sarpong, Rafael Cabrera, Marisol Vega, Valentina Rojas and Camila Serrano. Scripture quotations are from the King James Version (public domain). No third-party samples.',
    artists: [
      { name: 'Alondra Solana', tracks: 'All 10 tracks', page: 'alondra-solana', art: 'assets/img/label/alondra-solana.webp' },
    ],
  },
  {
    slug: 'cielo-abierto-remix',
    kindPrefix: 'Album \u00b7 "Cielo Abierto \u2014 The Remix" \u00b7 Track ',
    groupVersions: false,
    eyebrow: '16:3 FAITH RECORDS',
    name: 'Cielo Abierto \u2014 The Remix',
    title: 'Cielo Abierto \u2014 The Remix \u2014 Alondra Solana',
    docTitle: 'Cielo Abierto \u2014 The Remix \u2014 Alondra Solana \u2014 The Label \u2014 163 Faith',
    cover: 'assets/img/label/cielo-abierto-remix-cover.webp',
    meta: '10 tracks \u00b7 43:16 \u00b7 \u2117 2026 16:3 Faith Records',
    hubLine: 'Alondra Solana\u2019s remix album \u2014 10 tracks \u00b7 43:16',
    hubAction: 'Open the album \u2197',
    aboutNo: 'The Album',
    playLabel: 'Play the album',
    tracksBlurb: 'All ten songs are here \u2014 the other takes of the same ten songs, in the same order as the album \u2014 one version of each song, the alternate takes.',
    durations: ['4:42', '4:17', '4:14', '4:18', '3:56', '4:10', '4:24', '4:37', '4:19', '4:19'],
    altDurations: [],
    about: [
      'Cielo Abierto \u2014 The Remix is the companion to Alondra Solana\u2019s first album: the same ten songs, in the same order, in their other takes. Every song was recorded more than once; the album carries the main takes, and this record keeps the alternates whole.',
      'The journey is the same \u2014 the open heaven and the glory given to His name, the great faithfulness and the vow to sing, the two rap verses and the three Spanish singers, and the lone \u201cAmén\u201d at the end. What changes is the performance. This house keeps both versions of Alondra\u2019s music \u2014 one on each record.',
      'The record is complete \u2014 all ten songs are here, each in its alternate take. No finished song waited for the rest of the record.',
      '\u201cCommit thy works unto the LORD, and thy thoughts shall be established.\u201d \u2014 Proverbs 16:3 (KJV). That is the verse this house is named for, and it is the ground this album stands on.',
    ],
    credits: 'All songs \u2014 Alondra Solana, 16:3 Faith Records \u00b7 Produced by Casa Dorada \u2014 16:3 Faith Records. Guest appearances \u2014 Jabari Sarpong, Rafael Cabrera, Marisol Vega, Valentina Rojas and Camila Serrano. Scripture quotations are from the King James Version (public domain). No third-party samples.',
    artists: [
      { name: 'Alondra Solana', tracks: 'All 10 tracks', page: 'alondra-solana', art: 'assets/img/label/alondra-solana.webp' },
    ],
  },
  {
    slug: 'eighty-years-at-the-table',
    kindPrefix: 'Album \u00b7 "Eighty Years at the Table" \u00b7 Track ',
    groupVersions: false,
    eyebrow: '16:3 FAITH RECORDS',
    name: 'Eighty Years at the Table',
    title: 'Eighty Years at the Table \u2014 June Abernathy',
    docTitle: 'Eighty Years at the Table \u2014 June Abernathy \u2014 The Label \u2014 163 Faith',
    cover: 'assets/img/label/eighty-years-at-the-table-cover.webp',
    meta: '10 tracks \u00b7 39:27 \u00b7 \u2117 2026 16:3 Faith Records',
    hubLine: 'June Abernathy\u2019s first album \u2014 10 tracks \u00b7 39:27',
    hubAction: 'Open the album \u2197',
    aboutNo: 'The Album',
    playLabel: 'Play the album',
    tracksBlurb: 'All ten songs are here \u2014 the album takes, one version of each song. Their other takes ride the companion album, Eighty Years at the Table \u2014 The Remix, in the same order.',
    durations: ['3:57', '3:43', '4:20', '3:43', '4:29', '4:07', '3:58', '3:37', '3:54', '3:39'],
    altDurations: [],
    about: [
      'Eighty Years at the Table is June Abernathy\u2019s first album \u2014 ten tracks of pure country testimony: fiddle, pedal steel, banjo, parlor piano and an elder alto setting eighty years of faith on the table for the children. No rap anywhere on this record, by any voice \u2014 its hardness is the country kind: truth told plain by a woman who has buried loved ones and kept singing.',
      'It opens at the table, where the charge is laid on the teller herself, and her placed debut \u201cTell the Children\u201d issues it. Then the elders speak \u2014 Lorene Calloway at the same table \u2014 and the stories walk the life: the field that wouldn\u2019t rain, the valley where the night shines as the day, the little hills rejoicing, the little church at the head of the holler, and the family gathered in blood harmony. It hands mercy down to children\u2019s children, and closes with the only boast an eighty-year teller has left: her name is written in heaven.',
      'The record is complete \u2014 all ten songs are here, each in its album take. No finished song waited for the rest of the record.',
      '\u201cCommit thy works unto the LORD, and thy thoughts shall be established.\u201d \u2014 Proverbs 16:3 (KJV). That is the verse this house is named for, and it is the ground this album stands on.',
    ],
    credits: 'All songs \u2014 June Abernathy, 16:3 Faith Records \u00b7 Produced by Rosin & Ivory. Guest appearances \u2014 Lorene Calloway, Garrett Mercer, Wyatt Pruitt, Ida Pennington and Beau & Daisy Larkin. Scripture quotations are from the King James Version (public domain). No third-party samples.',
    artists: [
      { name: 'June Abernathy', tracks: 'All 10 tracks', page: 'june-abernathy', art: 'assets/img/label/june-abernathy.webp' },
    ],
  },
  {
    slug: 'eighty-years-at-the-table-remix',
    kindPrefix: 'Album \u00b7 "Eighty Years at the Table \u2014 The Remix" \u00b7 Track ',
    groupVersions: false,
    eyebrow: '16:3 FAITH RECORDS',
    name: 'Eighty Years at the Table \u2014 The Remix',
    title: 'Eighty Years at the Table \u2014 The Remix \u2014 June Abernathy',
    docTitle: 'Eighty Years at the Table \u2014 The Remix \u2014 June Abernathy \u2014 The Label \u2014 163 Faith',
    cover: 'assets/img/label/eighty-years-at-the-table-remix-cover.webp',
    meta: '10 tracks \u00b7 40:01 \u00b7 \u2117 2026 16:3 Faith Records',
    hubLine: 'June Abernathy\u2019s remix album \u2014 10 tracks \u00b7 40:01',
    hubAction: 'Open the album \u2197',
    aboutNo: 'The Album',
    playLabel: 'Play the album',
    tracksBlurb: 'All ten songs are here \u2014 the other takes of the same ten songs, in the same order as the album \u2014 one version of each song, the alternate takes.',
    durations: ['4:12', '3:30', '4:22', '4:16', '5:06', '3:41', '4:03', '3:28', '3:52', '3:31'],
    altDurations: [],
    about: [
      'Eighty Years at the Table \u2014 The Remix is the companion to June Abernathy\u2019s first album: the same ten songs, in the same order, in their other takes. Every song was recorded more than once; the album carries the main takes, and this record keeps the alternates whole.',
      'The journey is the same \u2014 the table and the charge, the elders and the field, the valley and the hills, the little church and the family, mercy handed down and the name written in heaven. What changes is the performance. This house keeps both versions of June\u2019s music \u2014 one on each record.',
      'The record is complete \u2014 all ten songs are here, each in its alternate take. No finished song waited for the rest of the record.',
      '\u201cCommit thy works unto the LORD, and thy thoughts shall be established.\u201d \u2014 Proverbs 16:3 (KJV). That is the verse this house is named for, and it is the ground this album stands on.',
    ],
    credits: 'All songs \u2014 June Abernathy, 16:3 Faith Records \u00b7 Produced by Rosin & Ivory. Guest appearances \u2014 Lorene Calloway, Garrett Mercer, Wyatt Pruitt, Ida Pennington and Beau & Daisy Larkin. Scripture quotations are from the King James Version (public domain). No third-party samples.',
    artists: [
      { name: 'June Abernathy', tracks: 'All 10 tracks', page: 'june-abernathy', art: 'assets/img/label/june-abernathy.webp' },
    ],
  },
  {
    slug: 'rita-and-kevin',
    kindPrefix: 'Album \u00b7 "Rita & Kevin" \u00b7 Track ',
    groupVersions: false,
    eyebrow: '16:3 FAITH RECORDS PRESENTS',
    classification: 'A SPECIAL DEDICATION',
    /* FAMILY-ONLY (founder order 2026-12-18, minutes after this
       release landed): the dedication is UNLISTED — the hub wall
       and the artist pages skip its card, and the record lives on
       its direct link alone (#/records/rita-and-kevin), for the
       family. The entry, its page and its songs stay fully live
       for anyone holding the link; only the public pointers go. */
    hideFromListings: true,
    /* PENDING-FOUNDER-APPROVAL — the dedication wording lives in this ONE field and nowhere else in the payload. If the founder edits it, swap these three lines and nothing else moves. */
    dedicationBlock: [
      'DEDICATED TO MY PARENTS',
      'Rita and Kevin Mills',
      'With love, your son, Jeremy.',
    ],
    billingBlock: [
      'A Dedication',
      'In honor of Rita and Kevin Mills.',
      'Performed by Miriam Shiloh and Silas Reed',
      'Produced by Mother Hattie',
      '16:3 Faith Records',
    ],
    name: 'Rita & Kevin',
    title: 'Rita & Kevin \u2014 A Dedication',
    docTitle: 'Rita & Kevin \u2014 A Dedication \u2014 The Label \u2014 163 Faith',
    cover: 'assets/img/label/rita-and-kevin-cover.webp',
    meta: '2 songs \u00b7 8:49 \u00b7 \u2117 2026 16:3 Faith Records',
    hubLine: 'A son\u2019s dedication to his parents \u2014 Miriam Shiloh for Rita, Silas Reed for Kevin \u00b7 2 songs \u00b7 8:49',
    hubAction: 'Open the dedication \u2197',
    aboutNo: 'The Dedication',
    playLabel: 'Play the dedication',
    tracksBlurb: 'Two songs, in order \u2014 one tap on a row and the dedication plays through from that song. At the head of the record one place is held: the son\u2019s own intro, in his own voice, still to be recorded.',
    durations: [
     '4:22',
     '4:27',
    ],
    altDurations: [],
    pendingBookends: [
      {
        position: 'intro',
        title: 'Intro',
        hideUntilReady: true,
        artistName: 'Pastor Chico Mills \u2014 in his own voice',
        note: 'Jeremy opens the dedication to his parents in his own voice \u2014 the recording is still to come. This slot stays silent until the real recording is placed here; it is never filled with a generated voice.',
      },
    ],
    about: [
      'Rita & Kevin is a dedication \u2014 a son standing up to thank God for his parents out loud. The frame is the commandment itself: \u201cHonour thy father and thy mother\u201d (Exodus 20:12). Jeremy Mills was raised at their table; this record is that table, set to music.',
      '\u201cRita\u201d is Miriam Shiloh\u2019s song for his mom, built on Proverbs 31:28 \u2014 \u201cHer children arise up, and call her blessed.\u201d Jesse and Jeremy both rise in the chorus, and the song keeps the count the way she never did: every prayer, every mile, every last-of-anything she would have given away. \u201cKevin\u201d is Silas Reed\u2019s song for his dad, built on Proverbs 4:1 \u2014 every lecture a boy once endured, heard again by the man he became as love in a strong man\u2019s voice.',
      'Both songs come off the Mother Hattie chair \u2014 parlor piano, soft organ, low strings \u2014 and both carry the founder\u2019s own spoken words inside them: the dedication at the open, \u201cYour son, Jeremy loves you, so this is a song dedicated to you,\u201d and, as the last sound on each record, \u201cMerry Christmas \u2014 and Jeremy loves you!\u201d At the head of the release one slot still waits: Jeremy\u2019s own intro, in his own voice, recorded by him and no one else \u2014 it joins the record the day he lays it down, and nothing here waits on it.',
      '\u201cCommit thy works unto the LORD, and thy thoughts shall be established.\u201d \u2014 Proverbs 16:3 (KJV). That is the verse this house is named for, and it is the ground this dedication stands on.',
    ],
    credits: 'Rita \u2014 Miriam Shiloh \u00b7 Kevin \u2014 Silas Reed \u00b7 both produced from the Mother Hattie chair, 16:3 Faith Records. Scripture quotations are from the King James Version (public domain). No third-party samples.',
    artists: [
      { name: 'Miriam Shiloh', tracks: 'Track 1 \u2014 \u201cRita,\u201d for his mom', page: 'miriam-shiloh', art: 'assets/img/label/miriam-shiloh.webp' },
      { name: 'Silas Reed', tracks: 'Track 2 \u2014 \u201cKevin,\u201d for his dad', page: 'silas-reed', art: 'assets/img/label/silas-reed.webp' },
    ],
  },
  {
    slug: 'more-of-you',
    kindPrefix: 'Album \u00b7 "More of You" \u00b7 Track ',
    groupVersions: false,
    eyebrow: '16:3 FAITH RECORDS',
    name: 'More of You',
    title: 'More of You \u2014 Miriam Shiloh',
    docTitle: 'More of You \u2014 Miriam Shiloh \u2014 The Label \u2014 163 Faith',
    cover: 'assets/img/label/more-of-you-cover.webp',
    meta: '10 tracks \u00b7 39:42 \u00b7 \u2117 2026 16:3 Faith Records',
    hubLine: 'Miriam Shiloh\u2019s first album \u2014 10 tracks \u00b7 39:42',
    hubAction: 'Open the album \u2197',
    aboutNo: 'The Album',
    playLabel: 'Play the album',
    tracksBlurb: 'All ten songs are here \u2014 the album takes, one version of each song. Their other takes ride the companion album, More of You \u2014 The Remix, in the same order.',
    durations: ['4:45', '3:19', '3:49', '3:16', '4:05', '4:12', '3:43', '4:30', '3:59', '4:04'],
    altDurations: [],
    about: [
      'More of You is Miriam Shiloh\u2019s first album \u2014 ten worship ballads from the roster\u2019s altar-call voice: a soaring mezzo, unhurried, made for the quiet end of the service when the room goes still. Its thesis is her debut\u2019s own sentence \u2014 \u201cHe must increase, but I must decrease\u201d (John 3:30) \u2014 and every song on the record is a room inside it.',
      'It opens with her placed debut, \u201cMore of You (He Must Increase),\u201d and \u201cYet Not I\u201d answers it \u2014 the exchanged life, Christ living in her. Amara Grace joins her on \u201cWhere Two Agree,\u201d the duet the house first heard on The One, come home to her own record; \u201cWe Are the Clay\u201d rests in the Potter\u2019s hands; and \u201cAlways You\u201d \u2014 her solo devotion from The One \u2014 stands at the record\u2019s heart. Levi Hart sits at the piano for \u201cBe Still\u201d; Gideon Vale lays the bow of his war record down at this altar; June Abernathy \u2014 eighty years at her table \u2014 meets her at the altar; \u201cThou Wilt Not Despise\u201d brings the broken and contrite heart; and Of The Heavens stand beside her for the close: \u201cHe Is Here.\u201d',
      'The record is complete \u2014 all ten songs are here, each in its album take. No finished song waited for the rest of the record.',
      '\u201cCommit thy works unto the LORD, and thy thoughts shall be established.\u201d \u2014 Proverbs 16:3 (KJV). That is the verse this house is named for, and it is the ground this album stands on.',
    ],
    credits: 'All songs \u2014 Miriam Shiloh, 16:3 Faith Records \u00b7 Produced by Mother Hattie. Guest appearances \u2014 Amara Grace, Levi Hart, Gideon Vale, June Abernathy and Of The Heavens. Scripture quotations are from the King James Version (public domain). No third-party samples.',
    artists: [
      { name: 'Miriam Shiloh', tracks: 'All 10 tracks', page: 'miriam-shiloh', art: 'assets/img/label/miriam-shiloh.webp' },
    ],
  },
  {
    slug: 'more-of-you-remix',
    kindPrefix: 'Album \u00b7 "More of You \u2014 The Remix" \u00b7 Track ',
    groupVersions: false,
    eyebrow: '16:3 FAITH RECORDS',
    name: 'More of You \u2014 The Remix',
    title: 'More of You \u2014 The Remix \u2014 Miriam Shiloh',
    docTitle: 'More of You \u2014 The Remix \u2014 Miriam Shiloh \u2014 The Label \u2014 163 Faith',
    cover: 'assets/img/label/more-of-you-remix-cover.webp',
    meta: '10 tracks \u00b7 40:53 \u00b7 \u2117 2026 16:3 Faith Records',
    hubLine: 'Miriam Shiloh\u2019s remix album \u2014 10 tracks \u00b7 40:53',
    hubAction: 'Open the album \u2197',
    aboutNo: 'The Album',
    playLabel: 'Play the album',
    tracksBlurb: 'All ten songs are here — the other takes of the same ten songs, in the same order as the album — one version of each song, the alternate takes.',
    durations: ['3:36', '3:47', '4:05', '4:12', '3:47', '4:16', '4:28', '4:38', '4:07', '3:57'],
    altDurations: [],
    about: [
      'More of You \u2014 The Remix is the companion to Miriam Shiloh\u2019s first album: the same ten songs, in the same order, in their other takes. Every song was recorded more than once; the album carries the main takes, and this record keeps the alternates whole.',
      'The journey is the same \u2014 the thesis and the exchanged life, the duet and the Potter\u2019s hands, the devotion at the heart and the stillness, the bow laid down and the two generations at the altar, the contrite heart and the presence that closes it. What changes is the performance. This house keeps both versions of Miriam\u2019s music \u2014 one on each record.',
      'The record is complete \u2014 all ten songs are here, each in its alternate take. No finished song waited for the rest of the record.',
      '\u201cCommit thy works unto the LORD, and thy thoughts shall be established.\u201d \u2014 Proverbs 16:3 (KJV). That is the verse this house is named for, and it is the ground this album stands on.',
    ],
    credits: 'All songs \u2014 Miriam Shiloh, 16:3 Faith Records \u00b7 Produced by Mother Hattie. Guest appearances \u2014 Amara Grace, Levi Hart, Gideon Vale, June Abernathy and Of The Heavens. Scripture quotations are from the King James Version (public domain). No third-party samples.',
    artists: [
      { name: 'Miriam Shiloh', tracks: 'All 10 tracks', page: 'miriam-shiloh', art: 'assets/img/label/miriam-shiloh.webp' },
    ],
  },
  {
    slug: '163-faith-all-stars',
    kindPrefix: 'Album \u00b7 "16:3 Faith All Stars" \u00b7 Track ',
    groupVersions: false,
    eyebrow: 'BLOCK PARTY PRESENTS',
    name: '16:3 Faith All Stars',
    title: 'Block Party Presents: 16:3 Faith All Stars',
    docTitle: 'Block Party Presents: 16:3 Faith All Stars \u2014 The Label \u2014 163 Faith',
    cover: 'assets/img/label/all-stars-cover.webp',
    meta: '12 tracks \u00b7 41:44 \u00b7 \u2117 2026 16:3 Faith Records',
    hubLine: 'The whole roster on one Block Party album \u2014 one producer, every weapon in the house \u2014 12 tracks \u00b7 41:44',
    hubAction: 'Open the album \u2197',
    aboutNo: 'The Album',
    playLabel: 'Play the album',
    tracksBlurb: 'One version of each song \u2014 the album takes. All twelve are here: the five placed keepers that already stand on their owners\u2019 own albums, the five commissions cut for this record, and the two Wave B voices, Adaeze Okafor and Kwame Asante.',
    durations: ['3:42', '3:57', '3:38', '4:16', '3:07', '3:12', '3:37', '4:03', '2:56', '2:41', '2:43', '3:52'],
    altDurations: [],
    about: [
      'Block Party Presents: 16:3 Faith All Stars is the house album \u2014 one producer, the whole roster as the cast. Block Party, the flagship chair of this label\u2019s bench, produces the record, and the artists bring their signature weapons: Gideon Vale\u2019s violin, Levi Hart\u2019s piano, Jubal Banks\u2019 saxophone, and the duo\u2019s two voices, every one of them standing on the same beat.',
      'All twelve of its songs are here. The placed keepers carry the house standard: Gideon\u2019s \u201cI\u2019m Coming to War With These Strings,\u201d Levi\u2019s \u201cHigher Than I\u201d and \u201cTeach My Hands to War,\u201d Jubal\u2019s \u201cThe Armor of God,\u201d and the duo\u2019s \u201cHaving Done All, Stand\u201d \u2014 each standing here on the same master that stands on its owner\u2019s own album. Around them stand the commissions cut for this record: Levi and Jubal trading verses on \u201cTwo Weapons,\u201d Gideon over the duo on \u201cStrings Over the House,\u201d Silas Reed\u2019s war cut, Keziah Lawson and Tamara Eze back to back, and the full-cast finale, \u201cThe Whole House.\u201d',
      'The final two \u2014 Adaeze Okafor\u2019s \u201cPraise in the Dance\u201d and Kwame Asante\u2019s \u201cWith All My Might,\u201d the Wave B voices \u2014 took their places the hour their masters banked. No finished song waited for the rest of the record.',
      '\u201cCommit thy works unto the LORD, and thy thoughts shall be established.\u201d \u2014 Proverbs 16:3 (KJV). That is the verse this house is named for, and it is the ground this album stands on.',
    ],
    credits: 'All songs \u2014 16:3 Faith Records \u00b7 Produced by Block Party \u2014 16:3 Faith Records \u00b7 Album catalog 163FR-361. Scripture quotations are from the King James Version (public domain). No third-party samples.',
    artists: [
      { name: 'Levi Hart', tracks: 'Tracks 1 \u00b7 3 \u00b7 7 \u00b7 12', page: 'levi-hart', art: 'assets/img/label/levi-hart.webp' },
      { name: 'Gideon Vale', tracks: 'Tracks 2 \u00b7 8 \u00b7 12', page: 'gideon-vale', art: 'assets/img/label/gideon-vale.webp' },
      { name: 'Jubal Banks', tracks: 'Tracks 4 \u00b7 7 \u00b7 12', page: 'jubal-banks', art: 'assets/img/label/jubal-banks.webp' },
      { name: 'Adaeze Okafor', tracks: 'Track 5', page: 'adaeze-okafor', art: 'assets/img/label/adaeze-okafor.webp' },
      { name: 'Kwame Asante', tracks: 'Track 6', page: 'kwame-asante', art: 'assets/img/label/kwame-asante.webp' },
      { name: 'Of The Heavens', tracks: 'Tracks 8 \u00b7 9', page: 'of-the-heavens', art: 'assets/img/label/of-the-heavens.webp' },
      { name: 'Silas Reed', tracks: 'Tracks 10 \u00b7 12', page: 'silas-reed', art: 'assets/img/label/silas-reed.webp' },
      { name: 'Keziah Lawson', tracks: 'Track 11', page: 'keziah-lawson', art: 'assets/img/label/keziah-lawson.webp' },
      { name: 'Tamara Eze', tracks: 'Track 11', page: 'tamara-eze', art: 'assets/img/label/tamara-eze.webp' },
      { name: 'Bars & Benediction', tracks: 'Track 12', page: 'bars-and-benediction', art: 'assets/img/label/bars-and-benediction.webp' },
    ],
  },
  {
    slug: 'every-instrument-in-the-house',
    kindPrefix: 'Album \u00b7 "Every Instrument in the House" \u00b7 Track ',
    groupVersions: false,
    eyebrow: '16:3 FAITH RECORDS',
    name: 'Every Instrument in the House',
    title: 'Every Instrument in the House \u2014 Titus Oyelaran',
    docTitle: 'Every Instrument in the House \u2014 Titus Oyelaran \u2014 The Label \u2014 163 Faith',
    cover: 'assets/img/label/every-instrument-in-the-house-cover.webp',
    meta: '16 tracks \u00b7 50:59 \u00b7 \u2117 2026 16:3 Faith Records',
    hubLine: 'Titus Oyelaran\u2019s debut album \u2014 16 tracks \u00b7 50:59',
    hubAction: 'Open the album ↗',
    aboutNo: 'The Album',
    playLabel: 'Play the album',
    tracksBlurb: 'All sixteen songs are here \u2014 the album takes, one version of each song. Their other takes ride the companion album, Every Instrument in the House \u2014 The Remix, in the same order.',
    durations: ['3:00', '2:45', '3:13', '3:16', '3:03', '3:31', '3:38', '3:09', '3:10', '3:01', '2:58', '2:58', '3:33', '3:01', '3:33', '3:10'],
    altDurations: [],
    about: [
      'Every Instrument in the House is Titus Oyelaran\u2019s debut album \u2014 sixteen tracks, sixteen instruments, one rapper. Titus rotated every chair in his father\u2019s nine-piece church band before he ever touched a microphone, and this record calls the whole board in: every track is built around one lead instrument played hard and front \u2014 the instrument testifying as a second witness beside his bars and his sung hooks \u2014 over Block Party production, war drums and deep rounded bass.',
      'It opens on the hill of God with the flute \u2014 \u201cPipe in the Company,\u201d the company of prophets coming down from the high place, and the errand-runner turned into another man. Then the board answers chair by chair: Levi Hart\u2019s piano, Odell Harrington\u2019s saxophone, Gideon Vale\u2019s violin, the cello and the harp, Miles Okonkwo\u2019s trumpet, the guitar of ten strings, Booker Tate\u2019s organ, the drums, the bass, the clarinet, the trombone, the banjo at morning, the mandolin \u2014 until the record closes where music itself begins, at Genesis 4:21: Leroy Ruffin\u2019s harmonica on \u201cHandle the Harp and Organ,\u201d the father of all such as handle them.',
      'The record is complete \u2014 all sixteen songs are here, each in its album take. No finished song waited for the rest of the record.',
      '\u201cCommit thy works unto the LORD, and thy thoughts shall be established.\u201d \u2014 Proverbs 16:3 (KJV). That is the verse this house is named for, and it is the ground this album stands on.',
    ],
    credits: 'All songs \u2014 Titus Oyelaran, 16:3 Faith Records \u00b7 Produced by Block Party. Guest appearances \u2014 Keiko Mori, Levi Hart, Odell Harrington, Gideon Vale, Tom\u00e1s Aguirre, Mairead Sullivan, Miles Okonkwo, Obed Ncube, Booker Tate, Alvin Thibodeaux, Ephraim Morrow, Sidney Cresswell, Grover Landry, Ida Pennington, Angelo Benedetti and Leroy Ruffin \u2014 the chair-holder for each track\u2019s instrument, featured in its title. Scripture quotations are from the King James Version (public domain). No third-party samples.',
    artists: [
      { name: 'Titus Oyelaran', tracks: 'All 16 tracks', page: 'titus-oyelaran', art: 'assets/img/label/every-instrument-in-the-house-cover.webp' },
    ],
  },
  {
    slug: 'every-instrument-in-the-house-remix',
    kindPrefix: 'Album \u00b7 "Every Instrument in the House \u2014 The Remix" \u00b7 Track ',
    groupVersions: false,
    eyebrow: '16:3 FAITH RECORDS',
    name: 'Every Instrument in the House \u2014 The Remix',
    title: 'Every Instrument in the House \u2014 The Remix \u2014 Titus Oyelaran',
    docTitle: 'Every Instrument in the House \u2014 The Remix \u2014 Titus Oyelaran \u2014 The Label \u2014 163 Faith',
    cover: 'assets/img/label/every-instrument-in-the-house-remix-cover.webp',
    meta: '16 tracks \u00b7 51:52 \u00b7 \u2117 2026 16:3 Faith Records',
    hubLine: 'Titus Oyelaran\u2019s remix album \u2014 16 tracks \u00b7 51:52',
    hubAction: 'Open the album ↗',
    aboutNo: 'The Album',
    playLabel: 'Play the album',
    tracksBlurb: 'All sixteen songs are here \u2014 the other takes of the same sixteen songs, in the same order as the album \u2014 one version of each song, the alternate takes.',
    durations: ['3:22', '2:48', '3:09', '3:33', '3:18', '3:46', '3:16', '3:04', '3:15', '2:50', '3:06', '2:58', '3:40', '3:01', '3:21', '3:25'],
    altDurations: [],
    about: [
      'Every Instrument in the House \u2014 The Remix is the companion to Titus Oyelaran\u2019s debut album: the same sixteen songs, in the same order, in their other takes. Every song was recorded more than once; the album carries the main takes, and this record keeps the alternates whole.',
      'The journey is the same \u2014 the flute and the company of prophets, the board answering chair by chair, the organ and the drums, the banjo at morning, and the harmonica closing at the first musician in Scripture. What changes is the performance. This house keeps both versions of Titus\u2019 music \u2014 one on each record.',
      'The record is complete \u2014 all sixteen songs are here, each in its alternate take. No finished song waited for the rest of the record.',
      '\u201cCommit thy works unto the LORD, and thy thoughts shall be established.\u201d \u2014 Proverbs 16:3 (KJV). That is the verse this house is named for, and it is the ground this album stands on.',
    ],
    credits: 'All songs \u2014 Titus Oyelaran, 16:3 Faith Records \u00b7 Produced by Block Party. Guest appearances \u2014 Keiko Mori, Levi Hart, Odell Harrington, Gideon Vale, Tom\u00e1s Aguirre, Mairead Sullivan, Miles Okonkwo, Obed Ncube, Booker Tate, Alvin Thibodeaux, Ephraim Morrow, Sidney Cresswell, Grover Landry, Ida Pennington, Angelo Benedetti and Leroy Ruffin \u2014 the chair-holder for each track\u2019s instrument, featured in its title. Scripture quotations are from the King James Version (public domain). No third-party samples.',
    artists: [
      { name: 'Titus Oyelaran', tracks: 'All 16 tracks', page: 'titus-oyelaran', art: 'assets/img/label/every-instrument-in-the-house-remix-cover.webp' },
    ],
  },
];

/* An album's rows, derived from RELEASES by kind prefix (see the
   ALBUMS note). Returns [{ rel, alt }] in album order — alt is the
   Version 2 card for grouped releases, else null. */
function albumRows(album) {
  const found = [];
  RELEASES.forEach((rel) => {
    if (!rel.kind || !rel.kind.startsWith(album.kindPrefix)) return;
    const n = parseInt(rel.kind.slice(album.kindPrefix.length), 10);
    if (Number.isFinite(n)) found.push({ n, rel });
  });
  found.sort((a, b) => a.n - b.n);
  if (!album.groupVersions) return found.map((f) => ({ rel: f.rel, alt: null }));
  const songs = [];
  found.forEach((f) => {
    const last = songs[songs.length - 1];
    if (last && f.rel.catalog && last.rel.catalog === f.rel.catalog) last.alt = f.rel;
    else songs.push({ rel: f.rel, alt: null });
  });
  return songs;
}

/* ================= ARTIST PAGES DATA =================
   One data file carries every act's page: bio, identity, story,
   sound, Scripture anchor, members, releases with play fields.
   Built from the roster record (ROSTER.md + DEBUT-SINGLE files +
   ARTIST.md) by the packet's build_data.mjs; Scripture text is
   injected from the banked KJV chapter files, byte-exact.
   A release's play field is the ONLY play truth on an artist page:
   { state: 'playable', src } renders a real play control wired to
   the house Player; anything else renders NOT YET PLAYABLE. The
   duo's single flips by a named landing step that sets its play
   field once the single wiring is verified live — never by
   implication, never by editing this module. */
/* ================= NEW RELEASES (settled verdicts 2026-12-19) =================
   The hub's New Releases section: ONE heading, nine genre rows in the
   settled order, every Original + Remix album pair collapsed into ONE
   family card. No strip, no duplicate cards. Design:
   fresh-build/new-releases-genre/DESIGN.md §10 (the amendment).

   CHRONOLOGY: every release carries explicit curated metadata —
   genre row, familyId, edition, and siteReleasedAt: the date the
   release actually went live ON THIS SITE, sourced from the verified
   landing record (lane-keeper-state + the goal's landing records).
   Never a DistroKid street date, never array position, never a file
   time, never a catalog number. Sorting is by siteReleasedAt, newest
   first; a family's card rides its NEWEST edition's date, so a Remix
   that lands after its Original returns the family to the front of
   its row under an honest NEW REMIX marker.

   UNCONFIRMED CHRONOLOGY: an edition whose site date the landing
   record does not evidence carries siteReleasedAt: null. A family
   with no confirmed Original date does NOT enter New Releases — it
   keeps its full place in The Albums wall (the complete catalog)
   until its date is established, and validateReleaseMeta() flags it
   loudly. It is never silently misfiled and never given a guessed
   date.

   GENRE: assigned per release below, curated from the act's lane and
   the album's own facts. SOUND_ACTS is NOT used for this — it is a
   discovery-shelf classification (it shelves Jubal Banks under
   jazz-blues for his saxophone; his album is a rap record). The
   sound taxonomy itself is untouched; Worship & Gospel is ONE row
   here (worship + gospel-choir) over the same underlying sounds. */
const RELEASE_ROWS = [
  { key: 'rap', no: '01', label: 'Rap / Hip-Hop' },
  { key: 'worship', no: '02', label: 'Worship & Gospel' },
  { key: 'country', no: '03', label: 'Country' },
  { key: 'rnb', no: '04', label: 'R&B / Soul' },
  { key: 'latino', no: '05', label: 'Latino' },
  { key: 'afrobeats', no: '06', label: 'Afrobeats' },
  { key: 'jazz-blues', no: '07', label: 'Jazz / Blues' },
  { key: 'lofi', no: '08', label: 'Lo-Fi' },
  { key: 'collections', no: '09', label: 'Label Collections' },
];

/* Keyed by the family's Original slug (or the standalone album's
   slug). familyId is that same slug. editions.original.siteReleasedAt
   is the date the Original's album page went live on the site;
   editions.remix likewise for the Remix page. The dedication
   (rita-and-kevin) is deliberately absent: it stays hidden from
   listings, here as everywhere. */
const ALBUM_RELEASE_META = {
  'the-one': { row: 'collections', familyId: 'the-one', editions: { original: { siteReleasedAt: '2026-12-06' } } },
  '163-faith-christmas': { row: 'worship', familyId: '163-faith-christmas', editions: { original: { siteReleasedAt: null } } }, /* UNCONFIRMED: site-landing payload built 2026-12-06, EP standing on the site by 2026-12-12; the landing record carries no commit date — catalog-only until established */
  'war-with-these-strings': { row: 'rap', familyId: 'war-with-these-strings', editions: { original: { siteReleasedAt: null } } }, /* UNCONFIRMED: in the landing chain 2026-12-11 not yet live; album page playing in full 2026-12-13 — no landing date in the record — catalog-only until established */
  'sing-o-heavens': { row: 'worship', familyId: 'sing-o-heavens', editions: { original: { siteReleasedAt: '2026-12-13' } } },
  'the-one-volume-2': { row: 'collections', familyId: 'the-one-volume-2', editions: { original: { siteReleasedAt: '2026-12-13' } } },
  'the-sound-of-the-seventh': { row: 'rap', familyId: 'the-sound-of-the-seventh', editions: { original: { siteReleasedAt: '2026-12-17T03:04' }, remix: { siteReleasedAt: '2026-12-17T03:04' } } },
  'hands-that-hold-the-line': { row: 'rap', familyId: 'hands-that-hold-the-line', editions: { original: { siteReleasedAt: '2026-12-17T15:51' }, remix: { siteReleasedAt: '2026-12-17T15:51' } } },
  'closer-than-the-silence': { row: 'rnb', familyId: 'closer-than-the-silence', editions: { original: { siteReleasedAt: '2026-12-17T16:46' }, remix: { siteReleasedAt: '2026-12-17T16:46' } } },
  'cielo-abierto': { row: 'latino', familyId: 'cielo-abierto', editions: { original: { siteReleasedAt: '2026-12-18T04:15' }, remix: { siteReleasedAt: '2026-12-18T04:15' } } },
  'eighty-years-at-the-table': { row: 'country', familyId: 'eighty-years-at-the-table', editions: { original: { siteReleasedAt: '2026-12-18T05:21' }, remix: { siteReleasedAt: '2026-12-18T05:21' } } },
  'more-of-you': { row: 'worship', familyId: 'more-of-you', editions: { original: { siteReleasedAt: '2026-12-18T23:22' }, remix: { siteReleasedAt: '2026-12-18T23:22' } } },
  '163-faith-all-stars': { row: 'collections', familyId: '163-faith-all-stars', editions: { original: { siteReleasedAt: '2026-12-19T00:45' } } },
  'every-instrument-in-the-house': { row: 'rap', familyId: 'every-instrument-in-the-house', editions: { original: { siteReleasedAt: '2026-12-20' }, remix: { siteReleasedAt: '2026-12-20' } } },
};

/* The Batch 8 debut singles (Wave D batch 8, 163FR-230–236), banked
   + freighted 2026-12-19 and wired onto the site the same day —
   siteReleasedAt is that wiring landing date (the chair re-verifies
   it at the door). Genres are each act's own design-packet sound
   (wave-d ARTIST.md). The cards themselves are derived at render
   time from pagesDoc (the Batch 8 wiring carries title, billing,
   art and the playable src in label-artists.json): a catalog that
   is not wired yet renders NO card — never a placeholder. Debuts
   wired in one landing share one date; within a row they read in
   registry order (231 before 232, 233 before 234). 237–239 join
   here by a later micro-landing when they bank (Jan 12 reset). */
const DEBUT_SPOTLIGHT = [
  { catalog: '163FR-230', row: 'afrobeats', familyId: '163FR-230', edition: 'debut', siteReleasedAt: '2026-12-19' }, /* Bongani Nkosi — Afrobeats / Amapiano */
  { catalog: '163FR-231', row: 'latino', familyId: '163FR-231', edition: 'debut', siteReleasedAt: '2026-12-19' }, /* Marco & Elena Villalobos — Latin / Reggaetón */
  { catalog: '163FR-232', row: 'latino', familyId: '163FR-232', edition: 'debut', siteReleasedAt: '2026-12-19' }, /* Yesenia Robles — Latin / Reggaetón */
  { catalog: '163FR-233', row: 'country', familyId: '163FR-233', edition: 'debut', siteReleasedAt: '2026-12-19' }, /* Beau & Daisy Larkin — Country / Folk */
  { catalog: '163FR-234', row: 'country', familyId: '163FR-234', edition: 'debut', siteReleasedAt: '2026-12-19' }, /* Hank Sorrell — Country / Folk */
  { catalog: '163FR-235', row: 'jazz-blues', familyId: '163FR-235', edition: 'debut', siteReleasedAt: '2026-12-19' }, /* Mahalia Farrow — Jazz / Blues */
  { catalog: '163FR-236', row: 'lofi', familyId: '163FR-236', edition: 'debut', siteReleasedAt: '2026-12-19' }, /* Remy & Solene Fabre — Lo-Fi / Ambient */
];
const ARTIST_DATA_URL = 'assets/data/label-artists.json';
let pagesDoc = null;
let pagesTried = false;
async function loadArtistPages() {
  if (pagesTried) return pagesDoc;
  pagesTried = true;
  try {
    const r = await fetch(ARTIST_DATA_URL);
    if (!r.ok) throw new Error('label artists ' + r.status);
    pagesDoc = await r.json();
  } catch { pagesDoc = null; }
  return pagesDoc;
}
const hasPage = (slug) => !!(pagesDoc && pagesDoc.artists.some((a) => a.slug === slug));

/* The label story (below the results, per house layout law). */
const STORY = [
  {
    h: 'The house label',
    p: '16:3 Faith Records is 16:3 Faith\u2019s own imprint — the standing home for every Faith-owned recording. What this house makes, this label carries: the anthem first, and every release after it, filed in order under the 163FR catalog.',
  },
  {
    h: 'The sound',
    p: 'Futuristic hip hop church. Gospel truth carried by rap and sung worship — a herald\u2019s verses, a worship leader\u2019s voice, a choir behind them — gold on black, made for the block and the sanctuary at the same time.',
  },
  {
    h: 'Said plainly',
    p: 'Every act on this page is signed to 16:3 Faith Records. No fabricated biographies, no invented life stories, no fake stats. Their story is this house\u2019s story: the 16:3 sound, made in this house.',
  },
];

/* What we stand on — editorial copy only; no data claims. */
const VALUES = [
  { n: '01', h: 'Faith first.', p: 'We\u2019re rooted in Christ. The music can be fearless, fresh, tender, noisy, and full of life.' },
  { n: '02', h: 'The artist matters.', p: 'There\u2019s a person behind every song. Their story, originality, and creative voice matter.' },
  { n: '03', h: 'No genre gatekeeping.', p: 'Hip-hop belongs here. So does gospel, rock, neo-soul, Afrobeats, jazz, country, and whatever is next.' },
  { n: '04', h: 'Let the work speak.', p: 'We\u2019re inviting original music, real testimony, and artistic expression — not a copy of someone else\u2019s sound.' },
];

/* THE SOUNDS — the landed door's sixteen lanes (names, one-liners
   and form values kept verbatim from the landed page), reframed as
   the sounds this label is building toward. Presentation only: the
   wall of tiles is now one list + one detail panel. */
const GENRES = [
  { n: 'HIP-HOP / TRAP', mini: '808S / BARS', accent: '#d4af37', description: 'Raw honesty over hard drums. Your testimony does not need to whisper.', select: 'Hip-Hop / Rap / Trap', slug: 'hip-hop-trap', art: 'assets/img/label/sounds/sound-hip-hop-trap.webp', tag: 'Bars and testimony — verses carried hard, hooks sung plain.' },
  { n: 'GOSPEL / CHOIR', mini: 'SOUL / POWER', accent: '#e8c36d', description: 'Voices together. A full-room kind of joy, built from the traditions that move generations.', select: 'Gospel / Choir', slug: 'gospel-choir', art: 'assets/img/label/sounds/sound-gospel-choir.webp', tag: 'Many voices, one sound — choirs, quartets and voices only.' },
  { n: 'R&B / NEO-SOUL', mini: 'GROOVE / FEELING', accent: '#c9a227', description: 'Real love, real questions and real hope, carried by melody, warmth and the pocket.', select: 'R&B / Neo-Soul', slug: 'rnb-neo-soul', art: 'assets/img/label/sounds/sound-rnb-neo-soul.webp', tag: 'Melody first — warm voices, deep pocket, feelings on the table.' },
  { n: 'WORSHIP', mini: 'HEART / PRAISE', accent: '#f3d27a', description: 'Space for the quiet prayer and the loud declaration — and everything in between.', select: 'Worship', slug: 'worship', art: 'assets/img/label/sounds/sound-worship.webp', tag: 'Songs for the room — lifted voices, unhurried, aimed at God.' },
  { n: 'AFROBEATS / AMAPIANO', mini: 'RHYTHM / ROOTS', accent: '#b8912f', description: 'Global rhythm with joy, bounce and soul. Bring the sound of where you come from.', select: 'Afrobeats / Amapiano', slug: 'afrobeats-amapiano', art: 'assets/img/label/sounds/sound-afrobeats-amapiano.webp' },
  { n: 'LATIN / REGGAETÓN', mini: 'FUEGO / FE', accent: '#d9b45b', description: 'Heart, heritage and movement. Spanish, English, both — or your own language.', select: 'Latin / Reggaetón', slug: 'latin-reggaeton', art: 'assets/img/label/sounds/sound-latin-reggaeton.webp' },
  { n: 'ROCK / ALTERNATIVE', mini: 'GUITARS / GRIT', accent: '#a8873a', description: 'Turn up the distortion. Tell the truth. Sing through the struggle.', select: 'Rock / Alternative', slug: 'rock-alternative', art: 'assets/img/label/sounds/sound-rock-alternative.webp' },
  { n: 'COUNTRY / FOLK', mini: 'STORY / STRINGS', accent: '#e3c878', description: 'Every road has a story. Acoustic honesty and big-hearted songwriting belong here.', select: 'Country / Folk', slug: 'country-folk', art: 'assets/img/label/sounds/sound-country-folk.webp' },
  { n: 'POP', mini: 'HOOKS / HEART', accent: '#caa93f', description: 'Huge melodies, bright energy, unashamed meaning. Make something the whole world can sing.', select: 'Pop', slug: 'pop', art: 'assets/img/label/sounds/sound-pop.webp' },
  { n: 'EDM / ELECTRONIC', mini: 'FREQUENCY / LIGHT', accent: '#9a7f2c', description: 'Electronic pulse. Festival-sized moments. Sound design without limits.', select: 'EDM / Electronic', slug: 'edm-electronic', art: 'assets/img/label/sounds/sound-edm-electronic.webp' },
  { n: 'JAZZ / BLUES', mini: 'BRASS / SOUL', accent: '#dfc06a', description: 'Improvisation, legacy, musicianship and feeling in every note.', select: 'Jazz / Blues', slug: 'jazz-blues', art: 'assets/img/label/sounds/sound-jazz-blues.webp', tag: 'Blues, jazz and the spoken word — the deep shelves of the house.' },
  { n: 'LO-FI / AMBIENT', mini: 'STILL / DEEP', accent: '#bfa04a', description: 'For late nights, quiet minds and the spaces between words.', select: 'Lo-Fi / Ambient', slug: 'lofi-ambient', art: 'assets/img/label/sounds/sound-lofi-ambient.webp' },
  { n: 'SPOKEN WORD', mini: 'VOICE / TRUTH', accent: '#eed289', description: 'Poetry, testimony and the power of a voice that refuses to be invisible.', select: 'Spoken Word', slug: 'spoken-word', art: 'assets/img/label/sounds/sound-spoken-word.webp' },
  { n: 'METAL / HARDCORE', mini: 'HEAVY / HOPE', accent: '#8f7124', description: 'Big sound, honest battles. Even the heaviest music can carry light.', select: 'Metal / Hardcore', slug: 'metal-hardcore' },
  { n: 'INDIE / ACOUSTIC', mini: 'ORIGINAL / RAW', accent: '#d4af37', description: 'Unfiltered songcraft. Your voice and your instrument are enough.', select: 'Indie / Acoustic', slug: 'indie-acoustic' },
  { n: 'GENRELESS', mini: 'NEXT / UNKNOWN', accent: '#cbb26a', description: 'Your sound does not need a category. Bring us something we have never heard before.', select: 'Other / Genre-blending', slug: 'genreless' },
];

/* ================= ROSTER GENRES (browse layer) =================
   The discovery spine (founder direction 2026-12-08): genre card →
   the artists in that genre → their card → their music plays. NOT
   the GENRES wall above — those sixteen lanes are the Open Call's
   submission door for outside artists and stay untouched. This set
   is the SIGNED roster's own taxonomy: five shelves, hip-hop + R&B
   family only (house taste law), small enough to read at a glance
   on a phone. Every act holds exactly ONE primary shelf (acts, in
   display order); a genuine straddler may also appear on one other
   shelf's "Also in this sound" rail (cross). A deep-roster signing
   joins by adding its slug to one shelf's acts — one data line,
   the same population discipline as every other field here. An act
   renders only once its label-artists page record exists (the same
   data the artist pages read), so a shelf never promises a card
   that is not there; counts are counted from what renders. */

/* THE GRID (founder order 2026-12-10 — "a cool grid like Kairo, with
   pics to match... more interactive. AI intense."): the first
   SOUND_GRID_COUNT sounds render as cinematic image cards; the
   remaining sounds keep the list + detail door below the grid, so no
   existing door dies. SOUND_ACTS assigns roster acts to sounds —
   built from the genre-cards taxonomy (TAXONOMY.md) and each New
   Voices act's own GENRE-ASSIGNMENT note. A card's artist count is
   COUNTED at render from this table against the page records that
   actually exist (hasPage) — never hand-typed — so the grid
   re-counts itself as Gideon, Micah and the New Voices land, with
   no code change: a signing joins a sound with one line here plus
   its page record. Sounds with no assigned page-backed act are
   OPEN LANES and say so. */
/* Sound families: the five retired shelf names live on as filter chips   above the sound grid. Each is a family mapping over GENRES sounds —   never a membership list; counts always come from soundActs. */const SOUND_FAMILIES = [  { slug: 'hip-hop', name: 'Hip-Hop', sounds: ['hip-hop-trap'] },  { slug: 'rnb-soul', name: 'R&B-Soul', sounds: ['rnb-neo-soul'] },  { slug: 'worship', name: 'Worship', sounds: ['worship'] },  { slug: 'choir-harmony', name: 'Choir & Harmony', sounds: ['gospel-choir'] },  { slug: 'roots-word', name: 'Roots & Word', sounds: ['spoken-word', 'jazz-blues', 'country-folk'] },];let soundFamilyFilter = null;let soundSectionPending = false;const SOUND_GRID_COUNT = 13;
const SOUND_ACTS = {
  'hip-hop-trap': ['malachi-amara', 'silas-reed', 'nova-reign', 'bars-and-benediction', 'gideon-vale', 'caleb-hale', 'desta-rowe', 'cornelius-boone', 'keziah-lawson', 'levi-hart', 'titus-oyelaran'],
  'gospel-choir': ['multitude', 'ember-choir', 'the-ebenezer-four', 'one-accord', 'kingdom-sound', 'harbor-lights', 'the-holloway-family', 'the-upper-room-choir', 'the-solano-family'],
  'rnb-neo-soul': ['imani-rose', 'malik-turner', 'zaire-cole', 'obadiah-grant', 'micah-sterling', 'jonah-pierce', 'hadassah-wynn', 'selah-brooks', 'tobias-kane', 'asher-blake', 'judah-cross', 'ruth-selene', 'talitha-grey', 'barnabas-wells', 'chloe-bennett', 'ezekiel-ford', 'mara-naomi', 'priscilla-aquila', 'dario-mendoza', 'althea-simmons', 'julian-ashe', 'malachi-amara', 'of-the-heavens'],
  'worship': ['miriam-shiloh', 'cornerstone-collective', 'celestine-ward', 'marisol-vega', 'sadie-lark', 'the-brightwell-family', 'hannah-whitfield', 'samuel-whitaker', 'of-the-heavens'],
  'jazz-blues': ['elias-thorne', 'the-meridian-sound', 'otis-beaumont', 'dinah-reyes', 'cyrus-delacroix', 'jubal-banks', 'sadie-lark'],
'afrobeats-amapiano': ['adaeze-okafor', 'kwame-asante', 'efua-mensah', 'naledi-khumalo', 'tunde-adeyemi'],
'latin-reggaeton': ['mateo-delgado', 'lucia-herrera', 'valentina-rojas', 'andres-paula-leon'],
'pop': ['ivy-callahan', 'owen-beckett', 'noelle-sandoval', 'ethan-alden', 'clara-jude', 'alondra-solana'],
'edm-electronic': ['josiah-renn', 'aria-monroe'],
'lofi-ambient': ['theo-marchetti', 'wren-ellison', 'seth-rowan'],
'spoken-word': ['darius-osei', 'ezra-the-scribe', 'odessa-merritt'],
'rock-alternative': ['ambrose-keller', 'iona-marlowe'],
'country-folk': ['hollis-truett', 'lorene-calloway', 'wyatt-pruitt'],
};
const soundActs = (g) => (SOUND_ACTS[g.slug] || []).filter((s) => hasPage(s));
/* SECONDARY MEMBERSHIPS (genre-first reconciliation, PACKET §6.2.2):
   a secondary is a real SOUND_ACTS entry — counted by soundActs()
   and rendered by that sound's view — whose primary home is another
   sound. This table names the ROLE only; it is not a second
   membership list. The sound view renders these acts in its
   "Also in this sound" rail, and the Step-0 pin accounts them by
   name so the primary sum stays exactly the page-record count.
   A third membership for any act is never permitted. */
const SOUND_SECONDARY = {
  'rnb-neo-soul': ['malachi-amara', 'of-the-heavens'],
  'jazz-blues': ['sadie-lark'],
};
const secondaryOf = (g) => (SOUND_SECONDARY[g.slug] || []).filter((s) => hasPage(s));

/* FIND YOUR SOUND — the mood picker (founder order 2026-12-10).

   Self-contained and honest: FaithGuide (shell.js mountFaithGuide)
   is a static FAQ/door panel with no text input and no query API,
   so there is no clean hook to route a typed question into it.
   This matcher is the page's own — labeled as such — and maps mood
   words to a sound locally; the strip's second action opens the
   real FaithGuide panel via its shell button. No dead buttons. */
const MOOD_MAP = [
  ['hip-hop-trap', ['rap', 'bars', 'hype', 'energy', 'hard', 'fire', 'battle', 'fight', 'street', 'testimony hard', 'workout', 'drive']],
  ['gospel-choir', ['joy', 'joyful', 'celebrate', 'celebration', 'choir', 'together', 'family', 'sunday', 'happy', 'praise party']],
  ['rnb-neo-soul', ['love', 'feelings', 'heart', 'slow', 'smooth', 'romantic', 'cry', 'healing', 'feel', 'soulful', 'night drive']],
  ['worship', ['worship', 'pray', 'prayer', 'quiet with god', 'surrender', 'holy', 'presence', 'altar', 'morning', 'devotion']],
  ['afrobeats-amapiano', ['dance', 'party', 'bounce', 'rhythm', 'celebrate big', 'cookout', 'summer', 'move']],
  ['latin-reggaeton', ['fuego', 'fiesta', 'spanish', 'español', 'heritage', 'perreo', 'caliente']],
  ['rock-alternative', ['rock', 'guitar', 'struggle', 'raw', 'angry', 'fight through', 'grit']],
  ['country-folk', ['story', 'road', 'home', 'country', 'acoustic story', 'front porch', 'small town', 'journey']],
  ['pop', ['hook', 'sing along', 'singalong', 'bright', 'catchy', 'radio', 'anthem', 'upbeat']],
  ['edm-electronic', ['edm', 'electronic', 'festival', 'light', 'pulse', 'rave', 'future', 'run', 'gym']],
  ['jazz-blues', ['jazz', 'blues', 'sax', 'saxophone', 'late night', 'legacy', 'musicianship', 'improv']],
  ['lofi-ambient', ['calm', 'peace', 'sleep', 'study', 'focus', 'anxious', 'anxiety', 'still', 'deep', 'breathe', 'rest', 'quiet']],
];
function matchMood(text) {
  const t = ' ' + String(text || '').toLowerCase().replace(/[^a-zñ ]/g, ' ') + ' ';
  let best = null, bestScore = 0;
  for (const [slug, words] of MOOD_MAP) {
    let score = 0;
    for (const w of words) if (t.includes(' ' + w + ' ') || t.includes(' ' + w)) score += w.length;
    if (score > bestScore) { bestScore = score; best = slug; }
  }
  return best ? GENRES.findIndex((g) => g.slug === best) : -1;
}

/* ================= PRESENTATION (CSS) =================
   House register: gold #d4af37 on #050505, shell tokens throughout.
   The redesign keeps the loud display type for section heads and
   the closing chant, and drops the chip wall: navigation is the
   Seal, the artists' faces, and one refined sounds list. Every
   class is rec- prefixed; nothing here reaches another hub. The
   standalone extract of this block ships beside the module as
   assets/css/records.css (byte-identical; the JS string is the
   source the site loads). */

const CSS = `
.rec{--loud:Impact,Haettenschweiler,'Arial Narrow Bold','Franklin Gothic Condensed',sans-serif}
.rec ::selection{background:var(--gold);color:#0a0a0a}
.rec [id]{scroll-margin-top:calc(var(--topbar-h,58px) + 30px)}
/* ——— kicker + subnav ——— */
.rec-kicker{display:flex;align-items:center;gap:12px;font-size:10px;letter-spacing:.26em;text-transform:uppercase;color:var(--gold);margin:26px 0 0}
.rec-kicker .hair{flex:1;height:1px;background:var(--line)}
.rec-kicker .tag{color:var(--mute);letter-spacing:.18em}
.rec-subnav{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px}
.rec-subnav button,.rec-subnav a{background:none;border:1px solid var(--line);text-decoration:none;color:var(--bone);border-radius:999px;padding:8px 15px;font-size:10.5px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;cursor:pointer}
.rec-subnav button:hover,.rec-subnav a:hover{border-color:var(--gold);color:var(--gold-hi)}
.rec-subnav button:focus-visible,.rec-sound-row:focus-visible,.rec-genre-pitch:focus-visible,.rec-formwrap input:focus-visible,.rec-formwrap select:focus-visible,.rec-formwrap textarea:focus-visible{outline:2px solid var(--gold);outline-offset:3px}
/* ——— HERO: the Seal, centered ——— */
.rec-hero{position:relative;border:1px solid var(--gold-dim);border-radius:22px;overflow:hidden;margin-top:16px;background:radial-gradient(ellipse at 50% -10%,rgba(212,175,55,.14),rgba(5,5,5,0) 55%),linear-gradient(170deg,#171106,#070707 70%);padding:44px 22px 38px;text-align:center}
@media(min-width:820px){.rec-hero{padding:34px 40px 32px}}
.rec-card-art--wide,.rec-voice--wide{aspect-ratio:16/9}
.rec-duo--wide .rec-voice{aspect-ratio:16/10}
.rec-family-chips{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 14px}
.rec-family-chip{background:none;border:1px solid var(--line);border-radius:999px;padding:7px 14px;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--rec-cream);cursor:pointer}
.rec-family-chip:hover{border-color:var(--gold);color:var(--gold-hi)}
.rec-family-chip.is-active{border-color:var(--gold);color:var(--gold-hi);background:rgba(216,178,90,.12)}
.rec-seal{width:min(168px,44vw);height:auto;display:block;margin:0 auto;filter:drop-shadow(0 18px 44px rgba(0,0,0,.65))}
.rec-imprint{margin-top:14px;font-size:11px;letter-spacing:.3em;text-transform:uppercase;color:var(--gold-hi)}
.rec-loud{font-family:var(--loud);text-transform:uppercase;line-height:.82;letter-spacing:-.01em;margin-top:14px}
.rec-loud .l1{display:block;font-size:clamp(44px,10vw,76px);color:var(--bone)}
.rec-loud .l2{display:block;font-size:clamp(44px,10vw,76px);color:var(--gold)}
.rec-loud .l3{display:block;font-size:clamp(44px,10vw,76px);color:transparent;-webkit-text-stroke:2px var(--gold-hi)}
@supports not (-webkit-text-stroke:1px black){.rec-loud .l3{color:var(--gold-dim)}}
.rec-tagline{font-family:var(--serif);font-size:clamp(19px,3.4vw,25px);line-height:1.45;color:var(--bone);max-width:34ch;margin:18px auto 0}
.rec-whatitis{color:var(--mute);font-size:14.5px;line-height:1.65;max-width:56ch;margin:12px auto 0}
.rec-ownerline{color:var(--gold);font-size:14.5px;line-height:1.65;max-width:56ch;margin:12px auto 0}
.rec-hero-actions{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:24px}
.rec-btn{display:inline-flex;align-items:center;gap:10px;border-radius:999px;padding:12px 20px;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;cursor:pointer}
.rec-btn.gold{background:var(--gold);color:#0a0a0a;border:1px solid var(--gold)}
.rec-btn.gold:hover{background:var(--gold-hi)}
.rec-btn.ghost{background:none;color:var(--bone);border:1px solid var(--gold-dim)}
.rec-btn.ghost:hover{border-color:var(--gold);color:var(--gold-hi)}
.rec-hero-note{margin-top:20px;font-size:11.5px;color:var(--mute);letter-spacing:.04em}
.rec-hero-note b{color:var(--gold-hi);font-weight:700}
/* ——— section heads (loud) ——— */
.rec-sechead{margin:52px 0 6px}
.rec-sechead .no{font-size:10px;letter-spacing:.3em;color:var(--gold);text-transform:uppercase}
.rec-sechead h2{font-family:var(--loud);text-transform:uppercase;font-size:clamp(44px,9vw,76px);line-height:.88;color:var(--bone);margin:10px 0 8px}
.rec-sechead h2 em{color:var(--gold);font-style:normal}
.rec-sechead h2 .outl{color:transparent;-webkit-text-stroke:1.6px var(--gold-hi)}
@supports not (-webkit-text-stroke:1px black){.rec-sechead h2 .outl{color:var(--gold-dim)}}
.rec-sechead p{color:var(--mute);font-size:14.5px;line-height:1.6;max-width:62ch}
/* ——— play state (honest, stated) ——— */
.rec-notplay{display:inline-flex;align-items:center;gap:9px;border:1px dashed var(--gold-dim);border-radius:999px;padding:8px 14px;font-size:10.5px;letter-spacing:.2em;text-transform:uppercase;color:var(--gold-hi)}
.rec-notplay .dot{width:8px;height:8px;border-radius:50%;background:var(--gold);box-shadow:0 0 10px 2px rgba(212,175,55,.55)}
.rec-notplay-note{font-size:12.5px;color:var(--mute);line-height:1.55}
/* ——— THE ARTISTS: artwork-led cards ——— */
.rec-acts{display:grid;grid-template-columns:1fr;gap:14px;margin-top:16px}
@media(min-width:700px){.rec-acts{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(min-width:1080px){.rec-acts{grid-template-columns:repeat(3,minmax(0,1fr))}}
.rec-card{border:1px solid var(--line);border-radius:18px;background:var(--coal);overflow:hidden;display:flex;flex-direction:column}
.rec-card-art{position:relative;aspect-ratio:4/3;background:#0a0a0a}
.rec-card-art img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 22%;display:block}
.rec-card-art .cat{position:absolute;top:10px;left:10px;font-size:9.5px;letter-spacing:.2em;color:#0a0a0a;background:var(--gold);border-radius:999px;padding:3px 9px;font-weight:700;text-transform:uppercase}
.rec-card-body{padding:16px 18px 18px;display:flex;flex-direction:column;gap:7px;flex:1}
.rec-card-body h3{font-family:var(--serif);font-size:clamp(21px,4.2vw,25px);line-height:1.1;color:var(--bone);margin:0}
.rec-card .lane{color:var(--gold-hi);font-size:13px;line-height:1.45}
.rec-card .single{color:var(--mute);font-size:13px;line-height:1.5}
.rec-card .single b{color:var(--bone);font-weight:600}
.rec-chip{display:inline-block;align-self:flex-start;margin-top:auto;padding-top:2px;font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:var(--gold-hi);border:1px solid var(--gold-dim);border-radius:999px;padding:6px 12px;background:rgba(212,175,55,.07)}
/* featured duo card — spans the grid, cover-led */
.rec-act{border:1px solid var(--gold-dim);border-radius:20px;background:linear-gradient(150deg,#141003,#070707 70%);padding:18px;margin-top:16px}
@media(min-width:760px){.rec-act{padding:24px}}
.rec-duo{display:grid;grid-template-columns:1fr 1fr;gap:12px}
@media(min-width:760px){.rec-duo{gap:18px}}
.rec-voice{position:relative;border-radius:14px;overflow:hidden;border:1px solid rgba(212,175,55,.35);margin:0}
.rec-voice img{width:100%;height:100%;min-height:230px;object-fit:cover;object-position:50% 22%;display:block}
@media(min-width:760px){.rec-voice img{min-height:320px}}
.rec-voice .cap{position:absolute;left:0;right:0;bottom:0;padding:26px 12px 10px;background:linear-gradient(0deg,rgba(5,5,5,.88),rgba(5,5,5,0));display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.rec-voice .cap b{font-family:var(--serif);font-size:clamp(16px,3.4vw,21px);color:var(--bone)}
.rec-voice .cap span{font-size:9.5px;letter-spacing:.22em;text-transform:uppercase;color:var(--gold-hi);white-space:nowrap}
.rec-act-main{margin-top:16px}
.rec-act-main h3{font-family:var(--serif);font-size:clamp(28px,5.6vw,40px);line-height:1;color:var(--bone);margin:0}
.rec-act .rec-chip{margin-top:10px}
.rec-actbio{margin-top:12px;color:var(--bone);opacity:.92;font-size:15px;line-height:1.65;max-width:68ch}
.rec-voicebios{display:grid;grid-template-columns:1fr;gap:10px;margin-top:14px}
@media(min-width:760px){.rec-voicebios{grid-template-columns:1fr 1fr}}
.rec-voicebio{border:1px solid var(--line);border-radius:14px;padding:13px 15px;background:rgba(255,255,255,.02)}
.rec-voicebio b{color:var(--gold-hi);font-family:var(--serif);font-size:15.5px}
.rec-voicebio p{color:var(--mute);font-size:13.5px;line-height:1.6;margin-top:4px}
.rec-actlinks{margin-top:16px;display:flex;gap:12px;flex-wrap:wrap}
.rec-goldbtn{display:inline-flex;align-items:center;gap:8px;background:var(--gold);color:#0a0a0a;border-radius:999px;padding:11px 20px;font-size:13px;font-weight:700;letter-spacing:.05em}
.rec-goldbtn:hover{background:var(--gold-hi)}
/* ——— RELEASE cards ——— */
.rec-rel{display:grid;grid-template-columns:104px 1fr;gap:16px;border:1px solid var(--line);border-radius:18px;background:var(--coal);padding:16px;margin-top:14px}
@media(min-width:760px){.rec-rel{grid-template-columns:150px 1fr;padding:20px}}
.rec-rel img{width:100%;aspect-ratio:1;border-radius:12px;object-fit:cover;object-position:50% 30%;border:1px solid rgba(212,175,55,.4)}
.rec-rel .t{font-family:var(--serif);font-size:clamp(21px,4.4vw,28px);color:var(--bone);line-height:1.15}
.rec-rel .a{color:var(--bone);opacity:.85;font-size:14.5px;margin-top:3px}
.rec-rel .k{color:var(--mute);font-size:12.5px;margin-top:2px}
.rec-rel .credits{color:var(--mute);font-size:12.5px;margin-top:10px;letter-spacing:.04em}
.rec-rel .state{margin-top:12px;display:flex;flex-direction:column;gap:8px;align-items:flex-start}
.rec-cat{display:inline-block;font-size:10px;letter-spacing:.22em;color:#0a0a0a;background:var(--gold);border-radius:999px;padding:3px 9px;font-weight:700;vertical-align:2px;margin-left:8px}
/* ——— THE SOUNDS: one refined list, one detail panel ——— */
/* ——— THE SOUNDS GRID (2026-12-10): cinematic image cards ——— */
.rec-sgrid{display:grid;grid-template-columns:1fr;gap:14px;margin-top:16px}
@media(min-width:820px){.rec-sgrid{grid-template-columns:1fr 1fr}}
@media(min-width:1200px){.rec-sgrid{grid-template-columns:1fr 1fr 1fr}}
.rec-scard{position:relative;display:block;width:100%;aspect-ratio:16/9;border:1px solid var(--line);border-radius:16px;overflow:hidden;background:var(--coal);color:var(--bone);cursor:pointer;font:inherit;text-align:left;padding:0;transition:transform .35s ease,border-color .35s ease,box-shadow .35s ease}
.rec-scard img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 38%;filter:saturate(.82) brightness(.88);transform:scale(1.001);transition:filter .45s ease,transform .6s ease}
.rec-scard .shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,5,5,.14) 34%,rgba(5,5,5,.58) 68%,rgba(5,5,5,.92) 100%)}
.rec-scard .num{position:absolute;top:12px;left:14px;font-size:9.5px;letter-spacing:.18em;font-weight:700;color:var(--bone);text-shadow:0 1px 8px rgba(0,0,0,.8)}
.rec-scard .chip{position:absolute;top:10px;right:12px;background:var(--gold);color:#0a0a0a;font-size:9px;font-weight:800;letter-spacing:.14em;padding:5px 9px;border-radius:999px}
.rec-scard .chip.open{background:rgba(5,5,5,.55);color:var(--gold);border:1px solid var(--gold)}
.rec-scard .body{position:absolute;left:16px;right:16px;bottom:13px}
.rec-scard .name{font-family:var(--loud);text-transform:uppercase;line-height:.98;font-size:clamp(30px,6.4vw,42px);letter-spacing:.01em;text-shadow:0 2px 14px rgba(0,0,0,.65)}
.rec-scard .mini{margin-top:5px;font-size:9.5px;font-weight:700;letter-spacing:.16em;color:var(--gold)}
.rec-scard .go{margin-top:7px;font-size:10px;font-weight:700;letter-spacing:.13em;text-transform:uppercase;color:var(--bone)}
.rec-scard .go b{color:var(--gold)}
@media(hover:hover){.rec-scard:hover{transform:translateY(-3px);border-color:var(--gold)} .rec-scard:hover img{filter:saturate(1.06) brightness(1);transform:scale(1.045)}}
.rec-scard:active{transform:translateY(-1px) scale(.995)}
.rec-scard[aria-pressed="true"]{border-color:var(--gold);box-shadow:inset 3px 0 0 var(--gold),0 10px 30px rgba(0,0,0,.45)}
.rec-scard:focus-visible{outline:2px solid var(--gold);outline-offset:3px}
@keyframes rec-scard-pulse{0%,100%{box-shadow:0 0 0 0 rgba(212,175,55,0)}50%{box-shadow:0 0 0 4px rgba(212,175,55,.85),0 14px 34px rgba(0,0,0,.5)}}
.rec-scard.pulse{animation:rec-scard-pulse 1.1s ease-in-out 2;border-color:var(--gold)}
@media(prefers-reduced-motion:reduce){.rec-scard,.rec-scard img{transition:none}.rec-scard.pulse{animation:none}}
.rec-soundlist.more{margin-top:14px}
.rec-mood{margin-top:18px;border:1px solid var(--line);border-radius:16px;background:var(--coal);padding:16px 18px}
.rec-mood .k{font-size:9.5px;font-weight:800;letter-spacing:.18em;color:var(--gold);text-transform:uppercase}
.rec-mood h4{font-family:var(--loud);text-transform:uppercase;font-size:clamp(22px,4.6vw,30px);line-height:1;margin-top:6px}
.rec-mood .row{display:flex;gap:10px;margin-top:12px;flex-wrap:wrap}
.rec-mood input{flex:1 1 220px;background:#0a0a0a;border:1px solid var(--line);border-radius:999px;color:var(--bone);padding:13px 18px;font:inherit;font-size:14px}
.rec-mood input:focus-visible{outline:2px solid var(--gold);outline-offset:2px}
.rec-mood .find{background:var(--gold);color:#0a0a0a;border:0;border-radius:999px;padding:13px 20px;font-size:10.5px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;cursor:pointer}
.rec-mood .ask{background:none;border:1px solid var(--gold-dim);color:var(--bone);border-radius:999px;padding:13px 18px;font-size:10.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;cursor:pointer}
.rec-mood .ask:hover{border-color:var(--gold);color:var(--gold)}
.rec-mood .ans{margin-top:11px;font-size:13.5px;color:var(--bone);min-height:1.2em}
.rec-mood .ans b{color:var(--gold)}
.rec-soundlist{border:1px solid var(--line);border-radius:16px;overflow:hidden;margin-top:16px;background:var(--coal)}
.rec-sound-row{display:flex;width:100%;align-items:baseline;gap:14px;text-align:left;padding:15px 18px;background:none;border:0;border-bottom:1px solid var(--line);color:var(--bone);cursor:pointer;font:inherit}
.rec-sound-row:last-child{border-bottom:0}
.rec-sound-row:hover{background:rgba(212,175,55,.05)}
.rec-sound-row[aria-pressed="true"]{background:rgba(212,175,55,.1);box-shadow:inset 3px 0 0 var(--gold)}
.rec-sound-num{font-size:9.5px;letter-spacing:.18em;font-weight:700;color:var(--mute);flex:none;width:64px}
.rec-sound-name{font-family:var(--loud);text-transform:uppercase;line-height:1;font-size:clamp(21px,4.6vw,29px);letter-spacing:.01em;flex:1;min-width:0}
.rec-sound-mini{font-size:9px;font-weight:700;letter-spacing:.16em;color:var(--mute);flex:none}
@media(max-width:560px){.rec-sound-mini{display:none}.rec-sound-num{width:52px}}
.rec-sound-row .arr{color:var(--gold);font-size:17px;flex:none}
.rec-genre-detail{margin-top:12px;border:1px solid var(--line);border-left:5px solid var(--gold);border-radius:14px;background:var(--coal);display:grid;grid-template-columns:1fr;gap:12px;padding:20px}
@media(min-width:820px){.rec-genre-detail{grid-template-columns:120px 1fr auto;align-items:center;gap:24px}}
.rec-genre-detail-index{color:var(--gold);font-size:10px;font-weight:700;letter-spacing:.2em}
.rec-genre-detail h4{font-family:var(--loud);text-transform:uppercase;font-size:clamp(28px,5.4vw,38px);line-height:1;color:var(--bone);margin:0}
.rec-genre-detail p{font-size:14px;color:var(--mute);line-height:1.6;margin-top:7px;max-width:56ch}
.rec-genre-pitch{background:none;border:1px solid var(--gold-dim);color:var(--bone);border-radius:999px;padding:13px 18px;font-size:10.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;white-space:nowrap;cursor:pointer}
.rec-genre-pitch span{color:var(--gold)}
.rec-genre-pitch:hover{background:var(--gold);color:#0a0a0a}
.rec-genre-pitch:hover span{color:#0a0a0a}
/* ——— BY SOUND: the genre poster grid ———
   Founder re-spec (2026-12-09): "a grid, with genre cards that
   look awesome." Each card is a poster for its sound: the shelf's
   real faces fill the whole card as a full-bleed fan, the genre
   name lands over them in oversized loud type on a black shade,
   and the roster is named along the bottom in gold. One column on
   the phone — at 390px a poster needs the width; two-up would
   shrink the faces to stamps and the type to a label. Desktop
   opens to a true two-column grid, the fifth card spanning wide. */
.rec-gcards{display:grid;grid-template-columns:1fr;gap:16px;margin-top:18px}
.rec-gcard{position:relative;border:1px solid var(--line);border-radius:20px;background:var(--coal);overflow:hidden;display:flex;min-height:330px;cursor:pointer;isolation:isolate;transition:border-color .25s ease,transform .25s ease}
.rec-gcard:hover{border-color:var(--gold);transform:translateY(-3px)}
.rec-gcard:focus-visible{outline:2px solid var(--gold);outline-offset:3px}
.rec-gcard-faces{position:absolute;inset:0;z-index:0;display:flex;background:#0a0a0a}
.rec-gcard-faces img{flex:1 1 0;min-width:0;height:100%;object-fit:cover;object-position:50% 18%;display:block;filter:grayscale(.45) contrast(1.06) brightness(.8);transition:filter .3s ease}
.rec-gcard:hover .rec-gcard-faces img{filter:grayscale(.08) contrast(1.05) brightness(.96)}
.rec-gcard-shade{position:absolute;inset:0;z-index:1;background:linear-gradient(180deg,rgba(5,5,5,.38) 0%,rgba(5,5,5,0) 30%,rgba(5,5,5,.08) 52%,rgba(5,5,5,.88) 76%,rgba(5,5,5,.97) 100%)}
.rec-gcard-idx{position:absolute;top:15px;left:17px;z-index:2;font-family:var(--loud);font-size:15px;letter-spacing:.16em;color:var(--gold-hi);text-shadow:0 2px 12px rgba(0,0,0,.85)}
.rec-gcard-count{position:absolute;top:14px;right:14px;z-index:2;font-size:10px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#0a0a0a;background:var(--gold);border-radius:999px;padding:7px 12px;box-shadow:0 6px 18px rgba(0,0,0,.45)}
.rec-gcard-main{position:relative;z-index:2;margin-top:auto;width:100%;padding:64px 18px 18px}
.rec-gcard-main h3{font-family:var(--loud);text-transform:uppercase;font-size:clamp(40px,11vw,54px);line-height:.92;color:var(--bone);margin:0;text-shadow:0 3px 20px rgba(0,0,0,.8)}
.rec-gcard-tag{font-size:13.5px;color:var(--bone);opacity:.94;line-height:1.5;margin-top:8px;max-width:46ch;text-shadow:0 2px 10px rgba(0,0,0,.85)}
.rec-gcard-names{font-size:10.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--gold-hi);line-height:1.75;margin-top:13px;border-top:1px solid rgba(212,175,55,.4);padding-top:11px}
.rec-gcard-go{display:inline-flex;align-items:center;gap:9px;margin-top:13px;font-size:10.5px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:var(--bone)}
.rec-gcard-go span{color:var(--gold);font-size:16px;line-height:1}
@media(min-width:820px){.rec-gcards{grid-template-columns:repeat(2,1fr);gap:18px}.rec-gcard{min-height:350px}.rec-gcard:last-child{grid-column:1/-1;min-height:310px}.rec-gcard:last-child .rec-gcard-main h3{font-size:clamp(46px,5.6vw,62px)}}
@media(min-width:1200px){.rec-gcard{min-height:370px}}
.rec-gview-head{padding:30px 0 4px;text-align:left}
.rec-gview-head h1{font-family:var(--loud);text-transform:uppercase;font-size:clamp(40px,9vw,58px);line-height:.95;color:var(--bone);margin:10px 0 0}
.rec-gview-tag{font-size:15px;color:var(--mute);line-height:1.6;margin-top:10px;max-width:56ch}
.rec-gview-count{font-size:10.5px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:var(--gold);margin-top:12px}
.rec-gcard-play{margin-top:12px}
.rec-grail-head{font-size:10.5px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:var(--gold);margin:26px 0 10px}
/* ——— break band ——— */
.rec-break{margin-top:52px;background:var(--gold);color:#0a0a0a;border-radius:20px;padding:34px 24px;position:relative;overflow:hidden}
@media(min-width:820px){.rec-break{padding:46px 40px}}
.rec-break .side{font-size:9.5px;font-weight:900;letter-spacing:.26em;text-transform:uppercase}
.rec-break p{font-family:var(--loud);text-transform:uppercase;font-size:clamp(42px,9.4vw,84px);line-height:.88;margin-top:14px}
.rec-break p i{font-style:normal;color:transparent;-webkit-text-stroke:2px #0a0a0a}
@supports not (-webkit-text-stroke:1px black){.rec-break p i{color:#0a0a0a;opacity:.55}}
.rec-break .stk{position:absolute;right:22px;bottom:20px;width:104px;height:104px;border:2px solid #0a0a0a;border-radius:50%;display:flex;align-items:center;justify-content:center;text-align:center;font-weight:900;font-size:11.5px;line-height:1.2;transform:rotate(11deg)}
@media(max-width:640px){.rec-break .stk{display:none}}
/* ——— STORY: manifesto + cards + values ——— */
.rec-manifesto{margin-top:14px;border:1px solid var(--line);border-radius:20px;background:linear-gradient(160deg,#141003,#070707 72%);padding:26px 22px}
@media(min-width:820px){.rec-manifesto{padding:36px}}
.rec-manifesto h3{font-family:var(--loud);text-transform:uppercase;font-size:clamp(36px,7.4vw,62px);line-height:.92;color:var(--bone);margin:0}
.rec-manifesto h3 em{font-style:normal;color:var(--gold)}
.rec-manifesto p{max-width:64ch;font-size:16px;line-height:1.65;color:var(--bone);opacity:.88;margin-top:18px}
.rec-manifesto .mbottom{display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap;margin-top:24px;border-top:1px solid var(--line);padding-top:14px;font-size:10px;letter-spacing:.22em;text-transform:uppercase;color:var(--gold)}
.rec-story{display:grid;grid-template-columns:1fr;gap:12px;margin-top:12px}
@media(min-width:820px){.rec-story{grid-template-columns:repeat(3,1fr)}}
.rec-story article{border:1px solid var(--line);border-radius:16px;background:var(--coal);padding:18px}
.rec-story h3{color:var(--gold-hi);font-family:var(--serif);font-size:20px;margin:0 0 8px}
.rec-story p{color:var(--bone);opacity:.88;font-size:14px;line-height:1.65;margin:0}
.rec-values{display:grid;grid-template-columns:1fr;gap:11px;margin-top:12px}
@media(min-width:640px){.rec-values{grid-template-columns:repeat(2,1fr)}}
@media(min-width:1000px){.rec-values{grid-template-columns:repeat(4,1fr)}}
.rec-values article{border:1px solid var(--line);border-top:3px solid var(--gold);border-radius:14px;background:var(--coal);padding:19px}
.rec-values article>span{font-size:11px;color:var(--gold);font-weight:700;letter-spacing:.14em}
.rec-values h3{font-family:var(--loud);text-transform:uppercase;font-size:30px;line-height:.95;color:var(--bone);margin:16px 0 10px}
.rec-values p{font-size:13.5px;color:var(--mute);line-height:1.6;margin:0}
/* ——— SUBMISSIONS (the landed door: form + mailto mechanism) ——— */
.rec-submit{display:grid;grid-template-columns:1fr;gap:26px;margin-top:14px}
@media(min-width:920px){.rec-submit{grid-template-columns:1fr .95fr;gap:40px;align-items:start}}
.rec-submit-copy h3{font-family:var(--loud);text-transform:uppercase;font-size:clamp(56px,12vw,104px);line-height:.8;color:var(--bone);margin:0}
.rec-submit-copy h3 span{color:var(--gold)}
.rec-submit-copy p{color:var(--mute);font-size:15.5px;line-height:1.7;margin-top:20px;max-width:44ch}
.rec-submit-copy .sideline{display:flex;align-items:center;gap:12px;margin-top:26px;font-size:10px;font-weight:700;letter-spacing:.24em;text-transform:uppercase;color:var(--gold)}
.rec-submit-copy .sideline b{font-size:26px}
.rec-formwrap{border:1px solid var(--gold-dim);border-radius:18px;background:#0d0b06;padding:24px 20px 26px}
@media(min-width:760px){.rec-formwrap{padding:28px 26px 30px}}
.rec-formhead{display:flex;justify-content:space-between;gap:12px;border-bottom:1px solid var(--line);padding-bottom:14px;margin-bottom:6px;color:var(--gold-hi);font-weight:700;font-size:10px;letter-spacing:.18em;text-transform:uppercase}
.rec-formhead span:last-child{color:var(--mute)}
.rec-formwrap form{display:flex;flex-direction:column}
.rec-formwrap label{font-weight:700;letter-spacing:.16em;font-size:10px;text-transform:uppercase;color:var(--bone);margin-top:16px}
.rec-formwrap label b{color:var(--gold)}
.rec-formwrap input:not([type=checkbox]),.rec-formwrap select,.rec-formwrap textarea{background:#171410;border:1px solid var(--line);border-radius:10px;color:var(--bone);width:100%;padding:13px 12px;min-height:48px;font-size:14px;font-family:inherit;margin-top:7px}
.rec-formwrap input::placeholder,.rec-formwrap textarea::placeholder{color:var(--mute)}
.rec-formwrap textarea{resize:vertical;min-height:96px}
.rec-formrow{display:grid;grid-template-columns:1fr;gap:0}
@media(min-width:640px){.rec-formrow{grid-template-columns:1fr 1fr;gap:12px}}
.rec-formrow>div{display:flex;flex-direction:column}
.rec-consent{display:flex;align-items:flex-start;gap:10px;font-size:12px;font-weight:400;letter-spacing:0;text-transform:none;line-height:1.55;color:var(--mute);cursor:pointer}
.rec-consent input{accent-color:var(--gold);width:16px;height:16px;flex:none;margin-top:2px}
.rec-submitbtn{margin-top:20px;border:1px solid var(--gold);background:var(--gold);color:#0a0a0a;border-radius:999px;padding:15px 20px;font-size:12.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;display:flex;align-items:center;justify-content:space-between;gap:12px;cursor:pointer;font-family:inherit}
.rec-submitbtn:hover{background:var(--gold-hi)}
.rec-submitbtn span{font-size:19px}
.rec-formfine{font-size:11.5px;color:var(--mute);line-height:1.6;margin-top:12px}
.rec-formfine a{color:var(--gold-hi);text-decoration:underline}
.rec-formstatus{color:var(--gold-hi);font-size:12.5px;line-height:1.55;margin-top:10px;min-height:0}
.rec-copybtn{background:none;border:1px solid var(--gold-dim);color:var(--gold-hi);border-radius:999px;padding:11px 16px;font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;cursor:pointer;margin-top:10px;align-self:flex-start}
/* ——— closing chant + footer strip ——— */
.rec-chant{margin-top:52px;border-top:1px solid var(--line);border-bottom:1px solid var(--line);padding:16px 0;overflow:hidden}
.rec-chant-track{white-space:nowrap;min-width:max-content;display:flex;animation:rec-marquee 24s linear infinite}
.rec-chant-track span{font-family:var(--loud);text-transform:uppercase;font-size:clamp(30px,6.4vw,46px);color:var(--bone);padding-right:20px}
.rec-chant-track i{color:var(--gold);font-style:normal}
@keyframes rec-marquee{to{transform:translateX(-50%)}}
.rec-foot{margin:26px 0 10px;display:flex;flex-wrap:wrap;gap:8px 18px;justify-content:space-between;color:var(--mute);font-size:12.5px;letter-spacing:.06em}
.rec-foot .lab{color:var(--gold);letter-spacing:.18em;text-transform:uppercase;font-size:11px}
.rec-note{margin-top:30px;color:var(--mute);font-size:14.5px;line-height:1.6}
/* ——— reduced motion: the chant rests ——— */
@media (prefers-reduced-motion:reduce){.rec-chant-track{animation:none}}
/* ——— artist pages (packet 2026-11-28) ——— */
.rec-card.linked{cursor:pointer}
.rec-card-page{margin:10px 0 0;font-size:10px;letter-spacing:.22em;text-transform:uppercase;color:var(--gold)}
.rec-back{display:inline-flex;align-items:center;gap:8px;margin:26px 0 0;background:none;border:1px solid var(--line);border-radius:999px;color:var(--bone);font-size:11px;letter-spacing:.18em;text-transform:uppercase;padding:9px 16px;cursor:pointer}
.rec-back:hover{border-color:var(--gold);color:var(--gold)}
.rec-ap-hero{text-align:center;padding:34px 0 8px}
.rec-ap-seal{width:92px;height:92px;object-fit:contain;display:block;margin:0 auto 10px}
.rec-ap-art{max-width:520px;margin:22px auto 0;border:1px solid var(--line);border-radius:18px;overflow:hidden}
.rec-ap-art img{width:100%;height:auto;display:block}
.rec-ap-members{max-width:520px;margin:14px auto 0}
.rec-ap-cat{margin:20px 0 0}
.rec-ap-name{font-family:var(--loud);font-size:clamp(38px,9vw,64px);line-height:.98;letter-spacing:.01em;text-transform:uppercase;margin:10px 0 0;color:var(--bone)}
.rec-ap-lane{margin:10px 0 0;color:var(--gold-hi);font-size:15px}
.rec-ap-presave{margin:12px 0 0;font-size:13.5px;color:var(--mute)}
.rec-ap-presave a{color:var(--gold-hi);font-weight:700;letter-spacing:.04em;text-decoration:none;border-bottom:1px solid var(--gold-dim);padding-bottom:2px}
.rec-ap-presave a:hover{color:var(--gold);border-color:var(--gold)}
.rec-ap-chip{margin-top:14px}
.rec-ap-bio{max-width:620px;margin:16px auto 0;color:var(--bone);font-size:16px;line-height:1.55}
.rec-playbtn{display:inline-flex;align-items:center;gap:9px;background:var(--gold);color:#0a0a0a;border:0;border-radius:999px;font-weight:700;font-size:13px;letter-spacing:.04em;padding:11px 20px;cursor:pointer}
.rec-playbtn:hover{background:var(--gold-hi)}
.rec-ap-story{max-width:720px}
.rec-ap-story p{color:var(--bone);line-height:1.65;margin:0 0 14px}
.rec-ap-story .lead{color:var(--gold-hi);font-size:17px}
.rec-ap-block{margin:22px 0 0}
.rec-ap-block h3{font-size:11px;letter-spacing:.24em;text-transform:uppercase;color:var(--gold);margin:0 0 8px}
.rec-ap-scripture{border-left:3px solid var(--gold);padding:4px 0 4px 16px;margin:0}
.rec-ap-scripture p{font-family:var(--serif);font-size:18px;line-height:1.6;color:var(--bone);margin:0}
.rec-ap-scripture cite{display:block;margin-top:8px;font-style:normal;font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:var(--gold)}
.rec-rail{display:grid;grid-template-columns:repeat(auto-fill,minmax(158px,1fr));gap:12px}
.rec-railcard{border:1px solid var(--line);border-radius:14px;overflow:hidden;background:var(--panel);cursor:pointer;text-align:left}
.rec-railcard:hover{border-color:var(--gold)}
.rec-railcard img{width:100%;height:150px;object-fit:cover;object-position:top;display:block}
.rec-railcard div{padding:10px 12px}
.rec-railcard b{display:block;font-size:13px;color:var(--bone);line-height:1.3}
.rec-railcard span{display:block;margin-top:3px;font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:var(--gold)}
.rec-scard-play{margin-top:8px}
.rec-scard-artist .rec-notplay{display:block;margin-top:8px}
.rec-railcard{position:relative}
video.rec-living-film{position:absolute;top:0;left:0;width:100%;height:150px;object-fit:cover;object-position:top;display:block;border:0;pointer-events:none;opacity:0;transition:opacity .32s ease}
@media(max-width:480px){video.rec-living-film{height:132px}}
.rec-livingctl{margin-top:12px}
.rec-living-toggle{background:none;border:1px solid var(--line);color:var(--mute);border-radius:999px;padding:6px 12px;font-size:10px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;cursor:pointer}
.rec-living-toggle:hover{border-color:var(--gold);color:var(--gold)}
.rec-living-toggle:focus-visible{outline:2px solid var(--gold);outline-offset:3px}
.rec-living-toggle[aria-pressed="true"]{color:var(--gold-hi);border-color:var(--gold-dim)}
@media(max-width:480px){.rec-rail{grid-template-columns:repeat(2,1fr)}.rec-railcard img{height:132px}.rec-ap-art{border-radius:14px}}
.rec-azfilter{margin-top:14px}
.rec-azfilter input{width:100%;background:var(--panel);border:1px solid var(--line);border-radius:12px;color:var(--bone);padding:12px 14px;font-size:15px}
.rec-azlist{margin-top:12px;border-top:1px solid var(--line)}
.rec-azrow{display:flex;gap:12px;align-items:baseline;padding:11px 6px;border-bottom:1px solid var(--line);cursor:pointer}
.rec-azrow b{color:var(--bone);font-size:15px}
.rec-az-cat{color:var(--gold);font-size:10px;letter-spacing:.18em;text-transform:uppercase}
.rec-az-sound{margin-left:auto;color:var(--mute);font-size:11px;letter-spacing:.08em;text-transform:uppercase;text-align:right}
.rec-az-none{color:var(--mute);padding:16px 6px}
.rec-railcard-index div{padding-top:22px}
.rec-search{margin-top:18px}
.rec-search-label{display:block;font-size:10.5px;font-weight:700;letter-spacing:.22em;text-transform:uppercase;color:var(--gold);margin-bottom:8px}
.rec-search input{width:100%;background:var(--panel);border:1px solid var(--line);border-radius:12px;color:var(--bone);padding:13px 14px;font-size:15px}
.rec-search-results{margin-top:8px}
.rec-search-hit{display:flex;gap:12px;align-items:baseline;width:100%;text-align:left;background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:11px 14px;margin-top:6px;cursor:pointer;color:var(--bone)}
.rec-search-hit span{color:var(--gold);font-size:10px;letter-spacing:.18em;text-transform:uppercase}
.rec-search-none{color:var(--mute);padding:8px 2px}
/* ——— album pages (The One + 163 Faith Christmas, packet 2026-12-06) ——— */
.rec-alb-card{display:grid;grid-template-columns:104px 1fr;gap:16px;border:1px solid var(--gold-dim);border-radius:18px;background:linear-gradient(150deg,#141003,#070707 70%);padding:16px;margin-top:14px;cursor:pointer}
@media(min-width:760px){.rec-alb-card{grid-template-columns:150px 1fr;padding:20px}}
/* ——— NEW RELEASES (settled verdicts 2026-12-19): nine genre rows, newest first, one card per album family. Mobile-first like the rest of this sheet: the base rules ARE the 390px layout; min-width queries only scale up. Cards reuse .rec-alb-card geometry; these rules add the row heads and the pair/debut furniture. No strip, no horizontal rail — rows stack clean at phone width. ——— */
.rec-nr-row{margin-top:26px}
.rec-nr-row:first-child{margin-top:20px}
.rec-nr-rowhead{display:flex;align-items:baseline;gap:10px;border-bottom:1px solid var(--line);padding-bottom:8px}
.rec-nr-rowhead .no{font-size:11px;color:var(--gold);letter-spacing:.14em;font-weight:700;white-space:nowrap}
.rec-nr-rowhead h3{font-family:var(--loud);text-transform:uppercase;font-size:clamp(20px,5vw,27px);line-height:1;color:var(--bone);margin:0}
.rec-nr-rowhead .ct{font-size:11px;color:var(--gold);letter-spacing:.14em;text-transform:uppercase;white-space:nowrap;margin-left:auto}
.rec-nr-chip{display:inline-block;margin-top:8px;border:1px solid var(--gold-dim);border-radius:999px;padding:4px 10px;font-size:10px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--gold)}
.rec-nr-chip-new{background:var(--gold);border-color:var(--gold);color:#0a0a0a;margin-left:6px}
/* ——— THE ALBUMS WALL — CONDENSED (founder rulings 2026-12-19 23:54 + 2026-12-20 00:00; verdict fresh-build/condense/CONSULT-VERDICT.md): genre rows in the New Releases taxonomy, ONE card per artist, full and partial albums together. Mobile-first like the rest of this sheet: the base grid IS the 390px layout — two across, minmax(0,1fr) so no card can push the row wider than the screen; min-width queries only add columns. Row heads reuse .rec-nr-rowhead. ——— */
.rec-wall-row{margin-top:30px}
.rec-wall-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:14px}
@media(min-width:760px){.rec-wall-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}}
@media(min-width:1100px){.rec-wall-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
.rec-wall-card{border:1px solid var(--gold-dim);border-radius:18px;background:linear-gradient(150deg,#141003,#070707 70%);padding:12px;cursor:pointer;min-width:0}
.rec-wall-card img{width:100%;aspect-ratio:1;border-radius:12px;object-fit:cover;object-position:50% 30%;border:1px solid rgba(212,175,55,.4);display:block}
.rec-wall-name{font-family:var(--loud);text-transform:uppercase;font-size:clamp(17px,4.6vw,22px);line-height:1.05;color:var(--bone);margin-top:12px}
.rec-wall-card .t{font-family:var(--serif);font-size:clamp(17px,4vw,21px);color:var(--bone);line-height:1.2;margin-top:6px}
.rec-wall-card .a{color:var(--mute);font-size:12.5px;margin-top:4px;line-height:1.45}
.rec-wall-count{margin-top:8px;font-size:10.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--gold)}
.rec-wall-toggle{margin-top:14px;background:none;border:1px solid var(--gold-dim);color:var(--bone);border-radius:999px;padding:10px 18px;font-size:11px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;cursor:pointer}
.rec-wall-toggle span{color:var(--gold)}
.rec-wall-toggle:hover{background:var(--gold);color:#0a0a0a}
.rec-wall-toggle:hover span{color:#0a0a0a}
.rec-nr-note{display:block;margin-top:8px;font-size:11.5px;color:var(--mute);letter-spacing:.02em}
.rec-nr-edition{background:none;border:1px solid var(--gold-dim);color:var(--bone);border-radius:999px;padding:9px 14px;font-size:10.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;cursor:pointer;white-space:nowrap}
.rec-nr-edition span{color:var(--gold)}
.rec-nr-edition:hover{background:var(--gold);color:#0a0a0a}
.rec-nr-edition:hover span{color:#0a0a0a}
.rec-alb-card img{width:100%;aspect-ratio:1;border-radius:12px;object-fit:cover;object-position:50% 30%;border:1px solid rgba(212,175,55,.4)}
.rec-alb-card .t{font-family:var(--serif);font-size:clamp(21px,4.4vw,28px);color:var(--bone);line-height:1.15}
.rec-alb-card .a{color:var(--mute);font-size:14px;margin-top:4px;line-height:1.5}
.rec-alb-card-actions{display:flex;align-items:center;gap:16px;flex-wrap:wrap;margin-top:12px}
.rec-alb-open{font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:var(--gold)}
.rec-alb-eyebrow{margin:24px 0 0;font-size:11px;letter-spacing:.3em;text-transform:uppercase;color:var(--gold)}
.rec-ap-class{display:inline-block;margin:18px 0 0;font-size:10.5px;font-weight:700;letter-spacing:.26em;text-transform:uppercase;color:var(--gold);border:1px solid var(--gold-dim);border-radius:999px;padding:6px 14px}
.rec-ap-dedication{margin:22px auto 0;max-width:540px}
.rec-ap-dedication p{font-family:var(--serif);font-size:20px;line-height:1.5;color:var(--bone);margin:0}
.rec-ap-dedication p:first-child{font-family:inherit;font-size:11px;font-weight:700;letter-spacing:.3em;color:var(--gold);margin:0 0 8px}
.rec-ap-billing{margin:20px auto 0;max-width:540px}
.rec-ap-billing p{font-size:14px;line-height:1.65;color:var(--mute);margin:0}
.rec-ap-billing p:first-child{font-family:var(--serif);font-size:18px;color:var(--gold-hi)}
.rec-alb-class{font-size:10px;font-weight:700;letter-spacing:.24em;text-transform:uppercase;color:var(--gold);margin-top:8px}
.rec-alb-playwrap{margin-top:22px}
.rec-alb-playall{font-size:15px;padding:14px 30px}
.rec-rel.rec-alb-row{grid-template-columns:24px 104px 1fr}
@media(min-width:760px){.rec-rel.rec-alb-row{grid-template-columns:36px 150px 1fr}}
.rec-alb-no{font-family:var(--loud);font-size:clamp(19px,3.6vw,28px);color:var(--gold);line-height:1.1;padding-top:8px}
.rec-alb-altbtn{display:inline-flex;align-items:center;gap:8px;background:none;color:var(--gold-hi);border:1px solid var(--gold-dim);border-radius:999px;font-weight:700;font-size:12.5px;letter-spacing:.04em;padding:10px 18px;cursor:pointer}
.rec-alb-altbtn:hover{border-color:var(--gold);color:var(--gold)}
.rec-alb-static{cursor:default}
.rec-alb-static:hover{border-color:var(--line)}
/* ——— THE PRODUCERS: the chairs (founder order + verdict 2026-12-18) ——— */
.rec-prods{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin-top:16px}
@media(min-width:1080px){.rec-prods{grid-template-columns:repeat(4,minmax(0,1fr))}}
.rec-prod{border:1px solid var(--gold-dim);border-radius:18px;background:var(--coal);overflow:hidden;display:flex;flex-direction:column;scroll-margin-bottom:132px}
.rec-prod.open{grid-column:1/-1;border-color:var(--gold)}
.rec-prod-art{position:relative;aspect-ratio:1;background:#0a0a0a;box-shadow:inset 0 0 0 1px rgba(212,175,55,.35)}
.rec-prod-art img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 22%;display:block}
.rec-prod.open .rec-prod-art{width:min(300px,100%);margin:0 auto}
.rec-prod-body{padding:16px 18px 18px;display:flex;flex-direction:column;gap:7px;flex:1}
.rec-prod-body h3{font-family:var(--serif);font-size:clamp(20px,4vw,24px);line-height:1.1;color:var(--bone);margin:0}
.rec-prod .lane{color:var(--gold-hi);font-size:13px;line-height:1.45}
.rec-prod-catch{color:var(--bone);font-family:var(--serif);font-style:italic;font-size:15.5px;line-height:1.4}
.rec-prod-toggle{align-self:flex-start;background:none;border:1px solid var(--gold-dim);color:var(--gold-hi);border-radius:999px;padding:8px 15px;font-size:10.5px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;cursor:pointer;margin-top:2px}
.rec-prod-toggle:hover{border-color:var(--gold);color:var(--gold)}
.rec-prod-toggle:focus-visible,.rec-prod-sounds button:focus-visible{outline:2px solid var(--gold);outline-offset:3px}
.rec-prod-more{margin-top:6px;display:flex;flex-direction:column;gap:8px}
.rec-prod-more[hidden]{display:none}
.rec-prod-bio{color:var(--bone);opacity:.92;font-size:14px;line-height:1.6}
.rec-prod-sound{color:var(--mute);font-size:13.5px;line-height:1.6}
.rec-prod-casa{border:1px solid var(--gold);border-radius:14px;padding:13px 15px;background:rgba(212,175,55,.06);margin-top:4px}
.rec-prod-casa-name{display:block;font-size:10px;letter-spacing:.3em;text-transform:uppercase;color:var(--gold)}
.rec-prod-casa p{color:var(--bone);font-size:13.5px;line-height:1.55;margin-top:4px}
.rec-prod-sounds{margin-top:auto;padding-top:10px;display:flex;flex-wrap:wrap;gap:7px;align-items:center}
.rec-prod-sounds-label{font-size:9.5px;letter-spacing:.22em;text-transform:uppercase;color:var(--mute);width:100%}
.rec-prod-sounds button{background:none;border:1px solid var(--line);color:var(--bone);border-radius:999px;padding:6px 12px;font-size:11px;letter-spacing:.06em;cursor:pointer}
.rec-prod-sounds button:hover{border-color:var(--gold);color:var(--gold-hi)}
/* ——— PRODUCER BREAKDOWN: their artists, by genre (2026-12-19) ——— */
.rec-pbd{margin-top:20px;border-top:1px solid var(--line);padding-top:16px}
.rec-pbd-label{font:700 11px 'Space Grotesk',sans-serif;letter-spacing:.24em;text-transform:uppercase;color:var(--gold);margin:0 0 4px}
.rec-pbd-genre{font:700 15px 'Space Grotesk',sans-serif;letter-spacing:.06em;color:var(--gold-hi);margin:16px 0 2px}
.rec-pbd-row{margin-top:20px;padding-top:16px;border-top:1px solid var(--line)}
.rec-pbd-label + .rec-pbd-row{margin-top:6px;padding-top:0;border-top:0}
.rec-pbd-row .rec-pbd-genre{margin-top:0}
.rec-pbd-gcount{display:inline-block;margin-left:8px;font:700 10px 'Space Grotesk',sans-serif;letter-spacing:.08em;color:#141414;background:var(--gold);border-radius:999px;padding:2px 8px;vertical-align:2px}
.rec-pbd-studio{font:700 9px 'Space Grotesk',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--mute);border:1px solid rgba(255,255,255,.18);padding:2px 6px;white-space:nowrap}
.rec-pbd-credit{font:600 11px 'Space Grotesk',sans-serif;letter-spacing:.06em;color:var(--gold)}
.rec-pbd-collapse{margin-top:18px;background:none;border:1px solid var(--gold-dim);color:var(--gold-hi);border-radius:999px;padding:8px 15px;font:700 10.5px 'Space Grotesk',sans-serif;letter-spacing:.18em;text-transform:uppercase;cursor:pointer}
.rec-pbd-collapse:hover{border-color:var(--gold);color:var(--gold)}
.rec-pbd-collapse:focus-visible{outline:2px solid var(--gold);outline-offset:3px}
.rec-pbd-entry{display:flex;gap:12px;padding:10px 0;border-top:1px solid rgba(212,175,55,.14)}
.rec-pbd-row .rec-pbd-entry:first-of-type{border-top:0}
.rec-pbd-head{display:flex;gap:12px;align-items:flex-start;background:none;border:0;padding:0;cursor:pointer;text-align:left;flex:0 0 auto}
.rec-pbd-portrait{width:46px;height:46px;object-fit:cover;border:1px solid rgba(212,175,55,.45);display:block;flex:0 0 auto}
.rec-pbd-artistname{font:700 14px 'Space Grotesk',sans-serif;color:var(--bone);padding-top:2px}
.rec-pbd-head:hover .rec-pbd-artistname{color:var(--gold-hi)}
.rec-pbd-works{list-style:none;margin:2px 0 0;padding:0;flex:1;min-width:0}
.rec-pbd-work{display:flex;align-items:center;gap:10px;padding:3px 0}
.rec-pbd-art{width:30px;height:30px;object-fit:cover;border:1px solid rgba(212,175,55,.35);flex:0 0 auto}
.rec-pbd-workmain{flex:1;min-width:0}
.rec-pbd-link{background:none;border:0;padding:0;cursor:pointer;font:600 13px 'Space Grotesk',sans-serif;color:var(--bone);text-align:left}
.rec-pbd-link:hover{color:var(--gold-hi)}
.rec-pbd-chip{display:inline-block;margin-left:8px;font:700 9px 'Space Grotesk',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--gold);border:1px solid rgba(212,175,55,.5);padding:2px 6px;vertical-align:2px;white-space:nowrap}
.rec-pbd-remix{background:none;border:0;padding:0;cursor:pointer;font:700 11px 'Space Grotesk',sans-serif;letter-spacing:.08em;color:var(--gold);white-space:nowrap}
.rec-pbd-remix:hover{color:var(--gold-hi)}
.rec-pbd-cat{font:600 10px 'Space Grotesk',sans-serif;letter-spacing:.1em;color:var(--mute);white-space:nowrap}
.rec-pbd-tracks{display:block;font:500 11px 'Space Grotesk',sans-serif;color:var(--mute);margin-top:2px}
.rec-pbd-body{flex:1;min-width:0}
.rec-pbd-name{background:none;border:0;padding:0;cursor:pointer;font:700 14px 'Space Grotesk',sans-serif;color:var(--bone);text-align:left}
.rec-pbd-name:hover{color:var(--gold-hi)}
.rec-pbd-note{font:500 12px 'Space Grotesk',sans-serif;color:var(--mute);margin:3px 0 0}
@media (max-width:640px){.rec-pbd-entry{flex-direction:column;gap:6px}.rec-pbd-works{width:100%}}
/* ——— album pages v2: playlist rows (founder direction 2026-12-06 — cover on top, numbered song list below, no artist grid) ——— */
.rec-pl-list{margin-top:28px;border-top:1px solid var(--line)}
.rec-pl-row{display:flex;align-items:center;gap:14px;padding:13px 10px;border-bottom:1px solid var(--line);cursor:pointer}
.rec-pl-row:hover{background:rgba(212,175,55,.06)}
.rec-pl-row:focus-visible{outline:2px solid var(--gold);outline-offset:-2px}
.rec-pl-no{font-family:var(--loud);font-size:17px;color:var(--gold);min-width:26px;text-align:right;line-height:1}
.rec-pl-main{flex:1;min-width:0}
.rec-pl-t{font-size:15.5px;color:var(--bone);line-height:1.35}
.rec-pl-dur{font-size:13px;color:var(--mute);white-space:nowrap}
.rec-pl-video{flex:none;font-size:9.5px;font-weight:700;letter-spacing:.18em;color:var(--gold);border:1px solid var(--gold-dim);border-radius:999px;padding:4px 9px;white-space:nowrap}
.rec-pl-v2{flex:none;padding:7px 14px;font-size:12px}
.rec-pl-row.rec-pl-off{cursor:default}
.rec-pl-row.rec-pl-off:hover{background:none}
@media(max-width:480px){.rec-pl-row{gap:10px;padding:12px 6px}.rec-pl-t{font-size:14.5px}}

`;

/* ================= STRUCTURE ================= */

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let cssDone = false;
function injectCss() {
  if (cssDone) return; cssDone = true;
  const st = document.createElement('style');
  st.dataset.recordsCss = '1';
  st.textContent = CSS;
  document.head.appendChild(st);
}

function heroHtml() {
  return `<section class="rec-hero reveal" aria-label="${esc(LABEL.name)}">
    <img class="rec-seal" src="${esc(LABEL.seal)}" alt="${esc(LABEL.name)} — the Seal" onerror="this.remove()">
    <p class="rec-imprint">${esc(LABEL.imprint)}</p>
    <h1 class="rec-loud"><span class="l1">Loud</span><span class="l2">Faith.</span><span class="l3">No boxes.</span></h1>
    <p class="rec-tagline">${esc(LABEL.tagline)}</p>
    <p class="rec-whatitis">${esc(LABEL.whatItIs)}</p>
    <p class="rec-ownerline">${esc(LABEL.ownerLine)}</p>
    <div class="rec-hero-actions">
      <button type="button" class="rec-btn gold" data-scrollto="rec-sound">Find your sound <span>↗</span></button>
      <button type="button" class="rec-btn ghost" data-scrollto="rec-releases">The albums</button>
    </div>
    <p class="rec-hero-note">The sound is real. The roster is signed. <b>✦</b> Proverbs 16:3</p>
  </section>`;
}

/* Framing interface (interface only — no calibrated values yet): an act,
   member, artist page, or release may carry focus (vertical object-position,
   e.g. '30%', or a full '35% 30%' pair), focusX (horizontal override, e.g.
   '35%'), and artClass (extra frame class: 'rec-card-art--wide' on cards,
   'rec-voice--wide' on a duo member, 'rec-duo--wide' on the duo band).
   Absent fields render exactly as before. */
function frameClass(x) { return x && x.artClass ? ` ${esc(x.artClass)}` : ''; }
/* PORTRAIT FOCUS (2026-12-20): every artist/member/producer record in
   label-artists.json carries a measured focus point (focus: "PX% PY%",
   the face's position in its portrait file). Surfaces whose render
   object carries no focus of its own -- RELEASES rows, ACTS members,
   album covers that ARE portrait files -- resolve the focus of the
   record that owns the portrait file, so every cropped portrait
   renders on its face instead of the bare CSS default. */
let _artFocusMap = null;
function artFocusRecord(path) {
  if (!path || !pagesDoc) return null;
  if (!_artFocusMap) {
    if (!pagesDoc.artists || !pagesDoc.artists.length) return null;
    _artFocusMap = new Map();
    const put = (rec) => { if (rec && rec.portrait && !_artFocusMap.has(rec.portrait)) _artFocusMap.set(rec.portrait, rec); };
    for (const a of pagesDoc.artists) { put(a); for (const m of a.members || []) put(m); }
    for (const p of pagesDoc.producers || []) put(p);
  }
  return _artFocusMap.get(path) || null;
}
function artFocusStyle(path) {
  const rec = artFocusRecord(path);
  return rec ? frameStyle(rec) : '';
}
function frameStyle(x) {
  if (x && !x.focus && !x.focusX) {
    const owner = artFocusRecord(x.portrait || x.art);
    if (owner && owner !== x) return frameStyle(owner);
  }
  if (!x || (!x.focus && !x.focusX)) return '';
  let px = x.focusX || '50%';
  let py = '50%';
  if (x.focus) {
    const parts = String(x.focus).trim().split(/\s+/);
    if (parts.length > 1) { px = x.focusX || parts[0]; py = parts[1]; } else { py = parts[0]; }
  }
  return ` style="object-position:${esc(px)} ${esc(py)}"`;
}

/* NOW-PLAYING STAGE helpers (now-playing-stage packet): resolve, at
   play time, the stage fields for a track -- the artist's cinematic
   (the `cine` field on the artist's label-artists.json record, the
   same home the cut-off-faces packet gave focus/focusX/artClass),
   its framing, and the artist-level still. Resolution happens at
   click / queue-build time, never at first paint, so pagesDoc has
   loaded. A name that matches nothing resolves to nulls: the still
   chain still gets the row's own art at the call site, and no path
   can regress below the pre-packet behavior. */
function focusPos(x) {
  if (!x || (!x.focus && !x.focusX)) return null;
  let px = x.focusX || '50%';
  let py = '50%';
  if (x.focus) {
    const parts = String(x.focus).trim().split(/\s+/);
    if (parts.length > 1) { px = x.focusX || parts[0]; py = parts[1]; } else { py = parts[0]; }
  }
  return px + ' ' + py;
}
function cineOfPage(page) {
  if (!page) return { cine: null, cineFocus: null };
  return { cine: page.cine || null, cineFocus: focusPos(page) };
}
function cineOfSlug(slug) {
  if (!pagesDoc || !slug) return { cine: null, cineFocus: null };
  return cineOfPage(pagesDoc.artists.find((a) => a.slug === slug) || null);
}
function stageOfNamePacket(artistName) {
  const none = { artistArt: null, cine: null, cineFocus: null };
  if (!artistName) return none;
  const name = String(artistName);
  const primary = name.split(' feat. ')[0];
  for (const a of ACTS) {
    if (a.billing === name || a.billing === primary) {
      const c = cineOfSlug(a.slug);
      return { artistArt: a.art || null, cine: c.cine, cineFocus: c.cineFocus };
    }
    const m = (a.members || []).find((mm) => mm.name === name || mm.name === primary);
    if (m) {
      const c = cineOfSlug(a.slug);
      return { artistArt: m.portrait || a.art || null, cine: c.cine, cineFocus: c.cineFocus };
    }
  }
  return none;
}
/* END now-playing-stage helpers */

/* CINEMATIC-WIRING AMENDMENT R1a (2026-12-17, this packet): the
   packet's stageOfName resolves the (now-removed) duo record for
   solo billings and misses RELEASES billing variants, so its cine
   can come back null for artists who DO carry one. The wrapper
   below rescues the cine fields only -- the packet's still result
   (artistArt) is never overridden, and its nulls stand whenever no
   rescue record carries a cine. Duo and group billings ('Malachi &
   Amara Grace', 'Miriam Shiloh & Amara Grace', the Multitude group
   row) deliberately rescue nothing: the legacy duo film wires to
   neither solo record, and picking one solo film for a joint
   billing is a designation call, not a resolver default. */
function stageOfName(artistName) {
  const out = stageOfNamePacket(artistName);
  if (out.cine || !artistName) return out;
  const rescued = cineRescue(String(artistName).split(' feat. ')[0]);
  if (rescued.cine) {
    out.cine = rescued.cine;
    out.cineFocus = rescued.cineFocus;
    if (!out.artistArt) out.artistArt = rescued.artistArt;
  }
  return out;
}
/* Billing-name rescue for the cine fields only. Tries, in order:
   the page record whose name is the billing's primary segment; the
   slugified primary (a leading 'The ' is dropped -- RELEASES bills
   'The Multitude' with the article; its slug is 'multitude'); and
   one explicit alias for the one remaining known variance (RELEASES
   bills 'Malachi Reed'; his page record is named 'Malachi').
   Returns nulls unless the found record actually carries a cine. */
const CINE_NAME_ALIASES = { 'Malachi Reed': 'malachi' };
function cineRescue(primary) {
  const none = { artistArt: null, cine: null, cineFocus: null };
  if (!primary || !pagesDoc) return none;
  const fromRecord = (rec) => (rec && rec.cine)
    ? { artistArt: rec.portrait || null, cine: rec.cine, cineFocus: focusPos(rec) }
    : none;
  const byName = pagesDoc.artists.find((a) => a.name === primary);
  if (byName && byName.cine) return fromRecord(byName);
  const slugGuess = primary.toLowerCase().replace(/^the\s+/, '').replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const bySlug = pagesDoc.artists.find((a) => a.slug === slugGuess);
  if (bySlug && bySlug.cine) return fromRecord(bySlug);
  const alias = CINE_NAME_ALIASES[primary];
  if (alias) {
    const byAlias = pagesDoc.artists.find((a) => a.slug === alias);
    if (byAlias && byAlias.cine) return fromRecord(byAlias);
  }
  return none;
}

function featuredHtml(act) {
  return `
  <article class="rec-act reveal">
    <div class="rec-duo${frameClass(act)}">
      ${act.members.map((m) => `
      <figure class="rec-voice${frameClass(m)}">
        <img loading="lazy" src="${esc(m.portrait)}" alt=""${frameStyle(m)} onerror="this.remove()">
        <figcaption class="cap"><b>${esc(m.name)}</b><span>${esc(m.role)}</span></figcaption>
      </figure>`).join('')}
    </div>
    <div class="rec-act-main">
      <h3><a href="${esc(act.artistHash)}" style="color:inherit;text-decoration:none">${esc(act.billing)}</a></h3>
      <span class="rec-chip">${esc(act.chip)}</span>
      <p class="rec-actbio">${esc(act.actBio)}</p>
      <div class="rec-voicebios">
        ${act.members.map((m) => `<div class="rec-voicebio"><b>${esc(m.name)}</b><p>${esc(m.bio)}</p></div>`).join('')}
      </div>
      <div class="rec-actlinks">
        <a class="rec-goldbtn" href="${esc(act.artistHash)}">Hear the duo <span>↗</span></a>
        ${hasPage(act.slug) ? `<a class="rec-card-page" href="#/records/${esc(act.slug)}" data-artist-page="${esc(act.slug)}">Their page <span>↗</span></a>` : ''}
      </div>
    </div>
  </article>`;
}


   
function stateHtml(rel) {
     if (rel.state === 'playable' && rel.src) {
          return `<button type="button" class="rec-playbtn" data-play-src="${esc(rel.src)}" data-play-title="${esc(rel.title)}" data-play-sub="${esc(rel.artistName)}"${rel.video ? ` data-play-video="${esc(rel.video)}"` : ''}>▶ Play</button>`;
     }
  const label = rel.state === 'coming' ? 'Arrives with the film' : 'Not yet playable';
  return `<span class="rec-notplay"><span class="dot"></span>${label}</span>
    <p class="rec-notplay-note">${esc(rel.note)}</p>`;
}

function releasesHtml() {
  return RELEASES.map((rel) => `
  <article class="rec-rel reveal">
    <img loading="lazy" src="${esc(rel.art)}" alt=""${frameStyle(rel)} onerror="this.remove()">
    <div>
      <div class="t">${esc(rel.title)}${rel.catalog ? `<span class="rec-cat">${esc(rel.catalog)}</span>` : ''}</div>
      <div class="a">${esc(rel.artistName)}</div>
      <div class="k">${esc(rel.kind)} · ${esc(LABEL.name)}</div>
      <p class="credits">${LABEL.credits.map(esc).join(' · ')}</p>
      <div class="state">${stateHtml(rel)}</div>
    </div>
  </article>`).join('');
}

function soundCardHtml(g, i) {
  const acts = soundActs(g);
  const count = acts.length;
  const chip = count ? `<span class="chip">${count} ARTIST${count === 1 ? '' : 'S'}</span>` : '<span class="chip open">OPEN LANE</span>';
  const go = count
    ? 'Meet the artists <b>\u2192</b>'
    : (count ? 'Explore the sound <b>\u2197</b>' : 'Bring us this sound <b>\u2197</b>');
  return `
    <button type="button" class="rec-scard" data-genre-card="${i}" aria-pressed="${i === 0}" aria-label="Explore ${esc(g.n)}${count ? ` \u2014 ${count} artists on the roster` : ' \u2014 an open lane'}">
      <img loading="lazy" src="${esc(g.art || '')}" alt=""${artFocusStyle(g.art || '')} onerror="this.remove()">
      <span class="shade"></span>
      <span class="num">SOUND ${String(i + 1).padStart(2, '0')}</span>
      ${chip}
      <span class="body">
        <span class="name">${esc(g.n)}</span>
        <span class="mini" style="display:block">${esc(g.mini)}</span>
        <span class="go" style="display:block">${go}</span>
      </span>
    </button>`;
}

function familyChipsHtml() {
  const chip = (slug, name) => {
    const active = (slug || null) === soundFamilyFilter;
    return '<button type="button" class="rec-family-chip' + (active ? ' is-active' : '') + '" data-family="' + esc(slug) + '" aria-pressed="' + active + '">' + esc(name) + '</button>';
  };
  return '<div class="rec-family-chips" role="group" aria-label="Filter sounds by family">' + chip('', 'All Sounds') + SOUND_FAMILIES.map((f) => chip(f.slug, f.name)).join('') + '</div>';
}

function soundHtml() {
  const g0 = GENRES[0];
  const family = SOUND_FAMILIES.find((f) => f.slug === soundFamilyFilter);  const visibleGenres = family ? GENRES.filter((g) => family.sounds.includes(g.slug)) : GENRES;  const gridGenres = visibleGenres.filter((g) => GENRES.indexOf(g) < SOUND_GRID_COUNT);
  const moreGenres = visibleGenres.filter((g) => GENRES.indexOf(g) >= SOUND_GRID_COUNT);
  return `
  <div class="rec-mood reveal" id="rec-mood">
    <span class="k">\u2726 Find your sound</span>
    <h4>What are you carrying today?</h4>
    <div class="row">
      <input id="rec-mood-input" type="text" maxlength="90" placeholder="Tell the page your mood \u2014 joy, battle, late-night peace\u2026" aria-label="Your mood">
      <button type="button" class="find" id="rec-mood-find">Find my sound</button>
      <button type="button" class="ask" id="rec-mood-ask">Ask FaithGuide \u2726</button>
    </div>
    <p class="ans" id="rec-mood-answer" aria-live="polite">The page\u2019s own picker \u2014 it reads your words and lights up your sound. For doors and questions, FaithGuide is one tap away.</p>
  </div>
  <div class="rec-sgrid" id="rec-genre-grid" role="group" aria-label="The sounds of the label \u2014 choose one">
    ${familyChipsHtml()}
      ${gridGenres.map((g) => soundCardHtml(g, GENRES.indexOf(g))).join('')}
  </div>
  <div class="rec-soundlist more" id="rec-genre-more" role="group" aria-label="More sounds">
    ${moreGenres.map((g, j) => `
    <button type="button" class="rec-sound-row" data-genre="${GENRES.indexOf(g)}" aria-pressed="false" aria-label="Explore ${esc(g.n)}">
      <span class="rec-sound-num">SOUND ${String(GENRES.indexOf(g) + 1).padStart(2, '0')}</span>
      <span class="rec-sound-name">${esc(g.n)}</span>
      <span class="rec-sound-mini">${esc(g.mini)}</span>
      <span class="arr">\u2197</span>
    </button>`).join('')}
  </div>
  <div class="rec-genre-detail" id="rec-genre-detail" aria-live="polite">
    <div class="rec-genre-detail-index" id="rec-genre-detail-index">SOUND 01 / ${GENRES.length}</div>
    <div><h4 id="rec-genre-detail-title">${esc(g0.n)}</h4><p id="rec-genre-detail-copy">${esc(g0.description)}</p></div>
    <button type="button" class="rec-genre-pitch" id="rec-genre-pitch">Bring us this sound <span>\u2197</span></button>
  </div>`;
}

function breakHtml() {
  return `<section class="rec-break reveal" aria-label="16:3 Faith Records mission statement">
    <span class="side">No perfect people needed</span>
    <p>Faith isn&rsquo;t<br><i>quiet.</i><br>Neither are we.</p>
    <span class="stk">A movement<br>not a mold ✦</span>
  </section>`;
}

function storyHtml() {
  return `
  <div class="rec-manifesto reveal">
    <h3>This isn&rsquo;t about<br>making <em>church music.</em><br>It&rsquo;s about making<br><em>honest music.</em></h3>
    <p>Not a checklist. Not a formula. Not a demand that you sound like somebody else. We believe the gifts you&rsquo;ve been given deserve to be heard, and the person behind the music deserves to be seen.</p>
    <div class="mbottom"><span>All genres. One foundation.</span><span>16:3 Faith Records</span></div>
  </div>
  <div class="rec-story">
    ${STORY.map((s) => `<article class="reveal"><h3>${esc(s.h)}</h3><p>${esc(s.p)}</p></article>`).join('')}
  </div>
  <div class="rec-values">
    ${VALUES.map((v) => `<article class="reveal"><span>${esc(v.n)} /</span><h3>${esc(v.h)}</h3><p>${esc(v.p)}</p></article>`).join('')}
  </div>`;
}

function submitHtml() {
  return `
  <div class="rec-submit">
    <div class="rec-submit-copy">
      <h3>Got a<br><span>voice?</span><br>Let&rsquo;s hear<br>it.</h3>
      <p>Rappers. Singers. Producers. Bands. Songwriters. DJs. Choirs. All backgrounds. All genres. If your music is genuine and your heart is in it, introduce yourself.</p>
      <p>This door is an introduction, nothing more — it makes no promises. No A&amp;R review, signing, or reply is guaranteed; what&rsquo;s guaranteed is that a real introduction lands in the house inbox.</p>
      <div class="sideline"><b>✦</b> Your name could go here.</div>
    </div>
    <div class="rec-formwrap">
      <div class="rec-formhead"><span>Artist introduction / 001</span><span>✦ First contact</span></div>
      <form id="rec-submit-form" novalidate>
        <label for="recf-name">Artist / group name <b>*</b></label>
        <input id="recf-name" name="artist" autocomplete="name" required maxlength="90" placeholder="What do we call you?">
        <div class="rec-formrow">
          <div><label for="recf-email">Email address <b>*</b></label><input type="email" id="recf-email" name="email" autocomplete="email" required placeholder="you@example.com"></div>
          <div><label for="recf-genre">Your sound <b>*</b></label><select id="recf-genre" name="genre" required>
            <option value="">Choose your lane</option>
            ${GENRES.map((g) => `<option>${esc(g.select)}</option>`).join('')}
          </select></div>
        </div>
        <label for="recf-link">A link to your music <b>*</b></label>
        <input id="recf-link" name="music" type="url" required placeholder="https://soundcloud.com/... or other listening link">
        <label for="recf-story">Tell us your story</label>
        <textarea id="recf-story" name="story" rows="4" maxlength="1600" placeholder="What moves you to make music? What&rsquo;s your sound? (Optional)"></textarea>
        <label class="rec-consent"><input id="recf-confirm" type="checkbox" required><span>I own or have permission to share the music in my submission. <b>*</b></span></label>
        <button class="rec-submitbtn" type="submit">Prepare my email introduction <span>↗</span></button>
        <p class="rec-formfine">This form opens your email app with a prepared message to <a href="mailto:hello@163faith.com">hello@163faith.com</a>. Nothing is uploaded, stored, or sent by this page — you press Send in your own email app. Introducing yourself does not promise a response, representation, or recording agreement.</p>
        <p class="rec-formstatus" id="rec-form-status" aria-live="polite"></p>
        <button class="rec-copybtn" type="button" id="rec-copy-submission" hidden>Copy introduction details instead ↗</button>
      </form>
    </div>
  </div>`;
}


/* ================= ARTIST PAGE =================
   The Kairo template, adapted: the host presents the artist (Seal +
   imprint), the portrait hero, the releases sequenced as the core,
   the story below, and a closing rail of fellow acts. */

function apReleaseHtml(rel) {
  const playable = !!(rel.play && rel.play.state === 'playable' && rel.play.src);
  const state = playable
    ? `<button type="button" class="rec-playbtn" data-play-src="${esc(rel.play.src)}" data-play-title="${esc(rel.title)}" data-play-sub="${esc(rel.billing)}"${rel.play.video ? ` data-play-video="${esc(rel.play.video)}"` : ''}>▶ Play</button>`
    : `<span class="rec-notplay"><span class="dot"></span>Not yet playable</span>
    <p class="rec-notplay-note">${esc(rel.note || 'On paper in the 163FR catalog. A record plays here the moment its master is live on this site — the founder hears every master first.')}</p>`;
  return `
  <article class="rec-rel reveal">
    <img loading="lazy" src="${esc(rel.art)}" alt=""${frameStyle(rel)} onerror="this.remove()">
    <div>
      <div class="t">${esc(rel.title)}${rel.catalog ? `<span class="rec-cat">${esc(rel.catalog)}</span>` : ''}</div>
      <div class="a">${esc(rel.billing)}</div>
      <div class="k">${esc(rel.kind)} · ${esc(LABEL.name)}</div>
      <p class="credits">${LABEL.credits.map(esc).join(' · ')}</p>
      <div class="state">${state}</div>
    </div>
  </article>`;
}

/* The act's primary sound: its SOUND_ACTS home that is not a
   secondary membership (SOUND_SECONDARY names the exceptions). */
function primarySoundOf(slug) {
  for (const g of GENRES) {
    const list = SOUND_ACTS[g.slug] || [];
    if (list.includes(slug) && !(SOUND_SECONDARY[g.slug] || []).includes(slug)) return g;
  }
  return null;
}

function railCardHtml(a) {
  return `
    <article class="rec-railcard${frameClass(a)}" data-artist-page="${esc(a.slug)}" role="link" tabindex="0" aria-label="Open ${esc(a.name)} — their page">
      <img loading="lazy" src="${esc(a.portrait)}" alt=""${frameStyle(a)} onerror="this.remove()">
      <div><b>${esc(a.name)}</b><span>${esc(a.catalog)}</span></div>
    </article>`;
}

/* The More-from-the-Label rail, capped (PACKET §2.3e): same-sound
   siblings first (SOUND_ACTS list order), then playable-flagship
   acts, then the rest in roster order — 24 cards, then the index
   card. Per-page rail cost is constant at any roster size. */
function apRailHtml(page) {
  const g = primarySoundOf(page.slug);
  const sibs = g ? soundActs(g).filter((s) => s !== page.slug) : [];
  const sibSet = new Set(sibs);
  const rest = pagesDoc.artists.filter((a) => a.slug !== page.slug && !sibSet.has(a.slug));
  const playableFirst = (arr) => [...arr].sort((x, y) => (flagshipOf(y) ? 1 : 0) - (flagshipOf(x) ? 1 : 0));
  const ordered = [
    ...sibs.map((s) => pagesDoc.artists.find((a) => a.slug === s)).filter(Boolean),
    ...playableFirst(rest),
  ].slice(0, 24);
  return `<div class="rec-rail">${ordered.map(railCardHtml).join('')}
    <article class="rec-railcard rec-railcard-index" data-artists-index role="link" tabindex="0" aria-label="See everyone — the A–Z index">
      <div><b>See everyone</b><span>The A–Z index →</span></div>
    </article></div>`;
}

/* ================= THE ALBUMS (artist pages) =================
   ALBUM PRINCIPALS — whose album each ALBUMS entry is. Derived
   from each album's own billing as rendered on its album page:
   the title billing ("<Album> — <Artist>") and the credits line
   ("All songs — <Artist>, 16:3 Faith Records"), which names the
   featured/guest artists as guests in the same breath. ALBUMS
   carries no ownership field, so the mapping is stated here
   explicitly rather than inferred at render — credit order,
   track counts and the artists[] list do NOT decide it (that
   list carries featured guests alongside principals). Label
   compilations — 163 Faith Christmas, The One, The One
   Volume 2 — are billed to the house itself ("16:3 Faith
   Presents…"; "All songs — 16:3 Faith Records") and belong to
   no artist page. Guests get no card: Sing, O Heavens is Of The
   Heavens' album — Micah Sterling, Gideon Vale and Silas Reed
   are its featured guests (its own credits say so) and it never
   renders as theirs. Producer-only credits never appear here. */
const ALBUM_PRINCIPALS = {
  'war-with-these-strings': ['gideon-vale'],
  'sing-o-heavens': ['of-the-heavens'],
  'the-sound-of-the-seventh': ['jubal-banks'],
  'the-sound-of-the-seventh-remix': ['jubal-banks'],
  'hands-that-hold-the-line': ['levi-hart'],
  'hands-that-hold-the-line-remix': ['levi-hart'],
  'closer-than-the-silence': ['micah-sterling'],
  'closer-than-the-silence-remix': ['micah-sterling'],
  'cielo-abierto': ['alondra-solana'],
  'cielo-abierto-remix': ['alondra-solana'],
  'eighty-years-at-the-table': ['june-abernathy'],
  'eighty-years-at-the-table-remix': ['june-abernathy'],
  'rita-and-kevin': ['miriam-shiloh', 'silas-reed'],
  'more-of-you': ['miriam-shiloh'],
  'more-of-you-remix': ['miriam-shiloh'],
  'every-instrument-in-the-house': ['titus-oyelaran'],
  'every-instrument-in-the-house-remix': ['titus-oyelaran'],
};

/* The artist's own albums, in ALBUMS order — an Original and its
   Remix sit adjacent in ALBUMS, so pairs stay together. */
function principalAlbumsOf(pageSlug) {
  return ALBUMS.filter((a) => !a.hideFromListings && (ALBUM_PRINCIPALS[a.slug] || []).includes(pageSlug));
}

function artistPageHtml(page) {
  const members = page.members && page.members.length ? `
    <div class="rec-duo rec-ap-members">
      ${page.members.map((m) => `
      <figure class="rec-voice${frameClass(m)}">
        <img loading="lazy" src="${esc(m.portrait)}" alt=""${frameStyle(m)} onerror="this.remove()">
        <figcaption class="cap"><b>${esc(m.name)}</b><span>${esc(m.role)}</span></figcaption>
      </figure>`).join('')}
    </div>
    <div class="rec-voicebios" style="max-width:620px;margin:14px auto 0;text-align:left">
      ${page.members.map((m) => `<div class="rec-voicebio"><b>${esc(m.name)}</b><p>${esc(m.bio)}</p></div>`).join('')}
    </div>` : '';
  /* THE ALBUMS + THE RECORDS (per-album dedup): the artist's
     principal albums render as canonical album cards BEFORE the
     records. A legacy flat "Album ·" release whose `album` slug
     names one of those same albums is the same record in its old
     flat shape — suppressed here, render-time only (the JSON is
     untouched), so no album ever shows twice on the page.
     Unmatched legacy cards and every single stay. If suppression
     leaves the records empty, THE RECORDS is omitted whole.
     (Placement flip: swap the two interpolations where the
     template consumes albumsSection/recordsSection below.) */
  const myAlbums = principalAlbumsOf(page.slug);
  const myAlbumSlugs = new Set(myAlbums.map((a) => a.slug));
  const shownReleases = (page.releases || []).filter((r) => !(r.album && myAlbumSlugs.has(r.album)));
  const albumsSection = myAlbums.length ? `
    <div class="rec-sechead reveal"><span class="no">The Albums</span><h2>The <em>albums.</em></h2><p>The full-length records — tap one to open its page; every song in order, ready to play.</p></div>
    ${myAlbums.map(albumCardHtml).join('')}` : '';
  const recordsSection = shownReleases.length ? `
    <div class="rec-sechead reveal"><span class="no">The Records</span><h2>The <em>records.</em></h2><p>Filed in order, states stated plainly — a record plays here when its master is live, and not a moment before.</p></div>
    <div>${shownReleases.map(apReleaseHtml).join('')}</div>` : '';
  return `
    <button type="button" class="rec-back" data-back>← The Label</button>
    <section class="rec-ap-hero reveal" aria-label="${esc(page.name)}">
      <img class="rec-ap-seal" src="${esc(LABEL.seal)}" alt="${esc(LABEL.name)} — the Seal" onerror="this.remove()">
      <p class="rec-imprint">${esc(LABEL.imprint)}</p>
      <div class="rec-ap-art"><img src="${esc(page.portrait)}" alt="${esc(page.name)}" onerror="this.remove()"></div>
      ${members}
      <p class="rec-ap-cat"><span class="rec-cat">${esc(page.catalog)}</span></p>
      <h1 class="rec-ap-name">${esc(page.name)}</h1>
      <p class="rec-ap-lane">${esc(page.lane)}</p>
      <span class="rec-chip rec-ap-chip">Signed to 16:3 Faith Records</span>
      <p class="rec-ap-bio">${esc(page.bio)}</p>
    </section>${albumsSection}${recordsSection}
    <div class="rec-sechead reveal"><span class="no">The Story</span><h2>Who <em>they are.</em></h2></div>
    <div class="rec-ap-story reveal">
      <p class="lead">${esc(page.identity)}</p>
      <p>${esc(page.story)}</p>
      <div class="rec-ap-block"><h3>The sound</h3><p>${esc(page.sound)}</p></div>
      <div class="rec-ap-block"><h3>The anchor</h3>
        <blockquote class="rec-ap-scripture"><p>&ldquo;${esc(page.scripture.text)}&rdquo;</p><cite>${esc(page.scripture.ref)} · ${esc(page.scripture.translation)}</cite></blockquote>
      </div>
    </div>
    <div class="rec-sechead reveal"><span class="no">More from The Label</span><h2>The <em>house.</em></h2></div>
    ${apRailHtml(page)}
    <footer class="rec-foot"><span class="lab">${esc(LABEL.footerLine)}</span><span>${LABEL.credits.map(esc).join(' · ')}</span></footer>`;
}

function wirePageNav(root) {
  root.querySelectorAll('[data-artist-page]').forEach((el) => {
    el.addEventListener('click', () => { location.hash = '#/records/' + el.dataset.artistPage; });
    if (el.getAttribute('role') === 'link') el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); location.hash = '#/records/' + el.dataset.artistPage; }
    });
  });

  root.querySelectorAll('[data-artists-index]').forEach((el) => {
    el.addEventListener('click', () => { location.hash = '#/records/artists'; });
    if (el.getAttribute('role') === 'link') el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); location.hash = '#/records/artists'; }
    });
  });
}

function renderArtistPage(root, { player } = {}, page) {
  document.title = page.name + ' — The Label — 163 Faith';
  root.classList.add('rec');
  root.innerHTML = artistPageHtml(page);
  const back = root.querySelector('[data-back]');
  if (back) {
    /* Arrived from a genre shelf: back returns to the shelf, not
       the hub top. The marker is set by the genre view's card
       wiring and spent on use, so a later direct visit to this
       page gets the plain label back button. */
    let fromGenre = null;
    try { fromGenre = sessionStorage.getItem('rec-from-genre'); } catch { fromGenre = null; }
    const gSound = fromGenre ? GENRES.find((g) => g.slug === fromGenre) : null;
    const gBack = !gSound && fromGenre ? SOUND_FAMILIES.find((f) => f.slug === fromGenre) : null;
    if (gSound) {
      back.textContent = '← ' + gSound.n;
      back.addEventListener('click', () => {
        try { sessionStorage.removeItem('rec-from-genre'); } catch { /* private mode */ }
        location.hash = '#/records/sound/' + gSound.slug;
      });
    } else if (gBack) {
      back.textContent = '← ' + gBack.n;
      back.addEventListener('click', () => {
        try { sessionStorage.removeItem('rec-from-genre'); } catch { /* private mode */ }
        soundFamilyFilter = gBack.slug; soundSectionPending = true; location.hash = '#/records';
      });
    } else {
      back.addEventListener('click', () => { location.hash = '#/records'; });
    }
  }
  wirePageNav(root);
  /* THE ALBUMS cards navigate exactly as the hub's do
     (wireAlbumNav). Their Play buttons are ALBUM plays: they
     are marked below and handed the album's whole queue via
     the shared albumQueue builder (the re-based album-play
     context cure), and the generic wiring steps aside for
     them — one tap, exactly one playback action. */
  wireAlbumNav(root);
  root.querySelectorAll('[data-album-page] [data-play-src]').forEach((btn) => {
    const card = btn.closest('[data-album-page]');
    if (card) btn.dataset.albumPlay = card.dataset.albumPage;
  });
  root.querySelectorAll('[data-album-play]').forEach((btn) => btn.addEventListener('click', () => {
    if (!player) return;
    const album = ALBUMS.find((a) => a.slug === btn.dataset.albumPlay);
    if (!album) return;
    const { tracks } = albumQueue(album);
    if (player.playQueue && tracks.length) { player.playQueue(tracks, 0, album.title); return; }
    player.play({ title: btn.dataset.playTitle, sub: btn.dataset.playSub, src: btn.dataset.playSrc, cover: album.cover, video: btn.dataset.playVideo || null });
  }));
  root.querySelectorAll('[data-play-src]').forEach((btn) => btn.addEventListener('click', () => {
    if (btn.dataset.albumPlay) return; /* album-card Play — the album-queue wiring above owns it */
    if (!player) return;
    /* NOW-PLAYING STAGE: hand the player the release still, the
       artist portrait, and the artist's cinematic -- the page
       record carries all three levels directly. This is the call
       site whose omission staged the seal on the founder's
       screenshot (Levi Hart, 2026-12-13). */
    const apRel = (page.releases || []).find((r) => r.play && r.play.src === btn.dataset.playSrc);
    const apCine = cineOfPage(page);
    player.play({ title: btn.dataset.playTitle, sub: btn.dataset.playSub, src: btn.dataset.playSrc, cover: apRel ? (apRel.art || null) : null, artistArt: page.portrait || null, cine: apCine.cine, cineFocus: apCine.cineFocus, video: btn.dataset.playVideo || null });
  }));
  if (window.FaithMotion) window.FaithMotion.armReveals(root);
  window.__records = {
    ready: true,
    view: page.slug,
    pages: pagesDoc.artists.length,
    acts: ACTS.length,
    releases: RELEASES.length,
    genres: GENRES.length,
  };
}

/* ================= ALBUM PAGE =================
   The One and 163 Faith Christmas, one mechanism, PLAYLIST anatomy
   (founder direction 2026-12-06): the real cover large on top, the
   title block under it, then the songs as a numbered list — each
   row titled "Song Title — Artist Name", duration at the right,
   the whole row one tap from playing. No artist grid, no About
   block. Album pages play like an album (founder direction
   2026-12-06, queue amendment): a row tap or the gold play button
   hands the album's whole track list to the house player —
   player.playQueue(tracks, index, albumTitle) — so the big player
   opens with the album queued, auto-advances at track end, and
   its prev/next arrows step through the album. No second player.
   On the Christmas EP each row also carries its Version 2 chip;
   the row queues the main (V1) takes, the chip plays Version 2
   alone (the same player.play({title, sub, src}) call as
   everywhere else in this module), so no audio is dropped. */

function albumTrackHtml(album, row, i) {
  const rel = row.rel;
  const playable = rel.state === 'playable' && rel.src;
  const dur = album.durations && album.durations[i] ? album.durations[i] : '';
  const altDur = row.alt && album.altDurations && album.altDurations[i] ? ` \u00b7 ${album.altDurations[i]}` : '';
  const altBtn = row.alt && row.alt.state === 'playable' && row.alt.src
    ? `<button type="button" class="rec-alb-altbtn rec-pl-v2" data-play-src="${esc(row.alt.src)}" data-play-title="${esc(row.alt.title)}" data-play-sub="${esc(row.alt.artistName)}"${row.alt.video ? ` data-play-video="${esc(row.alt.video)}"` : ''}>\u25b6 V2${altDur}</button>`
    : '';
  /* MUSIC VIDEO marker (2026-12-08): a small gold chip, shown only
     when this song carries a video on either take — no marker, no
     clutter, for every audio-only row. */
  const videoMark = (rel.video || (row.alt && row.alt.video))
    ? `<span class="rec-pl-video" title="This song has a music video">\u25b6 VIDEO</span>` : '';
  const label = `${rel.title} \u2014 ${rel.artistName}`;
  if (!playable) {
    return `
  <div class="rec-pl-row rec-pl-off reveal">
    <span class="rec-pl-no">${i + 1}</span>
    <div class="rec-pl-main"><div class="rec-pl-t">${esc(label)}</div>${stateHtml(rel)}</div>
    ${dur ? `<span class="rec-pl-dur">${esc(dur)}</span>` : ''}
  </div>`;
  }
  return `
  <div class="rec-pl-row reveal" role="button" tabindex="0" data-row-src="${esc(rel.src)}" data-row-title="${esc(rel.title)}" data-row-sub="${esc(rel.artistName)}"${rel.video ? ` data-row-video="${esc(rel.video)}"` : ''} aria-label="Play ${esc(label)}">
    <span class="rec-pl-no">${i + 1}</span>
    <div class="rec-pl-main"><div class="rec-pl-t">${esc(label)}</div></div>
    ${altBtn}
    ${videoMark}
    ${dur ? `<span class="rec-pl-dur">${esc(dur)}</span>` : ''}
  </div>`;
}

/* Pending-bookend rows: an album's pendingBookends data (ALBUMS entry) rendered through the stock pending-row classes — the Sing, O Heavens intro/outro slots, the family's own voices, never generated. */
function albumBookendHtml(slot) {
  if (!slot) return '';
  if (!slot.src && slot.hideUntilReady) return '';
  const marker = slot.position === 'intro' ? 'IN' : 'OUT';
  if (slot.src) {
    const label = `${slot.title} \u2014 ${slot.artistName}`;
    return `
  <div class="rec-pl-row rec-pl-bookend reveal" role="button" tabindex="0" data-row-src="${esc(slot.src)}" data-row-title="${esc(slot.title)}" data-row-sub="${esc(slot.artistName)}" aria-label="Play ${esc(label)}">
    <span class="rec-pl-no">${marker}</span>
    <div class="rec-pl-main"><div class="rec-pl-t">${esc(label)}</div></div>
    ${slot.duration ? `<span class="rec-pl-dur">${esc(slot.duration)}</span>` : ''}
  </div>`;
  }
  return `
  <div class="rec-pl-row rec-pl-off rec-pl-bookend reveal" aria-label="${esc(slot.title)} \u2014 not yet recorded">
    <span class="rec-pl-no">${marker}</span>
    <div class="rec-pl-main"><div class="rec-pl-t">${esc(slot.title)} \u2014 ${esc(slot.artistName)}</div><span class="rec-notplay"><span class="dot"></span>Not yet recorded</span><p class="rec-notplay-note">${esc(slot.note)}</p></div>
  </div>`;
}

function albumBookendsHtml(album, position) {
  return (album.pendingBookends || []).filter((slot) => slot.position === position).map(albumBookendHtml).join('');
}

function albumPageHtml(album) {
  const rows = albumRows(album);
  const first = rows.length ? rows[0].rel : null;
  return `
    <button type="button" class="rec-back" data-back>\u2190 The Label</button>
    <section class="rec-ap-hero reveal" aria-label="${esc(album.title)}">
      <div class="rec-ap-art"><img src="${esc(album.cover)}" alt="${esc(album.title)} — the cover" onerror="this.remove()"></div>
      <p class="rec-alb-eyebrow">${esc(album.eyebrow)}</p>
      <h1 class="rec-ap-name">${esc(album.name)}</h1>${album.classification ? `<p class="rec-ap-class">${esc(album.classification)}</p>` : ''}${album.dedicationBlock ? `<div class="rec-ap-dedication">${album.dedicationBlock.map((line) => `<p>${esc(line)}</p>`).join('')}</div>` : ''}${album.billingBlock ? `<div class="rec-ap-billing">${album.billingBlock.map((line) => `<p>${esc(line)}</p>`).join('')}</div>` : ''}
      <p class="rec-ap-lane">${esc(album.meta)}</p>${album.presave ? `<p class="rec-ap-presave"><a href="${esc(album.presave.url)}" target="_blank" rel="noopener noreferrer">Pre-save on your streaming app</a> <span>· Out ${esc(album.presave.release)}</span></p>` : ''}
      ${first && first.state === 'playable' && first.src ? `<div class="rec-alb-playwrap"><button type="button" class="rec-playbtn rec-alb-playall" data-play-src="${esc(first.src)}" data-play-title="${esc(first.title)}" data-play-sub="${esc(first.artistName)}"${first.video ? ` data-play-video="${esc(first.video)}"` : ''}>\u25b6 ${esc(album.playLabel)}</button></div>` : ''}
    </section>
    <div class="rec-pl-list">${albumBookendsHtml(album, 'intro')}${rows.map((row, i) => albumTrackHtml(album, row, i)).join('')}${albumBookendsHtml(album, 'outro')}</div>
    <div class="rec-ap-story reveal"><p>${esc(album.credits)}</p></div>
    <footer class="rec-foot"><span class="lab">${esc(LABEL.footerLine)}</span><span>${LABEL.credits.map(esc).join(' \u00b7 ')}</span></footer>`;
}

/* ================= ALBUM QUEUE =================
   The ONE construction of an album's playable queue — lifted
   verbatim from renderAlbumPage's inline construction (the
   re-base the superseded Dec-13 extraction prescribed), so it
   carries everything that construction carries: the Sing, O
   Heavens pending intro bookend at the head of its queue, and
   every track's stage fields (artistArt / cine / cineFocus via
   stageOfName) alongside the album's title as its sub and the
   album's cover as its art. Every album entry point — the album
   page's gold button and rows (renderAlbumPage) and the album
   cards on artist pages — builds its queue here, so an album
   always starts AS the album, for every album in ALBUMS,
   present and future. */
function albumQueue(album) {
  const albumTitle = album.title;
  const tracks = [];
  const indexBySrc = {};
  (album.pendingBookends || []).filter((slot) => slot.position === 'intro' && slot.src).forEach((slot) => {
    indexBySrc[slot.src] = tracks.length;
    tracks.push({ title: `${slot.title} \u2014 ${slot.artistName}`, sub: albumTitle, src: slot.src, cover: album.cover, video: null });
  });
  albumRows(album).forEach(({ rel }) => {
    if (rel.state === 'playable' && rel.src) {
      indexBySrc[rel.src] = tracks.length;
      const rowStage = stageOfName(rel.artistName);
      tracks.push({ title: `${rel.title} \u2014 ${rel.artistName}`, sub: albumTitle, src: rel.src, cover: album.cover, artistArt: rel.art || rowStage.artistArt, cine: rowStage.cine, cineFocus: rowStage.cineFocus, video: rel.video || null });
    }
  });
  return { tracks, indexBySrc };
}

function renderAlbumPage(root, { player } = {}, album) {
  document.title = album.docTitle;
  root.classList.add('rec');
  root.innerHTML = albumPageHtml(album);
  const back = root.querySelector('[data-back]');
  if (back) back.addEventListener('click', () => { location.hash = '#/records'; });
  wirePageNav(root);
  /* ALBUM QUEUE (founder direction 2026-12-06): the queue is the
     album's playable tracks in album order, each {title: "Song
     Title — Artist Name", sub: <album title>, src} — Christmas
     queues the main (V1) takes. A row tap and the gold play button
     both hand the whole queue to the house player, so the album
     plays through from the tapped song. If a shell without
     playQueue ever serves this module, rows fall back to the
     single-track call rather than going dead. */
  const albumTitle = album.title;
  const { tracks: albumTracks, indexBySrc: queueIndexBySrc } = albumQueue(album);
  root.querySelectorAll('[data-play-src]').forEach((btn) => {
    if (btn.classList.contains('rec-alb-playall')) return; /* the album button queues — wired below */
    btn.addEventListener('click', () => {
      if (!player) return;
      /* NOW-PLAYING STAGE: the button's row (main take or V2 chip)
         resolves its own artist fields; the still stays the album
         cover, as on every album-page play. */
      const albRow = albumRows(album).find((r) => r.rel.src === btn.dataset.playSrc || (r.alt && r.alt.src === btn.dataset.playSrc));
      const albRel = albRow ? (albRow.rel.src === btn.dataset.playSrc ? albRow.rel : albRow.alt) : null;
      const albStage = albRel ? stageOfName(albRel.artistName) : { artistArt: null, cine: null, cineFocus: null };
      player.play({ title: btn.dataset.playTitle, sub: btn.dataset.playSub, src: btn.dataset.playSrc, cover: album.cover, artistArt: albRel ? (albRel.art || albStage.artistArt) : null, cine: albStage.cine, cineFocus: albStage.cineFocus, video: btn.dataset.playVideo || null });
    });
  });
  const playAll = root.querySelector('.rec-alb-playall');
  if (playAll) playAll.addEventListener('click', () => {
    if (!player) return;
    if (player.playQueue && albumTracks.length) { player.playQueue(albumTracks, 0, albumTitle); return; }
    const firstTrack = albumTracks.length ? albumTracks[0] : null;
    player.play({ title: playAll.dataset.playTitle, sub: playAll.dataset.playSub, src: playAll.dataset.playSrc, cover: album.cover, artistArt: firstTrack ? firstTrack.artistArt : null, cine: firstTrack ? firstTrack.cine : null, cineFocus: firstTrack ? firstTrack.cineFocus : null, video: playAll.dataset.playVideo || null });
  });
  /* Playlist rows: a row tap starts the album queue at that row.
     A tap on the row's V2 chip is the chip's own [data-play-src]
     click — the row handler steps aside for it. */
  root.querySelectorAll('[data-row-src]').forEach((rowEl) => {
    const playRow = () => {
      if (!player) return;
      const qi = queueIndexBySrc[rowEl.dataset.rowSrc];
      if (player.playQueue && albumTracks.length && qi !== undefined) { player.playQueue(albumTracks, qi, albumTitle); return; }
      const queueTrack = qi !== undefined ? albumTracks[qi] : null;
      player.play({ title: rowEl.dataset.rowTitle, sub: rowEl.dataset.rowSub, src: rowEl.dataset.rowSrc, cover: album.cover, artistArt: queueTrack ? queueTrack.artistArt : null, cine: queueTrack ? queueTrack.cine : null, cineFocus: queueTrack ? queueTrack.cineFocus : null, video: rowEl.dataset.rowVideo || null });
    };
    rowEl.addEventListener('click', (e) => { if (e.target.closest('button')) return; playRow(); });
    rowEl.addEventListener('keydown', (e) => {
      if (e.target !== rowEl) return;
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); playRow(); }
    });
  });
  if (window.FaithMotion) window.FaithMotion.armReveals(root);
  window.__records = {
    ready: true,
    view: album.slug,
    pages: pagesDoc ? pagesDoc.artists.length : 0,
    acts: ACTS.length,
    releases: RELEASES.length,
    genres: GENRES.length,
  };
}

/* The hub's album cards — a tap on the card opens the record's own
   page; a tap on its play button plays track 1 and never navigates
   (the guard in wireAlbumNav), so the one-tap law holds on the
   card too. */
function albumCardHtml(album) {
  const rows = albumRows(album);
  const first = rows.length ? rows[0].rel : null;
  return `
  <article class="rec-alb-card reveal" data-album-page="${esc(album.slug)}" role="link" tabindex="0" aria-label="Open ${esc(album.title)} — its page">
    <img loading="lazy" src="${esc(album.cover)}" alt=""${artFocusStyle(album.cover)} onerror="this.remove()">
    <div>
      <div class="t">${esc(album.title)}</div>${album.classification ? `<div class="rec-alb-class">${esc(album.classification)}</div>` : ''}
      <div class="a">${esc(album.hubLine)}</div>
      <div class="rec-alb-card-actions">
        ${first && first.state === 'playable' && first.src ? `<button type="button" class="rec-playbtn" data-play-src="${esc(first.src)}" data-play-title="${esc(first.title)}" data-play-sub="${esc(first.artistName)}"${first.video ? ` data-play-video="${esc(first.video)}"` : ''}>\u25b6 Play</button>` : ''}
        <span class="rec-alb-open">${esc(album.hubAction)}</span>
      </div>
    </div>
  </article>`;
}

/* ================= THE ALBUMS WALL — CONDENSED =================
   Founder rulings 2026-12-19 23:54 + 2026-12-20 00:00 ("condense
   everything down to genre with artists full albums and partial
   albums together — we don't need 400 genre cards with 400 genre
   sections") and the ChatGPT verdict GO WITH REQUIRED CHANGES
   (fresh-build/condense/CONSULT-VERDICT.md). The wall is no longer
   one card per album entry in a flat list. It is:

     GENRE ROW — the RELEASE_ROWS taxonomy, in New Releases order;
     an empty row renders nothing.
       → ONE CARD PER PRINCIPAL ARTIST: the most recent Original
         family's cover + title, a derived count line, and a tap
         through to the artist page, where the full discography
         already lives — every family, Original + The Remix,
         complete pairs and in-progress frames together in the
         one THE ALBUMS list, no separate "in progress" section.
       → A principal-less or multi-principal family keeps a
         FAMILY CARD to its own album page (the three Label
         Collections, the Christmas EP, the Malachi & Amara
         duo frame).

   Genre comes ONLY from ALBUM_RELEASE_META[family].row — never
   from SOUND_ACTS (the shelf classifies acts, not releases: it
   shelves Jubal Banks under jazz-blues for his saxophone while
   his album's row is rap). Grouping is by ALBUM_PRINCIPALS
   identity + the release-unit family registry — never by
   stripping "The Remix" from a title. A building frame carries
   the house state line on the same card; a provisional-title
   family displays its "[Artist] — Debut Album" form — the
   proposed title is never the card's title. The dedication
   (rita-and-kevin, hideFromListings) never reaches the wall:
   releaseUnits() excludes it, and no wall count includes it. */

/* A family's wall facts: its release unit, its curated meta, and
   the distinct principal pages its editions name, in edition
   order. */
function wallFamily(unit) {
  const meta = ALBUM_RELEASE_META[unit.album.slug] || null;
  const principals = [];
  for (const a of [unit.album, unit.remix]) {
    if (!a) continue;
    for (const p of (ALBUM_PRINCIPALS[a.slug] || [])) {
      if (!principals.includes(p)) principals.push(p);
    }
  }
  return { unit, meta, row: meta ? meta.row : null, principals };
}

/* The state line for a building frame. When this module carries
   the album-frame packet's albumStateLine() (the migration
   lineage), that derivation governs; otherwise the identical
   derivation runs locally (the producer lineage). One line,
   either road: ALBUM IN PROGRESS · N OF T AVAILABLE, with the
   timed suffix when every available track carries a duration. */
function wallStateLine(album) {
  if (typeof albumStateLine === 'function') return albumStateLine(album);
  if (!album || album.albumState !== 'building') return '';
  const rows = albumRows(album);
  const total = album.designatedTotal || rows.length;
  let n = 0;
  let secs = 0;
  let timed = 0;
  rows.forEach(({ rel }, i) => {
    if (rel.state === 'playable' && rel.src) {
      n++;
      const d = album.durations && album.durations[i];
      const m = d && String(d).match(/^(\d+):([0-5]\d)$/);
      if (m) { secs += Number(m[1]) * 60 + Number(m[2]); timed++; }
    }
  });
  let line = `ALBUM IN PROGRESS \u00b7 ${n} OF ${total} AVAILABLE`;
  if (n > 0 && timed === n && secs > 0) {
    line += ` \u00b7 ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')} available so far`;
  }
  return line;
}

/* A family's derived line parts: its editions (an Original and
   its Remix are ONE family, never two; a groupVersions entry
   carries both takes inside itself, so it names no edition),
   then its honest state while it is still being built. */
function wallFamilyLineParts(fam) {
  const parts = [];
  if (!fam.unit.album.groupVersions) parts.push(fam.unit.remix ? 'ORIGINAL + REMIX' : 'ORIGINAL');
  const state = wallStateLine(fam.unit.album) || (fam.unit.remix ? wallStateLine(fam.unit.remix) : '');
  if (state) parts.push(state);
  return parts;
}

/* The wall's cards: one per principal artist (their families
   together; the lead family is the most recently released
   Original — undated families keep ALBUMS order behind dated
   ones) and one per principal-less or multi-principal family.
   A family with no curated meta is never misfiled: it stays off
   the wall and validateReleaseMeta() flags it, the New Releases
   rule. */
function wallCards() {
  const artists = new Map();
  const families = [];
  for (const unit of releaseUnits()) {
    const fam = wallFamily(unit);
    if (!fam.row) continue;
    if (fam.principals.length === 1) {
      const slug = fam.principals[0];
      if (!artists.has(slug)) artists.set(slug, { type: 'artist', slug, families: [] });
      artists.get(slug).families.push(fam);
    } else {
      families.push({ type: 'family', fam });
    }
  }
  const cards = [];
  for (const g of artists.values()) {
    g.lead = g.families.reduce((best, fam) => {
      if (!best) return fam;
      const d = nrFamilyDate(fam.meta);
      const bd = nrFamilyDate(best.meta);
      return d && (!bd || d > bd) ? fam : best;
    }, null);
    g.row = g.lead.row;
    cards.push(g);
  }
  for (const c of families) { c.row = c.fam.row; cards.push(c); }
  return cards;
}

/* The artist's display name: the lead album's own billing for
   the principal page, with the title's suffix as a display-only
   fallback. Never a grouping key — display text only. */
function wallArtistName(g) {
  for (const a of [g.lead.unit.album, g.lead.unit.remix]) {
    if (!a) continue;
    const hit = (a.artists || []).find((x) => x.page === g.slug);
    if (hit && hit.name) return hit.name;
  }
  const t = g.lead.unit.album.title || '';
  const i = t.lastIndexOf(' \u2014 ');
  return i > 0 ? t.slice(i + 3) : t;
}

/* The artist card's derived count line: the family count first
   when the artist owns more than one family, then the lead
   family's editions and state (wallFamilyLineParts). */
function wallCountLine(g) {
  const parts = [];
  if (g.families.length > 1) parts.push(`${g.families.length} ALBUMS`);
  return parts.concat(wallFamilyLineParts(g.lead)).join(' \u00b7 ');
}

function wallArtistCardHtml(g) {
  const a = g.lead.unit.album;
  const target = nrPlayTarget(g.lead.unit);
  const name = wallArtistName(g);
  const line = wallCountLine(g);
  return `
  <article class="rec-wall-card reveal" data-artist-page="${esc(g.slug)}" data-wall-artist="${esc(g.slug)}" role="link" tabindex="0" aria-label="Open ${esc(name)} — their page">
    <img loading="lazy" src="${esc(a.cover)}" alt=""${artFocusStyle(a.cover)} onerror="this.remove()">
    <div class="rec-wall-body">
      <div class="rec-wall-name">${esc(name)}</div>
      <div class="t">${esc(a.name || a.title)}</div>
      <div class="a">${esc(a.hubLine)}</div>
      ${line ? `<div class="rec-wall-count">${esc(line)}</div>` : ''}
      ${target && target.viaRemix ? '<span class="rec-nr-note">Original not yet playable — Play queues The Remix</span>' : ''}
      <div class="rec-alb-card-actions">
        ${target ? `<button type="button" class="rec-playbtn" data-nr-play="${esc(target.album.slug)}">\u25b6 Play${target.viaRemix ? ' The Remix' : ''}</button>` : ''}
        <span class="rec-alb-open">Explore albums <span>\u2192</span></span>
      </div>
    </div>
  </article>`;
}

function wallFamilyCardHtml(card) {
  const a = card.fam.unit.album;
  const target = nrPlayTarget(card.fam.unit);
  const line = wallFamilyLineParts(card.fam).join(' \u00b7 ');
  return `
  <article class="rec-wall-card reveal" data-album-page="${esc(a.slug)}" data-wall-family="${esc(a.slug)}" role="link" tabindex="0" aria-label="Open ${esc(a.title)} — its page">
    <img loading="lazy" src="${esc(a.cover)}" alt=""${artFocusStyle(a.cover)} onerror="this.remove()">
    <div class="rec-wall-body">
      <div class="t">${esc(a.title)}</div>
      <div class="a">${esc(a.hubLine)}</div>
      ${line ? `<div class="rec-wall-count">${esc(line)}</div>` : ''}
      ${target && target.viaRemix ? '<span class="rec-nr-note">Original not yet playable — Play queues The Remix</span>' : ''}
      <div class="rec-alb-card-actions">
        ${target ? `<button type="button" class="rec-playbtn" data-nr-play="${esc(target.album.slug)}">\u25b6 Play${target.viaRemix ? ' The Remix' : ''}</button>` : ''}
        <span class="rec-alb-open">${esc(a.hubAction)}</span>
      </div>
    </div>
  </article>`;
}

/* The wall itself: genre rows in RELEASE_ROWS order (the New
   Releases taxonomy), artists alphabetical inside each row, a
   row with no cards rendering nothing at all. Card navigation
   rides the house wiring — data-artist-page (wirePageNav) for
   artist cards, data-album-page (wireAlbumNav) for family cards,
   data-nr-play (wireNewReleases) for every Play — and wireWall
   below adds only the disclosure + return-state behavior. */
function albumCardsHtml() {
  const cards = wallCards();
  return RELEASE_ROWS.map((r) => {
    const mine = cards.filter((c) => c.row === r.key);
    if (!mine.length) return '';
    const named = mine.map((c) => ({ c, name: c.type === 'artist' ? wallArtistName(c) : c.fam.unit.album.title }));
    named.sort((x, y) => {
      const a = x.name.toLowerCase();
      const b = y.name.toLowerCase();
      return a < b ? -1 : a > b ? 1 : 0;
    });
    const noun = mine.every((c) => c.type === 'artist') ? 'ARTISTS' : 'ALBUMS';
    return `
    <div class="rec-wall-row" data-wall-row="${esc(r.key)}" data-count="${mine.length}">
      <div class="rec-nr-rowhead"><span class="no">${esc(r.no)}</span><h3>${esc(r.label)}</h3><span class="ct">${mine.length} ${noun}</span></div>
      <div class="rec-wall-grid">${named.map((x) => (x.c.type === 'artist' ? wallArtistCardHtml(x.c) : wallFamilyCardHtml(x.c))).join('')}
      </div>
      ${mine.length > WALL_LIMIT_MIN ? `<button type="button" class="rec-wall-toggle" data-wall-toggle="${esc(r.key)}" data-wall-more="View all ${mine.length} ${noun.toLowerCase()} \u2192" aria-expanded="false">View all ${mine.length} ${noun.toLowerCase()} <span>\u2192</span></button>` : ''}
    </div>`;
  }).join('');
}

/* Progressive disclosure (verdict §3): rows render OPEN — the
   first 4 cards on a phone (two across), 6 on a tablet, 8 on a
   desktop; VIEW ALL expands the row in place and SHOW LESS folds
   it back, the toggle never moving the reader. Small rows show
   everything and carry no toggle. */
const WALL_LIMITS = [[1100, 8], [760, 6], [0, 4]];
const WALL_LIMIT_MIN = 4;
function wallInitialLimit(w) {
  for (const [min, n] of WALL_LIMITS) if (w >= min) return n;
  return WALL_LIMIT_MIN;
}

/* Return state (verdict acceptance): leaving for an artist or
   album page banks the expanded rows + scroll position; coming
   back restores both, spent on use — the rec-sound-return
   pattern, one door over. */
const WALL_STATE_KEY = 'rec-wall-state';
function wallStateSave(rows, y) {
  try { sessionStorage.setItem(WALL_STATE_KEY, JSON.stringify({ rows: rows || [], y: y || 0 })); } catch { /* private mode: return lands at the wall top */ }
}
function wallStateLoad() {
  try {
    const raw = sessionStorage.getItem(WALL_STATE_KEY);
    if (raw === null) return null;
    sessionStorage.removeItem(WALL_STATE_KEY);
    const s = JSON.parse(raw);
    return s && Array.isArray(s.rows) ? s : null;
  } catch { return null; }
}

function wallApplyRow(row) {
  const grid = row.querySelector('.rec-wall-grid');
  if (!grid) return;
  const toggle = row.querySelector('[data-wall-toggle]');
  const expanded = row.getAttribute('data-expanded') === 'true';
  const limit = wallInitialLimit(window.innerWidth || 0);
  const cards = grid.children;
  for (let i = 0; i < cards.length; i++) {
    cards[i].style.display = !expanded && i >= limit ? 'none' : '';
  }
  if (toggle) {
    toggle.style.display = expanded || cards.length > limit ? '' : 'none';
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.textContent = expanded ? 'Show less \u2191' : (toggle.getAttribute('data-wall-more') || 'View all');
  }
}

let wallResizeArmed = false;
function wireWall(root) {
  const rows = [...root.querySelectorAll('[data-wall-row]')];
  rows.forEach((row) => {
    const toggle = row.querySelector('[data-wall-toggle]');
    if (toggle) {
      toggle.addEventListener('click', () => {
        const head = row.querySelector('.rec-nr-rowhead');
        const before = head ? head.getBoundingClientRect().top : 0;
        row.setAttribute('data-expanded', row.getAttribute('data-expanded') === 'true' ? 'false' : 'true');
        wallApplyRow(row);
        if (head && window.scrollBy) window.scrollBy(0, head.getBoundingClientRect().top - before);
      });
    }
    wallApplyRow(row);
  });
  if (!wallResizeArmed && window.addEventListener) {
    wallResizeArmed = true;
    window.addEventListener('resize', () => {
      document.querySelectorAll('[data-wall-row]').forEach((row) => wallApplyRow(row));
    });
  }
  const bank = () => {
    const open = rows
      .filter((r) => r.getAttribute('data-expanded') === 'true')
      .map((r) => r.getAttribute('data-wall-row'));
    wallStateSave(open, window.scrollY || 0);
  };
  root.querySelectorAll('.rec-wall-card').forEach((el) => {
    el.addEventListener('click', bank);
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') bank(); });
  });
  const saved = wallStateLoad();
  if (saved) {
    rows.forEach((row) => {
      if (saved.rows.includes(row.getAttribute('data-wall-row'))) {
        row.setAttribute('data-expanded', 'true');
        wallApplyRow(row);
      }
    });
    if (saved.y && window.scrollTo) {
      const y = saved.y;
      if (window.requestAnimationFrame) window.requestAnimationFrame(() => window.scrollTo(0, y));
      else window.scrollTo(0, y);
    }
  }
}

function wireAlbumNav(root) {
  root.querySelectorAll('[data-album-page]').forEach((el) => {
    el.addEventListener('click', (e) => {
      if (e.target.closest('[data-play-src]')) return;
      location.hash = '#/records/' + el.dataset.albumPage;
    });
    el.addEventListener('keydown', (e) => {
      if (e.target.closest('[data-play-src]')) return;
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); location.hash = '#/records/' + el.dataset.albumPage; }
    });
  });
}

/* ================= NEW RELEASES =================
   Settled verdicts 2026-12-19 (DESIGN: fresh-build/new-releases-genre/
   DESIGN.md §10): ONE heading — New Releases — over nine genre rows
   in the settled order, newest first inside each row by actual SITE
   release date. No strip. An Original album and its Remix edition
   are ONE family card, shown once, in its genre row only.

   Pair rule: a Remix edition is the ALBUMS entry whose slug is the
   Original's slug + '-remix'. groupVersions albums (the Christmas
   EP — both takes inside one entry) are single units by
   construction. The dedication stays out: hideFromListings is
   honored exactly as the Albums wall honors it. */

/* The catalog as release units: [{ album, remix|null }] in ALBUMS
   order, remix slugs claimed by their Original never re-emitted. */
function releaseUnits() {
  const claimed = new Set();
  const units = [];
  for (const a of ALBUMS) {
    if (a.hideFromListings) continue;
    if (claimed.has(a.slug)) continue;
    const remix = ALBUMS.find((x) => x.slug === a.slug + '-remix') || null;
    if (remix) claimed.add(remix.slug);
    units.push({ album: a, remix });
  }
  return units;
}

/* A family's sort date: its NEWEST edition's confirmed site release
   date (ISO strings compare chronologically), or null when the
   Original's date is unconfirmed — the family then stays out of
   New Releases entirely (complete catalog only). */
function nrFamilyDate(meta) {
  if (!meta || !meta.editions || !meta.editions.original) return null;
  if (!meta.editions.original.siteReleasedAt) return null;
  let d = meta.editions.original.siteReleasedAt;
  const r = meta.editions.remix;
  if (r && r.siteReleasedAt && r.siteReleasedAt > d) d = r.siteReleasedAt;
  return d;
}

/* A Remix that reached the site AFTER its Original is news in its
   own right: the family card carries the NEW REMIX marker. */
function nrIsNewRemix(meta) {
  if (!meta || !meta.editions || !meta.editions.original || !meta.editions.remix) return false;
  const o = meta.editions.original.siteReleasedAt;
  const r = meta.editions.remix.siteReleasedAt;
  return !!(o && r && r > o);
}

/* Where a family card's Play goes: the Original's album queue from
   Track 1 (the shared albumQueue builder — the house album-play
   contract). Only when the Original carries no playable track and
   the Remix does, Play routes to the Remix's queue — and the card
   says so on its face (nrAlbumCardHtml's note + button label). */
function nrPlayTarget(unit) {
  if (albumQueue(unit.album).tracks.length) return { album: unit.album, viaRemix: false };
  if (unit.remix && albumQueue(unit.remix).tracks.length) return { album: unit.remix, viaRemix: true };
  return null;
}

/* Chronology + genre validation — the loud check behind the data.
   Returns one entry per problem: a visible family with NO meta
   (unmapped), an unknown row key, a pair whose editions are not
   both carried, or an edition with unconfirmed chronology. The
   harness fails on any problem it does not expect; a family with a
   problem is never silently misfiled — newReleaseCards simply does
   not surface it. */
function validateReleaseMeta() {
  const problems = [];
  const rowKeys = new Set(RELEASE_ROWS.map((r) => r.key));
  for (const u of releaseUnits()) {
    const meta = ALBUM_RELEASE_META[u.album.slug];
    if (!meta) { problems.push({ familyId: u.album.slug, problem: 'unmapped' }); continue; }
    if (!rowKeys.has(meta.row)) problems.push({ familyId: u.album.slug, problem: 'unknown-row', row: meta.row });
    const ed = meta.editions || {};
    if (!ed.original) problems.push({ familyId: u.album.slug, problem: 'missing-original-edition' });
    else if (!ed.original.siteReleasedAt) problems.push({ familyId: u.album.slug, problem: 'unconfirmed-chronology', edition: 'original' });
    if (u.remix && !ed.remix) problems.push({ familyId: u.album.slug, problem: 'missing-remix-edition' });
    if (!u.remix && ed.remix) problems.push({ familyId: u.album.slug, problem: 'remix-meta-without-remix-album' });
    if (ed.remix && !ed.remix.siteReleasedAt) problems.push({ familyId: u.album.slug, problem: 'unconfirmed-chronology', edition: 'remix' });
  }
  for (const d of DEBUT_SPOTLIGHT) {
    if (!rowKeys.has(d.row)) problems.push({ familyId: d.catalog, problem: 'unknown-row', row: d.row });
    if (!d.siteReleasedAt) problems.push({ familyId: d.catalog, problem: 'unconfirmed-chronology', edition: 'debut' });
  }
  return problems;
}

/* Every card the section shows, as one pool carrying its full
   metadata: { sortAt, row, familyId, edition, html } — album
   families from the data layer, debut singles resolved live from
   pagesDoc (the Batch 8 wiring's rows). A family with unconfirmed
   chronology contributes NO card; a debut whose catalog is not
   wired yet contributes NO card. Sorted newest first by
   siteReleasedAt (stable: same-landing debuts keep registry
   order). */
function newReleaseCards() {
  const cards = [];
  for (const u of releaseUnits()) {
    const meta = ALBUM_RELEASE_META[u.album.slug];
    const sortAt = nrFamilyDate(meta);
    if (!meta || !sortAt) continue;
    cards.push({ sortAt, row: meta.row, familyId: meta.familyId, edition: u.remix ? 'original+remix' : 'original', html: nrAlbumCardHtml(u, meta) });
  }
  if (pagesDoc && Array.isArray(pagesDoc.artists)) {
    for (const d of DEBUT_SPOTLIGHT) {
      if (!d.siteReleasedAt) continue;
      const artist = pagesDoc.artists.find((a) => (a.releases || []).some((r) => r.catalog === d.catalog));
      if (!artist) continue;
      const rel = artist.releases.find((r) => r.catalog === d.catalog);
      if (!rel || !rel.play || rel.play.state !== 'playable' || !rel.play.src) continue;
      cards.push({ sortAt: d.siteReleasedAt, row: d.row, familyId: d.familyId, edition: d.edition, html: nrDebutCardHtml(artist, rel) });
    }
  }
  return cards.sort((x, y) => (x.sortAt < y.sortAt ? 1 : x.sortAt > y.sortAt ? -1 : 0));
}

function nrAlbumCardHtml(unit, meta) {
  const a = unit.album;
  const target = nrPlayTarget(unit);
  return `
  <article class="rec-alb-card rec-nr-card reveal" data-album-page="${esc(a.slug)}" role="link" tabindex="0" aria-label="Open ${esc(a.title)} — its page">
    <img loading="lazy" src="${esc(a.cover)}" alt=""${artFocusStyle(a.cover)} onerror="this.remove()">
    <div>
      <div class="t">${esc(a.title)}</div>
      <div class="a">${esc(a.hubLine)}</div>
      ${unit.remix ? '<span class="rec-nr-chip">ORIGINAL + REMIX</span>' : ''}
      ${unit.remix && nrIsNewRemix(meta) ? '<span class="rec-nr-chip rec-nr-chip-new">New Remix</span>' : ''}
      ${target && target.viaRemix ? '<span class="rec-nr-note">Original not yet playable — Play queues The Remix</span>' : ''}
      <div class="rec-alb-card-actions">
        ${target ? `<button type="button" class="rec-playbtn" data-nr-play="${esc(target.album.slug)}">▶ Play${target.viaRemix ? ' The Remix' : ''}</button>` : ''}
        ${unit.remix ? `<button type="button" class="rec-nr-edition" data-nr-open="${esc(a.slug)}">Original <span>↗</span></button><button type="button" class="rec-nr-edition" data-nr-open="${esc(unit.remix.slug)}">The Remix <span>↗</span></button>` : `<span class="rec-alb-open">${esc(a.hubAction)}</span>`}
      </div>
    </div>
  </article>`;
}

function nrDebutCardHtml(artist, rel) {
  return `
  <article class="rec-alb-card rec-nr-card rec-nr-debut reveal" data-artist-page="${esc(artist.slug)}" role="link" tabindex="0" aria-label="Open ${esc(artist.name)} — their page">
    <img loading="lazy" src="${esc(rel.art || artist.portrait || '')}" alt=""${artFocusStyle(rel.art || artist.portrait || '')} onerror="this.remove()">
    <div>
      <div class="t">${esc(rel.title)}${rel.catalog ? `<span class="rec-cat">${esc(rel.catalog)}</span>` : ''}</div>
      <div class="a">${esc(rel.billing || artist.name)}</div>
      <span class="rec-nr-chip">Debut single</span>
      <div class="rec-alb-card-actions">
        <button type="button" class="rec-playbtn" data-play-src="${esc(rel.play.src)}" data-play-title="${esc(rel.title)}" data-play-sub="${esc(rel.billing || artist.name)}">▶ Play</button>
        <span class="rec-alb-open">Their page <span>↗</span></span>
      </div>
    </div>
  </article>`;
}

/* The section body: the nine settled rows in order, newest first
   inside each row. A row with no cards renders nothing at all —
   no empty shell, the Producers rule. No strip: every card lives
   in exactly one row, shown exactly once. */
function newReleasesHtml() {
  const cards = newReleaseCards();
  if (!cards.length) return '';
  return RELEASE_ROWS.map((r) => {
    const mine = cards.filter((c) => c.row === r.key);
    if (!mine.length) return '';
    return `
    <div class="rec-nr-row">
      <div class="rec-nr-rowhead"><span class="no">${esc(r.no)}</span><h3>${esc(r.label)}</h3><span class="ct">${mine.length} release${mine.length === 1 ? '' : 's'}</span></div>
      ${mine.map((c) => c.html).join('')}
    </div>`;
  }).join('');
}

/* The section's own wiring, called from renderHub beside wireAlbumNav:
   - an edition link navigates to that edition's album page and never
     lets the pair card's own navigation (or its keydown twin) fire;
   - a family Play hands the target album's WHOLE queue to the house
     player from Track 1 (the shared albumQueue + playQueue contract,
     the same one the artist pages use), falling back to the first
     track alone if a shell without playQueue ever serves this
     module. The button carries no data-play-src, so the hub's
     generic single-track handler never double-fires it;
   - a debut card's Play button keeps the hub player and never lets
     wirePageNav (which has no play guard) carry the tap to the
     artist page. All guards are button-level stopPropagation. */
function wireNewReleases(root, player) {
  root.querySelectorAll('[data-nr-open]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      location.hash = '#/records/' + btn.dataset.nrOpen;
    });
    btn.addEventListener('keydown', (e) => { e.stopPropagation(); });
  });
  root.querySelectorAll('[data-nr-play]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!player) return;
      const album = ALBUMS.find((x) => x.slug === btn.dataset.nrPlay);
      if (!album) return;
      const { tracks } = albumQueue(album);
      if (player.playQueue && tracks.length) { player.playQueue(tracks, 0, album.title); return; }
      const first = tracks.length ? tracks[0] : null;
      if (first) player.play({ title: first.title, sub: first.sub, src: first.src, cover: album.cover, artistArt: first.artistArt || null, cine: first.cine, cineFocus: first.cineFocus, video: first.video || null });
    });
    btn.addEventListener('keydown', (e) => { e.stopPropagation(); });
  });
  root.querySelectorAll('.rec-nr-debut [data-play-src]').forEach((btn) => {
    btn.addEventListener('click', (e) => { e.stopPropagation(); });
    btn.addEventListener('keydown', (e) => { e.stopPropagation(); });
  });
}
/* PRODUCER BREAKDOWN data — GENERATED by census.mjs from the attribution
   census (attribution-census.json, same packet). Do not hand-edit: every
   assignment traces to a record named in the census. Rows: the nine
   New Releases rows in their settled order, then the extension rows for
   evidenced genres outside the nine, in GENRES taxonomy order.        */
const PRODUCER_ROWS = [
  {
    "key": "rap",
    "label": "Rap / Hip-Hop"
  },
  {
    "key": "worship",
    "label": "Worship & Gospel"
  },
  {
    "key": "country",
    "label": "Country"
  },
  {
    "key": "rnb",
    "label": "R&B / Soul"
  },
  {
    "key": "latino",
    "label": "Latino"
  },
  {
    "key": "afrobeats",
    "label": "Afrobeats"
  },
  {
    "key": "jazz-blues",
    "label": "Jazz / Blues"
  },
  {
    "key": "lofi",
    "label": "Lo-Fi"
  },
  {
    "key": "collections",
    "label": "Label Collections"
  },
  {
    "key": "rock",
    "label": "Rock / Alternative"
  },
  {
    "key": "pop",
    "label": "Pop"
  },
  {
    "key": "edm",
    "label": "EDM / Electronic"
  },
  {
    "key": "spoken-word",
    "label": "Spoken Word"
  }
];
const PRODUCER_BREAKDOWN = {
  "block-party": [
    {
      "row": "rap",
      "artist": "levi-hart",
      "albums": [
        "hands-that-hold-the-line"
      ],
      "singles": [
        "163FR-085",
        "163FR-085"
      ]
    },
    {
      "row": "rap",
      "artist": "jubal-banks",
      "albums": [
        "the-sound-of-the-seventh"
      ]
    },
    {
      "row": "rap",
      "artist": "titus-oyelaran",
      "albums": [
        "every-instrument-in-the-house"
      ]
    },
    {
      "row": "rap",
      "artist": "desta-rowe",
      "singles": [
        "163FR-118"
      ]
    },
    {
      "row": "rap",
      "artist": "cornelius-boone",
      "singles": [
        "163FR-134"
      ]
    },
    {
      "row": "rap",
      "artist": "keziah-lawson",
      "singles": [
        "163FR-135"
      ]
    },
    {
      "row": "rap",
      "artist": "emmanuel-darko",
      "singles": [
        "163FR-160",
        "163FR-160"
      ]
    },
    {
      "row": "rap",
      "artist": "rebekah-acheampong",
      "singles": [
        "163FR-161",
        "163FR-161"
      ]
    },
    {
      "row": "rap",
      "artist": "thaddeus-onyema",
      "singles": [
        "163FR-162",
        "163FR-162"
      ]
    },
    {
      "row": "rap",
      "artist": "nehemiah-agyeman",
      "singles": [
        "163FR-180",
        "163FR-180"
      ]
    },
    {
      "row": "rap",
      "artist": "khadijah-jalloh",
      "singles": [
        "163FR-181",
        "163FR-181"
      ]
    },
    {
      "row": "rap",
      "artist": "baruch-kimaro",
      "singles": [
        "163FR-200",
        "163FR-200"
      ]
    },
    {
      "row": "rap",
      "artist": "shania-coleman",
      "singles": [
        "163FR-201",
        "163FR-201"
      ]
    },
    {
      "row": "rap",
      "artist": "omari-zoe-bakker",
      "singles": [
        "163FR-220",
        "163FR-220"
      ]
    },
    {
      "row": "rap",
      "artist": "jamal-adebowale",
      "singles": [
        "163FR-221",
        "163FR-221"
      ]
    },
    {
      "row": "worship",
      "artist": "of-the-heavens",
      "tracks": {
        "sing-o-heavens": [
          "Having Done All, Stand",
          "When We Began to Sing"
        ]
      }
    },
    {
      "row": "latino",
      "artist": "mateo-delgado",
      "singles": [
        "163FR-103"
      ]
    },
    {
      "row": "latino",
      "artist": "valentina-rojas",
      "singles": [
        "163FR-129"
      ]
    },
    {
      "row": "latino",
      "artist": "esperanza-quintero",
      "singles": [
        "163FR-174",
        "163FR-174"
      ]
    },
    {
      "row": "latino",
      "artist": "rafael-cabrera",
      "singles": [
        "163FR-192",
        "163FR-192"
      ]
    },
    {
      "row": "latino",
      "artist": "marco-elena-villalobos",
      "singles": [
        "163FR-231",
        "163FR-231"
      ]
    },
    {
      "row": "afrobeats",
      "artist": "adaeze-okafor",
      "singles": [
        "163FR-100"
      ]
    },
    {
      "row": "afrobeats",
      "artist": "kwame-asante",
      "singles": [
        "163FR-101"
      ]
    },
    {
      "row": "afrobeats",
      "artist": "efua-mensah",
      "singles": [
        "163FR-102"
      ]
    },
    {
      "row": "afrobeats",
      "artist": "tunde-adeyemi",
      "singles": [
        "163FR-128"
      ]
    },
    {
      "row": "afrobeats",
      "artist": "funmi-balogun",
      "singles": [
        "163FR-172",
        "163FR-172"
      ]
    },
    {
      "row": "afrobeats",
      "artist": "yaw-darkwa",
      "singles": [
        "163FR-213",
        "163FR-213"
      ]
    },
    {
      "row": "collections",
      "album": "163-faith-all-stars"
    },
    {
      "row": "pop",
      "artist": "ivy-callahan",
      "singles": [
        "163FR-105"
      ]
    },
    {
      "row": "pop",
      "artist": "owen-beckett",
      "singles": [
        "163FR-106"
      ]
    },
    {
      "row": "pop",
      "artist": "noelle-sandoval",
      "singles": [
        "163FR-120"
      ]
    },
    {
      "row": "edm",
      "artist": "josiah-renn",
      "singles": [
        "163FR-107"
      ]
    },
    {
      "row": "edm",
      "artist": "aria-monroe",
      "singles": [
        "163FR-108"
      ]
    },
    {
      "row": "spoken-word",
      "artist": "darius-osei",
      "singles": [
        "163FR-113"
      ]
    }
  ],
  "mother-hattie": [
    {
      "row": "worship",
      "artist": "miriam-shiloh",
      "albums": [
        "more-of-you"
      ]
    },
    {
      "row": "worship",
      "artist": "of-the-heavens",
      "tracks": {
        "sing-o-heavens": [
          "He Will Joy Over Thee",
          "Called His Own",
          "His Song in the Night",
          "Great Is Thy Faithfulness",
          "My Father, Our Pastor"
        ]
      }
    },
    {
      "row": "rnb",
      "artist": "micah-sterling",
      "albums": [
        "closer-than-the-silence"
      ]
    },
    {
      "row": "rnb",
      "artist": "dario-mendoza",
      "singles": [
        "163FR-119"
      ]
    },
    {
      "row": "rnb",
      "artist": "althea-simmons",
      "singles": [
        "163FR-136"
      ]
    },
    {
      "row": "rnb",
      "artist": "julian-ashe",
      "singles": [
        "163FR-137"
      ]
    },
    {
      "row": "rnb",
      "artist": "zipporah-nwankwo",
      "singles": [
        "163FR-163",
        "163FR-163"
      ]
    },
    {
      "row": "rnb",
      "artist": "delia-falana",
      "singles": [
        "163FR-182",
        "163FR-182"
      ]
    },
    {
      "row": "rnb",
      "artist": "solomon-adeleke",
      "singles": [
        "163FR-183",
        "163FR-183"
      ]
    },
    {
      "row": "rnb",
      "artist": "prudence-nyarko",
      "singles": [
        "163FR-184",
        "163FR-184"
      ]
    },
    {
      "row": "rnb",
      "artist": "obed-ncube",
      "singles": [
        "163FR-202",
        "163FR-202"
      ]
    },
    {
      "row": "rnb",
      "artist": "tirzah-ben-david",
      "singles": [
        "163FR-203",
        "163FR-203"
      ]
    },
    {
      "row": "rnb",
      "artist": "marcel-yvette-fofana",
      "singles": [
        "163FR-222",
        "163FR-222"
      ]
    },
    {
      "row": "rnb",
      "artist": "nia-sissoko",
      "singles": [
        "163FR-223",
        "163FR-223"
      ]
    },
    {
      "row": "latino",
      "artist": "camila-serrano",
      "singles": [
        "163FR-193",
        "163FR-193"
      ]
    },
    {
      "row": "latino",
      "artist": "rosario-campos",
      "singles": [
        "163FR-214",
        "163FR-214"
      ]
    },
    {
      "row": "afrobeats",
      "artist": "zainab-bello",
      "singles": [
        "163FR-191",
        "163FR-191"
      ]
    },
    {
      "row": "pop",
      "artist": "phoebe-marchand",
      "singles": [
        "163FR-170",
        "163FR-170"
      ]
    }
  ],
  "rosin-and-ivory": [
    {
      "row": "worship",
      "artist": "the-holloway-family",
      "singles": [
        "163FR-117"
      ]
    },
    {
      "row": "worship",
      "artist": "hannah-whitfield",
      "singles": [
        "163FR-123"
      ]
    },
    {
      "row": "worship",
      "artist": "samuel-whitaker",
      "singles": [
        "163FR-124"
      ]
    },
    {
      "row": "worship",
      "artist": "the-upper-room-choir",
      "singles": [
        "163FR-125"
      ]
    },
    {
      "row": "worship",
      "artist": "the-solano-family",
      "singles": [
        "163FR-126"
      ]
    },
    {
      "row": "worship",
      "artist": "of-the-heavens",
      "tracks": {
        "sing-o-heavens": [
          "Sing, O Heavens",
          "Still Waters",
          "Miriam's Song",
          "The Heavens Declare"
        ]
      }
    },
    {
      "row": "worship",
      "artist": "the-adebayo-family",
      "singles": [
        "163FR-165",
        "163FR-165"
      ]
    },
    {
      "row": "worship",
      "artist": "hezekiah-frimpong",
      "singles": [
        "163FR-167",
        "163FR-167"
      ]
    },
    {
      "row": "worship",
      "artist": "the-mwangi-family",
      "singles": [
        "163FR-185",
        "163FR-185"
      ]
    },
    {
      "row": "worship",
      "artist": "abigail-tembo",
      "singles": [
        "163FR-186",
        "163FR-186"
      ]
    },
    {
      "row": "worship",
      "artist": "the-goshen-choir",
      "singles": [
        "163FR-187",
        "163FR-187"
      ]
    },
    {
      "row": "worship",
      "artist": "sounds-of-deliverance",
      "singles": [
        "163FR-188",
        "163FR-188"
      ]
    },
    {
      "row": "worship",
      "artist": "the-kamau-family",
      "singles": [
        "163FR-204",
        "163FR-204"
      ]
    },
    {
      "row": "worship",
      "artist": "elisheva-rahal",
      "singles": [
        "163FR-205",
        "163FR-205"
      ]
    },
    {
      "row": "worship",
      "artist": "naphtali-chirwa",
      "singles": [
        "163FR-206",
        "163FR-206"
      ]
    },
    {
      "row": "worship",
      "artist": "choir-of-the-open-door",
      "singles": [
        "163FR-207",
        "163FR-207"
      ]
    },
    {
      "row": "worship",
      "artist": "the-mwamba-sisters",
      "singles": [
        "163FR-208",
        "163FR-208"
      ]
    },
    {
      "row": "worship",
      "artist": "eben-leah-sorensen",
      "singles": [
        "163FR-224",
        "163FR-224"
      ]
    },
    {
      "row": "worship",
      "artist": "hosea-lindgren",
      "singles": [
        "163FR-225",
        "163FR-225"
      ]
    },
    {
      "row": "worship",
      "artist": "the-antioch-choir",
      "singles": [
        "163FR-226",
        "163FR-226"
      ]
    },
    {
      "row": "worship",
      "artist": "the-kwarteng-sisters",
      "singles": [
        "163FR-227",
        "163FR-227"
      ]
    },
    {
      "row": "country",
      "artist": "hollis-truett",
      "singles": [
        "163FR-116"
      ]
    },
    {
      "row": "country",
      "artist": "lorene-calloway",
      "singles": [
        "163FR-131"
      ]
    },
    {
      "row": "country",
      "artist": "wyatt-pruitt",
      "singles": [
        "163FR-132"
      ]
    },
    {
      "row": "country",
      "artist": "wade-tillman",
      "singles": [
        "163FR-175",
        "163FR-175"
      ]
    },
    {
      "row": "country",
      "artist": "june-abernathy",
      "albums": [
        "eighty-years-at-the-table"
      ],
      "singles": [
        "163FR-194",
        "163FR-194"
      ]
    },
    {
      "row": "country",
      "artist": "colton-briggs",
      "singles": [
        "163FR-195",
        "163FR-195"
      ]
    },
    {
      "row": "country",
      "artist": "grady-holcomb",
      "singles": [
        "163FR-215",
        "163FR-215"
      ]
    },
    {
      "row": "country",
      "artist": "beau-daisy-larkin",
      "singles": [
        "163FR-233",
        "163FR-233"
      ]
    },
    {
      "row": "country",
      "artist": "hank-sorrell",
      "singles": [
        "163FR-234",
        "163FR-234"
      ]
    },
    {
      "row": "latino",
      "artist": "lucia-herrera",
      "singles": [
        "163FR-104"
      ]
    },
    {
      "row": "latino",
      "artist": "andres-paula-leon",
      "singles": [
        "163FR-130"
      ]
    },
    {
      "row": "latino",
      "artist": "yesenia-robles",
      "singles": [
        "163FR-232",
        "163FR-232"
      ]
    },
    {
      "row": "afrobeats",
      "artist": "naledi-khumalo",
      "singles": [
        "163FR-127"
      ]
    },
    {
      "row": "afrobeats",
      "artist": "sipho-dlamini",
      "singles": [
        "163FR-173",
        "163FR-173"
      ]
    },
    {
      "row": "afrobeats",
      "artist": "zuri-njoroge",
      "singles": [
        "163FR-212",
        "163FR-212"
      ]
    },
    {
      "row": "afrobeats",
      "artist": "bongani-nkosi",
      "singles": [
        "163FR-230",
        "163FR-230"
      ]
    },
    {
      "row": "jazz-blues",
      "artist": "otis-beaumont",
      "singles": [
        "163FR-109"
      ]
    },
    {
      "row": "jazz-blues",
      "artist": "dinah-reyes",
      "singles": [
        "163FR-110"
      ]
    },
    {
      "row": "jazz-blues",
      "artist": "cyrus-delacroix",
      "singles": [
        "163FR-138"
      ]
    },
    {
      "row": "jazz-blues",
      "artist": "odell-harrington",
      "singles": [
        "163FR-176",
        "163FR-176"
      ]
    },
    {
      "row": "jazz-blues",
      "artist": "miles-okonkwo",
      "singles": [
        "163FR-196",
        "163FR-196"
      ]
    },
    {
      "row": "jazz-blues",
      "artist": "august-moreau",
      "singles": [
        "163FR-216",
        "163FR-216"
      ]
    },
    {
      "row": "jazz-blues",
      "artist": "billie-renaud",
      "singles": [
        "163FR-217",
        "163FR-217"
      ]
    },
    {
      "row": "jazz-blues",
      "artist": "mahalia-farrow",
      "singles": [
        "163FR-235",
        "163FR-235"
      ]
    },
    {
      "row": "lofi",
      "artist": "theo-marchetti",
      "singles": [
        "163FR-111"
      ]
    },
    {
      "row": "lofi",
      "artist": "wren-ellison",
      "singles": [
        "163FR-112"
      ]
    },
    {
      "row": "lofi",
      "artist": "seth-rowan",
      "singles": [
        "163FR-139"
      ]
    },
    {
      "row": "lofi",
      "artist": "noor-el-amin",
      "singles": [
        "163FR-177",
        "163FR-177"
      ]
    },
    {
      "row": "lofi",
      "artist": "sable-iwu",
      "singles": [
        "163FR-197",
        "163FR-197"
      ]
    },
    {
      "row": "lofi",
      "artist": "juniper-faye",
      "singles": [
        "163FR-218",
        "163FR-218"
      ]
    },
    {
      "row": "lofi",
      "artist": "remy-solene-fabre",
      "singles": [
        "163FR-236",
        "163FR-236"
      ]
    },
    {
      "row": "rock",
      "artist": "ambrose-keller",
      "singles": [
        "163FR-114"
      ]
    },
    {
      "row": "rock",
      "artist": "iona-marlowe",
      "singles": [
        "163FR-115"
      ]
    },
    {
      "row": "rock",
      "artist": "asa-lindqvist",
      "singles": [
        "163FR-179",
        "163FR-179"
      ]
    },
    {
      "row": "rock",
      "artist": "ingrid-halvorsen",
      "singles": [
        "163FR-199",
        "163FR-199"
      ]
    },
    {
      "row": "pop",
      "artist": "ethan-alden",
      "singles": [
        "163FR-121"
      ]
    },
    {
      "row": "pop",
      "artist": "clara-jude",
      "singles": [
        "163FR-122"
      ]
    },
    {
      "row": "pop",
      "artist": "caspian-holt",
      "singles": [
        "163FR-171",
        "163FR-171"
      ]
    },
    {
      "row": "pop",
      "artist": "isabela-quintana",
      "singles": [
        "163FR-189",
        "163FR-189"
      ]
    },
    {
      "row": "pop",
      "artist": "luka-petrov",
      "singles": [
        "163FR-209",
        "163FR-209"
      ]
    },
    {
      "row": "pop",
      "artist": "anouk-de-vries",
      "singles": [
        "163FR-210",
        "163FR-210"
      ]
    },
    {
      "row": "pop",
      "artist": "diego-salcedo",
      "singles": [
        "163FR-211",
        "163FR-211"
      ]
    },
    {
      "row": "pop",
      "artist": "freya-nilsen",
      "singles": [
        "163FR-229",
        "163FR-229"
      ]
    },
    {
      "row": "edm",
      "artist": "the-static-bloom",
      "singles": [
        "163FR-178",
        "163FR-178"
      ]
    },
    {
      "row": "edm",
      "artist": "the-glass-cathedral",
      "singles": [
        "163FR-198",
        "163FR-198"
      ]
    },
    {
      "row": "edm",
      "artist": "the-seventh-bell",
      "singles": [
        "163FR-219",
        "163FR-219"
      ]
    },
    {
      "row": "spoken-word",
      "artist": "odessa-merritt",
      "singles": [
        "163FR-133"
      ]
    }
  ],
  "dj-xavi-vertigo": [
    {
      "row": "latino",
      "artist": "alondra-solana",
      "albums": [
        "cielo-abierto"
      ]
    }
  ]
};

/* ================= PRODUCER BREAKDOWN — BY GENRE =================
   Founder order 2026-12-19: inside each producer's expansion, the
   artists that producer produced, organised BY GENRE — each artist
   exactly once, under their primary genre, carrying only the works
   that producer produced (per-WORK attribution: an artist produced by
   two chairs appears under each, with that chair's works only).
   Every assignment in PRODUCER_BREAKDOWN is evidenced from a record —
   the album credits in ALBUMS and the firing sheets / studio bundles /
   act packets in the design records (census: the producer-genre-
   breakdown packet's attribution-census.json). Artists with no
   evidenced producer appear under nobody. BENCH §6: pre-bench releases
   (The One, Volume 2, the Christmas EP, Gideon's album) carry no
   producer credit and are never retro-tagged. A work renders only when
   it is wired on the artist's page (the hasPage discipline) — credits
   for works not yet wired join automatically when the works land.
   Verdict amendments (ChatGPT, 2026-12-19): a single credit line whose
   release row is not playable carries an IN THE STUDIO marker (never
   imply an unreleased recording is streamable); genre headings carry
   derived ARTIST counts (the collections entry is a produced work, not
   an artist, and is never counted); an album whose own credits name a
   producer other than the chair (Alondra's "Produced by Casa Dorada"
   under Xavi's chair) keeps that credit line verbatim; and a long
   expansion (more than 20 rendered artists) ends in a collapse control
   that returns the reader to the producer heading.               */
const pbdAlbum = (slug) => ALBUMS.find((a) => a.slug === slug) || null;
const pbdPage = (slug) => (pagesDoc && pagesDoc.artists ? pagesDoc.artists.find((a) => a.slug === slug) : null) || null;

function pbdAlbumLine(a) {
  const remix = pbdAlbum(a.slug + '-remix');
  return `<li class="rec-pbd-work rec-pbd-album">
      <img class="rec-pbd-art" src="${esc(a.art)}"${artFocusStyle(a.art)} alt="" loading="lazy">
      <span class="rec-pbd-workmain"><button type="button" class="rec-pbd-link" data-pbd-go="#/records/${esc(a.slug)}">${esc(a.title)}</button>${remix && !remix.hideFromListings ? '<span class="rec-pbd-chip">Original + The Remix</span>' : ''}</span>
      ${remix && !remix.hideFromListings ? `<button type="button" class="rec-pbd-remix" data-pbd-go="#/records/${esc(remix.slug)}">The Remix ↗</button>` : ''}
    </li>`;
}
function pbdSongLine(r, artistSlug) {
  const playable = !!(r.play && r.play.state === 'playable' && r.play.src);
  return `<li class="rec-pbd-work rec-pbd-song">
      <span class="rec-pbd-workmain"><button type="button" class="rec-pbd-link" data-pbd-go="#/records/${esc(artistSlug)}">${esc(r.title)}</button></span>
      ${r.catalog ? `<span class="rec-pbd-cat">${esc(r.catalog)}</span>` : ''}${playable ? '' : '<span class="rec-pbd-studio">In the studio</span>'}
    </li>`;
}
const pbdCreditNames = () => [...((pagesDoc && pagesDoc.producers) || []).map((x) => x.name), 'Casa Dorada'];
function pbdAlbumCredit(a) {
  const c = a.credits || '';
  for (const n of pbdCreditNames()) if (c.includes('Produced by ' + n)) return n;
  return null;
}
function producerBreakdownHtml(p) {
  const entries = PRODUCER_BREAKDOWN[p.slug] || [];
  if (!entries.length || !pagesDoc) return '';
  let rows = '';
  let artistTotal = 0;
  for (const row of PRODUCER_ROWS) {
    let items = '';
    let rowArtists = 0;
    for (const e of entries) {
      if (e.row !== row.key) continue;
      if (e.album) {
        const a = pbdAlbum(e.album);
        if (!a || a.hideFromListings) continue;
        items += `<div class="rec-pbd-entry rec-pbd-coll">
          <img class="rec-pbd-portrait" src="${esc(a.art)}"${artFocusStyle(a.art)} alt="" loading="lazy">
          <div class="rec-pbd-body">
            <button type="button" class="rec-pbd-name" data-pbd-go="#/records/${esc(a.slug)}">${esc(a.title)}</button>
            <p class="rec-pbd-note">The whole roster — one album, produced by ${esc(p.name)}.</p>
          </div>
        </div>`;
        continue;
      }
      const page = pbdPage(e.artist);
      if (!page) continue;
      const works = [];
      const credits = [];
      for (const slug of e.albums || []) {
        const a = pbdAlbum(slug);
        if (a && !a.hideFromListings) {
          works.push(pbdAlbumLine(a));
          const cn = pbdAlbumCredit(a);
          if (cn && cn !== p.name && !credits.includes(cn)) credits.push(cn);
        }
      }
      for (const cn of credits) works.push(`<li class="rec-pbd-work rec-pbd-creditline"><span class="rec-pbd-credit">Produced by ${esc(cn)}</span></li>`);
      const rels = page.releases || [];
      const byCat = new Map(rels.filter((r) => r.catalog).map((r) => [r.catalog, r]));
      for (const cat of e.singles || []) {
        const r = byCat.get(cat);
        if (r) works.push(pbdSongLine(r, e.artist));
      }
      for (const t of e.songs || []) {
        const r = rels.find((x) => !x.catalog && x.title === t);
        if (r) works.push(pbdSongLine(r, e.artist));
      }
      if (e.tracks) for (const [aslug, titles] of Object.entries(e.tracks)) {
        const a = pbdAlbum(aslug);
        if (!a || a.hideFromListings) continue;
        works.push(`<li class="rec-pbd-work rec-pbd-album">
      <img class="rec-pbd-art" src="${esc(a.art)}"${artFocusStyle(a.art)} alt="" loading="lazy">
      <span class="rec-pbd-workmain"><button type="button" class="rec-pbd-link" data-pbd-go="#/records/${esc(a.slug)}">${esc(a.title)}</button><span class="rec-pbd-tracks">Tracks: ${titles.map(esc).join(' · ')}</span></span>
    </li>`);
      }
      if (!works.length) continue;
      rowArtists++;
      items += `<div class="rec-pbd-entry">
        <button type="button" class="rec-pbd-head" data-pbd-go="#/records/${esc(page.slug)}"><img class="rec-pbd-portrait" src="${esc(page.portrait)}"${frameStyle(page)} alt="" loading="lazy"><span class="rec-pbd-artistname">${esc(page.name)}</span></button>
        <ul class="rec-pbd-works">${works.join('')}</ul>
      </div>`;
    }
    if (items) rows += `<div class="rec-pbd-row"><h4 class="rec-pbd-genre">${esc(row.label)}${rowArtists ? ` <span class="rec-pbd-gcount">${rowArtists}</span>` : ''}</h4>${items}</div>`;
    artistTotal += rowArtists;
  }
  if (!rows) return '';
  const collapse = artistTotal > 20 ? `<button type="button" class="rec-pbd-collapse" data-pbd-collapse aria-label="Collapse ${esc(p.name)} — back to the producer">Collapse ↑</button>` : '';
  return `<div class="rec-pbd"><p class="rec-pbd-label">Their artists — by genre</p>${rows}${collapse}</div>`;
}

/* ================= THE PRODUCERS =================
   The chairs behind the sound (founder order 2026-12-18; ChatGPT
   verdict GO WITH CHANGES the same day). Rendered from the fetched
   pagesDoc.producers — the label-artists.json the hub already loads;
   zero new requests. If the collection is missing or empty the whole
   section stays unrendered: never an empty shell. Producers are NOT
   roster artists: they never enter the artist counts or the A–Z
   index. Cards expand in place (bio + sound + per-sound shelf links);
   the expansion control and the genre navigation are separate
   actions. Casa Dorada is a production credit inside Xavi's expanded
   card only — no fifth chair, no persona. */

function producerCardHtml(p) {
  const sounds = (Array.isArray(p.sounds) ? p.sounds : [])
    .map((slug) => GENRES.find((g) => g.slug === slug)).filter(Boolean);
  const casa = p.slug === 'dj-xavi-vertigo' ? `
      <div class="rec-prod-casa">
        <span class="rec-prod-casa-name">Casa Dorada</span>
        <p>Donde la fe se hace canción.</p>
        <p>Spanish gospel-pop production.</p>
        <p>Produced by Casa Dorada — 16:3 Faith Records.</p>
      </div>` : '';
  return `
  <article class="rec-prod reveal" data-producer="${esc(p.slug)}">
    <div class="rec-prod-art"><img loading="lazy" src="${esc(p.portrait)}" alt="" onerror="this.remove()"></div>
    <div class="rec-prod-body">
      <h3>${esc(p.name)}</h3>
      <p class="lane">${esc(p.lane)}</p>
      <p class="rec-prod-catch">${esc(p.catchphrase)}</p>
      <button type="button" class="rec-prod-toggle" data-prod-toggle aria-expanded="false" aria-controls="rec-prod-more-${esc(p.slug)}">Meet the producer</button>
      <div class="rec-prod-more" id="rec-prod-more-${esc(p.slug)}" hidden>
        <p class="rec-prod-bio">${esc(p.bio)}</p>
        <p class="rec-prod-sound">${esc(p.sound)}</p>${casa}${producerBreakdownHtml(p)}
      </div>
      ${sounds.length ? `<nav class="rec-prod-sounds" aria-label="${esc(p.name)} — their sounds"><span class="rec-prod-sounds-label">Their sounds</span>${sounds.map((g) => `<button type="button" data-prod-sound="${esc(g.slug)}">${esc(g.select)}</button>`).join('')}</nav>` : ''}
    </div>
  </article>`;
}

function producersNavHtml() {
  const list = pagesDoc && Array.isArray(pagesDoc.producers) ? pagesDoc.producers : [];
  return list.length ? '<button type="button" data-scrollto="rec-producers">The Producers</button>' : '';
}

function producersSectionHtml() {
  const list = pagesDoc && Array.isArray(pagesDoc.producers) ? pagesDoc.producers : [];
  if (!list.length) return '';
  return `
    <div class="rec-sechead reveal" id="rec-producers"><span class="no">02 / The Producers</span><h2>The hands behind <em>the sound.</em></h2><p>Before the first verse, before the choir comes in, before the room starts moving — somebody has to build the sound. Meet the producers holding down 16:3 Faith Records.</p></div>
    <div class="rec-prods">${list.map(producerCardHtml).join('')}</div>`;
}

function wireProducers(root) {
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const closeProducerCard = (c) => {
    const b = c.querySelector('[data-prod-toggle]');
    const m = c.querySelector('.rec-prod-more');
    if (!b || !m) return;
    b.setAttribute('aria-expanded', 'false');
    b.textContent = 'Meet the producer';
    m.hidden = true;
    c.classList.remove('open');
  };
  root.querySelectorAll('[data-prod-toggle]').forEach((btn) => btn.addEventListener('click', () => {
    const card = btn.closest('[data-producer]');
    const more = card ? card.querySelector('.rec-prod-more') : null;
    if (!card || !more) return;
    const open = btn.getAttribute('aria-expanded') === 'true';
    if (!open) root.querySelectorAll('[data-producer]').forEach((c) => { if (c !== card) closeProducerCard(c); });
    btn.setAttribute('aria-expanded', String(!open));
    btn.textContent = open ? 'Meet the producer' : 'Close';
    more.hidden = open;
    card.classList.toggle('open', !open);
    if (!open) card.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' });
  }));
  root.querySelectorAll('[data-prod-sound]').forEach((btn) => btn.addEventListener('click', () => {
    location.hash = '#/records/sound/' + btn.dataset.prodSound;
  }));
  root.querySelectorAll('[data-pbd-go]').forEach((el) => el.addEventListener('click', () => {
    location.hash = el.dataset.pbdGo;
  }));
  root.querySelectorAll('[data-pbd-collapse]').forEach((el) => el.addEventListener('click', () => {
    const card = el.closest('[data-producer]');
    if (!card) return;
    closeProducerCard(card);
    card.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    const toggle = card.querySelector('[data-prod-toggle]');
    if (toggle) toggle.focus({ preventScroll: true });
  }));
}

/* ================= LIVING CARDS (pilot, 2026-12-18) =================
   Founder idea, ChatGPT verdict GO WITH CHANGES (living-cards/
   VERDICT.md), design census living-cards/DESIGN.md, chair's
   reconciliations applied. The artist's own 10 s cinematic — the
   same film the player shows — plays muted inside their shelf
   card as a living portrait: two plays (~20 s of presence), then
   the card settles back to the still portrait and rests while it
   stays in view. Continuous looping was rejected; the wall should
   occasionally be completely still.

   SCOPE (locked): the railcard family on the Label hub's roster
   surface ONLY — the sound shelves (#/records/sound/<genre>). The
   gate is structural, twice over: (1) only soundArtistCardHtml
   emits the data hook, and only for suitability-approved films;
   (2) the engine arms a card only inside a [data-living-scope=
   "hub"] container (the shelf grids in soundPageHtml). The
   artist-page sibling rail (railCardHtml / apRailHtml) emits no
   hook and sits in no scoped container, so it can never move in
   this pilot; A-Z rows and search hits render no image at all.

   SUITABILITY GATE (verdict item 7): every wired film was frame-
   reviewed for ambient suitability (living-cards/suitability.json).
   Only the slugs in LIVING_CINE_APPROVED receive the hook; an
   excluded film's player cinematic is untouched. The set is baked
   in at build time from suitability.json — approving a film later
   is a one-line payload change, never a code change.

   BEHAVIOR (verdict items 2/4/5/6): a card at >=65% visibility
   for 600 ms becomes eligible; a bounded slot queue starts cards
   nearest the viewport center first, capped at 1 playing on
   phone-width, 2 on tablet, 3 on desktop, with desktop starts
   staggered ~1 s apart. Two completed plays are counted
   explicitly (loop wrap on timeupdate), then the film crossfades
   back (250-350 ms) over the portrait — which never unloads —
   the source is released and the element removed. Leaving the
   viewport pauses a started card; returning within ~5 s resumes
   its remaining plays (chair's call: inside the absence window
   the card was never re-armed, so it resumes; at >=5 s completely
   out, the card is released and becomes eligible FRESH — plays
   reset — exactly the verdict's re-eligibility boundary). A card
   that rested (2 plays done) likewise re-arms only after ~5 s
   completely out of view. Reduced-motion and Save-Data arm
   nothing, whatever the toggle says; connection speed is advisory
   only and never vetoes a start (cure, below). The house
   player takes priority — no card starts while the Now Playing
   or stage overlay is up or an audio element is sounding, and
   playing cards hold while it is. Tab hidden pauses everything.
   A failed start follows the failure table (cure, below): the
   portrait always stands, and a failed living card stays
   indistinguishable from a still card.

   ARTIST MOTION control (verdict item 5): a discreet toggle in
   the shelf header (soundPageHtml, under the artist count — the
   heading of the roster surface this pilot governs). The stored
   preference (localStorage 'faith-living-motion') is the
   visitor's own; OFF stops active cards immediately and blocks
   new starts, ON re-arms the cards in view. The automatic gates
   above apply independently of the preference.

   CURE (2026-12-18 — ChatGPT verdict GO WITH REQUIRED CHANGES,
   living-cards-cure/VERDICT-CURE.md): the field failure was a
   first frame that never arrived inside the watchdog window on
   slow media paths — the start died invisibly and the old code
   retired the card for the whole view. Connection speed no
   longer vetoes a start (advisory only); the hard gates are the
   visitor's OFF, reduced-motion, Save-Data, a hidden document
   and player priority. Failed starts follow the failure table:
   a first startup timeout (10 s first-frame watchdog) returns
   the card to its portrait and frees the slot; still in view it
   earns ONE automatic retry 8 s later; fully out of view for
   >=5 s re-arms without waiting out the cooldown; a second
   consecutive genuine timeout suppresses the card for this
   view; a successful first frame clears the strike count;
   governor cancellations never strike; unsupported or corrupt
   media suppresses for this view; an autoplay-policy rejection
   waits for a qualifying user interaction; music priority
   suspends without penalty; a retry reuses the browser-cached
   media. The shelf containers carry read-only data-living-gate
   and data-living-counts diagnostics so a walk can read why
   cards are or are not moving. */

const LIVING_CINE_APPROVED = new Set([
  'abigail-tembo',
  'alondra-solana',
  'amara-grace',
  'anouk-de-vries',
  'asa-lindqvist',
  'august-moreau',
  'bars-and-benediction',
  'bartholomew-quarshie',
  'baruch-kimaro',
  'beau-daisy-larkin',
  'billie-renaud',
  'bongani-nkosi',
  'camila-serrano',
  'caspian-holt',
  'celestine-ward',
  'choir-of-the-open-door',
  'colton-briggs',
  'cornerstone-collective',
  'dario-mendoza',
  'delia-falana',
  'diego-salcedo',
  'eben-leah-sorensen',
  'elias-thorne',
  'elisheva-rahal',
  'ember-choir',
  'emil-verhoeven',
  'emmanuel-darko',
  'esperanza-quintero',
  'evangeline-boateng',
  'ezra-the-scribe',
  'freya-nilsen',
  'funmi-balogun',
  'gideon-vale',
  'grady-holcomb',
  'hank-sorrell',
  'hezekiah-frimpong',
  'hosea-lindgren',
  'imani-rose',
  'ingrid-halvorsen',
  'isabela-quintana',
  'jamal-adebowale',
  'jonah-pierce',
  'jubal-banks',
  'june-abernathy',
  'juniper-faye',
  'khadijah-jalloh',
  'leo-mia-andersen',
  'levi-hart',
  'luka-petrov',
  'mahalia-farrow',
  'malachi',
  'malik-turner',
  'marcel-yvette-fofana',
  'marco-elena-villalobos',
  'marisol-vega',
  'micah-sterling',
  'miles-okonkwo',
  'miriam-shiloh',
  'multitude',
  'naphtali-chirwa',
  'nehemiah-agyeman',
  'nia-sissoko',
  'noor-el-amin',
  'nova-reign',
  'obadiah-grant',
  'obed-ncube',
  'odell-harrington',
  'of-the-heavens',
  'omari-zoe-bakker',
  'one-accord',
  'phoebe-marchand',
  'prudence-nyarko',
  'rafael-cabrera',
  'rebekah-acheampong',
  'remy-solene-fabre',
  'rosario-campos',
  'sable-iwu',
  'sadie-lark',
  'shania-coleman',
  'silas-reed',
  'sipho-dlamini',
  'solomon-adeleke',
  'sounds-of-deliverance',
  'thaddeus-onyema',
  'the-adebayo-family',
  'the-antioch-choir',
  'the-brightwell-family',
  'the-ebenezer-four',
  'the-glass-cathedral',
  'the-goshen-choir',
  'the-kamau-family',
  'the-kwarteng-sisters',
  'the-meridian-sound',
  'the-mwamba-sisters',
  'the-mwangi-family',
  'the-riverbend-choir',
  'the-seventh-bell',
  'the-static-bloom',
  'theo-marchetti',
  'tirzah-ben-david',
  'triumphant-voices',
  'wade-tillman',
  'yaw-darkwa',
  'yesenia-robles',
  'zainab-bello',
  'zaire-cole',
  'zipporah-nwankwo',
  'zuri-njoroge'
]);
const LIVING_PREF_KEY = 'faith-living-motion';

function livingHookOf(page) {
  if (!page || !page.cine || !LIVING_CINE_APPROVED.has(page.slug)) return '';
  const f = focusPos(page);
  return ` data-living-cine="${esc(page.cine)}"` + (f ? ` data-living-focus="${esc(f)}"` : '');
}

function livingPrefOn() {
  try { return localStorage.getItem(LIVING_PREF_KEY) !== 'off'; } catch { return true; }
}
function livingSetPref(on) {
  try {
    if (on) localStorage.removeItem(LIVING_PREF_KEY);
    else localStorage.setItem(LIVING_PREF_KEY, 'off');
  } catch { /* private mode — the preference simply does not persist */ }
}
/* Automatic gates: a reason string when card motion may not arm at
   all on this device/connection, else null. Independent of the
   visitor's ARTIST MOTION preference. */
function livingGateReason() {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'reduced-motion';
  const conn = (typeof navigator !== 'undefined' && navigator) ? navigator.connection : null;
  if (conn && conn.saveData) return 'save-data';
  /* Cure (verdict item A): connection speed (effectiveType) is
     advisory only — it never vetoes a start. It is a heuristic
     estimate that reads '2g' on slow-start connections which
     demonstrably stream this site's own audio and films; a film
     that genuinely cannot load is judged by the first-frame
     watchdog and the failure table, not by a network guess. */
  return null;
}
/* The read-only diagnostic state (cure verdict item C): the one
   word a walk can read off a shelf container to know why cards
   are or are not moving. Precedence is the order a visitor meets
   the refusals: their own switch, the automatic gates, the
   document's visibility, then the room's temporary hold. */
function livingGateState() {
  if (!livingPrefOn()) return 'motion-off';
  const g = livingGateReason();
  if (g) return g;
  if (typeof document !== 'undefined' && document && document.hidden) return 'document-hidden';
  if (livingStageBusy()) return 'player-priority';
  return 'eligible';
}
function livingCap() {
  const w = (typeof window !== 'undefined' && window.innerWidth) || 1200;
  return w < 640 ? 1 : (w < 1100 ? 2 : 3);
}
/* The house player owns the room: the Now Playing page or the
   stage overlay is up (the shell's body classes), or an audio
   element — the player's direct-file engine — is sounding. Our
   own films are <video class="rec-living-film"> and never count. */
function livingStageBusy() {
  const b = document.body;
  if (b && b.classList && (b.classList.contains('np-open') || b.classList.contains('stage-open'))) return true;
  const auds = document.querySelectorAll ? document.querySelectorAll('audio') : [];
  for (let i = 0; i < auds.length; i++) { if (!auds[i].paused && !auds[i].ended) return true; }
  return false;
}

/* Read-only shelf diagnostics (cure verdict item C): per-container
   card counters in the visitor-invisible data-living-counts
   attribute — eligible (armed, awaiting visibility/dwell) ·
   warming (in the 600 ms dwell) · playing (a film is in flight,
   including a paused-away one) · deferred (queued for a slot,
   resting, in failure cooldown, or waiting for a user gesture) ·
   failed (suppressed for this view). Refreshed at wire time and
   on the 1 s guard tick, so the attribute is never more than a
   second stale. */
function livingCountsFor(container) {
  const counts = { eligible: 0, warming: 0, playing: 0, deferred: 0, failed: 0 };
  if (!container || !container.querySelectorAll) return counts;
  const els = new Set(Array.from(container.querySelectorAll('[data-living-cine]')));
  const L = living;
  if (!L) { counts.eligible = els.size; return counts; }
  L.cards.forEach((c) => {
    if (!els.has(c.el)) return;
    if (c.state === 'watching') counts.eligible++;
    else if (c.state === 'dwelling') counts.warming++;
    else if (c.state === 'starting' || c.state === 'playing' || c.state === 'away') counts.playing++;
    else if (c.state === 'suppressed') counts.failed++;
    else counts.deferred++;
  });
  return counts;
}
function livingCountsText(container) {
  const n = livingCountsFor(container);
  return `eligible:${n.eligible} warming:${n.warming} playing:${n.playing} deferred:${n.deferred} failed:${n.failed}`;
}
function livingInitialCounts(pages) {
  const n = (pages || []).filter((p) => livingHookOf(p)).length;
  return `eligible:${n} warming:0 playing:0 deferred:0 failed:0`;
}
function livingSyncDiag() {
  const scopeRoot = (living && living.root) || (typeof document !== 'undefined' ? document : null);
  if (!scopeRoot || !scopeRoot.querySelectorAll) return;
  const gate = livingGateState();
  scopeRoot.querySelectorAll('[data-living-scope="hub"]').forEach((box) => {
    try { box.setAttribute('data-living-gate', gate); } catch { /* noop */ }
    try { box.setAttribute('data-living-counts', livingCountsText(box)); } catch { /* noop */ }
  });
}

let living = null; /* engine state for the current view */
let livingGlobalBound = false;

function livingAfter(ms, fn) {
  const L = living; if (!L) return 0;
  const id = setTimeout(() => { L.timers.delete(id); fn(); }, ms);
  L.timers.add(id);
  return id;
}
function livingCancel(id) {
  if (!id) return;
  clearTimeout(id);
  if (living) living.timers.delete(id);
}

function livingRelease(c, fade) {
  const v = c.video; c.video = null;
  if (!v) return;
  try { v.pause(); } catch { /* already gone */ }
  const strip = () => {
    try { v.removeAttribute('src'); v.load(); } catch { /* noop */ }
    try { v.remove(); } catch { /* noop */ }
  };
  if (fade && living) { try { v.style.opacity = '0'; } catch { /* noop */ } livingAfter(360, strip); }
  else strip();
}

function livingTeardown() {
  if (!living) return;
  const L = living;
  L.cards.forEach((c) => { livingRelease(c, false); });
  living = null;
  if (L.io) { try { L.io.disconnect(); } catch { /* noop */ } }
  if (L.guard) clearInterval(L.guard);
  L.timers.forEach((id) => clearTimeout(id));
  L.timers.clear();
}

function livingBindGlobal() {
  if (livingGlobalBound) return;
  livingGlobalBound = true;
  document.addEventListener('visibilitychange', () => {
    if (!living) return;
    livingSyncDiag();
    if (document.hidden) {
      living.cards.forEach((c) => {
        if ((c.state === 'playing' || c.state === 'starting') && c.video && !c.held) {
          c.held = true;
          try { c.video.pause(); } catch { /* noop */ }
        }
      });
    }
  });
  window.addEventListener('hashchange', () => {
    /* Leaving the shelf route retires the engine: observers
       disconnect and timers clear with the view. A fresh shelf
       render re-wires from scratch, so returning never duplicates
       an observer. */
    if (living && !/^#\/records\/sound\//.test(location.hash || '')) livingTeardown();
  });
}

function livingSyncToggle(btn) {
  const on = livingPrefOn();
  btn.setAttribute('aria-pressed', String(on));
  btn.textContent = on ? 'ARTIST MOTION · ON' : 'ARTIST MOTION · OFF';
}

function livingToggleMotion(root) {
  const on = !livingPrefOn();
  livingSetPref(on);
  (root || document).querySelectorAll('[data-living-toggle]').forEach(livingSyncToggle);
  const L = living;
  if (!L) { livingSyncDiag(); return; }
  if (!on) {
    /* OFF stops active cards immediately and prevents new ones. */
    Array.from(L.active).forEach((c) => {
      livingRelease(c, false);
      L.active.delete(c);
      c.state = 'watching'; c.plays = 0; c.lastTime = 0; c.held = false;
    });
    L.queue.length = 0;
    L.cards.forEach((c) => {
      if (c.dwell) { livingCancel(c.dwell); c.dwell = null; }
      if (c.state === 'queued' || c.state === 'dwelling' || c.state === 'cooldown' || c.state === 'awaiting-gesture') {
        c.state = 'watching'; c.retryAt = 0; c.outAt = 0;
      }
    });
  } else {
    L.cards.forEach((c) => {
      if (c.state === 'watching' && c.ratio >= 0.65) livingBeginDwell(c);
    });
  }
  livingSyncDiag();
}

function livingBeginDwell(c) {
  if (!living) return;
  c.state = 'dwelling';
  c.dwell = livingAfter(600, () => {
    c.dwell = null;
    if (!living || c.state !== 'dwelling') return;
    /* The pump is deferred one tick so cards that finish dwelling in the
       same batch are compared by viewport-center distance, not by
       timer order — center priority is the queue discipline. */
    if (c.ratio >= 0.65) { c.state = 'queued'; living.queue.push(c); livingAfter(0, livingPump); }
    else c.state = 'watching';
  });
}

/* The failure table (cure verdict item B). Every failed start
   leaves the portrait standing and frees the slot at once; what
   happens next depends on WHY it failed. Strikes (c.fails) count
   consecutive genuine startup timeouts only, and a successful
   first frame clears them. Suppression is always for this page
   view only — a fresh view starts with a clean slate. */
function livingTimeout(c) {
  /* Genuine startup timeout: no first frame inside the watchdog
     window while the room was free. One strike. */
  const L = living; if (!L) return;
  livingRelease(c, false);
  L.active.delete(c);
  c.fails = (c.fails || 0) + 1;
  c.plays = 0; c.lastTime = 0; c.held = false;
  if (c.fails >= 2) { c.state = 'suppressed'; c.retryAt = 0; }
  else { c.state = 'cooldown'; c.retryAt = Date.now() + 8000; c.outAt = 0; }
  livingPump();
}
function livingSuppress(c) {
  /* Unsupported or corrupt media: no retry this view. */
  const L = living; if (!L) return;
  livingRelease(c, false);
  L.active.delete(c);
  c.state = 'suppressed'; c.retryAt = 0;
  c.plays = 0; c.lastTime = 0; c.held = false;
  livingPump();
}
let livingGestureBound = false;
function livingBindGesture() {
  if (livingGestureBound) return;
  livingGestureBound = true;
  const wake = () => {
    const L = living; if (!L) return;
    L.cards.forEach((c) => {
      if (c.state === 'awaiting-gesture') {
        c.state = 'watching';
        if (c.ratio >= 0.65) livingBeginDwell(c);
      }
    });
  };
  document.addEventListener('pointerdown', wake);
  document.addEventListener('keydown', wake);
}
function livingPlayRejected(c, v, err) {
  /* A play() promise rejection, classified (failure table):
     a stale rejection — the governor already released this
     element — is not the card's failure at all; an AbortError
     means our own pause() interrupted the call (governor
     business), so the card simply re-arms: zero strikes either
     way. NotAllowedError is the autoplay policy: no strike; the
     card waits for a qualifying user interaction. Anything else
     is media that cannot play here: suppress for this view. */
  if (!living || c.video !== v) return;
  const name = err && err.name ? String(err.name) : '';
  if (name === 'AbortError') {
    const L = living;
    livingRelease(c, false);
    L.active.delete(c);
    c.state = 'watching'; c.plays = 0; c.lastTime = 0; c.held = false; c.retryAt = 0;
    livingPump();
    return;
  }
  if (name === 'NotAllowedError') {
    const L = living;
    livingRelease(c, false);
    L.active.delete(c);
    c.state = 'awaiting-gesture'; c.plays = 0; c.lastTime = 0; c.held = false;
    livingBindGesture();
    livingPump();
    return;
  }
  livingSuppress(c);
}

function livingSettle(c) {
  const L = living; if (!L) return;
  c.state = 'resting';
  livingRelease(c, true); /* crossfade back over the portrait */
  L.active.delete(c);
  livingPump();
}

function livingStart(c) {
  const L = living; if (!L) return;
  const img = c.el.querySelector('img');
  const v = document.createElement('video');
  v.className = 'rec-living-film';
  v.muted = true;
  v.loop = true;
  v.playsInline = true;
  v.setAttribute('playsinline', '');
  v.setAttribute('aria-hidden', 'true');
  v.setAttribute('tabindex', '-1');
  v.setAttribute('preload', 'auto');
  if (img) v.poster = img.currentSrc || img.getAttribute('src') || '';
  const focus = c.el.getAttribute('data-living-focus');
  if (focus) v.style.objectPosition = focus;
  v.addEventListener('loadeddata', () => {
    if (c.video !== v) return;
    /* a successful first frame clears the consecutive failure
       count (failure table) */
    c.fails = 0; c.retryAt = 0;
    if (c.state === 'starting') c.state = 'playing';
    try { v.style.opacity = '1'; } catch { /* noop */ }
  });
  v.addEventListener('timeupdate', () => {
    if (c.video !== v || (c.state !== 'playing' && c.state !== 'starting')) return;
    const t = v.currentTime || 0;
    if (c.lastTime > 5 && t < c.lastTime - 2) {
      /* the loop wrapped — one full play completed */
      c.plays += 1;
      c.lastTime = t;
      if (c.plays >= 2) { livingSettle(c); return; }
    } else c.lastTime = t;
  });
  v.addEventListener('error', () => { if (c.video === v) livingSuppress(c); });
  c.video = v;
  c.state = 'starting';
  c.plays = 0; c.lastTime = 0; c.held = false;
  L.active.add(c);
  c.el.insertBefore(v, img ? img.nextSibling : null);
  /* A film that cannot produce a first frame inside 10 s of
     un-held time is a genuine startup timeout (failure table) —
     the portrait was never covered. While the house player or a
     hidden tab holds the card, the clock does not run: music
     priority and tab suspension are without penalty. */
  const armWatchdog = () => {
    c.watchdog = livingAfter(10000, () => {
      c.watchdog = null;
      if (c.video !== v || c.state !== 'starting') return;
      if (c.held || livingStageBusy() || (typeof document !== 'undefined' && document && document.hidden)) { armWatchdog(); return; }
      livingTimeout(c);
    });
  };
  armWatchdog();
  v.src = c.el.getAttribute('data-living-cine');
  const p = v.play();
  if (p && typeof p.catch === 'function') p.catch((e) => livingPlayRejected(c, v, e));
}

function livingPump() {
  const L = living; if (!L) return;
  if (!livingPrefOn() || livingGateReason()) return;
  if (livingStageBusy()) return; /* the guard tick re-pumps */
  while (L.active.size < livingCap() && L.queue.length) {
    const now = Date.now();
    if (livingCap() >= 3 && L.lastStart && now - L.lastStart < 1000) {
      /* desktop starts stagger ~1 s apart, never synchronized */
      livingAfter(1000 - (now - L.lastStart), livingPump);
      return;
    }
    let best = null, bestD = Infinity;
    const vc = ((typeof window !== 'undefined' && window.innerHeight) || 800) / 2;
    for (const c of L.queue) {
      if (c.ratio < 0.65) continue;
      const r = c.el.getBoundingClientRect();
      const d = Math.abs((r.top + (r.height || 0) / 2) - vc);
      if (d < bestD) { bestD = d; best = c; }
    }
    if (!best) {
      /* anything left in the queue fell below the line — send it back */
      L.queue = L.queue.filter((c) => {
        if (c.ratio >= 0.65) return true;
        if (c.state === 'queued') c.state = 'watching';
        return false;
      });
      return;
    }
    L.queue.splice(L.queue.indexOf(best), 1);
    livingStart(best);
    L.lastStart = Date.now();
  }
}

function livingOnIntersect(entries) {
  const L = living; if (!L) return;
  for (const e of entries) {
    const c = L.cards.get(e.target);
    if (!c) continue;
    c.ratio = e.intersectionRatio || 0;
    const inFull = !!e.isIntersecting && c.ratio >= 0.65;
    const outFull = !e.isIntersecting || c.ratio <= 0;
    if (c.state === 'watching') {
      if (inFull) livingBeginDwell(c);
    } else if (c.state === 'dwelling') {
      if (!inFull) {
        if (c.dwell) { livingCancel(c.dwell); c.dwell = null; }
        c.state = 'watching';
      }
    } else if (c.state === 'queued') {
      if (outFull) {
        const i = L.queue.indexOf(c);
        if (i >= 0) L.queue.splice(i, 1);
        c.state = 'watching';
      }
    } else if (c.state === 'playing' || c.state === 'starting') {
      if (outFull) {
        if (c.video) { try { c.video.pause(); } catch { /* noop */ } }
        c.state = 'away';
        c.absentAt = Date.now();
        c.held = false;
      }
    } else if (c.state === 'away') {
      if (e.isIntersecting && c.ratio > 0) {
        /* returned inside the absence window — resume the
           remaining plays; the count was never reset */
        c.state = 'playing';
        if (c.video) {
          const v = c.video;
          const p = v.play();
          if (p && typeof p.catch === 'function') p.catch((e) => livingPlayRejected(c, v, e));
        }
      }
    } else if (c.state === 'resting' || c.state === 'cooldown') {
      if (outFull) { if (!c.outAt) c.outAt = Date.now(); }
      else c.outAt = 0;
    }
  }
}

function livingGuardTick() {
  const L = living; if (!L) return;
  const now = Date.now();
  L.cards.forEach((c) => {
    if (c.state === 'away' && c.absentAt && now - c.absentAt >= 5000) {
      /* >=5 s completely out: released, and eligible FRESH */
      livingRelease(c, false);
      L.active.delete(c);
      c.state = 'watching'; c.plays = 0; c.lastTime = 0; c.absentAt = 0;
    }
    if (c.state === 'resting' && c.outAt && now - c.outAt >= 5000) {
      c.state = 'watching'; c.outAt = 0;
    }
    if (c.state === 'cooldown') {
      if (c.outAt && now - c.outAt >= 5000) {
        /* fully out >=5 s: re-arm now, without waiting out the
           retry cooldown (the strike count stands until a first
           frame clears it) */
        c.state = 'watching'; c.outAt = 0; c.retryAt = 0;
      } else if (!c.outAt && c.retryAt && now >= c.retryAt && c.ratio >= 0.65) {
        /* the ONE automatic retry, the card still in view: it
           re-enters through the queue, so the pump's gates, caps
           and stagger govern it like any other start */
        c.retryAt = 0; c.state = 'queued'; L.queue.push(c);
      } else if (!c.outAt && c.retryAt && now >= c.retryAt) {
        /* the retry moment passed with the card below the line:
           back to the normal eligibility path */
        c.retryAt = 0; c.state = 'watching';
      }
    }
  });
  /* The player-priority hold: pause actives while the house
     player owns the room or the tab is hidden; resume the ones
     still in view when it clears. */
  const busy = livingStageBusy() || !!document.hidden;
  L.cards.forEach((c) => {
    if (!c.video) return;
    if ((c.state === 'playing' || c.state === 'starting') && busy && !c.held) {
      c.held = true;
      try { c.video.pause(); } catch { /* noop */ }
    } else if ((c.state === 'playing' || c.state === 'starting') && c.held && !busy && c.ratio > 0) {
      c.held = false;
      const v = c.video;
      const p = v.play();
      if (p && typeof p.catch === 'function') p.catch((e) => livingPlayRejected(c, v, e));
    }
  });
  livingPump();
  livingSyncDiag();
}

/* Idempotent per view: every call tears the previous view's
   engine down first (route renders replace the root), then arms
   the shelf cards in this root. Called beside armReveals at the
   hub render tails; on surfaces without hooked cards inside a
   scoped container it is a teardown and nothing more. */
function wireLivingCards(root) {
  livingTeardown();
  livingBindGlobal();
  if (!root || !root.querySelectorAll) return;
  Array.from(root.querySelectorAll('[data-living-toggle]')).forEach((btn) => {
    livingSyncToggle(btn);
    btn.addEventListener('click', () => livingToggleMotion(root));
  });
  const cards = Array.from(root.querySelectorAll('[data-living-cine]')).filter((el) =>
    el.closest && el.closest('[data-living-scope="hub"]'));
  if (!cards.length) return;
  const L = living = {
    cards: new Map(), queue: [], active: new Set(), timers: new Set(),
    lastStart: 0, io: null, guard: null, root: root || null,
  };
  cards.forEach((el) => L.cards.set(el, {
    el, video: null, state: 'watching', ratio: 0, plays: 0, lastTime: 0,
    dwell: null, watchdog: null, absentAt: 0, outAt: 0, held: false,
    fails: 0, retryAt: 0,
  }));
  if (typeof IntersectionObserver !== 'function') { living = null; return; }
  L.io = new IntersectionObserver(livingOnIntersect, { threshold: [0, 0.65] });
  L.cards.forEach((c) => L.io.observe(c.el));
  L.guard = setInterval(livingGuardTick, 1000);
  livingSyncDiag();
}

/* ================= GENRE BROWSE =================
   Hub genre card → #/records/genre/<slug> → that shelf's artist
   cards → the act's own page (the existing destination), with the
   play step on the card itself: where the act has a playable
   flagship — the first playable release in its page record, the
   same play truth the artist page reads — the card carries the
   same ▶ Play control, wired to the same house-player call as
   everywhere else in this module. Where no master is live, the
   card says so plainly and still opens the page; no play control
   is ever faked. The genre view is rendered from pagesDoc, so an
   act appears the moment its page record exists. */
function flagshipOf(page) {
  const rel = (page.releases || []).find((r) => r.play && r.play.state === 'playable' && r.play.src);
  return rel ? { src: rel.play.src, title: rel.title, sub: rel.billing || page.name } : null;
}

/* ================= SOUND VIEWS (genre-first) =================
   One view for every populated sound, keyed on GENRES. Membership
   is soundActs(g) — the exact list the grid chip counts — so chip
   count, view header count and rendered cards agree by
   construction. Cards are the railcard anatomy (the founder's
   two-up pattern) extended with the flagship play chip where a
   master is live; an act with no live master shows the honest
   not-yet state and still opens its page. Secondary members
   (SOUND_SECONDARY) render in the "Also in this sound" rail. */
function soundArtistCardHtml(page) {
  const flag = flagshipOf(page);
  return `
  <article class="rec-railcard rec-scard-artist${frameClass(page)}" data-artist-page="${esc(page.slug)}"${livingHookOf(page)} role="link" tabindex="0" aria-label="Open ${esc(page.name)} — their page">
    <img loading="lazy" src="${esc(page.portrait)}" alt=""${frameStyle(page)} onerror="this.remove()">
    <div><b>${esc(page.name)}</b><span>${esc(page.catalog)}</span>
    ${flag
      ? `<button type="button" class="rec-playbtn rec-scard-play" data-play-src="${esc(flag.src)}" data-play-title="${esc(flag.title)}" data-play-sub="${esc(flag.sub)}">▶ Play — &ldquo;${esc(flag.title)}&rdquo;</button>`
      : `<span class="rec-notplay"><span class="dot"></span>Not yet playable</span>`}
    </div>
  </article>`;
}

function soundPageHtml(g) {
  const all = soundActs(g).map((s) => pagesDoc.artists.find((a) => a.slug === s)).filter(Boolean);
  const motionOn = livingPrefOn();
  const sec = new Set(secondaryOf(g));
  const main = all.filter((a) => !sec.has(a.slug));
  const cross = all.filter((a) => sec.has(a.slug));
  return `
    <button type="button" class="rec-back" data-back>← The Label</button>
    <section class="rec-gview-head reveal" aria-label="${esc(g.n)}">
      <p class="rec-imprint">${esc(LABEL.imprint)}</p>
      <h1>${esc(g.n)}</h1>
      <p class="rec-gview-tag">${esc(g.tag || g.mini)}</p>
      <p class="rec-gview-count">${all.length} artist${all.length === 1 ? '' : 's'} carry this sound</p>
      <p class="rec-livingctl"><button type="button" class="rec-living-toggle" data-living-toggle aria-pressed="${motionOn ? 'true' : 'false'}">ARTIST MOTION · ${motionOn ? 'ON' : 'OFF'}</button></p>
    </section>
    <div class="rec-rail rec-sview-grid" data-living-scope="hub" data-living-gate="${livingGateState()}" data-living-counts="${livingInitialCounts(main)}">${main.map(soundArtistCardHtml).join('')}</div>
    ${cross.length ? `<p class="rec-grail-head">Also in this sound</p>
    <div class="rec-rail" data-living-scope="hub" data-living-gate="${livingGateState()}" data-living-counts="${livingInitialCounts(cross)}">${cross.map(soundArtistCardHtml).join('')}</div>` : ''}
    <footer class="rec-foot"><span class="lab">${esc(LABEL.footerLine)}</span><span>${LABEL.credits.map(esc).join(' · ')}</span></footer>`;
}

function renderSoundPage(root, { player } = {}, g) {
  document.title = g.n + ' — The Label — 163 Faith';
  root.classList.add('rec');
  root.innerHTML = soundPageHtml(g);
  const back = root.querySelector('[data-back]');
  if (back) back.addEventListener('click', () => {
    try { sessionStorage.setItem('rec-scroll', 'rec-sound'); } catch { /* private mode */ }
    location.hash = '#/records';
  });
  root.querySelectorAll('[data-artist-page]').forEach((el) => {
    const go = () => {
      try { sessionStorage.setItem('rec-from-genre', g.slug); } catch { /* private mode */ }
      location.hash = '#/records/' + el.dataset.artistPage;
    };
    el.addEventListener('click', (e) => {
      if (e.target.closest('[data-play-src]')) return;
      go();
    });
    if (el.getAttribute('role') === 'link') el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); }
    });
  });
  root.querySelectorAll('[data-play-src]').forEach((btn) => btn.addEventListener('click', () => {
    if (!player) return;
    /* NOW-PLAYING STAGE: the card that owns this button names the
       artist (data-artist-page) -- the page record supplies the
       portrait + cinematic, its flagship release the still. This
       handler previously dropped even `video`; it now forwards the
       full stage set (a flagship with a music video still takes
       the video engine via the row's own data, unchanged). */
    const scCard = btn.closest('[data-artist-page]');
    const scPage = scCard && pagesDoc ? pagesDoc.artists.find((a) => a.slug === scCard.dataset.artistPage) : null;
    const scRel = scPage ? (scPage.releases || []).find((r) => r.play && r.play.src === btn.dataset.playSrc) : null;
    const scCine = cineOfPage(scPage);
    player.play({ title: btn.dataset.playTitle, sub: btn.dataset.playSub, src: btn.dataset.playSrc, cover: scRel ? (scRel.art || null) : null, artistArt: scPage ? (scPage.portrait || null) : null, cine: scCine.cine, cineFocus: scCine.cineFocus });
  }));
  if (window.FaithMotion) window.FaithMotion.armReveals(root);
  wireLivingCards(root);
  window.__records = {
    ready: true,
    view: 'sound:' + g.slug,
    pages: pagesDoc ? pagesDoc.artists.length : 0,
    acts: ACTS.length,
    releases: RELEASES.length,
    genres: GENRES.length,
  };
}






/* ================= A–Z INDEX (the secondary find path) =================
   Every act, one tap away, at text weight: name + catalog +
   primary sound — no portraits, no cards, so the page costs the
   same at 82 acts and at 301. Rendered from pagesDoc (already
   loaded); the filter is a local substring match over the same
   data — no search infrastructure. */
function artistsIndexRowsHtml(filter) {
  const q = String(filter || '').trim().toLowerCase();
  const rows = [...pagesDoc.artists]
    .sort((a, b) => a.name.localeCompare(b.name))
    .filter((a) => !q || a.name.toLowerCase().includes(q));
  if (!rows.length) return '<p class="rec-az-none">No artist by that name yet — the roster grows every wave.</p>';
  return rows.map((a) => {
    const g = primarySoundOf(a.slug);
    return `
      <article class="rec-azrow" data-artist-page="${esc(a.slug)}" role="link" tabindex="0" aria-label="Open ${esc(a.name)} — their page">
        <b>${esc(a.name)}</b><span class="rec-az-cat">${esc(a.catalog)}</span><span class="rec-az-sound">${esc(g ? g.n : '')}</span>
      </article>`;
  }).join('');
}

function artistsIndexHtml() {
  return `
    <button type="button" class="rec-back" data-back>← The Label</button>
    <section class="rec-gview-head reveal" aria-label="Every artist, A to Z">
      <p class="rec-imprint">${esc(LABEL.imprint)}</p>
      <h1>Every artist, A–Z</h1>
      <p class="rec-gview-count">${pagesDoc.artists.length} artists on the roster</p>
    </section>
    <div class="rec-azfilter"><input id="rec-az-input" type="text" maxlength="60" placeholder="Filter by name…" aria-label="Filter artists by name"></div>
    <div class="rec-azlist" id="rec-az-list">${artistsIndexRowsHtml('')}</div>
    <footer class="rec-foot"><span class="lab">${esc(LABEL.footerLine)}</span><span>${LABEL.credits.map(esc).join(' · ')}</span></footer>`;
}

function renderArtistsIndex(root, { player } = {}) {
  document.title = 'Every Artist A–Z — The Label — 163 Faith';
  root.classList.add('rec');
  root.innerHTML = artistsIndexHtml();
  const back = root.querySelector('[data-back]');
  if (back) back.addEventListener('click', () => { location.hash = '#/records'; });
  const input = root.querySelector('#rec-az-input');
  if (input) input.addEventListener('input', () => {
    const list = root.querySelector('#rec-az-list');
    if (list) { list.innerHTML = artistsIndexRowsHtml(input.value); wirePageNav(root); }
  });
  wirePageNav(root);
  if (window.FaithMotion) window.FaithMotion.armReveals(root);
  window.__records = { ready: true, view: 'artists', pages: pagesDoc ? pagesDoc.artists.length : 0, acts: ACTS.length, releases: RELEASES.length, genres: GENRES.length };
}


/* ================= ARTIST SEARCH (the primary find path) =================
   Live suggestions over pagesDoc.artists — every signed act,
   playable or not-yet: presence-first means a name is findable
   before its music lands. One tap on a suggestion goes straight
   to the artist page. Same data the index reads; no search
   infrastructure, no new store. */
function artistSearchHtml() {
  return `
  <div class="rec-search reveal" id="rec-search">
    <label class="rec-search-label" for="rec-search-input">Find an artist</label>
    <input id="rec-search-input" type="text" maxlength="60" placeholder="Type a name — Miriam, Gideon, Of The Heavens…" aria-label="Find an artist by name" autocomplete="off">
    <div class="rec-search-results" id="rec-search-results" aria-live="polite"></div>
  </div>`;
}

function wireArtistSearch(root) {
  const input = root.querySelector('#rec-search-input');
  const box = root.querySelector('#rec-search-results');
  if (!input || !box || !pagesDoc) return;
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    if (!q) { box.innerHTML = ''; return; }
    const hits = pagesDoc.artists.filter((a) => a.name.toLowerCase().includes(q)).slice(0, 8);
    box.innerHTML = hits.length
      ? hits.map((a) => `
      <button type="button" class="rec-search-hit" data-artist-page="${esc(a.slug)}">
        <b>${esc(a.name)}</b><span>${esc(a.catalog)}</span>
      </button>`).join('')
      : '<p class="rec-search-none">No artist by that name yet — the roster grows every wave.</p>';
    wirePageNav(root);
  });
}

function wireGenreNav(root) {
  root.querySelectorAll('[data-genre-page]').forEach((el) => {
    el.addEventListener('click', () => { location.hash = '#/records/genre/' + el.dataset.genrePage; });
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); location.hash = '#/records/genre/' + el.dataset.genrePage; }
    });
  });
}


/* ================= RENDER + WIRING ================= */

export async function render(root, { player } = {}) {
  injectCss();
  window.__records = { ready: false };
  /* Sub-route: the shell routes the first hash segment here; this
     module reads the rest — #/records/<slug> is the act's own page. */
  const m = location.hash.match(/^#\/records(?:\/([a-z0-9-]+))?(?:\/([a-z0-9-]+))?/);
  const slug = m && m[1];
  const sub = m && m[2];
  /* Reserved release slugs first — an album page wins over the
     artist lookup, so the route holds even if the roster grows. */
  const album = slug ? ALBUMS.find((a) => a.slug === slug) : null;
  if (album) { renderAlbumPage(root, { player }, album); return; }
  pagesDoc = await loadArtistPages();
  /* Sound views — #/records/sound/<genre-slug>. The 'sound'
     segment is a reserved namespace of its own, checked before the
     artist lookup like the others; membership is soundActs(), so
     an unpopulated sound never opens a view — it falls through to
     the hub, where its card keeps the select + detail behavior. */
  if (slug === 'sound' && sub) {
    const g = GENRES.find((x) => x.slug === sub);
    if (g && soundActs(g).length) { renderSoundPage(root, { player }, g); return; }
  }
  /* Genre browse — #/records/genre/<genre-slug>. The literal
     'genre' segment is a reserved namespace of its own: it is
     checked before the artist lookup (the same reason albums win
     above), so no artist slug can shadow a shelf and no shelf can
     shadow an artist. An unknown shelf falls through to the hub. */
  if (slug === 'genre' && sub) {
    const family = SOUND_FAMILIES.find((f) => f.slug === sub);
    if (family) {
      soundFamilyFilter = family.slug;
      soundSectionPending = true;
      try { sessionStorage.setItem('rec-sound-return', String(GENRES.findIndex((g) => g.slug === family.sounds[0]))); } catch { /* private mode */ }
      history.replaceState(null, '', '#/records');
      await renderHub(root, { player });
      return;
    }
  }
  /* The A–Z index — #/records/artists. A reserved segment like
     the others; no artist carries the slug. */
  if (slug === 'artists' && !sub) { renderArtistsIndex(root, { player }); return; }
  const page = slug && pagesDoc ? pagesDoc.artists.find((a) => a.slug === slug) : null;
  if (page) { renderArtistPage(root, { player }, page); return; }
  await renderHub(root, { player });
}

async function renderHub(root, { player } = {}) {
  document.title = 'The Label — 163 Faith';
  window.__records = { ready: false };
  root.classList.add('rec');

  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const anthem = RELEASES[0];

  root.innerHTML = `
    <p class="rec-kicker"><span>The Label</span><span class="hair"></span><span class="tag">163FR Catalog</span></p>
    <nav class="rec-subnav" aria-label="On this page">
      <button type="button" data-scrollto="rec-sound">Find Your Sound</button>
      <button type="button" data-scrollto="rec-new">New Releases</button>
      <button type="button" data-scrollto="rec-releases">The Albums</button>
      ${producersNavHtml()}
      <button type="button" data-scrollto="rec-story">The Story</button>
      <button type="button" data-scrollto="rec-submit">Introduce Yourself</button>
      <button type="button" data-artists-index>A–Z Index ↗</button>
    </nav>
    ${heroHtml()}
    ${featuredHtml(ACTS.find(a => a.featured))}
      ${artistSearchHtml()}
    <div class="rec-sechead reveal" id="rec-sound"><h2>Find your <em>sound.</em></h2></div>
    ${soundHtml()}
    <div class="rec-sechead reveal" id="rec-new"><h2>New <em>releases.</em></h2><p>The newest music in the house — fresh first, sorted by sound. Every album carries its remix in the same card.</p></div>
    ${newReleasesHtml()}
    <div class="rec-sechead reveal" id="rec-releases"><span class="no">01 / The Albums</span><h2>The <em>albums.</em></h2><p>One card per artist, filed by sound — full albums and albums still in the studio, together. Tap an artist to open their page: the Original and The Remix live there, every song in order, ready to play.</p></div>
    ${albumCardsHtml()}
    ${producersSectionHtml()}
      ${breakHtml()}
    <div class="rec-sechead reveal" id="rec-story"><span class="no">03 / The Story</span><h2>Why a <em>label?</em></h2></div>
    ${storyHtml()}
    <div class="rec-sechead reveal" id="rec-submit"><span class="no">04 / The Open Call</span><h2>The <em>open call.</em></h2></div>
    ${submitHtml()}
    <div class="rec-chant" aria-hidden="true"><div class="rec-chant-track"><span>Don&rsquo;t shrink your sound <i>✦</i> </span><span>Don&rsquo;t shrink your sound <i>✦</i> </span><span>Don&rsquo;t shrink your sound <i>✦</i> </span></div></div>
    <footer class="rec-foot"><span class="lab">${esc(LABEL.footerLine)}</span><span>${LABEL.credits.map(esc).join(' · ')} — ${esc(anthem.title)} (${esc(anthem.catalog)})</span></footer>`;

  /* In-page navigation — buttons + scrollIntoView (never hash links:
     the hash belongs to the router). */
  root.querySelectorAll('[data-scrollto]').forEach((btn) => btn.addEventListener('click', () => {
    const el = root.querySelector('#' + btn.dataset.scrollto);
    if (el) el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }));
  root.querySelectorAll('[data-artists-index]').forEach((btn) => btn.addEventListener('click', () => { location.hash = '#/records/artists'; }));

  /* Artist pages — a card tap opens the act's own page (the hash
     belongs to the router; this is navigation, not scrolling). */
  wirePageNav(root);
  wireArtistSearch(root);
  wireAlbumNav(root);
  wireNewReleases(root, player);
  wireWall(root);
  wireProducers(root);
  wireGenreNav(root);
   /* R-2: wire the hub card's play control (same house-player call as the artist page). */
   root.querySelectorAll('[data-play-src]').forEach((btn) => btn.addEventListener('click', () => {
        if (!player) return;
        /* NOW-PLAYING STAGE: resolve the row by src -- its own art
           is the still, its billing resolves the artist portrait +
           cinematic (stageOfName). Covers the hub release rows and
           the album cards' Play buttons alike. */
        const hubRel = RELEASES.find((r) => r.src === btn.dataset.playSrc);
        const hubStage = hubRel ? stageOfName(hubRel.artistName) : { artistArt: null, cine: null, cineFocus: null };
        player.play({ title: btn.dataset.playTitle, sub: btn.dataset.playSub, src: btn.dataset.playSrc, cover: hubRel ? (hubRel.art || null) : null, artistArt: hubStage.artistArt, cine: hubStage.cine, cineFocus: hubStage.cineFocus, video: btn.dataset.playVideo || null });
   }));

  /* The sounds door — upgraded 2026-12-10 to the image grid. The
     landed door's core behavior is unchanged: select a sound, read
     its vision in the detail panel, pitch it straight into the
     introduction form with the lane already chosen. The grid adds:
     a card for a sound with a roster shelf deep-links to that
     shelf's genre view (the genre-cards route — until that packet
     lands, the router's unknown-slug fall-through returns the hub,
     no dead end); an open-lane card selects + scrolls to the
     detail panel where the pitch lives. Returning from a shelf
     view re-selects the sound via a spent-on-use marker. */
  let selectedGenre = 0;
  const grid = root.querySelector('#rec-genre-grid');
  const moreList = root.querySelector('#rec-genre-more');
  const detail = root.querySelector('#rec-genre-detail');
  const dTitle = root.querySelector('#rec-genre-detail-title');
  const dCopy = root.querySelector('#rec-genre-detail-copy');
  const dIndex = root.querySelector('#rec-genre-detail-index');
  function selectGenre(i) {
    selectedGenre = i;
    const g = GENRES[i];
    if (grid) grid.querySelectorAll('[data-genre-card]').forEach((b) => b.setAttribute('aria-pressed', String(i === +b.dataset.genreCard)));
    if (moreList) moreList.querySelectorAll('.rec-sound-row').forEach((b) => b.setAttribute('aria-pressed', String(i === +b.dataset.genre)));
    if (dTitle) dTitle.textContent = g.n;
    if (dCopy) dCopy.textContent = g.description;
    if (dIndex) dIndex.textContent = 'SOUND ' + String(i + 1).padStart(2, '0') + ' / ' + GENRES.length;
    if (detail) detail.style.borderLeftColor = g.accent;
  }
  if (grid) grid.querySelectorAll('[data-genre-card]').forEach((b) =>
    b.addEventListener('click', () => {
      const i = +b.dataset.genreCard;
      const g = GENRES[i];
      selectGenre(i);
      if (soundActs(g).length) {
        try { sessionStorage.setItem('rec-sound-return', String(i)); } catch { /* private mode: return lands at hub top */ }
        location.hash = '#/records/sound/' + g.slug;
      } else if (detail) {
        detail.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' });
      }
    }));
  if (moreList) moreList.querySelectorAll('.rec-sound-row').forEach((b) =>
    b.addEventListener('click', () => {
      const i = +b.dataset.genre;
      const g = GENRES[i];
      selectGenre(i);
      if (soundActs(g).length) {
        try { sessionStorage.setItem('rec-sound-return', String(i)); } catch { /* private mode: return lands at hub top */ }
        location.hash = '#/records/sound/' + g.slug;
      } else if (detail) {
        detail.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' });
      }
    }));

  /* Find your sound — the mood picker (see MOOD_MAP note at the
     data). Local matcher; pulses + selects + reveals the card.
     The Ask button opens the real FaithGuide panel (shell-owned
     #fg-btn) — the one clean hook that exists. */
  const moodInput = root.querySelector('#rec-mood-input');
  const moodAnswer = root.querySelector('#rec-mood-answer');
  function runMood() {
    const i = matchMood(moodInput ? moodInput.value : '');
    if (i < 0) {
      if (moodAnswer) moodAnswer.innerHTML = 'No match in those words \\u2014 try <b>joy</b>, <b>battle</b>, <b>love</b>, <b>late-night peace</b>\\u2026 or tap any sound below.';
      return;
    }
    const g = GENRES[i];
    selectGenre(i);
    const acts = soundActs(g);
    if (moodAnswer) moodAnswer.innerHTML = 'Your sound: <b>' + esc(g.n) + '</b> \\u2014 ' + esc(g.description) + (acts.length ? ' ' + acts.length + ' artist' + (acts.length === 1 ? '' : 's') + ' on the roster carry it.' : ' An open lane \\u2014 the door below is how it gets its first voice.');
    const card = grid ? grid.querySelector('[data-genre-card="' + i + '"]') : null;
    if (card) {
      card.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
      if (!reduced) { card.classList.remove('pulse'); void card.offsetWidth; card.classList.add('pulse'); }
    } else if (detail) {
      detail.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' });
    }
  }
  const moodFind = root.querySelector('#rec-mood-find');
  if (moodFind) moodFind.addEventListener('click', runMood);
  if (moodInput) moodInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); runMood(); } });
  const moodAsk = root.querySelector('#rec-mood-ask');
  if (moodAsk) moodAsk.addEventListener('click', () => {
    const fg = document.querySelector('#fg-btn');
    if (fg) fg.click();
  });

  /* Return from a shelf view: re-select the sound the visitor left
     from and bring the section back into view (spent-on-use). */
  try {
    root.querySelectorAll('.rec-family-chip').forEach((b) =>
    b.addEventListener('click', () => {
      const slug = b.dataset.family || null;
      soundFamilyFilter = soundFamilyFilter === slug ? null : slug;
      const family = SOUND_FAMILIES.find((f) => f.slug === soundFamilyFilter);
      const first = family ? GENRES.findIndex((g) => g.slug === family.sounds[0]) : 0;
      try { sessionStorage.setItem('rec-sound-return', String(first)); } catch { /* private mode */ }
      soundSectionPending = true;
      renderHub(root, { player });
    }));
  if (soundSectionPending) {
    soundSectionPending = false;
    const section = root.querySelector('#rec-sound');
    if (section) section.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }
  const back = sessionStorage.getItem('rec-sound-return');
    if (back !== null) {
      sessionStorage.removeItem('rec-sound-return');
      const i = +back;
      if (GENRES[i]) {
        selectGenre(i);
        const sec = root.querySelector('#rec-sound');
        if (sec) sec.scrollIntoView({ block: 'start' });
      }
    }
  } catch { /* private mode: no restore, hub renders as usual */ }
  const genreSel = root.querySelector('#recf-genre');
  const pitch = root.querySelector('#rec-genre-pitch');
  if (pitch) pitch.addEventListener('click', () => {
    if (genreSel) genreSel.value = GENRES[selectedGenre].select;
    const target = root.querySelector('#rec-submit');
    if (target) target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    const status = root.querySelector('#rec-form-status');
    if (status) status.textContent = 'Your sound is set to ' + GENRES[selectedGenre].select + ' — now tell us who you are.';
  });

  /* Submissions — the landed mechanism, honestly labeled: the form
     prepares a mailto to hello@163faith.com in the visitor's own
     email app. Nothing is transmitted, stored, or promised here. */
  const form = root.querySelector('#rec-submit-form');
  const status = root.querySelector('#rec-form-status');
  const copyBtn = root.querySelector('#rec-copy-submission');
  let submissionCopy = '';
  function makeSubmission() {
    const data = new FormData(form);
    const name = String(data.get('artist') || '').trim();
    const email = String(data.get('email') || '').trim();
    const genre = String(data.get('genre') || '').trim();
    const music = String(data.get('music') || '').trim();
    const story = String(data.get('story') || '').trim();
    return {
      name,
      text: '16:3 FAITH RECORDS — ARTIST INTRODUCTION\n\nArtist / Group: ' + name + '\nEmail: ' + email + '\nGenre: ' + genre + '\nMusic Link: ' + music + '\n\nStory:\n' + (story || '(No additional note)') + '\n\nI confirm I own or have permission to share the music in my submission.',
    };
  }
  if (form) form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.reportValidity()) {
      if (status) status.textContent = 'Please complete the required fields, including a valid music link and the permission confirmation.';
      return;
    }
    const sub = makeSubmission();
    submissionCopy = sub.text;
    const url = 'mailto:hello@163faith.com?subject=' + encodeURIComponent('16:3 Records artist introduction — ' + sub.name) + '&body=' + encodeURIComponent(sub.text);
    if (status) status.textContent = 'Your email app will open with your introduction ready. Please press Send there to complete it — nothing has been sent by this page.';
    if (copyBtn) copyBtn.hidden = false;
    window.location.href = url;
  });
  if (copyBtn) copyBtn.addEventListener('click', async () => {
    if (!submissionCopy) return;
    try {
      await navigator.clipboard.writeText(submissionCopy);
      if (status) status.textContent = 'Introduction details copied. Email them to hello@163faith.com.';
    } catch {
      const ta = document.createElement('textarea');
      ta.value = submissionCopy;
      ta.style.position = 'fixed'; ta.style.left = '-9999px';
      root.appendChild(ta); ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch { ok = false; }
      ta.remove();
      if (status) status.textContent = ok ? 'Introduction copied. Email it to hello@163faith.com.' : 'Please copy your form details manually and send them to hello@163faith.com.';
    }
  });

  /* Returning from a genre shelf: land back on the browse
     section, not the hub top. The flag is set by the genre view's
     back button and spent here. */
  let scrollBack = null;
  try { scrollBack = sessionStorage.getItem('rec-scroll'); if (scrollBack) sessionStorage.removeItem('rec-scroll'); } catch { scrollBack = null; }
  if (scrollBack) {
    const target = root.querySelector('#' + scrollBack);
    if (target) target.scrollIntoView({ block: 'start' });
  }

  if (window.FaithMotion) window.FaithMotion.armReveals(root);
  wireLivingCards(root);
  window.__records = {
    ready: true,
    view: 'hub',
    pages: pagesDoc ? pagesDoc.artists.length : 0,
    acts: ACTS.length,
    releases: RELEASES.length,
    genres: GENRES.length,
    browse: SOUND_FAMILIES.length,
    soundGrid: { cards: SOUND_GRID_COUNT, counts: GENRES.slice(0, SOUND_GRID_COUNT).map((g) => soundActs(g).length) },
  };
}
