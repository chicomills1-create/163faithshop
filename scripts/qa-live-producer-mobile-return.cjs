'use strict';
const {chromium}=require('playwright');
const fs=require('fs');
const assert=require('node:assert/strict');
const out=[];
const sites=[
 {name:'Faith',url:'https://www.163faith.com/#/records',shelf:'.rec-prods2',card:'.rec-prod2',face:'.rec-prod2-face',slugs:['block-party','mother-hattie','rosin-and-ivory','dj-xavi-vertigo'],prefix:'/assets/cine/producers/'},
 {name:'Kairo',url:'https://kairobot.ai/records',shelf:'.kr-producer-shelf',card:'.kr-producer-tile',face:'.kr-producer-cinema',slugs:['block-party','velvet-fader','melody-merchant','sol-dorado','dj-xavi-vertigo','copper-still'],prefix:'/kairo-records/producers/cine/'}
];
async function walk(browser,site,mobile,warm){
 const kind=mobile?'mobile':'desktop',r={site:site.name,kind,warm,passed:[],failures:[]};
 const ctx=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1440,height:1000},isMobile:mobile,hasTouch:mobile,reducedMotion:'no-preference',serviceWorkers:'allow'});
 const page=await ctx.newPage();
 try{
  await page.goto(site.url,{waitUntil:'domcontentloaded',timeout:65000});
  await page.locator(site.shelf).waitFor({state:'attached',timeout:45000});
  if(warm){
   await page.evaluate(async()=>{if('serviceWorker' in navigator)await Promise.race([navigator.serviceWorker.ready,new Promise(r=>setTimeout(r,5000))]);});
   await page.reload({waitUntil:'domcontentloaded',timeout:65000});
   await page.locator(site.shelf).waitFor({state:'attached',timeout:45000});
  }
  r.build=await page.evaluate(()=>({stamp:window.__faithBuild?.stamp?.(),worker:navigator.serviceWorker?.controller?.scriptURL||null,screen:[innerWidth,innerHeight]}));
  const cards=page.locator(site.shelf+' '+site.card);
  assert.equal(await cards.count(),site.slugs.length);
  for(let i=0;i<site.slugs.length;i++){
   const slug=site.slugs[i],face=cards.nth(i).locator(site.face),expected=site.prefix+slug+'-silent.mp4';
   try{
    await face.evaluate(el=>el.scrollIntoView({block:'center',inline:'center',behavior:'instant'}));
    const observed=await face.evaluate(el=>({rect:el.getBoundingClientRect().toJSON(),slug:el.closest('[data-producer]')?.dataset.producer||null}));
    if(observed.slug)assert.equal(observed.slug,slug);
    await face.locator('video').waitFor({state:'attached',timeout:10000});
    await page.waitForFunction(({selector,index,expected})=>{const v=document.querySelectorAll(selector)[index]?.querySelector('video');return !!v&&new URL(v.currentSrc||v.src,location.href).pathname===expected&&v.readyState>=2&&!v.paused&&v.currentTime>.2;},{selector:site.shelf+' '+site.face,index:i,expected},{timeout:15000});
    const before=await face.locator('video').evaluate(v=>({t:v.currentTime,d:v.duration,muted:v.muted,defaultMuted:v.defaultMuted,volume:v.volume,src:v.currentSrc,ready:v.readyState}));
    await page.waitForTimeout(800);
    const after=await face.locator('video').evaluate(v=>v.currentTime);
    assert(before.muted&&before.defaultMuted&&before.volume===0&&Math.abs(before.d-20)<.3&&after!==before.t);
    const resp=await page.request.get(new URL(expected,site.url).href,{headers:{Range:'bytes=0-63'},timeout:10000});
    assert([200,206].includes(resp.status())&&/video\/mp4/.test(resp.headers()['content-type']||''));
    r.passed.push({slug,before,after,http:resp.status(),observed});
   }catch(e){r.failures.push({slug,error:String(e.message).slice(0,500),face:await face.evaluate(el=>({html:el.outerHTML.slice(0,450),rect:el.getBoundingClientRect().toJSON()})).catch(()=>null)});}
  }
 }catch(e){r.failures.push({error:String(e.message).slice(0,600)});}
 try{await page.screenshot({path:'producer-live-evidence/'+site.name+'-'+kind+(warm?'-warm':'')+'.png'});}catch(_){}
 out.push(r);console.log('PRODUCER_RESULT '+JSON.stringify(r));await ctx.close();
}
(async()=>{
 fs.mkdirSync('producer-live-evidence',{recursive:true});
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
 await Promise.all(sites.map(s=>walk(browser,s,true,true)));
 await Promise.all(sites.map(s=>walk(browser,s,false,false)));
 }finally{await browser.close();}
 fs.writeFileSync('producer-live-evidence/report.json',JSON.stringify(out,null,2));
 if(out.some(r=>r.failures.length))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
