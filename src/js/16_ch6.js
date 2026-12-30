// ===== Chapter 6: Before the Snow Melts =====
function memIcon(k){const[c,g]=mkC(16,16,4);const r=(x,y,w,h,col)=>{g.fillStyle=col;g.beginPath();g.roundRect?g.roundRect(x,y,w,h,Math.min(w,h)*.35):g.rect(x,y,w,h);g.fill()};
 switch(k){
 case'ticket':r(1,5,12,7,'#e9dcc0');r(3,3,12,7,'#f6ecd2');r(5,5,7,1,'#8a7a60');r(5,7,5,1,'#8a7a60');r(12,4,2,5,'#d0463c');r(3,3,12,1,'#fff');break;
 case'snowman':r(4,9,8,6,'#f1f6ff');r(5,4,6,5,'#fbfdff');r(6,6,1,1,'#222');r(9,6,1,1,'#222');r(7,7,2,1,'#ff8a3c');r(4,8,8,1,'#e0463c');r(5,2,6,2,'#2b2340');break;
 case'bell':r(5,3,6,2,'#e8b850');r(4,5,8,6,'#e8b850');r(3,11,10,2,'#c9903c');r(7,13,2,2,'#7a5420');r(7,1,2,2,'#c9903c');r(5,5,2,4,'#ffe29a');break;
 case'photo':r(2,2,12,12,'#f6f1e6');r(3,3,10,8,'#0d1a3c');r(3,5,10,2,'#3fd6a0');r(5,4,6,1,'#8f7aff');r(3,9,10,2,'#e6eefc');break;
 case'glove':r(4,4,7,7,'#33b3a3');r(11,6,2,4,'#33b3a3');r(4,11,7,3,'#efe7d8');r(5,5,2,2,'#5fd3c4');break;
 case'ring':g.strokeStyle='#e8b850';g.lineWidth=2;g.beginPath();g.ellipse(8,9,6,3.5,0,0,7);g.stroke();r(6,3,1,2,'#c9903c');break;
 case'musicbox':r(2,7,12,7,'#7a5038');r(2,7,12,2,'#9a6a48');r(3,4,10,3,'#c9903c');r(6,2,4,2,'#e8b850');r(12,9,3,1,'#e8dcc0');r(14,8,1,3,'#e8dcc0');break;
 case'soup':r(4,5,8,10,'#b8c4d8');r(4,5,8,2,'#e8eef8');r(5,7,6,6,'#8a9ab8');r(6,2,1,2,'#fff');r(9,1,1,3,'#fff');r(3,8,1,4,'#8a9ab8');break;
 case'firework':{ctx.fillStyle=lg(0,0,0,90,['#050a20','#2a1a40']);ctx.fillRect(0,0,120,90);ctx.save();ctx.globalCompositeOperation='lighter';const FC=['#ff4a6a','#ffd23a','#4ac8ff','#9aff7a','#c08aff','#ffffff'];const cs=(G.fireworks&&G.fireworks.length)?G.fireworks.slice(0,3).map(f=>FC[f.col]||'#ffd47a'):['#ff8ab0','#ffd47a','#8ad0ff'];[[30,26],[86,22],[60,40]].forEach(([x,y],j)=>{for(let i=0;i<24;i++){const a=i/24*6.283;ell(x+Math.cos(a)*14,y+Math.sin(a)*14,.9,.9,cs[j])}glow(x,y,16,cs[j],.4)});ctx.restore();fr(0,74,120,16,'#d8e2f4');drawDec({k:'bench'},50,74);drawChar('me',56,71,{st:'sit',face:1});drawChar('yao',66,71,{st:'sit',face:-1});break}
 case'arcade':sky('#1a1236','#3a2a6a');for(let i=0;i<9;i++){ctx.fillStyle=i%2?'#ff8ad8':'#ffd23a';rr(14+i*10,30+Math.sin(i)*8,9,14,1.5);ctx.fill()}drawChar('me',36,84,{face:1});drawChar('yao',84,84,{face:-1});break;
 case'trip':ctx.fillStyle='#f6ead0';ctx.fillRect(0,0,120,90);ctx.strokeStyle='#c8a06a';ctx.strokeRect(4,4,112,82);ctx.strokeStyle='#c0402a';ctx.setLineDash([3,3]);ctx.beginPath();ctx.moveTo(18,50);ctx.quadraticCurveTo(60,8,100,40);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#d0302a';ctx.beginPath();ctx.arc(18,50,3,0,7);ctx.arc(100,40,3,0,7);ctx.fill();ctx.strokeStyle='#d0302a';ctx.lineWidth=2;ctx.beginPath();ctx.arc(86,68,12,0,7);ctx.stroke();ctx.lineWidth=1;break;
 case'promise':r(2,2,12,12,'#ffe58a');r(2,2,12,2,'#ffd04a');r(4,6,8,1,'#8a6a30');r(4,8,6,1,'#8a6a30');r(4,10,7,1,'#8a6a30');r(10,10,3,3,'#e2553a');break;
 case'booth':r(3,1,10,14,'#f6f1e6');for(let i=0;i<4;i++)r(4,2+i*3,8,2,i%2?'#3fd6a0':'#ffb07a');r(5,2,2,2,'#2b2340');r(9,8,2,2,'#7a5240');break;
 case'heart':r(3,4,4,3,'#ffcf70');r(9,4,4,3,'#ffcf70');r(2,6,12,3,'#ffcf70');r(4,9,8,2,'#ffb04a');r(6,11,4,2,'#ffb04a');r(7,13,2,1,'#ffb04a');r(4,5,2,1,'#fff3c4');break;
 }return c}
