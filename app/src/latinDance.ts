// The steps of the cha-cha, in eighth notes from the start of assets/audio/chacha.mp3 (eight to the bar): step on 2, step on 3, cha-cha-cha on 4-and-1.
import { Dancer, Look } from './latinRig';
const PI = Math.PI;
export const DREAM: Look = { top: 0xe3203e, topD: 0x8c0f2c, leg: 0xffd9c2, legD: 0xd89a84, shoe: 0xe8b06a, hair: 0x4a2818, dress: true, long: true, scarf: null, amp: 1, wide: 7.6 };
export const SOLO_LEN = 122; export const POSE_AT = 116;
export function solo() {
  const d = new Dancer(DREAM, [3, 5], [-8, 0], 'b', 'low', 'hip'); d.yaw.v0 = [-.75]; d.yaw.last = [-.75]; d.head.v0 = [-1.7, .16]; d.head.last = [-1.7, .16];
  // two bars of introduction: standing half turned away, an arm goes up slowly, the head comes round, and off
  d.arms(9, 'up', '', 5, false).face(11.4, 0, .9).arms(13.6, 'side', 'side', 1.8); d.turn(14, 0, 2).cha(14, 9);
  // 1–2 basic, forwards and back
  d.rock(18, 3, 13).turn(18, .5).arms(18, 'side', 'front').face(18, .1).turn(20.4, .1).arms(21, 'basic', 'basic').cha(22).arms(24, 'front', 'side', 1.8); d.turn(24, 0);
  d.rock(26, 5, -11).turn(26, -.5).face(26, 0).turn(28.4, 0).arms(29, 'basic', 'basic').cha(30).arms(32, 'side', 'side', 1.8);
  // 3–4 New Yorkers: a long line to one side, then to the other
  d.rock(34, 15, 2).turn(33.9, 1.3, 1.5).arms(34, 'behind', 'ahead', 1.5).face(34, .35, .8).turn(36.3, 0, 1.7).arms(36.6, 'side', 'low', 1.6).cha(38).arms(40, 'side', 'side', 1.7);
  d.rock(42, -15, 2).turn(41.9, -1.3, 1.5).arms(42, 'ahead', 'behind', 1.5).face(42, -.35, .8).turn(44.3, 0, 1.7).arms(44.6, 'low', 'side', 1.6).cha(46).arms(48, 'high', 'side', 1.7).face(48, 0);
  // 5 spot turn
  { const x = d.at.a[0]; d.step(50, 'b', x + 8, 5).turn(50, 1.6, 1.8).arms(50.4, 'chest', 'chest', 1.8).step(52, 'a', x - 1, 0).turn(52.2, PI * 1.35, 2.2).turn(54, PI * 2, 1.9).face(53.4, PI * 2, 1.2); d.cha(54).arms(55, 'side', 'side', 1.4).arms(56.4, 'side', 'high', 1.2); }
  const T = PI * 2;
  // 6 open out and break behind
  d.rock(58, -13, -4).turn(58, T + 1.15).arms(58, 'reach', 'side', 1.5).face(58, T + .5).turn(60.4, T).arms(61, 'chest', 'low', 1.6).cha(62).face(62, T).arms(64, 'side', 'hip', 1.6);
  // 7 forward with the arm overhead
  d.rock(66, 5, 13).turn(66, T + .45).arms(66, 'hip', 'up', 1.6).turn(68.4, T).arms(69.4, 'side', 'side', 2).cha(70).arms(72, 'hip', 'hip', 1.7);
  // 8 hips only: five weights, then a dead stop
  { const x = d.at.b[0] + 5.5; d.step(74, 'a', x + 5.5, 1).turn(74.6, T + .28, 1.2).step(76, 'b', x - 5.5, 1).turn(76.6, T - .28, 1.2).step(78, 'a', x + 5.5, 1).step(79, 'b', x - 5.5, 1).step(80, 'a', x + 7, 1).turn(80, T + .15, 1).arms(80, 'high', 'down', 1.1).face(80, T - .5, .8, -.1); }
  // 9–10 travelling, there and back
  { let x = d.at.a[0]; d.turn(82, T - 1.15).face(82, T - .7, 1, 0).arms(82, 'ahead', 'behind', 1.5).step(82, 'b', x - 13, 0).arms(84, 'behind', 'ahead', 1.5).step(84, 'a', x - 26, 2).arms(86, 'ahead', 'behind', 1.5).step(86, 'b', x - 35, 0).step(87, 'a', x - 32, 2).step(88, 'b', x - 43, 0);
    x = d.at.b[0]; d.turn(90, T + 1.15, 1.9).face(90, T + .7).arms(90, 'behind', 'ahead', 1.7).step(90, 'a', x + 12, 0).arms(92, 'ahead', 'behind', 1.5).step(92, 'b', x + 25, 2).arms(94, 'behind', 'ahead', 1.5).step(94, 'a', x + 34, 0).step(95, 'b', x + 31, 2).step(96, 'a', x + 42, 0).turn(97, T, 1.8).face(97, T); }
  // 11 press to the side and pull in
  { const x = d.at.a[0]; d.step(98, 'b', x - 17, 1).tilt(98.6, 5, 0, 1.6).arms(98.4, 'low', 'reach', 1.5).face(98.4, T - .6, .8).step(100, 'a', x, 0).tilt(101, 0, 0, 1.8).face(101, T).arms(101.4, 'chest', 'chest', 2).step(102, 'b', x - 5.5, 0).step(103, 'a', x, 0).step(104, 'b', x - 5.5, 0).arms(104.4, 'side', 'side', 1.6); }
  // 12 two turns
  { const x = d.at.b[0]; d.step(106, 'a', x + 11, 2).turn(106, T + 1.4, 1.7).arms(107, 'chest', 'chest', 1.7).step(108, 'b', x + 11, 5).turn(108, T + PI * 1.25, 2.1).turn(110, T * 2, 2).face(109.2, T * 2, 1.3).step(110, 'a', x + 14, 1).turn(111.4, T * 2 + PI, 1.7).step(111, 'b', x + 11, 1).turn(113, T * 3, 1.8).face(112.4, T * 3, 1.2).step(112, 'a', x + 13, 1).arms(113.4, 'side', 'side', 1.5); }
  // cha, cha, cha — and stop
  { const x = d.at.a[0], E = T * 3; d.step(114, 'b', x - 7, 1).arms(114.6, 'chest', 'chest', 1.1).step(115, 'a', x + 3, 1).step(116, 'b', x - 23, 2, .9).turn(116, E - .22, 1).arms(116.1, 'reach', 'up', 1.1).tilt(116.3, 3.2, 0, 1.2).face(116.2, E + .3, .8, .13); }
  return d;
}

