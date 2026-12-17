// ボトル写真: 出典の一覧の正しさ、全銘柄での表示、拡大、写真が読めないとき、claude.ai 版への埋め込み
const fs = require('fs'), os = require('os'), path = require('path');
const { execFileSync } = require('child_process');
const { openAt, check, overflow, shot, ROOT } = require('./lib');
const NOW = '2026-12-17T08:00';
const init = () => localStorage.setItem('friday-sommelier.v1', JSON.stringify({ settings: { min: 0, max: 20000, channels: ['super', 'conv', 'shop', 'online'] } }));

module.exports = async (browser, base) => {
  const p = await openAt(browser, base, NOW, { init });
  const { labels, ids } = await p.evaluate(() => ({ labels: window.LABELS, ids: window.WINES.map(w => w.id) }));
  const keys = Object.keys(labels);
  check('写真はすべて実在する銘柄のもの', keys.length > 0 && keys.every(k => ids.includes(k)), keys.filter(k => !ids.includes(k)));
  check('条件は再利用できるもの(CC BY / BY-SA)だけ', keys.every(k => /^CC BY(-SA)? [234]\.0$/.test(labels[k].lic)), keys.filter(k => !/^CC BY(-SA)? [234]\.0$/.test(labels[k].lic)));
  check('作者と元のページがそろっている', keys.every(k => labels[k].by && /^https:\/\/(www\.flickr\.com|commons\.wikimedia\.org|world\.openfoodfacts\.org)\//.test(labels[k].page)));
  const files = fs.readdirSync(path.join(ROOT, 'labels')).filter(f => f.endsWith('.jpg')).sort();
  check('出典のない写真が置かれていない', JSON.stringify(files) === JSON.stringify(keys.map(k => k + '.jpg').sort()), files);

  // 「売り切れだった」で全部の銘柄を順に出す
  await p.click('[data-act=open]'); await p.waitForTimeout(100);
  const seen = {};
  for (let i = 0; i < ids.length + 5; i++) {
    const b = p.locator('[data-act=soldout]'); if (!await b.count()) break;
    const id = await b.first().getAttribute('data-v'); if (seen[id]) break;
    await p.waitForFunction(() => { const m = document.querySelector('.labelimg'); return !m || m.complete; });
    seen[id] = await p.evaluate(() => {
      const m = document.querySelector('.hero-head .labelimg'), c = document.querySelector('.hero-head .cap');
      return { photo: !!m, ok: !!m && m.naturalWidth > 0, wide: m ? m.getBoundingClientRect().width : 0, pic: !!document.querySelector('.hero-head svg.bottle'), cap: c.textContent, links: [...c.querySelectorAll('a')].map(a => a.href), over: document.documentElement.scrollWidth - innerWidth };
    });
    await b.first().click(); await p.waitForTimeout(40);
  }
  const all = Object.entries(seen), real = all.filter(([, v]) => v.photo), pics = all.filter(([, v]) => !v.photo);
  check('全銘柄を順に出せた', all.length === ids.length, `${all.length}/${ids.length}`);
  check('写真のある銘柄は、すべて写真が読み込めて表示される', real.length === keys.length && real.every(([k, v]) => labels[k] && v.ok && v.wide >= 90), real.filter(([, v]) => !v.ok || v.wide < 90));
  check('写真のそばに作者と条件のリンクが出る', real.every(([k, v]) => v.cap.includes(labels[k].by) && v.cap.includes(labels[k].lic) && v.links.length === 2));
  check('写真のない銘柄は、絵であることを書く', pics.every(([, v]) => v.pic && v.cap.includes('絵はイメージです')));
  check('写真のない銘柄から楽天の写真を見られる(通販で買えるもの)', pics.filter(([, v]) => !v.links.some(u => u.startsWith('https://search.rakuten.co.jp/'))).every(([k]) => k === 'yosemite-red'), pics.filter(([, v]) => !v.links.length).map(([k]) => k));
  check('どの銘柄でもはみ出しなし', all.every(([, v]) => v.over <= 0), all.filter(([, v]) => v.over > 0).map(([k]) => k));
  check('エラーなし', !p.errors.length, p.errors);

  // 写真のある銘柄が出るまで進めて、拡大と閉じる
  const until = async (q, want) => { for (let i = 0; i < ids.length && (await q.locator('.labelimg').count() > 0) !== want; i++) { await q.locator('[data-act=soldout]').first().click(); await q.waitForTimeout(40); } };
  for (const [w, scheme] of [[320, 'light'], [390, 'light'], [390, 'dark']]) {
    const q = await openAt(browser, base, NOW, { init, viewport: { width: w, height: 844 }, colorScheme: scheme });
    await q.click('[data-act=open]'); await q.waitForTimeout(100); await until(q, true);
    await q.locator('.hero').scrollIntoViewIfNeeded(); await q.evaluate(() => { document.querySelector('.hero').scrollIntoView(); scrollBy(0, -70); }); await q.waitForTimeout(1300);
    await shot(q, `labels-${w}-${scheme}`);
    const small = (await q.locator('.labelimg').boundingBox()).width;
    await q.click('.labelbtn'); await q.waitForTimeout(150);
    const big = await q.evaluate(() => { const d = document.querySelector('#dlg'), m = d.querySelector('.labelbig'), r = m.getBoundingClientRect(); return { open: d.open, w: r.width, h: r.height, ok: m.naturalWidth > 0, text: d.textContent, ring: getComputedStyle(document.activeElement).outlineStyle }; });
    check(`幅${w}px・${scheme === 'dark' ? 'ダーク' : 'ライト'}: 押すと大きな写真と出典が出る`, big.open && big.ok && big.w > small * 1.5 && big.w <= w && big.text.includes('CC BY') && big.text.includes('切り抜きと縮小') && big.ring === 'none', big);
    await shot(q, `labels-${w}-${scheme}-big`);
    await q.click('#dlg [data-close]');
    check(`幅${w}px・${scheme === 'dark' ? 'ダーク' : 'ライト'}: 閉じられて、はみ出しなし`, !await q.evaluate(() => document.querySelector('#dlg').open) && await overflow(q) <= 0);
    if (w === 390 && scheme === 'light') { await until(q, false); await q.evaluate(() => { document.querySelector('.hero').scrollIntoView(); scrollBy(0, -70); }); await q.waitForTimeout(300); await shot(q, 'labels-390-none'); }
  }

  // 写真が読めないとき(オフラインなど)は絵に戻る
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.route('**/labels/*.jpg', r => r.abort());
  const off = await openAt(browser, base, NOW, { init, ctx });
  await off.click('[data-act=open]'); await off.waitForTimeout(100);
  let back = false;
  for (let i = 0; i < ids.length && !back; i++) { const id = await off.locator('[data-act=soldout]').first().getAttribute('data-v'); if (labels[id]) { await off.waitForTimeout(200); back = await off.locator('.hero-head .labelpic.real svg.bottle').count() === 1 && await off.locator('.labelimg').count() === 0; break; } await off.locator('[data-act=soldout]').first().click(); await off.waitForTimeout(40); }
  check('写真が読めないときは絵に戻る', back);

  // claude.ai 版の1枚にまとめたファイルには、写真も中に入る
  const out = path.join(os.tmpdir(), `sommelier-${process.pid}.html`);
  execFileSync('python3', [path.join(ROOT, 'build-artifact.py'), out]);
  const html = fs.readFileSync(out, 'utf8'); fs.unlinkSync(out);
  check('claude.ai 版に全部の写真が埋め込まれる', !html.includes("'labels/") && (html.match(/L\('data:image\/jpeg;base64,/g) || []).length === keys.length);
};
