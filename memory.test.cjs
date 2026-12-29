const assert=require('node:assert/strict');
require('./memory.js');
const {vector,recognize,project,merge,fit}=Cue;
const gestures=[[[0,90],[45,0],[90,90]],[[0,0],[35,60],[70,0],[105,60]],[[0,0],[0,90],[90,90]]];
const rows=gestures.map((p,action)=>({v:vector(p),action}));
assert.equal(vector([[0,0],[1,1]]),null);
assert.equal(vector([[0,NaN],[25,30]]),null);
assert.equal(recognize(rows[0].v,[]),null);
assert.equal(recognize(rows[0].v,[rows[0],{action:9,v:rows[0].v}]),null);
const remap=rows.map(r=>({...r,action:(r.action+1)%3}));
for (const r of rows) {
  assert.equal(recognize(r.v,rows).action,r.action);
  assert.equal(recognize(r.v,remap).action,(r.action+1)%3);
}
const vectors=rows.map(r=>r.v), points=project(vectors);
assert.deepEqual(project([vectors[0],vectors[0]]),[[0,0],[0,0]]);
const alt=merge(fit(vectors.slice(0,2)),fit(vectors.slice(2)));
const ref=fit(vectors);
for(let i=0;i<64;i++) for(let j=0;j<64;j++) {
  assert.ok(Math.abs(ref.scatter[i][j]-alt.scatter[i][j])<1e-10);
  const naive=vectors.reduce((s,v)=>s+(v[i]-ref.mean[i])*(v[j]-ref.mean[j]),0);
  assert.ok(Math.abs(ref.scatter[i][j]-naive)<1e-10);
}
for (const [i,p] of points.entries()) for(const [j,q] of points.entries()){
  const dist=(a,b)=>Math.hypot(...a.map((x,k)=>x-b[k]));
  assert.ok(Math.abs(dist(p,q)-dist(vectors[i],vectors[j]))<1e-7);
}
let seed=123,hit=0,reject=0,wrong=0;
const random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
for(let i=0;i<900;i++){
  const s=.75+random(),noise=()=>30*(random()-.5);
  const query=vector(gestures[i%3].map(([x,y])=>[100+s*x+noise(),60+s*y+noise()]));
  const got=recognize(query,rows);
  if(!got) reject++; else if(got.action===i%3)hit++;else wrong++;
}
console.log('Synthetic perturbations only',{hit,reject,wrong});
assert.ok(hit>800 && wrong<20);
require('./club.js');
const p=Club.profile(rows);
const q=Club.profile(remap);
assert.deepEqual(Club.profile([...rows].reverse()),p);
assert.equal(Club.nearest(q,[]),null);
assert.equal(Club.nearest(q,[{id:1,vector:p},{id:2,vector:q}]).id,2);
assert.throws(()=>Club.profile(rows.slice(1)));
console.log('Training-style retrieval passed');
const loop=(phase,sign)=>vector(Array.from({length:65},(_,i)=>{
  const t=phase+i*sign*Math.PI/32;
  return [150+90*Math.sin(t),130+55*Math.cos(t)];
}));
assert.equal(recognize(loop(1.7,-1),[{action:2,v:loop(0,1)}]).action,2);
assert.equal(recognize(vector([[0,40],[0,0]]),[{action:0,v:vector([[0,0],[0,40]])}]),null);
console.log('Loop start, drawing direction and open stroke tests passed');
