// ===== full-screen story illustrations: blue snow nights, warm gold light, painted in code =====
const CGW=1920,CGH=1080;
function cgSky(g,top,mid,bot,y=CGH){const r=g.createLinearGradient(0,0,0,y);r.addColorStop(0,top);r.addColorStop(.55,mid);r.addColorStop(1,bot);g.fillStyle=r;g.fillRect(0,0,CGW,y)}
function cgStars(g,n,h){for(let i=0;i<n;i++){g.fillStyle=`rgba(255,255,255,${.2+Math.random()*.7})`;g.beginPath();g.arc(Math.random()*CGW,Math.random()*h,Math.random()*1.8+.4,0,6.283);g.fill()}}
function cgGlow(g,x,y,r,c,a=1){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,'rgba(0,0,0,0)');g.save();g.globalAlpha=a;g.globalCompositeOperation='lighter';g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2);g.restore()}
function cgSnow(g,n,wind=0){for(let i=0;i<n;i++){const x=Math.random()*CGW,y=Math.random()*CGH,r=Math.random()*3+.6;g.fillStyle=`rgba(235,242,255,${.3+Math.random()*.6})`;g.beginPath();g.ellipse(x,y,r+Math.abs(wind)*r,r,0,0,6.283);g.fill()}}
function cgSkyline(g,base,col,win,seed=1){let s=seed;const R=()=>(s=(s*9301+49297)%233280)/233280;let x=-20;while(x<CGW){const w=60+R()*120,h=120+R()*260;g.fillStyle=col;g.fillRect(x,base-h,w,h+400);if(R()<.3){g.beginPath();g.moveTo(x,base-h);g.lineTo(x+w/2,base-h-50-R()*60);g.lineTo(x+w,base-h);g.fill()}
  for(let wy=base-h+16;wy<base-10;wy+=26)for(let wx=x+8;wx<x+w-14;wx+=20)if(R()<win){g.fillStyle=R()<.8?'#ffd88a':'#ff9a6a';g.fillRect(wx,wy,9,13)}x+=w+4}}
function cgTower(g,x,base,h,col,clockLit=true){g.fillStyle=col;g.fillRect(x-60,base-h,120,h);g.beginPath();g.moveTo(x-70,base-h);g.lineTo(x,base-h-220);g.lineTo(x+70,base-h);g.fill();for(const dx of[-56,56]){g.beginPath();g.moveTo(x+dx-12,base-h);g.lineTo(x+dx,base-h-90);g.lineTo(x+dx+12,base-h);g.fill()}
 g.fillStyle=clockLit?'#ffe8a8':'#7a88b8';g.beginPath();g.arc(x,base-h+90,44,0,6.283);g.fill();if(clockLit)cgGlow(g,x,base-h+90,140,'rgba(255,210,120,.7)');g.strokeStyle='#2a2030';g.lineWidth=5;g.beginPath();g.moveTo(x,base-h+90);g.lineTo(x,base-h+58);g.moveTo(x,base-h+90);g.lineTo(x+22,base-h+100);g.stroke()}
function cgPerson(g,x,y,s,coat,scarf,hat){g.save();g.translate(x,y);g.scale(s,s);g.fillStyle=coat;g.beginPath();g.moveTo(-34,0);g.quadraticCurveTo(-38,-120,0,-130);g.quadraticCurveTo(38,-120,34,0);g.closePath();g.fill();g.fillStyle='#1a1424';g.beginPath();g.arc(0,-160,32,0,6.283);g.fill();
 if(hat){g.fillStyle='#f4f0f4';g.beginPath();g.arc(0,-168,33,Math.PI,0);g.fill();g.fillStyle='#ff9fbe';g.beginPath();g.arc(0,-204,11,0,6.283);g.fill();g.fillStyle='#1a1424';g.fillRect(-34,-168,10,70);g.fillRect(24,-168,10,70)}g.fillStyle=scarf;g.fillRect(-30,-134,60,16);g.fillRect(10,-124,14,46);g.restore()}
