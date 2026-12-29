// ===== moving pictures: a rendered illustration plus its movement map (assets/cg/live, made by tools/cg) =====
// The map is three grey pictures side by side: how near each pixel is, how much it lifts when a person breathes, how much it sways
// (scarf ends, long hair). One full-screen shader shifts the picture by it: the camera drifts and pushes in with real depth, people breathe,
// lamps and windows flicker, auroras ripple. Snow falls in the same space, so it passes behind near things.
// No WebGL, no map, or "reduce motion": the still picture underneath simply stays.
const LIV={cv:null,gl:null,raf:0,bad:false,q:1,host:null};
const LIVCALM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
// distance the picture is focused on (0 far, 1 near), by picture; written by tools/cg/packlive.py
const LIVEF={"aurora":1,"aurora_f":1,"blizzard":0.665,"blizzard_f":0.665,"bridge":0.616,"bridge_f":0.616,"clock":0.92,"clock_f":0.919,"clockstop":0.789,"clockstop_f":0.787,"dawn":0.672,"dawn_f":0.672,"fireworks":0.909,"fireworks_f":0.908,"lab":0.873,"lab_f":0.873,"lake":0.919,"lake_f":0.914,"market":0.705,"market_f":0.705,"mirror":0.766,"mirror_f":0.766,"relight":0.883,"relight_f":0.883,"reunion":0.733,"reunion_f":0.733,"roof":1,"roof_f":1,"run":0.601,"run_f":0.601,"sled":0.37,"sled_f":0.37,"square":0.802,"square_f":0.795,"station":0.673,"station_f":0.673,"title":0.668,"train":0.705,"train_f":0.705,"tree":0.684,"tree_f":0.684,"tunnel":0.615,"tunnel_f":0.615};
// [flakes, wind, fall speed]
const LIVSNOW={title:[260,.5,1],station:[260,.4,1],roof:[340,1.5,1.2],aurora:[160,.3,.7],lake:[170,.3,.8],fireworks:[170,.2,.7],clockstop:[0,0,0],lab:[0,0,0],tunnel:[50,.1,.4],mirror:[70,.05,.35],clock:[120,.2,.5],reunion:[620,3.4,1.4],blizzard:[900,3.6,1.6],train:[520,3.0,1.2],sled:[420,2.2,1.2],run:[380,1.6,1.2],relight:[120,.3,.7],dawn:[90,.2,.6],bridge:[100,.4,.6],tree:[240,.3,.8],square:[320,.3,.9],market:[280,.3,.8]};
const LIVFS=`precision highp float;varying vec2 u;uniform sampler2D T,A;uniform float t,k,push,sky;uniform vec2 cam;
float m(vec2 p,float c){p=clamp(p,0.,1.);return texture2D(A,vec2((p.x*(478./480.)+1./480.+c)/3.,p.y)).r;}
float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 c=vec2(.5,.46);float d=m(u,0.);vec2 s=c+(u-c)*(.982-push*(.3+.7*d));d=m(s,0.);float br=m(s,1.),sw=m(s,2.);
s+=(d-k)*cam;
float b=sin(t*1.55+floor(s.x*4.)*0.);s.y-=br*(.0022*b+.0006*sin(t*.7));s.x+=br*.0011*sin(t*.62+1.);
float g=sin(t*2.1+s.y*26.)+.5*sin(t*3.7+s.y*41.+1.3);s.x+=sw*.0042*g;s.y+=sw*.0011*sin(t*2.6+s.x*30.);
if(sky>.5){float q=(1.-smoothstep(.0,.03,d));s.x+=q*.0035*sin(t*.35+s.y*14.);}
vec3 o=texture2D(T,s).rgb;float hi=max(o.r,max(o.g,o.b)),lo=min(o.r,min(o.g,o.b));
// lamps and lit windows
float w=smoothstep(.55,.95,hi)*smoothstep(.1,.4,o.r-o.b+.25*(hi-lo));float f=n(s*vec2(34.,19.)+vec2(0.,t*.9))*.6+n(s*vec2(34.,19.)*1.7+vec2(t*2.3,4.))*.4;o*=1.+w*(f-.5)*.42;
if(sky>.5&&sky<1.5){float q=(1.-smoothstep(.0,.04,d))*smoothstep(.02,.2,o.g-o.r);o*=1.+q*.55*(n(vec2(s.x*9.+t*.22,s.y*2.-t*.1))-.42);} // aurora
if(sky>1.5){float q=(1.-smoothstep(.0,.04,d))*smoothstep(.35,.8,hi);o*=1.+q*.7*(n(s*vec2(5.,4.)+vec2(t*.8,-t*.5))-.45);} // fireworks glow
vec2 v=(u-vec2(.5,.45))*vec2(1.,.72);o*=mix(1.,.62,smoothstep(.36,.78,length(v)*1.15));o+=(h(u*vec2(913.,517.)+fract(t))-.5)*.018;gl_FragColor=vec4(o,1.);}`;
const LIVVS='attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const LIVSV=`attribute vec4 a;uniform float t,wind,fall,px,push;uniform vec2 cam;varying float al,w,e;varying vec2 q;varying vec2 dir;
void main(){w=a.z*a.z*a.z;float v=.25+w*.9;float x=fract(a.x+t*wind*.075*v+.012*sin(t*(.6+a.w)+a.w*40.)),y=fract(a.y-t*fall*.075*v*(1.+a.w*.3));vec2 s=vec2(x,y)*1.12-.06;s=.5+(s-.5)*(1.+push*(.3+w))-cam*w;q=s;gl_Position=vec4(s*2.-1.,0.,1.);
e=clamp((abs(wind)-1.)*.3,0.,.75);dir=normalize(vec2(wind*1.78,-fall));gl_PointSize=(1.6+w*13.+a.w*1.6)*px*(1.+e*1.2);al=mix(.8,.3,smoothstep(.1,.9,w))*(.55+.45*a.w);}`;
const LIVSF=`precision highp float;varying float al,w,e;varying vec2 q;varying vec2 dir;uniform sampler2D A;
void main(){float d=texture2D(A,vec2((clamp(q.x,.01,.99)*(478./480.)+1./480.)/3.,q.y)).r;if(d>.12+w*1.2)discard;vec2 p=gl_PointCoord*2.-1.;p.y=-p.y;p=vec2(dot(p,dir),dot(p,vec2(-dir.y,dir.x)));p.y/=1.-e*.8;float r=length(p);float s=1.-smoothstep(mix(.55,.05,min(1.,w*2.)),1.,r);if(s<.01)discard;gl_FragColor=vec4(vec3(.93,.96,1.),1.)*(al*s);}`;
function livInit(){if(LIV.gl||LIV.bad)return !LIV.bad;const c=document.createElement('canvas');c.className='live';const g=c.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});if(!g){LIV.bad=true;return false}
 const mk=(v,f)=>{const P=g.createProgram();for(const[k,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const o=g.createShader(k);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS)){console.warn('live',g.getShaderInfoLog(o));return null}g.attachShader(P,o)}g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))return null;const U={};for(let i=0,n=g.getProgramParameter(P,g.ACTIVE_UNIFORMS);i<n;i++){const a=g.getActiveUniform(P,i);U[a.name]=g.getUniformLocation(P,a.name)}return{P,U}};
 LIV.a=mk(LIVVS,LIVFS);LIV.s=mk(LIVSV,LIVSF);if(!LIV.a||!LIV.s){LIV.bad=true;return false}
 LIV.q1=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,LIV.q1);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);
 LIV.q2=g.createBuffer();const N=900,f=new Float32Array(N*4);for(let i=0;i<f.length;i++)f[i]=Math.random();g.bindBuffer(g.ARRAY_BUFFER,LIV.q2);g.bufferData(g.ARRAY_BUFFER,f,g.STATIC_DRAW);
 LIV.tx=[0,1].map(i=>{const t=g.createTexture();g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);for(const[k,v]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,v);return t});
 c.addEventListener('webglcontextlost',e=>{e.preventDefault();livStop();LIV.bad=true});LIV.cv=c;LIV.gl=g;
 addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){LIV.mx=e.clientX/innerWidth-.5;LIV.my=e.clientY/innerHeight-.5}},{passive:true});LIV.mx=LIV.my=LIV.sx=LIV.sy=0;return true}
const LIVMAP={};function livMap(name){return LIVMAP[name]||(LIVMAP[name]=new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src='assets/cg/live/'+name+'.webp'}))}
const livName=im=>{const m=/([^\/]+)\.webp/.exec(im&&im.src||'');return m&&LIVEF[m[1]]!==undefined?m[1]:null};
function livStop(host){if(host&&LIV.host!==host)return;cancelAnimationFrame(LIV.raf);LIV.raf=0;LIV.host=null;if(LIV.cv)LIV.cv.remove()}
// host: element to fill, im: the loaded picture, on(): keep going?, before: child to sit in front of. Resolves true once the first frame is up.
async function livStart(host,im,on,before=null){const name=livName(im);if(!name||LIV.bad||LIVCALM()||location.protocol==='file:')return false;const want=LIV.want={};const map=await livMap(name);if(!map||LIV.want!==want||!on()||!livInit())return false;
 livStop();LIV.q=Math.min(1,LIV.q*1.2);const g=LIV.gl,c=LIV.cv,touch=matchMedia('(pointer: coarse)').matches;
 try{g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,LIV.tx[0]);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,im);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,LIV.tx[1]);g.texImage2D(g.TEXTURE_2D,0,g.LUMINANCE,g.LUMINANCE,g.UNSIGNED_BYTE,map)}catch(e){return false}
 const size=()=>{const w=Math.round(Math.min(touch?1280:1920,Math.max(640,host.clientWidth*Math.min(2,devicePixelRatio||1)))*LIV.q);if(c.width!==w){c.width=w;c.height=Math.round(w*9/16)}};size();
 LIV.host=host;host.insertBefore(c,before);const key=name.replace(/_f$/,''),[nf,wind,fall]=LIVSNOW[key]||[220,.3,.9],sky=/^(aurora|lake|tree)$/.test(key)?1:key==='fireworks'?2:0,k=LIVEF[name];
 let t0=0,last=0,slow=0,nfr=0;const step=now=>{if(LIV.host!==host)return;if(!on()){livStop(host);return}LIV.raf=requestAnimationFrame(step);if(document.hidden)return;if(!t0)t0=now;const gap=now-last;if(last&&gap<(touch?30:14))return; // phones: about 30 frames a second is enough here
  if(last&&gap<400){nfr++;slow+=gap;if(nfr===24){const av=slow/nfr;nfr=slow=0;if(av>52&&LIV.q>.5){LIV.q*=.7;size()}}}last=now;const t=(now-t0)/1000;
  LIV.sx+=(LIV.mx-LIV.sx)*.05;LIV.sy+=(LIV.my-LIV.sy)*.05;const cx=.0052*Math.sin(t*.33+.4)+LIV.sx*.006,cy=.0022*Math.sin(t*.27+1)-LIV.sy*.003,push=.045*(1-Math.exp(-t/7));
  g.viewport(0,0,c.width,c.height);g.disable(g.BLEND);let P=LIV.a;g.useProgram(P.P);g.bindBuffer(g.ARRAY_BUFFER,LIV.q1);let l=g.getAttribLocation(P.P,'p');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);g.uniform1i(P.U.T,0);g.uniform1i(P.U.A,1);g.uniform1f(P.U.t,t);g.uniform1f(P.U.k,k);g.uniform1f(P.U.push,push);g.uniform1f(P.U.sky,sky);g.uniform2f(P.U.cam,cx,cy);g.drawArrays(g.TRIANGLES,0,3);
  if(nf){P=LIV.s;g.useProgram(P.P);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.bindBuffer(g.ARRAY_BUFFER,LIV.q2);l=g.getAttribLocation(P.P,'a');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,4,g.FLOAT,false,0,0);g.uniform1i(P.U.A,1);g.uniform1f(P.U.t,t+20);g.uniform1f(P.U.wind,wind);g.uniform1f(P.U.fall,fall);g.uniform1f(P.U.px,c.width/1280);g.uniform1f(P.U.push,push);g.uniform2f(P.U.cam,cx,cy);g.drawArrays(g.POINTS,0,touch?Math.round(nf*.7):nf)}};
 step(performance.now());return true}
