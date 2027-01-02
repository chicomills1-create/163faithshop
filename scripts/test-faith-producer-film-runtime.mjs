import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source = fs.readFileSync('assets/js/hubs/records.js', 'utf8');
const start = source.indexOf('let producerFilmCleanup = null;');
const end = source.indexOf('function wireProducers(root)', start);
assert(start >= 0 && end > start);
const runtime = source.slice(start,end);
assert(source.includes("wireProducerFilms(root);"));
assert(source.includes("stopProducerFilms();\n  injectCss();"));
assert(source.includes("p.cine === expectedFilm"));
const listeners = new Map();
class Events {
  constructor(){this.events=new Map();}
  addEventListener(n,fn){if(!this.events.has(n))this.events.set(n,new Set());this.events.get(n).add(fn);}
  removeEventListener(n,fn){this.events.get(n)?.delete(fn);}
  emit(n){for(const fn of [...(this.events.get(n)||[])])fn();}
}
const videos=[];
class Video extends Events{
 constructor(){super();this.style={};this.paused=true;this.removed=false;videos.push(this);}
 setAttribute(){}
 removeAttribute(n){if(n==='src')this.src='';}
 load(){}
 play(){this.paused=false;this.emit('playing');return Promise.resolve();}
 pause(){this.paused=true;}
 remove(){this.removed=true;}
}
const document=new Events(); document.hidden=false;document.createElement=()=>new Video();
const preference=new Events();preference.matches=false;
const window=new Events();window.innerWidth=400;window.innerHeight=800;window.matchMedia=()=>preference;
const navigator={connection:{saveData:false}};
let io;
class IO{constructor(cb){this.cb=cb;io=this;}observe(){}disconnect(){this.disconnected=true;}update(pairs){this.cb(pairs.map(([target,intersectionRatio])=>({target,intersectionRatio})));}}
const faces=['block-party','mother-hattie','rosin-and-ivory','dj-xavi-vertigo'].map((slug,i)=>({isConnected:true,dataset:{producerFilm:'/assets/cine/producers/'+slug+'-silent.mp4'},getBoundingClientRect:()=>({left:i*340,top:100,width:340,height:340}),appendChild(el){this.el=el;}}));
const root={querySelectorAll:()=>faces};
const ctx=vm.createContext({document,window,navigator,IntersectionObserver:IO,Map,Set,Array,Math});
vm.runInContext(runtime,ctx);
vm.runInContext('wireProducerFilms',ctx)(root);
io.update([[faces[0],.9],[faces[1],.7]]);
assert.equal(videos.length,1);assert.equal(videos[0].src,faces[0].dataset.producerFilm);
assert.equal(videos[0].volume,0);assert(videos[0].defaultMuted&&videos[0].muted);assert.equal(videos[0].paused,false);
videos[0].muted=false;videos[0].volume=.5;videos[0].emit('volumechange');assert(videos[0].muted);assert.equal(videos[0].volume,0);
io.update([[faces[0],.1],[faces[1],.96]]);
assert(videos[0].removed&&videos[0].paused);assert.equal(videos[1].src,faces[1].dataset.producerFilm);
document.hidden=true;document.emit('visibilitychange');assert(videos[1].removed);
document.hidden=false;document.emit('visibilitychange');assert.equal(videos[2].src,faces[1].dataset.producerFilm);
preference.matches=true;preference.emit('change');assert(videos[2].removed);
preference.matches=false;preference.emit('change');assert.equal(videos[3].src,faces[1].dataset.producerFilm);
io.update([[faces[1],0],[faces[3],.95]]);assert(videos[3].removed);assert.equal(videos[4].src,faces[3].dataset.producerFilm);
window.emit('hashchange');assert(videos[4].removed&&io.disconnected);
assert.equal(videos.filter(v=>!v.removed).length,0);
// Regression: right-hand desktop cards must not be permanently still.
window.innerWidth=1440;window.innerHeight=1000;
vm.runInContext('wireProducerFilms',ctx)(root);
const live=()=>videos.filter(v=>!v.removed);
io.update([[faces[0],1],[faces[1],1]]);
assert.equal(live().length,2);
assert.deepEqual(live().map(v=>v.src).sort(),[faces[0].dataset.producerFilm,faces[1].dataset.producerFilm].sort());
assert(live().every(v=>v.muted&&v.defaultMuted&&v.volume===0&&!v.paused));
io.update([[faces[0],0],[faces[1],0],[faces[2],1],[faces[3],1]]);
assert.equal(live().length,2);
assert.deepEqual(live().map(v=>v.src).sort(),[faces[2].dataset.producerFilm,faces[3].dataset.producerFilm].sort());
window.innerWidth=390;window.emit('resize');
assert.equal(live().length,1,'mobile never runs two streams');
preference.matches=true;preference.emit('change');assert.equal(live().length,0);
preference.matches=false;preference.emit('change');assert.equal(live().length,1);
window.emit('hashchange');assert.equal(live().length,0);
console.log('PASS: desktop both visible cards, mobile cap, resize, and cleanup.');
console.log('PASS: source guards, single active video, zero-volume guard, offscreen transition, visibility/reduced motion, final card, route teardown. Simulated DOM only; no live video/browser certification.');

// Validate exact published asset paths and byte fingerprints, not just simulated elements.
const { createHash } = await import('node:crypto');
const catalog = JSON.parse(fs.readFileSync('assets/data/label-artists.json', 'utf8'));
const receipts = JSON.parse(fs.readFileSync('assets/data/faith-producer-cinematics.json', 'utf8'));
assert.deepEqual(catalog.producers.map(p=>p.slug).sort(), ['block-party','mother-hattie','rosin-and-ivory','dj-xavi-vertigo'].sort());
for (const p of catalog.producers) {
  const r = receipts.producers.find(x=>x.slug===p.slug);
  assert(r && r.visualEvidence.status==='sampled-frame-motion-pass');
  assert.equal(p.cine, '/assets/cine/producers/'+p.slug+'-silent.mp4');
  assert.equal(p.cine, r.approvedSilentMaster);
  assert.equal(p.portrait, r.canonicalPortrait);
  const bytes=fs.readFileSync('.'+p.cine);
  assert.equal(bytes.length,r.technicalEvidence.silentBytes);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),r.technicalEvidence.silentSha256);
  assert.equal(r.technicalEvidence.audioStreams,0);
  assert(r.technicalEvidence.fullDecodePassed);
}
console.log('PASS: exact four canonical producer paths, identities and staged silent asset fingerprints.');
