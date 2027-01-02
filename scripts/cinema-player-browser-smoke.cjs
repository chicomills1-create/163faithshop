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

const faithManifest=JSON.parse(fs.readFileSync('assets/data/faith-gold-frame-cinematics.json','utf8'));
const faithAlbumMap={
  "gideon-vale": "after-the-battle",
  "jubal-banks": "the-sound-of-the-seventh",
  "levi-hart": "hands-that-hold-the-line",
  "micah-sterling": "closer-than-the-silence",
  "alondra-solana": "cielo-abierto",
  "june-abernathy": "eighty-years-at-the-table",
  "miriam-shiloh": "more-of-you",
  "titus-oyelaran": "every-instrument-in-the-house",
  "emmanuel-darko": "emmanuel-darko-debut-album",
  "rebekah-acheampong": "rebekah-acheampong-debut-album",
  "thaddeus-onyema": "thaddeus-onyema-debut-album",
  "zipporah-nwankwo": "zipporah-nwankwo-debut-album",
  "bartholomew-quarshie": "bartholomew-quarshie-debut-album",
  "the-adebayo-family": "the-adebayo-family-debut-album",
  "malachi": "malachi-amara-debut-album",
  "amara-grace": "malachi-amara-debut-album",
  "silas-reed": "always-still-yours",
  "vesper-gold": "vespers"
};
if(faithManifest.artists.length!==18||new Set(faithManifest.artists.map(a=>a.slug)).size!==18)throw Error('Unexpected Faith cinematic scope');
async function inspectFaithArtist(browser,artist,mobile){
 const kind=mobile?'mobile':'desktop',album=faithAlbumMap[artist.slug];
 const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1365,height:900},isMobile:mobile,hasTouch:mobile,reducedMotion:'no-preference'});
 const report={label:'Faith '+artist.name+' '+kind,artist:artist.slug,album,kind,expectedFilm:new URL(artist.firstPartySilentMedia.url,'https://www.163faith.com/').href,ok:false};
 try{
  // A shared duo album has no solo-billed rows. Test each actual solo
  // release from its own artist page; never count the shared duet twice.
  const solo=['malachi','amara-grace'].includes(artist.slug);
  const hasPremiere=['levi-hart','micah-sterling'].includes(artist.slug);
  const route=solo?artist.slug:album;
  report.route=route;
  report.selection=solo?'solo artist release':hasPremiere?'non-premiere album row':'album play';
  await page.goto('https://www.163faith.com/#/records/'+route,{waitUntil:'domcontentloaded',timeout:45000});
  // The first album track of these two artists intentionally carries an
  // official music video. It is a distinct playback mode, not the silent
  // artist stage. Select an actual non-premiere row, with exact principal.
  const selector=hasPremiere?'[data-row-src][data-row-sub]:not([data-row-video])':'[data-play-src][data-play-sub]';
  const attr=hasPremiere?'data-row':'data-play';
  const buttons=page.locator(selector);
  await buttons.first().waitFor({state:'attached',timeout:25000});
  const candidates=await buttons.evaluateAll((els,{name,attr})=>els.map((e,i)=>({i,sub:e.getAttribute(attr+'-sub'),visible:e.getClientRects().length>0,isAlt:e.classList.contains('rec-alb-altbtn')})).filter(x=>x.visible&&!x.isAlt&&x.sub===name),{name:artist.name,attr});
  if(!candidates.length)throw Error('No visible solo/principal row with exact billing '+artist.name+' on '+route);
  const chosen=buttons.nth(candidates[0].i);
  report.expectedSong=await chosen.getAttribute(attr+'-src');
  await chosen.click({timeout:15000});
  await page.waitForFunction(src=>{
   const p=window.FaithPlayer,v=document.querySelector('video.np-cine');
   return !!p&&p.npOpen&&p.audioState()==='Playing'&&v&&(v.currentSrc||v.src)===src&&v.readyState>=2&&!v.paused&&v.currentTime>0.35;
  },report.expectedFilm,{timeout:25000});
  report.proof=await page.evaluate(async ()=>{
   const p=window.FaithPlayer,v=document.querySelector('video.np-cine'),before=v.currentTime;
   const original={muted:v.muted,defaultMuted:v.defaultMuted,volume:v.volume,duration:v.duration};
   v.muted=false;v.volume=.75;v.dispatchEvent(new Event('volumechange'));
   await new Promise(resolve=>setTimeout(resolve,650));
   return {original,locked:{muted:v.muted,defaultMuted:v.defaultMuted,volume:v.volume},before,after:v.currentTime,src:v.currentSrc||v.src,musicState:p.audioState(),song:p.current?.src,playerOpen:p.npOpen,engine:p.engine};
  });
  const p=report.proof;
  if(!p.original.muted||!p.original.defaultMuted||p.original.volume!==0||!p.locked.muted||!p.locked.defaultMuted||p.locked.volume!==0||p.after<=p.before||Math.abs(p.original.duration-20)>0.2||p.song!==report.expectedSong||p.musicState!=='Playing'||p.engine!=='audio')throw Error('Faith exact source/music/mute check failed: '+JSON.stringify(p));
  report.ok=true;
 }catch(e){
  report.error=String(e.stack||e).slice(0,1200);
  try{report.failureState=await page.evaluate(()=>{
    const p=window.FaithPlayer;
    return {url:location.href,player:p?{open:p.npOpen,engine:p.engine,audioState:p.audioState(),current:{src:p.current?.src,cine:p.current?.cine,title:p.current?.title}}:null,
    videos:[...document.querySelectorAll('video.np-cine')].map(v=>({src:v.currentSrc||v.src,time:v.currentTime,readyState:v.readyState,paused:v.paused,error:v.error?.code})),
    buttons:[...document.querySelectorAll('[data-play-src][data-play-sub]')].slice(0,30).map(b=>({sub:b.getAttribute('data-play-sub'),src:b.getAttribute('data-play-src'),cine:b.getAttribute('data-play-cine'),visible:b.getClientRects().length>0}))};
  });}catch(_){}
 }
 try{if(!report.ok)await page.screenshot({path:dirname+'/faith-'+artist.slug+'-'+kind+'.png'});}catch(_){}
 out.push(report);console.log(JSON.stringify(report));await page.close();
}

