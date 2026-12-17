// ===== art =====
function mkC(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingEnabled=false;return[c,g]}
// glow sprites
const GLOW={};
function glowSpr(col,r){const k=col+r;if(GLOW[k])return GLOW[k];const[c,g]=mkC(r*2,r*2);const gr=g.createRadialGradient(r,r,0,r,r,r);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,r*2,r*2);return GLOW[k]=c}
function glow(x,y,r,col,a=1){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;ctx.drawImage(glowSpr(col,r),(x-r)|0,(y-r)|0);ctx.restore()}

// characters: x,y = feet centre (screen px)
const PAL={
 me:{hair:'#2b2340',skin:'#f3d4b9',coat:'#34528a',coatD:'#243a66',coatL:'#4a6aa6',sc:'#e0463c',scD:'#a8302a',leg:'#1c2338',boot:'#3b2b2b',eye:'#141428'},
 yao:{hair:'#7a5240',skin:'#f6dcc6',coat:'#efe7d8',coatD:'#c9bca4',coatL:'#fffaf0',sc:'#33b3a3',scD:'#23857a',leg:'#4a3d5c',boot:'#5a3a2e',eye:'#1d1420',hat:'#e8edf5',hatD:'#bfc8d8',pom:'#ff9fbe'}
};
function drawChar(kind,x,y,o={}){
 const gen=o.g||G.gender,P=PAL[kind],f=o.face||1,st=o.st||'idle',t=o.t||0;x=Math.round(x);y=Math.round(y);
 const ox=x-4,oy=y-14;
 const r=(dx,dy,w,h,c)=>{const rx=f>0?ox+dx:ox+(9-dx-w);fr(rx,oy+dy,w,h,c)};
 if(o.alpha!==undefined)ctx.globalAlpha=o.alpha;
 let bob=0,legs='stand';
 if(st==='run'){const fr4=Math.floor(t*12)%4;legs=['a','b','c','b'][fr4];bob=fr4%2?-1:0}
 else if(st==='jump')legs='tuck';else if(st==='fall')legs='fall';else if(st==='sit')legs='sit';else if(st==='fly')legs='fly';else if(st==='build')legs='crouch';else if(st==='hang')legs='hang';
 if(st==='idle')bob=Math.floor(t*2)%2?0:0;
 const by=bob+(legs==='crouch'||legs==='sit'?3:0);
 // scarf tail (behind)
 const flap=Math.floor(t*8)%2;
 if(st==='run'||st==='fly'||st==='jump'||st==='fall'||o.wind){r(-2,6+by,3,2,P.sc);r(-3-flap,7+by,2,2,P.scD)}else r(1,6+by,2,4,P.scD);
 // legs
 const L=(dx,dy,w,h)=>r(dx,dy,w,h,P.leg),B=(dx,dy,w)=>r(dx,dy,w,1,P.boot);
 switch(legs){
  case'stand':L(3,11,2,2);L(5,11,2,2);B(2,13,3);B(5,13,3);break;
  case'a':L(2,11,2,2);L(6,11,2,1);B(1,13,3);B(6,12,3);break;
  case'b':L(3,11,2,2);L(5,11,2,2);B(3,13,2);B(5,13,3);break;
  case'c':L(5,11,2,2);L(2,11,2,1);B(5,13,3);B(1,12,3);break;
  case'tuck':L(3,11,4,1);B(2,12,3);B(6,12,2);break;
  case'fall':L(2,11,2,2);L(6,11,2,2);B(1,13,2);B(7,13,2);break;
  case'sit':L(4,11,5,2);B(8,13,2);break;
  case'crouch':L(2,13,5,1);B(1,13,2);B(6,13,2);break;
  case'fly':L(3,11,2,3);L(5,11,2,2);B(3,14,2);B(5,13,2);break;
  case'hang':L(3,11,2,3);L(5,11,2,3);B(3,14,2);B(5,14,2);break;
 }
 // body
 const tall=kind==='yao';
 r(2,7+by,6,tall?5:4,P.coat);r(2,7+by,1,tall?5:4,P.coatD);r(6,8+by,1,2,P.coatL);
 if(tall){r(1,11+by,8,1,P.coatD);r(1,12+by,1,1,P.coatD);r(7,12+by,1,1,P.coatD)}
 // arm
 if(st==='hang'){r(5,1+by,2,6,P.coatD);r(5,0+by,2,1,P.skin)}
 else if(o.reach){r(6,7+by,4,2,P.coatD);r(10,7+by,1,2,P.skin)}
 else if(st==='run'){const a=Math.floor(t*12)%2;r(a?6:2,8+by,2,3,P.coatD)}
 else r(5,8+by,2,3,P.coatD);
 // scarf
 r(2,6+by,6,2,P.sc);r(2,7+by,6,1,P.scD);
 // head
 if(kind==='yao'){
  r(2,2+by,5,4,P.skin);r(1,2+by,2,5,P.hair);r(6,2+by,1,2,P.hair);
  r(1,0+by,7,3,P.hat);r(1,2+by,7,1,P.hatD);r(3,-1+by,3,1,P.hat);r(4,-2+by,2,1,P.pom);
  r(0,3+by,2,5,P.hair);r(0,8+by,2,1,P.pom);r(7,3+by,1,3,P.hair);
  r(5,3+by,1,2,P.eye);r(6,5+by,1,1,'#f5a3b5');r(4,5+by,1,1,'#f5a3b5');
 }else{
  r(2,2+by,5,4,P.skin);r(2,0+by,6,2,P.hair);r(1,1+by,3,4,P.hair);r(6,1+by,2,1,P.hair);
  if(gen==='f'){r(0,2+by,2,7,P.hair);r(1,0+by,7,1,P.hair);r(7,1+by,1,3,P.hair);r(6,0+by,1,1,'#ffcf70');r(5,3+by,1,2,P.eye);r(6,5+by,1,1,'#f5a3b5')}
  else r(5,3+by,1,1,P.eye);
 }
 ctx.globalAlpha=1;
}
// little pixel heart
function heartIcon(x,y,full,c='#ff6b6b',e='#3a2a40'){const px=[[1,0],[2,0],[4,0],[5,0],[0,1],[1,1],[2,1],[3,1],[4,1],[5,1],[6,1],[0,2],[1,2],[2,2],[3,2],[4,2],[5,2],[6,2],[1,3],[2,3],[3,3],[4,3],[5,3],[2,4],[3,4],[4,4],[3,5]];for(const[a,b]of px)fr(x+a,y+b,1,1,full?c:e);if(full)fr(x+1,y+1,1,1,'#ffd0d0')}

