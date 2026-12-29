# scenes played on a grid: luggage van, frozen lake, mirror hall. python3 packtile.py <render folder> <repo>
import sys
import numpy as np
from packkit import atlas,L,save
src,repo=sys.argv[1:3];B=repo+'/assets/bg/';lift=lambda a,g=.85,m=1.1:np.concatenate([np.clip(a[...,:3]**g*m,0,1),a[...,3:]],2)
S={n:.5 for n in 'tcrate tice ticeg tgift tbomb gwraith gfast garmor pubomb pufire puboot tdoor0 tdoor1 irock1 irock2 irock3 ispatch idock isled mwL mwR mplate0 mplate1 mdoor mcrys mbraz mwater mice'.split()};S.update(gboss=.5,mfir=.4)
G={n:(.35,None,.88,((3,.5),(8,.6))) for n in 'tbomb pufire pubomb tdoor1 mbraz mcrys gboss'.split()}
atlas(src,repo,'tile',S,G,2048,84,200,'u_')
save(lift(L(src,'u_tcar')),B+'tcar.webp',80,(1600,900));save(lift(L(src,'u_lake'),.9,1.08)[...,:3],B+'lake.webp',78,(1600,900));save(lift(L(src,'u_mhall'),.85,1.12)[...,:3],B+'mhall.webp',76,(1600,900))
