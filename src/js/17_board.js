// ===== run stats, score and the friends' leaderboard =====
// Embedded version: shared board in the host page's database (one best entry per player).
// Anywhere else (GitHub Pages, a local file): a board kept only on this device.
const BOARD={db:null,uid:null,rows:[],live:false,local:[],tab:null};
const DRANK={story:0,normal:1,hard:2};
// one shared board for everyone: difficulty is a score multiplier, not a separate list
const DMULT={story:.8,normal:1,hard:1.25};
// a run is ranked at the easiest difficulty it was ever played on, so switching mid-run can't game the board
function runDiff(){return (G.run&&G.run.diff)||G.diff||'normal'}
function noteDiff(){if(!G.run)return;const d=G.diff||'normal';if(!G.run.diff||DRANK[d]<DRANK[G.run.diff])G.run.diff=d;save()}
function runReset(){G.run={play:0,perf:0,joints:0,full:true,diff:G.diff||'normal',hint0:G.hintN||0};G.skills=[];G.skillLv={};G.bond=0;G.festQ={};G.trainKill=0;G.bestRank=0;G.coins=0;G.items=[];G.q={};G.food={};G.testimony=[];G.cho={};G.eq={};G.chSnap=null;G.harmony=0;G.duets=0;G.jr=jrNew();G.jrStart=null;save()}
function runScore(){const r=G.run||{play:0,perf:0,joints:0},mem=G.mem.length,fails=G.fails||0;
 const parts=[['难度 · '+(DIFF[runDiff()]||DIFF.normal).n+'（按整局最低难度算系数：故事 ×0.8 · 标准 ×1 · 挑战 ×1.25）',0],['基础分',5000],...((G.run&&G.run.full&&(G.hintN||0)-(G.run.hint0||0)>0)?[['用了提示 ×'+((G.hintN||0)-(G.run.hint0||0)),-150*((G.hintN||0)-(G.run.hint0||0))]]:[]),...(G.run&&G.run.full?[['用时 '+Math.round((r.play||0)/60)+' 分钟（越快加分越多）',Math.floor(Math.max(0,10800-(r.play||0))/60)*30]]:[]),['纪念品 ×'+mem,mem*500],['完美同步 ×'+r.perf,r.perf*120],['同步合击 ×'+r.joints,r.joints*40],['线索 ×'+(G.clues||[]).length,(G.clues||[]).length*250],['隐藏成就 ×'+(G.ach||[]).length,(G.ach||[]).length*300],['推理正确 ×'+((G.run&&G.run.deduce)||0),((G.run&&G.run.deduce)||0)*300],['记忆锁',((G.run&&G.run.memg)||0)*100],['用时奖励',Math.round(1000*Math.exp(-(r.play||0)/3600))],['击败敌人',Math.round(((G.run&&G.run.pts)||0)/2)],['射击摊',Math.round(((G.run&&G.run.shoot)||0)/5)],['了解 Dream '+((G.run&&G.run.quiz)||0)+'/6',((G.run&&G.run.quiz)||0)*150],['失误 ×'+fails,-Math.min(3000,fails*60)]];
 {const base=Math.max(0,parts.reduce((a,p)=>a+p[1],0)),m=DMULT[runDiff()]||1;if(m!==1)parts.push(['难度系数 ×'+m,Math.round(base*(m-1))])}
 return{parts,total:Math.max(0,parts.reduce((a,p)=>a+p[1],0)),mins:Math.round(r.play/60)}}
function lbLoadLocal(){try{BOARD.local=JSON.parse(localStorage.getItem('btsm-lb'+(window.__GUEST?'-guest':''))||'[]')}catch(e){BOARD.local=[]}}
function lbSaveLocal(){try{localStorage.setItem('btsm-lb'+(window.__GUEST?'-guest':''),JSON.stringify(BOARD.local.slice(0,20)))}catch(e){}}
// GitHub Pages build: a shared board kept in Dream's Google Sheet (Apps Script web app, tools/leaderboard.gs)
const SHEET_URL='https://script.google.com/macros/s/AKfycbwn3pQwjbcafYPGYYFbiBeoEhEg-nwpEHXnexpQLFh77hbKrf_u0rBvoiw0zh65z9tQ/exec';
function sheetUid(){let u='';try{u=localStorage.getItem('btsm-uid')||''}catch(e){}if(!u){u='p'+Math.random().toString(36).slice(2,12)+Date.now().toString(36);try{localStorage.setItem('btsm-uid',u)}catch(e){}}return u}
function sheetRows(list){const by={};for(const r of list||[]){if(!r||!r.id)continue;const o=by[r.id]||(by[r.id]={id:String(r.id),name:String(r.name||''),d:{}});o.name=String(r.name||o.name);o.d[r.diff]={score:+r.score||0,mins:+r.mins||0,mem:+r.mem||0,fails:+r.fails||0,at:+r.at||0}}return Object.values(by)}
async function sheetLoad(q){const r=await fetch(SHEET_URL+'?'+(q||'a=list'),{redirect:'follow'});const j=await r.json();if(!j||!j.ok)throw new Error('sheet');BOARD.rows=sheetRows(j.rows);BOARD.live=true;renderBoard()}
async function boardInit(){lbLoadLocal();renderBoard();
 if((!window.claude||!window.claude.use)&&SHEET_URL&&!LOCAL){BOARD.sheet=true;BOARD.uid=sheetUid();try{await sheetLoad()}catch(e){BOARD.live=false}return}
 if(!window.claude||!window.claude.use)return;
 try{const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;
  BOARD.db=db;BOARD.uid=await user.id();BOARD.live=true;renderBoard();
  db.collection('scores').limit(300).onSnapshot(s=>{BOARD.rows=s.docs.map(d=>Object.assign({id:d.id},d.data()));renderBoard()},()=>{})}catch(e){}}
