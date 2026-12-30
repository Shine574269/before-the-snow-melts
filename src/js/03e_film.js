// ===== pieces from the introduction video, now in the game =====
// clip()  a short rendered film (assets/cg/film) in the place of a story picture
// prop()  a thing drawn close up under the dialogue: the pocket watch, the two clocks on one beam, the plan of the tower, the stamp card, the strip from the photo booth
// about() what you learn about Dream: a handwritten line at the edge of the screen, kept in the album
// None of them may flash white, and all of them keep quiet in the memory arcade.
const filmQuiet=()=>typeof hallQuiet==='function'&&hallQuiet();
const cl01=x=>x<0?0:x>1?1:x,ss3=x=>{x=cl01(x);return x*x*(3-2*x)},eo3=x=>1-Math.pow(1-cl01(x),3);

// ---- films: mp4 first, webm where a browser has no H.264 ----
const FILMV={};
function filmGet(k){if(typeof G!=='undefined'&&G.gender==='f')k+='_f';if(FILMV[k])return FILMV[k];const v=document.createElement('video');v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.className='film';
 for(const [e,t] of [['mp4','video/mp4'],['webm','video/webm']]){const s=document.createElement('source');s.src='assets/cg/film/'+k+'.'+e;s.type=t;v.appendChild(s)}v.lastChild.onerror=()=>{v.bad=true};v.load();return FILMV[k]=v}
// plays from second a to second b; resolves true if it was shown. snd: [[second, sound, volume], ...]
function clip(k,a,b,cap,snd=[]){return new Promise(res=>{const el=$('#cg');if(!el||filmQuiet()||LIVCALM()){res(false);return}const v=filmGet(k);let started=false,done=false,iv=0,kd=null;const t0=performance.now();
 const fin=()=>{if(done)return;done=true;clearInterval(iv);if(kd)removeEventListener('keydown',kd,true);v.pause();if(!started){res(false);return}el.onclick=null;el.classList.add('out');setTimeout(()=>{el.hidden=true;el.classList.remove('out','filmon');v.remove();res(true)},700)};
 const show=()=>{started=true;livStop(el);cancelAnimationFrame(cgAnim);const s=el.querySelector('canvas.snow');if(s)s.getContext('2d').clearRect(0,0,960,540);el.querySelector('p').textContent=cap||'';el.classList.remove('kb');el.classList.add('filmon');el.insertBefore(v,el.querySelector('p'));el.hidden=false;const p=v.play();if(p&&p.catch)p.catch(()=>fin());
  setTimeout(()=>{if(done)return;el.onclick=fin;kd=e=>{if(e.code==='Space'){fin()}};addEventListener('keydown',kd,true)},700)};
 let ready=false;const go1=()=>{if(ready||done)return;ready=true;if(Math.abs(v.currentTime-a)<.03)show();else{const h=()=>{v.removeEventListener('seeked',h);if(!done)show()};v.addEventListener('seeked',h);v.currentTime=a}};
 const Q=snd.slice();let still=0,lt=-1;
 iv=setInterval(()=>{if(!started){if(v.readyState>=2)go1();if(v.bad||performance.now()-t0>3500)fin();return}
  if(PAUSED){if(!v.paused)v.pause();return}if(v.paused&&!v.ended)v.play().catch(()=>fin());while(Q.length&&v.currentTime>=Q[0][0]){const q=Q.shift();AU.sfx(q[1],q[2])}
  still=v.currentTime===lt?still+1:0;lt=v.currentTime;if(v.currentTime>=b||v.ended||still>75)fin()},40)})}

