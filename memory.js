// The path is sampled by distance. Direction matters, drawing speed does not.
globalThis.Cue = (() => {
  const dot = (a,b) => a.reduce((s,x,i)=>s+x*b[i],0);
  const diff = (a,b) => a.map((v,i)=>v-b[i]);
  function unit(a) {
    const norm=Math.sqrt(dot(a,a));
    return norm>1e-10 ? a.map(x=>x/norm) : null;
  }
  function vector(path) {
    if (!Array.isArray(path) || path.length<2 || path.some(p=>!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite))) return null;
    const arclength=[0];
    for (let i=1;i<path.length;i++)
      arclength.push(arclength[i-1]+Math.hypot(...diff(path[i],path[i-1])));
    const total=arclength.at(-1);
    if (total<22 || !Number.isFinite(total)) return null;
    const samples=[];
    let k=1;
    for(let i=0;i<32;i++){
      const d=total*i/31;
      while (k<path.length-1 && arclength[k]<d) k++;
      const t=(d-arclength[k-1])/(arclength[k]-arclength[k-1]||1);
      samples.push(path[k].map((x,j)=>path[k-1][j]+t*(x-path[k-1][j])));
    }
    const center=[0,1].map(j=>samples.reduce((s,p)=>s+p[j],0)/32);
    return unit(samples.flatMap(p=>diff(p,center)));
  }
  // Closed strokes can start anywhere around the loop. Open strokes retain
  // direction, so an upstroke and a downstroke can teach different tricks.
  function similarity(a,b) {
    const closed=v=>Math.hypot(v[0]-v[62],v[1]-v[63])<.10;
    const direct=dot(a,b);
    if (!closed(a) || !closed(b)) return direct;
    let best=direct;
    // Omit the repeated endpoint before circular alignment.
    const denom=Math.sqrt((1-a[62]**2-a[63]**2)*(1-b[62]**2-b[63]**2));
    if (!(denom>1e-10)) return direct;
    for(let shift=0;shift<31;shift++) for(const direction of [-1,1]){
      let score=0;
      for(let i=0;i<31;i++){
        const j=(shift+i*direction+31)%31;
        score+=a[2*i]*b[2*j]+a[2*i+1]*b[2*j+1];
      }
      best=Math.max(best,score/denom);
    }
    return best;
  }
  function rank(query,rows) {
    const byLabel=new Map();
    for (const row of rows) {
      const score=Math.min(1,Math.max(-1,similarity(query,row.v)));
      if (!byLabel.has(row.action) || byLabel.get(row.action).score<score)
        byLabel.set(row.action,{action:row.action,score});
    }
    return Array.from(byLabel.values()).sort((a,b)=>b.score-a.score);
  }
  function recognize(query,rows) {
    if (!query) return null;
    const [a,b]=rank(query,rows);
    if (!a || a.score<.72 || b && a.score-b.score<.065) return null;
    return a;
  }
  // Centered scatter supports combining batches without raw second-moment subtraction.
  function merge(a,b) {
    if(!a) return b;
    if(!b) return a;
    const delta=diff(b.mean,a.mean), n=a.n+b.n;
    const mean=a.mean.map((x,i)=>x+delta[i]*b.n/n);
    const scatter=a.scatter.map((row,i)=>row.map((x,j)=>
      x+b.scatter[i][j]+delta[i]*delta[j]*a.n*b.n/n));
    return {n,mean,scatter};
  }
  function fit(vectors) {
    if (!vectors.length) return null;
    if (vectors.length===1) {
      const mean=vectors[0];
      return {n:1,mean,scatter:mean.map(()=>mean.map(()=>0))};
    }
    const mid=Math.floor(vectors.length/2);
    return merge(fit(vectors.slice(0,mid)),fit(vectors.slice(mid)));
  }
  // Two approximate principal axes for inspection only. Never used to grade a trick.
  function project(vectors) {
    const model=fit(vectors);
    if(!model)return [];
    const axes=[];
    for(let k=1;k<=2;k++) {
      let u=model.mean.map((_,i)=>Math.sin(k*1.71*(i+1)));
      for(let r=0;r<60;r++){
        let v=model.scatter.map(row=>dot(row,u));
        for(const axis of axes) {
          const weight=dot(v,axis);
          v=v.map((x,i)=>x-weight*axis[i]);
        }
        u=unit(v);
        if (!u) break;
      }
      axes.push(u||model.mean.map(()=>0));
    }
    return vectors.map(v=>axes.map(u=>dot(diff(v,model.mean),u)));
  }
  return {vector,rank,recognize,fit,merge,project};
})();
