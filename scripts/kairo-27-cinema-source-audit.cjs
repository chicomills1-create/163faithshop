'use strict';
const fs=require('fs'),cp=require('child_process'),os=require('os'),path=require('path');
const manifest=JSON.parse(fs.readFileSync('qa/kairo-27-cinematic-inputs.json','utf8'));
if(manifest.films.length!==27||new Set(manifest.films.map(x=>x.slug)).size!==27)throw Error('Kairo artist audit scope must be 27');
fs.mkdirSync('qa-kairo-cine-evidence',{recursive:true});
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'kairo-film-'));
function run(bin,args,timeout=180000){const p=cp.spawnSync(bin,args,{encoding:'utf8',timeout,maxBuffer:4*1024*1024});if(p.status!==0||p.error)throw Error(bin+': '+(p.stderr||p.error?.message||'failed').slice(0,300));return p.stdout;}
const out=[];let failed=0,short=0;
for(const x of manifest.films){
const p={slug:x.slug,url:x.url,kind:x.kind,httpVerified:false,streamVerified:false,performanceMotionVerified:false,sourceOriginalIdentityVerified:false,headlessPlaybackVerified:false};
const file=path.join(tmp,x.slug+'.mp4');
try{
 if(!x.url.startsWith('https://'))throw Error('non-HTTPS URL');
 run('curl',['--fail','--location','--silent','--show-error','--retry','2','--connect-timeout','20','--max-time','170','--output',file,x.url],185000);
 p.bytes=fs.statSync(file).size;
 if(p.bytes<10000)throw Error('tiny video file');
 p.httpVerified=true;
 const probe=JSON.parse(run('ffprobe',['-v','error','-show_entries','stream=codec_type,codec_name,width,height:format=duration','-of','json',file],45000));
 const v=probe.streams.find(z=>z.codec_type==='video');
 if(!v)throw Error('no video stream');
 p.videoCodec=v.codec_name;p.width=v.width;p.height=v.height;p.durationSeconds=Number(probe.format.duration);p.sourceHasAudio=probe.streams.some(z=>z.codec_type==='audio');
 p.streamVerified=Number.isFinite(p.durationSeconds)&&p.durationSeconds>=5;
 if(!p.streamVerified)throw Error('video duration under 5 seconds or unknown');
 p.twentySecondStandard=p.durationSeconds>=18&&p.durationSeconds<=23;if(!p.twentySecondStandard)short++;
 run('ffmpeg',['-v','error','-y','-i',file,'-vf','fps=1/3.4,scale=320:180,tile=6x1','-frames:v','1',path.join('qa-kairo-cine-evidence',x.slug+'.jpg')],120000);
 p.frameSamplesCaptured=true;
}catch(e){p.error=String(e.message||e).slice(0,380);failed++;}
try{fs.unlinkSync(file)}catch(_){}
out.push(p);console.log(JSON.stringify({slug:p.slug,pass:p.streamVerified,duration:p.durationSeconds,hasAudio:p.sourceHasAudio,short:!p.twentySecondStandard,error:p.error}));
}
fs.writeFileSync('qa-kairo-cine-evidence/report.json',JSON.stringify({date:new Date().toISOString(),sourceRegistrySha:manifest.kairoFilmRegistrySourceSha,albumRegistrySha:manifest.kairoAlbumRegistrySourceSha,total:27,httpAndStreamPassed:27-failed,failed,non20sStandard:short,warning:'HTTP/decode/time and sampled frames are NOT evidence of meaningful performing movement or player/browser sound isolation.',results:out},null,2)+'\n');
fs.rmSync(tmp,{recursive:true,force:true});
if(failed)process.exitCode=1;
