# makes a seamless 32 s (or shorter) loop with .25 s of padding each side: loop.py in start length rms out channels
import subprocess,sys,numpy as np
f,st,n,rms,out,ch=sys.argv[1],sys.argv[2],float(sys.argv[3]),float(sys.argv[4]),sys.argv[5],int(sys.argv[6]);SR=32000
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',st,'-t',str(n+4),'-i',f,'-ac',str(ch),'-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,ch)
X=4*SR;L=int(n*SR);y=x[:L].copy();w=np.linspace(0,1,X)[:,None];t=x[L:L+X];y[:X]=x[:X]*np.sqrt(w);y[:len(t)]+=t*np.sqrt(1-w[:len(t)])
p=SR//4;z=np.concatenate([y[-p:],y,y[:p]]);z=np.clip(z*rms/np.sqrt((z**2).mean()),-1,1)
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac',str(ch),'-i','-','-b:a','56k' if ch==1 else '72k',out],input=z.astype(np.float32).tobytes())