// each player keeps one best entry per difficulty: {name, d:{story|normal|hard:{score,mins,mem,fails,at}}}
function entries(r){const out=[];if(r.d&&typeof r.d==='object'){for(const k in DRANK){const e=r.d[k];if(e&&typeof e.score==='number')out.push(Object.assign({diff:k,name:r.name,id:r.id},e))}}else if(typeof r.score==='number')out.push({diff:r.diff||'normal',name:r.name,id:r.id,score:r.score,mins:r.mins,mem:r.mem,fails:r.fails,at:r.at});return out}
async function submitScore(name){const sc=runScore(),dk=runDiff(),nm=String(name||'').trim().slice(0,20)||'匿名同学',e={score:sc.total,mins:sc.mins,mem:G.mem.length,fails:G.fails||0,at:Date.now(),ch:Object.fromEntries(Object.entries((G.run&&G.run.ch)||{}).map(([k,v])=>[k,Math.round(v/60)]))};
 if(BOARD.live&&BOARD.sheet){try{await sheetLoad(new URLSearchParams({a:'submit',id:BOARD.uid,name:nm,diff:dk,score:e.score,mins:e.mins,mem:e.mem,fails:e.fails}).toString());return'ok'}catch(_){BOARD.live=false}}
 if(BOARD.live&&BOARD.uid){const mine=BOARD.rows.find(r=>r.id===BOARD.uid);const d={};if(mine)for(const x of entries(mine))d[x.diff]={score:x.score,mins:x.mins|0,mem:x.mem|0,fails:x.fails|0,at:x.at|0,ch:x.ch||{}};
  if(d[dk]&&d[dk].score>=e.score&&mine.name===nm)return'kept';if(!d[dk]||d[dk].score<e.score)d[dk]=e;
  try{await BOARD.db.doc('scores/'+BOARD.uid).set({name:nm,d,at:Date.now()});return'ok'}catch(e){return'denied'}}
 const row=Object.assign({name:nm,diff:dk},e);
 BOARD.local.push(row);BOARD.local.sort((a,b)=>b.score-a.score);lbSaveLocal();renderBoard();return'local'}
const LB_NPC=[{npc:1,name:'老陈',score:9200,mem:6,mins:150},{npc:1,name:'摆摊的奶奶',score:7400,mem:5,mins:170},{npc:1,name:'小黄鸭',score:5600,mem:3,mins:190}];
function renderBoard(){document.querySelectorAll('.lbList').forEach(box=>{box.innerHTML='';
 const all=BOARD.live?BOARD.rows.flatMap(entries):BOARD.local.map(r=>Object.assign({diff:r.diff||'normal'},r));const best={};for(const r of all){const k=r.id||r.name;if(!best[k]||r.score>best[k].score)best[k]=r}const real=Object.values(best).sort((a,b)=>b.score-a.score);
 // until three real players have finished, three people from the game keep the board company. They carry no rank number and never count for the prizes (rankOf only looks at real entries).
 const rows=real.length>=3?real:real.concat(LB_NPC).sort((a,b)=>b.score-a.score);
 if(!rows.length){const w=document.createElement('div');w.className='lbEmptyBox';const im=document.createElement('img');im.alt='';const IMG=window.K_IMG||{};if(IMG.hSnowman)im.src=IMG.hSnowman;const p=document.createElement('p');p.className='lbEmpty';p.textContent=(BOARD.live?'还没有人上榜。通关后留下你的名字吧。':'这台设备上还没有记录。');w.append(im,p);box.appendChild(w);return}
 let n=0;rows.slice(0,10).forEach(r=>{const npc=!!r.npc,i=npc?-1:n++;const li=document.createElement('div');li.className='lbRow'+(npc?' npc':i<3?' r'+(i+1):'')+(BOARD.live&&r.id===BOARD.uid?' me':'');
  [npc?'·':String(i+1),String(r.name||'匿名同学')+' · '+(npc?'镇上的居民':(DIFF[r.diff]||DIFF.normal).n),String(r.score|0),(r.mem|0)+' 件 · '+(r.mins|0)+' 分钟'].forEach((t,k)=>{const s=document.createElement('span');s.textContent=t;li.appendChild(s)});box.appendChild(li)})});
 document.querySelectorAll('.lbNote').forEach(n=>{n.textContent=BOARD.live?'同学们共用一份排行榜，每人保留最好成绩；难度高的分数有加成（故事 ×0.8 · 标准 ×1 · 挑战 ×1.25）。':'暂时连不上共享排行榜，这份榜单先保存在这台设备上。'})}
