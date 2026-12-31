'use strict';
const { chromium }=require('playwright'),fs=require('fs');
const corpus=JSON.parse(fs.readFileSync('qa/kairo-27-player-browser-inputs.json','utf8'));
if(corpus.artists.length!==27||new Set(corpus.artists.map(a=>a.artistSlug)).size!==27)throw Error('Unexpected album artist count');
const outputDir='qa-kairo-browser-evidence';fs.mkdirSync(outputDir,{recursive:true});
const results=[];
const html=x=>String(x||'').slice(0,300);
async function testArtist(browser,artist,mobile){
 const kind=mobile?'mobile':'desktop';
 const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1280,height:820},isMobile:mobile,hasTouch:mobile,reducedMotion:'no-preference'});
 page.setDefaultTimeout(15000);
 const url='https://kairobot.ai/records/album/'+artist.albumSlug;
 const result={artist:artist.artistSlug,album:artist.albumSlug,kind,expectedVideoUrl:artist.filmUrl,firstTrack:artist.firstTrack,ok:false};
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
  const sheet=page.locator('[role="dialog"][aria-modal="true"]').filter({has:page.getByRole('button',{name:/^Back to /})});
  await sheet.waitFor({state:'visible',timeout:15000});
  const expected=new URL(artist.filmUrl,url).href;
  // These three first tracks carry the explicitly registered official
  // premiere. Require the real full sheet on first click (above), and
  // separately verify that the non-premiere track gets the silent artist film.
  const premiereSlugs=['malik-cole','playboy-gangsta','silk-villain'];
  if(premiereSlugs.includes(artist.artistSlug)){
    const premiere=new URL('/kairo-records/videos/'+artist.artistSlug+'-premiere.mp4',url).href;
    await page.waitForFunction(src=>[...document.querySelectorAll('[role="dialog"][aria-modal="true"] video')].some(v=>(v.currentSrc||v.src)===src&&v.readyState>=2&&v.currentTime>0.35),premiere,{timeout:25000});
    result.firstClickPremiere=premiere;
    await sheet.getByRole('button',{name:/^Back to /}).click();
    await sheet.waitFor({state:'hidden'});
    const rows=page.locator('button.kr-album-row-main');
    if(await rows.count()<2)throw Error('No second playable album row to verify artist cinematic');
    result.ambientTrack=await rows.nth(1).getAttribute('aria-label');
    await rows.nth(1).click();
    await sheet.waitFor({state:'visible',timeout:15000});
  }
  const accepted=[expected];
  // The registry deliberately resolves the full feature before its loop.
  if(artist.artistSlug==='muddy-boots')accepted.unshift('https://storage.googleapis.com/kairo-films/muddy-boots-still-got-dirt-full-film.mp4');
  await page.waitForFunction(urls=>Array.from(document.querySelectorAll('[role="dialog"][aria-modal="true"] video')).some(v=>urls.includes(v.currentSrc||v.src)&&v.readyState>=2&&!v.paused&&v.currentTime>0.35&&v.getClientRects().length>0),accepted,{timeout:25000});
  const movies=await page.evaluate(()=>Array.from(document.querySelectorAll('[role="dialog"][aria-modal="true"] video')).map(v=>({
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
    const v=Array.from(document.querySelectorAll('[role="dialog"][aria-modal="true"] video')).find(v=>(v.currentSrc||v.src)===source&&!v.paused);
    if(!v)return null;
    const before=v.currentTime;
    v.muted=false; v.volume=0.75; v.dispatchEvent(new Event('volumechange'));
    await new Promise(resolve=>setTimeout(resolve,500));
    return {muted:v.muted,defaultMuted:v.defaultMuted,volume:v.volume,before,after:v.currentTime};
  },playableVideo.url);
  result.locked=locked;
  if(!locked||!locked.muted||!locked.defaultMuted||locked.volume!==0||locked.after<=locked.before)throw Error('Exact active artist film failed mute lock or time advancement: '+JSON.stringify(locked));
  if(!audio.some(x=>x.status===200||x.status===206))throw Error('Master song audio did not return HTTP 200/206');
  if(!playableVideo.paused&&playableVideo.currentTime>0.1)result.filmActuallyMovingTime=true;
  else throw Error('Film decoded but did not advance while master song playing');
  result.ok=true;
 }catch(err){result.error=html(err.stack||err.message);
  try{result.failureState=await page.evaluate(()=>({url:location.href,dialog:!!document.querySelector('[role="dialog"][aria-modal="true"]'),videos:[...document.querySelectorAll('video')].map(v=>({url:v.currentSrc||v.src,readyState:v.readyState,currentTime:v.currentTime,paused:v.paused,muted:v.muted,defaultMuted:v.defaultMuted,volume:v.volume,error:v.error?.code}))}));}catch(_){}
 }
 if(!result.ok){try{await page.screenshot({path:outputDir+'/'+artist.artistSlug+'-'+kind+'.png'});}catch(_){}}
 results.push(result);
 console.log(JSON.stringify({artist:result.artist,album:result.album,kind,ok:result.ok,reason:result.error,failureState:result.failureState,firstClickPremiere:result.firstClickPremiere,music:result.musicResponses?.filter(x=>x.status>=200&&x.status<300).length,videoTime:result.video?.currentTime}));
 await page.close();
}
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 for(const a of corpus.artists)for(const mobile of [false,true])await testArtist(browser,a,mobile);
 await browser.close();
 const success=results.filter(x=>x.ok).length;
 fs.writeFileSync(outputDir+'/report.json',JSON.stringify({at:new Date().toISOString(),tested:results.length,passed:success,failed:results.length-success,warning:'Browser verifies real audio bytes, video decoding/advancement and mute, not actual singing/gesture realism; six-frame review separate.',results},null,2));
 console.log('Kairo exact-source, first-click and hard-mute browser audit '+success+'/'+results.length+' passed');
 if(success!==54||results.length!==54)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
