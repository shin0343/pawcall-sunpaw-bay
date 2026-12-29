// A single title screen for the adventure, the harbor and the arcade.
// The harbor supplies the scene and poses. Only the selected mode receives input.
function makeMainMenu({bay,story,outing,pack,world,camera,draw,enterCity,toggleLanguage,openClub}){
  const root=$('#mainMenu'),choices=[...root.querySelectorAll('#modeList button')];
  const language=$('#menuLang'),keys=$('#menuKeys'),fallback=!story;
  let selected=fallback?2:0,arcade=null,sessionBest=null,previewTime=0,changedAt=0,portrait=false;
  const title=()=>tr('Main menu','메인 메뉴');
  const active=()=>!root.hidden;
  const inArcade=()=>arcade&&!arcade.hidden;
  function select(i,focus=false){
    if(choices[i].disabled)return;
    if(selected!==i)changedAt=previewTime;
    selected=i;
    choices.forEach((b,j)=>b.toggleAttribute('data-selected',i===j));
    if(focus)choices[i].focus({preventScroll:true});
  }
  function best(){
    const day=RushRules.dayKey(new Date());
    if(sessionBest?.day===day)return sessionBest.score;
    try{return RushRules.read(day,localStorage.getItem('pawcall.rush.daily.v1')).ranks[0]?.score}catch{}
  }
  function labels(){
    root.setAttribute('aria-label',title());
    $('#modeList').setAttribute('aria-label',tr('Game modes','게임 모드'));
    language.querySelector('span').textContent=ko?'English':'한국어';
    keys.querySelector('span').textContent=tr('Choose','이동');
    keys.lastElementChild.textContent=tr('Play','선택');
    const option=(i,name,detail)=>{
      choices[i].querySelector('strong').textContent=name;
      choices[i].querySelector('small').textContent=detail;
    };
    const score=best(),save=story?.state();
    const unavailable=tr('Requires WebGL','WebGL 필요');
    const progress=!save?unavailable:save.checkpoint===save.total?tr('Journey complete · Play again','여정 완료 · 다시 걷기'):
      save.checkpoint?tr('Continue · Mission ','이어하기 · 미션 ')+(save.checkpoint+1)+' / '+save.total:
      tr('The Way Home · 19 missions','집으로 가는 발자국 · 미션 19개');
    option(0,tr('Story mode','스토리 모드'),progress);
    const stamps=outing?.count()||0;
    option(1,tr('Free walk','자유 산책'),fallback?unavailable:stamps?tr('Friend stamps · ','친구 도장 · ')+stamps+' / 3':tr('Explore & play 3 games','해솔항 탐험 · 친구 놀이 3종'));
    option(2,tr('Pack Rush','팩 러시'),Number.isInteger(score)?
      tr('45s · Best today ','45초 · 오늘 최고 ')+score+tr(' pts','점'):tr('45s match · 20s memory','45초 순위전 · 20초 기억 놀이'));
    if(arcade)arcade.title=tr('Pack Rush','팩 러시');
    if(fallback){
      $('#noGL p').textContent=tr('3D is unavailable. Try Pack Rush or visit the training club.','3D를 사용할 수 없어요. 팩 러시를 플레이하거나 훈련소에 들러 보세요.');
      $('#noGL button').textContent=tr('Training club','훈련소');
    }
  }
  // Reuse one canvas and the original rigged dogs. No walk timers run in the menu.
  function layout(){
    if(fallback)return;
    const w=bay.clientWidth,h=bay.clientHeight;
    if(!w||!h)return;
    portrait=matchMedia('(max-aspect-ratio:11/10)').matches;
    const height=portrait?Math.max(w/h>.68?5.52:5.05,2.46/(w/h)):Math.max(3.48,5.89/(w/h));
    const x=portrait?.5:.707,y=portrait?.345:.51;
    camera.position.set(0,1.75,12.09);
    camera.lookAt(0,1.08,8.4);
    camera.fov=360/Math.PI*Math.atan(height/(2*3.69));
    camera.setViewOffset(w,h,w*(.5-x),h*(.5-y),w,h);
    pack.forEach(({dog},i)=>{
      dog.root.visible=i===0||(i!==2&&w/h>.68);
      dog.root.position.set([0,-2.18,0,2][i],0,[8.4,5,2,4.8][i]);
    });
  }
  function render(dt){
    const gentle=Motion.reduced.matches;
    if(!gentle)previewTime+=dt;
    const time=previewTime;
    world.daylight(.22);
    world.update(time,gentle?0:dt,pack);
    for(const {dog,i} of pack){
      if(!dog.root.visible)continue;
      const offset=[0,1.9,0,3.75][i],age=(time-changedAt+6.6-offset)%6.6;
      const trick=i===0?['wave','sniff','greet'][selected]:i===1?'greet':'wave';
      dog.root.rotation.y=(!i&&portrait?-.09:[-.22,.35,0,-.51][i])+.054*Math.sin(time*1.9+i);
      dog.animate(time+.8*i,dt,0,0,gentle?'':trick,age);
    }
    draw(true);
  }
  function show(focus=false){
    bay.inert=true;
    root.hidden=false;
    previewTime=changedAt=0;
    labels();select(selected,focus);
    layout();
    if(!fallback)render(0);
  }
  function hide(){
    root.hidden=true;
    if(!fallback)camera.clearViewOffset();
  }
  // In the release the two modes share the packaged renderer, harbor and meshes.
  // In a source checkout event.html is a local sibling, also usable via file URLs.
  function openArcade(){
    if(!arcade){
      arcade=document.createElement('iframe');
      arcade.id='packRush';
      arcade.name='pawcall-rush-'+(ko?'ko':'en');
      arcade.title=tr('Pack Rush','팩 러시');
      const packed=JSON.parse($('#packedRush').textContent);
      if(packed){
        arcade.srcdoc=packed.replace(/<!--shared:([\w.-]+)-->/g,(_,id)=>
          '<script data-shared>'+document.getElementById(id).textContent+'</scr'+'ipt>');
      }else arcade.src='event.html';
      arcade.onload=()=>{if(inArcade())arcade.focus()};
      document.body.append(arcade);
    }else{
      arcade.hidden=false;
      arcade.contentWindow.postMessage({type:'pawcall:resume',ko},'*');
    }
    arcade.focus();
  }
  window.addEventListener('message',e=>{
    if(!inArcade()||e.source!==arcade.contentWindow||e.data?.type!=='pawcall:menu')return;
    arcade.hidden=true;
    if(typeof e.data.ko==='boolean'&&ko!==e.data.ko)toggleLanguage();
    const {day,score}=e.data;
    if(Number.isInteger(score)&&score>=0&&score<=RushRules.peak)sessionBest={day,score};
    show(true);
  });
  choices.forEach((b,i)=>{
    b.disabled=fallback&&i!==2;
    b.onpointerenter=()=>select(i);
    b.onfocus=()=>select(i);
    b.onclick=()=>{
      select(i);hide();
      if(i===2)openArcade();
      else{bay.inert=false;enterCity(i===0)}
    };
  });
  language.onclick=()=>{toggleLanguage();labels()};
  root.classList.toggle('fallback',fallback);
  $('#noGL').hidden=!fallback;
  $('#noGL button').onclick=()=>{hide();bay.inert=false;openClub()};
  document.addEventListener('keydown',e=>{
    if(!active()||e.ctrlKey||e.altKey||e.metaKey)return;
    const move={ArrowUp:-1,ArrowDown:1,ArrowLeft:-1,ArrowRight:1};
    if(move[e.code]){
      e.preventDefault();select((selected+move[e.code]+3)%3,true);
    }else if(/^Digit[123]$/.test(e.code)){
      e.preventDefault();if(!e.repeat)choices[+e.code.slice(-1)-1].click();
    }else if((e.code==='Enter'||e.code==='Space')&&e.target!==language&&e.target!==$('#noGL button')){
      e.preventDefault();if(!e.repeat)choices[selected].click();
    }
  });
  return {show,layout,render,active,inArcade};
}
