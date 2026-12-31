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


/* Artist film identity is the canonical per-artist registry URL. The
   actual face helper must leave its video connected across song changes. */
const faceSource=f.slice(f.indexOf("  _setCineFace("),f.indexOf("  setFace(track) {"));
const face=new Function("return ({"+faceSource+"})")();
function makeContainer() {
  const container={
    childNodes:[],
    querySelector(){return this.childNodes.find(x=>x.isFilm)||null},
    addStill(html){const node={html,remove(){container.childNodes=container.childNodes.filter(x=>x!==node)}};this.childNodes.unshift(node)},
    set innerHTML(html){
      this.childNodes=[];this.addStill(html);
      if(html.includes("<video")) {
        const video=Object.assign(createFilm(),{isFilm:true,currentTime:0,
          setAttribute(k,v){this.attrs[k]=v},
          insertAdjacentHTML(position,markup){container.addStill(markup)}});
        this.childNodes.push(video);
      }
    }
  };
  return container;
}
for(const cls of ["np-cine","mini-cine"]){
  const container=makeContainer();
  const a={cine:"artist-a.mp4",cover:"one.jpg"};
  face._setCineFace(container,"old still",a,cls);
  const first=container.querySelector();first.currentTime=12;first.src=a.cine;
  face._setCineFace(container,"new still",{...a,cover:"two.jpg"},cls);
  results.push(check(container.querySelector()===first&&first.currentTime===12&&first.src===a.cine&&first.getAttribute("poster")==="two.jpg"&&container.childNodes.length===2,cls+" same artist preserves film and clock"));
  const recoveryContainer=makeContainer();
  face._setCineFace(recoveryContainer,"failed film",a,cls);
  const failed=recoveryContainer.querySelector();failed.dataset.failed="1";failed.src=a.cine;
  face._setCineFace(recoveryContainer,"retry same artist",a,cls);
  results.push(check(recoveryContainer.querySelector()!==failed&&!recoveryContainer.querySelector().dataset.failed&&failed.paused&&!failed.src,cls+" failed same-artist film can recover on next song"));
  face._setCineFace(container,"other artist",{cine:"artist-b.mp4"},cls);
  results.push(check(container.querySelector()!==first&&first.paused&&!first.src&&first.loads===1,cls+" next artist releases old film"));
  const second=container.querySelector();second.src="artist-b.mp4";
  face._setCineFace(container,"no film",{},cls);
  results.push(check(!container.querySelector()&&second.paused&&!second.src&&second.loads===1,cls+" missing film removes old video"));
}
results.push(check(f.includes("this._setCineFace(this.coverEl, stillHtml, track, 'mini-cine')")&&f.includes("this._setCineFace(this.npCoverEl, stillHtml, track, 'np-cine')"),"both face slots use the persistent helper"));


/* Reproduce the actual mini error event, rather than assigning a failure marker. */
const miniSource=f.slice(f.indexOf("  syncMiniCine() {"),f.indexOf("  /* CINE GESTURE RETRY:"));
const miniContainer=makeContainer();
const miniTrack={cine:"artist-mini.mp4",cover:"one.jpg"};
face._setCineFace(miniContainer,"first",miniTrack,"mini-cine");
const mini=Object.assign(new Function("document","return ({"+miniSource+"})")(doc),{coverEl:miniContainer,current:miniTrack,engine:"audio",audio:{paused:false}});
doc.hidden=false;
mini.syncMiniCine();
const broken=miniContainer.querySelector();
broken.error();
results.push(check(broken.dataset.failed==="1"&&broken.paused&&!broken.src&&broken.style.display==="none","mini real error marks failed and releases playback"));
mini.syncMiniCine();
results.push(check(!broken.src&&broken.paused,"mini failed film does not restart on routine sync"));
face._setCineFace(miniContainer,"next",miniTrack,"mini-cine");
const recovered=miniContainer.querySelector();
mini.syncMiniCine();
results.push(check(recovered!==broken&&recovered.src===miniTrack.cine&&!recovered.paused,"mini next same-artist song retries with fresh video"));
recovered.defaultMuted=false;recovered.muted=false;recovered.volume=0.8;recovered.volumechange();
results.push(check(recovered.defaultMuted&&recovered.muted&&recovered.volume===0,"mini restores all three silence properties"));

console.log(results.join("\n")); console.log(results.length+" assertions passed");
