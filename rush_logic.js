// One monotonic clock. A trial accepts at most one answer, including early taps.
globalThis.RushRules=(()=>{
  const length=45000,periods=[1600,1350,1175],drawTime=6000;
  const dayKey=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');
  const peak=20*200+4*100+300;
  function daily(day){
    let seed=17;
    for(const c of day)seed=(Math.imul(seed,31)+c.charCodeAt(0))>>>0;
    const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
    const list=[];
    let start=0,last=-1;
    for(let round=0;round<3;round++){
      const stop=[2+Math.floor(rand()*3)];
      if(round===2)stop.push(6+Math.floor(rand()*2));
      for(let i=0;i<8;i++){
        let lane=Math.floor(rand()*3);
        if(lane===last)lane=(lane+1+Math.floor(2*rand()))%3;
        last=lane;
        const end=start+periods[round],wait=285+Math.floor(rand()*215);
        list.push({type:'call',round,number:round*8+i,lane,stop:stop.includes(i),start,on:start+wait,end});
        start=end;
      }
      if(round<2){
        list.push({type:round?'recall':'teach',round,start,end:start+drawTime});
        start+=drawTime;
      }
    }
    return list;
  }
  // Shape selects a celebration. Matching still compares the actual 64 coordinates.
  function trick(v){
    const gap=Math.hypot(v[0]-v[62],v[1]-v[63]);
    const xs=v.filter((_,i)=>i%2===0),ys=v.filter((_,i)=>i%2===1);
    if(gap<.10)return 'spin';
    if(Math.max(...ys)-Math.min(...ys)>.31*(Math.max(...xs)-Math.min(...xs)))return 'leap';
    return 'wave';
  }
  function compare(v,target){
    const match=Cue.recognize(v,[{action:0,v:target}]);
    // A horizontal swipe and a broad peak can have high cosine similarity.
    // Allow a classification boundary crossing only on near-identical traces.
    if(!match||trick(v)!==trick(target)&&match.score<.96)return null;
    return match;
  }
  function create(day){
    const chart=daily(day);
    const game={slot:0,score:0,inputs:0,firstHit:null,hits:0,holds:0,streak:0,best:0,times:[],splits:[],
      answered:false,reply:null,learned:false,recall:false,bonus:0,ended:false};
    const faults={early:0,wrong:0,bite:0,miss:0};
    let target=null,seenAt=null,last=0;
    function resolve(kind,points=0,ms=null){
      if(Object.hasOwn(faults,kind))faults[kind]++;
      const correct=kind==='hit'||kind==='hold';
      if(correct){
        game.streak++;game.best=Math.max(game.best,game.streak);
        if(kind==='hit'){game.hits++;game.times.push(ms)}
        else game.holds++;
      }else if(kind!=='sign'&&kind!=='learned')game.streak=0;
      game.score+=points;game.answered=true;
      game.reply={kind,points,ms};
      return game.reply;
    }
    function tick(time,paint=false){
      const t=last=Math.max(last,time);
      while(!game.ended&&t>=chart[game.slot].end){
        const item=chart[game.slot];
        if(item.type==='call'&&!game.answered){
          if(item.stop&&seenAt!==null)resolve('hold',100);
          else resolve('miss');
        }
        game.splits.push(game.score);
        game.slot++;game.ended=game.slot===chart.length;
        seenAt=null;game.answered=false;game.reply=null;
        if(game.ended)target=null;
      }
      const item=chart[game.slot];
      if(paint&&item?.type==='call'&&seenAt===null&&t>=item.on)seenAt=t;
      return item;
    }
    function tap(time,lane){
      const item=tick(time);
      if(item?.type!=='call'||game.answered||!Number.isInteger(lane)||lane<0||lane>2)return null;
      game.inputs++;
      if(seenAt===null)return resolve('early');
      if(item.stop)return resolve('bite');
      if(lane!==item.lane)return resolve('wrong');
      if(game.firstHit===null)game.firstHit=item.number;
      const ms=Math.round(last-seenAt);
      return resolve('hit',100+Math.min(50,game.streak*10)+(ms<=350?50:ms<=550?25:0),ms);
    }
    function stroke(time,path){
      const item=tick(time);
      if(!item||item.type==='call'||game.answered||!Array.isArray(path)||path.length>512)return null;
      game.inputs++;
      const v=Cue.vector(path);
      if(!v)return {kind:'short'};
      if(item.type==='teach'){
        target=v;game.learned=true;game.trick=trick(v);
        return resolve('learned');
      }
      if(!target)return {kind:'skipped'};
      const match=compare(v,target);
      if(!match)return {kind:'retry'};
      game.recall=true;game.trick=trick(target);target=null;
      game.bonus=game.learned?300:150;
      return {...resolve('sign',game.bonus),similarity:match.score};
    }
    function summary(){
      const sorted=game.times.slice().sort((a,b)=>a-b),n=sorted.length;
      const median=n?Math.round((sorted[Math.floor(n/2)]+sorted[Math.floor((n-1)/2)])/2):null;
      const common=Object.keys(faults).sort((a,b)=>faults[b]-faults[a])[0];
      return {fault:faults[common]?common:null,count:faults[common],score:game.score,correct:game.hits+game.holds,hits:game.hits,holds:game.holds,median,best:game.best,recall:game.recall,bonus:game.bonus};
    }
    function practice(path){
      if(!game.learned&&chart[game.slot]?.type==='recall'&&!game.answered)target=Cue.vector(path);
    }
    return {tick,tap,stroke,practice,summary,game,get lit(){return seenAt!==null}};
  }
  function read(day,raw){
    const empty={day,total:0,ranks:[]};
    try{
      const data=JSON.parse(raw);
      if(data?.day!==day||!Number.isSafeInteger(data.total)||data.total<0||!Array.isArray(data.ranks))return empty;
      const ranks=[];
      for(const row of data.ranks.slice(0,5)){
        if(!Number.isSafeInteger(row?.id)||row.id<1||row.id>data.total||!Number.isInteger(row.score)||
           row.score<0||row.score>peak||!Array.isArray(row.splits)||row.splits.length!==26||
           row.splits[25]!==row.score||row.splits.some((n,i,a)=>!Number.isInteger(n)||n<0||n>row.score||i>0&&n<a[i-1]))continue;
        ranks.push({id:row.id,score:row.score,splits:row.splits});
      }
      return {day,total:data.total,ranks:ranks.sort((a,b)=>b.score-a.score||a.id-b.id)};
    }catch{return empty}
  }
  function finish(board,game){
    if(!game.ended||game.splits.length!==26)throw Error('Round still active');
    // With no correct reactions, an unattended cabinet cannot earn a leaderboard spot.
    if(!game.hits)return {board,rank:0,id:0};
    const id=board.total+1;
    const ranks=[...board.ranks,{id,score:game.score,splits:game.splits.slice()}]
      .sort((a,b)=>b.score-a.score||a.id-b.id).slice(0,5);
    return {board:{day:board.day,total:id,ranks},rank:1+ranks.findIndex(r=>r.id===id),id};
  }
  return {dayKey,daily,trick,compare,create,read,finish,length,drawTime,peak};
})();

