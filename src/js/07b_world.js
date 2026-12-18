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