// ---- backgrounds (pre-rendered, repeating) ----
const BG={};
function buildBG(){
 // sky
 let[c,g]=mkC(W,H);let gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#060c1f');gr.addColorStop(.55,'#12244a');gr.addColorStop(1,'#2a426e');g.fillStyle=gr;g.fillRect(0,0,W,H);
 const R=rng(7);for(let i=0;i<90;i++){g.fillStyle=R()<.15?'#fff7d6':'#cfe0ff';g.globalAlpha=.3+R()*.7;g.fillRect(R()*W|0,R()*H*.6|0,1,1)}g.globalAlpha=1;BG.sky=c;
 // dawn sky (ending)
 [c,g]=mkC(W,H);gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#0d1a3c');gr.addColorStop(.6,'#3b4f86');gr.addColorStop(.85,'#a6799a');gr.addColorStop(1,'#f2b48a');g.fillStyle=gr;g.fillRect(0,0,W,H);
 for(let i=0;i<40;i++){g.fillStyle='#e8eeff';g.globalAlpha=.2+R()*.5;g.fillRect(R()*W|0,R()*H*.4|0,1,1)}g.globalAlpha=1;BG.dawn=c;
 // mountains
 [c,g]=mkC(640,110);const ridge=(col,snow,base,amp,seed,step)=>{const r=rng(seed);let y=base;const pts=[];for(let x=0;x<=640;x+=step){y=clamp(y+(r()-.5)*amp,base-amp*1.6,base+amp*.6);pts.push([x,y])}pts[pts.length-1][1]=pts[0][1];g.fillStyle=col;g.beginPath();g.moveTo(0,110);pts.forEach(p=>g.lineTo(p[0],p[1]));g.lineTo(640,110);g.fill();if(snow){g.fillStyle=snow;pts.forEach((p,i)=>{const n=pts[i+1];if(!n)return;if(p[1]<base-amp*.3){g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(n[0],n[1]);g.lineTo(n[0],n[1]+5);g.lineTo(p[0],p[1]+7);g.fill()}})}};
 ridge('#1c2d52','#6f86b2',58,26,3,20);ridge('#233862','#8ea3c9',80,14,11,14);BG.mtn=c;
 // far pines
 [c,g]=mkC(640,90);const pine=(x,y,h,col,snow)=>{for(let i=0;i<h;i++){const w=Math.max(1,(i*0.42)|0);g.fillStyle=col;g.fillRect(x-w,y-h+i,w*2+1,1);if(snow&&i%5===2)g.fillStyle=snow,g.fillRect(x-w,y-h+i,w*2+1,1)}g.fillStyle='#0e1a30';g.fillRect(x,y,1,3)};
 let r2=rng(21);g.fillStyle='#16284a';g.fillRect(0,70,640,20);for(let x=0;x<640;x+=7+r2()*6)pine(x|0,72+r2()*6,18+r2()*18|0,'#16284a','#3f5a86');BG.pines=c;
 [c,g]=mkC(640,110);r2=rng(33);g.fillStyle='#0d1a33';g.fillRect(0,92,640,18);for(let x=0;x<640;x+=10+r2()*10)pine(x|0,96,30+r2()*34|0,'#0d1a33','#2a4168');BG.pinesN=c;
 // town silhouette
 [c,g]=mkC(640,120);r2=rng(44);let x=0;
 while(x<640){const w=26+r2()*30|0,h=34+r2()*36|0,top=120-h;g.fillStyle='#16244a';g.fillRect(x,top,w,h);
  g.beginPath();g.moveTo(x-3,top);g.lineTo(x+w/2,top-12-r2()*8);g.lineTo(x+w+3,top);g.fill();
  g.fillStyle='#8ba2cc';g.beginPath();g.moveTo(x-3,top);g.lineTo(x+w/2,top-12);g.lineTo(x+w+3,top);g.lineTo(x+w,top+2);g.lineTo(x+w/2,top-9);g.lineTo(x,top+2);g.fill();
  for(let wy=top+6;wy<116;wy+=10)for(let wx=x+4;wx<x+w-5;wx+=8){if(r2()<.45){g.fillStyle='#ffcf70';g.fillRect(wx,wy,3,4);g.fillStyle='#ffcf7033';g.fillRect(wx-1,wy-1,5,6)}}
  if(r2()<.3){g.fillStyle='#16244a';g.fillRect(x+w-8,top-16,4,10)}
  x+=w+2+r2()*6|0}
 // clock tower
 g.fillStyle='#1a2a54';g.fillRect(300,22,26,98);g.beginPath();g.moveTo(296,22);g.lineTo(313,0);g.lineTo(330,22);g.fill();g.fillStyle='#fff1c4';g.beginPath();g.arc(313,38,7,0,7);g.fill();g.fillStyle='#1a2a54';g.fillRect(313,32,1,6);g.fillRect(313,38,4,1);
 BG.town=c;
}
function layer(img,par,y,alpha=1){const w=img.width;let ox=-((cam.x*par)%w);if(ox>0)ox-=w;ctx.globalAlpha=alpha;for(let x=ox;x<W;x+=w)ctx.drawImage(img,x|0,(y-cam.y*par*.5)|0);ctx.globalAlpha=1}
function moon(x,y){glow(x,y,40,'#9fb8ff',.35);ctx.fillStyle='#f4f1e6';ctx.beginPath();ctx.arc(x,y,9,0,7);ctx.fill();fr(x-3,y-2,2,2,'#dcd8c8');fr(x+2,y+3,3,2,'#dcd8c8')}

