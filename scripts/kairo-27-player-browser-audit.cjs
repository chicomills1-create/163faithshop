'use strict';
const { chromium }=require('playwright'),fs=require('fs');
const corpus=JSON.parse(fs.readFileSync('qa/kairo-27-player-browser-inputs.json','utf8'));
if(corpus.artists.length!==27||new Set(corpus.artists.map(a=>a.artistSlug)).size!==27)throw Error('Unexpected album artist count');
const outputDir='qa-kairo-browser-evidence';fs.mkdirSync(outputDir,{recursive:true});
const results=[];
const html=x=>String(x||'').slice(0,300);
async function testArtist(browser,artist){
 const page=await browser.newPage({viewport:{width:1280,height:820},reducedMotion:'no-preference'});
 page.setDefaultTimeout(15000);
 const url='https://kairobot.ai/records/album/'+artist.albumSlug;
 const result={artist:artist.artistSlug,album:artist.albumSlug,expectedVideoUrl:artist.filmUrl,firstTrack:artist.firstTrack,ok:false};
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
  const open=page.locator('button[aria-label^="Open the full player"]').first();
  if(await open.count())await open.click({timeout:12000});
  await page.waitForTimeout(1900);
  const movies=await page.evaluate(()=>Array.from(document.querySelectorAll('video')).map(v=>({
     url:v.currentSrc||v.src,muted:v.muted,defaultMuted:v.defaultMuted,volume:v.volume,
     currentTime:v.currentTime,readyState:v.readyState,paused:v.paused,videoWidth:v.videoWidth
  })));
  result.button=btnText;
  result.videos=movies;
  result.musicResponses=audio;
  const playableVideo=movies.find(v=>v.url.endsWith('.mp4')&&v.readyState>=2&&v.videoWidth>0);
  if(!playableVideo)throw Error('Artist cinematic not decoded in music player');
  if(!playableVideo.muted||playableVideo.volume!==0)throw Error('Artist cinematic is NOT hard muted');
  result.video=playableVideo;
  if(!audio.some(x=>x.status===200||x.status===206))throw Error('Master song audio did not return HTTP 200/206');
  if(!playableVideo.paused&&playableVideo.currentTime>0.1)result.filmActuallyMovingTime=true;
  else throw Error('Film decoded but did not advance while master song playing');
  result.ok=true;
 }catch(err){result.error=html(err.stack||err.message);}
 if(!result.ok){try{await page.screenshot({path:outputDir+'/'+artist.artistSlug+'.png'});}catch(_){}}
 results.push(result);
 console.log(JSON.stringify({artist:result.artist,album:result.album,ok:result.ok,reason:result.error,music:result.musicResponses?.filter(x=>x.status>=200&&x.status<300).length,videoTime:result.video?.currentTime}));
 await page.close();
}
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 for(const a of corpus.artists)await testArtist(browser,a);
 await browser.close();
 const success=results.filter(x=>x.ok).length;
 fs.writeFileSync(outputDir+'/report.json',JSON.stringify({at:new Date().toISOString(),tested:results.length,passed:success,failed:results.length-success,warning:'Browser verifies real audio bytes, video decoding/advancement and mute, not actual singing/gesture realism; six-frame review separate.',results},null,2));
 console.log('Kairo music player browser audit '+success+'/27 passed');
 if(success!==27)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
