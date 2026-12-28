// ===== art: smooth, lit illustration style (logical units, drawn at SC× resolution) =====
function mkC(w,h,sc=1){const c=document.createElement('canvas');c.width=Math.ceil(w*sc);c.height=Math.ceil(h*sc);c.lw=w;c.lh=h;const g=c.getContext('2d');g.imageSmoothingEnabled=true;if(sc!==1)g.setTransform(sc,0,0,sc,0,0);return[c,g]}
const GLOW={};
function glowSpr(col){if(GLOW[col])return GLOW[col];const[c,g]=mkC(128,128);const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,col);gr.addColorStop(.35,col+'88');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);return GLOW[col]=c}
function glow(x,y,r,col,a=1){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;ctx.drawImage(glowSpr(col),x-r,y-r,r*2,r*2);ctx.restore()}
const lg=(x0,y0,x1,y1,stops)=>{const g=ctx.createLinearGradient(x0,y0,x1,y1);stops.forEach((c,i)=>g.addColorStop(i/(stops.length-1),c));return g};
function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,w,h,r):ctx.rect(x,y,w,h)}
function ell(x,y,rx,ry,c){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,6.283);ctx.fill()}
function line(x0,y0,x1,y1,w,c){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke()}

// ---- characters ----
const PAL={
 me:{hair:'#2a2236',hairL:'#4a3c5c',skin:'#f1d2b8',skinD:'#d9b096',coat:'#34528a',coatD:'#1f3462',coatL:'#5a7cbc',sc:'#3a9fc8',scD:'#23708f',leg:'#1e2438',boot:'#3a2a26',eye:'#1a1424'},
 yao:{hair:'#6e4636',hairL:'#9a6a52',skin:'#f6dccb',skinD:'#e0bba4',coat:'#f1e8da',coatD:'#c8b9a2',coatL:'#fffaf2',sc:'#e2553a',scD:'#a83426',leg:'#4a3d5c',boot:'#5a3a2e',eye:'#2a1820',hat:'#eef2f8',hatD:'#bcc6d8',pom:'#ff9fbe'}
};
// the coat colour the player picked at the start ('' = the original blue); every drawing of the player asks here
const COATS=['','#d8404a','#ef8a34','#e8b92e','#3fa567','#2aa6a6','#8a5bd0','#f08ab8','#f2ede4','#3a3f52'];
function coatOf(){const c=G.coat;return typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)?c:''}
function shadeHex(h,k){const n=parseInt(h.slice(1),16),f=c=>Math.max(0,Math.min(255,Math.round(k<0?c*(1+k):c+(255-c)*k)));return'#'+[n>>16,n>>8&255,n&255].map(v=>f(v).toString(16).padStart(2,'0')).join('')}
function drawChar(kind,x,y,o={}){
 const cc=kind==='me'?coatOf():'',P=kind==='me'?Object.assign({},PAL.me,cc?{coat:cc,coatD:shadeHex(cc,-.35),coatL:shadeHex(cc,.3)}:null,(o.g||G.gender)==='n'?{hat:'#3a9a6a',hatD:'#26704a',pom:'#ffd23a'}:null):PAL[kind],f=o.face||1,st=o.st||'idle',t=o.t||0,gen=o.g||G.gender,girl=kind==='yao'||gen==='f';
 ctx.save();ctx.translate(x,y);if(o.alpha!==undefined)ctx.globalAlpha=o.alpha;
 if(st!=='fly'&&st!=='hang'&&st!=='fall'&&st!=='jump')ell(0,.3,4,1,'rgba(0,0,20,.28)');
 ctx.scale(f,1);ctx.scale(1,1.16);
 const run=st==='run',ph=t*11;
 let lift=0,crouch=0;if(st==='sit'||st==='build')crouch=st==='sit'?3.2:2.6;if(run)lift=Math.abs(Math.sin(ph))*.7;
 ctx.translate(0,-lift+crouch);
 // legs
 const L=(hx,fx,fy,c)=>{line(hx,-5,fx,fy,1.7,c);ell(fx+.5,fy+.1,1.3,.75,P.boot)};
 if(st==='sit'){line(-1,-5.4,3.2,-5.2,1.8,P.leg);line(1,-5.4,4.6,-5,1.8,P.leg);line(3.2,-5.2,3.6,-2.4,1.6,P.leg);line(4.6,-5,5,-2.2,1.6,P.leg);ell(4.2,-2.2,1.3,.7,P.boot);ell(5.6,-2,1.3,.7,P.boot)}
 else if(run){const a=Math.sin(ph)*2.6,b=Math.max(0,Math.cos(ph))*1.2,c2=Math.max(0,-Math.cos(ph))*1.2;L(-.6,-a,-b,P.leg);L(.6,a,-c2,P.leg)}
 else if(st==='jump'){L(-.6,-1.6,-1.8,P.leg);L(.6,1.8,-1.2,P.leg)}
 else if(st==='fall'||st==='hang'){L(-.6,-1.4,.4,P.leg);L(.6,1.4,0,P.leg)}
 else if(st==='fly'){const s=Math.sin(t*3)*.8;L(-.6,-1+s,.2,P.leg);L(.6,1.4-s,-.4,P.leg)}
 else if(st==='build'){L(-.6,-2.2,0,P.leg);L(.6,2.4,0,P.leg)}
 else{L(-.7,-1.1,0,P.leg);L(.7,1.1,0,P.leg)}
 // scarf tail (behind body)
 const wind=run||st==='fly'||st==='jump'||st==='fall'||o.wind,w1=Math.sin(t*9)*.9;
 ctx.fillStyle=P.scD;ctx.beginPath();if(wind){ctx.moveTo(-1.5,-10.6);ctx.quadraticCurveTo(-5,-10.8+w1,-8,-9.6-w1);ctx.lineTo(-7.6,-8.4-w1);ctx.quadraticCurveTo(-5,-9.2+w1,-1.4,-9.2)}else{ctx.moveTo(-1.6,-10.4);ctx.quadraticCurveTo(-2.6,-8,-2.2,-6.2);ctx.lineTo(-1,-6.4);ctx.quadraticCurveTo(-1.2,-8.4,-.4,-9.6)}ctx.fill();
 // long hair / braids behind
 ctx.save();ctx.translate(.3,-11.3);ctx.scale(.8,.8);ctx.translate(-.3,11.3);
 if(kind==='yao'){ctx.fillStyle=P.hair;rr(-3.4,-12.4,1.6,5.4,.8);ctx.fill();ell(-2.6,-6.9,.8,.5,P.pom)}
 else if(gen==='f'){ctx.fillStyle=P.hair;ctx.beginPath();ctx.moveTo(-2.4,-14.6);ctx.quadraticCurveTo(-4.6,-11,-3.4,-6.8);ctx.lineTo(-1.2,-7.4);ctx.quadraticCurveTo(-1.6,-11,-.4,-13.6);ctx.fill()}
 ctx.restore();
 // back arm
 const sw=run?Math.sin(ph)*2.2:0;
 if(st==='hang')line(-.8,-9.6,-.6,-15.6,1.3,P.coatD);else if(st!=='sit')line(-.6,-9.4,-.6-sw*.8,-6.4,1.3,P.coatD);
 // coat
 const hem=girl?-3.6:-4.4,fl=girl?3.6:3;
 ctx.fillStyle=lg(-3,0,3,0,[P.coatD,P.coat,P.coatL]);ctx.beginPath();ctx.moveTo(-2.3,-10.4);ctx.quadraticCurveTo(0,-11,2.3,-10.4);ctx.lineTo(fl,hem);ctx.quadraticCurveTo(0,hem+.7,-fl,hem);ctx.closePath();ctx.fill();
 ctx.strokeStyle='rgba(255,255,255,.18)';ctx.lineWidth=.35;ctx.beginPath();ctx.moveTo(2.2,-10.2);ctx.lineTo(fl-.2,hem+.1);ctx.stroke();
 ctx.fillStyle='rgba(0,0,0,.15)';ctx.fillRect(-fl+.3,-6.6,fl*2-.6,.5);
 if(kind==='me'){ell(.9,-8,.25,.25,'#c8d4ec');ell(.9,-6.4,.25,.25,'#c8d4ec')}
 // front arm
 if(st==='hang')line(.8,-9.6,.9,-15.6,1.3,P.coat);
 else if(o.reach){line(.8,-9.4,4.4,-8.6,1.3,P.coat);ell(4.8,-8.6,.7,.7,P.skin)}
 else if(st==='build'){line(.8,-9.4,3,-6.6,1.3,P.coat);ell(3.3,-6.4,.7,.7,P.skin)}
 else if(st==='sit'){line(.8,-9.4,2.2,-6.4,1.3,P.coat);ell(2.4,-6.2,.65,.65,P.skin)}
 else{line(.7,-9.4,.8+sw,-6.4,1.3,P.coat);ell(.9+sw,-6.1,.65,.65,P.skin)}
 // scarf wrap
 ctx.fillStyle=P.sc;rr(-2.3,-11.4,4.8,1.8,.8);ctx.fill();ctx.fillStyle=P.scD;ctx.fillRect(-2,-10,4.2,.4);
 if(kind==='yao'){ctx.strokeStyle='#ffd47a';ctx.lineWidth=.22;ctx.beginPath();ctx.arc(.55,-10.6,.35,Math.PI,0);ctx.moveTo(1.25,-10.6);ctx.arc(1.6,-10.6,.35,Math.PI,0);ctx.moveTo(1.25,-10.6);ctx.lineTo(1.25,-10);ctx.stroke()}
 // head
 ctx.save();ctx.translate(.3,-11.3);ctx.scale(.8,.8);ctx.translate(-.3,11.3);
 ctx.fillStyle=lg(-2,-15,2.6,-10,[P.skinD,P.skin,P.skin]);ctx.beginPath();ctx.ellipse(.3,-13,2.5,2.7,0,0,6.283);ctx.fill();
 if(kind==='yao'||(kind==='me'&&P.hat)){
  ctx.fillStyle=P.hair;ctx.beginPath();ctx.moveTo(-2.4,-13.4);ctx.quadraticCurveTo(-2.6,-10.8,-1.6,-10.4);ctx.lineTo(-1.2,-13);ctx.fill();
  ctx.beginPath();ctx.moveTo(2.2,-13.6);ctx.quadraticCurveTo(3,-12,2.4,-10.6);ctx.lineTo(1.8,-12.6);ctx.fill();
  ctx.fillStyle=lg(-2,-17,2,-13,[P.hat,P.hat,P.hatD]);ctx.beginPath();ctx.moveTo(-2.8,-13.2);ctx.quadraticCurveTo(-2.9,-17.2,.3,-17.4);ctx.quadraticCurveTo(3.4,-17.2,3.1,-13.2);ctx.closePath();ctx.fill();
  ctx.fillStyle=P.hatD;rr(-2.9,-14,6.1,1.1,.5);ctx.fill();ctx.strokeStyle='rgba(0,0,0,.08)';ctx.lineWidth=.25;for(let i=-2;i<=3;i+=.9){ctx.beginPath();ctx.moveTo(i,-14);ctx.lineTo(i,-12.9);ctx.stroke()}
  ell(.3,-17.9,1.2,1.1,P.pom);ell(-.1,-18.2,.4,.35,'#ffd6e4');
 }else{
  ctx.fillStyle=P.hair;ctx.beginPath();ctx.moveTo(-2.4,-12.2);ctx.quadraticCurveTo(-3,-16.2,.6,-16);ctx.quadraticCurveTo(3.4,-15.8,2.9,-13.4);ctx.quadraticCurveTo(1.6,-14.6,.2,-14.2);ctx.quadraticCurveTo(-1,-13.6,-1.4,-12.2);ctx.closePath();ctx.fill();
  ctx.fillStyle=P.hairL;ctx.beginPath();ctx.ellipse(.2,-15.4,1.4,.4,-.2,0,6.283);ctx.fill();
  if(gen==='f')ell(2.2,-14.9,.5,.4,'#ffcf70');
 }
 // face
 ell(1.55,-13,.36,girl?.5:.42,P.eye);ell(1.65,-13.15,.13,.13,'#fff');
 if(girl||o.blush)ell(1.7,-11.9,.6,.3,'rgba(245,140,160,.45)');
 ctx.restore();
 ctx.restore();
}
function heartIcon(x,y,full,c='#ff6b6b',e='#2e2a44'){ctx.fillStyle=full?c:e;ctx.beginPath();ctx.moveTo(x+3.5,y+6);ctx.bezierCurveTo(x-1.5,y+2.6,x+.6,y-1.2,x+3.5,y+1.4);ctx.bezierCurveTo(x+6.4,y-1.2,x+8.5,y+2.6,x+3.5,y+6);ctx.fill();if(full)ell(x+2,y+1.6,.8,.5,'rgba(255,255,255,.55)')}