function showBoard(){$('#lbPanel').hidden=false;renderBoard();renderRewards(null);if(BOARD.sheet)sheetLoad().catch(()=>{})}

// ---- 想家地图 & 许愿树: everyone's home pin, a memory of home, a Christmas wish and the tree they drew ----
const HOMES={list:[],mode:'local'};
function homesLocal(){try{return JSON.parse(localStorage.getItem('btsm-homes'+(window.__GUEST?'-guest':''))||'[]')}catch(e){return[]}}
function homeClean(r){return{id:String(r.id||''),name:String(r.name||'').slice(0,20),city:String(r.city||'').slice(0,30),lat:+r.lat||0,lon:+r.lon||0,msg:String(r.msg||'').slice(0,120),wish:String(r.wish||'').slice(0,120),tree:(+r.tree|0)%3,at:+r.at||0,major:String(r.major||'').slice(0,40),school:String(r.school||'').slice(0,60)}}
async function homesLoad(){
 if(!LOCAL&&(!window.claude||!window.claude.use)&&SHEET_URL){try{const r=await fetch(SHEET_URL+'?a=homes',{redirect:'follow'});const j=await r.json();if(j&&j.ok&&Array.isArray(j.homes)){HOMES.mode='sheet';HOMES.list=j.homes.map(homeClean);return HOMES.list}}catch(e){}}
 if(window.claude&&window.claude.use){try{const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(db&&user){HOMES.db=db;HOMES.uid=await user.id();const s=await db.collection('homes').limit(300).get();HOMES.mode='db';HOMES.list=s.docs.map(d=>homeClean(Object.assign({},d.data(),{id:d.id})));return HOMES.list}}catch(e){}}
 HOMES.mode='local';HOMES.list=homesLocal().map(homeClean);return HOMES.list}
function homeMine(){const id=HOMES.mode==='db'?HOMES.uid:sheetUid();return HOMES.list.find(r=>r.id===id)||homesLocal().map(homeClean).find(r=>r.id==='me')||null}
async function homeSave(part){const mine=homeMine()||{};const rec=homeClean(Object.assign({},mine,part,{at:Date.now(),major:String(G.major||'Robotics').trim().slice(0,40),school:String(G.school||'').trim().slice(0,60)||'曼彻斯特大学 University of Manchester'}));
 const loc=homesLocal().filter(r=>r.id!=='me');loc.push(Object.assign({},rec,{id:'me'}));try{localStorage.setItem('btsm-homes'+(window.__GUEST?'-guest':''),JSON.stringify(loc))}catch(e){}
 if(HOMES.mode==='sheet'){rec.id=sheetUid();try{const q=new URLSearchParams({a:'home',id:rec.id,name:rec.name,city:rec.city,lat:rec.lat.toFixed(2),lon:rec.lon.toFixed(2),msg:rec.msg,wish:rec.wish,tree:String(rec.tree),major:rec.major,school:rec.school});const r=await fetch(SHEET_URL+'?'+q.toString(),{redirect:'follow'});const j=await r.json();if(j&&j.ok&&Array.isArray(j.homes))HOMES.list=j.homes.map(homeClean);return'ok'}catch(e){return'local'}}
 if(HOMES.mode==='db'){rec.id=HOMES.uid;try{const{id,...d}=rec;await HOMES.db.doc('homes/'+HOMES.uid).set(d);HOMES.list=HOMES.list.filter(r=>r.id!==rec.id).concat([rec]);return'ok'}catch(e){return'denied'}}
 rec.id='me';HOMES.list=HOMES.list.filter(r=>r.id!=='me').concat([rec]);return'local'}
