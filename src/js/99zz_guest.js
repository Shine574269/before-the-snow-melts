// ===== guest edition (index.html?guest, linked as /guest/): the whole game for a visitor with little time =====
// Nothing is cut: it runs the normal chapters, dialogue and games, so every change to the normal game shows up here by itself.
// What it adds: nothing can hurt you (EASY in the scenes), the hint button does the next correct step (helpStep / help; hold it to
// keep going), one press skips the talking up to the next game, and every game can be skipped: each scene's skipGame() returns what
// the skip button should do right now (null while people are talking).
// Own save (see KS in 00_core.js); never reads or writes the shared sheet; no leaderboard. The normal game's rules are unchanged.
if(window.__GUEST){(()=>{
 // Made-up entries for the wall, the trees and the maps of the ending: city, lat, lon, what they miss, wish, tree, field, university.
 // No names; every screen that shows them says they are examples. What the visitor writes stays in this browser.
 const DEMO=[
  ['成都',30.66,104.07,'楼下茶馆的竹椅子。','希望明年能多睡一点。',0,'计算机科学','清华大学'],
  ['利兹',53.8,-1.55,'周日的烤牛肉。','希望论文一次就过。',1,'机械工程','University of Leeds'],
  ['班加罗尔',12.97,77.59,'雨后的茶摊。','希望实验数据别再丢了。',2,'机器人','University of Manchester'],
  ['广州',23.13,113.26,'早茶店里吵吵闹闹的声音。','希望大家都平安。',0,'医学','中山大学'],
  ['都柏林',53.35,-6.26,'海边的风。','希望下雪的时候列车也准点。',1,'历史学','Trinity College Dublin'],
  ['西安',34.34,108.94,'城墙上的傍晚。','希望第一次上课别紧张。',2,'土木工程','西安交通大学'],
  ['伊斯坦布尔',41.01,28.98,'渡轮上的海鸥。','希望学会做一道拿手菜。',0,'建筑学','University of Sheffield'],
  ['哈尔滨',45.8,126.53,'冬天的冰灯。','希望今年的雪晚一点化。',1,'自动化','哈尔滨工业大学'],
  ['首尔',37.57,126.98,'深夜还开着的小吃店。','希望乐队能排完一首歌。',2,'音乐','Seoul National University'],
  ['爱丁堡',55.95,-3.19,'石头台阶和雾。','希望学生们都喜欢明年的课。',0,'哲学','University of Edinburgh'],
  ['上海',31.23,121.47,'弄堂口的梧桐树。','希望找到喜欢的工作。',1,'经济学','复旦大学'],
  ['圣保罗',-23.55,-46.63,'夏天的圣诞节。','希望能带家人来看一次雪。',2,'物理学','Imperial College London'],
  ['武汉',30.59,114.3,'江边的晚风。','希望毕业那天是晴天。',0,'计算机科学','武汉大学'],
  ['内罗毕',-1.29,36.82,'很近很亮的星星。','希望做出有用的东西。',1,'电气工程','University of Oxford'],
  ['多伦多',43.65,-79.38,'结了冰的湖。','希望和老朋友再滑一次冰。',2,'心理学','University of Toronto'],
  ['杭州',30.27,120.15,'湖边的桂花香。','希望机器人这次能走直线。',0,'机器人','浙江大学'],
  ['东京',35.68,139.69,'便利店的关东煮。','希望每天都有时间散步。',1,'材料科学','University of Tokyo'],
  ['悉尼',-33.87,151.21,'海滩上的圣诞帽。','希望下次回家不用赶飞机。',2,'生物学','University of Sydney'],
  ['加的夫',51.48,-3.18,'橄榄球赛日的歌声。','希望球队赢一次。',0,'数学','Cardiff University'],
  ['慕尼黑',48.14,11.58,'市集上的热红酒。','希望项目按时做完。',1,'机械工程','Technical University of Munich'],
  ['南京',32.06,118.8,'秋天满地的叶子。','希望重要的人身体健康。',2,'法学','南京大学'],
  ['纽约',40.71,-74.01,'第一场雪后的公园。','希望少开一点会。',0,'计算机科学','MIT'],
  ['开罗',30.04,31.24,'河上的日落。','希望明年再来看灯。',1,'化学','University of Bristol'],
  ['新加坡',1.35,103.82,'下雨前的味道。','希望学会骑自行车。',2,'设计','National University of Singapore']];
 {const load0=BT.homes.load;BT.homes.load=async()=>{await load0();HOMES.list=DEMO.map((d,i)=>homeClean({id:'demo'+i,name:'例子',city:d[0],lat:d[1],lon:d[2],msg:d[3],wish:d[4],tree:d[5],major:d[6],school:d[7]})).concat(HOMES.list.filter(r=>r.id==='me'));return HOMES.list}}
 const STEP=['HomeMap','WishTree','MajorTree','SchoolMap','Invite']; // the quiet parts of the ending: not games
 const OVER=['Arcade','HomeMap','WishTree','MajorTree','SchoolMap','Invite','Graph','Dumpling','Guzheng','Draughts','Latin'];
 G.unlocked=9;if(!G.gender||!HAD_SAVE)G.gender='n';G.run=G.run||{};G.run.full=false;G.done=false;G.guest=G.guest||{};if(G.guest.tour)G.sub=G.guest.sub||null;for(const k of ['q','tour','sub'])delete G.guest[k];if(!G.guest.easy){G.guest.easy=1;G.diff='story'}save();
 const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
 const btn=(c,x,f)=>{const b=el('button',c,x);b.type='button';b.onclick=e=>{e.stopPropagation();AU.init();f()};return b};
 const root=el('div','pe');root.id='guest';$('#menu').after(root);
 const bar=el('div');bar.id='gbar';bar.hidden=true;const bSkip=btn('fullBtn','',()=>skip()),bHint=btn('fullBtn main','💡 提示',()=>{if(!held)help();held=false}),bMenu=btn('fullBtn','☰ 目录',()=>home());bar.append(bHint,bSkip,bMenu);
 bar.addEventListener('click',()=>setTimeout(()=>{const a=document.activeElement;if(a&&bar.contains(a))a.blur()},0),true); // or the space bar would press the button again
 if(COARSE)document.body.appendChild(bar);else $('#bFull').before(bar);
 const st=el('style');st.textContent='#chpanel .sub{display:none}#guest{inset:0;display:flex;flex-direction:column;align-items:center;justify-content:safe center;gap:.55em;padding:2.5% 5%;overflow-y:auto;text-align:center;background:radial-gradient(ellipse at 50% 0%,#1e3060f7,#050a18fc);font-size:.92em}#guest h2{margin:0;font:900 2.1em/1.1 "Wenkai",serif;color:#fff4dc}#guest .sub{margin:0;max-width:46em;color:#c8d2ee;font-size:.82em;line-height:1.5}#guest .row{display:flex;flex-wrap:wrap;gap:.6em;justify-content:center;margin:.2em 0}#guest .box{max-width:40em;display:flex;flex-direction:column;gap:.7em;align-items:center}#guest .d{margin:0;font-size:1em;line-height:1.6;color:#eef3ff}#guest .big{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.25em;min-height:5em;width:min(100%,24em);padding:.7em 1em;margin:.2em 0;border-radius:14px;border:2px solid #ffd47a;background:#24407a;color:#fff4dc;cursor:pointer;font:400 .86em/1.35 "Fredoka","Kuaile",sans-serif}#guest .big:hover,#guest .big:focus-visible{background:#33569c;outline:none;box-shadow:0 0 0 3px #ffd47a66}#guest .big b{font:900 1.8em/1.1 "Wenkai",serif;color:#ffd47a}#guest .foot{margin:.2em 0 0;font-size:.7em;color:#9fb0d8}#gbar{display:flex;gap:6px;flex:none;align-self:center;margin-left:auto}#gbar[hidden]{display:none}#gbar .fullBtn{margin-left:0;white-space:nowrap}header:has(#gbar:not([hidden])){flex-wrap:nowrap}header:has(#gbar:not([hidden])) h1{white-space:nowrap}header:has(#gbar:not([hidden])) h1 small{display:none}header:has(#gbar:not([hidden])) #bFull{margin-left:0;white-space:nowrap}@media (pointer:coarse){#gbar{position:fixed;z-index:32;top:max(8px,env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);margin:0}#gbar .fullBtn{min-height:34px}#gbar.side{flex-direction:column;align-items:flex-start;left:max(4px,env(safe-area-inset-left,0px));top:max(4px,env(safe-area-inset-top,0px));transform:none}#gbar.side .fullBtn{white-space:normal;max-width:76px;padding:4px 7px;font-size:12px;line-height:1.2;text-align:left}}#gbar .main{border-color:#ffd47a;color:#ffd47a}#gask{pointer-events:auto;position:absolute;z-index:12;left:50%;top:50%;transform:translate(-50%,-50%);width:min(34em,88%);max-height:94%;overflow:auto;box-sizing:border-box;padding:1em 1.3em;border-radius:16px;border:2px solid #ffd47a;background:#0c1734f5;color:#eef3ff;font:400 .85em/1.4 "Fredoka","Kuaile",sans-serif}#gask h3{margin:0 0 .4em;font-size:1.35em;color:#ffe7b0}#gask label{display:block;margin:.5em 0;color:#ffe7b0}#gask input{display:block;width:100%;box-sizing:border-box;margin-top:.25em;font:inherit;font-size:max(16px,1em);color:#fff;background:#1a2a5a;border:2px solid #4a6ab8;border-radius:10px;padding:.45em .7em}#gask p{margin:.5em 0;font-size:.85em;color:#c8d4f0}#gask .row{display:flex;gap:.7em;justify-content:flex-end}@media (max-width:1000px){header #keyhint{display:none}}@media (max-width:640px){#guest{font-size:.8em;justify-content:flex-start}}';document.head.appendChild(st);
 {const K=window.K_CG;if(K&&K.labBg)K.lab=K.lab_f=K.labBg} // the opening card without the robot arm
 const show=()=>{ff=0;root.hidden=false;$('#menu').hidden=true;bar.hidden=true;root.textContent=''},hide=()=>{root.hidden=true;$('#menu').hidden=true;bar.hidden=false;label()};
 const out=()=>{ff=0;const f=$('#gask');if(f)f.remove()};
 hallUI=on=>{out();root.hidden=true;$('#menu').hidden=true;bar.hidden=!on;if(on)label()};const title0=toTitle;toTitle=function(){out();title0();menu()};
 function home(){if(PAUSED)setPause(false);toTitle()}
 function menu(){show();const at=G.guest.story,on=at!=null&&at>=0;
  root.append(el('h2','',__EN?'Before the Snow Melts':'在雪融化之前'),el('p','sub','一个曼大机器人专业的学生做的小游戏：平安夜错过末班车，两个同学一起穿过暴风雪里的曼彻斯特。这是访客版：剧情和游戏跟正式版一样，一样都没少，只是你不会受伤，也不会输。不会把任何成绩或存档传到网上。'));
  const b=btn('big','',()=>on?goOn():fresh());b.append(el('b','',on?'接着玩':'开始'),el('span','',on?`第 ${at} 章`:'完整的故事，大约几个小时，自动存档，可以分几次玩'));root.append(b);
  root.append(el('p','sub','提示会替你走下一步，按住就一直走到过关。对白可以一键跳到下一个游戏，每个游戏也都能跳过。'));
  const r=el('div','row');r.append(btn('btn','任选一章',()=>openChapters()),btn('btn','回忆游戏厅',()=>openHall()));if(on)r.append(btn('btn','从头开始',()=>fresh()));r.append(btn('btn','⚙ 设置',()=>openSettings()));root.append(r)}
 function end(){show();const b=el('div','box'),r=el('div','row');r.append(btn('btn main','回到目录',()=>home()),btn('btn','任选一章',()=>openChapters()),btn('btn','回忆游戏厅',()=>openHall()));
  b.append(el('h2','','谢谢你来玩'),el('p','d','故事到这里就结束了。钟又走起来了，雪也快化了。'),hallLamps(),r,el('p','foot','一个曼大 Robotics 学生做的小游戏 —— Dream'));root.append(b)}
 function fresh(){runReset();G.run.full=false;G.mem=[];G.clues=[];G.about=[];G.fails=0;G.sub=null;G.chSnap=null;startCh(0)}
 function goOn(){G.last=G.guest.story;startCh(G.last)}
 // before the tree of fields and the map of universities: whose light is it? Teachers and visitors answer too, or leave it out
 function ask(){return new Promise(res=>{const f=el('form');f.id='gask';const inp=(t,v,ph,list)=>{const l=el('label','',t),i=el('input');i.maxLength=60;i.value=v||'';i.placeholder=ph;i.autocomplete='off';if(list)i.setAttribute('list',list);l.append(i);f.append(l);return i};
  f.append(el('h3','','把你的灯也挂上去'));const m=inp('你的专业或研究领域',G.major,'Robotics'),s=inp('你在哪里读书或工作',G.school,'University of Manchester',($('#pickSchool')||f).getAttribute('list'));f.append(el('p','','读书、教书、做研究都可以。只存在这台设备上，不会上传。'));
  const r=el('div','row'),done=()=>{f.remove();BT.touchKeys&&BT.touchKeys(null);res()};BT.touchKeys&&BT.touchKeys({joy:false,esc:null});r.append(btn('btn','跳过',done));const ok=el('button','btn main','挂上去');r.append(ok);f.append(r);f.onsubmit=e=>{e.preventDefault();G.major=m.value.trim();G.school=s.value.trim();save();done()};
  for(const k of ['keydown','keyup','pointerdown'])f.addEventListener(k,e=>e.stopPropagation());$('#dlg').after(f);if(!COARSE)m.focus()})}
 BT.guest={ask};
 const next0=nextCh;nextCh=BT.nextCh=function(n){G.guest.story=n;return next0(n)};
 const start0=startCh;startCh=function(n){out();G.guest.story=n;hide();return start0(n)};window.__go=startCh;
 showResult=function(){$('#endtx').hidden=true;G.done=false;out();G.guest.story=null;save();title0();end()};showBoard=function(){};
 const live=()=>{const p=window.__ph;if(!p||$('#ph').hidden)return[];return p.scene.scenes.filter(s=>s.scene.key!=='Boot'&&s.sys.settings.status>=2&&s.sys.settings.status<=7)};
 const top=()=>{const L=live();return L.find(s=>OVER.includes(s.scene.key))||L[L.length-1]},over=s=>!!s&&OVER.includes(s.scene.key);
 const quiz=()=>UI.choice?live().find(s=>s.scene.key==='Archive'&&s.stepFn):null; // a question of the memory lock, not a choice in the story
 // ---- the skip button: the talking, the game you are in, or on to the next part of the story ----
 // -> {t:'talk'|'game'|'step'|'go', f} or null when there is nothing to skip (a picture, a fade)
 function act(){if($('#gask'))return null;const z=quiz();if(z)return{t:'game',f:()=>z.helpStep()};const s=top();
  if(over(s))return{t:STEP.includes(s.scene.key)?'step':'game',f:()=>{if(s.scene.key!=='Arcade')s.finish();else if(s.res)s.closeResult(false);else{s.played=true;s.leave()}}};
  if(UI.active()||!$('#cg').hidden)return{t:'talk',f:forward};if(!s)return null;
  if(s.scene.key==='Journey')return{t:'go',f:()=>{const n=G.jrNext;G.jrNext=null;startCh(n==null?Math.min(9,G.last+1):n)}};
  const k=s.skipGame&&s.skipGame();return k?k.go?{t:'go',f:k.go}:{t:'game',f:k}:null}
 // skip the talking: every line, picture and story choice (the first answer) until there is something to play
 let ff=0;
 function forward(){const id=ff=Date.now();let calm=0,idle=0;const iv=setInterval(()=>{if(ff!==id){clearInterval(iv);return}if(PAUSED)return;
   if($('#gask')||quiz()||over(top())){ff=0}
   else if(UI.choice){UI.pick(0);calm=idle=0}else if(UI.lines){UI.skipAll();calm=idle=0}
   else if(!$('#cg').hidden){$('#cg').click();calm=0;idle++}
   else{const a=act();if(a&&++calm>4)ff=0;else if(!a)calm=0;if(++idle>150)ff=0}
   if(!ff){clearInterval(iv);label()}},120)}
 // ---- the hint button: the next correct step where the scene can do one, else a written hint ----
 const helper=()=>{if($('#gask'))return null;const z=quiz();if(z)return{s:z,f:()=>z.helpStep()};if(UI.active()||ff)return null;const s=top();if(!s||STEP.includes(s.scene.key))return null;
  if(s.helpStep&&(!s.helpOk||s.helpOk()))return{s:s.mini||s.mg||s,f:()=>s.helpStep()};if(over(s)||!hintScene0())return null;
  return{f:()=>{const t=nextHint();if(t)hint(t,12)}}};
 let helpT=0,held=false,rep=0;
 function help(){const h=helper();if(h){helpT=Date.now();AU.sfx('page',.25);h.f()}return h}
 // holding the button (or H) keeps going, but only inside the game it started in
 const letGo=()=>{clearInterval(rep);rep=0};
 bHint.addEventListener('pointerdown',e=>{letGo();held=false;const h0=helper();if(!h0||!h0.s)return;const t0=Date.now();rep=setInterval(()=>{if(Date.now()-t0<450)return;const h=helper();if(!h){return}if(h.s!==h0.s){letGo();return}held=true;help()},170)});
 for(const k of ['pointerup','pointercancel','blur'])addEventListener(k,letGo);bHint.addEventListener('pointerleave',letGo);bHint.addEventListener('contextmenu',e=>e.preventDefault());
 addEventListener('keydown',e=>{if(e.code!=='KeyH'||PAUSED||bar.hidden||/INPUT|TEXTAREA/.test(e.target.tagName||''))return;e.stopImmediatePropagation();if(e.repeat){const h=helper();if(!h||!h.s||Date.now()-helpT<170)return}help()},true);
 // letting go of a long press on the hint button must not press the skip button that has moved under the finger
 let own=false;addEventListener('pointerdown',e=>{own=bSkip.contains(e.target)},true);bSkip.addEventListener('click',e=>{if(e.detail&&!own){e.stopImmediatePropagation();e.preventDefault()}},true);
 function label(){bHint.style.visibility=helper()?'':'hidden';const a=ff?{t:'ff'}:act();bar.classList.toggle('side',!!a&&a.t==='step');bSkip.style.visibility=a?'':'hidden';if(a)bSkip.textContent={ff:'正在跳过对白…',talk:'跳到下一个游戏 ▶',step:'跳过这一步 ▶',game:'跳过这个小游戏 ▶',go:'去下一段剧情 ▶'}[a.t]}
 setInterval(()=>{if(!bar.hidden)label()},200);
 function skip(){if(PAUSED)setPause(false);if(ff){ff=0;label();return}const a=act();if(a)a.f();label()}
 menu();
})()}
