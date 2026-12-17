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
 else{const tgt=dir*RUN*(S.rage>0?1.35:1),k=p.onGround?16:8;p.vx+=(tgt-p.vx)*Math.min(1,dt*k);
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
  if(!S.dead&&!S.catching)updPlayer(p,dt,S);else if(S.catching){p.vy=0;p.vx=0}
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
  // chili rage
  if(S.rage>0){S.rage-=dt;if(Math.random()<.5)fx(p.x+4+rand(-3,3),p.y+rand(2,12),{c:pick(['#ff7a3a','#ffb04a','#ffd47a']),vy:-30,life:.35,g:-20});if(S.rage<=0)pop(p.x+4-cam.x,p.y-cam.y-8,'辣劲过去了','#ffb08a')}
  for(const d of l.dec)if(d.k==='chili'&&!d.taken&&Math.abs(p.x+4-(d.x*TS+8))<12&&Math.abs(p.y+6-(d.y*TS-5))<16){d.taken=true;S.rage=8;AU.sfx('pickup');cam.shake=2;pop(p.x+4-cam.x,p.y-cam.y-10,'辣椒狂暴！','#ff8a4a');burst(p.x+4,p.y+6,16,['#ff7a3a','#ffd47a'],60,{g:-10});if(cfg.onChili)cfg.onChili(S)}
  // checkpoints
  for(const d of l.dec)if(d.cp&&!d.on&&p.x>d.x*TS-4){d.on=true;S.cp={x:d.x*TS+2,y:d.y*TS-13};cfg.onCp&&cfg.onCp(S,d)}
  // about to fall into a gap: Dream reaches out, you have to grab her hand in time
  if(!S.dead&&!S.catching&&S.c&&cfg.help!==false&&S.helpCool<=0&&p.vy>60&&p.y>p.safe.y+30&&Math.abs(S.c.x-p.x)<160&&(!cfg.canHelp||cfg.canHelp(S))){
   let ground=false;const tx=Math.floor((p.x+4)/TS);for(let ty=Math.floor((p.y+p.h)/TS);ty<l.h;ty++)if(isSolid(l,tx,ty)||l.get(tx,ty)==='P'){ground=true;break}
   if(!ground){S.catching=true;S.helpCool=9;const wasCtl=S.control;S.control=false;compTeleport(S,0);S.c.x=p.safe.x;S.c.y=p.safe.y;S.c.reach=2.5;AU.sfx('push');bark(failLine());
    qte({mode:'timing',key:pick(['up','left','right']),time:1.3,title:'抓住 Dream 的手！'}).then(ok=>{S.catching=false;S.control=wasCtl;if(!alive)return;if(ok){p.x=p.safe.x;p.y=p.safe.y-1;p.vx=p.vy=0;p.dashT=0;p.inv=.6;compTeleport(S,-14);burst(p.x+4,p.y+6,12,'#fff3c4',50,{g:0});bark(pick(['抓住你了！','手给我——好，上来了。','反应还挺快嘛。']))}else{p.vy=120;bark('啊——没抓住！')}})}}
  // falling
  if(!S.dead&&p.y>l.h*TS+8){
   S.die('fall')}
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
  const p=S.p;if(S.rage>0)glow(p.x+4-ox,p.y+6-oy,18,'#ff8a3a',.5);if(!(p.inv>0&&Math.floor(p.inv*20)%2))drawChar('me',p.x+4-ox,p.y+13-oy,{face:p.face,st:p.st,t:p.t});
  for(const d of l.dec)if(d.back===false&&d.x*TS-ox>-60&&d.x*TS-ox<W+60)drawDec(d,d.x*TS-ox,d.y*TS-oy,S);
  drawFx(ox,oy);
  cfg.fg&&cfg.fg(S,ox,oy);
 };
 return S;
}
function drawSnowman(x,y,p){if(p<=0)return;const a=p>.33,b=p>.66,c=p>=1;
 ell(x,y+.2,5,1.2,'rgba(0,0,20,.25)');const sg=(cx,cy,r)=>{ctx.fillStyle=lg(cx-r,cy-r,cx+r,cy+r,['#ffffff','#dfe8f6','#b9c8e2']);ctx.beginPath();ctx.arc(cx,cy,r,0,6.283);ctx.fill()};
 sg(x,y-3.6,4.2*Math.min(1,p*3));if(a)sg(x,y-9.2,3.1);if(b){sg(x,y-13.6,2.4);ell(x+.9,y-14.1,.3,.35,'#222');ell(x-.4,y-14.1,.3,.35,'#222');ctx.fillStyle='#ff8a3c';ctx.beginPath();ctx.moveTo(x+.2,y-13.4);ctx.lineTo(x+3,y-13);ctx.lineTo(x+.2,y-12.8);ctx.fill()}
 if(c){ctx.fillStyle='#d8423a';rr(x-3,y-11.6,6,1.4,.7);ctx.fill();line(x+1.6,y-11,x+2.6,y-8.4,1,'#d8423a');ctx.fillStyle='#2a2236';rr(x-2.4,y-17.2,4.8,1.2,.4);ctx.fill();rr(x-1.6,y-19.6,3.2,2.6,.4);ctx.fill();line(x-3,y-9,x-6,y-11,.5,'#5a3d2b');line(x+3,y-9,x+6,y-11.4,.5,'#5a3d2b');line(x-.6,y-19.6,x-1.6,y-22,.4,'#5a3d2b');line(x+.6,y-19.6,x+1.6,y-22,.4,'#5a3d2b');ell(x-1.6,y-22.2,.5,.5,'#ff6b6b');ell(x+1.6,y-22.2,.5,.5,'#ff6b6b')}}
