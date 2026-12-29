// ===== 回忆游戏厅: after the ending, every game of the night on its own, as often as you like =====
// A game from the hall runs on a copy of the save (REP, see 99y_update.js), so coins, items and story choices never change.
// Only records (HALLREC), arcade scores, the difficulty and the volume are kept. The story around a game is skipped (say / card / cg / choose
// answer at once), and the scenes ask BT.hall where to start and tell it when their game is over:
//   BT.hall.at      which part of a chapter scene to open ('pid', 'ring', 'snow', ...), or '' for the scene as it is
//   BT.hall.end(o)  the game is over; o = {score, note}
//   BT.hall.back()  left before the end
// A new game in the story needs a line in HALLG; if it lives inside a chapter scene, that scene also needs an `at` entry.
// sc: Phaser scene, at: part of it, d: data for the scene, mode: a mode of 18_modes.js, t: keep the best time, talk: keep its lines
const HALLG=[
 [0,'pid','修电路板','转电线，让电流走到每一盏灯。三块板。',{sc:'Lab',at:'pid',t:1}],
 [0,'bot','圣诞快递','给 TurtleBot 写指令，把礼物都送到。',{sc:'Lab',at:'bot'}],
 [1,'ring','捞小鸭','看准了放钩，金色那只要慢慢收线。',{sc:'Town',at:'ring'}],
 [1,'cracker','拉炮冷笑话','拉响五个拉炮，猜英国人的冷笑话。',{sc:'Town',at:'cracker'}],
 [1,'match','糖果消消乐','三个一样就消掉，一共八关。',{sc:'Arcade',data:{only:'match'}}],
 [2,'roof','屋顶狂奔','换道、跳、滑铲，别让暴风雪追上。',{sc:'Rooftop',t:1}],
 [2,'box','修八音盒','光圈合上的那一刻按下去。',{sc:'Rooftop',at:'box'}],
 [3,'hill','雪坡越野','四段雪坡，飞起来还能翻跟头。',{sc:'HillSled',t:1}],
 [3,'ice','冰湖滑行','一推就滑到底，想好路线再推。',{sc:'IceMaze',t:1}],
 [3,'sledtt','雪橇计时赛','撞到东西只扣分，一口气冲到底。',{mode:'sledtt'}],
 [4,'snow','雪球对决','和 Dream 打雪仗，三局两胜。',{sc:'Festival',at:'snow'}],
 [4,'music','广场音乐会','D F J K 四个键，和 Dream 合奏。',{sc:'Festival',at:'music'}],
 [4,'snake','雪球蛇','吃热可可变长，躲开雪人。',{sc:'Arcade',data:{only:'snake'}}],
 [4,'dance','手势舞','跟着节拍比手势，要用摄像头。',{sc:'Arcade',data:{only:'dance'}}],
 [4,'latin','恰恰','跟着箭头，和 Dream 跳一支恰恰。',{sc:'Latin'}],
 [4,'bump','碰碰车','和 Dream 一队，六十秒撞个痛快。',{sc:'Arcade',data:{only:'bump'}}],
 [4,'dump','包饺子','选馅、捏边、下锅，不赶时间。',{sc:'Dumpling'}],
 [4,'guzheng','古筝《风雪》','中国传统弹拨乐器。弹完整首，还能随便弹。',{sc:'Guzheng'}],
 [4,'fire','放烟花','自己设计三发，和 Dream 一起放。',{sc:'Festival',at:'fire'}],
 [5,'train','列车雪球大作战','放雪球炸弹，清空四节车厢。',{sc:'TrainDef',t:1}],
 [5,'riddle','脑筋急转弯','机器人列车员的八道怪题。',{sc:'Arcade',data:{only:'riddle'}}],
 [5,'math','圣诞奥数','鸡兔同笼又来了，两轮八题。',{sc:'Arcade',data:{only:'math'}}],
 [5,'draughts','国际跳棋','和 Dream 下棋，从残局、中局或开局开始。',{sc:'Draughts'}],
 [6,'surv','暴风雪里找路','看好体温和灯油，跟着灯走到钟楼。',{sc:'Survival',t:1}],
 [6,'link','连连看','两个一样的，最多拐两个弯。',{sc:'Arcade',data:{only:'link'}}],
 [6,'dreamside','番外 · 那几盏灯','操作 Dream，把路灯一盏一盏点亮。',{mode:'dreamside',talk:1}],
 [7,'sewer','地下管道','跑、跳、踩雪团怪，一共四关。',{sc:'Sewer',t:1}],
 [7,'hop','跳礼盒','按住蓄力，松开起跳。',{sc:'Arcade',data:{only:'hop'}}],
 [8,'mirror','钟楼镜廊','两个人，左右两边一起走。',{sc:'Mirror',t:1}],
 [8,'lock','记忆锁','照片、旋律、顺序，还记得那一晚吗？',{sc:'Archive',talk:1}],
 [8,'memory','翻牌记忆','记住位置，翻出一样的两张。',{sc:'Arcade',data:{only:'memory'}}],
 [8,'under','钟楼地下','冰和火一起，打到守卫房。',{sc:'Undercroft',t:1}],
 [8,'endless','地牢无尽','一层接一层，看你能走多深。',{mode:'endless'}],
 [8,'boss','最终战 · 共享心跳','五个阶段，和 Dream 共用一条命。',{mode:'boss'}],
 [9,'cards','对家打牌','和 Dream 一队，三局两胜。',{sc:'Arcade',data:{only:'cards'}}],
 [9,'graph','车窗上的函数','转动参数，画出那颗心。',{sc:'Graph'}]].map(([ch,id,n,d,o])=>Object.assign({ch,id,n,d},o));