// ---- painterly winter helpers ----
function snowPine(g,x,y,h,o={}){const dark=o.dark||'#163a32',mid=o.mid||'#22513f',snow=o.snow||'#f2f7ff',sh=o.shade||'#b9cdea',R=o.r||Math.random;
 g.fillStyle=o.trunk||'#3a2418';g.fillRect(x-h*.035,y-h*.16,h*.07,h*.16);
 const tiers=6;for(let k=0;k<tiers;k++){const t=k/(tiers-1),ty=y-h*(.98-t*.8),w=h*(.07+t*.24),dy=h*.17;
  g.fillStyle=k%2?dark:mid;g.beginPath();g.moveTo(x,ty-dy*.55);g.quadraticCurveTo(x-w*.45,ty,x-w,ty+dy*.55);
  for(let i=0;i<=6;i++){const px=x-w+i*(w*2/6),py=ty+dy*.55+(i%2?dy*.18:0)+R()*1.2;g.lineTo(px,py)}g.quadraticCurveTo(x+w*.45,ty,x,ty-dy*.55);g.fill();
  g.fillStyle=sh;g.beginPath();g.moveTo(x,ty-dy*.5);g.quadraticCurveTo(x-w*.5,ty-dy*.05,x-w*.92,ty+dy*.42);for(let i=0;i<=5;i++){const px=x-w*.92+i*(w*1.84/5),py=ty+dy*.18+(i%2?dy*.16:0)+R()*1.5;g.lineTo(px,py)}g.quadraticCurveTo(x+w*.5,ty-dy*.05,x,ty-dy*.5);g.fill();
  g.fillStyle=snow;g.beginPath();g.moveTo(x,ty-dy*.55);g.quadraticCurveTo(x-w*.45,ty-dy*.1,x-w*.86,ty+dy*.32);for(let i=0;i<=5;i++){const px=x-w*.86+i*(w*1.72/5),py=ty+dy*.1+(i%2?dy*.13:0)+R()*1.2;g.lineTo(px,py)}g.quadraticCurveTo(x+w*.45,ty-dy*.1,x,ty-dy*.55);g.fill()}}
