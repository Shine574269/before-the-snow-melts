// ===== run stats, score and the friends' leaderboard =====
// Claude-hosted version: shared board in the artifact's db (one best entry per player).
// Anywhere else (GitHub Pages, a local file): a board kept only on this device.
const BOARD={db:null,uid:null,rows:[],live:false,local:[],tab:null};
const DRANK={story:0,normal:1,hard:2};
// a run is ranked at the easiest difficulty it was ever played on, so switching mid-run can't game the board
function runDiff(){return (G.run&&G.run.diff)||G.diff||'normal'}
function noteDiff(){if(!G.run)return;const d=G.diff||'normal';if(!G.run.diff||DRANK[d]<DRANK[G.run.diff])G.run.diff=d;save()}
function runReset(){G.run={play:0,perf:0,joints:0,full:true,diff:G.diff||'normal'};G.skills=[];G.skillLv={};G.bond=0;G.bestRank=0;G.coins=0;G.items=[];G.q={};G.food={};G.testimony=[];G.cho={};G.eq={};G.chSnap=null;G.harmony=0;G.duets=0;G.jr=jrNew();G.jrStart=null;save()}
function runScore(){const r=G.run||{play:0,perf:0,joints:0},mem=G.mem.length,fails=G.fails||0;
 const parts=[['难度 · '+(DIFF[runDiff()]||DIFF.normal).n+'（按整局最低难度计榜）',0],['基础分',5000],['纪念品 ×'+mem,mem*500],['完美同步 ×'+r.perf,r.perf*120],['同步合击 ×'+r.joints,r.joints*40],['线索 ×'+(G.clues||[]).length,(G.clues||[]).length*250],['隐藏成就 ×'+(G.ach||[]).length,(G.ach||[]).length*300],['推理正确 ×'+((G.run&&G.run.deduce)||0),((G.run&&G.run.deduce)||0)*300],['记忆锁',((G.run&&G.run.memg)||0)*100],['用时奖励',Math.round(1000*Math.exp(-(r.play||0)/3600))],['击败敌人',Math.round(((G.run&&G.run.pts)||0)/2)],['射击摊',Math.round(((G.run&&G.run.shoot)||0)/5)],['了解 Dream '+((G.run&&G.run.quiz)||0)+'/6',((G.run&&G.run.quiz)||0)*150],['失误 ×'+fails,-Math.min(3000,fails*60)]];
 return{parts,total:Math.max(0,parts.reduce((a,p)=>a+p[1],0)),mins:Math.round(r.play/60)}}
function lbLoadLocal(){try{BOARD.local=JSON.parse(localStorage.getItem('btsm-lb')||'[]')}catch(e){BOARD.local=[]}}
function lbSaveLocal(){try{localStorage.setItem('btsm-lb',JSON.stringify(BOARD.local.slice(0,20)))}catch(e){}}
async function boardInit(){lbLoadLocal();renderBoard();
 if(!window.claude||!window.claude.use)return;
 try{const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;
  BOARD.db=db;BOARD.uid=await user.id();BOARD.live=true;renderBoard();
  db.collection('scores').limit(300).onSnapshot(s=>{BOARD.rows=s.docs.map(d=>Object.assign({id:d.id},d.data()));renderBoard()},()=>{})}catch(e){}}
// each player keeps one best entry per difficulty: {name, d:{story|normal|hard:{score,mins,mem,fails,at}}}
function entries(r){const out=[];if(r.d&&typeof r.d==='object'){for(const k in DRANK){const e=r.d[k];if(e&&typeof e.score==='number')out.push(Object.assign({diff:k,name:r.name,id:r.id},e))}}else if(typeof r.score==='number')out.push({diff:r.diff||'normal',name:r.name,id:r.id,score:r.score,mins:r.mins,mem:r.mem,fails:r.fails,at:r.at});return out}
async function submitScore(name){const sc=runScore(),dk=runDiff(),nm=String(name||'').trim().slice(0,12)||'匿名同学',e={score:sc.total,mins:sc.mins,mem:G.mem.length,fails:G.fails||0,at:Date.now(),ch:Object.fromEntries(Object.entries((G.run&&G.run.ch)||{}).map(([k,v])=>[k,Math.round(v/60)]))};
 if(BOARD.live&&BOARD.uid){const mine=BOARD.rows.find(r=>r.id===BOARD.uid);const d={};if(mine)for(const x of entries(mine))d[x.diff]={score:x.score,mins:x.mins|0,mem:x.mem|0,fails:x.fails|0,at:x.at|0,ch:x.ch||{}};
  if(d[dk]&&d[dk].score>=e.score&&mine.name===nm)return'kept';if(!d[dk]||d[dk].score<e.score)d[dk]=e;
  try{await BOARD.db.doc('scores/'+BOARD.uid).set({name:nm,d,at:Date.now()});return'ok'}catch(e){return'denied'}}
 const row=Object.assign({name:nm,diff:dk},e);
 BOARD.local.push(row);BOARD.local.sort((a,b)=>b.score-a.score);lbSaveLocal();renderBoard();return'local'}