// ---- story films under the conversation: BT.stage([[film, lines, still], ...]) ----
// Each film plays once while its lines are read. It slows down towards its end, then the last picture stays and comes slowly closer.
// The words move to the bottom so that the faces stay free. If a film cannot be shown (not loaded, memory arcade, reduced motion) the lines run as before, after the still picture if there is one.
const FLCH={0:['c0'],1:['c1','st1','st2','mk'],2:['c2','rf1','rf2','at','rn'],3:['c3','hd','hd2','lk0','au2','au3','lk'],4:['c4','sq','fw','cs1','cs2'],5:['c5','tr'],6:['c6','bz1','bz2','re1','re2'],7:['c7','tn','tnb'],8:['c8','mr','sep','tn3','ck','rl1','rl2','rl3'],9:['c9','dn3','dn2','bd']};
const FLM={el:null,v:null,k:null,raf:0,on:false},FLV={};
const flKey=k=>k+(typeof G!=='undefined'&&G.gender==='f'&&!/^c[1245-9]$/.test(k)?'_f':''); // c1 ... show nobody: one file for both
function flLoad(k){k=flKey(k);if(FLV[k])return FLV[k];const o={v:null,ok:false,bad:false};FLV[k]=o;const v=o.v=document.createElement('video');v.muted=true;v.defaultMuted=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');v.preload='auto';
 const T=v.canPlayType('video/mp4; codecs="avc1.640028"')?'mp4':'webm';o.p=new Promise(r=>{v.addEventListener('loadeddata',()=>{o.ok=true;r(true)});v.addEventListener('error',()=>{o.bad=true;r(false)});setTimeout(()=>r(o.ok),20000)});v.src='assets/cg/film/'+k+'.'+T;v.load();return o}
const flNeed=n=>(FLCH[n]||[]).concat((FLCH[n+1]||[]).slice(0,1)); // and the title of the next chapter
async function flPreload(n){if(LIVCALM())return;for(const k of flNeed(n))await flLoad(k).p}
function flFree(k){const o=FLV[k];if(!o)return;delete FLV[k];o.v.pause();o.v.removeAttribute('src');o.v.load();o.v.remove()}
function filmOff(now){if(!FLM.el)return;const el=FLM.el;FLM.on=false;FLM.k=null;cancelAnimationFrame(FLM.raf);$('#ui').classList.remove('filmui');clearTimeout(FLM.tm);el.style.opacity=0;const end=()=>{el.hidden=true;[...el.querySelectorAll('video')].forEach(v=>{v.pause();v.remove()});FLM.v=null};if(now)end();else FLM.tm=setTimeout(end,600)}
// true once it is on the screen
async function film(k){if(!k){filmOff();return false}if(filmQuiet()||LIVCALM())return false;const o=flLoad(k);if(!o.ok&&!o.bad)await Promise.race([o.p,wait(3)]);if(!o.ok)return false;
 if(!FLM.el){const e=document.createElement('div');e.id='flm';e.hidden=true;$('#ui').before(e);FLM.el=e}
 const el=FLM.el,v=o.v,old=FLM.v,key=flKey(k);clearTimeout(FLM.tm);if(!FLM.on)[...el.children].forEach(q=>q.remove());v.className='';v.style.cssText='';v.currentTime=0;v.style.opacity=old&&FLM.on?0:1;el.appendChild(v);el.hidden=false;void el.offsetWidth;v.style.opacity=1;el.style.opacity=1;
 $('#ui').classList.add('filmui');FLM.on=true;FLM.v=v;FLM.k=key;try{await v.play()}catch(e){if(FLM.v===v)filmOff();return false}
 if(old&&old!==v)setTimeout(()=>{if(FLM.v!==old){old.pause();old.remove()}},700);
 cancelAnimationFrame(FLM.raf);v.playbackRate=1;
 const f=()=>{if(FLM.v!==v||!FLM.on)return;FLM.raf=requestAnimationFrame(f);if(PAUSED){if(!v.paused)v.pause();return}
  const left=v.duration-v.currentTime;if(v.ended||left<.05){if(!v.classList.contains('hold')){v.pause();v.classList.add('hold')}return}
  const r=left<1?.5:1;if(v.playbackRate!==r)v.playbackRate=r;if(v.paused)v.play().catch(()=>{})};
 f();return true}
