'use strict';
const {chromium}=require('playwright');
const fs=require('fs');
fs.mkdirSync('cinema-public-browser-evidence',{recursive:true});
const results=[];
const targets=[
 {site:'Faith',url:'https://www.163faith.com/#/home',card:'.heritage-pair .heritage-door',video:'video.heritage-video',hrefs:['#/records','#/ministry']},
 {site:'Kairo',url:'https://kairobot.ai/',card:'a[data-hero-card]',video:'video',hrefs:['/music','/hubs']}
];
function record(obj){results.push(obj);console.log(JSON.stringify(obj));}
async function checkVideo(card,site,label){
 const video=card.locator(site.video).first();
 await video.waitFor({state:'attached',timeout:45000});
 await card.page().waitForFunction((el)=>{const v=el.querySelector('video');return !!v&&v.readyState>=2&&!v.paused&&v.currentTime>0.35;},await card.elementHandle(),{timeout:25000});
 const val=await video.evaluate(v=>({src:v.currentSrc||v.src,readyState:v.readyState,currentTime:v.currentTime,duration:v.duration,muted:v.muted,defaultMuted:v.defaultMuted,volume:v.volume,paused:v.paused,videoWidth:v.videoWidth,videoHeight:v.videoHeight}));
 if(!val.muted||val.volume!==0||!(val.currentTime>0.35)||val.paused||!val.src.includes('cdn.openart.ai'))throw Error(label+' invalid playback: '+JSON.stringify(val));
 await video.evaluate(v=>{v.muted=false;v.volume=0.75;v.dispatchEvent(new Event('volumechange'));});
 await card.page().waitForTimeout(300);
 const locked=await video.evaluate(v=>({muted:v.muted,volume:v.volume,defaultMuted:v.defaultMuted}));
 if(!locked.muted||locked.volume!==0)throw Error(label+' mute unlock vulnerability: '+JSON.stringify(locked));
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
  const positions=mobile?[0,1]:[0];
  for(const index of positions){
   const card=cards.nth(index);
   await card.scrollIntoViewIfNeeded();
   await page.waitForTimeout(600);
   const label=site.site+' '+kind+' door '+index;
   try{const result=await checkVideo(card,site,label);r.videoProof.push({index,passed:true,...result});}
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
