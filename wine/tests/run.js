// 使い方: cd wine/tests && npm install && npx playwright install chromium && npm test
// 1つだけ動かす: node run.js hunt
const { chromium } = require('playwright');
const { startServer, results, setSuite, check } = require('./lib');

const SUITES = ['schedule', 'hunt', 'stores', 'shelf', 'game', 'mascot', 'opening', 'labels', 'layout'];

(async () => {
  const only = process.argv.slice(2);
  const server = await startServer();
  const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined }); // PW_CHANNEL=chrome で、入っている Chrome を使う
  for (const name of SUITES.filter(s => !only.length || only.includes(s))) {
    setSuite(name);
    try { await require(`./${name}.test.js`)(browser, server.url); }
    catch (e) { check('テストが最後まで動く', false, e.message.split('\n')[0]); }
  }
  await browser.close(); server.close();
  const ng = results.filter(r => !r.ok);
  console.log(`\n${results.length - ng.length} / ${results.length} 件 OK${ng.length ? `、${ng.length} 件 NG` : ''}`);
  console.log('画面の記録: tests/out/');
  process.exit(ng.length ? 1 : 0);
})();
