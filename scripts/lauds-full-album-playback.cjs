'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const lauds=[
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
const albums=[{name:'Aurora Gold',artist:'aurora-gold',title:'Lauds',album:'lauds',expected:lauds},{name:'Grady Holcomb',artist:'grady-holcomb',title:'Thy Strength Shall Be',album:'grady-holcomb-debut-album',expected:["https://storage.googleapis.com/faith-films/assets/audio/wave-d/as-thy-days-163FR-215.mp3","https://storage.googleapis.com/faith-films/assets/audio/grady-t02-thy-shoes-shall-be-iron-and-brass-163FR-2200.mp3","https://storage.googleapis.com/faith-films/assets/audio/grady-t03-there-is-none-like-unto-the-god-of-jeshurun-163FR-2201.mp3","https://storage.googleapis.com/faith-films/assets/audio/grady-t04-who-rideth-upon-the-heaven-163FR-2202.mp3","https://storage.googleapis.com/faith-films/assets/audio/grady-t05-the-eternal-god-is-thy-refuge-163FR-2203.mp3","https://storage.googleapis.com/faith-films/assets/audio/grady-t06-underneath-are-the-everlasting-arms-163FR-2204.mp3","https://storage.googleapis.com/faith-films/assets/audio/grady-t07-he-shall-thrust-out-the-enemy-163FR-2205.mp3","https://storage.googleapis.com/faith-films/assets/audio/grady-t08-israel-then-shall-dwell-in-safety-alone-163FR-2206.mp3","https://storage.googleapis.com/faith-films/assets/audio/grady-t09-the-fountain-of-jacob-163FR-2207.mp3","https://storage.googleapis.com/faith-films/assets/audio/grady-t10-happy-art-thou-o-israel-163FR-2208.mp3","https://storage.googleapis.com/faith-films/assets/audio/grady-t11-the-beloved-of-the-lord-163FR-2209.mp3","https://storage.googleapis.com/faith-films/assets/audio/grady-t12-dip-his-foot-in-oil-163FR-2210.mp3","https://storage.googleapis.com/faith-films/assets/audio/grady-t13-to-the-ends-of-the-earth-163FR-2211.mp3","https://storage.googleapis.com/faith-films/assets/audio/grady-t14-in-thy-hand-163FR-2212.mp3","https://storage.googleapis.com/faith-films/assets/audio/grady-t15-he-was-king-in-jeshurun-163FR-2213.mp3"]}];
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
    window.__laudsNaturalEnd=false;
    a.addEventListener('ended',()=>{window.__laudsNaturalEnd=true;},{once:true});
    a.currentTime=a.duration-0.7;
   },src);
   await page.waitForFunction(()=>window.__laudsNaturalEnd===true,null,{timeout:20000});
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
 fs.writeFileSync('lauds-playback-evidence.json',JSON.stringify(results,null,2));
 if(results.some(x=>x.results.some(r=>!r.ok)))process.exitCode=1;
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
