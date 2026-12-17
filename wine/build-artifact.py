#!/usr/bin/env python3
"""claude.ai のアーティファクト用に、アプリを1枚のHTMLにまとめる。
使い方: python3 build-artifact.py 出力先.html"""
import base64, pathlib, re, sys

here = pathlib.Path(__file__).parent
read = lambda n: (here / n).read_text(encoding="utf-8")
html = read("index.html")
body = html[html.index("<body>") + 6 : html.index('<script src="wines.js">')]
hero = "data:image/jpeg;base64," + base64.b64encode((here / "hero.jpg").read_bytes()).decode()
app = read("app.js").replace("const DEFAULT_HERO = 'hero.jpg';", f"const DEFAULT_HERO = '{hero}';")
assert hero in app, "DEFAULT_HERO の行が見つかりません"
# 写真も1枚の HTML に埋め込む
labels = re.sub(r"'(labels/[\w-]+\.jpg)'", lambda m: "'data:image/jpeg;base64," + base64.b64encode((here / m[1]).read_bytes()).decode() + "'", read("labels.js"))
assert "'labels/" not in labels, "埋め込めていない写真があります"
js = (read("wines.js") + "\n" + labels + "\n" + app).replace("</script", "<\\/script")
# 公開中のアーティファクトと同じ土台。上下の余白(ノッチなど)はここで空ける
head = (
    '<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover">'
    "<style>:root{color-scheme:light;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}"
    "html{scroll-padding-top:env(safe-area-inset-top,0px)}body{margin:0;padding:0;font:14px -apple-system,BlinkMacSystemFont,sans-serif;background:#fff;color:#000}"
    "img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}</style></head><body>\n"
)
about = (
    "毎週木曜の朝に、週末に飲むワインを1本すすめるアプリ。好み・予算・料理・天気から選び、宝箱を開けると今週の1本が現れる。"
    "手がかりから当てる推理、集めたワインのコレクションと図鑑、ソムリエランク、お店の棚の写真から代わりを選ぶ機能がある。"
    "開くと、暗い壁の金の額の絵がトップの写真へ広がる。ワイン選び、ワイン記録、ソムリエ。"
)
out = (
    f"{head}<title>木曜のソムリエ</title>\n"
    f'<meta name="claude:search" content="{about}">\n'
    '<meta name="claude:viewport-fit-sides" content="cover">\n'
    f"<style>\n{read('style.css')}</style>\n{body}<script>\n{js}</script>\n</body></html>\n"
)
pathlib.Path(sys.argv[1]).write_text(out, encoding="utf-8")
print(len(out.encode()), "bytes")
