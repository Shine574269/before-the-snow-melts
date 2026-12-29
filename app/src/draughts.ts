// 国际跳棋: the rules of international draughts on 10 x 10 squares, and a small search for Dream's moves. No drawing in here.
// Squares are r * 10 + c with row 0 at the top; only the squares where r + c is odd are used. Side 1 is the player and moves up, side -1 is Dream.
// 1 / -1 = a man, 2 / -2 = a king.
export type Board = Int8Array;
export type Side = 1 | -1;
export interface Move { path: number[]; caps: number[] } // path[0] is where the piece stands
export const N = 10;
const DIRS = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
const on = (r: number, c: number) => r >= 0 && r < N && c >= 0 && c < N;
export const sideOf = (v: number): Side | 0 => v > 0 ? 1 : v < 0 ? -1 : 0;

// rows: how many rows of pieces each side starts with, back: empty rows behind them
export function setup(rows: number, back = 0): Board {
  const b = new Int8Array(N * N); for (let r = back; r < back + rows; r++) for (let c = 0; c < N; c++) { if ((r + c) % 2) b[r * N + c] = -1; const q = N - 1 - r; if ((q + c) % 2) b[q * N + c] = 1; } return b;
}
export function place(me: number[], her: number[], myKings: number[] = [], herKings: number[] = []): Board { const b = new Int8Array(N * N); me.forEach(i => b[i] = 1); her.forEach(i => b[i] = -1); myKings.forEach(i => b[i] = 2); herKings.forEach(i => b[i] = -2); return b; }

// Capturing is compulsory, forwards and backwards, and the way that takes the most pieces must be chosen. Taken pieces leave the board
// only when the move is over: they may not be jumped twice, and they still stand in the way.
export function moves(b: Board, side: Side): Move[] {
  let best = 1; let caps: Move[] = [];
  const jump = (at: number, king: boolean, path: number[], taken: number[]) => {
    const r = Math.floor(at / N), c = at % N; let more = false;
    for (const [dr, dc] of DIRS) {
      let y = r + dr, x = c + dc; if (king) while (on(y, x) && b[y * N + x] === 0) { y += dr; x += dc; }
      if (!on(y, x)) continue; const v = y * N + x; if (sideOf(b[v]) !== -side || taken.includes(v)) continue;
      y += dr; x += dc; while (on(y, x) && b[y * N + x] === 0) { more = true; jump(y * N + x, king, [...path, y * N + x], [...taken, v]); if (!king) break; y += dr; x += dc; }
    }
    if (!more && taken.length >= best) { if (taken.length > best) { best = taken.length; caps = []; } caps.push({ path, caps: taken }); }
  };
  for (let i = 0; i < N * N; i++) if (sideOf(b[i]) === side) { const v = b[i]; b[i] = 0; jump(i, Math.abs(v) === 2, [i], []); b[i] = v; }
  if (caps.length) return caps;
  const out: Move[] = [];
  for (let i = 0; i < N * N; i++) if (sideOf(b[i]) === side) { const r = Math.floor(i / N), c = i % N, king = Math.abs(b[i]) === 2;
    for (const [dr, dc] of DIRS) { if (!king && dr !== -side) continue; let y = r + dr, x = c + dc; while (on(y, x) && b[y * N + x] === 0) { out.push({ path: [i, y * N + x], caps: [] }); if (!king) break; y += dr; x += dc; } } }
  return out;
}
// a man becomes a king only when its move ends on the far row
export function play(b: Board, m: Move): Board { const n = b.slice() as Board, from = m.path[0], to = m.path[m.path.length - 1], v = n[from]; n[from] = 0; m.caps.forEach(i => n[i] = 0); n[to] = v === 1 && to < N ? 2 : v === -1 && to >= N * (N - 1) ? -2 : v; return n; }
export const count = (b: Board, side: Side) => b.reduce((n, v) => n + (sideOf(v) === side ? 1 : 0), 0);
export const keyOf = (b: Board, side: Side) => side + b.join('');

