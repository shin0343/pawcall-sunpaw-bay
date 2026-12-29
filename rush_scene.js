// The same skinned dogs and harbor used in The Way Home. Three fixed camera lanes.
const Motion={reduced:matchMedia('(prefers-reduced-motion: reduce)')};
function packStage(view){
  const T=THREE,scene=new T.Scene(),camera=new T.PerspectiveCamera(49,1,.05,160);
  const renderer=new T.WebGLRenderer({canvas:view,antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
  const C=coastTools(T,scene),port=buildHarbor(T,scene,C),render=harborLens(T,renderer,scene,camera);
  const pack=[1,0,3].map(i=>({dog:C.dog(i)})),rings=[],sparks=[];
  const z=8.27;
  for(let i=0;i<3;i++){
    const g=C.group(scene);
    const base=C.tube(g,0x1d4174,0,.066,0,1,.132,1,56);
    const top=C.tube(g,0x286ead,0,.139,0,.986,.046,1,56);
    const stripe=C.ring(g,new T.MeshBasicMaterial({color:0xffebb4}),0,.158,0,.92,.033);
    stripe.rotation.x=Math.PI/2;
    const halo=C.ring(g,new T.MeshBasicMaterial({color:0x2ffff2,transparent:true,opacity:.93}),0,.194,0,1.01,.042);
    halo.rotation.x=Math.PI/2;
    base.castShadow=stripe.castShadow=halo.castShadow=false;
    top.material=top.material.clone();
    pack[i].dog.root.traverse(o=>o.castShadow=!!o.material?.vertexColors);
    rings.push({g,top,stripe,halo});
  }
  for(let i=0;i<32;i++){
    const m=C.oval(scene,[0x58fce6,0xffbd25,0xff875b,0xfffdf4][i%4],0,0,0,.048,.092,.043,7);
    m.castShadow=m.visible=false;sparks.push(m);
  }
  let depth,step,ratio,now=0;
  const marks=[-20,-20,-20],bad=[-20,-20,-20];
  function resize(){
    const w=view.clientWidth,h=view.clientHeight;
    ratio=w/h;
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.75,Math.sqrt(1638400/(w*h))));
    renderer.setSize(w,h,false);
    camera.aspect=ratio;
    const width=Math.max(6.23,4.98*ratio);
    depth=Math.max(5,Math.min(8.6,4.02/Math.min(1,ratio)));
    camera.fov=360/Math.PI*Math.atan(width/ratio/(2*depth));
    camera.position.set(0,2.02+Math.min(1.4,.65/ratio),z+depth);
    camera.lookAt(0,1.09+.217/Math.min(1,ratio),z);
    camera.updateProjectionMatrix();
    step=Math.min(2.83,width*.311);
    pack.forEach((p,i)=>{
      const x=(i-1)*step;
      p.dog.root.position.set(x,.165,z);
      rings[i].g.position.set(x,0,z);
      rings[i].g.scale.setScalar(Math.min(1.16,step*.462));
    });
    document.documentElement.style.setProperty('--space',100*step/width+'vw');
  }
  let trick='',since=-100;
  function respond(i,good,move=''){
    if(move){trick=move;since=now}
    for(let lane=0;lane<3;lane++)if(lane===i||i===-1)(good?marks:bad)[lane]=now;
  }
  function draw(dt,mode,lane,stop,progress){
    const gentle=Motion.reduced.matches;
    now+=dt;
    const t=gentle?0:now;
    port.daylight(.19+progress*.71);port.update(t,gentle?0:dt,pack);
    for(let i=0;i<3;i++){
      const {g,top,stripe,halo}=rings[i],p=pack[i].dog;
      const live=i===lane,age=now-marks[i],wrong=now-bad[i]<.5;
      const jump=gentle?0:age<.562?2.02*age*(1-age/.562):0;
      const wave=mode==='lobby'&&lane<0&&Math.floor(t/2.3)%3===i&&t%2.3<1.35;
      const sign=age<.74?'greet':wrong||live&&stop?'sniff':wave||live?'wave':'';
      const a=age<.74?age:wrong?now-bad[i]:wave?t%2.3:.59;
      p.root.rotation.y=(1-i)*.284+.054*Math.cos(t*2.4+i);
      const encore=trick==='encore',move=encore?['wave','spin','leap'][i]:trick;
      const elapsed=now-since-.174*i,beat=elapsed%1.34;
      if(mode==='echo'){
        p.root.rotation.y+=lane<0?0:(lane-i)*.16;
        p.animate(t+.59*i,dt,0,0,live?'wave':'',gentle?.67:.2+Math.min(.5,age)*1.75);
      }else if(!gentle&&trick&&elapsed>=0&&elapsed<(encore?5.36:2.68)){
        const u=Math.min(1,beat/1.03),turn=u*u*(3-2*u);
        if(move==='spin')p.root.rotation.y+=Math.PI*2*turn;
        const up=move==='leap'?.51:move==='spin'?.27:0;
        p.animate(t+.59*i,dt,0,4*up*u*(1-u),move==='wave'?'wave':'greet',beat);
      }else p.animate(t+.59*i,dt,0,jump,sign,a);
      top.material.color.set(live?(stop?0xb71c3f:0x00cb99):age<.68?0xffbb1e:0x2979bb);
      stripe.material.color.set(live?0xffffff:0xffe1a0);
      halo.visible=live||mode!=='echo'&&age<.562;
      halo.material.color.set(stop&&live?0xff3350:live?0x29ffe6:0xffcd37);
      halo.scale.setScalar(1+.06*Math.sin(t*13));
      for(let j=i;j<sparks.length;j+=3){
        const m=sparks[j],u=age/.72;
        m.visible=!gentle&&mode!=='echo'&&u<1;
        if(m.visible){
          const r=.34+u*.88;
          m.position.set(g.position.x+r*Math.cos(j*2.4),1.4+4*u*(1-u)+.41*Math.sin(j*8.1),z+r*Math.sin(j*2.4));
          m.rotation.z=t*5+j;m.scale.set(.047,.102,.039).multiplyScalar(1-u);
        }
      }
    }
    render(depth,.94);
  }
  resize();
  return {resize,respond,draw,clear(){trick='';marks.fill(-20);bad.fill(-20)}};
}
