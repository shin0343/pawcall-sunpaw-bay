// Six optional letters. No drawing, nickname or camera frame is read or saved.
function makePostcards({T,C,set,world,player,pos,distance,note,modal,act3,particles,clearScent,
                        leash,line,describe,stage,toggleEyes,regionName}){
  const {group,oval,mesh,tube,ring,link,texture}=C,{rounded}=landscapeTools(T,C);
  const story=[
    {title:['The sea in a shell','파도가 든 소라'],sender:['Bean','콩이'],stages:[0,1,2],
      points:[[3.3,-5.8],[-2.24,-18.7]],objectives:[['Sniff the shell','소라 냄새 맡기'],['Carry it to the pier','선착장에 가져가기']],
      start:['Bean  ·  Try sniffing that pink shell. The sea sounds different on each side of the pier.','콩이  ·  시장 옆 분홍 소라를 킁킁 해 봐. 부두에 가면 파도 소리가 더 크게 들려.'],
      letter:['With that shell to your ear, you kept tilting your head. I thought the sea was telling you a secret.','넌 소라에 귀를 댈 때마다 고개를 갸웃했지. 파도가 너한테만 비밀을 얘기하는 줄 알았어.']},
    {title:['A tail with wings','꽃잎을 쫓는 꼬리'],sender:['Maple','단풍이'],stages:[3,4],
      points:[[-6,19],[-10,16],[-6,11],[-10,7]],objectives:[['Follow the butterfly','분홍 나비 따라가기']],
      start:['Maple  ·  Follow the butterfly past the mill. It’ll land on the flower we planted!','단풍이  ·  저 나비가 풍차를 한 바퀴 돌면 우리가 심은 꽃을 찾을 거야. 놓치지 마!'],
      letter:['The flower opened this morning. There’s a tiny paw print in the soil beside it. I left it there.','오늘 아침에 드디어 꽃이 폈어. 옆에 찍힌 조그만 발자국은 지우지 않고 그대로 뒀어.']},
    {title:['One last encore','앙코르 한 곡'],sender:['Coco','코코'],stages:[7,8],
      points:[[9.5,15]],objectives:[['Light the little stage','작은 무대에 불 켜기']],
      start:['Coco  ·  Our little stage lights up to the beat. Four beats. Let’s give Nori an encore.','코코  ·  박자에 맞춰야 켜지는 작은 무대야. 딱 네 박자만 더! 노리에게 앙코르를 들려주자.'],
      letter:['Nori was too shy to dance. On the way home, her paws tapped out every single beat.','노리는 부끄러워서 못 추겠다고 했지. 돌아오는 길에 보니 네 발로 한 박자도 안 틀리고 따라 하더라.']},
    {title:['Tiny lighthouse','조그만 등대'],sender:['Nori','노리'],stages:[11],
      points:[[-11,12],[-13,6]],objectives:[['Stand still in the ring','원 안에서 가만히 기다리기'],['Guide the firefly','반딧불 집까지 데려가기']],
      start:['Nori  ·  That little firefly got lost too. Stand still in its circle for two seconds. Let it come to you.','노리  ·  반딧불이도 길을 잃었나 봐. 분홍 원에 들어가 2초만 가만히 있어 줘. 먼저 다가올 거야.'],
      letter:['When the wind scared me, you waited. I knew that little light would trust you too.','풍차 소리에 내가 얼어붙었을 때 넌 옆에서 기다려 줬어. 그 작은 빛도 널 믿을 줄 알았어.']},
    {title:['Left luggage','주인 잃은 꼬리표'],sender:['Station keeper','역장님'],stages:[14],
      points:[[-5,19],[-11.69,11.65]],objectives:[['Pick up the tag','가방 꼬리표 줍기'],['Find the matching bag','같은 표식의 가방 찾기']],
      start:['Bean  ·  A tag blew off a suitcase! Pick it up and match it to the correct bench.','콩이  ·  바람에 가방 꼬리표가 날아왔어! 주워서 같은 무늬가 있는 가방을 찾아 줘.'],
      letter:['Your walker asked me to watch for a pup in a blue collar. I saw you find a lost thing all by yourself.','파란 목줄을 한 아이가 오면 꼭 알려 달라더구나. 그런데 네가 먼저 누군가의 잃어버린 물건을 찾아 줄 줄이야.']},
    {title:['The last delivery','마지막 배달'],sender:['The baker','빵집 할머니'],stages:[17],
      points:[[-5,11],[-12.46,-11]],objectives:[['Pick up a letter','편지 줍기'],['Deliver to the red door','빨간 집 우편함에 배달하기']],
      start:['Pip  ·  A letter with a little diamond on it. I’ve seen that shape on one of these doors.','핍  ·  길에 편지가 떨어졌어. 봉투에 찍힌 마름모를 어디서 봤더라? 대문을 살펴보자.'],
      letter:['The person looking for you left a porch light on at every house. Now it’s my turn to leave a light on for you.','널 찾던 그 사람이 집집마다 불을 켜 달라고 부탁했단다. 내일도 이 길을 지나가렴. 작은 빵 하나 구워 둘게.']}
  ];
  const key='pawcall.postcards.v1';
  let stars=0;
  try{const x=JSON.parse(localStorage.getItem(key));if(Number.isInteger(x)&&x>=0&&x<64)stars=x}catch{}
  const owns=i=>!!(stars&(1<<i));
  const count=()=>story.filter((_,i)=>owns(i)).length;
  const ink=0x203457,cream=0xfff4db,honey=0xffbf38;
  const paint=[['#65c4d9','#fee192','#4678aa'],['#83cdea','#fff2bc','#84ac4a'],['#5d488c','#fb95a4','#653c72'],
    ['#15204c','#368da1','#18526a'],['#2a3266','#c08bb2','#434b70'],['#ed9980','#ffeca6','#83a353']];
  const cards=[];
  function art(i){
    if(cards[i])return cards[i];
    cards[i]=texture(560,300,(c,w,h)=>{
      const [top,bottom,land]=paint[i],paper='#fff5cf',red='#dd5348',night='#263760';
      const grad=c.createLinearGradient(0,0,0,240);
      grad.addColorStop(0,top);grad.addColorStop(1,bottom);c.fillStyle=grad;c.fillRect(0,0,w,h);
      function dot(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
      function shape(col,...p){c.fillStyle=col;c.beginPath();p.forEach(a=>c.lineTo(...a));c.fill()}
      function rect(x,y,d,t,col){c.fillStyle=col;c.fillRect(x,y,d,t)}
      function stroke(x,y,u,v,col,b){c.strokeStyle=col;c.lineWidth=b;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
      dot(395,91,49,paper);
      for(let j=0;j<53;j++)dot((j*139)%560,(j*71)%175,1+j%3,'#fffcda94');
      rect(0,218,w,95,land);
      for(let j=0;j<8;j++)dot(j*84,244+Math.sin(j)*27,63,land);
      if(i===0){
        for(let j=0;j<6;j++)shape(j%2?red:paper,[151+j*3,233-j*25],[236-j*3,233-j*25],[233-j*3,208-j*25],[154+j*3,208-j*25]);
        rect(155,75,77,13,night);rect(168,40,51,35,paper);shape(night,[155,42],[193,19],[235,42]);
        for(let j=0;j<5;j++)rect(245+j*29,235+j*6,96,3,'#ffe1a38a');
      }else if(i===1){
        shape(paper,[142,236],[243,236],[222,99],[162,99]);shape(red,[136,102],[192,53],[247,102]);
        for(let j=0;j<4;j++){
          c.save();c.translate(192,106);c.rotate(.49+j*Math.PI/2);
          rect(-3,0,6,95,night);rect(0,33,23,60,'#ee9253');c.restore();
        }
        dot(192,106,12,night);
        for(let j=0;j<64;j++)dot((j*73)%560,227+44*Math.cos(j*1.9),5,j%2?paper:'#ff91b5');
      }else if(i===2){
        stroke(129,245,192,121,night,13);stroke(255,245,192,121,night,13);
        c.strokeStyle=paper;c.lineWidth=5;c.beginPath();c.arc(192,121,89,0,Math.PI*2);c.stroke();
        for(let j=0;j<12;j++){
          const x=192+Math.cos(j*.524)*89,y=121+Math.sin(j*.524)*89;
          stroke(192,121,x,y,paper,3);dot(x,y,14,j%2?red:'#ffc149');dot(x,y,7,paper);
        }
      }else if(i===3){
        for(let j=0;j<11;j++){
          let x=j*59,y=120+74*Math.sin(j*2.7);
          for(let l=0;l<3;l++)shape(j%2?land:night,[x-57,y+99+l*37],[x,y+l*37],[x+57,y+99+l*37]);
        }
        for(let j=0;j<38;j++){const x=j*241%560,y=146+104*Math.cos(j);dot(x,y,12,'#89ffcf31');dot(x,y,3,'#a3ffda')}
      }else if(i===4){
        rect(91,112,258,111,'#239692');rect(82,102,275,19,paper);
        for(let j=0;j<6;j++)rect(103+j*40,132,32,47,'#ffe099');
        rect(88,191,265,9,paper);for(const x of [135,302])dot(x,223,19,night);
        rect(46,238,389,5,night);rect(403,106,7,116,night);dot(405,99,37,night);dot(405,99,29,paper);
        stroke(405,99,416,87,night,4);stroke(405,99,402,77,night,4);
      }else{
        rect(111,126,192,111,paper);shape('#2855a1',[85,138],[207,49],[328,138]);rect(179,162,55,76,'#2f60b0');
        for(const x of [126,249]){rect(x,158,37,42,red);rect(x+4,162,29,34,'#ffbd56')}
        dot(207,195,9,paper);for(let j=-1;j<=1;j++)dot(207+j*10,181+Math.abs(j)*5,4,paper);
      }
      c.save();c.translate(458,73);c.rotate(.23);c.strokeStyle='#fffbdcc7';c.lineWidth=3;
      for(const r of [43,49]){c.beginPath();c.arc(0,0,r,0,7);c.stroke()}
      c.fillStyle=paper;c.textAlign='center';c.font='bold 29px monospace';c.fillText('0'+(i+1),0,4);c.font='bold 12px monospace';c.fillText('SUNPAW',0,22);c.restore();
      c.strokeStyle='#fff8dc';c.lineWidth=17;c.strokeRect(0,0,w,h);
    });
    return cards[i];
  }
  function read(i,back){
    if(!owns(i))return;
    const a=story[i];
    modal(tr(...a.title),regionName(i)+'   ·   '+count()+' / 6',[[tr('Back','돌아가기'),back,'gold']],
      '<article class="letter"><div></div><p>'+tr(...a.letter)+'</p><b>— '+tr(...a.sender)+'</b></article>');
    const img=art(i).image;
    $('#cityContent .letter div').append(img);
  }
  function hang(home){
    if(!home.letters){
      const g=group(home.root,4.24,3.5,-3.72);home.letters=[];
      for(let j=0;j<3;j++){
        link(g,0x8d5441,[-1.17,.94-j*.842,0],[1.17,.94-j*.842,0],.017);
        for(let n=0;n<2;n++){
          const i=j*2+n,x=n*1.11-.552,y=.71-j*.842;
          const card=mesh(g,new T.PlaneGeometry(1.037,.58),new T.MeshBasicMaterial({map:art(i)}),x,y,.032);
          card.rotation.z=.092*Math.cos(i*5);card.castShadow=false;
          rounded(g,honey,x,y+.246,.069,.083,.166,.046);
          home.letters.push(card);
        }
      }
      g.name='postcards';home.board=g;
    }
    home.board.visible=!!stars;
    home.letters.forEach((card,i)=>card.visible=owns(i));
  }

  const pink=new T.MeshBasicMaterial({color:0xff5791}),shine=new T.MeshBasicMaterial({color:0xfff4a7});
  const mark=group(set),icon=group(mark),objects=story.map(()=>group(icon));
  const circle=ring(mark,pink,0,.063,0,1.38,.056);circle.rotation.x=-Math.PI/2;
  const stamp=group(icon);
  rounded(stamp,cream,0,0,0,.934,.613,.089);
  for(const s of [-1,1])link(stamp,pink,[s*.435,.233,.063],[0,-.06,.063],.026);
  oval(stamp,pink,0,-.084,.08,.102,.102,.041);
  const shell=objects[0],wings=[];
  for(let i=-3;i<=3;i++){
    const a=i*.319;
    oval(shell,i%2?0xff93a5:0xffb39a,.31*Math.sin(a),.31*Math.cos(a)-.26,0,.113,.365,.149,16).rotation.z=-a;
  }
  oval(shell,honey,0,-.274,0,.171,.08,.113);
  for(const s of [-1,1]){
    const wing=group(objects[1]);wings.push(wing);
    oval(wing,0xff587b,s*.281,.196,0,.244,.349,.076).rotation.z=-s*.78;
    oval(wing,0xff9862,s*.236,-.168,0,.169,.237,.054).rotation.z=s*.63;
    oval(wing,cream,s*.351,.247,.061,.099,.119,.028);
  }
  oval(objects[1],ink,0,0,0,.07,.286,.061);
  for(let j=0;j<4;j++){
    const x=.31*j-.455,y=.148*Math.sin(j*2.4);
    oval(objects[2],j%2?shine:pink,x,y,0,.132,.092,.113).rotation.z=.42;
    tube(objects[2],j%2?shine:pink,x+.109,y+.199,0,.026,.384);
  }
  const swarm=Array.from({length:12},()=>oval(mark,shine,0,0,0,.056,.056,.056,7));
  for(const s of [-1,1])oval(objects[3],0xaffffc,.153*s,.126,0,.107,.249,.056).rotation.z=-s*.67;
  oval(objects[3],shine,0,0,0,.147,.206,.126);
  rounded(objects[4],honey,0,0,0,.492,.742,.086);
  ring(objects[4],ink,0,.229,.066,.052,.021);
  oval(objects[4],ink,0,-.092,.079,.134,.134,.032);
  objects[4].rotation.z=-.45;
  const lights=group(set,9.5,0,15);
  for(let i=0;i<11;i++){
    const a=Math.PI*i/10;
    oval(lights,i%2?pink:shine,1.94*Math.cos(a),1.146+2.014*Math.sin(a),0,.123,.123,.123);
  }
  const cases=group(set);
  for(const s of [-1,1]){
    const x=s*11.69+.94;
    rounded(cases,honey,x,.926,10.756,.332,.334,.058);
    if(s===-1)oval(cases,ink,x,.925,10.81,.091,.091,.02);
    else rounded(cases,ink,x,.925,10.81,.147,.147,.041).rotation.z=.784;
  }
  let active=false,index=0,quiet=0,retry=0,glide=0,hint=false;
  const prev=new T.Vector3();
  function reset(){
    active=hint=false;index=quiet=glide=retry=0;
    mark.visible=lights.visible=cases.visible=false;
  }
  const offered=()=>!!story[world.id]?.stages.includes(stage());
  function available(){return offered()&&(active||!owns(world.id))}
  const searching=()=>index>0&&(world.id===4||world.id===5)&&!hint;
  function destination(){
    if(searching())return new T.Vector3(0,0,world.id===4?12:-8);
    return point();
  }
  function point(i=index){
    const [x,z]=story[world.id].points[i];
    return new T.Vector3(x,world.ground(x,z),z);
  }
  function near(){
    if(!available())return false;
    const p=pos(player);
    if(index&&world.id===4)return Math.abs(Math.abs(p.x)-11.69)<2&&Math.abs(p.z-11.65)<2;
    if(index&&world.id===5)return [-12.46,-1.46,9.54].some(x=>Math.hypot(p.x-x,p.z+11)<2.1);
    return distance(p,point())<1.84;
  }
  function start(){
    if(!offered())return;
    clearScent();active=true;line(tr(...story[world.id].start));
  }
  function stop(){clearScent();reset();describe()}
  function complete(){
    const id=world.id;
    stars|=1<<id;
    try{localStorage.setItem(key,JSON.stringify(stars))}catch{}
    act3(player,'greet');particles(pos(player),29);Foley.effect('bell');
    clearScent();reset();describe();read(id,describe);
  }
  function collect(){
    const id=world.id,quest=story[id];
    prev.copy(point());glide=0;
    if(++index===quest.points.length){complete();return}
    if(id===1)glide=1;
    clearScent();particles(pos(player),14);Foley.effect('pop');
    if(id!==1)line(tr(...[
      ['Bean  ·  Now take it to the pier by the lighthouse!','콩이  ·  이제 등대 쪽 선착장으로 가져와 봐!'],null,null,
      ['Pip  ·  I’ll wait for you. Come on, the others are by the bridge.','핍  ·  천천히 와. 친구들이 저 다리 옆에서 기다리고 있어.'],
      ['Bean  ·  A round dot, not a diamond. Look at both bags on this platform.','콩이  ·  동그라미가 찍혀 있어. 이쪽 승강장 양쪽 의자에 있는 가방을 살펴봐.'],
      ['Pip  ·  A red diamond! Let’s take it to the mailbox outside the red door.','핍  ·  빨간 마름모! 빨간 문 앞의 우편함에 가져다주자.']
    ][id]),5);
  }
  function sniff(){
    if(searching()){
      hint=true;
      line(world.id===4?tr('Bean  ·  The round tag! Try the bench to the west.','콩이  ·  동그라미야! 서쪽 의자에 놓인 가방을 봐.'):tr('Pip  ·  It smells like fresh bread. The red mailbox!','핍  ·  막 구운 빵 냄새야. 빨간 우편함이구나!'),4);
    }
    if(active&&world.id===0&&!index&&near()){
      act3(player,'sniff');Foley.effect('sniff');collect();return true;
    }
    return false;
  }
  function interact(){
    if(!active)start();
    const id=world.id;
    if(!near()){
      if(searching())line(tr('Use R to follow the scent if you need a hint.','힌트가 필요하면 R로 냄새를 따라가 봐.'),3);
      else line(tr(...story[id].objectives[index]||story[id].objectives[0]),3);
      return;
    }
    if(id===0&&!index){sniff();return}
    if(id===2){
      toggleEyes();
      leash.challenge(point(),['Encore','앙코르'],'KJJK',retry?72:98,retry>0,r=>{
        if(r.passed)complete();
        else {retry++;line(tr('Coco  ·  Once more, a little slower. Press E to try again.','코코  ·  천천히 한 번 더! E로 다시 도전해 봐.'),4)}
      });
      return;
    }
    if(index&&[4,5].includes(id)&&distance(pos(player),point())>2.14){
      note(id===4?tr('A diamond. Look for the round tag.','마름모야. 동그란 표시를 찾아봐.'):tr('Try the red mailbox.','빨간색 우편함을 찾아봐.'),2,true);return;
    }
    if(id===3&&!index||id===1)return;
    collect();
  }
  function step(t,dt,speed,heading){
    const id=world.id;
    lights.visible=id===2&&owns(2);
    cases.visible=id===4;
    mark.visible=available()&&!leash.active&&!searching();
    if(!mark.visible)return;
    const p=point(),follow=id===3&&index>0;
    if(glide>0){
      glide=Math.max(0,glide-dt*.85);
      p.lerp(prev,glide*glide*(3-2*glide));p.y+=Math.sin(glide*Math.PI)*.92;
    }
    mark.position.copy(p);
    const a=Motion.reduced.matches?0:t;
    icon.position.y=1.329+.156*Math.sin(a*2.92);
    icon.rotation.y=heading+.26*Math.sin(a*2.1);
    objects.forEach((obj,i)=>obj.visible=i===id&&(index===0||id===1));
    stamp.visible=id===5||index>0&&id!==1;
    stamp.rotation.z=.09*Math.sin(a*2);
    wings.forEach((wing,i)=>wing.rotation.y=(i?1:-1)*.98*Math.sin(a*13));
    circle.scale.setScalar(active?1:.79);
    circle.material=quiet>0?shine:pink;
    swarm.forEach((s,i)=>{
      s.visible=id===3&&active;
      if(!s.visible)return;
      const r=1.14-.39*quiet,u=i*2.4+a*1.86;
      s.position.set(r*Math.sin(u),1+.46*Math.cos(u*2.6),r*Math.cos(u));
      if(follow)s.position.add(pos(player)).sub(p);
    });
    if(!active)return;
    if(id===1&&near()&&glide===0)collect();
    if(id===3&&!index){
      quiet=near()&&speed<.13&&!player.jump?quiet+dt:0;
      if(quiet>=2){quiet=0;collect()}
    }
  }
  function hud(){
    const id=world.id,s=story[id],range=Math.ceil(distance(pos(player),point()));
    let task=tr(...(s.objectives[index]||s.objectives[0]));
    if(id===1)task+='  '+index+'/4';
    if(searching())task+=tr('  ·  R for a hint','  ·  R 힌트');
    else if(quiet)task+='  '+(2-quiet).toFixed(1)+'s';else task+='  ·  '+range+'m';
    return {task,auto:id===1||id===3&&!index,action:near()?(
      id===2?tr('Dance','춤추기'):id===4||id===5?index?tr('Deliver','배달하기'):tr('Take','줍기'):id===0&&!index?tr('Sniff','냄새 맡기'):tr('Give','건네기')
    ):tr('Clue','단서')};
  }
  function journal(){
    const id=world.id;
    const strip=story.map((s,i)=>`<button class="stamp" data-post="${i}" aria-label="${owns(i)?tr(...s.title):tr('Unsent','미발견')}" ${owns(i)?'':'disabled'}>0${i+1}</button>`).join('');
    return `<div class="mail"><b>${tr('Postcards','여행 엽서')}  ${count()} / 6</b>
      <div class="stamps">${strip}</div></div>`+(offered()?`<button id="sideTrail">${active?tr('Return to the story','본편으로 돌아가기'):(owns(id)?tr('Replay','다시 도전'):tr('Side trip','샛길 탐험'))+'  ·  '+tr(...story[id].title)}  →</button>`:'');
  }
  function bind(back){
    for(const b of document.querySelectorAll('[data-post]:enabled')){
      const i=+b.dataset.post;
      const thumb=art(i).image.cloneNode(false);
      thumb.getContext('2d').drawImage(art(i).image,0,0);
      b.replaceChildren(thumb);b.onclick=()=>read(i,back);
    }
    if($('#sideTrail'))$('#sideTrail').onclick=()=>{$('#bayBox').close();active?stop():start()};
  }
  reset();
  return {journal,bind,near,point,destination,available,start,reset,interact,sniff,step,hud,count,hang,owns,
    get active(){return active},state:()=>({active,index,quiet,stars,count:count(),near:near()})};
}

