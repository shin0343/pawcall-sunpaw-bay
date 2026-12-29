const assert=require('node:assert/strict');
const test=require('node:test');
require('./memory.js');
require('./rush_logic.js');
const R=RushRules,day='2026-12-27',path=[[150,328],[400,72],[650,328]];
const chart=R.daily(day),first=chart[0],teach=chart[8],recall=chart[17];

test('1,000 daily courses preserve the 45s budget, cue mix and timing windows',()=>{
  for(let i=0;i<1000;i++){
    const key=R.dayKey(new Date(2026,11,27+i));
    const d=R.daily(key);
    assert.deepEqual(d,R.daily(key));
    assert.equal(d.length,26);
    assert.equal(d[0].start,0);
    assert.equal(d.at(-1).end,R.length);
    let last=-1;
    for(const [n,c] of d.entries()){
      if(n)assert.equal(c.start,d[n-1].end);
      if(c.type==='call'){
        assert.ok(c.lane>=0&&c.lane<=2&&c.lane!==last);last=c.lane;
        assert.ok(c.on-c.start>=285&&c.on-c.start<=499&&c.end-c.on>=676);
      }
    }
    assert.equal(d.filter(c=>c.stop).length,4);
    assert.equal(d.filter(c=>c.type==='call'&&!c.stop).length,20);
  }
  assert.notDeepEqual(chart,R.daily('2026-12-28'));
  assert.equal(teach.start,12800);assert.equal(recall.start,29600);
});

test('no pre-fire or guess-spam, including unpainted signals',()=>{
  for(const ms of [0,first.on-1,first.on+2]){
    const m=R.create(day);
    assert.equal(m.tap(ms,first.lane).kind,'early');
    m.tick(first.on+50,true);
    assert.equal(m.tap(first.on+100,first.lane),null);
    assert.equal(m.game.score,0);
    assert.equal(m.summary().fault,'early');assert.equal(m.summary().count,1);
  }
  const m=R.create(day);
  m.tick(650,true);
  assert.equal(m.tap(680,-1),null);
  assert.equal(m.tap(680,(first.lane+1)%3).kind,'wrong');
  assert.equal(m.tap(690,first.lane),null);
  assert.equal(m.summary().fault,'wrong');assert.equal(m.summary().count,1);
});
test('first painted frame starts latency, exact speed tiers and first answer lock',()=>{
  for(const [dt,points] of [[350,150],[351,125],[550,125],[551,100]]){
    const m=R.create(day);
    m.tick(710,true);m.tick(630,true);
    assert.deepEqual(m.tap(710+dt,first.lane),{kind:'hit',ms:dt,points});
    assert.equal(m.tap(1500,first.lane),null);
  }
});
test('stop calls must actually appear and require restraint',()=>{
  const c=chart.find(e=>e.stop),m=R.create(day);
  m.tick(c.on,true);
  assert.equal(m.tap(c.on+1,c.lane).kind,'bite');
  m.tick(R.length,true);
  assert.equal(m.game.holds,0);
  assert.equal(R.finish(R.read(day,null),m.game).id,0);
  const idle=R.create(day);
  for(const t of chart)idle.tick(t.on??t.start,true);
  idle.tick(R.length);
  assert.equal(idle.game.score,400);
  assert.equal(idle.summary().fault,'miss');assert.equal(idle.summary().count,20);
  const impulsive=R.create(day);
  for(const t of chart)if(t.type==='call'){
    impulsive.tick(t.on,true);
    impulsive.tap(t.on+190,t.lane);
  }
  impulsive.tick(R.length);
  assert.equal(impulsive.summary().fault,'bite');assert.equal(impulsive.summary().count,4);
  assert.equal(R.finish(R.read(day,null),idle.game).rank,0);
});
test('gesture retry, directional vector, scale and translation, one bonus only',()=>{
  const m=R.create(day);
  assert.equal(m.stroke(0,path),null);
  assert.equal(m.stroke(teach.start,[[0,0]]).kind,'short');
  assert.equal(m.stroke(teach.start+20,path).kind,'learned');
  assert.equal(m.stroke(teach.start+21,path),null);
  assert.equal(m.stroke(recall.start,path.slice().reverse()).kind,'retry');
  assert.equal(m.stroke(recall.start+100,[[150,328],[650,328]]).kind,'retry');
  const sign=m.stroke(recall.start+200,path.map(([x,y])=>[x*.7+4,y*.7-5]));
  assert.equal(sign.points,300);assert.ok(sign.similarity>.999);
  assert.equal(m.stroke(recall.start+300,path),null);
  assert.equal(m.summary().bonus,300);
});
test('skipping teach allows a reduced house sign, with no inherited vector',()=>{
  const m=R.create(day);
  assert.equal(m.stroke(recall.start,path).kind,'skipped');
  m.practice(path);
  assert.equal(m.stroke(recall.start+15,path).points,150);
  assert.equal(m.game.learned,false);
  assert.equal(m.stroke(recall.end,path),null);
});
function run(delay){
  const m=R.create(day);
  for(const c of chart){
    if(c.type!=='call'){m.stroke(c.start+25,path);continue}
    m.tick(c.on,true);
    if(!c.stop)m.tap(c.on+delay,c.lane);
  }
  m.tick(R.length);
  return m;
}
test('full scoring, median and deterministic splits',()=>{
  const m=run(230),s=m.summary();
  assert.equal(s.correct,24);assert.equal(s.best,24);assert.equal(s.median,230);
  assert.equal(s.hits,20);assert.equal(s.holds,4);
  assert.equal(s.score,chart.filter(c=>c.type==='call').reduce((n,c,i)=>n+(c.stop?100:150+Math.min(i*10,50)),300));
  assert.equal(m.game.splits.length,26);
  assert.equal(m.game.splits.at(-1),s.score);
  assert.equal(m.tap(R.length,0),null);
  assert.throws(()=>R.finish(R.read(day,null),R.create(day).game));
});
test('top five bound, tie order, midnight and corrupt storage',()=>{
  let board=R.read(day,'{');
  assert.deepEqual(board,{day,total:0,ranks:[]});
  for(let n=0;n<200;n++)board=R.finish(board,run(n%2?200:410).game).board;
  assert.deepEqual(board.ranks.map(r=>r.id),[2,4,6,8,10]);
  assert.equal(board.total,200);
  const raw=JSON.stringify(board);
  assert.deepEqual(R.read(day,raw),board);
  assert.equal(R.read('2026-12-28',raw).total,0);
  board.ranks[0].splits[2]=-3;
  board.ranks[1].id='<svg>';
  board.ranks[2].score=Infinity;
  assert.equal(R.read(day,JSON.stringify(board)).ranks.length,2);
});
test('a loop, peak and sideways swipe teach different tricks',()=>{
  for(const [shape,move] of [[path,'leap'],[[[90,120],[470,120]],'wave'],
    [[[90,90],[320,90],[320,320],[90,320],[90,90]],'spin']]){
    const m=R.create(day);
    m.stroke(teach.start,shape);
    assert.equal(m.game.trick,move);
    m.stroke(recall.start,shape);
    assert.equal(m.game.trick,move);
    assert.equal(m.summary().bonus,300);
  }
});
