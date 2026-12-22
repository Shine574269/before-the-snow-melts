import base64,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    pg.goto('http://127.0.0.1:8765/cg.html?w=640'); pg.wait_for_function('window.ready')
    for n in sys.argv[1].split(','):
        u=pg.evaluate(f"renderSky('{n}')"); open(f'cgout/sky_{n}.png','wb').write(base64.b64decode(u.split(',')[1]))
    print(errs); b.close()
