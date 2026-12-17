// ===== platformer engine =====
const GRAV=980,JUMP=315,JUMP2=285,RUN=118,DASH=270,MAXF=390;
function mkLevel(w,h){const l={w,h,t:new Array(w*h).fill('.'),crumb:{},dec:[],gateOpen:false,gateY:0,
 get(x,y){if(x<0)return'#';if(x>=this.w)return'#';if(y<0||y>=this.h)return'.';return this.t[y*this.w+x]},
 set(x,y,c){if(x>=0&&x<this.w&&y>=0&&y<this.h)this.t[y*this.w+x]=c},
 fill(x0,y0,x1,y1,c){for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)this.set(x,y,c)}};return l}
function isSolid(l,tx,ty){const c=l.get(tx,ty);if(SOLID.has(c))return true;if(c==='C'){const k=l.crumb[tx+','+ty];return!(k&&k.gone)}if(c==='G')return!l.gateOpen;return false}
function moveBody(b,l,dt){
 b.x+=b.vx*dt;let x0=Math.floor(b.x/TS),x1=Math.floor((b.x+b.w-.01)/TS),y0=Math.floor(b.y/TS),y1=Math.floor((b.y+b.h-.01)/TS);b.wall=0;
 if(b.vx>0){for(let ty=y0;ty<=y1;ty++)if(isSolid(l,x1,ty)){b.x=x1*TS-b.w;b.vx=0;b.wall=1;break}}
 else if(b.vx<0){for(let ty=y0;ty<=y1;ty++)if(isSolid(l,x0,ty)){b.x=(x0+1)*TS;b.vx=0;b.wall=-1;break}}
 const pb=b.y+b.h;b.y+=b.vy*dt;b.onGround=false;
 x0=Math.floor(b.x/TS);x1=Math.floor((b.x+b.w-.01)/TS);y0=Math.floor(b.y/TS);y1=Math.floor((b.y+b.h-.01)/TS);
 if(b.vy>0){for(let tx=x0;tx<=x1;tx++){if(isSolid(l,tx,y1)||(l.get(tx,y1)==='P'&&pb<=y1*TS+.5)){b.y=y1*TS-b.h;b.vy=0;b.onGround=true;b.gx=tx;b.gy=y1;break}}}
 else if(b.vy<0){for(let tx=x0;tx<=x1;tx++)if(isSolid(l,tx,y0)){b.y=(y0+1)*TS;b.vy=0;break}}
}
function newP(x,y){return{x,y,w:8,h:13,vx:0,vy:0,face:1,onGround:false,coy:0,buf:0,jumps:0,canDash:true,dashT:0,dashCd:0,inv:0,shootCd:0,t:0,hp:5,max:5,safe:{x,y},st:'idle'}}
function updPlayer(p,dt,S){
 const ctl=S.control&&!S.locked;
 const L=ctl&&held('left'),R=ctl&&held('right'),dir=(R?1:0)-(L?1:0);
 if(dir)p.face=dir;
 p.coy-=dt;p.buf-=dt;p.dashCd-=dt;p.inv-=dt;p.shootCd-=dt;
 if(ctl&&(hit('jump')||hit('up')))p.buf=.13;
 if(p.dashT>0){p.dashT-=dt;p.vx=p.face*DASH;p.vy=0;if(Math.random()<.9)fx(p.x+4,p.y+rand(2,12),{c:'#a9d2ff',life:.25,vx:-p.face*20})}
 else{const tgt=dir*RUN,k=p.onGround?16:8;p.vx+=(tgt-p.vx)*Math.min(1,dt*k);
  const jh=ctl&&(held('jump')||held('up'));p.vy+=GRAV*dt*(!jh&&p.vy<0?2.3:1);p.vy=Math.min(p.vy,MAXF)}
 if(p.buf>0){
  if(p.onGround||p.coy>0){p.vy=-JUMP;p.jumps=1;p.buf=0;p.coy=0;p.onGround=false;AU.sfx('jump');burst(p.x+4,p.y+13,4,'#e8f0ff',25,{g:0})}
  else if(S.can.dbl&&p.jumps<2){p.vy=-JUMP2;p.jumps=2;p.buf=0;AU.sfx('jump2');for(let i=0;i<8;i++){const a=i/8*6.283;fx(p.x+4,p.y+12,{vx:Math.cos(a)*40,vy:Math.sin(a)*12,c:'#bfe3ff',life:.3})}}
 }
 if(ctl&&S.can.dash&&hit('dash')&&p.canDash&&p.dashCd<=0){p.dashT=.17;p.canDash=false;p.dashCd=.35;AU.sfx('dash');cam.shake=Math.max(cam.shake,1.5)}
 const wasG=p.onGround,vyb=p.vy;moveBody(p,S.lvl,dt);
 if(p.onGround){p.coy=.1;p.jumps=0;p.canDash=true;const g=S.lvl.get(p.gx,p.gy);if(g!=='C'&&g!=='G'){const ex=isSolid(S.lvl,Math.floor(p.x/TS),p.gy)||S.lvl.get(Math.floor(p.x/TS),p.gy)==='P',ey=isSolid(S.lvl,Math.floor((p.x+p.w)/TS),p.gy)||S.lvl.get(Math.floor((p.x+p.w)/TS),p.gy)==='P';if(ex&&ey)p.safe={x:p.x,y:p.y}}
  if(!wasG&&vyb>200){AU.sfx('land');burst(p.x+4,p.y+13,5,'#e8f0ff',30,{g:0})}}
 p.t+=dt;p.st=!p.onGround?(p.vy<0?'jump':'fall'):Math.abs(p.vx)>12?'run':'idle';
 // crumble
 if(p.onGround){for(let tx=Math.floor(p.x/TS);tx<=Math.floor((p.x+p.w-.01)/TS);tx++){if(S.lvl.get(tx,p.gy)==='C'){const k=tx+','+p.gy;if(!S.lvl.crumb[k]){S.lvl.crumb[k]={t:.42,gone:false,rs:0};AU.sfx('crumble',.5)}}}}
}
function updCrumb(l,dt,bodies){for(const k in l.crumb){const c=l.crumb[k];if(!c.gone){c.t-=dt;if(c.t<=0){c.gone=true;c.rs=4.5;const[tx,ty]=k.split(',').map(Number);burst(tx*TS+8,ty*TS+6,10,['#5a2e3c','#eef4ff','#45222e'],50,{g:200})}}else{c.rs-=dt;if(c.rs<=0){const[tx,ty]=k.split(',').map(Number);const blocked=bodies.some(b=>b.x<tx*TS+16&&b.x+b.w>tx*TS&&b.y<ty*TS+16&&b.y+b.h>ty*TS);if(!blocked)delete l.crumb[k]}}}}

