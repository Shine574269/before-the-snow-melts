# town and Christmas market seen from above: buildings, stalls, trees and small things on three sheets (renderTop in cg.html). The ground comes from ground.py.
import sys
from packkit import atlas,L,save
src,repo=sys.argv[1:3];k=lambda n,s=.5:{x:s for x in n.split()};g=lambda n,a=.45:{x:(a,None,.86,((3,.5),(9,.7))) for x in n.split()}
atlas(src,repo,'top',k('stGift stRing stFood stCracker xmas fir1 fir2 fir3 lamp board bench'),g('stGift stRing stFood stCracker xmas lamp'),2048,82,200,'u_')
atlas(src,repo,'town',k('bStation bMain bEng bChina bPub bLib bMill arch tram lant'),g('bStation bMain bChina bPub bLib bMill tram lant'),2048,82,200,'u_')
atlas(src,repo,'fest',k('hall stSnow stSnake stDump stMusic stDance stBump fire box lid'),g('hall stSnow stSnake stDump stMusic stDance stBump fire'),2048,82,200,'u_')
save(L(src,'u_canal'),repo+'/assets/bg/top_canal.webp',80,(1024,187))
