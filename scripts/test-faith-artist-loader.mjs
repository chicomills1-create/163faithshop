import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const source = readFileSync(new URL('../assets/js/hubs/records.js', import.meta.url), 'utf8');
const start = source.indexOf('const ARTIST_DATA_URL =');
const end = source.indexOf('const hasPage =', start);
assert.ok(start >= 0 && end > start, 'artist loader source found');
const loadSource = source.slice(start, end);
const make = fetch => new Function('fetch', loadSource + '\nreturn loadArtistPages;')(fetch);
const catalog = { artists: [{slug:'test'}] };
const ok = () => ({ok:true,json:async()=>catalog});
{
  let resolve, calls=0;
  const load=make(()=>{calls++;return new Promise(r=>{resolve=r;});});
  const a=load(), b=load(); resolve(ok());
  assert.deepEqual(await Promise.all([a,b]),[catalog,catalog]);
  assert.equal(calls,1);
  console.log('PASS concurrent route requests await one catalog');
}
{
  let calls=0;
  const load=make(async()=>++calls===1?{ok:false,status:503}:ok());
  assert.equal(await load(),null);
  assert.deepEqual(await load(),catalog); assert.equal(calls,2);
  console.log('PASS failed request retries next navigation');
}
{
  let calls=0; const load=make(async()=>{calls++;return ok();});
  assert.deepEqual(await load(),catalog); assert.deepEqual(await load(),catalog);
  assert.equal(calls,1);
  console.log('PASS successful catalog cached');
}
{
  let calls=0; const load=make(async()=>++calls===1?{ok:true,json:async()=>({})}:ok());
  assert.equal(await load(),null); assert.deepEqual(await load(),catalog);
  console.log('PASS malformed catalog rejected and recoverable');
}