// Public homepage/Hubs acceptance: actual decoding and elapsed playback,
// not a source-string or poster-only assertion. No music generation.
async function inspectDoors(browser,mobile){
 const kind=mobile?'mobile':'desktop';
 const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1365,height:900},isMobile:mobile,hasTouch:mobile,reducedMotion:'no-preference'});
 const specs=[
  {label:'Faith Records home',url:'https://www.163faith.com/',card:'.heritage-door:has(a[href="#/records"])',video:'video.heritage-video',href:'#/records',src:'/assets/cine/silent-v1/faith-records-home.mp4'},
  {label:'Faith Ministry home',url:'https://www.163faith.com/',card:'.heritage-door:has(a[href="#/ministry"])',video:'video.heritage-video',href:'#/ministry',src:'/assets/cine/silent-v1/faith-ministry-home.mp4'},
  {label:'Kairo Music home',url:'https://kairobot.ai/',card:'[data-hero-card="music"]',video:'video',href:'/music',src:'/hub-art/music/kairo-music-hero-photoreal-v2.mp4?v=20270102-hubs-cinema'},
  {label:'Kairo Search home',url:'https://kairobot.ai/',card:'[data-hero-card="search"]',video:'video',href:'/hubs',src:'/kairo-records/films/silent-v1/home-search.mp4'},
  {label:'Kairo Music Hubs',url:'https://kairobot.ai/hubs',card:'[data-hero-card="hubs-music"]',video:'video',href:'/music',src:'/hub-art/music/kairo-music-hero-photoreal-v2.mp4?v=20270102-hubs-cinema'}
 ];
 for(const spec of specs){
  const report={label:spec.label+' '+kind,expected:spec.src,ok:false};
  try{
   await page.goto(spec.url,{waitUntil:'domcontentloaded',timeout:45000});
   const card=page.locator(spec.card);
   await card.waitFor({state:'visible',timeout:25000});
   await card.scrollIntoViewIfNeeded();
   const video=card.locator(spec.video);
   await video.waitFor({state:'attached',timeout:25000});
   await page.waitForFunction(({card,video,src})=>{
    const v=document.querySelector(card)?.querySelector(video);
    return !!v&&new URL(v.currentSrc||v.src,location.href).pathname+new URL(v.currentSrc||v.src,location.href).search===src&&v.readyState>=2&&!v.paused&&v.currentTime>.3;
   },spec,{timeout:25000});
   report.proof=await video.evaluate(async v=>{
    const before=v.currentTime;
    const original={muted:v.muted,defaultMuted:v.defaultMuted,volume:v.volume,duration:v.duration,src:v.currentSrc};
    v.muted=false;v.volume=.5;v.dispatchEvent(new Event('volumechange'));
    await new Promise(r=>setTimeout(r,800));
    return {before,after:v.currentTime,original,locked:{muted:v.muted,defaultMuted:v.defaultMuted,volume:v.volume}};
   });
   const p=report.proof;
   const href=await card.evaluate(e=>(e.matches('a')?e:e.querySelector('a'))?.getAttribute('href'));
   report.href=href;
   if(!p.original.muted||!p.original.defaultMuted||p.original.volume!==0||!p.locked.muted||!p.locked.defaultMuted||p.locked.volume!==0||p.after<=p.before||Math.abs(p.original.duration-25)>.3||href!==spec.href)throw Error('Door source, mute, duration, motion or navigation failed: '+JSON.stringify(report));
   report.ok=true;
  }catch(e){report.error=String(e.stack||e).slice(0,1200);}
  out.push(report);console.log(JSON.stringify(report));
 }
 await page.close();
}


