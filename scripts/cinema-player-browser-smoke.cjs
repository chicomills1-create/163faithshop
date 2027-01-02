'use strict';
const {chromium}=require('playwright');
const fs=require('fs');
const dirname='cinema-player-browser-evidence';fs.mkdirSync(dirname,{recursive:true});
const out=[];
async function inspect(page,label,albumUrl,buttonSelector,filmMatch){
 const report={label,url:albumUrl,ok:false};
 const responses=[];
 page.on('response',response=>{if(/\.(mp3|m4a|opus|ogg|wav)(?:\?|$)/i.test(response.url()))responses.push({url:response.url(),status:response.status(),contentType:response.headers()['content-type']});});
 try{
  await page.goto(albumUrl,{waitUntil:'domcontentloaded',timeout:65000});
  await page.locator(buttonSelector).first().waitFor({state:'visible',timeout:45000});
  const button=page.locator(buttonSelector).first();
  report.button={text:(await button.textContent())?.trim().slice(0,100),playSrc:await button.getAttribute('data-play-src'),sub:await button.getAttribute('data-play-sub')};
  await button.click({timeout:16000});
  await page.waitForTimeout(1200);
  if(label==='Kairo'){
    const open=page.locator('button[aria-label^="Open the full player"]');
    if(await open.count())await open.first().click();
  }
  await page.waitForTimeout(4300);
  if(label==='Faith'){
    report.playerState=await page.evaluate(()=>{
      const p=window.FaithPlayer;
      return p?{nowPlayingOpen:p.npOpen,engine:p.engine,audioState:p.audioState(),title:p.current?.title,cine:p.current?.cine||null,cover:p.current?.cover||null,queueLength:p.queue?.length}:null;
    });
  }
  report.videos=await page.evaluate(()=>[...document.querySelectorAll('video')].map(v=>({source:v.currentSrc||v.src,muted:v.muted,defaultMuted:v.defaultMuted,volume:v.volume,time:v.currentTime,paused:v.paused,readyState:v.readyState,seen:v.getClientRects().length>0})));
  report.audios=await page.evaluate(()=>[...document.querySelectorAll('audio')].map(a=>({source:a.currentSrc||a.src,time:a.currentTime,paused:a.paused,readyState:a.readyState,volume:a.volume,muted:a.muted})));
  report.audioResponses=responses.slice(-15);
  const v=report.videos.find(v=>v.source.includes(filmMatch)&&v.source.endsWith('.mp4'));
  if(!v)throw Error('Artist cinematic not attached to the music-player DOM. Found '+JSON.stringify(report.videos).slice(0,500));
  if(!v.muted||v.volume!==0)throw Error('Artist film video is not hard-muted '+JSON.stringify(v));
  const hasMusic=report.audioResponses.some(x=>x.status>=200&&x.status<300)||report.audios.some(a=>a.readyState>=2&&a.time>0);
  if(!hasMusic)throw Error('No verified real-song audio response or playing HTMLAudioElement after tapping album play');
  report.ok=true;
 }catch(e){report.error=String(e.message||e).slice(0,700);}
 try{await page.screenshot({path:dirname+'/'+label.toLowerCase()+'.png',fullPage:false});}catch(_){}
 out.push(report);console.log(JSON.stringify(report));
}

