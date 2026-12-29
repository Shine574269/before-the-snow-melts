import subprocess,numpy as np,glob,re,os,pickle
SR=44100
def rd(f):
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2).copy()
    return a
def trim(a,maxs,thr=.06):
    m=np.abs(a).max(1);pk=m.max();on=int(np.argmax(m>pk*thr));on=max(0,on-60);a=a[on:on+int(maxs*SR)].copy()
    a[:40]*=np.linspace(0,1,40)[:,None];n=min(len(a),int(.03*SR));a[-n:]*=np.linspace(1,0,n)[:,None];return a/pk
def pitch(a,lo,hi):
    s=a.mean(1)[int(.06*SR):int(.06*SR)+32768];s=s*np.hanning(len(s));F=np.abs(np.fft.rfft(s,131072*2));fr=np.arange(len(F))*SR/262144
    best=(0,0)
    for m in np.arange(lo,hi,.1):
        f=440*2**((m-69)/12);v=sum(np.log(1e-6+F[int(round(f*h*262144/SR))-3:int(round(f*h*262144/SR))+4].max()/F.max()) for h in(1,2,3,4,5)if f*h<16000)
        if best[1]==0 or v>best[1]: best=(m,v)
    return best[0]
N={'C':0,'C#':1,'D':2,'D#':3,'E':4,'F':5,'F#':6,'G':7,'G#':8,'A':9,'A#':10,'B':11}
def bank(pat,maxs,off,filt=lambda f:True):
    R={}
    for f in sorted(glob.glob(pat)):
        if not filt(f): continue
        m=re.search(r'_([A-G]#?)(\d)[_.]',f);k=N[m[1]]+12*int(m[2])+off;R.setdefault(k,[]).append(trim(rd(f),maxs))
    return R
P=lambda n:glob.glob(n)
V='/tmp/vcsl/';S='/tmp/vsco/'
if __name__=='__main__':
    B={}
    B['piano']=bank(V+'Chordophones/Zithers/Grand Piano, Steinway B/Sus/JHPiano_Sus_Close_*_vl4_rr1.wav',2.2,12)
    B['bass']=bank(S+'Strings/Solo Contrabass/Pizz/*_v1_*.wav',1.6,24)
    B['tp']=bank(S+'Brass/Trumpet/stac/*_v3_rr*.wav',.9,12)
    B['fls']=bank(S+'Woodwinds/Flute/stac/*_v3_rr*.wav',.8,12)
    B['fl']=bank(S+'Woodwinds/Flute/expvib/*_1.wav',3,12)
    B['vn']=bank(S+'Strings/Violin Section/Spic/*_v2_rr*.wav',.8,12)
    for k in B:
        for m,L in sorted(B[k].items())[::3]:
            print(k,m,'%.1f'%pitch(L[0],m-14,m+14),end=' | ')
        print()
    C=V+'Membranophones/Struck Membranophones/';I=V+'Idiophones/Struck Idiophones/'
    D={'mute':C+'Conga/Quinto_HitFM1_v1*','slap':C+'Conga/Quinto_HitFM1_v2*','open':C+'Conga/Conga_HitN_v3*','low':C+'Conga/Tumba_HitN_v3*','quin':C+'Conga/Quinto_HitN_v3*','touch':C+'Conga/Conga_HitFM_v1*','bell':I+'Cowbells/Cowbell1_Muted_v3*','bellO':I+'Cowbells/Cowbell1_Hit_v3*','clave':I+'Claves/Claves1_Hit_v2*','gH':I+'Guiro/Guiro_Hit*','gL':I+'Guiro/Guiro_Med*','sh':I+'Shaker, Large/LShaker_Shake1*','bongo':C+'Bongos/*N*_v3*'}
    for k,p in D.items():
        L=[trim(rd(f),{'gL':.6,'open':.7,'low':.9,'quin':.5,'bongo':.4}.get(k,.45)) for f in sorted(glob.glob(p))];B[k]=L;print(k,len(L),[round(len(x)/SR,2) for x in L][:4])
    pickle.dump(B,open('/tmp/mus/bank.pkl','wb'))