// companion following the player's trail
function newComp(x,y){return{x,y,w:8,h:13,face:1,i:0,t:0,mode:'follow',moving:false,g:true,st:'idle'}}
function trailPush(S){const p=S.p,T=S.trail,l=T[T.length-1];if(!l||Math.abs(l.x-p.x)+Math.abs(l.y-p.y)>2)T.push({x:p.x,y:p.y,g:p.onGround})}
function followTrail(c,T,dt,gap=22){
 let d=0,i=T.length-1;while(i>0&&d<gap){d+=Math.abs(T[i].x-T[i-1].x)+Math.abs(T[i].y-T[i-1].y);i--}
 const lag=Math.max(0,i-c.i);let budget=(140+lag*5)*dt;c.moving=false;
 while(c.i<=i&&budget>0&&T[c.i]){const q=T[c.i],dx=q.x-c.x,dy=q.y-c.y,L=Math.hypot(dx,dy);if(Math.abs(dx)>.3)c.face=Math.sign(dx);if(L<=budget){c.x=q.x;c.y=q.y;c.g=q.g;budget-=L;c.i++;c.moving=true}else{c.x+=dx/L*budget;c.y+=dy/L*budget;budget=0;c.moving=true}}
 if(c.i>120){T.splice(0,c.i-2);c.i=2}
}
function compTeleport(S,dx=-18){const p=S.p,c=S.c;c.x=p.x+dx;c.y=p.y;c.i=0;S.trail.length=0;S.trail.push({x:c.x,y:c.y,g:true},{x:p.x,y:p.y,g:true});c.mode='follow'}