function lampHead(x,y,on){ctx.fillStyle='#262c44';ctx.beginPath();ctx.moveTo(x-3,y);ctx.lineTo(x+3,y);ctx.lineTo(x+2,y-6);ctx.lineTo(x-2,y-6);ctx.fill();ctx.fillStyle=on?lg(0,y-5.5,0,y,['#fff4cc','#ffc060']):'#3a4466';ctx.fillRect(x-1.6,y-5.4,3.2,5);ctx.fillStyle='#262c44';ctx.beginPath();ctx.moveTo(x-3.4,y-6);ctx.lineTo(x,y-8.6);ctx.lineTo(x+3.4,y-6);ctx.fill();ctx.fillStyle='#eef4ff';ctx.beginPath();ctx.moveTo(x-3.2,y-6.2);ctx.quadraticCurveTo(x,y-9,x+3.2,y-6.2);ctx.fill()}
function drawDec(d,x,y,S){
 switch(d.k){
 case'lamp':{const on=!d.cp||d.on;ctx.fillStyle=lg(x+6,0,x+10,0,['#1c2236','#3a4462','#1c2236']);ctx.fillRect(x+7,y-30,2,30);rr(x+5.6,y-3,4.8,3,1);ctx.fill();line(x+8,y-29,x+11,y-31,.6,'#2a3048');lampHead(x+8,y-30,on);if(on){glow(x+8,y-33,30,'#ffc86a',.55);glow(x+8,y-2,26,'#ffb04a',.14);ctx.fillStyle='rgba(255,200,120,.06)';ctx.beginPath();ctx.moveTo(x+6,y-30);ctx.lineTo(x-10,y);ctx.lineTo(x+26,y);ctx.lineTo(x+10,y-30);ctx.fill()}break}
 case'bench':{ctx.fillStyle='#2a2a38';ctx.fillRect(x+2,y-6,1.4,6);ctx.fillRect(x+18.6,y-6,1.4,6);for(let i=0;i<3;i++){ctx.fillStyle=lg(0,y-12+i*2.4,0,y-10.4+i*2.4,['#8a6446','#5a3c28']);rr(x,y-12+i*2.6,22,1.8,.6);ctx.fill()}ctx.fillStyle=lg(0,y-7,0,y-5,['#8a6446','#5a3c28']);rr(x-.5,y-6.6,23,2,.6);ctx.fill();ctx.fillStyle='#eef4ff';rr(x,y-13,22,1.2,.6);ctx.fill();rr(x-.5,y-7.4,23,1,.5);ctx.fill();break}
 case'board':{ctx.fillStyle='#3e2c20';ctx.fillRect(x+2,y-22,2,22);ctx.fillRect(x+20,y-22,2,22);ctx.fillStyle=lg(0,y-27,0,y-12,['#6a4c34','#4a3424']);rr(x,y-27,24,14,1.5);ctx.fill();ctx.fillStyle='#ece0c4';ctx.fillRect(x+2,y-25,9,10);ctx.fillStyle='#f6ecd6';ctx.fillRect(x+12,y-24,10,8);ctx.fillStyle='rgba(90,70,50,.5)';for(let i=0;i<4;i++)ctx.fillRect(x+3,y-23+i*2,6+(i%2),.5);ctx.fillStyle='#d0463c';ctx.fillRect(x+13,y-23,4,2.4);ctx.fillStyle='#eef4ff';rr(x-.6,y-28.4,25.2,2,1);ctx.fill();
  if(S&&Math.abs(S.p.x-(x+cam.x))<24&&!d.read)glow(x+12,y-30,12,'#ffd47a',.45+Math.sin(realT*5)*.25);break}
 case'house':{const w=d.w*TS,h=d.h*TS;ctx.fillStyle=lg(0,y-h,0,y,['#4a2c3c','#2e1a28']);ctx.fillRect(x,y-h,w,h);ctx.fillStyle='rgba(0,0,0,.18)';for(let r=0;r<h/4;r++)ctx.fillRect(x,y-h+r*4+3.6,w,.4);
  for(let i=0;i<d.w;i++)if(hash(d.x+i,9)>.35){const wx=x+i*TS+4,wy=y-h+9;ctx.fillStyle='#1e1218';rr(wx-.8,wy-.8,9.6,11.6,1);ctx.fill();ctx.fillStyle=lg(0,wy,0,wy+10,['#ffe6a8','#ffb058']);ctx.fillRect(wx,wy,8,10);ctx.fillStyle='rgba(110,55,30,.55)';ctx.fillRect(wx+3.7,wy,.6,10);ctx.fillRect(wx,wy+4.6,8,.6);ctx.fillStyle='#eef4ff';rr(wx-1,wy+10,10,1.2,.6);ctx.fill();glow(wx+4,wy+5,16,'#ffc070',.3)}
  ctx.fillStyle='#2a1a26';ctx.beginPath();ctx.moveTo(x-6,y-h);ctx.lineTo(x+w/2,y-h-22);ctx.lineTo(x+w+6,y-h);ctx.fill();
  ctx.fillStyle='#3a2434';ctx.fillRect(x+w*.72,y-h-20,5,12);ctx.fillStyle=lg(0,y-h-24,0,y-h,['#ffffff','#d6e2f4']);ctx.beginPath();ctx.moveTo(x-6,y-h);ctx.lineTo(x+w/2,y-h-22.5);ctx.lineTo(x+w+6,y-h);ctx.quadraticCurveTo(x+w+3,y-h+2.4,x+w,y-h+1.2);ctx.lineTo(x+w/2,y-h-17);ctx.lineTo(x,y-h+1.2);ctx.quadraticCurveTo(x-3,y-h+2.4,x-6,y-h);ctx.fill();ctx.fillRect(x+w*.72-.5,y-h-21.4,6,1.6);
  if(d.door){const dx=x+w/2-6;ctx.fillStyle='#3a1e1a';rr(dx,y-18,12,18,[5,5,0,0]);ctx.fill();ctx.fillStyle='#6a2c26';rr(dx+1,y-17,10,17,[4.5,4.5,0,0]);ctx.fill();ctx.fillStyle='#ffd88a';ctx.beginPath();ctx.arc(dx+6,y-13,3.2,Math.PI,0);ctx.fill();ell(dx+9,y-8,.5,.5,'#e8b850');ctx.fillStyle='#2a6a3a';ctx.beginPath();ctx.arc(dx+6,y-9,2.4,0,6.283);ctx.fill();ell(dx+6,y-9,1.1,1.1,'#6a2c26')}break}
 case'canopy':{const w=d.w*TS;for(let i=0;i<=d.w;i+=4){ctx.fillStyle=lg(x+i*TS+5,0,x+i*TS+9,0,['#1c2236','#3a4462','#1c2236']);ctx.fillRect(x+i*TS+6,y-48,3,48);ctx.strokeStyle='#2a3250';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(x+i*TS-2,y-47);ctx.quadraticCurveTo(x+i*TS+7.5,y-44,x+i*TS+17,y-47);ctx.stroke()}
  ctx.fillStyle=lg(0,y-54,0,y-47,['#38406a','#232a48']);ctx.fillRect(x,y-53,w,6);ctx.fillStyle=lg(0,y-57,0,y-52,['#ffffff','#d0dcf0']);rr(x-2,y-56,w+4,3.6,1.8);ctx.fill();for(let i=1;i<d.w;i+=4){lampHead(x+i*TS+8,y-41,true);line(x+i*TS+8,y-47,x+i*TS+8,y-47+-.1,.4,'#222');glow(x+i*TS+8,y-44,24,'#ffd47a',.5)}break}
 case'sign':{ctx.fillStyle='#262c44';ctx.fillRect(x+20,y-28,2,28);ctx.fillStyle=lg(0,y-41,0,y-29,['#28508e','#1b3a6c']);rr(x,y-41,44,12,1.6);ctx.fill();ctx.fillStyle='#e8eef8';ctx.fillRect(x+5,y-37,26,1.4);ctx.fillStyle='#9fb4d8';ctx.fillRect(x+5,y-34,18,1);ctx.fillStyle='#ffcc4a';ctx.beginPath();ctx.arc(x+37,y-35,2.4,0,6.283);ctx.fill();break}
 case'clock':{ctx.fillStyle='#262c44';ctx.fillRect(x+3,y-62,2,10);glow(x+4,y-68,18,'#fff3c4',.35);ctx.fillStyle='#2a3048';ctx.beginPath();ctx.arc(x+4,y-68,7.6,0,6.283);ctx.fill();ctx.fillStyle=lg(0,y-75,0,y-61,['#fffaf0','#e8e0cc']);ctx.beginPath();ctx.arc(x+4,y-68,6.8,0,6.283);ctx.fill();ctx.fillStyle='#3a3a4a';for(let i=0;i<12;i++){const a=i/12*6.283;ctx.fillRect(x+4+Math.cos(a)*5.6-.3,y-68+Math.sin(a)*5.6-.3,.6,.6)}line(x+4,y-68,x+4,y-72.6,.6,'#222');line(x+4,y-68,x+7.4,y-68.4,.6,'#222');break}
 case'train':drawTrain(x+(d.off||0),y);break;
 case'crates':break;
 case'oxroad':drawOxRoad(x,y,d.w);break;
 case'bin':ctx.fillStyle=lg(x+3,0,x+11,0,['#1a1a22','#3a3a48','#1a1a22']);rr(x+3,y-11,8,11,1.2);ctx.fill();ctx.fillStyle='#2a2a34';rr(x+2.4,y-12.4,9.2,2,1);ctx.fill();ctx.fillStyle='#eef4ff';rr(x+2.4,y-13.4,9.2,1.4,.7);ctx.fill();bee(x+7,y-6,1.1);break;
 case'chili':if(!d.taken){const cy=y-6+Math.sin(realT*3)*1.5;glow(x+8,cy,14,'#ff7a3a',.5);ctx.fillStyle=lg(x+4,0,x+12,0,['#ff5a3a','#c82a1e']);ctx.beginPath();ctx.moveTo(x+5,cy-3);ctx.quadraticCurveTo(x+12,cy-4,x+12,cy+1);ctx.quadraticCurveTo(x+10,cy+4,x+7,cy+5);ctx.quadraticCurveTo(x+9,cy+1,x+5,cy-1);ctx.fill();line(x+5,cy-2,x+3.6,cy-4.2,.9,'#3a8a3a');ell(x+9,cy-2,1,.5,'rgba(255,255,255,.5)')}break;
 case'stall':drawStall(x,y,d.s);break;
 case'tree':{const h=d.h||60;if(!d.r)d.r=rng(d.x*13+7);const r=d.r;d.r=rng(d.x*13+7);snowPine(ctx,x+8,y,h,{r:d.r,dark:'#0f2a26',mid:'#18392f',snow:'#c8d6ee',shade:'#7f93b8'});break}
 case'xmastree':{const h=70;snowPine(ctx,x+8,y,h,{r:rng(408)});const L=[[0,-60],[-6,-48],[6,-44],[-10,-34],[9,-30],[-13,-20],[12,-16],[-4,-26],[3,-38]];L.forEach(([dx,dy],i)=>{const c=['#ff5a4a','#ffd47a','#7fd0ff','#ff9fbe'][i%4],on=(Math.floor(realT*3)+i)%3;ell(x+8+dx,y+dy,1.1,1.1,on?c:'#555');if(on)glow(x+8+dx,y+dy,6,c,.5)});ctx.fillStyle='#ffe08a';ctx.beginPath();for(let i=0;i<10;i++){const rr2=i%2?1.6:4,a2=i/10*6.283-1.57;ctx.lineTo(x+8+Math.cos(a2)*rr2,y-h+2+Math.sin(a2)*rr2)}ctx.fill();glow(x+8,y-h+2,16,'#ffd47a',.7);glow(x+8,y-30,50,'#ffb04a',.18);for(let i=0;i<4;i++){ctx.fillStyle=['#c8352e','#2a8f84','#e8b850','#6a4ac8'][i];rr(x-4+i*6,y-5,5,5,1);ctx.fill()}break}
 case'lantern':{const on=d.on;ctx.fillStyle='#1a2034';ctx.fillRect(x+7,y-20,2,20);rr(x+5,y-2,6,2,1);ctx.fill();lampHead(x+8,y-19,on);if(on){glow(x+8,y-22,26,'#ffc86a',.7);glow(x+8,y-8,56,'#ffb04a',.16)}else glow(x+8,y-22,9,'#ffc86a',.22+Math.sin(realT*3+d.x)*.1);break}
 case'lever':{ctx.fillStyle='#3a4460';rr(x+3,y-4,10,4,1.5);ctx.fill();const a=d.on?.5:-.5;line(x+8,y-3,x+8+Math.sin(a)*9,y-3-Math.cos(a)*9,1.4,'#9aa6c4');ell(x+8+Math.sin(a)*9,y-3-Math.cos(a)*9,1.8,1.8,'#d0463c');break}
 case'bellpk':if(!d.taken){const by=y-10+Math.sin(realT*3)*2;glow(x+8,by,20,'#ffd47a',.6);ctx.fillStyle=lg(x+3,0,x+13,0,['#a87830','#ffe08a','#c9903c']);ctx.beginPath();ctx.moveTo(x+3.5,by+4);ctx.quadraticCurveTo(x+4,by-5.5,x+8,by-5.5);ctx.quadraticCurveTo(x+12,by-5.5,x+12.5,by+4);ctx.closePath();ctx.fill();rr(x+2.6,by+3.4,10.8,1.8,.9);ctx.fill();ell(x+8,by+6,1.2,1.2,'#7a5420');ell(x+8,by-6.6,1.2,1,'#c9903c')}break;
 case'glove':if(!d.taken){const gy=y-3+Math.sin(realT*2);glow(x+8,gy,13,'#ff9a5a',.45);ctx.fillStyle=lg(0,gy-5,0,gy+2,['#ff7a5a','#c8402e']);rr(x+4,gy-4.5,7,6,2.2);ctx.fill();rr(x+10,gy-3,2.6,3.4,1.2);ctx.fill();ctx.fillStyle='#f1e8da';rr(x+3.6,gy+1,7.8,2.2,1);ctx.fill()}break;
 case'tower':{ctx.fillStyle=lg(x,0,x+48,0,['#18203e','#2a3560','#18203e']);ctx.fillRect(x,y-140,48,140);ctx.fillStyle='rgba(255,255,255,.04)';for(let i=0;i<7;i++)ctx.fillRect(x,y-140+i*20,48,.6);
  for(let i=0;i<3;i++){ctx.fillStyle='#ffcf78';rr(x+8+i*12,y-60,6,12,[3,3,0,0]);ctx.fill();glow(x+11+i*12,y-54,10,'#ffc070',.35)}
  ctx.fillStyle='#1e2446';ctx.beginPath();ctx.moveTo(x-6,y-140);ctx.lineTo(x+24,y-190);ctx.lineTo(x+54,y-140);ctx.fill();ctx.fillStyle='rgba(230,240,255,.8)';ctx.beginPath();ctx.moveTo(x-6,y-140);ctx.lineTo(x+24,y-190);ctx.lineTo(x+20,y-180);ctx.lineTo(x-2,y-142);ctx.fill();
  glow(x+24,y-110,34,'#fff3c4',.4);ctx.fillStyle=lg(0,y-123,0,y-97,['#fffaf0','#e6dcc4']);ctx.beginPath();ctx.arc(x+24,y-110,12,0,6.283);ctx.fill();ctx.strokeStyle='#3a3020';ctx.lineWidth=.8;ctx.beginPath();ctx.arc(x+24,y-110,12,0,6.283);ctx.stroke();line(x+24,y-110,x+24,y-118,1,'#2a2418');line(x+24,y-110,x+30,y-110,1,'#2a2418');break}
 }
}
function drawTrain(x,y){
 for(let car=0;car<3;car++){const cx=x+car*102;ctx.fillStyle=lg(0,y-40,0,y-6,['#2d4f8e','#1d3564','#14254a']);rr(cx,y-39,98,33,[6,6,2,2]);ctx.fill();ctx.fillStyle='#eef4ff';rr(cx+2,y-41,94,2.6,1.3);ctx.fill();
  ctx.fillStyle=lg(0,y-16,0,y-12,['#e0463c','#a82a26']);ctx.fillRect(cx,y-15,98,3);
  for(let i=0;i<5;i++){ctx.fillStyle=lg(0,y-33,0,y-21,['#fff1c4','#ffcf78']);rr(cx+6+i*18,y-33,12,11,2);ctx.fill();ctx.fillStyle='rgba(60,40,30,.3)';ctx.fillRect(cx+6+i*18,y-24,12,2);glow(cx+12+i*18,y-27,16,'#ffd47a',.35)}
  ctx.fillStyle='#10141e';ell(cx+14,y-5,4,3,'#10141e');ell(cx+84,y-5,4,3,'#10141e')}
 ctx.fillStyle=lg(0,y-40,0,y-6,['#2d4f8e','#14254a']);rr(x+300,y-39,14,33,[10,6,2,2]);ctx.fill();glow(x+312,y-20,22,'#fff6d0',.65)}
