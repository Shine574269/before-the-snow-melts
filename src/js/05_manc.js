// ===== Manchester landmarks (silhouettes and set pieces) =====
const MC={brick:'#5a2e36',brickD:'#3a1c26',night:'#1c2648',nightD:'#141c38',glass:'#2a3e6e',lit:'#ffcf78'};
function litWin(g,x,y,w,h,p=.45,r){if((r?r():Math.random())>p)return;g.fillStyle='#ffcf78';g.fillRect(x,y,w,h);const gg=g.createRadialGradient(x+w/2,y+h/2,0,x+w/2,y+h/2,5);gg.addColorStop(0,'rgba(255,200,110,.3)');gg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gg;g.fillRect(x-5,y-5,w+10,h+10)}
function bee(x,y,s=1){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ell(0,0,1.6,1.1,'#f2b632');ctx.fillStyle='#2a2020';ctx.fillRect(-.5,-1.1,.5,2.2);ctx.fillRect(.6,-1,.4,2);ell(-.3,-1.3,.9,.6,'rgba(230,240,255,.85)');ell(.6,-1.4,.8,.55,'rgba(230,240,255,.85)');ctx.restore()}
// skyline layer: Beetham Tower, Deansgate Square, Town Hall, Central Library, UoM Main Building, Palace clock tower, mills
// swap a painted strip for its 3D-rendered version (assets/cg, tools/cg_render.html) once decoded; the painted one stays as fallback
function skyUp(c,key){const src=(window.K_CG||{})[key];if(!src)return;const i=new Image();i.onload=()=>{const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(i,0,0,c.width,c.height)};i.src=src}
function buildManc(){
 const[c,g]=mkC(900,130,SC);const R=rng(91);const base=130;
 const terr=(x,w,h)=>{const top=base-h;g.fillStyle=MC.night;g.fillRect(x,top,w,h);g.beginPath();g.moveTo(x-1,top);g.lineTo(x+w/2,top-7);g.lineTo(x+w+1,top);g.fill();g.fillStyle='rgba(215,228,248,.8)';g.beginPath();g.moveTo(x-1,top);g.lineTo(x+w/2,top-7);g.lineTo(x+w+1,top);g.lineTo(x+w-1,top+1.2);g.lineTo(x+w/2,top-5.4);g.lineTo(x+1,top+1.2);g.fill();for(let yy=top+4;yy<base-3;yy+=7)for(let xx=x+3;xx<x+w-3;xx+=5)litWin(g,xx,yy,2.2,3.2,.4,R)};
 // terraces filler
 for(let x=0;x<900;){const w=16+R()*14;terr(x,w,20+R()*14);x+=w+1}
 // mills with chimneys (Ancoats)
 const mill=(x,w,h)=>{const top=base-h;g.fillStyle='#1a2242';g.fillRect(x,top,w,h);for(let yy=top+5;yy<base-4;yy+=6)for(let xx=x+3;xx<x+w-3;xx+=5)litWin(g,xx,yy,2.4,3,.35,R);g.fillStyle='#171f3c';g.fillRect(x+w-10,top-34,5,34);g.fillRect(x+w-11,top-35,7,2)};
 mill(10,70,46);mill(820,70,40);
 // Palace Hotel / Refuge clock tower (terracotta, Oxford Road)
 {const x=110;g.fillStyle='#3a2030';g.fillRect(x,base-54,60,54);g.fillRect(x+22,base-92,16,40);g.beginPath();g.moveTo(x+20,base-92);g.lineTo(x+30,base-110);g.lineTo(x+40,base-92);g.fill();for(let i=0;i<4;i++)g.fillRect(x+21+i*5,base-95,2,4);g.fillStyle='#fff1c8';g.beginPath();g.arc(x+30,base-80,4,0,6.283);g.fill();for(let yy=base-48;yy<base-4;yy+=7)for(let xx=x+3;xx<x+57;xx+=6)litWin(g,xx,yy,2.4,3.6,.5,R)}
 // Beetham Tower: slim glass slab with the cantilevered upper section and blade
 {const x=230,w=16,h=118;g.fillStyle=MC.glass;g.fillRect(x,base-h*.68,w,h*.68);g.fillRect(x-4,base-h,w+4,h*.32+1);g.fillStyle='#38508a';g.fillRect(x+w-2,base-h-10,2,h+10);for(let yy=base-h+3;yy<base-3;yy+=3){g.fillStyle=R()<.5?'rgba(255,214,140,.55)':'rgba(150,190,255,.25)';g.fillRect(yy<base-h*.68?x-3:x+1,yy,yy<base-h*.68?w+2:w-3,1.1)}}
 // Deansgate Square cluster
 [[262,12,96],[278,12,110],[294,12,86],[308,11,74]].forEach(([x,w,h])=>{g.fillStyle='#1d2a52';g.fillRect(x,base-h,w,h);g.fillStyle='rgba(120,170,255,.55)';g.fillRect(x,base-h,w,1.4);for(let yy=base-h+4;yy<base-3;yy+=3.2)for(let xx=x+1.5;xx<x+w-2;xx+=3)litWin(g,xx,yy,1.6,1.6,.3,R)});
 // Central Library rotunda
 {const x=360;g.fillStyle='#22305a';g.fillRect(x,base-40,70,40);g.beginPath();g.ellipse(x+35,base-40,35,12,0,Math.PI,0);g.fill();g.fillStyle='rgba(220,232,250,.8)';g.beginPath();g.ellipse(x+35,base-40,35,12,0,Math.PI,0);g.ellipse(x+35,base-39,33,10,0,0,Math.PI,true);g.fill();
  g.fillStyle='#2a3a68';g.fillRect(x+20,base-34,30,34);g.fillStyle='rgba(255,230,180,.75)';for(let i=0;i<6;i++)g.fillRect(x+22+i*5,base-32,1.4,30);g.fillStyle='#22305a';g.beginPath();g.moveTo(x+18,base-34);g.lineTo(x+35,base-42);g.lineTo(x+52,base-34);g.fill()}
 // Town Hall (Waterhouse gothic) with its clock tower
 {const x=450;g.fillStyle='#202c56';g.fillRect(x,base-46,150,46);for(let i=0;i<10;i++){g.beginPath();g.moveTo(x+i*15,base-46);g.lineTo(x+7.5+i*15,base-56);g.lineTo(x+15+i*15,base-46);g.fill()}
  for(let i=0;i<14;i++){g.fillStyle='#ffcf78';g.beginPath();g.moveTo(x+6+i*10,base-30);g.lineTo(x+6+i*10,base-38);g.quadraticCurveTo(x+8+i*10,base-41,x+10+i*10,base-38);g.lineTo(x+10+i*10,base-30);g.fill()}
  const tx=x+75;g.fillStyle='#24305c';g.fillRect(tx-8,base-118,16,74);g.fillRect(tx-10,base-120,20,3);g.beginPath();g.moveTo(tx-9,base-120);g.lineTo(tx,base-150);g.lineTo(tx+9,base-120);g.fill();for(const dx of[-9,9]){g.beginPath();g.moveTo(tx+dx-2,base-120);g.lineTo(tx+dx,base-130);g.lineTo(tx+dx+2,base-120);g.fill()}
  const cg=g.createRadialGradient(tx,base-104,0,tx,base-104,14);cg.addColorStop(0,'rgba(255,240,190,.6)');cg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=cg;g.fillRect(tx-14,base-118,28,28);g.fillStyle='#fff1c8';g.beginPath();g.arc(tx,base-104,4.6,0,6.283);g.fill();g.strokeStyle='#3a3020';g.lineWidth=.5;g.beginPath();g.moveTo(tx,base-104);g.lineTo(tx,base-107);g.moveTo(tx,base-104);g.lineTo(tx+2.4,base-104);g.stroke()}
 // University of Manchester Main Building (gothic, with tower)
 {const x=640;g.fillStyle='#1e2850';g.fillRect(x,base-40,110,40);for(let i=0;i<7;i++){g.beginPath();g.moveTo(x+i*16,base-40);g.lineTo(x+8+i*16,base-50);g.lineTo(x+16+i*16,base-40);g.fill()}g.fillRect(x+42,base-84,22,46);g.fillRect(x+40,base-86,26,3);for(let i=0;i<5;i++)g.fillRect(x+40+i*6,base-90,2,4);
  for(let i=0;i<10;i++){g.fillStyle='#ffcf78';g.beginPath();g.moveTo(x+5+i*10.5,base-12);g.lineTo(x+5+i*10.5,base-24);g.quadraticCurveTo(x+7.5+i*10.5,base-28,x+10+i*10.5,base-24);g.lineTo(x+10+i*10.5,base-12);g.fill()}g.fillStyle='#ffe2a8';g.beginPath();g.moveTo(x+49,base-60);g.lineTo(x+49,base-72);g.quadraticCurveTo(x+53,base-77,x+57,base-72);g.lineTo(x+57,base-60);g.fill()}
 BG.manc=c;skyUp(c,'skyManc');
 // Albert Square at night for the boss: Town Hall facade, market lights, library dome
 const[c2,g2]=mkC(W,90,SC);g2.fillStyle='#1c2650';g2.fillRect(0,40,W,50);for(let i=0;i<22;i++){g2.beginPath();g2.moveTo(i*15,40);g2.lineTo(7.5+i*15,28);g2.lineTo(15+i*15,40);g2.fill()}
 for(let i=0;i<30;i++){if(i%3===1)continue;g2.fillStyle='rgba(255,207,120,.85)';g2.beginPath();g2.moveTo(5+i*10.6,66);g2.lineTo(5+i*10.6,58);g2.quadraticCurveTo(6.5+i*10.6,55,8+i*10.6,58);g2.lineTo(8+i*10.6,66);g2.fill()}
 g2.fillStyle='#222e5c';g2.fillRect(150,0,20,42);g2.beginPath();g2.moveTo(148,0);g2.lineTo(160,-22);g2.lineTo(172,0);g2.fill();
 for(let i=0;i<40;i++){const x=i*8+4,y=78+Math.sin(i*.8)*2;g2.fillStyle=i%3?'#ffd47a':'#ff8a6a';g2.beginPath();g2.arc(x,y,1,0,6.283);g2.fill()}
 for(let i=0;i<7;i++){const x=10+i*46;g2.fillStyle='#4a2a22';g2.fillRect(x,82,34,8);for(let k=0;k<4;k++){g2.fillStyle=k%2?'#f3e6cf':'#c9352e';g2.fillRect(x-2+k*9.5,78,9.5,4)}}
 BG.albert=c2;skyUp(c2,'skyAlbert');
}
// Oxford Road station: the curved timber shell roof
function drawOxRoad(x,y,w){ctx.fillStyle=lg(0,y-50,0,y-36,['#7a5236','#4a2e1e']);for(let i=0;i<w/40;i++){const sx=x+i*40;ctx.beginPath();ctx.moveTo(sx,y-38);ctx.quadraticCurveTo(sx+20,y-60,sx+40,y-38);ctx.lineTo(sx+40,y-35);ctx.quadraticCurveTo(sx+20,y-55,sx,y-35);ctx.fill();ctx.strokeStyle='rgba(30,15,8,.35)';ctx.lineWidth=.4;for(let k=1;k<6;k++){ctx.beginPath();ctx.moveTo(sx+k*6.6,y-38-Math.sin(k/6*Math.PI)*15);ctx.lineTo(sx+k*6.6,y-35-Math.sin(k/6*Math.PI)*13);ctx.stroke()}
  ctx.fillStyle='#eef4ff';ctx.beginPath();ctx.moveTo(sx,y-38.5);ctx.quadraticCurveTo(sx+20,y-61.5,sx+40,y-38.5);ctx.quadraticCurveTo(sx+20,y-59,sx,y-37);ctx.fill();ctx.fillStyle=lg(0,y-50,0,y-36,['#7a5236','#4a2e1e']);
  ctx.fillStyle='#2a2a3a';ctx.fillRect(sx+18.5,y-36,3,36);ctx.fillStyle=lg(0,y-50,0,y-36,['#7a5236','#4a2e1e']);lampHead(sx+20,y-28,true);glow(sx+20,y-31,22,'#ffd47a',.5)}
 // station name board
 ctx.fillStyle='#16224a';rr(x+w*.35,y-30,58,10,1.5);ctx.fill();ctx.fillStyle='#ffffff';ctx.font='600 5px "Fredoka","Kuaile",sans-serif';ctx.textBaseline='middle';ctx.fillText('Oxford Road',x+w*.35+4,y-25);ctx.fillStyle='#d0463c';ctx.fillRect(x+w*.35+46,y-28,8,6);bee(x+w*.35+50,y-25,.9)}
