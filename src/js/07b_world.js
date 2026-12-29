// ===== the threads between chapters: coins, items with effects, sets, food buffs, side quests =====
const ITEMS={
 warmer:{n:'暖手宝',kind:'饰品',d:'最大生命 +1（地牢、最终战）',set:'manc',from:'捞小鸭摊',slot:'acc',sch:'twin'},
 bell:{n:'小铃铛',kind:'饰品',d:'合击伤害 +20%',set:'manc',from:'捞小鸭摊 / 屋顶',slot:'acc',sch:'twin'},
 beehat:{n:'蜜蜂毛线帽',kind:'头部',d:'暴雪中体温下降 -30%',set:'manc',from:'捞小鸭摊 / 礼品摊',slot:'head',sch:''},
 keychain:{n:'白羊座钥匙扣',kind:'饰品',d:'最终战多一次时间倒回',from:'捞小鸭摊',slot:'acc',sch:'twin'},
 steady:{n:'稳定准星',kind:'技巧',d:'所有射击伤害 +30%',from:'守住列车',slot:'acc',sch:''},
 scarf:{n:'奶奶织的围巾',kind:'颈部',d:'体温下降 -20%，Dream 的火蓄得更快',from:'帮奶奶找到猫',slot:'neck',sch:'fire'},
 coupon:{n:'中餐馆饭票',kind:'凭证',d:'暴雪里老板会给你留灯和灯油',from:'帮老板带话'},
 cocoa:{n:'热可可券',kind:'消耗',d:'地牢开局 Dream 的火满格',from:'捞小鸭摊 / 热饮摊'},
 candy:{n:'糖果',kind:'消耗',d:'地牢里自动回复 1 点生命',from:'捞小鸭摊'},
 badge:{n:'蜜蜂徽章',kind:'饰品',d:'金币收入 +25%',from:'找齐八只蜜蜂',slot:'acc',sch:''},
 notebook:{n:'守夜人的笔记本',kind:'证物',d:'证据板上多一条决定性证词',from:'帮守夜人找回'},
 sword2:{n:'冰霜剑 · 淬火',kind:'武器',d:'冰霜剑伤害 +30%',from:'老陈杂货铺',slot:'weapon',sch:'ice'},
 sword3:{n:'冰霜剑 · 寒铁',kind:'武器',d:'冰霜剑伤害 +60%，重击必定冻结',from:'老陈杂货铺',slot:'weapon',sch:'ice'},
 lantern2:{n:'提灯 · 黄铜罩',kind:'工具',d:'灯油消耗 -40%，光照范围更大',from:'老陈杂货铺',slot:'lamp',sch:''},
 frostRing:{n:'霜之指环',kind:'饰品',d:'敌人更容易被冻住 · 代价：Dream 的火伤害 -15%',from:'老陈杂货铺',slot:'acc',sch:'ice'},
 emberCharm:{n:'余烬护符',kind:'饰品',d:'Dream 的火蓄能 +40% · 代价：冰霜剑伤害 -15%',from:'老陈杂货铺',slot:'acc',sch:'fire'},
 twinThread:{n:'一根红线',kind:'饰品',d:'离 Dream 很近时伤害 +20% · 代价：离远了伤害 -15%',from:'礼品摊',slot:'acc',sch:'twin'},
 glassHeart:{n:'玻璃心',kind:'饰品',d:'所有伤害 +25% · 代价：最大生命 -1',from:'老陈杂货铺',slot:'acc',sch:''},
 sledWax:{n:'雪橇 · 滑雪蜡',kind:'雪橇改装',d:'最高速度 +6%',from:'雪橇改装铺'},
 sledEdge:{n:'雪橇 · 钢刃',kind:'雪橇改装',d:'抓地 +25%（冰路和冰湖上更稳）',from:'雪橇改装铺'},
 sledFrame:{n:'雪橇 · 加固车架',kind:'雪橇改装',d:'雪橇计时赛里撞击扣分 -40%',from:'雪橇改装铺'},
 candle:{n:'没点完的生日蜡烛',kind:'心意',d:'最终战最大生命 +1（带着就有效，不占装备槽）',from:'圣诞树下的密码礼物盒'},
 juice:{n:'热苹果汁',kind:'任务',d:'街头艺人想要的',from:'热饮摊'},
};
const SETS={manc:{n:'曼城圣诞套装',need:['warmer','bell','beehat'],d:'Dream 的火蓄能 +30%，战斗开局多一层护盾'}};
const FOOD=Object.fromEntries([['饺子','最大生命 +1'],['热可可','开局 Dream 的火满格'],['酸甜苦辣汤','Dream 火力 +35%'],['番茄鸡蛋面','冲刺冷却 -25%'],['约克郡布丁','每个房间第一次受伤减免'],['变态辣拉面','所有伤害 +25%']]); // pairs: object keys are not translated, the names in the save are
function hasItem(k){return (G.items||[]).includes(k)}
function giveItem(k,quiet){G.items=G.items||[];if(G.items.includes(k))return;G.items.push(k);eqInit();const on=autoEquip(k);save();if(!quiet&&ITEMS[k])UI.toast('获得物品',ITEMS[k].n+' · '+ITEMS[k].d+(ITEMS[k].slot&&!on?'（槽位已满：暂停菜单里可以换上）':''))}
function takeItem(k){G.items=(G.items||[]).filter(x=>x!==k);if(G.eq)for(const s in G.eq)if(G.eq[s]===k)G.eq[s]=null;save()}
function setDone(id){const s=SETS[id];return s&&s.need.every(equipped)}
function coins(n){G.coins=G.coins||0;if(n>0)AU.sfx('coin',.8);if(n>0&&equipped('badge'))n=Math.round(n*1.25);G.coins=Math.max(0,G.coins+n);save();if(n)UI.toast(n>0?'金币 +'+n:'花费 '+(-n),'现在有 '+G.coins+' 枚');return G.coins}
function quest(k,v){G.q=G.q||{};if(v!==undefined){G.q[k]=v;save()}return G.q[k]}
function addFood(n){G.food=G.food||{};G.food[n]=(G.food[n]||0)+1;save()}
// album page: what you carry and why
function bagHTML(){const box=document.createElement('div');box.className='bag';const h=document.createElement('b');h.textContent='背包 · 金币 '+(G.coins||0);box.appendChild(h);
 for(const k of (G.items||[])){const it=ITEMS[k];if(!it)continue;const e=document.createElement('span');e.textContent=it.n;e.title=it.kind+' · '+it.d+'（来自：'+it.from+'）';box.appendChild(e)}
 for(const id in SETS){const s=SETS[id],n=s.need.filter(equipped).length;const e=document.createElement('span');e.className=n===s.need.length?'on':'';e.textContent=s.n+' '+n+'/'+s.need.length;e.title=s.d;box.appendChild(e)}
 const fd=Object.keys(G.food||{});if(fd.length){const e=document.createElement('span');e.textContent='做过的菜：'+fd.join('、');e.title=fd.map(f=>f+(FOOD[f]?'：'+FOOD[f]:'')).join('\n');box.appendChild(e)}
 return box}
