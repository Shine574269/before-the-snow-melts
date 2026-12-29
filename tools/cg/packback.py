# single pictures behind the quieter scenes: dumpling stall, guzheng, train window, archive, sunrise station. python3 packback.py <render folder> <repo> [names]
import sys,json
import numpy as np
from PIL import Image
from packkit import atlas,L,save,glow
src,repo=sys.argv[1:3];only=set(sys.argv[3:]);B=repo+'/assets/bg/';do=lambda n:not only or n in only
lift=lambda a,g=.85,m=1.08:np.concatenate([np.clip(a[...,:3]**g*m,0,1),a[...,3:]],2)
F=(1600,900)
for n,q in dict(dump=76,guz=72,guzfar=76,gwin=72,dawnbg=78).items():
    if do(n): save(L(src,n)[...,:3],B+n+'.webp',q,F if n!='guz' else (1280,720))
if do('gz'): a=lift(L(src,'u_gz'),.82,1.15);save(a[190:800,190:1750],B+'gz.webp',80) # 1560 x 610 at (190, 190)
if do('gframe'): save(lift(L(src,'u_gframe')),B+'gframe.webp',72,(1280,720))
if do('adesk'): a=lift(L(src,'u_adesk'),.9,1.05);save(a[...,:3],B+'adesk.webp',72,(1280,720))
if do('acork'): a=lift(L(src,'u_acork'),.8,1.1);save(a,B+'acork.webp',66,(1100,530))
if do('dawntrain'): a=L(src,'dawntrain');save(a,B+'dawntrain.webp',80,(1600,267))
if do('dawn'): atlas(src,repo,'dawn',{'dbench':.5,'dclock':.5,'dbox':.5},{'dclock':(.3,None,.92)},1024,84,200,'u_')
