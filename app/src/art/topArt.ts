// The town (chapter 1) and the Christmas market (chapter 4) seen from above, in rendered buildings, stalls, trees and snowy ground.
// Only the pictures change: every sprite keeps its place, its depth and its collision box. Until the pictures are here (or without WebGL) the drawn look stays.
import Phaser from 'phaser';
import { Kit, Frames } from './kit';
import { Night } from '../night';
import { FRAMES as TOP } from '../atlas/top';
import { FRAMES as TOWN } from '../atlas/town';
import { FRAMES as FEST } from '../atlas/fest';
import { FRAMES as BLIZ } from '../atlas/bliz';

const SHEET: Record<string, Frames> = { top_things: TOP, town_things: TOWN, fest_things: FEST, bliz_things: BLIZ };
type Img = Phaser.GameObjects.Image;
export class TopArt {
  ready = false; private queue: (() => void)[] = []; private sheets: string[];
  constructor(public s: Phaser.Scene, sheets: string[], ground: string[]) {
    this.sheets = sheets.filter(k => SHEET[k]);
    new Kit(s, [...sheets, ...ground], '', {}, () => {
      for (const k of this.sheets) { const t = s.textures.get(k); for (const [n, f] of Object.entries(SHEET[k])) if (!t.has(n)) t.add(n, 0, f[0], f[1], f[2], f[3]); }
      this.ready = true; this.queue.forEach(f => f()); this.queue = []; });
  }
  on(f: () => void) { this.ready ? f() : this.queue.push(f); }
  // give a sprite its rendered picture, standing on (x, y); k: 1 = 100 px per metre
  look(im: Img, frame: string, x: number, y: number, k = 1) {
    const key = this.sheets.find(q => SHEET[q][frame])!, f = SHEET[key][frame]; this.s.tweens.getTweensOf(im).length || im.setAngle(0);
    return im.setTexture(key, frame).setOrigin(f[4], f[5]).setScale(k * 100 / f[6]).setPosition(x, y);
  }
  swap(im: Img, frame: string, x = im.x, y = im.y, k = 1) { this.on(() => im.active && this.look(im, frame, x, y, k)); return im; }
  put(frame: string, x: number, y: number, depth = y, k = 1) { return this.look(this.s.add.image(x, y, '__WHITE'), frame, x, y, k).setDepth(depth); }
  tile(key: string, x: number, y: number, w: number, h: number, depth: number) { return this.s.add.tileSprite(x, y, w, h, key).setOrigin(0).setDepth(depth).setTileScale(/road|pave/.test(key) ? .7 : 1); }
  // lamplight on the ground
  pool(x: number, y: number, r: number, c = 0xffa850, a = .34) { this.on(() => this.s.add.image(x, y, 'st_glow').setBlendMode(Phaser.BlendModes.ADD).setTint(c).setAlpha(a).setDisplaySize(r * 2, r * 1.3).setDepth(-70)); }
  // ragged snow lying over an edge. side: which side of the paving the snow comes from
  bank(side: 'n' | 's' | 'w' | 'e', x: number, y: number, len: number, depth = -78) {
    const t = this.s.add.tileSprite(x, y, len, 96, 'top_bank').setDepth(depth).setOrigin(0, .3); t.tilePositionX = (x * 7 + y * 3) % 1024;
    if (side === 's') t.setAngle(180).setPosition(x + len, y); else if (side === 'w') t.setAngle(-90).setPosition(x, y + len); else if (side === 'e') t.setAngle(90).setPosition(x, y); return t;
  }
  // the pictures carry their own night: a lighter wash over people, softer lamps on top
  night(n: Night) { this.on(() => { n.rt.fillColor = 0xccd4f8; n.gain = .5; for (const l of n.lights) l.glow.setAlpha(.7 * n.gain); }); }
}