async function stage(L){const tok=sceneTok;let skipped=false;for(const [k,lines,pic] of L){if(skipped)break;let ls=lines;const on=await film(k);if(tok!==sceneTok)return;if(!on){filmOff();if(pic){await cg(pic,ls[0].replace(/^\|/,''));if(tok!==sceneTok)return;ls=ls.slice(1)}}
  const n=UI.skips|0;if(ls.length)await say(ls);if(tok!==sceneTok)return;skipped=(UI.skips|0)!==n}
 filmOff()}
{const K=UI.skipAll;UI.skipAll=function(){if(UI.lines)UI.skips=(UI.skips|0)+1;K()};const R=UI.reset;UI.reset=function(){R();filmOff(true)}}
// the moving picture behind a chapter's title; false (and the still picture stays) while it is not loaded
const CARDFILM={'PROLOGUE':'c0','CHAPTER 01':'c1','CHAPTER 02':'c2','CHAPTER 03':'c3','CHAPTER 04':'c4','CHAPTER 05':'c5','CHAPTER 06':'c6','CHAPTER 07':'c7','CHAPTER 08':'c8','CHAPTER 09':'c9'};
function cardFilm(art,no){const k=CARDFILM[no],o=k&&!LIVCALM()&&flLoad(k);if(!o||!o.ok)return false;const v=o.v;v.className='cardf';v.currentTime=0;v.playbackRate=.5;art.appendChild(v);v.play().catch(()=>{});return()=>{v.pause();v.remove()}}
{const P=cgPreload;cgPreload=function(n){P(n);for(const k in FLV)if(k!==FLM.k&&!flNeed(n).some(q=>flKey(q)===k))flFree(k);flPreload(n)}}