function puffCloud(g,x,y,w,o={}){const top=o.top||'#e8eeff',bot=o.bot||'#9fb0e6',edge=o.edge||'rgba(255,255,255,.9)',R=o.r||Math.random;const n=5,bumps=[];for(let i=0;i<n;i++)bumps.push([x+(i-(n-1)/2)*w*.2+R()*4,y-(i===2?w*.16:i%2?w*.11:w*.05)-R()*3,w*(.14+(i===2?.07:0)+R()*.03)]);
 g.fillStyle=bot;g.beginPath();g.rect(x-w*.5,y-2,w,4);bumps.forEach(([bx,by,r])=>{g.moveTo(bx+r,by+2);g.arc(bx,by+2,r,0,6.283)});g.fill();
 const gr=g.createLinearGradient(0,y-w*.35,0,y);gr.addColorStop(0,top);gr.addColorStop(1,bot);g.fillStyle=gr;g.beginPath();g.rect(x-w*.5,y-3,w,2);bumps.forEach(([bx,by,r])=>{g.moveTo(bx+r,by);g.arc(bx,by,r,0,6.283)});g.fill();
 g.strokeStyle=edge;g.lineWidth=.5;bumps.forEach(([bx,by,r])=>{g.beginPath();g.arc(bx,by,r,Math.PI*1.1,Math.PI*1.9);g.stroke()})}