const faithManifest=JSON.parse(fs.readFileSync('assets/data/faith-gold-frame-cinematics.json','utf8'));
const faithAlbumMap={
  "gideon-vale": "after-the-battle",
  "jubal-banks": "the-sound-of-the-seventh",
  "levi-hart": "hands-that-hold-the-line",
  "micah-sterling": "closer-than-the-silence",
  "alondra-solana": "cielo-abierto",
  "june-abernathy": "eighty-years-at-the-table",
  "miriam-shiloh": "more-of-you",
  "titus-oyelaran": "every-instrument-in-the-house",
  "emmanuel-darko": "emmanuel-darko-debut-album",
  "rebekah-acheampong": "rebekah-acheampong-debut-album",
  "thaddeus-onyema": "thaddeus-onyema-debut-album",
  "zipporah-nwankwo": "zipporah-nwankwo-debut-album",
  "bartholomew-quarshie": "bartholomew-quarshie-debut-album",
  "the-adebayo-family": "the-adebayo-family-debut-album",
  "malachi": "malachi-amara-debut-album",
  "amara-grace": "malachi-amara-debut-album",
  "silas-reed": "always-still-yours",
  "vesper-gold": "vespers"
};
if(faithManifest.artists.length!==18||new Set(faithManifest.artists.map(a=>a.slug)).size!==18)throw Error('Unexpected Faith cinematic scope');
async function inspectFaithArtist(browser,artist,mobile){
 const kind=mobile?'mobile':'desktop',album=faithAlbumMap[artist.slug];
 const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1365,height:900},isMobile:mobile,hasTouch:mobile,reducedMotion:'no-preference'});
 const report={label:'Faith '+artist.name+' '+kind,artist:artist.slug,album,kind,expectedFilm:new URL(artist.firstPartySilentMedia.url,'https://www.163faith.com/').href,ok:false};
 try{
  // A shared duo album has no solo-billed rows. Test each actual solo
  // release from its own artist page; never count the shared duet twice.
  const solo=['malachi','amara-grace'].includes(artist.slug);
  const hasPremiere=['levi-hart','micah-sterling'].includes(artist.slug);
  const route=solo?artist.slug:album;
  report.route=route;
  report.selection=solo?'solo artist release':hasPremiere?'non-premiere album row':'album play';
  await page.goto('https://www.163faith.com/#/records/'+route,{waitUntil:'domcontentloaded',timeout:45000});
  // The first album track of these two artists intentionally carries an
  // official music video. It is a distinct playback mode, not the silent
  // artist stage. Select an actual non-premiere row, with exact principal.
  const selector=hasPremiere?'[data-row-src][data-row-sub]:not([data-row-video])':'[data-play-src][data-play-sub]';
  const attr=hasPremiere?'data-row':'data-play';
  const buttons=page.locator(selector);
  await buttons.first().waitFor({state:'attached',timeout:25000});
  const candidates=await buttons.evaluateAll((els,{name,attr})=>els.map((e,i)=>({i,sub:e.getAttribute(attr+'-sub'),visible:e.getClientRects().length>0,isAlt:e.classList.contains('rec-alb-altbtn')})).filter(x=>x.visible&&!x.isAlt&&x.sub===name),{name:artist.name,attr});
  if(!candidates.length)throw Error('No visible solo/principal row with exact billing '+artist.name+' on '+route);
  const chosen=buttons.nth(candidates[0].i);
  report.expectedSong=await chosen.getAttribute(attr+'-src');
  await chosen.click({timeout:15000});
  await page.waitForFunction(src=>{
   const p=window.FaithPlayer,v=document.querySelector('video.np-cine');
   return !!p&&p.npOpen&&p.audioState()==='Playing'&&v&&(v.currentSrc||v.src)===src&&v.readyState>=2&&!v.paused&&v.currentTime>0.35;
  },report.expectedFilm,{timeout:25000});
  report.proof=await page.evaluate(async ()=>{
   const p=window.FaithPlayer,v=document.querySelector('video.np-cine'),before=v.currentTime;
   const original={muted:v.muted,defaultMuted:v.defaultMuted,volume:v.volume,duration:v.duration};
   v.muted=false;v.volume=.75;v.dispatchEvent(new Event('volumechange'));
   await new Promise(resolve=>setTimeout(resolve,650));
   return {original,locked:{muted:v.muted,defaultMuted:v.defaultMuted,volume:v.volume},before,after:v.currentTime,src:v.currentSrc||v.src,musicState:p.audioState(),song:p.current?.src,playerOpen:p.npOpen,engine:p.engine};
  });
  const p=report.proof;
  if(!p.original.muted||!p.original.defaultMuted||p.original.volume!==0||!p.locked.muted||!p.locked.defaultMuted||p.locked.volume!==0||p.after<=p.before||Math.abs(p.original.duration-20)>0.2||p.song!==report.expectedSong||p.musicState!=='Playing'||p.engine!=='audio')throw Error('Faith exact source/music/mute check failed: '+JSON.stringify(p));
  report.ok=true;
 }catch(e){
  report.error=String(e.stack||e).slice(0,1200);
  try{report.failureState=await page.evaluate(()=>{
    const p=window.FaithPlayer;
    return {url:location.href,player:p?{open:p.npOpen,engine:p.engine,audioState:p.audioState(),current:{src:p.current?.src,cine:p.current?.cine,title:p.current?.title}}:null,
    videos:[...document.querySelectorAll('video.np-cine')].map(v=>({src:v.currentSrc||v.src,time:v.currentTime,readyState:v.readyState,paused:v.paused,error:v.error?.code})),
    buttons:[...document.querySelectorAll('[data-play-src][data-play-sub]')].slice(0,30).map(b=>({sub:b.getAttribute('data-play-sub'),src:b.getAttribute('data-play-src'),cine:b.getAttribute('data-play-cine'),visible:b.getClientRects().length>0}))};
  });}catch(_){}
 }
 try{if(!report.ok)await page.screenshot({path:dirname+'/faith-'+artist.slug+'-'+kind+'.png'});}catch(_){}
 out.push(report);console.log(JSON.stringify(report));await page.close();
}