// how good the board is for side 1
function worth(b: Board) { let s = 0; for (let i = 0; i < N * N; i++) { const v = b[i]; if (!v) continue; const r = Math.floor(i / N), c = i % N, mid = 4.5 - Math.abs(c - 4.5); if (v === 1) s += 100 + (9 - r) * 3 + mid + (r === 9 ? 5 : 0); else if (v === -1) s -= 100 + r * 3 + mid + (r === 0 ? 5 : 0); else s += v > 0 ? 290 + mid : -290 - mid; } return s; }
let nodes = 0;
function search(b: Board, side: Side, depth: number, lo: number, hi: number, ply: number): number {
  const L = moves(b, side); if (!L.length) return -9000 + ply; nodes++;
  if ((depth <= 0 && !L[0].caps.length) || ply > 14 || nodes > 60000) return side * worth(b); // a capture is always played out first
  let best = -99999; for (const m of L) { const v = -search(play(b, m), -side as Side, depth - 1, -hi, -lo, ply + 1); if (v > best) best = v; if (v > lo) lo = v; if (lo >= hi) break; } return best;
}
// how good the board is for the side that is to move, looking a few moves ahead
export function judge(b: Board, side: Side, depth: number): number { nodes = 0; return search(b, side, depth, -99999, 99999, 0); }
// depth: how far ahead to look; slack: how much worse than the best a move may look and still be picked now and then;
// seen: the positions so far, so that the side that is ahead does not walk in circles into a draw
export function choose(b: Board, side: Side, depth: number, slack = 0, seen: string[] = []): Move {
  const L = moves(b, side); if (L.length === 1) return L[0]; nodes = 0; const ahead = side * worth(b) > 60;
  const S = L.map(m => { const n = play(b, m), k = ahead ? keyOf(n, -side as Side) : ''; return { m, v: -search(n, -side as Side, depth - 1, -99999, 99999, 1) + Math.random() * (slack || 1) - (ahead ? 70 * seen.filter(x => x === k).length : 0) }; }); S.sort((x, y) => y.v - x.v); return S[0].m;
}

// ---- when a game is drawn: FMJD, Annex 1, articles 6.1 to 6.4 ----
export type Draw = 'three' | 'kings' | 'sixteen' | 'five' | 'diagonal' | 'bare';
// numbers of single moves: quiet = king moves without a capture; the rest count from the first position of that kind, -1 = not there
export interface Count { quiet: number; end: number; two: number; diag: number }
export const LIMIT = { quiet: 50, end: 32, two: 10, diag: 10 }; // 25, 16, 5 and 5 moves by each player
const men = (b: Board, s: Side) => b.reduce((o, v) => { if (sideOf(v) === s) { o.all++; if (Math.abs(v) === 2) o.kings++; } return o; }, { all: 0, kings: 0 });
// a lone king against at most three pieces with a king among them: how many pieces the stronger side has, and whether the lone king has the long diagonal to itself
export function ending(b: Board): { strong: number; diag: boolean } | null {
  const a = men(b, 1), z = men(b, -1), lone = (o: any) => o.all === 1 && o.kings === 1; const s: Side | 0 = lone(z) && a.kings && a.all <= 3 ? 1 : lone(a) && z.kings && z.all <= 3 ? -1 : 0; if (!s) return null;
  let own = false, other = false; for (let r = 0; r < N; r++) { const v = sideOf(b[r * N + 9 - r]); if (v === -s) own = true; if (v === s) other = true; } return { strong: s === 1 ? a.all : z.all, diag: own && !other };
}
export const fresh = (b: Board): Count => tally({ quiet: -1, end: -1, two: -1, diag: -1 }, b, true);
export function tally(c: Count, b: Board, quiet: boolean): Count { const e = ending(b); return { quiet: quiet ? c.quiet + 1 : 0, end: e ? c.end + 1 : -1, two: e && e.strong <= 2 ? c.two + 1 : -1, diag: e && e.strong === 3 && e.diag ? c.diag + 1 : -1 }; }
// can the side to move win at once, or within one more move, whatever the other does? Enough to tell a dead king-against-king ending from a trap
function traps(b: Board, side: Side, d: number): boolean { return d > 0 && moves(b, side).some(m => { const n = play(b, m), R = moves(n, -side as Side); return !R.length || (d > 1 && R.every(o => traps(play(n, o), side, d - 1))); }); }
// called after every move, once it is clear that the side to move still has one
export function drawn(b: Board, side: Side, c: Count, seen: string[]): Draw | null {
  const k = seen[seen.length - 1]; if (seen.filter(x => x === k).length >= 3) return 'three';
  const e = ending(b); if (e && e.strong === 1 && !traps(b, side, 2) && !moves(b, side).every(m => traps(play(b, m), -side as Side, 1))) return 'bare';
  if (c.two >= LIMIT.two) return 'five'; if (c.diag >= LIMIT.diag) return 'diagonal'; if (c.end >= LIMIT.end) return 'sixteen'; if (c.quiet >= LIMIT.quiet) return 'kings'; return null;
}
// how many more moves each side has before one of the counting rules ends the game; only told when it is close
export function movesLeft(c: Count): number | null { const L = [LIMIT.quiet - c.quiet]; if (c.end >= 0) L.push(LIMIT.end - c.end); if (c.two >= 0) L.push(LIMIT.two - c.two); if (c.diag >= 0) L.push(LIMIT.diag - c.diag); const m = Math.ceil(Math.min(...L) / 2); return c.end >= 0 || m <= 10 ? m : null; }

