// A relay belongs to a single station and day. The run values are never player IDs.
globalThis.PackBooth=(()=>{
  const moves=['leap','spin','wave'];
  function read(day,raw){
    const empty={bits:0,shows:0};
    try{
      const row=JSON.parse(raw);
      if(row?.day!==day)return empty;
      const r=row.relay;
      return Number.isInteger(r?.bits)&&r.bits>=0&&r.bits<7&&
        Number.isSafeInteger(r.shows)&&r.shows>=0&&r.shows<=Math.floor(row.total/3)?
        {bits:r.bits,shows:r.shows}:empty;
    }catch{return empty}
  }
  function collect(relay,game){
    const i=moves.indexOf(game.trick);
    const bit=game.hits&&game.learned&&game.bonus===300&&i>=0?1<<i:0;
    const bits=relay.bits|bit,complete=bits===7;
    return {bits,complete,added:!!(bit&&!(relay.bits&bit)),
      next:{bits:complete?0:bits,shows:relay.shows+Number(complete)}};
  }
  // Volatile counters. Durations use the local monotonic clock and include queue gaps.
  function counters(){
    let active=false,lastEnd=null,gap=null,first=null,last=null,previous=null;
    const times=[];
    const n={starts:0,completed:0,ranked:0,idle:0,aborted:0,earlySuccess:0,learned:0,
      repeated:0,shows:0,solo:0,helped:0,soloTricks:0,handoffs:0};
    function start(now){
      if(active)return;
      active=true;n.starts++;
      gap=lastEnd===null?null:Math.max(0,now-lastEnd);
      lastEnd=null;last=null;
      if(first===null)first=now;
    }
    function cancel(){
      if(active)n.aborted++;
      active=false;gap=null;lastEnd=null;
    }
    function finish(now,g,show){
      if(!active)return;
      active=false;previous=now;n.completed++;
      if(!g.inputs){n.idle++;gap=null;return}
      last={marked:false,own:g.bonus===300};
      n.learned+=Number(g.learned);n.repeated+=Number(last.own);
      n.shows+=Number(!!show);
      if(!g.hits)return;
      n.ranked++;n.earlySuccess+=Number(g.firstHit!==null&&g.firstHit<3);
      lastEnd=now;
      if(gap!==null){
        times.push(gap);if(times.length>100)times.shift();n.handoffs++;
      }
      gap=null;
    }
    function mark(key){
      if(active||!last||last.marked||!['solo','helped'].includes(key))return false;
      n[key]++;if(last.own&&key==='solo')n.soloTricks++;
      last.marked=true;return true;
    }
    function report(){
      const sorted=times.slice().sort((a,b)=>a-b),h=Math.floor(times.length/2);
      const median=times.length?Math.round((sorted[h]+sorted[(times.length-1)>>1])/2):null;
      const elapsed=previous===null?0:Math.max(0,Math.round(previous-first));
      return {schema:'pack-rush-station-1',...n,medianGapMs:median,gapWindow:times.length,elapsedMs:elapsed};
    }
    return {start,cancel,finish,report,mark,get markable(){return !!last&&!last.marked&&!active}};
  }
  return {moves,read,collect,counters};
})();
