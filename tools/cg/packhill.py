# side-view layers of chapter 3 (renderHill / renderThing in cg.html) -> assets/bg/hill*.webp + the frame table in app/src/hillAtlas.ts
import sys,os,json
import numpy as np
from PIL import Image,ImageFilter
from scipy.ndimage import gaussian_filter
src,repo=sys.argv[1:3];out=repo+'/assets/bg';os.makedirs(out,exist_ok=True);L=lambda n:np.asarray(Image.open(f'{src}/{n}.png').convert('RGBA')).astype(np.float32)/255
def save(p,n,q,size=None):
    a=np.clip(p[...,3:],0,1);im=np.concatenate([np.clip(p[...,:3]/np.maximum(a,1e-4),0,1),a],2);im=Image.fromarray((im*255+.5).astype(np.uint8));
    if size: im=im.resize(size,Image.LANCZOS)
    im.save(f'{out}/{n}.webp',quality=q,alpha_quality=80,method=6);print(n,im.size,os.path.getsize(f'{out}/{n}.webp'))
def layer(n,tint,mix,gain,blur,glow,q,size):
    a=L(n);p=a.copy();p[...,:3]=(a[...,:3]*(1-mix)*gain+np.array(tint)/255*mix)*a[...,3:]
    wrap=('nearest','wrap')
    hi=a[...,:3].max(2);warm=np.clip((hi-.72)/.25,0,1)*np.clip((a[...,0]-a[...,2])*4+.15,0,1)*a[...,3];g=np.zeros_like(p[...,:3])
    for s,k in ((5,.5),(16,.55),(44,.5)): g+=np.stack([gaussian_filter(warm*a[...,c],s,mode=wrap) for c in range(3)],2)*k
    g*=glow*np.array([1.,.78,.5])
    if blur: p=np.stack([gaussian_filter(p[...,c],blur,mode=wrap) for c in range(4)],2)
    p[...,:3]+=g;p[...,3]=np.maximum(p[...,3],np.clip(g.max(2)*1.1,0,1));save(p,'hill_'+n,q,size)
Image.open(src+'/sky.png').convert('RGB').resize((1600,900),Image.LANCZOS).save(out+'/hill_sky.webp',quality=78,method=6);print('sky',os.path.getsize(out+'/hill_sky.webp'))
layer('far',(66,72,152),.42,1.,1.6,.9,72,(1440,400))
layer('near',(44,50,120),.16,.92,.6,.8,76,(2880,660))
layer('hills',(62,76,160),.3,.8,1.1,.7,72,(2160,420))
# snow, cut open: bright crust, blue shade, darker and colder further down. Periodic noise, so it tiles.
R=np.random.default_rng(5)
def noise(h,w,s,ax=1.):
    f=np.fft.fft2(R.standard_normal((h,w)));y=np.fft.fftfreq(h)[:,None]*s*ax;x=np.fft.fftfreq(w)[None]*s;n=np.fft.ifft2(f*np.exp(-(x*x+y*y)*20)).real;return n/n.std()
