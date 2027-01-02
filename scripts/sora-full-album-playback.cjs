'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const albums=[
  {
    "name": "Sora Kim",
    "artist": "sora-kim",
    "title": "Shine as the Stars",
    "album": "shine-as-the-stars",
    "expected": [
      "https://storage.googleapis.com/faith-films/assets/audio/sora-t01-shine-as-the-stars-163FR-238.mp3",
      "https://storage.googleapis.com/faith-films/assets/audio/sora-t02-light-of-the-world-163FR-5040.mp3",
      "https://storage.googleapis.com/faith-films/assets/audio/sora-t03-shine-as-lights-163FR-5041.mp3",
      "https://storage.googleapis.com/faith-films/assets/audio/sora-t04-he-made-the-stars-also-163FR-5042.mp3",
      "https://storage.googleapis.com/faith-films/assets/audio/sora-t05-the-morning-stars-sang-163FR-5043.mp3",
      "https://storage.googleapis.com/faith-films/assets/audio/sora-t06-he-telleth-the-number-163FR-5044.mp3",
      "https://storage.googleapis.com/faith-films/assets/audio/sora-t07-a-star-out-of-jacob-163FR-5045.mp3",
      "https://storage.googleapis.com/faith-films/assets/audio/sora-t08-seen-his-star-163FR-5046.mp3",
      "https://storage.googleapis.com/faith-films/assets/audio/sora-t09-the-day-star-arise-163FR-5047.mp3",
      "https://storage.googleapis.com/faith-films/assets/audio/sora-t10-the-heavens-declare-163FR-5048.mp3",
      "https://storage.googleapis.com/faith-films/assets/audio/sora-t11-seven-stars-and-orion-163FR-5049.mp3",
      "https://storage.googleapis.com/faith-films/assets/audio/sora-t12-bringeth-out-their-host-163FR-5050.mp3",
      "https://storage.googleapis.com/faith-films/assets/audio/sora-t13-shine-forth-as-the-sun-163FR-5051.mp3",
      "https://storage.googleapis.com/faith-films/assets/audio/sora-t14-moon-and-stars-to-rule-163FR-5052.mp3",
      "https://storage.googleapis.com/faith-films/assets/audio/sora-t15-in-thy-light-163FR-5053.mp3"
    ]
  }
];
const root='https://www.163faith.com/';
const findAudio=src=>{
 const p=window.FaithPlayer;
 const candidates=[...document.querySelectorAll('audio'),...Object.values(p||{}).filter(v=>v instanceof HTMLAudioElement)];
 return candidates.find(a=>(a.currentSrc||a.src)===src);
};
async function run(browser,mobile,spec){
 const {expected,name,artist,title,album}=spec;
 const newPage=()=>browser.newPage({viewport:mobile?{width:390,height:844}:{width:1365,height:900},isMobile:mobile,hasTouch:mobile});
 const artistPage=await newPage();
 const results=[];
 try{
  await artistPage.goto(root+'#/records/'+artist,{waitUntil:'domcontentloaded',timeout:45000});
  await artistPage.waitForFunction(({name,title})=>document.body.innerText.includes(name)&&document.body.innerText.toLowerCase().includes(title.toLowerCase()),{name,title},{timeout:30000});
  results.push({case:'artist route contains '+title,ok:true});
 }catch(e){results.push({case:'artist route contains '+title,ok:false,error:String(e)});}finally{await artistPage.close();}
 for(let i=0;i<expected.length;i++){
  const src=expected[i],r={track:i+1,src,ok:false};
  // Each independent row click starts in a fresh browser context: the prior full-screen player must not cover the next row.
  const page=await newPage();
  try{
   await page.goto(root+'#/records/'+album,{waitUntil:'domcontentloaded',timeout:45000});
   const row=page.locator('[data-row-src="'+src+'"][data-row-sub="'+name+'"]').first();
   await row.waitFor({state:'visible',timeout:25000});
   await row.click({timeout:15000});
   await page.waitForFunction(src=>{
    const p=window.FaithPlayer;
    const a=[...document.querySelectorAll('audio'),...Object.values(p||{}).filter(v=>v instanceof HTMLAudioElement)].find(a=>(a.currentSrc||a.src)===src);
    return p?.current?.src===src&&p.npOpen&&p.engine==='audio'&&a&&!a.paused&&a.readyState>=2&&a.currentTime>0.25;
   },src,{timeout:30000});
   r.proof=await page.evaluate(({src,fn})=>{
    const p=window.FaithPlayer;
    const a=[...document.querySelectorAll('audio'),...Object.values(p||{}).filter(v=>v instanceof HTMLAudioElement)].find(a=>(a.currentSrc||a.src)===src);
    const v=document.querySelector('video.np-cine');
    return {title:p.current.title,src:a.currentSrc,duration:a.duration,elapsed:a.currentTime,film:v?{src:v.currentSrc||v.src,muted:v.muted,loop:v.loop,duration:v.duration}:null};
   },{src});
   assert(Number.isFinite(r.proof.duration)&&r.proof.duration>10,'finite recording duration');
   await page.evaluate(src=>{
    const p=window.FaithPlayer;
    const a=[...document.querySelectorAll('audio'),...Object.values(p||{}).filter(v=>v instanceof HTMLAudioElement)].find(a=>(a.currentSrc||a.src)===src);
    a.currentTime=a.duration/2;
   },src);
   await page.waitForFunction(src=>{
    const p=window.FaithPlayer;
    const a=[...document.querySelectorAll('audio'),...Object.values(p||{}).filter(v=>v instanceof HTMLAudioElement)].find(a=>(a.currentSrc||a.src)===src);
    return a&&!a.seeking&&!a.paused&&a.currentTime>=a.duration/2-1;
   },src,{timeout:15000});
   r.seek=true;
   // Listen for the browser's real ended event, not a synthetic dispatch.
   await page.evaluate(src=>{
    const p=window.FaithPlayer;
    const a=[...document.querySelectorAll('audio'),...Object.values(p||{}).filter(v=>v instanceof HTMLAudioElement)].find(a=>(a.currentSrc||a.src)===src);
    window.__soraNaturalEnd=false;
    a.addEventListener('ended',()=>{window.__soraNaturalEnd=true;},{once:true});
    a.currentTime=a.duration-0.7;
   },src);
   await page.waitForFunction(()=>window.__soraNaturalEnd===true,null,{timeout:20000});
   r.ended=true;
   if(i+1<expected.length)await page.waitForFunction(next=>window.FaithPlayer?.current?.src===next,expected[i+1],{timeout:15000});
   r.afterEnd=await page.evaluate(()=>window.FaithPlayer?.current?.src||null);
   if(i+1<expected.length)assert.equal(r.afterEnd,expected[i+1],'advancement must preserve album ordering');
   else assert([src,null,expected[0]].includes(r.afterEnd),'final track must not advance outside album');
   r.ok=true;
  }catch(e){r.error=String(e.stack||e).slice(0,1800);}finally{await page.close();}
  results.push(r);console.log(JSON.stringify({album,mobile,...r}));
 }
 return {album,mobile,results};
}
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 try{const results=[];for(const spec of albums)results.push(...await Promise.all([run(browser,false,spec),run(browser,true,spec)]));
 fs.writeFileSync('sora-playback-evidence.json',JSON.stringify(results,null,2));
 if(results.some(x=>x.results.some(r=>!r.ok)))process.exitCode=1;
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
