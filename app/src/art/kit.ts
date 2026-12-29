// Shared by the rendered looks (roofArt.ts and friends): loading pictures from assets/bg, sprite frames, and a pool of sprites that is refilled every frame.
// Without WebGL, from a file: page, or while the pictures are still on their way, `ready` stays false and the scene keeps its drawn look.
import Phaser from 'phaser';

export type Frames = Record<string, number[]>; // x, y, w, h, foot x and y (0..1), pixels per metre
export const calm = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
export class Kit {
  ready = false; dead = false; into: Phaser.GameObjects.Container | null = null; /* put new sprites in here */ private pool = new Map<string, Phaser.GameObjects.Image>(); private seen = new Set<string>();
  constructor(public s: Phaser.Scene, files: string[], private sheet: string, private frames: Frames, build: () => void) {
    s.events.once('shutdown', () => this.drop());
    if (location.protocol === 'file:' || s.game.renderer.type !== Phaser.WEBGL) return;
    Promise.all(files.map(k => new Promise<void>((ok, no) => { if (s.textures.exists(k)) return ok(); const i = new Image(); i.onload = () => { if (!s.textures.exists(k)) s.textures.addImage(k, i); ok(); }; i.onerror = no; i.src = 'assets/bg/' + k + '.webp'; }))).then(() => {
      if (this.dead) return; if (sheet) { const t = s.textures.get(sheet); for (const [k, f] of Object.entries(frames)) if (!t.has(k)) t.add(k, 0, f[0], f[1], f[2], f[3]); }
      soft(s); build(); this.ready = true; }).catch(() => { /* keep the drawn look */ });
  }
  drop() { this.dead = true; this.ready = false; this.pool.clear(); }
  has(frame: string) { return !!this.frames[frame]; }
  begin() { this.seen.clear(); }
  // a rendered thing with its foot at (x, y); the same id keeps the same sprite. size: height of one metre in pixels
  put(id: string, frame: string, x: number, y: number, size: number, depth = 0) {
    let im = this.pool.get(id); if (!im) { im = this.s.add.image(0, 0, this.sheet, frame); this.into?.add(im); this.pool.set(id, im); } else if (im.frame.name !== frame) im.setFrame(frame);
    const f = this.frames[frame]; this.seen.add(id); return im.setOrigin(f[4], f[5]).setScale(size / f[6]).setPosition(x, y).setDepth(depth).setVisible(true).setRotation(0).setAlpha(1).clearTint();
  }
  // a soft round light or puff
  glow(id: string, x: number, y: number, w: number, h: number, c: number, a: number, depth = 0, add = true) {
    let im = this.pool.get(id); if (!im) { im = this.s.add.image(0, 0, 'st_glow'); this.into?.add(im); this.pool.set(id, im); } this.seen.add(id);
    return im.setBlendMode(add ? Phaser.BlendModes.ADD : Phaser.BlendModes.NORMAL).setPosition(x, y).setDisplaySize(w, h).setTint(c).setAlpha(a).setDepth(depth).setVisible(true);
  }
  end() { for (const [id, im] of this.pool) if (!this.seen.has(id)) im.setVisible(false); }
}
// whole pictures behind a scene; `f` runs once they are all here
export const pics = (s: Phaser.Scene, files: string[], f: (full: (key: string, depth: number) => Phaser.GameObjects.Image, k: Kit) => void) => { const k: Kit = new Kit(s, files, '', {}, () => f((key, depth) => s.add.image(0, 0, key).setOrigin(0).setDisplaySize(1920, 1080).setDepth(depth), k)); return k; };
export function soft(s: Phaser.Scene) {
  if (s.textures.exists('st_glow')) return; const c = s.textures.createCanvas('st_glow', 128, 128)!, g = c.getContext(), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.42)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); c.refresh();
}
// smaller copies of a square-ish power-of-two picture, so that it stays quiet in the distance
export function mips(s: Phaser.Scene, key: string) {
  const gl = (s.game.renderer as any).gl as WebGLRenderingContext, t = (s.textures.get(key).source[0] as any).glTexture?.webGLTexture; if (!t) return;
  const old = gl.getParameter(gl.TEXTURE_BINDING_2D); gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(4, gl.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); gl.bindTexture(gl.TEXTURE_2D, old);
}
// a dark strip behind a line of text, so that it reads on snow and on busy pictures; it goes away while the text is empty
export function plate(t: Phaser.GameObjects.Text, c = '#0e1634c0') {
  const set = t.setText.bind(t), px = 14, py = 7, on = (v: any) => { t.style.backgroundColor = (Array.isArray(v) ? v.join('') : String(v ?? '')) ? c : (null as any); };
  t.x -= px * (1 - 2 * t.originX); t.y -= py * (1 - 2 * t.originY); on(t.text); t.setPadding(px, py, px, py); t.setText = (v: any) => { on(v); return set(v); }; return t;
}