// Echo Paws is an unranked memory exercise. Keep its random sequences,
// input and scoring independent from the common ranked course.
globalThis.PawEcho=(()=>{
  const length=20000,starts=[0,5200,11800],interval=670;
  function create(random=Math.random,previous=-1){
    const stages=starts.map((start,index)=>{
      const sequence=[];
      for(let i=0;i<index+2;i++){
        const choices=[0,1,2].filter(n=>n!==(i?sequence.at(-1):previous));
        sequence.push(choices[Math.floor(random()*choices.length)]);
      }
      previous=sequence[0];
      return {start,sequence,answer:start+430+sequence.length*interval,
        end:starts[index+1]??length,entered:[],clean:0,miss:false};
    });
    let last=0,score=0,streak=0,section=0,errors=0;
    function tick(ms){
      last=Math.max(last,ms);
      while(section<3&&last>=stages[section].end){
        const s=stages[section++];
        if(s.entered.length!==s.sequence.length)streak=0;
      }
      if(section===3)return {phase:'end',score,errors,results:stages.map(s=>s.clean)};
      const s=stages[section],local=last-s.start-340;
      const i=local>=0?Math.floor(local/interval):-1;
      const lamp=local%interval<530?s.sequence[i]??-1:-1;
      const phase=last<s.answer?'watch':s.entered.length===s.sequence.length?'done':'repeat';
      const slots=s.sequence.map((n,k)=>phase==='watch'&&k<=i?n:s.entered[k]??-1);
      const hint=s.miss?s.sequence[s.entered.length]:-1;
      return {phase,score,section,streak,slots,lamp,hint};
    }
    function tap(ms,lane){
      const v=tick(ms);
      if(v.phase!=='repeat'||!Number.isInteger(lane)||lane<0||lane>2)return null;
      const s=stages[section];
      if(lane!==s.sequence[s.entered.length]){errors++;streak=0;s.miss=true;return 'miss'}
      s.entered.push(lane);
      if(s.miss){s.miss=false;return 'help'}
      score++;streak++;s.clean++;
      return 'correct';
    }
    return {tick,tap,first:stages[0].sequence[0]};
  }
  return {length,create};
})();
