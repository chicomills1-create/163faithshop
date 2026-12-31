import {readFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
const home=readFileSync(new URL('../assets/js/hubs/home.js',import.meta.url),'utf8');
const checks=[
['Gideon Vale, Rebekah, Miriam and Titus original art',home.includes('Gideon Vale')&&home.includes('Rebekah Acheampong')&&home.includes('Miriam Shiloh')&&home.includes('Titus Oyelaran')],
['original four-artist image',home.includes('hero-label-wide.webp')&&home.includes('hero-label-phone.webp')],
['Records finished film registered',home.includes('film:FAITH_RECORDS_CINEMA')],
['Ministry finished film registered',home.includes('film:FAITH_MINISTRY_CINEMA')],
['Faith Records destination',home.includes("href:'#/records'")],
['Ministry destination',home.includes("href:'#/ministry'")],
['real Faith Records seal',home.includes('/label/label-seal.webp')],
['25-second scene',home.includes('remaining = 25000')],
['6-second brand hold',home.includes('6000')],
['phase fade',home.includes('card.dataset.phase = phase')],
['pause and tab hiding',home.includes("document.addEventListener('visibilitychange'")],
['actual video stage',home.includes('class="heritage-video"')],
['muted playback',home.includes('muted playsinline preload="metadata"')],
['hard silence guard',home.includes('film.defaultMuted = true')&&home.includes("film.addEventListener('volumechange'"))],
['original poster fallback',home.includes('heritage-cover')],
['listener cleanup on route change',home.includes('__heritageCinemaCleanup')]
];
new Function(home.replace(/\bexport\s+(?=function|const|class)/g,''));
for(const [name,ok] of checks){assert.ok(ok,name);console.log('PASS',name)}
console.log(checks.length+' Faith homepage cinema source assertions passed');
console.log('NOTE: Human/visual QA on the rendered videos remains a separate gate.');