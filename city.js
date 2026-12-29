// Sunpaw Bay, a continuous free-roam space and a separate timed booth run.
(()=>{
  if(location.hash==='#crowd')return;
  const bay=$('#bay'),view=$('#view3'),dialog=$('#bayBox'),map=$('#map3').getContext('2d');
  const T=window.THREE,pi=Math.PI,tau=2*pi;
  const active=()=>!bay.hidden;
  const mix=(a,b,k)=>a+(b-a)*k;
  const clamp=(a,b,c)=>Math.min(c,Math.max(b,a));
  const delta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  const text=(id,msg)=>{const node=$(id);if(node.textContent!==String(msg))node.textContent=msg};
  const pos=f=>f.dog.root.position;
  const homes=[[0,12],[1.75,5.3],[-1.25,-15.9],[11,-5.9]];
  const names=[['Pip','핍'],['Bean','콩이'],['Coco','코코'],['Maple','단풍이']];
  const destination=[['Market lane','상점가'],['Lighthouse','등대'],['Hill park','언덕 공원']];
  const unified=!document.documentElement.dataset.edition && location.hash!=='#club';
  let menu,fromMenu=false,story,leash,outing,walkSnapshot,renderFrame,rendered=0;
  function draw(portrait=false){
    const focus=portrait?3.2:cameraArm;
    const blur=portrait||startView?1.08:story.ending?.81:leash.active?.56:0;
    renderFrame(focus,blur);rendered++;
  }
  let camera,renderer,world,scene,tools,ray,groundPlane,clock=0,frame,last,initialized=false;
  let heading=0,pitch=.32,cameraArm=4.8,startView=true,activeTime=0,speed=0;
  let player,ball,aim,ballPath,near,food,target3,foodTime=0,toastUntil=0;
  let combo=false,formation=0,score3=0,met=0,remaining=0,timed=false,roundOver=false,navTouch=null,drag=null;
  let stickX=0,stickY=0,autoTime=0,idleTime=0,viewScale=1,lastMap=0;
  const keys=new Set(),pack=[],tokens=[],hazards=[],sparkles=[],crumbs=[];
  const rankKey='pawcall.sunpaw.daily.v1';
  let records=[];
  function scores(){
    const day=new Date().toDateString();
    try{
      const saved=JSON.parse(localStorage.getItem(rankKey));
      if(saved?.day===day&&Array.isArray(saved.runs))return saved.runs.filter(Number.isFinite).slice(0,3);
    }catch{}
    return records.filter(r=>r.day===day).map(r=>r.points);
  }
  function note(message,time=2,risk=false){
    text('#toast',message);$('#toast').hidden=false;$('#toast').dataset.risk=String(risk);
    toastUntil=clock+time;
  }
  function button(node,label,key){
    $(node).innerHTML=(key?'<kbd>'+key+'</kbd>':'')+label;
  }
  function labelUI(){
    $('#menu3').hidden=!unified;
    $('#menu3').title=$('#menu3').ariaLabel=tr('Main menu','메인 메뉴');
    text('#toClub',tr('Club','훈련소'));
    text('#bayLang',tr('한국어','English'));
    text('#race3',tr('60s rally','60초 랠리'));
    text('#controls3',tr('WASD  Move    ·    Drag  Look    ·    Shift  Sprint','WASD 이동  ·  드래그로 둘러보기  ·  Shift 달리기'));
    text('#best3',tr('Daily best  ','오늘 최고  ')+(scores()[0]||0));
    button('#jump3',tr('Jump','점프'),'Space');
    button('#sign3',tr('Sign','손짓'),'Q');
    button('#fetch3',tr('Fetch','공 던지기'),'F');
    $('#help3').ariaLabel=tr('Guide and settings','설명 및 설정');
    $('#reset3').ariaLabel=tr('Restart','다시 시작');
    for(const f of pack.slice(1))f.tag.textContent=tr(...names[f.i]);
    $('#visit').textContent=unified&&menu&&!initialized?tr('Main menu','메인 메뉴'):tr('3D Bay ↗','3D 도시 ↗');
    $('#race3').hidden=timed;$('#runTime').hidden=!timed;
    $('#toClub').disabled=timed;
    $('#games3').hidden=timed||!!story?.active;
    button('#games3',tr('Play','친구 놀이'),'G');
    $('#story3').hidden=timed;
    text('#story3',story?.active?tr('Exit','나가기'):tr('Story','이야기'));
    $('#race3').hidden=timed||story?.active;
    $('#best3').hidden=story?.active;
    $('#viewMode').hidden=!story?.active;
    $('#toClub').hidden=!!story?.active;
    $('#sign3').hidden=$('#fetch3').hidden=$('#meet3').hidden=false;
    if(story?.active)button('#fetch3',tr('Call Nori','노리 부르기'),'F');
  }
  function boot(){
    renderer=new T.WebGLRenderer({canvas:view,antialias:true,alpha:false,powerPreference:'high-performance'});
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=T.PCFShadowMap;
    renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.13;
    renderer.shadowMap.autoUpdate=true;
    scene=new T.Scene();
    camera=new T.PerspectiveCamera(51,1,.07,180);
    tools=coastTools(T,scene);
    world=makeAtlas(T,scene,tools,buildHarbor(T,scene,tools));
    ray=new T.Raycaster();groundPlane=new T.Plane(new T.Vector3(0,1,0),0);
    for(let i=0;i<4;i++){
      const dog=tools.dog(i);
      // Only the sculpted forms cast shadows. Keep the painted face and outlines clean.
      dog.root.traverse(m=>m.castShadow=!!(m.isMesh&&m.material.vertexColors));
      const tag=document.createElement('span');
      tag.className='pupTag';tag.hidden=true;bay.append(tag);
      pack.push({dog,i,tag});
    }
    player=pack[0];
    const heart=tools.texture(128,128,ctx=>{
      ctx.fillStyle='#ff4965';ctx.strokeStyle='#fff';ctx.lineWidth=7;ctx.beginPath();
      ctx.moveTo(64,114);ctx.bezierCurveTo(-43,43,33,-17,64,34);
      ctx.bezierCurveTo(95,-17,171,43,64,114);ctx.stroke();ctx.fill();
    });
    for(const f of pack){
      f.heart=new T.Sprite(new T.SpriteMaterial({map:heart,depthWrite:false,transparent:true}));
      f.heart.visible=false;f.dog.root.add(f.heart);
    }
    for(const [x,z] of [[-.8,8.8],[2,3.3],[.15,.4],[.3,-3.8],[-1.8,-8.5],[.5,-12.8],
      [4.3,-5.7],[7.7,-6],[11,-9],[11,-14],[5.9,-18.3],[-2.8,-15.2],[-9,5],[-15.8,-.5],[6.6,16.1]]){
      const group=tools.group(scene,x,world.ground(x,z)+.68,z);
      const m=new T.MeshStandardMaterial({color:0xffc331,emissive:0xec7d0a,emissiveIntensity:.36,metalness:.22,roughness:.37});
      tools.ring(group,m,0,0,0,.308,.049);
      tools.oval(group,m,0,-.061,0,.13,.104,.061,12);
      for(let j=-1;j<=1;j++)tools.oval(group,m,.121*j,.083-.039*Math.abs(j),0,.043,.06,.044,10);
      group.traverse(o=>o.castShadow=false);
      tokens.push({group,x,z,base:group.position.y});
    }
    for(const [x,z] of [[0,1.8],[1.65,-11],[7,5.5],[-2.2,-5.4],[13.1,-1.8],[1,16]]){
      const group=tools.group(scene,x,.09,z);
      tools.oval(group,0xe79847,0,.08,0,.38,.14,.19);
      tools.oval(group,0xc84231,0,.16,0,.43,.096,.105);
      for(const j of [-1,1])tools.oval(group,0xffb956,0,.16,j*.124,.35,.108,.082);
      const circle=tools.ring(group,0xf85145,0,-.038,0,.68,.033);
      circle.rotation.x=pi/2;
      const alert=tools.group(group,0,.83,0);
      tools.tube(alert,0xf42f35,0,.07,0,.055,.31,1.42);
      tools.oval(alert,0xf42f35,0,-.17,0,.064,.064,.064);
      group.traverse(o=>o.castShadow=false);
      hazards.push({group,x,z,alert});
    }
    ball=tools.group(scene);tools.oval(ball,0xf45826,0,0,0,.21,.21,.21,18);
    for(let j=0;j<2;j++)tools.ring(ball,0xffefb6,0,0,0,.207,.018).rotation.y=pi/2*j;
    aim=tools.ring(scene,0x15c8cf,0,.07,0,.36,.045);aim.rotation.x=-pi/2;
    for(const a of [aim,ball]){a.traverse(o=>o.castShadow=false);a.visible=false}
    for(let i=0;i<42;i++){
      const o=tools.oval(scene,[0xffcd28,0xff6d5c,0x4acddc,0xfff7df][i%4],0,0,0,.04,.093,.04,7);
      o.visible=false;o.castShadow=false;sparkles.push({o,age:1});
    }
    leash=makeLeash({T,scene,tools,wallAt:(x,z)=>world.walls.some(w=>w.h>2&&Math.abs(x-w.x)<w.camX&&Math.abs(z-w.z)<w.camZ),player,pack,pos,names,note,clearInputs,move,act3,particles,greet});
    story=makeStory({T,scene,tools,pack,player,pos,world,note,modal,resetWorld,clearInputs,
      mainMenu:unified?showMenu:null,track:sniff,scentPath,clearScent,
      signs,act3,particles,seek,button,text,resize,distance,leash,
      stopAim(){target3=null;aim.visible=false},
      orient(){heading=0;pitch=.241;cameraArm=5.53;speed=0;crumbs.length=0;lastMap=0}});
    outing=harborOutings({T,scene,tools,pack,pos,modal,activate:beginOuting,restore:resumeWalk,photo:groupPhoto,viewAngle:()=>heading,act3,particles,note,text});
    renderFrame=harborLens(T,renderer,scene,camera);
    initialized=true;
    resize();resetWorld();
  }
  function resize(){
    if(!initialized||!active())return;
    const w=bay.clientWidth,h=bay.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,Math.sqrt(1700000/(w*h)))*viewScale);
    renderer.setSize(w,h,false);camera.aspect=w/h;
    camera.fov=outing?.active?(w/h<.83?77:57):story?.eyes?78:story?.active?(w/h<.83?69:59):w/h<.83?61:51;camera.updateProjectionMatrix();
  }
  // Render an earned keepsake at print resolution while the walk is paused.
  function groupPhoto(ctx,pose){
    const prior=camera.clone(),dim=renderer.getSize(new T.Vector2()),ratio=renderer.getPixelRatio();
    const old=pack.map(f=>[pos(f).clone(),f.dog.root.rotation.y,f.dog.root.visible]);
    const decoration=[...tokens,...hazards].map(o=>o.group).concat(prints,pack.map(f=>f.heart),sparkles.map(s=>s.o),[ball,aim,leash.props]);
    const hidden=decoration.filter(o=>o.visible);
    const pier=pose===1,z=pier?-18.8:8.2;
    try{
      for(const o of hidden)o.visible=false;
      renderer.setDrawingBufferSize(1344,800,1);
      camera.aspect=1.68;camera.fov=40;camera.updateProjectionMatrix();
      camera.position.set(0,pier?1.58:2.05,z+6.48);
      camera.lookAt(0,pose===2?1.52:1.39,z);
      world.daylight([.17,.69,1][pose]);
      const order=[[1,0,2,3],[3,2,1,0],[2,1,0,3]][pose];
      order.forEach((id,k)=>{
        const f=pack[id],edge=k===0||k===3;
        const x=(k-1.5)*1.68;
        pos(f).set(x,0,z+(edge?-.43:.19));
        f.dog.root.visible=true;f.dog.root.rotation.y=-x*.123;
        const poseTime=pose===2?[.29,.47,.71,.22][k]:0;
        const gesture=[['greet','wave','','greet'],['wave','pet','greet','wave'],['','greet','','wave']][pose][k];
        f.dog.animate(.41+pose*2+k*.5,0,0,poseTime,gesture,.57);
      });
      renderFrame(6.8,1.6);
      ctx.drawImage(view,28,28,1344,800);
    }finally{
      for(const o of hidden)o.visible=true;
      for(const f of pack){
        const [p,dir,visible]=old[f.i];pos(f).copy(p);
        f.dog.root.rotation.y=dir;f.dog.root.visible=visible;
        f.dog.animate(clock+f.i,0,0,f.jump,f.gesture,f.age);
      }
      camera.copy(prior);
      renderer.setDrawingBufferSize(dim.x,dim.y,ratio);
      world.daylight(.5-.5*Math.cos(activeTime*.057));draw();
    }
  }
  function pickOuting(){
    if(story.active||timed||leash.active||leash.moving||outing.active)return;
    if(ballPath||player.jump||food){
      note(tr('Finish fetching, land or move away from scraps first.','공을 가져오고 착지한 뒤, 음식에서 떨어져서 시작해요.'),2);return;
    }
    outing.list();
  }
  function beginOuting(host,game){
    clearInputs();clearScent();leash.suspend(true);
    const objects=[...hazards,...tokens].map(x=>x.group);
    walkSnapshot={heading,pitch,cameraArm,startView,activeTime,formation,
      visibles:objects.filter(o=>o.visible),
      dogs:pack.map(f=>({position:pos(f).clone(),dir:f.dir,jump:f.jump,vel:f.vel,gesture:f.gesture,age:f.age}))};
    for(const o of objects)o.visible=false;
    for(const f of pack){f.dog.root.visible=f===player||f===host;f.heart.visible=false;f.jump=f.vel=0;f.gesture=''}
    for(const s of sparkles)s.o.visible=false;
    // The awning begins at z=16.5. Leave space for the camera behind the dog.
    player.dir=pi;pos(player).set(0,0,10.85);resize();
    startView=false;heading=formation=idleTime=speed=0;pitch=game===1?1.25:.245;cameraArm=8.4;
    $('#toast').hidden=true;
  }
  function resumeWalk(){
    clearInputs();leash.suspend(false);
    ({heading,pitch,cameraArm,startView,activeTime,formation}=walkSnapshot);
    for(const o of walkSnapshot.visibles)o.visible=true;
    for(const f of pack){
      const {position,...before}=walkSnapshot.dogs[f.i];
      pos(f).copy(position);Object.assign(f,before);
      f.dog.root.visible=true;f.dog.root.rotation.y=f.dir;
    }
    for(const s of sparkles)s.o.visible=false;
    walkSnapshot=null;lastMap=idleTime=speed=0;$('#toast').hidden=true;
    resize();updatePack(0);updateCamera(0);hud();
  }
  function resetWorld(race=false,chapter=-1){
    if(outing?.active)outing.leave();
    fromMenu=false;
    clearInputs();combo=false;formation=0;score3=met=0;timed=race;remaining=race?60:0;roundOver=false;
    foodTime=0;food=near=ballPath=target3=null;
    crumbs.length=0;clearScent();
    aim.visible=ball.visible=false;
    startView=!race;heading=0;pitch=.33;cameraArm=4.7;speed=0;idleTime=activeTime=0;
    pack.forEach(f=>{
      const [x,z]=homes[f.i];
      pos(f).set(x,0,z);f.home={x,z};f.dir=f.i===0&&!race?-.214:pi;
      f.friend=false;f.tag.hidden=true;f.tag.className='pupTag';
      f.gesture='';f.age=0;f.vel=0;f.jump=0;f.order=0;f.dog.root.rotation.y=f.dir;
    });
    leash.reset(!race&&chapter<0);story.reset(chapter);
    if(story.active){startView=false;pitch=.241;cameraArm=5.53}
    for(const t of [...hazards,...tokens])t.group.visible=!story.active;
    for(const s of sparkles)s.o.visible=false;
    $('#toast').hidden=true;labelUI();
    if(race)note(tr('Find three friends and collect gold paws!','친구 세 마리와 금빛 발바닥을 찾아요!'));
    update(0);
  }
  function open(){
    if(mode==='race')return;
    clearTimeout(idle);life.go(0);clearTimeout(idle);
    bay.hidden=false;document.body.classList.add('inCity');
    try{
      if(!initialized)boot();
      resize();labelUI();last=performance.now();
      cancelAnimationFrame(frame);frame=requestAnimationFrame(loop);
    }catch(error){
      console.error(error);bay.hidden=true;document.body.classList.remove('inCity');
      say(tr('3D needs WebGL. The club is open!','3D에는 WebGL이 필요해요. 훈련소에서 놀아요!'));
      timeout();
    }
  }
  function showMenu(focus=true){
    dialog.close();closeCast();clearTimeout(idle);
    if(initialized){
      resetWorld();
      // No pickup, leash prompt or game clock belongs in the title scene.
      leash.reset(false);
      for(const t of [...hazards,...tokens])t.group.visible=false;
    }else document.body.classList.add('inCity');
    menu.show(focus);
  }
  function requestMenu(){
    if(story.active||(!timed&&!score3&&!met)){showMenu();return}
    modal(timed?tr('End this rally?','랠리를 중단할까요?'):tr('End this walk?','산책을 마칠까요?'),
      tr('This run’s points and friends will reset. Care and lessons stay.','이번 산책의 점수와 친구가 초기화돼요. 돌봄과 손짓은 유지돼요.'),
      [[tr('Continue','계속하기'),null,'blue'],[tr('Main menu','메인 메뉴'),showMenu]]);
  }
  function enterCity(adventure){
    resetWorld();last=performance.now();
    draw();
    if(adventure){fromMenu=true;story.intro(showMenu)}
  }
  function leave(i=0){
    if(timed)return;
    cancelAnimationFrame(frame);clearInputs();closeCast();dialog.close();
    bay.hidden=true;document.body.classList.remove('inCity');life.go(i);
    if(i===3&&life.stats.health<100)$('#actions [data-tool="3"]').click();
    if(i===0)say(tr('Teach me a sign. Use 3D Bay to return!','손짓을 가르친 뒤 3D 도시로 돌아와요!'));
    paint();timeout();
  }
  function clearInputs(){
    keys.clear();stickX=stickY=0;navTouch=drag=target3=null;
    $('#walkPad i').style.transform='none';if(aim)aim.visible=false;
  }
  function particles(p,count=12){
    if(Motion.reduced.matches)return;
    for(let i=0;i<count;i++){
      const s=sparkles.find(it=>!it.o.visible);if(!s)break;
      s.age=0;s.o.visible=true;s.o.position.set(p.x,p.y+.64,p.z);
      s.angle=i*2.4;s.v=1+Math.random()*2.4;
    }
  }
  function act3(f,action){
    f.gesture=action;f.age=0;
    if(action==='jump'&&!f.jump){f.vel=6.25;f.jump=.01}
  }
  function jump(){
    if(player.jump>0)return;
    for(const f of pack)if(f===player||f.friend&&!outing.active)act3(f,'jump');
    Foley.effect('jump');
  }
  function fetch(){
    if(ballPath)return;
    startView=false;
    const p=pos(player),dx=-Math.sin(heading),dz=-Math.cos(heading);
    let len=.5;
    while(len<8&&!world.blocked(p.x+dx*(len+.2),p.z+dz*(len+.2),.25))len+=.2;
    if(len<2){note(tr('Aim toward the open path.','넓은 길 쪽을 바라봐요.'));return}
    ballPath={age:0,from:p.clone(),to:new T.Vector3(p.x+dx*len,0,p.z+dz*len),carry:false,friend:pack.find(f=>f.friend)||player};
    ballPath.to.y=world.ground(ballPath.to.x,ballPath.to.z);
    ball.visible=true;Foley.effect('ball');
    note(ballPath.friend===player?tr('Catch the ball!','공을 잡아 와요!'):tr(...names[ballPath.friend.i])+tr(' is chasing it!','가 공을 쫓아가요!'),1.3);
  }
  function pet(f=player){
    if(f.gesture==='pet'&&f.age<.38)return;
    act3(f,'pet');life.change({bond:2});Foley.effect('brush');
    note(tr(...names[f.i])+tr(' loves that!',' ♥')+'  ·  '+tr('Bond ','친밀도 ')+life.stats.bond,1.2);
  }
  // A dog can follow a scent between shops. Search half-metre cells only on request.
  const prints=[];
  let scent=[],smellUntil=0,tracking=null;
  function scentPath(start,goal){
    const ox=2*world.rx,oz=2*world.rz,stride=2*ox+1,n=stride*(2*oz+1);
    const cell=(x,z)=>Math.round(2*x)+ox+stride*(Math.round(z*2)+oz);
    const wx=i=>(i%stride-ox)/2,wz=i=>(Math.floor(i/stride)-oz)/2;
    const parent=new Int32Array(n).fill(-1),queue=new Int32Array(n);
    const source=cell(start.x,start.z);
    let count=1,best=source,closest=Infinity;
    queue[0]=source;parent[source]=source;
    const hazardsHere=hazards.filter(f=>f.group.visible);
    for(let i=0;i<count;i++){
      const k=queue[i],x=wx(k),z=wz(k),elevation=world.ground(x,z);
      const gap=Math.hypot(goal.x-x,goal.z-z);
      if(gap<closest){best=k;closest=gap}
      if(gap<.6)break;
      for(const step of [stride,-stride,1,-1,stride+1,stride-1,1-stride,-stride-1]){
        const j=k+step;
        if(parent[j]!==-1)continue;
        const a=wx(j),b=wz(j);
        if(Math.abs(a-x)>.51||world.blocked(a,b,.48)||world.ground(a,b)>elevation+.76)continue;
        if(hazardsHere.some(f=>Math.hypot(f.x-a,f.z-b)<1.8&&Math.hypot(f.x-a,f.z-b)<Math.hypot(f.x-x,f.z-z)))continue;
        parent[j]=k;queue[count++]=j;
      }
    }
    const route=[];
    for(let k=best;k!==source;k=parent[k])route.push({x:wx(k),z:wz(k)});
    return route.reverse();
  }
  function clearScent(){
    tracking=null;scent=[];smellUntil=0;
    for(const mark of prints)mark.visible=false;
  }
  function closestFriend(){
    return pack.slice(1).filter(f=>!f.friend).sort((a,b)=>distance(pos(a),pos(player))-distance(pos(b),pos(player)))[0];
  }
  function sniff(){
    if(story.active&&story.sniff())return;
    if(!story.active&&(food||near)){interact();return}
    if(met===3&&!combo){signs();return}
    const p=pos(player),pal=story.active?null:closestFriend();
    const goal=story.active?story.trailGoal():pal?pos(pal):tokens.filter(t=>t.group.visible).sort((a,b)=>distance(a,p)-distance(b,p))[0];
    if(!goal){note(tr('You found every paw!','발바닥을 모두 찾았어요!'));return}
    clearScent();tracking=pal||goal;scent=scentPath(p,goal);smellUntil=clock+9;
    startView=false;
    if(scent.length)player.dir=Math.atan2(scent[0].x-p.x,scent[0].z-p.z);
    act3(player,'sniff');Foley.effect('sniff');
    note(pal?tr('Follow the scent to ','냄새를 따라가요 · ')+tr(...names[pal.i]):tr('Follow the paw prints!','발자국을 따라가요!'),1.4);
    if(!prints.length){
      const tex=tools.texture(128,128,(ctx)=>{
        const dot=(x,y,r)=>{ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.stroke();ctx.fill()};
        ctx.strokeStyle='#194688';ctx.lineWidth=8;ctx.fillStyle='#84ffff';
        dot(64,80,27);dot(25,51,11);dot(51,30,11);dot(79,30,11);dot(104,51,11);
      });
      const mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false});
      const plane=new T.PlaneGeometry(.65,.65);plane.rotateX(-pi/2);
      for(let i=0;i<55;i++){
        const mark=tools.mesh(scene,plane,mat,0,0,0);
        mark.visible=mark.castShadow=mark.receiveShadow=false;prints.push(mark);
      }
    }
    for(let i=0;i<prints.length&&i*2<scent.length;i++){
      const at=scent[i*2],prev=scent[i*2-1]||p,mark=prints[i];
      mark.position.set(at.x,world.ground(at.x,at.z)+.073,at.z);
      mark.rotation.y=Math.atan2(prev.x-at.x,prev.z-at.z);
      mark.visible=true;
    }
  }
  function scentStep(){
    if(!tracking)return;
    if(clock>smellUntil||tracking.friend||tracking.group?.visible===false){clearScent();return}
    for(let i=0;i<prints.length;i++){
      const mark=prints[i];if(!mark.visible)continue;
      const wave=Motion.reduced.matches?0:.15*Math.sin(clock*6-i*1.3);
      mark.scale.setScalar(1+wave);
      mark.material.opacity=Math.min(1,(smellUntil-clock)*2);
    }
  }
  function interact(){
    if(story.active){story.interact();return}
    if(food){
      food.group.visible=false;food=null;foodTime=0;
      score3+=5;act3(player,'wave');Foley.effect('pop');
      note(tr('Left it! +5','잘 참았어! +5'));return;
    }
    if(!near){pet();return}
    greet(near);
  }
  function greet(f){
    f.friend=true;met++;f.order=met;f.tag.classList.add('met');
    score3+=30;life.change({bond:8});act3(f,'greet');act3(player,'wave');particles(pos(f),22);
    Foley.effect('pop');near=null;
    note(met===3?tr('All together! Try a sign.','모두 모였어요! 손짓을 보여 주세요.'):tr(...names[f.i])+tr(' joined! +30',' 합류! +30'));
  }
  function move(f,dx,dz,dt,amount){
    const p=pos(f),len=Math.hypot(dx,dz);
    if(len<.005||!amount)return 0;
    const step=Math.min(len,dt*amount);
    const ax=dx/len*step,az=dz/len*step;
    const oldX=p.x,oldZ=p.z;
    const can=(x,z)=>(!outing?.active||z<=12.15)&&!world.blocked(x,z)&&world.ground(x,z)<=p.y+f.jump+.25;
    if(can(p.x+ax,p.z))p.x+=ax;
    if(can(p.x,p.z+az))p.z+=az;
    const h=world.ground(p.x,p.z);
    if(h!==p.y){
      f.jump=Math.max(.001,f.jump+p.y-h);p.y=h;
    }
    f.dir+=delta(f.dir,Math.atan2(dx,dz))*Math.min(1,dt*14);
    return Math.hypot(p.x-oldX,p.z-oldZ)/Math.max(.001,dt);
  }
  function seek(f,goal,dt,rate,stop=.2){
    const p=pos(f),dx=goal.x-p.x,dz=goal.z-p.z;
    if(Math.hypot(dx,dz)<stop)return 0;
    const v=move(f,dx,dz,dt,rate);
    if(dt>.002&&v<.15&&f!==player&&!f.jump)act3(f,'jump');
    return v;
  }
  function updatePlayer(dt){
    const p=pos(player);
    const horiz=(+keys.has('KeyD')||+keys.has('ArrowRight'))-(+keys.has('KeyA')||+keys.has('ArrowLeft'))+stickX;
    const forward=(+keys.has('KeyW')||+keys.has('ArrowUp'))-(+keys.has('KeyS')||+keys.has('ArrowDown'))-stickY;
    const mag=Math.hypot(horiz,forward);
    const dx=mag>.06?horiz*Math.cos(heading)-forward*Math.sin(heading):target3?target3.x-p.x:0;
    const dz=mag>.06?-horiz*Math.sin(heading)-forward*Math.cos(heading):target3?target3.z-p.z:0;
    const x=p.x,z=p.z;
    if(!outing.active&&leash.motion(dt,dx,dz,!food&&!player.jump&&!ballPath)){
      speed=Math.hypot(p.x-x,p.z-z)/Math.max(dt,.001);
      startView=false;target3=null;
    }else if(mag>.06){
      idleTime=0;
      startView=false;target3=null;
      const dir=heading,step=(keys.has('ShiftLeft')||keys.has('ShiftRight')||Math.abs(stickY)>.87?7.7:4.6)*Math.min(1,mag);
      speed=move(player,horiz*Math.cos(dir)-forward*Math.sin(dir),-horiz*Math.sin(dir)-forward*Math.cos(dir),dt,step);
    }else if(ballPath?.friend===player){
      speed=ballPath.age<.29?0:seek(player,ballPath.carry?ballPath.from:ballPath.to,dt,6.8,.45);
    }else if(target3){
      speed=seek(player,target3,dt,5,.22);
      if(speed<.1)target3=null;
    }else speed=0;
    aim.visible=!!target3;
    if(speed>.1){
      if(!crumbs.length||distance(p,crumbs[0])>.32)crumbs.unshift(p.clone());
      if(crumbs.length>40)crumbs.pop();
      if(Math.floor(activeTime*3.9)!==Math.floor((activeTime+dt)*3.9))Foley.effect('step');
    }
    activeTime+=dt;
  }
  function updatePack(dt){
    const p=pos(player);near=null;
    for(const f of pack){
      let v=speed;
      const fp=pos(f);
      if(f!==player&&(story.active||outing.active))continue;
      if(f!==player){
        const d=distance(p,fp);
        if(ballPath?.friend===f)v=seek(f,ballPath.carry?p:ballPath.to,dt,7.1,ballPath.carry?1.4:.25);
        else if(!f.friend){
          const t=clock*.72+f.i*2.4;
          const goal={x:f.home.x+Math.cos(t)*.77,z:f.home.z+Math.sin(t*1.2)*.7};
          v=d>2.65?seek(f,goal,dt,1.32,.1):0;
          if(d<=2.7&&(!near||d<distance(pos(near),p)))near=f;
        }else{
          const side=[0,1.94,-1.94,3.72][f.order];
          const guide=crumbs[f.order+1]||p;
          const gx=speed>.1?guide.x:p.x,gz=speed>.1?guide.z:p.z;
          const goal={x:gx+Math.cos(heading)*side-Math.sin(heading)*.38,
            z:gz-Math.sin(heading)*side-Math.cos(heading)*.38};
          const blocked=world.blocked(goal.x,goal.z);
          v=seek(f,blocked?(crumbs[f.order*5]||p):goal,dt,Math.min(8.1,2.7+d),blocked?1.65:.12);
          if(d>11){
            const sample=crumbs[Math.min(8+f.order*3,crumbs.length-1)];
            if(sample)fp.copy(sample);
          }
        }
        // Keep companions out of Pip's silhouette and each other's space.
        for(const other of pack){
          if(other===f||other.i>=f.i)continue;
          const op=pos(other),gap=distance(fp,op);
          if(gap>=1.67)continue;
          const offset=(1.67-gap)*Math.min(1,dt*13);
          const x=fp.x+(gap>.001?(fp.x-op.x)/gap:1)*offset,z=fp.z+(gap>.001?(fp.z-op.z)/gap:0)*offset;
          if(!world.blocked(x,z)&&world.ground(x,z)===fp.y){fp.x=x;fp.z=z}
        }
        if(v<.05)f.dir+=delta(f.dir,Math.atan2(p.x-fp.x,p.z-fp.z))*Math.min(1,dt*5);
      }
      if(formation>0&&(f===player||f.friend)){f.dir+=delta(f.dir,heading)*Math.min(1,dt*13)}
      else if(v<.2&&f.age<1.65&&['wave','greet','pet'].includes(f.gesture)){
        f.dir+=delta(f.dir,heading+(f.order%2?-.14:.14))*Math.min(1,dt*11);
      }
      f.age+=dt;
      if(f.jump>0){
        f.vel-=13.2*dt;f.jump=Math.max(0,f.jump+f.vel*dt);
        if(!f.jump){f.vel=0;if(f===player)particles(p,5)}
      }
      f.heart.visible=f.gesture==='pet'&&f.age<1.22;
      if(f.heart.visible){
        const ease=Motion.reduced.matches?.45:Math.sin(f.age*pi/1.22);
        f.heart.position.set(.52,2.04+f.jump+ease*.34,0);
        f.heart.scale.setScalar(.21+.37*ease);f.heart.material.opacity=Math.min(1,3*ease);
      }
      f.dog.root.rotation.y=f.dir;
      f.dog.animate(clock+f.i,dt,v,f.jump,f.gesture,f.age,f===player&&life.stats.health<100);
    }
  }
  function updateBall(dt){
    const b=ballPath;if(!b)return;
    b.age+=dt;
    const u=clamp(b.age/.88,0,1);
    if(!b.carry){
      ball.position.lerpVectors(b.from,b.to,u);
      ball.position.y+=.22+1.4*(1-u)+u*(1-u)*7.6;
      if(u===1)ball.position.y+=.43*Math.abs(Math.sin((b.age-.88)*9))*Math.exp(-3*(b.age-.88));
      ball.rotation.x+=dt*8;
      if(u===1&&distance(ball.position,pos(b.friend))<1.12){b.carry=true;Foley.effect('pop');particles(ball.position,8)}
    }else{
      ball.position.set(0,-.167,.755);
      b.friend.dog.head.localToWorld(ball.position);
      if(distance(pos(b.friend),b.friend===player?b.from:pos(player))<(b.friend===player?.75:1.72)){
        life.change({bond:3,energy:-3});ball.visible=false;ballPath=null;
        note(tr('Brought it back!','공을 물고 돌아왔어!'));act3(b.friend,'greet');
      }
    }
    if(b.age>7&&ballPath){ball.visible=false;ballPath=null;note(tr('Try an open stretch.','넓은 길에서 다시 던져 봐요.'))}
  }
  function updateItems(dt){
    const p=pos(player);
    for(const t of tokens){
      if(!t.group.visible)continue;
      // Keep the side camera clear while preserving every uncollected token.
      t.group.scale.setScalar(leash.active?0:1);
      t.group.rotation.y=clock*2+t.x;
      t.group.position.y=t.base+.128*Math.sin(clock*3+t.z);
      if(distance(t,p)<.94&&Math.abs(t.group.position.y-p.y-player.jump)<1.22){
        score3+=10;t.group.visible=false;particles(t.group.position);Foley.effect('pop');
      }
    }
    const old=food;
    food=null;
    for(const h of hazards){
      if(!h.group.visible)continue;
      h.alert.position.y=.77+.086*Math.cos(clock*5);
      if(distance(h,p)<1.68&&player.jump<.48)food=h;
    }
    if(food!==old)foodTime=0;
    if(food){
      foodTime+=dt;
      if(foodTime<.08)act3(player,'sniff');
      note(tr('Scraps! Leave it or move away ','길거리 음식! 피하거나 먹지 마! ')+(Math.max(0,2.5-foodTime)).toFixed(1),.18,true);
      if(foodTime>=2.5){
        food.group.visible=false;food=null;score3-=15;
        life.change({health:-20,energy:-8});Foley.effect('bite');
        note(tr('Tummy ache! −15 pts · Club → Clinic','배탈! −15점 · 훈련소 → 동물병원'),3.25,true);
      }
    }
    for(const s of sparkles)if(s.o.visible){
      const u=s.age+=dt;
      s.o.position.x+=Math.cos(s.angle)*dt*s.v;s.o.position.z+=Math.sin(s.angle)*dt*s.v;
      s.o.position.y+=dt*(s.v+1.8-10*u);s.o.rotation.z=u*10;
      if(u>.73)s.o.visible=false;
    }
  }
  function updateCamera(dt){
    const p=pos(player);
    const narrow=camera.aspect<.83;
    const angle=heading+(startView&&!Motion.reduced.matches?.064*Math.sin(clock*.52):0);
    const ideal=outing.active?(outing.hunting?5.38:narrow?9.7:8.4):leash.active?6.6:story.active?(narrow?7.69:story.stage<=8?6.74:5.85):startView?(narrow?5.15:4.25):(narrow?7.3+met*1.29:6.15+met*.32);
    let arm=ideal;
    // Shorten the camera arm before a wall gets between Pip and the lens.
    for(let i=.3;i<=ideal;i+=.18){
      const x=p.x+Math.sin(angle)*i,z=p.z+Math.cos(angle)*i;
      const inSight=w=>Math.abs(x-w.x)<w.camX&&Math.abs(z-w.z)<w.camZ&&w.h>p.y+1+i*pitch;
      if(world.walls.some(inSight)||world.here.occluders?.some(inSight)){
        arm=Math.max(.9,i-.2);break;
      }
    }
    cameraArm=arm<cameraArm?arm:mix(cameraArm,arm,1-Math.exp(-dt*5));
    const focus=p.y+(outing.active?1.6:story.active?1.45:startView?1.10:1.03)+player.jump*.32;
    const tilt=tracking&&!Motion.reduced.matches?Math.min(1,(9+clock-smellUntil)*2,(smellUntil-clock)*2):0;
    const elev=focus+tilt+(startView?1.12:cameraArm*pitch+.44)+Math.max(0,3.7-cameraArm)*1.18;
    camera.position.set(p.x+Math.sin(angle)*cameraArm,elev,p.z+Math.cos(angle)*cameraArm);
    camera.lookAt(p.x,focus,p.z);
    if(story.eyes&&!leash.active){
      const sway=Motion.reduced.matches?0:Math.sin(player.dog.phase*2)*Math.min(speed*.007,.039);
      const h=p.y+1.24+player.jump+sway;
      camera.position.set(p.x,h,p.z);
      camera.lookAt(p.x-Math.sin(heading),h+.06-pitch,p.z-Math.cos(heading));
    }
    leash.sideView(camera);
    if(story.cinematic)story.cameraShot(camera,heading);
    camera.updateMatrixWorld();
    for(const f of pack.slice(1)){
      const ndc=pos(f).clone();
      ndc.y+=2.35+f.jump;ndc.project(camera);
      const show=ndc.z<=1&&ndc.z>0&&Math.abs(ndc.x)<.93&&Math.abs(ndc.y)<.8&&distance(p,pos(f))<15;
      const edge=(ndc.y>.54&&Math.abs(ndc.x)>.48)||(ndc.y<-.61&&Math.abs(ndc.x)>.3);
      f.tag.hidden=!f.dog.root.visible||story.cinematic||leash.active||!show||edge||dialog.open;
      if(show)f.tag.style.transform='translate(-50%,-100%) translate('+Math.round((ndc.x+1)*bay.clientWidth/2)+'px,'+Math.round((1-ndc.y)*bay.clientHeight/2)+'px)';
    }
  }
  function miniMap(){
    const c=map;
    c.resetTransform();c.fillStyle='#68c5df';c.fillRect(0,0,336,336);
    c.translate(168,168);const factor=world.id?3.67:5.38;c.scale(factor,factor);
    if(world.here.paint)world.here.paint(c);
    else{
    c.fillStyle='#abdc83';c.fillRect(-24,-21,48,42);
    c.fillStyle='#ffdfa9';c.fillRect(-6,-21,12,42);
    for(const z of [-6,5,17])c.fillRect(-24,z-2.8,48,5.6);
    c.fillStyle='#b68463';c.fillRect(-24,-21,48,2.9);
    }
    c.fillStyle='#e27e5a';
    for(const w of world.walls)if(w.dx>2)c.fillRect(w.x-w.dx,w.z-w.dz,w.dx*2,w.dz*2);
    const spot=(p,r,fill,stroke)=>{
      c.beginPath();c.arc(p.x,p.z,r,0,tau);c.fillStyle=fill;c.fill();c.lineWidth=.35;c.strokeStyle=stroke;c.stroke();
    };
    for(const t of tokens)if(t.group.visible)spot(t,.62,'#ffe738','#c08504');
    for(const h of hazards)if(h.group.visible)spot(h,.76,'#f44735','#fff');
    for(const f of pack.slice(1))if(f.dog.root.visible)spot(pos(f),1.28,f.friend?'#21bb97':'#f45196','#fff');
    if(story.active){
      const point=story.target(),side=story.sidePoint;
      if(side)spot(side,world.id?1.93:1.29,'#ff5791','#ffffff');
      if(world.id)spot(point,3.06,'#fffcdc','#222c49');
      spot(point,world.id?2.26:1.5,story.detour?'#ff5791':'#ffc138','#252345');
    }
    if(scent.length){
      c.beginPath();for(const v of scent)c.lineTo(v.x,v.z);
      c.strokeStyle='#135bc8';c.lineWidth=.58;c.stroke();
    }
    const p=pos(player);
    c.translate(p.x,p.z);c.rotate(heading);if(world.id)c.scale(1.9,1.9);
    c.beginPath();c.moveTo(0,-2.7);c.lineTo(1.8,1.75);c.lineTo(0,1);c.lineTo(-1.8,1.75);c.closePath();
    c.fillStyle='#1b50dd';c.fill();c.lineWidth=.55;c.strokeStyle='#fff';c.stroke();
  }
  let audience=null,castTick=0,castDraw=0,castBest=[];
  function closeCast(){
    if(audience&&!audience.closed)audience.close();
    audience=null;
  }
  function cast(){
    if(audience&&!audience.closed){audience.focus();return}
    const win=window.open('','pawcall-bay-display','popup,width=1180,height=735');
    if(!win){note(tr('Allow the display pop-up.','관전 화면 팝업을 허용해 주세요.'));return}
    audience=win;const doc=win.document;
    doc.title='Pawcall · Sunpaw Bay Live';
    doc.body.innerHTML='<style>body{margin:0;background:#0e2d4f;color:white;font:800 clamp(18px,2vw,38px)/1.35 system-ui;display:grid;grid-template-columns:3.3fr 1fr;height:100vh;align-items:center}video,canvas{display:block;width:100%;max-height:100vh}aside{padding:6%}b{color:#ffda55}h2{font-size:1.15em}h1{font-size:2.7em;margin:.2em 0;color:#ffda55}p{background:#224771;border-radius:12px;padding:.36em}</style><main></main><aside><b>Pawcall LIVE</b><h2 id="timeCast"></h2><h1 id="ptsCast"></h1><div id="friendCast"></div><h2 id="topCast"></h2><div id="listCast"></div></aside>';
    const screen=doc.createElement('canvas');
    screen.width=screen.height=0;doc.querySelector('main').append(screen);
    castDraw=0;
    castBest=scores();castTick=0;
  }
  function broadcast(fresh=false){
    if(!audience)return;
    if(audience.closed){closeCast();return}
    let d;
    try{d=audience.document}catch{audience=null;return}
    const cv=d.querySelector('canvas');
    if(!cv||!d.getElementById('ptsCast')){audience=null;return}
    // The WebGL drawing buffer is valid during this render callback.
    const pad=dialog.open&&$('#citySign');
    if((fresh||pad)&&performance.now()-castDraw>=40){
      castDraw=performance.now();
      const w=Math.min(1440,view.width),h=Math.round(w*view.height/view.width);
      if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
      const ctx=cv.getContext('2d',{alpha:false});
      if(pad){
        ctx.fillStyle='#eff6ff';ctx.fillRect(0,0,w,h);
        const size=Math.min(w,h*2)*.93;
        ctx.drawImage(pad,(w-size)/2,(h-size/2)/2,size,size/2);
      }else ctx.drawImage(view,0,0,w,h);
    }
    if(performance.now()-castTick<120)return;
    castTick=performance.now();
    d.getElementById('timeCast').textContent=timed?Math.ceil(remaining)+tr('s left','초 남음'):tr('Sunpaw Bay','해솔항');
    d.getElementById('ptsCast').textContent=score3;
    d.getElementById('friendCast').textContent=tr('Friends ','친구 ')+met+' / 3';
    d.getElementById('topCast').textContent=tr('Daily top 3','오늘의 상위 3명');
    d.getElementById('listCast').innerHTML=castBest.length?castBest.map((x,i)=>'<p>#'+(i+1)+'　'+x+'</p>').join(''):tr('Start a rally','첫 랠리에 도전하세요');
  }
  window.addEventListener('pagehide',closeCast);
  function hud(){
    text('#health3',life.stats.health);text('#stars3',score3);
    text('#friendsCount',tr('Pals ','친구 ')+met+'/3');
    $('#sign3').classList.toggle('gold',met===3&&!combo);
    if(story.active)story.hud(heading);
    else{
    const meet=food?tr('Leave it!','먹지 마!'):near?tr('Say hi','인사하기'):tr('Pet Pip','쓰다듬기');
    if($('#meet3').dataset.action!==meet){
      $('#meet3').dataset.action=meet;button('#meet3',meet,'E');
    }
    const goal=closestFriend();
    const quest=food?tr('Get away from the red circle!','빨간 원을 벗어나요!'):
      near?tr('Meet ','반갑게 인사해요 · ')+tr(...names[near.i]):
      goal?tr('Find ','찾아가기 · ')+tr(...names[goal.i])+'  ·  '+tr(...destination[goal.i-1])+'  '+Math.ceil(distance(pos(goal),pos(player)))+'m':
      !combo?tr('Draw a pack sign  +50','손짓으로 다 같이 재주 부리기  +50'):tr('Collect gold paws!','금빛 발바닥을 모아요!');
    text('#quest3',quest);
    text('#nose3',food?tr('Leave it!','먹지 마!'):near?tr('Say hi','인사하기'):met===3&&!combo?tr('Draw sign','손짓'):tr('Sniff','냄새 맡기'));
    }
    if(clock>=toastUntil)$('#toast').hidden=true;
    if(timed)text('#runTime',Math.ceil(remaining)+tr('s','초'));
    if(story.ending)return;
    if(clock-lastMap>.077||lastMap===0){miniMap();lastMap=clock}
  }
  function update(dt){
    clock+=dt;formation=Math.max(0,formation-dt);
    if(outing.active){
      updatePlayer(dt);updatePack(dt);updateItems(dt);
      world.update(clock,dt,pack);outing.tick(clock,dt,heading);
      if(clock>=toastUntil)$('#toast').hidden=true;
      updateCamera(dt);return;
    }
    if(!story.ending){
      if(story.busy)speed=0;else updatePlayer(dt);
      leash.update(clock,dt);updatePack(dt);updateBall(dt);scentStep();
    }
    updateItems(dt);world.update(clock,dt,pack);
    story.update(dt,clock,camera,heading,speed);
    world.daylight(story.active?Math.min(1,.12+.11*story.stage):timed?clamp((40-remaining)/24,0,1):.5-.5*Math.cos(activeTime*.057));
    if(timed){
      remaining=Math.max(0,remaining-dt);
      if(remaining<=.00001)finishRace();
    }
    updateCamera(dt);hud();
  }
  function handoff(){
    if(checked())resetWorld();
    else reset(); // Clears volatile club lessons, then trainerreset restores the city.
  }
  function loop(now){
    if(!active())return;
    const elapsed=Math.max(0,(now-last)/1000);last=now;
    if(menu?.active()||menu?.inArcade()){
      if(menu.active()&&!document.hidden&&!Motion.reduced.matches)menu.render(Math.min(elapsed,.1));
      frame=requestAnimationFrame(loop);return;
    }
    if(!document.hidden&&!dialog.open){
      const gap=Math.min(elapsed,.25);
      let left=gap;
      while(left>.00001&&!dialog.open){const step=Math.min(.038,left);update(step);left-=step}
      if(timed&&elapsed>gap)remaining=Math.max(0,remaining-(elapsed-gap));
      if(!timed&&!story.active&&!outing.active&&!checked()&&(idleTime+=elapsed)>75){handoff()}
      draw();broadcast(true);
    }
    if(timed&&dialog.open&&!document.hidden){
      remaining=Math.max(0,remaining-elapsed);
      if($('#signTime'))text('#signTime',Math.ceil(remaining)+tr('s left','초 남음'));
      if(remaining<=0){finishRace();draw();broadcast(true)}
      else broadcast();
    }
    if(dialog.open&&document.querySelector('#bayBox .stages')&&!document.hidden){
      // Preview the sunset on the pier while preserving the existing walk.
      const dog=player.dog,point=pos(player).clone(),angle=dog.root.rotation.y;
      const slim=camera.aspect<1.12;
      world.daylight(.88);world.update(now*.001,0,pack);
      dog.root.position.set(1.75,0,-19.11);
      dog.root.rotation.y=-.343;
      dog.animate(now*.001,.016,0);
      camera.position.set(1.15,slim?2.5:1.58,slim?-14.6:-15.722);
      camera.lookAt(slim?1.7:.388,slim?.18:1.065,-19.11);
      draw(true);
      dog.root.position.copy(point);dog.root.rotation.y=angle;
    }
    if(!timed&&dialog.open&&!roundOver)broadcast();
    if(!roundOver&&!story.active&&dialog.open&&!$('#bayBox .stages')&&!checked()&&(idleTime+=elapsed)>75){dialog.close();handoff()}
    if(roundOver&&dialog.open&&(autoTime-=elapsed)<0){dialog.close();handoff()}
    frame=requestAnimationFrame(loop);
  }
  function modal(title,detail,buttons,content=''){
    clearInputs();
    text('#cityTitle',title);text('#cityHelp',detail);
    $('#cityContent').innerHTML=content;
    const actions=$('#cityBtns');actions.replaceChildren();
    for(const [label,fn,style] of buttons){
      const b=document.createElement('button');b.textContent=label;b.className=style||'';
      b.onclick=()=>{dialog.close();fn?.()};
      actions.append(b);
    }
    if(!dialog.open)dialog.showModal();
  }
  function finishRace(){
    if(roundOver)return;
    timed=false;roundOver=true;autoTime=15;
    const ranks=[...scores(),score3].sort((a,b)=>b-a).slice(0,3);
    castBest=ranks;castTick=0;
    records=ranks.map(points=>({points,day:new Date().toDateString()}));
    try{localStorage.setItem(rankKey,JSON.stringify({day:new Date().toDateString(),runs:ranks}))}catch{}
    modal(score3+tr(' points','점'),tr('Friends ','친구 ')+met+'/3 · '+tr('Daily top three','오늘의 상위 3명'),
      [[tr('Race again','다시 도전'),()=>resetWorld(true),'gold'],[tr('Explore','자유 산책'),()=>resetWorld()],...checked()?[]:[[tr('Next player','다음 참가자'),handoff]]],
      ranks.map((v,i)=>'<div class="cityRank"><b>#'+(i+1)+'</b><b>'+v+'</b></div>').join(''));
  }
  function guide(){
    const home=unified?[[tr('Main menu','메인 메뉴'),requestMenu]]:[];
    if(story.active){
      modal(tr('The Way Home','집으로 가는 발자국'),tr(
        'Use WASD or the stick to move. Drag to look. Follow the arrow, use R for tracks and E at the gold diamond. Space jumps. V switches cameras. Use B when a friend offers help. M opens the journal. Pink rings lead to side trips. Match J or K when a note reaches the ring.','WASD나 조이스틱으로 이동하고 드래그로 둘러봐요. 화살표와 R 발자국을 따라 금빛 마름모에 다가가 E로 조사해요. Space 점프 · V 시점 · B 친구 도움 · M 여행 지도 · 분홍 원에서 샛길 탐험 · 원에 박자가 닿을 때 J 또는 K'),
        [[tr('Continue','계속하기'),null,'blue'],[ko?'English':'한국어',toggleLanguage],[tr('Sound','효과음'),()=>$('#sound').click()],
         ...(unified?[[tr('Retry mission','미션 다시 하기'),restart]]:[]),[tr('Leave story','이야기 나가기'),story.exit],...home]);
      return;
    }
    modal(tr('Explore Sunpaw Bay','해솔항 산책 가이드'),tr(
      'Move with WASD, arrows, a tap or the thumbstick. Drag the street to look, or stroke a nearby dog. Shift to sprint. Press G for three friend games and a group photo.\nPink dots are dogs. Press R or Sniff for a trail. Get close and press E to say hi. Gold paws are worth 10, friends 30. Leave red scraps to earn 5.\nUse Q for your own sign. Perform together for 50 points. Jump up the wooden steps in Hill Park. The rally lasts 60 seconds.\nOn free walks, move away from a tempting biscuit, flowers or a dog. Choose J to stay or K to move on as a dot reaches the ring. Land at least 5 of 8 beats. The majority decides.',
      'WASD, 방향키, 화면 터치 또는 조이스틱으로 이동해요. 길을 드래그해 둘러보거나 강아지를 쓸어 주세요. Shift로 달려요. G로 친구 놀이 세 가지를 마치면 단체 사진을 찍어요.\n분홍 점은 강아지예요. R로 냄새를 따라가요. 가까이서 E로 인사하면 30점, 금빛 발바닥은 10점, 빨간 음식 피하기는 5점이에요.\nQ 손짓으로 친구 셋과 함께 재주를 부리면 50점이에요. 언덕 공원의 나무 발판도 올라갈 수 있어요. 랠리는 60초예요.\n자유 산책에서 간식, 꽃, 친구에게 다가갔다가 돌아서면 줄다리기가 시작돼요. 박자가 원에 닿으면 J 버티기 · K 끌고 가기. 8박 중 5박 이상 맞히면 더 많이 맞힌 쪽으로 가요.'),
      [[tr('Continue','계속하기'),null,'blue'],[tr('Live display ↗','관전 화면 ↗'),cast],[ko?'English':'한국어',toggleLanguage],
       [Motion.reduced.matches?tr('Full motion','전체 애니메이션'):tr('Less motion','동작 줄이기'),()=>$('#motionSwitch').click()],
       [tr('Sound ','효과음 ')+($('#sound').ariaPressed==='true'?tr('off','끄기'):tr('on','켜기')),()=>$('#sound').click()],
       ...(unified?[[tr('Restart','다시 시작'),restart]]:[]),...home]);
  }
  function toggleLanguage(){$('#locale').click();labelUI();if(story?.active)story.describe()}
  function signs(){
    if(story.active&&(!story.canSign||!story.ready())){
      note(tr('Approach the gold marker first.','금빛 표식으로 먼저 다가가요.'));return;
    }
    if(ballPath){note(tr('Wait for the ball.','공을 가져올 때까지 기다려요.'));return}
    const teaching=!samples.length;
    const actions=[[tr('Close','닫기')]];
    if(!timed&&!story.active)actions.unshift([tr('Train','훈련소'),()=>leave()]);
    modal(teaching?tr('Teach Pip to jump','점프 손짓 가르치기'):tr('A sign for the pack','다 같이 재주 부리기'),
      teaching?tr('Draw your own sign in one stroke. Then repeat it.','원하는 모양을 한 획으로 그리고, 한 번 더 그려 보세요.'):
      tr('Draw a sign you taught Pip.','핍에게 가르친 손짓을 한 획으로 그려요.'),actions,
      '<div id="citySamples">'+samples.map(s=>glyph(s.path,colors[s.action])).join('')+'</div><canvas id="citySign" width="640" height="320"></canvas><b id="signTime"></b>');
    const canvas=$('#citySign'),ctx=canvas.getContext('2d');
    let lines=[],input=null;
    const pt=e=>{const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*640/r.width,(e.clientY-r.top)*320/r.height]};
    canvas.onpointerdown=e=>{
      if(input!==null)return;
      input=e.pointerId;canvas.setPointerCapture(input);
      lines=[pt(e)];ctx.clearRect(0,0,640,320);ctx.beginPath();ctx.moveTo(...lines[0]);ctx.lineWidth=12;ctx.lineCap='round';ctx.strokeStyle='#214fca';
    };
    canvas.onpointermove=e=>{if(input===e.pointerId){const v=pt(e);lines.push(v);ctx.lineTo(...v);ctx.stroke()}};
    canvas.onpointercancel=()=>input=null;
    canvas.onpointerup=e=>{
      if(e.pointerId!==input)return;
      input=null;lines.push(pt(e));
      const vector=Cue.vector(lines);
      if(!samples.length){
        if(!vector||lines.length>513){text('#cityHelp',tr('Try a single clear stroke.','한 획으로 또렷하게 다시 그려 보세요.'));return}
        selected=0;commit(vector,lines);
        $('#citySamples').innerHTML=glyph(lines,colors[0]);
        text('#cityTitle',tr('One more time!','한 번 더!'));
        text('#cityHelp',tr('Pip learned Jump. Repeat your sign.','점프를 배웠어요. 같은 손짓을 다시 그려요.'));
        ctx.clearRect(0,0,640,320);return;
      }
      const answer=Cue.recognize(vector,examplesOf());
      if(!answer){text('#cityHelp',tr('One more time?','다시 한 번 보여 줄래요?'));return}
      dialog.close();const action=answer.action;
      if(story.active){
        if(action===0)jump();else act3(player,action===1?'greet':'wave');
        story.advance();return;
      }
      if(action===0)jump();
      else if(action===1)fetch();
      else for(const f of pack)if(f===player||f.friend)act3(f,'wave');
      const bonus=met===3&&!combo;
      if(bonus){score3+=50;combo=true}
      if(action!==1)formation=1.83;
      particles(pos(player),bonus?32:14);
      note(bonus?tr('Pack trick! +50','단체 재주 성공! +50'):nameOf(action)+'! ♥',1.7);
    };
  }
  function restart(){
    if(story.active){modal(tr('Retry this chapter?','이 장을 다시 할까요?'),tr('Return to its starting point.','이 장의 출발 지점으로 돌아가요.'),
      [[tr('Retry','다시 하기'),()=>resetWorld(false,story.stage),'gold'],[tr('Cancel','취소')]]);return}
    modal(tr('Start a new walk?','새 산책을 시작할까요?'),tr('Reset the pack and score. Lessons and care stay.','도시의 친구와 점수만 초기화해요. 손짓과 돌봄 기록은 유지돼요.'),
      [[tr('Reset','다시 시작'),()=>resetWorld(),'gold'],[tr('Cancel','취소')]]);
  }
  const bind=(selector,fn)=>$(selector).onclick=fn;
  bind('#games3',pickOuting);bind('#buddy3',()=>story.help());
  bind('#menu3',requestMenu);bind('#visit',open);bind('#help3',guide);bind('#bayLang',toggleLanguage);
  bind('#story3',()=>story.active?story.exit():story.intro());
  bind('#viewMode',()=>story.toggle());
  const throwOrCall=()=>story.active?story.call():fetch();
  bind('#race3',()=>resetWorld(true));bind('#reset3',restart);
  bind('#toClub',()=>leave(life.stats.health<100?3:0));
  bind('#nose3',sniff);bind('#meet3',interact);bind('#fetch3',throwOrCall);bind('#jump3',jump);bind('#sign3',signs);
  dialog.oncancel=e=>{
    if(fromMenu){e.preventDefault();showMenu();return}
    if(story.ending){e.preventDefault();return}if(roundOver){e.preventDefault();dialog.close();resetWorld()}};
  dialog.onclose=()=>{idleTime=0;last=performance.now()};
  const actions={KeyB:()=>story.help(),KeyG:pickOuting,KeyE:interact,KeyR:sniff,Space:jump,KeyF:throwOrCall,KeyV:()=>story.toggle(),KeyQ:signs,KeyH:guide,Escape:guide};
  const moveKeys=['KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
  window.addEventListener('keydown',e=>{
    if(e.defaultPrevented||menu?.active()||menu?.inArcade()||!active()||dialog.open||e.metaKey||e.ctrlKey||e.altKey)return;
    if(outing.active&&!moveKeys.includes(e.code)){
      const action={Escape:outing.leave,KeyE:outing.dig,KeyR:outing.sniff,Space:jump}[e.code];
      if(action){e.preventDefault();if(!e.repeat)action()}
      return;
    }
    if(leash.active){
      e.preventDefault();
      if(!e.repeat&&['KeyJ','KeyK'].includes(e.code))leash.tap(e.code==='KeyJ'?'hold':'pull');
      return;
    }
    if(story.busy||leash.moving)return;
    if(story.active&&e.code==='KeyM'&&!e.repeat){e.preventDefault();story.journal();return}
    if(!moveKeys.includes(e.code)&&!actions[e.code])return;
    e.preventDefault();idleTime=0;
    if(moveKeys.includes(e.code)){keys.add(e.code);return}
    if(!e.repeat)actions[e.code]();
  });
  window.addEventListener('keyup',e=>keys.delete(e.code));
  window.addEventListener('blur',clearInputs);
  document.addEventListener('visibilitychange',()=>{
    clearInputs();last=performance.now();
    if(document.hidden&&timed&&active())clearInputs();
  });
  bay.addEventListener('pointerdown',()=>idleTime=0);
  function pickedDog(e){
    const ndc={x:e.clientX/bay.clientWidth*2-1,y:1-e.clientY/bay.clientHeight*2};
    ray.setFromCamera(ndc,camera);
    const hit=ray.intersectObjects(pack.filter(f=>f.dog.root.visible).map(f=>f.dog.root),true).find(h=>h.object.isMesh&&!h.object.material.transparent);
    if(!hit)return;
    let obj=hit.object;
    while(obj.parent!==scene)obj=obj.parent;
    return pack.find(f=>f.dog.root===obj&&obj.visible);
  }
  view.onpointerdown=e=>{
    if(drag||story.busy||leash.active)return;
    view.setPointerCapture(e.pointerId);
    const dog=outing.active?null:pickedDog(e);
    const stroke=!story.active&&dog&&(dog===player||dog.friend&&distance(pos(player),pos(dog))<=4)?dog:null;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,turn:heading,angle:pitch,move:false,stroke};
  };
  view.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.move&&Math.hypot(dx,dy)<6)return;
    if(drag.stroke){
      drag.move=true;
      if(Math.hypot(dx,dy)>14){
        pet(drag.stroke);drag.x=e.clientX;drag.y=e.clientY;
      }
      return;
    }
    drag.move=true;startView=false;heading=drag.turn-dx*.007;pitch=clamp(drag.angle+dy*.004,.06,outing.hunting?1.55:1.15);
  };
  view.onpointerup=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    if(!drag.move){
      const dog=outing.active?null:pickedDog(e);
      if(outing.active)ray.setFromCamera({x:e.clientX/bay.clientWidth*2-1,y:1-e.clientY/bay.clientHeight*2},camera);
      if(dog){
        if(story.active&&story.ready())story.interact();
        else if(dog===player||dog.friend&&distance(pos(player),pos(dog))<=4)pet(dog);
        else if(dog===near)interact();
        else if(dog){startView=false;target3=pos(dog).clone()}
      }else{
        const goal=ray.ray.intersectPlane(groundPlane,new T.Vector3());
        if(goal){startView=false;target3=goal}
      }
      if(target3)aim.position.set(target3.x,.048,target3.z);
    }
    drag=null;
  };
  view.onlostpointercapture=()=>drag=null;
  const joy=$('#walkPad');
  function steer(e){
    if(e.pointerId!==navTouch)return;
    const r=joy.getBoundingClientRect(),dx=e.clientX-r.x-r.width*.5,dy=e.clientY-r.y-r.height*.5;
    const scale=Math.max(r.width*.35,Math.hypot(dx,dy));
    stickX=dx/scale;stickY=dy/scale;
    $('#walkPad i').style.transform='translate('+stickX*34+'px,'+stickY*34+'px)';
  }
  joy.onpointerdown=e=>{navTouch=e.pointerId;joy.setPointerCapture(navTouch);steer(e)};
  joy.onpointermove=steer;
  joy.onpointerup=joy.onpointercancel=joy.onlostpointercapture=()=>{navTouch=null;stickX=stickY=0;$('#walkPad i').style.transform='none'};
  window.addEventListener('resize',()=>{
    resize();
    if(menu?.active()){if(initialized){menu.layout();menu.render(0)}return}
    if(menu?.inArcade())return;
    // Changing the canvas dimensions clears its backing store, even while the game is paused.
    if(initialized&&active()&&!$('#bayBox .stages')){updateCamera(0);draw()}
  });
  window.addEventListener('trainerreset',()=>{if(initialized)resetWorld()});
  // QA and booth automation can inspect poses without access to mutable game objects.
  window.pawView=()=>initialized?{score:score3,met,combo,seconds:remaining,timed,
    outing:outing.view(camera),story:story.state(),leash:leash.status(),heading,scent:scent.length,bond:life.stats.bond,hazard:!!food,canMeet:near?.i,health:life.stats.health,throwing:!!ballPath,clock,
    dogs:pack.map(f=>({x:pos(f).x,z:pos(f).z,y:pos(f).y+f.jump,gesture:f.gesture,
      paw:f.dog.legs[0].p.rotation.x,wag:f.dog.tail.rotation.y,friend:!!f.friend})),
    width:renderer.domElement.width,frames:rendered}:null;
  if(document.documentElement.dataset.edition!=='animated'&&location.hash!=='#club')open();
  else labelUI();
  if(unified){
    menu=makeMainMenu({bay,story:initialized?story:null,outing,pack,world,camera,draw,enterCity,toggleLanguage,
      openClub(){
        document.body.classList.remove('inCity');
        paint();timeout();
      }});
    if(!initialized){
      // Without WebGL the club's city shortcut would only retry the failed renderer.
      const visit=$('#visit');
      const label=()=>visit.textContent=tr('Main menu','메인 메뉴');
      visit.onclick=()=>{if(mode!=='race'){life.go(0);showMenu()}};
      $('#locale').addEventListener('click',label);
      label();
    }
    if(!initialized||!['#story','#walk'].includes(location.hash))showMenu(false);
  }
  if(initialized&&(document.documentElement.dataset.edition==='story'||location.hash==='#story')){
    draw();story.intro();
  }
})();
