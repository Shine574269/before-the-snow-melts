// ===== guest edition (index.html?guest, linked as /guest/): for a visitor with little time =====
// Two ways in: the quick story (the whole night in short scenes, with one-press hints for puzzles and nothing that can hurt you),
// or the full story with gentler games. Every game can be skipped and the story
// goes on from there: each scene's skipGame() returns what the skip button should do right now (null while people are talking).
// Own save (see KS in 00_core.js); never reads or writes the shared sheet; no leaderboard. The normal game's rules are unchanged.
if(window.__GUEST){(()=>{
 // The quick story. pre / post: what is said before and after the game (an item without a '|' switches the picture). g: the game,
 // as BT.guest.stop for the scenes; how: shown when the game starts.
 const Q=[
  {t:'实验室的最后一夜',bg:'labBg',mu:'lab',ch:0,sc:'Lab',g:'circuit',
   pre:['|平安夜，晚上十一点。曼彻斯特大学的机器人实验室里只剩你一个人。','|桌上有一块坏掉的电路板。修好它，天花板上那串圣诞灯才会亮。','me|……再试最后一次就走。'],
   how:'点格子转动电线，让电流走到每一个灯泡。想快点过，就一直点上面的「提示」。',
   post:['|最后一格接通，圣诞灯一盏接一盏亮了起来，一路亮到门口。']},
  {t:'最后一趟快递',bg:'labBg',mu:'lab',ch:0,sc:'Lab',g:'bot',
   pre:['|旁边那台 TurtleBot 还亮着灯。它今晚还有最后一趟活：捡起礼物，回到充电桩。','me|写完这段程序就关灯。'],
   how:'↑ ← → 写指令，C 切到子程序 P，F 调用 P，J 运行。一直点「提示」，它会替你把程序写完。',
   post:['|小车停回充电桩，绿灯亮了。','me|晚安，小家伙。','|你抬头看了一眼钟。末班车是 23:48。快跑！']},
  {t:'错过末班车',bg:'station',mu:'meet',ch:2,sc:'Rooftop',g:'roof',
   pre:['|Oxford Road 站。末班车的尾灯刚刚消失在雪里。站台上只剩两个人。','yao|你也是来赶末班车的？','me|……我看起来像赶上了吗？','yao|不像。像刚跑完马拉松，发现终点线被人搬走了。','yao|等等，你是控制课坐第三排的那个吧？我是 Dream。','yao|反正走不了了。圣诞市集还开着，走，我请你喝热苹果汁。','market','|市集上，Dream 顺手替你「赢」走了摊主的镇摊之宝，一只金色小鸭。','|摊主追了出来。摊主身后，暴风雪也追了出来。','run','yao|跑！上屋顶！'],
   how:'← → 换道，空格跳，↓ 滑铲。你是无敌的，撞到什么都没关系。',
   post:['roof','|Northern Quarter 的屋顶上，雪是横着飞的。整座城在你们脚下亮着。']},
  {t:'阁楼里的两座钟',bg:'roof',mu:'silent',ch:2,sc:'Rooftop',g:'attic',pre:[],post:[]},
  {t:'雪橇和极光',bg:'mapNight',mu:'sled',ch:3,sc:'HillSled',g:'sled',
   pre:['|Deansgate 的积雪堆到了二楼。路边的热汤摊冻住了，怎么也点不着火。','|Dream 拢起双手。她的手心里，亮起了一小团橘色的火。','me|……你刚才是怎么做到的？','yao|心里有火的人，不会被冻住。','sled','yao|那边停着一架雪橇。坐稳了！'],
   post:['aurora','|雪橇停下来的时候，天上亮起了绿色的光。曼彻斯特很少能看见极光。','yao|你看，那四颗连成一个钩子的星星。那是白羊座，我的星座。']},
  {t:'圣诞庆典',bg:'square',mu:'fest',ch:4,sc:'Festival',g:'dance',
   pre:['|Albert Square。市政厅的钟楼底下，圣诞庆典正热闹。','yao|来曼城三个月了，天天泡在 lab，今天谁也别提 deadline。'],post:[]},
  {t:'让时间停下的烟花',bg:'fireworks',mu:'fest',ch:4,sc:'Festival',g:'fire',pre:[],post:[]},
  {t:'列车上的雪球大战',bg:'clockstop',mu:'train',ch:5,sc:'TrainDef',g:'train',
   pre:['|钟停了，暴雪压了下来。雪里那些眼睛发着冷光的影子，叫「雪魇」。','train','|你们跳上一列货运列车。车厢里装着今晚要送出去的圣诞礼物，雪魇已经钻进去了。','yao|用雪球炸它们，一炸就碎。'],
   how:'方向键走，J 放雪球炸弹，E 让 Dream 融掉身边的冰。清完就走右边的门。你是无敌的，炸到自己也没事。',
   post:['blizzard','|最后一只雪魇碎了。可是山坡上的积雪整片滑了下来，直直冲向列车。','me|Dream！抓紧——']},
  {t:'镜子里的人',bg:'blizzard',mu:'mirror',ch:8,sc:'Mirror',g:'mirror',
   pre:['|你一个人醒在陌生的街口。手里只剩她塞给你的提灯。','|风雪里，远处有一盏路灯亮着。又一盏。是她一路点过来的。','reunion','|你跟着灯走到钟楼底下，雪魇围了上来。一道火光从背后扫过，有人提着灯跑了回来。','yao|我就知道你会跟着灯走。比任何导航都准。','tunnel','|钟楼的正门冻死了，你们从下水道爬进去，在旧锅炉房里找到一卷 1877 年的图纸。','|钟芯旁边画着两个并排的摆锤。页边有一行铅笔字：Two beats keep time.','yao|两个心跳，才能让时间走下去。','mirror','|通往塔顶的长廊两侧全是镜子。一晃神，Dream 被困在了镜子的另一边。'],
   how:'方向键同时移动两个人，让两个人都站到圆圈上。一直点「提示」，它会一步一步替你走。',
   post:['clock','|镜子碎开，Dream 跌了出来，正好撞在你身上。','yao|……有件事我得告诉你。九月刚到曼城的那个凌晨，我一个人站在这座钟下面，许愿让时间停下来。','yao|今晚看烟花的时候，我又许了一次。钟是被我的愿望按住的。','me|还记得惠更斯的那两座钟吗？一座钟自己走，会越走越偏。两座挂在一起，就能走稳。','yao|……一个人也是。']},
  {t:'共享心跳',bg:'clock',mu:null,ch:8,sc:'Boss',g:'heart',pre:[],post:[]},
  {t:'在雪融化之前',bg:'dawn',mu:'farewell',ch:9,sc:'Graph',g:'graph',
   pre:['|Piccadilly 站，天亮了。列车二十分钟后重新发车。','yao|……原来才过去了几个小时。','|列车的窗户上起了一层雾。Dream 伸出手指，在玻璃上画了一横一竖。','me|……坐标轴？','yao|嗯。我画，你来转参数。'],
   how:'拖动滑块，或者按住 ← →。点「提示」会直接转到对的位置。',
   post:['|天边的第一道光，从那颗心里透了进来。','yao|等雾散了，它就没了。','me|方程还在。','yao|……对。方程还在，随时都能再画一遍。','yao|如果没有错过那班车，你会不会觉得今天更好一点？',
    ['还是今天比较有意思。','至少认识了一个不错的队友。'],'yao|嗯。我也这么觉得。','yao|一路顺风，队友。下学期实验室见。别再让 TurtleBot 撞墙了。','me|……你也是。']}];
 const OVER=['Arcade','HomeMap','WishTree','MajorTree','SchoolMap','Invite','Graph','Dumpling','Guzheng','Latin'];
 G.unlocked=9;if(!G.gender||!HAD_SAVE)G.gender='n';G.run=G.run||{};G.run.full=false;G.done=false;G.guest=G.guest||{};if(!G.guest.easy){G.guest.easy=1;G.diff='story'}save();
 let qi=-1,stop='',over=null; // scene of the quick story you are in; its game while it runs; called when that game ends
 const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
 const btn=(c,x,f)=>{const b=el('button',c,x);b.type='button';b.onclick=e=>{e.stopPropagation();AU.init();f()};return b};
 const root=el('div','pe');root.id='guest';$('#menu').after(root);
 const bar=el('div');bar.id='gbar';bar.hidden=true;const bSkip=btn('fullBtn','',()=>skip()),bHint=btn('fullBtn main','💡 提示',()=>help()),bMenu=btn('fullBtn','☰ 目录',()=>home());bar.append(bHint,bSkip,bMenu);
 if(COARSE)document.body.appendChild(bar);else $('#bFull').before(bar);
 const st=el('style');st.textContent='#chpanel .sub{display:none}#guest{inset:0;display:flex;flex-direction:column;align-items:center;justify-content:safe center;gap:.55em;padding:2.5% 5%;overflow-y:auto;text-align:center;background:radial-gradient(ellipse at 50% 0%,#1e3060f7,#050a18fc);font-size:.92em}#guest h2{margin:0;font:900 2.1em/1.1 "Wenkai",serif;color:#fff4dc}#guest .sub{margin:0;max-width:46em;color:#c8d2ee;font-size:.82em;line-height:1.5}#guest .row{display:flex;flex-wrap:wrap;gap:.6em;justify-content:center;margin:.2em 0}#guest .box{max-width:40em;display:flex;flex-direction:column;gap:.7em;align-items:center}#guest .d{margin:0;font-size:1em;line-height:1.6;color:#eef3ff}#guest .two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.8em;width:min(100%,50em);margin:.2em 0}#guest .two button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.3em;min-height:5.2em;padding:.7em 1em;border-radius:14px;border:2px solid #ffd47a;background:#24407a;color:#fff4dc;cursor:pointer;font:400 .82em/1.35 "Fredoka","Kuaile",sans-serif}#guest .two button:hover,#guest .two button:focus-visible{background:#33569c;outline:none;box-shadow:0 0 0 3px #ffd47a66}#guest .two b{font:900 1.75em/1.1 "Wenkai",serif;color:#ffd47a}#guest .foot{margin:.2em 0 0;font-size:.7em;color:#9fb0d8}#gbar{display:flex;gap:6px;flex:none;align-self:center;margin-left:auto}#gbar[hidden]{display:none}#gbar .fullBtn{margin-left:0;white-space:nowrap}header:has(#gbar:not([hidden])){flex-wrap:nowrap}header:has(#gbar:not([hidden])) h1{white-space:nowrap}header:has(#gbar:not([hidden])) h1 small{display:none}header:has(#gbar:not([hidden])) #bFull{margin-left:0;white-space:nowrap}@media (pointer:coarse){#gbar{position:fixed;z-index:32;top:max(8px,env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);margin:0}#gbar .fullBtn{min-height:34px}}#gbar .main{border-color:#ffd47a;color:#ffd47a}#qbg{inset:0;background:#050a18 center/cover;overflow:hidden}#qbg[hidden]{display:none}#qbg::after{content:"";position:absolute;inset:0;background:linear-gradient(#050a18b0,#050a1830 45%,#050a18a0)}#qbg p{position:absolute;z-index:1;left:3%;top:4%;margin:0;font:700 .95em/1.3 "Fredoka","Kuaile",sans-serif;color:#ffe7b0;text-shadow:0 2px 6px #000}@media (max-width:1000px){header #keyhint{display:none}}@media (max-width:640px){#guest{font-size:.8em;justify-content:flex-start}}';document.head.appendChild(st);
 {const K=window.K_CG;if(K&&K.labBg)K.lab=K.lab_f=K.labBg} // the opening card without the robot arm
 const pic=el('div');pic.id='qbg';pic.hidden=true;$('#dlg').before(pic);
 const show=()=>{pic.hidden=true;root.hidden=false;$('#menu').hidden=true;bar.hidden=true;root.textContent=''},hide=()=>{root.hidden=true;$('#menu').hidden=true;bar.hidden=false;label()};
 const toast0=UI.toast;UI.toast=function(...a){if(qi<0)return toast0.apply(this,a)}; // coins and collectables mean nothing in the quick story
 const out=()=>{qi=-1;stop='';over=null;pic.hidden=true};
 const title0=toTitle;toTitle=function(){out();title0();menu()};
 function home(){if(PAUSED)setPause(false);toTitle()}
 function menu(){show();const left=G.guest.q|0;
  root.append(el('h2','',__EN?'Before the Snow Melts':'在雪融化之前'),el('p','sub','一个曼大机器人专业的学生做的小游戏：平安夜错过末班车，两个同学一起穿过暴风雪里的曼彻斯特。这是访客版：每个小游戏都能跳过，跳过以后故事照常往下走；不会把任何成绩或存档传到网上。'));
  const two=el('div','two'),big=(t,d,f)=>{const b=btn('','',f);b.append(el('b','',t),el('span','',d));return b},at=G.guest.story,on=at!=null&&at>=0;
  two.append(big('快速剧情',left>0?`接着看第 ${left+1} 幕，一共 ${Q.length} 幕`:'约 20 分钟讲完整个故事 · 解谜随便点提示，冒险全程无敌',()=>run(left)),big('完整故事',on?`接着玩第 ${at} 章`:'约 3 到 4 小时 · 难度调低了，每个小游戏都能跳过',()=>on?goOn():fresh()));root.append(two);
  const r=el('div','row');r.append(btn('btn','任选一章',()=>openChapters()));if(left>0)r.append(btn('btn','快速剧情从头看',()=>run(0)));if(on)r.append(btn('btn','完整故事从头玩',()=>fresh()));r.append(btn('btn','⚙ 设置',()=>openSettings()));root.append(r);
}
 function end(story){show();const b=el('div','box'),r=el('div','row');r.append(btn('btn main','回到目录',()=>home()),btn('btn','任选一章',()=>openChapters()));
  b.append(el('h2','','谢谢你来玩'),el('p','d',story?'故事到这里就结束了。钟又走起来了，雪也快化了。':'故事到这里就结束了。钟又走起来了，雪也快化了。这一夜还有很多没讲到的地方，都在完整故事里。'),r,el('p','foot','一个曼大 Robotics 学生做的小游戏 —— Dream'));root.append(b)}
 // the full story keeps its own place while the quick one borrows its chapters
 function fresh(){runReset();G.run.full=false;G.mem=[];G.clues=[];G.fails=0;G.sub=null;G.chSnap=null;G.guest.tour=0;startCh(0)}
 function goOn(){const n=G.guest.story;if(G.guest.tour){G.sub=G.guest.sub||null;G.guest.tour=0}G.last=n;startCh(n)}
 // ---- the quick story: picture and dialogue, then the game, then the next scene ----
 const face=k=>{const K=window.K_CG||{};return (G.gender==='f'&&K[k+'_f'])||K[k]||''};
 function stage(i,bg){hide();const b=Q[i];go(()=>({isQ:1,update(){},draw(){ctx.fillStyle='#050a18';ctx.fillRect(0,0,W,H)}}));$('#pauseBtn').hidden=true;const f=$('#fade');f.style.transition='none';f.style.opacity=0;
  pic.textContent='';pic.append(el('p','',`${i+1} / ${Q.length} · ${b.t}`));pic.style.backgroundImage=`url(${face(bg||b.bg)})`;pic.hidden=false;AU.play(b.mu,1.2);return sceneTok}
 async function talk(lines,tok){let L=[];const flush=async()=>{if(L.length){const x=L;L=[];await say(x)}};
  for(const l of lines){if(Array.isArray(l)){await flush();if(!alive(tok))return;await choose(l)}else if(l.includes('|'))L.push(l);else{await flush();if(!alive(tok))return;pic.style.backgroundImage=`url(${face(l)})`}if(!alive(tok))return}
  await flush()}
 function launch(){const b=Q[qi];if(!G.guest.tour){G.guest.tour=1;G.guest.sub=G.sub}G.sub=null;G.last=b.ch;save();pic.hidden=true;stop=b.g;hide();window.__phgo(b.sc);const tok=sceneTok;if(b.how){const iv=setInterval(()=>{if(!alive(tok)){clearInterval(iv);return}if($('#fade').style.opacity>.5||UI.active())return;clearInterval(iv);hint(b.how,10)},500)}}
 async function run(i){for(;i<Q.length;i++){const b=Q[i];G.guest.q=i;save();
   let tok=stage(i);qi=i;await talk(b.pre,tok);if(!alive(tok))return;
   await new Promise(res=>{over=res;launch()});
   if(b.post.length){tok=stage(i,b.post[0].includes('|')?'':b.post[0]);await talk(b.post,tok);if(!alive(tok))return}}
  G.guest.q=0;save();out();title0();end()}
 function finish(){const f=over;if(!f)return;over=null;stop='';AU.sfx('perfect',.5);f()}
 BT.guest={get stop(){return stop},done:finish};
 // the normal flow, with the quick story in front of it
 const next0=nextCh;nextCh=BT.nextCh=function(n){if(stop){finish();return}G.guest.story=n;return next0(n)};
 const start0=startCh;startCh=function(n){if(stop&&S&&S.isCh&&n===G.last){launch();return}out();if(G.guest.tour){G.guest.tour=0;G.sub=null}G.guest.story=n;hide();return start0(n)};window.__go=startCh;
 showResult=function(){$('#endtx').hidden=true;G.done=false;out();G.guest.story=null;save();title0();end(true)};showBoard=function(){};
 // ---- the skip button: the game you are in, or on to the next part of the story ----
 const live=()=>{const p=window.__ph;if(!p||$('#ph').hidden)return[];return p.scene.scenes.filter(s=>s.scene.key!=='Boot'&&s.sys.settings.status>=2&&s.sys.settings.status<=7)};
 // -> {t:'talk'|'game'|'go', f} or null when there is nothing to skip (a conversation, a cut scene)
 function act(){if(stop)return{t:'game',f:finish};if(qi>=0)return UI.lines?{t:'talk',f:()=>UI.skipAll()}:null;const L=live(),o=L.find(s=>OVER.includes(s.scene.key));
  if(o)return{t:'game',f:()=>{if(o.scene.key!=='Arcade')o.finish();else if(o.res)o.closeResult(false);else{o.played=true;o.leave()}}};
  const s=L[L.length-1];if(!s||UI.active())return null;
  if(s.scene.key==='Journey')return{t:'go',f:()=>{const n=G.jrNext;G.jrNext=null;startCh(n==null?Math.min(9,G.last+1):n)}};
  const k=s.skipGame&&s.skipGame();return k?k.go?{t:'go',f:k.go}:{t:'game',f:k}:null}
 const helper=()=>{if(!stop||UI.active()||/^(roof|sled|dance)$/.test(stop))return null;const L=live(),s=L[L.length-1];return s&&(s.helpStep&&s.scene.key!=='Arcade'?()=>s.helpStep():s.hintNow?()=>{const t=nextHint();if(t)hint(t,12)}:null)};
 function help(){const h=helper();if(h){AU.sfx('page',.4);h()}}
 addEventListener('keydown',e=>{if(e.code==='KeyH'&&stop&&!PAUSED){e.stopImmediatePropagation();if(!e.repeat||stop!=='train')help()}},true);
 function label(){bHint.hidden=!helper();const a=act();bSkip.style.visibility=a?'':'hidden';if(a)bSkip.textContent=a.t==='talk'?'跳过这段对话 ▶':a.t==='game'?'跳过这个小游戏 ▶':'去下一段剧情 ▶'}
 setInterval(()=>{if(!bar.hidden)label()},200);
 function skip(){if(PAUSED)setPause(false);const a=act();if(a)a.f();label()}
 menu();
})()}