// ===== quest journal: main goal per chapter, side quests with their later payoffs, hidden challenges =====
const SIDEQ={
 gran:{n:'运河边的猫',who:'运河边的奶奶',st:{asked:'奶奶的猫跑丢了，最后一次看到是在城南的小巷',cat:'找到猫了——抱回运河边给奶奶',done:'奶奶把织好的围巾送给了你（暴雪里会更暖）'},pay:'暴雪里，奶奶家的窗还亮着'},
 busk:{n:'跑调的 Last Christmas',who:'街头艺人',st:{asked:'他弹了一晚上，手都冻僵了：去热饮摊买一杯热苹果汁给他',done:'他说今晚的音乐会，会给你们加一段和声'},pay:'音乐会上多一层伴奏'},
 chef:{n:'一盏留着的灯',who:'中餐馆老板',st:{asked:'先帮街头艺人，老板想当面谢谢你们',done:'老板给了你一张饭票：「出什么事，来我店里」'},pay:'暴雪里，中餐馆会给你留灯和灯油'},
 guard:{n:'值夜记录本',who:'钟楼守夜人',st:{asked:'守夜人的记录本掉在城北了',found:'找到记录本了——还给守夜人',done:'本子里记着 9 月 20 日 03:17，钟停了一秒'},pay:'证据板上多一条决定性证词'},
};
const CHGOAL={
 0:['修好电路板，赶在锁门前离开实验室',['pid','turtle']],
 1:['在 Oxford Road 站遇见 Dream，去圣诞市集捞小鸭',['bees','shopper','kind']],
 2:['跟上 Dream，穿过 Northern Quarter 的屋顶',['roofshard','musicbox0']],
 3:['坐雪橇冲下雪坡，再滑过冻住的湖',['nocrash','sledice','aries']],
 4:['逛完 Albert Square 的圣诞市集，一起看烟花',['snake3','snowking','maestro','p0408']],
 5:['在货运列车上用雪球炸弹清掉雪魇',['trainfast']],
 6:['在暴雪里找到 Dream',['setmanc','scavenger']],
 7:['走下水道，钻到市政厅底下',['sewer0']],
 8:['在钟楼镜廊拼出真相，让大钟重新走起来',['detective','ss','bond100']],
 9:['在雪融化之前',['ontime','dreamquiz']],
};
const ACHHINT={goldduck:'圣诞市集捞小鸭：钩住金色那只以后，线变红就松手，等它累了再收',trainfast:'列车雪球大作战：四节车厢的清怪用时加起来不超过 150 秒（对话和走路不算）',scavenger:'第 6 章暴雪里的废弃小店，一家都别漏（招牌在黑暗里也看得见）',snake3:'庆典上的雪球蛇拿到 1500 分以上',sewer0:'下水道：看准再跳，坑边可以先停一下',musicbox0:'阁楼的八音盒：光圈收到中间那一圈再按',bees:'城里藏着八只蜜蜂',shopper:'唐人街后面好像有条小巷',kind:'路人们好像都有心事',aries:'滑过冰湖以后，极光里会同时出现好几个星座，认出她的白羊座',dreamquiz:'天亮前 Dream 会考你今晚有没有认真听她说话',nocrash:'落地时让雪橇和坡面平行',snowking:'打赢 Dream',maestro:'音乐会同步率 90%',p0408:'礼物盒的密码……一个对她很重要的日子',setmanc:'暖手宝、小铃铛、蜜蜂帽',ss:'地牢评价拿到 SS',detective:'把九月的那一夜拼完整',bond100:'默契满格',roofshard:'星星碎片都悬在烟囱上方，跳起来才拿得到',sledice:'冰湖滑行：每片冰面都用最少步数捡齐礼物',steamturret:'发光的冰块里冻着礼物'};
const CHSTRUCT={1:['走路与对话','捞小鸭 · 拉炮 · 消消乐','支线 + 商店','八只蜜蜂','委托顺序自由 · 秘密商店'],2:['三条道换道','跳烟囱 · 滑招牌','冰墙 · 断开的屋顶','阁楼八音盒','五段 · 星星碎片'],3:['推 · 刹车 · 空中摆正','空翻 · 雪花 · 热可可','四段雪坡','雪橇计时赛 · 撞击扣分','五片冰湖 · 礼物 · 极光'],4:['各个摊位','雪球对决 · 雪球蛇','音乐会 · 手势舞 · 碰碰车','烟花设计','贪吃蛇 · 密码礼物盒'],5:['放炸弹 · 躲十字线','快雪魇 · 路口埋伏','冰甲 · 首领','四节车厢','清怪用时'],6:['体温 · 灯油 · 光','三种怪物','冰封 · 烧灯 · 制作','钟楼下被包围','火把位置 · 路线'],7:['跑 · 跳 · 踩','「?」方块 · 手套 · 火苗','结冰的地面 · 二段跳','蒸汽管道 · 跳箱子','四小关 · 检查点'],8:['同步','镜像 · 交替','滑行 · 冰与火','回声','十层 · 多种顺序'],9:['','','','','']};
function journalHTML(){const box=document.createElement('div');box.className='jr';const ch=G.last||1;
 const sec=(t)=>{const h=document.createElement('h4');h.textContent=t;box.appendChild(h)};const row=(t,s,cls)=>{const e=document.createElement('div');e.className='jrow '+(cls||'');const a=document.createElement('b');a.textContent=t;e.appendChild(a);if(s){const p=document.createElement('span');p.textContent=s;e.appendChild(p)}box.appendChild(e)};
 const g=CHGOAL[ch]||CHGOAL[1];sec('主线 · 第 '+ch+' 章');row(g[0],'',G.done?'ok':'');
 {const st=CHSTRUCT[ch];if(st&&st[0])row('本章结构','教学 '+st[0]+' → 掌握 '+st[1]+' → 组合 '+st[2]+' → 检验 '+st[3]+' → 创新 '+st[4])}
 const ach=G.ach||[];if(g[1].length){sec('本章挑战');for(const id of g[1]){const a=ACH[id];if(!a)continue;const got=ach.includes(id);row(got?a[0]:'？？？',got?a[1]:'提示：'+(ACHHINT[id]||'……'),got?'ok':'')}}
 sec('支线委托');let any=0;for(const k in SIDEQ){const s=quest(k);if(!s)continue;any=1;const q=SIDEQ[k];row(q.n+' · '+q.who,(q.st[s]||'')+(s==='done'?' → '+q.pay:''),s==='done'?'ok':'')}
 if(!any)row('还没有人拜托你','在第一章的城里，和路人多聊几句');
 sec('隐藏成就 '+ach.length+' / '+Object.keys(ACH).length);const e=document.createElement('div');e.className='jach';for(const id in ACH){const s=document.createElement('span');const got=ach.includes(id);s.textContent=got?ACH[id][0]:'？';s.title=got?ACH[id][1]:(ACHHINT[id]||'');if(got)s.className='ok';e.appendChild(s)}box.appendChild(e);
 return box}
