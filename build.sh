#!/bin/bash
# 构建：经典引擎（src/js/*.js）+ Phaser 章节（app/src/*.ts）→ 一个可直接打开的 index.html
# 中英双语：tools/i18n.py 把每个中文字面量改写成 (__EN ? 英文 : 中文)，字典在 tools/i18n_en.json
set -e
cd "$(dirname "$0")"
{ echo "{"; for f in src/js/*.js; do cat "$f"; echo; done; echo "}"; } > app/src/legacy.gen.js
python3 tools/i18n.py js app/src/legacy.gen.js app/src/legacy.gen.js
node --check app/src/legacy.gen.js
python3 tools/i18n.py shell src/shell.html app/shell.gen.html
{ echo '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">';
  cat app/shell.gen.html; echo '<script type="module" src="./src_i18n/main.ts"></script></body></html>'; } > app/index.html
rm app/shell.gen.html
(cd app && npx tsc --noEmit)
python3 tools/i18n.py tree app/src app/src_i18n
(cd app && npx vite build --logLevel warn)
rm -rf app/src_i18n
cp app/dist/index.html index.html
# the bundler puts the big inlined script before <head>, which pushes <meta charset> 8 MB down the file;
# browsers only look for it in the first 1 KB, so put it right at the top (otherwise a server that sends no charset garbles the Chinese text)
python3 - <<'PY'
import hashlib,json
s=open('index.html',encoding='utf-8').read()
# the "what's new" list and the version (a fingerprint of the page, so it changes by itself) go at the very top: open pages read just that part
news=json.load(open('src/whatsnew.json',encoding='utf-8'))
for n in news: assert n.get('date') and n.get('zh') and n.get('en'), 'src/whatsnew.json: every entry needs date, zh and en'
nj=json.dumps(news,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c').replace('*/','*\\/')
wx=open('src/wechat.js',encoding='utf-8').read() # the "open in your browser" note for WeChat must show before the big script has loaded
ver=hashlib.sha256((s+nj+wx).encode()).hexdigest()[:12]
top='<script>window.__VER="'+ver+'";window.__NEWS='+nj+'/*END*/</script>'
m='<meta charset="utf-8">'
s=s.replace(m,'',1)
i=s.index('>',s.lower().index('<html'))+1
open('index.html','w',encoding='utf-8').write(s[:i]+m+top+'<script>'+wx+'</script>'+s[i:])
PY
# test build: same game plus a chapter-jump panel (own save, no shared leaderboard)
python3 - <<'PY'
s=open('index.html',encoding='utf-8').read()
i=s.index('<head>')+6
open('test.html','w',encoding='utf-8').write(s[:i]+'<script>window.__DEV=true</script>'+s[i:])
PY
echo "built index.html ($(wc -c < index.html) bytes)"