function renderBoard(){const tab=BOARD.tab||runDiff();document.querySelectorAll('.lbList').forEach(box=>{box.innerHTML='';
 const tabs=document.createElement('div');tabs.className='lbTabs';for(const k in DRANK){const b=document.createElement('button');b.textContent=DIFF[k].n;b.className=k===tab?'on':'';b.onclick=ev=>{ev.stopPropagation();BOARD.tab=k;renderBoard()};tabs.appendChild(b)}box.appendChild(tabs);
 const all=BOARD.live?BOARD.rows.flatMap(entries):BOARD.local.map(r=>Object.assign({diff:r.diff||'normal'},r));const rows=all.filter(r=>r.diff===tab).sort((a,b)=>b.score-a.score);
 if(!rows.length){const w=document.createElement('div');w.className='lbEmptyBox';const im=document.createElement('img');im.alt='';const IMG=window.K_IMG||{};if(IMG.hSnowman)im.src=IMG.hSnowman;const p=document.createElement('p');p.className='lbEmpty';p.textContent=(BOARD.live?'「'+DIFF[tab].n+'」难度还没有人上榜。通关后留下你的名字吧。':'这台设备上还没有「'+DIFF[tab].n+'」难度的记录。');w.append(im,p);box.appendChild(w);return}
 rows.slice(0,10).forEach((r,i)=>{const li=document.createElement('div');li.className='lbRow'+(i<3?' r'+(i+1):'')+(BOARD.live&&r.id===BOARD.uid?' me':'');
  [String(i+1),String(r.name||'匿名同学'),String(r.score|0),(r.mem|0)+' 件 · '+(r.mins|0)+' 分钟'].forEach((t,k)=>{const s=document.createElement('span');s.textContent=t;li.appendChild(s)});box.appendChild(li)})});
 document.querySelectorAll('.lbNote').forEach(n=>{n.textContent=BOARD.live?'同学们共用的排行榜，每人保留最好成绩。':'这份榜单只保存在这台设备上。在 Claude 分享链接里玩，才能和同学们共用一份排行榜。'})}
function showBoard(){$('#lbPanel').hidden=false;renderBoard()}
// ---- "how well do you know Dream?" quiz ----
const QUIZ=[['Dream 的生日是哪一天？',['4 月 8 日','12 月 24 日','10 月 1 日'],0],['Dream 是什么星座？',['双鱼座','白羊座','天蝎座'],1],['Dream 绝对不吃的是？',['辣椒','香菜','香肠'],1],['Dream 最爱玩、也爱看比赛的游戏是？',['无畏契约','俄罗斯方块','开心消消乐'],0],['Dream 的怀表一直停在几点？',['23:58','04:08','00:00'],1],['这么冷的天，Dream 最想吃什么？',['超辣拉面','冰淇淋','沙拉'],0]];
async function runQuiz(forRun){const tok=sceneTok;let ok=0;
 await say(['yao|走之前，来个小测验。','yao|看看你今晚到底有没有认真听我说话。']);
 for(const [q,opts,ans] of QUIZ){if(!alive(tok))return;await say(['yao|'+q]);const c=await choose(opts);if(c===ans){ok++;AU.sfx('pickup',.6);bark(pick(['对！','可以啊，记住了。','没错～']),'yao',1.6)}else{AU.sfx('miss');bark('错啦——是「'+opts[ans]+'」。','yao',2)}await wait(.5)}
 if(!alive(tok))return;
 await say([ok===QUIZ.length?'yao|全对？！……你是不是偷偷做过功课。':ok>=4?'yao|'+ok+' 题。还不错嘛，今晚没白走。':ok>=2?'yao|'+ok+' 题……下次一起打瓦的时候，再多了解一点吧。':'yao|'+ok+' 题？！我们刚才一起跑了一整晚诶。']);
 G.quizBest=Math.max(G.quizBest||0,ok);if(forRun&&G.run&&G.run.quiz===undefined)G.run.quiz=ok;save();return ok}
