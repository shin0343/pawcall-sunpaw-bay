// The trail runs on visible time. Each encounter has an approach, choice and aftermath.
const Trail = (() => {
  const art = `<svg id="street" viewBox="0 0 660 540" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
  <defs>
    <linearGradient id="blueSky" x2="0" y2="1"><stop stop-color="#9de4ff"/><stop offset="1" stop-color="#fffadd"/></linearGradient>
    <g id="elm" stroke-linejoin="round">
      <path d="M-11 1L-4-130L8-130L15 1Z" fill="#a85f36" stroke="#804539" stroke-width="4"/>
      <path d="M2-36L-43-92M1-68L40-106" stroke="#995639" stroke-width="10"/>
      <path d="M-45-77Q-99-77-80-137Q-72-158-61-162Q-60-235 5-235Q64-229 67-159Q109-121 76-82Q56-62 9-76Q-10-53-45-77Z" fill="#4bab76"/>
      <path d="M-73-107Q-94-150-61-162Q-60-235 5-235Q59-231 64-172Q85-137 44-123Q22-99-20-121Q-50-95-73-107" fill="#91d855"/>
      <path d="M-41-173Q-39-201-14-207M-53-142l7-7" fill="none" stroke="#d7f882" stroke-width="12" stroke-linecap="round"/>
    </g>
    <g id="town">
      <path d="M0 287Q47 170 127 211V161H173V203H210V140H283V225H370V184H438V242H486V125H541V217H604V158H660V300H0" fill="#83cbd5"/>
      <path d="M0 249Q59 179 136 258Q235 179 323 254Q434 123 536 228Q600 203 660 249V370H0" fill="#61bea0"/>
      <path d="M0 141Q23 112 52 125Q92 55 137 128Q168 122 186 141ZM368 115Q384 89 413 96Q459 27 500 98Q539 89 549 115Z" fill="#fffef3"/>
    </g>
    <g id="block">
      <path d="M0 320H990M0 286H990" stroke="#efc68d" stroke-width="11"/>
      <path d="M0 308H990" stroke="#fff6ce" stroke-width="91" stroke-dasharray="25 8"/>
      <g transform="translate(449 124)" stroke="#915143" stroke-width="4" stroke-linejoin="round">
        <path d="M0 224V40H239V224" fill="#ffe39d"/>
        <path d="M20 222V112H86V222M111 115H217V194H111Z" fill="#7dc5cd"/>
        <path d="M118 162H215M162 118V189M28 122H77V179H28Z" fill="#caf3fb"/>
        <path d="M-14 75L10 22H228L254 75V90Q236 109 216 90Q198 109 178 90Q158 109 140 90Q120 110 101 90Q81 109 62 90Q43 108 24 90Q4 109-14 90Z" fill="#f46d58"/>
        <path d="M24 74L40 25H72L62 74V89Q42 105 24 89ZM101 74L104 25H136L140 74V89Q120 105 101 89ZM178 74L168 25H199L216 74V89Q197 105 178 89Z" stroke="none" fill="#fff9dd"/>
        <rect x="52" y="-6" width="135" height="44" rx="20" fill="#fff8da"/>
        <text x="120" y="25" text-anchor="middle" font-size="27" font-weight="900" fill="#8f493e" stroke="none" letter-spacing="3">CAFÉ</text>
      </g>
      <use href="#elm" transform="translate(66 349)scale(1.13)"/>
      <use href="#elm" transform="translate(341 348)scale(.77)"/>
      <use href="#elm" transform="translate(831 347)scale(1.05)"/>
      <g fill="#df9158" stroke="#844531" stroke-width="4"><path d="M146 340V272H299V340M148 303H297" fill="none" stroke-width="9"/><rect x="132" y="258" width="181" height="33" rx="6"/><rect x="129" y="305" width="188" height="14" rx="5"/></g>
      <path d="M0 353Q51 300 110 343Q140 323 176 355H705Q747 282 781 329Q835 291 881 341Q937 299 990 353V379H0" fill="#6abe56"/>
    </g>
    <g id="border">
      <path d="M0 529Q52 510 89 527T220 528T330 529V556H0" fill="#82d052"/>
      <use href="#daisy" transform="translate(33 525)scale(.58)"/>
      <use href="#daisy" transform="translate(59 531)scale(.32)"/>
      <path d="M146 520l-8-14m9 12 13-18" fill="none" stroke="#5bab55" stroke-width="7" stroke-linecap="round"/>
      <path d="M230 396h62M69 479h55" stroke="#dfae7b" stroke-width="7" stroke-linecap="round"/>
    </g>
  </defs>
  <rect x="-660" width="1980" height="540" fill="url(#blueSky)"/>
  <g id="sky"><use href="#town" x="-660"/><use href="#town" x="1320"/><use href="#town"/><use href="#town" x="660"/></g>
  <rect x="-660" y="338" width="1980" height="202" fill="#a6df68"/>
  <g id="harbor">
    <path d="M-650 248H1350V376H-650Z" fill="#64c9d9"/>
    <path d="M-520 293h1650M-540 334h1660" stroke="#d2fbec" stroke-dasharray="58 42 23 126" stroke-width="5"/>
    <g id="boat" stroke="#234670" stroke-width="4" stroke-linejoin="round"><path d="M0 0V-118L-61-14H-1" fill="#fff4d8"/><path d="M7-101L63-14H7Z" fill="#fd8668"/><path d="M-76-4H76L49 23H-38Z" fill="#3167bf"/></g>
    <path d="M-550 362H1220" stroke-width="76" stroke-dasharray="13 86" stroke="#8e6449"/><path d="M-550 334H1220" stroke="#c08a4e" stroke-width="13"/>
  </g>
  <g id="row"><use href="#block" x="-990"/><use href="#block" x="1980"/><use href="#block"/><use href="#block" x="990"/></g>
  <path d="M-660 380H1320V504H-660Z" fill="#ffdba0"/>
  <path d="M-660 386H1320M-660 497H1320" stroke="#fff0c8" stroke-width="9"/>
  <g id="verge"><use href="#border" x="-660"/><use href="#border" x="-330"/><use href="#border" x="990"/><use href="#border" x="1320"/><use href="#border"/><use href="#border" x="330"/><use href="#border" x="660"/></g>
  <g id="sunset" pointer-events="none"><rect x="-660" width="1980" height="540" fill="#ff9072" opacity=".29"/><circle cx="504" cy="121" r="46" fill="#fff4b9"/></g>
  <g id="find"></g>
  <ellipse id="shade" cx="219" cy="462" rx="113" ry="16" fill="#ae7049" opacity=".38"/>
  <g fill="#ffb144" stroke="#472939" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round">
    <path id="lead" d="M-660 260Q-90 186 -5 269Q90 395 242 361" fill="none" stroke="#254dce" stroke-width="10"/>
    <g id="actor"></g>
    <g id="trackFx" stroke="none"></g>
    <g id="scent" opacity="0" stroke="#fff7cf" stroke-width="5" fill="none"><path d="M-14 0q-12-8 0-19t0-21M6-6q-12-10 0-23t0-21"/></g>
    <g id="marker"><circle r="22" fill="#fffef7" stroke-width="3"/><path d="M0-11v12m0 9v-1" stroke="#d54635" stroke-width="6"/></g>
    <g id="motes" stroke="none"></g>
    <g id="dust"></g>
  </g></svg>`;
  const props={
    food:`<ellipse rx="48" ry="9" fill="#be895e"/><g transform="rotate(-17)" stroke="#773628" stroke-width="5" stroke-linejoin="round"><path d="M-42-26Q-41-51 2-48Q48-44 42-18Q38 6-6-3Q-44-3-42-26Z" fill="#ffbc5c"/><path d="M-42-30Q-3-43 43-19" stroke="#993a2c" stroke-width="21"/><path d="M-42-30Q-3-43 43-19" stroke="#f2674e" stroke-width="13"/><path d="M-34-32l9 5 16-5 12 8 14-3 10 6" fill="none" stroke="#ffe048"/></g>`,
    puddle:'<ellipse cy="-5" rx="72" ry="16" fill="#5cb8ed" stroke="#3286b8" stroke-width="4"/><path d="M-45-9h37M8-3h24" stroke="white" stroke-width="6" stroke-linecap="round"/>',
    bloom:'<path d="M0 0v-56m0 34-21-11M1-17l23-20" stroke="#38854a" stroke-linecap="round" stroke-width="8"/><use href="#daisy" transform="translate(0 -60)scale(1.1)"/><use href="#daisy" transform="translate(31 -39)scale(.62)"/>'
  };
  const names={food:['Food on the ground!','길에 음식이 떨어졌어요!'],puddle:['A muddy puddle!','흙탕물이 있어요!'],bloom:['Wildflowers!','들꽃을 발견했어요!']};
  const verbs={food:['Leave it!','먹지 마!'],puddle:['Jump over','뛰어넘기'],bloom:['Sniff','냄새 맡기']};
  let state,raf,last=0,rig,clock=0;
  const {smooth,arc,clamp,translate:at}=PuppyRig;
  const transform=(id,t)=>$('#'+id).setAttribute('transform',t);
  function init(){
    stop();
    $('#park').insertAdjacentHTML('beforeend',art);
    $('#park').classList.add('walking');
    state={phase:'ready',index:0,time:0,travel:0,points:0,ate:0,avoided:0,paused:false,
      route:Math.random()<.5?['bloom','food','puddle','bloom','puddle','food']:['puddle','food','bloom','puddle','food','bloom']};
    rig=PuppyRig.create($('#actor'));clock=0;
    $('#trackFx').innerHTML=Array.from({length:10},(_,i)=>'<ellipse fill="'+(i%2?'#fff4ce':'#dc9155')+'" rx="6" ry="4"/>').join('');
    $('#motes').innerHTML=Array.from({length:7},(_,i)=>'<path fill="'+['#a1ce58','#ffb752','#fff3c6'][i%3]+'" d="M-11 0Q0-13 12 0Q0 8-11 0"/>').join('');
    draw();
    last=performance.now();raf=requestAnimationFrame(frame);
  }
  function stop(){
    cancelAnimationFrame(raf);
    $('#street')?.remove();
    $('#park').classList.remove('walking');state=null;
  }
  const running=()=>state&&!['ready','end'].includes(state.phase);
  const kind=()=>state.route[state.index];
  function info(){
    const s=state, key=kind();
    if(s.paused)return [tr('Walk paused','산책을 쉬고 있어요'),tr('Resume','계속 걷기')];
    if(s.phase==='ready')return [tr('A stroll through town','동네 한 바퀴'),tr('Start walk','산책 시작')];
    if(s.phase==='end')return [tr('Back home!','집에 도착했어요!'),tr('Walk again','다시 산책하기')];
    if(s.phase==='approach')return [tr('Exploring together','함께 걷는 중'),tr('Watch the path…','길을 살펴보세요')];
    if(s.phase==='choice')return [tr(...names[key]),tr(...verbs[key])];
    return [s.outcome,tr('Moving on…','다시 출발해요')];
  }
  function phase(value){
    state.phase=value;state.time=0;
    if(value==='approach')$('#find').innerHTML=props[kind()];
    if(value==='result')state.reach=state.wait||0;
    if(value==='choice')state.wait=0;
    life.trailUpdate();say(info()[0]);
  }
  function start(){
    if(state.phase==='end')init();
    last=performance.now();phase('approach');timeout();
  }
  function pause(){
    if(!running())return;
    state.paused=!state.paused;last=performance.now();
    cancelAnimationFrame(raf);
    if(!state.paused)raf=requestAnimationFrame(frame);
    life.trailUpdate();say(info()[0]);timeout();
  }
  function decide(ok=true){
    const s=state;
    if(s?.phase!=='choice'||s.paused)return;
    const k=kind(), delta={energy:-3,clean:-2};
    s.ok=ok;
    if(ok){
      s.points+=10;delta.bond=4;
      if(k==='food')s.avoided++;
      s.outcome=k==='food'?tr('Left it! +10','잘 참았어! +10'):k==='bloom'?tr('Smells lovely! +10','향긋해! +10'):tr('Clean jump! +10','폴짝! +10');
      Motion.pop('♥',50,47);
    }else if(k==='food'){
      s.ate++;s.points-=15;delta.health=-20;delta.energy-=8;
      s.outcome=tr('Ate scraps! −15 pts','주워 먹었어요! −15점');
    }else if(k==='puddle'){
      delta.clean-=22;
      s.outcome=tr('Muddy paws!','발에 진흙이 묻었어요!');
    }else s.outcome=tr('Passed the flowers','꽃을 지나쳤어요');
    if(k==='food'&&!ok)Foley.effect('bite');
    if(k==='bloom'&&ok)Foley.effect('sniff');
    if(k==='puddle')Foley.effect(ok?'jump':'splash');
    life.change(delta);
    phase('result');draw();
  }
  function frame(now){
    if(!state||state.paused)return;
    const dt=Math.min(100,Math.max(0,now-last));last=now;
    clock+=dt;
    if(running())advance(dt);else draw();
    if(state&&!state.paused)raf=requestAnimationFrame(frame);
  }
  const CHOICE=4200;
  function advance(dt){
    const s=state;
    s.time+=dt;
    const speed=s.phase==='approach'?.214:s.phase==='choice'?.026:
      s.phase==='result'&&s.time>830?.25*smooth((s.time-830)/350):0;
    const before=Math.floor(s.travel/63);
    s.travel+=dt*speed;
    if(Math.floor(s.travel/63)>before)Foley.effect('step');
    if(s.phase==='approach'&&s.time>=1750){
      phase('choice');
    }else if(s.phase==='choice'){
      if(s.time>=CHOICE)decide(false);
      else $('#countdown').style.transform='scaleX('+(1-s.time/CHOICE)+')';
    }else if(s.phase==='result'&&s.time>=2250){
      $('#find').replaceChildren();
      s.index++;
      phase(s.index===s.route.length?'end':'approach');
      if(!running())timeout();
    }
    draw();
  }
  function draw(){
    const s=state,t=s.time,k=kind(),time=clock/1000;
    const choice=s.phase==='choice', result=s.phase==='result',approach=s.phase==='approach';
    const gentle=Motion.reduced.matches;
    const travel=gentle?0:s.travel;
    const wait=choice?t/CHOICE:0;
    if(choice)s.wait=wait;
    const arrive=smooth(t/740), harbor=+(s.index===2||s.index===3);
    const tide=s.index===2?arrive:s.index===4?1-arrive:harbor;
    $('#harbor').style.opacity=tide;
    $('#row').style.opacity=1-tide;
    $('#sunset').style.opacity=s.index===4?arrive:s.index>4?1:0;
    transform('sky',at(-(travel*.19)%660,0));
    transform('row',at(-(travel*.69)%990,0));
    transform('verge',at(-travel%330,0));
    transform('boat',at(535-(travel*.24)%400,293+Math.sin(time*2.7)*4)+'rotate('+Math.sin(time*2.1)*4+')');
    const soak=result&&!s.ok&&k==='puddle', eat=result&&!s.ok&&k==='food';
    const hop=result&&s.ok&&k==='puddle';
    const sniff=result&&s.ok&&k==='bloom';
    const obey=result&&s.ok&&k==='food';
    const leap=hop?arc((t-1000)/880):0;
    const stopTime=result?1-smooth(t/460):0;
    const notice=Math.sin(Math.PI*clamp(t/520));
    const dip=sniff||eat?arc(t/1060):0;
    const pace=approach||choice?1:result?Math.max(stopTime,smooth((t-800)/290)):0;
    const windup=hop?arc((t-720)/300)*19+arc((t-1870)/235)*15:0;
    const push=approach?Math.sin(t/1750*Math.PI)*25:0;
    const head=choice?8+15*wait+notice*9:result?dip*54+(sniff?4*Math.sin(t*.032)*dip:0)-
      (obey?27*arc(t/850):0)-leap*13+(eat&&t>790?13:0):0;
    const advance=choice?wait*19:result?(s.reach*19*stopTime+38*dip+49*leap-29*arc(t/1060)*Number(obey)):push;
    const x=214+advance*(gentle?.35:1);
    const grounded=s.phase==='end'?Math.sin(time*2.6)*4:0;
    rig.pose({x,y:460,pace,leap,distance:s.travel,time,nod:head+grounded,crouch:windup+dip*10,
      sad:eat&&t>420,excited:s.phase==='end'||obey?1:0});
    const lift=leap*(gentle?24:92);
    $('#lead').setAttribute('d',`M-660 260Q-90 186 -5 269Q100 ${399-lift*1.3-advance*.6+Math.sin(time*7)*6} ${x+35} ${354-lift+windup+8*dip}`);
    transform('shade',at(x,463)+`scale(${1-.24*leap} 1)`+at(-219,-462));
    $('#shade').style.opacity=.35-leap*.17;
    const first=546-(choice?wait:(s.reach||0))*108;
    let px=approach?546+(1750-t)*.214:first;
    if(result)px+=(426-px)*smooth(t/550)-Math.max(0,t-960)*.277;
    const bite=eat?smooth(t/510):0;
    if(gentle)px=465;
    transform('find',at(px-25*bite,456-28*bite)+' scale('+(1-bite*.58)+')');
    $('#find').style.opacity=eat?1-smooth((t-370)/180):gentle&&approach?0:1;
    $('#marker').style.opacity=choice&&k==='food'?1:0;
    transform('marker',at(px,354+(gentle?0:7*Math.sin(time*9))));
    $('#scent').style.opacity=sniff||choice&&k==='bloom'?.78:0;
    transform('scent',at(px,358-18*((time*1.5)%1)));
    const fx=$('#trackFx'),splash=soak&&t>1230&&t<2060;
    fx.style.visibility=!gentle&&(splash||pace>.6||windup>4)?'visible':'hidden';
    for(let i=0;i<fx.children.length&&!gentle;i++){
      const particle=fx.children[i];
      const a=splash?clamp((t-1230-i*18)/620):((time*2.45+i/10)%1);
      particle.style.opacity=(1-a)*.85;
      particle.setAttribute('fill',splash?(i%2?'#459cef':'#d1fcff'):'#fff5d3');
      const dx=splash?(i%2?1:-1)*(34+a*(35+i*6)):-68-a*85;
      const z=arc(a)*(splash?69+(i%4)*17:12+3*(i%4));
      particle.setAttribute('transform',at(x+dx,455-z)+' scale('+(splash?1.4:1-a*.5)+')');
    }
    const motes=$('#motes');
    motes.style.display=gentle?'none':'';
    if(!gentle)for(let i=0;i<motes.children.length;i++){
      const u=(time*.085+i*.173)%1;
      const lx=802-((u*265+i*141+travel*.32)%957);
      motes.children[i].setAttribute('transform',at(lx,u*518+16*Math.sin(i+u*31))+`rotate(${u*650+i*32})scale(${.5+i*.076} ${Math.sin(u*35)})`);
    }
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&running()&&!state.paused)pause()});
  return {init,stop,start,pause,decide,info,running,kind,duration:CHOICE,get state(){return state}};
})();
