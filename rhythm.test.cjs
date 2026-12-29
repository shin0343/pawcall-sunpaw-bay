const assert=require('node:assert/strict'),game=require('./rhythm.js');
for(const bpm of [72,88,96,104,112,120]){
  for(const side of ['hold','pull']){
    const g=game({bpm});
    for(let i=0;i<8;i++){
      const time=g.state().next+(i%2?-.119:.01);
      g.advance(time-g.state().elapsed);
      assert.equal(g.tap(side),i%2?'good':'perfect');
      assert.equal(g.tap(side),'');
    }
    assert.equal(g.state().result,side);
    assert.equal(g.state().best,8);
    assert.equal(g.state().perfect,4);
  }
  const spam=game({bpm});
  while(!spam.state().done){spam.advance(.036);spam.tap('hold')}
  assert.equal(spam.state().result,'rest');
  assert.equal(spam.state().hits,0);
  const mixed=game({bpm,chart:['hold','hold','pull','pull']});
  mixed.advance(mixed.state().next);
  assert.equal(mixed.tap('pull'),'wrong');
  mixed.advance(mixed.state().step*1.5);
  assert.equal(mixed.tap('pull'),'early');
  mixed.advance(2);
  assert.equal(mixed.state().hits,0);
  assert.equal(mixed.state().index,4);
}
console.log('Beat windows, count-in, missed beats, wrong key, perfects, combo and spam prevention passed');
// A choice must win on valid beats. A tie or a sparse sequence leaves the lead slack.
function play(sequence,chart){
  const g=game({bpm:96,chart});
  for(let i=0;i<sequence.length;i++){
    const note=g.notes[i];
    g.advance(note.at-g.state().elapsed);
    if(sequence[i]!=='-')g.tap(sequence[i]==='J'?'hold':'pull');
  }
  g.advance(1);
  assert.ok(g.state().done);
  return g.state();
}
assert.equal(play('JJJJKKKK').result,'rest');
assert.equal(play('JJJJ----').result,'rest');
assert.equal(play('JKKKKJ--').result,'pull');
assert.equal(play('JJJKJ---').result,'hold');
const chart=['hold','hold','pull','pull','hold','pull'];
assert.ok(play('JJK-J-',chart).passed);
assert.equal(play('JJJJJJ',chart).passed,false);
assert.equal(play('JJKKJK',chart).best,6);
console.log('Free walk majority, ties and prescribed story charts passed');