function openAlbum(profile){return new Promise(res=>{const al=$('#album'),grid=al.querySelector('.grid'),memo=al.querySelector('.memo');grid.innerHTML='';memo.textContent='选一件看看。';
 let pf=al.querySelector('.profile');if(pf)pf.remove();
 if(profile&&G.done){pf=document.createElement('div');pf.className='profile';const h=document.createElement('b');h.textContent='Dream 的档案';pf.appendChild(h);
  [['属性','火焰'],['守护星座','白羊座'],['生日','04.08'],['最喜欢','白菜炒年糕 · 韭菜炒蛋 · 辣椒炒肉 · 番茄炒蛋 · 凉拌黄瓜'],['不吃','香菜 · 鸡胸肉'],['专业','MSc Robotics · UoM'],['随身物品','红围巾、提灯、停在 03:17 的怀表'],['最爱的游戏','无畏契约（也爱看比赛）'],['口味','无辣不欢，绝不吃香菜']].forEach(([k,v])=>{const s=document.createElement('span');s.textContent=k+'：'+v;pf.appendChild(s)});al.querySelector('.side').appendChild(pf)}
 MEMORDER.forEach((k,idx)=>{const has=G.mem.includes(k),b=document.createElement('button');b.className='pol'+(has?'':' empty');b.style.setProperty('--r',((idx*37)%9-4)+'deg');b.style.setProperty('--t',((idx*53)%5)*20+'deg');
  const ph=has?memSnap(k):document.createElement('div');ph.className='ph';b.appendChild(ph);const cap=document.createElement('span');cap.className='cap';cap.textContent=has?MEM[k].n:'？？？';b.appendChild(cap);
  if(has)b.onclick=e=>{e.stopPropagation();[...grid.children].forEach(x=>x.classList.remove('on'));b.classList.add('on');memo.innerHTML='';const t=document.createElement('b');t.textContent=MEM[k].n;memo.appendChild(t);memo.appendChild(document.createTextNode(MEM[k].d));AU.sfx('blip',1100)};else b.disabled=true;
  grid.appendChild(b)});
 const cnt={};for(const t of ['酸','甜','苦','辣']){cnt[t]=0;for(const k of G.mem){const f=MEM[k]&&MEM[k].f;if(f&&f.toLowerCase().includes(t.toLowerCase()))cnt[t]++}}
 {const o=al.querySelector('.abt');if(o)o.remove();const h=aboutHTML();if(h.childNodes.length)al.querySelector('.side').prepend(h)}
 let cl=al.querySelector('.clues');if(!cl){cl=document.createElement('div');cl.className='clues';al.querySelector('.side').appendChild(cl)}cl.innerHTML='';{const h=document.createElement('b');h.textContent='线索本 '+(G.clues||[]).length+'/'+CLUEORDER.length;cl.appendChild(h);for(const k of CLUEORDER){const has=(G.clues||[]).includes(k),e=document.createElement('button');e.className=has?'on':'';e.textContent=has?CLUE[k].n:'？？？';e.disabled=!has;if(has)e.onclick=ev=>{ev.stopPropagation();memo.innerHTML='';const t=document.createElement('b');t.textContent='线索 · '+CLUE[k].n;memo.appendChild(t);memo.appendChild(document.createTextNode(CLUE[k].d));AU.sfx('blip',1300)};cl.appendChild(e)}}
 {const ob=al.querySelector('.bag');if(ob)ob.remove();al.querySelector('.side').appendChild(bagHTML())}
 let ac=al.querySelector('.ach');if(!ac){ac=document.createElement('div');ac.className='ach';al.querySelector('.side').appendChild(ac)}ac.innerHTML='';{const h=document.createElement('b');h.textContent='隐藏成就 '+(G.ach||[]).length+'/'+Object.keys(ACH).length;ac.appendChild(h);for(const k in ACH){const has=(G.ach||[]).includes(k),e=document.createElement('span');e.className=has?'on':'';e.textContent=has?ACH[k][0]:'？？？';e.title=has?ACH[k][1]:'还没发现';ac.appendChild(e)}}
 let ts=al.querySelector('.taste');if(!ts){ts=document.createElement('div');ts.className='taste';al.querySelector('.side').appendChild(ts)}ts.innerHTML='';const cap=document.createElement('span');cap.textContent='今晚的味道';ts.appendChild(cap);const barE=document.createElement('div');barE.className='tb';
 [['酸','#c8d65a'],['甜','#ff9fbe'],['苦','#8a7a9a'],['辣','#ff6a4a']].forEach(([k,c])=>{if(!cnt[k])return;const seg=document.createElement('i');seg.style.background=c;seg.style.flex=cnt[k];seg.textContent=k;barE.appendChild(seg)});ts.appendChild(barE);
 al.hidden=false;const btn=$('#albumClose');UI.album=true;
 const close=()=>{al.hidden=true;UI.album=false;btn.onclick=null;IN.hit={};res()};btn.onclick=e=>{e.stopPropagation();close()};UI.albumClose=close;
 const first=grid.querySelector('.pol:not(.empty)');if(first)setTimeout(()=>first.click(),50)})}