function auroraOn(g,a,R=Math.random){g.save();g.globalCompositeOperation='lighter';for(let b=0;b<3;b++){const base=H*(.12+b*.05),amp=8+b*3,ph=R()*6;for(let x=0;x<W;x+=1.5){const y=base+Math.sin(x/38+ph)*amp+Math.sin(x/11+ph*2)*2,len=36+Math.sin(x/23+ph)*14;const gr=g.createLinearGradient(0,y,0,y+len);const cA=b===1?'110,255,200':b===2?'120,170,255':'90,230,160';gr.addColorStop(0,`rgba(${cA},0)`);gr.addColorStop(.35,`rgba(${cA},${.16*a})`);gr.addColorStop(1,`rgba(${cA},0)`);g.fillStyle=gr;g.fillRect(x,y,1.6,len)}}g.restore()}
// ---- backgrounds (pre-rendered at SC, repeating) ----
const BG={};
function buildBG(){
 const R=rng(7);
 const sky=(top,mid,bot,warm)=>{const[c,g]=mkC(W,H,SC);let gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,top);gr.addColorStop(.55,mid);gr.addColorStop(1,bot);g.fillStyle=gr;g.fillRect(0,0,W,H);
  if(warm){const h=g.createRadialGradient(W*.55,H*1.05,10,W*.55,H*1.05,W*.8);h.addColorStop(0,warm);h.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=h;g.fillRect(0,0,W,H)}
  for(let i=0;i<6;i++){const x=R()*W,y=R()*H*.5,r=40+R()*60,cg=g.createRadialGradient(x,y,0,x,y,r);cg.addColorStop(0,'rgba(120,150,210,.07)');cg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=cg;g.fillRect(0,0,W,H)}
  for(let i=0;i<140;i++){const x=R()*W,y=R()*H*.62,s=R();if(y>H*.18&&y<H*.4&&R()<.5)continue;g.globalAlpha=.25+s*.7;g.fillStyle=s>.85?'#fff4d8':'#dbe6ff';g.beginPath();g.arc(x,y,.25+s*.45,0,6.283);g.fill()} g.globalAlpha=1;
  for(let k=0;k<7;k++){const cx=R()*W,cy=H*(.16+R()*.26),w=50+R()*80;for(let p=0;p<6;p++){const px=cx+(p-3)*w*.14+R()*8,py=cy+R()*5-(p%2)*4,r=w*(.12+R()*.08);const cg=g.createRadialGradient(px,py-r*.4,r*.1,px,py,r);cg.addColorStop(0,'rgba(150,165,200,.22)');cg.addColorStop(.6,'rgba(60,75,115,.16)');cg.addColorStop(1,'rgba(20,30,60,0)');g.fillStyle=cg;g.beginPath();g.ellipse(px,py,r*1.6,r*.7,0,0,6.283);g.fill()}}
  return c};
 BG.sky=sky('#1b2a76','#4a62c4','#c09ae0','rgba(255,170,130,.26)');{const g=BG.sky.getContext('2d');auroraOn(g,.8,R);const rc=rng(77);[[30,52,70],[250,40,60],[150,64,44]].forEach(([x,y,w])=>puffCloud(g,x,y,w,{r:rc,top:'#cfd8ff',bot:'#6f7fc4',edge:'rgba(255,255,255,.55)'}))}
 BG.dawn=sky('#101c42','#3f5288','#e7a98a','rgba(255,200,150,.35)');{const g=BG.dawn.getContext('2d');const rc=rng(78);[[40,58,64],[260,46,56]].forEach(([x,y,w])=>puffCloud(g,x,y,w,{r:rc,top:'#ffe2d0',bot:'#b88aa8',edge:'rgba(255,240,230,.7)'}))}
 // far hills (Pennines)
 let[c,g]=mkC(640,110,SC);
 const ridge=(col,top,base,amp,seed,step)=>{const r=rng(seed),pts=[];for(let x=0;x<=640;x+=step)pts.push([x,base-amp*(.4+r()*.6)]);pts[pts.length-1][1]=pts[0][1];
  const gr=g.createLinearGradient(0,base-amp,0,110);gr.addColorStop(0,top);gr.addColorStop(1,col);g.fillStyle=gr;g.beginPath();g.moveTo(0,110);g.lineTo(0,pts[0][1]);
  for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1];g.quadraticCurveTo(a[0]+step/2,Math.min(a[1],b[1])-4,b[0],b[1])}g.lineTo(640,110);g.fill()};
 {const r=rng(5);for(let layer=0;layer<2;layer++){const base=layer?96:84,col=layer?'#3e4f96':'#5a6cb0',lit=layer?'#7f8fd0':'#9aa8e0',snow=layer?'#dfe6ff':'#eef2ff';
  for(let x=-40;x<680;x+=layer?70:110){const h=(layer?26:46)+r()*(layer?18:26),w=(layer?50:80)+r()*30,px=x+r()*20;
   g.fillStyle=col;g.beginPath();g.moveTo(px-w,base+20);g.lineTo(px,base-h);g.lineTo(px+w,base+20);g.fill();
   g.fillStyle=lit;g.beginPath();g.moveTo(px,base-h);g.lineTo(px-w,base+20);g.lineTo(px-w*.3,base+20);g.lineTo(px-w*.05,base-h*.35);g.fill();
   g.fillStyle=snow;g.beginPath();g.moveTo(px,base-h);g.lineTo(px-w*.32,base-h*.55);g.lineTo(px-w*.16,base-h*.6);g.lineTo(px-w*.05,base-h*.48);g.lineTo(px+w*.12,base-h*.62);g.lineTo(px+w*.3,base-h*.58);g.fill()}}
  g.fillStyle='#3e4f96';g.fillRect(0,104,640,6)}{const[c2,g2]=mkC(640,110,SC);g2.filter='blur(0.8px)';g2.drawImage(c,0,0,640,110);BG.mtn=c2.width?c2:c}
 // pine bands
 const pine=(g,x,y,h,col,snow)=>{for(let k=0;k<4;k++){const ty=y-h+k*h*.22,w=h*(.18+k*.1);g.fillStyle=col;g.beginPath();g.moveTo(x,ty);g.quadraticCurveTo(x-w*.4,ty+h*.2,x-w,ty+h*.34);g.lineTo(x+w,ty+h*.34);g.quadraticCurveTo(x+w*.4,ty+h*.2,x,ty);g.fill();if(snow){g.fillStyle=snow;g.beginPath();g.moveTo(x,ty);g.quadraticCurveTo(x-w*.3,ty+h*.12,x-w*.6,ty+h*.2);g.quadraticCurveTo(x,ty+h*.14,x+w*.5,ty+h*.19);g.quadraticCurveTo(x+w*.25,ty+h*.1,x,ty);g.fill()}}g.fillStyle=col;g.fillRect(x-.6,y-2,1.2,4)};
 [c,g]=mkC(640,90,SC);let r2=rng(21);g.fillStyle='#cfdcf4';g.fillRect(0,80,640,10);for(let x=0;x<640;x+=10+r2()*10)snowPine(g,x,84+r2()*4,26+r2()*22,{r:r2,dark:'#2a4a6a',mid:'#36608a',snow:'#e6eeff',shade:'#a8bce0',trunk:'#2a2a40'});BG.pines=c;
 [c,g]=mkC(640,110,SC);r2=rng(33);g.fillStyle='#dfe8f8';g.fillRect(0,100,640,10);for(let x=0;x<640;x+=14+r2()*12)snowPine(g,x,104,44+r2()*40,{r:r2});BG.pinesN=c;
 // Manchester skyline: terraces, mills with chimneys, the Town Hall tower
 [c,g]=mkC(640,120,SC);r2=rng(44);
 const win=(x,y,w,h)=>{g.fillStyle='#ffcf78';g.fillRect(x,y,w,h);const gg=g.createRadialGradient(x+w/2,y+h/2,0,x+w/2,y+h/2,6);gg.addColorStop(0,'rgba(255,200,110,.35)');gg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gg;g.fillRect(x-6,y-6,w+12,h+12)};
 let x=0;
 while(x<640){const kind=r2();
  if(kind<.22){const w=56+r2()*30,h=52+r2()*20,top=120-h;g.fillStyle='#1b2546';g.fillRect(x,top,w,h);g.fillStyle='#232f56';g.fillRect(x,top,w,2);
   for(let wy=top+6;wy<114;wy+=7)for(let wx=x+4;wx<x+w-4;wx+=6)if(r2()<.42)win(wx,wy,2.6,3.6);
   g.fillStyle='#18213f';g.fillRect(x+w*.7,top-28,5,28);g.fillStyle='rgba(200,215,240,.25)';g.beginPath();g.arc(x+w*.7+2.5,top-32,4,0,6.283);g.fill();x+=w+3}
  else{const w=22+r2()*16,h=26+r2()*18,top=120-h;g.fillStyle='#1d2849';g.fillRect(x,top,w,h);g.beginPath();g.moveTo(x-2,top);g.lineTo(x+w/2,top-9);g.lineTo(x+w+2,top);g.fill();
   g.fillStyle='rgba(215,228,248,.85)';g.beginPath();g.moveTo(x-2,top);g.lineTo(x+w/2,top-9);g.lineTo(x+w+2,top);g.lineTo(x+w,top+1.4);g.lineTo(x+w/2,top-7);g.lineTo(x,top+1.4);g.fill();
   g.fillStyle='#1a2442';g.fillRect(x+w*.75,top-10,3,6);for(let wy=top+5;wy<116;wy+=8)for(let wx=x+3;wx<x+w-3;wx+=6)if(r2()<.4)win(wx,wy,2.4,3.4);x+=w+1}}
 // Town Hall clock tower
 const tx=300;g.fillStyle='#1e2a50';g.fillRect(tx-80,62,160,58);for(let i=0;i<8;i++){g.beginPath();g.moveTo(tx-80+i*20,62);g.lineTo(tx-70+i*20,52);g.lineTo(tx-60+i*20,62);g.fill()}
 for(let i=0;i<14;i++)win(tx-74+i*11,74,3,7);
 g.fillStyle='#202d56';g.fillRect(tx-9,8,18,112);g.beginPath();g.moveTo(tx-11,8);g.lineTo(tx,-18);g.lineTo(tx+11,8);g.fill();g.fillRect(tx-12,6,24,3);
 const cg=g.createRadialGradient(tx,26,0,tx,26,16);cg.addColorStop(0,'rgba(255,240,190,.6)');cg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=cg;g.fillRect(tx-16,10,32,32);
 g.fillStyle='#fff1c8';g.beginPath();g.arc(tx,26,5.2,0,6.283);g.fill();g.strokeStyle='#3a3020';g.lineWidth=.6;g.beginPath();g.moveTo(tx,26);g.lineTo(tx,22.4);g.moveTo(tx,26);g.lineTo(tx+2.6,26);g.stroke();
 BG.town=c;
}
function layer(img,par,y,alpha=1){const w=img.lw||img.width,h=img.lh||img.height;let ox=-((cam.x*par)%w);if(ox>0)ox-=w;ctx.globalAlpha=alpha;for(let x=ox;x<W;x+=w)ctx.drawImage(img,x,y-cam.y*par*.5,w+.5,h);ctx.globalAlpha=1}
function moon(x,y){glow(x,y,46,'#8fb0ff',.3);glow(x,y,18,'#e8eeff',.35);ctx.fillStyle=lg(x-9,y-9,x+9,y+9,['#fffdf2','#ece6d2']);ctx.beginPath();ctx.arc(x,y,9,0,6.283);ctx.fill();ell(x-3,y-2,2,1.5,'rgba(190,180,160,.35)');ell(x+3,y+3,2.6,1.8,'rgba(190,180,160,.3)')}
// soft fog band to separate layers
function fogBand(y,h,a=.25,col='150,175,220'){const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,`rgba(${col},0)`);g.addColorStop(.5,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);ctx.fillStyle=g;ctx.fillRect(0,y,W,h)}

