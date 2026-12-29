# shared by the pack*.py scripts: save a picture, add a glow, and put rendered things (renderThing in cg.html) on one sheet
import json,os
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
def L(src,n): return np.asarray(Image.open(f'{src}/{n}.png').convert('RGBA')).astype(np.float32)/255
def save(a,path,q=80,size=None):
    im=Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)) if not isinstance(a,Image.Image) else a
    if size: im=im.resize(size,Image.LANCZOS)
    im.save(path,quality=q,alpha_quality=82,method=6);print(os.path.basename(path),im.size,os.path.getsize(path))
def glow(a,k,col=None,cut=.78,sig=((4,.5),(11,.8))): # bright parts bleed light; a grows transparent light around them
    p=a.copy();p[...,:3]*=a[...,3:];hi=a[...,:3].max(2);m=np.clip((hi-cut)/.2,0,1)*a[...,3];c=np.array(col) if col else None
    g=sum((gaussian_filter(m,s)[...,None]*c if c is not None else np.stack([gaussian_filter(m*a[...,i],s) for i in range(3)],2))*w for s,w in sig)*k
    p[...,:3]+=g;p[...,3]=np.maximum(p[...,3],np.clip(g.max(2),0,1));al=np.clip(p[...,3:],0,1);return np.concatenate([np.clip(p[...,:3]/np.maximum(al,1e-4),0,1),al],2)
def atlas(src,repo,name,SC,GL={},W=1536,q=84,pw=256,pre='t_'): # SC: name -> scale of the 256 px/m render; frame: x,y,w,h, foot x and y (0..1), pixels per metre
    its=[]
    for n,s in SC.items():
        a=L(src,pre+n);pad=26;a=np.pad(a,((pad,pad),(pad,pad),(0,0)));
        if n in GL: a=glow(a,*GL[n])
        im=Image.fromarray((a*255+.5).astype(np.uint8));im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS);w,h=json.load(open(f'{src}/things/{pre if pre!="t_" else ""}{n}.json'))[:2];fx,fy=(pad+w*pw/2)*s,(pad+h*pw)*s
        b=im.getchannel('A').point(lambda v:255 if v>3 else 0).getbbox();im=im.crop(b);its.append((n,im,(fx-b[0])/im.width,(fy-b[1])/im.height,pw*s))
    its.sort(key=lambda t:-t[1].height);x=y=rh=0;pos=[]
    for t in its:
        if x+t[1].width>W: x=0;y+=rh+2;rh=0
        pos.append((x,y));x+=t[1].width+2;rh=max(rh,t[1].height)
    A=Image.new('RGBA',(W,y+rh));F={}
    for t,(x,y) in zip(its,pos): A.paste(t[1],(x,y));F[t[0]]=[x,y,*t[1].size,round(t[2],3),round(t[3],3),round(t[4],1)]
    save(A,f'{repo}/assets/bg/{name}_things.webp',q);open(f'{repo}/app/src/atlas/{name}.ts','w').write(f'// frames in assets/bg/{name}_things.webp: x, y, w, h, foot x and y (0..1), pixels per metre. Written by tools/cg/pack*.py\nexport const FRAMES: Record<string, number[]> = '+json.dumps(F)+';\n')
