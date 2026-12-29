// Bright, saturated HD art for the Manchester town chapter — painted with Canvas2D.
import Phaser from 'phaser';
import { paintPerson, peopleReady, personTexture } from './people';

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
function tex(sc: Phaser.Scene, key: string, w: number, h: number, paint: (g: CanvasRenderingContext2D, w: number, h: number) => void) {
  if (sc.textures.exists(key)) return; const t = sc.textures.createCanvas(key, w, h)!; paint(t.getContext(), w, h); t.refresh();
}
const lin = (g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, stops: [number, string][]) => { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
function rr(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) { g.beginPath(); g.roundRect(x, y, w, h, r); }

// characters: bigger, brighter chibis seen from 3/4 front
export function person(g: CanvasRenderingContext2D, o: { coat: string; scarf: string; hair: string; skin?: string; hat?: string; pom?: string; long?: boolean; w?: number; f?: number }) {
  const s = (o.w || 96) / 96; g.save(); g.scale(s, s); const f = o.f ?? -1, la = f < 0 ? 0 : [0, -7, 0, 5][f], lb = f < 0 ? 0 : [0, 5, 0, -7][f], bob = f < 0 ? 0 : [0, -2, 0, -2][f]; g.translate(0, bob);
  g.fillStyle = 'rgba(30,40,90,.25)'; g.beginPath(); g.ellipse(48, 132, 30, 9, 0, 0, 6.283); g.fill();
  g.fillStyle = '#2a2a48'; rr(g, 32, 106 + la, 13, 26 - la * .5, 5); g.fill(); rr(g, 51, 106 + lb, 13, 26 - lb * .5, 5); g.fill();
  g.fillStyle = '#3a2a2a'; rr(g, 30, 128 + la * .6, 17, 7, 3); g.fill(); rr(g, 49, 128 + lb * .6, 17, 7, 3); g.fill();
  g.fillStyle = lin(g, 20, 60, 76, 120, [[0, o.coat], [1, shade(o.coat, -.25)]]); rr(g, 22, 60, 52, 56, 18); g.fill();
  g.fillStyle = shade(o.coat, -.15); g.save(); g.translate(22, 66); g.rotate((lb) * .05); rr(g, -8, 0, 12, 38, 6); g.fill(); g.restore(); g.save(); g.translate(74, 66); g.rotate((la) * .05); rr(g, -4, 0, 12, 38, 6); g.fill(); g.restore();
  g.fillStyle = o.scarf; rr(g, 26, 58, 44, 13, 6); g.fill(); rr(g, 54, 64, 11, 26, 4); g.fill();
  g.fillStyle = 'rgba(255,255,255,.35)'; rr(g, 26, 58, 44, 4, 2); g.fill();
  g.fillStyle = o.skin || '#ffe2cc'; g.beginPath(); g.arc(48, 38, 25, 0, 6.283); g.fill();
  g.fillStyle = o.hair; g.beginPath(); g.arc(48, 33, 26, Math.PI * 1.03, Math.PI * 1.97); g.fill(); g.beginPath(); g.ellipse(48, 18, 24, 12, 0, Math.PI, 0); g.fill();
  if (o.long) { rr(g, 21, 28, 10, 40, 5); g.fill(); rr(g, 65, 28, 10, 40, 5); g.fill(); }
  if (o.hat) { g.fillStyle = o.hat; g.beginPath(); g.arc(48, 24, 27, Math.PI, 0); g.fill(); g.fillStyle = o.scarf; rr(g, 20, 20, 56, 9, 4); g.fill(); g.fillStyle = o.pom || '#ff9fbe'; g.beginPath(); g.arc(48, -2, 10, 0, 6.283); g.fill(); }
  g.fillStyle = '#2a2040'; g.beginPath(); g.ellipse(39, 42, 3.4, 4.4, 0, 0, 6.283); g.ellipse(57, 42, 3.4, 4.4, 0, 0, 6.283); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(40, 40.5, 1.3, 0, 6.283); g.arc(58, 40.5, 1.3, 0, 6.283); g.fill();
  g.fillStyle = 'rgba(255,110,120,.5)'; g.beginPath(); g.ellipse(32, 50, 5, 3.4, 0, 0, 6.283); g.ellipse(64, 50, 5, 3.4, 0, 0, 6.283); g.fill();
  g.strokeStyle = '#8a4a4a'; g.lineWidth = 2; g.beginPath(); g.arc(48, 51, 4, .3, 2.8); g.stroke();
  g.restore();
}
function shade(hex: string, k: number) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, gg = n >> 8 & 255, b = n & 255; const f = (c: number) => Math.max(0, Math.min(255, Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k))); return '#' + [f(r), f(gg), f(b)].map(v => v.toString(16).padStart(2, '0')).join(''); }

