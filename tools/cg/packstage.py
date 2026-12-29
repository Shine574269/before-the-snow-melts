# the festival stage of chapter 4 (HILL.stage / crowd0 / crowd1, THING.dream* in cg.html) -> assets/bg/stage*.webp + app/src/stageAtlas.ts
import sys,os,json
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter,maximum_filter
src,repo=sys.argv[1:3];out=repo+'/assets/bg'
def put(a,n,q,size):
    im=Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).resize(size,Image.LANCZOS);im.save(f'{out}/{n}.webp',quality=q,alpha_quality=80,method=6);print(n,im.size,os.path.getsize(f'{out}/{n}.webp'))
L=lambda n:np.asarray(Image.open(f'{src}/{n}.png').convert('RGBA')).astype(np.float32)/255
S=L('stage')[...,:3];put(S,'stage',80,(1600,900))
# light bulbs that will twinkle in the game: the brightest spots of the strings
y=S.max(2)[:270];g=gaussian_filter(y,3);pk=(maximum_filter(g,17)==g)&(g>.86);P=[(int(a),int(b),*[int(c*255) for c in S[b,a]]) for b,a in zip(*np.nonzero(pk))];P=[p for p in P if max(p[2:])-min(p[2:])>24];np.random.default_rng(3).shuffle(P);Q=[];[Q.append(p) for p in P if not(830<p[0]<1090 and p[1]>95) and all((p[0]-q[0])**2+(p[1]-q[1])**2>900 for q in Q)];P=Q;P=[[int(p[0]),int(p[1]),int(p[2])<<16|int(p[3])<<8|int(p[4])] for p in P[:28]]
# the two halves of the crowd: dimmed towards the night, a little soft, one above the other
Y0,Y1=370,650;C=[]
for h in (0,1):
    a=L(f'crowd{h}')[Y0:Y1];p=a.copy();p[...,:3]=(a[...,:3]*.72*np.array([.98,.9,1.06])+np.array([.05,.03,.1]))*a[...,3:];p=np.stack([gaussian_filter(p[...,c],1.1) for c in range(4)],2);C.append(np.concatenate([p[...,:3]/np.maximum(p[...,3:],1e-4),p[...,3:]],2))
put(np.concatenate(C),'stage_crowd',74,(1600,round((Y1-Y0)*2*1600/1920)))
D=[L('t_'+n) for n in ('dreamL','dreamR','dreamUp')];print(D[0].shape);put(np.concatenate(D,1),'stage_dream',84,(round(D[0].shape[1]*3*.8),round(D[0].shape[0]*.8)))
open(repo+'/app/src/stageAtlas.ts','w').write('// bulbs of the festival stage picture: x, y, colour. Written by tools/cg/packstage.py\nexport const BULBS: number[][] = '+json.dumps(P)+';\nexport const CROWD_Y = '+str(Y0)+', CROWD_H = '+str(Y1-Y0)+';\n')