// ---- tiles ----
const SOLID=new Set(['#','R','B','w','X','S','W']);
function drawTile(c,tx,ty,sx,sy,l){
 const h=hash(tx,ty),up=l.get(tx,ty-1),open=!SOLID.has(up)&&up!=='C'&&up!=='G';
 switch(c){
 case'#':fr(sx,sy,16,16,l.dirt||'#26304b');if(h<.3)fr(sx+(h*40|0)%12+2,sy+8,2,1,'#303c5c');if(h>.8)fr(sx+3,sy+11,1,1,'#3a4668');if(open){fr(sx,sy,16,5,'#eaf2ff');fr(sx,sy+5,16,1,'#b5c6e4');fr(sx+(h*13|0),sy+5,3,1,'#eaf2ff')}break;
 case'S':fr(sx,sy,16,16,'#1d2840');fr(sx+1,sy+1,14,14,'#243252');fr(sx+2,sy+2,5,3,'#2e3e62');if(open){fr(sx,sy,16,4,'#d9e5f8');fr(sx,sy+4,16,1,'#9fb3d6')}break;
 case'R':case'C':{const k=c==='C'&&l.crumb[tx+','+ty];if(k&&k.gone)return;let jx=0;if(k&&!k.gone)jx=(Math.random()*2-1)|0;
  fr(sx+jx,sy,16,16,c==='C'?'#5d3c44':'#5a2e3c');for(let i=0;i<3;i++)fr(sx+jx,sy+5+i*4,16,1,'#45222e');fr(sx+jx+((tx*5)%3)*5+2,sy+7,1,3,'#45222e');
  if(c==='C'){fr(sx+jx+4,sy+6,1,5,'#2a1218');fr(sx+jx+5,sy+10,4,1,'#2a1218');fr(sx+jx+11,sy+5,1,4,'#2a1218')}
  if(open){fr(sx+jx,sy,16,4,'#eef4ff');fr(sx+jx,sy+4,16,1,'#b3c4e2');if(h>.5)fr(sx+jx+(h*10|0),sy+4,4,2,'#eef4ff')}break}
 case'B':case'w':fr(sx,sy,16,16,'#2c2742');for(let i=0;i<4;i++){fr(sx,sy+i*4+3,16,1,'#221e36');fr(sx+((i%2)*8+(tx%2)*4)%16,sy+i*4,1,3,'#221e36')}
  if(c==='w'){fr(sx+4,sy+3,8,9,'#3a2a1c');fr(sx+5,sy+4,6,7,'#ffcd6a');fr(sx+8,sy+4,1,7,'#c9903c');fr(sx+5,sy+7,6,1,'#c9903c')}break;
 case'W':fr(sx,sy,16,16,'#3a2e46');fr(sx,sy,16,1,'#4c3e5c');for(let i=0;i<4;i++)fr(sx,sy+i*4+3,16,1,'#2c2238');if(open){fr(sx-1,sy-2,18,3,'#eef4ff')}break;
 case'X':fr(sx+1,sy+1,14,15,'#6a4a32');fr(sx+1,sy+1,14,1,'#8a6644');fr(sx+1,sy+7,14,1,'#4e3524');fr(sx+3,sy+3,1,11,'#4e3524');fr(sx+12,sy+3,1,11,'#4e3524');if(open)fr(sx,sy,16,3,'#eef4ff');break;
 case'P':fr(sx,sy,16,4,'#6d4c36');fr(sx,sy+3,16,1,'#4a3122');fr(sx+(tx%2?3:11),sy+1,1,1,'#3a2418');if(!SOLID.has(up))fr(sx,sy-1,16,2,'#e6eefc');break;
 case'G':if(!l.gateOpen||l.gateY<16){const oy=l.gateOpen?-(l.gateY||0):0;for(let i=0;i<4;i++)fr(sx+1+i*4,sy+oy,2,16,'#5b6784');fr(sx,sy+oy+2,16,2,'#3f4862');fr(sx,sy+oy+11,16,2,'#3f4862')}break;
 }
}