export const NPCS: Record<string, any> = {
  tMe: { coat: '#2f6fd8', scarf: '#3ac8e8', hair: '#3a2418' }, tMeF: { coat: '#2f6fd8', scarf: '#3ac8e8', hair: '#3a2418', long: true }, tMeN: { coat: '#2f6fd8', scarf: '#3ac8e8', hair: '#3a2418', hat: '#3a9a6a', pom: '#ffd23a' },
  tDream: { coat: '#fff4ea', scarf: '#ff4a3a', hair: '#4a2a18', hat: '#ffffff', pom: '#ff8ab8', long: true },
  nGuard: { coat: '#2a3a6a', scarf: '#ffd24a', hair: '#7a7a7a', hat: '#1a2448', pom: '#ffd24a' },
  nGran: { coat: '#a84ac8', scarf: '#ffd8f0', hair: '#e8e8f0', hat: '#7a3aa8', pom: '#ffffff' },
  nBusk: { coat: '#2aa86a', scarf: '#ff8a2a', hair: '#1a1a1a' },
  nOwner: { coat: '#d83a3a', scarf: '#ffffff', hair: '#5a3a2a', hat: '#d83a3a', pom: '#ffffff' },
  nKid: { coat: '#ffb02a', scarf: '#3a8aff', hair: '#2a1a10', w: 78 },
  nProf: { coat: '#6a5a8a', scarf: '#5ad0a0', hair: '#c8c8d0' },
  nChef: { coat: '#ffffff', scarf: '#e83a3a', hair: '#1a1a1a', hat: '#ffffff', pom: '#ffffff' },
  nMate1: { coat: '#3a8a5a', scarf: '#f0c040', hair: '#1a1a1a' }, nMate2: { coat: '#e87a3a', scarf: '#ffffff', hair: '#5a3a2a', long: true }, nTA: { coat: '#5a4a8a', scarf: '#8ad8ff', hair: '#2a2a2a' }, nTech: { coat: '#2a5a8a', scarf: '#c8c8c8', hair: '#9a9a9a', hat: '#22314e', pom: '#c8c8c8' },
};

