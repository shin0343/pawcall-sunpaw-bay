// Short invitations from three different friends. The host uses the walk's rigs.
// Only the set of completed invitations is saved. No race points are awarded.
const outingKey='pawcall.outings.v1';
function outingStamps(){
  try{
    const bits=Number(localStorage.getItem(outingKey));
    return Number.isInteger(bits)&&bits>=0&&bits<8?bits:0;
  }catch{return 0}
}
function harborOutings({T,scene,tools,pack,pos,modal,activate,restore,photo,viewAngle,act3,particles,note,text}){
  const {group,oval,tube,ring,shade}=tools,pi=Math.PI;
  const events=[
    ['Bean’s bubble hop','콩이의 비눗방울','Jump inside each glowing circle.','빛나는 원 안에서 점프해서 방울을 터뜨려요.'],
    ['Coco’s pearl hunt','코코의 진주 찾기','Sniff with R. Open a shell with E.','R로 냄새를 맡고 E로 진주가 든 조개를 열어요.'],
    ['Maple’s ribbon dash','단풍이의 리본 경주','Cross five hoops. The first starts the clock.','첫 고리부터 13초 안에 고리 다섯 개를 통과해요.']
  ];
  const set=group(scene);
  set.visible=false;
  const mint=0x28ebc4,gold=0xffbf2e,milk=0xfff6dd,rose=0xff648b,ink=0x174178;
  const light=new T.MeshBasicMaterial({color:0xffe857});
  const pearl=new T.MeshStandardMaterial({color:0xfff9dd,emissive:0xffb544,emissiveIntensity:.38,roughness:.17});
  const bubbleGlass=new T.MeshPhongMaterial({color:0x83e8ff,transparent:true,opacity:.58,shininess:98,depthWrite:false});
  const pads=[];
  for(let k=0;k<5;k++){
    const anchor=group(set);
    const rim=ring(anchor,light,0,.075,0,1.3,.065);
    rim.rotation.x=-pi/2;
    const orb=group(anchor,0,2.42);
    oval(orb,bubbleGlass,0,0,0,.78,.78,.78,32);
    ring(orb,0xffc3ee,0,0,0,.753,.035);
    ring(orb,milk,0,0,.29,.716,.018);
    oval(orb,0xffffff,-.23,.35,.66,.165,.083,.043).rotation.z=.6;
    oval(orb,0xffffff,.46,-.28,.53,.059,.074,.05);
    for(const [x,y,r] of [[.77,.55,.162],[-.86,-.22,.115],[-.64,.69,.092]]){
      oval(orb,bubbleGlass,x,y,0,r,r,r);
      ring(orb,0x97f6f1,x,y,0,r,.013);
    }
    const shell=group(anchor);
    shade(shell,0,0,1.9,1.46,.71);
    oval(shell,0xf69478,0,.17,.09,.82,.172,.62);
    oval(shell,0xffdfc2,0,.235,.08,.77,.16,.55);
    const lid=group(shell,0,.27,-.46);
    for(let n=-4;n<=4;n++){
      const rib=group(lid);rib.rotation.y=n*.228;
      oval(rib,n%2?0xff97a3:0xffc6b7,0,.104,.52,.163,.178, .65,18);
    }
    const gem=oval(shell,pearl,0,.57,.28,.28,.28,.28,26);
    const arch=group(anchor,0,1.46,0);
    ring(arch,ink,0,0,0,1.54,.168);
    ring(arch,k%2?rose:mint,0,0,.063,1.54,.146);
    for(let n=0;n<12;n+=2){
      const b=group(arch);b.rotation.z=pi*n/6;
      oval(b,milk,0,1.54,.12,.17,.15,.13);
    }
    for(const s of [-1,1]){
      tube(arch,ink,s*1.42,-1,0,.086,.95);
      oval(arch,gold,s*1.41,-1.36,0,.31,.135,.35);
    }
    const flag=group(anchor,0,3.64);
    for(const s of [-1,1])oval(flag,light,.166*s,0,0,.081,.349,.083).rotation.z=-s*.81;
    pads.push({anchor,rim,orb,shell,lid,gem,arch,flag});
  }
  set.traverse(obj=>{if(obj.isMesh)obj.castShadow=false});
  const lengths=[3,3,5],pip=pack[0],bay=$('#bay');
  let type=-1,slot=0,remaining=0,host=null,stamp=outingStamps();
  let hidden=0,lastShell=-1,opened=new Set(),clue=0,flip=1,found=0,clearTime=0;
  const name=i=>tr(events[i][0],events[i][1]);
  const count=()=>events.filter((_,i)=>stamp&(1<<i)).length;
  function album(){
    let pose=0;
    const shots=[
      ['Market morning','상점가의 아침'],
      ['Last ferry','마지막 배가 떠나기 전'],
      ['One, two, jump!','하나, 둘, 점프!']
    ];
    modal(tr('Three stamps, four friends','도장 셋, 친구 넷'),'',[[tr('Back to walk','산책 계속하기')]],
      '<canvas width="1400" height="980" id="print3"></canvas><div id="photoButtons"><button id="nextPose"></button><button class="gold" id="savePhoto"></button></div>');
    const surface=$('#print3'),ctx=surface.getContext('2d');
    text('#nextPose',tr('Change pose','다른 포즈'));
    text('#savePhoto',tr('Save PNG','사진 저장'));
    function expose(){
      ctx.fillStyle='#fff9e9';ctx.fillRect(0,0,1400,980);
      photo(ctx,pose);
      const label=tr(...shots[pose]);
      surface.setAttribute('aria-label',tr('Pip, Bean, Coco and Maple · ','핍, 콩이, 코코, 단풍이 · ')+label);
      ctx.fillStyle='#143558';ctx.textAlign='left';ctx.font='900 57px "Avenir Next", system-ui';
      ctx.fillText(label,50,917,720);
      ctx.fillStyle='#227370';ctx.textAlign='right';ctx.font='900 31px "Avenir Next", system-ui';
      ctx.fillText('PAWCALL   /   SUNPAW BAY     0'+(pose+1),1160,917);
      ctx.save();ctx.translate(1270,900);ctx.rotate(-.22);
      ctx.lineWidth=4;ctx.strokeStyle=ctx.fillStyle=['#1c73b8','#c64d62','#078371'][pose];
      ctx.beginPath();ctx.arc(0,0,57,0,2*pi);ctx.stroke();
      for(const [x,y,w,h] of [[0,14,26,18],[-30,-6,8,11],[-11,-23,9,13],[11,-23,9,13],[30,-6,8,11]]){
        ctx.beginPath();ctx.ellipse(x,y,w,h,x*.013,0,2*pi);ctx.fill();
      }
      ctx.restore();
    }
    $('#nextPose').onclick=()=>{pose=(pose+1)%3;expose();Foley.effect('pop')};
    $('#savePhoto').onclick=()=>{
      const a=document.createElement('a');
      a.download='Pawcall-Friends-0'+(pose+1)+'.png';a.href=surface.toDataURL('image/png');a.click();
    };
    expose();
  }
  const reward=()=>stamp===7?[[tr('Group photo','단체 사진'),album,'gold']]:[];
  function list(){
    modal(tr('Play with a friend','친구와 놀기')+'  ·  '+count()+'/3',
      stamp===7?tr('All three stamps! Pose together or play again.','도장을 다 모았어요. 단체 사진도 찍고 한 번 더 놀아 봐요.'):
        tr('Earn all three stamps for a group photo. Your walk resumes right here.','도장 셋을 모으면 단체 사진을 찍어요. 끝나면 이 자리에서 산책을 계속해요.'),
      [...reward(),[tr('Back to walk','산책 계속하기')]],
      '<div id="inviteList">'+events.map((e,i)=>`<button data-game="${i}"><b>${stamp&(1<<i)?'✓':'0'+(i+1)}</b><span>${name(i)}<small>${tr(e[2],e[3])}</small></span></button>`).join('')+'</div>');
    document.querySelectorAll('#inviteList button').forEach((el,i)=>el.onclick=()=>{$('#bayBox').close();start(i)});
  }
  function shells(){
    opened.clear();clue=0;found=0;
    hidden=(lastShell+1+Math.floor(Math.random()*(lastShell<0?3:2)))%3;
    lastShell=hidden;
    for(const [i,b] of pads.entries())if(i<3){
      b.anchor.visible=true;b.anchor.position.set((i-1)*2.77,0,7.81-2.21*slot-(i===1?.46:0));
      b.lid.rotation.x=0;b.gem.visible=false;
    }
  }
  function start(i){
    type=i;slot=remaining=clue=found=clearTime=0;
    flip*=-1;host=pack[i+1];set.visible=true;
    activate(host,i);
    bay.dataset.outing=String(i);
    $('#outingUI').hidden=false;
    $('#dig3').hidden=$('#pearl3').hidden=i!==1;
    text('#quitOuting',tr('Back to walk','산책 복귀'));
    text('#pearl3',tr('R  Sniff','R  냄새'));
    text('#dig3',tr('E  Open','E  열기'));
    text('#outingName',name(type));
    // Keep the approach to both benches clear even when the course is mirrored.
    const x=i===2?[0,-2.35,0,Math.random()<.5?1.84:2.47,0]:[0,2.3,0];
    const z=i===2?[7.05,4.19,-1.5,-7.4,-14]:[7.05,4.19,-2];
    for(const [j,b] of pads.entries()){
      b.anchor.visible=j<lengths[i];
      b.anchor.position.set((x[j]||0)*flip,0,z[j]||0);
      b.orb.visible=i===0;b.shell.visible=i===1;b.arch.visible=i===2;
    }
    if(i===1)shells();
    const dest=pads[0].anchor.position;
    pos(host).set(i===1?3.7:2.2,0,dest.z-2.2);
    host.dog.root.visible=true;
    host.gesture='wave';host.age=0;
    tick(0,0,0);
  }
  function goal(){return pads[type===1?hidden:Math.min(slot,4)].anchor.position}
  function leave(){
    if(type<0)return;
    set.visible=false;type=-1;delete bay.dataset.outing;
    $('#outingUI').hidden=true;restore();
  }
  function finish(won){
    const i=type,first=!(stamp&(1<<i));
    if(won){
      stamp|=1<<i;
      try{localStorage.setItem(outingKey,String(stamp))}catch{}
    }
    leave();
    const praise=[['Bean caught the last little bubble on his nose!','콩이 코에 마지막 작은 방울이 톡!'],
      ['Coco found three pearls for the harbor fair.','코코와 함께 축제에 쓸 진주 세 개를 모았어요.'],
      ['Maple wants a rematch tomorrow!','단풍이가 내일 또 달리자고 해요!']];
    const line=won?tr(...praise[i]):tr('The ribbon slipped away. Sprint with Shift or push the stick all the way.','리본을 놓쳤어요. Shift를 누르거나 조이스틱을 끝까지 밀어서 달려요.');
    const score=i===2&&won?' · '+(13-remaining).toFixed(1)+tr(' s','초'):'';
    modal(name(i)+(won?'  ✓':''),line+score+'\n'+tr('Friend stamps  ','친구 도장  ')+count()+'/3'+(won&&first&&count()===3?tr('  ·  All together!','  ·  전부 모았어요!'):''),
      [[tr('Back to walk','산책 계속하기'),null,stamp===7?'':'gold'],...reward(),[tr('Other games','다른 놀이'),list],[tr('Again','한 번 더'),()=>start(i)]]);
  }
  function dig(){
    if(type!==1||found)return;
    // Neighbouring shells have overlapping reach. Pick the one closest to Pip.
    let index=-1,nearest=1.68;
    for(let i=0;i<3;i++){
      const d=pos(pip).distanceTo(pads[i].anchor.position);
      if(d<nearest){nearest=d;index=i}
    }
    if(index<0){note(tr('Get closer to a shell.','열고 싶은 조개에 다가가요.'),1.4);return}
    opened.add(index);act3(pip,'sniff');Foley.effect('pop');
    if(index!==hidden){note(tr('Just sand! Sniff for the pearl.','모래뿐이야! 냄새를 맡아 보자.'),1.3);return}
    pads[index].gem.visible=true;found=.91;win();
  }
  function sniff(){
    if(type!==1||found)return;
    clue=2.8;act3(pip,'sniff');Foley.effect('sniff');
    const dx=goal().x-pos(pip).x,dz=goal().z-pos(pip).z;
    const angle=Math.atan2(dx,-dz)+viewAngle(),side=Math.sin(angle);
    note(Math.hypot(dx,dz)<1.68?tr('Right here! Open this shell.','여기야! 지금 조개를 열어 봐.'):
      Math.abs(side)<.38?Math.cos(angle)>0?tr('A salty sparkle up ahead!','바로 앞에서 바다 향이 나!'):tr('Behind us! Turn around.','뒤에서 바다 향이 나! 돌아보자.'):
      side<0?tr('Sea breeze from the left','왼쪽에서 불어오는 바닷바람'):tr('Sea breeze from the right','오른쪽에서 불어오는 바닷바람'),1.35);
  }
  function win(){
    particles(goal(),22);Foley.effect('pop');act3(host,'greet');
    if(type!==1)pads[slot].anchor.visible=false;
    if(++slot===lengths[type]){clearTime=1;act3(pip,'wave');Foley.effect('bell')}
  }
  function tick(t,dt,heading){
    const p=pos(pip),hp=pos(host),gentle=Motion.reduced.matches;
    if(clearTime){
      clearTime-=dt;
      if(clearTime<=0){finish(true);return}
    }else if(type===2&&slot>0){
      remaining-=dt;
      if(remaining<=0){finish(false);return}
    }
    clue=Math.max(0,clue-dt);
    if(found&&!clearTime){found-=dt;if(found<=0)shells()}
    const target=goal(),dx=target.x-p.x,dz=target.z-p.z,gap=Math.hypot(dx,dz);
    if(!clearTime&&type!==1&&gap<(type===0?1.52:1.39)&&(type===2||pip.jump>.28)){
      if(type===2&&!slot)remaining=13;
      win();
    }
    for(const [i,b] of pads.entries()){
      if(!b.anchor.visible)continue;
      const current=i===(type===1?hidden:slot),reveal=type!==1||clue>0;
      b.rim.visible=b.flag.visible=current&&reveal&&!clearTime;
      b.flag.position.y=(type===1?1.72:3.64)+(gentle?0:.13*Math.sin(t*5));
      b.flag.rotation.y=heading;
      if(type===0){
        b.orb.position.y=2.35+(gentle?0:.18*Math.sin(t*2.68+i));b.orb.rotation.y=heading;
      }else if(type===1){
        b.lid.rotation.x+=((opened.has(i)?-1.46:0)-b.lid.rotation.x)*Math.min(1,dt*10);
        if(b.gem.visible)b.gem.position.y=.72+2.22*(1-Math.max(0,clearTime||found)**2);
      }
    }
    const toX=type===1?1.6:target.x+(target.x>0?-2.28:2.28),toZ=target.z-1.85;
    const step=Math.min(1,dt*5/Math.max(.01,Math.hypot(toX-hp.x,toZ-hp.z)));
    const rate=step*Math.hypot(toX-hp.x,toZ-hp.z)/Math.max(.001,dt);
    hp.x+=(toX-hp.x)*step;hp.z+=(toZ-hp.z)*step;
    const yaw=rate>.28?Math.atan2(toX-hp.x,toZ-hp.z):Math.atan2(p.x-hp.x,p.z-hp.z);
    host.dog.root.rotation.y+=Math.atan2(Math.sin(yaw-host.dog.root.rotation.y),Math.cos(yaw-host.dog.root.rotation.y))*Math.min(1,dt*10);
    host.age+=dt;host.dog.animate(t,dt,rate,0,host.gesture,host.age);
    const task=type===1?(found?tr('Pearl found!','진주 발견!'):tr('Sniff and open a shell','냄새를 맡고 조개 열기')):
      type===2?(slot?tr('Next hoop','다음 고리'):tr('First hoop starts the clock','첫 고리부터 시간 측정')):
      gap<1.7?tr('Jump now!','지금 점프!'):tr('Jump in the circle','원 안에서 점프');
    const range=type===1&&!clue?'':' · '+Math.ceil(gap)+'m';
    text('#outingTask',clearTime?tr('You did it!','성공!'):task+range);
    text('#outingScore',slot+'/'+lengths[type]+(remaining>0?'  ·  '+remaining.toFixed(1)+'s':''));
    const aim=$('#outingArrow');
    aim.hidden=!!clearTime||type===1&&!clue;
    aim.style.transform='rotate('+(Math.atan2(dx,-dz)+heading)+'rad)';
  }
  $('#dig3').onclick=dig;$('#pearl3').onclick=sniff;$('#quitOuting').onclick=leave;
  return {list,leave,tick,dig,sniff,count,get active(){return type>=0},get hunting(){return type===1},
    view:camera=>type<0?null:{type,slot,remaining,stamps:stamp,target:[goal().x,goal().z],
      projection:pads.slice(0,type===1?3:1).map(({anchor})=>anchor.position.clone().setY([2.35,.5,1.46][type]).project(camera).toArray())}};
}