// generic platform scene
function Plat(cfg){
 const S={type:'plat',lvl:cfg.lvl,p:newP(cfg.start.x,cfg.start.y),c:null,trail:[],can:cfg.can||{},control:true,locked:false,cp:{x:cfg.start.x,y:cfg.start.y},trig:cfg.trig||[],helpCool:0,idleT:0,snowmen:[],ents:[],t:0,cfg,dead:false};
 if(cfg.comp){S.c=newComp(cfg.start.x-18,cfg.start.y);compTeleport(S)}
 S.die=async function(why){if(S.dead)return;S.dead=true;S.control=false;AU.sfx('hurt');cam.shake=4;const tok=sceneTok;await fade(1,.35);if(!alive(tok))return;
  const p=S.p;p.x=S.cp.x;p.y=S.cp.y;p.vx=p.vy=0;p.dashT=0;p.hp=p.max;p.inv=1;if(S.c)compTeleport(S);cfg.onRespawn&&cfg.onRespawn(S);cam.x=clamp(p.x-W/2,0,S.lvl.w*TS-W);
  await fade(0,.35);if(!alive(tok))return;S.dead=false;S.control=true;if(S.c&&cfg.failBark!==false)bark(failLine());else G.fails++};
 S.update=function(dt){
  S.t+=dt;const p=S.p,l=S.lvl;
  cfg.pre&&cfg.pre(S,dt);
  if(!S.dead)updPlayer(p,dt,S);
  updCrumb(l,dt,[p]);
  if(S.c){trailPush(S);const c=S.c;c.t+=dt;
   if(c.mode==='follow'){followTrail(c,S.trail,dt);c.st=!c.g?'jump':c.moving?'run':'idle';if(!c.moving&&Math.abs(c.x-p.x)>2)c.face=Math.sign(p.x-c.x)}
   else if(c.mode==='script'&&c.fn)c.fn(c,dt);
   // idle snowman
   const idle=S.control&&p.onGround&&!['left','right','jump','up','dash','shoot'].some(held)&&Math.abs(p.vx)<5;
   S.idleT=idle?S.idleT+dt:0;
   if(cfg.snow!==false&&c.mode==='follow'&&S.idleT>3.2&&!c.moving&&c.g&&S.snowmen.length<3&&!S.building){
    const sx=c.x+4-c.face*10,ty=Math.floor((c.y+c.h+2)/TS);if(isSolid(l,Math.floor(sx/TS),ty)){S.building={x:sx,y:ty*TS,p:0};S.snowmen.push(S.building);c.face=sx>c.x+4?1:-1}}
   if(S.building){if(idle&&c.mode==='follow'&&!c.moving){S.building.p=Math.min(1,S.building.p+dt/3.2);c.st='build';if(Math.random()<.2)fx(S.building.x+rand(-3,3),S.building.y-rand(0,8),{c:'#fff',vy:-15,life:.3});
     if(S.building.p>=1){const first=!G.snowman;S.building=null;if(first){G.snowman=true;save();bark('看。雪人 v2.0——我给它装了激光雷达。');addMem('snowman')}else bark(pick(['又一个。它们可以组队了。','这个是你，那个是我。','发呆的时候，手总得找点事做。']))}}
    else S.building=null}
  }
  // entities
  cfg.ents&&cfg.ents(S,dt);
  // triggers
  for(const t of S.trig){if(!t.done&&p.x>=t.x*TS&&(!t.cond||t.cond(S))){t.done=true;t.fn(S)}}
  // checkpoints
  for(const d of l.dec)if(d.cp&&!d.on&&p.x>d.x*TS-4){d.on=true;S.cp={x:d.x*TS+2,y:d.y*TS-13};cfg.onCp&&cfg.onCp(S,d)}
  // falling
  if(!S.dead&&p.y>l.h*TS+8){
   if(S.c&&cfg.help!==false&&S.helpCool<=0&&Math.abs(S.c.x-p.x)<150&&(!cfg.canHelp||cfg.canHelp(S))){
    S.helpCool=9;p.x=p.safe.x;p.y=p.safe.y-1;p.vx=p.vy=0;p.dashT=0;p.inv=.6;compTeleport(S,-14);S.c.reach=.7;AU.sfx('push');burst(p.x+4,p.y+6,10,'#fff3c4',50,{g:0});
    bark(pick(['抓住你了！','手给我——好，上来了。','差一点点。下次跳早一点？','嘿，我在这儿呢。']));G.fails++;save()}
   else S.die('fall')}
  S.helpCool-=dt;if(S.c&&S.c.reach>0)S.c.reach-=dt;
  // camera
  const tx=clamp(p.x+4-W/2+p.face*28,0,l.w*TS-W),ty=clamp(p.y-H/2+8,0,l.h*TS-H);cam.x=lerp(cam.x,tx,Math.min(1,dt*5));cam.y=lerp(cam.y,ty,Math.min(1,dt*4));
  cfg.post&&cfg.post(S,dt);
 };
 S.draw=function(){
  const l=S.lvl,ox=Math.round(cam.x),oy=Math.round(cam.y);
  cfg.bg(S,ox,oy);
  for(const d of l.dec)if(d.back!==false&&d.x*TS-ox>-120&&d.x*TS-ox<W+120)drawDec(d,d.x*TS-ox,d.y*TS-oy,S);
  const x0=Math.floor(ox/TS),x1=x0+W/TS+1,y0=Math.floor(oy/TS),y1=y0+H/TS+1;
  for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){const c=l.get(tx,ty);if(c!=='.')drawTile(c,tx,ty,tx*TS-ox,ty*TS-oy,l)}
  for(const s of S.snowmen)drawSnowman(s.x-ox,s.y-oy,s.p);
  cfg.drawEnts&&cfg.drawEnts(S,ox,oy);
  if(S.c){const c=S.c;drawChar('yao',c.x+4-ox,c.y+13-oy,{face:c.face,st:c.st,t:c.t,reach:c.reach>0})}
  const p=S.p;if(!(p.inv>0&&Math.floor(p.inv*20)%2))drawChar('me',p.x+4-ox,p.y+13-oy,{face:p.face,st:p.st,t:p.t});
  for(const d of l.dec)if(d.back===false&&d.x*TS-ox>-60&&d.x*TS-ox<W+60)drawDec(d,d.x*TS-ox,d.y*TS-oy,S);
  drawFx(ox,oy);
  cfg.fg&&cfg.fg(S,ox,oy);
 };
 return S;
}
function drawSnowman(x,y,p){if(p<=0)return;x|=0;y|=0;const a=p>.33,b=p>.66,c=p>=1;
 fr(x-4,y-6,9,6,'#f1f6ff');fr(x-3,y-7,7,1,'#f1f6ff');fr(x-4,y-2,9,2,'#c9d7ee');
 if(a){fr(x-3,y-11,7,5,'#f6faff');fr(x-2,y-12,5,1,'#f6faff')}
 if(b){fr(x-2,y-15,5,4,'#fbfdff');fr(x-1,y-14,1,1,'#222');fr(x+1,y-14,1,1,'#222');fr(x,y-13,2,1,'#ff8a3c')}
 if(c){fr(x-3,y-11,7,1,'#e0463c');fr(x+2,y-11,1,3,'#e0463c');fr(x-2,y-17,5,2,'#2b2340');fr(x-3,y-15,7,1,'#2b2340')}}
