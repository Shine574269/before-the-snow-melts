# chapter 2, across the roofs: street wall, roof surface, night sky, and the things on the roofs
import sys,os
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
from packkit import L,save,glow,atlas
src,repo=sys.argv[1:3];out=repo+'/assets/bg/';os.makedirs(repo+'/app/src/atlas',exist_ok=True)
a=L(src,'rwall');a=np.asarray(Image.fromarray((a*255).astype(np.uint8)).resize((2048,512),Image.LANCZOS)).astype(np.float32)/255;save(glow(a,.5,(1,.7,.4)),out+'roof_wall.webp',78)
# sky: the night sky of chapter 3 with its far city standing on the horizon
S=np.asarray(Image.open(src+'/sky.png').convert('RGB').resize((1920,1080),Image.LANCZOS)).astype(np.float32)/255;S=np.asarray(Image.fromarray((S*255).astype(np.uint8)).resize((1920,470),Image.LANCZOS)).astype(np.float32)/255
f=Image.open(src+'/far.png').convert('RGBA');f=f.resize((round(f.width*300/f.height),300),Image.LANCZOS);f=np.tile(np.asarray(f).astype(np.float32)/255,(1,3,1))[:,200:2120];f=glow(f,.8,(1,.72,.45));y0=470-300+18;k=f[:282,:,3:];tint=np.array([.27,.25,.55]);S[y0:]=S[y0:]*(1-k)+(f[:282,:,:3]*.68+tint*.32)*k
fog=np.clip((np.arange(470)-330)/110,0,1)[:,None,None]**1.6;S=S*(1-fog*.75)+np.array([.36,.3,.6])*fog*.75
# the moon got squashed with the sky: draw it again
yy,xx=np.mgrid[:470,:1920];mx,my=1421,95;d=np.hypot(xx-mx,yy-my);S[...]=S*(1-np.exp(-(np.maximum(0,d-40)/60)**2)[...,None]*.35)+np.array([.3,.36,.7])*(np.exp(-(np.maximum(0,d-40)/60)**2)[...,None]*.5)
m=np.clip(43-d,0,1)[...,None];S=S*(1-m)+np.array([.98,.96,.9])*m
save(S,out+'roof_sky.webp',80)
# roof surface, 3.44 lanes wide and 16 units deep: slates under blown snow, ridges of snow between the lanes. Tiles along the run.
R=np.random.default_rng(8);N=1024
def noise(sx,sy):
    f=np.fft.fft2(R.standard_normal((N,N)));y=np.fft.fftfreq(N)[:,None]*sy;x=np.fft.fftfreq(N)[None]*sx;n=np.fft.ifft2(f*np.exp(-(x*x+y*y)*20)).real;return n/n.std()
y,x=np.mgrid[:N,:N];rows=32;rh=N//rows;r=y//rh;sw=N/22;c=np.floor(x/sw+(r%2)*.5).astype(int);u=(x/sw+(r%2)*.5)%1;v=(y%rh)/rh
tone=np.random.default_rng(2).uniform(.78,1.2,(rows,30))[r,c%30];h=(1-v)*.5;edge=np.minimum(np.minimum(u,1-u)*sw/3,1)*np.minimum((1-v)*rh/3,1);lit=(.72+.4*v)*edge**.4
base=np.array([74,70,118.])*(tone*lit)[...,None]+noise(3,3)[...,None]*3
X=(x/N-.5)*3.44;sn=noise(90,60)*.42+noise(26,20)*.3+noise(7,7)*.1+(.42-v)*.35
for q in (-.5,.5): sn+=2.4*np.exp(-((X-q)/.055)**2)
for q in (-1.66,1.66): sn+=5*np.exp(-((X-q)/.075)**4)
for q in (-1,0,1): sn-=.5*np.exp(-((X-q)/.3)**2)
k=np.clip((sn-.55)/.5,0,1);k=k*k*(3-2*k);b=gaussian_filter(np.minimum(sn,2.2),2.2,mode='wrap');gy,gx=np.gradient(b);sh=np.clip(.86+(-gx*1.1-gy*1.6)*2.2,.5,1.12)
sh2=gaussian_filter(k,5,mode='wrap')
col=base*(1-.35*sh2*(1-k))[...,None]*(1-k)[...,None]+np.array([206,212,248.])*sh[...,None]*k[...,None]+(R.random((N,N))>.9985)[...,None]*k[...,None]*40
save(col/255,out+'roof_floor.webp',78)
W=(1.,.75,.45)
atlas(src,repo,'roof',{**{k:.56 for k in('chimney','sign','icewall')},**{f'run_{w}_{k}':.45 for w in('me','me_f','dr') for k in 'abjs'},**{k:.4 for k in('gold','flake','star','pwmagnet','pwboots','pwx2','pwfly','pwshield')}},{'sign':(.8,),'gold':(.9,(1,.7,.2),.5),'star':(.9,(1,.75,.3),.6),'flake':(.8,(.5,.8,1),.6),'icewall':(.35,(.6,.85,1))})
