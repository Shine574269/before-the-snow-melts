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
// depth: how far ahead to look; slack: how much worse than the best a move may look and still be picked now and then
export function choose(b: Board, side: Side, depth: number, slack = 0): Move {
  const L = moves(b, side); if (L.length === 1) return L[0]; nodes = 0;
  const S = L.map(m => ({ m, v: -search(play(b, m), -side as Side, depth - 1, -99999, 99999, 1) + Math.random() * (slack || 1) })); S.sort((x, y) => y.v - x.v); return S[0].m;
}
