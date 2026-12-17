# 画面テスト

Playwright でアプリを実際のブラウザで開いて、主な機能が動くかを確かめます。日付は `?now=` で切り替え、天気の取得は止めて、毎回同じ結果になるようにしています。

## はじめて動かすとき

```
cd wine/tests
npm install
npx playwright install chromium
```

## 実行

```
npm test              # すべて
node run.js hunt      # 1つだけ(schedule / hunt / stores / shelf / game / mascot / opening / labels / layout)
```

パソコンに入っている Chrome で動かすときは、頭に `PW_CHANNEL=chrome` を付けます(`npx playwright install chromium` は要りません)。

最後に「OK の件数 / 全件数」が出ます。NG があると終了コードが 1 になります。確認に使った画面は `tests/out/` に保存されます(Git には入りません)。

## 中身

| ファイル | 確かめること |
| --- | --- |
| schedule.test.js | 木曜の公開、ネット注文の締切、カレンダー、金曜公開時代の記録の引き継ぎ |
| hunt.test.js | 手がかり、宝箱、レア度、発見と称号、コレクション、図鑑 |
| stores.test.js | いつものお店の登録、あった/なかった、削除、全銘柄の地図と通販のリンク |
| shelf.test.js | 棚の写真から代わりを探す(claude.ai 版は Claude の応答をまねる)、棚で見つけたワインの記録 |
| game.test.js | 推理、金の宝箱、ポイント、ランクアップ、演出オフ |
| mascot.test.js | ヴィノのひとこと、成長、ランクアップ画面 |
| opening.test.js | オープニングが1日1回だけ出る、押すと閉じる、出さない条件、額の絵がトップの写真に重なる |
| labels.test.js | ボトル写真の出典と条件、全銘柄での表示、拡大、写真が読めないとき、claude.ai 版への埋め込み |
| layout.test.js | 幅 320 / 390 / 1100px とダークモードで全タブがはみ出さないか |

棚の写真のテストには、リポジトリにある `hero.jpg` を使います。
