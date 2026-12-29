// ===== guest edition (index.html?guest, linked as /guest/): for a visitor with little time =====
// Two ways in: a short tour of the robotics parts, or the full story with gentler games. Every game can be skipped and the story
// goes on from there: each scene's skipGame() returns what the skip button should do right now (null while people are talking).
// Own save (see KS in 00_core.js); never reads or writes the shared sheet; no leaderboard. The normal game's rules are unchanged.
if(window.__GUEST){(()=>{
 // chapter number, Phaser scene, minutes, title, what it is, what to do
 const STOPS=[
  {k:'circuit',ch:0,sc:'Lab',m:1,n:'修电路板',d:'转动导线格子，让电池的电流走到每一个灯泡。每块板子都是一棵随机生成树，所以一定有解。',how:'鼠标点格子就能转。卡住了按 H。'},
  {k:'bot',ch:0,sc:'Lab',m:3,n:'给 TurtleBot 写程序',d:'先写好程序，再让小车自己跑：捡起礼物，停到充电桩上。第二关要用到一个子程序。',how:'↑ ← → 写指令，J 运行，↓ 删掉一条。按 H 会给出一种解法。'},
  {k:'attic',ch:2,sc:'Rooftop',m:2,n:'阁楼里的两座钟',d:'躲暴风雪的时候，两个人修好一个八音盒，翻到了惠更斯 1665 年的发现：挂在同一根梁上的两座钟会自己同步。整个故事的谜底就在这里。',how:'光圈收到正中间时按 J，或者点一下。'},
  {k:'dance',ch:4,sc:'Festival',m:3,cam:true,n:'手势舞（要摄像头）',d:'浏览器里的实时手势识别：跟着节拍，对着摄像头摆出手势。画面只在这台设备上处理，不会上传。',how:'按 J 打开摄像头。没有摄像头就跳过这一站。'},
  {k:'mirror',ch:8,sc:'Mirror',m:2,n:'镜廊：一个指令，两个人',d:'同一个指令同时移动两个人。要利用墙把他们错开，让两个人同时站到各自的终点。',how:'方向键移动，Z 撤销，R 重来。按 H 会一步一步告诉你怎么走。'},
  {k:'heart',ch:8,sc:'Boss',m:2,n:'让大钟重新走起来',d:'最后一战的结尾。一座钟自己走会越走越偏，两个互相耦合的节拍却能稳下来，所以你们要跟着同一个心跳行动。',how:'待在 Dream 旁边，心跳响的时候按 Q；后面改成按空格。血量会自动补满，不会输。'},
  {k:'graph',ch:9,sc:'Graph',m:2,n:'起雾车窗上的函数',d:'天快亮了。在起雾的车窗上转动参数：相位、极坐标里的雪花，最后是一颗心。',how:'拖动滑块，或者按左右方向键。'}];
 const OVER=['Arcade','HomeMap','WishTree','MajorTree','SchoolMap','Invite','Graph','Dumpling','Guzheng','Latin'];
 G.unlocked=9;if(!G.gender||!HAD_SAVE)G.gender='n';G.run=G.run||{};G.run.full=false;G.done=false;G.guest=G.guest||{};if(!G.guest.easy){G.guest.easy=1;G.diff='story'}save();
 let cur=-1,card=-1; // tour stop being played; tour stop whose card is showing
 const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
 const btn=(c,x,f)=>{const b=el('button',c,x);b.type='button';b.onclick=e=>{e.stopPropagation();AU.init();f()};return b};
 const root=el('div','pe');root.id='guest';$('#menu').after(root);
 const bar=el('div');bar.id='gbar';bar.hidden=true;const bSkip=btn('fullBtn','',()=>skip()),bMenu=btn('fullBtn','☰ 目录',()=>home());bar.append(bSkip,bMenu);
 if(COARSE)document.body.appendChild(bar);else $('#bFull').before(bar);
 const st=el('style');st.textContent='#chpanel .sub{display:none}#guest{inset:0;display:flex;flex-direction:column;align-items:center;justify-content:safe center;gap:.55em;padding:2.5% 5%;overflow-y:auto;text-align:center;background:radial-gradient(ellipse at 50% 0%,#1e3060f7,#050a18fc);font-size:.92em}#guest h2{margin:0;font:900 2.1em/1.1 "Wenkai",serif;color:#fff4dc}#guest .sub{margin:0;max-width:46em;color:#c8d2ee;font-size:.82em;line-height:1.5}#guest .row{display:flex;flex-wrap:wrap;gap:.6em;justify-content:center;margin:.2em 0}#guest ol{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.4em .7em;width:min(100%,50em)}#guest li button{display:grid;grid-template-columns:1.7em minmax(0,1fr) auto;align-items:center;gap:.5em;width:100%;min-height:40px;text-align:left;font:500 .84em/1.25 "Fredoka","Kuaile",sans-serif;color:#e8eeff;background:#14224acc;border:1px solid #ffffff2a;border-radius:10px;padding:.5em .8em;cursor:pointer}#guest li button:hover,#guest li button:focus-visible{border-color:#ffd47a;background:#1e3060;outline:none}#guest li i{font-style:normal;color:#ffd47a;font-weight:700}#guest li em{font-style:normal;color:#9fb0d8;font-size:.86em;white-space:nowrap}#guest .box{max-width:40em;display:flex;flex-direction:column;gap:.7em;align-items:center}#guest .no{color:#ffd47a;font-size:.85em;margin:0}#guest .d{margin:0;font-size:1em;line-height:1.6;color:#eef3ff}#guest .how{margin:0;font-size:.88em;line-height:1.5;color:#bfe8ff;background:#0c1734;border-radius:10px;padding:.55em 1.1em}#guest .two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.8em;width:min(100%,50em);margin:.2em 0}#guest .two button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.3em;min-height:5.2em;padding:.7em 1em;border-radius:14px;border:2px solid #ffd47a;background:#24407a;color:#fff4dc;cursor:pointer;font:400 .82em/1.35 "Fredoka","Kuaile",sans-serif}#guest .two button:hover,#guest .two button:focus-visible{background:#33569c;outline:none;box-shadow:0 0 0 3px #ffd47a66}#guest .two b{font:900 1.75em/1.1 "Wenkai",serif;color:#ffd47a}#guest .foot{margin:.2em 0 0;font-size:.7em;color:#9fb0d8}#gbar{display:flex;gap:6px;flex:none;align-self:center;margin-left:auto}#gbar[hidden]{display:none}#gbar .fullBtn{margin-left:0;white-space:nowrap}header:has(#gbar:not([hidden])){flex-wrap:nowrap}header:has(#gbar:not([hidden])) h1{white-space:nowrap}header:has(#gbar:not([hidden])) h1 small{display:none}header:has(#gbar:not([hidden])) #bFull{margin-left:0;white-space:nowrap}@media (pointer:coarse){#gbar{position:fixed;z-index:32;top:max(8px,env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);margin:0}#gbar .fullBtn{min-height:34px}}@media (max-width:640px){#guest ol{grid-template-columns:minmax(0,1fr)}#guest{font-size:.8em;justify-content:flex-start}}';document.head.appendChild(st);
 const show=()=>{root.hidden=false;$('#menu').hidden=true;bar.hidden=true;root.textContent=''},hide=()=>{root.hidden=true;$('#menu').hidden=true;bar.hidden=false;label()};
 const title0=toTitle;toTitle=function(){cur=-1;card=-1;title0();menu()};
 function home(){if(PAUSED)setPause(false);toTitle()}
 function menu(){show();const done=G.guest,left=STOPS.findIndex(s=>!done[s.k]);
  root.append(el('h2','',__EN?'Before the Snow Melts':'在雪融化之前'),el('p','sub','一个曼大机器人专业的学生做的小游戏：平安夜错过末班车，两个同学一起穿过暴风雪里的曼彻斯特。这是访客版：每个小游戏都能跳过，跳过以后故事照常往下走；不会把任何成绩或存档传到网上。'));
  const two=el('div','two'),big=(t,d,f)=>{const b=btn('','',f);b.append(el('b','',t),el('span','',d));return b},at=G.guest.story,on=at!=null&&at>=0;
  two.append(big('短导览',left>0?`接着玩第 ${left+1} 站，一共 ${STOPS.length} 站`:`约 15 分钟 · ${STOPS.length} 站，都和机器人有关`,()=>open(left<0?0:left)),big('完整故事',on?`接着玩第 ${at} 章`:'约 3 到 4 小时 · 难度调低了，每个小游戏都能跳过',()=>on?goOn():fresh()));root.append(two);
  const r=el('div','row');r.append(btn('btn','任选一章',()=>openChapters()));if(on)r.append(btn('btn','从头开始故事',()=>fresh()));r.append(btn('btn','⚙ 设置',()=>openSettings()));root.append(r);
  const ol=el('ol');STOPS.forEach((s,i)=>{const li=el('li'),b=btn('','',()=>open(i));b.append(el('i','',done[s.k]?'✓':String(i+1)),el('span','',s.n),el('em','',`约 ${s.m} 分钟`));li.append(b);ol.append(li)});root.append(ol,el('p','foot','上面是短导览的七站，也可以单独点开任何一站。'))}
 // a card before each stop: what it is and which keys it uses
 function open(i){cur=-1;card=-1;title0();if(i>=STOPS.length){end();return}card=i;show();const s=STOPS[i],b=el('div','box');
  const r=el('div','row');r.append(btn('btn main','开始',()=>play(i)),btn('btn','跳过这一站',()=>open(i+1)),btn('btn','回到目录',()=>home()));
  b.append(el('p','no',`第 ${i+1} / ${STOPS.length} 站 · 约 ${s.m} 分钟`),el('h2','',s.n),el('p','d',s.d),el('p','how',s.how),r);root.append(b)}
 function end(story){show();const b=el('div','box'),r=el('div','row');r.append(btn('btn main','回到目录',()=>home()),btn('btn','任选一章',()=>openChapters()));
  b.append(el('h2','','谢谢你来玩'),el('p','d',story?'故事到这里就结束了。钟又走起来了，雪也快化了。':'导览到这里就结束了。想看这几个片段前后发生了什么，可以回到目录，从头玩完整故事。'),r,el('p','foot','一个曼大 Robotics 学生做的小游戏 —— Dream'));root.append(b)}
 // the story keeps its own place while the tour borrows the chapters
 function fresh(){runReset();G.run.full=false;G.mem=[];G.clues=[];G.fails=0;G.sub=null;G.chSnap=null;G.guest.tour=0;startCh(0)}
 function goOn(){const n=G.guest.story;if(G.guest.tour){G.sub=G.guest.sub||null;G.guest.tour=0}G.last=n;startCh(n)}
 function play(i){const s=STOPS[i];card=-1;cur=i;if(!G.guest.tour){G.guest.tour=1;G.guest.sub=G.sub}G.sub=null;G.last=s.ch;save();hide();window.__phgo(s.sc)}
 function finish(){if(cur<0)return;const i=cur;G.guest[STOPS[i].k]=1;save();AU.sfx('perfect',.5);open(i+1)}
 BT.guest={get stop(){return cur>=0?STOPS[cur].k:''},done:finish};
 // the normal flow, with the tour in front of it
 const next0=nextCh;nextCh=BT.nextCh=function(n){if(cur>=0){finish();return}G.guest.story=n;return next0(n)};
 const start0=startCh;startCh=function(n){if(cur>=0&&S&&S.isCh&&n===G.last){play(cur);return}cur=-1;card=-1;if(G.guest.tour){G.guest.tour=0;G.sub=null}G.guest.story=n;hide();return start0(n)};window.__go=startCh;
 showResult=function(){$('#endtx').hidden=true;G.done=false;save();cur=-1;card=-1;G.guest.story=null;save();title0();end(true)};showBoard=function(){};
 // ---- the skip button: this tour stop, the game you are in, or on to the next part of the story ----
 const live=()=>{const p=window.__ph;if(!p||$('#ph').hidden)return[];return p.scene.scenes.filter(s=>s.scene.key!=='Boot'&&s.sys.settings.status>=2&&s.sys.settings.status<=7)};
 // -> {t:'stop'|'game'|'go', f} or null when there is nothing to skip (a conversation, a cut scene)
 function act(){if(cur>=0)return{t:'stop',f:()=>open(cur+1)};const L=live(),o=L.find(s=>OVER.includes(s.scene.key));
  if(o)return{t:'game',f:()=>{if(o.scene.key!=='Arcade')o.finish();else if(o.res)o.closeResult(false);else{o.played=true;o.leave()}}};
  const s=L[L.length-1];if(!s||UI.active())return null;
  if(s.scene.key==='Journey')return{t:'go',f:()=>{const n=G.jrNext;G.jrNext=null;startCh(n==null?Math.min(9,G.last+1):n)}};
  const k=s.skipGame&&s.skipGame();return k?k.go?{t:'go',f:k.go}:{t:'game',f:k}:null}
 function label(){const a=act();bSkip.style.visibility=a?'':'hidden';if(a)bSkip.textContent=a.t==='stop'?'下一站 ▶':a.t==='game'?'跳过这个小游戏 ▶':'去下一段剧情 ▶'}
 setInterval(()=>{if(!bar.hidden)label()},200);
 function skip(){if(PAUSED)setPause(false);const a=act();if(a)a.f();label()}
 menu();
})()}
