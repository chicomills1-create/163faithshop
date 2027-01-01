const fs = require('node:fs');
const path = require('node:path');
function run(source) {
  const start=source.indexOf('  _setCineFace(container,');
  const end=source.indexOf('  /* MUSIC VIDEO surface sync',start);
  if(start<0||end<0) throw Error('Player methods missing');
  const methods=Function('return ({'+source.slice(start,end)+'})')();
  const check=(ok,msg)=>{if(!ok)throw Error(msg);};
  class Cover {
    constructor(){this.childNodes=[];}
    querySelector(){return this.childNodes.find(n=>n.video)||null;}
    set innerHTML(html){
      this.childNodes=[];
      this.still(html);
      if(html.includes('<video')) {
        const attrs=new Map();
        this.childNodes.push({video:true,dataset:{},currentTime:0,paused:false,
          setAttribute:(k,v)=>attrs.set(k,v),getAttribute:k=>attrs.get(k)||null,
          removeAttribute:k=>attrs.delete(k),pause(){this.paused=true;},load(){this.currentTime=0;},addEventListener(){},
          insertAdjacentHTML:(_,html)=>this.still(html)});
      }
    }
    still(html){const child={html,remove:()=>{this.childNodes=this.childNodes.filter(n=>n!==child);}};this.childNodes.unshift(child);}
    setAttribute(){}
  }
  const p={...methods,engine:'audio',coverEl:new Cover(),npCoverEl:new Cover()};
  p.stageCoverEl=p.npCoverEl;
  for(const k of ['titleEl','subEl','stageTitleEl','stageSubEl','npTitleEl','npSubEl','provEl','stageProvEl','npProvEl','stageEndedEl','npEndedEl'])p[k]={setAttribute(){}};
  for(const k of ['syncLibHeart','syncTransport','syncDock','renderQueue','renderNpQueue','syncVideoSurface','syncCine','syncMiniCine','syncLyrics','syncRepeat','syncFaceTruth','syncEqFace','syncViz','_msMetadata','_msPlayback','emit'])p[k]=()=>{};
  const track={title:'one',cover:'one.webp',cine:'artist.mp4'};
  p.setFace(track);
  const video=p.npCoverEl.querySelector('video');
  check(!!video,'initial film exists');video.currentTime=8;
  p.setFace({...track,title:'two',cover:'two.webp'});
  check(p.npCoverEl.querySelector('video')===video,'same-artist film DOM identity lost');
  check(video.currentTime===8,'same-artist film clock reset');
  check(video.getAttribute('poster')==='two.webp','new track cover not updated');
  p.setFace({...track,cine:'other.mp4'});
  check(p.npCoverEl.querySelector('video')!==video,'different artist film not replaced');
  p.setFace({...track,cine:''});
  check(!p.npCoverEl.querySelector('video'),'no-cinematic track retained prior film');
}
run(fs.readFileSync(process.argv[2] || path.join(__dirname,'../assets/js/shell.js'),'utf8'));
console.log('PASS: initial film, same-artist identity/clock/cover, different artist, no film');