// ===== one difficulty setting for every chapter =====
const DIFF={story:{n:'故事',d:'动作关更宽容 · 敌人更慢更脆 · 生命更多 · 暴雪不那么冷',hp:2,foe:.7,temp:.6},normal:{n:'标准',d:'推荐',hp:0,foe:1,temp:1},hard:{n:'挑战',d:'跑得更快、落地更严 · 敌人更快更硬 · 生命更少 · 暴雪更冷',hp:-1,foe:1.35,temp:1.3}};
function diff(){const d=DIFF[G.diff]||DIFF.normal,n=G.ngp||0,e=(typeof MODE!=='undefined'&&MODE==='endless')?(MODEDATA.floor||1)-1:0;const j=(typeof jrMods==='function')?jrMods():{hp:0,temp:1};return Object.assign({},d,{foe:d.foe*(1+.3*n)*(1+.25*e),hp:d.hp+j.hp,temp:d.temp*j.temp})}
function diffHTML(){const box=document.createElement('div');box.className='dif';const l=document.createElement('span');l.textContent='难度';box.appendChild(l);
 for(const k in DIFF){const b=document.createElement('button');b.className='btn'+((G.diff||'normal')===k?' main':'');b.textContent=DIFF[k].n;b.title=DIFF[k].d;b.onclick=e=>{e.stopPropagation();G.diff=k;save();noteDiff();box.replaceWith(diffHTML());UI.toast('难度：'+DIFF[k].n,DIFF[k].d+'（继续游戏后生效；列车和下水道从下一小关起，敌人血量从下一波起 · 本局按玩过的最低难度计入排行榜）')};box.appendChild(b)}return box}