// the player's sprites are painted in the coat colour picked at the start; repaint them when it is a different one
let coatNow = '', rendered = false;
const PLAYER = ['tMe', 'tMeF', 'tMeN'], BLUE = NPCS.tMe.coat;
export function makeTownTextures(sc: Phaser.Scene) {
  const coat = (window as any).BT?.coat?.() || '';
  if (coat !== coatNow) { coatNow = coat; for (const k of PLAYER) { NPCS[k].coat = coat || BLUE; for (const n of [k, ...[0, 1, 2, 3].map(f => k + '_w' + f)]) if (sc.textures.exists(n)) sc.textures.remove(n); } }
  // the rendered figures; the drawn ones above only stand in until the pictures have been decoded, and are repainted afterwards
  if (peopleReady() !== rendered) { rendered = peopleReady(); for (const k in NPCS) for (const n of [k, ...[0, 1, 2, 3].map(f => k + '_w' + f)]) if (sc.textures.exists(n)) sc.textures.remove(n); }
  const body = (key: string, o: any) => personTexture(sc, key, 96, 144, (g) => { g.fillStyle = 'rgba(30,40,90,.25)'; g.beginPath(); g.ellipse(48, 135, 26, 7, 0, 0, 6.283); g.fill(); paintPerson(g, key, 0, 0, 96, 144); }) || tex(sc, key, 96, 144, (g) => person(g, o));
  for (const k in NPCS) { body(k, NPCS[k]); if (k === 'tMe' || k === 'tMeF' || k === 'tMeN' || k === 'tDream') for (let f = 0; f < 4; f++) body(k + '_w' + f, { ...NPCS[k], f }); }
  // fresh snow ground with sparkles
  tex(sc, 'tSnow', 512, 512, (g, w, h) => {
    g.fillStyle = '#f4f8ff'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(190,210,250,${rnd(.08, .22)})`; g.beginPath(); g.ellipse(rnd(0, w), rnd(0, h), rnd(20, 70), rnd(8, 22), rnd(0, 3), 0, 6.283); g.fill(); }
    for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,255,255,${rnd(.6, 1)})`; g.fillRect(rnd(0, w), rnd(0, h), 2, 2); }
  });
  tex(sc, 'tRoad', 256, 256, (g, w, h) => {
    g.fillStyle = '#7d88b0'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(${rnd(220, 245)},${rnd(225, 245)},255,${rnd(.1, .22)})`; g.beginPath(); g.ellipse(rnd(0, w), rnd(0, h), rnd(10, 40), rnd(4, 12), 0, 0, 6.283); g.fill(); }
    g.strokeStyle = 'rgba(70,80,130,.35)'; g.lineWidth = 5; for (const x of [70, 96, 160, 186]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  });
  tex(sc, 'tPave', 128, 128, (g, w, h) => { g.fillStyle = '#c8cee8'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,130,180,.45)'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.moveTo(i * 32 + (i % 2) * 16, 0); g.lineTo(i * 32 + (i % 2) * 16, h); g.stroke(); } g.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 30; i++) g.fillRect(rnd(0, w), rnd(0, h), rnd(4, 14), 3); });
  tex(sc, 'tWater', 256, 128, (g, w, h) => { g.fillStyle = lin(g, 0, 0, 0, h, [[0, '#3a7ad8'], [1, '#2a5ab8']]); g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 3; for (let i = 0; i < 10; i++) { const x = rnd(0, w), y = rnd(0, h); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 15, y - 5, x + 30, y); g.stroke(); } });
  // round snowy tree
  tex(sc, 'tTree', 200, 260, (g) => {
    g.fillStyle = 'rgba(40,60,130,.22)'; g.beginPath(); g.ellipse(100, 246, 70, 16, 0, 0, 6.283); g.fill();
    g.fillStyle = '#7a4a2a'; rr(g, 88, 190, 24, 60, 6); g.fill();
    for (let i = 0; i < 4; i++) { const y = 40 + i * 42, wd = 40 + i * 20; g.fillStyle = ['#1e9a6a', '#22a874', '#2ab47c', '#30c084'][i]; g.beginPath(); g.moveTo(100, y - 34); g.lineTo(100 + wd, y + 40); g.lineTo(100 - wd, y + 40); g.closePath(); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(100, y - 34); g.lineTo(100 + wd * .65, y + 16); g.quadraticCurveTo(100, y + 2, 100 - wd * .65, y + 16); g.closePath(); g.fill(); }
    const cs = ['#ff4a5a', '#ffd23a', '#3ac8ff', '#ff8ad8']; for (let i = 0; i < 12; i++) { g.fillStyle = cs[i % 4]; g.beginPath(); g.arc(rnd(55, 145), rnd(60, 190), 5, 0, 6.283); g.fill(); }
  });
  tex(sc, 'tLamp', 60, 200, (g) => { g.fillStyle = '#2a3048'; rr(g, 26, 40, 8, 156, 3); g.fill(); rr(g, 16, 186, 28, 10, 4); g.fill(); g.fillStyle = '#ffd870'; rr(g, 14, 10, 32, 36, 8); g.fill(); g.fillStyle = '#fff6c8'; rr(g, 20, 16, 20, 24, 6); g.fill(); g.fillStyle = '#2a3048'; rr(g, 10, 4, 40, 8, 3); g.fill(); });
  tex(sc, 'tGlow', 256, 256, (g) => { const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, 'rgba(255,200,110,.75)'); r.addColorStop(.4, 'rgba(255,170,90,.3)'); r.addColorStop(1, 'rgba(255,150,80,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
  tex(sc, 'tBee', 64, 56, (g) => { g.fillStyle = '#ffffffcc'; g.beginPath(); g.ellipse(22, 14, 14, 10, -.5, 0, 6.283); g.ellipse(42, 14, 14, 10, .5, 0, 6.283); g.fill(); g.fillStyle = '#ffc81a'; g.beginPath(); g.ellipse(32, 34, 22, 16, 0, 0, 6.283); g.fill(); g.fillStyle = '#2a2020'; g.fillRect(24, 20, 6, 30); g.fillRect(36, 20, 6, 30); g.beginPath(); g.arc(14, 32, 7, 0, 6.283); g.fill(); });
  tex(sc, 'tBoard', 160, 170, (g) => { g.fillStyle = '#7a4a2a'; g.fillRect(20, 80, 12, 90); g.fillRect(128, 80, 12, 90); g.fillStyle = '#a86a3a'; rr(g, 4, 10, 152, 100, 8); g.fill(); g.fillStyle = '#fff6dc'; g.fillRect(18, 24, 56, 70); g.fillStyle = '#ffe08a'; g.fillRect(84, 24, 58, 40); g.fillStyle = '#ffffff'; rr(g, 0, 4, 160, 14, 6); g.fill(); });
  tex(sc, 'tTram', 520, 170, (g) => { g.fillStyle = 'rgba(40,60,130,.25)'; g.fillRect(10, 150, 500, 14); g.fillStyle = '#ffd21a'; rr(g, 6, 20, 508, 132, 24); g.fill(); g.fillStyle = '#4a4a5a'; rr(g, 6, 112, 508, 24, 8); g.fill(); g.fillStyle = '#bfe6ff'; for (let i = 0; i < 7; i++) { rr(g, 30 + i * 68, 40, 54, 52, 8); g.fill(); } g.fillStyle = '#ffffff'; rr(g, 6, 14, 508, 16, 8); g.fill(); g.fillStyle = '#2a2a3a'; g.font = 'bold 22px sans-serif'; g.fillText('METROLINK', 200, 132); });
  // market stall with a coloured canopy
  const stall = (key: string, c1: string, c2: string, goods: string[]) => tex(sc, key, 300, 260, (g) => {
    g.fillStyle = 'rgba(40,60,130,.25)'; g.beginPath(); g.ellipse(150, 248, 140, 14, 0, 0, 6.283); g.fill();
    g.fillStyle = '#8a5a34'; rr(g, 30, 140, 240, 104, 8); g.fill(); g.fillStyle = '#a8703e'; rr(g, 30, 140, 240, 20, 8); g.fill();
    g.fillStyle = '#6a4224'; g.fillRect(40, 60, 12, 90); g.fillRect(248, 60, 12, 90);
    for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? c1 : c2; g.beginPath(); g.moveTo(20 + i * 43.3, 30); g.lineTo(20 + (i + 1) * 43.3, 30); g.lineTo(20 + (i + 1) * 43.3, 80); g.quadraticCurveTo(20 + (i + .5) * 43.3, 100, 20 + i * 43.3, 80); g.closePath(); g.fill(); }
    g.fillStyle = '#ffffff'; rr(g, 14, 20, 272, 16, 8); g.fill();
    goods.forEach((c, i) => { g.fillStyle = c; rr(g, 50 + i * 50, 116, 40, 30, 8); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; rr(g, 54 + i * 50, 119, 32, 6, 3); g.fill(); });
    for (let i = 0; i < 8; i++) { g.fillStyle = ['#ff4a5a', '#ffd23a', '#3ac8ff', '#9aff7a'][i % 4]; g.beginPath(); g.arc(30 + i * 34, 90 + Math.sin(i) * 4, 5, 0, 6.283); g.fill(); }
  });
  stall('stRing', '#ff3a4a', '#ffffff', ['#ffd23a', '#3ac8ff', '#ff8ad8', '#9aff7a']); stall('stShoot', '#2a6aff', '#ffffff', ['#ff4a4a', '#ffd23a', '#ffffff', '#ff4a4a']);
  stall('stFood', '#ff9a1a', '#fff4c8', ['#c8742a', '#e8a04a', '#c8742a', '#ffcf6a']); stall('stGift', '#1ab46a', '#ffffff', ['#ff4a5a', '#3a8aff', '#ffd23a', '#c84aff']);
  tex(sc, 'tXmas', 360, 520, (g) => {
    g.fillStyle = 'rgba(40,60,130,.25)'; g.beginPath(); g.ellipse(180, 500, 150, 22, 0, 0, 6.283); g.fill(); g.fillStyle = '#7a4a2a'; g.fillRect(166, 430, 28, 70);
    for (let i = 0; i < 6; i++) { const y = 70 + i * 62, wd = 40 + i * 26; g.fillStyle = i % 2 ? '#1a9a5a' : '#22b06a'; g.beginPath(); g.moveTo(180, y - 60); g.lineTo(180 + wd, y + 60); g.lineTo(180 - wd, y + 60); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(180, y - 60); g.lineTo(180 + wd * .55, y + 22); g.quadraticCurveTo(180, y + 8, 180 - wd * .55, y + 22); g.fill(); }
    const cs = ['#ff3a4a', '#ffd23a', '#3ac8ff', '#ff8ad8', '#ffffff']; for (let i = 0; i < 40; i++) { g.fillStyle = cs[i % 5]; g.beginPath(); g.arc(rnd(70, 290), rnd(60, 420), rnd(5, 8), 0, 6.283); g.fill(); }
    g.fillStyle = '#ffd23a'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 14 : 32; g.lineTo(180 + Math.cos(a) * r, 18 + Math.sin(a) * r); } g.fill();
    [['#ff3a4a', 90], ['#3a8aff', 150], ['#ffd23a', 220]].forEach(([c, x]) => { g.fillStyle = c as string; rr(g, x as number, 440, 50, 44, 6); g.fill(); g.fillStyle = '#fff'; g.fillRect((x as number) + 21, 440, 8, 44); });
  });
}

// a building facade in 3/4 top-down: roof slab on top, lit front face below
export function building(sc: Phaser.Scene, key: string, w: number, h: number, style: string, label?: string) {
  tex(sc, key, w, h, (g) => {
    const face = Math.min(h * .55, 260), roofH = h - face;
    const pal: any = { brick: ['#d8583a', '#b8402a', '#7a4a6a', '#ffd88a'], stone: ['#e8c88a', '#c8a060', '#8a6a9a', '#ffe8a8'], glass: ['#5ab0f0', '#3a88d0', '#4a5a8a', '#e8fbff'], red: ['#e8303a', '#b81a2a', '#d8a020', '#ffe08a'], station: ['#9ab0d8', '#7a90c0', '#5a6a9a', '#fff0b8'] }[style] || ['#d8583a', '#b8402a', '#7a4a6a', '#ffd88a'];
    // roof (snow covered)
    // slate roof with shingle rows, chimneys and drifts of snow
    g.fillStyle = shade(pal[2], -.2); rr(g, 0, 0, w, roofH + 10, 10); g.fill();
    for (let y = 8; y < roofH; y += 18) { g.fillStyle = y % 36 ? pal[2] : shade(pal[2], .12); g.fillRect(4, y, w - 8, 14); g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 2; for (let x = (y % 36 ? 0 : 14); x < w; x += 28) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 14); g.stroke(); } }
    for (let i = 0; i < Math.max(1, w / 260); i++) { const cx = rnd(30, w - 70); g.fillStyle = '#8a3a2a'; g.fillRect(cx, 0, 34, Math.min(40, roofH * .5)); g.fillStyle = '#ffffff'; rr(g, cx - 4, -2, 42, 10, 5); g.fill(); }
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= w; x += 24) g.lineTo(x, 10 + Math.sin(x * .07) * 6 + rnd(0, 6)); g.lineTo(w, 0); g.fill();
    for (let i = 0; i < w / 50; i++) { const x = rnd(10, w - 10), y = rnd(14, roofH - 10); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, y, rnd(18, 50), rnd(6, 12), 0, 0, 6.283); g.fill(); g.fillStyle = 'rgba(150,175,235,.45)'; g.beginPath(); g.ellipse(x + 4, y + 5, rnd(14, 36), 4, 0, 0, 6.283); g.fill(); }
    // front face
    g.fillStyle = lin(g, 0, roofH, 0, h, [[0, pal[0]], [1, pal[1]]]); g.fillRect(0, roofH, w, face);
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(0, roofH); for (let x = 0; x <= w; x += 20) g.lineTo(x, roofH + 6 + Math.sin(x * .3) * 4); g.lineTo(w, roofH); g.fill();
    if (style === 'brick') { g.strokeStyle = 'rgba(90,30,30,.18)'; g.lineWidth = 2; for (let y = roofH + 14; y < h; y += 12) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } }
    const cols = Math.max(2, Math.floor(w / 70)), rows = Math.max(1, Math.floor((face - 60) / 70));
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = (c + .5) * w / cols - 18, y = roofH + 26 + r * 70; const lit = Math.random() < .8;
      g.fillStyle = style === 'glass' ? (lit ? '#fff4c0' : '#8ad0ff') : '#3a2a3a'; rr(g, x - 3, y - 3, 42, 50, style === 'stone' ? 18 : 6); g.fill();
      g.fillStyle = lit ? pal[3] : '#4a5a9a'; rr(g, x, y, 36, 44, style === 'stone' ? 16 : 4); g.fill();
      if (lit) { g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x + 4, y + 4, 8, 16); }
      g.fillStyle = '#ffffff'; rr(g, x - 4, y + 44, 44, 6, 3); g.fill();
    }
    // door
    g.fillStyle = '#5a2a2a'; rr(g, w / 2 - 22, h - 60, 44, 60, 14); g.fill(); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(w / 2 + 12, h - 30, 3, 0, 6.283); g.fill();
    // fairy lights along the eaves
    const cs = ['#ff3a4a', '#ffd23a', '#3ac8ff', '#9aff7a']; for (let x = 10; x < w; x += 22) { g.fillStyle = cs[(x / 22 | 0) % 4]; g.beginPath(); g.arc(x, roofH + 14 + Math.sin(x * .05) * 4, 4, 0, 6.283); g.fill(); }
    if (label) { g.fillStyle = 'rgba(30,30,60,.75)'; rr(g, w / 2 - label.length * 12 - 14, roofH + face * .5 - 22, label.length * 24 + 28, 40, 12); g.fill(); g.fillStyle = '#ffffff'; g.font = 'bold 24px "Fredoka","Kuaile",sans-serif'; g.textAlign = 'center'; g.fillText(label, w / 2, roofH + face * .5 + 6); }
  });
}

// swap to walking frames while moving
export function walk(spr: Phaser.GameObjects.Image, base: string, moving: boolean, t: number) { spr.setTexture(moving ? base + '_w' + (Math.floor(t * 8) % 4) : base); }
export function autoWalk(o: any, spr: Phaser.GameObjects.Image, base: string, t: number) { const m = Math.hypot(spr.x - (o._wx ?? spr.x), spr.y - (o._wy ?? spr.y)) > .6; o._wx = spr.x; o._wy = spr.y; o._wm = m ? .12 : (o._wm || 0) - .016; walk(spr, base, o._wm > 0, t);
  // footsteps (recorded foley) for whoever you control — Dream is silent unless she's the one you're playing
  const bt = (window as any).BT; if (m && (base !== 'tDream' || bt?.mode?.() === 'dreamside')) { const ph = Math.floor(t * 3.4); if (ph !== o._sp) { o._sp = ph; bt?.AU?.sfx(/^(Town|Festival|Survival)$/.test(spr.scene?.sys?.settings?.key || '') ? 'snowstep' : 'step', .7); } }
  // a little life: breathing when standing, a bounce and lean when walking, snow puffs under the feet
  if (o._bs == null) o._bs = spr.scaleX; const bs = o._bs, dx = spr.x - (o._px ?? spr.x); o._px = spr.x; o._lean = (o._lean || 0) * .85 + Phaser.Math.Clamp(dx, -6, 6) * .15;
  if (o._wm > 0) { const st = Math.abs(Math.sin(t * 10.8)); spr.setScale(bs * (1 + st * .03), bs * (1 - st * .04 + .02)).setAngle(o._lean * .9);
    const fp = Math.floor(t * 5.4); if (fp !== o._fp && m) { o._fp = fp; const sc = spr.scene; if (sc && sc.add) { const pu = sc.add.ellipse(spr.x + (fp % 2 ? 8 : -8), spr.y - 2, 22, 8, 0xffffff, .55).setDepth(spr.depth - 1); sc.tweens.add({ targets: pu, scaleX: 1.8, scaleY: 1.4, alpha: 0, duration: 520, onComplete: () => pu.destroy() }); } } }
  else spr.setScale(bs, bs * (1 + Math.sin(t * 2.6 + (base === 'tDream' ? 1.3 : 0)) * .012)).setAngle(o._lean * .6); }

// low-poly holiday props (Kenney Holiday Kit, rendered to sprites) with a soft contact shadow
export function prop(sc: Phaser.Scene, key: string, x: number, y: number, scale = .8, solid?: { x: number; y: number; w: number; h: number }[]) {
  if (!sc.textures.exists(key)) return null;
  const img = sc.add.image(x, y, key).setOrigin(.5, .92).setScale(scale).setDepth(y);
  sc.add.ellipse(x, y + 2, img.displayWidth * .7, img.displayWidth * .18, 0x0a1430, .28).setDepth(y - 1);
  if (solid) solid.push({ x: x - img.displayWidth * .3, y: y - 30, w: img.displayWidth * .6, h: 30 });
  return img;
}
