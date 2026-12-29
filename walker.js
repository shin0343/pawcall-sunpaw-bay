// The harbor walker. Local +Z points down the leash. The lead hand is also
// the actual anchor of the loop, so the cord follows every shift of weight.
function harborWalker(T,C,parent){
  const {group,mesh,oval,ring,cord,shade,outline,inkPen}=C;
  const root=group(parent),pen=inkPen(0x503042,.009);
  const skin=0xffc196,blush=0xff826b,ink=0x392032,hair=0x643328,chestnut=0x8a4629;
  const jacket=0xffaf21,gold=0xffce51,rust=0xc55920,sky=0x2563cf,navy=0x273661;
  const sea=0x184888,bag=0xc64432,cream=0xfff3d5;
  // Smooth rings along a cubic profile. The last column optionally shifts the center.
  function lathe(g,c,x,y,z,profile){
    const path=new T.CatmullRomCurve3(profile.map(([r,h])=>new T.Vector3(r,h,0)));
    const depth=new T.CatmullRomCurve3(profile.map(([r,h,d=r,b=0])=>new T.Vector3(d,h,b)));
    const xyz=[],idx=[],n=48,m=profile.length*4;
    for(let i=0;i<=m;i++){
      const {x:w,y:v}=path.getPoint(i/m),{x:d,z:dz}=depth.getPoint(i/m);
      for(let j=0;j<n;j++){
        const a=2*Math.PI*j/n,k=i*n+j,l=i*n+(j+1)%n;
        xyz.push(w*Math.sin(a),v,dz+d*Math.cos(a));
        if(i<m)idx.push(k,l,l+n,k,l+n,k+n);
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setIndex(idx);
    geo.computeVertexNormals();geo.computeBoundingSphere();
    return mesh(g,geo,c,x,y,z);
  }
  function rim(o){outline(o,pen);return o}
  const line=(parent,color,p,r)=>cord(parent,color,p,r);
  const bun=(g,c,x,y,z,a,b,d)=>oval(g,c,x,y,z,a,b,d,36);
  shade(root,0,0,1.69,1.95,.56);
  const steps=[];
  // The boots stay planted at different depths during a pull.
  for(const side of [-1,1]){
    const s=group(root,.215*side,0,.31*side);
    shade(s,0,.049,.72,1.06,.84);
    const leg=group(s,0,.215,0);
    steps.push({s,side,leg});leg.rotation.x=-.315*side;
    rim(lathe(leg,navy,0,0,0,[[0,.06],[.143,.07],[.177,.19],[.183,.53],[.207,.81],[.194,.99],[0,1.05]]));
    lathe(leg,sea,0,0,0,[[.15,.15],[.192,.168],[.19,.258],[.155,.273]]);
    rim(lathe(s,sky,0,0,0,[[0,.07],[.211,.076,.328,.067],[.217,.181,.334,.074],[.185,.245,.237,.004],[.162,.32,.188,-.016],[0,.32]]));
    rim(lathe(s,cream,0,0,0,[[0,.005],[.212,.016,.338,.07],[.228,.059,.359,.08],[.217,.105,.348,.076],[0,.089]]));
    bun(s,cream,0,.136,.323,.186,.085,.113);
    for(let i=0;i<2;i++){
      const u=.154+i*.068,h=.268-i*.032;
      line(s,cream,[[-.118,h-.031,u],[0,h,u],[.118,h-.031,u]],.016);
    }
    bun(s,gold,side*.211,.17,-.021,.015,.045,.045);
  }
  const upper=group(root,0,1.102,0);
  rim(lathe(upper,jacket,0,0,0,[[0,-.126],[.407,-.113,.314],[.484,.017,.392],
    [.458,.427,.38],[.416,.756,.356],[.336,.91,.305],[.207,.992],[0,1.022]]));
  lathe(upper,rust,0,0,0,[[.423,-.121,.327],[.473,-.095,.369],[.48,-.031,.379],[.459,-.023,.364]]);
  rim(bun(upper,gold,0,.913,-.11,.523,.257,.501));
  // Canvas backpack with a piped flap, tab and brass fastener.
  const pack=group(upper,0,.381,-.399);
  rim(lathe(pack,bag,0,0,0,[[0,-.383],[.301,-.352,.182],[.374,-.237,.225],
    [.36,.204,.21],[.29,.348,.168],[0,.364]]));
  rim(bun(pack,0xee6248,0,.126,-.158,.368,.213,.116));
  bun(pack,0x873928,0,-.075,-.232,.057,.111,.032);
  bun(pack,gold,0,-.108,-.262,.039,.038,.015);
  for(const s of [-1,1]){
    line(upper,0x95402b,[[.27*s,.624,-.418],[.348*s,.86,-.193],[.343*s,.834,.122],[.31*s,.641,.257],[.384*s,.233,.232],[.429*s,.153,-.106]],.046);
    line(upper,cream,[[.115*s,.834,.287],[.132*s,.73,.35],[.102*s,.594,.38]],.014);
    bun(upper,navy,.102*s,.583,.38,.024,.044,.024);
  }
  line(upper,rust,[[0,-.06,.38],[0,.21,.398],[0,.548,.39],[0,.83,.309]],.012);
  bun(upper,navy,0,.708,.355,.029,.065,.019);
  bun(upper,skin,0,1.016,0,.224,.229,.227);
  // A bent sleeve tapers continuously from the shoulder to the rolled cuff.
  function sleeve(s){
    const arm=group(upper,.389*s,.684,.056);
    arm.rotation.order='YXZ';
    arm.rotation.x=s>0?-1.29:-.372;
    arm.rotation.z=s>0?.021:-.268;
    rim(lathe(arm,jacket,0,0,0,[[0,-.702,.01,-.057],[.156,-.699,.159,-.061],[.177,-.548,.185,-.05],
      [.194,-.361,.2,.007],[.19,-.177,.193,.039],[.168,.054,.168],[.098,.139,.097],[0,.172]]));
    lathe(arm,gold,0,-.647,-.058,[[.105,-.074],[.181,-.058],[.181,.055],[.134,.065]]);
    lathe(arm,rust,0,-.649,-.058,[[.172,-.017],[.184,-.011],[.184,.008],[.161,.017]]);
    const hand=group(arm,0,-.8,-.105);
    rim(bun(hand,skin,0,0,0,.146,.168,.144));
    rim(bun(hand,skin,-s*.076,.025,-.108,.092,.091,.083));
    return {arm,hand};
  }
  const grip=sleeve(1),loose=sleeve(-1);
  // The eyes, rounded cheek color and two-point catchlights echo Pip.
  const head=group(upper,0,1.537,.043);
  const eyes=[];
  const glint=new T.MeshBasicMaterial({color:0xfffdf4});
  const cocoa=new T.MeshBasicMaterial({color:ink});
  rim(bun(head,hair,0,.031,-.093,.659,.652,.566));
  rim(lathe(head,skin,0,0,.097,[[0,-.532],[.274,-.484,.321],[.524,-.33,.486],
    [.598,-.146,.546],[.584,.158,.537],[.446,.365,.443],[0,.53]]));
  for(const s of [-1,1]){
    rim(bun(head,skin,s*.578,-.13,.088,.114,.138,.097));
    bun(head,blush,s*.618,-.123,.161,.047,.064,.021);
    bun(head,hair,s*.516,.065,.359,.089,.212,.095).rotation.z=s*.13;
    const eye=group(head,s*.237,-.111,.601);eye.rotation.y=s*.374;
    bun(eye,cocoa,0,0,0,.056,.086,.025);
    bun(eye,glint,-.013,.031,.022,.015,.015,.007);
    eyes.push(eye);
    bun(head,blush,s*.379,-.209,.513,.076,.034,.022).rotation.y=s*.64;
    const brow=group(head,s*.232,.039,.595);brow.rotation.y=s*.35;
    line(brow,hair,[[-s*.069,-.019,0],[.002,.001,.008],[s*.06,.012,0]],.014);
    bun(head,chestnut,s*.43,.212,.321,.166,.254,.191).rotation.z=s*.418;
  }
  bun(head,0xf19465,0,-.184,.639,.046,.035,.025);
  line(head,cocoa,[[-.074,-.264,.613],[-.028,-.294,.606],[.018,-.294,.606],[.084,-.262,.61]],.012);
  bun(head,hair,-.232,.232,.476,.261,.159,.126).rotation.z=.427;
  bun(head,hair,.148,.231,.491,.237,.154,.12).rotation.z=-.384;
  rim(bun(head,hair,0,.213,-.616,.316,.255,.23));
  bun(head,chestnut,0,.248,-.655,.267,.218,.208);
  const cap=group(head,0,.272,-.061);
  cap.rotation.x=-.094;
  rim(lathe(cap,sky,0,0,0,[[0,-.053],[.651,-.032,.638],[.701,.036,.679],
    [.634,.267,.612],[.438,.428,.429],[.235,.498,.228],[0,.519]]));
  rim(bun(cap,sea,0,.026,.512,.679,.063,.495));
  bun(cap,sky,0,.049,.518,.664,.054,.474);
  bun(cap,navy,0,.526,0,.067,.047,.067);
  for(const s of [-1,1]){
    line(cap,sea,[[s*.44,.014,.526],[s*.409,.193,.526],[s*.286,.391,.389],[s*.124,.49,.212],[0,.517,0]],.008);
    bun(cap,sea,s*.654,.167,-.084,.028,.033,.033);
  }
  const patch=group(cap,0,.242,.617);patch.rotation.x=-.51;
  bun(patch,cream,0,0,0,.154,.149,.023);
  bun(patch,sky,0,-.038,.023,.071,.049,.014);
  for(let i=-1;i<=1;i++)bun(patch,sky,i*.056,.04-.016*Math.abs(i),.021,.023,.029,.014);
  root.traverse(o=>{if(o.isMesh)o.receiveShadow=false});
  let pace=0;
  function stride(amount){
    for(const {s,side,leg} of steps){
      const stride=side*amount;
      s.position.z=.31*stride;
      s.position.y=.15*Math.max(0,-side*Math.cos(pace))*Math.abs(Math.sin(pace))*Math.abs(amount);
      leg.rotation.x=-.315*stride;
    }
  }
  function walk(t,dt,speed){
    const moving=Math.min(1,speed/3.5);
    pace+=dt*speed*2.65;
    const a=moving*Math.sin(pace);
    stride(a);
    upper.position.y=1.102+.046*moving*Math.abs(Math.cos(pace));
    upper.rotation.set(.063*moving,.115*a,.032*a);
    head.rotation.set(.21+.062*Math.sin(t*2),.33+.21*Math.sin(t*1.7),.053*Math.cos(t*2.4));
    loose.arm.rotation.x=-.16-.52*a;
    grip.arm.rotation.x=-.56+.18*a;grip.arm.rotation.z=.59;
    for(const eye of eyes)eye.scale.y=Math.max(.095,1-Math.max(0,Math.sin(t*2.2))**144);
  }
  // Aim the hand at the moving crown. The sleeve stretches slightly with the reach.
  const palm=grip.hand.position.clone().normalize(),reach=new T.Vector3();
  const restArm=new T.Quaternion(),strokeArm=new T.Quaternion();
  function cuddle(t,amount,crown){
    grip.arm.scale.setScalar(1);
    stride(.02);
    upper.position.y=1.102;
    upper.rotation.set(.16+.045*amount,-.12,-.066);
    head.rotation.set(.28+.09*amount,.11,-.082+.048*Math.sin(t*2));
    loose.arm.rotation.x=-.31;
    grip.arm.rotation.x=-.92-1.68*amount+.127*Math.cos(t*4.6);
    grip.arm.rotation.z=.29-.28*amount;
    if(crown&&amount>0){
      upper.worldToLocal(reach.copy(crown)).sub(grip.arm.position);
      const scale=Math.max(.91,Math.min(1.21,reach.length()/grip.hand.position.length()));
      strokeArm.setFromUnitVectors(palm,reach.normalize());
      restArm.copy(grip.arm.quaternion);
      grip.arm.quaternion.slerpQuaternions(restArm,strokeArm,amount);
      grip.arm.scale.setScalar(1+(scale-1)*amount);
    }
    for(const eye of eyes)eye.scale.y=Math.max(.09,1-Math.max(0,Math.sin(t*2.2))**12);
  }
  function tug(t,kick,side){
    stride(1);upper.position.y=1.102;grip.arm.rotation.z=.021;
    upper.rotation.x=-.103+.035*Math.sin(t*6)-kick*.44;
    upper.rotation.y=-side*.12;
    head.rotation.order='YXZ';head.rotation.x=.328+.036*Math.cos(t*5);
    head.rotation.y=-side*.31;
    head.rotation.z=.078*Math.sin(t*2.6);
    loose.arm.rotation.x=-.42-.081*Math.sin(t*4)-.41*kick;
    grip.arm.rotation.x=-1.29-.042*Math.sin(t*7)+.31*kick;
    for(const eye of eyes)eye.scale.y=Math.max(.106,1-Math.max(0,Math.sin(t*2))**132);
  }
  // The cast view has no leash. Relax the shoulder and let the walker greet the player.
  function greet(t,amount){
    upper.rotation.x=.019*Math.cos(t*3);
    upper.rotation.y=-.05*amount;
    head.rotation.x=.056+.018*Math.sin(t*2);
    head.rotation.y=.073*Math.cos(t*1.7);
    head.rotation.z=-.108*amount;
    loose.arm.rotation.x=-.15+.042*Math.sin(t*2);
    grip.arm.rotation.z=.23+amount*(.53+.22*Math.sin(t*7.3));
    grip.arm.rotation.x=-.128-2.24*amount;
    for(const eye of eyes)eye.scale.y=Math.max(.095,1-Math.max(0,Math.sin(t*2.2))**144);
  }
  return {root,hand:grip.hand,tug,greet,walk,cuddle};
}
