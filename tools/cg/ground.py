# tileable ground seen from above under a cold moon: snow, cobbles, paving; and the ragged snow along an edge
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf
rng=np.random.default_rng(7);O='/home/user/before-the-snow-melts/assets/bg/'
def noise(h,w,s,sy=None): n=gf(rng.standard_normal((h,w)),(sy or s,s),mode='wrap');return n/n.std()
def lit(H,k,sx=-.55,sy=-.75): gx=(np.roll(H,-1,1)-np.roll(H,1,1))*k;gy=(np.roll(H,-1,0)-np.roll(H,1,0))*k;n=1/np.sqrt(1+gx*gx+gy*gy);return np.clip((-(gx*sx+gy*sy)*.75+.62)*n,0,1.25)
def mix(a,b,t): return a+(b-a)*t[...,None]
def out(c,n,q): 
    im=Image.fromarray((np.clip(c,0,1)*255+rng.random(c.shape[:2]+(1,))*.9).astype(np.uint8));im.save(O+n,quality=q,method=6,alpha_quality=80);import os;print(n,os.path.getsize(O+n));return im
C=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)])
S=1024
H=noise(S,S,46,30)*9+noise(S,S,15,10)*1.5+noise(S,S,4)*.22+noise(S,S,1.2)*.12
# a few old foot trails, half filled
for _ in range(5):
    x,y=rng.random(2)*S;a=rng.random()*6.28
    for i in range(16):
        a+=rng.normal(0,.12);x+=np.cos(a)*34;y+=np.sin(a)*24;s=1 if i%2 else -1;px=x-np.sin(a)*9*s;py=y+np.cos(a)*7*s
        yy,xx=np.mgrid[-14:15,-14:15];d=np.exp(-((xx/7.)**2+(yy/5.)**2)**2)
        H[np.ix_((int(py)+yy[:,0])%S,(int(px)+xx[0])%S)]-=d*2.6
l=lit(H,.26);snow=mix(C('#5a68a6'),C('#c2cdf0'),np.clip(l*.95,0,1));sp=rng.random((S,S))>.9992;snow+=gf(sp.astype(float),.7,mode='wrap')[...,None]*1.2
out(snow,'top_snow.webp',74)
def stones(cw,ch,joint,off=.5,jit=.12,sz=S):
    rows=sz//ch;cols=sz//cw;y,x=np.mgrid[0:sz,0:sz].astype(float);w=noise(sz,sz,22)*1.6;w2=noise(sz,sz,22)*1.6;y=(y+w)%sz;x=(x+w2)%sz;r=(y//ch).astype(int)%rows;xo=(x+(r%2)*cw*off)%sz;c=(xo//cw).astype(int)%cols;J=(rng.random((rows,cols+1))-.5)*jit*cw;J[:,-1]=J[:,0];u=xo%cw;L=J[r,c];Rr=cw+J[r,c+1];e=np.minimum(np.minimum(u-L,Rr-u),np.minimum(y%ch,ch-y%ch));return e,r*97+c
def cobble(cw,ch,name,lo,hi,snowy,q,wet,flat):
    e,i=stones(cw,ch,3);R1=rng.random(20000);dome=1-np.exp(-np.maximum(e,0)/(ch*.13));H=dome*4.4+noise(S,S,2.2)*.12+noise(S,S,6)*.25+R1[i%20000]*.9;l=lit(H,.42);t=R1[(i*7+3)%20000];base=mix(C(lo),C(hi),np.clip(l*(.62+t*.42),0,1));W=np.clip(noise(S,S,60,42)*.35+.5,0,1)
    gl=np.clip((l-.72)*3,0,1)*W*wet;base+=gl[...,None]*C('#ffcf9a')*.5;d=np.clip((noise(S,S,38,26)*.5+noise(S,S,7,5)*.18+snowy-dome*.75)*2.2,0,1);sn=mix(C('#5f6daa'),C('#b8c4ea'),np.clip(lit(gf(d,1.5,mode='wrap')*3+H*.15,.5),0,1));c=base*(1-d[...,None])+sn*d[...,None];m=c.mean((0,1));out((m+(c-m)*flat)*.86,name,q) # flat: quiet stones, so that people and things stand out while playing
cobble(32,16,'top_road.webp','#30355f','#737aa6',.30,66,.9,.42)
cobble(64,32,'top_pave.webp','#474c7e','#858cba',.30,68,.5,.5)
# snow bank along an edge: solid at the top, ragged at the bottom
h,w=96,1024;f=noise(h,w,9,5);n1=gf(rng.standard_normal(w),30,mode='wrap');n1/=n1.std();n2=gf(rng.standard_normal(w),8,mode='wrap');n2/=n2.std();e=48+n1*10+n2*4;y=np.arange(h)[:,None];a=np.clip((e-y)/3+f*.5,0,1);T=np.clip((e-y)/16,0,1);Hh=np.sqrt(T)*7+noise(h,w,5,4)*.4;gx=np.gradient(Hh,axis=1);gy=np.gradient(Hh,axis=0);l=np.clip((gx*.4+.62-gy*.38),0,1.2);c=mix(C('#5a68a6'),C('#c2cdf0'),np.clip(l,0,1));fade=np.clip(y/22.,0,1);sh=np.clip(1-(y-e)/9,0,1)*(1-a)*.4;A=np.maximum(a*fade,sh);c=c*(a/np.maximum(a+sh,1e-4))[...,None]+C('#10163a')*(sh/np.maximum(a+sh,1e-4))[...,None];out(np.dstack([c,A]),'top_bank.webp',80)
