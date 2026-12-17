#!/bin/bash
# 把 src/ 里的外壳和脚本拼成一个可以直接打开的 index.html
set -e
cd "$(dirname "$0")"
{ echo "{"; for f in src/js/*.js; do cat "$f"; echo; done; echo "}"; } > /tmp/btsm_all.js
node --check /tmp/btsm_all.js
{ echo '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">';
  cat src/shell.html; echo "<script>"; cat /tmp/btsm_all.js; echo "</script></body></html>"; } > index.html
echo "built index.html ($(wc -c < index.html) bytes)"
