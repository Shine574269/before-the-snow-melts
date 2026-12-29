import * as THREE from 'three';
const V=(x,y,z)=>new THREE.Vector3(x,y,z), {sin,cos,PI,max,min,abs,pow,sqrt}=Math, cl=(v,a=0,b=1)=>max(a,min(b,v)), mix=(a,b,k)=>a+(b-a)*k, ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
let seed=5; const R=()=>(seed=seed*16807%2147483647)/2147483647, RR=(a,b)=>a+R()*(b-a);
const C=(h,k=0)=>{const c=new THREE.Color(h);return k<0?c.multiplyScalar(1+k):c.lerp(new THREE.Color('#fff'),k)};
// ---- three directions ----
export const STYLES={
 A:{name:'doll',head:.212,hipY:.30,shY:.545,neckY:.588,eye:1.3,toon:false,bodyW:.135,hem:.175,arm:.115,leg:.036,armR:.036,boot:.052,hand:.036,coatLen:.13},
 B:{name:'tall',head:.146,hipY:.42,shY:.70,neckY:.735,eye:1.08,toon:false,bodyW:.098,hem:.138,arm:.145,leg:.030,armR:.0285,boot:.041,hand:.028,coatLen:.18},
 C:{name:'ink',head:.182,hipY:.36,shY:.622,neckY:.66,eye:1.32,toon:true,bodyW:.112,hem:.158,arm:.128,leg:.031,armR:.031,boot:.045,hand:.031,coatLen:.145}};