// ---- tiles ----
const SOLID=new Set(['#','R','B','w','X','S','W']);
function snowCap(sx,sy,h,tx,ty,th=4.2){const b=hash(tx,ty+7);ctx.fillStyle=lg(0,sy-1,0,sy+th,['#ffffff','#e6eefb','#c4d3ec']);ctx.beginPath();ctx.moveTo(sx-.3,sy+th);ctx.lineTo(sx-.3,sy+1);ctx.quadraticCurveTo(sx+4,sy-1.4-b,sx+8,sy-.4);ctx.quadraticCurveTo(sx+12,sy-1.2+b,sx+16.3,sy+.8);ctx.lineTo(sx+16.3,sy+th);ctx.quadraticCurveTo(sx+8,sy+th+1.2*h,sx-.3,sy+th);ctx.fill()}
function drawTile(c,tx,ty,sx,sy,l){
 const h=hash(tx,ty),up=l.get(tx,ty-1),open=!SOLID.has(up)&&up!=='C'&&up!=='G'&&up!=='P';
 switch(c){
 case'#':{ctx.fillStyle=lg(0,sy,0,sy+16,[l.dirt||'#2a3454','#1d243f']);ctx.fillRect(sx,sy,16.4,16.4);ctx.fillStyle='rgba(255,255,255,.04)';ctx.fillRect(sx+(h*12),sy+8,3,1);if(open)snowCap(sx,sy,h,tx,ty,4.8);break}
 case'S':{ctx.fillStyle=lg(sx,sy,sx+16,sy+16,['#34436a','#1d2840']);rr(sx+.3,sy+.3,15.6,15.6,2.5);ctx.fill();ctx.fillStyle='rgba(255,255,255,.07)';rr(sx+2,sy+2,6,3,1.5);ctx.fill();if(open)snowCap(sx,sy,h,tx,ty,4);break}
 case'R':case'C':{const k=c==='C'&&l.crumb[tx+','+ty];if(k&&k.gone)return;const jx=k&&!k.gone?(Math.random()*2-1)*.7:0;sx+=jx;
  ctx.fillStyle=lg(0,sy,0,sy+16,c==='C'?['#6a4450','#3e2632']:['#5a3346','#331d2c']);ctx.fillRect(sx,sy,16.4,16.4);
  ctx.strokeStyle='rgba(20,8,16,.45)';ctx.lineWidth=.5;for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(sx,sy+5.5+i*4);ctx.lineTo(sx+16.4,sy+5.5+i*4);ctx.stroke();const o=((tx+i)%2)*6+3;ctx.beginPath();ctx.moveTo(sx+o,sy+1.5+i*4);ctx.lineTo(sx+o,sy+5.5+i*4);ctx.moveTo(sx+o+8,sy+1.5+i*4);ctx.lineTo(sx+o+8,sy+5.5+i*4);ctx.stroke()}
  if(c==='C'){ctx.strokeStyle='#1a0a10';ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(sx+4,sy+5);ctx.lineTo(sx+6,sy+9);ctx.lineTo(sx+5,sy+13);ctx.moveTo(sx+6,sy+9);ctx.lineTo(sx+11,sy+10);ctx.lineTo(sx+13,sy+14);ctx.stroke()}
  if(open){snowCap(sx,sy,h,tx,ty,4.8);if(h>.72){ctx.fillStyle='rgba(210,235,255,.85)';ctx.beginPath();ctx.moveTo(sx+h*10,sy+4.6);ctx.lineTo(sx+h*10+1.2,sy+4.6);ctx.lineTo(sx+h*10+.6,sy+8);ctx.fill()}}break}
 case'B':case'w':{ctx.fillStyle=lg(0,sy,0,sy+16,['#4e3040','#3a2232']);ctx.fillRect(sx,sy,16.4,16.4);ctx.fillStyle='rgba(0,0,0,.22)';for(let i=0;i<4;i++){ctx.fillRect(sx,sy+i*4+3.6,16.4,.45);const o=(i+tx)%2?0:8;ctx.fillRect(sx+o+3,sy+i*4,.45,3.6);ctx.fillRect(sx+o+11,sy+i*4,.45,3.6)}
  ctx.fillStyle='rgba(255,180,150,.05)';ctx.fillRect(sx+(h*10),sy+(h*12),4,3);
  if(c==='w'){ctx.fillStyle='#24161c';rr(sx+3.2,sy+2.2,9.6,11.6,1);ctx.fill();ctx.fillStyle=lg(0,sy+3,0,sy+13,['#ffe3a0','#ffb860']);ctx.fillRect(sx+4,sy+3,8,10);ctx.fillStyle='rgba(120,60,30,.55)';ctx.fillRect(sx+7.7,sy+3,.6,10);ctx.fillRect(sx+4,sy+7.6,8,.6);ctx.fillStyle='rgba(180,60,50,.45)';ctx.fillRect(sx+4,sy+3,2,10);ctx.fillStyle='#e8eef8';rr(sx+3,sy+13,10,1.3,.6);ctx.fill();glow(sx+8,sy+8,16,'#ffc070',.28)}break}
 case'W':{ctx.fillStyle=lg(sx,0,sx+16,0,['#3a2232','#5a3446','#3a2232']);ctx.fillRect(sx,sy,16.4,16.4);ctx.fillStyle='rgba(0,0,0,.2)';for(let i=0;i<4;i++)ctx.fillRect(sx,sy+i*4+3.6,16.4,.45);if(open){ctx.fillStyle='#4a3a4a';ctx.fillRect(sx-1,sy,18,2);snowCap(sx-1,sy-1,h,tx,ty,3)}break}
 case'X':{ctx.fillStyle=lg(sx,sy,sx+16,sy+16,['#8a6440','#5a3c26']);rr(sx+.6,sy+.8,14.8,15.2,1);ctx.fill();ctx.strokeStyle='rgba(40,20,10,.55)';ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(sx+1,sy+8);ctx.lineTo(sx+15,sy+8);ctx.moveTo(sx+2,sy+2);ctx.lineTo(sx+14,sy+14);ctx.stroke();ctx.fillStyle='#6a7488';[[1,1],[13,1],[1,13],[13,13]].forEach(([a,b])=>ctx.fillRect(sx+a,sy+b,2,2));if(open)snowCap(sx,sy,h,tx,ty,3);break}
 case'P':{ctx.fillStyle=lg(0,sy,0,sy+4,['#8a6446','#5a3c28']);rr(sx-.2,sy,16.4,3.6,1.4);ctx.fill();ctx.fillStyle='rgba(30,15,8,.5)';ctx.fillRect(sx+(tx%2?3:11),sy+1,1,1);if(!SOLID.has(up)){ctx.fillStyle='#eef4ff';rr(sx-.2,sy-1.2,16.4,1.8,.9);ctx.fill()}break}
 case'G':if(!l.gateOpen||l.gateY<16){const oy=l.gateOpen?-(l.gateY||0):0;ctx.fillStyle=lg(sx,0,sx+16,0,['#3a4460','#7a88a8','#3a4460']);for(let i=0;i<4;i++){rr(sx+1+i*4,sy+oy,2,16,1);ctx.fill()}ctx.fillStyle='#2e3650';ctx.fillRect(sx,sy+oy+2,16,1.6);ctx.fillRect(sx,sy+oy+11,16,1.6)}break;
 }
}