// ---- what each place on the board wins (real gifts from Dream — edit here) ----
const REWARDS=[{top:1,t:'第 1 名 · 末班车冠军',g:'Dream 请你吃一顿牛排'},{top:3,t:'第 2–3 名 · 最佳搭档',g:'Dream 请你喝一杯饮料'},{top:1e9,t:'所有通关的人',g:'一份写给你的圣诞祝福——谢谢你陪这趟夜路走到最后。Merry Christmas!'}];
const BONUS=[];
const TEACHER_NOTE=[]; // no dedication page: this is simply a game made by a UoM Robotics student
const CLAIM='排行榜会一直更新，所有玩家都可以参加。得奖了就截图这一页，发邮件给 Dream 领取：',MAIL='shine574269@163.com';
function tierOf(rank){return REWARDS.find(r=>rank<=r.top)}
function rankOf(name,score,diff){const all=BOARD.live?BOARD.rows.flatMap(entries):BOARD.local.map(r=>Object.assign({diff:r.diff||'normal'},r));const rows=all.filter(r=>r.diff===diff).sort((a,b)=>b.score-a.score);const i=rows.findIndex(r=>(r.name||'')===name&&(r.score|0)===(score|0));return i>=0?i+1:rows.filter(r=>r.score>score).length+1}
function rewardsHTML(rank){const box=document.createElement('div');box.className='rw';const h=document.createElement('h4');h.textContent='排行榜礼物';box.appendChild(h);const my=rank?tierOf(rank):null;
 for(const r of REWARDS){const row=document.createElement('div');row.className='rwRow'+(my===r?' me':'');const a=document.createElement('b');a.textContent=r.t;const b=document.createElement('span');b.textContent=r.g;row.append(a,b);box.appendChild(row)}
 for(const x of BONUS){const row=document.createElement('div');row.className='rwRow bonus'+((G.ach||[]).includes(x.ach)?' me':'');const a=document.createElement('b');a.textContent='彩蛋 · '+x.t;const b=document.createElement('span');b.textContent=x.g;row.append(a,b);box.appendChild(row)}
 const c=document.createElement('p');c.className='rwClaim';c.textContent=CLAIM;{const m=document.createElement('a');m.href='mailto:'+MAIL;m.textContent=MAIL;c.appendChild(m)}box.appendChild(c);
 const t=document.createElement('div');t.className='rwTeach';t.hidden=!TEACHER_NOTE.length;TEACHER_NOTE.forEach((x,i)=>{const e=document.createElement(i?'p':'h4');e.textContent=x;t.appendChild(e)});box.appendChild(t);return box}
function renderRewards(rank){document.querySelectorAll('#lbPanel .rwBox').forEach(b=>{b.innerHTML='';b.appendChild(rewardsHTML(rank))})}
// ---- "how well do you know Dream?" quiz ----
const QUIZ=[['Dream 的生日是哪一天？',['4 月 8 日','4 月 18 日','3 月 28 日'],0],['Dream 是什么星座？',['双鱼座','白羊座','金牛座'],1],['Dream 绝对不吃的是？',['青椒','香菜','蒜'],1],['Dream 最爱玩、也爱看比赛的游戏是？',['无畏契约','英雄联盟','CS2'],0],['Dream 的怀表一直停在几点？',['03:47','03:17','03:07'],1],['这么冷的天，Dream 最想吃什么？',['白菜炒年糕','麻辣香锅','番茄牛腩'],0]];
async function runQuiz(forRun){const tok=sceneTok;let ok=0;
 await say(['yao|走之前，来个小测验。','yao|看看你今晚到底有没有认真听我说话。']);
 for(const [q,opts,ans] of QUIZ){if(!alive(tok))return;await say(['yao|'+q]);const c=await choose(opts);if(c===ans){ok++;AU.sfx('pickup',.6);bark(pick(['对！','可以啊，记住了。','没错～']),'yao',1.6)}else{AU.sfx('miss');bark('错啦——是「'+opts[ans]+'」。','yao',2)}await wait(.5)}
 if(!alive(tok))return;
 await say([ok===QUIZ.length?'yao|全对？！……你是不是偷偷做过功课。':ok>=4?'yao|'+ok+' 题。还不错嘛，今晚没白走。':ok>=2?'yao|'+ok+' 题……下次一起打瓦的时候，再多了解一点吧。':'yao|'+ok+' 题？！我们刚才一起跑了一整晚诶。']);
 G.quizBest=Math.max(G.quizBest||0,ok);if(ok===QUIZ.length)addAch('dreamquiz');if(forRun&&G.run&&G.run.quiz===undefined)G.run.quiz=ok;save();return ok}
