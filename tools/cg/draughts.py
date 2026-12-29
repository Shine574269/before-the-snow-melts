# renders the draughts board and its pieces. python3 draughts.py <address of a served folder with draughts.html and node_modules/three> <repo> <chrome>
import base64, io, sys
from PIL import Image
from playwright.sync_api import sync_playwright
url, repo, chrome = sys.argv[1:4]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=chrome, args=['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    g = b.new_page(); g.on('pageerror', lambda e: print(e)); g.on('console', lambda m: m.type == 'error' and print(m.text)); g.goto(url + '/draughts.html'); g.wait_for_function('window.ready')
    for f, n, size, q in (('board', 'draughts', (1920, 1080), 80), ('men', 'draughts_men', (768, 192), 88)):
        im = Image.open(io.BytesIO(base64.b64decode(g.evaluate(f + '()').split(',')[1]))); im = im.convert('RGB' if f == 'board' else 'RGBA').resize(size, Image.LANCZOS); im.save(f'{repo}/assets/bg/{n}.webp', quality=q, method=6)
    b.close()