// Public homepage/Hubs acceptance: actual decoding and elapsed playback,
// not a source-string or poster-only assertion. No music generation.
async function inspectDoors(browser,mobile){
 const kind=mobile?'mobile':'desktop';
 const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1365,height:900},isMobile:mobile,hasTouch:mobile,reducedMotion:'no-preference'});
 const specs=[
  {label:'Faith Records home',url:'https://www.163faith.com/',card:'.heritage-door:has(a[href="#/records"])',video:'video.heritage-video',href:'#/records',src:'/assets/cine/silent-v1/faith-records-home.mp4'},
  {label:'Faith Ministry home',url:'https://www.163faith.com/',card:'.heritage-door:has(a[href="#/ministry"])',video:'video.heritage-video',href:'#/ministry',src:'/assets/cine/silent-v1/faith-ministry-home.mp4'},
  {label:'Kairo Music home',url:'https://kairobot.ai/',card:'[data-hero-card="music"]',video:'video',href:'/music',src:'/hub-art/music/kairo-music-hero-photoreal-v2.mp4?v=20270102-hubs-cinema'},
  {label:'Kairo Search home',url:'https://kairobot.ai/',card:'[data-hero-card="search"]',video:'video',href:'/hubs',src:'/kairo-records/films/silent-v1/home-search.mp4'},
  {label:'Kairo Music Hubs',url:'https://kairobot.ai/hubs',card:'[data-hero-card="hubs-music"]',video:'video',href:'/music',src:'/hub-art/music/kairo-music-hero-photoreal-v2.mp4?v=20270102-hubs-cinema'}
 ];
 for(const spec of specs){
  const report={label:spec.label+' '+kind,expected:spec.src,ok:false};
  try{
   await page.goto(spec.url,{waitUntil:'domcontentloaded',timeout:45000});
   const card=page.locator(spec.card);
   await card.waitFor({state:'visible',timeout:25000});
   await card.scrollIntoViewIfNeeded();
   const video=card.locator(spec.video);
   await video.waitFor({state:'attached',timeout:25000});
   await page.waitForFunction(({card,video,src})=>{
    const v=document.querySelector(card)?.querySelector(video);
    return !!v&&new URL(v.currentSrc||v.src,location.href).pathname+new URL(v.currentSrc||v.src,location.href).search===src&&v.readyState>=2&&!v.paused&&v.currentTime>.3;
   },spec,{timeout:25000});
   report.proof=await video.evaluate(async v=>{
    const before=v.currentTime;
    const original={muted:v.muted,defaultMuted:v.defaultMuted,volume:v.volume,duration:v.duration,src:v.currentSrc};
    v.muted=false;v.volume=.5;v.dispatchEvent(new Event('volumechange'));
    await new Promise(r=>setTimeout(r,800));
    return {before,after:v.currentTime,original,locked:{muted:v.muted,defaultMuted:v.defaultMuted,volume:v.volume}};
   });
   const p=report.proof;
   const href=await card.evaluate(e=>(e.matches('a')?e:e.querySelector('a'))?.getAttribute('href'));
   report.href=href;
   if(!p.original.muted||!p.original.defaultMuted||p.original.volume!==0||!p.locked.muted||!p.locked.defaultMuted||p.locked.volume!==0||p.after<=p.before||Math.abs(p.original.duration-25)>.3||href!==spec.href)throw Error('Door source, mute, duration, motion or navigation failed: '+JSON.stringify(report));
   report.ok=true;
  }catch(e){report.error=String(e.stack||e).slice(0,1200);}
  out.push(report);console.log(JSON.stringify(report));
 }
 await page.close();
}

(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 const faith=await browser.newPage({viewport:{width:1365,height:900}});
 await inspect(faith,'Faith','https://www.163faith.com/#/records/after-the-battle','[data-play-src]','/assets/cine/silent-v1/gideon-vale.mp4');
 await faith.close();
 // All eighteen principals, both viewports. Keep browser resource load bounded.
 const cases=faithManifest.artists.flatMap(a=>[false,true].map(m=>[a,m]));
 for(let i=0;i<cases.length;i+=3)await Promise.all(cases.slice(i,i+3).map(([a,m])=>inspectFaithArtist(browser,a,m)));
 const kairo=await browser.newPage({viewport:{width:1365,height:900}});
 await inspect(kairo,'Kairo','https://kairobot.ai/records/album/heartstrings','button.kr-album-play','kaven-voss');
 await kairo.close();
 await inspectDoors(browser,false);
 await inspectDoors(browser,true);
 await browser.close();
 fs.writeFileSync(dirname+'/report.json',JSON.stringify({at:new Date().toISOString(),results:out},null,2));
 if(out.some(x=>!x.ok))process.exitCode=1;
})().catch(err=>{console.error(err);process.exitCode=1;});
