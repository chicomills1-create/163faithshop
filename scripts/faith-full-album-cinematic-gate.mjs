#!/usr/bin/env node
/**
 * Founder release gate 2026-12-30:
 * Kairo: the scoped music-bearing roster is EXACTLY 27 artists.
 * Faith: a NEW OpenArt/Kaven-grade artist cinematic upgrade requires
 * their OWN completed full album. Singles, plans, proposed albums,
 * compilations and guest spots do not confer eligibility.
 * Existing film mappings are not changed or deleted.
 *
 * Script validates SOURCE evidence, not HTTP availability or film quality.
 * Run: node scripts/faith-full-album-cinematic-gate.mjs --json
 */
import {readFileSync,readdirSync} from 'node:fs';
const artists=JSON.parse(readFileSync(new URL('../assets/data/label-artists.json',import.meta.url),'utf8')).artists;
const albumDir=new URL('../records/album/',import.meta.url);
const bySlug=new Map(artists.map(a=>[a.slug,a]));
const today=new Date().toISOString().slice(0,10);
const songKey=s=>String(s||'').replace(/\s+(?:ft\.?|feat\.?|featuring)\s+.+$/i,'').replace(/[^a-z0-9]/gi,'').toLowerCase();
const playback=a=>(a.releases||[]).filter(r=>r.play?.state==='playable'&&typeof r.play.src==='string'&&r.play.src.trim());
const eligible=new Map(),held=[],allPages=[];
for(const dir of readdirSync(albumDir,{withFileTypes:true}).filter(f=>f.isDirectory())){
 let html;try{html=readFileSync(new URL(dir.name+'/index.html',albumDir),'utf8')}catch{continue}
 let album;try{const match=html.match(/<script\s+type="application\/ld\+json"\s*>([\s\S]*?)<\/script>/);if(!match)continue;const ld=JSON.parse(match[1]);album=(ld['@graph']||[ld]).find(x=>x['@type']==='MusicAlbum')}catch{continue}
 if(!album)continue;allPages.push(dir.name);
 const credits=Array.isArray(album.byArtist)?album.byArtist:album.byArtist?[album.byArtist]:[];
 const primary=credits.map(a=>a?.['@id']?.match(/\/records\/artist\/([^/#]+)#artist/)?.[1]).filter(Boolean);
 const slug=primary.length===1?primary[0]:null,artist=bySlug.get(slug);
 const tracks=Array.isArray(album.track)?album.track:[];
 let reason=null;
 if(!artist||primary.length!==1)reason='compilation-or-unknown-primary';
 else if(tracks.length<8||tracks.length!==Number(album.numTracks))reason='not-full-album';
 else if(album.datePublished&&String(album.datePublished).slice(0,10)>today)reason='future-release';
 else if(!playback(artist).length)reason='no-playable-recordings';
 else {
   const sources=new Set(playback(artist).map(r=>songKey(r.title)));
   if(tracks.some(t=>!sources.has(songKey(t.name))))reason='not-all-album-tracks-playable';
 }
 if(reason){held.push({albumSlug:dir.name,artist:slug,reason});continue}
 if(!eligible.has(slug))eligible.set(slug,{slug,name:artist.name,existingCinematic:!!artist.cine,albums:[]});
 eligible.get(slug).albums.push({title:album.name,slug:dir.name,tracks:tracks.length});
}
const reasons={};for(const a of held)reasons[a.reason]=(reasons[a.reason]||0)+1;
const report={
  policy:'New Faith OpenArt artist film upgrades ONLY after a completed, own full album with all tracks matched to playable sources. Other artists HOLD; existing films remain.',
  kairoMusicArtistsScope:27,
  fullAlbumMinTracks:8,
  reviewedAlbumPages:allPages.length,
  upgradeEligibleArtists:eligible.size,
  eligible:[...eligible.values()],
  heldAlbumPages:held.length,
  holdReasons:reasons,
  held:process.argv.includes('--details')?held:undefined,
  note:'Source metadata gate only: media HTTP playability, 20s looping, genuine performance movement, mute and founder approval require separate review. No credits spent.'
};
console.log(process.argv.includes('--json')?JSON.stringify(report,null,2):JSON.stringify(report));