/* Pinned 27-artist Kairo album evidence from Kairo main 822a914b.
 * Cinnamon Rue and Renee Okafor have existing films but no positive local
 * album evidence. Preserve them; no new generation or eligibility assertion.
 * A feature-first artist may intentionally screen a longer feature. */
const kairoTargets=[
  {
    "artist": "kaven-voss",
    "name": "Kaven Voss",
    "album": "heartstrings",
    "title": "Static Crown",
    "audio": "/kairo-records/audio/kaven-voss/static-crown.mp3",
    "film": "/kairo-records/films/kaven-voss-loop-20s.mp4",
    "loopFilm": "/kairo-records/films/kaven-voss-loop-20s.mp4"
  },
  {
    "artist": "roman-pierce",
    "name": "Roman Pierce",
    "album": "eighty-eight-keys",
    "title": "Eighty-Eight Keys",
    "audio": "/kairo-records/audio/roman-pierce/eighty-eight-keys.mp3",
    "film": "/kairo-records/films/roman-pierce-loop-20s.mp4",
    "loopFilm": "/kairo-records/films/roman-pierce-loop-20s.mp4"
  },
  {
    "artist": "malik-cole",
    "name": "Malik Cole",
    "album": "second-wind",
    "title": "Smoke Through Brass",
    "audio": "/kairo-records/audio/malik-cole/smoke-through-brass.mp3",
    "film": "/kairo-records/films/malik-cole-loop-20s.mp4",
    "loopFilm": "/kairo-records/films/malik-cole-loop-20s.mp4"
  },
  {
    "artist": "milo-hart",
    "name": "Milo Hart",
    "album": "caught-in-your-feelings",
    "title": "Stay Here With Me",
    "audio": "/kairo-records/audio/kr-002/stay-here-with-me.mp3",
    "film": "/kairo-records/films/milo-hart-loop-20s.mp4",
    "loopFilm": "/kairo-records/films/milo-hart-loop-20s.mp4"
  },
  {
    "artist": "tempest-cross",
    "name": "Tempest Cross",
    "album": "sideways",
    "title": "Sideways",
    "audio": "/kairo-records/audio/tempest-cross/sideways.mp3",
    "film": "/kairo-records/films/tempest-cross-loop-20s.mp4",
    "loopFilm": "/kairo-records/films/tempest-cross-loop-20s.mp4"
  },
  {
    "artist": "playboy-gangsta",
    "name": "Playboy Gangsta",
    "album": "the-playboy-gangsta",
    "title": "Roses on the Dashboard ft. Tempest Cross",
    "audio": "/kairo-records/audio/playboy-gangsta/roses-on-the-dashboard.mp3",
    "film": "/kairo-records/films/playboy-gangsta-loop-20s.mp4",
    "loopFilm": "/kairo-records/films/playboy-gangsta-loop-20s.mp4"
  },
  {
    "artist": "odette-rowan",
    "name": "Odette Rowan",
    "album": "saved-messages",
    "title": "Read Receipts ft. Playboy Gangsta",
    "audio": "/kairo-records/audio/odette-rowan/read-receipts.mp3",
    "film": "/kairo-records/films/odette-rowan-loop-20s.mp4",
    "loopFilm": "/kairo-records/films/odette-rowan-loop-20s.mp4"
  },
  {
    "artist": "marlow-quinn",
    "name": "Marlow Quinn",
    "album": "passenger-seat",
    "title": "Midnight to Sunrise ft. Rent Money",
    "audio": "/kairo-records/audio/marlow-quinn/midnight-to-sunrise.mp3",
    "film": "/kairo-records/films/marlow-quinn-loop-20s.mp4",
    "loopFilm": "/kairo-records/films/marlow-quinn-loop-20s.mp4"
  },
  {
    "artist": "block-party",
    "name": "Block Party",
    "album": "block-party-presents-kairobot-all-stars",
    "title": "Still Got Dirt on My Boots ft. Muddy Boots",
    "audio": "/kairo-records/audio/block-party/still-got-dirt-on-my-boots.mp3",
    "film": "/kairo-records/films/block-party-loop-20s.mp4",
    "loopFilm": "/kairo-records/films/block-party-loop-20s.mp4"
  },
  {
    "artist": "muddy-boots",
    "name": "Muddy Boots",
    "album": "still-got-dirt",
    "title": "Still Got Dirt on My Boots",
    "audio": "/kairo-records/audio/muddy-boots/still-got-dirt-on-my-boots.mp3",
    "film": "https://storage.googleapis.com/kairo-films/muddy-boots-still-got-dirt-full-film.mp4",
    "loopFilm": "/kairo-records/films/muddy-boots-loop-20s.mp4"
  },
  {
    "artist": "10en",
    "name": "10en",
    "album": "perfect-ten",
    "title": "Perfect Ten",
    "audio": "/kairo-records/audio/10en/perfect-ten.mp3",
    "film": "/kairo-records/films/10en-loop-20s.mp4",
    "loopFilm": "/kairo-records/films/10en-loop-20s.mp4"
  },
  {
    "artist": "pulse-atlas",
    "name": "Pulse Atlas",
    "album": "every-city-a-drop",
    "title": "Pulse Atlas",
    "audio": "/kairo-records/audio/kr-001/pulse-atlas.mp3",
    "film": "/kairo-records/films/pulse-atlas-loop-20s.mp4",
    "loopFilm": "/kairo-records/films/pulse-atlas-loop-20s.mp4"
  },
  {
    "artist": "sequin",
    "name": "Sequin",
    "album": "sewn-to-shine",
    "title": "Fitting Room ft. Disco Lemonade",
    "audio": "/kairo-records/audio/sequin/fitting-room-ft-disco-lemonade.mp3",
    "film": "/kairo-records/films/performance-v2/sequin-player.mp4",
    "loopFilm": "/kairo-records/films/performance-v2/sequin-player.mp4"
  },
  {
    "artist": "vinyl-valentine",
    "name": "Vinyl Valentine",
    "album": "every-side-is-you",
    "title": "Living Room Slow Dance ft. Disco Lemonade",
    "audio": "/kairo-records/audio/vinyl-valentine/living-room-slow-dance-ft-disco-lemonade.mp3",
    "film": "/kairo-records/films/performance-v2/vinyl-valentine-player.mp4",
    "loopFilm": "/kairo-records/films/performance-v2/vinyl-valentine-player.mp4"
  },
  {
    "artist": "brick-mason",
    "name": "Brick Mason",
    "album": "slow-money",
    "title": "First Course",
    "audio": "/kairo-records/audio/brick-mason/first-course.mp3",
    "film": "/kairo-records/films/silent-v1/brick-mason.mp4",
    "loopFilm": "/kairo-records/films/silent-v1/brick-mason.mp4"
  },
  {
    "artist": "silk-villain",
    "name": "Silk Villain",
    "album": "silk-villain",
    "title": "Pearls Like a Threat ft. Satin Vespers",
    "audio": "/kairo-records/audio/silk-villain/pearls-like-a-threat-ft-satin-vespers.mp3",
    "film": "/kairo-records/films/silent-v1/silk-villain.mp4",
    "loopFilm": "/kairo-records/films/silent-v1/silk-villain.mp4"
  },
  {
    "artist": "valentina-rios",
    "name": "Valentina Ríos",
    "album": "amanecer",
    "title": "Sale el Sol",
    "audio": "/kairo-records/audio/valentina-rios/sale-el-sol.mp3",
    "film": "/kairo-records/films/silent-v1/valentina-rios.mp4",
    "loopFilm": "/kairo-records/films/silent-v1/valentina-rios.mp4"
  },
  {
    "artist": "wyatt-callahan",
    "name": "Wyatt Callahan",
    "album": "the-biggest-hour",
    "title": "Five O'Clock",
    "audio": "/kairo-records/audio/wyatt-callahan/five-oclock-ft-muddy-boots.mp3",
    "film": "/kairo-records/films/silent-v1/wyatt-callahan.mp4",
    "loopFilm": "/kairo-records/films/silent-v1/wyatt-callahan.mp4"
  },
  {
    "artist": "disco-lemonade",
    "name": "Disco Lemonade",
    "album": "mirrorball-in-daylight",
    "title": "Faster Than the Beat ft. Turbo Heart",
    "audio": "/kairo-records/audio/disco-lemonade/faster-than-the-beat-ft-turbo-heart.mp3",
    "film": "/kairo-records/films/silent-v1/disco-lemonade.mp4",
    "loopFilm": "/kairo-records/films/silent-v1/disco-lemonade.mp4"
  },
  {
    "artist": "deacon-vale",
    "name": "Deacon Vale",
    "album": "the-corner-reel",
    "title": "Opening Credits: Summer ft. Malik Cole",
    "audio": "/kairo-records/audio/deacon-vale/opening-credits-summer-ft-malik-cole.mp3",
    "film": "/kairo-records/films/silent-v1/deacon-vale.mp4",
    "loopFilm": "/kairo-records/films/silent-v1/deacon-vale.mp4"
  },
  {
    "artist": "reuben-slade",
    "name": "Reuben Slade",
    "album": "route-n19",
    "title": "Out the Depot ft. Deacon Vale",
    "audio": "/kairo-records/audio/reuben-slade/out-the-depot-ft-deacon-vale.mp3",
    "film": "/kairo-records/films/silent-v1/reuben-slade.mp4",
    "loopFilm": "/kairo-records/films/silent-v1/reuben-slade.mp4"
  },
  {
    "artist": "mack-vandal",
    "name": "Mack Vandal",
    "album": "cap-crooked",
    "title": "Cap Crooked ft. Malik Cole",
    "audio": "/kairo-records/audio/mack-vandal/cap-crooked-ft-malik-cole.mp3",
    "film": "/kairo-records/films/silent-v1/mack-vandal.mp4",
    "loopFilm": "/kairo-records/films/silent-v1/mack-vandal.mp4"
  },
  {
    "artist": "selah-vance",
    "name": "Selah Vance",
    "album": "main-character",
    "title": "Main Character ft. Disco Lemonade",
    "audio": "/kairo-records/audio/selah-vance/main-character-ft-disco-lemonade.mp3",
    "film": "/kairo-records/films/silent-v1/selah-vance.mp4",
    "loopFilm": "/kairo-records/films/silent-v1/selah-vance.mp4"
  },
  {
    "artist": "velvet-lemonade",
    "name": "Velvet Lemonade",
    "album": "the-velvet-hour",
    "title": "The Velvet Hour ft. Hourglass",
    "audio": "/kairo-records/audio/velvet-lemonade/the-velvet-hour-ft-hourglass.mp3",
    "film": "/kairo-records/films/silent-v1/velvet-lemonade.mp4",
    "loopFilm": "/kairo-records/films/silent-v1/velvet-lemonade.mp4"
  },
  {
    "artist": "hattie-barlow",
    "name": "Hattie Barlow",
    "album": "holding-ground",
    "title": "Holding Ground ft. Muddy Boots",
    "audio": "/kairo-records/audio/hattie-barlow/holding-ground-ft-muddy-boots.mp3",
    "film": "/kairo-records/films/silent-v1/hattie-barlow.mp4",
    "loopFilm": "/kairo-records/films/silent-v1/hattie-barlow.mp4"
  },
  {
    "artist": "garrett-sloane",
    "name": "Garrett Sloane",
    "album": "hired-gun",
    "title": "Hired Gun ft. Muddy Boots",
    "audio": "/kairo-records/audio/garrett-sloane/hired-gun-ft-muddy-boots.mp3",
    "film": "/kairo-records/films/silent-v1/garrett-sloane.mp4",
    "loopFilm": "/kairo-records/films/silent-v1/garrett-sloane.mp4"
  },
  {
    "artist": "tania-trueno",
    "name": "Tania Trueno",
    "album": "sin-permiso",
    "title": "Sin Permiso ft. Valentina Ríos",
    "audio": "/kairo-records/audio/tania-trueno/sin-permiso-ft-valentina-rios.mp3",
    "film": "/kairo-records/films/silent-v1/tania-trueno.mp4",
    "loopFilm": "/kairo-records/films/silent-v1/tania-trueno.mp4"
  }
];
async function inspectKairoArtist(browser,target,mobile){
 const kind=mobile?'mobile':'desktop';
 const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1365,height:900},isMobile:mobile,hasTouch:mobile,reducedMotion:'no-preference'});
 // Observe real audio elements, including the detached house-engine Audio
 // element. This instrumentation never initiates or alters playback.
 await page.addInitScript(()=>{
  const play=HTMLMediaElement.prototype.play;
  const seen=new Set();
  window.__cinemaQaAudio=seen;
  HTMLMediaElement.prototype.play=function(...args){
   if(this instanceof HTMLAudioElement)seen.add(this);
   return play.apply(this,args);
  };
 });
 const url='https://kairobot.ai/records/album/'+target.album;
 const film=new URL(target.film,url).href,audio=new URL(target.audio,url).href;
 const report={label:'Kairo '+target.name+' '+kind,kairoArtist:target.artist,kind,url,expectedFilm:film,expectedSong:audio,ok:false};
 const responses=[];
 page.on('response',r=>{if(r.url()===audio)responses.push({status:r.status(),url:r.url(),type:r.headers()['content-type']});});
 try{
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:45000});
  const button=page.getByRole('button',{name:'Play '+target.title+' by '+target.name,exact:true});
  await button.waitFor({state:'visible',timeout:25000});
  await button.click({timeout:15000});
  await page.waitForFunction(expected=>{
   const v=[...document.querySelectorAll('[role="dialog"] video')].find(v=>(v.currentSrc||v.src)===expected);
   return !!v&&v.readyState>=2&&!v.paused&&v.currentTime>.35&&v.getClientRects().length>0;
  },film,{timeout:25000});
  await page.waitForFunction(expected=>[...(window.__cinemaQaAudio||[]),...document.querySelectorAll('audio')].some(a=>(a.currentSrc||a.src)===expected&&!a.paused&&a.currentTime>.1&&a.readyState>=2),audio,{timeout:25000});
  report.proof=await page.evaluate(async ({film,audio})=>{
   const v=[...document.querySelectorAll('[role="dialog"] video')].find(v=>(v.currentSrc||v.src)===film);
   const a=[...(window.__cinemaQaAudio||[]),...document.querySelectorAll('audio')].find(a=>(a.currentSrc||a.src)===audio&&!a.paused&&a.readyState>=2);
   const initial={videoTime:v.currentTime,songTime:a.currentTime,muted:v.muted,defaultMuted:v.defaultMuted,volume:v.volume,duration:v.duration};
   // Test re-lock without ever deliberately making a video audible.
   v.volume=.5;v.dispatchEvent(new Event('volumechange'));
   await new Promise(r=>setTimeout(r,800));
   return {initial,after:{videoTime:v.currentTime,songTime:a.currentTime,muted:v.muted,defaultMuted:v.defaultMuted,volume:v.volume,songPaused:a.paused}};
  },{film,audio});
  report.responses=responses;
  const {initial,after}=report.proof;
  if(!initial.muted||!initial.defaultMuted||initial.volume!==0||!after.muted||!after.defaultMuted||after.volume!==0||after.songPaused||after.videoTime<=initial.videoTime||after.songTime<=initial.songTime||!responses.some(r=>r.status>=200&&r.status<300))throw Error('Exact song / full-player / cinema motion / mute check failed '+JSON.stringify(report.proof));
  if(target.film===target.loopFilm&&Math.abs(initial.duration-20)>.5)throw Error('Unexpected loop duration '+initial.duration);
  report.ok=true;
 }catch(e){
  report.error=String(e.stack||e).slice(0,1200);
  try{report.failureState=await page.evaluate(()=>({videos:[...document.querySelectorAll('video')].map(v=>({src:v.currentSrc||v.src,time:v.currentTime,readyState:v.readyState,paused:v.paused})),audios:[...(window.__cinemaQaAudio||[])].map(a=>({src:a.currentSrc||a.src,time:a.currentTime,readyState:a.readyState,paused:a.paused})),dialogs:[...document.querySelectorAll('[role="dialog"]')].map(d=>d.getAttribute('aria-label'))}));}catch(_){}
  try{await page.screenshot({path:dirname+'/kairo-'+target.artist+'-'+kind+'.png'});}catch(_){}
 }
 out.push(report);console.log(JSON.stringify(report));await page.close();
}

