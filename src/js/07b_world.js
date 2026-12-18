// ===== the threads between chapters: coins, items with effects, sets, food buffs, side quests =====
const ITEMS={
 warmer:{n:'暖手宝',kind:'饰品',d:'最大生命 +1（地牢、最终战）',set:'manc',from:'套圈摊'},
 bell:{n:'小铃铛',kind:'饰品',d:'合击伤害 +20%',set:'manc',from:'套圈摊 / 屋顶'},
 beehat:{n:'蜜蜂毛线帽',kind:'头部',d:'暴雪中体温下降 -30%',set:'manc',from:'套圈摊 / 礼品摊'},
 keychain:{n:'0408 钥匙扣',kind:'饰品',d:'最终战多一次时间倒回',from:'套圈摊'},
 steady:{n:'稳定准星',kind:'技巧',d:'所有射击伤害 +30%',from:'射击摊高分'},
 scarf:{n:'奶奶织的围巾',kind:'颈部',d:'体温下降 -20%，Dream 的火蓄得更快',from:'帮奶奶找到猫'},
 coupon:{n:'中餐馆饭票',kind:'凭证',d:'暴雪里老板会给你留灯和灯油',from:'帮老板带话'},
 cocoa:{n:'热可可券',kind:'消耗',d:'地牢开局 Dream 的火满格',from:'套圈摊 / 热饮摊'},
 candy:{n:'糖果',kind:'消耗',d:'地牢里自动回复 1 点生命',from:'套圈摊'},
 badge:{n:'蜜蜂徽章',kind:'饰品',d:'金币收入 +25%',from:'找齐八只蜜蜂'},
 notebook:{n:'守夜人的笔记本',kind:'证物',d:'证据板上多一条决定性证词',from:'帮守夜人找回'},
 sword2:{n:'冰霜剑 · 淬火',kind:'武器',d:'冰霜剑伤害 +30%',from:'老陈杂货铺'},
 sword3:{n:'冰霜剑 · 寒铁',kind:'武器',d:'冰霜剑伤害 +60%，重击必定冻结',from:'老陈杂货铺'},
 lantern2:{n:'提灯 · 黄铜罩',kind:'工具',d:'灯油消耗 -40%，光照范围更大',from:'老陈杂货铺'},
 juice:{n:'热苹果汁',kind:'任务',d:'街头艺人想要的',from:'热饮摊'},
};
const SETS={manc:{n:'曼城圣诞套装',need:['warmer','bell','beehat'],d:'Dream 的火蓄能 +30%，战斗开局多一层护盾'}};
const FOOD={'饺子':'最大生命 +1','热可可':'开局 Dream 的火满格','酸甜苦辣汤':'Dream 火力 +35%','番茄鸡蛋面':'冲刺冷却 -25%','约克郡布丁':'每个房间第一次受伤减免','变态辣拉面':'所有伤害 +25%'};
function hasItem(k){return (G.items||[]).includes(k)}
function giveItem(k,quiet){G.items=G.items||[];if(G.items.includes(k))return;G.items.push(k);save();if(!quiet&&ITEMS[k])UI.toast('获得物品',ITEMS[k].n+' · '+ITEMS[k].d)}
function takeItem(k){G.items=(G.items||[]).filter(x=>x!==k);save()}
function setDone(id){const s=SETS[id];return s&&s.need.every(hasItem)}
function coins(n){G.coins=G.coins||0;if(n>0&&hasItem('badge'))n=Math.round(n*1.25);G.coins=Math.max(0,G.coins+n);save();if(n)UI.toast(n>0?'金币 +'+n:'花费 '+(-n),'现在有 '+G.coins+' 枚');return G.coins}
function quest(k,v){G.q=G.q||{};if(v!==undefined){G.q[k]=v;save()}return G.q[k]}
function addFood(n){G.food=G.food||{};G.food[n]=(G.food[n]||0)+1;save()}
// album page: what you carry and why
function bagHTML(){const box=document.createElement('div');box.className='bag';const h=document.createElement('b');h.textContent='背包 · 金币 '+(G.coins||0);box.appendChild(h);
 for(const k of (G.items||[])){const it=ITEMS[k];if(!it)continue;const e=document.createElement('span');e.textContent=it.n;e.title=it.kind+' · '+it.d+'（来自：'+it.from+'）';box.appendChild(e)}
 for(const id in SETS){const s=SETS[id],n=s.need.filter(hasItem).length;const e=document.createElement('span');e.className=n===s.need.length?'on':'';e.textContent=s.n+' '+n+'/'+s.need.length;e.title=s.d;box.appendChild(e)}
 const fd=Object.keys(G.food||{});if(fd.length){const e=document.createElement('span');e.textContent='做过的菜：'+fd.join('、');e.title=fd.map(f=>f+'：'+FOOD[f]).join('\n');box.appendChild(e)}
 return box}