function Ch6(){
 const S={t:0,me:{x:-20,face:1,st:'run'},yao:{x:-36,face:1,st:'run'},train:null,stay:false,stayT:0,lineT:20,ended:false};
 const GY=150,BX=146;
 S.update=function(dt){S.t+=dt;
  if(S.walk){for(const[c,tx]of [[S.me,BX],[S.yao,BX+16]]){if(c.x<tx){c.x=Math.min(tx,c.x+42*dt);c.st='run'}else c.st='sit'}}
  if(S.train){const t=S.train;if(t.state==='in'){t.x=lerp(t.x,t.tx,Math.min(1,dt*1.1));}else if(t.state==='out'){t.v+=dt*40;t.x-=t.v*dt}}
  if(S.board){const c=S.me;if(c.x>S.board){c.x-=40*dt;c.st='run';c.face=-1}else{c.st='idle';c.hide=true}}
  if(S.stay){S.stayT+=dt;S.lineT-=dt;if(S.lineT<=0){S.lineT=rand(18,30);bark(pick(['雪好像小了。','听，钟声。','下次错过末班车，记得先买香肠。','下学期的设计项目，我们一组吧？','下次一起打瓦吧，我带你上分。','冠军赛那天，一起看比赛？','回国第一件事：吃一盘白菜炒年糕，再来个韭菜炒蛋。','春节的时候，唐人街有舞龙。一起去看？','英国人圣诞节吃百果馅饼，我还是更想吃饺子。','这里的雪，明天会化吗？','……','那个雪人现在应该还在等车吧。','今晚的星星，比平时多。']))}
   if(S.stayT>8&&$('#stay').hidden){$('#stay').hidden=false;$('#stay').style.opacity=1}
   S.yao.face=Math.floor(S.t/6)%3===0?-1:1}
  if(UI.album){if(hit('act'))UI.albumClose&&UI.albumClose()}else if(S.stay&&hit('act'))openAlbum();
 };
 S.draw=function(){ctx.drawImage(BG.dawn,0,0,W,H);glow(250,150,90,'#ffd0a0',.25);layer(BG.mtn,0,52);layer(BG.manc,0,44);fogBand(110,40,.2,'255,200,170');
  if(S.train&&S.train.back)drawTrain(S.train.x,GY-4);
  fr(0,GY,W,H-GY,'#2a3150');fr(0,GY,W,4,'#eef4ff');fr(0,GY+4,W,1,'#b5c6e4');for(let x=0;x<W;x+=24)fr(x+4,GY+9,14,1,'#353e62');
  drawPiccadilly(GY);drawDec({k:'lamp'},60,GY);drawDec({k:'lamp'},250,GY);drawDec({k:'bench'},BX-6,GY);drawDec({k:'clock'},212,GY);
  const m=S.me,y=S.yao;if(!y.hide)drawChar('yao',y.x,GY-(y.st==='sit'?6:0),{face:y.face,st:y.st,t:S.t});if(!m.hide)drawChar('me',m.x,GY-(m.st==='sit'?6:0),{face:m.face,st:m.st,t:S.t});
  if(S.train&&!S.train.back)drawTrain(S.train.x,GY+30);
  drawFx(0,0);if(S.flash>0){S.flash-=.05;ctx.fillStyle='rgba(255,255,255,'+Math.max(0,S.flash)+')';ctx.fillRect(0,0,W,H)}};
 S.start=async function(){const tok=sceneTok;SNOW.wind=-6;SNOW.dens=.5;SNOW.fall=.5;AU.wind(.06);AU.play('ending',2);
  await fade(0,1.6);await card('CHAPTER 09','在雪融化之前','Before the Snow Melts',3);if(!alive(tok))return;S.walk=true;await wait(4.6);if(!alive(tok))return;S.walk=false;S.me.st='sit';S.yao.st='sit';
  await say(['|Piccadilly 站。危机解除了，雪变得很轻，像是不舍得落地。','yao|调度员说，列车二十分钟后重新发车。','yao|我们终于有时间坐下来了。','me|今晚好长。','yao|嗯。跑过了屋顶，坐过了雪橇，还把市政厅的大钟敲醒了。','yao|这些讲给别人听，会有人信吗？','yao|要看看吗？我们一路留下的东西。']);
  await openAlbum();if(!alive(tok))return;
  S.yao.face=-1;await say(['yao|……原来才过去了几个小时。']);
  if(G.mem.includes('soup'))await say(['yao|对了，还有这个。','|她从背包里拿出保温杯，倒了两小杯。还是温的。','yao|……咦？','yao|怎么只剩甜味了？','me|其他味道，路上都尝过了吧。']);
  await say(['yao|那边有一台老式拍照机！最后拍一张吧。','me|现在？','yao|就现在。三、二——']);
  for(let i=0;i<4;i++){AU.sfx('photo');S.flash=1;await wait(.7)}if(!alive(tok))return;addMem('booth');
  await say(['yao|……第三张你闭眼了。','me|第四张你没看镜头。','yao|那张最好。','|远处传来列车的汽笛声。']);AU.sfx('horn');
  S.train={x:420,tx:-40,state:'in',back:true};await wait(3.2);if(!alive(tok))return;
  await say(['yao|你的车到了。','me|你呢？','yao|我的在对面。去机场，回家过圣诞。']);AU.play('farewell',2.5);await wait(2);if(!alive(tok))return;
  await say(['yao|对了——','yao|如果没有错过那班车，你会不会觉得今天更好一点？']);
  const c=await choose(['还是今天比较有意思。','至少认识了一个不错的队友。','要不，再待一会儿吧。']);if(!alive(tok))return;
  if(c===0)await say(['yao|嗯。我也这么觉得。']);
  else if(c===1)await say(['yao|只是"不错"？……好吧，我接受。','yao|你也是。不错的那种。']);
  else{await say(['yao|……好啊。','yao|反正列车也会等一会儿的。']);S.stay=true;S.lineT=14;hint('<kbd>E</kbd> 翻看相册 · 想走的时候，点「该出发了」',8);
   await new Promise(r=>{$('#stay').onclick=e=>{e.stopPropagation();$('#stay').hidden=true;r()}});if(!alive(tok))return;S.stay=false;$('#hint').hidden=true}
  await say(['yao|天快亮了。','yao|等太阳出来，雪就会化。曼彻斯特又会变回平常那个下雨的曼彻斯特。','yao|不过——今晚还挺好玩的，对吧？']);
  if(G.mem.includes('glove'))await say(['me|到站了。手套，还你。','yao|……一只留着吧。','yao|下学期在实验室看到它，就会想起今晚。']);
  await say(['yao|对了，这个给你。','|她撕下一张便签，在上面写了几行字。','yao|「下学期 lab 见。我请你吃辣椒炒肉——不放香菜。」','yao|别弄丢了，这是约定。']);addMem('promise');
  await say(['yao|那——就到这里吧。','yao|梦结束了，也不代表发生过的事情就不存在了。','yao|下次有机会，再一起冒险吧。','yao|一路顺风，队友。','yao|下学期实验室见。别再让 TurtleBot 撞墙了。','me|……你也是。']);
  S.me.st='idle';S.me.x-=2;S.board=60;await wait(3);if(!alive(tok))return;AU.sfx('horn');S.train.state='out';S.train.v=0;await wait(1.5);
  S.yao.st='idle';S.yao.face=-1;bark('拜拜——！','yao',3);await wait(2.5);if(!alive(tok))return;
  await fade(1,2.5);G.unlocked=9;G.done=true;save();showEnd()};
 return S;
}
async function showEnd(){const e=$('#endtx');e.innerHTML='';const L=['世界上有很多条路。','很高兴有一小段，是我们一起走的。','','谢谢你陪我走完这段小小的旅程。','今年认识你，是一件挺开心的事。','希望以后的日子里，我们也能遇到很多好玩的事情。'];
 const ps=L.map(t=>{const p=document.createElement('p');p.textContent=t;e.appendChild(p);return p});const mc=document.createElement('p');mc.className='mc';mc.textContent='Merry Christmas.';e.appendChild(mc);const dd=document.createElement('p');dd.className='dd';dd.textContent='一个曼大 Robotics 学生做的小游戏 —— Dream';e.appendChild(dd);
 
 e.hidden=false;$('#fade').style.opacity=0;const tok=sceneTok;
 for(const p of ps.concat([mc,dd])){await wait(p.textContent?1.6:.4);if(!alive(tok))return;p.style.opacity=1}await wait(3);if(!alive(tok))return;
 e.hidden=true;S.ended=true;showResult()}