// ---- cinematic post-processing: grading, vignette, grain, foreground bokeh ----
let VIG=null,GRAIN=null;const BOKEH=[];for(let i=0;i<7;i++)BOKEH.push({x:Math.random()*W,y:Math.random()*H,r:2+Math.random()*4,v:30+Math.random()*40,ph:Math.random()*6});
function postFX(dt){
 if(!VIG){let[c,g]=mkC(W,H,SC);const v=g.createRadialGradient(W/2,H*.52,H*.35,W/2,H*.52,W*.62);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,4,16,.3)');g.fillStyle=v;g.fillRect(0,0,W,H);VIG=c;
  const n=document.createElement('canvas');n.width=640;n.height=360;const ng=n.getContext('2d'),id=ng.createImageData(640,360);for(let i=0;i<id.data.length;i+=4){const q=Math.random()*255;id.data[i]=id.data[i+1]=id.data[i+2]=q;id.data[i+3]=255}ng.putImageData(id,0,0);GRAIN=n}
 for(const b of BOKEH){b.y+=b.v*dt;b.ph+=dt;b.x+=(SNOW.wind*.6+Math.sin(b.ph)*10)*dt;if(b.y>H+8){b.y=-8;b.x=Math.random()*W}if(b.x<-10)b.x+=W+20;if(b.x>W+10)b.x-=W+20;ctx.globalAlpha=.16*SNOW.dens;ctx.drawImage(glowSpr('#ffffff'),b.x-b.r*1.6,b.y-b.r*1.6,b.r*3.2,b.r*3.2)}ctx.globalAlpha=1;
 ctx.save();ctx.globalCompositeOperation='soft-light';const gr=ctx.createLinearGradient(0,0,0,H);gr.addColorStop(0,'rgba(90,140,230,.28)');gr.addColorStop(.6,'rgba(160,140,190,.08)');gr.addColorStop(1,'rgba(255,170,100,.32)');ctx.fillStyle=gr;ctx.fillRect(0,0,W,H);ctx.restore();
 ctx.drawImage(VIG,0,0,W,H);
 ctx.save();ctx.globalAlpha=.018;ctx.globalCompositeOperation='overlay';ctx.drawImage(GRAIN,-Math.random()*20,-Math.random()*12,W+20,H+12);ctx.restore()}
