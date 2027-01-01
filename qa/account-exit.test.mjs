import assert from 'node:assert/strict';
import fs from 'node:fs';
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
const links=[...html.matchAll(/<a\b[^>]*\bhref="([^"]+)"[^>]*\bdata-nav="([^"]+)"[^>]*>/g)].map(m=>({href:m[1],name:m[2]}));
assert.equal(links.length,18);
for(const link of links){
  assert.match(link.href,/^\/#\//,link.name+' must leave the account pathname');
  for(const path of ['/','/join','/signin']){
    const u=new URL(link.href,'https://www.163faith.com'+path);
    assert.equal(u.pathname,'/',link.name+' must leave '+path);
    assert.equal(u.hash,link.href.slice(1));
  }
}
assert.ok(links.some(x=>x.name==='devotionals'&&x.href==='/#/read/devotionals'));
console.log('18 shell links x 3 entry paths verified; actual browser acceptance separate');
