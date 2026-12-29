// Pack Rush is self-contained. No backend, identity, uploaded strokes or remote scoreboard.
(()=>{
const $=s=>document.querySelector(s),ui=(s,v)=>{const n=$(s);if(n.textContent!==String(v))n.textContent=v};
const R=RushRules,view=$('#world'),pad=$('#pad'),ctx=pad.getContext('2d');
const key='pawcall.rush.daily.v1',defaultCue=[[150,328],[400,72],[650,328]];
const connected=window.parent!==window&&/^pawcall-rush-(ko|en)$/.test(window.name);
let parked=false,frameId;
let echo=null,firstEcho=-1,echoBest=0,echoLamp='',echoSection=-1;
let ko=connected&&window.name.endsWith('-ko'),mode='lobby',board,kept=false,day,round,began=0,time=0,slot=-1,shown=false;
let stage,live=null,lastFrame=0,lastCast=0,cue=[],points=[],pointer=null,keyboard=false;
let finalAt=0,lastGood='',result,roundDay,muted=true,audio=null;
const tx=(en,kr)=>ko?kr:en,dayNow=()=>R.dayKey(new Date());
const names=()=>ko?['콩이','핍','단풍이']:['Bean','Pip','Maple'];
const booth=PackBooth.counters(),moves=PackBooth.moves;
const guides=[defaultCue,Array.from({length:41},(_,i)=>[400+147*Math.sin(i*Math.PI/20),200-141*Math.cos(i*Math.PI/20)]),[[150,200],[650,200]]];
const iconPaths=['M3 19L17 3L31 19','M17 2a9 9 0 1 0 .01 0','M3 11h28'];
const symbols=i=>`<svg aria-hidden="true" viewBox="0 0 34 22"><path d="${iconPaths[i]}"/></svg>`;
const trickNames=()=>ko?['점프','회전','인사']:['Leap','Spin','Wave'];
const exampleKeys=['7 2 9','2 6 8 4 2','4 6'];
let relay,guideIndex=0,latestKeys='',guideAt=0,lastInk=0,savedGuide=null;
const stats=$('#operator'),warm=[...document.querySelectorAll('#warmups button')];
let sample={lane:0,kind:'go',at:0};
function warmShow(lane,kind,at,message){
  sample={lane,kind,at};
  warm.forEach((b,i)=>{
    const active=lane===i;
    b.dataset.demo=active?kind:'';
    b.replaceChildren();
    if(active){
      const bubble=document.createElement('span');
      bubble.textContent=message||(kind==='stop'?tx('×  Freeze','×  멈춰요'):matchMedia('(pointer:coarse)').matches?tx('! Tap me','! 눌러요'):tx('!  Try ','!  연습 ')+'ASD'[i]);
      b.append(bubble);
    }
    b.ariaLabel=names()[i]+' '+('ASD'[i])+' '+(active?b.textContent:tx('Practice','연습'));
  });
}
function practice(i){
  if(mode!=='lobby'||stats.open||sample.kind==='reply')return;
  const go=sample.kind==='go',ok=go&&i===sample.lane;
  stage.respond(i,ok);tone(ok);
  warmShow(sample.lane,'reply',performance.now(),ok?tx('✓  Nice!','✓  성공!'):
    go?tx('Tap here','여기예요'):tx('Hands off','기다려요'));
}
warm.forEach((b,i)=>b.onclick=()=>practice(i));
function warmTick(now){
  const d=now-sample.at;
  if(sample.kind==='reply'&&d>=1000)warmShow(sample.lane===0?2:0,'stop',now);
  else if(sample.kind==='stop'&&d>=1800)warmShow(sample.lane,'go',now);
  else if(sample.kind==='go'&&d>=2850)warmShow(sample.lane===0?2:0,'stop',now);
}
function openStats(){
  if(mode==='play')return;
  const data=booth.report();
  ui('#opTitle',tx('Booth report','부스 운영 기록'));
  ui('#opNote',tx('This tab only. Ranking requires a correct tap.','현재 탭 기준입니다. 한 번 이상 정확히 눌러야 순위에 반영됩니다.'));
  const ratio=(a,b)=>a+' / '+b,seconds=t=>t===null?'—':(t/1000).toFixed(1)+tx(' s','초');
  const rows=[
    [tx('Ranked / started','순위 등록 / 시작'),ratio(data.ranked,data.starts)],
    [tx('Idle / interrupted','무입력 / 중단'),ratio(data.idle,data.aborted)],
    [tx('Hit in first 3 / ranked','첫 세 신호 중 성공 / 등록'),ratio(data.earlySuccess,data.ranked)],
    [tx('Own tricks / taught','손짓 재현 / 학습'),ratio(data.repeated,data.learned)],
    [tx('Median handoff','교대 시간 중앙값'),seconds(data.medianGapMs)],
    [tx('Group finales','단체 공연'),data.shows],
    [tx('No help / helped','직접 관찰한 도움 없음 / 도움'),ratio(data.solo,data.helped)],
    [tx('Solo with own trick','도움 없이 재주 완성'),data.soloTricks]
  ];
  $('#metrics').innerHTML=rows.map(([label,n])=>`<div><b>${n}</b>${label}</div>`).join('');
  $('#observer').hidden=!booth.markable;
  ui('#opAsk',tx('Was the last run a first visit?','직전 경기가 첫 방문이었나요?'));
  ui('#opHelp',tx('Staff only. Mark once after watching a first-time player. Leave repeat visits or unknown cases blank.','운영자가 직접 관찰한 첫 방문자만 한 번 표시하세요. 재방문이거나 불확실하면 비워 두세요.'));
  ui('#solo',tx('No help','도움 없음'));ui('#helped',tx('Needed help','도움 필요'));
  ui('#opPrivacy',tx('Handoff covers the latest ','교대 시간은 최근 ')+data.gapWindow+
    tx(' consecutive ranked pairs, including gaps. Reload clears this report. No names or drawings.','쌍의 연속 등록 경기 사이 대기 시간을 포함해요. 새로고침하면 이 보고서는 초기화돼요. 이름과 그림은 저장하지 않아요.'));
  ui('#export',tx('Save anonymous report','익명 보고서 저장'));
  $('#opClose').ariaLabel=tx('Close','닫기');
  if(!stats.open)stats.showModal();
}
$('#stats').onclick=openStats;
$('#opClose').onclick=()=>stats.close();
for(const key of ['solo','helped'])$('#'+key).onclick=()=>{booth.mark(key);openStats();$('#opClose').focus()};
$('#export').onclick=()=>{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(booth.report(),null,2)],{type:'application/json'}));
  a.download='pack-rush-booth.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
};
function showRelay(bits,show){
  const title=show?tx('Trick relay complete!','단체 공연 완성!'):
    tx('Trick relay  ·  ','재주 모으기  ·  ')+moves.filter((_,i)=>bits&(1<<i)).length+' / 3';
  const row=trickNames().map((name,i)=>{
    const lit=!!(bits&(1<<i));
    return `<span class="${lit?'lit':''}">${lit?'✓':''}${symbols(i)}${name}</span>`;
  }).join('');
  $('#relaySummary').innerHTML=`<strong>${title}</strong><div>${row}</div>`;
}
function today(){
  const current=dayNow();
  if(day===current&&board)return;
  day=current;
  board=R.read(day,null);relay=PackBooth.read(day,null);
  try{
    const raw=localStorage.getItem(key);
    board=R.read(day,raw);relay=PackBooth.read(day,raw);
    localStorage.setItem(key,JSON.stringify({...board,relay}));kept=true;
  }catch{kept=false}
}
function simpleStage(){
  view.hidden=true;$('#backdrop').hidden=false;
  $('#backdrop div').innerHTML=['#58435a','#fb9636','#bd623c'].map((color,i)=>`<svg viewBox="-100 -100 200 200">
    <g fill="${color}" stroke="#172f52" stroke-width="3">
    <path d="M-66-15Q-89-142-19-51M66-15Q89-142 19-51"/><ellipse rx="77" ry="65"/>
    <path d="M-37 53q37 19 74 0v16q-37 17-74 0" fill="#265ace"/><circle cy="75" r="12" fill="#ffc22e"/></g>
    <g fill="#ffeac4"><ellipse cy="21" rx="36" ry="26"/><ellipse cx="-31" cy="-28" rx="11" ry="6"/><ellipse cx="31" cy="-28" rx="11" ry="6"/></g>
    <g fill="#27182d"><circle cx="-33" cy="-6" r="10"/><circle cx="33" cy="-6" r="10"/><ellipse cy="10" rx="12" ry="8"/></g>
    <path d="M-10 25Q0 37 10 25" stroke="#27182d" fill="none" stroke-width="4" stroke-linecap="round"/>
  </svg>`).join('');
  document.documentElement.style.setProperty('--space','31vw');
  return {draw(){},resize(){},clear(){},respond(i,good){
    if(Motion.reduced.matches)return;
    document.querySelectorAll('#backdrop svg').forEach((s,n)=>{
      if(i===n||i<0)s.animate([{transform:'translateY(0)'},{transform:good?'translateY(-16%)':'rotate(8deg)'},{transform:'translateY(0)'}],{duration:390});
    });
  }};
}
function boot(){
  if(!view.getContext('webgl2')&&!view.getContext('webgl'))return simpleStage();
  try{return packStage(view)}catch(e){console.warn('Using illustrated mode',e);return simpleStage()}
}
function tone(ok){
  if(muted||!audio)return;
  const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
  o.frequency.setValueAtTime(ok?640:214,t);o.frequency.exponentialRampToValueAtTime(ok?970:98,t+.082);
  g.gain.setValueAtTime(.085,t);g.gain.exponentialRampToValueAtTime(.0001,t+.12);
  o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.13);
}
function labels(){
  document.documentElement.lang=ko?'ko':'en';
  ui('#lang',ko?'English':'한국어');
  $('#rushBack').title=$('#rushBack').ariaLabel=tx('Main menu','메인 메뉴');
  $('#cancelRush').title=$('#cancelRush').ariaLabel=tx('Cancel round and return to Pack Rush','경기 중단 후 팩 러시로 돌아가기');
  ui('#castLabel',tx('Live board','관전 화면'));
  $('#cast').ariaLabel=tx('Open live scoreboard in another window','새 창에서 실시간 순위표 보기');
  $('#sound').ariaLabel=tx('Sound effects','효과음');
  $('#rule').innerHTML=`<b><i>!</i>${tx('Tap the pup','강아지 터치')}</b><b><i>×</i>${tx('Freeze','기다리기')}</b>`;
  $('#stats').title=$('#stats').ariaLabel=tx('Booth report (B)','부스 운영 기록 (B)');
  warmShow(0,'go',performance.now());
  ui('#echoStart span',tx('Echo Paws · 20s','기억 놀이 · 20초'));
  $('#echoStart').title=tx('Repeat their order · Unranked (M)','강아지 순서 기억하기 · 연습 경기 (M)');
  ui('#start span',tx('Play 45 seconds','45초 경기 시작'));
  ui('#again',tx('Next player','다음 참가자'));
  ui('#daily span',(kept?tx('Today’s best','오늘 최고'):tx('Session best','이번 기록'))+'   '+(board.ranks[0]?.score??'—'));
  lanes.forEach((b,i)=>b.querySelector('span').textContent=names()[i]);
  pad.ariaLabel=tx('Draw a shape or connect dots with number keys, then press Enter','그림을 그리거나 숫자 키로 점을 잇고 Enter');
}
function state(next){
  if(next!=='play'){lanesOn(-1,'');ui('#status','')}
  mode=next;$('#stage').dataset.paper='false';
  $('#stage').dataset.echo=String(!!echo);
  $('#echoTrack').hidden=!echo||next!=='play';
  $('#echoAgain').hidden=!echo||next!=='end';
  $('#relaySummary').hidden=!!echo;
  $('#cancelRush').hidden=!connected&&!echo;
  for(const s of ['header','#lobby','#hero','#warmups'])$(s).hidden=mode!=='lobby';
  $('#game').hidden=mode!=='play';$('#drawing').hidden=true;
  $('#end').hidden=mode!=='end';$('#liveNotice').hidden=true;
  document.body.dataset.mode=next;
}
function clearPaper(){
  points=[];keyboard=false;pointer=null;ctx.clearRect(0,0,pad.width,pad.height);
}
function lobby(){
  if(mode==='play'&&!echo)booth.cancel();
  echo=null;
  savedGuide=null;latestKeys='';cue=[];clearPaper();round=null;result=null;lastGood='';stage.clear();state('lobby');today();labels();
  if(document.activeElement!==document.body)document.activeElement?.blur();
}
function start(){
  if(mode==='play'||stats.open)return;
  echo=null;ui('#again',tx('Next player','다음 참가자'));
  today();stage.clear();roundDay=day;latestKeys='';savedGuide=null;
  round=R.create(roundDay);result=null;cue=[];clearPaper();slot=-1;lastGood='';
  state('play');time=0;began=performance.now();booth.start(began);
  $('#start').blur();$('#again').blur();
  play(began);
}
function lanesOn(lane,which){
  lanes.forEach((b,i)=>{
    const light=i===lane?which:'';
    if(b.dataset.light!==light){
      b.dataset.light=light;
      b.firstElementChild.textContent=light==='go'?'!':light==='warn'?'×':'';
    }
  });
}
function prompt(msg,tone=''){
  ui('#prompt',msg);
  if($('#prompt').dataset.tone!==tone)$('#prompt').dataset.tone=tone;
}
function tap(i){
  if(mode!=='play'||$('#drawing').hidden===false)return;
  const a=performance.now()-began;
  if(echo){
    const reply=echo.tap(a,i);
    if(!reply)return;
    stage.respond(i,reply!=='miss');tone(reply!=='miss');
    echoPlay(began+a);return;
  }
  if(round.game.slot!==slot)return;
  const t=round.tick(a);
  if(!t||round.game.slot!==slot)return;
  const reply=round.tap(a,i);
  if(!reply)return;
  lastGood='';stage.respond(i,!!reply.points);tone(reply.points>0);
  showReply(reply);
}
function showReply(r){
  lanesOn(-1,'');
  if(r.kind==='hit')prompt('+'+r.points+'   ·   '+r.ms+' ms','good');
  if(r.kind==='early')prompt(tx('Too soon','신호를 기다려요'),'warn');
  if(r.kind==='wrong')prompt(tx('Other pup!','다른 강아지예요!'),'warn');
  if(r.kind==='bite')prompt(tx('Freeze on ✕','✕에는 멈춰요'),'warn');
}
const lanes=[0,1,2].map(i=>{
  const b=document.createElement('button');b.className='lane';
  b.innerHTML='<i aria-hidden="true" class="bubble"></i><div class="key"><kbd>'+'ASD'[i]+'</kbd><span></span></div>';
  b.onpointerdown=e=>{if(e.isPrimary&&e.button===0){e.preventDefault();tap(i)}};
  b.onclick=e=>{if(e.detail===0)tap(i)};
  $('#lanes').append(b);return b;
});
const dots=Array.from({length:9},(_,i)=>[150+250*(i%3),72+128*Math.floor(i/3)]);
function showKeys(){
  const learn=!cue.length;
  if(keyboard&&points.length){
    ui('#status',(points.length>10?'… ':'')+points.slice(-10).map(p=>dots.indexOf(p)+1).join('  ')+'  ↵  Enter');
    return;
  }
  const keys=learn?exampleKeys[guideIndex]:cue===defaultCue?exampleKeys[0]:latestKeys;
  ui('#status',keys?tx('Keyboard   ','키보드   ')+keys+'   ↵ Enter':
    tx('Follow the moving dot in a single stroke.','움직이는 점을 한 획으로 따라가세요.'));
}
function choose(i){
  guideIndex=i;clearPaper();guideAt=performance.now();
  const next=moves.findIndex((_,j)=>!(relay.bits&(1<<j)));
  const buttons=[...$('#examples').children];
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  ui('#explain',relay.bits&&next!==-1?
    tx('Team needs ','팀에 필요한 재주  ')+trickNames()[next]+tx('. Draw any sign.',' · 다른 손짓도 가능해요.'):
    tx('Trace a trail or invent one. Draw in one stroke.','점선을 따라가거나 새 손짓을 한 획으로 그려요.'));
  showKeys();paint();
}
function measure(guide){
  const route=[0];
  for(let i=1;i<guide.length;i++)route.push(route.at(-1)+Math.hypot(guide[i][0]-guide[i-1][0],guide[i][1]-guide[i-1][1]));
  savedGuide={guide,route};
}
function paint(){
  ctx.clearRect(0,0,800,400);ctx.lineCap=ctx.lineJoin='round';
  function trace(line,color,width,dash=[]){
    ctx.setLineDash(dash);ctx.beginPath();
    for(const p of line)ctx.lineTo(...p);
    ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
  }
  const guide=cue.length?cue:guides[guideIndex];
  if(savedGuide?.guide!==guide)measure(guide);
  trace(guide,'#6ba6b9',9,[10,21]);
  ctx.font='bold 27px system-ui';ctx.textAlign='center';
  dots.forEach(([x,y],i)=>{
    ctx.fillStyle='#ffffffc2';ctx.beginPath();ctx.arc(x,y,20,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#42647a';ctx.fillText(i+1,x,y+9);
  });
  ctx.setLineDash([]);
  if(points.length){
    trace(points,'#2255be',15);
    ctx.fillStyle='#2255be';ctx.beginPath();ctx.arc(...points.at(-1),10,0,Math.PI*2);ctx.fill();
  }else{
    const {route}=savedGuide;
    const t=Motion.reduced.matches?0:Math.min(1,((performance.now()-guideAt)%1950)/1480);
    const d=t*route.at(-1);
    const i=Math.max(1,route.findIndex(q=>q>=d));
    const f=(d-route[i-1])/(route[i]-route[i-1]||1);
    const p=guide[i].map((x,k)=>guide[i-1][k]*(1-f)+x*f);
    trace([...guide.slice(0,i),p],'#21b39d9e',9);
    for(const [pos,r,color] of [[guide[0],25,'#117f70'],[p,14,'#fff'],[p,10,'#0f7062']]){
      ctx.fillStyle=color;ctx.beginPath();ctx.arc(...pos,r,0,Math.PI*2);ctx.fill();
    }
    const key=dots.findIndex(([x,y])=>Math.hypot(guide[0][0]-x,guide[0][1]-y)<20);
    if(key>=0){
      ctx.beginPath();ctx.fillStyle='#117f70';ctx.arc(...guide[0],21,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='white';ctx.fillText(key+1,guide[0][0],guide[0][1]+9);
    }
  }
}
function finishStroke(){
  const usedKeys=keyboard;
  pointer=null;keyboard=false;
  if(mode!=='play'||echo||slot!==round.game.slot)return;
  const a=performance.now()-began;
  round.tick(a);
  if(slot!==round.game.slot)return;
  const r=round.stroke(a,points);
  if(!r)return;
  if(r.kind==='short'||r.kind==='retry'){
    points=[];guideAt=performance.now();paint();tone(false);
    const retryKeys=!cue.length?exampleKeys[guideIndex]:cue===defaultCue?exampleKeys[0]:latestKeys;
    ui('#status',usedKeys&&retryKeys?tx('Try again   ','다시 입력   ')+retryKeys+'   ↵ Enter':
      r.kind==='short'?tx('Make a longer stroke. Try again.','조금 더 길게 그려요.'):tx('Try again from the green dot.','초록 점에서 다시 시작해요.'));
    return;
  }
  if(r.kind==='learned'){
    cue=points.map(q=>q.slice());
    latestKeys=usedKeys&&points.length<=10?points.map(p=>dots.indexOf(p)+1).join(' '):'';
  }
  if(r.kind==='sign'||r.kind==='learned'){
    const move=round.game.trick;
    const name={spin:tx('Triple spin','빙글빙글'),leap:tx('Sky leap','하늘 점프'),wave:tx('Paw wave','발 인사')}[move];
    lastGood=r.kind;stage.respond(-1,true,r.kind==='sign'?move:'');tone(true);
    $('#drawing').hidden=true;$('#stage').dataset.paper='false';
    prompt(r.kind==='learned'?name+tx(' learned!',' 기억했어요!'):name+' +'+r.points,'good');
    ui('#hint',r.kind==='learned'?tx('Repeat it after the next round.','다음 라운드 뒤에 다시 그려요.'):tx('Your pack remembered the sign!','친구들이 손짓을 기억했어요!'));
    clearPaper();ui('#status','');savedGuide=null;
  }
}
function point(e){
  const r=pad.getBoundingClientRect();
  const q=[(e.clientX-r.left)*800/r.width,(e.clientY-r.top)*400/r.height].map((n,i)=>Math.max(0,Math.min(i?400:800,n)));
  if(points.length>=510)points=points.filter((_,i)=>i%2===0);
  points.push(q);
}
pad.onpointerdown=e=>{
  if(pointer!==null||e.button!==0||!e.isPrimary)return;
  keyboard=false;pointer=e.pointerId;pad.setPointerCapture(pointer);points=[];point(e);paint();
};
pad.onpointermove=e=>{if(pointer===e.pointerId){point(e);paint()}};
pad.onpointerup=e=>{if(pointer===e.pointerId){point(e);paint();finishStroke()}};
pad.onpointercancel=()=>{clearPaper();paint()};
function drawing(type){
  const learn=type==='teach';
  clearPaper();lanesOn(-1,'');
  if(!learn&&!cue.length){
    round.practice(defaultCue);cue=defaultCue;
  }
  $('#drawing').hidden=false;$('#stage').dataset.paper='true';
  ui('#lesson',cue===defaultCue?tx('Try the house sign for +150','기본 손짓에 도전하면 +150'):learn?tx('Teach a team sign','우리 팀 손짓 가르치기'):tx('Repeat your sign for +300','손짓을 다시 그리면 +300'));
  ui('#explain',learn?tx('Draw any shape in one stroke. Try the dotted trail.','자유롭게 한 획으로 그려요. 점선을 따라 해도 돼요.'):tx('Follow your own line from the green dot.','초록 점부터 내 손짓을 따라 그려요.'));
  $('#examples').hidden=!learn;
  $('#examples').ariaLabel=tx('Pick a sample sign','예시 손짓 선택');
  $('#examples').replaceChildren();
  guideAt=performance.now();
  if(learn){
    trickNames().forEach((name,i)=>{
      const b=document.createElement('button');
      b.dataset.have=relay.bits&(1<<i)?'yes':'no';
      b.innerHTML=symbols(i)+name;
      b.onclick=()=>{if(mode==='play'&&!$('#drawing').hidden&&pointer===null){choose(i);pad.focus({preventScroll:true})}};
      $('#examples').append(b);
    });
    choose(moves.findIndex((_,i)=>!(relay.bits&(1<<i))));
  }else{
    ui('#explain',tx('Repeat the path from the green dot.','초록 점에서 출발해 손짓을 한 번 더 그려요.'));
    showKeys();paint();
  }
  pad.focus({preventScroll:true});
}
// A short memory relay gives returning players a fresh challenge between ranked games.
function startEcho(){
  if(mode==='play'||stats.open)return;
  today();echo=PawEcho.create(Math.random,firstEcho);firstEcho=echo.first;
  echoLamp='';echoSection=-1;round=result=null;slot=-1;lastGood='';cue=[];clearPaper();stage.clear();
  document.activeElement?.blur();state('play');began=performance.now();echoPlay(began);
}
$('#echoStart').onclick=$('#echoAgain').onclick=startEcho;
function echoPlay(now){
  time=now-began;
  const v=echo.tick(time);
  if(v.phase==='end'){
    result={score:v.score,bits:relay.bits};
    echoBest=Math.max(echoBest,v.score);
    state('end');finalAt=now;
    $('#end').dataset.encore='false';$('#encore').hidden=true;
    ui('#title',v.score===9?tx('Perfect echo!','완벽한 기억력!'):tx('Echo Paws','기억 놀이'));
    ui('#points',v.score+' / 9');
    ui('#review',tx('First try · Best this visit  ','첫 시도 정답 · 이번 최고  ')+echoBest+' / 9');
    ui('#coach',tx('Practice only. The daily board stays the same.','연습 경기는 오늘의 순위에 반영되지 않아요.'));
    $('#board').innerHTML=v.results.map((hits,i)=>`<b><span>${tx('Round ','라운드 ')}${i+1}</span>${hits} / ${i+2}</b>`).join('');
    ui('#echoAgain',tx('New sequence','새 순서로 도전'));
    ui('#again',tx('Play 45 seconds','45초 순위전'));
    $('#echoAgain').focus({preventScroll:true});tone(v.score>4);return;
  }
  if(echoSection!==v.section){
    echoSection=v.section;stage.clear();
    $('#echoTrack').replaceChildren(...v.slots.map(()=>document.createElement('b')));
  }
  const watch=v.phase==='watch',done=v.phase==='done',signal=watch?v.lamp:v.hint;
  const key=v.section+'-'+v.phase+'-'+signal+'-'+v.slots.join('.');
  if(key!==echoLamp){
    echoLamp=key;
    lanesOn(signal,'go');
    if(signal>=0){
      lanes[signal].firstElementChild.textContent=watch?(v.slots.filter(n=>n>=0).length):'!';
      if(watch)stage.respond(signal,true);
    }
    if(done)stage.respond(-1,true,moves[echoSection]);
    [...$('#echoTrack').children].forEach((el,i)=>{
      el.textContent=v.slots[i]<0?'·':'ASD'[v.slots[i]];
      el.className=v.slots[i]<0?'':watch?'called':'answered';
    });
    const msg=watch?tx('Watch the order','순서를 기억해요'):done?tx('Together!','다 같이 성공!'):
      signal>=0?tx('Try ','다시 눌러요 · ')+names()[signal]:tx('Your turn!','같은 순서로 눌러요!');
    prompt(msg,watch?'':done?'good':'go');
    ui('#phase',tx('Memory ','기억 놀이 ')+(v.section+1)+' / 3');
    ui('#hint',watch?tx('Wait for your turn. Watch the paws.','아직 누르지 말고 앞발을 잘 봐요.'):
       done?(v.section===2?tx('Final trick!','마지막 재주!'):tx('Watch for the next call.','다음 신호를 기다려요.')):tx('Repeat in order · Tap or A S D','기억한 순서대로 터치 또는 A S D'));
  }
  ui('#seconds',Math.ceil((PawEcho.length-time)/1000)+'s');
  ui('#streak',tx('Streak ','연속 ')+v.streak);
  ui('#score',v.score+'/9');ui('#gap',tx('Practice','연습'));
  $('#bar').style.transform='scaleX('+(1-time/PawEcho.length)+')';
}
function advance(item){
  const prev=round.game.splits.at(-1)??0;
  const before=round.game.splits.at(-2)??0;
  const held=prev-before===100&&round.game.reply===null&&lastGood==='stop';
  slot=round.game.slot;shown=false;
  clearPaper();$('#drawing').hidden=true;$('#stage').dataset.paper='false';lanesOn(-1,'');
  if(item.type!=='call'){drawing(item.type);return}
  ui('#phase',tx('Round ','라운드 ')+(item.round+1)+' / 3');
  prompt(held?tx('Good hold +100','멈춤 성공 +100'):tx('Ready…','준비…'),held?'good':'');
  ui('#hint',tx('Tap or press A   S   D.  Freeze on ✕.','터치 또는 A  S  D로 선택해요. ✕는 멈춰요.'));
  lastGood='';
}
function play(now){
  if(echo){echoPlay(now);return}
  time=Math.max(0,now-began);
  const item=round.tick(time,true),g=round.game;
  if(!item){finish(now);return}
  if(slot!==g.slot)advance(item);
  if(item.type==='call'&&round.lit&&!shown&&!g.answered){
    shown=true;lastGood=item.stop?'stop':'';
    lanesOn(item.lane,item.stop?'warn':'go');
    prompt(item.stop?tx('✕  Freeze!','✕  멈춰요!'):tx('Tap ','눌러요  ')+names()[item.lane]+'!',item.stop?'warn':'go');
  }
  if(item.type!=='call'){
    const left=Math.ceil((item.end-time)/1000);
    $('#drawbar').style.transform='scaleX('+((item.end-time)/R.drawTime)+')';
    ui('#phase',tx('Next round in ','다음 라운드까지 ')+left+'s');
  }
  const best=board.ranks[0],ahead=g.slot&&best?g.splits[g.slot-1]-best.splits[g.slot-1]:null;
  ui('#seconds',Math.ceil((R.length-time)/1000)+'s');
  ui('#streak',tx('Streak ','연속 ')+g.streak);
  ui('#score',g.score);
  ui('#gap',ahead===null?tx('Points','점수'):(ahead>0?'+':'')+ahead+tx(' vs #1','  1위 대비'));
  $('#bar').style.transform='scaleX('+(1-time/R.length)+')';
}
function lines(){
  return board.ranks.map((r,i)=>`<div class="line ${result?.id===r.id?'live':''}"><i>#${i+1}</i><span>${tx('Player ','참가자 ')}${r.id}</span><b>${r.score}</b></div>`).join('');
}
function finish(now){
  time=R.length;
  const earned=PackBooth.collect(relay,round.game);
  result={...R.finish(board,round.game),...round.summary(),complete:earned.complete,bits:earned.bits};
  booth.finish(now,round.game,earned.complete);
  relay=earned.next;board=result.board;
  try{localStorage.setItem(key,JSON.stringify({...board,relay}))}catch{kept=false}
  cue=[];savedGuide=null;latestKeys='';clearPaper();round=null;state('end');finalAt=now;
  $('#end').dataset.encore=String(earned.complete);
  $('#encore').hidden=!earned.complete;
  ui('#encore',tx('Relay complete!','단체 공연 완성!')+'   ·   '+result.score+tx(' pts','점'));
  showRelay(earned.bits,earned.complete);
  if(earned.complete)stage.respond(-1,true,'encore');
  const r=result;
  ui('#title',!r.hits?tx('Try tapping a calling pup','부르는 강아지를 눌러 보세요'):r.rank===1?tx('Top of the pack!','오늘의 1위!'):tx('Great run, Player ','멋진 경기였어요! 참가자 ')+r.id);
  ui('#points',r.score+tx(' pts','점'));
  ui('#review',r.hits+tx('/20 taps','/20 반응')+'   ·   '+r.holds+tx('/4 holds','/4 멈춤')+'   ·   '+(r.median===null?'—':r.median+' ms')+tx(' median',' 중앙값')+(r.recall?tx('   ·   Trick +','   ·   재주 +')+r.bonus:''));
  $('#board').innerHTML='<h3>'+(kept?tx('Today’s top 5','오늘의 상위 5명'):tx('Session top 5','이번 상위 5명'))+'</h3>'+lines();
  const tip={
    early:tx('Early taps · wait for !','빨랐어요 · !가 뜬 뒤 눌러요'),
    wrong:tx('Wrong pup · watch the lit paws','다른 강아지를 눌렀어요 · 밝은 발판을 찾아요'),
    bite:tx('Tapped on × · hold still','×에 반응했어요 · 누르지 말고 기다려요'),
    miss:tx('Missed calls · keep three fingers on A S D','신호를 놓쳤어요 · 세 발판을 미리 봐 둬요')
  };
  ui('#coach',r.hits===0?tx('Try the glowing pup before you start.','시작 전에 불이 들어온 강아지를 눌러 봐요.'):
    r.bonus!==300?tx('Draw the same path twice for +300.','같은 손짓을 두 번 그리면 +300점!'):
    r.fault?r.count+' × '+tip[r.fault]:

    tx('Perfect calls! Best streak   ','모두 성공! 최고 연속 기록   ')+r.best);
  $('#again').focus({preventScroll:true});tone(true);
}
function leave(){
  if(mode==='end')lobby();
}
function mainMenu(){
  if(parked)return;
  if(live&&!live.closed)live.close();
  lobby();
  parked=true;cancelAnimationFrame(frameId);
  parent.postMessage({type:'pawcall:menu',ko,day,score:board.ranks[0]?.score},'*');
}
if(connected){
  document.body.classList.add('connected');
  $('#rushBack').hidden=$('#cancelRush').hidden=false;
  $('#rushBack').onclick=mainMenu;
  addEventListener('message',e=>{
    if(!parked||e.source!==parent||e.data?.type!=='pawcall:resume')return;
    parked=false;ko=!!e.data.ko;lobby();frame();
  });
}
$('#cancelRush').onclick=lobby;
$('#home').onclick=connected?mainMenu:leave;$('#start').onclick=$('#again').onclick=start;
$('#lang').onclick=()=>{ko=!ko;labels()};
$('#sound').onclick=()=>{
  muted=!muted;
  if(!muted&&window.AudioContext){
    audio??=new AudioContext();audio.resume();tone(true);
  }
  $('#sound').setAttribute('aria-pressed',String(!muted));
};
addEventListener('keydown',e=>{
  if(e.metaKey||e.altKey||e.ctrlKey||e.repeat)return;
  if(stats.open||parked)return;
  if((connected||echo)&&e.code==='Escape'){
    e.preventDefault();
    if(mode==='play'||!connected)lobby();else mainMenu();
    return;
  }
  if(mode!=='play'){
    if(e.code==='KeyB'){e.preventDefault();if(mode==='end')lobby();openStats();return}
    if(mode==='lobby'){
      if(e.code==='KeyM'){e.preventDefault();startEcho();return}
      const i=['KeyA','KeyS','KeyD'].indexOf(e.code);
      if(i>=0){e.preventDefault();practice(i);return}
    }
    if(e.code==='Escape')leave();
    if(e.code==='Enter'&&document.activeElement===document.body){e.preventDefault();start()}
    return;
  }
  if(!$('#drawing').hidden){
    if(pointer!==null)return;
    if(e.key==='Enter'&&document.activeElement?.parentElement===$('#examples')&&!points.length)return;
    if(/^[1-9]$/.test(e.key)){
      e.preventDefault();
      if(!keyboard){points=[];keyboard=true}
      if(points.length<64)points.push(dots[Number(e.key)-1]);
      showKeys();paint();
    }else if(e.key==='Backspace'){e.preventDefault();points.pop();showKeys();paint()}
    else if(e.key==='Enter'){e.preventDefault();finishStroke()}
  }else{
    const i=['KeyA','KeyS','KeyD'].indexOf(e.code);
    if(i>=0){e.preventDefault();tap(i)}
  }
});

// Update the second monitor with the rendered game and anonymous scores only.
// No raw stroke, instruction canvas, telemetry or network message crosses windows.
function cast(){
  if(live&&!live.closed){live.focus();return}
  live=window.open('','_blank','popup,width=1200,height=720');
  if(!live){
    ui('#liveNotice',tx('Allow pop-ups to open a second display.','관전 화면을 열려면 팝업을 허용해 주세요.'));
    $('#liveNotice').hidden=false;setTimeout(()=>$('#liveNotice').hidden=true,4500);return;
  }
  live.document.title='Pawcall · Live';
  live.document.body.innerHTML=`<style>
    [hidden]{display:none!important}body{margin:0;background:#0d2645;color:#fffaed;display:grid;grid-template-columns:2.35fr 1fr;height:100vh;align-items:center;font:800 2.05vw "Avenir Next",system-ui,sans-serif}
    main{text-align:center;overflow:hidden}canvas{max-width:100%;max-height:74vh;display:block;margin:1.9vh auto}
    strong{font-size:3vw}h2{font-size:2.5vw;line-height:1.15;margin:0}aside{padding:2.3vw}
    h1{color:#ffce38;font-size:6vw;margin:0 0 2vh;line-height:1.25}b{color:#ffda50}
    .line{display:flex;gap:1vw;justify-content:space-between;padding:1.6vh .3vw;border-bottom:1px solid #fff5;font-size:1.67vw}
    #relay{padding-top:1.4vh;border-top:2px solid #688195;margin-top:2vh;color:#ffcc43;font-size:1.7vw}
    #tricks{display:flex;gap:.55vw;font-size:1.23vw;margin-top:1vh}
    #tricks span{flex:1;text-align:center;border:2px dashed #7ea0bb;border-radius:30px;padding:.5em .1em}
    #tricks span.on{color:#0d2645;background:#88ebdc;border:2px solid #88ebdc}
    @media(min-aspect-ratio:16/10){main{font-size:1.86vw}h1{font-size:4.85vw}#run{font-size:1.58vw}.line{padding:1vh .2vw}p{margin-top:2vh}}
    .line.live{background:#265184}.line span{flex:1}p{margin:3vh 0 .2vh;font-size:1.65vw;color:#88ebdc}
  </style><main><strong>Pawcall · Pack Rush</strong><canvas></canvas><strong id="signal"></strong></main>
    <aside><h2 id="countdown"></h2><h1 id="points"></h1><div id="run"></div><p id="leader"></p><div id="rows"></div><div id="relay"></div><div id="tricks"></div></aside>`;
}
function broadcast(now){
  if(!live||live.closed||now-lastCast<50)return;
  lastCast=now;
  try{
    const d=live.document,cv=d.querySelector('canvas');
    if(!cv)return;
    const game=mode==='play',b=mode==='end';
    const put=(id,v)=>{const el=d.getElementById(id);if(el.textContent!==String(v))el.textContent=v};
    cv.hidden=view.hidden;
    if(!view.hidden){
      const w=Math.min(view.width,1280),h=Math.round(w*view.height/view.width);
      if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
      cv.getContext('2d',{alpha:false}).drawImage(view,0,0,w,h);
    }
    put('signal',game?($('#drawing').hidden?$('#prompt').textContent:$('#lesson').textContent):
      b?(result.complete?tx('Trick relay complete!','단체 공연 완성!'):$('#title').textContent):tx('! Tap the pup     ·     × Freeze','! 강아지 터치     ·     × 기다리기'));
    const bits=b?result.bits:relay.bits;
    const count=moves.filter((_,i)=>bits&(1<<i)).length;
    put('relay',tx('Trick relay  ','재주 모으기  ')+count+' / 3'+(relay.shows?tx('    ·    Shows ','    ·    공연 ')+relay.shows:''));
    const tricks=d.getElementById('tricks'),code=String(bits)+String(ko);
    if(tricks.dataset.code!==code){
      tricks.dataset.code=code;
      tricks.innerHTML=trickNames().map((name,i)=>bits&(1<<i)?`<span class="on">✓ ${name}</span>`:`<span>${name}</span>`).join('');
    }
    put('countdown',game?$('#seconds').textContent:b?tx('Final score','최종 점수'):tx('Ready to play','도전 대기 중'));
    put('points',game?(echo?$('#score').textContent:round.game.score):b?(echo?result.score+'/9':result.score):0);
    put('run',game?$('#streak').textContent+(board.ranks.length?'   ·   '+$('#gap').textContent:''):b?$('#review').textContent:tx('45 seconds','45초'));
    put('leader',kept?tx('Today’s top 5','오늘의 순위'):tx('Session top 5','이번 순위'));
    const list=lines()||tx('Play to set the pace','첫 경기를 시작하세요');
    const rows=d.getElementById('rows');
    if(rows.dataset.content!==list){rows.innerHTML=list;rows.dataset.content=list}
  }catch{live=null}
}
$('#cast').onclick=cast;
addEventListener('pagehide',()=>{if(live&&!live.closed)live.close()});
// Resizing a WebGL drawing buffer clears it. Resize only inside its paint frame.
let drawnW=innerWidth,drawnH=innerHeight,drawnDpr=devicePixelRatio;
view.addEventListener('webglcontextlost',e=>{e.preventDefault();stage=simpleStage()});
function frame(){
  const now=performance.now(),dt=Math.max(0,Math.min(.066,(now-lastFrame)/1000));
  lastFrame=now;
  if(mode==='play')play(now);
  if(mode==='end'){
    const left=12-Math.floor((now-finalAt)/1000);
    if(left<=0)lobby();
    else ui('#home',connected?tx('Main menu','메인 메뉴'):tx('Return to start','시작 화면')+'  ('+left+'s)');
  }
  if(mode==='lobby'&&day!==dayNow()){today();labels()}
  if(mode==='lobby'&&!stats.open)warmTick(now);
  if(mode==='play'&&!$('#drawing').hidden&&!points.length&&!Motion.reduced.matches&&now-lastInk>32){paint();lastInk=now}
  const preview=mode==='lobby'&&sample.kind!=='reply';
  const lane=preview?sample.lane:lanes.findIndex(b=>b.dataset.light);
  if(innerWidth!==drawnW||innerHeight!==drawnH||devicePixelRatio!==drawnDpr){
    stage.resize();drawnW=innerWidth;drawnH=innerHeight;drawnDpr=devicePixelRatio;
  }
  const memoryDemo=echo&&mode==='play'&&$('#echoTrack .called');
  stage.draw(dt,memoryDemo?'echo':mode,lane,preview?sample.kind==='stop':lane>=0&&lanes[lane].dataset.light==='warn',mode==='play'?time/(echo?PawEcho.length:R.length):mode==='end'?1:0);
  broadcast(now);
  frameId=requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&mode==='play'){lobby();lastFrame=performance.now()}
  if(document.hidden&&mode==='end')lobby();
});
stage=boot();lobby();frame();
})();
