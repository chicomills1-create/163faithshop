'use strict';
const {chromium}=require('playwright');
const fs=require('fs');
fs.mkdirSync('cinema-public-browser-evidence',{recursive:true});
const results=[];
const targets=[
 {site:'Faith',url:'https://www.163faith.com/#/home',card:'.heritage-pair .heritage-door',video:'video.heritage-video',hrefs:['#/records','#/ministry'],films:["/assets/cine/silent-v1/faith-records-home.mp4","/assets/cine/silent-v1/faith-ministry-home.mp4"]},
 {site:'Kairo',url:'https://kairobot.ai/',card:'a[data-hero-card]',video:'video',hrefs:['/music','/hubs'],films:["/hub-art/music/kairo-music-hero-photoreal-v2.mp4","/kairo-records/films/silent-v1/home-search.mp4"]}
];
function record(obj){results.push(obj);console.log(JSON.stringify(obj));}
async function checkVideo(page,card,site,label,index){
 const video=card.locator(site.video).first();
 await video.waitFor({state:'attached',timeout:45000});
 await page.waitForFunction((el)=>{const v=el.querySelector('video');return !!v&&v.readyState>=2&&!v.paused&&v.currentTime>0.35;},await card.elementHandle(),{timeout:25000});
 const val=await video.evaluate(v=>({src:v.currentSrc||v.src,readyState:v.readyState,currentTime:v.currentTime,duration:v.duration,muted:v.muted,defaultMuted:v.defaultMuted,volume:v.volume,paused:v.paused,videoWidth:v.videoWidth,videoHeight:v.videoHeight}));
 if(!val.muted||val.volume!==0||!(val.currentTime>0.35)||val.paused||!val.defaultMuted||val.src!==new URL(site.films[index],site.url).href||Math.abs(val.duration-25)>0.2)throw Error(label+' invalid playback: '+JSON.stringify(val));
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
    return Object.fromEntries(data.artists.map(x=>[x.slug,x.cine]));
   });
   const necessary=['gideon-vale','jubal-banks','levi-hart','micah-sterling','alondra-solana','june-abernathy','miriam-shiloh','titus-oyelaran','emmanuel-darko','rebekah-acheampong','thaddeus-onyema','zipporah-nwankwo','bartholomew-quarshie','the-adebayo-family','malachi','amara-grace','silas-reed','vesper-gold'];
   const expected={"gideon-vale":"/assets/cine/silent-v1/gideon-vale.mp4","jubal-banks":"/assets/cine/silent-v1/jubal-banks.mp4","levi-hart":"/assets/cine/silent-v1/levi-hart.mp4","micah-sterling":"/assets/cine/silent-v1/micah-sterling.mp4","alondra-solana":"/assets/cine/silent-v1/alondra-solana.mp4","june-abernathy":"/assets/cine/silent-v1/june-abernathy.mp4","miriam-shiloh":"/assets/cine/silent-v1/miriam-shiloh.mp4","titus-oyelaran":"/assets/cine/silent-v1/titus-oyelaran.mp4","emmanuel-darko":"/assets/cine/silent-v1/emmanuel-darko.mp4","rebekah-acheampong":"/assets/cine/silent-v1/rebekah-acheampong.mp4","thaddeus-onyema":"/assets/cine/silent-v1/thaddeus-onyema.mp4","zipporah-nwankwo":"/assets/cine/silent-v1/zipporah-nwankwo.mp4","bartholomew-quarshie":"/assets/cine/silent-v1/bartholomew-quarshie.mp4","the-adebayo-family":"/assets/cine/silent-v1/the-adebayo-family.mp4","malachi":"/assets/cine/silent-v1/malachi.mp4","amara-grace":"/assets/cine/silent-v1/amara-grace.mp4","silas-reed":"/assets/cine/silent-v1/silas-reed.mp4","vesper-gold":"/assets/cine/silent-v1/vesper-gold.mp4"};
   const missing=necessary.filter(x=>j[x]!==expected[x]);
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
