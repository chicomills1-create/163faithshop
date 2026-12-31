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
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 const faith=await browser.newPage({viewport:{width:1365,height:900}});
 await inspect(faith,'Faith','https://www.163faith.com/#/records/after-the-battle','[data-play-src]','cdn.openart.ai');
 await faith.close();
 const kairo=await browser.newPage({viewport:{width:1365,height:900}});
 await inspect(kairo,'Kairo','https://kairobot.ai/records/album/heartstrings','button.kr-album-play','kaven-voss');
 await kairo.close();
 await browser.close();
 fs.writeFileSync(dirname+'/report.json',JSON.stringify({at:new Date().toISOString(),results:out},null,2));
 if(out.some(x=>!x.ok))process.exitCode=1;
})().catch(err=>{console.error(err);process.exitCode=1;});
