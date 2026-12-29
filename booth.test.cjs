const test = require('node:test');
const assert = require('node:assert/strict');
require('./rush_booth.js');
const P = PackBooth;
const empty = () => P.read('day', null);
const run = (trick, more = {}) => ({trick, learned: true, hits: 10, firstHit: 1, inputs: 15, bonus: 300, ...more});

test('every ordering of three distinct tricks gives exactly one finale and a fresh set', () => {
  for (const a of P.moves) for(const b of P.moves.filter(v=>v!==a)) {
    const c = P.moves.find(v=>v!==a&&v!==b);
    let relay = empty();
    for(const move of [a,a,b,b,a,c]){
      const before={...relay};
      const earned=P.collect(relay,run(move));
      assert.deepEqual(before,relay);
      assert.equal(earned.complete,move===c);
      relay=earned.next;
    }
    assert.deepEqual(relay,{bits:0,shows:1});
    assert.equal(P.collect(relay,run(c)).added,true);
  }
});
test('an unranked, unrepeated, unknown or house sign cannot contribute', () => {
  const relay = {bits:3,shows:6};
  for(const data of [{hits:0},{bonus:150},{bonus:0},{learned:false},{trick:'unknown'}]){
    const earned=P.collect(relay,run('wave',data));
    assert.deepEqual(earned.next,relay);
    assert.ok(!earned.complete&&!earned.added);
  }
});
test('relay storage is defensive, compatible with older boards and isolated by date', () => {
  const raw=(bits,shows)=>JSON.stringify({day:'day',total:9,relay:{bits,shows}});
  assert.deepEqual(P.read('day',raw(5,2)),{bits:5,shows:2});
  for(const s of [raw(3,4),raw(7,3),raw(8,0),raw('1',1),raw(2.1,0),raw(5,-1),'{}','{'])
    assert.deepEqual(P.read('day',s),empty());
  assert.deepEqual(P.read('tomorrow',raw(3,1)),empty());
});
test('staff marks a played run at most once, with no automatic first-time claims', () => {
  const b=P.counters();
  assert.equal(b.mark('solo'),false);
  b.start(0); b.finish(45000,run('leap'),false);
  assert.equal(b.report().solo,0);
  assert.equal(b.mark('unknown'),false);
  assert.equal(b.mark('solo'),true);
  assert.equal(b.mark('helped'),false);
  b.start(50000); b.finish(95000,run('wave',{hits:0,bonus:0}),false);
  assert.equal(b.mark('helped'),true);
  assert.equal(b.report().solo,1);
  assert.equal(b.report().soloTricks,1);
  assert.equal(b.report().helped,1);
  assert.equal(b.report().handoffs,0);
});
test('idle, aborted and interrupted sequences cannot fabricate handoffs or observations', () => {
  const b=P.counters();
  b.start(0); b.finish(45000,run('leap'),false);
  b.start(46000); b.finish(91000,run('wave',{inputs:0,hits:0}),false);
  assert.equal(b.mark('solo'),false);
  b.start(92000); b.cancel();
  b.start(93000); b.finish(138000,run('spin'),false);
  const r=b.report();
  assert.equal(r.starts,4); assert.equal(r.completed,3); assert.equal(r.idle,1);
  assert.equal(r.aborted,1); assert.equal(r.ranked,2);
  assert.equal(r.handoffs,0); assert.equal(r.medianGapMs,null);
});
test('handoff clock includes gaps and retains a bounded median window', () => {
  const b=P.counters();
  let t=0;
  for(let i=0;i<201;i++){
    b.start(t);t+=45000;
    b.finish(t,run('wave',{firstHit:i%4}),false);
    t+=i*100;
  }
  const r=b.report();
  assert.equal(r.gapWindow,100); assert.equal(r.handoffs,200);
  assert.equal(r.medianGapMs,14950);
  assert.equal(r.earlySuccess,151);
  assert.equal(r.solo+r.helped,0);
  assert.ok(Object.values(r).every(v=>typeof v==='number'||v===r.schema));
});
