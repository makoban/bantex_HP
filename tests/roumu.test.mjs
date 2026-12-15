import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
const read = f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const home=read('index.html'), html=read('roumu-ai.html');
test('The homepage, search catalog, and sitemap link to the same service',()=>{
 assert.ok(home.match(/href="roumu-ai.html"/g).length>=2);
 assert.equal(home.match(/class="library-card[^"]*"/g).length,Number(home.match(/data-service-count>(\d+)/)[1]));
 for(const f of ['sitemap.xml','llms.txt'])assert.ok(read(f).includes('https://bantex.jp/roumu-ai.html'));
});
test('The service includes all prices, five scenes, and two sample report pages',()=>{
 const info=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
 assert.deepEqual(info.offers.map(a=>a.price),[9800,15000,25000]);
 for(const fee of ['100,000','9,800','15,000','25,000'])assert.ok(html.includes(fee));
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
