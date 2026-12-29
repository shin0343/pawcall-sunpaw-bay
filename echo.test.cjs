const assert=require('node:assert/strict'),test=require('node:test');
require('./rush_logic.js');
test('Echo has a 20s clock and no back-to-back identical calls or starts',()=>{
  let previous=-1;
  for(let loop=0;loop<500;loop++){
    const m=PawEcho.create(Math.random,previous);
    assert.notEqual(previous,m.first);previous=m.first;
    for(const start of [0,5200,11800]){
      const v=m.tick(start);assert.equal(v.phase,'watch');
      let last=-1;
      for(let i=0;i<v.slots.length;i++){
        const lane=m.tick(start+500+i*670).lamp;
        assert.ok(lane>=0&&lane<3&&last!==lane);last=lane;
      }
    }
    assert.equal(m.tick(19999).phase,'repeat');
    assert.equal(m.tick(20000).phase,'end');
    assert.equal(m.tap(500,0),null);
  }
});
test('An early press is ignored, corrected steps do not earn points',()=>{
  const m=PawEcho.create(()=>0);
  assert.equal(m.tap(100,0),null);
  assert.deepEqual(m.tick(1810).slots,[-1,-1]);
  assert.equal(m.tap(1900,1),'miss');
  assert.equal(m.tick(1910).hint,0);
  assert.equal(m.tap(1920,0),'help');
  assert.equal(m.tap(2010,1),'correct');
  assert.equal(m.tap(2050,0),null);
  assert.deepEqual(m.tick(20000).results,[1,0,0]);
});
