// A little life for the people who stand in a mini-game: walking frames while they move, breathing, a slow sway and a small hop now and then while they stand.
// It only touches the picture (texture, scale, angle), never the place. Scenes may still change the scale themselves: the breathing goes on top of it.
import Phaser from 'phaser';
import { calm } from './kit';
export function alive(sp: Phaser.GameObjects.Image, o: { still?: () => boolean; hop?: boolean; walk?: boolean } = {}) {
  const s = sp.scene, base = sp.texture.key, ph = Math.random() * 6; let bx = sp.scaleX, by = sp.scaleY, wx = bx, wy = by, px = sp.x, py = sp.y, mv = 0;
  const tick = () => { if (!sp.active || !sp.scene) { s.events.off('postupdate', tick); return; } const t = s.time.now / 1000 + ph, d = Math.min(.05, s.game.loop.delta / 1000);
    if (sp.scaleX !== wx || sp.scaleY !== wy) { bx = sp.scaleX; by = sp.scaleY; } // the scene set a new size
    const far = Math.hypot(sp.x - px, sp.y - py); px = sp.x; py = sp.y; mv = far > .5 && far < 200 ? .12 : Math.max(0, mv - d); let kx = 1, ky = 1, a = 0;
    if (o.still?.()) { /* frozen */ } else if (mv > 0) { const q = Math.abs(Math.sin(t * 10.8)); kx = 1 + q * .03; ky = 1.02 - q * .04; a = Math.sin(t * 10.8) * 1.6; }
    else if (!calm()) { const b = Math.sin(t * 2.4); ky = 1 + b * .016; kx = 1 - b * .008; a = Math.sin(t * .9) * .9; if (o.hop) { const u = t % 5.2; if (u < .7) { const q = Math.sin(u / .7 * Math.PI * 2); ky += q * .05 * (1 - u); kx -= q * .035 * (1 - u); } } }
    if (o.walk !== false && !o.still?.()) { const k = mv > 0 ? base + '_w' + Math.floor(t * 8) % 4 : base; if (sp.texture.key !== k && s.textures.exists(k)) sp.setTexture(k); }
    sp.setScale(bx * kx, by * ky).setAngle(a); wx = sp.scaleX; wy = sp.scaleY; };
  s.events.on('postupdate', tick); s.events.once('shutdown', () => s.events.off('postupdate', tick)); return sp;
}
