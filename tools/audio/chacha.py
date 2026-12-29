import pickle,numpy as np,subprocess,sys
sys.path.insert(0,'/tmp/mus');SR=44100;B=pickle.load(open('/tmp/mus/bank.pkl','rb'));rng=np.random.default_rng(7)
BPM=116;E8=60/BPM/2
# real pitches: the bass, flute, trumpet and violin files are named an octave away from what they sound
def fix(k,off): B[k]={m+off:v for m,v in B[k].items()}
fix('fls',12);fix('fl',12);fix('tp',12);fix('vn',12)
B['bass'].pop(56,None);B['bass'].pop(59,None)
# trumpet tuning is read from the file names; correct what pitch() measured within a semitone
class Mix:
    def __init__(s,bars): s.n=int((bars*8*E8+4)*SR);s.d=np.zeros((s.n,2));s.w=np.zeros((s.n,2))
    def put(s,a,t,v,pan=0,wet=.12,rate=1.,cut=None):
        if rate!=1.:
            x=np.arange(0,len(a)-1,rate);a=np.stack([np.interp(x,np.arange(len(a)),a[:,c]) for c in(0,1)],1)
        if cut:
            n=min(len(a),int(cut*SR));a=a[:n].copy();r=min(n,int(.05*SR));a[-r:]*=np.linspace(1,0,r)[:,None]
        i=int((t+rng.normal(0,.0022))*SR);i=max(0,i);n=min(len(a),s.n-i)
        if n<=0:return
        g=np.array([np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)])*1.3*v;m=a[:n]*g;s.d[i:i+n]+=m;s.w[i:i+n]+=m*wet
    def note(s,k,m,p,l,v,pan=0,wet=.15):
        b=B[k];near=min(b,key=lambda q:(abs(q-m),q));L=b[near];a=L[rng.integers(len(L))];s.put(a,p*E8,v*rng.uniform(.9,1.05),pan,wet,2**((m-near)/12),l*E8+.05)
    def hit(s,k,p,v,pan=0,wet=.1,rate=1.): L=B[k];s.put(L[rng.integers(len(L))],p*E8,v*rng.uniform(.86,1.05),pan,wet,rate)
CH={'Am':([57,60,64],33),'Dm':([57,62,65],38),'E7':([56,62,64],40),'F':([57,60,65],29+12),'C':([55,60,64],36),'G':([55,59,62],31+12)}
def rhythm(M,b,full=1,last=False):
    o=b*8
    for i,(k,v) in enumerate([('touch',.22),('touch',.12),('slap',.5),('touch',.14),('touch',.22),('touch',.12),('open',.62),('open',.66)]): M.hit(k,o+i,v*.8,-.35)
    if b%2: M.hit('low',o+3,.5,-.45)
    M.hit('gL',o,.24,.45);M.hit('gH',o+2,.2,.45);M.hit('gH',o+3,.2,.45);M.hit('gL',o+4,.22,.45);M.hit('gH',o+6,.22,.45);M.hit('gH',o+7,.22,.45)
    for i in range(8): M.hit('sh',o+i,.16 if i%2==0 else .1,.25)
    if full:
        for i in(0,2,4,6): M.hit('bell',o+i,.3 if i in(0,4) else .2,.12)
    for i in ((2,4) if b%2==0 else (0,3,6)): M.hit('clave',o+i,.13,-.15)
def fill(M,b):
    o=b*8
    for p,k,r,v in[(4,'quin',1.1,.5),(4.5,'quin',1.1,.45),(5,'quin',1.,.55),(5.5,'open',1.,.5),(6,'open',1.,.62),(6.5,'low',1.,.55),(7,'low',1.,.7)]: M.hit(k,o+p,v,-.1,.16,r)
def bass(M,b,c,nxt):
    o=b*8;r=CH[c][1];f=r+7 if c!='E7' else r+7-12+12
    if b==0: M.note('bass',r,o,2.4,.8,0,.03)
    M.note('bass',f if f<48 else f-12,o+3,2.6,.72,0,.03);n=CH[nxt][1];M.note('bass',n,o+6,4.4,.85,0,.03)
def montuno(M,b,c,v=.3):
    o=b*8;t=CH[c][0];top=t[0]+12
    # two-bar guajeo: octaves on the syncopations, thirds between
    P=[(0,'o'),(2,'c'),(3,'o'),(5,'c'),(7,'o')] if b%2==0 else [(1,'c'),(3,'o'),(4,'c'),(5,'o'),(7,'c')]
    for p,k in P:
        N=[t[0],top,top+12] if k=='o' else [t[1]+12,t[2]+12,t[1]]
        for m in N: M.note('piano',m,o+p,.95 if p%2 else 1.3,v*(1.05 if k=='o' else .85),-.2,.12)
def viol(M,b,c,v=.2):
    o=b*8;t=CH[c][0]
    for p,q in [(0,0),(1,1),(2,2),(3,1),(5,2),(6,1),(7,0)]: M.note('vn',t[q]+12,o+p,.8,v,.4,.3)
def stab(M,b,ps,c,v=.34,l=.7):
    for p in ps:
        for m in(CH[c][0][1]+12,CH[c][0][2]+12): M.note('tp',m,b*8+p,l,v,.2,.28)
