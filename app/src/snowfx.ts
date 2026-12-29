// Real-looking snowfall over the Phaser canvas: hand-drawn six-armed crystals (several designs), soft out-of-focus
// flakes close to the camera and tiny far ones. Density is set per scene; indoor scenes get none.
const LEVEL: Record<string, number> = { Town: .8, Rooftop: .3, HillSled: .8, IceMaze: .2, Festival: .7, Survival: .5, Dawn: .55, WishTree: .35, Journey: .5, Sled: .7 };
type Fl = { x: number; y: number; z: number; r: number; ph: number; spin: number; a: number; kind: number; vx: number };
const IMGS: HTMLCanvasElement[] = [];

function crystal(seed: number, size: number) {
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d')!; const R = size / 2 - 2;
  let s = seed * 9301 + 49297; const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  const branches = 2 + Math.floor(rnd() * 3), spread = .35 + rnd() * .5, tipFat = rnd() < .5, plate = rnd() < .35;
  x.translate(size / 2, size / 2); x.strokeStyle = '#ffffff'; x.fillStyle = '#ffffff'; x.lineCap = 'round'; x.shadowColor = 'rgba(200,225,255,.9)'; x.shadowBlur = size * .06;
  for (let a = 0; a < 6; a++) { x.save(); x.rotate(a * Math.PI / 3);
    x.lineWidth = Math.max(1.2, size * .035); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -R); x.stroke();
    for (let b = 1; b <= branches; b++) { const p = -R * b / (branches + 1), L = R * spread * (1 - b / (branches + 2)); x.lineWidth = Math.max(1, size * .025); x.beginPath(); x.moveTo(0, p); x.lineTo(-L * .7, p - L * .7); x.moveTo(0, p); x.lineTo(L * .7, p - L * .7); x.stroke(); }
    if (tipFat) { x.beginPath(); x.arc(0, -R * .92, size * .04, 0, 7); x.fill(); }
    x.restore(); }
  if (plate) { x.beginPath(); for (let a = 0; a < 6; a++) { const an = a * Math.PI / 3 - Math.PI / 2; x.lineTo(Math.cos(an) * R * .28, Math.sin(an) * R * .28); } x.closePath(); x.globalAlpha = .55; x.fill(); x.globalAlpha = 1; }
  x.beginPath(); x.arc(0, 0, size * .05, 0, 7); x.fill();
  return c;
}
function bokeh(size: number) { const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d')!; const g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(.55, 'rgba(235,244,255,.35)'); g.addColorStop(1, 'rgba(235,244,255,0)'); x.fillStyle = g; x.fillRect(0, 0, size, size); return c; }

export function initSnowFx() {
  const ph = document.getElementById('ph'); if (!ph || document.getElementById('snowfx')) return;
  for (let i = 0; i < 8; i++) IMGS.push(crystal(i + 1, 96)); IMGS.push(bokeh(96));
  const cv = document.createElement('canvas'); cv.id = 'snowfx'; cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:5'; ph.appendChild(cv);
  const ctx = cv.getContext('2d')!; const flakes: Fl[] = []; let level = 0, target = 0, last = performance.now(), wind = -18, chk = 0;
  const reduce = matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MAX = reduce ? 30 : 90;
  const spawn = (top: boolean): Fl => { const z = Math.random(); const near = z > .93; return { x: Math.random() * 1920, y: top ? -60 : Math.random() * 1080, z, r: near ? 34 + Math.random() * 30 : 5 + z * 20, ph: Math.random() * 6.28, spin: (Math.random() - .5) * 1.2, a: Math.random() * 6.28, kind: near ? 8 : Math.floor(Math.random() * 8), vx: (Math.random() - .5) * 10 }; };
  for (let i = 0; i < MAX; i++) flakes.push(spawn(false));
  (window as any).__snowFx = (v: number) => { target = Math.max(0, Math.min(1.5, v)); };
  (window as any).__snowFxScene = (key: string) => { target = LEVEL[key] ?? 0; };
  // the snow falls over the whole picture, so it has to make way for words: flakes fade out before they touch any text that is fixed to the screen (or a panel marked noSnow = [x, y, w, h])
  let keep: number[][] = [], look = 0;
  const words = () => { const out: number[][] = [], g: any = (window as any).__ph; if (!g || !g.scene) return out;
    const walk = (o: any, fixed: boolean, al: number) => { if (!o.visible || (al *= o.alpha ?? 1) < .15) return; if (o.noSnow) out.push(o.noSnow); if (o.type === 'Container') { for (const k of o.list) walk(k, fixed, al); return; } if (!fixed || o.type !== 'Text' || !o.text) return; const b = o.getBounds(); if (b.right > 0 && b.x < 1920 && b.bottom > 0 && b.y < 1080) out.push([b.x, b.y, b.width, b.height]); };
    for (const sc of g.scene.getScenes(true)) { const c = sc.cameras && sc.cameras.main; if (!c) continue; const still = Math.abs(c.scrollX) < 1 && Math.abs(c.scrollY) < 1; for (const o of sc.children.list as any[]) walk(o, still || o.scrollFactorX === 0, 1); } return out; };
  const frame = (now: number) => {
    requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000); last = now;
    chk -= dt; if (chk <= 0) { chk = .4; const g: any = (window as any).__ph; if (g && g.scene) { const act = g.scene.getScenes(true).filter((x: any) => x.scene.key !== 'Boot'); const top = act[act.length - 1]; target = top ? (LEVEL[top.scene.key] ?? 0) * (top.mg || top.mini || top.busyGame ? .15 : 1) : 0; } }
    level += (target - level) * Math.min(1, dt * 1.5);
    const w = ph.clientWidth, h = ph.clientHeight; if (!w || !h) return; const dpr = Math.min(2, devicePixelRatio || 1);
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    ctx.setTransform(cv.width / 1920, 0, 0, cv.height / 1080, 0, 0); ctx.clearRect(0, 0, 1920, 1080);
    if (level < .01 || (ph as HTMLElement).hidden) return;
    look -= dt; if (look <= 0) { look = .2; keep = words(); }
    const n = Math.floor(MAX * Math.min(1, level)); wind += (Math.sin(now / 4000) * 22 - 14 - wind) * dt * .3;
    for (let i = 0; i < n; i++) { const f = flakes[i]; f.ph += dt * (1 + f.z); f.a += f.spin * dt;
      f.x += (wind * (.4 + f.z) + Math.sin(f.ph) * 14 * f.z + f.vx) * dt; f.y += (30 + 90 * f.z) * dt;
      if (f.y > 1140 || f.x < -120 || f.x > 2040) Object.assign(f, spawn(true), { x: Math.random() * 2100 - 90 });
      let far = 1; for (const [x, y, bw, bh] of keep) { const d = Math.hypot(Math.max(x - f.x, 0, f.x - x - bw), Math.max(y - f.y, 0, f.y - y - bh)) - f.r; if (d < 36) far = Math.min(far, Math.max(0, d / 36)); } if (far <= 0) continue;
      const img = IMGS[f.kind], s = f.r * 2; ctx.globalAlpha = (f.kind === 8 ? .35 : .45 + f.z * .5) * Math.min(1, level * 1.4) * far;
      ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.a); ctx.drawImage(img, -s / 2, -s / 2, s, s); ctx.restore(); }
    ctx.globalAlpha = 1;
  };
  requestAnimationFrame(frame);
}
