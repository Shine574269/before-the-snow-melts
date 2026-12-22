// ===== the mystery thread: clues, the memory lock, the deduction, beat calibration =====
const CLUE={
 legend:{n:'钟楼的传说',d:'Oxford Road 站的告示栏：冬至最长的夜里，若市政厅钟楼的大钟停止跳动，曼彻斯特将被大雪永远掩埋。'},
 watch:{n:'停在 04:08 的怀表',d:'Dream 的怀表是外婆送的生日礼物，九月刚到曼城的第一个凌晨停在了 04:08，再也没走过。她说「坏了，懒得修」。'},
 huygens:{n:'惠更斯的两座钟',d:'阁楼里的旧书，1665 年：两座摆钟挂在同一根木梁上，过一夜会自己对上节拍。Dream：耦合振子。一座钟自己走，有一点扰动就会越走越偏，最后停下。'},
 fire:{n:'Dream 手心的火',d:'炉子点不着时，Dream 拢起双手，手心里亮起一小团火。她说：外婆讲过，心里有火的人不会被冻住。……她自己也不知道为什么。'},
 wish:{n:'烟花下的愿望',d:'Dream 在烟花下说「要是时间能停在这一刻就好了」。下一秒，市政厅的钟真的停了。'},
 gear:{n:'刻着蜜蜂的齿轮',d:'列车上的雪魇首领消散后，留下一枚黄铜齿轮，上面刻着曼彻斯特的蜜蜂。它是从钟楼里掉出来的。'},
 blueprint:{n:'钟楼的设计图',d:'钟楼地下室里找到的 1877 年设计图。钟芯旁边画着两个并排的摆锤，页边有一行褪色的铅笔字：Two beats keep time.'},
 lastyear:{n:'九月的纸条',d:'黑暗里 Dream 留下的纸条：「九月刚到曼城的第一晚，时差倒不过来，一个人都不认识。凌晨的时候，我对着钟楼说了一句话……那天钟好像也停了一下。」'}};
const CLUEORDER=['legend','watch','huygens','fire','wish','gear','lastyear','blueprint'];
function addClue(k){G.clues=G.clues||[];if(G.clues.includes(k)||!CLUE[k])return;G.clues.push(k);save();UI.toast('获得线索 '+G.clues.length+'/'+CLUEORDER.length,CLUE[k].n);AU.sfx('blip',1500)}
const hasClue=k=>(G.clues||[]).includes(k);

