// 冰火协作 —— the one system every chapter is built on.
// You are 冰 (J): you freeze — make footholds, slow things, lock enemies, harden the road.
// Dream is 火 (E): she melts and burns — clears ice, lifts you on hot air, lights and warms.
// 冰 + 火 together make a reaction (融化 / 碎冰 / 蒸汽), and every chapter rewards using both.
import Phaser from 'phaser';
import { vfx, vfxFor } from './vfx';

const BT = () => (window as any).BT;
const F = (sz: number, c: string) => ({ fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: sz + 'px', color: c, stroke: '#0a0618', strokeThickness: 6 });

export interface Orb { cd: number; max: number; }

// two charge orbs fixed to the screen: your ice, Dream's fire
export class DuoHud {
  sc: Phaser.Scene; g: Phaser.GameObjects.Graphics; ice: Orb; fire: Orb; t1: Phaser.GameObjects.Text; t2: Phaser.GameObjects.Text;
  constructor(sc: Phaser.Scene, iceLabel: string, fireLabel: string, iceCd: number, fireCd: number, x = 1680, y = 980, depth = 9500) {
    this.sc = sc; this.ice = { cd: 0, max: iceCd }; this.fire = { cd: 0, max: fireCd };
    this.g = sc.add.graphics().setScrollFactor(0).setDepth(depth);
    this.t1 = sc.add.text(x - 70, y + 50, 'J  ' + iceLabel, F(24, '#bfe8ff')).setOrigin(.5).setScrollFactor(0).setDepth(depth + 1);
    this.t2 = sc.add.text(x + 90, y + 50, 'E  ' + fireLabel, F(24, '#ffc890')).setOrigin(.5).setScrollFactor(0).setDepth(depth + 1);
    (this as any).x = x; (this as any).y = y; this.fit();
  }
  ready(o: Orb) { return o.cd <= 0; }
  use(o: Orb, k = 1) { o.cd = o.max * k; }
  // the two key labels must never overlap (English ones are long): shrink both until they clear each other and the screen edge
  fit() { const a = this.t1, b = this.t2; for (let fs = 24; fs >= 14; fs--) { a.setFontSize(fs); b.setFontSize(fs); const gap = (b.x - b.width * b.originX) - (a.x + a.width * (1 - a.originX)); const right = b.x + b.width * (1 - b.originX); if (gap >= 14 && right <= 1910) break; } }
  update(dt: number) {
    const x = (this as any).x, y = (this as any).y; if (!(this as any)._fit || (this as any)._fitK !== this.t1.text + this.t2.text + this.t1.x + this.t2.x) { (this as any)._fit = 1; (this as any)._fitK = this.t1.text + this.t2.text + this.t1.x + this.t2.x; this.fit(); } this.ice.cd = Math.max(0, this.ice.cd - dt); this.fire.cd = Math.max(0, this.fire.cd - dt);
    const g = this.g; g.clear();
    const orb = (cx: number, o: Orb, col: number) => { const f = 1 - o.cd / o.max; g.fillStyle(0x0a1024, .75).fillCircle(cx, y, 38); g.fillStyle(col, f >= 1 ? .95 : .35).slice(cx, y, 34, -Math.PI / 2, -Math.PI / 2 + f * 6.283, false).fillPath(); g.lineStyle(4, col, f >= 1 ? 1 : .4).strokeCircle(cx, y, 38); };
    orb(x - 70, this.ice, 0x9fd8ff); orb(x + 90, this.fire, 0xff9a4a);
  }
  setVisible(v: boolean) { this.g.setVisible(v); this.t1.setVisible(v); this.t2.setVisible(v); }
}

// floating reaction word in world space
export function reaction(sc: Phaser.Scene, x: number, y: number, name: string, col = '#ffe0b0', size = 44) {
  { const k = vfxFor(name); if (k) vfx(sc, k, x, y + 90, size / 44); }
  const t = sc.add.text(x, y, name, F(size, col)).setOrigin(.5).setDepth(9600);
  sc.tweens.add({ targets: t, y: y - 90, alpha: 0, duration: 900, ease: 'Cubic.out', onComplete: () => t.destroy() });
}

// a short card that states the chapter's version of the ice/fire rule; shown once per chapter
// guest edition only (index.html?guest): gentler numbers; every scene's skipGame() is called only by its skip button
export const EASY = !!(window as any).__GUEST;
// one value for each difficulty (story, normal, hard) in the action chapters. The guest edition has its own easy numbers, so it always gets the normal one here
export const byDiff = <T>(story: T, normal: T, hard: T): T => { const d = EASY ? '' : (window as any).BT?.G?.diff; return d === 'story' ? story : d === 'hard' ? hard : normal; };
// the quick story of the guest edition: which of its games is running ('' everywhere else). Nothing can hurt you or fail there,
// and each puzzle has helpStep(): one press of the hint button does the next correct step for you
export const quick = (): string => (EASY && (window as any).BT?.guest?.stop) || '';
// the walls, trees and maps of the ending hold made-up entries in the guest edition: say so on screen
export function demoNote(s: Phaser.Scene) { if (EASY) s.add.text(1885, 34, '演示数据。你自己写的只存在这台设备上。', { fontFamily: '"Kuaile","Fredoka",sans-serif', fontSize: '21px', color: '#ffe7b0', stroke: '#0a1430', strokeThickness: 4, align: 'right', lineSpacing: 4, wordWrap: { width: 300, useAdvancedWrap: true } }).setOrigin(1, 0).setDepth(30); }
export async function ruleCard(key: string, lines: string[]) {
  const bt = BT(); bt.G.duoSeen = bt.G.duoSeen || {}; if (bt.G.duoSeen[key]) return; bt.G.duoSeen[key] = 1; bt.save();
  await bt.say(['|【冰火协作】' + lines[0], ...lines.slice(1).map(l => '|' + l)]);
}
