#!/usr/bin/env node
/* Metadata census only. A registered cine URL does not imply the
 * film loads in a browser, is photorealistic, matches the human identity,
 * or is accepted for release. Run: node scripts/artist-cinema-coverage.mjs
 * Add --json and optionally --missing for a structured coverage gap list.
 */
import { readFileSync } from 'node:fs';
const file = new URL('../assets/data/label-artists.json',import.meta.url);
const artists = JSON.parse(readFileSync(file,'utf8')).artists;
const has = artists.filter(a => typeof a.cine === 'string' && a.cine.trim().length > 0);
const missing = artists.filter(a => !a.cine).map(a => ({slug:a.slug,name:a.name}));
const malformed = has.filter(a => !/^https:\/\/[^\s]+\.mp4(?:\?.*)?$/i.test(a.cine)).map(a=>({slug:a.slug,url:a.cine}));
const duplicated = [...new Set(has.map(a=>a.cine).filter((url,i,arr)=>arr.indexOf(url)!==i))];
const report = {
  source:'assets/data/label-artists.json',
  artistEntries:artists.length, registeredCinematicUrls:has.length,
  noCinemaRegistered:missing.length,
  malformedCinematicUrls:malformed,
  duplicatedCinematicUrls:duplicated,
  disclaimer:'Registration is not evidence of playable audio/video, responsive device playback, identity match, or founder-approved film quality.'
};
if (process.argv.includes('--missing')) report.missing=missing;
if (process.argv.includes('--json')) console.log(JSON.stringify(report,null,2));
else {
  console.log('16:3 FAITH RECORDS — CINEMATIC REGISTRY CENSUS');
  for (const [k,v] of Object.entries(report)) console.log(k+':',Array.isArray(v)?JSON.stringify(v):v);
  if (process.argv.includes('--missing')) missing.forEach(x=>console.log('MISSING',x.slug,x.name));
}
if (malformed.length || duplicated.length) process.exitCode=1;
// No failure on missing cinematics. Release still requires explicit visual QA.
