import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const url = 'https://bantex.jp/line.html';
const html = read('line.html');
const home = read('index.html');
const summary = read('llms.txt').split('\n');
const structured = source => JSON.parse(source.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
const graph = structured(html)['@graph'];
const byType = type => graph.filter(node => node['@type'] === type);
const plans = [
  ['instagram', 'ココトモSNS', '提供中', 0, 19800],
  ['receipt', '領収書のExcel化', '導入相談受付中', 100000, 29800],
  ['forecast', '仕入れ予測', '導入相談受付中', 100000, 29800],
  ['minutes', 'グループ議事録', '導入相談受付中', 0, 9800],
  ['roumu', '労務AI', '導入相談受付中', 100000, 19800],
];

test('LINE landing page references the official provider and one canonical URL', () => {
  const [page] = byType('WebPage');
  assert.equal(page.url, url);
  assert.equal(page.name, html.match(/<title>(.*?)<\/title>/)[1]);
  assert.equal(page.description, html.match(/<meta name="description" content="([^"]+)"/)[1]);
  assert.equal(page.publisher['@id'], structured(home)['@id']);
  assert.equal(byType('Organization')[0]['@id'], page.publisher['@id']);
  assert.equal(page.mainEntity['@id'], byType('ItemList')[0]['@id']);
  assert.equal(html.match(/rel="canonical" href="([^"]+)"/)[1], url);
  assert.equal(html.match(/property="og:url" content="([^"]+)"/)[1], url);
  assert.doesNotMatch(html, /noindex|nosnippet|nofollow/i);
  const sitemap = read('sitemap.xml');
  assert.equal(sitemap.split('<loc>' + url + '</loc>').length, 2);
  assert.ok(sitemap.includes('<loc>' + url + '</loc>\n    <lastmod>' + page.dateModified + '</lastmod>'));
  assert.ok(read('robots.txt').includes('Sitemap: https://bantex.jp/sitemap.xml'));
});

test('The five anchored demonstrations, pricing table, structured data and text summary agree', () => {
  const services = byType('Service');
  const list = byType('ItemList')[0];
  const rows = [...html.matchAll(/<tr class="plan">([\s\S]+?)<\/tr>/g)].map(m => m[1]);
  assert.equal(rows.length, plans.length);
  assert.equal(services.length, plans.length);
  assert.equal(list.numberOfItems, plans.length);
  assert.equal(list.itemListElement.length, plans.length);
  for (const [i, [id, name, state, setup, monthly]] of plans.entries()) {
    const anchor = url + '#' + id;
    const service = services.find(s => s['@id'] === anchor);
    assert.equal(service.url, anchor);
    assert.equal(list.itemListElement[i].item['@id'], anchor);
    assert.equal(list.itemListElement[i].position, i + 1);
    assert.equal(service.provider['@id'], structured(home)['@id']);
    assert.equal(service.name, name);
    assert.ok(service.description.startsWith(state));
    assert.ok(service.offers.name.includes(state));
    const [once, month] = service.offers.priceSpecification.priceComponent;
    assert.deepEqual([once.price, month.price], [setup, monthly]);
    assert.equal(month.referenceQuantity.unitCode, 'MON');
    assert.equal(month.referenceQuantity.value, 1);
    for (const price of [once, month]) {
      assert.equal(price.valueAddedTaxIncluded, id !== 'roumu');
      assert.equal(price.priceCurrency, 'JPY');
    }
    const demo = html.split('<article id="' + id + '"')[1].split('</article>')[0];
    assert.ok(demo.includes('<small>' + state + '</small>'));
    const row = rows.find(r => r.includes('href="#' + id + '"'));
    const amounts = [setup ? setup.toLocaleString('ja-JP') + '円' : '無料', monthly.toLocaleString('ja-JP') + '円'];
    assert.ok(row.includes(name));
    assert.deepEqual(row.replace(/<[^>]+>/g, '').match(/無料|[0-9,]+円/g), amounts);
    const entry = summary.find(l => l.includes('](' + anchor + ')'));
    assert.ok(entry.includes(name) && entry.includes(state));
    assert.ok(entry.includes('設定費' + amounts[0] + '、月額' + amounts[1] + (id === 'roumu' ? '（税別）' : '（税込）')));
  }
});

test('Official homepage and relevant service guides link directly to the LINE page', () => {
  assert.match(home, /href="(?:https:\/\/bantex\.jp\/)?line\.html"/);
  for (const slug of ['ai-automation-nagoya', 'ai-staff-nagoya', 'instagram-auto-posting']) {
    const source = read('seo/services/' + slug + '.html');
    assert.ok(source.includes('href="' + url + (slug === 'instagram-auto-posting' ? '#instagram' : '') + '"'));
  }
});

test('The BANTEX catalogue connects all LINE plans to the demos and the same labour service', () => {
  const lp = read('roumu-ai.html');
  const ids = [...html.matchAll(/class="choice" href="#([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(ids, plans.map(([id]) => id));
  assert.equal(structured(lp).provider['@id'], structured(home)['@id']);
  assert.ok(html.includes('LINEでできる<em>5つのこと'));
  assert.ok(html.includes('労務AIの月額料金（税別）'));
  for (const [i,limit] of [20,50,100].entries()) {
    const price = structured(lp).offers[i].price.toLocaleString('ja-JP');
    assert.ok(html.includes(limit + '人まで ' + price + '円'));
  }
  for (const id of ['demo','report','price']) {
    assert.ok(html.includes('href="roumu-ai.html#' + id + '"'));
    assert.ok(lp.includes('id="' + id + '"'));
  }
  const list = read('seo/services/index.html');
  assert.equal(structured(list).itemListElement.filter(i=>i.item.url==='https://bantex.jp/roumu-ai.html').length,1);
  assert.ok(list.includes('href="https://bantex.jp/roumu-ai.html"'));
});
