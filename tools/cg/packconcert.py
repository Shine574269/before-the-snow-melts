# the square's concert: the empty stage, and the two musicians (two poses each) and the microphone, each cut out with its own outline. python3 packconcert.py <render folder> <repo>
import sys,json
import numpy as np
from PIL import Image
src,repo=sys.argv[1:3]
I=lambda n:np.asarray(Image.open(f'{src}/{n}.png').convert('RGB')).astype(np.float32)/255
Image.open(f'{src}/concert0.png').convert('RGB').resize((1600,900),Image.LANCZOS).save(repo+'/assets/bg/concert.webp',quality=76,method=6)
its=[]
for n in 'me1 me2 me_f1 me_f2 dr1 dr2 mic'.split():
    a=I('c_'+n);m=I('c_'+n+'.w').max(2);al=np.clip((m-.06)/(m.max()*.97-.06),0,1);a=np.clip(a/np.maximum(np.clip(m/m.max(),0,1),.25)[...,None],0,1)
    ys,xs=np.nonzero(al>.02);x,y,X,Y=xs.min(),ys.min(),xs.max()+1,ys.max()+1;its.append((n,Image.fromarray((np.dstack([a,al])[y:Y,x:X]*255+.5).astype(np.uint8)),x,y));print(n,x,y,X-x,Y-y)
W=sum(t[1].width+2 for t in its);H=max(t[1].height for t in its);A=Image.new('RGBA',(W,H));F={};q=0
for n,im,x,y in its: A.paste(im,(q,0));F[n]=[q,0,*im.size,int(x),int(y)];q+=im.width+2
A.save(repo+'/assets/bg/concert_things.webp',quality=84,alpha_quality=85,method=6)
open(repo+'/app/src/atlas/concert.ts','w').write('// frames in assets/bg/concert_things.webp: x, y, w, h, and where the top left corner belongs on the 1920 x 1080 stage. Written by tools/cg/packconcert.py\nexport const FRAMES: Record<string, number[]> = '+json.dumps(F)+';\n')
