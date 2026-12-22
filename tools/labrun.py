import base64
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    for layer in ['bg','front']:
        pg=b.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        pg.goto('http://127.0.0.1:8765/cg.html?w=640'); pg.wait_for_function('window.ready')
        u,m=pg.evaluate(f"renderLab('{layer}')"); open(f'cgout/lab_{layer}.png','wb').write(base64.b64decode(u.split(',')[1])); print(layer,errs); open('cgout/labmarks.json','w').write(m); pg.close()
    print(m); b.close()
