import base64,sys,os,time
from playwright.sync_api import sync_playwright
names=sys.argv[1].split(','); w=sys.argv[2] if len(sys.argv)>2 else '2400'
os.makedirs('cgout',exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':800,'height':450}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type in('error','warning') else None)
    pg.goto(f'http://127.0.0.1:8765/cg.html?w={w}'); pg.wait_for_function('window.ready',timeout=30000)
    for n in names:
        t=time.time(); fem=n.endswith('_f'); k=n[:-2] if fem else n; u=pg.evaluate(f"renderCG('{k}',{'true' if fem else 'false'})"); open(f'cgout/{n}.png','wb').write(base64.b64decode(u.split(',')[1])); print(n,round(time.time()-t,1),'s')
    print(errs[:5]); b.close()
