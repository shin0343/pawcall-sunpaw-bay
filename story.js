// The walk home. Chapters save progress only. The club owns all drawing persistence.
function makeStory({T,scene,tools,pack,player,pos,world,note,modal,resetWorld,clearInputs,mainMenu,
                    track,scentPath,clearScent,signs,act3,particles,seek,button,text,resize,distance,leash,orient,stopAim}){
  const {group,mesh,oval,tube,ring,box,link,texture}=tools;
  const key='pawcall.home.v1',bay=$('#bay'),V=(x,z,y=0)=>new T.Vector3(x,y,z);
  const zones=[
    [0,'Sunpaw Bay','해솔항'],[3,'Windmill Meadow','바람꽃 들판'],[7,'Starlight Fair','별사탕 축제장'],
    [11,'Whisper Woods','달그늘 숲'],[14,'Last Tram','은하역'],[17,'Apricot Lane','살구 골목'],[19,'Pip’s cushion','우리 집']
  ];
  // District, restart, destination, HUD objective and spoken line.
  const chapters=[
    [0,[0,12],[1.75,5.3],['Say hello to Bean','콩이와 코 인사'],['Walker  ·  We’ll go all the way to the fair today. Look, Bean brought a ball!','주인  ·  오늘은 축제까지 걸어 볼까? 저기 콩이가 공을 물고 왔네!']],
    [0,[1,6],[-2.8,-1],['Learn our walking rhythm','카페 앞에서 발맞추기'],['Bean  ·  Your footsteps go tap, tap, shuffle. I could find you with my eyes closed.','콩이  ·  또각또각, 사뿐! 너희 둘 발소리는 눈 감고도 알아듣겠다.']],
    [0,[-2,-1],[0,-17],['Catch the meadow ferry','꽃들판행 배 타기'],['Walker  ·  Remember this beat, Pip. Two little steps, then together. Let’s find Maple.','주인  ·  두 번 기다렸다가 같이 출발! 우리만의 박자야. 배 타고 단풍이를 만나러 가자.']],
    [1,[0,26],[4,17],['Play fetch with Maple','단풍이와 공놀이'],['Maple  ·  Bet I can catch Bean’s ball before the wind takes it!','단풍이  ·  콩이 공이네! 던져 봐. 바람보다 빨리 물어 올게.']],
    [1,[4,16],[-4,-2],['Jump up to the blue bow','징검다리 위 파란 리본'],['Maple  ·  A little pup lost her bow on the high step. Take a running jump!','단풍이  ·  꼬마가 높은 발판에 리본을 흘렸어. 달려가면서 점프해 봐!']],
    [1,[-4,-3.6],[-9,-11],['Show Nori your hand sign','손짓으로 노리 안심시키기'],['Nori  ·  The wind is loud. Show me a trick you know, will you?','노리  ·  바람 소리가 너무 커. 무섭지 않게 네가 아는 재주 하나만 보여 줄래?']],
    [1,[-9,-11],[6,-22],['Walk Nori back to Coco','노리와 함께 코코 찾기'],['Nori  ·  I’ll follow you. Call if you get too far ahead. My sister’s at the big windmill.','노리  ·  내 리본이다! 같이 가자. 내가 뒤처지면 불러 줘. 언니가 풍차 옆에 있어.']],
    [2,[0,27],[0,19],['Run through the three arches','친구들과 아치 세 곳 통과'],['Coco  ·  You brought Nori back! We’re all here. First one to the stage wins!','코코  ·  동생을 데려와 줘서 고마워. 이제 다섯이네! 무대까지 누가 먼저 가나 보자!']],
    [2,[4,8],[0,2],['Dance with your walker','우리 둘의 축제 무대'],['Walker  ·  Same steps as at the café, a little faster. Ready? I’ve got the lead.','주인  ·  카페 앞에서 맞춘 박자 기억해? 이번엔 조금 더 빠르게. 줄은 내가 잡고 있을게.']],
    [2,[0,2],[-4,-16],['Catch the runaway ball','굴러가는 빨간 공 쫓기'],['Pip  ·  Bean’s ball! It’s rolling toward the parade. I can still catch it!','핍  ·  앗, 콩이 공이 행렬 쪽으로 굴러가! 잠깐만, 내가 잡아 올게!']],
    [2,[-4,-16],[-4,-24],['Find the yellow scarf','노란 손수건 냄새 맡기'],['Pip  ·  That handkerchief… it smells of our living room. Where did you go?','핍  ·  노란 손수건이다. 우리 집 냄새가 나는데… 왜 내 이름을 부르는 소리가 안 들리지?']],
    [3,[0,27],[0,16],['Sniff out the scarf’s scent','냄새로 갈림길 고르기'],['Pip  ·  Three trails. Rain is washing them away. Which one smells like home?','핍  ·  냄새가 셋으로 갈라졌어. 비에 씻겨나가기 전에 손수건과 같은 냄새를 찾자.']],
    [3,[8,16],[-1,8],['Chase the fireflies','반딧불이 꺼지기 전에 건너기'],['Maple  ·  Pip! I’m across the stream. Run through the fireflies before their light goes out!','단풍이  ·  핍! 나야, 건너편에 있어! 반딧불이가 흩어지기 전에 빛을 따라 달려!']],
    [3,[-3,-20],[-3,-26],['Call out at the little bell','숲속 종 앞에서 짖기'],['Nori  ·  I heard our little bell from the road! Bark with me and Bean will hear us from the station.','노리  ·  네가 나를 데려다줬잖아. 이번엔 내 차례야. 여기서 같이 짖으면 역에 있는 콩이가 들을 거야!']],
    [4,[0,25],[0,-6.6],['Cross on green','초록불에 건널목 통과'],['Bean  ·  I knew those footsteps! Your walker went home to get a light. I’ll take you to the tram.','콩이  ·  네 발소리일 줄 알았어! 주인이 손전등을 가지러 집에 갔대. 막차 타는 곳까지 같이 가자.']],
    [4,[0,-6.6],[0,-10],['Repeat the signal lights','불빛 순서대로 발판 밟기'],['Bean  ·  The stop request has three lights. Watch, then step on the pads in order.','콩이  ·  정차 신호를 보내야 해. 세 불빛을 잘 보고 같은 순서로 발판을 밟아 줘.']],
    [4,[0,-14],[5,-25],['Get on tram 09','살구 골목행 09번 막차'],['Bean  ·  This is my stop. I’ll keep your ball until tomorrow. Promise we’ll play again?','콩이  ·  난 여기까지야. 공은 내일 돌려줄게. 또 같이 놀아 줄 거지?']],
    [5,[0,26],[0,-12],['Find the familiar door','우리 집 대문 찾아가기'],['Pip  ·  Warm bread, fresh laundry… and my blue cushion! A paw print on our door.','핍  ·  빵 냄새, 빨래 냄새… 그리고 내 쿠션 냄새! 우리 집은 발바닥을 그린 파란 문이야.']],
    [5,[11,-12],[11,-16.8],['Let your walker know it’s you','짖어서 주인 부르기'],['Pip  ·  That’s the light from our kitchen. Please, please hear me.','핍  ·  부엌에 불이 켜져 있어. 나 여기 있어. 제발 내 목소리를 들어 줘.']]
  ];
  const total=chapters.length;
  const verbs=[['Say hi','인사하기'],['Keep time','발맞추기'],['Board','배 타기'],['Throw','공 던지기'],['Pick up','줍기'],['Show sign','손짓하기'],['Reunite','만나기'],['Run','달려요'],['Dance','춤추기'],['Catch','잡기'],['Sniff','냄새 맡기'],['Check','확인하기'],['Run','달려요'],['Bark','짖기'],['Cross','건너기'],['Watch','불빛 보기'],['Board','막차 타기'],['Check','확인하기'],['Bark','짖기']];
  let stage=-1,checkpoint=0,far=0,eyes=false,finish=0,caption=0,elapsed=0,split=0,fail=0,extra=0;
  let sub=0,called=0,waiting=false,route=[],reroute=0,playing=0,revealed=false,limit=0,pattern=0,lit=-1,pressed=-1;
  let targetPoint=V(0,0),previous=0,friendCount=0,waitingSign=false;
  const set=group(scene),nori=tools.dog(4);set.add(nori.root);
  const pup={dog:nori,jump:0,dir:0,i:4,vel:0,age:0,gesture:''};
  const pals=[null,pack[1],pack[2],pack[3],pup];
  const gifts={
    11:[2,'Ask Coco','코코 도움','Coco  ·  There’s wool on the briars. Follow my nose to the scarf!','코코  ·  가시덤불에 노란 실이 걸렸어. 내가 냄새를 짚어 줄게!'],
    12:[3,'Maple +8s','단풍이 +8초','Maple  ·  I chased another swarm your way. Eight more seconds!','단풍이  ·  반딧불이를 더 몰아왔어. 8초 더 벌었어!'],
    15:[1,'Ask Bean','콩이 도움','Bean  ·  I remember the beat. Step where I light the way.','콩이  ·  너희 둘 발소리, 아직 기억해. 내가 불을 켜면 그 발판을 밟아 봐!'],
    17:[4,'Follow Nori','노리 따라가기','Nori  ·  You waited for me at the windmill. I’ll wait for you all the way home.','노리  ·  풍차 앞에서 네가 날 기다려 줬지. 이번엔 내가 기다릴게. 집 앞까지 같이 가자.']
  };
  let helped=false,memories=0,petIndex=0;
  const owner=harborWalker(T,tools,set);
  const props=[];
  function prop(stages,x,z,y=0){
    const g=group(set,x,y,z);props.push({g,stages});return g;
  }
  const mint=new T.MeshBasicMaterial({color:0x61ffdf}),amber=new T.MeshBasicMaterial({color:0xffd13a}),cream=0xfff9de;
  const beacon=group(set);
  const halo=ring(beacon,mint,0,.07,0,1.04,.055);halo.rotation.x=-Math.PI/2;
  const spark=group(beacon,0,2.55,0);
  const jewel=mesh(spark,new T.OctahedronGeometry(.234),amber,0,0,0);jewel.scale.y=1.62;
  const frame=ring(spark,cream,0,0,0,.461,.035);
  const bow=prop([3,4],-4,-2,1.95);
  for(const s of [-1,1]){
    ring(bow,0x1269ff,s*.24,.13,0,.242,.095).scale.y=.65;
    box(bow,0x20a1ff,s*.195,-.083,.04,.194,.47,.08).rotation.z=s*.62;
  }
  oval(bow,0xffd269,0,.14,.1,.139,.139,.099);
  const ball=prop([0,3,9],1,5.4,.28);
  oval(ball,0xef4729,0,0,0,.27,.27,.27,24);
  for(let j=0;j<2;j++)ring(ball,0xfff1bc,0,0,0,.265,.024).rotation.y=j*Math.PI/2;
  const scarf=prop([10],-4,-24,.17);
  for(let i=-6;i<=6;i++)box(scarf,i===-4||i===4?cream:0xffba16,i*.081,.07*Math.sin(i*.6),0,.092,.075,.71);
  scarf.rotation.y=-.55;
  const bell=prop([12,13],-3,-26);
  for(const s of [-1,1])tube(bell,0xad4e2b,s*1.1,1.43,0,.111,2.86);
  box(bell,0xe79039,0,2.87,0,2.68,.21,.23);
  const chime=group(bell,0,2,0);
  tube(chime,0xffb119,0,0,0,.5,.65,.53,32);oval(chime,0xffcc3c,0,.31,0,.29,.21,.29);
  tube(chime,amber,0,-.31,0,.56,.11,1,32);ring(chime,0xe79921,0,.57,0,.18,.062);
  oval(chime,0xaf4328,0,-.427,0,.14,.14,.14);
  function board(a,x,z,name){
    const g=prop(a,x,z);
    for(const side of [-1,1])tube(g,0x733f36,side*1.87,1.82,0,.092,3.64);
    const map=texture(512,128,(c,w,h)=>{
      c.fillStyle='#163851';c.fillRect(0,0,w,h);c.fillStyle='#ffde84';c.font='900 64px Avenir Next, sans-serif';c.textAlign='center';c.fillText(name,256,85,470);
    });
    mesh(g,new T.PlaneGeometry(4.26,1.12),new T.MeshBasicMaterial({map}),0,3.16,0);
    for(let j=0;j<7;j++)oval(g,amber,-1.83+j*.61,2.55,0,.069,.069,.069);
  }
  board([0,1,2],0,-17.6,'MEADOW  ↗');
  board([15,16],5,-26,'09   APRICOT');
  const runs={7:[[0,19],[-6,13],[4,8]],12:[[-1,8],[-1,1],[-1,-6],[6,-13],[-3,-20]]};
  const gates={};
  for(const k of [7,12])gates[k]=runs[k].map(([x,z],i)=>{
    const g=prop([k],x,z);
    for(const s of [-1,1]){
      tube(g,k===7?0xd44e56:0x367181,s*1.86,1.47,0,.085,2.94);
      oval(g,k===7?amber:mint,s*1.86,2.94,0,.146,.163,.146);
    }
    if(k===7){
      for(let j=0;j<12;j++){
        const arch=a=>[1.86*Math.sin(a),2.94+.78*Math.cos(a),0];
        const a=j*Math.PI/12-Math.PI/2;
        link(g,j%2?cream:0xfc7454,arch(a),arch(a+Math.PI/12),.138,1,12);
        const [x,y]=arch(a+.131);
        oval(g,j%2?amber:mint,x,y-.119,.124,.066,.078,.062,10);
      }
      for(const s of [-1,1])for(let j=0;j<4;j++)tube(g,cream,s*1.86,.26+.68*j,0,.091,.234);
      for(let j=-2;j<=2;j++)oval(g,j%2?0xff6785:0xffb72f,j*.47,3.71-.108*j*j,0,.29,.33,.28,12);
    }else for(let j=0;j<9;j++)oval(g,mint,1.73*Math.cos(j*.39),.7+2.07*Math.sin(j*.39),0,.061,.061,.061,8);
    return g;
  });
  const detective={11:[[-8,16],[0,16],[8,16]],17:[[-11,-12],[0,-12],[11,-12]]};
  const clues={};
  for(const k of [11,17])clues[k]=detective[k].map(([x,z],i)=>{
    const g=prop([k],x,z);
    if(k===11){
      tube(g,0x744d39,0,.36,0,.427,.72,.94,18);
      tube(g,0xffbf71,0,.75,0,.395,.058,1,18);
      if(i===0)oval(g,0xe74d42,0,1,0,.236,.215,.235);
      if(i===1)for(let j=-1;j<=1;j++)oval(g,0xe188ca,j*.169,1,0,.118,.237,.127);
      if(i===2)box(g,0xffce43,0,.814,0,.52,.067,.36);
    }
    return Array.from({length:7},()=>oval(g,mint,0,1,0,.067,.067,.067,8));
  });
  const pads=[-5,0,5].map((x,i)=>{
    const g=prop([15],x,-15),col=[0xff7272,0x40e8e0,0xffc534][i];
    const base=tube(g,col,0,.045,0,1.28,.09,1,32);
    const rim=ring(g,cream,0,.095,0,1.13,.062);rim.rotation.x=Math.PI/2;
    for(let j=0;j<=i;j++)tube(g,cream,(j-.5*i)*.56,.102,0,.184,.036,1,18);
    const mark=oval(g,amber,0,1.68,0,.37,.37,.37,24);
    const number=texture(128,128,c=>{
      c.fillStyle='#15365a';c.beginPath();c.arc(64,64,62,0,Math.PI*2);c.fill();
      c.strokeStyle='#fff6cf';c.lineWidth=6;c.stroke();
      c.fillStyle='#fff6cf';c.font='900 82px Avenir Next, sans-serif';c.textAlign='center';c.fillText(i+1,64,94);
    });
    const digit=new T.Sprite(new T.SpriteMaterial({map:number,depthWrite:false}));
    digit.position.set(0,1.36,0);digit.scale.setScalar(.924);g.add(digit);
    return {base,mark,rim,col,digit};
  });
  const parade=prop([9],0,0);
  for(let i=-2;i<=2;i++){
    const g=group(parade,i*3.49,0,0);
    g.rotation.y=Math.PI;
    box(g,i%2?0x7d45a5:0xe0446c,0,.97,0,3.36,1.47,1.69);
    for(const s of [-1,1]){
      tube(g,0x533861,s, .32,0,.33,1.78,1,22).rotation.x=Math.PI/2;
      tube(g,0xffac3c,s*1.43,2.38,0,.066,1.55);
      oval(g,amber,s*1.43,3.13,0,.19,.19,.19);
    }
    oval(g,i%2?0x33cbbb:0xffb237,0,2.6,0,1.24,1.26,1.1,24);
    for(const s of [-1,1])oval(g,0x502544,s*.38,2.66,.99,.093,.148,.099);
    oval(g,cream,0,2.27,1.06,.45,.18,.16);
    oval(g,0x4b293f,0,2.38,1.204,.126,.08,.058);
    for(const s of [-1,1]){
      oval(g,cream,s*.81,3.46,0,.4,.42,.31);
      oval(g,0xfb9393,s*.81,3.46,.21,.236,.24,.13);
      oval(g,cream,s*.386,2.72,1.089,.032,.039,.025);
      oval(g,0xeda452,s*.83,.97,.86,.224,.22,.064);
    }
    for(let j=-3;j<=3;j++)oval(g,amber,j*.39,1.52,.85,.078,.078,.046);
  }
  const dock=prop([1],-2.8,-1);
  tube(dock,0x28897f,0,.16,0,.55,.31,.88,28);
  for(let j=0;j<12;j++)oval(dock,0xde8c38,.29*Math.sin(j*2.4),.31,.29*Math.cos(j*2.4),.14,.09,.14);
  set.traverse(o=>{if(o.isMesh&&!o.material.vertexColors)o.castShadow=false});
  try{
    const saved=JSON.parse(localStorage.getItem(key));
    if(Number.isInteger(saved?.memories))memories=saved.memories&15;
    if(Number.isInteger(saved?.at)&&saved.at>=0&&saved.at<=total)checkpoint=saved.at;
    far=Number.isInteger(saved?.far)&&saved.far>=checkpoint&&saved.far<=total?saved.far:checkpoint;
  }catch{}
  function save(n){
    checkpoint=n;far=Math.max(far,n);
    try{localStorage.setItem(key,JSON.stringify({at:n,far,memories}))}catch{}
  }
  const regionName=i=>tr(zones[i][1],zones[i][2]);
  const post=makePostcards({T,C:tools,set,world,player,pos,distance,note,modal,act3,particles,clearScent,leash,
    line:sayLine,describe,stage:()=>stage,toggleEyes:()=>{if(eyes)toggle()},regionName});
  let backToMenu=null;
  function intro(back=null){
    backToMenu=back;
    const options=[];
    if(checkpoint>0&&checkpoint<total)options.push([tr('Continue','이어하기')+' · '+(checkpoint+1)+'/'+total,()=>resetWorld(false,checkpoint),'gold']);
    const begin=()=>{
      if(!checkpoint||checkpoint===total){resetWorld(false,0);return}
      modal(tr('Start at the harbor?','해솔항에서 다시 출발할까요?'),
        tr('This replaces your current checkpoint. Your places, postcards and signs stay unlocked.','이어하기 위치가 첫 미션으로 바뀌어요. 열어 둔 지역과 엽서, 배운 손짓은 그대로 남아요.'),
        [[tr('Go back','돌아가기'),()=>intro(backToMenu),'gold'],[tr('Start over','처음부터 시작'),()=>resetWorld(false,0)]]);
    };
    options.push([checkpoint===total?tr('Play again','다시 걷기'):tr('Begin','처음부터'),begin,options.length?'':'gold']);
    if(far>=3)options.push([tr('Travel journal','여행 지도'),journal]);
    options.push([backToMenu?tr('Main menu','메인 메뉴'):tr('Back','돌아가기'),backToMenu]);
    modal(tr('The Way Home','집으로 가는 발자국'),tr(
      'One walk. Four new friends. Two sets of footsteps Pip will always remember.\n\n19 missions  ·  7 places  ·  Autosave\nOpen the journal to seek six hidden postcards.\nMove with WASD, sniff with R and interact with E.',
      '처음 가는 축제, 새로 사귄 친구 넷. 집으로 돌아가는 길에 핍은 주인과 함께 걷던 발소리를 떠올려요.\n\n19개 미션  ·  7곳의 여정  ·  자동 저장\n여행 지도에서 샛길을 골라 엽서 6장을 모아 보세요.\nWASD 이동  ·  R 냄새 추적  ·  E 상호작용'),options,
      '<div class="stages">'+zones.map(([n],i)=>'<i class="'+(n<=far?'lit':'')+'" title="'+regionName(i)+'"></i>').join('')+'</div>');
  }
  function journal(){
    if(split||playing||join||leash.active)return;
    const content=zones.map(([n],i)=>{
      const locked=far<n,here=stage>=0&&world.id===i;
      const top=zones[i+1]?.[0]||total;
      return `<button class="region${here?' here':''}" data-land="${i}" ${locked?'disabled':''}><b>0${i+1}</b>
        <span>${locked?tr('Undiscovered','미지의 길'):regionName(i)}</span>
        <small>${locked?tr('After ','미션 ')+n+tr(' missions',' 완료 후'):i===6?tr('Ending','엔딩'):(n+1)+' – '+top}</small></button>`;
    }).join('');
    modal(tr('Travel journal','우리의 여행 지도'),tr('Tap a place to restart there. Select a postcard to read it.','지역을 누르면 그곳에서 다시 시작해요. 모은 엽서를 누르면 편지를 읽을 수 있어요.'),
      [[tr('Back','돌아가기'),stage<0?()=>intro(backToMenu):null,'gold']],post.journal()+'<div class="journal">'+content+'</div>');
    post.bind(journal);
    for(const b of document.querySelectorAll('.region[data-land]'))b.onclick=()=>{
      const n=zones[+b.dataset.land][0];
      if(n>far)return;
      $('#bayBox').close();resetWorld(false,n);
    };
  }
  function exit(){
    modal(tr('Leave the story?','이야기에서 나갈까요?'),tr('You can resume at this mission.','이 미션부터 다시 시작할 수 있어요.'),
      [...mainMenu?[[tr('Main menu','메인 메뉴'),mainMenu,'gold']]:[],
       [tr('Free walk','자유 산책'),()=>resetWorld(),mainMenu?'':'gold'],[tr('Stay','계속하기')]]);
  }
  function sayLine(content,d=6.4){
    text('#storyLine',content);caption=d;$('#storyLine').hidden=false;
  }
  function describe(){
    if(stage<0||stage>=total)return;
    sayLine(tr(...chapters[stage][4]));
  }
  function place(f,x,z,dir=0){
    pos(f).set(x,world.ground(x,z),z);f.dir=f.dog.root.rotation.y=dir;f.jump=f.vel=f.age=0;
    f.dog.root.visible=true;f.gesture='';f.friend=false;
    if(f.heart)f.heart.visible=false;
  }
  const locations=[
    [[1,1.75,5.3]],[[1,1.75,5.3]],[[1,2,-17]],[[3,4,17]],[[3,4,17]],
    [[4,-9,-11],[2,6,-22]],[[4,-9,-11],[2,6,-22]],
    [[1,-3,22],[2,3,21],[3,-5,20],[4,5,19]],
    [[1,-3,1],[2,3,1],[3,-5,0],[4,5,0]],
    [[1,-3,1],[2,3,1],[3,-5,0],[4,5,0]],[],[],[[3,1.2,-6.7],[4,-5,-21]],[[3,1.2,-6.7],[4,-5,-24]],[[1,2,19]],[[1,-3,-9]],[[1,3,-25]],[],[],[]
  ];
  function cast(){
    for(let i=1;i<5;i++){
      const f=pals[i];f.dog.root.visible=false;f.friend=false;
      if(f.tag)f.tag.hidden=true;
    }
    for(const [i,x,z] of locations[stage]){
      const f=pals[i];place(f,x,z);
      f.friend=(i===1&&stage>=1)||(i===3&&stage>=4)||(i===4&&stage>=6)||stage>=7;
      if(f.tag)f.tag.classList.toggle('met',f.friend);
    }
  }
  let fetchFrom,fetchTo,splitPoint,journeyEnd,barkTime=0,found=false,join=0;
  function enter(n,respawn){
    const old=world.id,next=n===total?5:chapters[n][0];
    if(respawn||old!==next||n===total)clearInputs();else stopAim();
    post.reset();stage=n;helped=false;petIndex=0;$('#buddy3').hidden=true;clearScent();world.enter(next);
    if(respawn||old!==next){
      const [x,z]=n===total?[11,-16]:chapters[n][1];
      place(player,x,z,Math.PI);orient();
    }
    if(old!==next)eyes=false;
    for(const a of props)a.g.visible=a.stages.includes(n);
    for(const k of [7,12])for(const g of gates[k])g.visible=n===k;
    cast();parade.visible=false;owner.root.visible=false;
    nori.root.visible=locations[n].some(([i])=>i===4);
    friendCount=n<1?0:n<4?1:n<6?2:n<7?3:4;
    route=[];split=0;sub=elapsed=finish=extra=limit=reroute=called=playing=pattern=join=0;
    waitingSign=waiting=revealed=found=false;lit=pressed=-1;beacon.visible=n<total;
    $('#toast').hidden=$('#epilogue').hidden=true;
    if(n===0)ball.position.set(1, .28,5.3);
    if(n===3)ball.position.set(3.4,.28,17.8);
    if(n===9)ball.position.set(0,.28,.32);
    if(n===15){
      // First visit teaches the signals. Later visits have a fresh order, stable across mistakes.
      const alternatives=[[0,2,1],[1,2,0],[1,0,2],[0,1,2],[2,1,0]];
      sequence=far<=15?[2,0,1]:alternatives[(encore++ + post.count())%alternatives.length];
      orient();
    }
    if(next===4)world.here.canopy.visible=true;
    if(n===14)world.here.transit.phase=0;
    if(next===2)world.here.storm(n===10?1:0);
    if(n===total){
      bay.classList.add('finale');eyes=false;
      journeyEnd=pos(player).clone();finish=.001;
      sayLine(tr('Walker  ·  Pip! I heard you!','주인  ·  핍! 네 목소리가 들렸어!'),3.5);
      owner.root.visible=true;Foley.effect('bell');
    }else{
      targetPoint=V(...chapters[n][2]);describe();
    }
    player.dog.root.visible=!eyes;
    save(n);resize();
  }
  function reset(n){
    bay.classList.toggle('story',n>=0);bay.classList.remove('finale','cutscene','home');
    $('#buddy3').hidden=true;helped=false;set.visible=n>=0;eyes=false;fail=finish=split=caption=0;stage=n;
    for(const f of pack){f.dog.root.visible=true;f.heart.visible=false}
    $('#storyLine').hidden=$('#epilogue').hidden=true;
    if(n>=0)enter(n,true);
    else{post.reset();world.enter(0);friendCount=playing=join=0;resize()}
  }
  function advance(){
    if(stage<0||stage>=total)return;
    particles(pos(player),23);Foley.effect('pop');fail=0;
    enter(stage+1,false);
  }
  function target(){
    if(stage===total)return pos(player);
    if(post.active)return post.destination();
    if(runs[stage])return V(...runs[stage][sub]);
    if(stage===9)return ball.position;
    if(detective[stage]&&revealed)return V(...detective[stage][2]);
    if(stage===15&&sub)return V(0,-15);
    return targetPoint;
  }
  function trailGoal(){
    if(post.active)return post.point();
    if(stage===4&&pos(player).y<1.5&&pos(player).z> -3){
      return world.steps[Math.min(2,Math.round(pos(player).y/.53))];
    }
    return target();
  }
  function clueIndex(){
    return detective[stage]?.findIndex(([x,z])=>distance(pos(player),{x,z})<2.34)??-1;
  }
  function ready(){
    if(stage<0||stage>=total||split||playing||leash.active||(stage===9&&elapsed<4.36))return false;
    if(post.active)return post.near();
    if(detective[stage])return clueIndex()>=0;
    if(stage===15&&sub)return true;
    const p=pos(player);
    return distance(p,target())<(stage===4?1.92:stage===9?1.54:2.49)&&(stage!==4||p.y>1.5&&!player.jump);
  }
  function toggle(){
    if(stage<0||stage===total||split)return;
    eyes=!eyes;player.dog.root.visible=!eyes;resize();
  }
  function sniff(){
    if(post.active)return post.sniff();
    if(!detective[stage])return;
    revealed=true;
    sayLine(stage===11?tr('Pip  ·  There! A golden trace of the yellow scarf.','핍  ·  저기야! 손수건 냄새가 금빛으로 반짝이고 있어.'):
      tr('Pip  ·  I know that scent. My cushion is behind that blue door!','핍  ·  그리운 쿠션 냄새가 저 파란 문 너머에서 나!'),4);
  }
  function canHelp(){
    return gifts[stage]&&friendCount===4&&!helped&&!post.active&&!leash.active&&(stage!==15||sub>0);
  }
  function help(){
    if(!canHelp())return;
    const [i,,,en,ko]=gifts[stage],pal=pals[i],p=pos(player);
    helped=true;memories|=1<<(i-1);save(stage);
    $('#buddy3').hidden=true;
    if(stage===11||stage===17){
      revealed=true;
      const start=scentPath(p,target());
      const near=start[Math.min(2,start.length-1)]||p;
      // Leave a clear sightline down the lane, even with Pip in the foreground.
      const x=stage===17&&!world.blocked(near.x+1.75,near.z)?near.x+1.75:near.x;
      place(pal,x,near.z,Math.PI);pal.friend=true;
      route=scentPath(pos(pal),target());
      if(stage===11)track();
    }else if(stage===12&&limit>0)limit+=8;
    act3(pal,stage===11?'sniff':'wave');
    particles(pos(pal),19);particles(p,12);
    sayLine(tr(en,ko),5.6);Foley.effect('bell');
  }
  function rhythm(){
    if(eyes)toggle();
    const dance=stage===8;
    const p=pos(player),goal=target();
    if(distance(p,goal)<1.52){
      const a=distance(p,goal)>.35?Math.atan2(p.x-goal.x,p.z-goal.z):1.57;
      p.set(goal.x+1.52*Math.sin(a),0,goal.z+1.52*Math.cos(a));
    }
    leash.challenge(target(),dance?['Duo dance','둘이서 한 춤']:['Footsteps','발맞추기'],dance?'JKKJJKJK':'JJKKJK',dance?112:88,fail>0,result=>{
      if(result.passed){
        advance();
        note(tr('Great steps! Combo ','발맞추기 성공! 콤보 ')+result.best+' · '+result.hits+'/'+result.total,2.3);
      }else{
        fail++;
        const score=result.hits+' / '+result.total;
        modal(tr('Let’s slow down','천천히 다시 맞춰 볼까?'),score+tr(' hits. Tap J or K once when the letter reaches the ring. Aim for ',' 성공. 글자가 원 안에 왔을 때 표시된 키를 한 번 눌러요. 목표는 ')+Math.ceil(result.total*.625)+tr(' hits.','번이에요.'),
          [[tr('Retry at 72 BPM','72 BPM으로 다시'),rhythm,'gold'],[tr('Take a break','잠깐 쉬기')]]);
      }
    });
  }
  let sequence=[2,0,1],encore=0;
  function signal(){
    if(eyes)toggle();
    world.here.canopy.visible=false;
    orient();pattern=elapsed+.01;sub=1;pressed=-1;clearScent();
    caption=0;$('#storyLine').hidden=true;
  }
  function call(){
    if(stage===6){
      called=8;reroute=0;act3(player,'wave');Foley.effect('pop');note(tr('Nori, here!','노리야, 이쪽이야!'),1.3);
    }else if([3,13,18].includes(stage))interact();
  }
  function interact(){
    if(stage===total||split||playing||leash.active||join)return;
    if(post.active||post.near()&&!ready()){post.interact();return}
    if(!ready()){
      if(stage===4)note(tr('Jump onto the tallest step.','가장 높은 발판 위로 점프해요.'));
      else if(detective[stage])note(tr('Sniff first. Follow the golden scent.','R이나 냄새 추적으로 금빛 냄새를 찾아요.'));
      else describe();
      return;
    }
    switch(stage){
      case 0:act3(player,'wave');advance();act3(pack[1],'greet');return;
      case 1:case 8:rhythm();return;
      case 3:
        fetchFrom=pos(player).clone();fetchTo=V(-6,11);
        playing=.001;clearInputs();Foley.effect('ball');act3(player,'greet');
        sayLine(tr('Pip  ·  Catch, Maple!','핍  ·  단풍아, 받아!'),2.6);return;
      case 5:signs();return;
      case 6:
        if(distance(pos(pup),target())>3.8){call();return}
        act3(player,'greet');break;
      case 7:case 12:case 14:return; // Triggered by crossing the marker.
      case 9:separate();return;
      case 11:case 17:
        if(clueIndex()!==2){
          act3(player,'sniff');
          const first=clueIndex()===0;
          sayLine(stage===11?(first?tr('Pip  ·  Apple peel. The fair! That trail leads back to the parade.','핍  ·  사과 껍질… 축제에서 맡은 냄새야. 이쪽은 행렬로 되돌아가는 길이야.'):
            tr('Pip  ·  Lilacs. Nori was here. Where is that familiar cotton scent?','핍  ·  라일락 향기. 노리가 여기 지나갔나 봐. 그 포근한 손수건 냄새는 어디 있지?')):
            (first?tr('Pip  ·  Bread, warm from the oven. The baker lives here.','핍  ·  따끈한 빵 냄새야. 여긴 빵집 할머니 댁이구나.'):
            tr('Pip  ·  Clean sheets! Close, but our door has a paw print.','핍  ·  보송한 빨래 냄새! 비슷하지만 우리 집 문에는 발바닥이 있어.')),4.1);return;
        }
        act3(player,'sniff');break;
      case 13:
        act3(player,'wave');Foley.effect('bell');join=.001;clearInputs();
        sayLine(tr('Bean  ·  Pip? Is that you? Follow my voice!','콩이  ·  핍이야? 거기 있었구나. 내 목소리를 따라와!'),2.7);return;
      case 15:signal();return;
      case 18:
        if(waitingSign){signs();return}
        waitingSign=true;barkTime=elapsed;Foley.effect('pop');act3(player,'wave');
        sayLine(tr('Walker  ·  Two taps and a shuffle… Pip? Show me our trick, just once!','주인  ·  또각또각, 사뿐… 핍이니? 우리만 아는 재주, 한 번만 보여 줄래?'),6);return;
      default:act3(player,'greet');
    }
    advance();
  }
  // Keep the parade between the two silhouettes. The viewpoint turns toward the missing hand.
  function separate(){
    if(eyes)toggle();
    split=.001;splitPoint=pos(player).clone();clearInputs();clearScent();
    bay.classList.add('cutscene');parade.visible=owner.root.visible=true;
    leash.escort(0,0,0,false);
    ball.visible=beacon.visible=false;$('#toast').hidden=true;
    sayLine(tr('Walker  ·  Pip, wait! The parade—','주인  ·  핍! 잠깐, 행렬이 지나가니까…!'),2.2);
  }
  function lost(dt,t){
    const before=split;split+=dt;
    const p=splitPoint,s=split;
    world.here.storm(Math.max(0,Math.min(1,(s-2.28)/2.1)));
    parade.position.set(p.x-17+s*8.6,0,p.z+3.52);
    owner.root.position.set(p.x+.65+Math.max(0,s-1.14)*3.2,0,p.z+6.3);
    owner.root.rotation.y=Math.PI-.37;
    owner.greet(t,.9);
    owner.root.visible=s<2.62;
    player.dog.root.rotation.y=Math.PI*(1-Math.min(1,s/.83))+.25*Math.sin(t*3)+1.15*Math.min(1,Math.max(0,s-3.29));
    player.dog.animate(t,dt,0,0,'',s,true);
    if(before<2.3&&s>=2.3){
      Foley.effect('tug');sayLine(tr('Pip  ·  The lead slipped. I can’t see the yellow jacket.','핍  ·  줄이 손에서 빠졌어. 노란 옷이… 안 보여.'),3);
    }
    if(s>=5.2){bay.classList.remove('cutscene');orient();advance()}
  }
  function finale(dt,t){
    const was=finish;finish+=dt;
    if(finish<4.16){
      const u=Math.min(1,finish/2.24),ease=u*u*(3-2*u),p=pos(player);
      p.lerpVectors(journeyEnd,V(11.4,-17.04),ease);
      owner.root.position.set(10.14,.012,-19.02+1.94*ease);
      owner.root.rotation.y=.53;
      if(u<1)owner.walk(t,dt,3.2*Math.sin(u*Math.PI));
      else owner.greet(t,Math.sin((finish-2.24)*1.56));
      player.dog.root.rotation.y=Math.PI+1.91*ease;
      player.dog.animate(t,dt,2.8*Math.sin(u*Math.PI),0,'greet',Math.max(0,finish-2.15));
      player.dog.tail.rotation.y=Math.sin(t*16)*1.14;
      if(was<2.17&&finish>=2.17){particles(p,28);Foley.effect('pop')}
      if(was<2.66&&finish>=2.66)sayLine(tr('Walker  ·  I came back for you. Let’s go inside.','주인  ·  매일 걷던 길을 몇 번이나 돌았어. 이제 집에 가자.'),3);
      return;
    }
    if(world.id!==6){
      owner.root.visible=false;world.enter(6);post.hang(world.here);
      for(const f of pals.slice(1))f.dog.root.visible=false;
      bay.classList.add('home');life.change({bond:5,energy:5});
    }
    const age=finish-4.16;
    extra=Math.max(0,extra-dt);
    world.here.snuggle(player.dog,t,dt,age,extra);
    if(was<5.31&&finish>=5.31){
      Foley.effect('bite');sayLine(tr('Pip  ·  My cushion. My biscuit. Your hand.','핍  ·  내 쿠션. 내가 좋아하는 간식. 그리고… 그 손.'),3.49);
    }
    if(was<9.04&&finish>=9.04){
      Foley.effect('brush');sayLine(post.count()===6?
        tr('Walker  ·  Six postcards! Tomorrow, let’s walk to each of their houses and say thank you.','주인  ·  엽서가 여섯 장이나 왔네. 내일은 한 집씩 들러서 고맙다고 인사하러 가자, 핍.'):
        tr('Walker  ·  Tomorrow we’ll walk at your pace. Welcome home, Pip.','주인  ·  내일은 네 걸음에 맞춰 걸을게. 돌아와 줘서 고마워, 핍.'),5.4);
    }
    if(finish>12.88){
      $('#epilogue').hidden=false;
      text('#homeTitle',tr('Home together  ·  19 / 19','다시, 우리 집  ·  19 / 19')+(post.count()?tr('   ·   Letters ','   ·   엽서 ')+post.count()+'/6':''));
      text('#homePet',tr('Pet Pip','쓰다듬기'));
      text('#homeMap',tr('Travel journal','여행 지도'));
      text('#homeExit',mainMenu?tr('Main menu','메인 메뉴'):tr('Free walk','자유 산책'));
    }
  }
  function petAgain(){
    if(finish<12.88)return;
    extra=2.9;Foley.effect('brush');
    const recollections=[
      ['Pip  ·  Bean knew our footsteps. Even in a busy station.','핍  ·  그 시끄러운 역에서도 콩이는 우리 발소리를 알아봤어.'],
      ['Pip  ·  Coco found a yellow thread in the rain.','핍  ·  빗속에서 코코가 노란 실 한 올을 찾아 줬어.'],
      ['Pip  ·  Maple lit up a whole river for me.','핍  ·  단풍이는 나를 위해 개울에 반딧불을 띄워 줬어.'],
      ['Pip  ·  Nori looked back at every corner until I caught up.','핍  ·  골목을 돌 때마다 노리가 멈춰서 날 돌아봤어.']
    ].filter((_,i)=>memories&(1<<i));
    recollections.unshift(['Pip  ·  Just a little longer.','핍  ·  조금만 더, 이렇게 있어 줘.']);
    sayLine(tr(...recollections[petIndex++%recollections.length]),3.6);
  }
  $('#homePet').onclick=petAgain;
  $('#homeMap').onclick=journal;$('#homeExit').onclick=()=>mainMenu?mainMenu():resetWorld();
  $('#chapter').onclick=journal;
  $('#map3').onclick=()=>{if(stage>=0)journal()};
  function cameraShot(camera,heading){
    const slim=camera.aspect<.9;
    if(stage===15&&sub&&!eyes){
      const p=pos(player),d=Math.max(12.4,12/camera.aspect);
      // Show the whole signal board while watching. Ease back into a player-centred view.
      const u=Math.max(0,Math.min(1,(elapsed-pattern-3.3)*1.8))*Math.min(1,Math.max(0,(distance(p,{x:0,z:-13})-6)/4));
      const h=d*(1-u)+8.5*u;
      const x=p.x*u,z=-13+(p.z+13)*u;
      camera.position.set(x+Math.sin(heading)*h*.55,h*.86,z+Math.cos(heading)*h*.55);
      camera.lookAt(x,.43,z);
    }else if(split){
      const p=splitPoint;
      camera.position.set(p.x+(slim?3.6:6.7),slim?3.86:2.28,p.z-(slim?6.3:3.1));
      camera.lookAt(p.x,1.31,p.z+1.93);
    }else if(finish>0&&world.id===6){
      const u=Math.min(1,(finish-4.16)/7);
      camera.position.set(.47-u*.63,slim?2.14:2.13,slim?Math.max(6.4,3.47/camera.aspect):5.32-.16*u);
      camera.lookAt(.026,slim?1.54:1.27,.49);
    }else if(finish>0){
      camera.position.set(11.46,2.33,-16.92+Math.max(5.15,3/camera.aspect));camera.lookAt(10.81,1.62,-17.32);
    }
  }
  function companions(dt,t){
    const p=pos(player);
    if(stage===6){
      called=Math.max(0,called-dt);reroute-=dt;
      waiting=!called&&distance(p,pos(pup))>5.4;
      if(!waiting&&reroute<=0){
        route=scentPath(pos(pup),p);reroute=.44;
      }
    }
    const toss=playing>0;
    if(toss){
      playing+=dt;
      const u=Math.min(1,playing/1.15);
      ball.position.lerpVectors(fetchFrom,fetchTo,u);
      ball.position.y=.28+1.25*(1-u)+6.67*u*(1-u);
      ball.rotation.x=t*7;
    }
    for(let i=1;i<5;i++){
      const f=pals[i];if(!f.dog.root.visible)continue;
      const fp=pos(f),dest=V(0,0);let rate=0,stop=.2;
      if(helped&&!post.active&&((stage===17&&i===4)||(stage===11&&i===2))){
        while(route.length&&distance(fp,route[0])<.5)route.shift();
        const behind=distance(fp,target())>distance(p,target());
        if(route.length&&(behind||distance(fp,p)<(stage===17?5.6:16))){
          dest.set(route[0].x,0,route[0].z);rate=behind?8.2:stage===17?5.4:6.5;stop=.14;
        }
      }else if(stage===12&&i===3&&sub>=3){
        dest.set(5.14,0,-16.81);rate=4.41;
      }else if(stage===6&&i===4&&!waiting){
        while(route.length&&distance(fp,route[0])<.48)route.shift();
        const path=route.length>2&&distance(fp,p)>2.1;
        dest.copy(path?route[0]:p);rate=called?7.45:4.1;stop=path?.18:1.38;
      }else if(toss&&i===3){
        dest.copy(found?p:fetchTo);rate=7.75;stop=found?1.41:.16;
      }else if(stage===7||stage===14){
        const ahead=stage===7?i%2?1.7:3.33:1.89;
        dest.set(p.x+(stage===14?1.71:[0,-2.69,2.69,-4.66,4.66][i]),0,p.z-ahead);
        rate=Math.min(8.5,2.64+distance(fp,dest)*2.02);
      }
      const v=rate?seek(f,dest,dt,rate,stop):0;
      if(toss&&i===3){
        if(!found&&playing>1.16&&distance(fp,fetchTo)<.42){found=true;Foley.effect('pop')}
        if(found){
          ball.position.set(0,-.19,.75);f.dog.head.localToWorld(ball.position);
          if(distance(fp,p)<1.72){advance();return}
        }
        if(playing>8){playing=0;place(f,4,17);ball.position.set(3.4,.28,17.8);note(tr('Throw again!','다시 던져 봐!'))}
      }
      if(f.jump>0){f.vel-=13.2*dt;f.jump=Math.max(0,f.jump+dt*f.vel);if(!f.jump)f.vel=0}
      f.age+=dt;
      if(!v)f.dir=Math.atan2(p.x-fp.x,p.z-fp.z);
      f.dog.root.rotation.y=f.dir;
      const dance=(stage===8||post.active)&&leash.active;
      if(i===4&&stage===13&&join>0){f.gesture='wave';f.age=join}
      const pulse=dance?(leash.status().elapsed*112/60+i*.5)%1:0;
      f.dog.animate(t+i,dt,v,dance?.21*Math.sin(pulse*Math.PI):f.jump,dance?'wave':f.gesture,dance?pulse:f.age);
    }
  }
  function tasks(dt,t){
    const p=pos(player);
    if(stage===4)bow.rotation.y=.44*Math.sin(t*2);
    if(stage===9){
      const u=Math.min(1,elapsed/4.36);
      ball.position.set(-4*u+2.28*Math.sin(u*2*Math.PI),.28+.42*Math.abs(Math.sin(elapsed*6))*(1-u),-16*u);
      ball.rotation.x=-u*42;
      if(u>=1&&ready()){separate();return}
    }
    if(detective[stage]){
      clues[stage].forEach((dots,i)=>dots.forEach((m,j)=>{
        const u=(j/7+t*.58)%1;
        m.material=revealed&&i===2?amber:mint;
        m.position.set(.56*Math.sin(6*u),.93+u*(revealed&&i===2?2.54:1.51),.51*Math.cos(6*u));
        m.scale.setScalar((revealed&&i===2?.19:.089)*Math.sin(u*Math.PI));
      }));
    }
    if(runs[stage]){
      if(stage===12&&limit>0){
        limit-=dt;
        if(limit<=0){
          fail++;sub=0;limit=0;clearInputs();clearScent();
          place(player,8,16,Math.PI);player.dog.root.visible=!eyes;
          for(const g of gates[12])g.visible=true;
          sayLine(tr('A new swarm! The lights will last longer this time.','다른 반딧불이 모였어! 이번엔 조금 더 오래 빛날 거야.'),4);return;
        }
      }
      if(distance(p,target())<1.89){
        gates[stage][sub].visible=false;particles(p);Foley.effect('pop');clearScent();
        if(stage===12&&!sub)limit=(fail?35:18)+(helped?8:0);
        if(++sub===runs[stage].length){advance();return}
      }
    }
    if(join){
      join+=dt;chime.rotation.z=Math.sin(join*7)*.69;
      if(join>2.66){advance();return}
    }else chime.rotation.z=.1*Math.sin(t*2);
    if(stage===14&&ready()){advance();return}
    if(stage===15){
      const age=elapsed-pattern;
      const show=pattern&&age>=0&&age<3.3;
      const index=Math.floor(age/1.1);
      lit=show?(age%1.1<.83?sequence[index]:-1):helped&&sub?sequence[sub-1]:-1;
      if(lit!==previous&&lit>=0)Foley.effect('tick');
      previous=lit;
      pads.forEach(({base,mark,rim,col,digit},i)=>{
        digit.position.y=lit===i?2.56:1.2;
        digit.scale.setScalar(lit===i?1.59:1.09);
        mark.visible=lit===i;mark.position.y=.87;
        base.material=lit===i?amber:tools.material(col);rim.material=sequence.slice(0,sub-1).includes(i)&&sub>1?mint:tools.material(cream);
      });
      const here=pads.findIndex((_,i)=>distance(p,{x:(i-1)*5,z:-15})<1.35);
      if(pattern&&!show&&here>=0&&here!==pressed){
        if(sequence[sub-1]===here){
          particles(p);Foley.effect('pop');
          if(++sub===4){advance();return}
        }else{
          signal();
          note(tr('Watch again, then step in order.','다시 불빛을 보고 순서대로 밟아요.'),2,true);
        }
      }
      pressed=here;
    }
    if(stage===18&&waitingSign){
      owner.root.visible=true;owner.root.position.set(11.14,.02,-18.61);
      owner.root.rotation.y=.087;owner.greet(t,Math.min(1,elapsed-barkTime));
    }
  }
  function update(dt,t,camera,heading,speed){
    if(stage<0)return;
    elapsed+=dt;
    caption-=dt;if(caption<=0)$('#storyLine').hidden=true;
    if(stage===total){leash.escort(t,dt,0,false);finale(dt,t);return}
    if(split){lost(dt,t);return}
    leash.escort(t,dt,speed,stage<=9,world.ground,eyes,world.blocked);
    companions(dt,t);
    post.step(t,dt,speed,heading);
    if(!post.active)tasks(dt,t);
    if(split)return;
    const g=target();
    beacon.visible=!post.active&&!leash.active&&!(stage===15&&sub)&&!(detective[stage]&&!revealed);
    beacon.position.set(g.x,world.ground(g.x,g.z),g.z);
    spark.position.y=([0,3,5,6,7,12,13,16].includes(stage)?3.01:1.92)+.117*Math.sin(t*3);
    frame.rotation.y=heading;jewel.rotation.y=t*2;halo.scale.setScalar(1+.08*Math.sin(t*5));
  }
  function hud(heading){
    if(stage<0||stage===total)return;
    const p=pos(player),g=target(),range=Math.ceil(distance(p,g));
    const angle=Math.atan2(p.x-g.x,p.z-g.z)-heading;
    $('#bearing').style.transform='rotate('+(-angle)+'rad)';
    text('#chapter',regionName(world.id)+'  '+(stage+1)+'/'+total+' ▾');
    const pad=stage===15&&sub;
    const cross=stage===14&&Math.abs(p.z-6)<10;
    const light=world.here.transit;
    const obj=tr(...chapters[stage][3]);
    let task=waitingSign?tr('Show your sign','우리만의 손짓 보여 주기'):obj;
    if(runs[stage])task+='  '+sub+'/'+runs[stage].length;
    if(cross)task+=light.safe?tr(' · GO',' · 건너요'):tr(' · WAIT ',' · 대기 ')+Math.ceil(light.wait)+'s';
    else if(pad)task=elapsed-pattern<3.3?tr('Watch the lights','순서 기억하기')+' · '+(lit<0?'…':['①','②','③'][lit]):tr('Step on the pads','발판 밟기')+' · '+(sub-1)+'/3';
    else if(waiting)task=tr('Call Nori!','노리를 불러요!');
    else if(stage===4&&p.y<1.51)task=tr('Jump up to the bow','점프로 리본까지 오르기');
    else if(stage===9&&elapsed<4.36)task=obj;
    else if(playing)task=tr('Maple is bringing it back!','단풍이가 물어 오는 중!');
    else task+=' · '+range+'m';
    if(limit>0)task+='  '+limit.toFixed(1)+'s';
    const side=post.active?post.hud():null;
    const buddy=$('#buddy3');
    buddy.hidden=!canHelp();
    if(!buddy.hidden){
      const [,en,ko]=gifts[stage],label=tr(en,ko);
      if(buddy.dataset.label!==label){button('#buddy3',label,'B');buddy.dataset.label=label}
    }
    if(helped&&stage===15&&sub&&elapsed-pattern>=3.3&&lit>=0)task+='  → '+['①','②','③'][lit];
    const offer=!side&&post.near()&&!ready();
    text('#quest3',side?'✉  '+side.task:task);
    text('#controls3',tr('Pals ','친구 ')+friendCount+'/4   ·   '+
      (pad?tr('E replays the pattern','E로 순서 다시 보기'):waiting?tr('F calls Nori','F로 노리 부르기'):
      stage===4?tr('Space jumps up the three steps','Space로 세 발판 오르기'):
      ready()?tr('Press E to interact','E로 상호작용'):tr('R tracks a scent  ·  M opens your journal','R 냄새 추적  ·  M 여행 지도')));
    if(side||offer)text('#controls3',side?tr('M  ·  Return to the main story','M  ·  본편으로 돌아가기'):tr('E  ·  Explore this side trip','E  ·  샛길 탐험하기'));
    text('#nose3',tr('Track','냄새 추적'));
    const action=side?side.action:offer?tr('Side trip','샛길 탐험'):pad?tr('Replay','다시 보기'):ready()?waitingSign?tr('Sign','손짓'):tr(...verbs[stage]):tr('Clue','단서');
    if($('#meet3').dataset.action!==action){button('#meet3',action,'E');$('#meet3').dataset.action=action}
    $('#meet3').hidden=side?side.auto:!offer&&(!!runs[stage]||stage===14);
    $('#fetch3').hidden=stage!==6;
    $('#sign3').hidden=stage!==5&&!waitingSign;
    text('#viewMode',eyes?tr('Follow','따라가기'):tr('Pip’s eyes','핍의 눈'));
  }
  function state(){
    const g=stage>=0?target():null;
    return {post:post.state(),stage,total,helped,memories,region:world.id,checkpoint,far,waiting,eyes,sub,elapsed,split,finish,limit,lit,fail,friendCount,waitingSign,
      call:called,revealed,playing,safe:world.here.transit?.safe,nori:[pos(pup).x,pos(pup).z],goal:g?[g.x,g.z]:null,ready:ready()};
  }
  return {get sidePoint(){return post.available()&&!post.active?post.point():null},get detour(){return post.active},reset,update,hud,describe,intro,exit,toggle,interact,call,ready,advance,trailGoal,target,sniff,journal,state,cameraShot,help,
    get active(){return stage>=0},get stage(){return stage},get eyes(){return eyes},get ending(){return stage===total},
    get canSign(){return stage===5||waitingSign},get cinematic(){return split>0||stage===total||!!(stage===15&&sub&&!eyes)},
    get busy(){return !!(split||playing||join||stage===total)}};
}