MEL=[[(2,76,1),(3,81,2),(5,84,1),(6,83,1),(7,81,1)],[(0,81,3),(3,77,1),(4,79,1),(5,81,1),(6,77,2)],[(0,76,3),(3,80,1),(4,83,2),(6,80,1),(7,76,1)],[(0,81,4)],
 [(2,76,1),(3,81,2),(5,84,1),(6,88,1),(7,84,1)],[(0,86,3),(3,84,1),(4,81,2),(6,77,1),(7,79,1)],[(0,80,2),(2,83,1),(3,86,2),(5,83,1),(6,80,1),(7,83,1)],[(0,81,5)]]
MB=[[(0,84,1),(1,81,1),(3,84,2),(5,86,1),(6,84,2)],[(0,79,3),(3,76,1),(4,79,2),(6,84,2)],[(0,83,2),(2,80,1),(3,83,2),(5,86,1),(6,88,2)],[(0,86,1),(1,84,1),(2,83,1),(3,80,1),(4,83,1)]]
HA=['Am','Dm','E7','Am','Am','Dm','E7','Am'];HB=['F','C','E7','E7']
def flute(M,b,L,v=.42):
    for p,m,l in L: M.note('fl' if l>=2 else 'fls',m,b*8+p,l*.92,v*(1 if l>=2 else .9),.08,.32)
def verb(w):
    n=int(1.1*SR);t=np.arange(n)/SR;out=np.zeros_like(w)
    for c in(0,1):
        ir=rng.normal(0,1,n)*np.exp(-t*6.2);ir=np.convolve(ir,np.ones(6)/6,'same');ir[:int(.012*SR)]=0;ir/=np.sqrt((ir**2).sum());N=1<<int(np.ceil(np.log2(len(w)+n)));out[:,c]=np.fft.irfft(np.fft.rfft(w[:,c],N)*np.fft.rfft(ir,N),N)[:len(w)]
    return out
def master(M,g=None):
    x=M.d+verb(M.w)*1.0;N=len(x);F=np.fft.rfft(x,axis=0);f=np.fft.rfftfreq(N,1/SR);F*=(1/(1+(38/np.maximum(f,1))**4))[:,None];x=np.fft.irfft(F,N,axis=0)
    r=np.sqrt((x[SR:SR*14]**2).mean());x=x*(.15/r);return np.tanh(x*1.15)/1.1
def save(x,p): subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','112k','-map_metadata','-1',p],input=x.astype(np.float32).tobytes())
def main():
    # the dance: 2 bars in, 8 + 4 bars, and a last bar that stops on cha-cha-cha
    M=Mix(15);seq=['Am','Am']+HA+HB+['Am']
    for b in range(14):
        if b>=1 or 1: rhythm(M,b,b>=2)
        bass(M,b,seq[b],seq[b+1]);montuno(M,b,seq[b],.24 if b<2 else .3)
    fill(M,1);fill(M,9);fill(M,13);stab(M,1,[6,7],'Am',.3);stab(M,2,[0],'Am',.3)
    for i in range(8): flute(M,2+i,MEL[i])
    for b,c in((5,'Am'),(9,'Am')): stab(M,b,[4,6,7],c);stab(M,b+1,[0],seq[b+1])
    for i in range(4): flute(M,10+i,MB[i]);viol(M,10+i,HB[i])
    stab(M,13,[2,3],'E7',.26)
    for p in(6,7,8): stab(M,13,[p],'E7' if p<8 else 'Am',.42)
    # the end: one bar of answer, then cha-cha-cha on 4 & 1? no: a full stop on beat 3
    o=14*8
    for p in(2,3,4):
        for m in(45,57,69,72,76): M.note('piano',m,o+p,.8 if p<4 else 5,.34,-.2,.2)
        M.note('bass',33 if p!=3 else 40,o+p,.8 if p<4 else 4,.9,0,.04);M.hit('slap' if p<4 else 'open',o+p,.7,-.3);M.hit('quin',o+p,.5,-.1);M.hit('bellO' if p==4 else 'bell',o+p,.34,.12);stab(M,14,[p],'Am',.44,.7 if p<4 else 1.6)
    M.note('fl',81,o+4,3.4,.4,.08,.35);M.hit('gL',o,.2,.45)
    x=master(M);n=int((14*8+4)*E8*SR+2.0*SR);x=x[:n];x[-SR:]*=np.linspace(1,0,SR)[:,None];save(x,'/tmp/mus/chacha.mp3')
    # the loop you dance to: eight bars, no flute, twice in a row so that the tail of the first pass is in the second
    M=Mix(17)
    for b in range(17):
        c=HA[b%8];rhythm(M,b,1);bass(M,b,c,HA[(b+1)%8]);montuno(M,b,c)
        if b%4==3: stab(M,b,[4,6,7],c,.24)
        if b%8>=4: viol(M,b,c,.13)
        if b%8==7: fill(M,b)
    x=master(M)[int(8*8*E8*SR*1)-int(.25*SR):int(16*8*E8*SR)+int(.25*SR)];save(x,'/tmp/mus/chachaLoop.mp3')
    print(len(x)/SR,'bar',8*E8)
main()
