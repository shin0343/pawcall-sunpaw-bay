const $=s=>document.querySelector(s);
const pad=$('#pad'), ctx=pad.getContext('2d');
const tricks=['jump','fetch','wave'];
const examples=[[[0,80],[50,0],[100,80]],[[0,0],[35,65],[70,0],[105,65]],[[0,0],[0,80],[90,80]]];
const colors=['#294dc9','#ce5136','#0a815d'];
let samples=[],stroke=[],selected=0,mode='teach',started=0,score=0,streak=0,target=0;
let ptr=null, clearPad, idle, next, best=0, lastQuery=null, anims=[], lock=false;
const say=s=>$('#speech').textContent=s;
const localeKey='pawcall.menu.language.v1';
let ko=navigator.language.startsWith('ko');
if(!document.documentElement.dataset.edition){
  try{
    const chosen=localStorage.getItem(localeKey);
    if(chosen==='ko'||chosen==='en')ko=chosen==='ko';
  }catch{}
}
const tr=(en,kr)=>ko?kr:en;
const nameOf=i=>tr(tricks[i][0].toUpperCase()+tricks[i].slice(1),['점프','공 가져오기','손 흔들기'][i]);
let relay=()=>{};
const STORE='pawcall.personal.v1';
let recalled=null, gaveTreat=false, accept=null;
const indexOfMissing=()=>tricks.findIndex((_,i)=>!samples.some(s=>s.action===i));
const examplesOf=()=>samples.flatMap(s=>[s,...s.extra.map(v=>({v,action:s.action}))]);
const checked=()=>$('#save').checked;
function saveLesson(){
  try {
    window.life?.save();
    if(checked() && samples.length) localStorage.setItem(STORE,JSON.stringify(samples.map(({path,extra,action})=>({path,extra,action}))));
    else localStorage.removeItem(STORE);
    return true;
  } catch {
    $('#save').checked=false;
    say(tr('Storage unavailable. Keep this tab open.','저장할 수 없어요. 이 탭에서 놀아요.'));
    return false;
  }
}
function restoreLesson(){
  try {
    const rows=JSON.parse(localStorage.getItem(STORE));
    if(!Array.isArray(rows)||!rows.length||rows.length>3)return;
    if(new Set(rows.map(s=>s.action)).size!==rows.length)return;
    for(const s of rows){
      if(![0,1,2].includes(s.action)||!Array.isArray(s.path)||s.path.length>514||!(s.v=Cue.vector(s.path)))return;
      if(!Array.isArray(s.extra)||s.extra.length>2||
        s.extra.some(v=>!Array.isArray(v)||v.length!==64||!v.every(Number.isFinite)||Math.abs(Math.hypot(...v)-1)>.001))return;
    }
    samples=rows;mode='free';$('#save').checked=true;
    render();clean();say(tr('Welcome back! I know your signs.','다시 왔구나! 네 손짓 기억해.'));
  } catch { /* Private browsing or a damaged save should still allow play. */ }
}
function move(id,poses,time=750,origin='300px 475px') {
  if (Motion.reduced.matches)return;
  const el=$(id);
  el.style.transformOrigin=origin;
  anims.push(el.animate(poses.map(([x,y,r])=>({transform:'translate('+x+'px,'+y+'px) rotate('+r+'deg)'})),{duration:time,easing:'ease-in-out'}));
}
function act(action) { Motion.trick(action);Foley.effect(['jump','ball','brush'][action]) }
function fitPath(path,w,h) {
  const x=path.map(p=>p[0]),y=path.map(p=>p[1]);
  const dx=Math.max(...x)-Math.min(...x),dy=Math.max(...y)-Math.min(...y);
  const scale=Math.min(w/(dx||1),h/(dy||1))*.76;
  return path.map(([a,b])=>[(a-Math.min(...x)-dx/2)*scale+w/2,(b-Math.min(...y)-dy/2)*scale+h/2]);
}
function paint() {
  const w=pad.clientWidth,h=pad.clientHeight;
  pad.width=w*2;pad.height=h*2;ctx.scale(2,2);ctx.lineCap=ctx.lineJoin='round';
  const demo=mode==='teach' && !stroke.length;
  if(!demo&&!stroke.length)return;
  const path=demo?fitPath(examples[selected],w,h):stroke;
  ctx.beginPath();
  if(demo)ctx.setLineDash([3,12]);
  for(const p of path)ctx.lineTo(...p);
  ctx.lineWidth=demo?6:9;ctx.strokeStyle=demo?'#97b4d9':'#2454c6';ctx.stroke();
  ctx.fillStyle=demo?'#315dbc':'#ffa439';
  ctx.beginPath();ctx.arc(...path[0],7,0,Math.PI*2);ctx.fill();
}
function glyph(path,color) {
  const pts=fitPath(path,95,48);
  return '<svg viewBox="0 0 95 48" aria-hidden="true"><polyline points="'+pts.join(' ')+'" stroke="'+color+
    '" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="'+
    pts[0][0]+'" cy="'+pts[0][1]+'" r="5" fill="'+color+'"/></svg>';
}
function nav() {
  $('nav').innerHTML=tricks.map((_,i)=>{
    const own=samples.find(s=>s.action===i);
    const active=mode==='race'?target===i:mode==='teach'&&selected===i;
    const style=active?'active':mode==='free'&&recalled?.action===i?'match':'';
    return '<button data-idx="'+i+'" class="'+style+'" '+(mode==='race'?'disabled':'')+'>'+
      glyph(own?.path || examples[i],own?colors[i]:'#94a9bf')+nameOf(i)+(own?' ✓':'')+'</button>';
  }).join('');
}
let generation=0,frame;
function render(){
  window.life?.sync();
  const race=mode==='race', teaching=mode==='teach', end=mode==='end', missing=indexOfMissing();
  document.documentElement.lang=ko?'ko':'en';
  $('.logo span').textContent=tr('Puppy training club','강아지 훈련 클럽');
  $('#locale').textContent=tr('한국어','English');
  $('#reset').textContent=tr('New trainer ↻','새로 시작 ↻');
  $('footer span').textContent=tr('Remember my signs and care here','이 기기에 내 손짓과 돌봄 기록 저장');
  $('#openScreen').textContent=tr('Open crowd screen ↗','관전 화면 ↗');
  $('#inspect').textContent=tr('Pip’s memory ↗','핍의 기억 ↗');
  $('#podium').hidden=!end;pad.hidden=end;
  $('#save').disabled=$('#inspect').disabled=race;
  $('#locale').disabled=race||end;
  $('#clock').style.visibility=race?'visible':'hidden';
  $('#feedback').hidden=mode!=='free'||!recalled;
  if(!$('#feedback').hidden){
    $('#feedback b').textContent=nameOf(recalled.action)+tr(' · remembered!',' · 기억했어!');
    $('#reward').disabled=gaveTreat;
    $('#reward').textContent=gaveTreat?tr('Yum! ♥','냠냠! ♥'):tr('Give a treat ♥','간식 주기 ♥');
  }
  nav();
  $('#play').disabled=race||(!samples.length && teaching);
  $('#play').textContent=race?tr('Keep drawing!','계속 그려주세요!'):
    teaching?(samples.length?tr('Back to free play','자유 놀이로 돌아가기'):tr('Draw your first sign above','위에 첫 손짓을 그려주세요')):
    end?tr('Play again','한 번 더 도전'):
    missing>=0?tr('Teach '+nameOf(missing)+' →',nameOf(missing)+' 가르치기 →'):tr('Start 30-second show','30초 재주 대회 시작');
  if(race){
    $('#task').textContent=nameOf(target)+'!';
    $('#tip').textContent=tr('Draw the highlighted sign. Keep a streak for bonus points.','노란 칸의 손짓을 그려주세요. 연속 성공하면 추가 점수!');
    $('#progress').textContent=tr(score+' pts',score+'점');
  } else if(end){
    $('#task').textContent=tr(score+' points',score+'점');
    $('#phase').textContent=tr('Show complete','대회 끝');
    $('#progress').textContent=tr('Best streak · '+best,'최고 연속 성공 · '+best);
    $('#tip').textContent=tr('Try again or tap a trick to teach a new sign.','다시 도전하거나 아래 재주를 눌러 새로운 손짓을 가르쳐 보세요.');
  } else {
    $('#progress').textContent=tr(samples.length+' / 3 learned',samples.length+' / 3 배움');
    $('#phase').textContent=teaching?tr('Training','훈련 중'):tr('Free play','자유 놀이');
    $('#task').textContent=recalled&&mode==='free'?tr('You got it, Pip!','잘했어, 핍!'):teaching?tr('Teach me to '+tricks[selected],nameOf(selected)+' 가르치기'):
      samples.length===1?tr('Draw it again!','한 번 더 그려볼까요?'):tr('Show me a sign!','손짓을 보여줘!');
    $('#tip').textContent=teaching?
      tr('Invent a sign in one stroke, or follow the dots. The blue dot marks the start.','나만의 손짓을 한 획으로 그려요. 파란 점부터 점선을 따라 그려도 돼요.'):
      samples.length===1?tr('Repeat your sign and watch Pip. Give a treat to remember this version too.','방금 가르친 손짓을 다시 그려보세요. 간식을 주면 이번 모양도 기억해요.'):
      tr('Draw any learned sign. Tap a trick to change it. A treat saves a variation.','배운 손짓을 그려보세요. 간식을 주면 이번 모양도 기억해요. 재주를 누르면 다시 가르칠 수 있어요.');
  }
}
function clean(){
  clearTimeout(clearPad);stroke=[];ptr=null;paint();
}
function timeout(){
  clearTimeout(idle);
  if(mode==='race'||document.body.classList.contains('inCity'))return;
  if(checked()||window.life?.busy())return;
  idle=setTimeout(reset,mode==='end'?15000:75000);
}
function clearMatch(){
  lastQuery=recalled=null;gaveTreat=false;
  $('#thought').hidden=true;
}
function reset(){
  window.life?.reset();window.dispatchEvent(new Event('trainerreset'));
  relay(null,null,true);
  generation++;cancelAnimationFrame(frame);
  clearTimeout(next);clearTimeout(idle);clearTimeout(act.timer);
  anims.forEach(a=>a.cancel());$('#park').dataset.state='';
  for(const d of document.querySelectorAll('dialog'))d.close();
  $('#plot').replaceChildren();$('#podium').textContent='';accept=null;
  mode='teach';samples=[];selected=0;score=streak=best=0;lock=false;
  $('#save').checked=false;
  clearMatch();render();clean();
  say(tr('Hi! I’m Pip. Teach me a trick!','안녕! 난 핍이야. 재주를 가르쳐 줘!'));
}
function confirmAction(title,body,verb,fn){
  const box=$('#confirm');
  $('#confirm h2').textContent=title;$('#confirm p').textContent=body;
  $('#no').textContent=tr('Cancel','취소');$('#yes').textContent=verb;
  accept=fn;box.showModal();timeout();
}
$('#yes').onclick=()=>{const fn=accept;$('#confirm').close();accept=null;fn?.()};
$('#no').onclick=()=>{$('#confirm').close();accept=null;timeout()};
$('#reset').onclick=()=>{
  if(checked()&&(samples.length||window.life?.saved())) {
    window.life?.pauseForReset();
    confirmAction(tr('Forget signs and care?','손짓과 돌봄 기록을 지울까요?'),
      tr('Your lessons and care on this device will be cleared. Daily scores stay.','저장한 손짓과 돌봄 기록을 지워요. 오늘의 대회 기록은 남아요.'),
      tr('Forget signs','지우기'),()=>{reset();saveLesson()});
  } else reset();
};
$('#save').onchange=()=>{
  const on=checked();
  if(saveLesson()) say(on?tr('I’ll remember you here!','여기서 네 손짓을 기억할게!'):tr('Personal save off.','이 기기에 저장하지 않을게.'));
  timeout();
};
$('#locale').onclick=()=>{
  ko=!ko;
  if(!document.documentElement.dataset.edition){
    try{localStorage.setItem(localeKey,ko?'ko':'en')}catch{}
  }
  render();say(tr('Hi! I’m Pip.','안녕! 난 핍이야.'));window.life?.translate();timeout();
};
function startLesson(i){
  selected=i;mode='teach';clearMatch();say(tr('Show me your sign!','네 손짓을 보여 줘!'));
  render();clean();timeout();
}
function commit(v,path,other){
  const old=samples.find(t=>t.action===selected);
  samples=samples.filter(s=>s.action!==selected&&s.action!==other);
  if(other!==undefined && old)samples.push({...old,action:other});
  samples.push({action:selected,v,path,extra:[]});
  mode='free';clearMatch();act(selected);
  $('#thought').innerHTML=glyph(path,colors[selected]);$('#thought').hidden=false;
  say(tr('I learned '+nameOf(selected)+'!',nameOf(selected)+' 배웠어!'));
  if(checked())saveLesson();
  render();relay(path,selected);clean();timeout();
}
function learn(v){
  const path=stroke;
  const closest=Cue.rank(v,examplesOf().filter(r=>r.action!==selected))[0];
  if(closest?.score>.86){
    const swap=samples.some(s=>s.action===selected);
    const first=nameOf(closest.action),second=nameOf(selected);
    confirmAction(tr('That looks like '+first+'!',first+' 손짓과 닮았어요!'),
      swap?tr('Switch the two signs? Pip will use this for '+second+' and the old sign for '+first+'.','두 손짓을 맞바꿀까요? 지금 그린 손짓은 '+second+', 이전 손짓은 '+first+'에 쓸게요.'):
      tr('Pip can move this sign to '+second+'. You’ll need to teach '+first+' a new sign.','이 손짓을 '+second+'에 쓸까요? '+first+'에는 다른 손짓이 필요해요.'),
      swap?tr('Swap signs','맞바꾸기'):tr('Move sign','옮기기'),()=>commit(v,path,closest.action));
  } else commit(v,path);
}
$('#reward').onclick=()=>{
  if(!recalled||gaveTreat||mode!=='free')return;
  const row=samples.find(s=>s.action===recalled.action);
  const other=Cue.rank(lastQuery,examplesOf().filter(s=>s.action!==row.action))[0];
  const safe=!other||other.score<=.86;
  const novelty=Cue.rank(lastQuery,examplesOf().filter(s=>s.action===row.action))[0].score<.99995;
  if(safe&&novelty){
    row.extra=[...row.extra,lastQuery].slice(-2);
    if(checked())saveLesson();
  }
  gaveTreat=true;window.life?.treat();render();
  say(safe&&novelty?tr('Yum! I learned that version too!','냠냠! 이 모양도 기억할게!'):tr('Yum! Thank you!','냠냠! 고마워!'));
  anims.forEach(a=>a.cancel());anims=[];
  clearTimeout(act.timer);$('#park').dataset.state='happy';
  if(!Motion.reduced.matches)
    anims.push($('#treat').animate([{opacity:0,transform:'translate(210px,-80px)'},{opacity:1,transform:'translate(95px,-105px)',offset:.3},{opacity:1,transform:'translate(0,0)',offset:.63},{opacity:0,transform:'translate(0,6px)'}],720));
  act.timer=setTimeout(()=>$('#park').dataset.state='',1150);
  timeout();
};
function finish(){
  mode='end';clearTimeout(next);lock=false;clearMatch();render();clean();timeout();
  say(tr('Woof! High five, coach!','멍멍! 하이파이브!'));
  const id=++generation;
  $('#podium').textContent=tr('Looking for a training twin…','비슷한 손짓을 찾고 있어요…');
  Club.post(samples,score).then(({id:slot,match,leaders,durable})=>{
    if(id!==generation||mode!=='end')return;
    $('#phase').textContent=tr('Trainer #','훈련사 #')+slot;
    const twin=match&&match.cosine>.55;
    $('#podium').innerHTML='<b>'+(twin?tr('Training twin · #','손짓이 닮은 훈련사 · #')+match.id:tr('First of your style!','처음 보는 손짓 조합이에요!'))+
      '</b><small>'+(twin?tr('Similarity ','유사도 ')+match.cosine.toFixed(2)+' / 1.00 · ':'')+
      (durable?tr('Daily','오늘'):tr('Session','현재 세션'))+' Top 3</small>'+
      leaders.map((r,i)=>'<div><span>'+(i+1)+'　'+tr('Trainer #','훈련사 #')+r.id+(r.id===slot?tr(' (you)',' (나)'):'')+'</span><strong>'+r.score+'</strong></div>').join('');
  });
}
function round(){
  if(mode!=='race')return;
  const left=30000-(performance.now()-started);
  if(left<=0){finish();return}
  $('#phase').textContent=tr('Showtime · ','재주 대회 · ')+Math.ceil(left/1000)+tr('s','초');
  $('#clock').style.transform='scaleX('+(left/30000)+')';
  frame=requestAnimationFrame(round);
}
function submit(){
  if(mode==='race'&&performance.now()-started>=30000){finish();return}
  const v=Cue.vector(stroke);
  if(!v){clearMatch();render();say(tr('Draw a longer line!','조금 더 길게 그려 줘!'))}
  else if(mode==='teach')learn(v);
  else {
    clearMatch();lastQuery=v;
    const match=Cue.recognize(v,examplesOf());
    if(match){
      act(match.action);
      $('#thought').innerHTML=glyph(samples.find(s=>s.action===match.action).path,colors[match.action]);
      $('#thought').hidden=false;
    }
    if(mode==='race'){
      if(match?.action===target){
        streak++;best=Math.max(best,streak);score+=100+Math.min(streak-1,5)*10;
        say(tr('Good pup! '+streak+' in a row!',streak+'번 연속 성공!'));
        lock=true;
        next=setTimeout(()=>{
          target=(target+1+Math.floor(Math.random()*2))%3;
          lock=false;clearMatch();clean();render();
        },680);
      }else {streak=0;say(tr('Try '+tricks[target]+' again!',nameOf(target)+' 다시 해보자!'))}
    } else {
      recalled=match;
      say(match?tr(nameOf(match.action)+'! I remember!',nameOf(match.action)+'! 기억해!'):
        tr('Hmm… show me once more?','음… 다시 보여 줄래?'));
    }
    render();
  }
  if(v && lastQuery===v)relay(stroke,Cue.recognize(v,examplesOf())?.action);
  clearTimeout(clearPad);clearPad=setTimeout(clean,560);
}
function point(e) {
  const r=pad.getBoundingClientRect();
  return [e.clientX-r.left-2,e.clientY-r.top-2];
}
pad.onpointerdown=e=>{
  if(ptr!==null||lock||mode==='end'||e.button!==0)return;
  clearTimeout(clearPad);ptr=e.pointerId;pad.setPointerCapture(ptr);
  $('#thought').hidden=true;stroke=[point(e)];paint();timeout();
};
pad.onpointermove=e=>{
  if(e.pointerId!==ptr||stroke.length>=512)return;
  const p=point(e),last=stroke.at(-1);
  if(Math.hypot(last[0]-p[0],last[1]-p[1])>2){stroke.push(p);paint()}
};
pad.onpointerup=e=>{
  if(ptr!==e.pointerId)return;
  ptr=null;stroke.push(point(e));paint();submit();timeout();
};
pad.onpointercancel=pad.onlostpointercapture=e=>{if(e.pointerId===ptr){clean();timeout()}};
$('nav').onclick=e=>{
  const btn=e.target.closest('button');
  if(btn&&mode!=='race')startLesson(Number(btn.dataset.idx));
};
$('#play').onclick=()=>{
  if(mode==='race'||!samples.length)return;
  if(mode==='teach'){mode='free';say(tr('Show me a sign!','손짓을 보여 줘!'));render();clean();timeout();return}
  if(samples.length<3){startLesson(indexOfMissing());return}
  clearTimeout(idle);clearMatch();mode='race';score=streak=best=0;
  target=Math.floor(Math.random()*3);started=performance.now();
  say(tr('Let’s play!','같이 놀자!'));render();clean();round();
};
$('#inspect').onclick=()=>{
  const rows=examplesOf(),all=rows.map(s=>s.v);
  if(lastQuery)all.push(lastQuery);
  const points=Cue.project(all);
  $('#mtitle').textContent=tr('Inside Pip’s memory','핍의 기억 속');
  $('#close').textContent=tr('Close ×','닫기 ×');
  $('#detail').textContent=rows.length? tr(rows.length+' examples · '+samples.length+' tricks. ','배운 손짓 '+rows.length+'개 · 재주 '+samples.length+'가지. ')+
    (lastQuery?tr('The dark dot is your last sign.','검은 점은 마지막 손짓이에요.'):tr('Try a learned sign to see a match.','배운 손짓을 그려서 비교해보세요.')):
    tr('Draw a sign to teach Pip a trick.','손짓으로 재주를 가르쳐보세요.');
  $('#explain').textContent=tr('Pip compares 32 points per sign. PCA turns those 64 coordinates into this map. Each trick remembers the original and up to two rewarded variations. Show scores and sign vectors stay here for daily matching.',
    '손짓마다 점 32개의 좌표 64개를 비교하고, PCA로 여기에 펼쳐 보여줘요. 재주마다 원본과 간식으로 알려 준 변형 두 개까지 기억해요. 대회 점수와 비교용 벡터는 이 기기에 남아요.');
  $('#plot').innerHTML=points.map(([x,y],i)=>{
    const a=rows[i]?.action, query=a===undefined, variant=rows[i]&&!rows[i].path;
    const label=query?tr('Test','입력'):variant?'':nameOf(a);
    return '<g transform="translate('+(220+105*x)+' '+(110+54*y)+')"><circle r="'+(query?5:variant?8:12)+'" fill="'+(colors[a]||'#152847')+'"/><text text-anchor="middle" y="'+(query?-16:29)+'" fill="#183452">'+label+'</text></g>';
  }).join('');
  $('#memory').showModal();timeout();
};
$('#close').onclick=()=>$('#memory').close();
window.addEventListener('resize',paint);
reset();if(location.hash!=='#crowd')restoreLesson();
