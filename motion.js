// All pivots use the puppy drawing's 600 × 550 coordinate system.
const Motion = (() => {
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const root=document.documentElement;
  const key='pawcall.animation.v3.'+(root.dataset.edition||'auto');
  let preference;
  try{preference=localStorage.getItem(key)}catch{}
  const reduced={get matches(){
    if(preference)return preference==='gentle';
    return !root.dataset.edition&&media.matches;
  }};
  function label(){
    const less=reduced.matches;
    root.dataset.motion=less?'gentle':'full';
    const btn=$('#motionSwitch');
    btn.textContent=less?tr('▶ Full animation','▶ 전체 애니메이션'):tr('Ⅱ  Less motion','Ⅱ  동작 줄이기');
    btn.title=less?tr('Gentle mode is active','부드러운 모드 사용 중'):tr('Full animation is active','전체 애니메이션 사용 중');
  }
  function update(){
    stop();follow();label();
    document.querySelectorAll('#park .orb').forEach(el=>el.getAnimations().forEach(a=>a.cancel()));
    window.life?.motionChanged();
  }
  $('#motionSwitch').onclick=e=>{
    e.stopPropagation();preference=reduced.matches?'full':'gentle';
    try{localStorage.setItem(key,preference)}catch{}
    update();timeout();
  };
  media.addEventListener('change',()=>{if(!preference)update()});
  label();
  const park = $('#park');
  const origins = {
    dog:'300px 477px', head:'300px 340px', paw:'355px 395px',
    leftPaw:'241px 395px', earL:'192px 192px', earR:'408px 192px',
    ball:'83px 473px', shadow:'300px 477px', neck:'300px 344px'
  };
  function pose(id, frames, duration) {
    const k=reduced.matches?.29:1;
    const el=$('#'+id);
    el.style.transformOrigin=origins[id];
    const sequence=frames.map(([offset, x, y, r=0, sx=1, sy=1])=>({
      offset, transform:'translate('+(x*k)+'px,'+(y*k)+'px) rotate('+(r*k)+'deg) scale('+(1+(sx-1)*k)+','+(1+(sy-1)*k)+')',
      easing:id==='ball'||(id==='dog'&&frames.length>14&&offset>=.26&&offset<.75)?'linear':'ease-in-out'
    }));
    anims.push(el.animate(sequence,{duration}));
  }
  const start=[0,0,0], end=[1,0,0];
  function stop(){
    anims.forEach(a=>a.cancel());anims=[];
    clearTimeout(act.timer);park.dataset.state='';
  }
  function smile(ms, mood='happy'){
    clearTimeout(act.timer);
    park.dataset.state=mood;
    act.timer=setTimeout(()=>park.dataset.state='',ms);
  }
  function flick(side=1){
    const id=side<0?'earL':'earR';
    pose(id,[start,[.24,0,0,side*14],[.54,0,0,-side*6],[.78,0,0,side*3],end],440);
  }
  function jump(height=78,dx=0){
    const duration=height>50?885:600;
    const frames=[start,[.17,0,0,-2,1.06,.89]];
    // Sample the airborne phase at a constant horizontal rate.
    for(let i=0;i<=12;i++){
      const k=i/12;
      frames.push([.26+.49*k,dx*Math.sin(k*Math.PI),-4*height*k*(1-k),5*k-3,.98,1.025]);
    }
    frames.push([.82,0,0,1,1.06,.89],[.93,0,0,0,.99,1.02],end);
    pose('dog',frames,duration);
    pose('shadow',[start,[.5,dx,0,0,.66,.65],end],duration);
    for(const sign of [-1,1]){
      pose(sign<0?'leftPaw':'paw',[start,[.23,0,0,sign*6],[.53,0,-12,-sign*32],[.72,0,0,sign*6],end],duration);
      pose(sign<0?'earL':'earR',[start,[.3,0,0,sign*20],[.65,0,0,-sign*8],[.84,0,0,sign*16],end],duration);
    }
  }
  function fetch(x=83,y=473){
    const side=x>300?-1:1, dx=side*103;
    const frames=[];
    for(let i=0;i<=18;i++){
      const t=i/18;
      frames.push([t*.48, x-83+(300+dx-x)*t,y-473+(323-y)*t-Math.min(570,2*y)*t*(1-t),side*t*360]);
    }
    // Hold the ball at the moving muzzle, then drop it back onto the lawn.
    frames.push([.57,215+dx,-134,side*360],[.76,217,-155,side*360],
      [.84,160,-100,side*296],[.91,100,0,side*160],[.95,64,-21,side*100],end);
    pose('ball',frames,1560);
    pose('dog',[start,[.18,0,0,-3*side,1.04,.94],[.36,dx*.54,-25,4*side],
      [.48,dx,0,1*side],[.57,dx,0,0,1.02,.96],[.68,dx*.45,-15,-4*side],[.76,0,0],end],1560);
    pose('shadow',[start,[.48,dx,0,0,.86,1],[.76,0,0],end],1560);
    pose('head',[start,[.18,0,-8,-8*side],[.48,0,7,0],[.76,0,0],[.9,-12,12,-8],end],1560);
    pose('paw',[start,[.32,0,-10,-35],[.48,0,0],[.68,0,-7,19],end],1560);
  }
  function trick(action,x,y){
    stop();smile(1050,'love');
    if(action===0)jump();
    else if(action===1)fetch(x,y);
    else {
      pose('dog',[start,[.35,-8,0,-3],[.8,-8,0,-3],end],1150);
      pose('paw',[start,[.21,0,-4,-120],[.34,0,-4,-155],[.49,0,-4,-103],
        [.64,0,-4,-148],[.79,0,-4,-102],end],1150);
      pose('head',[start,[.39,0,-4,12],[.8,0,-4,8],end],1150);
      flick(1);
    }
  }
  function follow(x=0,y=0,tilt=0){
    if(reduced.matches){x*=.45;y*=.45;tilt*=.4}
    $('#look').style.transform='translate('+x*9+'px,'+y*6+'px)';
    $('#neck').style.transform='translate('+x*12+'px,'+y*7+'px) rotate('+(tilt+x*4)+'deg)';
  }
  function pop(symbol,x,y){
    if(reduced.matches)return;
    const mark=document.createElement('i');
    mark.textContent=symbol;
    mark.style.left=x+'%';mark.style.top=y+'%';
    $('#effects').append(mark);
    mark.animate([{opacity:0,transform:'scale(.4)'},{opacity:1,offset:.24},
      {opacity:0,transform:'translate('+Math.round(Math.random()*42-21)+'px,-70px) rotate(12deg) scale(1.25)'}],
      {duration:970,easing:'ease-out'}).onfinish=()=>mark.remove();
  }
  return {stop,smile,flick,jump,trick,follow,pop,reduced,label,pose};
})();

