import subprocess,sys,numpy as np
SR=32000
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-ac','1','-af','highpass=f=140','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32);h=320
e=np.array([np.sqrt((x[i:i+h]**2).mean()) for i in range(0,len(x)-h,h)]);k=np.convolve(e,np.ones(28)/28,'full')[27:27+len(e)]  # mean of the next .28 s
c=[]
for i in range(20,len(e)-40):
    pre=e[i-12:i].mean(); c.append((k[i]/ (pre+.002)*min(1,k[i]/.03),i))
c.sort(reverse=True);got=[]
for s,i in c:
    if all(abs(i-j)>45 for j in got):got.append(i)
    if len(got)==6:break
for q,i in enumerate(sorted(got)):
    pk=e[i:i+20];i=i+int(np.argmax(pk>.3*pk.max()));a=x[max(0,i*h-320):i*h+int(.34*SR)].copy();a[:320]*=np.linspace(0,1,320);t=int(.12*SR);a[-t:]*=np.linspace(1,0,t)**1.5;a*=.13/np.sqrt((a**2).mean());print(round(i/100,2),abs(a).max(),''.join(' .:-=+*#%@'[int(9*v)] for v in (lambda r:r/r.max())(np.array([np.sqrt((a[j:j+320]**2).mean()) for j in range(0,len(a)-320,320)]))))
    a=np.tanh(a*1.2)/1.2
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','48k',f'{sys.argv[2]}/snowstep{q+1}.mp3'],input=a.astype(np.float32).tobytes())
