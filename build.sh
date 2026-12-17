#!/bin/bash
# 构建：经典引擎（src/js/*.js）+ Phaser 章节（app/src/*.ts）→ 一个可直接打开的 index.html
set -e
cd "$(dirname "$0")"
{ echo "{"; for f in src/js/*.js; do cat "$f"; echo; done; echo "}"; } > app/src/legacy.gen.js
node --check app/src/legacy.gen.js
{ echo '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">';
  cat src/shell.html; echo '<script type="module" src="./src/main.ts"></script></body></html>'; } > app/index.html
(cd app && npx tsc --noEmit && npx vite build --logLevel warn)
cp app/dist/index.html index.html
echo "built index.html ($(wc -c < index.html) bytes)"