// Tiny local Foley effects. Audio starts only after the visitor opts in.
const Foley=(()=>{
  let audio,enabled=false;
  function label(){
    $('#sound').setAttribute('aria-pressed',String(enabled));
    $('#sound').setAttribute('aria-label',tr('Sound effects','효과음'));
    $('#sound').title=tr('Sound effects','효과음');
    $('#mute').style.display=enabled?'none':'';
    $('#waves').style.display=enabled?'':'none';
  }
  function effect(kind){
    if(!enabled||audio?.state!=='running')return;
    const t=audio.currentTime;
    function pulse(delay,start,end,seconds,volume,noise=false){
      const a=t+delay, gain=audio.createGain();
      let source;
      if(noise){
        source=audio.createBufferSource();
        const buffer=audio.createBuffer(1,Math.ceil(audio.sampleRate*seconds),audio.sampleRate);
        const data=buffer.getChannelData(0);
        for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
        source.buffer=buffer;
        const filter=audio.createBiquadFilter();filter.type='bandpass';
        filter.frequency.setValueAtTime(start,a);
        filter.frequency.exponentialRampToValueAtTime(end,a+seconds);
        source.connect(filter);filter.connect(gain);
      }else{
        source=audio.createOscillator();
        source.frequency.setValueAtTime(start,a);
        source.frequency.exponentialRampToValueAtTime(end,a+seconds);
        source.connect(gain);
      }
      gain.gain.setValueAtTime(.0001,a);
      gain.gain.exponentialRampToValueAtTime(volume,a+.012);
      gain.gain.exponentialRampToValueAtTime(.0001,a+seconds);
      gain.connect(audio.destination);
      source.start(a);source.stop(a+seconds);
    }
    if(kind==='pop')pulse(0,440+100*Math.random(),1550,.125,.095);
    if(kind==='jump')pulse(.67,160,52,.19,.15);
    if(kind==='ball'){pulse(0,560,1540,.26,.18,true);pulse(1.4,205,60,.12,.12)}
    if(kind==='brush')pulse(0,2600,600,.26,.13,true);
    if(kind==='tick')pulse(0,1670,998,.052,.11,true);
    if(kind==='accent')pulse(0,890,224,.071,.16,true);
    if(kind==='snap')pulse(0,2900,1440,.067,.15,true);
    if(kind==='tug')pulse(0,312,125,.2,.063);
    if(kind==='bite')for(const d of [.33,.6,.9])pulse(d,3200,380,.125,.21,true);
    if(kind==='bell'){
      for(const [frequency,duration,level] of [[422,2.4,.11],[883,1.73,.04],[1325,.97,.024],[2322,.49,.015]])
        pulse(0,frequency,frequency*.993,duration,level);
    }
    if(kind==='sniff')for(const d of [0,.17])pulse(d,780,1550,.15,.11,true);
    if(kind==='splash')pulse(.98,4800,420,.35,.26,true);
    if(kind==='step')pulse(0,240,110,.08,.095,true);
  }
  $('#sound').onclick=async()=>{
    try{
      if(!audio)audio=new AudioContext();
      if(!enabled){await audio.resume();enabled=true;effect('pop')}
      else{enabled=false;await audio.suspend()}
      label();timeout();
    }catch{say(tr('Sound is unavailable.','효과음을 재생할 수 없어요.'))}
  };
  return {label,effect};
})();
