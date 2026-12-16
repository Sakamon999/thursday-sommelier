// いつものお店: 登録、重複、あった/なかった、図鑑の表示、削除
const { openAt, check, overflow, shot } = require('./lib');
module.exports = async (browser, base) => {
  const p = await openAt(browser, base, '2026-12-03T09:00');
  await p.click('[data-act=open]'); await p.waitForTimeout(100);
  check('未登録なら登録の案内', await p.locator('button.linkbtn', { hasText: 'お店を登録する' }).count() === 1);
  await p.click('[data-tab=settings]');
  await p.click('[data-act=storechain][data-v=カルディ]');
  check('チェーン名を入力欄に入れる', (await p.inputValue('#storeName')) === 'カルディ ');
  await p.type('#storeName', 'テスト1号店'); await p.click('[data-act=storeadd]');
  await p.fill('#storeName', '成城石井 テスト店'); await p.press('#storeName', 'Enter');
  await p.fill('#storeName', '成城石井 テスト店'); await p.click('[data-act=storeadd]');
  check('同じ店は二重に登録しない', (await p.locator('#toast').textContent()).includes('すでに'));
  check('2店が登録される', await p.locator('[data-act=storedel]').count() === 2);

  await p.click('[data-tab=home]');
  check('今週の1本にお店の行が出る', await p.locator('.storerow').count() === 2);
  await p.click('.storerow >> nth=0 >> [data-ok="1"]');
  check('「あった」を記録', (await p.locator('.storerow').first().locator('.small').textContent()).includes('あった'));
  check('理由に「いつものお店」', (await p.locator('.why li').allTextContents()).some(x => x.includes('いつものお店')));
  await p.click('.storerow >> nth=0 >> [data-ok="1"]');
  check('もう一度押すと取り消し', (await p.locator('.storerow').first().locator('.small').textContent()).includes('未確認'));
  const before = await p.locator('.hero h2').first().textContent();
  await p.click('.storerow >> nth=1 >> [data-ok="0"]');
  check('「なかった」で記録される', (await p.locator('#toast').textContent()).includes('記録しました'), before);
  await p.click('.storerow >> nth=0 >> [data-ok="1"]');
  await p.click('[data-tab=book]');
  check('図鑑に「…にあった」', (await p.locator('.row .status-ok').allTextContents()).some(t => t.includes('にあった')));

  await p.click('[data-tab=settings]');
  await p.click('[data-act=storedel] >> nth=0'); await p.click('[data-no]');
  check('削除はやめられる', await p.locator('[data-act=storedel]').count() === 2);
  await p.click('[data-act=storedel] >> nth=0'); await p.click('[data-yes]');
  check('確認して削除', await p.locator('[data-act=storedel]').count() === 1);
  check('はみ出しなし', await overflow(p) === 0);
  check('エラーなし', !p.errors.length, p.errors);

  // 地図と通販のリンク。「売り切れだった」で全部の銘柄を順に出して、画面のリンクを集める
  const all = await openAt(browser, base, '2026-12-17T08:00', { init: () => localStorage.setItem('friday-sommelier.v1', JSON.stringify({ settings: { min: 0, max: 20000, channels: ['super', 'conv', 'shop', 'online'] } })) });
  await all.click('[data-act=open]'); await all.waitForTimeout(100);
  const seen = {};
  for (let n = 0; n < 80 && await all.locator('[data-act=soldout]').count(); n++) {
    const x = await all.evaluate(() => { const b = document.querySelector('[data-act=soldout]'), w = WINES.find(y => y.id === b.dataset.v);
      return { id: w.id, name: w.name, producer: w.producer, ch: w.ch, links: [...document.querySelectorAll('.route a')].map(a => [a.textContent, a.href]) }; });
    seen[x.id] = x;
    await all.locator('[data-act=soldout]').click();
  }
  const list = Object.values(seen), total = await all.evaluate(() => WINES.length);
  check('全部の銘柄のリンクを集めた', list.length === total, `${list.length} / ${total}`);
  const map = x => x.links.filter(l => l[1].includes('google.com')).map(l => ({ label: l[0], u: new URL(l[1]) }));
  const word = m => m.u.searchParams.get('query');
  const shops = list.map(x => [x.links.find(l => l[1].includes('amazon')), x.links.find(l => l[1].includes('rakuten')), x]).filter(y => y[0]).map(([a, b, x]) =>
    ({ x, amazon: new URL(a[1]).searchParams.get('k'), rakuten: decodeURIComponent(b[1].split('/mall/')[1].slice(0, -1)) }));
  const ngMap = list.filter(x => map(x).length !== x.ch.filter(c => c !== 'online').length || !map(x).every(m => m.u.pathname === '/maps/search/' && m.u.searchParams.get('api') === '1' && word(m))).map(x => x.id);
  check('地図は Google 公式の形で、言葉が入る', !ngMap.length, ngMap);
  const words = [...new Set(list.flatMap(x => map(x).map(m => `${m.label}=${word(m)}`)))].sort();
  check('地図で探す言葉とボタンの文字が合う', JSON.stringify(words) === JSON.stringify(['近くのコンビニを地図で探す=コンビニ', '近くのスーパーを地図で探す=スーパー', '近くのセブン-イレブンを地図で探す=セブン-イレブン', '近くの酒屋を地図で探す=ワイン 酒屋'].sort()), words);
  check('ヨセミテ・ロードはセブン-イレブンを探す', map(seen['yosemite-red'] || { links: [] }).some(m => word(m) === 'セブン-イレブン'));
  const ngShop = shops.filter(y => y.amazon !== y.rakuten || !y.amazon.includes(y.x.name) || !y.amazon.includes(y.x.producer) || y.amazon.includes(`${y.x.producer} ${y.x.producer}`)).map(y => y.x.id);
  check('通販の検索語は作り手と銘柄が1回ずつ', shops.length > 0 && !ngShop.length, ngShop);
  check('エラーなし(全銘柄)', !all.errors.length, all.errors);

  // 今日の画面のボタンから、その形のリンクが開く
  const t = await openAt(browser, base, '2026-12-17T08:00', { viewport: { width: 320, height: 700 } });
  await t.click('[data-act=open]'); await t.waitForTimeout(100);
  const a = t.locator('.route a', { hasText: '近くの' });
  check('ボタンに探すお店の種類が出る', (await a.allTextContents()).every(x => /^近くの(酒屋|スーパー|コンビニ|セブン-イレブン)を地図で探す$/.test(x)) && await a.count() > 0, await a.allTextContents());
  check('ボタンのリンクが公式の形', (await a.evaluateAll(els => els.map(e => e.href))).every(h => h.startsWith('https://www.google.com/maps/search/?api=1&query=')));
  check('幅320でもはみ出しなし', await overflow(t) === 0);
  await t.locator('.route').first().scrollIntoViewIfNeeded();
  await shot(t, 'stores-links-320');
  check('エラーなし(今日の画面)', !t.errors.length, t.errors);
};
