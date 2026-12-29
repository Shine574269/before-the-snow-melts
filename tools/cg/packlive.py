# picture + movement map -> assets/cg/<name>.webp and assets/cg/live/<name>.webp (three grey maps side by side), and the focus table in 03d_live.js
import sys,glob,os,json,re
from PIL import Image
src,repo=sys.argv[1:3];out=repo+'/assets/cg';os.makedirs(out+'/live',exist_ok=True);F={}
for f in sorted(glob.glob(src+'/*.aux.png')):
    n=os.path.basename(f)[:-8];a=Image.open(f).convert('RGB');w,h=a.size;W=Image.new('L',(w*3,h))
    for i,c in enumerate(a.split()): W.paste(c,(i*w,0))
    W.save(f'{out}/live/{n}.webp',quality=72,method=6);F[n]=round(json.load(open(f'{src}/{n}.json')),3)
    im=Image.open(f'{src}/{n}.png').convert('RGB'); assert im.size==(1920,1080),(n,im.size); im.save(f'{out}/{n}.webp',quality=int(sys.argv[3]) if len(sys.argv)>3 else 80,method=6)
p=repo+'/src/js/03d_live.js';s=open(p).read();s=re.sub(r'const LIVEF=\{.*?\};','const LIVEF='+json.dumps(F,separators=(',',':'))+';',s);open(p,'w').write(s);print(len(F))