(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 const faith=await browser.newPage({viewport:{width:1365,height:900}});
 await inspect(faith,'Faith','https://www.163faith.com/#/records/after-the-battle','[data-play-src]','/assets/cine/silent-v1/gideon-vale.mp4');
 await faith.close();
 // All eighteen principals, both viewports. Keep browser resource load bounded.
 const cases=faithManifest.artists.flatMap(a=>[false,true].map(m=>[a,m]));
 for(let i=0;i<cases.length;i+=3)await Promise.all(cases.slice(i,i+3).map(([a,m])=>inspectFaithArtist(browser,a,m)));
 const kairo=await browser.newPage({viewport:{width:1365,height:900}});
 await inspect(kairo,'Kairo','https://kairobot.ai/records/album/heartstrings','button.kr-album-play','kaven-voss');
 await kairo.close();
 const kairoCases=kairoTargets.flatMap(a=>[false,true].map(m=>[a,m]));
 for(let i=0;i<kairoCases.length;i+=3)await Promise.all(kairoCases.slice(i,i+3).map(([a,m])=>inspectKairoArtist(browser,a,m)));
 await inspectDoors(browser,false);
 await inspectDoors(browser,true);
 await browser.close();
 fs.writeFileSync(dirname+'/report.json',JSON.stringify({at:new Date().toISOString(),results:out},null,2));
 if(out.some(x=>!x.ok))process.exitCode=1;
})().catch(err=>{console.error(err);process.exitCode=1;});