let hallUI=()=>{};            // the guest edition hides its own menu and shows its hint and skip buttons (99zz_guest.js)
const hallNow=()=>REP&&REP.hall||HALLM||null,hallQuiet=()=>{const h=hallNow();return !!h&&!h.talk};
const HALLREC=()=>{const h=G.hall=G.hall||{};h.t=h.t||{};h.s=h.s||{};return h};

// ---- playing one game ----
function hallPlay(it){AU.init();$('#hall').hidden=true;$('#hallRes').hidden=true;$('#menu').hidden=true;window.__noClock=false;hallUI(true);
 if(REP)hallDrop();save();REP={hall:it,ch:it.ch,keep:JSON.stringify(G)};
 const dif=HALLREC().diff;if(dif)G.diff=dif;G.last=it.ch;G.sub=null;G.chSnap=null;G.jrNext=null;delete G.jr;G.run={play:0,perf:0,joints:0,full:false};
 if(it.mode){HALLM=it;startMode(it.mode);return} // boss, endless, time trial, Dream's side: they end in modeDone()
 $('#fade').style.transition='none';$('#fade').style.opacity=1;AU.useCustom('c'+it.ch);go(PhaserCh(it.sc,Object.assign({},it.data)));S.isCh=true;$('#pauseBtn').hidden=false;
 if(['Arcade','Dumpling','Guzheng','Draughts','Latin','Graph'].includes(it.sc))fade(0,.4);
 if(['Dumpling','Guzheng','Draughts','Latin'].includes(it.sc)&&BT.touchKeys)BT.touchKeys({joy:false,esc:null})}
// called by replayEnd() with the real save, before it is put back: what a visit to the hall may change
function hallCarry(keep){const h=keep.hall=keep.hall||{};if(G.arcade)keep.arcade=G.arcade;if(G.best)keep.best=G.best;if(G.duoSeen)keep.duoSeen=G.duoSeen;if((G.diff||'normal')!==(h.diff||keep.diff||'normal'))h.diff=G.diff;G.mem=keep.mem.slice()}
function hallDrop(){if(REP&&REP.hall)replayEnd(false);MODE=null;HALLM=null;$('#pTitle').textContent='回到标题';$('#pRestart').textContent='重新开始本章'}
function hallEnd(o={}){const it=hallNow();if(!it||it.mode)return;const t=G.run.play||0;hallDrop();const R=HALLREC(),L=[];
 if(o.note)L.push(o.note);
 if(o.score!=null){const b=R.s[it.id];L.push(o.score+' 分'+(b!=null&&o.score<=b?' · 最高 '+b:''));if(b==null||o.score>b)R.s[it.id]=o.score}
 if(it.t&&t>1&&!window.__GUEST){const b=R.t[it.id];L.push('用时 '+fmtT(t)+(b?t<b?' · 新纪录！之前是 '+fmtT(b):' · 最快 '+fmtT(b):''));if(!b||t<b)R.t[it.id]=t}
 save();hallRoom(false);const p=$('#hallRes'),b=p.querySelector('.box');b.textContent='';b.append(updEl('h3','',it.n),...L.map(x=>updEl('p','',x)));if(!L.length)b.append(updEl('p','','玩完啦。'));
 const r=updEl('div','row'),a=updBtn('btn main','再玩一次',()=>hallPlay(it));r.append(a,updBtn('btn','回游戏厅',()=>openHall()));b.append(r);p.hidden=false;a.focus({preventScroll:true})}
// the pause menu in here: the game itself, and difficulty and gear only where that game uses them
function hallPause(j){const it=hallNow(),b=updEl('div','jr');b.append(updEl('h4','',it.n),updEl('p','',it.d));j.appendChild(b);
 if(['roof','hill','train','surv','sewer','under','endless','boss'].includes(it.id))j.appendChild(diffHTML());
 if(['surv','under','endless','boss'].includes(it.id)&&(G.items||[]).length)j.appendChild(eqHTML())}
function hallBack(){hallDrop();openHall()}

// ---- the room itself: a plain dark background, so the list stays easy to read ----
function HallRoom(){const S={t:0,start(){AU.useCustom('hall');AU.play('arcade',1.2);AU.wind(0);$('#fade').style.transition='opacity .4s';$('#fade').style.opacity=0},
 update(dt){S.t+=dt;if(S.t>.6&&hit('back')&&!$('#hall').hidden)hallLeave()},draw(){ctx.fillStyle='#0a1230';ctx.fillRect(0,0,W,H)}};return S}
