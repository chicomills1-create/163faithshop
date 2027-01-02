'use strict';
const {chromium}=require('playwright');
const fs=require('fs');
const assert=require('node:assert/strict');
const results=[];
async function play(page,media,expected,duration){
 await media.evaluate(el=>el.scrollIntoView({block:'center',inline:'center',behavior:'instant'}));
 const video=media.locator('video').first();
 await video.waitFor({state:'attached',timeout:20000});
 await page.waitForFunction(v=>v.readyState>=2&&!v.paused&&v.currentTime>.2,await video.elementHandle(),{timeout:20000});
 const before=await video.evaluate(v=>({src:v.currentSrc,t:v.currentTime,d:v.duration,muted:v.muted,defaultMuted:v.defaultMuted,volume:v.volume}));
 await page.waitForTimeout(900);
 const after=await video.evaluate(v=>({t:v.currentTime,paused:v.paused,muted:v.muted,volume:v.volume}));
 assert.equal(new URL(before.src).pathname,expected);
 assert(Math.abs(before.d-duration)<.35,JSON.stringify(before));
 assert(before.muted&&before.defaultMuted&&before.volume===0&&after.muted&&after.volume===0&&!after.paused&&after.t>before.t,JSON.stringify({before,after}));
 return {before,after};
}
async function runCase(label,viewport,fn){
 const context=await browser.newContext({viewport,isMobile:viewport.width<500,hasTouch:viewport.width<500,reducedMotion:'no-preference'});
 const page=await context.newPage();
 try{const result=await fn(page);results.push({label,viewport,pass:true,result});console.log('DETAIL_HOME_RESULT '+JSON.stringify(results.at(-1)));}
 catch(e){results.push({label,viewport,pass:false,error:String(e.message).slice(0,1000)});console.log('DETAIL_HOME_RESULT '+JSON.stringify(results.at(-1)));}
 finally{await context.close();}
}
let browser;
(async()=>{
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const viewports=[{width:1440,height:1000},{width:390,height:844}];
 const faithSlugs=['block-party','mother-hattie','rosin-and-ivory','dj-xavi-vertigo'];
 const kairoSlugs=['block-party','velvet-fader','melody-merchant','sol-dorado','dj-xavi-vertigo','copper-still'];
 try{
 for(const viewport of viewports){
  await Promise.all([
   (async()=>{for(const slug of faithSlugs)await runCase('Faith expanded '+slug,viewport,async page=>{
    await page.goto('https://www.163faith.com/#/records',{waitUntil:'domcontentloaded',timeout:60000});
    const card=page.locator('.rec-prods2 .rec-prod2[data-producer="'+slug+'"]');
    await card.waitFor({timeout:45000});
    await card.locator('[data-prod-toggle]').click();
    await card.locator('.rec-prod-more').waitFor({state:'visible'});
    return play(page,card.locator('.rec-prod2-face'),'/assets/cine/producers/'+slug+'-silent.mp4',20);
   });})(),
   (async()=>{for(const [i,slug] of kairoSlugs.entries())await runCase('Kairo profile '+slug,viewport,async page=>{
    await page.goto('https://kairobot.ai/records',{waitUntil:'domcontentloaded',timeout:60000});
    const card=page.locator('.kr-producer-shelf .kr-producer-tile').nth(i);
    await card.waitFor({timeout:45000});
    await card.click();
    const media=page.locator('.kr-producer-profile-cinema .kr-producer-cinema');
    await media.waitFor({timeout:20000});
    return play(page,media,'/kairo-records/producers/cine/'+slug+'-silent.mp4',20);
   });})(),
   (async()=>{for(const [label,url,selector,src,href] of [
    ['Faith Records home','https://www.163faith.com/','.heritage-door:has(a[href="#/records"])','/assets/cine/silent-v1/faith-records-home.mp4','#/records'],
    ['Faith Ministry home','https://www.163faith.com/','.heritage-door:has(a[href="#/ministry"])','/assets/cine/silent-v1/faith-ministry-home.mp4','#/ministry'],
    ['Kairo Music home','https://kairobot.ai/','[data-hero-card="music"]','/hub-art/music/kairo-music-hero-photoreal-v2.mp4','/music'],
    ['Kairo Search home','https://kairobot.ai/','[data-hero-card="search"]','/kairo-records/films/silent-v1/home-search.mp4','/hubs'],
    ['Kairo hubs music','https://kairobot.ai/hubs','[data-hero-card="hubs-music"]','/hub-art/music/kairo-music-hero-photoreal-v2.mp4','/music']
   ])await runCase(label,viewport,async page=>{
    await page.goto(url,{waitUntil:'domcontentloaded',timeout:60000});
    const card=page.locator(selector);
    await card.waitFor({timeout:45000});
    const link=label.startsWith('Faith')?card.locator('a.heritage-link'):card;
    assert.equal(await link.getAttribute('href'),href);
    return play(page,card,src,25);
   });})()
  ]);
 }
 }finally{await browser.close();}
 fs.mkdirSync('producer-detail-home-evidence',{recursive:true});
 fs.writeFileSync('producer-detail-home-evidence/report.json',JSON.stringify(results,null,2));
 if(results.length!==30||results.some(r=>!r.pass))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
