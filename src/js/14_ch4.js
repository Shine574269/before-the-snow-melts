// ===== Chapter 4: Into the Silence =====
const [DK,dk]=mkC(W,H);
const HOLE=(()=>{const[c,g]=mkC(128,128);const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(.55,'rgba(0,0,0,.85)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);return c})();
function Ch4(){
 const l=mkLevel(170,12);l.dirt='#141c2e';
 const gr=(a,b,top)=>l.fill(a,top,b,11,'#');
 gr(0,20,9);gr(24,34,8);gr(35,41,9);gr(47,60,9);gr(65,80,8);gr(81,86,9);gr(93,110,9);gr(114,130,9);gr(136,150,8);gr(154,169,9);
 l.fill(38,6,41,6,'P');l.fill(43,7,45,7,'P');l.fill(52,7,54,8,'S');l.fill(62,8,63,8,'P');l.fill(100,7,104,8,'S');l.fill(88,7,89,7,'P');l.fill(131,7,132,7,'P');l.fill(133,5,134,5,'P');
 const R=rng(9);for(let x=0;x<170;x+=2+R()*3|0)l.dec.push({k:'tree',x,y:12,h:70+R()*60|0});
 [[2,9],[30,8],[57,9],[78,8],[97,9],[118,9],[146,8]].forEach(([x,y])=>l.dec.push({k:'lantern',x,y,cp:true,on:x===2}));
 l.dec.push({k:'glove',x:84,y:9});const glove=l.dec[l.dec.length-1];
 const en=[[15,'w',7],[28,'w',6],[33,'w',5],[50,'w',6],[56,'s',4],[70,'w',6],[75,'s',3],[96,'w',6],[102,'w',5],[108,'s',4],[120,'w',6],[125,'w',5],[128,'s',3],[140,'w',6],[145,'s',4]].map(([x,k,y])=>({x0:x*TS,y0:y*TS,x:x*TS,y:y*TS,k,hp:k==='s'?2:3,t:R()*6,act:false,dead:false,cd:2,hurt:0}));
 const bolts=[],shots=[];
 const S=Plat({lvl:l,start:{x:3*TS,y:9*TS-13},can:{dbl:true,dash:true},comp:false,failBark:false,
  bg(S,ox,oy){ctx.fillStyle='#050913';ctx.fillRect(0,0,W,H);layer(BG.mtn,.05,30,.35);layer(BG.pinesN,.25,52,.7)},
  onCp(S,d){if(!d.on){d.on=true}S.p.hp=S.p.max;AU.note('bell',76,.06);burst(d.x*TS+8,d.y*TS-23,14,'#ffd47a',40,{g:-10})},
  onRespawn(S){en.forEach(e=>{if(!e.dead){e.x=e.x0;e.y=e.y0;e.act=false}});shots.length=0;bark('……',null,1.5)},
  pre(S,dt){const p=S.p;
   S.pianoT=(S.pianoT||3)-dt;if(S.pianoT<0){S.pianoT=rand(3.5,7);AU.note('piano',pick([57,60,64,62,55,52,69]),.06)}
   if(S.control&&hit('shoot')&&p.shootCd<=0){p.shootCd=.24;bolts.push({x:p.x+4+p.face*6,y:p.y+6,vx:p.face*240,life:.6});AU.sfx('shoot')}
   if(!glove.taken&&Math.abs(p.x-glove.x*TS)<14&&Math.abs(p.y-(glove.y*TS-13))<20)pickGlove(S)},
  ents(S,dt){const p=S.p;
   for(const b of bolts){b.x+=b.vx*dt;b.life-=dt;if(Math.random()<.7)fx(b.x,b.y,{c:'#ffd47a',life:.2});if(isSolid(l,Math.floor(b.x/TS),Math.floor(b.y/TS)))b.life=0;
    for(const e of en)if(!e.dead&&e.act&&Math.abs(e.x-b.x)<9&&Math.abs(e.y-b.y)<10&&b.life>0){b.life=0;e.hp--;e.hurt=.15;e.x+=Math.sign(b.vx)*6;AU.sfx('hit');burst(b.x,b.y,6,'#ffe7a8',40);
     if(e.hp<=0){e.dead=true;AU.sfx('kill');burst(e.x,e.y,22,['#dfe9ff','#9fb8e8','#fff'],70,{g:-20})}}}
   for(let i=bolts.length-1;i>=0;i--)if(bolts[i].life<=0)bolts.splice(i,1);
   for(const e of en){if(e.dead)continue;e.t+=dt;e.hurt-=dt;if(!e.act&&Math.abs(e.x-p.x)<210)e.act=true;if(!e.act)continue;
    if(e.k==='w'){const dx=p.x+4-e.x,dy=p.y+5-e.y,L=Math.hypot(dx,dy)||1;e.x+=dx/L*36*dt;e.y+=dy/L*30*dt+Math.sin(e.t*3)*10*dt}
    else{e.y=e.y0+Math.sin(e.t*2)*6;e.cd-=dt;if(e.cd<=0&&Math.abs(e.x-p.x)<200){e.cd=2.4;const dx=p.x+4-e.x,dy=p.y+6-e.y,L=Math.hypot(dx,dy)||1;shots.push({x:e.x,y:e.y,vx:dx/L*75,vy:dy/L*75,life:4})}}
    if(Math.abs(e.x-(p.x+4))<8&&Math.abs(e.y-(p.y+7))<10)hurt(S,e.x)}
   for(const s of shots){s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;if(Math.abs(s.x-(p.x+4))<5&&Math.abs(s.y-(p.y+7))<7){s.life=0;hurt(S,s.x)}}
   for(let i=shots.length-1;i>=0;i--)if(shots[i].life<=0)shots.splice(i,1)},
  drawEnts(S,ox,oy){
   if(S.yao)drawChar('yao',S.yao.x-ox,S.yao.y-oy,{face:S.yao.face,st:'idle',t:S.t});
   for(const e of en){if(e.dead||!e.act&&Math.abs(e.x-S.p.x)>260)continue;const x=e.x-ox,y=e.y-oy+Math.sin(e.t*4)*1.5;
    ctx.globalAlpha=.85;ctx.fillStyle=e.hurt>0?'#fff':e.k==='s'?'#b9c8ee':'#d9e4fb';ctx.beginPath();ctx.moveTo(x-6,y+8);ctx.quadraticCurveTo(x-7,y-8,x,y-8);ctx.quadraticCurveTo(x+7,y-8,x+6,y+8);for(let i=0;i<4;i++)ctx.lineTo(x+6-i*3-1.5,y+5+((i+Math.floor(e.t*6))%2)*3);ctx.fill();ctx.globalAlpha=1;
    fr(x-3,y-3,2,2,e.k==='s'?'#ff6b6b':'#3a6cff');fr(x+1,y-3,2,2,e.k==='s'?'#ff6b6b':'#3a6cff');glow(x,y,14,e.k==='s'?'#ff8a8a':'#8fb0ff',.35)}
   for(const s of shots){fr(s.x-2,s.y-2,4,4,'#cfe0ff');fr(s.x-1,s.y-1,2,2,'#fff')}
   for(const b of bolts){fr(b.x-2,b.y-1,4,2,'#fff3c4');glow(b.x,b.y,10,'#ffc86a',.6)}},
  fg(S,ox,oy){const p=S.p;dk.globalCompositeOperation='source-over';dk.fillStyle='rgba(2,5,12,.94)';dk.fillRect(0,0,W,H);dk.globalCompositeOperation='destination-out';
   const hole=(x,y,r)=>dk.drawImage(HOLE,x-r,y-r,r*2,r*2);
   hole(p.x+4-ox,p.y+6-oy,48+Math.sin(S.t*3)*2);
   for(const d of l.dec)if(d.k==='lantern'){const x=d.x*TS+8-ox;if(x>-90&&x<W+90)hole(x,d.y*TS-22-oy,d.on?78:20)}
   if(!glove.taken)hole(glove.x*TS+8-ox,glove.y*TS-4-oy,18);
   for(const b of bolts)hole(b.x-ox,b.y-oy,22);
   for(const e of en)if(!e.dead&&e.act)hole(e.x-ox,e.y-oy,10);
   if(S.yao)hole(S.yao.x-ox,S.yao.y-8-oy,70);
   dk.globalCompositeOperation='source-over';ctx.drawImage(DK,0,0);
   for(let i=0;i<p.max;i++)heartIcon(6+i*9,6,i<p.hp)}
 });
 function hurt(S,from){const p=S.p;if(p.inv>0||S.dead)return;p.hp--;p.inv=1.3;p.vx=(p.x+4<from?-1:1)*150;p.vy=-170;AU.sfx('hurt');cam.shake=3;burst(p.x+4,p.y+6,10,'#ff9a8a',50);if(p.hp<=0)S.die('hp')}
 async function pickGlove(S){glove.taken=true;S.control=false;S.p.vx=0;AU.sfx('pickup');
  await say(['|雪地里有一只手套。白色的，绣着一圈青绿色的线。','me|……这是Dream的。','|手套里夹着一张被雪打湿的纸条。','|「如果你看到这个——我往钟楼那边去了。路上的灯是我点的。跟着灯走。」','me|……笨蛋。自己一个人往前跑。']);
  addMem('glove');S.control=true;bark('跟着灯走。','me')}
 S.trig=[{x:10,fn:()=>bark('……Dream？','me')},{x:40,fn:()=>bark('这些灯……是有人点的。','me')},{x:120,fn:()=>bark('越来越冷了。','me')},{x:138,fn:()=>bark('前面——有光。','me')},{x:155,fn:reunite}];
 async function reunite(S){S.control=false;S.p.vx=0;
  await say(['yao|……你来了。','me|你没事吧？','yao|膝盖磕了一下。手套也丢了一只。','me|在这儿。','yao|……你一路捡过来的？','yao|我就知道，你会跟着灯走。','yao|比任何定位算法都准。','me|下次别一个人往前跑。','yao|嗯。下次不会了。']);
  AU.sfx('toll');cam.shake=6;await wait(1.4);AU.sfx('rumble');cam.shake=10;
  await say(['|远处，市政厅钟楼的钟声忽然停了。','|紧接着——整座城市开始摇晃。','yao|……是那个传说。钟的心跳停了。','yao|如果它不再跳动，雪就永远不会停。','me|那就让它重新跳起来。','yao|一起？','me|一起。']);
  nextCh(5)}
 S.yao={x:160*TS,y:9*TS,face:-1};
 S.start=async function(){SNOW.wind=-8;SNOW.dens=.35;SNOW.fall=.7;AU.play(null,1.5);AU.wind(.22);S.control=false;
  $('#fade').style.background='#f4f8ff';await fade(1,.01,'#f4f8ff');await fade(0,2,'#f4f8ff');await card('CHAPTER 04','失散','Into the Silence',3);
  await say(['|……','|醒来的时候，身边只剩下风声。','me|Dream？','|没有回答。桥断了，整座城市停了电，对岸一片漆黑。','|只有前面被大雪埋住的公园里，亮着一盏微弱的灯。']);
  S.control=true;hint('<kbd>J</kbd> 射出灯火 · 沿着灯走',6)};
 return S;
}
