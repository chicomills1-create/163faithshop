import {readFileSync} from "node:fs";
const f=readFileSync(new URL("../assets/js/shell.js",import.meta.url),"utf8");
const h=readFileSync(new URL("../index.html",import.meta.url),"utf8");
const css=readFileSync(new URL("../assets/css/shell.css",import.meta.url),"utf8");
  const check=(condition,name)=>{if(!condition)throw Error(name);return name};
  const results=[];
  const createFilm=()=>({muted:false,paused:true,dataset:{},style:{},attrs:{},plays:0,pauses:0,loads:0,
    play(){this.paused=false;this.plays++;return Promise.resolve()},
    pause(){this.paused=true;this.pauses++},
    getAttribute(k){return this.attrs[k]||null},removeAttribute(k){delete this.attrs[k]},
    load(){this.loads++},set src(s){this.attrs.src=s},get src(){return this.attrs.src},
    addEventListener(k,cb){this[k]=cb}});

let doc={hidden:false}; let film;
  const src=f.slice(f.indexOf("  syncCine() {"),f.indexOf("  /* MINI CINEMATIC sync"));
  const surf=f.slice(f.indexOf("  syncVideoSurface() {"),f.indexOf("  /* ARTIST CINEMATIC sync"));
  const ff=new Function("document","setTimeout","return ({"+src+surf+"})");
  doc.hidden=false;film=createFilm();let state="Paused";let p=Object.assign(ff(doc,()=>{}),{current:{cine:"artist-a.mp4"},npOpen:true,engine:"audio",npCoverEl:{querySelector(){return film}},npCoverWrapEl:{},npVideoSlotEl:{},npEl:{classList:{toggle(){},remove(){}}},audioState(){return state},syncViz(){this.viz=true},armCineGestureRetry(){}});
  p.syncCine();results.push(check(film.paused&&film.plays===0,"Faith paused mount holds"));
  state="Playing";p.syncCine();results.push(check(!film.paused&&film.muted&&film.src==="artist-a.mp4","Faith plays matching muted film"));
  film.muted=false;film.volume=1;film.volumechange();results.push(check(film.muted&&film.volume===0,"Faith cinematic stays silent after unmute attempt"));
  state="Paused";p.syncCine();results.push(check(film.paused,"Faith pause holds"));
  state="Playing";p.syncCine();doc.hidden=true;p.syncCine();results.push(check(film.paused&&!film.src&&film.loads===1,"Faith hidden tab releases"));
  doc.hidden=false;p.syncCine();film.error();results.push(check(film.dataset.failed==="1"&&film.style.display==="none"&&!film.src&&p.viz,"Faith error uses fallback"));
  p.syncCine();results.push(check(!film.src,"Faith broken film does not loop retries"));
  film=createFilm();p.current={cine:"artist-b.mp4"};p.syncCine();results.push(check(film.src==="artist-b.mp4"&&!film.paused,"Faith next artist fresh film"));
  p.current.video="official.mp4";p.syncVideoSurface();results.push(check(p.npCoverWrapEl.hidden&&!p.npVideoSlotEl.hidden,"Faith official video removes empty second stage"));
  p.current.video=null;p.syncVideoSurface();results.push(check(!p.npCoverWrapEl.hidden&&p.npVideoSlotEl.hidden,"Faith audio restores stage"));
  results.push(check(h.includes('id="np-cover-wrap"')&&css.includes(".np-head,.np-cover-wrap,.np-video,.np-card"),"Faith unified stage geometry"));

console.log(results.join("\n")); console.log(results.length+" assertions passed");