// ---- memory lock: watch the mementos light up, then repeat with ←↑→↓ ----
function memGame(){return new Promise(res=>{const tok=sceneTok,keep={u:S.update,d:S.draw},DIRS=['up','left','right','down'],POS={up:[160,46],left:[86,92],right:[234,92],down:[160,138]};
 const pool=(G.mem.length>=4?G.mem:MEMORDER).slice(-4),snaps={};DIRS.forEach((d,i)=>snaps[d]={k:pool[i%pool.length],c:memSnap(pool[i%pool.length])});
 const M=window.__mg={round:0,lens:[3,4,5,6],seq:[],show:true,i:0,t:0,lit:null,litT:0,input:0,fail:0,msg:''};
 const newRound=()=>{M.seq=[];for(let i=0;i<M.lens[M.round];i++)M.seq.push(pick(DIRS));M.show=true;M.i=0;M.t=-.8;M.input=0};newRound();
 hudHide('mh');const done=()=>{S.update=keep.u;S.draw=keep.d;hudHide('mg');if(G.run)G.run.memg=(G.run.memg||0)+Math.max(0,4-M.fail);res(M.fail)};
 S.update=function(dt){if(!alive(tok))return;M.t+=dt;M.litT-=dt;if(M.litT<=0)M.lit=null;
  if(M.show){if(M.t>=0&&M.t>M.i*.62){if(M.i<M.seq.length){M.lit=M.seq[M.i];M.litT=.42;AU.note('bell',[72,76,79,84][DIRS.indexOf(M.seq[M.i])],.07);M.i++}else if(M.t>M.i*.62+.3){M.show=false;M.msg='轮到你了'}}}
  else for(const d of DIRS)if(hit(d)){M.lit=d;M.litT=.25;if(d===M.seq[M.input]){AU.note('bell',[72,76,79,84][DIRS.indexOf(d)],.06);M.input++;if(M.input>=M.seq.length){AU.sfx('perfect',.6);M.round++;if(M.round>=M.lens.length){done();return}bark(pick(['可以啊，有点东西。','记得真清楚。','下一段更长哦。']));newRound()}}
   else{AU.sfx('miss');cam.shake=3;M.fail++;bark(pick(['不是吧，这都记不住？','……那天的事你忘啦？','再看一遍。']));newRound();break}}
  hudLab('mg','记忆锁 · 第 '+(M.round+1)+' / '+M.lens.length+' 段'+(M.show?' · 记住顺序':' · 用方向键重复'),160,6,'#ffe7b0','center')};
 S.draw=function(){ctx.fillStyle=lg(0,0,0,H,['#140c24','#2a1a3a']);ctx.fillRect(0,0,W,H);glow(160,92,120,'#ffc86a',.12);
  ctx.strokeStyle='rgba(255,220,160,.25)';ctx.lineWidth=1;ctx.beginPath();ctx.arc(160,92,70,0,6.283);ctx.stroke();for(let i=0;i<12;i++){const a=i/12*6.283;ell(160+Math.cos(a)*70,92+Math.sin(a)*70,1.2,1.2,'#ffd47a')}
  for(const d of DIRS){const[x,y]=POS[d],on=M.lit===d;ctx.save();ctx.translate(x,y);ctx.fillStyle='#fbf7ee';ctx.fillRect(-30,-24,60,50);ctx.drawImage(snaps[d].c,-27,-21,54,40.5);if(!on){ctx.fillStyle='rgba(20,12,36,.55)';ctx.fillRect(-30,-24,60,50)}ctx.restore();
   if(on){glow(x,y,46,'#ffd47a',.55);ctx.strokeStyle='#ffd47a';ctx.lineWidth=1.4;ctx.strokeRect(x-30,y-24,60,50)}ctx.fillStyle='#ffe7b0';ctx.font='700 7px "Fredoka","Kuaile",sans-serif';ctx.textAlign='center';ctx.fillText({up:'↑',left:'←',right:'→',down:'↓'}[d],x,y+33);ctx.textAlign='left'}
  ctx.fillStyle='#ffe7b0';ctx.font='600 7px "Fredoka","Kuaile",sans-serif';ctx.textAlign='center';ctx.fillText(M.show?'……':M.msg,160,95);ctx.textAlign='left'}})}

