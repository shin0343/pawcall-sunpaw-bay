// Each stop owns its render group, navigation bounds, lights, weather and collision data.
// Keep the original bay available for the rally. Construct each new district only on entry.
function makeAtlas(T,scene,C,port){
  const old=scene.children.slice(),bay=C.group(scene);
  bay.add(...old);
  Object.assign(port,{root:bay,fog:scene.fog,bg:scene.background,rx:24,rz:21});
  const lands=[port];
  let local=port,id=0;
  function enter(i){
    if(i===id)return;
    const next=lands[i]||(lands[i]=i===6?buildHome(T,scene,C):buildDistrict(T,scene,C,i));
    local.root.visible=false;
    local=next;id=i;next.root.visible=true;
    scene.fog=next.fog;scene.background=next.bg;
  }
  return {enter,get id(){return id},get here(){return local},get walls(){return local.walls},
    get rx(){return local.rx},get rz(){return local.rz},get steps(){return local.steps},
    daylight(k){local.daylight?.(k)},update(...args){local.update(...args)},
    ground(...args){return local.ground(...args)},blocked(...args){return local.blocked(...args)}};
}

function buildDistrict(T,scene,C,id){
  const {group,mesh,box,link,tube,oval,texture,ring}=C;
  const root=group(scene),land=group(root),walls=[],occluders=[],steps=[],paths=[],motion=[];
  const field=id===1,fair=id===2,forest=id===3,rail=id===4,village=id===5;
  const pi=Math.PI,rx=32,rz=32,cream=0xfff1cc,timber=0x894a36,ink=0x243654;
  let state=id*719;
  function rand(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}
  const pick=a=>a[Math.floor(rand()*a.length)];
  const [skyColor,horizon,groundColor,trackColor,fogColor,sunColor]=[
    [],['#318cef','#fffbd2','#80b64f','#edb672',0xfff1cd,0xffebbe],
    ['#6151c0','#ffb175','#5d648c','#bd7271',0xea909a,0xff9762],
    ['#101443','#5382af','#195063','#49848b',0x416786,0x87caff],
    ['#161739','#825793','#414260','#777796',0x676393,0xffb7b8],
    ['#6b88d1','#ffcd9d','#779956','#db9063',0xffc49c,0xffb780]
  ][id];
  const fog=new T.FogExp2(fogColor,forest?.024:rail?.016:.0115),bg=new T.Color(horizon);
  const sky=texture(256,512,(c,w,h)=>{
    const band=c.createLinearGradient(0,h*.18,0,h*.55);
    band.addColorStop(0,skyColor);band.addColorStop(.63,skyColor);band.addColorStop(1,horizon);
    c.fillStyle=band;c.fillRect(0,0,w,h);
  });
  const dome=mesh(root,new T.SphereGeometry(116,48,32),new T.MeshBasicMaterial({map:sky,side:T.BackSide,fog:false,depthWrite:false}),0,0,0);
  dome.castShadow=dome.receiveShadow=false;dome.renderOrder=-40;
  const hemisphere=new T.HemisphereLight(forest?0x91ceff:rail?0xaaaaff:0xfff6fc,field?0xb3e486:forest?0x517d91:0xf59484,field?1.9:forest?1.25:1.53);
  const sun=new T.DirectionalLight(sunColor,forest?1.43:rail?1.81:2.61);
  sun.position.set(30,field?49:32,-28);sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-47,right:47,bottom:-47,top:47,near:.2,far:125});
  sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.026;sun.shadow.bias=-.00022;sun.shadow.camera.updateProjectionMatrix();
  const rim=new T.DirectionalLight(forest?0x77f4ff:0xffefdf,forest?.76:1.1);rim.position.set(-8,12,18);
  root.add(sun,rim,hemisphere);
  const lights=new Map();
  function lit(color){
    if(!lights.has(color))lights.set(color,new T.MeshBasicMaterial({color,toneMapped:false}));
    return lights.get(color);
  }
  const glow=texture(64,64,c=>{
    const a=c.createRadialGradient(32,32,1,32,32,32);
    a.addColorStop(0,'#ffffff');a.addColorStop(.2,'#ffffff77');a.addColorStop(.55,'#ffffff20');a.addColorStop(1,'#ffffff00');
    c.fillStyle=a;c.fillRect(0,0,64,64);
  });
  function shine(g,x,y,z,size,color=0xffae47,strength=.68){
    const a=new T.Sprite(new T.SpriteMaterial({map:glow,color,transparent:true,opacity:strength,blending:T.AdditiveBlending,depthWrite:false}));
    g.add(a);a.position.set(x,y,z);a.scale.setScalar(size);return a;
  }
  function block(x,z,w,d,h=4,pad=.32){walls.push({x,z,dx:w/2,dz:d/2,h,camX:w/2+pad,camZ:d/2+pad})}
  function sign(g,title,x,y,z,w,h,color='#21486c',fg='#fff4c9'){
    const map=texture(512,128,(c,W,H)=>{
      c.fillStyle=color;c.fillRect(0,0,W,H);c.strokeStyle=c.fillStyle=fg;c.lineWidth=5;c.strokeRect(8,8,W-16,H-16);
      c.font='900 68px Avenir Next, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(title,256,70,466);
    });
    const plane=mesh(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z);
    plane.castShadow=false;
  }
  const star=oval(root,new T.MeshBasicMaterial({color:forest?0xcbfcff:0xfff5cb,fog:false}),19,forest?21:fair?11:16,-72,5,5,5,32);
  star.castShadow=false;star.visible=!rail;
  const starGlow=!rail&&shine(root,19,star.position.y,-66,30,forest?0xbdedff:0xffb250,.73);
  for(let i=0;i<39;i++){
    const t=i*2.39996,r=48+rand()*20,x=r*Math.sin(t),z=r*Math.cos(t);
    if(rail||fair){
      const h=3+rand()*(rail?22:9);
      const c=pick([0x574f77,0x433f6c,0x356289]);
      box(land,c,x,h*.5,z,6,h,6);
      box(land,0x443766,x,h,z,6.29,.41,6.29);
      box(land,c,x,h+.59,z,3.4,1.18,3.4);
      for(const s of [-1,1])for(let k=1;k<h-1;k+=2.4){
        box(land,0x49527c,x,k-.81,z,6.06,.114,6.06);
        for(let j=-1;j<=1;j++)if(rand()<.54)
          box(land,lit([0xffab80,0x7ceaff,0x9cb4ff][j+1]),x+s*3.01,k,z+1.64*j,.04,1,.87);
      }
      if(i%3===0){
        tube(land,ink,x,h+2.35,z,.08,2.6);
        oval(land,lit(0xff675e),x,h+3.63,z,.15,.15,.15,8);
      }
      for(let j=0;j<3;j++)for(let k=1;k<h-1;k+=2.4)if(rand()<.56)
        box(land,lit(pick([0xffcf82,0xffb586,0x7edbff])),x+j*1.64-1.63,k,z+3.02,.87,1.2,.04);
    }else{
      oval(land,pick(forest?[0x133557,0x0f2747]:[0x459e7c,0x679e67,0x48ada0]),x,-1,z,7+rand()*8,4+14*rand(),12,28);
      if(field&&i%4===0){
        const cloud=group(root,x,11+rand()*13,z);
        for(let n=-3;n<=3;n++)oval(cloud,0xfff7e6,n*2.83,1.45*Math.cos(n*1.5),Math.sin(n),4.51,3.42-.69*Math.abs(n),3,24).castShadow=false;
        motion.push(t=>cloud.position.x=x+2.8*Math.sin(.12*t+i));
      }
    }
  }
  // Paths are painted once in world coordinates and repeated exactly on the minimap.
  function path(w,...points){paths.push({w,points})}
  if(field){path(5,[0,33],[4,17],[-4,5],[-4,-5],[-9,-11],[6,-22],[6,-34]);path(4,[4,17],[11,5],[11,-11],[6,-22])}
  if(fair){path(8,[0,34],[0,20],[-6,13],[4,8],[0,2],[-4,-16],[-4,-34]);path(4,[-32,2],[32,2])}
  if(forest){path(4,[0,34],[0,21],[8,16],[-1,8],[-1,-6],[6,-13],[-3,-20],[-3,-34]);path(3,[-12,16],[14,16]);path(3,[-12,16],[-13,-7],[-3,-20])}
  if(rail){path(7,[0,34],[0,-15],[5,-25],[5,-32]);path(6,[-32,-10],[32,-10]);path(4,[-32,8],[32,8])}
  if(village){path(6,[0,34],[0,-6]);path(5,[-32,-7],[32,-7]);for(const x of [-11,0,11])path(3,[x,-6],[x,-22])}
  const {map,patch,trace}=landscapeFloor(C,id,paths,groundColor,trackColor);
  const {sculpt,rounded}=landscapeTools(T,C);
  const surface=mesh(root,new T.PlaneGeometry(80,80),new T.MeshStandardMaterial({map,roughness:rail?.31:.89}),0,-.008,0);
  surface.rotation.x=-pi/2;surface.castShadow=false;
  function tree(x,z,scale=1){
    const g=group(land,x,0,z);g.scale.setScalar(scale);g.rotation.y=rand()*pi*2;
    const far=Math.abs(x)>24||Math.abs(z)>31;
    if(Math.abs(x)<31&&Math.abs(z)<31)block(x,z,.68,.68,5*scale,1.18);
    patch(x,z,3.4*scale,3.4*scale,forest?'#0e1646ba':'#25452ba2');
    patch(x,z,1.1*scale,1.1*scale,'#35213794');
    const bark=forest?0x614052:0x92523d;
    sculpt(g,'stump',bark,0,0,0,.59,4.15,.59);
    if(forest){
      const shade=pick([0x297572,0x248472,0x308993,0x21576e]);
      for(let j=0;j<4;j++){
        const r=2.34-.4*j;
        sculpt(g,'spruce',j===3?0x388f8b:shade,0,1.49+j*1.31,0,r,2.31-.16*j,r).rotation.y=j*2.43;
      }
      if(!far)for(let j=0;j<5;j++){
        const a=j*2.4,X=Math.cos(a),Z=Math.sin(a);
        link(g,bark,[0,2.17,0],[X*1.4,1.56,Z*1.4],.124,.3);
        sculpt(g,'fern',0x2fafa0,X*.63,.02,Z*.63,.46);
      }
    }else{
      const [lo,hi,tip]=pick(field?[[0xee7395,0xffaec3,0xffdfda],[0xe67178,0xff9f95,0xffdac3],[0x84b651,0xbedc5a,0xfaf38c]]:
        [[0xe1643e,0xff9856,0xffd877],[0x96ae51,0x96c45b,0xffec85],[0xd18135,0xffbb53,0xffdc7a]]);
      for(let i=0;i<5;i++){
        const a=i*2.48,X=Math.cos(a),Z=Math.sin(a),y=3.15+rand()*1.09;
        link(g,bark,[0,1.64+i*.13,0],[X*.83,y-.96,Z*.83],.186,.64);
        link(g,bark,[X*.83,y-.98,Z*.83],[X*1.48,y,Z*1.48],.133,.45);
        sculpt(g,far?'bud':'bloom',i%2?hi:lo,X*1.39,y,Z*1.39,1.48,1.16,1.43).rotation.y=a;
        if(!far)for(let j=0;j<5;j++){
          const b=a+j*.71;
          sculpt(g,'bud',j===1?tip:hi,X*1.4+Math.cos(b)*1.39,y+.36*Math.sin(j*2.39),Z*1.4+Math.sin(b)*1.34,.21+rand()*.33);
        }
      }
      sculpt(g,'bloom',hi,0,4.9,0,1.86,1.32,1.93);
    }
    if(!far)for(let i=0;i<5;i++){
      const a=i*2.4,X=Math.sin(a),Z=Math.cos(a);
      sculpt(g,'stone',forest?0x496878:0xa6987c,X*.63,.11,Z*.63,.37,.31,.34);
      sculpt(g,'grass',forest?0x4eac82:0x829b37,X*.98,.026,Z*.98,.46).rotation.y=a;
    }
  }
  function lamp(x,z,c=0xffdd8a){
    patch(x,z,3.58,3.58,forest?"#6cfbea82":"#ffa85195");
    tube(land,ink,x,1.74,z,.098,3.48,.7);tube(land,ink,x,.25,z,.17,.5);
    for(const h of [.49,3.11,3.82])tube(land,0xda985a,x,h,z,h<.6?.181:.274,.079,1,16);
    for(let j=0;j<4;j++)link(land,ink,[x+.221*Math.cos(j*pi/2),3.15,z+.221*Math.sin(j*pi/2)],[x+.29*Math.cos(j*pi/2),3.8,z+.29*Math.sin(j*pi/2)],.024);
    tube(land,ink,x,.087,z,.259,.174,.84,16);
    tube(land,lit(c),x,3.47,z,.23,.6,1.3,8);tube(land,ink,x,3.95,z,.4,.34,.13,8);
    shine(root,x,3.52,z,3,c);block(x,z,.3,.3,3.6);
    oval(land,lit(c),x,4.13,z,.092,.092,.092,8);
  }
  function flowers(x,z,count,r){
    const hue=pick(forest?[0x49ead7,0x81bcff]:[0xffdf55,0xff7f83,0xffecff,0xf4b6f2]);
    patch(x,z,r*1.23,r*1.21,forest?'#23ccbf46':'#44734580');
    for(let i=0;i<count;i+=2){
      const a=i*2.4,d=r*Math.sqrt(rand()),X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d,h=.22+rand()*.33;
      sculpt(land,i%4?'grass':'fern',forest?0x3e9983:pick([0x5ca249,0x86ba43,0xb3be37]),X,.018,Z,h*.78).rotation.y=a;
      if(i%4)continue;
      tube(land,forest?0x9bdace:0x438357,X,h*.5,Z,forest?.049:.019,h,.74,7);
      if(forest){
        const m=h*.46;
        sculpt(land,'cap',lit(hue),X,h,Z,m).rotation.z=Math.sin(a)*.24;
        for(let j=0;j<3;j++)oval(land,lit(0xd5fafa),X+.53*m*Math.cos(j*2.1),h+m*.613,Z+.53*m*Math.sin(j*2.1),.03,.028,.031,6);
      }else{
        sculpt(land,'posy',hue,X,h,Z,.143).rotation.x=.26+rand()*.36;
        oval(land,0xffa524,X,h+.049,Z+.036,.066,.054,.065,7);
      }
    }
  }
  if(!fair&&!rail){
    for(const {w,points} of paths)for(let i=1;i<points.length;i++){
      const [a,b]=points[i-1],[u,v]=points[i],d=Math.hypot(u-a,v-b);
      for(let j=0;j<d*6;j++){
        const t=rand(),r=(w*.5+.15+rand()**2*2.2)*pick([-1,1]);
        const x=a+(u-a)*t+r*(v-b)/d,z=b+(v-b)*t-r*(u-a)/d;
        if(!village&&Math.abs(z)<3.1)continue;
        const size=.075+rand()**2*.39;
        if(j%6===0)sculpt(land,'stone',forest?0x83a8a9:0xcba47e,x,.009,z,size*.64,size*.3,size*.56);
        else sculpt(land,j%5?'grass':'fern',pick(forest?[0x3cbaa4,0x519496]:[0x94bc49,0x629843,0xbbcf52]),x,.01,z,size).rotation.y=t*7;
        patch(x,z,size*1.34,size*1.38,'#19342f6b');
      }
    }
  }
  const bridgeX=field?[-4,11]:[-1,-13];
  if(field||forest){
    streamSurface(T,C,root,forest,motion);
    for(const s of [-1,1])for(let j=0;j<138;j++){
      const x=j*.52-36;
      if(bridgeX.some(b=>Math.abs(b-x)<2.19))continue;
      const z=(2.86+rand()*.62)*s,w=.24+rand()*.51;
      sculpt(land,'stone',pick(field?[0xb8a58a,0x92977e,0x8fa699]:[0x436881,0x446573]),x,.014,z,w,w*(.36+rand()*.38),w*.89).rotation.y=x;
      sculpt(land,'reeds',field?0x7eaa37:0x409b8b,x,0,z+.27*s,.49+rand()*.57).rotation.y=x;
      if(j%5===0)for(let k=0;k<3;k++){
        const h=.64+rand()*.53;
        tube(land,0x749b42,x+k*.12,h/2,z,.019,h);
        oval(land,0xb2623f,x+k*.12,h,z,.053,.193,.052,7);
      }
    }
    for(let k=0;k<2;k++){
      const x=bridgeX[k],stairs=field&&!k;
      if(stairs){
        for(let i=0;i<3;i++){
          const z=2-i*2,h=.53*(i+1);
          rounded(land,timber,x,h*.5,z,3.6,h,1.99,.1);
          for(let k=0;k<=i;k++){
            rounded(land,k%2?0x905238:0xa36140,x,.16+.47*k,z+1,3.51,.297,.08);
            for(const side of [-1,1])oval(land,0x603629,x+1.58*side,.17+.47*k,z+1.05,.061,.061,.031,8);
          }
          for(const side of [-1,1])for(const d of [-1,1]){
            tube(land,timber,x+1.71*side,h*.5,z+d*.83,.137,h+.29);
            tube(land,cream,x+1.71*side,h+.061,z+d*.83,.142,.058);
          }
          for(let j=-2;j<=2;j++)box(land,0xefba71,x,h-.042,z+j*.399,3.61,.084,.38);
          for(let j of [-1,1])tube(land,0xffdd67,x+1.58*j,h+.15,z,.112,.43);
          steps.push({x,z,w:3.6,d:2,h});
        }
      }else{
        for(let j=-9;j<=9;j++)box(land,j%2?0xac6c44:0x975331,x,.024,j*.39,4.1,.096,.37);
        for(const s of [-1,1]){
          for(let j=-3;j<=3;j++)tube(land,timber,x+2*s,.61,j*1.12,.11,1.24);
          rounded(land,0xffbe6c,x+s*2,1.12,0,.14,.138,7.08);
          for(let j=-3;j<3;j++)for(const side of [-1,1])
            link(land,0xe6ab71,[x+s*2,.66,j*1.12+(side<0?0:1.12)],[x+s*2,.52,j*1.12+.56],.036);
          for(let j=-3;j<=3;j++)tube(land,cream,x+2*s,1.19,j*1.12,.119,.131);
          block(x+s*2,0,.16,6.9,1.25);
        }
      }
    }
    for(let i=0;i<92;i++){
      const x=pick([-1,1])*(15+rand()*25),z=rand()*72-36;
      if(Math.abs(z)>4)tree(x,z,.71+rand()*.87);
    }
    for(let i=0;i<23;i++)tree(-34+3*i,-33-rand()*6,.85+rand()*.73);
    for(let j=0;j<61;j++){
      const x=(j%2?1:-1)*(4+rand()*22),z=rand()*60-30;
      if(Math.abs(z)>4)flowers(x,z,16+Math.floor(rand()*16),1.38);
    }
    if(field){
      for(const [x,z] of [[-11,11],[14,-18],[-4,-26]]){
        const g=group(land,x,0,z);block(x,z,3.7,3.7,8);
        tube(g,cream,0,3.1,0,2,6.2,.68,32);tube(g,0xc64732,0,7,0,1.94,2,.04,32);
        box(g,timber,0,1,1.868,1.06,2,.21);oval(g,timber,0,2,1.76,.535,.555,.147);
        patch(x,z,3.48,3.48,'#36582fc3');
        for(let k=0;k<4;k++){
          const radius=1.944-.42*k;
          tube(g,k%2?0xc94036:0xe15d3f,0,6.36+.454*k,0,radius,.535,(radius-.45)/radius,36);
        }
        tube(g,timber,0,6.16,0,1.956,.221,1,36);
        tube(g,cream,0,6.37,0,1.96,.069,1,36);
        oval(g,0xffb044,0,8.096,0,.21,.29,.21);
        for(let k=0;k<16;k++){
          const side=group(g);side.rotation.y=k*pi/8;
          if(k%4===0){
            rounded(side,timber,0,3.96,1.628,.832,1.16,.124);
            rounded(side,0x408393,0,3.96,1.707,.674,.96,.087);
            box(side,cream,0,3.96,1.77,.07,1.09,.064);
            box(side,cream,0,3.96,1.77,.703,.071,.064);
            rounded(side,timber,0,3.38,1.79,.985,.149,.29);
          }
          if(k!==0){
            sculpt(side,'bloom',k%2?0x589844:0x98b940,0,.298,2.19,.621,.465,.67);
            for(let j=-1;j<=1;j++)sculpt(side,'posy',j?0xff8787:cream,.26*j,.65+.14*Math.cos(j),2.5,.155).rotation.x=.82;
          }
          for(let j=0;j<3;j++){
            const h=rand()*4.9+.32;
            if(k!==0&&k%4)box(side,0xe7b37c,rand()*.31,h,2.013-.099*h,.38,.143,.085);
          }
        }
        tube(g,0xae5139,0,.162,0,2.016,.322,.979,32);
        tube(g,0xd36741,0,2.97,0,1.785,.095,1,32);
        for(const s of [-1,1])rounded(g,timber,s*.53,1.032,1.943,.096,2.06,.127);
        rounded(g,0x9d4736,0,1.07,1.977,.92,1.93,.177);
        for(let j=-2;j<3;j++)rounded(g,0xc86b39,j*.178,1.039,2.089,.151,1.87,.062);
        oval(g,0xffbd42,.284,.953,2.14,.082,.082,.099);
        ring(g,cream,0,1.561,2.15,.192,.047);
        // A camera-only swept volume keeps the spinning sails clear of the lens.
        occluders.push({x,z:z+2.28,camX:4.23,camZ:.35,h:9.55});
        const arms=group(root,x,5.56,z+2.28);
        for(let i=0;i<4;i++){
          const sail=group(arms);sail.rotation.z=i*pi/2;
          box(sail,0x793524,0,1.93,0,.12,3.87,.14);
          rounded(sail,0xfff8dd,.39,2.57,0,.7,2.51,.086);
          for(let j=0;j<2;j++)box(sail,0xe8613e,.392,3.42+j*.194,.048,.686,.12,.036);
          box(sail,0xcd743d,.741,2.57,.045,.055,2.58,.051);
          for(let j=1.4;j<4;j+=.5)box(sail,timber,.4,j,.07,.75,.038,.04);
        }
        oval(arms,0xfaa036,0,0,.078,.33,.33,.31);
        motion.push(t=>arms.rotation.z=t*.52);
      }
    }else{
      for(const [x,z] of [[-10,8],[5,6],[-6,-7],[12,-8],[-10,-14],[9,-21],[3,-28]])tree(x,z,1.13);
      for(const s of [-1,1])for(const z of [-4,4])lamp(-1+2*s,z,0x6effed);
      for(let j=0;j<19;j++){
        const x=rand()*27-13,z=rand()*53-28;
        const bug=group(root,x,.63,z);
        shine(bug,0,0,0,1.26,0x55ffc4,.68);
        oval(bug,lit(0xc2ffe3),0,0,0,.044,.044,.044,7).castShadow=false;
        motion.push(t=>bug.position.set(x+.83*Math.sin(t*1.18+j),.78+.54*Math.cos(t*1.51+j),z+.68*Math.sin(t*.89+j*3)));
      }
    }
  }
  const transit={safe:true,wait:0},canopy=group(root);
  if(fair){
    // Counter-rotate the gondolas so they hang level through a full revolution.
    const wheel=group(root,9,11,-24);
    block(9,-24,14,5,21);
    const cabins=[];
    for(let j=0;j<60;j++){
      const a=j*pi/30;
      oval(wheel,lit(j%2?0xffe092:0xff657b),8.78*Math.sin(a),8.78*Math.cos(a),.486,.13,.13,.132,8);
    }
    for(let i=0;i<44;i++){
      const x=i*1.6-34,z=-31.7;
      const h=1.59+.31*Math.sin(i*.58);
      rounded(land,i%2?0x843879:0x2e6077,x,h*.5,z,1.596,h,.26);
      oval(land,lit(i%2?0xff934c:0x5bf6ed),x,h,z,.122,.124,.119,9);
      if((i%5===0||i===18)&&Math.abs(x+4)>3)tree(x,z-3,.85+rand()*.61);
    }
    for(const side of [-1,1]){
      link(land,0x3aa7b6,[9+6*side,0,-23],[9,11,-23],.27);
      link(land,0xffbd67,[9+6*side,0,-25],[9,11,-25],.27);
      ring(wheel,lit(0xffec99),0,0,side*.42,9,.097);
      ring(wheel,0x317796,0,0,side*.42,8.55,.13);
    }
    oval(wheel,lit(0xffc431),0,0,0,1.22,1.22,1);
    for(let i=0;i<12;i++){
      const x=Math.sin(i*pi/6)*9,y=Math.cos(i*pi/6)*9;
      link(wheel,cream,[0,0,0],[x,y,0],.085);
      const g=group(wheel,x,y,0),color=[0xe84b64,0x29b9cc,0xffb332][i%3];cabins.push(g);
      oval(g,color,0,-1.34,0,1.22,.62,.82);
      tube(g,lit(0xffdc99),0,-.84,0,.83,.82,1,12);
      tube(g,color,0,-.26,0,1.08,.55,.2);
      for(const s of [-1,1])box(g,ink,.41*s,-.85,.77,.072,.88,.06);
      shine(g,0,-.73,0,2);
    }
    motion.push(t=>{wheel.rotation.z=t*.144;for(const cab of cabins)cab.rotation.z=-wheel.rotation.z});
    const tent=new T.CylinderGeometry(.082,3.24,3.07,5,7,true,-pi/16,pi/8);
    const pp=tent.attributes.position;
    for(let j=0;j<pp.count;j++){
      const u=pp.getY(j)/3.07+.5;
      const k=1-.28*u+.067*Math.cos((j%6-2.5)*pi/5);
      pp.setXYZ(j,pp.getX(j)*k,pp.getY(j),pp.getZ(j)*k);
    }
    tent.computeVertexNormals();
    for(const s of [-1,1])for(let j=0;j<5;j++){
      const z=24-j*9,x=s*(15+rand()*3),col=pick([0xe74055,0x1e9eae,0x9d53cc]);
      const g=group(land,x,0,z);g.rotation.y=-s*1.16;
      block(x,z,5.2,6,6.4,.83);
      patch(x,z,4.3,4.2,'#362244a2');
      patch(x-3.12*s,z,3.85,3.56,'#ffad458b');
      tube(g,col,0,1.46,0,2.94,2.94,1,16);
      for(let i=0;i<16;i++){
        const side=group(g);side.rotation.y=i*pi/8;
        const tint=i%2?col:cream;
        box(side,tint,0,1.5,2.9,1.16,3,.08);
        oval(side,tint,0,2.88,3.05,.624,.42,.26);
        const panel=mesh(side,tent,tint,0,4.52,0);
        oval(side,lit(i%2?0xffecbd:0xffad69),0,2.817,3.31,.076,.081,.076,8);
        tube(side,col,0,.27,2.966,.043,.51);
        link(side,cream,[.621,2.89,3.163],[.034,6.024,.14],.029);
        panel.castShadow=false;
      }
      tube(g,timber,0,6,0,.049,1.91);
      box(g,col,.47,6.56,0,.95,.61,.08);
      box(g,ink,0,1.43,3.03,3.12,2.57,.12);
      rounded(g,cream,0,1,3.34,3.35,.25,.81);
      rounded(g,col,0,.477,3.31,3.22,.914,.54);
      rounded(g,lit(0xffaf38),0,.74,3.597,3.17,.054,.047);
      rounded(g,lit(0xffa944),0,.13,3.597,3.17,.054,.047);
      rounded(g,0xb93657,0,2.82,3.28,3.53,.92,.184);
      for(let l=-3;l<=3;l++)oval(g,lit(0xffdf93),l*.408,2.238,3.172,.068,.079,.068,8);
      for(const u of [-1,1])tube(g,0xc16e49,u*1.559,1.77,3.21,.084,1.61);
      const lamp=shine(g,0,1.763,3.19,3.22,0xff7f3a,.41);
      motion.push(t=>lamp.material.opacity=.34+.073*Math.sin(2.9*t+j));
      sign(g,['POPCORN','PAW CLUB','COOKIES','MAGIC','LUCKY'][j],0,2.82,3.38,3.35,.78);
      for(let k=-2;k<=2;k++){
        const item=group(g,k*.556,1.144,3.39);
        const hue=k%2?0xf29465:0xff759b;
        if(j===0){
          tube(item,k%2?cream:col,0,.188,0,.166,.36,1.3,12);
          sculpt(item,'bloom',0xffd57c,0,.429,0,.194,.16,.197);
        }else if(j===1||j===4){
          oval(item,hue,0,.28,0,.26,.242,.209);
          for(const n of [-1,1]){
            oval(item,0xfa893c,n*.17,.47,0,.089,.1,.083);
            oval(item,ink,n*.083,.314,.198,.028,.045,.032,8);
          }
          oval(item,cream,0,.195,.193,.113,.062,.036,9);
        }else if(j===2){
          for(let l=0;l<4-Math.abs(k);l++)tube(item,l%2?0xfca33d:0xc27642,0,l*.127+.072,0,.222,.122,1,16);
        }else{
          tube(item,0x61337b,0,.22,0,.197,.407,.85);
          oval(item,0xffc243,0,.43,0,.257,.048,.257,10);
          oval(item,lit(hue),0,.61,0,.124,.14,.124);
        }
      }
    }
    for(let row=0;row<6;row++){
      const z=21-8*row;
      for(let k=-12;k<=12;k++){
        const x=k*1.19,h=5.24+x*x*.019;
        link(land,ink,[x,h,z],[x+1.19,5.24+(x+1.19)**2*.019,z],.029);
        const color=[0xff5e81,0xffcd7f,0x8ffff5,0xffad44][(k+12+row)%4];
        oval(land,lit(color),x,h-.22,z,.15,.241,.15);
        if(k%2===0)shine(root,x,h-.19,z,1.7,color);
      }
    }
    for(let i=0;i<19;i++){
      const g=group(root,(i%2?-1:1)*(9+rand()*16),0,rand()*62-32);
      for(let k=-1;k<=1;k++){
        const y=3.76+rand()*1.59;
        link(g,cream,[0,.1,0],[.53*k,y,0],.012);
        oval(g,[0xff4682,0x39dcf0,0xffbb2a][k+1],k*.53,y,0,.47,.6,.47);
      }
      motion.push(t=>g.rotation.z=.126*Math.sin(t+i));
    }
  }
  if(rail){
    wetTiles(surface,motion);
    for(const side of [-1,1])for(const row of [-1,1])for(const i of [1,2,3]){
      const x=side*(i*7.89+3.8),z=row*10.45;
      const seat=group(land,x,0,z);
      block(x,z,3.41,.92,1.29);
      patch(x,z,3.41,1.06,'#11183e98');
      for(const s of [-1,1]){
        rounded(seat,ink,s*1.26,.311,0,.148,.627,.7);
        rounded(seat,ink,s*1.26,.863,-.335,.12,.92,.143);
        rounded(seat,0xffab49,s*1.4,.879,0,.144,.083,.82);
      }
      for(let j=-1;j<=1;j++){
        rounded(seat,0xb8543e,0,.596,j*.274,3.25,.116,.239);
        rounded(seat,0xce7652,0,1.14+j*.177,-.335,3.23,.153,.124);
      }
      if(row>0){
        const bag=group(seat,.94,.63,0);
        rounded(bag,i%2?0xa04639:0x3a9382,0,.31,0,.89,.57,.544,.094);
        for(const u of [-1,1])rounded(bag,0xedaf53,u*.255,.31,0,.082,.577,.558);
        rounded(bag,ink,0,.66,0,.36,.121,.094);
      }
    }
    for(const z of [-3.5,3.5]){
      for(const s of [-1,1]){
        box(land,0xbdc2cf,0,.035,z+s*.74,80,.081,.12);
        box(land,0x394570,0,.012,z+s*.95,80,.019,.21);
      }
    }
    for(let i=-4;i<=4;i++){
      if(!i)continue;
      for(const s of [-1,1]){
        const x=i*7.9,z=10*s;
        block(x,z,1,1,6);
        tube(land,ink,x,2.69,z,.38,5.38,.72);
        const roof=Math.abs(i)===1&&s===-1?canopy:land;
        for(const n of [-1,1])link(roof,ink,[x,3.5,z],[x,5.42,z+n*2.8],.135);
        rounded(roof,0x304363,x,5.63,z,7.96,.34,6.6,.133);
        for(const e of [-1,1]){
          rounded(roof,0x34597d,x,5.989,z+1.62*e,7.98,.132,3.42).rotation.x=.166*e;
          box(roof,ink,x,5.27,z+3.04*e,7.96,.18,.213);
          tube(land,0xfd9e46,x,1.42+e*.128,z,.378,.092);
        }
        tube(land,0x243252,x,.27,z,.518,.546,.87);
        if(i%2!==0){
          const clock=group(roof,x+2,4.219,z+1.68);
          tube(clock,ink,0,0,0,.714,.23,1,32).rotation.x=pi/2;
          tube(clock,lit(0xffecc1),0,0,.12,.633,.08,1,36).rotation.x=pi/2;
          for(let j=0;j<12;j++){
            const a=j*pi/6;
            box(clock,ink,.511*Math.sin(a),.511*Math.cos(a),.168,.039,.115,.024).rotation.z=-a;
          }
          link(clock,ink,[0,0,.186],[.244,.221,.186],.042);
          link(clock,ink,[0,0,.186],[-.085,.426,.186],.027);
          tube(clock,ink,0,.961,0,.051,.59);
        }
        box(roof,lit(s>0?0xffbd74:0x52eaff),x,5.5,z-3.31*s,7.9,.11,.09);
        box(roof,lit(0xfff5dc),x,5.24,z,4.2,.09,.38);
        sign(roof,i%2?'BAY  09':'NORTH',x,4.22,z+.79,2.68,.72);
      }
    }
    const train=group(root);
    for(let i=-1;i<=1;i++){
      const g=group(train,i*7.96,0,0);
      rounded(g,0x1b939e,0,1.6,0,7.67,2.61,2.32,.23);
      rounded(g,ink,0,.497,0,7.76,.244,2.38,.078);
      for(const n of [-1,1]){
        rounded(g,ink,2.48*n,3.18,0,1.57,.199,1.33,.094);
        rounded(g,0x89ced3,2.59*n,1.541,0,1.094,2.23,2.41,.061);
        for(let k=-1;k<=1;k++)box(g,ink,n*2.59,3.283,k*.241,1.48,.047,.097);
      }
      rounded(g,lit(0xffae5a),0,2.71,0,7.71,.079,2.41);
      rounded(g,cream,0,2.9,0,7.62,.43,2.28,.196);
      box(g,0xe4c46a,0,.96,0,7.74,.19,2.39);
      for(let j=-3;j<=3;j++){
        rounded(g,ink,j*1.04,1.99,0,.98,1.28,2.43,.1);
        rounded(g,lit(0xffd38a),j*1.04,2,0,.84,1.08,2.48,.082);
        box(g,ink,j*1.04,2.267,0,.86,.039,2.498);
      }
      for(const s of [-1,1]){
        box(g,ink,s*3.84,1.97,0,.14,1.19,1.99);
        for(const o of [-1,1]){
          shine(g,s*4.01,.96,o*.72,1.68,0xffdb93,.71);
          oval(g,lit(0xfff6c2),s*3.93,.96,o*.72,.056,.128,.138);
          tube(g,ink,s*2.36,.37,o*.99,.369,.22,1,16).rotation.x=pi/2;
        }
      }
    }
    const barrier=group(root,-3.4,1.33,5.76);
    box(barrier,cream,3.4,0,0,6.88,.22,.17);
    for(let i=0;i<8;i++)box(barrier,0xef374d,i*.85+.24,0,0,.39,.24,.18);
    const lamps=[];
    for(const s of [-1,1]){
      const x=3.52*s;
      block(x,5.75,.48,.48,3);
      tube(land,ink,x,1.44,5.75,.13,2.88);
      box(land,ink,x,2.37,5.76,.88,1.01,.37);
      lamps.push(oval(root,lit(0xff5268),x,2.37,6,.31,.31,.123));
      if(s>0)sign(land,'09',x,3.17,5.75,1.12,.58);
    }
    for(const s of [-1,1]){
      const x=s*20;
      block(x,5.7,32,.22,1.2);
      box(land,ink,x,1,5.7,32,.15,.15);
      for(let i=0;i<32;i++)tube(land,0x536397,(4+i)*s,.5,5.7,.048,1);
    }
    motion.push((t,dt,pack)=>{
      const p=pack[0].dog.root.position;
      // Occupancy interlock. A crossing already in progress always stays clear.
      const phase=transit.phase??0;
      const occupied=Math.abs(p.z)<5.47;
      transit.phase=occupied&&phase>8.8?phase:(phase+dt)%10;
      const a=transit.phase;
      transit.safe=a>3.82;
      transit.wait=transit.safe?0:3.82-a;
      barrier.rotation.z=Math.min(1,Math.max(0,(a-3.42)*2.8))*1.561;
      for(const light of lamps)light.material=lit(transit.safe?0x68ffd4:0xff3b48);
      train.position.set(-49+a*27,.02,0);
    });
    for(const x of [-16,16]){
      sign(land,'09   /   SUNPAW',x,4.16,-23,6.5,1.3);
      box(land,ink,x,2.82,-23.22,7,5.65,.45);
      block(x,-23,7,.45,5.76);
      for(let j=-1;j<=1;j++)box(land,lit(0xffae6a),x+j*2.02,2,-22.97,1.68,2,.16);
    }
    for(const s of [-1,1])for(let j=0;j<8;j++)lamp(s*(6.5+rand()),j*8-32,0xffac55);
  }
  if(village){
    function house(x,z,style,angle=0){
      const wall=[0xffb992,0x73c6c4,0xffdc8a][style],trim=[0xad4045,0x287f86,0x2352ad][style];
      const g=group(land,x,0,z);g.rotation.y=angle;
      block(x,z,8,7,8,.92);
      patch(x,z,7.41,7.38,'#281632b0');
      rounded(g,wall,0,2.5,0,8,5,7,.15);
      rounded(g,timber,0,.28,0,8.09,.56,7.04,.074);
      rounded(g,cream,0,.54,0,8.17,.105,7.12);
      for(let j=0;j<11;j++)box(g,wall,0,.77+j*.39,0,8.042,.36,7.034).rotation.x=.007;
      for(const s of [-1,1]){
        rounded(g,cream,s*3.87,2.54,3.49,.279,4.88,.18);
        for(let j=0;j<4;j++)box(g,cream,s*4.02,1.25+j*.89,0,.085,.079,7);
        rounded(g,trim,s*4.06,2.47,-2.95,.17,4.87,.25);
      }
      rounded(g,timber,-2.46,6.18,-1.36,.92,2.68,.87,.072);
      rounded(g,cream,-2.46,7.46,-1.36,1.13,.26,1.09);
      for(let j=0;j<4;j++)box(g,0xd79169,-2.46,6.41+j*.26,-.914,.93,.048,.04);
      const smoke=group(root,x-2.46*Math.cos(angle)-1.36*Math.sin(angle),7.56,z+2.46*Math.sin(angle)-1.36*Math.cos(angle));
      for(let j=0;j<4;j++){
        const cloud=oval(smoke,new T.MeshBasicMaterial({color:0xfff8f5,transparent:true,depthWrite:false}),0,0,0,1,1,1,10);
        cloud.castShadow=false;
        motion.push(t=>{const f=(t*.19+j*.25+x*x*.01)%1;cloud.position.set(f*f*2,3.3*f,0);cloud.scale.setScalar(.21+f*.51);cloud.material.opacity=.39*(1-f)});
      }
      box(g,cream,0,4.99,0,8.62,.25,7.54);
      const roof=group(g,0,5,0);
      for(const s of [-1,1]){
        rounded(roof,trim,s*2.17,1.16,0,5.21,.4,8,.094).rotation.z=-s*.53;
        rounded(roof,cream,s*2.17,1.16,4.02,5.31,.24,.22).rotation.z=-s*.53;
        tube(roof,trim,s*4.42,.02,0,.146,8.18,1,12).rotation.x=pi/2;
        for(let j=0;j<7;j++)box(roof,trim,s*(.31+.63*j),2.55-.37*j,0,.813,.18,7.99).rotation.z=-s*.49;
        for(let j=-10;j<=10;j++)link(roof,trim,[0,2.69,.38*j],[s*4.4,.095,.38*j],.093);
        const wx=s*2.5;
        rounded(g,cream,wx,2.44,3.58,2.26,2.41,.23,.086);
        rounded(g,trim,wx,2.44,3.62,2.04,2.19,.21);
        for(const u of [-1,1]){
          rounded(g,trim,wx+u*1.27,2.44,3.69,.39,2.07,.16);
          for(let m=-3;m<=3;m++)box(g,trim,wx+u*1.27,2.44+.226*m,3.79,.32,.128,.055).rotation.x=-.31;
          for(let m=0;m<3;m++)oval(g,0xffbc78,wx+u*(.62+m*.101),2.93,3.813,.092,.44,.051,12).rotation.z=u*-.25;
        }
        rounded(g,cream,wx,3.62,3.78,2.48,.13,.52);
        patch(x+Math.cos(angle)*wx+4.14*Math.sin(angle),z+4.14*Math.cos(angle)-Math.sin(angle)*wx,2.24,2.38,'#ffb34e8c');
        box(g,lit(0xffdc8f),s*2.5,2.44,3.75,1.74,1.88,.1);
        box(g,cream,s*2.5,2.44,3.83,.12,1.88,.1);
        box(g,cream,s*2.5,2.44,3.83,1.75,.12,.1);
        rounded(g,timber,wx,1.35,3.89,2.11,.35,.44);
        rounded(g,0xca7352,wx,1.48,3.91,2.23,.109,.51);
        for(let j=-4;j<=4;j++){
          const cx=wx+j*.224;
          sculpt(g,'fern',j%2?0x76a439:0x368850,cx,1.51,3.91,.256);
          sculpt(g,'posy',j%3===0?cream:0xff5981,cx,1.74+.06*Math.sin(j*2),4.05,.134).rotation.x=1.17;
          oval(g,0xffb01c,cx,1.76+.06*Math.sin(j*2),4.096,.042,.051,.04,7);
        }
        shine(g,s*2.5,2.44,3.91,4);
      }
      tube(roof,wall,0,1.21,0,4.8,2.5,.06,4).rotation.y=pi/4;
      for(let j=0;j<21;j++)box(roof,wall,0,j*.118,0,7.89-j*.366,.12,7.06);
      tube(g,trim,0,5.59,3.6,.72,.24,1,36).rotation.x=pi/2;
      tube(g,lit(0xffdf94),0,5.59,3.74,.54,.09,1,36).rotation.x=pi/2;
      box(g,cream,0,5.59,3.81,.082,1.14,.081);
      box(g,cream,0,5.59,3.81,1.14,.082,.081);
      rounded(g,cream,0,1.68,3.56,2.13,3.5,.39,.11);
      rounded(g,trim,0,1.68,3.74,1.85,3.34,.29,.085);
      for(const s of [-1,1]){
        rounded(g,trim,.43*s,.749,3.91,.674,1.14,.087,.043);
        rounded(g,trim,.43*s,.749,3.972,.52,.96,.051);
      }
      rounded(g,0xedaf56,0,1.56,3.927,.65,.16,.058,.04);
      rounded(g,0x5b3428,0,1.56,3.965,.55,.054,.023);
      rounded(g,0xba5042,0,.028,4.67,2,.052,1.01);
      rounded(g,0xfeac63,0,.056,4.67,1.84,.024,.84);
      for(const s of [-1,1]){
        const pot=group(g,1.46*s,0,4.36);
        tube(pot,0xaf5243,0,.34,0,.32,.68,1.28,20);
        tube(pot,0xf79360,0,.621,0,.46,.119,1,20);
        sculpt(pot,'bloom',0x67993d,0,.88,0,.49,.46,.47);
        for(let j=0;j<5;j++)sculpt(pot,'posy',j%2?0xffddb1:0xff7290,.39*Math.cos(j*2.4),1.14+.23*Math.sin(j*2.4),.31,.143).rotation.x=1.29;
      }
      for(let j=0;j<16;j++){
        const a=pi*j/8;
        oval(g,j%2?0x64965b:0x3c7057,.57*Math.sin(a),2.422+.57*Math.cos(a),3.962,.082,.132,.062,9).rotation.z=-a+.73;
      }
      for(const s of [-1,1])oval(g,0xf8544d,s*.095,2.994,4.046,.127,.081,.061).rotation.z=s*.36;
      oval(g,0xffb439,.57,1.54,3.93,.13,.13,.12);
      box(g,trim,0,3.71,4,2.42,.12,1.92).rotation.x=.164;
      const mark=group(g,0,2.41,3.954);
      if(style===2){
        oval(mark,cream,0,-.19,0,.308,.235,.044);
        for(let j=-1;j<=1;j++)oval(mark,cream,j*.249,.162-.096*Math.abs(j),0,.111,.147,.051);
      }else if(style===1)ring(mark,cream,0,0,0,.334,.061);
      else box(mark,cream,0,0,0,.54,.54,.062).rotation.z=pi/4;
      if(!angle)for(const s of [-1,1]){
        const line=group(g,s*3.3,0,10);
        block(x+s*3.3,z+10,3.54,.18,1);
        box(line,cream,0,.57,0,3.76,.12,.14);
        box(line,cream,0,.21,0,3.76,.09,.14);
        for(let n=-4;n<=4;n++){
          const h=1+.1*Math.cos(n*.82);
          rounded(line,cream,n*.423,h*.5,0,.24,h,.15);
          oval(line,cream,n*.423,h-.041,0,.121,.129,.075,12);
          oval(line,0xce925f,n*.423,.57,.078,.028,.028,.015,8);
        }
        if(s===-1){
          tube(line,timber,1.87,.693,0,.094,1.38);
          rounded(line,trim,1.87,1.54,0,.69,.51,.69,.198);
          rounded(line,cream,1.87,1.55,.339,.58,.4,.068);
          rounded(line,ink,1.87,1.59,.376,.36,.064,.029);
          oval(line,0xda5758,2.23,1.69,.122,.044,.092,.18);
        }
        for(let j=-1;j<=1;j++)sculpt(line,'bloom',0x638531,j*1.164,.357,-.73,.736,.52,.57);
        flowers(x+3.3*s,z+9.34,33,1.53);
      }
    }
    for(let i=-1;i<=1;i++)house(i*11,-23,i+1);
    for(let j=0;j<3;j++)for(const s of [-1,1]){
      house(15.5*s,j*11+3,j,-s*pi*.5);lamp(4.33*s,j*10+3);
      tree(s*8.5,j*11+6,.8+rand()*.34);
      flowers(s*7,j*11+1,38,2.42);
    }
    for(let i=0;i<28;i++)tree((i%2?1:-1)*(22+rand()*15),rand()*64-32);
    for(const x of [-16,-5,5,16])lamp(x,-11);
    for(let i=-8;i<=8;i++){
      tree(i*4.81,-32-rand()*4,1.05+rand());
      sculpt(land,'bloom',0x638850,i*4.94,1.3,-29,3.77,2.33,2.87);
    }
    for(const x of [-17,-5.5,5.5,17])for(const z of [-18,-25])tree(x,z,1.28);
  }
  // Animated weather in one draw call. The same seed yields the same path on replay.
  const rain=forest||rail,count=rain?1280:436;
  const xyz=new Float32Array(count*(rain?6:3)),origins=[];
  const geo=new T.BufferGeometry(),vertices=new T.BufferAttribute(xyz,3);
  for(let i=0;i<count;i++)origins.push([rand()*69-35,rand()*14,rand()*70-35,rand()]);
  geo.setAttribute('position',vertices);
  const weather=rain?new T.LineSegments(geo,new T.LineBasicMaterial({color:0xc8ecff,transparent:true,opacity:.38,depthWrite:false})):
    new T.Points(geo,new T.PointsMaterial({map:glow,transparent:true,depthWrite:false,color:field?0xffbad2:0xffce75,size:.26,opacity:.84}));
  weather.frustumCulled=false;root.add(weather);
  // Batching keeps thousands of petals, lights and roof tiles off the per-frame traversal.
  land.updateMatrixWorld(true);
  const wind=meadowWind(T,motion);
  const leaves=new T.MeshStandardMaterial({roughness:.94,vertexColors:true}),phosphor=new T.MeshBasicMaterial({vertexColors:true});
  const batches=new Map(),matte=new T.MeshStandardMaterial({roughness:.83}),light=new T.MeshBasicMaterial();
  land.traverse(m=>{
    if(!m.isMesh||m.material.map)return;
    const grass=['fern','grass','reeds'].includes(m.geometry.name);
    const mat=grass?wind.paint:m.material.isMeshBasicMaterial?(m.geometry.attributes.color?phosphor:light):(m.geometry.attributes.color?leaves:matte),key=m.geometry.uuid+mat.uuid;
    if(!batches.has(key))batches.set(key,{mat,geo:m.geometry,all:[]});
    batches.get(key).all.push(m);
  });
  for(const {mat,geo,all} of batches.values()){
    const batch=new T.InstancedMesh(geo,mat,all.length);
    all.forEach((m,i)=>{batch.setMatrixAt(i,m.matrixWorld);batch.setColorAt(i,m.material.color);m.removeFromParent()});
    if(mat===wind.paint)batch.customDepthMaterial=wind.shadow;
    batch.receiveShadow=mat===matte||mat===leaves||mat===wind.paint;batch.castShadow=batch.receiveShadow&&all.length<750;batch.computeBoundingSphere();root.add(batch);
  }
  function update(time,dt,pack){
    const t=Motion.reduced.matches?0:time;
    motion.forEach(fn=>fn(t,dt,pack));
    weather.visible=!Motion.reduced.matches;
    if(!weather.visible)return;
    for(let i=0;i<count;i++){
      const [x,y,z,j]=origins[i],h=14-((y+t*(rain?14+4*j:.92+j*.38))%14);
      if(rain){
        vertices.setXYZ(i*2,x-h*.18,h,z);vertices.setXYZ(i*2+1,x-h*.18+.052,h-.29,z);
      }else vertices.setXYZ(i,x+Math.sin(t*1.3+j*6)+h*.4,h,z+Math.cos(y+t));
    }
    vertices.needsUpdate=true;
  }
  function blocked(x,z,r=.42){
    if(Math.abs(x)>rx-.32||Math.abs(z)>rz-.32)return true;
    if((field||forest)&&Math.abs(z)<2.97&&!bridgeX.some(a=>Math.abs(x-a)<1.86-.65*r))return true;
    if(rail&&!transit.safe&&Math.abs(z)<5.48)return true;
    return walls.some(w=>Math.abs(w.x-x)<w.dx+r&&Math.abs(w.z-z)<w.dz+r);
  }
  function ground(x,z){
    for(const a of steps)if(Math.abs(x-a.x)<=a.w/2&&Math.abs(z-a.z)<1)return a.h;
    if((field||forest)&&Math.abs(z)<3.6&&bridgeX.some(a=>Math.abs(x-a)<=2))return .072;
    return 0;
  }
  function paint(c){
    c.fillStyle=groundColor;c.fillRect(-rx,-rz,2*rx,2*rz);
    for(const {w,points} of paths){
      c.strokeStyle=trackColor;c.lineWidth=w;c.lineJoin='round';c.beginPath();
      trace(c,points);c.stroke();
    }
    if(field||forest){
      c.fillStyle='#56a9d4';c.fillRect(-32,-3,64,6);
      c.fillStyle='#ffce83';for(const x of bridgeX)c.fillRect(x-2,-3,4,6);
    }
    if(rail){c.fillStyle=transit.safe?'#65d6a8':'#ec6877';c.fillRect(-32,-1.5,64,3)}
  }
  function storm(k){
    if(!fair)return;
    const dark=new T.Color(0x41426f);
    dome.material.color.setRGB(1-.84*k,1-.8*k,1-.57*k);
    sun.intensity=2.61-1.54*k;rim.intensity=1.1-.44*k;
    hemisphere.intensity=1.53-.52*k;
    fog.color.set(fogColor).lerp(dark,k);fog.density=.0115+.023*k;
    star.visible=k<.28;
    if(starGlow)starGlow.visible=star.visible;
  }
  return {root,ground,blocked,walls,occluders,steps,paint,rx,rz,update,fog,bg,transit,storm,canopy};
}
