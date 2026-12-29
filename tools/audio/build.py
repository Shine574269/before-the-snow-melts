import sys;sys.path.insert(0,'/tmp/work')
from pack import *
from concurrent.futures import ThreadPoolExecutor
V='VSCO 1 Percussion/varMetal/'
sel=[]
def add(inst,pat,notes,off,sec):
    for n in notes: sel.append((inst,pat%n,12*(int(n[-1])+1)+NN[n[0]]+(1 if '#' in n else 0)+off,sec))
add('piano','Keys/Upright Nr1/UR1_%s_mf_RR1.wav','C2 G2 C3 G3 C4 G4 C5 G5 C6 G6'.split(),0,3.4)
add('glock','Percussion/Glock/glock_medium_%s.wav','G4 C5 G5 C6 G6'.split(),12,1.8)
add('marimba','Percussion/Marimba/Marimba_hit_Outrigger_%s_loud_01.wav','C2 G2 F3 C4 G4 F5'.split(),12,.9)
add('harp','Strings/Harp/KSHarp_%s_mf.wav','F2 C3 G3 D4 A4 E5 B5 A6'.split(),0,2.4)
add('strings','Strings/Violin Section/susVib/VlnEns_susVib_%s_v1.wav','G2 D3 A3 E4 B4'.split(),12,4.4)
add('cello','Strings/Cello Section/susvib/susvib_%s_v1_1.wav','C1 G1 D2 A2 E3'.split(),12,4.4)
add('violin','Strings/Solo Violin/Arco Vib/LLVln_ArcoVib_%s_p.wav','C4 G4 C5 E5 G5 C6 E6'.split(),0,3.2)
add('pizz','Strings/Violin Section/Pizz/VlnEns_Pizz_%s_v1_rr1.wav','G2 D3 A3 E4 B4'.split(),12,.8)
add('cb','Strings/Solo Contrabass/Pizz/BKCtbss_Pizz_%s_v1_rr1.wav','C1 E1 A1 C#2 E2'.split(),12,1.2)
add('flute','Woodwinds/Flute/susvib/LDFlute_susvib_%s_v1_1.wav','A3 E4 A4 E5'.split(),12,2.8)
add('clar','Woodwinds/Clarinet/susLong/DCClar_susLong_%s_v1_rr1_sum.wav','D2 A#2 F3 D4'.split(),12,2.6)
add('horn','Brass/F Horn/sus/MOHorn_sus_%s_v1_1.wav','C1 F2 C3'.split(),24 if 0 else 12,3.2)
P='Percussion/'
for i,p,s in [('bd',P+'BDrumNewhit_v3_rr1_Sum.wav',1.2),('bdL',P+'BDrumNewhit_v6_rr1_Sum.wav',2),('sn',P+'Snare2-HitSN_v3_rr1_Sum.wav',.5),('snL',P+'Snare2-HitSN_v7_rr1_Sum.wav',.6),('tamb',P+'Tamb1-Hit_v2_rr1_Sum.wav',.5),('tambs',P+'Tamb1-Shake_v1_rr1_Sum.wav',.4),
 ('sleigh',P+'Sleighbells_Hit_v1_rr1_Mid.wav',.7),('sleigh',P+'Sleighbells_Hit_v1_rr2_Mid.wav',.7),('sleighs','Miscellania Raw/Misc 2/sleighbell1_shake1.wav',2.5),('tri',P+'Triangle3-HitM_v2_rr1_Sum.wav',.5),('triO',P+'Triangle6-Hit_v2_rr1_Sum.wav',2),
 ('btree',P+'BellTree_Stroke1_v1_Sum.wav',3),('swell',V+'Cymbals/susp/susp_hit_softmall_roll2_cresc.wav',5),('crash',P+'cymbal-crash1_mp_rr1.wav',3),('gong',V+'Gong/gong_hit_mf.wav',4.5),('timp',P+'Timpani/Timpani3_Hit_v3_rr1_Sum.wav',1.8),('clave',P+'Claves1_Hit_v2_rr1_Sum.wav',.3)]: sel.append((i,p,0,s))
def enc(a):
    k,(inst,p,m,sec)=a
    x=trim(load(R+p),.03 if inst!='swell' else .01)
    full=len(x)/SR
    x=x[:int(sec*SR)]
    if m and inst in('strings','cello','violin','flute','clar','horn'): x=x/(np.sqrt(np.mean(x[int(.3*SR):int(2*SR)]**2))+1e-9)*.16
    else: x=x/np.abs(x).max()*.8
    pk=np.abs(x).max()
    if pk>.95:x*=.95/pk
    f=int(min(.35,sec*.3)*SR);x[-f:]*=np.linspace(1,0,f)**1.5
    br='64k' if m else '80k'
    d=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-map_metadata','-1','-c:a','libmp3lame','-b:a',br,'-write_xing','0','-f','mp3','-'],input=x.astype(np.float32).tobytes(),capture_output=True).stdout
    return dict(i=inst,m=m,n=len(d),s=round(sec,2)),d,full
with ThreadPoolExecutor(8) as ex: res=list(ex.map(enc,enumerate(sel)))
h=json.dumps([r[0] for r in res],separators=(',',':')).encode()
out=sys.argv[1];os.makedirs(os.path.dirname(out),exist_ok=True)
open(out,'wb').write(struct.pack('<I',len(h))+h+b''.join(r[1] for r in res))
print(len(res),os.path.getsize(out),[ (sel[i][0],round(r[2],1)) for i,r in enumerate(res) if r[2]<r[0]['s']])