// ---- materials ----
const ramp=(()=>{const d=new Uint8Array([120,120,175,255,255,255].flatMap(v=>[v,v,v,255]));const t=new THREE.DataTexture(d,6,1);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t})();
function noiseBump(kind){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#808080';g.fillRect(0,0,256,256);
 if(kind==='wool')for(let i=0;i<9000;i++){const v=90+Math.random()*90|0;g.strokeStyle=`rgba(${v},${v},${v},.5)`;g.lineWidth=1.2;const x=Math.random()*256,y=Math.random()*256,a=Math.random()*6.28;g.beginPath();g.moveTo(x,y);g.lineTo(x+cos(a)*7,y+sin(a)*7);g.stroke()}
 else for(let x=0;x<256;x+=32)for(let y=-32;y<288;y+=21.33)for(const s of[-1,1]){g.save();g.translate(x+16+s*7.5,y);g.rotate(-s*.5);const q=g.createRadialGradient(0,0,0,0,0,14);q.addColorStop(0,'#fff');q.addColorStop(1,'#222');g.fillStyle=q;g.beginPath();g.ellipse(0,0,7.5,14,0,0,6.283);g.fill();g.restore()}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
const BUMP={wool:noiseBump('wool'),knit:noiseBump('knit')};
function mat(st,col,o={}){ if(st.toon){const m=new THREE.MeshToonMaterial({color:C(col),gradientMap:ramp,map:o.map||null,side:o.side??0});if(o.map)m.color.set('#fff');return m}
 const m=new THREE.MeshPhysicalMaterial({color:o.map?'#fff':C(col),map:o.map||null,roughness:o.rough??.8,side:o.side??0,sheen:o.sheen??0,sheenRoughness:.5,sheenColor:C(col,.5),clearcoat:o.coat??0,clearcoatRoughness:.35});
 if(o.bump){const t=BUMP[o.bump].clone();t.repeat.set(...(o.rep||[4,4]));t.needsUpdate=true;m.bumpMap=t;m.bumpScale=o.bs??1} return m}
// ---- geometry ----
function grid(nu,nv,f,closeU=true){const p=[],uv=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=f(i/nu,j/nv);p.push(q.x,q.y,q.z);uv.push(i/nu,j/nv)}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;ix.push(a,b,c,b,d,c)}
 if(closeU){let c=[0,0,0],n=p.length/3,vol=0;for(let i=0;i<p.length;i++)c[i%3]+=p[i]/n;for(let i=0;i<ix.length;i+=3){const q=[0,1,2].map(k=>V(p[ix[i+k]*3]-c[0],p[ix[i+k]*3+1]-c[1],p[ix[i+k]*3+2]-c[2]));vol+=q[0].dot(q[1].clone().cross(q[2]))}if(vol<0)for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
 if(closeU){const n=g.attributes.normal;for(let j=0;j<=nv;j++){const a=j*(nu+1),b=a+nu,v=V(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}}return g}
// a swept volume. out(p,t): which way is "outwards"; w(t), d(t): half width and half thickness
function sweep(pts,w,d,out,nt=28,nu=14,mod){const cv=new THREE.CatmullRomCurve3(pts,false,'centripetal');return grid(nu,nt,(u,t)=>{const tt=cl(t,.0005,.9995),p=cv.getPoint(tt),T=cv.getTangent(tt),o=out(p,tt).clone(),N=o.addScaledVector(T,-o.dot(T)).normalize(),S=T.clone().cross(N);const a=-u*2*PI,cap=1;let m=mod?mod(u,t):1;return p.addScaledVector(S,cos(a)*w(tt)*m*cap).addScaledVector(N,sin(a)*d(tt)*m*cap)})}
const round=(r,a=.08,b=.08)=>t=>(typeof r==='function'?r(t):r)*sqrt(max(0,1-pow(max(0,1-t/a),2)))*sqrt(max(0,1-pow(max(0,1-(1-t)/b),2)))+1e-5;
const limb=(a,b,c,r0,r1,r2,ra=.1)=>sweep([a,a.clone().lerp(b,.5),b.clone().lerp(a,.12).lerp(c,.06),b.clone().lerp(c,.5),c],round(t=>t<.5?mix(r0,r1,t*2):mix(r1,r2,t*2-1),ra,.05),round(t=>t<.5?mix(r0,r1,t*2):mix(r1,r2,t*2-1),ra,.05),()=>V(.12,.05,1),24,16);
function bend(a,t,l1,l2,pole){const d=t.clone().sub(a);let L=min(d.length(),(l1+l2)*.999);d.normalize();const c=a.clone().addScaledVector(d,L),x=(l1*l1-l2*l2+L*L)/(2*L),h=sqrt(max(0,l1*l1-x*x)),n=pole.clone().addScaledVector(d,-pole.dot(d)).normalize();return[a.clone().addScaledVector(d,x).addScaledVector(n,h),c]}
// ---- face ----
export function facePaint(o){const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d'),e=o.ex||'smile',st=o.st,girl=o.girl,K=st.eye;
 g.fillStyle=o.skin;g.fillRect(0,0,1024,1024);
 const ey=560,ex=girl?182:178,ew=62*K,eh=(girl?92:80)*K,dark=o.lash;
 {const q=g.createRadialGradient(512,700,40,512,700,330);q.addColorStop(0,'rgba(255,150,120,.17)');q.addColorStop(1,'rgba(255,150,120,0)');g.fillStyle=q;g.fillRect(150,350,724,674)}
 const bl=(x,y,rx,ry,a)=>{g.save();g.translate(x,y);g.scale(1,ry/rx);const q=g.createRadialGradient(0,0,0,0,0,rx);q.addColorStop(0,`rgba(255,112,108,${a})`);q.addColorStop(.5,`rgba(255,120,112,${a*.55})`);q.addColorStop(1,'rgba(255,130,120,0)');g.fillStyle=q;g.fillRect(-rx,-rx,rx*2,rx*2);g.restore()};
 const ba=(e==='shy'?.78:e==='happy'||e==='glad'?.72:.56)*(girl?1:.74);bl(512-ex-50,ey+100*K,98,62,ba);bl(512+ex+50,ey+100*K,98,62,ba);
 if(st.toon||e==='shy'){g.strokeStyle='rgba(226,84,84,.5)';g.lineWidth=5;g.lineCap='round';for(const s of[-1,1])for(let i=0;i<3;i++){const x=512+s*(ex+44)+(i-1)*24;g.beginPath();g.moveTo(x+7,ey+88*K);g.lineTo(x-7,ey+112*K);g.stroke()}}
 g.lineCap='round';g.lineJoin='round';
 for(const s of[-1,1]){g.save();g.translate(512+s*ex,ey);g.scale(s,1); // +x = outer corner
  if(e==='happy'||(e==='wink'&&s>0)){g.strokeStyle=dark;g.lineWidth=20*K;g.beginPath();g.moveTo(-ew*1.0,22);g.quadraticCurveTo(0,-80*K,ew*1.1,20);g.stroke();if(girl){g.lineWidth=9;g.beginPath();g.moveTo(ew*.95,14);g.lineTo(ew*1.35,-2);g.stroke()}}
  else{const k=e==='shy'?.72:e==='focus'?.8:e==='wow'?1.08:1,h=eh*k,ix=e==='shy'?-s*0:0;
   const shape=()=>{g.beginPath();g.moveTo(-ew*.98,h*.12);g.bezierCurveTo(-ew*.95,-h*.72,-ew*.35,-h*1.02,ew*.12,-h);g.bezierCurveTo(ew*.7,-h*.96,ew*1.12,-h*.4,ew*1.05,h*.1);g.bezierCurveTo(ew*.95,h*.72,ew*.5,h*.98,0,h*.98);g.bezierCurveTo(-ew*.55,h*.98,-ew*.95,h*.66,-ew*.98,h*.12);g.closePath()};
   g.save();shape();g.fillStyle='#fffdfb';g.fill();g.clip();g.fillStyle='rgba(120,110,170,.26)';g.fillRect(-120,-h*1.1,240,h*.55);
   const ir=e==='wow'?.8:.93,iw=ew*.86*ir,ih=eh*.92*ir,iy=e==='shy'?14:4;const q=g.createLinearGradient(0,iy-ih,0,iy+ih);q.addColorStop(0,o.iris[0]);q.addColorStop(.5,o.iris[1]);q.addColorStop(1,o.iris[2]);g.fillStyle=q;g.beginPath();g.ellipse(ix,iy,iw,ih,0,0,6.283);g.fill();g.strokeStyle=o.iris[0];g.lineWidth=7;g.stroke();
   g.fillStyle=dark;g.beginPath();g.ellipse(ix,iy-4,iw*.46,ih*.5,0,0,6.283);g.fill();
   const q2=g.createRadialGradient(ix,iy+ih*.62,0,ix,iy+ih*.62,iw*.9);q2.addColorStop(0,o.iris[3]);q2.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q2;g.globalAlpha=.85;g.beginPath();g.ellipse(ix,iy+ih*.45,iw*.74,ih*.46,0,0,6.283);g.fill();g.globalAlpha=1;
   g.restore();
   // highlights (same side on both eyes)
   g.fillStyle='#fff';g.beginPath();g.ellipse(-s*ew*.28,-h*.34,ew*.25,eh*.2,-.3*s,0,6.283);g.fill();g.beginPath();g.ellipse(s*ew*.3,h*.42,ew*.12,eh*.09,0,0,6.283);g.fill();
   // upper lashes: a tapering stroke
   g.fillStyle=dark;const T=(girl?22:19)*K;g.beginPath();g.moveTo(-ew*1.06,h*.1);g.bezierCurveTo(-ew*1.0,-h*.8,-ew*.35,-h*1.1,ew*.12,-h*1.07);g.bezierCurveTo(ew*.75,-h*1.02,ew*1.2,-h*.45,ew*(girl?1.38:1.2),-h*.02);g.bezierCurveTo(ew*1.0,-h*.4,ew*.62,-h*.98+T,ew*.1,-h*1.03+T);g.bezierCurveTo(-ew*.35,-h*1.03+T,-ew*.8,-h*.6,-ew*1.06,h*.1);g.fill();
   if(girl){g.strokeStyle=dark;g.lineWidth=9*K;for(const[a,b,cx,d]of[[1.02,-.42,1.42,-.6],[.8,-.72,1.12,-.98]]){g.beginPath();g.moveTo(ew*a,h*b);g.quadraticCurveTo(ew*(a+cx)/2,h*(b*.4+d*.6)+6,ew*cx,h*d);g.stroke()}}
   g.strokeStyle='rgba(120,60,50,.5)';g.lineWidth=5;g.beginPath();g.moveTo(-ew*.3,h*1.06);g.quadraticCurveTo(ew*.3,h*1.12,ew*.8,h*.82);g.stroke();
   g.strokeStyle='rgba(150,80,60,.42)';g.lineWidth=4.5;g.beginPath();g.moveTo(-ew*.55,-h*1.13);g.quadraticCurveTo(ew*.2,-h*1.34,ew*.95,-h*.92);g.stroke()}
  // brows
  g.strokeStyle=o.brow;g.lineWidth=(girl?13:16)*K;const by=-eh*(e==='happy'?1.08:girl?1.42:1.40)-(e==='wow'?22:0),ti=e==='shy'?-22:e==='focus'?20:0;g.beginPath();g.moveTo(-ew*.72,by+6+ti);g.quadraticCurveTo(ew*.2,by-18+(e==='focus'?8:0),ew*1.06,by+10-ti*.7);g.stroke();g.restore()}
 // nose, mouth
 const my=ey+(st.name==='tall'?172:158);
 g.fillStyle='rgba(226,104,84,.28)';g.beginPath();g.ellipse(512,ey+86*K,26,17,0,0,6.283);g.fill();g.fillStyle='rgba(206,92,74,.62)';g.beginPath();g.ellipse(512,ey+91*K,13,6.5,0,0,6.283);g.fill();g.fillStyle='rgba(255,250,244,.75)';g.beginPath();g.ellipse(508,ey+77*K,7,5,0,0,6.283);g.fill();
 g.save();g.translate(512,my);g.scale(1.4,1.3);g.translate(-512,-my-4);g.strokeStyle='#8c3a36';g.lineWidth=8;
 const open=(w,h)=>{const lips=()=>{g.beginPath();g.moveTo(512-w,my-8);g.quadraticCurveTo(512,my+6,512+w,my-8);g.bezierCurveTo(512+w*.8,my+h,512-w*.8,my+h,512-w,my-8);g.closePath()};lips();g.fillStyle='#8f2f35';g.fill();g.save();g.clip();g.fillStyle='#ff8f8c';g.beginPath();g.ellipse(512,my+h*.74,w*.62,h*.36,0,0,6.283);g.fill();g.fillStyle='#fff';g.fillRect(512-w,my-14,w*2,15);g.restore();lips();g.lineWidth=6;g.stroke()};
 if(e==='happy'||e==='glad')open(e==='glad'?42:50,e==='glad'?56:70);else if(e==='wink'){g.beginPath();g.moveTo(482,my+2);g.quadraticCurveTo(520,my+20,546,my-14);g.stroke()}else if(e==='wow'){g.fillStyle='#8f2f35';g.beginPath();g.ellipse(512,my+8,19,25,0,0,6.283);g.fill();g.fillStyle='#ff8f8c';g.beginPath();g.ellipse(512,my+20,12,9,0,0,6.283);g.fill()}
 else if(e==='shy'){g.beginPath();g.moveTo(490,my+2);g.quadraticCurveTo(512,my-8,534,my+2);g.stroke()}
 else if(e==='focus'){g.beginPath();g.moveTo(486,my);g.lineTo(538,my-3);g.stroke()}
 else{g.beginPath();g.moveTo(480,my-6);g.quadraticCurveTo(512,my+20,544,my-6);g.stroke()}
 g.restore();const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
// ---- people ----
function hairMap(h,toon){const c=document.createElement('canvas');c.width=128;c.height=512;const g=c.getContext('2d'),b=k=>'#'+(k<0?C(h,k):new THREE.Color(h).lerp(new THREE.Color('#a8613a'),k*1.6)).getHexString();const q=g.createLinearGradient(0,512,0,0);q.addColorStop(0,b(toon?.02:-.15));q.addColorStop(.35,b(toon?.09:.05));q.addColorStop(1,b(toon?.13:.12));g.fillStyle=q;g.fillRect(0,0,128,512);
 for(let i=0;i<40;i++){g.fillStyle=i%2?'rgba(255,210,170,.07)':'rgba(20,0,10,.10)';g.fillRect((i*37)%128,0,1+(i%3),512)}
 for(const x of[32,96]){const y=512*(1-.36);g.fillStyle=toon?'rgba(255,196,160,.42)':'rgba(255,214,180,.16)';for(let i=-3;i<=3;i++){g.beginPath();g.ellipse(x+i*6,y+abs(i)*5,3.4,toon?34-abs(i)*6:60,0,0,6.283);g.fill()}}
 for(const x of[0,64,128]){const e=g.createLinearGradient(x-14,0,x+14,0);e.addColorStop(0,'rgba(20,4,10,0)');e.addColorStop(.5,`rgba(20,4,10,${toon?.75:.5})`);e.addColorStop(1,'rgba(20,4,10,0)');g.fillStyle=e;g.fillRect(x-14,0,28,512)}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
// ---- the hairstyles: many fine locks that follow how hair really falls, over a close cap ----
function hairTex(h){const c=document.createElement('canvas');c.width=128;c.height=512;const g=c.getContext('2d'),hi=new THREE.Color('#8a5a44'),b=k=>'#'+(k<0?C(h,k):new THREE.Color(h).lerp(hi,k)).getHexString();const q=g.createLinearGradient(0,512,0,0);q.addColorStop(0,b(-.12));q.addColorStop(.22,b(.06));q.addColorStop(.38,b(.24));q.addColorStop(.55,b(.07));q.addColorStop(1,b(.13));g.fillStyle=q;g.fillRect(0,0,128,512);
 for(let i=0;i<70;i++){g.fillStyle=i%2?'rgba(255,216,186,.05)':'rgba(16,2,8,.08)';g.fillRect((i*37)%128,0,1+(i%2),512)}
 for(const x of[0,64,128]){const e=g.createLinearGradient(x-12,0,x+12,0);e.addColorStop(0,'rgba(16,4,8,0)');e.addColorStop(.5,'rgba(16,4,8,.34)');e.addColorStop(1,'rgba(16,4,8,0)');g.fillStyle=e;g.fillRect(x-12,0,24,512)}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
function hairdo({w,H,hd,add,M,skull,wind,gold,P}){const hang=max(0,-(P?.pitch||0))*1.15,hz=y=>y*hang*ss(-.05,-.5,y);// long hair keeps hanging straight down when the head leans back

 const hs=w.hs,hat=!!w.hat,girl=/long/.test(w.hairKind),D=(a,t)=>V(sin(t)*sin(a),cos(t),sin(t)*cos(a)),tx=hairTex(w.hair),tx2=hairTex('#'+C(w.hair,-.16).getHexString()),mA=M(w.hair,{map:tx,rough:.6,sheen:.15,coat:.05}),mB=M(w.hair,{map:tx2,rough:.62,sheen:.15,coat:.05}),mD=M(C(w.hair,-.1),{rough:.75}),tie=M(w.tie||'#f29ab6',{rough:.9,sheen:.6,bump:'knit',rep:[8,1],bs:1.5});
 const out=p=>p.clone().add(V(0,H*.15,0)).normalize(),P3=(d,r)=>skull(d.clone().normalize()).multiplyScalar(H*r),sl=(a,b,k)=>{const q=a.clone().normalize(),z=b.clone().normalize(),c=cl(q.dot(z),-1,1),o=Math.acos(c);if(o<.001)return q;return q.multiplyScalar(sin((1-k)*o)/sin(o)).addScaledVector(z,sin(k*o)/sin(o))};
 let n=0;
 // one lock: over the skull along dirs (points on the unit sphere), then freely through tail (in head sizes)
 const L=(dirs,o={})=>{const pts=[],m=o.m||5,rf=o.r||(k=>1.08);const N=dirs.length-1;for(let i=0;i<=m*N;i++){const k=i/(m*N),j=min(N-1,Math.floor(k*N)),d=sl(dirs[j],dirs[j+1],k*N-j);pts.push(P3(d,rf(k)))}
  if(o.tail)for(const q of o.tail){const y=q[1],f=ss(-.3,-2.2,y)*wind;pts.push(V(q[0]*H,(y+f*.35)*H,(q[2]-f*1.35+hz(y))*H))}
  if(o.wave){const L0=pts.length;const cv=new THREE.CatmullRomCurve3(pts,false,'centripetal'),q=[],M2=o.wn||26;for(let i=0;i<=M2;i++){const k=i/M2,p=cv.getPoint(k),T=cv.getTangent(k),N=out(p),S=T.clone().cross(N).normalize(),am=o.wave*H*ss(o.w0??.25,(o.w0??.25)+.3,k),ph=(o.wf||3)*2*PI*k+(o.ph||0);q.push(p.addScaledVector(S,sin(ph)*am).addScaledVector(N,cos(ph)*am*.7))}pts.length=0;pts.push(...q)}
  const wd=(o.w||.1)*H,th=(o.d||.045)*H,sh=o.sharp||2.4,root=o.root??.35,wf=t=>(root+(1-root)*ss(0,.28,t))*(1-pow(t,sh))*(o.end?mix(1,o.end,t):1)+.004;
  const q=add(hd,sweep(pts,t=>wd*wf(t),t=>th*wf(t),out,o.nt||(o.tail?40:24),10,u=>1+.05*cos(u*2*PI*4)),(n++%3)?mA:mB);q.userData.sway=o.tail?.45:0;return q};
 const floorg=i=>[0,.25,.5,1.5,1.8,2.05][i%6]*.8;const seg=(k,f)=>{for(let i=0;i<k;i++)f(k>1?i/(k-1):.5,i)};
 // the cap: fits the skull; hairline higher in front
 const lineT=a=>{if(hs===4){const f=abs(((a+PI*3)%(2*PI))-PI);return mix(1.20,1.58,ss(.70,1.30,f))+(hat?.36:.26)*ss(1.6,2.7,f)}if(hs===3&&girl){const f=abs(((a+PI*3)%(2*PI))-PI);return hat?mix(2.38,1.0,ss(2.6,.85,f)):f<1.05?mix(1.49,1.0,ss(1.05,.85,f)):mix(1.49,2.40,ss(1.05,2.3,f))}const f=abs(((a+PI*3)%(2*PI))-PI);return mix(girl?1.95:1.86,1.0,ss(1.5,.85,f))+(girl?0:.14*ss(2.2,2.8,f))};
 if(!hat)add(hd,grid(64,30,(u,v)=>{const a=-u*2*PI,t=v*lineT(a);return P3(D(a,t),1.045+.03*Math.exp(-t*t*2)-.05*ss(.86,1,v))}),mD,1);
 else add(hd,grid(64,20,(u,v)=>{const a=-u*2*PI,t=mix(1.0,max(1.02,lineT(a)),v);return P3(D(a,t),1.035-.04*ss(.8,1,v))}),mD,1);
 const W0=D(PI*.94,.42); // the whorl
 // where long hair hangs: a = direction round the head, y in head sizes
 const fall=(a,y,sp=0)=>{const k=ss(-.25,-1.15,y),x=sin(a)*mix(1.05,.74+sp,k),z=mix(cos(a)*1.0-.03,-.64+cos(a)*.26,k);return[x,y,z]};
 // big soft waves: the lock swings out and in on its way down, neighbours together
 const wv=(a,le,g,x0=0)=>{const o=[],s=a>PI?-1:1;for(let j=0;j<=11;j++){const k=j/11,y=mix(-.52,-le,k),q=fall(a,y,.16*k),ph=(y*-1.0-.52)*2*PI/.84+g,am=.08*ss(0,.25,k)*(1+.35*k);const n=Math.hypot(q[0],q[2]+.35)||1;const ux=q[0]/n,uz=(q[2]+.35)/n;o.push([q[0]+ux*sin(ph)*am+uz*cos(ph)*am*.55+x0,y,q[2]+uz*sin(ph)*am-ux*cos(ph)*am*.55])}return o};
 // ---------------- short hair ----------------
 if(!girl){
  if(hs===4){ // the bowl cut: everything falls from the crown to one soft even line, ends turned in
   const Cw=D(PI,.10),line=a=>{const f=abs(((a+PI*3)%(2*PI))-PI);return mix(1.385,1.74,ss(.70,1.30,f))+(hat?.34:.20)*ss(1.6,2.7,f)};
   const ring=(N,dt,rr,off,wd)=>{for(let i=0;i<N;i++){const a=(i+off)/N*2*PI,m=(i*7+(off?3:0))%11,un=[0,.10,-.05,.05,-.10,.13,-.02,.07,-.08,.03,-.12][m]*(hat?.75:1),sw=[.02,-.05,.04,0,.06,-.03,-.06,.05,.01,-.04,.03][m],t=line(a)+dt+un*(abs(((a+PI*3)%(2*PI))-PI)<.8?.55:.8);if(hat){L([D(a,1.03),D(a,1.25),D(a+sw,t)],{w:wd,d:.05,r:q=>rr-.02+.02*sin(q*PI)-.02*q*q,sharp:4.2,root:1,end:.75});continue}
     L([sl(Cw,D(a,1),.04),sl(Cw,D(a,1.2),.55),D(a,1.15),D(a+sw,t)],{w:wd*1.12*(1+.12*sin(m*2)),d:.05,r:q=>rr+.055+.03*Math.exp(-q*q*6)-.045*pow(q,5),sharp:5,root:.22,end:.8,nt:30})}};
   ring(40,-.01,1.06,0,.115);ring(34,-.05,hat?1.07:1.085,.5,.12);
   return}
  const curl=hs===2?.055:0,part=hs===3?.30:0;
  if(!hat){
   // back and sides: close to the head, layered
   for(const[ly,T,rr]of[[0,0,1.07],[1,-.42,1.10],[2,-.80,1.12]])seg(ly?17:21,(k,i)=>{const a=mix(1.28,2*PI-1.28,k)+RR(-.05,.05),side=abs(PI-a)/PI,t=mix(2.24,1.74,ss(.15,.62,side))+T+RR(-.07,.05);L([W0,sl(W0,D(a,t),.5).add(V(RR(-.05,.05),0,0)),D(a+(hs===2?RR(-.15,.15):.05),t)],{w:.14,d:.045,r:q=>rr+.035*sin(q*PI)-(ly?0:.03*q)+(hs===2?.03*q:0)-.03*pow(q,3),sharp:3.6,wave:curl,wf:1.6,ph:i*2.1,w0:.1})});
   // sideburns
   for(const s of[-1,1])seg(3,(k)=>L([D(s*(1.35+k*.18),1.0),D(s*(1.22+k*.2),1.50),D(s*(1.17+k*.22),1.86-k*.05)],{w:.085,d:.035,r:q=>1.07-.03*q,sharp:1.8}));
  }else{seg(19,(k,i)=>{const a=mix(1.12,2*PI-1.12,k),side=abs(PI-a)/PI;L([D(a,1.1),D(a,1.45),D(a+RR(-.06,.06),mix(2.14,1.78,side)+RR(-.06,.05))],{w:.12,d:.05,r:q=>1.05+(hs===2?.05*q:.0),sharp:2,root:1,wave:curl*.8,wf:1.3,ph:i*2,w0:.1})})}
  // fringe
  const t0=hat?1.0:.50;
  if(hs===3){for(const s of[-1,1])seg(hat?6:8,(k,i)=>{const w0=part+s*.03,a1=part+s*mix(.30,1.25,k),a2=part*.35+s*mix(.62,1.42,k),t2=mix(1.26,1.66,k)+RR(-.03,.03);L([hat?D(w0+s*k*.55,1.02):D(w0+s*.02,mix(.95,.30,k)),D(a1,mix(1.05,1.12,k)),D(a2,t2)],{w:.105,d:.05,r:q=>(hat?1.05:1.09)+(hat?.05:.10)*sin(q*PI*.85)-.02*q,sharp:2.2,root:hat?1:.4})})}
  else{const k0=hs===2?.0:.0;for(const[ly,N,tt,rr]of(hat?[[0,11,1.30,1.05]]:[[0,13,1.32,1.07],[1,10,1.16,1.11],[2,8,.98,1.135]]))seg(N,(k,i)=>{const a=mix(-1.12,1.12,k),t=tt+.26*pow(abs(a)/1.12,2.2)+[0,.07,-.06,.04,-.03][i%5]*(ly?.8:1),sw=hs===1?.16:.05;L([hat?D(a*.98,1.02):D(a*.55-.12,t0-.12*ly),D(a*.86-sw*.2,mix(t0,t,.55)),D(a+sw+(hs===2?RR(-.12,.12):RR(-.03,.03)),t)],{w:hs===2?.105:.098,d:.045,r:q=>rr+(hat?.02:.05)*sin(q*PI*.9)-.02*q+(hs===2?.03*q:0),sharp:2,root:hat?1:.5,wave:curl,wf:1.5,ph:i*1.7,w0:.2})});
   if(!hat){for(const s of[-1,1])seg(5,(k,i)=>L([D(s*mix(.5,1.5,k),.42),D(s*mix(1.0,1.45,k),1.0),D(s*mix(1.12,1.55,k),1.56+RR(-.05,.06))],{w:.11,d:.045,r:q=>1.09+.035*sin(q*PI)-.03*q,sharp:2,wave:curl,wf:1.5,ph:i*2.4,w0:.15}));
    // top: covers the crown with short tousled ends
    seg(hs===2?15:11,(k,i)=>{const a=k*2*PI*(1-1/12)+.3;L([sl(W0,D(a,.5),.05),sl(W0,D(a,.75),.55),D(a+.25,.80+RR(-.08,.1))],{w:.12,d:.05,r:q=>1.12+.035*sin(q*PI)+(hs===2?.02*q:-.01*q),sharp:1.8,root:.6,wave:curl,wf:1.2,ph:i*1.9,w0:.1})})}}
  if(hs===3&&!hat)seg(13,(k,i)=>{const a=mix(1.0,2*PI-1.0,k);L([D(part*.6,.22),sl(D(part,.2),D(a,1.3),.55),D(a,1.30+RR(-.06,.06))],{w:.13,d:.05,r:q=>1.10+.05*sin(q*PI),sharp:2.2,root:.6})});
  return}
 // ---------------- long hair ----------------
 const wavy=hs===2,tied=hs===3,braid=tied&&hat,pony=tied&&!hat,part=wavy?-.38:.04;
 const len=wavy?2.05:2.25;
 // bangs: light, a little open in the middle (waves: swept from a side part)
 if(wavy)for(const s of[-1,1])seg(hat?6:9,(k,i)=>{const big=s>0,a2=part*.4+s*mix(big?.62:.36,1.36,k);L([hat?D(part+s*(.05+k*.7),1.02):D(part+s*.02,mix(1.0,.22,k)),D(part+s*mix(big?.55:.25,1.05,k),mix(1.02,1.0,k)),D(a2,mix(big?1.36:1.42,1.72,k)+RR(-.02,.02))],{w:.11,d:.045,r:q=>(hat?1.045:1.08)+(hat?.05:.085)*sin(q*PI*.85)-.01*q,sharp:2.6,root:hat?1:.4})});
 else{for(const[N,tt,rr,ww]of(hat?[[13,1.40,1.045,.075]]:[[15,1.40,1.06,.075],[9,1.30,1.085,.09]]))seg(N,(k,i)=>{const a=mix(-.98,.98,k),t=tt+.24*pow(abs(a),2.4)+[0,.05,-.05,.03,-.02][i%5]-.04*Math.exp(-a*a*18);L([hat?D(a*.97,1.02):D(a*.42,.36),D(a*.82,mix(hat?1.15:.5,t,.55)),D(a*(1+.05),t)],{w:ww,d:.032,r:q=>rr+(hat?.015:.05)*sin(q*PI*.9)-.015*q,sharp:2.4,root:hat?1:.5})})}
 // hair from the part over the sides to the back
 if(!hat&&!pony)for(const s of[-1,1])seg(13,(k,i)=>{const a1=s*mix(1.08,PI*.98,k),ws=wavy?.05:0,y0=-.35,le=mix(wavy?1.7:1.75,len,ss(0,.8,k))+[0,.09,-.05,.05,-.09][i%5];const T=wavy?wv((a1+2*PI)%(2*PI),le,floorg(i)):[-.62,-1.05,-1.5,-le].map(y=>fall(a1,y));if(!wavy){T[3][0]*=.80;T[3][2]+=.05};L([D(part+s*.02,mix(.70,.10,min(1,k*2))+(k>.5?(k-.5)*.5:0)*0),D(s*mix(.95,PI*.93,k),mix(.85,.95,k)),D(a1,1.62)],{tail:T,w:wavy?.19:.165,d:wavy?.085:.06,r:q=>1.09+.045*sin(q*PI*.9),sharp:wavy?7:16,end:wavy?.6:.74,root:.5,nt:56,wave:0,wf:2.1,ph:i*.32*s,w0:.42,wn:40})});
 if(!hat&&!pony)seg(7,(k,i)=>{const a=(k-.5)*1.1;L([D(part+a*.10,.62),D(part*.3+a*.4,.06),D(PI-a*.9,.55),D(PI-a*.8,1.25)],{w:.13,d:.03,r:q=>1.085+.035*ss(0,.5,q)-.015*q,sharp:4,root:.12})});
 // under a hat: from the brim down
 if(hat&&!braid)seg(23,(k,i)=>{const a=mix(1.14,2*PI-1.14,k),side=abs(PI-a)/PI,le=mix(len,wavy?1.7:1.75,ss(.05,.62,side))+[0,.09,-.05,.05,-.09][i%5];const T=wavy?wv((a+2*PI)%(2*PI),le,floorg(i)):[-.62,-1.05,-1.5,-le].map(y=>fall(a,y));if(!wavy){T[3][0]*=.80;T[3][2]+=.05};L([D(a,1.12),D(a,1.4),D(a,1.66)],{tail:T,w:wavy?.185:.165,d:wavy?.085:.06,r:q=>1.045+.01*q,sharp:wavy?7:16,end:wavy?.6:.74,root:1,nt:54,wave:0,wf:2.0,ph:i*.32,w0:.32,wn:38})});
 // the hair behind the neck, so nothing shows through
 if(!tied)add(hd,grid(30,24,(u,v)=>{const a=mix(1.45,2*PI-1.45,v<0?0:u),y=mix(-.1,-len+.24+.42*pow(abs(u*2-1),2),v),q=fall(a,y),f=ss(-.3,-2.2,y)*wind;return V(q[0]*H*.95,(q[1]+f*.35)*H,(q[2]*.93-f*1.35+hz(q[1]))*H)},false),M(C(w.hair,-.25),{rough:.8,side:2}),1).userData.sway=.4;
 // strands that frame the face
 if(hat)for(const s of[-1,1])seg(4,k=>L([D(s*(.84+k*.24),1.02),D(s*(.92+k*.2),1.32),D(s*(1.02+k*.14),1.60+k*.08)],{w:.10,d:.04,r:q=>1.05+.015*sin(q*PI)-.02*q,sharp:2.6,root:1}));
 for(const s of[-1,1]){const F=wavy?[[s*1.02,-.55,.30],[s*.90,-.98,.42],[s*.72,-1.35,.60],[s*.62,-1.72,.66]]:tied?[[s*.93,-.5,.38],[s*.82,-.80,.46]]:[[s*.95,-.5,.36],[s*.85,-.85,.46],[s*.76,-1.15,.56]];const N=wavy?4:2;seg(N,(k,i)=>L([D(s*(hat?1.05+k*.1:.75+k*.15),hat?1.12:.62),D(s*(1.06+k*.12),1.25),D(s*(1.13+k*.13),1.66)],{tail:wavy?F.flatMap((q,j)=>j<3?[q,[0,1,2].map(m=>(q[m]+F[j+1][m])/2)]:[q]).map((q,j)=>{const g=(j+.4+k*.5)*2*PI/3.4,am=.10*ss(-.5,2,j);return[q[0]+s*sin(g)*am+s*k*.10,q[1]-k*.06*j/3,q[2]+cos(g)*am*.6-k*.22]}):F.map((q,j)=>[q[0]+s*k*.05,q[1]-(j===F.length-1?k*.12:0),q[2]-k*.12]),w:wavy?.15:.085,d:wavy?.07:.045,r:q=>(wavy?1.10:1.06)+(hat?0:.04*sin(q*PI)),sharp:wavy?4.5:3,root:hat?1:.4,nt:44,wave:wavy?0:.012,wf:wavy?2.0:1,ph:i*.7+(s>0?.3:0),w0:.4,wn:36}))}
 const ring=(c,nrm,R0,R1,m)=>{const g=new THREE.TorusGeometry(R0*H,R1*H,14,36),q=add(hd,g,m);q.position.copy(c);q.quaternion.setFromUnitVectors(V(0,0,1),nrm.clone().normalize());return q};
 if(braid)for(const s of[-1,1]){ // gathered low behind the ear, over the shoulder to the front
  seg(11,(k,i)=>{const a=s*mix(1.12,PI-.04,k);L([D(a,1.12),D(a,mix(1.45,1.72,k)),D(s*mix(1.25,2.55,k),mix(1.72,2.22,k)),D(s*mix(1.3,1.95,k),mix(1.9,2.3,k))],{tail:[[s*.90,-.70,.02]],w:.16,d:.06,r:q=>1.045+.03*sin(q*PI),sharp:9,root:1,end:.7,nt:30})});
  const cv=new THREE.CatmullRomCurve3([[.90,-.70,.04],[.86,-.95,.22],[.74,-1.22,.50],[.66,-1.55,.66],[.62,-1.90,.70]].map(q=>{const f=ss(-.6,-2,q[1])*wind;return V(s*q[0]*H,(q[1]+f*.3)*H,(q[2]-f*1.2)*H)})),N=9;
  for(let i=0;i<N;i++)for(const e of[-1,1]){const k0=(i+(e>0?.5:0))/(N+.6),k1=min(1,k0+.19),kk=1-.32*k0,A=cv.getPoint(k0),B=cv.getPoint(min(1,k0+.1)),Z=cv.getPoint(k1),T=cv.getTangent(k0),Nn=V(s*.25,.1,1).normalize(),S=T.clone().cross(Nn).normalize(),q=.085*H*kk;const pp=[A.addScaledVector(S,e*q*.55),B.addScaledVector(S,e*q*1.0).addScaledVector(Nn,q*.35),Z.addScaledVector(S,-e*q*.25).addScaledVector(Nn,q*.05)];const m=add(hd,sweep(pp,round(.088*H*kk,.35,.45),round(.072*H*kk,.35,.45),()=>Nn,16,14,u=>1+.045*cos(u*2*PI*5)),i%2?mA:mB);m.userData.sway=.4}
  const E=cv.getPoint(1),T=cv.getTangent(1);ring(E.clone().addScaledVector(T,-.01*H),T,.062,.036,tie);seg(5,(k,i)=>{const d=(k-.5)*.12,e=E.clone().multiplyScalar(1/H);const p=[E.clone(),E.clone().add(V(d*.7*H,-.12*H,.01*H)),E.clone().add(V(d*1.1*H,-(.30-abs(d))*H,.0))];add(hd,sweep(p,t=>.055*H*(1-pow(t,2.2))+1e-4,t=>.04*H*(1-pow(t,2.2))+1e-4,()=>V(0,0,1),14,10),mA)})}
 if(pony){const B=D(PI,.62),b=P3(B,1.13);
  // swept back from the hairline to the knot
  seg(43,(k,i)=>{const a=mix(-PI,PI,(i+.5)/43),f=abs(a),st0=D(a,f<1.05?1.0:mix(1.45,2.36,ss(1.05,2.3,f)));L([st0,sl(st0,B,.5).add(V(0,.10,0)),B],{w:.135,d:.045,r:q=>1.03+.055*sin(q*PI)+.05*q,sharp:14,root:.3,end:.55})});
  const bb=b.clone().multiplyScalar(1/H);ring(b.clone().add(V(0,.05*H,-.07*H)),V(0,.75,-1),.115,.066,M(w.tie2||'#f0b84a',{rough:.9,sheen:.6,bump:'knit',rep:[8,1],bs:1.5}));
  seg(17,(k,i)=>{const an=i*2.4,q=sqrt((i+.5)/17),dx=cos(an)*q,dz=sin(an)*q,f=wind;const p=[[dx*.07,bb.y,bb.z+.04],[dx*.17,bb.y+.17+dz*.05,bb.z-.22+dz*.05],[dx*.30,bb.y+.02,bb.z-.50+dz*.15],[dx*.32,bb.y-.5,bb.z-.62+dz*.2],[dx*.27,bb.y-1.05,bb.z-.52+dz*.18],[dx*.10+.03,bb.y-1.62-.14*dz,bb.z-.30+dz*.08]].map((c,j)=>V(c[0]*H,(c[1]+f*[0,0,.05,.3,.62,.95][j])*H,(c[2]-f*[0,0,.1,.35,.62,.85][j])*H));const m=add(hd,sweep(p,t=>.125*H*(.45+.55*ss(0,.25,t))*(1-pow(t,4))+1e-4,t=>.075*H*(.5+.5*ss(0,.25,t))*(1-pow(t,4))+1e-4,c=>V(dx,.2,dz-.3).normalize(),36,10,u=>1+.05*cos(u*2*PI*4)),i%3?mA:mB);m.userData.sway=.5})}
 if(w.clip&&!pony){const c=P3(D(wavy?.98:.95,1.08),wavy?1.20:1.19);for(const k of[-1,1])add(hd,sweep([c.clone().add(V(-H*.09,k*H*.045+H*.05,0)),c.clone().add(V(H*.01,k*H*.045,0)),c.clone().add(V(H*.10,k*H*.045-H*.07,-H*.05))],round(H*.028,.3,.3),round(H*.028,.3,.3),out,10,8),gold)}
}
// hairstyles: 1 straight, 2 soft waves, 3 side part / ponytail / braids, 4 bowl cut (short hair only), 0 the first version. Chosen by the author on 2026-12-29; passers-by use 1 unless over.hs says otherwise.
export const HS={boy:4,girl:1,beanie:4,dream:1};
export const WHO={
 boy:{girl:false,hair:'#33231f',hairKind:'short',coat:'#33569a',lining:'#e9d9b8',scarf:'#35b2cf',glove:'#e9d9b8',pants:'#343a55',boot:'#7a4a30',skin:'#ffdfc9',iris:['#2a1a18','#5b3828','#a8683c','#ffcf8e'],duffle:true},
 girl:{girl:true,hair:'#3a2522',hairKind:'long',coat:'#33569a',lining:'#e9d9b8',scarf:'#35b2cf',glove:'#e9d9b8',pants:'#3a3450',boot:'#7a4a30',skin:'#ffdbc7',iris:['#2a1a18','#5b3828','#a8683c','#ffcf8e'],duffle:true,clip:true},
 beanie:{girl:false,hair:'#33231f',hairKind:'hatshort',hat:'#2f9468',pom:'#ffd24a',coat:'#33569a',lining:'#e9d9b8',scarf:'#35b2cf',glove:'#e9d9b8',pants:'#343a55',boot:'#7a4a30',skin:'#ffdfc9',iris:['#2a1a18','#5b3828','#a8683c','#ffcf8e'],duffle:true},
 dream:{girl:true,hair:'#5a3526',hairKind:'hatlong',hat:'#f2a5bc',pom:'#fdf6f1',coat:'#f8efe4',lining:'#fffaf2',scarf:'#dd4138',glove:'#f2a5bc',pants:'#4b3a52',boot:'#8a5238',skin:'#ffdccb',iris:['#2c1512','#6e3a22','#c27a3e','#ffd890'],star:true}};
export function build(who,S,pose={}){seed=11;const st=STYLES[S],w={...WHO[who],...(pose.over||{})};const other=pose.over&&(pose.over.hair||pose.over.hairKind);if(w.hs==null){w.hs=other?1:HS[who];if(!(pose.over&&pose.over.hair))w.hair=/^dream|hatlong/.test(who+w.hairKind)?'#432a22':'#2b1d1b'}const g=new THREE.Group(),hands={},P=pose,body=new THREE.Group(),line=[];g.add(body);
 const M=(c,o)=>mat(st,c,o),add=(par,geo,m,noline)=>{const q=new THREE.Mesh(geo,m);q.castShadow=q.receiveShadow=true;if(noline)q.userData.noline=1;par.add(q);return q};
 const coatM=M(w.coat,{rough:.95,sheen:.35,bump:'wool',rep:[4,2],bs:3}),coatD=M(C(w.coat,-.22),{rough:.9,sheen:.6,bump:'wool',rep:[5,1]}),lin=M(w.lining,{rough:1,sheen:.8,bump:'wool',rep:[4,1],bs:2}),scM=M(w.scarf,{rough:1,sheen:.8,bump:'knit',rep:[10,2],bs:2.2}),glM=M(w.glove,{rough:1,sheen:.7,bump:'knit',rep:[3,2],bs:1.6}),skM=M(w.skin,{rough:.55,sheen:.3}),haM=M(w.hair,{map:hairMap(w.hair,st.toon),rough:.5,sheen:.2,coat:.15}),haD=M(new THREE.Color(w.hair).lerp(new THREE.Color('#a8613a'),.12),{rough:.6}),pM=M(w.pants,{rough:.9}),bM=M(w.boot,{rough:.5,coat:.25}),sole=M('#2c2330',{rough:.7}),wood=M('#b98a55',{rough:.5,coat:.3}),gold=M('#f2bf58',{rough:.3,coat:.6});
 // body: turned profile, a little flatter front to back, soft folds at the hem
 const hip=V(0,st.hipY+(P.dy||0),0),lean=P.lean||0;body.position.copy(hip);body.rotation.x=lean;body.rotation.y=P.twist||0;
 const top=st.neckY-st.hipY,sh=st.shY-st.hipY,hem=-st.coatLen,stride=P.stride||0,wind=P.wind||0,girl=w.girl;
 const prof=y=>{const wa=girl?.80:.92,k=(y-hem)/(top-hem);const pts=[[0,st.hem*(girl?1.06:.94)],[.3,mix(st.hem,st.bodyW,.62)],[.58,st.bodyW*wa],[.8,st.bodyW*.93],[.92,st.bodyW*.72],[1,st.bodyW*.42]];for(let i=0;i<5;i++)if(k<=pts[i+1][0]){const u=(k-pts[i][0])/(pts[i+1][0]-pts[i][0]);const p0=pts[max(0,i-1)][1],p1=pts[i][1],p2=pts[i+1][1],p3=pts[min(5,i+2)][1];return .5*((2*p1)+(p2-p0)*u+(2*p0-5*p1+4*p2-p3)*u*u+(3*p1-p0-3*p2+p3)*u*u*u)}return pts[5][1]};
 const surf=(a,y,off=0)=>{const k=1-cl((y-hem)/(-hem+.06)),r=prof(y)*(1+k*k*(.05*sin(a*7+.6)+.035*sin(a*4+2))+.012*sin(a*3+y*60)*ss(0,.3,k)*(1-k))+off;const x=sin(a)*r,z=cos(a)*r*.84;return V(x*(1-abs(stride)*.12*k),y+k*k*.012*sin(a*3+1)+k*k*(z<0?wind*.035:0),z*(1+abs(stride)*.55*k*k)-wind*.05*k*k)};
 add(body,grid(72,36,(u,v)=>surf(-u*2*PI,mix(top,hem,v))),new Object(coatM));
 add(body,grid(72,6,(u,v)=>{const a=-u*2*PI;return surf(a,hem+.004,-.001).lerp(V(0,hem+.03,0),v)}),M(C(w.coat,-.5),{side:2}),1);
 // hem band
 const band=(y0,y1,off,m,a0=-PI,a1=PI)=>add(body,grid(72,10,(u,v)=>{const a=mix(a1,a0,u),q=mix(y1,y0,v);return surf(a,q,off*sqrt(max(0,1-pow(2*v-1,6))))}),m);
 band(hem,hem+.018,.004,girl&&!w.duffle?lin:coatD);
 // front placket, pockets, fastenings
 const patch=(a0,a1,y0,y1,off,m)=>add(body,grid(14,22,(u,v)=>{const e=min(1,sqrt(max(0,1-pow(2*u-1,8)))*sqrt(max(0,1-pow(2*v-1,10))));return surf(mix(a1,a0,u),mix(y1,y0,v),-.004+(off+.004)*e)},false),m);
 const pw=.032/st.bodyW*.5;patch(-pw*1.5,pw*1.5,hem+.004,sh-.01,.0055,coatM);
 const nB=S==='B'?4:3;for(let i=0;i<nB;i++){const y=mix(sh-.055,hem*.25,i/(nB-1));
  if(w.duffle){for(const s of[-1,1]){const p=surf(s*pw*1.9,y,.009),q=surf(0,y,.013);add(body,sweep([p,p.clone().lerp(q,.5).add(V(0,.002,.002)),q],round(.0042),round(.003),()=>V(0,0,1),10,8),lin)}const a=surf(-pw*1.0,y,.015),b=surf(pw*1.0,y,.015);add(body,sweep([a,a.clone().lerp(b,.5).add(V(0,0,.004)),b],round(.0072,.25,.25),round(.0072,.25,.25),()=>V(0,0,1),12,10),wood)}
  else{for(const s of[-1,1]){const p=surf(s*pw*1.05,y,.007),b=add(body,new THREE.SphereGeometry(.0095,18,12),gold);b.position.copy(p);b.scale.z=.55;b.rotation.y=s*pw}}}
 for(const s of[-1,1]){const y=hem*.42,a=s*.92;patch(a-.27,a+.27,y-.028,y+.02,.006,coatM);patch(a-.3,a+.3,y+.008,y+.024,.0095,coatD)}
 // belt for Dream (a small waist), hood for the player
 if(!w.duffle){const y=(sh)*.38;band(y-.009,y+.009,.005,M(C(w.coat,-.16),{rough:.9,sheen:.5}))}
 else{const y=sh+.004,r=st.bodyW;add(body,sweep([V(-r*.62,y+.0,r*.38),V(-r*.86,y-.004,-r*.15),V(-r*.55,y-.02,-r*.82),V(0,y-.038,-r*1.02),V(r*.55,y-.02,-r*.82),V(r*.86,y-.004,-r*.15),V(r*.62,y,r*.38)],round(t=>.018+.028*sin(t*PI),.1,.1),round(t=>.013+.016*sin(t*PI),.1,.1),()=>V(0,1,-.4),36,16),coatM);add(body,sweep([V(-r*.5,y+.018,r*.3),V(-r*.66,y+.016,-r*.2),V(0,y+.004,-r*.76),V(r*.66,y+.016,-r*.2),V(r*.5,y+.018,r*.3)],round(.011),round(.011),()=>V(0,1,0),30,12),lin)}
 // shoulder cape collar for Dream
 if(!w.duffle)add(body,grid(60,14,(u,v)=>{const a=-u*2*PI,y=mix(sh+.028,sh-.036-.012*pow(abs(sin(a)),2),v);const p=surf(a,y,.003+.013*sqrt(v)*(1-.75*pow(v,12)));p.x*=1+.09*v;return p}),lin);
 // arms
 const L=st.arm,ang=(s,q)=>{const[o=.28,f=0]=q||[];return V(s*sin(o)*cos(f*.4),-cos(o)*cos(f),sin(f))};
 for(const[s,key]of[[-1,'armR'],[1,'armL']]){const q=P[key]||{o:.3,f:.08,b:.25};const so=V(s*st.bodyW*.70,sh-.018+(q.up||0),0),d1=q.dir?q.dir.clone():ang(s,[q.o,q.f]),el=so.clone().addScaledVector(d1,L),d2=q.dir?q.dir.clone().add(V(-s*.12,0,.22)).normalize():ang(s,[(q.o2??q.o-.08),q.f+q.b]),wr=el.clone().addScaledVector(d2,L*.86);
  add(body,limb(so,el,wr,st.armR*1.16,st.armR*1.04,st.armR*1.1,.2),coatM);const c0=wr.clone().addScaledVector(d2,-.020),c1=wr.clone().addScaledVector(d2,.004);add(body,sweep([c0,c0.clone().lerp(c1,.5),c1],round(st.armR*1.24,.25,.25),round(st.armR*1.24,.25,.25),()=>V(1,.1,.1),10,20),w.duffle?coatD:lin);
  const h=st.hand,h0=wr.clone(),h1=wr.clone().addScaledVector(d2,h*1.0),h2=wr.clone().addScaledVector(d2,h*2.0);hands[key]=h1;add(body,sweep([h0,h1,h2],round(t=>h*(.72+.3*sin(t*PI*.8)),.1,.5),round(t=>h*(.6+.2*sin(t*PI*.8)),.1,.5),()=>V(1,0,.2),16,16),glM);
  const n=V(0,0,1).addScaledVector(d2,-d2.z).normalize(),t0=h1.clone().addScaledVector(n,h*.45).addScaledVector(d2,-h*.2);add(body,sweep([t0,t0.clone().addScaledVector(d2,h*.45).addScaledVector(n,h*.35),t0.clone().addScaledVector(d2,h*.95).addScaledVector(n,h*.38)],round(h*.33,.3,.4),round(h*.33,.3,.4),()=>V(1,0,0),12,10),glM)}
 // legs (not turned with the upper body)
 const lt=(st.hipY-st.boot*.95)/2;
 for(const[s,key]of[[-1,'footR'],[1,'footL']]){const f=P[key]||[0,0,0],hp=V(s*st.bodyW*.42,hip.y-.01,0),an=V(s*st.bodyW*.46,st.boot*.95+f[0],f[1]);const[kn,ank]=bend(hp,an,lt*1.02,lt*1.02,V(s*.12,0,1));{const lim=st.hem*(.60+.45*abs(stride));if(!P.sit&&kn.y>hip.y-st.coatLen-.03)kn.z=min(kn.z,max(lim,ank.z*.7))}
  add(g,limb(hp,kn,ank,st.leg*1.3,st.leg*1.0,st.leg*.74),pM);
  const b=new THREE.Group();b.position.copy(ank);b.rotation.x=f[2]||0;b.rotation.y=s*.16;g.add(b);const k=st.boot;
  add(b,grid(36,26,(u,v)=>{const a=u*2*PI,t=v*PI,y=-cos(t),r=pow(sin(t),.72);let x=cos(a)*r*k*.66,z=sin(a)*r*k*1.12+k*.34;const yy=(y<-.55?-.55:y)*k*.92*(1-.22*ss(.2,1.4,z/k));return V(x*(1+.12*ss(.3,1.2,z/k)),yy-k*.28,z)}),bM);
  add(b,sweep([V(0,-k*.25,0),V(0,k*.2,0),V(0,k*.62,-.001)],round(k*.70,.1,.15),round(k*.70,.1,.15),()=>V(0,0,1),12,24),bM);
  add(b,sweep([V(0,k*.46,0),V(0,k*.62,0),V(0,k*.8,0)],round(k*.86,.4,.4),round(k*.86,.4,.4),()=>V(0,0,1),12,24,(u)=>1+.03*sin(u*2*PI*12)),lin);
  add(b,grid(36,8,(u,v)=>{const a=u*2*PI,o=v<.5?1:1-(v-.5)*2,x=cos(a)*k*.70*o,z=sin(a)*k*1.16*o+k*.36;return V(x*(1+.12*ss(.3,1.2,z/k)),-k*.95+(v<.5?(.5-v)*2*k*.22:0),z)}),sole)}
 // head
 const H=st.head,hd=new THREE.Group();hd.position.set(0,top+H*(S==='B'?.93:.83),H*.06);hd.rotation.set((P.pitch||0)-lean*.7,P.look||0,P.roll||0);body.add(hd);
 add(body,sweep([V(0,top-.03,0),V(0,top+.01,.002),V(0,top+H*.3,.004)],()=>H*.26,()=>H*.26,()=>V(0,0,1),8,20),skM);
 const skull=(d)=>{let{x,y,z}=d;const lo=max(0,-y);const nx=x*(1.0+.05*Math.exp(-pow((y+.28)/.3,2))-.30*pow(lo,1.7)),nz=z*(.95-.10*pow(lo,2))+.05*lo*max(0,z);let ny=y*.96;return V(nx,ny,nz+(z>0?.045*Math.exp(-(x*x/.006+pow(y+.24,2)/.008)):0))};
 const hg=new THREE.SphereGeometry(1,72,54),hp=hg.attributes.position,uv=hg.attributes.uv;for(let i=0;i<hp.count;i++){const p=skull(V(hp.getX(i),hp.getY(i),hp.getZ(i)));uv.setXY(i,p.z>-.12?p.x*.5+.5:.5+.499*Math.sign(p.x||1),p.z>-.12?p.y*.5+.5:.9);hp.setXYZ(i,p.x*H,p.y*H,p.z*H)}hg.computeVertexNormals();
 {const fm=M(w.skin,{map:facePaint({st,ex:P.ex,girl,skin:w.skin,lash:'#2a1518',brow:'#'+C(w.hair,-.05).getHexString(),iris:w.iris}),rough:.55,sheen:.3});if(fm.emissive){fm.emissiveMap=fm.map;fm.emissive.set('#ffd9c8');fm.emissiveIntensity=.17}add(hd,hg,fm)}
 if(!w.hat||1)for(const s of[-1,1]){const e=add(hd,new THREE.SphereGeometry(H*.17,18,14),skM);e.scale.set(.5,1.05,.75);e.position.set(s*H*1.0,-H*.16,-H*.02);e.rotation.z=-s*.15}
 if(w.hs)hairdo({w,H,hd,add,M,skull,wind,P,st,gold});
 // ---- hair: overlapping tapered locks laid over the skull ----
 const out0=p=>p.clone().add(V(0,H*.1,0)).normalize(),dir=(a,t)=>V(sin(t)*sin(a),cos(t),sin(t)*cos(a));
 const on=(a,t,r)=>{const d=dir(a,t),q=skull(d);return q.multiplyScalar(H*r)};
 const old=!w.hs;const hat=!!w.hat,long=/long/.test(w.hairKind),cr=[.35,-.38]; // crown
 // cap under the locks
 if(old)add(hd,grid(60,30,(u,v)=>{const a=-u*2*PI,front=ss(1.15,.55,abs(((a+PI*3)%(2*PI))-PI)),t=v*mix(long?2.1:1.84,1.02,front);return on(a,t,1.045+.085*Math.exp(-t*t*2.2)-(long?0:.09*ss(.8,1,v)))}),haD,1);
 const lock=(a0,t0,a1,t1,wd,th,o={})=>{const n=6,pts=[];for(let i=0;i<=n;i++){const k=i/n,a=mix(a0,a1,o.curl?pow(k,o.curl):k),t=mix(t0,t1,k);pts.push(on(a,t,1.06+(o.lift||.05)*sin(k*PI*.9)+(o.flip||0)*k*k*k))}if(o.tail)for(const q of o.tail)pts.push(V(q[0]*H,q[1]*H,q[2]*H));
  const wf=t=>H*wd*(o.wf?o.wf(t):pow(sin(PI*(.12+.88*t*.62+.0)),.6)*(1-pow(t,o.sharp||3.2)))+1e-5;if(old)add(hd,sweep(pts,wf,t=>wf(t)*th/wd+1e-5,out0,o.nt||30,14,(u)=>1+.07*cos(u*2*PI*3)),haM).userData.sway=o.tail?.45:0};
 const ct=.30,ca=PI*.92; // crown whorl: slightly to one side at the back
 const seg=n=>[...Array(n).keys()];
 if(!hat){
  // back and sides
  const N=S==='A'?17:19;for(const i of seg(N)){const a=mix(.98,2*PI-.98,i/(N-1)),side=abs(PI-a)/PI,t1=long?1.95:mix(2.22,1.74,side)+RR(-.06,.06);
   if(long){const x=sin(a),z=cos(a),le=mix(2.45,1.75,side)*(S==='B'?1.35:1)+RR(-.08,.08),bx=x*1.0,bz=min(-.18,z*.72-.32);lock(ca+(a-ca)*.35,ct*.6,a,1.62,.25,.12,{lift:.07,sharp:9,nt:44,tail:[[bx*1.06,-.55,mix(z*.95,bz,.55)-wind*.1],[bx*.98,-1.1,bz*1.05-wind*.35],[bx*.88,-le*.72,bz*1.02-wind*.8],[bx*.74,-le+wind*.35,bz*.95-wind*1.25]]})}
   else lock(ca+(a-ca)*.3,ct*.6,a+RR(-.09,.09),t1,.235,.11,{lift:.05,flip:RR(-.05,.03),sharp:2.8})}
  for(const i of seg(9)){const a=mix(1.35,2*PI-1.35,(i+.5)/9);lock(ca,ct*.2,a,1.35+RR(-.1,.1),.23,.10,{lift:.13,sharp:2.6})}
  // fringe: parted, swept to one side
  const F=girl?[[-1.05,1.62,.2],[-.80,1.36,.2],[-.55,1.27,.2],[-.30,1.22,.19],[-.06,1.20,.17],[.32,1.20,.19],[.58,1.27,.2],[.83,1.40,.2],[1.07,1.64,.2]]:[[-1.12,1.60,.2],[-.90,1.38,.21],[-.64,1.29,.21],[-.38,1.24,.2],[-.12,1.20,.19],[.14,1.22,.19],[.42,1.12,.2],[.68,1.24,.21],[.93,1.42,.2],[1.14,1.62,.2]];
  const part=girl?.12:.42;for(const s of[-1,1])for(const[i,a]of[1.42,1.24,1.06,.92].entries())lock(s*(2.0-i*.42),.36+i*.03,s*(a+.12),(girl?1.72:1.62)-i*.06,.23,.10,{lift:.075,sharp:girl?5:2.8,curl:1.2});
for(const[a,t,wd]of F){const s=a>part?1:-1;lock(part*.8+a*.28,.34,a-s*(girl?-.05:.10),t+RR(-.03,.03),wd,.10,{lift:.10,curl:1.35,sharp:3,flip:.02})}
  for(const s of[-1,1])lock(s*.9,.55,s*(1.24),girl?1.7:1.80,.15,.08,girl?{lift:.08,sharp:8,nt:40,tail:[[s*1.02,-.55,.34-wind*.05],[s*1.03,-.95,.33-wind*.2],[s*.95,-1.35,.36-wind*.5]]}:{lift:.08,sharp:3});
  if(!girl){lock(ca,.05,ca-2.2,.42,.085,.05,{lift:.12,flip:.14,sharp:1.6})}
  if(w.clip&&old){const p=on(.92,1.02,1.26);for(const k of[-1,1]){const m=add(hd,sweep([p.clone().add(V(-H*.10,k*H*.05+H*.05,0)),p.clone().add(V(H*.02,k*H*.05,H*.0)),p.clone().add(V(H*.12,k*H*.05-H*.08,-H*.05))],round(H*.032,.3,.3),round(H*.032,.3,.3),out0,10,8),gold)}}
 }else{
  // hair under a hat
  const Fr=girl?[[-1.0,1.66],[-.76,1.42],[-.5,1.34],[-.25,1.30],[0,1.33],[.27,1.30],[.52,1.34],[.78,1.42],[1.02,1.66]]:[[-1.05,1.62],[-.78,1.40],[-.5,1.31],[-.22,1.26],[.08,1.31],[.36,1.24],[.64,1.34],[.9,1.5]];
  for(const[a,t]of Fr)lock(a*.72+(girl?0:-.14),1.0,a,t+RR(-.02,.02),.18,.075,{lift:.0,sharp:3,curl:1.2});
  const N=15;for(const i of seg(N)){const a=mix(1.1,2*PI-1.1,i/(N-1)),side=abs(PI-a)/PI,x=sin(a),z=cos(a);
   if(long){const le=mix(2.5,1.8,side)*(S==='B'?1.35:1)+RR(-.1,.1),bz=min(-.15,z*.7-.3);lock(a,1.25,a,1.66,.27,.11,{lift:.0,sharp:9,nt:46,tail:[[x*1.06,-.55,mix(z*.95,bz,.5)-wind*.1],[x*1.0,-1.1,bz*1.05-wind*.35],[x*.9,-le*.72,bz*1.02-wind*.8],[x*.78+(i%2?.05:-.05),-le+wind*.35,bz*.9-wind*1.25]]})}
   else lock(a,.9,a,mix(2.2,1.85,side)+RR(-.05,.05),.24,.11,{lift:.03,flip:.08,sharp:3.4})}
  for(const s of[-1,1])if(long){lock(s*1.02,1.15,s*1.22,1.68,.19,.09,{lift:.0,sharp:8,nt:44,tail:[[s*1.04,-.55,.36-wind*.05],[s*1.0,-.95,.40-wind*.2],[s*.9,-1.3,.44-wind*.5],[s*.78,-1.55+wind*.2,.46-wind*.9]]})}else lock(s*1.1,.8,s*1.24,1.86,.16,.08,{sharp:3});
  // knitted hat, sits a little back
  const ht=new THREE.Group();ht.rotation.x=-.34;ht.position.set(0,H*.13,-H*.06);hd.add(ht);const hm=M(w.hat,{rough:1,sheen:.6,bump:'knit',rep:[16,6],bs:2.4}),n=26;
  add(ht,grid(n*8,34,(u,v)=>{const a=-u*2*PI,t=v*1.45,rib=1+.016*abs(sin(u*PI*n))*ss(0,.3,v);const d=dir(a,t);return V(d.x*1.17*rib,(d.y*1.12+.09*pow(max(0,d.y),3)),d.z*1.14*rib).multiplyScalar(H)}),hm);
  add(ht,grid(n*8,18,(u,v)=>{const a=u*2*PI,b=v*2*PI,rib=.022*abs(sin(u*PI*n)),rr=1.17,y=.10+sin(b)*.165,o=cos(b)*(.085)+rib*(cos(b)>0?1:0);return V(sin(a)*(rr+o),y,cos(a)*(rr*.975+o)).multiplyScalar(H)}),hm);
  const pc=V(0,H*1.33,-H*.02),pr=H*.29,pm=M(w.pom,{rough:1,sheen:1});add(ht,new THREE.SphereGeometry(pr*.86,24,18),pm).position.copy(pc);
  const tn=st.toon?150:900,cg=new THREE.ConeGeometry(st.toon?pr*.2:pr*.055,st.toon?pr*.34:pr*.42,st.toon?8:5),pp=[],pn=[],pi=[],q=new THREE.Object3D();{const cp=cg.attributes.position,cn=cg.attributes.normal,ci=cg.index;for(let i=0;i<tn;i++){const y=1-2*(i+.5)/tn,r=sqrt(1-y*y),f=i*2.399963,d=V(cos(f)*r,y,sin(f)*r);d.x+=RR(-.12,.12);d.y+=RR(-.12,.12);d.normalize();q.position.copy(pc).addScaledVector(d,pr*(st.toon?.9:.92));q.quaternion.setFromUnitVectors(V(0,1,0),d);q.updateMatrix();const b=pp.length/3;for(let k=0;k<cp.count;k++){const a=V(cp.getX(k),cp.getY(k),cp.getZ(k)).applyMatrix4(q.matrix),n=V(cn.getX(k),cn.getY(k),cn.getZ(k)).applyQuaternion(q.quaternion);pp.push(a.x,a.y,a.z);pn.push(n.x,n.y,n.z)}for(let k=0;k<ci.count;k++)pi.push(b+ci.getX(k))}}const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));fg.setAttribute('normal',new THREE.Float32BufferAttribute(pn,3));fg.setIndex(pi);add(ht,fg,pm,1);
  if(w.star){const s=new THREE.Shape();for(let i=0;i<10;i++){const a=i*PI/5+PI/2,r=i%2?.048:.105;s[i?'lineTo':'moveTo'](cos(a)*r*H,sin(a)*r*H)}const m=add(ht,new THREE.ExtrudeGeometry(s,{depth:H*.02,bevelEnabled:true,bevelSize:H*.012,bevelThickness:H*.012,bevelSegments:3}),gold);const a=.62;m.position.set(sin(a)*H*1.27,H*.11,cos(a)*H*1.245);m.rotation.set(.0,a,.15)}}
 // ---- scarf ----
 const sr=max(st.bodyW*.54,H*.40),th=S==='B'?.023:.032,sy=top+.012;
 for(const[k,dy,r]of[[0,0,1.06],[1,th*1.15,.94]])add(body,grid(80,16,(u,v)=>{const a=u*2*PI,b=v*2*PI,rb=1+.05*sin(b*5+u*3);return V(sin(a)*(sr*r+cos(b)*th*rb),sy+dy+sin(b)*th*.86*rb+.012*cos(a+k*2)*-1,cos(a)*(sr*r*.94+cos(b)*th*rb)+.004)}),scM);
 const tail=(x,len,tw,wd)=>{const z0=sr*1.0+th*.5,Y=y=>wd?0:surf(x/st.bodyW*.9,min(y,sh-.02),.016).z;const pts=wd?[V(x*.6,sy+.01,-sr*.8),V(x,sy+.012,-sr-.05),V(x*1.3,sy+.0+wd*.03,-sr-.05-len*.5),V(x*1.2,sy-.05+wd*.07,-sr-.05-len)]:[V(x*.8,sy+.004,z0),V(x,sy-.03,max(z0+.006,Y(sy-.03))),V(x*1.05,sy-len*.55,Y(sy-len*.55)+.004),V(x*1.12+tw,sy-len,Y(sy-len)+.007)];
  const n=wd?()=>V(1,.35,.1):()=>V(0,.15,1);const m=add(body,sweep(pts,round(t=>th*(1.12+(wd?.35*t:0)),.12,.03),round(th*.34,.12,.1),n,30,16,(u)=>1+.03*cos(u*2*PI*6)),scM);m.userData.sway=.8;
  const e=pts[3],d=e.clone().sub(pts[2]).normalize(),sd=d.clone().cross(n()).normalize();for(let i=-3;i<=3;i++){const p=e.clone().addScaledVector(sd,i*th*.3);add(body,sweep([p.clone().addScaledVector(d,-.006),p.clone().addScaledVector(d,.010),p.clone().addScaledVector(d,.021).addScaledVector(sd,i*.0008)],round(th*.13,.1,.4),round(th*.13,.1,.4),n,8,6),scM)}};
 if(wind>.3){tail(.035,.17,0,wind*1.3);tail(-.02,.13,0,wind*.6)}else{tail(-st.bodyW*.34,S==='B'?.17:.14,-.006,0);if(S!=='A')tail(-st.bodyW*.06,S==='B'?.12:.10,.004,0)}
 // ink line: the same shapes pushed out a little, seen from behind
 if(st.toon){const lm=(c)=>{const m=new THREE.MeshBasicMaterial({color:c,side:THREE.BackSide});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed = position + normalize(normal) * .0030;')};return m};const cache={},L=[];g.traverse(m=>{if(m.isMesh&&!m.userData.noline&&!m.isInstancedMesh)L.push(m)});for(const m of L){const c='#'+(m.material===haM?C(w.hair):m.material.color).clone().lerp(new THREE.Color('#2a1024'),.86).getHexString();const o=new THREE.Mesh(m.geometry,cache[c]||(cache[c]=lm(m===undefined?0:c)));o.position.copy(m.position);o.rotation.copy(m.rotation);o.scale.copy(m.scale);m.parent.add(o)}}
 g.userData={hd,body,hands};return g}
// drop-in for the old person() of the story pictures: same parameters, about 1.8 tall, feet at y = 0, facing +z
const hx=v=>v==null?undefined:'#'+new THREE.Color(v).getHexString();
export function person(o){const s=1.76,dirOf=(k,q)=>{const a=q?.out??.18,f=q?.fwd??0;return V(k*sin(a),-cos(a)*cos(f),-cos(a)*sin(f)).normalize()},P={look:o.look,pitch:o.tilt,roll:o.roll,wind:o.wind?.6:0,ex:o.ex,armR:{dir:dirOf(-1,o.armL)},armL:{dir:dirOf(1,o.armR)}}; // the old "L" is the one at -x
 for(const k of['armR','armL'])if(P[k].dir.y>0)P[k].up=.012;
 if(o.sit){P.dy=.035;P.footR=[.14,.19,-1.15];P.footL=[.15,.20,-1.15]}else if(o.step){P.stride=min(.9,abs(o.step)*.8);for(const[k,q]of[['footR',-1],['footL',1]]){const a=q*o.step;P[k]=[(1-cos(a))*.2+(a>0?abs(sin(a))*.035:0),-sin(a)*.24,a*.8]}P.dy=-.02*abs(o.step)}
 const dream=o.button!=null,girl=!!o.long,ov={girl};if(o.coat!=null)ov.coat=hx(o.coat);if(o.scarf!=null)ov.scarf=hx(o.scarf);if(o.mitten!=null)ov.glove=hx(o.mitten);if(o.pants!=null)ov.pants=hx(o.pants);if(o.hairCol!=null)ov.hair=hx(o.hairCol);if(o.hatCol!=null)ov.hat=hx(o.hatCol);if(o.pomCol!=null)ov.pom=hx(o.pomCol);
 const who=o.who||(o.hat?(girl?'dream':'beanie'):girl?'girl':'boy');if(!o.who)P.over={...ov,hairKind:o.hat?(girl?'hatlong':'hatshort'):girl?'long':'short',star:false,clip:false};else if(o.over)P.over=o.over;
 const g=build(who,'A',P),w=new THREE.Group();w.add(g);w.name='person';for(const[k,h]of[['holdR','armL'],['holdL','armR']])if(o[k]){const c=new THREE.Group(),p=g.userData.hands[h];c.position.copy(p);c.scale.setScalar(1/s);o[k].position.set(0,0,0);o[k].rotation.x=o[k].rotation.z=0;c.add(o[k]);g.userData.body.add(c)}
 w.scale.setScalar(s*(o.s??1));w.userData={head:g.userData.hd};return w}
// a stride, ph in turns; k: how big (1 = running)
export function gait(ph,k=1){const f=p=>{const a=p*2*PI,l=max(0,sin(a));return[l*l*.085*k+ (k>.8?.012:0),cos(a)*.15*k,(l>0?l*.95*k:0)-(cos(a)>.6&&sin(a)<=0?.25*k:0)]},sw=cos(ph*2*PI);return{lean:.17*k,dy:-.014*k+abs(sin(ph*2*PI))*.022*k,stride:.75*k,wind:k>.8?.72:.25,twist:sw*.12*k,pitch:-.05*k,armR:{o:.24,f:-sw*.95*k,b:mix(.3,1.15,k)},armL:{o:.24,f:sw*.95*k,b:mix(.3,1.15,k)},footR:f(ph),footL:f(ph+.5)}}
export const GAME={idle:{armR:{o:.24,f:.08,b:.25},armL:{o:.24,f:.02,b:.25}},
 jump:{lean:.08,dy:.03,stride:.45,wind:.55,ex:'happy',armR:{o:1.25,f:.5,b:.3,o2:1.7},armL:{o:1.35,f:.4,b:.3,o2:1.8},footR:[.10,-.10,.75],footL:[.07,.08,.1],pitch:-.1},
 fall:{lean:-.05,dy:.03,stride:.3,wind:.5,ex:'wow',armR:{o:1.7,f:.2,b:.2,o2:2.2},armL:{o:1.7,f:.2,b:.2,o2:2.2},footR:[.03,-.07,.3],footL:[.05,.08,-.2]},
 fly:{lean:.42,dy:.06,stride:.6,wind:1,ex:'glad',armR:{o:1.35,f:-.1,b:.1,o2:1.3},armL:{o:1.3,f:.5,b:.1,o2:1.2},footR:[.10,-.17,1.0],footL:[.05,-.12,.9],pitch:-.3},
 hang:{dy:.13,wind:.2,ex:'wow',armR:{o:2.1,f:.1,b:0,o2:2.75,up:.02},armL:{o:2.1,f:.1,b:0,o2:2.75,up:.02},footR:[.12,-.04,.4],footL:[.14,.03,.3]},
 sit:{dy:-.10,armR:{o:.2,f:.55,b:.6},armL:{o:.2,f:.55,b:.6},footR:[-.055,.17,-.1],footL:[-.045,.19,-.1]},
 build:{lean:.38,dy:-.05,stride:.4,ex:'focus',armR:{o:.15,f:.7,b:.35},armL:{o:.15,f:.95,b:.3},footR:[.01,-.09,.3],footL:[0,.09,0],pitch:.1},
 reach:{lean:.06,armR:{o:.24,f:-.1,b:.2},armL:{o:.12,f:1.35,b:.15}}};
export const POSES={
 stand:{},
 side:{armR:{o:.16,f:.1,b:.3},armL:{o:.16,f:-.05,b:.3}},
 run:{lean:.20,dy:-.012,stride:.8,wind:.75,ex:'focus',armR:{o:.22,f:.85,b:1.35},armL:{o:.3,f:-.85,b:.75},footR:[.075,-.15,.9],footL:[.03,.13,-.25],pitch:-.05},
 jump:{lean:.10,dy:.10,stride:.5,wind:.6,ex:'happy',armR:{o:1.5,f:.4,b:.3,o2:1.9},armL:{o:1.55,f:.3,b:.3,o2:2.0},footR:[.17,-.09,.75],footL:[.15,.07,.1],pitch:-.14}};
