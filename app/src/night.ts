// Shared night lighting: a deep-blue ambient pass with warm light pools cut into it,
// additive glows on top, falling snow, and a soft vignette. Weather presets change the mood.
import Phaser from 'phaser';

export type Weather = 'night' | 'snow' | 'blizzard' | 'dawn' | 'indoor';
// mul: the colour the whole scene is multiplied by (the moonlit ambient); glows are added on top
const PRESET: Record<Weather, { mul: number; snow: number; wind: number }> = {
  night: { mul: 0x4a5aa8, snow: 40, wind: -20 }, snow: { mul: 0x5464b0, snow: 110, wind: -60 },
  blizzard: { mul: 0x7a8ac8, snow: 320, wind: -420 }, dawn: { mul: 0xc8a8d8, snow: 30, wind: -10 }, indoor: { mul: 0xb08868, snow: 0, wind: 0 },
};
interface L { x: number; y: number; r: number; c: number; f: number; ph: number; glow: Phaser.GameObjects.Image; on: boolean; }

export function nightTextures(sc: Phaser.Scene) {
  if (!sc.textures.exists('nLight')) { const t = sc.textures.createCanvas('nLight', 256, 256)!, g = t.getContext(); const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.8)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); t.refresh(); }
  if (!sc.textures.exists('nGlow')) { const t = sc.textures.createCanvas('nGlow', 256, 256)!, g = t.getContext(); const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(.12, 'rgba(255,255,255,.5)'); r.addColorStop(.5, 'rgba(255,255,255,.12)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); t.refresh(); }
  if (!sc.textures.exists('nVig')) { const t = sc.textures.createCanvas('nVig', 480, 270)!, g = t.getContext(); const r = g.createRadialGradient(240, 135, 80, 240, 135, 300); r.addColorStop(0, 'rgba(4,6,20,0)'); r.addColorStop(.7, 'rgba(4,6,20,.25)'); r.addColorStop(1, 'rgba(4,6,20,.75)'); g.fillStyle = r; g.fillRect(0, 0, 480, 270); t.refresh(); }
  if (!sc.textures.exists('nFlake')) { const t = sc.textures.createCanvas('nFlake', 16, 16)!, g = t.getContext(); const r = g.createRadialGradient(8, 8, 0, 8, 8, 8); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 16, 16); t.refresh(); }
}

export class Night {
  sc: Phaser.Scene; rt: Phaser.GameObjects.Rectangle; lights: L[] = []; gain = 1; flakes: Phaser.GameObjects.Particles.ParticleEmitter | null = null; vig: Phaser.GameObjects.Image; weather: Weather = 'night';
  constructor(sc: Phaser.Scene, weather: Weather = 'night', depth = 4000) {
    this.sc = sc; nightTextures(sc); const p = PRESET[weather]; this.weather = weather;
    this.rt = sc.add.rectangle(0, 0, 1920, 1080, p.mul).setOrigin(0).setScrollFactor(0).setDepth(depth).setBlendMode(Phaser.BlendModes.MULTIPLY);
    this.vig = sc.add.image(0, 0, 'nVig').setOrigin(0).setScrollFactor(0).setDisplaySize(1920, 1080).setDepth(depth + 20);
    if (p.snow) this.snow(p.snow, p.wind, depth + 10);
  }
  snow(n: number, wind: number, depth: number) {
    this.flakes?.destroy();
    this.flakes = this.sc.add.particles(0, 0, 'nFlake', { x: { min: -200, max: 2120 }, y: -20, lifespan: 9000, speedY: { min: 60, max: 160 }, speedX: { min: wind - 30, max: wind + 30 }, scale: { min: .25, max: 1.1 }, alpha: { min: .45, max: .95 }, frequency: 1000 / n, quantity: 1 }).setScrollFactor(0).setDepth(depth);
  }
  setWeather(w: Weather) { const p = PRESET[w]; this.rt.fillColor = p.mul; this.weather = w; this.snow(p.snow, p.wind, this.rt.depth + 10); }
  add(x: number, y: number, r = 260, c = 0xffb060, flicker = 0, fixed = false): L {
    const glow = this.sc.add.image(x, y, 'nGlow').setBlendMode(Phaser.BlendModes.ADD).setTint(c).setDepth(this.rt.depth + 5).setDisplaySize(r * 2.4, r * 2.4).setAlpha(.7 * this.gain);
    if (fixed) glow.setScrollFactor(0); const l = { x, y, r, c, f: flicker, ph: Math.random() * 6, glow, on: true }; this.lights.push(l); return l;
  }
  off(l: L) { l.on = false; l.glow.setVisible(false); }
  update(_extra: { x: number; y: number; r: number }[] = []) {
    const cam = this.sc.cameras.main, t = this.sc.time.now / 1000, vx = cam.scrollX, vy = cam.scrollY, z = cam.zoom;
    for (const l of this.lights) { if (!l.on) continue; const vis = !(l.x + l.r < vx - 50 || l.x - l.r > vx + 1920 / z + 50 || l.y + l.r < vy - 50 || l.y - l.r > vy + 1080 / z + 50); l.glow.setVisible(vis); if (vis && l.f) l.glow.setAlpha(.7 * this.gain * (1 + Math.sin(t * 9 + l.ph) * .08 * l.f + Math.sin(t * 23 + l.ph) * .04 * l.f)); }
  }
}
