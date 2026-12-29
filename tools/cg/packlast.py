# sewer, rooms under the clock tower, final fight, blizzard: python3 packlast.py <render folder> <repo>
import sys
import numpy as np
from PIL import Image
from packkit import atlas,L,save
src,repo=sys.argv[1:3];B=repo+'/assets/bg/';lift=lambda a,g=.85,m=1.1:np.concatenate([np.clip(a[...,:3]**g*m,0,1),a[...,3:]],2);k=lambda n:{x:.5 for x in n.split()};g=lambda n,a=.4:{x:(a,None,.87,((3,.5),(8,.6))) for x in n.split()}
atlas(src,repo,'sew',k('sgr0 sgr1 sgr2 sgi0 sgi1 sgi2 shb shbs sbr sqb squ sp2 sp3 sblob smit sflame sflake spole sscarf scheck'),g('sflame scheck'),1024,84,200,'u_')
atlas(src,repo,'und',k('upil ucrt uch0 uch1 uspit uknight gwraith garmor'),g('uch1 uspit uknight'),1024,84,200,'u_')
atlas(src,repo,'bos',k('btile0 btile1 btile2 btilec bhole bhook bshell gwraith mcrys'),g('mcrys',.3),1024,82,200,'u_')
atlas(src,repo,'bliz',k('sshel sshop sshade stall smoth stower ster ssto bPub bMill'),g('sshel sshade stall smoth stower ster ssto bPub bMill'),2048,82,200,'u_')
for n,q,a,m in (('swbg',74,.9,1.0),('uroom0',76,.9,1.1),('uroom1',72,.9,1.1),('uroom2',72,.9,1.1),('bbg',78,.9,1.05),('bbgL',76,.9,1.08)): save(lift(L(src,'u_'+n),a,m)[...,:3],B+n+'.webp',q,(1600,900))
for n,s in (('bgear',620),('bface',440)): save(lift(L(src,'u_'+n)),B+n+'.webp',84,(s,s))