// ---- deduction: put the clues together before the last climb ----
async function deduce(){const tok=sceneTok;let right=0;const n=(G.clues||[]).length;
 await say(['yao|等一下。上去之前，我们把今晚的事理一理。','yao|你一路上收集的线索有 '+n+' 条。翻翻看，回答我三个问题。']);if(!alive(tok))return 0;
 const Q=[['钟为什么会停？',['一座钟自己走，没有参照，越走越偏，最后停下','雪魇偷走了钟里的齿轮','钟楼的电池没电了'],0,'huygens','惠更斯的书里写过：一座钟单独走，有一点扰动就会越走越偏。'],
  ['Dream 的怀表为什么停在 04:08？',['那是她生日的数字，也是她刚到曼城那晚对着钟楼许愿的时刻','零件冻住了，纯属巧合','她自己调的，为了好看'],0,'lastyear','九月那张纸条——刚到曼城的凌晨，她对着钟楼说了一句话，钟停了一下。'],
  ['为什么钟楼需要两个人的心跳才能重新启动？',['两个互相「听」的振子会同步，比一个更稳定','因为钟太重，一个人推不动','这是曼彻斯特市政厅的规定'],0,'huygens','耦合振子：挂在同一根梁上的两座钟，会慢慢对上节拍。']];
 for(const[q,opts,ans,ck,why]of Q){await say(['yao|'+q]);if(!alive(tok))return 0;const order=[0,1,2].sort(()=>Math.random()-.5);const c=await choose(order.map(i=>opts[i]));if(!alive(tok))return 0;
  if(order[c]===ans){right++;AU.sfx('perfect',.5);await say(['yao|'+pick(['对。','嗯，我也是这么想的。','可以啊，侦探。']),'yao|'+why])}else{AU.sfx('miss',.5);await say(['yao|'+(hasClue(ck)?'再想想你捡到的那条线索。':'这条线索你好像没捡到……')+'我觉得答案是：'+opts[ans]+'。','yao|'+why])}if(!alive(tok))return 0}
 if(G.run)G.run.deduce=right;await say(right===3?['yao|全对。','yao|所以，钟停下来，可能和我有关。','me|那就一起把它修好。']:['yao|好吧，真相大概就是这样了。','yao|钟停下来，可能和我有关。','me|那就一起把它修好。']);return right}

// ---- beat calibration: tap along, measure how late this device's audio is ----
function openCal(){const P=$('#cal'),out=P.querySelector('.res'),dot=P.querySelector('.dot');P.hidden=false;let beats=[],taps=[],run=false,iv=0,raf=0;
 const show=()=>{out.textContent='当前补偿：'+Math.round((G.lat||0)*1000)+' 毫秒'};show();
 const stop=()=>{run=false;clearInterval(iv);cancelAnimationFrame(raf)};
 const tap=()=>{if(!run)return;const t=AU.now();taps.push(t);dot.animate([{transform:'scale(1.25)'},{transform:'scale(1)'}],{duration:120})};
 P.querySelector('.go').onclick=()=>{AU.init();if(!AU.ok())return;stop();beats=[];taps=[];run=true;let i=0;const t0=AU.now()+.6;
  for(let k=0;k<12;k++){const bt=t0+k*.6;beats.push(bt);INS.kick(bt,.4);INS.hat(bt,.05)}
  const anim=()=>{const now=AU.now(),ph=((now-t0)%.6+.6)%.6;dot.style.opacity=now>=t0?Math.max(.25,1-ph*3):.25;if(run)raf=requestAnimationFrame(anim)};anim();out.textContent='跟着鼓点，按空格或点击圆点（12 拍）';
  iv=setTimeout(()=>{stop();const d=[];for(const t of taps){let b=beats.reduce((a,x)=>Math.abs(x-t)<Math.abs(a-t)?x:a,beats[0]);if(Math.abs(t-b)<.28)d.push(t-b)}
   if(d.length<6){out.textContent='有效点击太少了，再试一次。';return}d.sort((a,b)=>a-b);G.lat=clamp(d[d.length>>1],-.12,.3);save();show()},(t0-AU.now()+12*.6+.4)*1000)};
 P.querySelector('.rs').onclick=()=>{G.lat=0;save();show()};
 dot.onpointerdown=e=>{e.preventDefault();tap()};
 const kd=e=>{if(e.code==='Space'){e.preventDefault();tap()}};addEventListener('keydown',kd);
 P.querySelector('.cl').onclick=()=>{stop();removeEventListener('keydown',kd);P.hidden=true}}

const skLv=k=>((G.skillLv||{})[k])||((G.skills||[]).includes(k)?1:0);
function bond(n){G.bond=Math.min(100,(G.bond||0)+n);if(G.bond>=100)addAch('bond100');save();if(n>=3)UI.toast('默契 +'+n,bondTier())}
function bondTier(){const b=G.bond||0;return b>=100?'共享心跳':b>=75?'并肩作战':b>=50?'默契搭档':b>=25?'逐渐熟悉':'临时队友'}
