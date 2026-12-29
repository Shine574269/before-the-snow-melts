// Entry: boot the classic engine (chapters 1–6, 8, 9), then host Phaser chapters on demand.
import legacySrc from './legacy.gen.js?raw';
import Phaser from 'phaser';
import { K_SFX, K_IMG, K_CG } from './kassets';
import { FONT_CSS, FONT_CSS_EN } from './kfonts';
import { mathReady, typesetEl } from './math';
import './cjkwrap';
import { placeSchool, oldSchoolKey, zhPart } from './schools';
// the save is keyed by name + major + school; different spellings of one school (曼大 / UoM / University of Manchester) give one key
(window as any).__oldSchoolKeys = (s: string) => { const t = String(s || '').trim(), p = placeSchool(t); return [t, p ? p.label : t, zhPart(t)].filter(Boolean).map(oldSchoolKey); }; // the same school typed before the list grew
(window as any).__schoolKey = (s: string) => { const t = String(s || '').trim(); if (!t) return 'university of manchester'; const p = placeSchool(t); return (p ? p.key : t).toLowerCase().replace(/\s+/g, ' '); };
(window as any).__typeset = typesetEl; setTimeout(() => { mathReady(); }, 2500);
{ const st = document.createElement('style'); st.textContent = FONT_CSS + ((window as any).__EN ? FONT_CSS_EN : ''); document.head.appendChild(st); for (const f of ['400 16px Wenkai', '600 16px Wenkai', '16px Kuaile', '400 16px Fredoka', '600 16px Fredoka']) document.fonts?.load(f).catch(() => {}); }
(window as any).K_SFX = K_SFX; (window as any).K_IMG = K_IMG; (window as any).K_CG = K_CG;
for (const k of Object.keys(K_IMG)) if (/^(h[A-Z]|u[A-Z]|ic_|icK_)/.test(k)) document.documentElement.style.setProperty('--' + k, `url(${K_IMG[k]})`);
import { loadKenney, vfx, shell } from './vfx';
import { impact } from './fx';
if ((window as any).__DEV) (window as any).__fx = { vfx, shell, impact, scene: () => game && game.scene.getScenes(true).pop() }; // for tools and test.html
import { makeTextures } from './textures';
import { Undercroft } from './scenes/Undercroft';
import { Sled } from './scenes/Sled';
import { Town } from './scenes/Town';
import { Mirror } from './scenes/Mirror';
import { TrainDef } from './scenes/TrainDef';
import { Festival } from './scenes/Festival';
import { Survival } from './scenes/Survival';
import { Rooftop } from './scenes/Rooftop';
import { Archive } from './scenes/Archive';
import { Boss } from './scenes/Boss';
import { Sewer } from './scenes/Sewer';
import { IceMaze } from './scenes/IceMaze';
import { Arcade } from './scenes/Arcade';
import { initSnowFx } from './snowfx';
import { HomeMap } from './scenes/HomeMap';
import { WishTree } from './scenes/WishTree';
import { MajorTree } from './scenes/MajorTree';
import { SchoolMap } from './scenes/SchoolMap';
import { Invite } from './scenes/Invite';
import { HillSled } from './scenes/HillSled';
import { Graph } from './scenes/Graph';
import { Dumpling } from './scenes/Dumpling';
import { Guzheng } from './scenes/Guzheng';
import { Draughts } from './scenes/Draughts';
import { Latin } from './scenes/Latin';
import { Dawn } from './scenes/Dawn';
import { Lab } from './scenes/Lab';
import { Journey } from './scenes/Journey';

const s = document.createElement('script');
s.textContent = legacySrc;
document.body.appendChild(s);

let game: Phaser.Game | null = null;
let pending: string | null = null, pendingData: any = {};

class Boot extends Phaser.Scene {
  constructor() { super('Boot'); }
  preload() { loadKenney(this); }
  create() {
    makeTextures(this);
    this.input.keyboard!.addCapture('UP,DOWN,LEFT,RIGHT,SPACE');
    if (pending) { const k = pending; pending = null; this.scene.start(k, pendingData); }
  }
}

// Every chapter scene starts clean: before each (re)start, every field the class declares is put back to
// the value a brand-new instance would have, so nothing from an earlier attempt (timers, flags, half-finished
// fights) leaks into a restart, a retry from the pause menu or a continue from the title screen.
function freshOnStart(C: any) {
  const orig = C.prototype.init;
  C.prototype.init = function (data: any) {
    const tmp = new C();
    for (const k of Object.keys(tmp)) { if (k === 'sys') continue; const v = tmp[k]; (this as any)[k] = v; }
    if (orig) orig.call(this, data);
  };
}
[Undercroft, Sled, Town, Mirror, TrainDef, Festival, Survival, Rooftop, Archive, Boss, Dawn, Lab, Journey, Sewer, IceMaze, HillSled, Arcade, HomeMap, WishTree, MajorTree, SchoolMap, Invite, Graph, Dumpling, Guzheng, Draughts, Latin].forEach(freshOnStart);

function ensureGame() {
  if (game) return game;
  game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'ph',
    width: 1920,
    height: 1080,
    backgroundColor: '#05070f',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    physics: { default: 'arcade', arcade: { debug: false } },
    render: { antialias: true, roundPixels: false },
    scene: [Boot, Arcade, HomeMap, WishTree, MajorTree, SchoolMap, Invite, Graph, Dumpling, Guzheng, Draughts, Latin, Undercroft, Sled, Town, Mirror, TrainDef, Festival, Survival, Rooftop, Archive, Boss, Dawn, Lab, Journey, Sewer, IceMaze, HillSled],
  });
  (window as any).__ph = game; initSnowFx();
  return game;
}

// while a text box has focus, Phaser must not swallow the letters typed into it
document.addEventListener('focusin', e => { const t = e.target as HTMLElement; if (game && t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) { const kb: any = game.input.keyboard; if (kb) { kb.preventDefault = false; kb.enabled = false; } } });
// a text box removed while focused never fires focusout, so also check a few times a second
setInterval(() => { const kb: any = game && game.input.keyboard; if (!kb || kb.enabled) return; const t = document.activeElement as HTMLElement | null; if (!t || !(t.tagName === 'INPUT' || t.tagName === 'TEXTAREA') || !t.isConnected) { kb.preventDefault = true; kb.enabled = true; } }, 250);
document.addEventListener('focusout', e => { const t = e.target as HTMLElement; if (game && t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) { const kb: any = game.input.keyboard; if (kb) { kb.preventDefault = true; kb.enabled = true; } } });
(window as any).PH = {
  start(key: string, data: any = {}) { // always pass data: Phaser would hand the scene what it got last time
    pendingData = data;
    const g = ensureGame();
    if (!g.isBooted || !g.scene.isActive('Boot') && !g.textures.exists('floor')) { pending = key; return; }
    g.scene.getScenes(true).forEach(sc => { if (sc.scene.key !== 'Boot') g.scene.stop(sc.scene.key); });
    g.scene.start(key, data);
    g.loop.wake();
  },
  stop() {
    if (!game) return;
    game.scene.getScenes(true).forEach(sc => { if (sc.scene.key !== 'Boot') game.scene.stop(sc.scene.key); });
    game.loop.sleep();
  },
};