// ---- things drawn close up ----
const PROP={cv:null,k:null,raf:0,t:0,o:{},tm:0};
function prop(k,o={}){clearTimeout(PROP.tm);if(k&&filmQuiet())return;if(!PROP.cv){const c=document.createElement('canvas');c.id='prop';c.width=1920;c.height=1080;c.hidden=true;$('#ui').before(c);PROP.cv=c}
 const c=PROP.cv;if(!k){if(!PROP.k)return;PROP.k=null;c.style.opacity=0;PROP.tm=setTimeout(()=>{c.hidden=true;cancelAnimationFrame(PROP.raf)},450);return}
 const same=PROP.k&&PROP.k.split(':')[0]===k.split(':')[0];PROP.k=k;PROP.o=o;PROP.t=0;PROP.old=same;c.hidden=false;void c.offsetWidth;c.style.opacity=1;cancelAnimationFrame(PROP.raf);let last=performance.now();
 const f=n=>{const dt=Math.min(.05,(n-last)/1000);last=n;if(!PAUSED)PROP.t+=dt;const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,1920,1080);g.save();const [a,b]=(PROP.k||k).split(':');PROPS[a](g,PROP.t,b,PROP.o,PROP.old);g.restore();PROP.raf=requestAnimationFrame(f)};f(last)}
{const R=UI.reset;UI.reset=function(){R();if(PROP.cv){clearTimeout(PROP.tm);cancelAnimationFrame(PROP.raf);PROP.k=null;PROP.cv.hidden=true}}}
const HANDF='"Hand","Wenkai",serif',PGOLD='#e9c58a';
const propDim=(g,x,y,r,a=.72)=>{const q=g.createRadialGradient(x,y,r*.2,x,y,r);q.addColorStop(0,`rgba(5,7,24,${a})`);q.addColorStop(1,'rgba(5,7,24,0)');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)};
const propPaper=(g,w,h)=>{const q=g.createLinearGradient(-w/2,-h/2,w/2,h/2);q.addColorStop(0,'#fbf4e4');q.addColorStop(1,'#e9dcc0');g.save();g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=50;g.shadowOffsetY=16;g.fillStyle=q;g.beginPath();g.roundRect(-w/2,-h/2,w,h,4);g.fill();g.restore()};
const PROPS={
 // the watch that stopped at 03:17; 'run' = it starts again
 watch(g,t,m){const run=m==='run',r=172,e=eo3((t+.1)/.7);propDim(g,960,760,620);g.globalAlpha=Math.min(1,e*1.4);g.translate(960,768+(1-e)*40);g.scale(.95+.05*e,.95+.05*e);
  g.strokeStyle='#d9a75a';g.lineWidth=8;g.beginPath();g.arc(0,-r-34,20,0,7);g.stroke();g.fillStyle='#c8924a';g.beginPath();g.roundRect(-12,-r-20,24,22,5);g.fill();
  let q=g.createLinearGradient(-r,-r,r,r);q.addColorStop(0,'#ffe9b8');q.addColorStop(.5,'#c08a42');q.addColorStop(1,'#7d5324');g.shadowColor='rgba(255,190,110,.4)';g.shadowBlur=50;g.fillStyle=q;g.beginPath();g.arc(0,0,r,0,7);g.fill();g.shadowBlur=0;
  q=g.createRadialGradient(-r*.3,-r*.35,r*.1,0,0,r);q.addColorStop(0,'#fffaf0');q.addColorStop(1,'#ecd9b4');g.fillStyle=q;g.beginPath();g.arc(0,0,r*.88,0,7);g.fill();
  g.fillStyle='#3a2a1c';for(let i=0;i<60;i++){g.save();g.rotate(i*Math.PI/30);g.fillRect(i%5?-1:-2.5,-r*.84,i%5?2:5,i%5?r*.04:r*.08);g.restore()}
  g.font='600 '+r*.15+'px Georgia,"Times New Roman",serif';g.textAlign='center';g.textBaseline='middle';['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'].forEach((n,i)=>g.fillText(n,Math.sin(i*Math.PI/6)*r*.66,-Math.cos(i*Math.PI/6)*r*.66));
  const h=(a,l,w,c)=>{g.save();g.rotate(a);g.fillStyle=c;g.beginPath();g.moveTo(-w,0);g.lineTo(0,-l);g.lineTo(w,0);g.lineTo(0,l*.16);g.fill();g.restore()};
  const T=run?Math.max(0,t-.9):0,n=Math.floor(T*2),st=T>0?n+eo3((T*2%1)*3):0,mi=17+(run?ss3((t-1.2)/4)*24:0);if(run&&n!==PROP.o.n){PROP.o.n=n;if(n>0&&n<9)AU.sfx('tick',.5)}
  h((3+mi/60)*Math.PI/6,r*.42,7,'#2b1d12');h(mi*Math.PI/30,r*.66,5,'#2b1d12');h(12*Math.PI/30+(T>0?0:Math.sin(t*2*Math.PI)*.03*Math.exp(-(t%1)*7))+st*Math.PI/30,r*.74,2.5,'#b0392b');g.fillStyle='#b0392b';g.beginPath();g.arc(0,0,6,0,7);g.fill()},
 // Huygens: two clocks on one beam fall into step; a clock on its own drifts and stops
 beam(g,t,m,o,old){const e=old?1:ss3(t/.5),cy=560;propDim(g,960,780,900,.8);g.globalAlpha=e;g.strokeStyle=PGOLD;g.lineCap='round';g.lineWidth=10;g.beginPath();g.moveTo(490,cy);g.lineTo(1430,cy);g.stroke();
  const pn=(X,th,a=1)=>{g.save();g.globalAlpha=e*a;g.lineWidth=2.5;g.strokeStyle='rgba(233,197,138,.8)';g.beginPath();g.roundRect(X-115,cy+30,230,420,10);g.stroke();g.beginPath();g.moveTo(X,cy);g.lineTo(X,cy+30);g.stroke();g.lineWidth=2;g.beginPath();g.arc(X,cy+100,54,0,7);g.stroke();
   for(let i=0;i<12;i++){const c=i*Math.PI/6;g.beginPath();g.moveTo(X+Math.sin(c)*44,cy+100-Math.cos(c)*44);g.lineTo(X+Math.sin(c)*49,cy+100-Math.cos(c)*49);g.stroke()}g.beginPath();g.moveTo(X,cy+100);g.lineTo(X+18,cy+74);g.moveTo(X,cy+100);g.lineTo(X-6,cy+60);g.stroke();
   const py=cy+180,l=196,bx=X+Math.sin(th)*l,by=py+Math.cos(th)*l;g.lineWidth=4;g.strokeStyle=PGOLD;g.beginPath();g.moveTo(X,py);g.lineTo(bx,by);g.stroke();g.shadowColor='#ffb860';g.shadowBlur=30;g.fillStyle='#ffe2a8';g.beginPath();g.arc(bx,by,23,0,7);g.fill();g.restore()};
  const w=2*Math.PI/1.4;if(m==='two'){const k=ss3((t-.8)/5);pn(710,.3*Math.cos(w*t));pn(1210,.3*Math.cos(w*t+Math.PI*(1-k)))}else{const s=1-ss3((t-.8)/5);pn(710,.3*s*Math.cos(w*t+1.6*Math.sin(t*1.7)));pn(1210,0,.4-.24*ss3(t/.6))}},
 // the drawing from 1877
 plan(g,t){const e=ss3(t/.5);propDim(g,960,780,900,.8);g.globalAlpha=e;g.translate(960,776);g.scale(.8,.8);g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=50;g.fillStyle='#143a63';g.fillRect(-640,-330,1280,640);g.shadowBlur=0;g.strokeStyle='rgba(200,225,255,.10)';g.lineWidth=1;
  for(let i=-640;i<=640;i+=40){g.beginPath();g.moveTo(i,-330);g.lineTo(i,310);g.stroke()}for(let j=-330;j<=310;j+=40){g.beginPath();g.moveTo(-640,j);g.lineTo(640,j);g.stroke()}
  g.strokeStyle='#dcebff';g.lineWidth=2.5;const at=(n,f)=>{const u=cl01((t-n)/.8);if(u>0){g.save();g.globalAlpha=e*u;f();g.restore()}},gear=(X,Y,r,n,a)=>{g.beginPath();for(let i=0;i<=n*4;i++){const an=a+i/(n*4)*2*Math.PI,q=r*(i%4<2?1:.88);g[i?'lineTo':'moveTo'](X+Math.cos(an)*q,Y+Math.sin(an)*q)}g.stroke();g.beginPath();g.arc(X,Y,r*.6,0,7);g.stroke();g.beginPath();g.arc(X,Y,8,0,7);g.stroke()};
  at(.1,()=>gear(-370,-90,130,18,t*.12));at(.4,()=>gear(-180,-170,78,12,-t*.2));
  at(.8,()=>{const th=.24*Math.cos(2*Math.PI/1.4*t);for(const X of[170,390]){g.beginPath();g.moveTo(X,-240);g.lineTo(X+Math.sin(th)*340,-240+Math.cos(th)*340);g.stroke();g.beginPath();g.arc(X+Math.sin(th)*340,-240+Math.cos(th)*340,38,0,7);g.stroke()}g.beginPath();g.moveTo(110,-240);g.lineTo(450,-240);g.stroke()});
  g.fillStyle='#dcebff';g.textAlign='left';at(.5,()=>{g.font='400 26px Georgia,serif';g.fillText('MANCHESTER TOWN HALL  ·  CLOCK TOWER  ·  1877',-600,-284)});at(1.6,()=>{g.font='400 76px '+HANDF;g.fillStyle='#ffe2a8';g.fillText('Two beats keep time.',-600,240)})},
 // the stamp card of chapter 4: o.done = stamps already there, o.now = the one just earned
 card(g,t,_,o){const e=eo3(t/.5);propDim(g,960,540,900,.6);g.globalAlpha=e;g.translate(960,540+(1-e)*40);g.rotate(-.012);propPaper(g,1120,430);g.strokeStyle='#b98d4e';g.lineWidth=2;g.strokeRect(-535,-190,1070,380);g.fillStyle='#4a3524';g.textAlign='center';g.font='400 72px '+HANDF;g.fillText('集章卡',0,-98);
  STAMPS.forEach(([k,n,ic],i)=>{const X=-416+i*208,Y=24,now=k===o.now,has=(o.done||[]).includes(k)||now;g.strokeStyle='rgba(120,90,60,.4)';g.setLineDash([5,7]);g.lineWidth=2;g.beginPath();g.arc(X,Y,74,0,7);g.stroke();g.setLineDash([]);g.fillStyle='#6b513a';g.font='400 28px "Wenkai",serif';g.fillText(n,X,144);
   if(!has)return;const u=now?cl01((t-.6)/.18):1;if(u<=0)return;if(now&&!o.hit&&u>=1){o.hit=1;AU.sfx('thud',.7)}g.save();g.translate(X,Y);g.rotate((i*37%5-2)*.09);const s=1+.9*(1-u)*(1-u);g.scale(s,s);g.globalAlpha=e*.88*u;g.strokeStyle=g.fillStyle='#b8352c';g.lineWidth=6;g.beginPath();g.arc(0,0,66,0,7);g.stroke();g.lineWidth=2;g.beginPath();g.arc(0,0,56,0,7);g.stroke();ic(g);g.restore()})},
 // four photographs, one after another
 strip(g,t,_,o){const I=o.im||[];propDim(g,960,770,1000,.6);g.translate(960,762);const w=372,h=279;for(let i=0;i<4;i++){const T=t-.1-i*STRIPT,e=eo3(T/.55);if(T<=0||!I[i])continue;if((o.n|0)<=i){o.n=i+1;AU.sfx('photo',.8)}g.save();g.globalAlpha=e;g.translate(-630+i*420,(1-e)*-46);g.rotate([-.012,.009,-.007,.014][i]);g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=36;g.fillStyle='#f7f1e3';g.fillRect(-w/2-14,-h/2-14,w+28,h+62);g.shadowBlur=0;g.drawImage(I[i],-w/2,-h/2,w,h);
   const d=1-ss3((T-.1)/1.1);if(d>0){g.fillStyle=`rgba(58,44,36,${.85*d})`;g.fillRect(-w/2,-h/2,w,h)}g.restore()}} // each one comes up out of the dark, like a real print
};
const STRIPT=.95;
const STAMPS=[['snow','打雪仗',g=>{for(const a of[0,1,2]){g.save();g.rotate(a*Math.PI/3);g.lineWidth=6;g.beginPath();g.moveTo(0,-40);g.lineTo(0,40);for(const s of[-1,1]){g.moveTo(0,s*26);g.lineTo(-11,s*38);g.moveTo(0,s*26);g.lineTo(11,s*38)}g.stroke();g.restore()}}],
 ['music','音乐会',g=>{g.lineWidth=7;g.beginPath();g.moveTo(-14,24);g.lineTo(-14,-30);g.lineTo(26,-38);g.lineTo(26,14);g.stroke();for(const[x,y]of[[-24,26],[16,16]]){g.beginPath();g.ellipse(x,y,14,10,-.3,0,7);g.fill()}}],
 ['dance','手势舞',g=>{g.lineCap='round';g.lineWidth=15;g.beginPath();g.moveTo(-7,4);g.lineTo(-19,-38);g.moveTo(9,4);g.lineTo(21,-38);g.stroke();g.beginPath();g.roundRect(-23,0,46,40,14);g.fill()}],
 ['bump','碰碰车',g=>{g.beginPath();g.roundRect(-42,-4,84,28,14);g.fill();g.beginPath();g.moveTo(-18,-4);g.lineTo(-8,-26);g.lineTo(18,-26);g.lineTo(24,-4);g.fill();g.lineWidth=4;g.beginPath();g.moveTo(-26,-4);g.lineTo(-26,-44);g.lineTo(-14,-44);g.stroke()}],
 ['snake','雪球蛇',g=>{for(let i=0;i<6;i++){g.beginPath();g.arc(-38+i*15,Math.sin(i*1.25)*18,i===5?14:11,0,7);g.fill()}}]];
