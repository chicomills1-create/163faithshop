'use strict';
const { chromium }=require('playwright'),fs=require('fs');
const corpus=JSON.parse(fs.readFileSync('qa/kairo-27-player-browser-inputs.json','utf8'));
if(corpus.artists.length!==27||new Set(corpus.artists.map(a=>a.artistSlug)).size!==27)throw Error('Unexpected album artist count');
const outputDir='qa-kairo-browser-evidence';fs.mkdirSync(outputDir,{recursive:true});
const results=[];
const html=x=>String(x||'').slice(0,300);
const viewports=[{name:'desktop',width:1280,height:820},{name:'mobile',width:390,height:844}];
async function testArtist(browser,artist,viewport){
 const page=await browser.newPage({viewport:{width:viewport.width,height:viewport.height},isMobile:viewport.name==='mobile',hasTouch:viewport.name==='mobile',reducedMotion:'no-preference'});
 // The native engine constructs off-DOM Audio objects. Observe those too;
 // do not replace their media source or simulate play/seek/ended events.
 await page.addInitScript(()=>{
   const NativeAudio=window.Audio;
   const observed=[];
   window.__qaNativeAudioElements=observed;
   window.Audio=new Proxy(NativeAudio,{construct(target,args,newTarget){
     const element=Reflect.construct(target,args,newTarget);
     observed.push(element);
     return element;
   }});
 });
 page.setDefaultTimeout(15000);
 const url='https://kairobot.ai/records/album/'+artist.albumSlug;
 const result={artist:artist.artistSlug,album:artist.albumSlug,viewport:viewport.name,expectedVideoUrl:artist.filmUrl,firstTrack:artist.firstTrack,ok:false};
 const audio=[];
 page.on('response',res=>{
  const address=res.url();
  if(/\.(mp3|m4a|opus|ogg|wav)(?:[?#]|$)/i.test(address))audio.push({url:address,status:res.status(),type:res.headers()['content-type']||''});
 });
 try{
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:55000});
  const btn=page.locator('button.kr-album-play').first();
  await btn.waitFor({state:'visible',timeout:30000});
  const btnText=html(await btn.textContent());
  await btn.click({timeout:12000});
  // No rescue click: first album play must directly open the full player.
  // The served converged app-level player is a named modal, with a
  // context-aware "Back to <album>" button instead of the old Close player.
  // Require the actual Now playing sheet; do not accept a dock or rescue click.
  const sheet=page.getByRole('dialog',{name:/^Now playing(?: — |$)/});
  await sheet.waitFor({state:'visible',timeout:15000});
  await sheet.getByRole('button',{name:/^Back to .+/}).waitFor({state:'visible',timeout:5000});
  result.button=btnText;
  result.cinemaPassed=false;
  result.audioPassed=false;
  // Film failure must not suppress independent exact-source audio testing.
  try {
  const expected=new URL(artist.filmUrl,url).href;
  const accepted=[expected];
  // The registry deliberately resolves the full feature before its loop.
  if(artist.artistSlug==='muddy-boots')accepted.unshift('https://storage.googleapis.com/kairo-films/muddy-boots-still-got-dirt-full-film.mp4');
  await page.waitForFunction(urls=>Array.from(document.querySelectorAll('video')).some(v=>urls.includes(v.currentSrc||v.src)&&v.readyState>=2&&!v.paused&&v.currentTime>0.35&&v.getClientRects().length>0),accepted,{timeout:25000});
  const movies=await page.evaluate(()=>Array.from(document.querySelectorAll('video')).map(v=>({
     url:v.currentSrc||v.src,muted:v.muted,defaultMuted:v.defaultMuted,volume:v.volume,
     currentTime:v.currentTime,readyState:v.readyState,paused:v.paused,videoWidth:v.videoWidth
  })));
  result.button=btnText;
  result.videos=movies;
  result.musicResponses=audio;
  const playableVideo=movies.find(v=>accepted.includes(v.url)&&v.readyState>=2&&v.videoWidth>0&&!v.paused&&v.currentTime>0.35);
  if(!playableVideo)throw Error('Artist cinematic not decoded in music player');
  if(!playableVideo.muted||!playableVideo.defaultMuted||playableVideo.volume!==0)throw Error('Artist cinematic is NOT hard muted');
  result.video=playableVideo;
  // Attempt to unmute the exact active cinematic and prove its guard.
  const locked=await page.evaluate(async source=>{
    const v=Array.from(document.querySelectorAll('video')).find(v=>(v.currentSrc||v.src)===source&&!v.paused);
    if(!v)return null;
    const before=v.currentTime;
    v.muted=false; v.volume=0.75; v.dispatchEvent(new Event('volumechange'));
    await new Promise(resolve=>setTimeout(resolve,500));
    return {muted:v.muted,defaultMuted:v.defaultMuted,volume:v.volume,before,after:v.currentTime};
  },playableVideo.url);
  result.locked=locked;
  if(!locked||!locked.muted||!locked.defaultMuted||locked.volume!==0||locked.after<=locked.before)throw Error('Exact active artist film failed mute lock or time advancement: '+JSON.stringify(locked));
  result.filmActuallyMovingTime=true;
  result.cinemaPassed=true;
  } catch (err) { result.cinemaError=String(err.stack||err.message); }
  result.musicResponses=audio;
  const expectedAudio=new URL(artist.firstTrack,url).href;
  if(!audio.some(x=>x.url===expectedAudio&&(x.status===200||x.status===206)&&/^audio\//i.test(x.type)))throw Error('Exact master did not return HTTP 200/206 with audio MIME: '+expectedAudio);
  await page.waitForFunction(source=>[...(window.__qaNativeAudioElements||[]),...document.querySelectorAll('audio')].some(a=>(a.currentSrc||a.src)===source&&a.readyState>=2&&!a.paused&&a.currentTime>0.35&&Number.isFinite(a.duration)),expectedAudio,{timeout:25000});
  // Check actual time progression, not merely a successful media request.
  const transport=await page.evaluate(async source=>{
    const a=[...(window.__qaNativeAudioElements||[]),...document.querySelectorAll('audio')].find(x=>(x.currentSrc||x.src)===source&&!x.paused&&x.readyState>=2);
    if(!a)return {error:'Exact active native audio element missing'};
    const before=a.currentTime,duration=a.duration;
    await new Promise(r=>setTimeout(r,800));
    const after=a.currentTime;
    if(a.paused||after<=before+0.2||!(duration>5))return {error:'Native audio did not advance',before,after,duration};
    // Seek directly on the real media element; this is not a UI slider test.
    const target=duration*0.45;
    const seekResult=await new Promise(resolve=>{
      const timer=setTimeout(()=>resolve({error:'seeked event timed out'}),8000);
      a.addEventListener('seeked',()=>{clearTimeout(timer);resolve({actual:a.currentTime});},{once:true});
      a.currentTime=target;
    });
    if(seekResult.error||Math.abs(seekResult.actual-target)>2)return {error:'Native seek did not land',target,seekResult};
    const resumedAt=a.currentTime;
    await new Promise(r=>setTimeout(r,800));
    if(a.paused||a.currentTime<=resumedAt+0.2)return {error:'Audio did not continue after seek',target,resumedAt,afterSeek:a.currentTime};
    const afterSeek=a.currentTime;
    // Seek near the end, then let media finish naturally; never synthesize ended.
    const finish=await new Promise(resolve=>{
      const timer=setTimeout(()=>resolve({error:'Natural ended event timed out'}),15000);
      a.addEventListener('ended',()=>{clearTimeout(timer);resolve({event:'ended',source:a.currentSrc||a.src});},{once:true});
      a.currentTime=Math.max(0,duration-1.5);
    });
    if(finish.error)return {error:finish.error,before,after,duration,target,afterSeek};
    return {before,after,duration,target,actualSeek:seekResult.actual,afterSeek,finish};
  },expectedAudio);
  result.transport=transport;
  if(transport.error)throw Error('Exact master transport failed: '+JSON.stringify(transport));
  result.audioPassed=true;
  if(!result.cinemaPassed)throw Error('Audio transport passed, cinema failed: '+result.cinemaError);
  result.ok=true;
 }catch(err){result.error=html(err.stack||err.message);}
 if(!result.ok){try{await page.screenshot({path:outputDir+'/'+artist.artistSlug+'-'+viewport.name+'.png'});}catch(_){}}
 results.push(result);
 console.log(JSON.stringify({artist:result.artist,album:result.album,viewport:result.viewport,ok:result.ok,reason:result.error,audioPassed:result.audioPassed,cinemaPassed:result.cinemaPassed,cinemaError:result.cinemaError,music:result.musicResponses?.filter(x=>x.status>=200&&x.status<300).length,videoTime:result.video?.currentTime}));
 await page.close();
}
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 for(const viewport of viewports)for(const a of corpus.artists)await testArtist(browser,a,viewport);
 await browser.close();
 const success=results.filter(x=>x.ok).length;
 fs.writeFileSync(outputDir+'/report.json',JSON.stringify({at:new Date().toISOString(),tested:results.length,passed:success,failed:results.length-success,warning:'Browser checks exact native audio progress, programmatic seek and natural ended event plus video decoding/advancement and mute; not UI slider, queue advance, hardware audio or singing/gesture realism.',results},null,2));
 const expectedCount=corpus.artists.length*viewports.length;
 console.log('Kairo exact-source native transport and hard-mute browser audit '+success+'/'+expectedCount+' passed');
 if(success!==expectedCount)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