// Piccadilly: big glass train shed
function drawPiccadilly(y){ctx.save();ctx.strokeStyle='rgba(30,40,70,.85)';ctx.lineWidth=1.6;for(let i=0;i<3;i++){const cx=60+i*110;ctx.fillStyle='rgba(170,200,240,.10)';ctx.beginPath();ctx.moveTo(cx-56,y-30);ctx.quadraticCurveTo(cx,y-118,cx+56,y-30);ctx.lineTo(cx+56,y-24);ctx.lineTo(cx-56,y-24);ctx.fill();ctx.beginPath();ctx.moveTo(cx-56,y-30);ctx.quadraticCurveTo(cx,y-118,cx+56,y-30);ctx.stroke();
  ctx.lineWidth=.45;for(let k=1;k<9;k++){const t=k/9,px=(1-t)*(1-t)*(cx-56)+2*(1-t)*t*cx+t*t*(cx+56),py=(1-t)*(1-t)*(y-30)+2*(1-t)*t*(y-118)+t*t*(y-30);ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px,y-24);ctx.stroke()}ctx.lineWidth=1.6;
  ctx.fillStyle='#2a3352';ctx.fillRect(cx-57,y-30,3,30);ctx.fillRect(cx+54,y-30,3,30)}ctx.restore();
 ctx.fillStyle='#16224a';rr(110,y-56,100,11,1.5);ctx.fill();ctx.fillStyle='#fff';ctx.font='600 5.2px "Fredoka","Kuaile",sans-serif';ctx.textBaseline='middle';ctx.fillText('Manchester Piccadilly',115,y-50.4);bee(203,y-50.5,.9)}
// Castlefield viaduct arches (background band)
function drawViaduct(x,y,w){ctx.fillStyle='#2a1e30';ctx.fillRect(x,y-34,w,8);for(let i=0;i<w/30;i++){const ax=x+i*30;ctx.fillStyle='#2a1e30';ctx.fillRect(ax,y-26,6,26);ctx.fillStyle='#4a3a5a';ctx.beginPath();ctx.arc(ax+18,y-12,12,Math.PI,0);ctx.lineTo(ax+30,y);ctx.lineTo(ax+6,y);ctx.fill()}ctx.fillStyle='#3a3a52';ctx.fillRect(x,y-36,w,2)}