function showResult(){const sc=runScore(),res=$('#lbPanel .res');res.innerHTML='';
 const h=document.createElement('div');h.className='tot';h.textContent=sc.total+' 分';res.appendChild(h);
 const ul=document.createElement('div');ul.className='parts';sc.parts.forEach(([k,v])=>{const r=document.createElement('span');r.textContent=k+'  '+(v>=0?'+':'')+v;ul.appendChild(r)});res.appendChild(ul);
 if(G.run&&G.run.ch){const t=document.createElement('p');t.className='msg';const c=G.run.ch;t.textContent='各章实际用时：'+Object.keys(c).sort((a,b)=>a-b).map(k=>k+' 章 '+Math.max(1,Math.round(c[k]/60))+' 分').join(' · ')+' · 合计 '+Math.round((G.run.play||0)/60)+' 分钟';res.appendChild(t)}
 if(G.run&&G.run.quiz===undefined){const qb=document.createElement('button');qb.className='btn';qb.textContent='加分题：你有多了解 Dream？';qb.onclick=async()=>{$('#lbPanel').hidden=true;await runQuiz(true);showResult()};res.appendChild(qb)}
 if(G.run&&G.run.full){const f=document.createElement('form');f.className='sub';const inp=document.createElement('input');inp.id='nick';inp.maxLength=12;inp.placeholder='你的名字';inp.value=G.name||'';inp.autocomplete='off';const bt=document.createElement('button');bt.className='btn main';bt.type='submit';bt.textContent='上榜';f.appendChild(inp);f.appendChild(bt);
  f.onsubmit=async ev=>{ev.preventDefault();bt.disabled=true;const nm=String(inp.value||'').trim().slice(0,12)||'匿名同学';const r=await submitScore(inp.value);const m=document.createElement('p');m.className='msg';m.textContent=r==='ok'?'已经上榜啦！':r==='kept'?'你之前的成绩更好，已经保留。':r==='denied'?'这个链接没有给你写入排行榜的权限，成绩先存在这台设备上了。':'已保存在这台设备上。';if(r==='denied')submitLocalOnly(inp.value);f.replaceWith(m);
   setTimeout(()=>{const rk=rankOf(nm,sc.total,runDiff());const t=tierOf(rk);const w=document.createElement('p');w.className='msg rwNow';w.textContent='你现在排第 '+rk+' 名 → '+t.t.replace(/^.*· /,'')+'：'+t.g+'。'+CLAIM;m.after(w);renderRewards(rk)},600)};res.appendChild(f)}
 else{const p=document.createElement('p');p.className='msg';p.textContent='选章游玩不计入排行榜。从「开始旅程」完整通关就能上榜。';res.appendChild(p)}
 res.appendChild(hallGate());$('#lbPanel').hidden=false;renderBoard();renderRewards(null)}