// decorations
function drawDec(d,x,y,S){
 switch(d.k){
 case'lamp':{fr(x+7,y-30,2,30,'#2a2f45');fr(x+5,y-34,6,5,'#3b4260');const on=!d.cp||d.on;fr(x+6,y-33,4,3,on?'#ffd47a':'#556');if(on){glow(x+8,y-31,26,'#ffc86a',.55);glow(x+8,y+0,30,'#ffb64d',.12)}break}
 case'bench':fr(x,y-6,22,2,'#6d4c36');fr(x,y-11,22,2,'#5a3d2b');fr(x+2,y-4,2,4,'#3a2a20');fr(x+18,y-4,2,4,'#3a2a20');fr(x,y-12,22,1,'#eef4ff');break;
 case'board':fr(x+2,y-22,2,22,'#4a3626');fr(x+20,y-22,2,22,'#4a3626');fr(x,y-26,24,14,'#5c4430');fr(x+2,y-24,20,10,'#e9dcc0');fr(x+4,y-22,10,1,'#8a7a60');fr(x+4,y-20,14,1,'#8a7a60');fr(x+4,y-18,12,1,'#8a7a60');fr(x+14,y-23,6,4,'#d0463c');fr(x,y-27,24,2,'#eef4ff');
  if(S&&Math.abs(S.p.x-(x+cam.x))<24&&!d.read)glow(x+12,y-30,10,'#ffd47a',.5+Math.sin(realT*5)*.3);break;
 case'house':{const w=d.w*TS,h=d.h*TS;fr(x,y-h,w,h,'#1f2542');fr(x,y-h,w,2,'#2a3054');for(let i=0;i<d.w;i++)if(hash(d.x+i,9)>.35){fr(x+i*TS+4,y-h+10,8,10,'#3a2a1c');fr(x+i*TS+5,y-h+11,6,8,'#ffcd6a');fr(x+i*TS+8,y-h+11,1,8,'#c9903c');glow(x+i*TS+8,y-h+15,14,'#ffc86a',.3)}
  ctx.fillStyle='#3a2232';ctx.beginPath();ctx.moveTo(x-6,y-h);ctx.lineTo(x+w/2,y-h-22);ctx.lineTo(x+w+6,y-h);ctx.fill();ctx.fillStyle='#e6eefc';ctx.beginPath();ctx.moveTo(x-6,y-h);ctx.lineTo(x+w/2,y-h-22);ctx.lineTo(x+w+6,y-h);ctx.lineTo(x+w+2,y-h+2);ctx.lineTo(x+w/2,y-h-17);ctx.lineTo(x-2,y-h+2);ctx.fill();
  if(d.door){fr(x+w/2-6,y-18,12,18,'#4a2f22');fr(x+w/2-5,y-17,10,17,'#5c3a28');fr(x+w/2+2,y-9,1,1,'#ffcf70')}break}
 case'canopy':fr(x,y-52,d.w*TS,5,'#2c3456');fr(x,y-54,d.w*TS,2,'#eef4ff');for(let i=0;i<=d.w;i+=4)fr(x+i*TS+6,y-47,3,47,'#262d48');for(let i=1;i<d.w;i+=4)glow(x+i*TS+8,y-44,20,'#ffd47a',.5),fr(x+i*TS+6,y-47,4,2,'#ffe2a0');break;
 case'sign':fr(x,y-40,44,12,'#1d3a6a');fr(x+1,y-39,42,10,'#24477e');fr(x+5,y-36,34,1,'#e6eefc');fr(x+5,y-33,24,1,'#9fb4d8');fr(x+20,y-28,2,8,'#2a2f45');break;
 case'clock':fr(x+3,y-62,2,10,'#2a2f45');ctx.fillStyle='#f2ecd8';ctx.beginPath();ctx.arc(x+4,y-68,7,0,7);ctx.fill();fr(x+4,y-73,1,5,'#222');fr(x+4,y-68,4,1,'#222');glow(x+4,y-68,16,'#fff3c4',.3);break;
 case'train':drawTrain(x+(d.off||0),y);break;
 case'crates':break;
 case'stall':drawStall(x,y,d.s);break;
 case'tree':{const h=d.h||60;fr(x+6,y-h*.3,4,h*.3,'#20160f');for(let i=0;i<h*.85;i++){const w=Math.max(1,(i*.36)|0);fr(x+8-w,y-h+i,w*2,1,i%7===3?'#3a557e':'#0f1e36')}break}
 case'lantern':{fr(x+7,y-20,2,20,'#20283c');const on=d.on;fr(x+4,y-26,8,7,'#2a3350');fr(x+5,y-25,6,5,on?'#ffd47a':'#3a4466');if(on){glow(x+8,y-23,22,'#ffc86a',.7);glow(x+8,y-10,50,'#ffb04a',.15)}else glow(x+8,y-23,8,'#ffc86a',.25+Math.sin(realT*3+d.x)*.1);break}
 case'lever':fr(x+4,y-4,8,4,'#3f4862');const a=d.on?1:-1;fr(x+7+a*2,y-12,2,8,'#8a96b6');fr(x+6+a*4,y-14,4,3,'#d0463c');break;
 case'bellpk':if(!d.taken){const by=y-10+Math.sin(realT*3)*2;glow(x+8,by,18,'#ffd47a',.6);ctx.fillStyle='#e8b850';ctx.beginPath();ctx.moveTo(x+4,by+4);ctx.quadraticCurveTo(x+4,by-5,x+8,by-5);ctx.quadraticCurveTo(x+12,by-5,x+12,by+4);ctx.fill();fr(x+3,by+4,10,2,'#c9903c');fr(x+7,by+6,2,2,'#7a5420');fr(x+7,by-7,2,2,'#c9903c')}break;
 case'glove':if(!d.taken){const gy=y-3+Math.sin(realT*2)*1;glow(x+8,gy,12,'#62d6c6',.5);fr(x+4,gy-4,7,5,'#33b3a3');fr(x+10,gy-3,2,3,'#33b3a3');fr(x+4,gy,7,2,'#efe7d8')}break;
 case'tower':{fr(x,y-140,48,140,'#1c2448');for(let i=0;i<7;i++)fr(x,y-140+i*20,48,1,'#262f58');ctx.fillStyle='#2a2140';ctx.beginPath();ctx.moveTo(x-6,y-140);ctx.lineTo(x+24,y-180);ctx.lineTo(x+54,y-140);ctx.fill();ctx.fillStyle='#f2ecd8';ctx.beginPath();ctx.arc(x+24,y-110,12,0,7);ctx.fill();glow(x+24,y-110,30,'#fff3c4',.35);fr(x+24,y-118,1,8,'#222');fr(x+24,y-110,6,1,'#222');break}
 }
}
function drawTrain(x,y){
 for(let car=0;car<3;car++){const cx=x+car*102;fr(cx,y-36,98,30,'#203a6e');fr(cx,y-38,98,3,'#2f4f8e');fr(cx,y-39,98,1,'#eef4ff');fr(cx,y-14,98,3,'#d0463c');
  for(let i=0;i<5;i++){fr(cx+6+i*18,y-31,12,10,'#ffe4a0');glow(cx+12+i*18,y-26,14,'#ffd47a',.35)}
  fr(cx+8,y-8,10,6,'#141a2a');fr(cx+80,y-8,10,6,'#141a2a')}
 fr(x+300,y-36,10,30,'#203a6e');glow(x+308,y-20,20,'#fff6d0',.6)}
