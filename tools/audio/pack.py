import subprocess,glob,os,re,json,struct,sys,numpy as np
R='/tmp/dl/vsco/r/';SR=44100
def load(p):
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
def trim(x,th=.02):
    a=np.abs(x);i=np.argmax(a>a.max()*th);return x[max(0,i-60):]
def pitch(x,lo=30,hi=4500):
    s=x[int(.12*SR):int(.12*SR)+32768]
    if len(s)<8192: s=x[:32768]
    s=s*np.hanning(len(s));F=np.abs(np.fft.rfft(s,1<<18));f=np.fft.rfftfreq(1<<18,1/SR)
    # harmonic sum in semitone/10 grid
    c=np.arange(24*10,108*10)/10;fr=440*2**((c-69)/12);sc=np.zeros(len(c))
    F=F/F.max()
    for h,w in ((1,1),(2,.8),(3,.6),(4,.5),(5,.35)):
        idx=np.minimum((fr*h/(SR/(1<<18))).astype(int),len(F)-3)
        sc+=w*np.sqrt(np.maximum.reduce([F[idx-1],F[idx],F[idx+1]]))
    return c[np.argmax(sc)]
NN=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11)
def nom(n):
    m=re.search(r'_([A-G])(#?)(\d)(?=_|\.)',n);return 12*(int(m[3])+1)+NN[m[1]]+(1 if m[2] else 0)
G={ # name:(glob, seconds, notes wanted (nominal names) or None, bitrate)
 'piano':('Keys/Upright Nr1/*_mf_RR1.wav',3.6,None),
 'glock':('Percussion/Glock/*.wav',1.8,None),
 'marimba':('Percussion/Marimba/*.wav',1.2,None),
 'harp':('Strings/Harp/*.wav',2.6,None),
 'strings':('Strings/Violin Section/susVib/*_v1.wav',4.6,None),
 'cello':('Strings/Cello Section/susvib/*_v1_1.wav',4.6,None),
 'violin':('Strings/Solo Violin/Arco Vib/*_p.wav',3.4,None),
 'pizz':('Strings/Violin Section/Pizz/*_v1_rr1.wav',.9,None),
 'cbpizz':('Strings/Solo Contrabass/Pizz/*_v1_rr1.wav',1.3,None),
 'flute':('Woodwinds/Flute/susvib/*_1.wav',3.0,None),
 'clar':('Woodwinds/Clarinet/susLong/*_v1_*.wav',3.0,None),
 'horn':('Brass/F Horn/sus/*_v1_1.wav',3.6,None),
 'timp':('Percussion/Timpani/*.wav',1.8,None)}
if __name__=='__main__':
    for g,(gl,sec,_) in G.items():
        for p in sorted(glob.glob(R+gl)):
            x=trim(load(p));b=os.path.basename(p)
            try:n=nom(b)
            except Exception:n=None
            print(g,b,'nom',n,'det',round(float(pitch(x)),1),'len',round(len(x)/SR,1),'pk',round(float(np.abs(x).max()),3))