const CG={
 station(g){cgSky(g,'#050a26','#14246a','#2a3a8a');cgStars(g,160,500);cgSkyline(g,700,'#0c1640',.35,3);
  g.fillStyle='#1a2250';g.fillRect(0,640,CGW,80);for(let i=0;i<7;i++){g.strokeStyle='#26346e';g.lineWidth=18;g.beginPath();g.arc(140+i*300,700,170,Math.PI,0);g.stroke()}
  g.fillStyle='#0a0f2a';g.fillRect(0,780,CGW,300);g.fillStyle='#ffd23a';g.fillRect(0,780,CGW,10);
  for(let i=0;i<3;i++){cgGlow(g,1520+i*90,700,90-i*20,'rgba(255,60,60,.8)');g.fillStyle='#ff4a4a';g.beginPath();g.arc(1520+i*90,700,8,0,6.283);g.fill()}
  for(const x of[300,1100]){g.fillStyle='#2a2a3a';g.fillRect(x,520,10,260);cgGlow(g,x+5,520,260,'rgba(255,200,110,.75)');g.fillStyle='#fff0c0';g.fillRect(x-12,505,34,30)}
  cgPerson(g,760,790,1.3,'#2a4a8a','#3ac0e0');cgPerson(g,880,790,1.25,'#efe6da','#e8443a',true);cgSnow(g,500)},
 roof(g){cgSky(g,'#0a1236','#2a2a7a','#6a4a9a');cgStars(g,80,400);cgTower(g,1500,760,420,'#1a1a44');cgSkyline(g,820,'#14143a',.4,7);
  g.fillStyle='#e8eeff';g.globalAlpha=.85;g.beginPath();g.moveTo(0,CGH);g.quadraticCurveTo(140,500,420,CGH);g.fill();g.globalAlpha=1;cgGlow(g,200,700,500,'rgba(220,235,255,.6)');
  g.fillStyle='#2a1a3a';g.fillRect(400,860,1600,220);g.fillStyle='#f4f8ff';g.fillRect(400,850,1600,16);for(let x=420;x<1900;x+=36){g.fillStyle=['#ff4a5a','#ffd23a','#3ac8ff','#9aff7a'][(x/36|0)%4];g.beginPath();g.arc(x,880,6,0,6.283);g.fill()}
  cgPerson(g,980,850,1.15,'#2a4a8a','#3ac0e0');cgPerson(g,1120,850,1.1,'#efe6da','#e8443a',true);cgSnow(g,900,1.6)},
 aurora(g){cgSky(g,'#020818','#0a1a48','#2a3a7a');cgStars(g,260,700);g.globalCompositeOperation='lighter';for(let b=0;b<4;b++)for(let x=0;x<CGW;x+=5){const y=260+b*70+Math.sin(x/230+b)*90;const q=g.createLinearGradient(0,y-260,0,y+30);q.addColorStop(0,'rgba(60,255,170,0)');q.addColorStop(.75,`rgba(90,255,170,${.08+.06*Math.sin(x/150+b)})`);q.addColorStop(1,'rgba(120,180,255,0)');g.fillStyle=q;g.fillRect(x,y-260,5,290)}g.globalCompositeOperation='source-over';
  const ar=[[1180,240],[1260,210],[1330,230],[1370,280]];g.strokeStyle='rgba(255,230,160,.8)';g.lineWidth=2;g.beginPath();ar.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();ar.forEach(([x,y])=>{cgGlow(g,x,y,30,'rgba(255,240,190,.9)')});
  g.fillStyle='#e8f0ff';g.beginPath();g.moveTo(0,820);g.quadraticCurveTo(960,700,CGW,840);g.lineTo(CGW,CGH);g.lineTo(0,CGH);g.fill();g.fillStyle='#1e3a5a';for(let i=0;i<14;i++){const x=i*150+40,h=160+(i%3)*60;g.beginPath();g.moveTo(x-50,820-(i%2)*20);g.lineTo(x,820-h);g.lineTo(x+50,820-(i%2)*20);g.fill()}
  g.fillStyle='#8a4a2a';g.fillRect(780,880,360,40);cgPerson(g,900,880,1.1,'#2a4a8a','#3ac0e0');cgPerson(g,1010,880,1.05,'#efe6da','#e8443a',true);cgSnow(g,250)},
 fireworks(g){cgSky(g,'#060826','#1a1a5a','#3a2a6a');cgSkyline(g,880,'#141038',.5,11);cgTower(g,960,880,460,'#1c1640');
  const fw=(x,y,r,c,shape)=>{for(let i=0;i<70;i++){const a=i/70*6.283;let dx=Math.cos(a),dy=Math.sin(a);if(shape){dx=16*Math.sin(a)**3/16;dy=-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16}const px=x+dx*r,py=y+dy*r;g.strokeStyle=c;g.globalAlpha=.8;g.lineWidth=3;g.beginPath();g.moveTo(x+dx*r*.7,y+dy*r*.7);g.lineTo(px,py);g.stroke();g.globalAlpha=1;cgGlow(g,px,py,10,c)}cgGlow(g,x,y,r*1.1,c,.35)};
  fw(520,360,150,'rgba(255,120,170,.9)');fw(1420,330,140,'rgba(120,210,255,.9)');fw(960,330,190,'rgba(255,214,110,.95)',true);
  g.fillStyle='#0a0a20';g.fillRect(0,900,CGW,180);cgPerson(g,880,960,1,'#2a4a8a','#3ac0e0');cgPerson(g,990,960,.95,'#efe6da','#e8443a',true);cgSnow(g,160)},
 clockstop(g){cgSky(g,'#0a1030','#1e2a5a','#5a6a9a');cgSkyline(g,900,'#10183a',.04,11);cgTower(g,960,900,500,'#141c3c',false);g.fillStyle='rgba(230,240,255,.35)';g.fillRect(0,0,CGW,CGH);
  for(let i=0;i<40;i++){const x=Math.random()*CGW,y=500+Math.random()*500;cgGlow(g,x,y,26,'rgba(140,220,255,.9)');cgGlow(g,x+22,y,26,'rgba(140,220,255,.9)')}cgSnow(g,1600,2.4)},
 reunion(g){cgSky(g,'#0a1236','#24306a','#6a7ab0');g.fillStyle='rgba(230,240,255,.3)';g.fillRect(0,0,CGW,CGH);cgTower(g,1500,900,520,'#1a2246',false);
  cgGlow(g,1150,800,560,'rgba(255,150,70,.8)');cgGlow(g,1150,800,150,'rgba(255,240,190,1)');
  g.fillStyle='#e8eeff';g.fillRect(0,900,CGW,180);cgPerson(g,760,910,1.4,'#2a4a8a','#3ac0e0');cgPerson(g,1080,910,1.4,'#efe6da','#e8443a',true);g.strokeStyle='#3a2a1a';g.lineWidth=5;g.beginPath();g.moveTo(1130,720);g.lineTo(1150,770);g.stroke();g.fillStyle='#ffe0a0';g.fillRect(1132,770,36,48);cgGlow(g,1150,794,110,'rgba(255,200,120,1)');cgSnow(g,1400,2)},
 relight(g){cgSky(g,'#0a1440','#3a4a9a','#ffb48a');cgGlow(g,960,980,700,'rgba(255,200,140,.5)');cgSkyline(g,980,'#1a1a48',.85,21);
  g.fillStyle='#2a1a3a';g.fillRect(0,0,180,CGH);g.fillRect(CGW-180,0,180,CGH);g.beginPath();g.arc(960,-200,1000,0,Math.PI);g.lineWidth=60;g.strokeStyle='#2a1a3a';g.stroke();
  cgPerson(g,880,1060,1.5,'#2a4a8a','#3ac0e0');cgPerson(g,1020,1060,1.45,'#efe6da','#e8443a',true);cgSnow(g,120)},
 dawn(g){cgSky(g,'#4a6ab8','#ffb48a','#ffe0b0');cgGlow(g,1450,620,420,'rgba(255,230,170,.9)');g.fillStyle='#fff4d8';g.beginPath();g.arc(1450,620,90,0,6.283);g.fill();cgSkyline(g,720,'#8a6a9a',.3,5);
  for(let i=0;i<7;i++){g.strokeStyle='#6a5a8a';g.lineWidth=16;g.beginPath();g.arc(140+i*300,720,180,Math.PI,0);g.stroke()}g.fillStyle='#d8d0e8';g.fillRect(0,820,CGW,260);g.fillStyle='#ffd23a';g.fillRect(0,820,CGW,10);
  g.fillStyle='#2a5ad8';g.fillRect(-100,640,1200,180);g.fillStyle='#d8f0ff';for(let w=0;w<9;w++)g.fillRect(-60+w*130,670,90,70);
  cgPerson(g,900,840,1.2,'#2a4a8a','#3ac0e0');cgPerson(g,1020,840,1.15,'#efe6da','#e8443a',true);cgSnow(g,60)},
};
// rendered 3D illustrations (assets/cg, built in tools/cg_render.html) with live snow + vignette on top; painted CG above is the fallback
const CGIMG={};function cgImg(key){const K=window.K_CG||{};if(typeof G!=='undefined'&&G.gender==='f'&&K[key+'_f'])key+='_f';const src=K[key];if(!src)return Promise.resolve(null);if(!CGIMG[key])CGIMG[key]=new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});return CGIMG[key]}
// the pictures of the chapter you are entering and the next one, fetched quietly in advance
const CGNEXT=[['lab','market'],['market','station','run'],['run','roof','sled'],['sled','lake','aurora','square'],['square','fireworks','clockstop','train'],['train','blizzard'],['blizzard','reunion','tunnel'],['tunnel','mirror'],['mirror','clock','relight'],['bridge','dawn','tree']];
function cgPreload(n){(async()=>{for(const k of (CGNEXT[n]||[]).concat((CGNEXT[n+1]||[]).slice(0,1)))await cgImg(k)})()}
const CGSNOW={station:[140,.4],roof:[220,1.4],aurora:[70,.3],fireworks:[90,.2],clockstop:[0,0],reunion:[420,3.2],relight:[60,.3],dawn:[40,.2]};
function cgFinish(g,key){const v=g.createRadialGradient(CGW/2,CGH*.55,CGH*.35,CGW/2,CGH*.55,CGH*1.05);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(4,6,24,.55)');g.fillStyle=v;g.fillRect(0,0,CGW,CGH);
 const n=g.createImageData(256,256);for(let i=0;i<n.data.length;i+=4){const q=Math.random()*255;n.data[i]=n.data[i+1]=n.data[i+2]=q;n.data[i+3]=10}const c=document.createElement('canvas');c.width=c.height=256;c.getContext('2d').putImageData(n,0,0);g.fillStyle=g.createPattern(c,'repeat');g.fillRect(0,0,CGW,CGH)}
