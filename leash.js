// Free walks use opposing movement. Story duets supply their own chart and outcome.
function makeLeash({T,scene,tools,wallAt,player,pack,pos,names,note,clearInputs,move,act3,particles,greet}){
  const {group,oval,tube,ring,box}=tools;
  const props=group(scene),line=group(scene);
  const treats=group(props,-2.65,0,9.1),flowers=group(props,3.15,0,-.3);
  const places=[
    {kind:'treat',point:treats.position,object:treats,label:['A biscuit from the café','카페에서 준 간식']},
    {kind:'scent',point:flowers.position,object:flowers,label:['Sweet jasmine','달콤한 꽃향기']},
    ...pack.slice(1).map(f=>({kind:'friend',point:pos(f),f,label:names[f.i]}))
  ];
  const glaze=new T.MeshStandardMaterial({color:0x119884,roughness:.21});
  function rim(g,c,r,y,w){
    const lip=ring(g,c,0,y,0,r,w);lip.rotation.x=Math.PI/2;
  }
  tube(treats,glaze,0,.152,0,.58,.264,.89,48);
  rim(treats,glaze,.544,.054,.038);
  rim(treats,0xfff1dd,.508,.29,.037);
  rim(treats,0xffca59,.536,.23,.01);
  tube(treats,0x633425,0,.252,0,.498,.024,1,48);
  tools.shade(treats,0,0,1.74,1.61,.81);
  for(let i=0;i<34;i++){
    const t=i*2.399,r=Math.sqrt(i/34)*.419;
    oval(treats,[0xb5662c,0xae4f26,0xdd924b][i%3],Math.sin(t)*r,.294-r*.087,Math.cos(t)*r,.071,.05,.069,10);
  }
  for(let i=0;i<12;i++){
    const t=i*Math.PI/6;
    oval(treats,0xffede4,.565*Math.sin(t),.138,.565*Math.cos(t),.032,.032,.032,10);
  }
  const bone=group(treats,0,.75,0);
  const outline=new T.Shape();
  outline.moveTo(-.235,.081);outline.lineTo(.235,.081);
  outline.bezierCurveTo(.317,.372,.653,.179,.462,0);
  outline.bezierCurveTo(.653,-.179,.317,-.372,.235,-.081);
  outline.lineTo(-.235,-.081);
  outline.bezierCurveTo(-.317,-.372,-.653,-.179,-.462,0);
  outline.bezierCurveTo(-.653,.179,-.317,.372,-.235,.081);
  tools.mesh(bone,new T.ExtrudeGeometry(outline,{depth:.097,bevelSize:.027,bevelThickness:.026,bevelSegments:4}),0xe49941,0,0,-.049);
  for(const j of [-1,1])for(let i=-2;i<=2;i++)
    oval(bone,0xa45529,i*.098,0,j*.076,.017,.017,.003,10);
  bone.rotation.z=-.11;
  tube(flowers,0xb84c27,0,.21,0,.414,.43,1.23,32);
  tube(flowers,0xd95f36,0,.419,0,.541,.088,1,32);
  rim(flowers,0xe9a975,.493,.32,.024);
  tube(flowers,0x482e21,0,.454,0,.5,.025,1,32);
  tools.shade(flowers,0,0,1.45,1.45,.8);
  for(let i=0;i<17;i++){
    const t=i*2.399,r=.23+.17*Math.cos(i*1.5),x=Math.cos(t)*r,z=Math.sin(t)*r,y=.91+.19*Math.sin(i*4);
    tools.link(flowers,0x36804c,[x*.63,.44,z*.63],[x,y,z],.014);
    for(let j=0;j<2;j++){
      const b=t+Math.PI*j;
      const leaf=oval(flowers,j?0x519745:0x217049,x*.83+.137*Math.sin(b),y-.183,z*.83+.137*Math.cos(b),.066,.026,.195,12);
      leaf.rotation.order='YXZ';leaf.rotation.y=b;leaf.rotation.x=-.5;
    }
    const blossom=group(flowers,x,y,z);blossom.rotation.set(.66*Math.sin(t),0,-.7*Math.cos(t));
    for(let j=0;j<5;j++){
      const a=j*1.257;
      const petal=oval(blossom,i%2?0xffb4c8:0xfff4da,.077*Math.sin(a),0,.077*Math.cos(a),.055,.028,.091,12);
      petal.rotation.order='YXZ';petal.rotation.y=a;petal.rotation.x=-.32;
    }
    oval(blossom,0xffb823,0,.025,0,.041,.036,.041);
  }
  const aroma=places.slice(0,2).flatMap(({object})=>Array.from({length:5},(_,i)=>
    oval(object,i%2?0xfff8c3:0x83ffe1,0,1,0,.06,.06,.06,8)));
  const walker=harborWalker(T,tools,line),owner=walker.root;
  let viewSide=1;
  // A curved strap on the upper back keeps the lead out of the head as Pip braces.
  const harness=group(player.dog.band,0,-.11,-.555);
  harness.visible=false;
  const strap=ring(harness,0x205ddd,0,0,0,.417,.035);
  strap.scale.set(1,.929,2.14);
  for(const s of [-1,1])tools.cord(harness,0x255dd3,[[s*.39,.104,0],[s*.396,.115,.206],[s*.381,.124,.414]],.036);
  let bowlEase=0;
  const cord=tube(line,0x1767ce,0,0,0,.043,1);
  const loop=ring(line,0xffaa29,0,0,0,.22,.059);
  const clasp=oval(line,0xfbc24a,0,0,0,.079,.079,.079);
  const up=new T.Vector3(0,1,0),end=new T.Vector3(),v=new T.Vector3();
  for(const mote of aroma)mote.castShadow=false;
  let contest=null,interest=null,result=null,auto=null,enabled=false,grace=0;
  let report=null,beatNodes=[],flash=0;
  const grades={perfect:['PERFECT','정확해!'],good:['GOOD','좋아!'],wrong:['Other key','반대쪽!'],early:['Too soon','빨라요'],miss:['Miss','놓쳤어요']};
  function close(){
    contest=null;interest=null;auto=null;line.visible=harness.visible=false;
    $('#tension').hidden=$('#want3').hidden=true;$('#bay').classList.remove('bracing');
  }
  function reset(on){
    close();report=result=null;grace=bowlEase=0;enabled=props.visible=on;
    for(const item of places){item.done=false;if(item.object)item.object.visible=true}
  }
  function feedback(grade){
    if(!grade)return;
    flash=.43;
    const success=grade==='perfect'||grade==='good';
    $('#tugTip').dataset.grade=success?'hit':'miss';
    $('#tugTip').textContent=tr(...grades[grade])+(success?'  × '+contest.play.state().combo:'');
    if(success)Foley.effect('snap');
  }
  const keyOf=side=>side==='hold'?'J':side==='pull'?'K':'';
  function drawTrack(){
    const c=contest,s=c.play.state();
    const target=$('#tugPin'),phase=s.elapsed/s.step;
    const hit=s.next!==null&&Math.abs(s.next-s.elapsed)<=s.window;
    target.classList.toggle('hit',hit);
    target.style.transform='translate(-50%,-50%) scale('+(Motion.reduced.matches?1:1+.18*Math.exp(-8*(phase%1)))+')';
    const left=3-Math.floor(phase);
    $('#tugClock').textContent=left>0?tr('Ready ','준비 ')+left:s.hits+' / '+s.total;
    $('#tugTime').style.transform='scaleX('+Math.min(1,s.elapsed/s.duration)+')';
    for(let i=0;i<beatNodes.length;i++){
      const n=c.play.notes[i],el=beatNodes[i],x=18+23*(n.at-s.elapsed)/s.step;
      el.style.left=x+'%';el.hidden=x< -6||x>106;
      el.dataset.grade=n.grade;el.dataset.key=keyOf(n.key||n.choice);
      el.textContent=n.grade?(['perfect','good'].includes(n.grade)?'✓':'×'):keyOf(n.key)||'◆';
    }
    for(const side of ['hold','pull']){
      const el=$(side==='hold'?'#hold3':'#pull3');
      el.querySelector('b').textContent=s[side];
      el.classList.toggle('cue',hit&&(!s.required||s.required===side));
    }
    if(flash<=0){
      $('#tugTip').dataset.grade='';
      $('#tugTip').textContent=c.script?
        tr('Match the letter in the ring','원 안에 들어온 글자대로 눌러요'):
        tr('Choose J or K as each dot enters the ring','마름모가 원에 닿을 때마다 J 또는 K');
    }
  }
  function begin(dx,dz,script=null){
    const item=script||interest,len=Math.hypot(dx,dz);
    clearInputs();$('#toast').hidden=true;$('#want3').hidden=true;
    item.done=true;flash=0;result=report=null;
    const play=pawRhythm(script||{bpm:{friend:104,scent:96,treat:88}[item.kind]});
    contest={item,play,script,dx:dx/len,dz:dz/len,kick:0};
    beatNodes=play.notes.map(()=>document.createElement('i'));
    $('#beatNotes').replaceChildren(...beatNodes);
    $('#tugName').textContent=tr(...item.label)+' · '+play.state().bpm+' BPM';
    $('#hold3 span').textContent=tr('Stay','버티기');
    $('#pull3 span').textContent=tr('Move on','끌고 가기');
    $('#tension').hidden=false;owner.scale.setScalar(1);cord.visible=loop.visible=clasp.visible=true;line.visible=harness.visible=true;$('#bay').classList.add('bracing');
    drawTrack();act3(player,'brace');Foley.effect('tug');
  }
  function challenge(point,label,pattern,bpm,assist,onFinish){
    const p=pos(player),ax=p.x-point.x,az=p.z-point.z;
    let dx=ax,dz=az;
    if(Math.hypot(ax,az)<.7){dx=1;dz=0}
    const chart=[...pattern].map(k=>k==='J'?'hold':'pull');
    begin(dx,dz,{kind:'story',label,point,chart,bpm:assist?72:bpm,assist,onFinish});
  }
  function resolve(){
    const {item,dx,dz,play,script}=contest;
    report=play.state();
    const side=report.result;
    close();result=side;grace=2.4;clearInputs();
    act3(player,side==='hold'?'sniff':'greet');
    if(script){script.onFinish(report);return}
    const mark=report.hits+'/'+report.total+'  ·  '+tr('Combo ','콤보 ')+report.best+'  ·  ';
    if(side==='rest'){note(mark+tr('A tie. Walk together.','줄을 풀고 다시 함께 걸어요.'));return}
    if(side==='pull'){
      auto={dx,dz,time:.72};note(mark+tr('Pip follows you.','핍이 주인을 따라가요.'));return;
    }
    auto={item,time:1.6};
    note(mark+tr('A moment for Pip!','핍이 원하는 곳으로!'));
  }
  function tap(side){
    if(!contest)return;
    const grade=contest.play.tap(side);
    if(!grade)return;
    if(grade==='good'||grade==='perfect')contest.kick=side==='hold'?-.26:.26;
    feedback(grade);drawTrack();
  }
  for(const side of ['hold','pull']){
    const el=$(side==='hold'?'#hold3':'#pull3');
    el.onpointerdown=e=>{if(e.button===0){e.preventDefault();tap(side)}};
    el.onclick=e=>{if(!e.detail)tap(side)};
  }
  $('#beatSound').onclick=()=>$('#sound').click();
  function motion(dt,dx,dz,eligible){
    if(!enabled)return false;
    grace=Math.max(0,grace-dt);
    const p=pos(player);
    if(auto){
      const {item}=auto;
      auto.time-=dt;
      if(!item){
        move(player,auto.dx,auto.dz,dt,2.85);
        if(auto.time<=0)auto=null;
        return true;
      }
      const x=item.point.x-p.x,z=item.point.z-p.z;
      if(Math.hypot(x,z)<(item.f?2.45:1.05)){
        auto=null;
        if(item.f){if(!item.f.friend)greet(item.f)}
        else{
          const snack=item.kind==='treat';
          if(snack)treats.visible=false;
          life.change(snack?{energy:8,bond:2}:{bond:5});act3(player,'sniff');
          particles(p);Foley.effect(snack?'bite':'sniff');
          note(snack?tr('Biscuit! Energy +8','간식 냠냠! 기운 +8'):tr('A deep sniff! Bond +5','킁킁, 좋은 향기! 친밀도 +5'));
        }
      }else if(auto.time<=0)auto=null;
      else move(player,x,z,dt,3.2);
      return true;
    }
    if(contest)return true;
    const before=interest;
    interest=null;
    let best=Infinity;
    if(eligible&&!grace)for(const item of places){
      if(item.done||item.f?.friend)continue;
      const gap=Math.hypot(item.point.x-p.x,item.point.z-p.z);
      if(gap<=(item.f?2.7:2.12)&&gap<best){interest=item;best=gap}
    }
    $('#want3').hidden=!interest;
    if(!interest)return false;
    if(interest!==before){act3(player,'sniff');Foley.effect('sniff')}
    $('#want3').textContent=tr(...interest.label)+tr(' ♥  Walk away to test the leash',' ♥  반대로 걸으면 줄다리기');
    const along=dx*(interest.point.x-p.x)+dz*(interest.point.z-p.z);
    if(best>.14&&along<-.52*best*Math.hypot(dx,dz)){
      begin(dx,dz);return true;
    }
    return false;
  }
  function update(t,dt){
    if(!enabled&&!contest)return;
    bowlEase+=((contest?1:0)-bowlEase)*(1-Math.exp(-dt*12));
    bone.rotation.y=.42*Math.sin(t*2);
    bone.rotation.x=-1.17*bowlEase;
    bone.position.y=.38+(.36+.075*Math.sin(t*3))*(1-bowlEase);
    bone.scale.setScalar(1-.36*bowlEase);
    aroma.forEach((s,i)=>{
      s.visible=!contest;
      const u=(t*.5+i*.2)%1;
      s.position.set(.35*Math.sin(t*3+i*5),.88+u,.15*Math.cos(i));s.scale.setScalar(.064*Math.sin(Math.PI*u));
    });
    const c=contest;if(!c)return;
    const {sound,miss}=c.play.advance(dt),s=c.play.state();
    c.kick*=Math.exp(-dt*9);flash-=dt;
    if(sound)Foley.effect(s.elapsed<3*s.step?'tick':'accent');
    if(miss)feedback('miss');
    if(s.done){resolve();return}
    const on=$('#sound').ariaPressed==='true';
    $('#beatSound').textContent=on?tr('Sound on','소리 켬'):tr('Sound off','소리 끔');
    $('#beatSound').setAttribute('aria-pressed',String(on));
    drawTrack();
    const p=pos(player),a=Math.atan2(c.item.point.x-p.x,c.item.point.z-p.z);
    player.dir+=Math.atan2(Math.sin(a-player.dir),Math.cos(a-player.dir))*Math.min(1,dt*9);
    const tension=2.12+.05*(s.pull-s.hold)+c.kick+.061*Math.cos(2*Math.PI*s.elapsed/s.step);
    const side=Math.sign(viewSide*(c.dz*Math.cos(player.dir)+c.dx*Math.sin(player.dir)))||1;
    clasp.position.set(side*.149,.39,0);
    harness.localToWorld(clasp.position);
    owner.position.set(p.x+c.dx*(tension+.84)+c.dz*.39,p.y,p.z+c.dz*(tension+.84)-c.dx*.39);
    owner.rotation.y=Math.atan2(-c.dx,-c.dz);
    walker.tug(t,c.kick,viewSide);connect();
  }
  function connect(){
    walker.hand.getWorldPosition(end);
    loop.position.copy(end);loop.rotation.y=owner.rotation.y+Math.PI/2;
    cord.position.lerpVectors(clasp.position,end,.5);v.subVectors(end,clasp.position);
    cord.scale.y=v.length();cord.quaternion.setFromUnitVectors(up,v.normalize());
  }
  function escort(t,dt,speed,linked,ground,eyes,blocked){
    if(contest)return;
    const p=pos(player),a=player.dir;
    line.visible=harness.visible=linked;
    if(!linked)return;
    cord.visible=loop.visible=clasp.visible=harness.visible=!eyes;
    owner.scale.setScalar(.875);
    const dx=-2.24*Math.cos(a)+.16*Math.sin(a),dz=2.24*Math.sin(a)+.16*Math.cos(a);
    let x=p.x+dx,z=p.z+dz;
    if(blocked(x,z)){
      x=p.x-1.92*Math.sin(a);z=p.z-1.92*Math.cos(a);
      if(blocked(x,z)){x=p.x+.85*Math.cos(a);z=p.z-.85*Math.sin(a)}
    }
    const dest=v.set(x,ground(x,z),z),d=owner.position.distanceTo(dest);
    owner.position.lerp(dest,d>4||!dt?1:1-Math.exp(-dt*6));
    const turn=a+.35-owner.rotation.y;
    owner.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(dt?Math.min(1,dt*6):1);
    walker.walk(t,dt,Math.min(7,Math.max(speed,d*4)));
    clasp.position.set(-.145,.39,0);harness.localToWorld(clasp.position);
    connect();
  }
  function sideView(camera){
    // Widen the view on narrow phones without backing the camera into palm leaves.
    const zoom=contest&&camera.aspect<.9?.816:1;
    if(camera.zoom!==zoom){camera.zoom=zoom;camera.updateProjectionMatrix()}
    if(!contest)return;
    const {dx,dz}=contest,p=pos(player);
    const range=Math.max(6.7,4.56/camera.aspect);
    const x=p.x+dx*1.18,z=p.z+dz*1.18;
    // Choose the clearer shoulder of the path, including the space under a shop canopy.
    let clearance=0,side=1;
    for(const sign of [1,-1]){
      let room=.4;
      while(room<range&&!wallAt(x+dz*sign*room,z-dx*sign*room))room+=.19;
      if(room>clearance){side=sign;clearance=room}
    }
    viewSide=side;
    const d=Math.min(range,clearance);
    camera.position.set(x+dz*side*d,p.y+3.05+Math.max(0,range-d)*1.23,z-dx*side*d);
    camera.lookAt(x,p.y+(camera.aspect<.9?.72:.98),z);
  }
  return {reset,close,props,suspend(on){close();props.visible=enabled&&!on},challenge,escort,sideView,motion,update,tap,get active(){return !!contest},get moving(){return !!auto},
    status:()=>({kind:(contest?.item||interest)?.kind,active:!!contest,...contest?.play.state(),result,report})};
}
