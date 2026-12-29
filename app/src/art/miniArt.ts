// Rendered pictures for the small games (snowball match, duck pond, crackers, snake, gift-box hopping, bumper cars, and the market behind the board games).
// Only the pictures change: sizes, collisions and rules stay where they were. Until they are here (or without WebGL) the drawn look stays.
import Phaser from 'phaser';
import { Kit } from './kit';
import { FRAMES } from '../atlas/mini';

export class MiniArt {
  back: Phaser.GameObjects.Container; kit: Kit;
  constructor(public s: Phaser.Scene, files: string[], build: (a: MiniArt) => void, parent?: Phaser.GameObjects.Container) {
    this.back = s.add.container(0, 0); parent?.add(this.back);
    this.kit = new Kit(s, ['mini_things', ...files], 'mini_things', FRAMES, () => { if (!this.back.active) return; this.kit.into = this.back; build(this); });
  }
  get ready() { return this.kit.ready && this.back.active; }
  still(frame: string, x: number, y: number, size: number, to = this.back) { const f = FRAMES[frame], im = this.s.add.image(x, y, 'mini_things', frame).setOrigin(f[4], f[5]).setScale(size / f[6]); to.add(im); return im; }
  full(key: string, to = this.back) { const im = this.s.add.image(0, 0, key).setOrigin(0).setDisplaySize(1920, 1080); to.add(im); return im; }
  shade(c: number, a: number, x = 0, y = 0, w = 1920, h = 1080, to = this.back) { const r = this.s.add.rectangle(x, y, w, h, c, a).setOrigin(0); to.add(r); return r; }
  snow(x: number, y: number, w: number, h: number, to = this.back) { const t = this.s.add.tileSprite(x, y, w, h, 'top_snow').setOrigin(0); to.add(t); return t; }
  destroy() { this.kit.drop(); this.back.destroy(); }
}
// the market at night, seen from inside a stall
export const booth = (s: Phaser.Scene, dark = .5, parent?: Phaser.GameObjects.Container) => new MiniArt(s, ['booth'], a => { a.full('booth'); a.shade(0x0c0824, dark); }, parent);
