// オープニング: 1日1回だけ出る、閉じられる、額の絵がトップの写真にぴったりつながる、出さない条件
const { openAt, check, overflow, shot } = require('./lib');
const MON = '2026-12-14T09:00', THU = '2026-12-17T09:00';
const showing = p => p.locator('.opening').count().then(n => n === 1);
const ready = p => p.waitForFunction(() => { const e = document.querySelector('.opening'); return e && e.getAnimations({ subtree: true }).length > 5; });
// 動きを、始まりから t ミリ秒の所で止める
const stopAt = (p, t) => p.evaluate(t => document.querySelector('.opening').getAnimations({ subtree: true }).forEach(a => { a.pause(); a.currentTime = t; }), t);
const gone = p => p.waitForFunction(() => !document.querySelector('.opening'), null, { timeout: 6000 }).then(() => true, () => false);

module.exports = async (browser, base) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  let p = await openAt(browser, base, MON, { ctx, opening: true });
  check('その日の最初に開くと出る', await showing(p));
  check('名札にアプリの名前', (await p.locator('.op-plate').textContent()).includes('木曜のソムリエ'));
  check('読み上げでは下の画面を読む', await p.locator('.opening').getAttribute('aria-hidden') === 'true');
  check('待つだけでホームになる', await gone(p));
  await p.waitForTimeout(1900);
  check('終わると見出しが見える', await p.locator('.scene h2').evaluate(e => getComputedStyle(e).opacity) === '1');
  p = await openAt(browser, base, '2026-12-14T21:00', { ctx, opening: true });
  check('同じ日の2回目は出ない', !await showing(p));
  p = await openAt(browser, base, '2026-12-15T07:00', { ctx, opening: true });
  check('次の日はまた出る', await showing(p));
  await p.mouse.click(195, 400);
  check('押すとすぐ閉じる', await p.waitForFunction(() => !document.querySelector('.opening'), null, { timeout: 900 }).then(() => true, () => false));
  check('押しても下のボタンは動かない', (await p.locator('.tabs button.on').textContent()).includes('今週の1本') && !await p.locator('#dlg[open]').count());
  await p.click('.tabs [data-tab=settings]');
  await p.click('[data-act=opening]');
  check('設定からもう一度見られる', await showing(p));
  await ready(p); await p.keyboard.press('Escape');
  check('キーでも閉じる', await gone(p));
  await p.click('.tabs [data-tab=settings]');
  await p.click('[data-act=fx]');
  check('演出オフなら「見る」ボタンも出ない', await p.locator('[data-act=opening]').count() === 0);
  p = await openAt(browser, base, '2026-12-16T07:00', { ctx, opening: true });
  check('演出オフなら出ない', !await showing(p));
  check('エラーなし', !p.errors.length, p.errors);
  await ctx.close();

  const calm = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  p = await openAt(browser, base, MON, { ctx: calm, opening: true });
  check('動きを減らす設定なら出ない', !await showing(p));
  await calm.close();

  for (const [w, h] of [[320, 568], [390, 844], [844, 390], [1100, 800]]) {
    p = await openAt(browser, base, THU, { viewport: { width: w, height: h }, opening: true });
    await ready(p); await stopAt(p, 2700);
    const r = await p.evaluate(() => {
      const box = q => { const b = document.querySelector(q).getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom }; };
      return { lamp: box('.op-lamp'), frame: box('.op-frame'), plate: box('.op-plate') };
    });
    const inside = b => b.l >= 0 && b.t >= 0 && b.r <= w && b.b <= h;
    check(`幅${w}x${h}・照明と額と名札が画面に収まり、重ならない`, Object.values(r).every(inside) && r.frame.b < r.plate.t, r);
    await shot(p, `opening-${w}`);
    await stopAt(p, 3539.9);
    const gap = await p.evaluate(() => {
      const a = document.querySelector('.op-art').getBoundingClientRect(), s = document.querySelector('.scene').getBoundingClientRect();
      return Math.max(...['left', 'top', 'width', 'height'].map(k => Math.abs(a[k] - s[k])));
    });
    check(`幅${w}x${h}・絵がトップの写真に重なる`, gap < 1, gap);
    check(`幅${w}x${h}・はみ出しなし`, await overflow(p) <= 0);
    check(`幅${w}x${h}・エラーなし`, !p.errors.length, p.errors);
  }
  check('木曜は宝箱が届いたと知らせる', (await p.locator('.op-plate').textContent()).includes('宝箱が届いています'));
};
