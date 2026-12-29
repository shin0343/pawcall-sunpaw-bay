// The playhead and judgement use the same pausable game clock.
// Every dot can be claimed exactly once, even by a wrong or early tap.
function pawRhythm({bpm=96,chart=Array(8).fill(''),assist=false}={}){
  const step=60/bpm,window=Math.min(step*.37,assist?.233:.161);
  const notes=chart.map((key,i)=>({key,at:(i+3)*step,grade:'',choice:''}));
  let elapsed=0,index=0,pulse=-1,combo=0,best=0,perfect=0,hold=0,pull=0;
  const duration=notes.at(-1).at+step*1.24;
  function judge(grade,choice=''){
    const n=notes[index++];
    n.grade=grade;n.choice=choice;
    if(grade==='perfect'||grade==='good'){
      if(grade==='perfect')perfect++;
      if(choice==='hold')hold++;else pull++;
      best=Math.max(best,++combo);
    }else combo=0;
    return grade;
  }
  function advance(dt){
    elapsed+=dt;
    const prev=index;
    while(index<notes.length&&elapsed>notes[index].at+window)judge('miss');
    const tick=Math.floor(elapsed/step);
    const sound=tick!==pulse&&tick<=notes.length+2;
    pulse=tick;
    return {sound,miss:index>prev};
  }
  function tap(side){
    const note=notes[index];
    if(!note||!['hold','pull'].includes(side))return '';
    const early=note.at-elapsed;
    if(early>step*.53)return ''; // count-in or second key on the same beat
    if(early>window)return judge('early',side);
    if(note.key&&note.key!==side)return judge('wrong',side);
    return judge(Math.abs(early)<=.078?'perfect':'good',side);
  }
  function state(){
    const hits=hold+pull,passed=hits>=Math.ceil(notes.length*.625);
    const result=passed&&hold!==pull?(hold>pull?'hold':'pull'):'rest';
    return {bpm,step,window,elapsed,duration,index,hold,pull,hits,combo,best,perfect,passed,result,
      done:elapsed>=duration,next:notes[index]?.at??null,required:notes[index]?.key||'',total:notes.length};
  }
  return {advance,tap,state,notes};
}
if(typeof module!=='undefined'&&module.exports)module.exports=pawRhythm;