// ===== quest journal: main goal per chapter, side quests with their later payoffs, hidden challenges =====
const SIDEQ={
 gran:{n:'运河边的猫',who:'运河边的奶奶',st:{asked:'奶奶的猫跑丢了，最后一次看到是在城南的小巷',cat:'找到猫了——抱回运河边给奶奶',done:'奶奶把织好的围巾送给了你（暴雪里会更暖）'},pay:'暴雪里，奶奶家的窗还亮着'},
 busk:{n:'跑调的 Last Christmas',who:'街头艺人',st:{asked:'他弹了一晚上，手都冻僵了：去热饮摊买一杯热苹果汁给他',done:'他说今晚的音乐会，会给你们加一段和声'},pay:'音乐会上多一层伴奏'},
 chef:{n:'一盏留着的灯',who:'中餐馆老板',st:{asked:'先帮街头艺人，老板想当面谢谢你们',done:'老板给了你一张饭票：「出什么事，来我店里」'},pay:'暴雪里，中餐馆会给你留灯和灯油'},
 guard:{n:'值夜记录本',who:'钟楼守夜人',st:{asked:'守夜人的记录本掉在城北了',found:'找到记录本了——还给守夜人',done:'本子里记着去年 12 月 25 日 04:08，钟停了一秒'},pay:'证据板上多一条决定性证词'},
};
const CHGOAL={
 1:['在 Piccadilly 遇见 Dream，去圣诞市集套圈',['bees','shopper','kind']],
 2:['跟上 Dream，穿过 Northern Quarter 的屋顶',['aries']],
 3:['调好 PID，雪橇冲下 Deansgate',['nocrash','aries']],
 4:['逛完 Albert Square 的圣诞市集，一起看烟花',['snowking','spicy','maestro','p0408']],
 5:['守住 Piccadilly 的货运列车',[]],
 6:['在暴雪里找到 Dream',['setmanc']],
 7:['穿过钟楼地下的检修隧道',['ss']],
 8:['在钟楼镜廊拼出真相，让大钟重新走起来',['detective','bond100']],
 9:['在雪融化之前',[]],
};
const ACHHINT={bees:'城里藏着八只蜜蜂',shopper:'唐人街后面好像有条小巷',kind:'路人们好像都有心事',aries:'抬头看看极光',nocrash:'一次都别撞',snowking:'打赢 Dream',spicy:'厨房里有一份隐藏菜单',maestro:'音乐会同步率 90%',p0408:'礼物盒的密码……她的生日？',setmanc:'暖手宝、小铃铛、蜜蜂帽',ss:'地牢评价拿到 SS',detective:'把去年的平安夜拼完整',bond100:'默契满格'};
function journalHTML(){const box=document.createElement('div');box.className='jr';const ch=G.last||1;
 const sec=(t)=>{const h=document.createElement('h4');h.textContent=t;box.appendChild(h)};const row=(t,s,cls)=>{const e=document.createElement('div');e.className='jrow '+(cls||'');const a=document.createElement('b');a.textContent=t;e.appendChild(a);if(s){const p=document.createElement('span');p.textContent=s;e.appendChild(p)}box.appendChild(e)};
 const g=CHGOAL[ch]||CHGOAL[1];sec('主线 · 第 '+ch+' 章');row(g[0],'',G.done?'ok':'');
 const ach=G.ach||[];if(g[1].length){sec('本章挑战');for(const id of g[1]){const a=ACH[id];if(!a)continue;const got=ach.includes(id);row(got?a[0]:'？？？',got?a[1]:'提示：'+(ACHHINT[id]||'……'),got?'ok':'')}}
 sec('支线委托');let any=0;for(const k in SIDEQ){const s=quest(k);if(!s)continue;any=1;const q=SIDEQ[k];row(q.n+' · '+q.who,(q.st[s]||'')+(s==='done'?' → '+q.pay:''),s==='done'?'ok':'')}
 if(!any)row('还没有人拜托你','在第一章的城里，和路人多聊几句');
 sec('隐藏成就 '+ach.length+' / '+Object.keys(ACH).length);const e=document.createElement('div');e.className='jach';for(const id in ACH){const s=document.createElement('span');const got=ach.includes(id);s.textContent=got?ACH[id][0]:'？';s.title=got?ACH[id][1]:(ACHHINT[id]||'');if(got)s.className='ok';e.appendChild(s)}box.appendChild(e);
 return box}
// ===== one difficulty setting for every chapter =====
const DIFF={story:{n:'故事',d:'生命 +2 · 敌人更脆 · 暴雪不那么冷',hp:2,foe:.7,temp:.6},normal:{n:'标准',d:'推荐',hp:0,foe:1,temp:1},hard:{n:'挑战',d:'生命 -1 · 敌人更硬 · 暴雪更冷',hp:-1,foe:1.35,temp:1.3}};
function diff(){return DIFF[G.diff]||DIFF.normal}
function diffHTML(){const box=document.createElement('div');box.className='dif';const l=document.createElement('span');l.textContent='难度';box.appendChild(l);
 for(const k in DIFF){const b=document.createElement('button');b.className='btn'+((G.diff||'normal')===k?' main':'');b.textContent=DIFF[k].n;b.title=DIFF[k].d;b.onclick=e=>{e.stopPropagation();G.diff=k;save();box.replaceWith(diffHTML());UI.toast('难度：'+DIFF[k].n,DIFF[k].d+'（下一场战斗起生效）')};box.appendChild(b)}return box}
