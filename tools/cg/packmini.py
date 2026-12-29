# the small games: things on one sheet, and the pictures behind them (renderTop and HILL.booth in cg.html). python3 packmini.py <render folder> <repo>
import sys,json
import numpy as np
from PIL import Image
from packkit import atlas,L,save,glow
src,repo=sys.argv[1:3]
rng=np.random.default_rng(3)
def lift(a,g=.86,m=1.1): a=a.copy();a[...,:3]=np.clip(a[...,:3]**g*m,0,1);return a
def out(n,a): Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(f'{src}/u_{n}.png')
for n in 'gb0 gb1 gb2 gb3 gb4 duck0 duck1 car0 car0_f car1 car2 car3 crkb jm_idle jm_blink jm_load jm_air jm_glad jm_fall'.split(): # a little lighter than the night they were rendered in
    d=json.load(open(f'{src}/things/u_{n}.json'));out(n+'x',lift(L(src,'u_'+n),.72 if n in('duck1','crkb') else .85,1.18 if n!='crkb' else 1.4));json.dump(d,open(f'{src}/things/u_{n}x.json','w'))
for n in ('crkp','crkbx'): # the cracker torn in two with a ragged edge, two thirds and one third
    a=L(src,'u_'+n);h,w=a.shape[:2];y=np.arange(h);t=np.abs((y/11.)%2-1)*22-11+np.interp(y,np.arange(0,h+9,9),rng.uniform(-5,5,len(np.arange(0,h+9,9))));c=w*.64+t;x=np.arange(w)
    m=np.clip(c[:,None]-x[None]+.5,0,1);d=json.load(open(f'{src}/things/u_{n}.json'))
    for k,q in (('A',m),('B',1-m)): b=a.copy();b[...,3]*=q;out(n+k,b);json.dump(d,open(f'{src}/things/u_{n}{k}.json','w'))
for n in 'sw1 sw2 sw3 spile'.split():
    a=L(src,'u_'+n);l=a[...,:3].max(2,keepdims=True);a[...,:3]=np.where(a[...,3:]>.9,np.clip((a[...,:3]*np.array([1.0,1.02,1.06])-.42)*1.75+.42,.2,1),a[...,:3]);out(n+'x',a);json.dump(json.load(open(f'{src}/things/u_{n}.json')),open(f'{src}/things/u_{n}x.json','w'))
S={**{n:.5 for n in 'sw1x sw2x sw3x spilex sball mcup crkp crkbx crkpA crkpB crkbxA crkbxB duck0x duck1x ripple car0x car0_fx car1x car2x car3x'.split()},**{f'gb{i}x':.5 for i in range(5)},**{f'jm_{p}x':.55 for p in 'idle blink load air glad fall'.split()},'mfir':.3,'mman':.45,'ptable':.5,'pawn':.5}
atlas(src,repo,'mini',S,{n:(.4,None,.9,((3,.5),(8,.6))) for n in 'car0x car0_fx car1x car2x car3x pawn'.split()},2048,82,200,'u_')
B=repo+'/assets/bg/'
save(L(src,'booth')[...,:3],B+'booth.webp',70,(1280,720))
for n in ('rink','pond'):
    a=glow(L(src,'u_'+n),.45,None,.9);save(a[...,:3]*a[...,3:],B+f'mini_{n}.webp',78,(1600,900))
