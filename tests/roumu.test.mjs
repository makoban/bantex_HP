import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
const read = f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const home=read('index.html'), html=read('roumu-ai.html');
test('The homepage, search catalog, and sitemap link to the same service',()=>{
 assert.ok(home.match(/href="(?:https:\/\/bantex\.jp\/)?roumu-ai\.html"/g).length>=2);
 assert.equal(home.match(/class="sv-row(?: [^"]*)?"/g).length,Number(home.match(/id="sv-n">(\d+)/)[1]));
 for(const f of ['sitemap.xml','llms.txt'])assert.ok(read(f).includes('https://bantex.jp/roumu-ai.html'));
});
test('The service includes all prices, five scenes, and two sample report pages',()=>{
 const info=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
 assert.deepEqual(info.offers.map(a=>a.price),[19800,29800,49800]);
 assert.doesNotMatch(html,/税込/);
 assert.ok(home.replace(/<[^>]+>|[\s\u200b]+/g,'').includes('月額19,800円〜（税別）'));
 assert.ok(html.includes('100,000<small>円</small>'));
 assert.ok(html.includes('初期設定費＋1か月分（税別）</span><strong>119,800円'));
 for(const offer of info.offers){
  assert.equal(offer.priceSpecification.valueAddedTaxIncluded,false);
  assert.equal(offer.priceSpecification.price,offer.price);
  assert.ok(html.includes('<b>'+offer.price.toLocaleString('ja-JP')+'</b> 円'));
 }
 assert.equal(html.match(/data-start="/g).length,5);
 assert.equal(html.match(/data-page="/g).length,2);
 assert.doesNotMatch(html,/ストックマート|stockmart|TSnyZvMZ9zU|AI労務LINE/i);
 assert.ok(html.includes('assets/roumu/report.pdf'));
});
test('The chapter player loads on demand, with fast-start mobile and desktop videos',()=>{
 const video=html.match(/<video\b[\s\S]*?<\/video>/)[0];
 assert.match(video,/<video\b[^>]*controls[^>]*playsinline[^>]*preload="none"[^>]*poster=/);
 assert.doesNotMatch(video,/autoplay/);
 const sources=Array.from(video.matchAll(/<source src="([^"]+)"[^>]*>/g));
 assert.deepEqual(sources.map(s=>s[1]),['assets/roumu/roumu-540p.mp4','assets/roumu/roumu-720p.mp4']);
 assert.ok(sources[0][0].includes('media="(max-width: 760px)"'));
 assert.ok(!sources[1][0].includes('media='));
 for(const [index,src] of sources.entries()){
  const file=readFileSync(new URL('../'+src[1],import.meta.url));
  assert.ok(file.length<(index===0?8000000:10000000));
  assert.ok(file.indexOf('moov')>0 && file.indexOf('moov')<file.indexOf('mdat'));
 }
});

test('Each timecard, roster, employee and attendance example has a real image and a usable default',()=>{
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length);
 for(const id of ['timecard','schedule','staff','records','how','demo','check','report','price','contact','screen-viewer'])assert.ok(ids.includes(id),id);
 assert.match(html,/店頭iPadの試用版/);
 assert.match(html,/説明用の架空の例/);
 const views=[...html.matchAll(/<button [^>]*data-view="([^"]+)"[^>]*>/g)];
 assert.deepEqual(views.map(m=>m[1]),['clock-in','keypad','arrival','working','break','finished','day','month','today','home','wish','mine','team','hours','payslips','ledger','gap']);
 for(const [button] of views)assert.match(button,/data-alt="[^"]+"/);
 const initial=views.filter(m=>m[0].includes('aria-pressed="true"')).map(m=>m[1]);
 assert.deepEqual(initial,['clock-in','day','home','ledger']);
 for(const v of [...initial,'detail']){
  assert.ok(html.includes('href="assets/roumu/views/'+v+'.webp"'));
  assert.ok(html.includes('src="assets/roumu/views/'+v+'.webp"'));
 }
 for(const v of [...views.map(m=>m[1]),'detail']){
  const bytes=readFileSync(new URL('../assets/roumu/views/'+v+'.webp',import.meta.url));
  assert.equal(bytes.toString('ascii',0,4),'RIFF',v);
  assert.equal(bytes.toString('ascii',8,12),'WEBP',v);
  assert.equal(bytes.readUInt32LE(4)+8,bytes.length,v);
 }
});