// one more stamp: shown for a moment, nothing to press
async function stampCard(done,now){if(filmQuiet())return;prop('card',{done,now});await wait(2.3);prop(null);await wait(.3)}

// ---- the photo booth ----
const BOOTHI={};
function boothPics(){const m=Math.max(0,Math.min(2,(G.cho||{}).meet|0)),f=G.gender==='f'?'_f':'';return['1','2','3'+'abc'[m],'4'+'abc'[m]].map(n=>'assets/cg/booth/'+n+f+'.webp')}
const boothLoad=()=>Promise.all(boothPics().map(s=>BOOTHI[s]=BOOTHI[s]||new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=s})));
async function booth(){const im=await Promise.race([boothLoad(),wait(4).then(()=>null)]);if(!im||im.some(i=>!i)||filmQuiet()){for(let i=0;i<4;i++){AU.sfx('photo');await wait(.6)}return}prop('strip',{im});await wait(.1+4*STRIPT+.5)}

// ---- about Dream: only things she says or does in the lines ----
// [line, chapter, 1 if everybody who plays that chapter hears it]
const ABOUT={xmas:['在曼城的第一个圣诞',1,1],watch:['怀表停在 03:17',1,1],home:['九月以后，没回过家',2,1],spicy:['爱吃辣，不放香菜',3,1],aries:['白羊座',3,1],latin:['会跳拉丁',4,1],guzheng:['会弹古筝',4,1],bday:['生日是四月八号',4],draughts:['国际跳棋也会',5,1],dark:['有点怕黑',6],lamps:['把回来的路一盏一盏点亮了',6,1],wish:['九月，对钟楼许过一个愿',8,1]};
// a save from before this existed: what its chapters have already told
function aboutList(){if(!Array.isArray(G.about)){G.about=[];if(!window.__GUEST)for(const k in ABOUT){const a=ABOUT[k];if(a[2]&&(G.done||a[1]<(G.last|0)))G.about.push(k)}if((G.mem||[]).includes('bday'))G.about.push('bday')}return G.about}
const ABQ=[];let ABT=0;
function about(...ks){if(hallNow()||typeof MODE!=='undefined'&&MODE)return;const L=aboutList();for(const k of ks)if(ABOUT[k]&&!L.includes(k)){L.push(k);ABQ.push(k)}save()}
// shown when nobody is talking and no picture is up, one at a time
setInterval(()=>{if(!ABQ.length||PAUSED||performance.now()<ABT||!(S&&S.isCh)||UI.active()||!$('#cg').hidden||!$('#card').hidden||!$('#album').hidden||+getComputedStyle($('#fade')).opacity>.3)return;const k=ABQ.shift();ABT=performance.now()+5200;let e=$('#about');if(!e){e=document.createElement('div');e.id='about';$('#ui').appendChild(e)}
 e.textContent='';const s=document.createElement('small');s.textContent='关于 Dream';const b=document.createElement('span');[...ABOUT[k][0]].forEach((c,i)=>{const q=document.createElement('i');q.textContent=c;q.style.animationDelay=(.35+i*(window.__EN?.035:.09))+'s';b.appendChild(q)});e.append(s,b);e.classList.remove('on');void e.offsetWidth;e.classList.add('on');AU.sfx('page',.35)},300);
function aboutHTML(){const L=aboutList(),d=document.createElement('div');d.className='abt';if(!L.length)return d;const h=document.createElement('b');h.textContent='关于 Dream';d.appendChild(h);for(const k in ABOUT)if(L.includes(k)){const s=document.createElement('span');s.textContent=ABOUT[k][0];d.appendChild(s)}return d}

// ---- the games of a chapter, named on its title page ----
function cardGames(no){const m=/^(PROLOGUE|CHAPTER 0(\d))$/.exec(no);if(!m||typeof HALLG==='undefined')return[];const n=+(m[2]||0),L=HALLG.filter(h=>h.ch===n&&!/^(dreamside|endless)$/.test(h.id));const a=L.findIndex(h=>h.id==='sledtt'),b=L.findIndex(h=>h.id==='ice');if(a>b&&b>=0)L.splice(b,0,L.splice(a,1)[0]);return L.map(h=>h.n)}
