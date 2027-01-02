'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const expected=[
  "https://storage.googleapis.com/faith-films/assets/audio/aurora-t01-the-day-is-thine-163FR-4320.mp3",
  "https://storage.googleapis.com/faith-films/assets/audio/aurora-t02-commanded-the-morning-163FR-4321.mp3",
  "https://storage.googleapis.com/faith-films/assets/audio/aurora-t03-the-day-is-at-hand-163FR-4322.mp3",
  "https://storage.googleapis.com/faith-films/assets/audio/aurora-t04-every-day-will-i-bless-thee-163FR-4323.mp3",
  "https://storage.googleapis.com/faith-films/assets/audio/aurora-t05-his-mighty-acts-163FR-4324.mp3",
  "https://storage.googleapis.com/faith-films/assets/audio/aurora-t06-goeth-forth-in-his-might-163FR-4325.mp3",
  "https://storage.googleapis.com/faith-films/assets/audio/aurora-t07-were-lightened-163FR-4326.mp3",
  "https://storage.googleapis.com/faith-films/assets/audio/aurora-t08-light-is-sown-163FR-4327.mp3",
  "https://storage.googleapis.com/faith-films/assets/audio/aurora-t09-hath-shewed-us-light-163FR-4328.mp3",
  "https://storage.googleapis.com/faith-films/assets/audio/aurora-t10-clearer-than-the-noonday-163FR-4329.mp3",
  "https://storage.googleapis.com/faith-films/assets/audio/aurora-t11-east-from-the-west-163FR-4330.mp3",
  "https://storage.googleapis.com/faith-films/assets/audio/aurora-t12-as-the-noonday-163FR-4331.mp3",
  "https://storage.googleapis.com/faith-films/assets/audio/aurora-t13-make-thy-face-to-shine-163FR-4332.mp3",
  "https://storage.googleapis.com/faith-films/assets/audio/aurora-t14-his-face-shine-upon-thee-163FR-4333.mp3",
  "https://storage.googleapis.com/faith-films/assets/audio/aurora-t15-bright-and-morning-star-163FR-4334.mp3"
];
const root='https://www.163faith.com/';
const findAudio=src=>{
 const p=window.FaithPlayer;
 const candidates=[...document.querySelectorAll('audio'),...Object.values(p||{}).filter(v=>v instanceof HTMLAudioElement)];
 return candidates.find(a=>(a.currentSrc||a.src)===src);
};
async function run(browser,mobile){
 const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1365,height:900},isMobile:mobile,hasTouch:mobile});
 const results=[];
 try{
  await page.goto(root+'#/records/aurora-gold',{waitUntil:'domcontentloaded',timeout:45000});
  await page.waitForFunction(()=>document.body.innerText.includes('Aurora Gold')&&document.body.innerText.toLowerCase().includes('lauds'),null,{timeout:30000});
  results.push({case:'artist route contains Lauds',ok:true});
 }catch(e){results.push({case:'artist route contains Lauds',ok:false,error:String(e)});}
 for(let i=0;i<expected.length;i++){
  const src=expected[i],r={track:i+1,src,ok:false};
  try{
   await page.goto(root+'#/records/lauds',{waitUntil:'domcontentloaded',timeout:45000});
   const row=page.locator('[data-row-src="'+src+'"][data-row-sub="Aurora Gold"]').first();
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
    window.__laudsNaturalEnd=false;
    a.addEventListener('ended',()=>{window.__laudsNaturalEnd=true;},{once:true});
    a.currentTime=a.duration-0.7;
   },src);
   await page.waitForFunction(()=>window.__laudsNaturalEnd===true,null,{timeout:20000});
   r.ended=true;
   r.afterEnd=await page.evaluate(()=>window.FaithPlayer?.current?.src||null);
   if(r.afterEnd!==src&&r.afterEnd!==null)assert.equal(r.afterEnd,expected[i+1]??expected[0],'advancement must preserve album ordering');
   r.ok=true;
  }catch(e){r.error=String(e.stack||e).slice(0,1000);}
  results.push(r);console.log(JSON.stringify({mobile,...r}));
 }
 await page.close();return {mobile,results};
}
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 try{const results=await Promise.all([run(browser,false),run(browser,true)]);
 fs.writeFileSync('lauds-playback-evidence.json',JSON.stringify(results,null,2));
 if(results.some(x=>x.results.some(r=>!r.ok)))process.exitCode=1;
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
