// Sunpaw Bay. A central promenade connects the market to a working harbor.
function buildHarbor(T,scene,C){
  const {box,group,tube,oval,link,ring,texture,mesh,shade}=C;
  const pi=Math.PI, white=0xfff4da, navy=0x234363, green=0x36aa74, amber=0xffbd43;
  const {rounded}=landscapeTools(T,C);
  const town=group(scene),walls=[],boats=[],birds=[],steps=[],lights=[];
  let seed=37;
  function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  function block(x,z,w,d,h=9,clearX=.21,clearZ=.21){
    walls.push({x,z,dx:w/2,dz:d/2,h,camX:w/2+clearX,camZ:d/2+clearZ})
  }
  function sign(g,name,x,y,z,w,h,bg,fg='#fffade'){
    const map=texture(512,128,(ctx,W,H)=>{
      ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);ctx.fillStyle=fg;ctx.textAlign='center';
      ctx.font='900 74px Avenir Next, sans-serif';ctx.fillText(name,W*.5,91,472);
      ctx.strokeStyle=fg;ctx.lineWidth=5;ctx.strokeRect(9,9,W-18,H-18);
    });
    map.anisotropy=8;
    return mesh(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z);
  }
  // Sky, harbor haze and low-angle rim light
  scene.background=new T.Color(0x89dbfc);
  scene.fog=new T.FogExp2(0xb5ddf9,.0176);
  const hemi=new T.HemisphereLight(0xdceaff,0xfbd4b0,1.96);
  const sun=new T.DirectionalLight(0xffecd0,2.38);
  sun.position.set(17,32,-25);sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-31,right:31,top:31,bottom:-31,near:1,far:95});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(2048,2048);sun.shadow.radius=2.2;sun.shadow.normalBias=.016;sun.shadow.bias=-.00024;
  scene.add(hemi,sun);
  const rim=new T.DirectionalLight(0xffedd0,1.2);
  rim.position.set(-12,10,21);scene.add(rim);
  const coast=shoreMaterials(T,scene,town,C);
  const plants=plantHarbor(T,scene,town,C,coast.random);
  // Fade in lantern halos as sunset approaches.
  const glow=texture(64,64,(ctx,w,h)=>{
    const c=ctx.createRadialGradient(32,32,1,32,32,32);
    c.addColorStop(0,'#fffde7');c.addColorStop(.14,'#ffd770bf');c.addColorStop(.4,'#ff97443c');c.addColorStop(1,'#ff650000');
    ctx.fillStyle=c;ctx.fillRect(0,0,w,h);
  });
  const lamp=new T.SpriteMaterial({map:glow,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0});
  function light(g,x,y,z,r){
    const halo=new T.Sprite(lamp);halo.position.set(x,y,z);halo.scale.setScalar(r);
    g.add(halo);lights.push(halo);
  }
  const lateSun=new T.Color(0xff945d),noon=new T.Color(0xffecd0);
  const fogBlue=new T.Color(0xb5ddf9),fogPink=new T.Color(0xee9d91);
  const shadeBlue=new T.Color(0xdceaff),shadeLate=new T.Color(0xafaaff);
  const floorDay=new T.Color(0xfbd4b0),floorLate=new T.Color(0xffac96);
  function daylight(amount){
    const k=amount*amount*(3-2*amount);
    coast.light(k);rim.color.set(0xfff5ea).lerp(fogPink,k*.48);rim.intensity=1.26+.12*k;
    scene.fog.color.copy(fogBlue).lerp(fogPink,k);
    sun.color.copy(noon).lerp(lateSun,k);sun.intensity=2.4-.58*k;
    hemi.color.copy(shadeBlue).lerp(shadeLate,k);hemi.intensity=1.44-.16*k;
    hemi.groundColor.copy(floorDay).lerp(floorLate,k);
    lamp.opacity=k*.93;
    for(const halo of lights)halo.visible=k>.02;
  }
  skyline(T,town,C,rnd);
  box(town,0x867464,0,-.486,1,49,.89,45);
  for(const side of [-1,1]){
    for(const x of [5.1,5.46,5.94])box(town,0x96715a,x*side,.006,1,.06,.012,44);
    for(let j=0;j<88;j++){
      box(town,j%2?0xc29b73:0x8b6250,side*5.28,.006,j*.5-20.75,.29,.014,.47);
    }
  }
  // Individually colored facades, awnings, shop windows, upper floors.
  function shop(x,z,rotation,w,floors,wall,accent,label){
    const g=group(town,x,0,z);g.rotation.y=rotation;g.updateMatrix();
    const height=3.3+floors*2.6;
    const d=5.4;
    // Include the canopy and window boxes for the camera only. Paws fit underneath.
    const side=Math.abs(rotation)===pi/2;
    block(x,z,side?d:w,side?w:d,height+.4,side?1.33:.38,side?.38:1.33);
    box(g,wall,0,height/2,0,w,height,d).userData.finish='wall';
    box(g,white,0,3.13,0,w+.19,.14,d+.23);
    box(g,0xbf916b,0,.056,0,w+.19,.11,d+.23);
    for(const side of [-1,1]){
      tube(g,0x83594b,side*(w/2-.08),height/2,2.73,.069,height,1,16);
      for(let k=0;k<height;k+=1.25)tube(g,0xce9670,side*(w/2-.08),k,2.73,.085,.086);
    }
    box(g,accent,0,.28,0,w+.14,.56,d+.1);
    box(g,white,0,height,0,w+.48,.29,d+.5);
    box(g,accent,0,height+.26,0,w+.15,.36,d+.18);
    box(g,wall,.25,height+.63,-.67,w*.68,.61,2.1).userData.finish='wall';
    // Wrap every building with corner masonry and side windows facing the cross streets.
    for(const side of [-1,1]){
      const edge=w*.5*side;
      for(let j=0;j<height/.34;j++){
        for(const end of [-1,1])box(g,white,edge,.168+j*.34,end*2.5,.125,.315,j%2?.48:.69);
      }
      for(let level=0;level<=floors;level++)for(const end of [-1,1]){
        const v=level?2+level*2.6:1.58;
        const pane=group(g,edge,v,end*1.21);pane.rotation.y=side*pi/2;
        box(pane,white,0,0,.064,1.46,1.85,.15);
        box(pane,white,0,0,.156,1.26,1.63,.071).userData.finish='window';
        box(pane,white,0,.19,.212,1.26,.066,.032);
        box(pane,white,0,0,.212,.064,1.63,.032);
        box(pane,accent,0,-.93,.09,1.55,.118,.28);
      }
    }
    if(floors>1){
      const y=height-2.24;
      box(g,white,0,y,3.08,w*.91,.174,.85);
      for(const h of [.17,.89])box(g,navy,0,y+h,3.48,w*.87,.047,.057);
      for(let j=-13;j<=13;j++){
        const x=j*w*.0333;
        tube(g,navy,x,y+.5,3.48,.022,.79);
        if(!(j%3))oval(g,0xd39b5a,x,y+.89,3.48,.047,.049,.047,10);
      }
    }
    for(let j=-1;j<=1;j++){
      const u=j*w*.298;
      box(g,0x734034,u,1.35,2.72,w*.261,2.54,.14);
      box(g,white,u,1.34,2.82,w*.232,2.26,.09).userData.finish='window';
      if(!j){
        box(g,0x503a35,u,.38,2.91,w*.235,.41,.067).userData.finish='wood';
        oval(g,amber,u+w*.091,1.16,2.958,.054,.054,.047);
      }else{
        box(g,white,u,.3,2.97,w*.238,.17,.35);
        for(const s of [-1,1])box(g,accent,u+s*w*.13,1.32,2.9,.08,2.58,.094);
      }
      box(g,white,u,1.39,2.9,.07,2.19,.045);
      box(g,white,u,1.75,2.9,w*.235,.062,.046);
      for(let k=0;k<floors;k++){
        const v=k*2.6+4.6;
        box(g,white,u,v,2.754,1.56,1.88,.16);
        box(g,0x276185,u,v,2.85,1.31,1.62,.06);
        box(g,white,u,v,2.895,1.24,1.54,.044).userData.finish='window';
        for(const side of [-1,1]){
          box(g,accent,u+side*.91,v,2.81,.27,1.78,.073);
          for(let n=-4;n<=4;n++)box(g,accent,u+side*.91,v+n*.17,2.86,.27,.097,.058).rotation.x=-.36;
        }
        box(g,white,u,v,2.93,.074,1.66,.042);
        box(g,white,u,v+.21,2.94,1.4,.08,.04);
        box(g,accent,u,v-.97,2.97,1.78,.17,.64);
        if(!k){
          box(g,0xae5f42,u,v-.84,3.09,1.61,.23,.4);
          plants.windowBox(g,u,v);
        }
      }
    }
    for(let a=0;a<13;a++){
      const u=w*(a-6)/13,c=a%2?white:accent;
      box(g,c,u,2.78,3.17,w/13+.002,.12,1.13).rotation.x=.345;
      box(g,c,u,2.47,3.66,w/13+.002,.29,.1);
      oval(g,c,u,2.342,3.66,w/26,.13,.052,16);
    }
    box(g,navy,0,3.39,2.91,3.94,.89,.18);
    for(const x of [-1.28,1.28]){
      link(g,navy,[x,3.85,2.76],[x,3.97,3.36],.028);
      tube(g,navy,x,3.94,3.36,.116,.147,.42,16);
      oval(g,0xffedcf,x,3.85,3.36,.085,.052,.085,16).userData.finish='lit';
    }
    sign(g,label,0,3.4,3.01,3.82,.8,'#25364d');
    for(const u of [-1,1]){
      box(g,white,u*(w*.5-.18),1.5,2.81,.27,3,.3);
      tube(g,0xc56b43,u*(w*.5-.38),.3,3.31,.245,.57,1.38,28);
      light(g,u*(w*.5-.18),2.35,3.5,1.65);
      const pot=u*(w*.5-.38);
      tube(g,0xc96539,pot,.555,3.31,.354,.11,1,28);
      const at=new T.Vector3(pot,.6,3.31).applyMatrix4(g.matrix);
      plants.bouquet(at.x,at.y,at.z,.38,u>0);
      link(g,navy,[pot,2.43,2.86],[pot,2.43,3.28],.038);
      tube(g,navy,pot,2.39,3.28,.16,.19,.33,8);
      tube(g,0xffeca8,pot,2.16,3.28,.113,.29,1.24,8).userData.finish='lit';
      tube(g,navy,pot,1.99,3.28,.13,.059,1.08,8);
      for(const i of [-1,1])link(g,navy,[pot+.098*i,1.99,3.345],[pot+.119*i,2.36,3.345],.013);
    }
  }
  shop(-9,10,pi/2,7.1,1,0xffb780,0xe85c55,'PAW CAFÉ');
  shop(9,10,-pi/2,7,2,0x91d6d7,0x3076a0,'SURF CLUB');
  shop(-9,-.6,pi/2,6.6,2,0xffde8c,0x17a387,'BAKERY');
  shop(9.7,-.6,-pi/2,6.4,1,0xffb599,0xee6150,'MARKET');
  shop(-10,-13,pi/2,6.8,1,0x86c8e9,0x3a69a9,'HARBOR');
  shop(0,20.7,pi,10,1,0xf4866e,0x2a62a2,'PAWCALL');
  for(let j=0;j<4;j++)for(const s of [-1,1]){
    shop(s*21,-13.6+j*9.4,-pi/2*s,7.6,1+j%3,[0xf08d82,0xffcb87,0x82d8ca,0xe9a99c][j],j%2?0xc45144:0x3174a4,['MUSE','GELATO','PIER','BAY'][j]);
  }
  // Palm fronds arc away from a tapered trunk.
  function palm(x,z,h){
    const g=group(town,x,0,z);
    block(x,z,.51,.51,h);
    tube(g,0x906444,0,h*.5,0,.23,h,.48,20);
    for(let j=1;j<26;j++){
      tube(g,j%2?0x895f44:0x735042,0,j*h/26,0,.25-j*.0048,.11,.9,16);
    }
    plants.palm(x,z,h);
    for(let i=-1;i<=1;i++)oval(g,0xc38332,i*.22,h-.1,.15,.2,.21,.22,9);
  }
  for(const x of [-4.6,4.6])for(const z of [-16,-8.7,3,13.6])palm(x,z,4.6+rnd()*1.3);
  function tree(x,z){
    block(x,z,.66,.66,5,1.63,1.63);
    tube(town,0x9a6240,x,1.1,z,.27,2.25,.63);
    plants.orchard(x,z);
  }
  for(let i=0;i<12;i++)tree(i%2?13.4:-13.5,-16+Math.floor(i/2)*6.2);
  for(const z of [7,-2.8,-13.5]){
    const sag=x=>5.72+.047*x*x;
    for(let i=0;i<20;i++){
      const x=i*.62-6.2,y=sag(x);
      link(town,navy,[x,y,z],[x+.62,sag(x+.62),z],.025);
      if(i%2===0)light(town,x,y,z,1.1);
      tube(town,navy,x,y-.062,z,.051,.124);
      oval(town,0xffecb3,x,y-.194,z,.092,.117,.092,12).userData.finish='lit';
    }
  }
  // Boardwalk and lighthouse.
  for(let j=-24;j<25;j++){
    box(town,j%2?0xf7e1c0:0xffffff,j,-.012,-19.72,.975,.04,3.6).userData.finish='wood';
    if(j%3===0){
      tube(town,navy,j,.4,-21.22,.108,1.1);
      tube(town,white,j,.936,-21.22,.13,.08);
    }
  }
  box(town,white,0,.76,-21.22,49,.075,.086);
  tube(town,0x514a47,-6,-.287,-25,2.71,1.42,.84,40);
  tube(town,0x88715d,-6,.412,-25,2.36,.217,.99,40);
  for(let i=0;i<6;i++)tube(town,i%2?white:0xec5942,-6,1+i*1.62,-25,1.87-i*.163,1.62,.92,48);
  tube(town,navy,-6,10.1,-25,1.62,.39,1,48);
  for(let j=0;j<18;j++){
    const a=pi*j/9;
    tube(town,navy,-6+Math.sin(a)*1.52,10.56,-25+1.52*Math.cos(a),.034,.74);
    if(j%2)tube(town,navy,-6+Math.sin(a),10.97,-25+Math.cos(a),.057,1.46);
  }
  ring(town,navy,-6,10.92,-25,1.52,.046).rotation.x=pi/2;
  for(let j=0;j<3;j++){
    const y=2.33+2.61*j;
    box(town,white,-6,y,-23.22-.258*j,.61,1.03,.22);
    box(town,navy,-6,y,-23.09-.258*j,.48,.92,.086);
    box(town,white,-6,y,-23.04-.258*j,.068,.92,.031);
    box(town,white,-6,y,-23.04-.258*j,.5,.061,.031);
  }
  tube(town,0xffd86c,-6,10.91,-25,1.02,1.4,1,36).userData.finish='lit';
  light(town,-6,10.91,-23.94,8);
  tube(town,0xb64431,-6,12,-25,1.43,.9,.12,40);
  tube(town,navy,-6,12.52,-25,.054,1.26);
  oval(town,amber,-6,13.17,-25,.135,.135,.135);
  for(let i=0;i<6;i++){
    const g=group(scene,-20+i*7.9,-.39,-26-(i%3)*5);
    boats.push(g);
    oval(g,i%2?0x347294:0xd9584b,0,0,0,2.48,.66,1.04);
    box(g,white,0,.46,0,3.9,.2,1.55);
    tube(g,navy,0,2.86,0,.058,5.12);
    const tri=new T.Shape();tri.moveTo(0,0);tri.lineTo(0,4.48);tri.lineTo(-1.94,0);
    const sail=mesh(g,new T.ShapeGeometry(tri),white,-.12,.86,0);
    sail.material=sail.material.clone();sail.material.side=T.DoubleSide;
    const jib=new T.Shape();
    jib.moveTo(.12,0);jib.quadraticCurveTo(.51,1.77,.14,3.83);jib.lineTo(2.19,0);
    const sheet=mesh(g,new T.ShapeGeometry(jib),i%2?0xffaf77:0x9ed5d4,0,.94,.08);
    sheet.material=sheet.material.clone();sheet.material.side=T.DoubleSide;
    link(g,navy,[-2.1,.84,0],[0,.84,0],.038);
    link(g,navy,[2.39,.51,0],[0,5.26,0],.012);
    box(g,navy,0,.41,0,4.32,.099,1.56);
    box(g,white,-.4,.64,0,1.45,.3,1.1);
    for(const j of [-1,0,1])oval(g,navy,j*.43-.4,.66,.554,.13,.086,.014);
    g.rotation.y=.54*Math.cos(i*2);
  }
  for(let i=0;i<9;i++){
    const g=group(scene);
    for(const side of [-1,1])oval(g,white,side*.34,0,0,.41,.054,.16,8);
    birds.push(g);
  }
  // Ramps and climbable platforms in the waterfront park.
  for(const [x,z,w,d,h] of [[7,-9,2.4,2,.37],[9,-9,1.8,2,.8],[11,-9,2,2,1.24],[11,-11,2,2,1.63],[11,-14,4,4,2.05],[-3,-15,2,1.5,.45],[-4,-16,2,1.5,.95]]){
    box(town,0xb16c41,x,h*.5,z,w,h,d);
    box(town,0xfff1da,x,h,z,w+.04,.085,d+.04).userData.finish='wood';
    for(let j=.11;j<h;j+=.23)box(town,0x713f2b,x,j,z,w+.021,.022,d+.021);
    steps.push({x,z,w,d,h:h+.05});
  }
  for(const [x,z] of [[-3,2],[3,-11],[-12,4],[12,5],[9,16],[-12,-17]]){
    const b=group(town,x,0,z);
    block(x,z,2.25,.73,1);
    for(const side of [-1,1])box(b,navy,side*.79,.34,0,.1,.68,.61);
    for(let j=0;j<3;j++)box(b,white,0,.65,j*.26-.26,2.3,.095,.205).userData.finish='wood';
    for(let j=0;j<2;j++)box(b,white,0,.87+j*.21,-.33,2.3,.179,.082).userData.finish='wood';
    for(const s of [-1,1]){
      box(b,navy,s*.79,.84,-.41,.078,.64,.073);
      for(let j=0;j<2;j++)oval(b,navy,s*.79,.87+j*.21,-.28,.022,.022,.01);
    }
  }
  // Quiet electric trolleys on the two outer promenades yield to the pack.
  const trams=[];
  for(const side of [-1,1]){
    const g=group(scene,side*16,0,side*10);
    g.rotation.y=side===1?Math.PI:0;
    const paint=side===1?0xe9503c:0x13ab98;
    rounded(g,paint,0,.79,0,1.75,.94,3.96,.184);
    rounded(g,0xffe2a4,0,1.77,0,1.72,1.31,3.82,.129);
    box(g,navy,0,1.78,0,1.79,1.01,3.65);
    box(g,0x5eb3c6,0,1.8,1.94,1.45,.89,.14);
    rounded(g,white,0,2.5,0,2.08,.18,4.31,.084);
    box(g,paint,0,2.67,0,1.62,.17,3.56);
    const wheels=[];
    for(const a of [-1,1]){
      for(const b of [-1,1]){
        const w=tube(g,navy,a*.82,.38,b*1.26,.366,.26);
        w.rotation.z=pi/2;wheels.push(w);
        oval(g,0xffd739,a*.946,.38,b*1.26,.035,.18,.18,8);
      }
      oval(g,0xffea98,a*.56,.78,2,.135,.135,.06,10);
      for(let j=-2;j<3;j++)box(g,white,a*.9,1.78,j*.86,.072,1.11,.082);
      box(town,0xc69678,side*16+a*.73,.006,.5,.094,.013,41);
    }
    sign(g,'BAY  09',0,1.11,2.01,1.3,.28,'#204260');
    shade(g,0,0,3,5);
    g.traverse(o=>o.castShadow=false);
    trams.push({g,dir:-side,wheels});
  }
  // Market tables, parasols and a string of bead lights along the water.
  for(const [x,z] of [[-10,15.8],[11.4,17.5],[-8,-5.55]]){
    const c=x>0?0x39afad:0xff7056;
    tube(town,0x86544a,x,1.5,z,.052,3.07);
    tube(town,c,x,2.92,z,1.54,.65,.08,12);
    tube(town,white,x,2.61,z,1.54,.14,1,12);
    tube(town,white,x,.93,z,.76,.11);
    block(x,z,1.58,1.58,3.25,1,1);
    for(const side of [-1,1]){
      tube(town,navy,x,.32,z+side*1.08,.076,.61);
      tube(town,c,x,.62,z+side*1.08,.345,.116);
    }
  }
  for(let j=-22;j<=22;j+=4){
    tube(town,navy,j,1.58,-20.95,.056,3.25);
    oval(town,0xffeb88,j,3.36,-20.95,.17,.21,.17,20).userData.finish='lit';
    light(town,j,3.36,-20.95,2.1);
    if(j<22){
      link(town,navy,[j,3.14,-20.95],[j+2,2.78,-20.95],.026);
      link(town,navy,[j+2,2.78,-20.95],[j+4,3.14,-20.95],.026);
      for(let a=1;a<=3;a++)oval(town,a===2?0xff8f43:white,j+a,2.72+Math.abs(2-a)*.18,-20.95,.092,.126,.092,16).userData.finish='lit';
    }
  }
  // The same boat is visible from the promenade and at the boarding sign.
  const ferry=group(scene,1.24,-.17,-23.52);
  oval(ferry,0x186a87,0,.356,0,4.039,1.098,1.558,36);
  rounded(ferry,0x14395a,0,.941,0,7.437,.326,2.84,.155);
  rounded(ferry,white,0,1.133,0,7.62,.163,2.94,.079);
  rounded(ferry,0xe69049,0,1.831,0,5.307,1.485,2.26,.202);
  rounded(ferry,white,0,2.57,0,5.726,.21,2.559,.092);
  rounded(ferry,white,.19,3.132,0,2.516,1.073,1.814,.122);
  rounded(ferry,0x207493,.19,3.718,0,2.85,.164,2.01,.08);
  for(let j=-2;j<3;j++){
    rounded(ferry,white,j*.997,1.918,1.115,.785,.857,.109);
    rounded(ferry,navy,j*.997,1.918,1.172,.665,.748,.076);
    rounded(ferry,0x407d96,j*.997,2.089,1.216,.59,.34,.051);
    if(Math.abs(j)===2){
      ring(ferry,0xff5e38,j*1.448,1.17,1.467,.316,.091);
      for(let i=0;i<4;i++)oval(ferry,white,j*1.448+.321*Math.sin(i*pi/2),1.17+.321*Math.cos(i*pi/2),1.47,.103,.105,.108,9);
    }
  }
  for(let j=-1;j<=1;j++)rounded(ferry,0x356781,j*.736+.19,3.128,.935,.642,.624,.127,.051);
  for(const s of [-1,1]){
    tube(ferry,0xe35f3d,s*1.779,3.24,-.166,.287,1.348,1,20);
    tube(ferry,navy,s*1.779,3.84,-.166,.31,.227,1,20);
    for(let j=0;j<9;j++)tube(ferry,white,s*(3.47-j*.352),1.485,1.29,.022,.54);
    box(ferry,white,s*2.071,1.744,1.29,2.83,.042,.042);
  }
  tube(ferry,navy,.18,4.435,0,.037,1.467);
  // Fluttering flags are one shared, batched geometry.
  const flagShape=new T.Shape();
  flagShape.moveTo(-.274,0);flagShape.lineTo(.274,0);flagShape.lineTo(0,-.552);flagShape.closePath();
  const flags=new T.InstancedMesh(new T.ShapeGeometry(flagShape),new T.MeshStandardMaterial({side:T.DoubleSide}),48);
  const flag=new T.Object3D();
  for(let i=0;i<48;i++)flags.setColorAt(i,new T.Color([0xdd4838,0x44ada4,amber,white][i%4]));
  flags.frustumCulled=false;scene.add(flags);
  function breeze(t){
    ferry.position.y=-.209+.082*Math.sin(t*1.52);ferry.rotation.z=.022*Math.sin(t*1.71);
    for(let j=0;j<3;j++)for(let i=0;i<16;i++){
      const x=i*.744-5.59;
      flag.position.set(x,5.66+.047*x*x,[7,-2.8,-13.5][j]-.037);
      flag.rotation.set(.27+.31*Math.sin(t*3.24+x*1.6+j),.09*Math.sin(x+2*t),.094*x);
      flag.updateMatrix();flags.setMatrixAt(j*16+i,flag.matrix);
    }
    flags.instanceMatrix.needsUpdate=true;
  }
  breeze(0);
  for(const side of [-1,1]){
    for(const [x,z] of [[5.53,8.54],[5.98,.281],[5.94,-15.43]]){
      const stall=group(town,x*side,0,z);
      block(x*side,z,.733,1.68,1.17);
      stall.rotation.y=-side*pi*.5;
      rounded(stall,0x996142,0,.467,0,1.65,.794,.692);
      for(let i=0;i<4;i++)rounded(stall,0xca8150,0,.17+.212*i,.361,1.698,.165,.057);
      for(let j=-2;j<3;j++)for(let i=-1;i<=1;i++){
        const col=j<0?0xe24436:j>0?0xffad33:green;
        oval(stall,col,j*.297,.979,i*.216,.156,.156,.146,10);
        oval(stall,0x547d35,j*.297+.057,1.13,i*.216,.081,.031,.043,7).rotation.z=.57;
      }
      for(const end of [-1,1])box(stall,0x8b5943,end*.812,.57,0,.089,1.096,.784);
    }
    for(let j=0;j<3;j++){
      const x=(6.33+j*.619)*side;
      const h=.864+j*.073;
      block(x,-19.523,.592,.592,h);
      tube(town,0xad663f,x,.42,-19.523,.319,h,1,20);
      for(const y of [.127,.61])tube(town,navy,x,y,-19.523,.334,.074,1,20);
      tube(town,0xeeb77d,x,h-.006,-19.523,.305,.059,1,20);
    }
  }
  plants.finish();coast.bake(walls);
  // Keep UV finishes distinct while batching static surfaces for the GPU.
  town.updateMatrixWorld(true);
  const batches=new Map(),matte=new T.MeshStandardMaterial({roughness:.86});
  town.traverse(m=>{
    if(!m.isMesh||m.material.map)return;
    const mat=coast.materialOf(m)||matte;
    const key=m.geometry.uuid+mat.uuid;
    if(!batches.has(key))batches.set(key,{mat,geo:m.geometry,all:[]});
    batches.get(key).all.push(m);
  });
  for(const {geo,mat,all} of batches.values()){
    const batch=new T.InstancedMesh(geo,mat,all.length);
    all.forEach((obj,i)=>{
      batch.setMatrixAt(i,obj.matrixWorld);batch.setColorAt(i,obj.material.color);obj.removeFromParent();
    });
    batch.castShadow=batch.receiveShadow=true;batch.computeBoundingSphere();scene.add(batch);
  }
  function ground(x,z){
    let height=0;
    for(const p of steps)if(Math.abs(p.x-x)<=p.w/2+.06&&Math.abs(p.z-z)<=p.d/2+.06)height=Math.max(height,p.h);
    return height;
  }
  function blocked(x,z,r=.42){
    return Math.abs(x)>23.75||z>21||z< -20.78||walls.some(p=>Math.abs(p.x-x)<p.dx+r&&Math.abs(p.z-z)<p.dz+r);
  }
  function update(time,dt,pack){
    plants.clock.value=Motion.reduced.matches?0:time;
    coast.update(plants.clock.value);breeze(plants.clock.value);
    for(const tram of trams){
      const {g,dir,wheels}=tram;
      const clear=pack.every(f=>{
        const p=f.dog.root.position;
        return Math.abs(p.x-g.position.x)>1.7||(p.z-g.position.z)*dir>3.6||(p.z-g.position.z)*dir< -1;
      });
      if(!clear)continue;
      g.position.z+=dt*dir*3.9;
      for(const w of wheels)w.rotation.x+=dt*8;
      if(Math.abs(g.position.z)>18.45){tram.dir=-dir;g.rotation.y+=Math.PI}
    }
    boats.forEach((boat,i)=>{boat.position.y=-.37+Math.sin(time*1.8+i*2)*.112;boat.rotation.z=.071*Math.cos(time*1.3+i)});
    birds.forEach((bird,i)=>{
      bird.position.set(25*Math.sin(time*.14+i*1.4),8+i*.6+Math.sin(i+time),-13+14*Math.cos(time*.13+i));
      bird.rotation.y=-time*.14-i*1.4;
      bird.children[0].rotation.z=-.42*Math.sin(time*5+i);bird.children[1].rotation.z=-bird.children[0].rotation.z;
    });
  }
  return {ground,blocked,update,walls,steps,daylight};
}