export const YOU = (f: boolean): Look => ({ top: 0x2f6ad0, topD: 0x1a3f86, leg: 0x343456, legD: 0x1a1a30, shoe: 0x5a3a2c, hair: 0x2a1a14, dress: false, long: f, scarf: 0x3ac0ea, amp: .5, wide: 9.2 });
export type Dir = 'U' | 'D' | 'L' | 'R' | 'T';
export const YOURS: Dir[] = ['U', 'D', 'L', 'D', 'U', 'R', 'U', 'D', 'L', 'D', 'U', 'R', 'T'];
export const pair = (f: boolean) => [new Dancer(YOU(f), [2, 0], [-7, 0], 'a', 'low', 'low'), new Dancer(DREAM, [2, 0], [-7, 0], 'a', 'side', 'hip')];
// one press of the player, danced by both, landing on beat t; now: where the music is. Returns when the last foot is down.
export function together(P: Dancer[], i: number, t: number, now: number): number {
  const dir = YOURS[i], [me, her] = P; if (dir !== 'T') { const s = i % 3;
    for (const d of P) { const h = d === her, f = d.other(), o = d.on, p = d.at[o], m = f === 'a' ? 1 : -1; d.maxD = t - now; if (s === 0) { d.step(t, f, p[0] + (dir === 'U' ? -m * 1 : m * 4), dir === 'U' ? 12 : -10).turn(t + .3, (dir === 'U' ? -m : m) * (h ? .45 : .25), 1.4); h ? d.arms(t + .3, m > 0 ? 'side' : 'front', m > 0 ? 'front' : 'side', 1.4) : d.arms(t + .3, m > 0 ? 'low' : 'front', m > 0 ? 'front' : 'low', 1.4); }
      else if (s === 1) { d.step(t, f, d.at[f][0], 0).turn(t + .3, 0, 1.4).arms(t + .4, 'basic', 'basic', 1.4); } else { d.cha(t, 9); d.maxD = 9; d.arms(t + 1.8, h ? 'side' : 'low', h ? 'side' : 'low', 1.8); } d.maxD = 9; } return i % 3 === 2 ? t + 2 : t; }
  // you lift a hand and Dream goes round under it
  { me.maxD = her.maxD = t - now; const x = her.at.a[0], y = me.at.a[0], T = Math.PI * 2; me.arms(t + .4, 'lead', 'low', 1.5); her.arms(t + .4, 'low', 'over', 1.5); me.step(t, 'b', y - 4, 0); her.step(t, 'b', x - 13, 4); me.maxD = her.maxD = 9; her.turn(t + 1, .9, 1.8).step(t + 2, 'a', x - 14, 0).turn(t + 3, T * .62, 2.2).turn(t + 5, T, 2.1).face(t + 4, T, 1.4).step(t + 4, 'b', x - 20, 0).step(t + 5, 'a', x - 15, 0).step(t + 6, 'b', x - 20, 0); me.step(t + 2, 'a', y + 3, 0).step(t + 4, 'b', y - 5, 0).step(t + 5, 'a', y + 2, 0).step(t + 6, 'b', y - 6, 0);
    her.arms(t + 6.4, 'low', 'reach', 1.4).step(t + 8, 'a', x + 2, 1, .3).arms(t + 8.2, 'high', 'reach', 1.5).face(t + 8, T + .1, 1, .1); me.arms(t + 6.4, 'side', 'low', 1.4).arms(t + 8.2, 'side', 'high', 1.5).face(t + 8, .35, 1); return t + 8; }
}
export const GAP = 60; // between the two of you
export function pairTest() { const P = pair(false); let t = 3; YOURS.forEach((_, i) => { t = Math.ceil(together(P, i, t, t - 1.2) + 1.3); }); return P; }
