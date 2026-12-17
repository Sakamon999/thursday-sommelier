// 本物のボトル写真と、その出典。
// 載せてよいのは、作者が再利用を許している写真(クリエイティブ・コモンズの BY / BY-SA)だけ。通販サイトやメーカーの画像は許しが無いので入れない。
// 加えるときは、ラベルの文字が銘柄・ぶどう・等級まで同じかを目で確かめる(同じ生産者の別のワインが混ざりやすい)。
// 写真は切り抜きと縮小をしている。BY-SA の写真は、切り抜いたものも同じ条件で再利用できる。
// L(写真, 幅, 高さ, 作者, 条件, 入手先, 元のページ)
const L = (img, w, h, by, lic, from, page) => ({ img, w, h, by, lic: 'CC ' + lic, licUrl: `https://creativecommons.org/licenses/${lic.toLowerCase().replace(' ', '/')}/`, from, page });

window.LABELS = {
  "diablo-cs": L('labels/diablo-cs.jpg', 461, 973, "Tnarik Innael", "BY-SA 2.0", "Flickr", "https://www.flickr.com/photos/80075387@N00/2295384461"),
  "conosur-pn": L('labels/conosur-pn.jpg', 480, 706, "Open Food Facts の投稿者", "BY-SA 3.0", "Open Food Facts", "https://world.openfoodfacts.org/product/3351650000078"),
  "yellowtail-shiraz": L('labels/yellowtail-shiraz.jpg', 420, 1000, "Open Food Facts の投稿者", "BY-SA 3.0", "Open Food Facts", "https://world.openfoodfacts.org/product/9322214006229"),
  "woodbridge-cs": L('labels/woodbridge-cs.jpg', 480, 928, "Open Food Facts の投稿者", "BY-SA 3.0", "Open Food Facts", "https://world.openfoodfacts.org/product/5010186016172"),
  "trapiche-malbec": L('labels/trapiche-malbec.jpg', 207, 492, "Sebástian Freire", "BY-SA 2.0", "Flickr", "https://www.flickr.com/photos/98668825@N00/9110659697"),
  "catena-malbec": L('labels/catena-malbec.jpg', 420, 1000, "Lu5dwt1", "BY-SA 4.0", "Wikimedia Commons", "https://commons.wikimedia.org/wiki/File:Foto_catena_malbec.jpg"),
  "sangre-de-toro": L('labels/sangre-de-toro.jpg', 420, 1000, "Gordito1869", "BY-SA 4.0", "Wikimedia Commons", "https://commons.wikimedia.org/wiki/File:Sangre_de_Toro_(Stierblut),_Wein_des_spanischen_Winzers_MIGUEL_TORRES.jpg"),
  "santa-cristina": L('labels/santa-cristina.jpg', 422, 900, "Open Food Facts の投稿者", "BY-SA 3.0", "Open Food Facts", "https://world.openfoodfacts.org/product/8001935361404"),
  "belleruche-rouge": L('labels/belleruche-rouge.jpg', 480, 585, "Open Food Facts の投稿者", "BY-SA 3.0", "Open Food Facts", "https://world.openfoodfacts.org/product/3391180025042"),
  "guigal-cdr": L('labels/guigal-cdr.jpg', 480, 820, "Open Food Facts の投稿者", "BY-SA 3.0", "Open Food Facts", "https://world.openfoodfacts.org/product/3536650501002"),
  "duboeuf-bv": L('labels/duboeuf-bv.jpg', 480, 632, "Open Food Facts の投稿者", "BY-SA 3.0", "Open Food Facts", "https://world.openfoodfacts.org/product/3351650000078"),
  "koonunga-sc": L('labels/koonunga-sc.jpg', 416, 850, "Open Food Facts の投稿者", "BY-SA 3.0", "Open Food Facts", "https://world.openfoodfacts.org/product/9310297010905"),
  "villamaria-sb": L('labels/villamaria-sb.jpg', 420, 1000, "Open Food Facts の投稿者", "BY-SA 3.0", "Open Food Facts", "https://world.openfoodfacts.org/product/9414416305528"),
  "cloudybay-sb": L('labels/cloudybay-sb.jpg', 420, 1000, "Jonathan Harker", "BY-SA 4.0", "Wikimedia Commons", "https://commons.wikimedia.org/wiki/File:NZ_Sauvignon_Blanc_wines.jpg"),
  "kj-chardonnay": L('labels/kj-chardonnay.jpg', 480, 825, "Open Food Facts の投稿者", "BY-SA 3.0", "Open Food Facts", "https://world.openfoodfacts.org/product/0081584013105"),
  "trimbach-riesling": L('labels/trimbach-riesling.jpg', 420, 1000, "Michal Osmenda", "BY 2.0", "Wikimedia Commons", "https://commons.wikimedia.org/wiki/File:2009_Trimbach_Riesling_(8130797570).jpg"),
  "freixenet-negro": L('labels/freixenet-negro.jpg', 420, 1000, "Michal Osmenda", "BY 2.0", "Wikimedia Commons", "https://commons.wikimedia.org/wiki/File:Freixenet_Cordon_Negro_Cava_(8600473487).jpg"),
  "zonin-prosecco": L('labels/zonin-prosecco.jpg', 480, 733, "Open Food Facts の投稿者", "BY-SA 3.0", "Open Food Facts", "https://world.openfoodfacts.org/product/8002235835527"),
  "moet-imperial": L('labels/moet-imperial.jpg', 420, 1000, "Dominic Lockyer", "BY 2.0", "Wikimedia Commons", "https://commons.wikimedia.org/wiki/File:Mo%C3%ABt_%26_Chandon_Brut_Imp%C3%A9rial_bottle_(Fareham_Wine).jpg"),
  "veuve-yellow": L('labels/veuve-yellow.jpg', 420, 1000, "Renzo Grosso", "BY-SA 3.0", "Wikimedia Commons", "https://commons.wikimedia.org/wiki/File:Veuve_Clicquot_-_bottle.jpg"),
  "mateus-rose": L('labels/mateus-rose.jpg', 480, 715, "Open Food Facts の投稿者", "BY-SA 3.0", "Open Food Facts", "https://world.openfoodfacts.org/product/5949096045180"),
  "whispering-angel": L('labels/whispering-angel.jpg', 420, 1000, "Open Food Facts の投稿者", "BY-SA 3.0", "Open Food Facts", "https://world.openfoodfacts.org/product/3666140010872"),
};
