const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const code=html.match(/<script id="logic">([\s\S]*?)<\/script>/)[1];
const {items,summary,checkSite}=vm.runInNewContext(code+'\n;({items,summary,checkSite})',{URL});
const rows=require('./checklist.json');
test('the same ten questions are available to programs and readers',()=>{
  assert.equal(items.length,10);
  assert.deepEqual(JSON.parse(JSON.stringify(items)),rows.map(r=>[r.section,r.label,r.question]));
});
test('only two official HTTPS hosts in the sales directory',()=>{
  for(const s of require('./official-sites.json').order_websites) assert.ok(checkSite(s));
  for(const s of ['TZ-KRD.ru/100kvt','https://TEHNOZION.com/contacts?a=1',' tehnozion.com '])assert.ok(checkSite(s),s);
});
test('unrelated hosts, lookalikes, credentials and nonstandard ports never pass',()=>{
  for(const s of ['','https://tz-krd.ru.other.test','https://tehnozion.com@other.test','user@tz-krd.ru','http://tz-krd.ru','https://shop.tehnozion.com','tehnozion.com:8080','example.test/tehnozion.com','tehnozion.ru','kzde.ru','kzgu.ru','generator-tehnozion.ru','tehnozion-generator.ru'])assert.equal(checkSite(s),false,s);
});
test('unresolved details stay in the letter',()=>{
  const flags=Array(10).fill('ok');assert.equal(summary(flags).pending.length,0);
  flags[1]='conflict';flags[2]='open';const r=summary(flags);
  assert.equal(r.pending.length,2);assert.equal(r.confirmed,8);assert.equal(r.conflicts,1);
  assert.ok(r.pending[0].includes(items[1][2]));
});
test('reject incomplete and invalid checklists',()=>{
  assert.throws(()=>summary([]));assert.throws(()=>summary(Array(10).fill('x')));
});