function hallRoom(list){$('#pauseBtn').hidden=true;$('#menu').hidden=true;hallUI(false);window.__noClock=false;go(HallRoom);$('#hall').hidden=!list}
function hallLeave(){$('#hall').hidden=true;$('#hallRes').hidden=true;toTitle()}
function openHall(){hallRoom(true);$('#hallRes').hidden=true;buildHall()}
const hallRec=it=>{const R=HALLREC(),b=G.best||{};if(it.mode==='boss')return b.boss?'最快 '+fmtT(b.boss):'';if(it.mode==='endless')return b.endless?'最深第 '+b.endless+' 层':'';if(it.mode==='sledtt')return(b.sledPts?'最高 '+b.sledPts+' 分 · ':'')+(b.sled?'最快 '+fmtT(b.sled):'');
 if(it.sc==='Arcade'){const s=(G.arcade||{})[it.data.only];return s?'最高 '+s+' 分':''}if(R.t[it.id])return '最快 '+fmtT(R.t[it.id]);return R.s[it.id]?'最高 '+R.s[it.id]+' 分':''};
function buildHall(){const l=$('#hall .hlist'),y=l.scrollTop,IMG=window.K_IMG||{};l.textContent='';
 if(!window.__GUEST)l.append(hallInv());
 for(let c=0;c<=9;c++){const h=updEl('h4'),i=new Image();i.alt='';if(IMG[CHICON[c]])i.src=IMG[CHICON[c]];h.append(i,(c?`第 ${c} 章`:'序章')+' · '+CHN[c]);const g=updEl('div','hgrid');
  for(const it of HALLG.filter(x=>x.ch===c)){const b=updBtn('hcard','',()=>hallPlay(it)),r=hallRec(it);b.dataset.id=it.id;b.append(updEl('b','',it.n),updEl('span','',it.d));if(r)b.append(updEl('em','',r));g.append(b)}l.append(h,g)}
 l.scrollTop=y}
// the way to the invincible edition: same page with ?guest, own save, in the language this player reads
function hallInv(){return hallRow('想轻松一点？去无敌版','不会受伤，也不会输。卡住了有提示，也能跳过。关卡和剧情一样不少，存档是分开的。',updBtn('btn','打开无敌版',()=>{try{localStorage.setItem('snowLang-guest',window.__EN?'en':'zh')}catch(e){}const u=new URL(location.href);u.search='?guest&lang='+(window.__EN?'en':'zh')/* embedded on another site (itch.io), storage is not shared with the new tab */;u.hash='';if(!window.open(u.href,'_blank'))location.href=u.href}))}
function hallRow(title,text,button){const d=updEl('div','hinv'),t=updEl('div');t.append(updEl('b','',title),updEl('span','',text));d.append(t,button);return d}
// after the ending: who lit the lamps in chapter 6? Straight into Dream's side of the blizzard (also on the guest edition's last page)
function hallLamps(){return hallRow('想知道那晚的灯，是谁点的吗？','换成 Dream，再走一遍那场风雪。',updBtn('btn','去看看',()=>{$('#lbPanel').hidden=true;if(S)S.ended=false;hallPlay(HALLG.find(x=>x.id==='dreamside'))}))}
// shown under the score at the very end of the story
function hallGate(){const d=updEl('div','hgate');d.append(hallLamps(),hallRow('回忆游戏厅开门了','今晚的每一个游戏，都能单独再玩，想玩几次都行。',updBtn('btn main','去回忆游戏厅',()=>{$('#lbPanel').hidden=true;if(S)S.ended=false;openHall()})),hallInv());return d}

$('#bHall').onclick=()=>{AU.init();openHall()};$('#hallClose').onclick=()=>hallLeave();
// ---- what the scenes see ----
{const now=f=>(...a)=>hallQuiet()?Promise.resolve(0):f(...a);
 // the story is skipped, but "why did that go wrong" (one line of telling, one of comfort) still shows as a passing line
 BT.say=L=>{if(!hallQuiet())return say(L);if(L.length===2&&L[0][0]==='|')bark(L[0].slice(1),'');return Promise.resolve()};
 // nothing earned in here stays, so don't announce it
 {const t0=UI.toast;UI.toast=(a,b)=>{if(hallNow()&&/^(金币|花费|获得|默契)/.test(a))return;t0(a,b)}}
 BT.sayRule=say;BT.card=now(card);BT.choose=now(choose);BT.cg=now(cg);
 Object.defineProperty(BT,'hall',{get:()=>{const h=hallNow();return h&&!h.mode?{at:h.at||'',end:hallEnd,back:hallBack}:null}});
 window.__toTitle=()=>{const h=REP&&REP.hall;if(!h)toTitle();else if(h.sc==='Arcade')hallBack();else hallEnd()}}
if(window.__DEV&&location.hash==='#hall'){G.done=true;const iv=setInterval(()=>{if(window.PH&&!$('#menu').hidden){clearInterval(iv);openHall()}},150)}
