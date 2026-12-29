// Synthetic similarity sanity check. Each query is compared to ONE reference.
const assert = require('node:assert/strict');
require('./memory.js');
require('./rush_logic.js');
let seed = 3106;
function random() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return seed / 4294967296;
}
function sample(type, change) {
  const scale = change ? .65 + random() * .45 : 1;
  const dx = change ? 80*random()-40 : 0, dy = change ? 24*random()-12 : 0;
  const phase = change ? random()*Math.PI*2 : 0, sign = change && random()<.5 ? -1 : 1;
  const noise = () => change ? (random()-.5)*14 : 0;
  const pts = Array.from({length:41}, (_,i)=>{
    const t = i/40, a = phase+sign*2*Math.PI*t;
    let x = 480*(t-.5), y = 0;
    if (type==='spin') {x=135*Math.cos(a); y=126*Math.sin(a)}
    if (type==='leap') y = Math.abs(t-.5)*510-128;
    return [400+dx+scale*x+noise(),200+dy+scale*y+noise()];
  });
  return Cue.vector(pts);
}
const moves=['spin','wave','leap'];
const references=moves.map(kind=>sample(kind,false));
let correct=0, accepted=0, confused=0, baseline=0;
for(let i=0;i<900;i++){
  const k=i%3;
  const v=sample(moves[k],true);
  if (RushRules.trick(v)===moves[k]) correct++;
  if (RushRules.compare(v,references[k])) accepted++;
  for (const offset of [1,2]){
    const other=references[(k+offset)%3];
    if (Cue.recognize(v,[{v:other,action:0}])) baseline++;
    if (RushRules.compare(v,other)) confused++;
  }
}
console.log('Synthetic draws     ',900);
console.log('Intended trick     ',correct);
console.log('Own sign accepted  ',accepted);
console.log('Different-shape comparisons',1800);
console.log('Other sign accepted with cosine alone',baseline);
console.log('Other sign accepted after shape check',confused);
assert.equal(confused,0);
assert.ok(correct>=870 && accepted>=870);
assert.ok(!Cue.recognize(sample('spin',false),[{action:1,v:sample('wave',false)}]));