// ===== equipment: six slots, trade-offs, and three schools (冰 / 火 / 双生) — the build is the player's choice =====
const SLOTS=[['weapon','武器'],['head','头部'],['neck','颈部'],['lamp','提灯'],['acc1','饰品 1'],['acc2','饰品 2']];
const SCHOOL={ice:{n:'凛冬 · 冰流',c:'#9fd8ff',d:'冰冻持续 +50%，打冻住的敌人伤害 +20%'},fire:{n:'余烬 · 火流',c:'#ffa060',d:'Dream 的火伤害 +25%，火焰蓄能 +25%'},twin:{n:'双生 · 合击流',c:'#ffd47a',d:'合击 / 联合终结伤害 +40%，联合槽蓄能 +25%'}};
function slotOf(k){const s=ITEMS[k]&&ITEMS[k].slot;return s}
function eqInit(){if(G.eq)return;G.eq={};for(const k of (G.items||[]))autoEquip(k)}
function autoEquip(k){const sl=slotOf(k);if(!sl)return false;G.eq=G.eq||{};
 if(sl==='acc'){if(G.eq.acc1===k||G.eq.acc2===k)return true;if(!G.eq.acc1){G.eq.acc1=k;return true}if(!G.eq.acc2){G.eq.acc2=k;return true}return false}
 if(sl==='weapon'&&G.eq.weapon==='sword3')return false;G.eq[sl]=k;return true}
function equipped(k){eqInit();for(const s in G.eq)if(G.eq[s]===k)return true;return false}
function school(){eqInit();const n={ice:0,fire:0,twin:0};for(const s in G.eq){const it=ITEMS[G.eq[s]];if(it&&it.sch)n[it.sch]++}return n}
function schoolOn(x){return school()[x]>=2}
function eqCycle(slot){eqInit();const want=slot.startsWith('acc')?'acc':slot;const other=slot==='acc1'?G.eq.acc2:slot==='acc2'?G.eq.acc1:null;
 const opts=[null].concat((G.items||[]).filter(k=>slotOf(k)===want&&k!==other));const i=opts.indexOf(G.eq[slot]||null);G.eq[slot]=opts[(i+1)%opts.length];G.eqv=(G.eqv||0)+1;AU.sfx('equip');save()}
