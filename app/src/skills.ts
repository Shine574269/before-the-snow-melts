// Dual skill tree shared by the Phaser chapters.
// The player is ice & machinery, Dream is fire & vitality; owning one of each unlocks the joint skills.
export type Side = 'ice' | 'fire' | 'joint' | 'stat';
export interface Skill { id: string; side: Side; name: string; desc: string; mem?: string; memName?: string; memDesc?: string; repeat?: boolean; }

export const SKILLS: Skill[] = [
  { id: 'parry', side: 'ice', name: '冰霜剑 · 精准弹反', desc: '弹反窗口变长，反弹的子弹伤害翻倍。——屋顶上，你的指尖第一次结了冰。' },
  { id: 'frost', side: 'ice', name: '冰霜领域', desc: '冲刺后留下一圈冰霜，敌人在里面减速、叠冻结。——屋顶上那场暴风雪，你们是踩着冰跑过来的。' },
  { id: 'hook', side: 'ice', name: '机械钩索', desc: '冲刺时射出钩索，把最近的敌人拽过来并冻住。——屋顶断开的地方，Dream 也这样拉过你一把。' },
  { id: 'rewind', side: 'ice', name: '外婆的怀表', desc: '每个房间一次：受到致命伤害时，时间倒回 3 秒。——外婆送她的怀表，九月起就停着。' },
  { id: 'fdash', side: 'fire', name: '烈焰辣椒', desc: 'Dream 每隔几秒冲穿一排敌人，留下燃烧的火痕。——她说「无辣不欢」，不是开玩笑的。' },
  { id: 'phoenix', side: 'fire', name: '凤凰突袭', desc: 'E 技能升级：Dream 化成火鸟俯冲，范围和伤害大幅提升。——最后那发烟花照亮了整座钟楼，她的手心也跟着发烫。' },
  { id: 'shield', side: 'fire', name: '余温手套', desc: '一层带着余温的护盾，抵挡一次伤害，9 秒后重新生成。——她借你的那只手套，「到站再还」。' },
  { id: 'ember', side: 'fire', name: '永冬提灯', desc: '倒下时 Dream 提着灯把你拉起来，回满生命（整章一次），灯光范围也变大。——「我就知道你会跟着灯走。」' },
  { id: 'storm', side: 'joint', name: '冰火风暴', desc: '终结技追加：冰球和火球环绕你们旋转 6 秒，碰到就爆。' },
  { id: 'reso', side: 'joint', name: '时空共振', desc: '终结技追加：所有敌人和子弹放慢 5 秒。——惠更斯的两座钟，会自己对上节拍。' },
  { id: 'rescue', side: 'joint', name: '极限救援', desc: '每个房间一次：你只剩 1 颗心时，Dream 立刻把你治好。——「你行不行啊？……接着，糖！」' },
  { id: 'multi', side: 'stat', name: '多发雪球', desc: '每次多扔一颗雪球。', mem: 'bell', memName: '屋顶的小铃铛', memDesc: '想起屋顶上那串铃声——每次多扔一颗雪球。', repeat: true },
  { id: 'rate', side: 'stat', name: '手速', desc: '射速 +25%。', mem: 'ring', memName: '捞小鸭的手感', memDesc: '捞小鸭时练出来的手感——射速 +25%。', repeat: true },
  { id: 'frate', side: 'stat', name: 'Dream 的火力', desc: 'Dream 的火球更快、更大。', mem: 'soup', memName: '酸甜苦辣汤', memDesc: '那锅不放香菜的汤还热着——Dream 的火力 +35%。', repeat: true },
  { id: 'hp', side: 'stat', name: '多一颗心', desc: '最大生命 +1，并回满。', mem: 'snowman', memName: '奶奶的拐杖糖', memDesc: '糖果摊的奶奶塞给你们的那两颗——最大生命 +1，并回满。', repeat: true },
];

export const SIDE_COL: Record<Side, number> = { ice: 0x2a4a7a, fire: 0x7a3a2a, joint: 0x8a6a2a, stat: 0x3a3a52 };
export const SIDE_NAME: Record<Side, string> = { ice: '你 · 冰霜与机械', fire: 'Dream · 火焰与活力', joint: '联合技', stat: '成长' };

export function offer(owned: Map<string, number>, mem: string[], n = 3): Skill[] {
  const has = (s: Side) => SKILLS.some(k => k.side === s && owned.has(k.id));
  const pool = SKILLS.filter(k => (k.repeat || !owned.has(k.id)) && (k.side !== 'joint' || (has('ice') && has('fire'))));
  // always try to show at least one ice and one fire card so both halves of the tree grow
  const pickFrom = (arr: Skill[]) => arr.splice(Math.floor(Math.random() * arr.length), 1)[0];
  const out: Skill[] = []; const rest = pool.slice();
  for (const side of ['ice', 'fire'] as Side[]) { const c = rest.filter(k => k.side === side); if (c.length) { const k = pickFrom(c); out.push(k); rest.splice(rest.indexOf(k), 1); } }
  const joints = rest.filter(k => k.side === 'joint'); if (joints.length && out.length < n) { const k = pickFrom(joints); out.push(k); rest.splice(rest.indexOf(k), 1); }
  while (out.length < n && rest.length) out.push(pickFrom(rest));
  return out.map(k => (k.mem && mem.includes(k.mem)) ? { ...k, name: k.memName!, desc: k.memDesc! } : k);
}
