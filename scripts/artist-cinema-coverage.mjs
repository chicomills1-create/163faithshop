#!/usr/bin/env node
/*
 * Founder production gate: do not generate a cinematic for an artist who
 * has no music or completed album. A plan, roster slot, cover, list of
 * proposed tracks, or not-yet-playable release is NOT sufficient.
 *
 * Evidence on this Faith surface: releases[].play.state === "playable"
 * AND releases[].play.src is nonempty. Other catalogs may carry music
 * not listed here, so lack of evidence means HOLD for review, not
 * "artist has no music." Existing film files are not deleted here.
 *
 * Run: node scripts/artist-cinema-coverage.mjs --json --missing
 */
import { readFileSync } from 'node:fs';
const file = new URL('../assets/data/label-artists.json',import.meta.url);
const artists = JSON.parse(readFileSync(file,'utf8')).artists;
if (!Array.isArray(artists) || !artists.length) throw Error('Canonical Faith roster unavailable');
const evidence = artist => (Array.isArray(artist.releases) ? artist.releases : [])
  .filter(r => r.play?.state === 'playable' && typeof r.play.src === 'string' && !!r.play.src.trim());
const eligible = artists.filter(a=>evidence(a).length>0);
const eligibleWithFilm=eligible.filter(a=>typeof a.cine==='string' && !!a.cine.trim());
const eligibleMissing=eligible.filter(a=>!a.cine).map(a=>({
  slug:a.slug,name:a.name,
  playableReleases:evidence(a).map(r=>({title:r.title,kind:r.kind}))
}));
const hold=artists.filter(a=>!evidence(a).length).map(a=>({slug:a.slug,name:a.name}));
const registered = artists.filter(a=>typeof a.cine==='string' && !!a.cine.trim());
const registeredWithoutLocalEvidence=registered.filter(a=>!evidence(a).length);
const malformed=registered.filter(a=>!/^https:\/\/[^\s]+\.mp4(?:\?.*)?$/i.test(a.cine))
  .map(a=>({slug:a.slug,url:a.cine}));
const duplicated=[...new Set(registered.map(a=>a.cine).filter((url,i,all)=>all.indexOf(url)!==i))];
const report = {
  policy:'Only artists with proven music or completed albums qualify for new cinematic production; pending/empty releases never qualify.',
  evidence:'Faith label-artists.json releases with a playable state AND actual src. Release plans and placeholders do not count.',
  artistEntries:artists.length,
  registeredCinematicUrls:registered.length,
  eligibleByDirectMusicEvidence:eligible.length,
  eligibleWithRegisteredFilm:eligibleWithFilm.length,
  eligibleMissingFilm:eligibleMissing.length,
  excludedPendingMusicEvidence:hold.length,
  existingFilmsWithoutLocalMusicEvidence:registeredWithoutLocalEvidence.length,
  malformedCinematicUrls:malformed,
  duplicatedCinematicUrls:duplicated,
  disclaimer:'Lack of local evidence is NOT proof an artist has no music elsewhere. Existing films remain untouched. No cinematic/media decoding, realism or release approval claimed.'
};
if (process.argv.includes('--missing')) {
  report.eligibleMissingFilms=eligibleMissing;
  report.pendingMusicEvidence=hold;
  report.registeredFilmsRequiringMusicVerification=registeredWithoutLocalEvidence.map(a=>({slug:a.slug,name:a.name}));
}
if (process.argv.includes('--json')) console.log(JSON.stringify(report,null,2));
else {
  for (const [k,v] of Object.entries(report)) console.log(k+':',Array.isArray(v)?JSON.stringify(v):v);
  if (process.argv.includes('--missing')) eligibleMissing.forEach(z=>console.log('ELIGIBLE_FILM_MISSING',z.slug,z.name));
}
if (malformed.length || duplicated.length) process.exitCode=1;
// No automatic film jobs, no edits to current artists, no release authority.
