import time,base64,sys,os
from playwright.sync_api import sync_playwright
names=sys.argv[1].split(','); out=sys.argv[2]; os.makedirs(out,exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto('http://127.0.0.1:8765/index.html'); pg.wait_for_function('window.ready',timeout=20000)
    for n in names:
        u=pg.evaluate(f"renderModel('{n}')"); open(os.path.join(out,n+'.png'),'wb').write(base64.b64decode(u.split(',')[1]))
    print('done',len(names),errs[:3]); b.close()
