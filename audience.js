// Only an explicitly opened spectator window receives the two displayed paths.
// The player keeps the personal lesson and the full set of vectors locally.
(() => {
  const screen=location.hash==='#crowd';
  let bus;
  try {bus=new BroadcastChannel('pawcall-display-v1')}
  catch {$('#openScreen').hidden=true;return}
  if(!screen){
    let active=false,previous='',board=[],viewer;
    async function refresh(){ board=await Club.leaders() }
    function announce(){
      if(!active || !viewer || viewer.closed)return;
      const state={ko,mode,board,caption:$('#speech').textContent,
        phase:$('#phase').textContent,progress:$('#progress').textContent};
      const serialized=JSON.stringify(state);
      if(serialized!==previous){previous=serialized;bus.postMessage({state})}
    }
    bus.onmessage=e=>{
      if(e.data==='hello'&&active){previous='';refresh().then(announce);announce()}
    };
    $('#openScreen').onclick=()=>{
      viewer=window.open(location.href.split('#')[0]+'#crowd','pawcall-screen','popup,width=1190,height=760');
      active=Boolean(viewer);
      if(!active)say(tr('Allow pop-ups for the crowd screen.','관전 화면을 보려면 팝업을 허용해 주세요.'));
      previous='';refresh().then(announce);
    };
    relay=(path,action,clear=false)=>{
      if(!active||viewer.closed)return;
      const original=samples.find(s=>s.action===action)?.path;
      const trace=p=>p?fitPath(p,128,100):[];
      bus.postMessage({trace:trace(path),seen:trace(original),action,clear});
    };
    setInterval(()=>{
      if(!active)return;
      if(viewer.closed){active=false;return}
      announce();
    },120);
    setInterval(()=>{if(active)refresh()},1500);
    return;
  }
  document.body.classList.add('crowd');
  $('#audienceTitle').hidden=$('#crowd').hidden=false;
  document.title='Pawcall · Live';
  function plot(selector,points,color){
    const svg=$(selector);svg.replaceChildren();
    if(!points.length)return;
    const line=document.createElementNS('http://www.w3.org/2000/svg','polyline');
    for(const [key,value] of Object.entries({points:points.join(' '),fill:'none',stroke:color,
        'stroke-width':6,'stroke-linecap':'round','stroke-linejoin':'round'}))line.setAttribute(key,value);
    svg.append(line);
  }
  bus.onmessage=({data})=>{
    if(data.state){
      const s=data.state;ko=s.ko;
      document.documentElement.lang=ko?'ko':'en';
      $('.logo span').textContent=tr('Puppy training club','강아지 훈련 클럽');
      $('#audienceTitle').textContent=tr('Pip’s live show','핍의 라이브 쇼');
      $('#crowdState').textContent=s.phase+' · '+s.progress;
      $('#inputLabel').textContent=tr('Your sign','방금 그린 손짓');
      $('#recallLabel').textContent=tr('Pip remembers','핍이 기억한 모양');
      $('#daily').textContent=tr('Daily top 3','오늘의 상위 3명');
      say(s.caption);
      const list=$('#dailyList');list.replaceChildren();
      if(!s.board.length)list.textContent=tr('Play the first show to set a score.','첫 대회에 도전해 보세요.');
      s.board.forEach((r,i)=>{
        const item=document.createElement('div'),points=document.createElement('strong');
        item.textContent=(i+1)+'　'+tr('Trainer #','훈련사 #')+r.id;
        points.textContent=r.score;item.append(points);list.append(item);
      });
    } else if(data.trace){
      plot('#sent',data.trace,'#254dce');
      plot('#remembered',data.seen,colors[data.action]);
      if(Number.isInteger(data.action))act(data.action);
      if(data.clear){anims.forEach(a=>a.cancel());$('#park').dataset.state=''}
    }
  };
  bus.postMessage('hello');
})();
