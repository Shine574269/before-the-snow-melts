// Finds the starting positions of the draughts game (ENDS and MIDS in app/src/draughts.ts); not part of the game.
// cd app && node_modules/.bin/esbuild ../tools/draughts_find.ts --bundle --platform=node --outfile=/tmp/f.js && node /tmp/f.js end|mid <seconds>
import { moves, play, place, setup, winIn, count, choose, judge, fresh, tally, drawn, keyOf, Board } from '../app/src/draughts';
function end() {
const dark:number[]=[];for(let i=0;i<100;i++)if((Math.floor(i/10)+i%10)%2)dark.push(i);
const t0=Date.now(),T=+process.argv[3]*1000;let tries=0;const R=Math.random;
// forcing filter: my moves must capture or force a capture; fast
let nn=0;function f(b:Board,n:number):boolean{if(n<=0||++nn>400)return false;for(const m of moves(b,1)){const c=play(b,m),r=moves(c,-1);if(!r.length)return true;if(n>1&&r[0].caps.length&&r.every(o=>f(play(c,o),n-1)))return true}return false}
while(Date.now()-t0<T){tries++;const n=4+(R()*4|0);const h=n+(R()<.4?1:0);const used=new Set<number>();const pick=(lo:number,hi:number)=>{for(;;){const i=dark[R()*50|0],r=Math.floor(i/10);if(r>=lo&&r<=hi&&!used.has(i)){used.add(i);return i}}};
 const me:number[]=[],he:number[]=[];for(let i=0;i<n;i++)me.push(pick(2,8));for(let i=0;i<h;i++)he.push(pick(1,7));const b=place(me,he);
 const L=moves(b,1);if(!L.length||L[0].caps.length||moves(b,-1)[0]?.caps.length)continue;nn=0;if(!f(b,5))continue;
 const k=winIn(b,1,5,undefined,200000);if(!k||k<3)continue;
 const first=L.filter(m=>{const w=winIn(b,1,k+1,m,200000);return w===null||w>0});if(first.length!==1)continue;
 // walk the longest defence
 let c=b,line:string[]=[],sac=0,big=0,x:number=k,prev=n;for(;;){const m=moves(c,1).find(m=>{const w=winIn(c,1,x,m,200000);return w!==null&&w>0&&w<=x})!;line.push(m.path.join('-')+(m.caps.length?'x'+m.caps.length:''));big=Math.max(big,m.caps.length);c=play(c,m);const r=moves(c,-1);if(!r.length)break;let bw=0,bm=r[0];for(const o of r){const w=winIn(play(c,o),1,x-1,undefined,200000)||0;if(w>bw){bw=w;bm=o}}line.push('('+bm.path.join('-')+(bm.caps.length?'x'+bm.caps.length:'')+')');sac+=bm.caps.length;c=play(c,bm);x=bw}
 if(sac<1||big<2)continue;console.log(JSON.stringify({k,n,h,sac,big,me:me.sort((a,b)=>a-b),he:he.sort((a,b)=>a-b),line:line.join(' '),left:count(c,1)}))}
console.error('tries',tries);
}
function mid() {
const t0=Date.now(),T=+process.argv[3]*1000;
while(Date.now()-t0<T){let b=setup(4),s:any=1;for(let i=0;i<70;i++){const m=choose(b,s,3,25);b=play(b,m);s=-s;const a=count(b,1),z=count(b,-1);if(a<11)break;
 if(s>0&&a===z&&a<=14&&!b.some(v=>Math.abs(v)>1)&&!moves(b,1)[0]?.caps.length&&!moves(b,-1)[0]?.caps.length&&moves(b,1).length>=6&&moves(b,-1).length>=6){
  const v=[4,6,8].map(d=>judge(b,1,d)),u=[4,6].map(d=>judge(b,-1,d));if(v.some(x=>Math.abs(x)>25)||u.some(x=>x>60))continue;
  const R:any={win:0,lose:0,draw:0};for(let g=0;g<16;g++){let c=b,q:any=1,k=fresh(c),seen=[keyOf(c,1)];for(;;){if(!moves(c,q).length){R[q>0?'lose':'win']++;break}if(drawn(c,q,k,seen)){R.draw++;break}const m=choose(c,q,3,12,seen),man=Math.abs(c[m.path[0]])===1;c=play(c,m);q=-q;k=tally(k,c,!m.caps.length&&!man);seen.push(keyOf(c,q))}}
  console.log(JSON.stringify({a,v,u,R,me:[...b].map((x,i)=>x>0?i:-1).filter(i=>i>=0),he:[...b].map((x,i)=>x<0?i:-1).filter(i=>i>=0)}));break}}}
}
process.argv[2] === 'end' ? end() : mid();