function eqHTML(){eqInit();const box=document.createElement('div');box.className='eq';const h=document.createElement('h4');h.textContent='装备 · 点槽位更换（关掉暂停菜单就立即生效，战斗中也一样）';box.appendChild(h);
 const grid=document.createElement('div');grid.className='eqg';for(const [sl,nm] of SLOTS){const b=document.createElement('button');b.className='eqs';const it=ITEMS[G.eq[sl]];
  const a=document.createElement('small');a.textContent=nm;const t=document.createElement('b');t.textContent=it?it.n:'— 空 —';if(it&&it.sch)t.style.color=SCHOOL[it.sch].c;const d=document.createElement('span');d.textContent=it?it.d:'';b.append(a,t,d);
  const want=sl.startsWith('acc')?'acc':sl;if(!(G.items||[]).some(k=>slotOf(k)===want))b.disabled=true;b.onclick=e=>{e.stopPropagation();eqCycle(sl);box.replaceWith(eqHTML())};grid.appendChild(b)}box.appendChild(grid);
 const n=school(),on=Object.keys(SCHOOL).filter(x=>n[x]>=2);const st=document.createElement('p');st.className='eqst';
 st.textContent=(on.length?'流派生效：'+on.map(x=>SCHOOL[x].n+'（'+SCHOOL[x].d+'）').join('；'):'流派：同一流派的装备凑齐 2 件即可激活（冰 '+n.ice+' · 火 '+n.fire+' · 双生 '+n.twin+'）')+(setDone('manc')?' · 曼城圣诞套装生效':'');box.appendChild(st);return box}
// ===== what your choices changed — shown in the journal once you've made them (no spoilers for the rest) =====
const CHOICES={
 meet:{n:'初遇时的回答',o:['「好啊，反正也走不了」','「……你请客的话」','「先说好，我捞小鸭很菜」'],fx:['搭档风格「默契」：地牢里 Dream 主动进攻、联合槽蓄能 +15%、联合反击范围更大；最终战心跳判定更宽','搭档风格「较劲」：Dream 火力 +20%，最终战凤凰突袭 +25%；但她不会主动给你糖','搭档风格「照顾」：Dream 默认救援，每个房间第一次濒危时拉你一把；最终战共享生命 +2']},
 attic:{n:'阁楼里最后做的事',o:['录下八音盒的旋律','拍下书上的「两座钟」','钉牢天窗'],fx:['钟楼记忆锁的旋律题会提示下一个音','证据板上「惠更斯 ↔ 设计图」自动连好；最终战共享心跳可以离得更远','屋顶上的风雪追得更慢']},
 wish:{n:'烟花下的回应',o:['「别乱许愿」','「……我也是」','「你的飞机怎么办？」'],fx:['证据板上「传说 ↔ 愿望」自动连好','最终同步只需 6 次','列车雪球大作战：开局就能同时放 2 颗炸弹']},
 glove:{n:'暴雪里的手套',o:['戴上','揣着，当面还给她'],fx:['剩下的暴雪里更耐寒；地牢开局护盾 +1','重逢多一段对白；地牢开局 Dream 的火满格、射速 +20%']},
};
function choicesHTML(){const ch=G.cho||{},box=document.createElement('div');box.className='jr';const keys=Object.keys(CHOICES).filter(k=>ch[k]!==undefined);
 const h=document.createElement('h4');h.textContent='你的选择 · 后面会用上';box.appendChild(h);
 if(!keys.length){const e=document.createElement('div');e.className='jrow';const b=document.createElement('b');b.textContent='还没有做过选择';const p=document.createElement('span');p.textContent='今晚的回答会改变后面的关卡解法、战斗方式和结局细节';e.append(b,p);box.appendChild(e);return box}
 for(const k of keys){const c=CHOICES[k],i=ch[k];const e=document.createElement('div');e.className='jrow';const b=document.createElement('b');b.textContent=c.n+'：'+(c.o[i]||'');const p=document.createElement('span');p.textContent=c.fx[i]||'';e.append(b,p);box.appendChild(e)}
 return box}