let cgAnim=0;function cgLiveSnow(el,key){cancelAnimationFrame(cgAnim);let sc=el.querySelector('canvas.snow');if(!sc){sc=document.createElement('canvas');sc.className='snow';sc.width=960;sc.height=540;el.insertBefore(sc,el.querySelector('p'))}const g=sc.getContext('2d');const [n,wind]=CGSNOW[key]||[100,.4];
 const fl=Array.from({length:n},()=>({x:Math.random()*960,y:Math.random()*540,r:Math.random()**2*2.6+.6,v:.4+Math.random()*1.1,p:Math.random()*6}));const step=()=>{g.clearRect(0,0,960,540);for(const f of fl){f.y+=f.v*(1+f.r*.4);f.x+=wind*f.v+Math.sin((f.y+f.p*80)/40)*.3;if(f.y>545){f.y=-5;f.x=Math.random()*960}if(f.x>965)f.x=-5;if(f.x<-5)f.x=965;g.globalAlpha=.35+f.r*.2;g.fillStyle='#f4f8ff';g.beginPath();g.arc(f.x,f.y,f.r,0,6.283);g.fill()}if(!el.hidden)cgAnim=requestAnimationFrame(step)};g.clearRect(0,0,960,540);if(n&&!matchMedia('(prefers-reduced-motion: reduce)').matches)step()}
function cg(key,caption,hold=6){return new Promise(async res=>{const el=$('#cg');if(!el||!CG[key]){res();return}const c=el.querySelector('canvas'),g=c.getContext('2d');g.clearRect(0,0,CGW,CGH);
 const im=await Promise.race([cgImg(key),new Promise(r=>setTimeout(()=>r(null),5000))]);if(im){g.drawImage(im,0,0,CGW,CGH);cgFinish(g,key)}else CG[key](g);
 el.querySelector('p').textContent=caption||'';el.hidden=false;el.classList.remove('kb');void el.offsetWidth;el.classList.add('kb');cgLiveSnow(el,key);AU.sfx&&AU.sfx('blip',500);
 let done=false;const fin=()=>{if(done)return;done=true;el.classList.add('out');setTimeout(()=>{el.hidden=true;el.classList.remove('out');cancelAnimationFrame(cgAnim);res()},700)};
 setTimeout(()=>{el.onclick=fin;const kd=e=>{if(e.code==='Space'){removeEventListener('keydown',kd,true);fin()}};addEventListener('keydown',kd,true)},900);setTimeout(fin,hold*1000)})}