for name,ice in (('snow',0),('ice',1)):
    w,h=1024,640;y=np.arange(h)[:,None]/h;b=noise(h,w,46,1.6)*.5+noise(h,w,18)*.3+noise(h,w,5)*.12;gy,gx=np.gradient(b);lit=np.clip(.5-(gy*5+gx*2.4),0,1)
    top=np.array([246,250,255.]) if not ice else np.array([214,242,255.]);mid=np.array([150,168,222.]) if not ice else np.array([112,178,226.]);low=np.array([58,68,132.]) if not ice else np.array([38,82,148.])
    e=.034+.011*noise(1,w,60)[0]+.004*noise(1,w,14)[0];k=np.clip((y-e)/.036,0,1)**.8;k2=np.clip((y-.08)/.8,0,1)**.75
    c=top*(1-k)[...,None]+(mid*(1-k2)[...,None]+low*k2[...,None])*k[...,None];c*=(.84+.32*lit)[...,None]*k[...,None]+(.97+.05*lit)[...,None]*(1-k[...,None])
    if ice:
        from PIL import ImageDraw
        cr=Image.new('L',(w*3,h));d=ImageDraw.Draw(cr)
        for i in range(26):
            x,yy,a=R.uniform(0,w),R.uniform(20,h),R.uniform(0,6.3);P=[(x,yy)]
            for j in range(9): a+=R.uniform(-.7,.7);x+=np.cos(a)*34;yy+=np.sin(a)*26;P.append((x,yy))
            for o in (0,w,2*w): d.line([(p[0]+o,p[1]) for p in P],fill=int(R.uniform(60,150)),width=int(R.integers(1,4)))
        q=np.asarray(cr.filter(ImageFilter.GaussianBlur(1)))[:,w:2*w].astype(np.float32)/255;c+=q[...,None]*np.array([90,110,110.])
    sp=(R.random((h,w))>.9985)*np.clip(1-y*1.5,0,1);sp=gaussian_filter(sp.astype(np.float32),.7,mode='wrap')*5;c+=np.clip(sp,0,1)[...,None]*110
    Image.fromarray(np.clip(c,0,255).astype(np.uint8)).save(f'{out}/hill_{name}.webp',quality=74,method=6);print(name,os.path.getsize(f'{out}/hill_{name}.webp'))
# sprites
SC={'ride':.62,'rideAir':.62,'ride_f':.62,'rideAir_f':.62,'gate':.62,'cocoa':.42,'flake':.36,'flagR':.5,'flagG':.5,'lantern':.62,'lamp':.62,'tree1':.8,'tree2':.8,'tree3':.8,'snowman':.62}
its=[]
for n,s in SC.items():
    im=Image.open(f'{src}/t_{n}.png').convert('RGBA');a=np.asarray(im).astype(np.float32)/255;pad=26;a=np.pad(a,((pad,pad),(pad,pad),(0,0)));p=a.copy();p[...,:3]*=a[...,3:]
    if n in('gate','lamp','lantern','tree3','cocoa','flake'):
        hi=a[...,:3].max(2);m=np.clip((hi-.78)/.2,0,1)*a[...,3]*(1 if n!='gate' else np.clip(1-np.abs(np.arange(a.shape[0])[:,None]/a.shape[0]-.34)*9,0,1));col=np.array([.45,.8,1.]) if n=='flake' else np.array([1.,.72,.4])
        g=sum(gaussian_filter(m,q)*k for q,k in((4,.5),(11,.8)))[...,None]*col*(.55 if n in('tree3','cocoa') else .9)*(.35 if n=='tree3' else 1);p[...,:3]+=g;p[...,3]=np.maximum(p[...,3],np.clip(g.max(2),0,1))
    al=np.clip(p[...,3:],0,1);im=Image.fromarray((np.concatenate([np.clip(p[...,:3]/np.maximum(al,1e-4),0,1),al],2)*255+.5).astype(np.uint8));ow,oh=im.size;im=im.resize((round(ow*s),round(oh*s)),Image.LANCZOS)
    # foot: where the ground line (y=0) and the middle are, inside the frame; u: pixels per scene unit
    b=json.load(open(src+'/things.json'))[n];its.append((n,im,(pad+b[0]*128)*s/im.width,(pad+b[1]*256)*s/im.height,256*s))
its.sort(key=lambda t:-t[1].height);W=1536;x=y=rh=0;pos=[]
for t in its:
    if x+t[1].width>W: x=0;y+=rh+2;rh=0
    pos.append((x,y));x+=t[1].width+2;rh=max(rh,t[1].height)
A=Image.new('RGBA',(W,y+rh));F={}
for t,(x,y) in zip(its,pos): A.paste(t[1],(x,y));F[t[0]]=[x,y,*t[1].size,round(t[2],3),round(t[3],3),round(t[4],1)]
A.save(out+'/hill_things.webp',quality=82,alpha_quality=85,method=6);print('things',A.size,os.path.getsize(out+'/hill_things.webp'))
open(repo+'/app/src/hillAtlas.ts','w').write('// frames in assets/bg/hill_things.webp: x, y, w, h, foot x and y (0..1), pixels per metre. Written by tools/cg/packhill.py\nexport const HILL_FRAMES: Record<string, number[]> = '+json.dumps(F)+';\n')
