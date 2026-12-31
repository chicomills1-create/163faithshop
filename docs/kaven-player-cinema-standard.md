# Kaven player cinematic standard — founder direction, 2026-12-30

Applies to every active artist in Kairobot Records and 16:3 Faith Records, existing and new. Both labels use the same player layout and behavior: large 16:9 film stage above track identity/transport, continuous queue, seek, repeat, volume, library actions and an unobstructed mini player. Kairo retains its blue identity and Faith its gold identity. No redesign of artist identities or audio transport.

Reference: Kaven Voss's existing artist-specific 20-second cinematic loop. The reference is a quality bar, NOT a film to reuse for other performers. Kairo artists retain their photorealistic cyborg identities; Faith artists retain their photorealistic human identities. All films should have natural performance motion, realistic anatomy, lighting and instrument handling; no cartoon treatments, stock filler, face substitutions or fake visualizations. Each is reviewed against the correct artist portrait and Kaven visual standard before being represented as ready. Use owned or authorized assets only. No external music is acquired or generated as part of this visual change.

Player: a registered artist film is muted, plays with the song, holds with pause/buffering and hidden tabs, and falls back to the exact artwork on missing/broken media. It never becomes a parallel audio source. Official song video is a distinct playback choice. No new media downloads offscreen from the hero stage. Real analyser only when available; no claim of performance film for artwork-only cases. Keep original album covers and transport behavior intact.

Coverage audit: an artist film registration is not proof of successful decoding, realistic motion, identity, or public playback. For each artist with a playable recording, verify the canonical film URI, asset identity, actual video frames, muted sound behavior, mobile/desktop playback and queue transition. Track missing, broken, unreviewed and accepted assets separately. No blanket pass based on repository metadata.

The player changes in this PR address common behavior and visual geometry only. They do not create new films or confer a visual quality certification.

## Music-first cinematic eligibility — founder ruling, December 30, 2026

A roster entry, artist portrait, planned album, cover, track-list placeholder, or silent artist page **does not authorize cinematic film generation**. Produce a Kaven-standard artist-specific performance film **only when that artist has real music or a finished album with recorded masters**. An existing verified playable song is sufficient; there is no requirement to wait for a full album. If there is no music yet, do not commission, render, pay for, or auto-schedule a cinematic film for that artist.

Verification order:
1. Confirm the artist's identity and canonical slug.
2. Verify at least one real recorded music source (prefer a tested, playable song) or a truly completed album with masters in the label's release/bank records. A declared track list, planned album or empty page is insufficient.
3. Until that evidence exists, classify the artist as **HOLD — MUSIC NOT VERIFIED**, not **MISSING FILM**. The production queue must derive only from verified-eligible artists.
4. Only after eligibility may an artist-specific film be made; then separately review portrait/film identity, realistic movement, instrument handling, actual decoding, muted playback, mobile and desktop, and Kaven cinematic quality. The founder retains release approval.
5. Existing film records with no music source in the current index are **not** automatically deleted or represented as eligible: music may be recorded in other verified catalogs. Audit them against another authoritative music source before a new generation or public quality certification. Never treat a film file itself as proof of a song.

Scope: This gate governs artist-specific cinematic production for both Kairobot Records and 16:3 Faith Records. It does not prevent the two distinct homepage **label and search/ministry** films from existing, nor does it authorize new song generation under the separate EARS freeze. The artist-cinema-coverage.mjs scripts are metadata audits, not proof of media playback or authorization to render.

## Founder amendment — Faith full-album upgrade only (2026-12-30)

The prior music-first rule (one playable recording is sufficient) is **not** authorization to spend credits on a NEW premium/OpenArt cinematic for Faith. The founder narrowed Faith eligibility: only an artist's **OWN completed full-length album** qualifies. Do **not** use singles, a planned/debut album track list, future release metadata, an incomplete album, a guest spot or participation on a multi-artist compilation as a qualifying full artist album. Keep Kairo cinematic work limited to the **27 music-bearing Kairo artists** identified by the founder; Live Songs feed entries and other roster identities do not expand the launch target without new founder approval.

Run `node scripts/faith-full-album-cinematic-gate.mjs --json` before any NEW Faith film generation or paid remake. It requires a first-party MusicAlbum page with 8+ tracks, one canonical primary artist, a release date no later than today, and every track matched to a playable recorded song in that artist's label registry. If proof lives in other verified records, reconcile them first rather than silently loosening the gate. An already-hosted cinematic may be watched, reviewed and retained without qualifying for a new paid upgrade. Film motion, 20-second duration, mute, actual media decoding, and founder approval remain separate checks. Review marks in `/cinema-review.html` are browser-local and are not an automatic authorization for a paid remake.