function submitLocalOnly(name){const was=BOARD.live;BOARD.live=false;submitScore(name);BOARD.live=was;renderBoard()}

// polaroid snapshots of each memory, painted with the game's own brushes
function memSnap(k){const[c,g]=mkC(120,90,3);const old=ctx;ctx=g;const sky=(a,b)=>{ctx.fillStyle=lg(0,0,0,90,[a,b]);ctx.fillRect(0,0,120,90)};const ground=(y,col='#e8eefb')=>{ctx.fillStyle=col;ctx.fillRect(0,y,120,90-y)};
 try{switch(k){
 case'ticket':sky('#0b1640','#3a4f96');ground(70);drawDec({k:'lamp'},14,70);drawDec({k:'bench'},44,70);drawChar('me',52,64,{st:'sit',face:1});drawChar('yao',62,64,{st:'sit',face:-1});ctx.fillStyle='#f6ecd2';rr(84,20,26,14,1.5);ctx.fill();ctx.fillStyle='#d0463c';ctx.fillRect(104,21,3,12);break;
 case'ring':sky('#1a1030','#5a3050');ground(76,'#d8e0f4');drawStall(30,76,'ring');drawChar('me',18,76,{face:1});drawChar('yao',100,76,{face:-1,st:'build'});ctx.strokeStyle='#ffd47a';ctx.lineWidth=1.2;ctx.beginPath();ctx.ellipse(60,30,5,2.4,0,0,6.283);ctx.stroke();break;
 case'snowman':sky('#0b1640','#3a4f96');ground(70);drawSnowman(50,70,1);drawChar('yao',72,70,{face:-1,st:'build'});break;
 case'bell':sky('#070d2a','#2a3f80');ctx.fillStyle='#4a2a3a';ctx.fillRect(0,66,120,24);ctx.fillStyle='#eef4ff';ctx.fillRect(0,64,120,4);drawDec({k:'bellpk',taken:false},50,64);drawChar('me',30,64,{face:1,wind:1});drawChar('yao',88,64,{face:-1,wind:1});break;
 case'musicbox':sky('#2a1a16','#5a3a2a');glow(60,50,40,'#ffc86a',.5);ctx.fillStyle='#7a5038';ctx.fillRect(48,52,24,12);ctx.fillStyle='#c9903c';ctx.fillRect(52,46,16,6);drawChar('me',36,74,{st:'sit',face:1});drawChar('yao',84,74,{st:'sit',face:-1});break;
 case'soup':sky('#2a1810','#6a3a22');glow(60,60,40,'#ff9a4a',.55);ctx.fillStyle='#5a6478';rr(46,48,28,16,3);ctx.fill();for(let i=0;i<3;i++)ell(52+i*8,42-i*2,2,3,'rgba(255,255,255,.5)');drawChar('me',30,80,{face:1});drawChar('yao',90,80,{face:-1});break;
 case'photo':{ctx.fillStyle='#0b1640';ctx.fillRect(0,0,120,90);ctx.save();ctx.scale(120/W,90/H);auroraOn(ctx,1,rng(3));ctx.restore();ctx.save();ctx.translate(60,58);ctx.rotate(-.15);ctx.fillStyle='#7a5038';ctx.fillRect(-16,-2,32,4);drawChar('me',-6,-1,{st:'sit',face:1,wind:1});drawChar('yao',6,-1,{st:'sit',face:1,wind:1});ctx.restore();ctx.filter='blur(.6px)';ctx.drawImage(c,0,0,120,90);ctx.filter='none';break}
 case'glove':sky('#03060e','#0b1428');glow(60,46,36,'#ffc86a',.6);drawDec({k:'lantern',on:true},40,70);drawDec({k:'glove'},62,70);break;
 case'heart':sky('#070d2a','#3a2a5a');glow(60,40,46,'#ffb04a',.6);ctx.fillStyle='#ffd47a';ctx.beginPath();ctx.moveTo(60,58);ctx.bezierCurveTo(40,44,48,26,60,36);ctx.bezierCurveTo(72,26,80,44,60,58);ctx.fill();drawChar('me',30,84,{st:'fly',face:1});drawChar('yao',90,84,{st:'fly',face:-1});break;
 case'booth':boothLoad().then(I=>{if(I.some(i=>!i))return;g.fillStyle='#f6f1e6';g.fillRect(0,0,120,90);I.forEach((im,i)=>g.drawImage(im,5+(i%2)*56,4+(i>>1)*42,54,40.5))});ctx.fillStyle='#f6f1e6';ctx.fillRect(0,0,120,90);for(let i=0;i<2;i++){ctx.fillStyle=i?'#3a4f96':'#5a6fb8';ctx.fillRect(14+i*48,8,44,74);drawChar('me',30+i*48,78,{face:1,blush:i===1});drawChar('yao',44+i*48,78,{face:i?1:-1})}break;
 case'curve':sky('#4a5aae','#ffc09a');ctx.fillStyle='#a8b6d8';ctx.globalAlpha=.45;ctx.fillRect(0,0,120,90);ctx.globalAlpha=1;ctx.strokeStyle='#ffffffaa';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(14,48);ctx.lineTo(106,48);ctx.moveTo(60,82);ctx.lineTo(60,8);ctx.stroke();glow(60,44,34,'#ffd8a0',.7);ctx.strokeStyle='#ff8aa4';ctx.lineWidth=1.1;ctx.beginPath();for(let i=0;i<=700;i++){const x=-1.732+3.464*i/700,y=Math.pow(Math.abs(x),2/3)+.9*Math.sin(40*x)*Math.sqrt(Math.max(0,3-x*x));i?ctx.lineTo(60+x*18,50-y*16):ctx.moveTo(60+x*18,50-y*16)}ctx.stroke();break;
 case'dumpling':sky('#141a3e','#5a2a34');glow(60,40,44,'#ff9a4a',.5);ctx.fillStyle='#7a4a30';ctx.fillRect(0,66,120,24);drawChar('me',20,72,{face:1});drawChar('yao',100,72,{face:-1});ell(60,66,27,9,'#c23a34');ell(60,64,26,7.5,'#fafcff');for(const[x,y]of[[48,63],[60,60],[72,63],[60,66]]){ctx.fillStyle='#fff3dc';ctx.strokeStyle='#c9a878';ctx.lineWidth=.5;ctx.beginPath();ctx.arc(x,y,6,Math.PI,0);ctx.quadraticCurveTo(x,y+3,x-6,y);ctx.fill();ctx.stroke()}ell(60,40,6,6,'#ffd86a');ctx.fillStyle='#b8801f';ctx.fillRect(58.6,38.6,2.8,2.8);break;
 case'bday':sky('#0b1640','#3a3f86');ctx.strokeStyle='#ffe7b0';ctx.lineWidth=.8;ctx.beginPath();[[34,22],[56,12],[76,17],[84,36]].forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();[[34,22],[56,12],[76,17],[84,36]].forEach(([x,y])=>{glow(x,y,7,'#ffe7c0',.8);ell(x,y,1.3,1.3,'#fff8e8')});ground(76);glow(60,60,26,'#ffb04a',.5);ctx.fillStyle='#fff0dc';rr(46,64,28,14,3);ctx.fill();ctx.fillStyle='#ff9ab0';rr(45,61,30,6,3);ctx.fill();ctx.fillStyle='#5ac0f0';ctx.fillRect(59,51,2,10);drawChar('me',28,80,{face:1});drawChar('yao',92,80,{face:-1});break;
 case'promise':ctx.fillStyle='#ffe58a';ctx.fillRect(0,0,120,90);ctx.fillStyle='#ffd04a';ctx.fillRect(0,0,120,10);ctx.fillStyle='#6a4a20';ctx.font='7px "Wenkai",serif';ctx.fillText('下学期 lab 见。',12,32);ctx.fillText('我请你吃辣椒炒肉',12,48);ctx.fillText('——不放香菜。',12,64);ctx.fillText('Dream',80,80);break;
 // three "memories" that never happened tonight, drawn like the real ones so the odd one out has to be remembered, not spotted
 case'fake_train':ctx.fillStyle='#2a3350';ctx.fillRect(0,0,120,90);ctx.fillStyle='#c8d0e8';rr(6,10,108,62,6);ctx.fill();ctx.fillStyle='#1a2340';for(let i=0;i<3;i++){rr(12+i*36,18,28,24,3);ctx.fill()}ctx.fillStyle='#ffd47a';ctx.fillRect(6,48,108,4);drawChar('me',30,70,{face:1});drawChar('yao',44,70,{face:-1});ctx.fillStyle='#f6ecd2';ctx.font='7px sans-serif';ctx.fillText('23:48',90,82);break;
 case'fake_lib':ctx.fillStyle='#3a2a20';ctx.fillRect(0,0,120,90);for(let r=0;r<3;r++)for(let i=0;i<14;i++){ctx.fillStyle=['#a8443a','#3a6aa8','#d8b04a','#4a8a5a'][(i+r)%4];ctx.fillRect(4+i*8,8+r*16,6,13)}ctx.fillStyle='#7a5038';ctx.fillRect(10,62,100,6);ctx.fillStyle='#fff2b0';ctx.beginPath();ctx.arc(60,56,7,3.14,0);ctx.fill();drawChar('me',38,78,{face:1,st:'sit'});drawChar('yao',80,78,{face:-1,st:'sit'});ctx.fillStyle='#f6f1e6';ctx.fillRect(48,58,10,4);ctx.fillRect(64,58,10,4);break;
 case'fake_wheel':sky('#0b1640','#5a3f86');ground(78);ctx.strokeStyle='#ffd47a';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(60,40,30,0,6.283);ctx.stroke();for(let i=0;i<8;i++){const a=i*.785;ctx.beginPath();ctx.moveTo(60,40);ctx.lineTo(60+Math.cos(a)*30,40+Math.sin(a)*30);ctx.stroke();ctx.fillStyle=['#d8303a','#3a8ae8','#ffd23a','#4ac07a'][i%4];rr(56+Math.cos(a)*30,37+Math.sin(a)*30,8,7,2);ctx.fill()}ctx.fillStyle='#8a6a4a';ctx.fillRect(56,40,8,38);drawChar('me',22,78,{face:1});drawChar('yao',98,78,{face:-1});break;
 default:sky('#0b1640','#3a4f96')}}catch(e){}
 ctx=old;return c}
