// One local daily vector collection. No raw strokes, remote requests or names.
// Exhaustive ranking is intentional at a single station's scale.
globalThis.Club = (() => {
  let fallback=[], db, pending;
  const dateKey=()=>new Date().toDateString();
  function profile(rows) {
    const ordered=[0,1,2].map(i=>rows.find(row=>row.action===i)?.v);
    if(ordered.some(v=>v?.length!==64 || !v.every(Number.isFinite)))throw Error('Incomplete training');
    return ordered.flat().map(x=>x/Math.sqrt(3));
  }
  function nearest(vector, archive) {
    let best=null;
    for(const row of archive) {
      const cosine=vector.reduce((s,x,i)=>s+x*row.vector[i],0);
      if(!best||cosine>best.cosine)best={id:row.id,cosine:Math.min(1,cosine)};
    }
    return best;
  }
  function open() {
    if(pending)return pending;
    pending=new Promise((ok,fail)=>{
      const req=indexedDB.open('pawcall-club-v1',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('trainers',{keyPath:'id'});
      req.onsuccess=()=>{db=req.result;ok(db)};
      req.onerror=req.onblocked=()=>fail(Error('Storage unavailable'));
    });
    return pending;
  }
  function change(all, row) {
    const today=dateKey();
    const current=all.filter(r=>r.day===today && Number.isSafeInteger(r.id) &&
      Number.isSafeInteger(r.score) && Array.isArray(r.vector) && r.vector.length===192 && r.vector.every(Number.isFinite));
    const match=nearest(row.vector,current);
    const id=(current.at(-1)?.id||0)+1;
    const list=[...current,{...row,id,day:today}];
    const leaders=list.map(r=>({id:r.id,score:r.score})).sort((a,b)=>b.score-a.score||a.id-b.id).slice(0,3);
    return {list,summary:{id,match,leaders}};
  }
  async function post(samples,score) {
    const row={score,vector:profile(samples)};
    try {
      await open();
      return await new Promise((resolve,reject)=>{
        const tx=db.transaction('trainers','readwrite');
        const store=tx.objectStore('trainers'), request=store.getAll();
        let summary;
        request.onsuccess=()=>{
          const {list,summary:s}=change(request.result,row);
          summary=s;
          if(request.result.length!==list.length-1){
            store.clear();
            for(const item of list)store.put(item);
          } else store.add(list.at(-1));
        };
        tx.oncomplete=()=>resolve({...summary,durable:true});
        tx.onabort=()=>reject(Error('No storage'));
      });
    } catch {
      const {list,summary}=change(fallback,row);
      fallback=list;
      return {...summary,durable:false};
    }
  }
  async function leaders() {
    let all=fallback;
    try {
      await open();
      all=await new Promise((ok,fail)=>{
        const r=db.transaction('trainers').objectStore('trainers').getAll();
        r.onsuccess=()=>ok(r.result);
        r.onerror=fail;
      });
    } catch { /* Session scoreboard */ }
    return all.filter(x=>x.day===dateKey()&&Number.isSafeInteger(x.id)&&Number.isSafeInteger(x.score))
      .sort((a,b)=>b.score-a.score||a.id-b.id).slice(0,3).map(({id,score})=>({id,score}));
  }
  return {post,profile,nearest,leaders};
})();
