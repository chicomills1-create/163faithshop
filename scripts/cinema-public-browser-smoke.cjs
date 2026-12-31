'use strict';
const {chromium}=require('playwright');
const fs=require('fs');
fs.mkdirSync('cinema-public-browser-evidence',{recursive:true});
const results=[];
const targets=[
 {site:'Faith',url:'https://www.163faith.com/#/home',card:'.heritage-pair .heritage-door',video:'video.heritage-video',hrefs:['#/records','#/ministry'],films:["https://cdn.openart.ai/openart-ai/production/2026-12/create-video/yc3HEmVGugfM2cdPDGb0/e42596b576d4212128893d6b54a4ebe3-7e6c9065-a7b4-43ca-b26c-60ceaa177270_c2pa_1798693973771_db8e1db5.mp4","https://cdn.openart.ai/openart-ai/production/2026-12/create-video/yc3HEmVGugfM2cdPDGb0/60543a79ff1fa5e22b9f1251e337c265-42a9151f-18af-4daa-9c74-9abcbac8a1b9_c2pa_1798694033056_4467d9cd.mp4"]},
 {site:'Kairo',url:'https://kairobot.ai/',card:'a[data-hero-card]',video:'video',hrefs:['/music','/hubs'],films:["https://cdn.openart.ai/openart-ai/production/2026-12/create-video/yc3HEmVGugfM2cdPDGb0/a9a476cc6977a3fe696f56be840d3153-6bbbb4d8-2214-4bbe-a213-d8bce09d1b8f_c2pa_1798693917677_e0444a23.mp4","https://cdn.openart.ai/openart-ai/production/2026-12/create-video/yc3HEmVGugfM2cdPDGb0/8ba4ddbbfd83def798539300e144cfcf-3c6aedce-29db-449a-8cfe-779a90148251_c2pa_1798693901077_42df0357.mp4"]}
];
function record(obj){results.push(obj);console.log(JSON.stringify(obj));}
async function checkVideo(page,card,site,label,index){
 const video=card.locator(site.video).first();
 await video.waitFor({state:'attached',timeout:45000});
 await page.waitForFunction((el)=>{const v=el.querySelector('video');return !!v&&v.readyState>=2&&!v.paused&&v.currentTime>0.35;},await card.elementHandle(),{timeout:25000});
 const val=await video.evaluate(v=>({src:v.currentSrc||v.src,readyState:v.readyState,currentTime:v.currentTime,duration:v.duration,muted:v.muted,defaultMuted:v.defaultMuted,volume:v.volume,paused:v.paused,videoWidth:v.videoWidth,videoHeight:v.videoHeight}));
 if(!val.muted||val.volume!==0||!(val.currentTime>0.35)||val.paused||!val.defaultMuted||val.src!==site.films[index]||Math.abs(val.duration-25)>0.2)throw Error(label+' invalid playback: '+JSON.stringify(val));
 await video.evaluate(v=>{v.muted=false;v.volume=0.75;v.dispatchEvent(new Event('volumechange'));});
 await page.waitForTimeout(300);
 const locked=await video.evaluate(v=>({muted:v.muted,volume:v.volume,defaultMuted:v.defaultMuted}));
 if(!locked.muted||!locked.defaultMuted||locked.volume!==0)throw Error(label+' mute unlock vulnerability: '+JSON.stringify(locked));
 return {...val,locked};
}
async function checkPage(browser,site,viewport,mobile){
 const kind=mobile?'mobile':'desktop';
 const page=await browser.newPage({viewport,deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,reducedMotion:'no-preference'});
 const r={site:site.site,kind,ok:false,visits:[],videoProof:[]};
 try{
  await page.goto(site.url,{waitUntil:'domcontentloaded',timeout:65000});
  await page.waitForSelector(site.card,{timeout:45000});
  const cards=page.locator(site.card);
  const count=await cards.count();
  if(count!==2)throw Error('Expected exactly 2 homepage cinematic door cards, got '+count);
  for(let i=0;i<2;i++){
   const card=cards.nth(i),href=await card.getAttribute('href')||await card.locator('a').first().getAttribute('href');
   if(href!==site.hrefs[i])throw Error('Door '+i+' wrong destination '+href+' expected '+site.hrefs[i]);
   r.visits.push({index:i,href});
  }
  const positions=[0,1]; // both doors in both viewports; no desktop sampling exception
  for(const index of positions){
   const card=cards.nth(index);
   await card.scrollIntoViewIfNeeded();
   await page.waitForTimeout(600);
   const label=site.site+' '+kind+' door '+index;
   try{const result=await checkVideo(page,card,site,label,index);r.videoProof.push({index,passed:true,...result});}
   catch(error){r.videoProof.push({index,passed:false,error:String(error.message).slice(0,300)});throw error;}
  }
  if(site.site==='Faith'){
   const j=await page.evaluate(async()=>{
    const resp=await fetch('/assets/data/label-artists.json',{cache:'no-store'});
    if(!resp.ok)throw Error('Faith public artist registry HTTP '+resp.status);
    const data=await resp.json();
    return data.artists.filter(x=>x.cine&&x.cine.includes('cdn.openart.ai')).map(x=>x.slug);
   });
   const necessary=['gideon-vale','jubal-banks','levi-hart','micah-sterling','alondra-solana','june-abernathy','miriam-shiloh','titus-oyelaran','emmanuel-darko','rebekah-acheampong','thaddeus-onyema','zipporah-nwankwo','bartholomew-quarshie','the-adebayo-family','malachi','amara-grace','silas-reed','vesper-gold'];
   const missing=necessary.filter(x=>!j.includes(x));
   if(missing.length)throw Error('Faith public registry missing new film URLs for: '+missing.join(','));
   r.artistRegistryUpgrades=18;
  }
  r.ok=true;
 }catch(e){r.error=String(e.stack||e.message||e).slice(0,1000);}
 try{await page.screenshot({path:'cinema-public-browser-evidence/'+site.site.toLowerCase()+'-'+kind+'.png',fullPage:false});}catch(e){}
 record(r);
 await page.close();
}
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 for(const target of targets){
  await checkPage(browser,target,{width:1440,height:960},false);
  await checkPage(browser,target,{width:390,height:844},true);
 }
 await browser.close();
 fs.writeFileSync('cinema-public-browser-evidence/report.json',JSON.stringify({date:new Date().toISOString(),results},null,2));
 if(results.some(x=>!x.ok))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
