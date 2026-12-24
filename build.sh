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
# test build: same game plus a chapter-jump panel (own save, no shared leaderboard)
python3 - <<'PY'
s=open('index.html',encoding='utf-8').read()
i=s.index('<head>')+6
open('test.html','w',encoding='utf-8').write(s[:i]+'<script>window.__DEV=true</script>'+s[i:])
PY
echo "built index.html ($(wc -c < index.html) bytes)"