// ---- endgames that can be won: is there a win for `side` (to move) within n of its own moves, whatever the other does? ----
// null = too many positions to tell. Everything is tried, so a yes is a proof.
let left = 0; const known = new Map<string, boolean>();
function wins(b: Board, side: Side, n: number): boolean {
  if (n <= 0) return false; const k = n + keyOf(b, side), o = known.get(k); if (o !== undefined) return o; if (--left < 0) return false;
  const r = moves(b, side).some(m => holds(play(b, m), side, n)); if (left >= 0) known.set(k, r); return r;
}
const holds = (b: Board, side: Side, n: number): boolean => { const R = moves(b, -side as Side); return !R.length || (n > 1 && R.every(m => wins(play(b, m), side, n - 1))); };
// the fewest moves in which `side` wins by force, up to `most`; 0 = no such win, null = could not tell. With a move: after that move
export function winIn(b: Board, side: Side, most: number, m?: Move, budget = 60000): number | null { left = budget; if (known.size > 200000) known.clear(); for (let n = 1; n <= most; n++) { const r = m ? holds(play(b, m), side, n) : wins(b, side, n); if (left < 0) return null; if (r) return n; } return 0; }

// Starting positions, made for this game by a search (tools/draughts_find.ts). Blue is to move in all of them.
// ENDS: a proven win in n moves with only one right first move; pieces are given away first, and the rest are taken in one go.
export const ENDS: { n: number; me: number[]; her: number[] }[] = [
  { n: 3, me: [49, 58, 69, 76, 87], her: [14, 16, 34, 36, 74] }, { n: 3, me: [32, 52, 61, 70], her: [12, 34, 36, 58] }, { n: 3, me: [30, 52, 58, 61, 89], her: [34, 38, 70, 74, 76] }, { n: 3, me: [27, 36, 38, 41], her: [34, 49, 54, 74, 76] },
  { n: 3, me: [50, 56, 69, 78], her: [16, 18, 54, 76] }, { n: 4, me: [32, 34, 49, 58, 69], her: [12, 14, 54, 74, 76] }, { n: 4, me: [29, 34, 36, 38, 85], her: [12, 52, 54, 56, 72] }, { n: 5, me: [27, 30, 34, 36, 38], her: [10, 12, 49, 58, 61, 63] }];
// MIDS: level positions out of games the search played against itself: as many pieces each, nothing to take, no quick win for either side
export const MIDS: { me: number[]; her: number[] }[] = [
  { me: [52, 70, 72, 74, 78, 81, 85, 87, 89, 90, 92, 94, 96, 98], her: [1, 3, 5, 7, 9, 10, 12, 14, 18, 23, 25, 27, 30, 56] },
  { me: [56, 67, 69, 72, 76, 78, 87, 89, 90, 92, 94, 96, 98], her: [1, 3, 5, 7, 9, 16, 18, 21, 27, 29, 36, 38, 41] },
  { me: [52, 54, 63, 65, 67, 69, 70, 72, 74, 85, 90, 94, 96, 98], her: [3, 9, 10, 12, 14, 21, 25, 30, 32, 34, 36, 41, 47, 49] },
  { me: [52, 61, 63, 65, 67, 70, 72, 74, 87, 90, 92, 94, 96, 98], her: [1, 3, 5, 7, 9, 10, 14, 16, 25, 30, 34, 36, 45, 50] },
  { me: [50, 52, 54, 61, 63, 65, 69, 72, 74, 83, 85, 92, 96, 98], her: [1, 3, 7, 14, 16, 18, 21, 23, 25, 30, 32, 34, 36, 41] },
  { me: [52, 61, 69, 70, 72, 78, 81, 83, 85, 87, 90, 94, 96, 98], her: [1, 3, 5, 7, 9, 10, 16, 21, 25, 30, 32, 34, 36, 47] }
];
