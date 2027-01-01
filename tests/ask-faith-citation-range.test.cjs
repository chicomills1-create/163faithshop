// Run: node --test tests/ask-faith-citation-range.test.cjs
// Exercise the actual deployed-source function and versioned KJV data, with
// a deterministic offline transport. This is not a live API/browser test.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root,'assets/js/shell.js'),'utf8');
const start = source.indexOf('async function faScripture(low)');
const end = source.indexOf('\nasync function faithAnswer(raw)',start);
assert.ok(start >= 0 && end > start);
const paths = ['assets/data/read/books.json','assets/data/read/chapters/kjv-43-3.json'];
const data = Object.fromEntries(paths.map(p=>[p,JSON.parse(fs.readFileSync(path.join(root,p),'utf8'))]));
function resolver(overrides = {}) {
  const fixtures = {...data,...overrides};
  const fetch = async url => ({ok: Object.hasOwn(fixtures,url), json: async()=>fixtures[url]});
  return new Function('fetch',source.slice(start,end)+'\nreturn faScripture;')(fetch);
}
for (const [query,name,count] of [
  ['john 3:35-46','John 3:35-36',2],
  ['john 3:36-47','John 3:36',1],
  ['john 3:16','John 3:16',1],
  ['john 3:16-30','John 3:16-27',12],
  ['john 3:37',null,0],
  ['john 22:1',null,0],
  ['john 3:20-19',null,0],
]) {
  test(query,async()=>{
    const actual=await resolver()(query);
    assert.equal(actual?.name??null,name);
    assert.equal(actual?.verses?.length??0,count);
  });
}
test('missing starting verse refuses a misleading citation',async()=>{
  const chapter = data[paths[1]];
  const actual = await resolver({[paths[1]]:{...chapter,verses:chapter.verses.filter(v=>v.verse!==35)}})('john 3:35-36');
  assert.equal(actual,null);
});
test('noncontiguous verses refuse a misleading citation',async()=>{
  const chapter = data[paths[1]];
  const actual = await resolver({[paths[1]]:{...chapter,verses:chapter.verses.filter(v=>v.verse!==17)}})('john 3:16-18');
  assert.equal(actual,null);
});
