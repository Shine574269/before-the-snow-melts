// ===== replay: New Game+, Boss challenge, endless undercroft, sled time trial, Dream's side of the blizzard =====
let MODE=null,MODEDATA={};
const fmtT=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
function startMode(m){AU.init();MODE=m;MODEDATA={floor:1,kills:0};$('#modes').hidden=true;$('#menu').hidden=true;if(G.run)G.run.full=false;
 const key={boss:'Boss',endless:'Undercroft',sledtt:'Sled',dreamside:'Survival'}[m];go(PhaserCh(key));S.isCh=true;$('#pauseBtn').hidden=false}
function modeDone(m,res){MODE=null;G.best=G.best||{};const b=G.best;let msg='';
 if(m==='boss'){if(!b.boss||res.t<b.boss)b.boss=res.t;msg='用时 '+fmtT(res.t)+' · 最佳 '+fmtT(b.boss)}
 if(m==='endless'){if(!b.endless||res.floor>b.endless)b.endless=res.floor;msg='到达第 '+res.floor+' 层 · 击倒 '+res.kills+' · 最高 '+b.endless+' 层'}
 if(m==='sledtt'){if(!b.sled||res.t<b.sled)b.sled=res.t;msg='用时 '+res.t.toFixed(1)+' 秒 · 最佳 '+b.sled.toFixed(1)+' 秒'}
 if(m==='dreamside'){addAch('dreamside');msg='番外完成'}
 save();const el=$('#ph');if(el)el.hidden=true;window.PH&&window.PH.stop();toTitle();setTimeout(()=>{UI.toast({boss:'Boss 挑战',endless:'地牢无尽',sledtt:'雪橇计时赛',dreamside:'Dream 视角 · 那几盏灯'}[m],msg);openModes()},900)}
function ngPlus(){const keep=JSON.parse(JSON.stringify({items:G.items||[],eq:G.eq||{},coins:G.coins||0,skills:G.skills||[],skillLv:G.skillLv||{}}));const n=(G.ngp||0)+1;
 runReset();Object.assign(G,keep);G.ngp=n;G.run.full=false;G.run.ngp=n;G.mem=[];G.clues=[];G.fails=0;G.done=false;save();$('#modes').hidden=true;startCh(1);setTimeout(()=>UI.toast('New Game+ '+n,'装备、技能和金币都带过来了 · 敌人血量 +'+(30*n)+'% · 本局不计入排行榜'),1500)}
function openModes(){const p=$('#modes'),l=p.querySelector('.mlist');l.textContent='';const b=G.best||{};
 const rows=[['New Game+','带着装备、技能、金币从头再走一遍，敌人更强'+(G.ngp?' · 已完成 '+G.ngp+' 周目':''),ngPlus],
  ['Boss 挑战','直接挑战钟楼大钟，用现在的装备和技能'+(b.boss?' · 最佳 '+fmtT(b.boss):''),()=>startMode('boss')],
  ['地牢无尽','钟楼地下一层接一层，越往下越难，倒下为止'+(b.endless?' · 最高第 '+b.endless+' 层':''),()=>startMode('endless')],
  ['雪橇计时赛','跳过做饭和调参，直接比赛'+(b.sled?' · 最佳 '+b.sled.toFixed(1)+' 秒':''),()=>startMode('sledtt')],
  ['番外 · 那几盏灯','失散的那段时间里，Dream 在做什么？操作 Dream，一盏一盏点亮回来的路',()=>startMode('dreamside')]];
 for(const [n,d,f] of rows){const bt=document.createElement('button');bt.className='mrow';const t=document.createElement('b');t.textContent=n;const s=document.createElement('span');s.textContent=d;bt.append(t,s);bt.onclick=()=>f();l.appendChild(bt)}
 p.hidden=false}
