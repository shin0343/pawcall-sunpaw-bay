// A single companion follows the player between lessons, games, walks and care.
window.life = (() => {
  const park=$('#park'), pup=$('#puppy'), day=$('#day');
  const STORE='pawcall.care.v1';
  const fresh=()=>({bond:20,energy:82,clean:92,health:100});
  const values={bond:['Bond','친밀도','#eb6483'],energy:['Energy','기운','#f1a51e'],
    clean:['Coat','청결','#419cdf'],health:['Health','건강','#32ac80']};
  const places=[['Train','훈련'],['Play','놀이터'],['Walk','산책'],['Care','돌봄']];
  const toys=[['Pet Pip','쓰다듬기'],['Toss a ball','공 던지기'],['Tug of war','줄다리기'],['Bubbles','비눗방울']];
  const care=[['Meal','밥 주기'],['Brush','빗질하기'],['Nap','낮잠 자기'],['Clinic','동물병원']];
  const icons=[
    '<path d="M13 2l3 7 8 1-6 6 1 8-6-4-7 4 1-8-6-6 8-1Z" fill="#ffb331"/>',
    '<circle cx="13" cy="13" r="11" fill="#fa7652"/><path d="M4 7Q15 8 18 23M6 20Q10 12 23 9" stroke="#fff7cf" fill="none"/>',
    '<path d="M4 4Q8 0 12 4L10 13L22 15Q26 17 23 22H3Z" fill="#76dbad"/><path d="M3 18h20M11 9l-4-1M12 13l-5-1"/>',
    '<rect x="2" y="5" width="22" height="18" rx="5" fill="#fff"/><path d="M10 5V2h6v3M13 10v8m-4-4h8" stroke="#e04f65" stroke-width="3"/>',
    '<path d="M13 23C-14 6 8-4 13 8C19-4 39 6 13 23Z" fill="#ff7893"/>',
    '<path d="M4 17Q0 9 6 5T14 7L22 19Q24 24 16 23L6 13Q3 10 8 9" fill="#fc9061"/><path d="M9 16l6-6m-2 10 5-6"/>',
    '<circle cx="10" cy="15" r="9" fill="#9bdcf9"/><circle cx="19" cy="7" r="5" fill="#ffeaf9"/><path d="M5 14l3-3" stroke="white"/>',
    '<path fill="#ab6643" d="M4 13Q1 5 10 6Q15 0 18 8Q23 7 22 13"/><path fill="#ff8763" d="M2 12H24L20 22H6Z"/>',
    '<path d="M5 18l8-10 6 6-9 9Q4 25 5 18" fill="#feb862"/><rect x="8" y="3" width="16" height="12" rx="4" fill="#a3d9ff"/><path d="M10 15v3m4-3v3m4-3v3"/>',
    '<path d="M16 2C-2 0-3 26 14 24Q23 22 24 15Q11 19 16 2" fill="#ffcb4d"/>'
  ];
  const icon=i=>'<svg viewBox="0 0 26 26" aria-hidden="true" stroke="#172f51" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">'+icons[i]+'</svg>';
  let page=0,tool=0,stats=fresh(),saved=false,gesture=null,nap=0,progress=0,lockUntil=0;
  let toast,drift,priorSpeech='',lastPet=0;
  const clamp=(n,min=0,max=100)=>Math.max(min,Math.min(max,n));
  const crowd=location.hash==='#crowd';
  if(crowd)return;
  function restore(){
    try{
      const data=JSON.parse(localStorage.getItem(STORE));
      if(!data||!Object.keys(stats).every(k=>Number.isInteger(data[k])&&data[k]>=0&&data[k]<=100))return;
      for(const k in stats)stats[k]=data[k];
      saved=true;$('#save').checked=true;timeout();
    } catch {}
  }
  function save(){
    if(checked())localStorage.setItem(STORE,JSON.stringify(stats));
    else localStorage.removeItem(STORE);
    saved=checked();
  }
  function change(delta){
    for(const k in delta)stats[k]=clamp(stats[k]+delta[k]);
    if(checked()){
      try{save()}catch{say(tr('Could not save.','저장할 수 없어요.'))}
    }
    meters();
  }
  function mood(){
    park.dataset.mood=stats.health<100?'sick':stats.energy<18?'tired':'well';
  }
  function meters(){
    mood();
    if(!$('#vitals'))return;
    for(const k in stats){
      $('#n-'+k).textContent=stats[k];
      $('#m-'+k).style.width=stats[k]+'%';
    }
  }
  function notice(text,speech=text){
    if($('#report'))$('#report').textContent=text;
    say(speech);
  }
  function sync(){
    const training=page===0;
    Foley.label();Motion.label();mood();
    $('#places').innerHTML=places.map((label,i)=>'<button data-place="'+i+'" aria-pressed="'+(page===i)+'" '+(mode==='race'?'disabled':'')+'>'+icon(i)+tr(...label)+'</button>').join('');
    $('footer span').textContent=tr('Remember my signs and care here','이 기기에 내 손짓과 돌봄 기록 저장');
    $('#panel').hidden=!training;day.hidden=training;
    $('#inspect').hidden=$('#openScreen').hidden=!training;
    $('#locale').disabled=mode==='race'||mode==='end';
    if(!training)$('#thought').hidden=true;
    $('#park').setAttribute('aria-label',tr('Pet Pip with a finger or mouse','손가락이나 마우스로 핍을 쓰다듬어 보세요'));
    if(mode==='race')cancelContact();
  }
  function cancelContact(){
    gesture=null;Playground.release();
    Motion.follow();
    $('#ball').style.transform='';
    $('#rope')?.removeAttribute('transform');
    $('#brush')?.setAttribute('visibility','hidden');
  }
  function cleanup(){
    Playground.clear();cancelContact();clearTimeout(toast);clearInterval(nap);nap=0;
    clearTimeout(drift);Trail.stop();Motion.stop();
    for(const id of ['#rope','#bowl','#foam','#scrub','#brush'])$(id)?.remove();
    park.classList.remove('toy','sleep');
    $('#effects').replaceChildren();
    progress=0;lockUntil=0;
  }
  function go(n,resetting=false){
    if(!resetting&&(mode==='race'||ptr!==null))return;
    if(!page&&n)priorSpeech=$('#speech').textContent;
    cleanup();
    page=n;tool=0;
    if(!resetting&&mode==='end'&&page){mode='free';clearMatch();render()}
    if(n===2)Trail.init();
    sync();
    day.replaceChildren();
    if(page){
      layout();setupTool();
      if(n===2)trailUpdate();
    }else if(!resetting){
      render();clean();$('#thought').hidden=!recalled;
      say(priorSpeech||tr('Teach me a sign!','손짓을 가르쳐 줘!'));
    }
    if(!resetting)timeout();
  }
  function layout(){
    const choices=page===1?toys:care;
    const keys=page===1?[4,1,5,6]:[7,8,9,3];
    day.innerHTML='<div id="kicker"><span>'+tr(...places[page])+'</span></div><h1 id="activity"></h1><p id="guide"></p>'+
      (page===2?'<div id="route"></div><div class="track"><b id="countdown" style="background:#ea7044"></b></div>':'')+
      '<div class="choices" id="actions"></div><div id="report" role="status"></div><div id="vitals">'+
      Object.entries(values).map(([key,[en,kr,color]])=>'<div><div class="meter">'+tr(en,kr)+'<b id="n-'+key+'"></b></div><div class="track"><b id="m-'+key+'" style="background:'+color+'"></b></div></div>').join('')+'</div>';
    if(page!==2)$('#actions').innerHTML=choices.map((label,i)=>'<button data-tool="'+i+'" aria-pressed="'+(i===tool)+'">'+icon(keys[i])+tr(...label)+'</button>').join('')+'<button data-do class="primary"></button>';
    meters();
  }
  function trailUpdate(){
    const s=Trail.state, [title,action]=Trail.info(), key=Trail.kind(), choosing=s.phase==='choice';
    const active=Trail.running();
    $('#kicker').innerHTML='<span>'+tr('Walk','산책')+' · '+s.points+tr(' pts','점')+'</span>'+
      (active?'<button data-pause>'+ (s.paused?tr('Resume','계속 걷기'):tr('Pause','잠깐 쉬기'))+'</button>':'');
    $('#activity').textContent=title;
    $('#route').innerHTML=s.route.map((_,i)=>'<b class="'+(i<s.index?'done':i===s.index?'now':'')+'"></b>').join('');
    $('#countdown').style.transform='scaleX('+(choosing?1-s.time/Trail.duration:0)+')';
    $('#guide').textContent=s.paused?tr('Continue when you’re ready.','준비되면 다시 출발해요.'):
      choosing?key==='food'?tr('Tap before Pip eats it. Missing costs 20 health and 15 points.','먹기 전에 핍이나 아래 버튼을 눌러요. 놓치면 건강 20과 점수 15를 잃어요.'):
      key==='puddle'?tr('Tap to jump and keep those paws clean.','핍이나 버튼을 눌러 흙탕물을 뛰어넘어요.'):tr('Tap to stop for a good sniff.','핍이나 버튼을 눌러 꽃향기를 맡아 봐요.'):
      s.phase==='end'?tr('Safe stops: ','음식을 피한 횟수 ')+s.avoided+'/2 · '+tr('Scraps eaten: ','주워 먹은 횟수 ')+s.ate:
      s.phase==='result'&&!s.ok&&key==='food'?tr('Health −20. Visit the clinic in Care.','건강 −20. 돌봄에서 동물병원에 가요.'):
      tr('Six stops. Tap Pip or press Space when a prompt appears. Keep away from scraps!','길에서 여섯 번 멈춰요. 안내가 뜨면 핍을 누르거나 스페이스 키를 눌러요. 길에 떨어진 음식은 피하세요!');
    $('#actions').innerHTML='<button class="primary '+(choosing&&key==='food'?'danger':'')+'" data-do '+(active&&!choosing&&!s.paused?'disabled':'')+'>'+action+'</button>'+
      (s.phase==='end'?'<button data-home>'+icon(3)+tr('Care for Pip','핍 돌보기')+'</button>':'');
    $('#report').textContent=s.phase==='result'?s.outcome:
      stats.health<100?tr('Pip feels unwell. Visit Care → Clinic.','핍이 배가 아파요. 돌봄 → 동물병원으로 가요.'):
      s.phase==='end'?tr('Home safe. Time for a brush and a rest!','무사히 도착! 빗질하고 푹 쉬어요.'):
      tr('Good choices earn 10 points each.','잘 대처하면 한 번에 10점씩 얻어요.');
  }
  function setupTool(){
    if(page===2){say(tr('Let’s go outside!','같이 산책 갈까?'));return}
    const isToy=page===1;
    const [title,guide,btn,hello]=isToy?[
      [tr('A little closer','조금 더 가까이'),tr('Rub Pip’s head, cheeks or ears. Watch Pip lean into your hand.','머리와 볼, 귀를 살살 문질러 보세요. 핍이 손길을 따라 고개를 기울여요.'),tr('Pet Pip','한 번 쓰다듬기'),tr('Scratch behind my ears?','귀 뒤도 긁어 줄래?')],
      [tr('Go fetch!','공을 잡아라!'),tr('Drag the orange ball and let go. Pip will chase it and bring it back.','주황색 공을 끌었다 놓아 보세요. 핍이 공을 잡아 다시 가져와요.'),tr('Throw the ball','공 던지기'),tr('Throw it!','던져 줘!')],
      [tr('Tug of war','영차, 줄다리기'),tr('Grab the rope and pull left and right four times. Pip pulls back.','줄을 잡고 좌우로 네 번 당겨요. 핍도 반대쪽으로 힘을 줘요.'),tr('Pull once','한 번 당기기'),tr('Ready? Give it a tug!','준비됐어? 당겨 봐!')],
      [tr('Bubble chase','비눗방울 잡기'),tr('Tap the bubbles around Pip. Pop all six to finish.','핍 주위에 떠오른 비눗방울 여섯 개를 톡톡 터뜨려요.'),tr('New bubbles','비눗방울 다시 불기'),tr('Look at them float!','둥실둥실!')]
    ][tool]:[
      [tr('Dinner time','맛있는 밥 시간'),tr('Tap the bowl to feed Pip. A meal restores 25 energy.','밥그릇을 눌러 핍에게 밥을 주세요. 기운을 25만큼 회복해요.'),tr('Feed Pip','밥 주기'),tr('Smells delicious!','맛있는 냄새다!')],
      [tr('A shiny coat','보송보송 빗질'),tr('Stroke the fur with the brush. Each pass restores 10 cleanliness.','털을 따라 손가락이나 마우스를 움직여요. 한 번 빗으면 청결이 10만큼 올라요.'),tr('Brush once','한 번 빗기'),tr('Gently, please!','살살 빗어 줘!')],
      [tr('A quiet nap','포근한 낮잠'),tr('Pip rests for five seconds. Wake Pip early to keep the energy gained so far.','5초 동안 푹 쉬어요. 도중에 깨워도 그동안 회복한 기운은 남아요.'),tr('Tuck Pip in','재우기'),tr('Getting sleepy…','하암, 졸려…')],
      [tr('A visit to the vet','동물병원에 가요'),tr('After eating scraps, Pip can get a checkup here to restore health.','산책 중에 음식을 주워 먹었다면 여기서 진료받고 건강을 회복해요.'),tr('Get a checkup','진료받기'),tr('Hold my paw?','내 앞발 잡아 줄래?')]
    ][tool];
    $('#activity').textContent=title;$('#guide').textContent=guide;
    $('[data-do]').textContent=btn;say(hello);
    $('#report').textContent=stats.health<100?tr('Tummy ache. Care → Clinic','배가 아파요. 돌봄 → 동물병원'):
      stats.energy<12?tr('Low energy. Visit Care for a nap.','기운이 부족해요. 돌봄에서 낮잠을 자요.'):
      stats.clean<60?tr('Muddy fur. Try brushing Pip.','털이 지저분해요. 빗질을 해 주세요.'):
      tr('Pip is ready to play.','핍이 함께 놀고 싶어 해요.');
    if(isToy&&tool===1)Playground.launchField();
    if(isToy&&tool===2){rope();Playground.startRope()}
    if(isToy&&tool===3)bubbles();
    if(!isToy&&tool===0)bowl();
    if(!isToy&&tool===1)brush();
  }
  function prop(id,html){
    park.classList.add('toy');
    $('#'+id)?.remove();
    pup.insertAdjacentHTML('beforeend','<g id="'+id+'" stroke="#452838" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">'+html+'</g>');
  }
  function rope(){
    prop('rope','<path d="M300 310Q364 399 303 462" stroke-width="34" fill="none"/><path d="M300 310Q364 399 303 462" stroke-width="24" stroke="#f56948" fill="none"/><path d="M300 310Q364 399 303 462" stroke-width="23" stroke="#ffe7ae" stroke-dasharray="8 31" fill="none"/><circle cx="300" cy="465" r="45" fill="none" stroke-width="28"/><circle cx="300" cy="465" r="45" fill="none" stroke="#ff9750" stroke-width="18"/><circle cx="300" cy="465" r="45" fill="transparent" stroke="none"/>');
    $('#rope').style.transformOrigin='300px 312px';
  }
  function bubbles(){
    progress=0;
    prop('foam','<defs><radialGradient id="globe" cx=".38" cy=".32" r=".72"><stop stop-color="#fff" stop-opacity=".3"/><stop offset=".65" stop-color="#abecff" stop-opacity=".71"/><stop offset=".85" stop-color="#b9aeff"/><stop offset="1" stop-color="#ffc7e1"/></radialGradient></defs>'+
      [[70,192],[111,348],[505,423],[212,456],[522,228],[373,165]].map(([x,y],i)=>
      '<g transform="translate('+x+' '+y+')"><g class="orb" data-x="'+x+'" data-y="'+y+'"><circle r="40" fill="url(#globe)" stroke="#ffffff" stroke-width="4"/><path d="M-26-6Q-22-22-8-25" fill="none" stroke="white" stroke-width="9"/><circle r="5" cx="15" cy="21" stroke="none" fill="white"/></g></g>').join(''));
    Playground.floating();
    $('#report').textContent=tr('Popped ','터뜨린 방울 ')+'0 / 6';
  }
  function bowl(){
    prop('bowl','<g transform="translate(300 465)"><ellipse cy="39" rx="113" ry="19" fill="#427733" opacity=".38" stroke="none"/><path d="M-92-7Q-101 11-109 41H109Q105 10 92-7Z" fill="#ff7753"/><ellipse cy="-6" rx="92" ry="25" fill="#b84636"/><g fill="#bc773f" id="meal">'+Array.from({length:15},(_,i)=>'<circle cx="'+((i%5-2)*29+(i<5?6:0))+'" cy="'+(-27+Math.floor(i/5)*13+Math.sin(i*2)*4)+'" r="13"/>').join('')+'</g><path d="M-93-5Q-3 39 93-5L103 39H-103Z" fill="#ff7753"/><path d="M0 38Q-35 12 0 24Q35 12 0 38" fill="#fff8dc" stroke="none"/></g>');
  }
  function brush(){
    const count=Math.ceil((100-stats.clean)/10);
    prop('scrub',[[228,430],[375,424],[155,310],[350,182],[182,216],[409,347],[257,162],[285,454],[442,242],[137,172]].slice(0,count).map(([x,y])=>
      '<path transform="translate('+x+' '+y+')" d="M-24 0Q-32-24-7-17Q13-38 17-8Q38 14 9 16Q-14 34-24 0" fill="#87422a" opacity=".63" stroke="none"/>').join(''));
    prop('brush','<g transform="rotate(-35)"><rect x="-12" width="24" height="92" rx="10" fill="#ffb84c"/><rect x="-47" y="-24" width="94" height="55" rx="18" fill="#72c5ee"/><path d="M-30 34v12m15-12v12M0 34v12m15-12v12m15-12v12" /></g>');
    $('#brush').style.pointerEvents='none';$('#brush').setAttribute('visibility','hidden');
  }
  function point(e){
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(pup.getScreenCTM().inverse());
    return [clamp(p.x,38,562),clamp(p.y,80,494)];
  }
  function burst(x,y,char='♥'){
    const p=new DOMPoint(x,y).matrixTransform(pup.getScreenCTM()),r=park.getBoundingClientRect();
    Motion.pop(char,(p.x-r.x)*100/r.width,(p.y-r.y)*100/r.height);
  }
  function pet(x=203,y=190){
    const side=x<300?-1:1;
    Foley.effect('brush');
    Motion.stop();Motion.smile(1050);Motion.flick(side);Playground.snuggle(side);
    Motion.follow(side*.6,-.4,side*9);
    clearTimeout(drift);drift=setTimeout(()=>Motion.follow(),850);
    burst(x,y);change({bond:2});
    const ear=y<210&&(x<218||x>382);
    notice(tr('Bond ','친밀도 ')+stats.bond+' / 100',ear?tr('Right behind the ear!','귀 뒤가 시원해!'):y>345?tr('More belly rubs!','배도 더 쓰다듬어 줘!'):tr('That feels so good!','기분 좋아!'));
  }
  function ready(cost){
    if(stats.energy>=cost)return true;
    notice(tr('Visit Care for a meal or nap.','돌봄에서 밥을 먹거나 낮잠을 자요.'),tr('I need a rest.','조금 쉬고 싶어.'));
    return false;
  }
  function toss(x,y){
    if(!ready(6))return;
    const field=page===1&&tool===1;
    lockUntil=performance.now()+(field?Playground.startThrow(x,y):1550);
    Foley.effect('ball'); if(!field)Motion.trick(1,x,y);change({energy:-6,bond:4,clean:-2});
    progress++;
    notice(tr('Throws ','던진 횟수 ')+progress+tr(' · Energy −6',' · 기운 −6'),tr('I’ll get it!','내가 잡을게!'));
    clearTimeout(toast);
    if(!field)toast=setTimeout(()=>{say(tr('Got it!','잡았다!'));burst(300,300)},880);
  }
  function pull(dir){
    if(!ready(4)||performance.now()<lockUntil)return;
    progress++;
    Foley.effect('tug');Motion.follow(-dir*.52,0,-dir*6);
    Playground.resist(dir);
    clearTimeout(drift);drift=setTimeout(()=>Motion.follow(),390);
    notice(tr('Pulls ','당기기 ')+progress+' / 4',tr('Hrrr…','으르릉…'));
    if(progress===4){
      change({energy:-4,bond:6});progress=0;
      lockUntil=performance.now()+700;
      Motion.smile(820);burst(300,246);
      notice(tr('Four pulls! Energy −4','네 번 성공! 기운 −4'),tr('You win!','네가 이겼어!'));
    }
  }
  function popBubble(el){
    if(!ready(1))return;
    const x=+el.dataset.x,y=+el.dataset.y;
    Foley.effect('pop');Motion.stop();Playground.pounce(el);el.remove();progress++;
    clearTimeout(drift);drift=setTimeout(()=>Motion.follow(),610);
    change({energy:-1,bond:1});
    notice(tr('Popped ','터뜨린 방울 ')+progress+' / 6',progress===6?tr('All gone!','다 잡았다!'):tr('Pop!','퐁!'));
    if(progress===6)Motion.smile(950);
  }
  function feed(){
    if(stats.energy===100){notice(tr('Pip is full.','핍은 배가 불러요.'),tr('All full!','배불러!'));return}
    Foley.effect('bite');lockUntil=performance.now()+1700;
    const gain=Math.min(25,100-stats.energy);
    change({energy:gain,bond:2});Motion.stop();Motion.smile(1650);
    if(!Motion.reduced.matches){
      anims.push($('#head').animate([0,100,78,105,83,105,0].map(y=>({transform:'translateY('+y+'px)'})),{duration:1650,easing:'ease-in-out'}));
      anims.push($('#meal').animate([{opacity:1},{opacity:0,offset:.74},{opacity:0}],1700));
    }
    notice(tr('Energy +','기운 +')+gain,tr('Munch, munch!','냠냠, 맛있어!'));
  }
  function groom(x,y){
    Foley.effect('brush');const gain=Math.min(10,100-stats.clean);
    change({clean:gain,bond:1});
    if(stats.clean===100&&gain){Motion.stop();Playground.fluff()}
    $('#scrub path')?.remove();
    Motion.smile(760);burst(x,y,'✦');
    notice(tr('Coat ','청결 ')+stats.clean+' / 100',stats.clean===100?tr('All clean!','보송보송해!'):tr('A little more!','조금 더!'));
  }
  function sleep(){
    if(nap){
      clearInterval(nap);nap=0;park.classList.remove('sleep');Playground.wake();
      $('[data-do]').textContent=tr('Tuck Pip in','재우기');
      notice(tr('Energy ','기운 ')+stats.energy+' / 100',tr('Good morning!','잘 잤어!'));
      Motion.smile(800);return;
    }
    Motion.stop();park.classList.add('sleep');Playground.bed();progress=0;
    $('[data-do]').textContent=tr('Wake up','깨우기');
    notice(tr('Resting…','쉬는 중…'),'Z z z…');
    nap=setInterval(()=>{
      progress++;change({energy:10});
      Motion.pop('z',71,44);
      $('#report').textContent=tr('Resting ','쉬는 중 ')+progress+' / 5';
      if(progress===5)sleep();
    },1000);
  }
  function action(){
    if(performance.now()<lockUntil)return;
    if(page===2){
      if(Trail.state.paused)Trail.pause();
      else if(!Trail.running())Trail.start();
      else Trail.decide();
    }else if(page===1){
      if(tool===0)pet();
      if(tool===1)toss();
      if(tool===2)pull(progress%2?1:-1);
      if(tool===3)bubbles();
    }else if(page===3){
      if(tool===0)feed();
      if(tool===1){
        groom(245,205);
        $('#brush').removeAttribute('visibility');
        $('#brush').setAttribute('transform','translate(245 205)');
        if(!Motion.reduced.matches)$('#brush').animate([{transform:'translate(195px,153px)'},{transform:'translate(280px,235px)'}],490);
        clearTimeout(toast);toast=setTimeout(()=>$('#brush')?.setAttribute('visibility','hidden'),500);
      }
      if(tool===2)sleep();
      if(tool===3){
        const gain=100-stats.health;
        change({health:gain});Motion.trick(2);burst(345,245,'✚');
        notice(gain?tr('Health +','건강 +')+gain:tr('Healthy pup!','건강 상태가 좋아요!'),tr('All better!','이제 괜찮아!'));
      }
    }
  }
  $('#places').onclick=e=>{
    const b=e.target.closest('[data-place]');
    if(b&&+b.dataset.place!==page)go(+b.dataset.place);
  };
  day.onclick=e=>{
    const b=e.target.closest('button');
    if(!b||b.disabled)return;
    if(b.hasAttribute('data-tool')){
      const next=+b.dataset.tool;
      if(next!==tool){cleanup();tool=next;layout();setupTool()}
    } else if(b.hasAttribute('data-home'))go(3);
    else if(b.hasAttribute('data-pause'))Trail.pause();
    else action();
    timeout();
  };
  document.addEventListener('keydown',e=>{
    if(page!==2||!Trail.running()||e.code!=='Space'||$('dialog[open]')||e.target.matches('input,[data-pause]'))return;
    e.preventDefault();
    if(!e.repeat)Trail.decide();
  });
  park.addEventListener('click',()=>{if(page===2&&Trail.running())Trail.decide()});
  pup.addEventListener('pointerdown',e=>{
    if(gesture||e.button!==0||mode==='race'||mode==='end'||performance.now()<lockUntil||nap)return;
    timeout();
    const orb=e.target.closest('.orb');
    if(orb){popBubble(orb);return}
    if(e.target.closest('#bowl')){feed();return}
    const [x,y]=point(e);
    let kind=e.target.closest('#ball')?'ball':e.target.closest('#rope')?'rope':
      e.target.closest('#dog')?(page===3&&tool===1?'brush':'pet'):null;
    if(!kind)return;
    gesture={id:e.pointerId,x,y,kind,distance:0,dir:0};
    pup.setPointerCapture(e.pointerId);
    Motion.stop();
    if(kind==='pet'){lastPet=performance.now();pet(x,y)}
    if(kind==='brush'){
      clearTimeout(toast);
      $('#brush').removeAttribute('visibility');$('#brush').setAttribute('transform','translate('+x+' '+y+')');
      groom(x,y);
    }
  });
  pup.addEventListener('pointermove',e=>{
    if(nap||mode==='race'||performance.now()<lockUntil)return;
    const [x,y]=point(e),g=gesture;
    if(!g){
      if(e.pointerType==='mouse'&&park.dataset.state!=='happy')Motion.follow((x-300)/270,(y-250)/260);
      return;
    }
    if(g.id!==e.pointerId)return;
    const dx=x-g.x;
    g.distance+=Math.hypot(dx,y-g.y);
    if(g.kind==='ball'){
      Playground.grip(x,y);
      $('#ball').style.transform='translate('+(x-83)+'px,'+(y-473)+'px)';
      Motion.follow((x-300)/245,(y-260)/235);
    }else if(g.kind==='rope'){
      Playground.grip(x,y);
      const side=Math.sign(x-300);
      if(Math.abs(x-300)>63&&side!==g.dir){pull(side);g.dir=side}
    }else if(g.kind==='brush'){
      $('#brush').setAttribute('transform','translate('+x+' '+y+')');
      if(g.distance>89){groom(x,y);g.distance=0}
    }else{
      Motion.follow((x-300)/210,-.35,clamp((x-300)*.05,-10,10));
      if(g.distance>59&&performance.now()-lastPet>170){
        pet(x,y);lastPet=performance.now();g.distance=0;
      }
    }
    g.x=x;g.y=y;timeout();
  });
  pup.addEventListener('pointerup',e=>{
    if(e.pointerId!==gesture?.id)return;
    const g=gesture;gesture=null;
    if(g.kind==='ball'){
      cancelContact();toss(g.x,g.y);
    }else if(g.kind==='brush'||g.kind==='rope')cancelContact();
    timeout();
  });
  for(const event of ['lostpointercapture','pointercancel'])pup.addEventListener(event,e=>{
    if(gesture?.id===e.pointerId)cancelContact();
  });
  pup.addEventListener('pointerleave',()=>{if(!gesture)Motion.follow()});
  // Look at the visitor occasionally between touches. Never interrupt a lesson or game.
  let glance=0;
  setInterval(()=>{
    if(document.hidden||page===2||mode==='race'||mode==='end'||gesture||nap||
       performance.now()<lockUntil||park.matches(':hover')||park.dataset.state||
       $('dialog[open]')||Motion.reduced.matches)return;
    const side=++glance%2?1:-1;
    Motion.follow(side*.5,.1,side*4);
    Motion.flick(side);
    clearTimeout(drift);drift=setTimeout(()=>Motion.follow(),1150);
  },6700);
  restore();sync();
  return {
    sync,save,change,trailUpdate,go,
    get activity(){return page},get stats(){return {...stats}},
    motionChanged(){Playground.floating()},
    saved:()=>saved,
    pauseForReset(){if(Trail.running()&&!Trail.state.paused)Trail.pause()},
    busy:()=>Trail.running()&&!Trail.state.paused,
    treat(){Foley.effect('bite');change({bond:2,energy:2})},
    reset(){
      stats=fresh();saved=false;priorSpeech='';go(0,true);
    },
    translate(){
      if(page===2){trailUpdate();say(Trail.info()[0])}
      else if(page){cleanup();layout();setupTool()}
    }
  };
})();
