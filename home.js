// A small playable epilogue. Pip stays on the cushion while the player can ask for another pat.
function buildHome(T,scene,C){
  const {mesh,group,oval,box,tube,link,texture,ring,shade}=C;
  const root=group(scene),cream=0xffe4ab,wood=0xb76339,walnut=0x744435,teal=0x238393;
  const bg=new T.Color(0xffc191);
  const gold=new T.DirectionalLight(0xffda96,2.4);gold.position.set(-4,7,-4);
  gold.castShadow=true;gold.shadow.mapSize.set(1024,1024);gold.shadow.normalBias=.021;gold.shadow.bias=-.0004;gold.shadow.radius=3;
  const fill=new T.DirectionalLight(0xffefd1,1.44);fill.position.set(1,4,5);
  root.add(gold,fill,new T.HemisphereLight(0xfff0e2,0xffab78,1.54));
  const warm=new T.PointLight(0xffb65a,9,7,2);warm.position.set(-4.3,2,-1.35);root.add(warm);
  const {rounded}=landscapeTools(T,C);
  // A single painted floor keeps grain continuous between boards and under the rug.
  const boards=texture(1536,1024,(c,w,h)=>{
    c.fillStyle='#ac613b';c.fillRect(0,0,w,h);
    for(let j=0;j<24;j++)for(let i=-1;i<5;i++){
      const x=365*i+(j%3)*115,y=j*44;
      c.fillStyle=['#cb804d','#d88e62','#dd9963','#cf855a'][(j+2*i+8)%4];
      c.fillRect(x,y,363,43);
      c.fillStyle='#ffe6b67f';c.fillRect(x,y,363,2);
      for(let k=0;k<18;k++){
        const a=y+3+(k*13)%38;
        c.strokeStyle=k%2?'#72381e29':'#ffe5ae38';c.lineWidth=.64+(k%3)*.38;
        c.beginPath();c.moveTo(x,a);c.bezierCurveTo(x+145,a+12*Math.sin(i+j+k),x+214,a-9*Math.cos(i+j+k),x+363,a);c.stroke();
      }
    }
  });
  boards.anisotropy=8;
  const floor=mesh(root,new T.PlaneGeometry(18,12),new T.MeshStandardMaterial({map:boards,roughness:.71}),0,0,1.98);
  floor.rotation.x=-Math.PI/2;floor.castShadow=false;
  box(root,0xf6dba9,0,3,-4.12,20,6,.23);
  for(let i=-32;i<=32;i++)box(root,0xeeb980,i*.29,3,-3.99,.019,6,.01);
  box(root,wood,0,.52,-3.94,20,1.04,.133);
  rounded(root,walnut,0,1.03,-3.83,20,.111,.181);
  rounded(root,walnut,0,.116,-3.83,20,.232,.189);
  for(let j=-14;j<15;j++)rounded(root,0xd2854e,j*.593,.59,-3.867,.531,.68,.089);
  for(const s of [-1,1])rounded(root,walnut,s*5.72,2.94,-3.81,.173,6,.27);
  for(const [x,z,w,d] of [[-1.97,1.15,1.01,.86],[1.99,1.06,1.44,1.26],[-.926,.157,1.94,1.41]]){
    const pad=shade(root,x,z,w,d,.66);pad.position.y=.057;
  }
  const dawn=texture(512,512,(c,w,h)=>{
    const grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#91cdec');grad.addColorStop(.65,'#fff2b3');grad.addColorStop(1,'#ffae84');
    c.fillStyle=grad;c.fillRect(0,0,w,h);c.fillStyle='#fffbdd';c.beginPath();c.arc(168,270,82,0,Math.PI*2);c.fill();
    for(let j=0;j<21;j++){c.fillStyle=j%2?'#7dad83':'#a7c78b';c.beginPath();c.arc(33*j,461+58*Math.sin(j*3.5),86,0,7);c.fill()}
  });
  const window=group(root,-2.16,2.96,-3.8);
  box(window,walnut,0,0,0,3.74,3.57,.19);
  mesh(window,new T.PlaneGeometry(3.51,3.35),new T.MeshBasicMaterial({map:dawn}),0,0,.113);
  box(window,cream,0,0,.18,.114,3.4,.083);box(window,cream,0,0,.18,3.48,.102,.083);
  box(window,cream,0,-1.81,.085,4,.166,.57);
  tube(window,walnut,0,1.867,.286,.047,4.41,1,16).rotation.z=Math.PI/2;
  for(const s of [-1,1]){
    oval(window,0xc6794d,s*2.23,1.867,.286,.11,.11,.11);
    for(let j=0;j<5;j++){
      const x=s*(1.41+.139*j);
      ring(window,0xc4783d,x,1.831,.287,.083,.021).rotation.y=Math.PI/2;
      const geo=new T.CylinderGeometry(.117,.125,3.414,16,24);
      const v=geo.attributes.position;
      for(let i=0;i<v.count;i++){
        const y=v.getY(i),q=Math.exp(-((y+.67)**2)*2.8);
        v.setXYZ(i,v.getX(i)*(1-.48*q)+s*q*(.31-j*.063),y,v.getZ(i)+q*.057);
      }
      geo.computeVertexNormals();
      mesh(window,geo,j%2?0xd25d50:0xe27c50,x,.005,.283);
    }
    rounded(window,0xffc868,1.94*s,-.63,.353,.652,.163,.259,.066);
  }
  const sofa=group(root,1.24,0,-2.38);
  for(const s of [-1,1]){
    for(const sign of [-1,1])tube(sofa,walnut,1.29*s,.24,.54*sign,.102,.49,.77);
    rounded(sofa,teal,s*1.5,.9,0,.53,1.12,1.68,.247);
    rounded(sofa,0x429897,s*.731,1.18,-.526,1.51,1.36,.724,.296).rotation.x=-.107;
    rounded(sofa,s<0?0xf5b841:0xfa8062,s*.931,1.243,.003,.924,.911,.429,.178).rotation.z=-s*.256;
    oval(sofa,cream,s*.931,1.243,.215,.071,.071,.028);
  }
  rounded(sofa,0x3a9e9a,0,.585,0,3.28,.51,1.59,.218);
  shade(root,1.24,-2.38,5.71,2.61,.82);
  // Four very small portraits of the friends from the walk.
  for(let i=0;i<4;i++){
    const g=group(root,.62+(i%2)*1.38,3.92-Math.floor(i/2)*1.33,-3.72);
    g.rotation.z=.05*Math.sin(i*5);rounded(g,walnut,0,0,0,1.23,1.18,.13);
    box(g,0xffefc8,0,0,.075,1.084,1.03,.042);
    const color=[0x544265,0xb6572b,0xffce8c,0xfbddae][i];
    for(const s of [-1,1]){
      const floppy=i>1||i===1&&s===1;
      oval(g,color,s*.325,floppy?.051:.219,.114,floppy?.115:.096,.196,.048).rotation.z=s*(floppy?.22:-.58);
      oval(g,0x342535,s*.162,.008,.195,.04,.057,.021);
    }
    oval(g,color,0,0,.118,.376,.289,.068);
    oval(g,0xffe9bb,0,-.109,.179,.195,.1,.028);
    oval(g,0x392231,0,-.082,.21,.064,.04,.026);
    if(i===3)for(const s of [-1,1])oval(g,0x347ceb,s*.061,.294,.147,.076,.056,.029);
  }
  const floorLamp=group(root,-4.51,0,-2.23);
  for(let j=0;j<2;j++){
    const shelf=group(root,j?4.94:-5.148,0,-2.83);
    rounded(shelf,wood,0, .76,0,1.23,1.52,.82,.071);
    rounded(shelf,walnut,0,1.534,0,1.38,.111,.911);
    for(let k=0;k<2;k++){
      rounded(shelf,walnut,0,.43+k*.664,.428,1.11,.593,.114);
      for(let i=0;i<5;i++){
        const h=.324+.179*Math.abs(Math.sin(i+j+k));
        rounded(shelf,[0xe77359,0x44978d,0xf3b747,cream,0xab5752][(i+j+k)%5],.18*(i-2),.18+h*.5+k*.664,.489,.16,h,.16);
        box(shelf,cream,.18*(i-2),.261+k*.664,.571,.154,.029,.021);
      }
    }
  }
  tube(floorLamp,walnut,0,1.17,0,.043,2.34);tube(floorLamp,walnut,0,.06,0,.39,.12);
  tube(floorLamp,new T.MeshBasicMaterial({color:0xffde8a}),0,2.47,0,.553,.85,.61,28);
  for(const s of [-1,1]){
    const g=group(root,s*3.23,0,-.72);
    shade(g,0,0,1.68,1.59,.77);
    for(let j=0;j<2;j++)tube(g,0xffb165,0,.35+j*.108,0,.353+j*.025,.038,1,32);
    tube(g,0xed925c,0,.569,0,.442,.107,1,32);
    tube(g,0x76403b,0,.636,0,.394,.035,1,32);
    tube(g,0xdf7046,0,.283,0,.319,.59,1.28,24);
    for(let i=0;i<10;i++){
      const a=i*2.4,x=Math.sin(a)*.377,z=Math.cos(a)*.37,y=1+.6*Math.sin(a+1)**2;
      link(g,0x6f994c,[0,.5,0],[x,y,z],.025);
      const leaf=oval(g,i%2?0x589454:0x879d48,x,y,z,.146,.458,.065,20);
      leaf.rotation.order='YXZ';leaf.rotation.y=a;leaf.rotation.x=.84;
    }
  }
  const rug=group(root,0,.013,.55);
  for(const [r,col] of [[3.04,0xb75447],[2.94,cream],[2.86,0xf18b5b],[2.6,0xffbd77]]){
    tube(rug,col,0,(3.06-r)*.046,0,r,.024,1,64).scale.z=r*.64;
  }
  const yarn=texture(1024,1024,(c,w,h)=>{
    c.translate(512,512);c.fillStyle='#efac62';c.fillRect(-512,-512,w,h);
    for(const [r,d,col] of [[492,36,'#c76043'],[465,6,'#ffedb6'],[414,7,'#ffe1a4'],[388,36,'#fbc375'],[321,5,'#ffe6ae']]){
      c.strokeStyle=col;c.lineWidth=d;c.beginPath();c.arc(0,0,r,0,7);c.stroke();
    }
    for(let i=0;i<90;i++){
      c.rotate(Math.PI/45);c.fillStyle=i%2?'#fff0bc':'#af483a';c.save();c.translate(0,441);c.rotate(Math.PI/4);c.fillRect(-9,-9,18,18);c.restore();
    }
    for(let i=-512;i<512;i+=4){
      c.fillStyle='#fff3e637';c.fillRect(-512,i,1024,1);
      c.fillStyle='#5a382921';c.fillRect(i,-512,1,1024);
    }
    c.strokeStyle='#fff5cd6f';c.lineWidth=2;c.setLineDash([9,11]);
    for(let r=10;r<510;r+=9){c.beginPath();c.arc(0,0,r,0,7);c.stroke()}
  });
  yarn.anisotropy=8;
  const mat=mesh(rug,new T.CircleGeometry(2.96,96),new T.MeshStandardMaterial({map:yarn,roughness:.99}),0,.034,0);
  mat.scale.y=.64;mat.rotation.x=-Math.PI/2;mat.castShadow=false;
  const bed=group(root,.61,.068,.56);
  shade(bed,0,0,3.6,2.6,.89);
  oval(bed,0x225397,0,.144,0,1.26,.254,.958,48);
  const cover=oval(bed,0x447ad0,0,.182,0,1.226,.212,.94,48);
  const piping=ring(bed,cream,0,.185,0,1.22,.025);piping.rotation.x=Math.PI/2;piping.scale.y=.763;
  oval(bed,0x89c5e6,0,.236,0,1.044,.132,.82,48);
  const stitches=texture(256,256,(c,w,h)=>{
    c.fillStyle='#548cdf';c.fillRect(0,0,w,h);
    for(let j=-4;j<5;j++){
      for(const s of [-1,1]){
        c.beginPath();c.strokeStyle='#d5e6ff28';c.lineWidth=2;
        c.moveTo(j*64,0);c.lineTo(j*64+s*w,h);c.stroke();
      }
    }
    for(let i=0;i<256;i+=4){c.fillStyle='#ffffff17';c.fillRect(0,i,256,1);c.fillRect(i,0,1,256)}
  });
  stitches.wrapS=stitches.wrapT=T.RepeatWrapping;stitches.repeat.set(4,2);
  cover.material=new T.MeshStandardMaterial({map:stitches,roughness:1});
  const name=texture(256,96,c=>{c.fillStyle='#fff5d4';c.fillRect(0,0,256,96);c.fillStyle='#1a4184';c.font='900 74px Avenir Next, sans-serif';c.textAlign='center';c.fillText('PIP',128,75)});
  mesh(bed,new T.PlaneGeometry(.59,.215),new T.MeshStandardMaterial({map:name}),0,.191,.966);
  const toy=group(root,-1.97,.308,1.15);
  oval(toy,0xe24d38,0,0,0,.275,.275,.275,24);ring(toy,cream,0,0,0,.273,.017).rotation.x=1.34;
  const plate=group(root,1.99,.11,1.06);
  tube(plate,teal,0,.103,0,.42,.22,.92,40);ring(plate,cream,0,.211,0,.395,.029).rotation.x=Math.PI/2;
  for(let i=0;i<17;i++)oval(plate,i%2?0xcc7044:0xffb948,Math.cos(i*2.4)*.29,.233,Math.sin(i*2.4)*.29,.084,.084,.072);
  const cookie=group(root);
  box(cookie,0xd98732,0,0,0,.39,.133,.09);
  for(const s of [-1,1])for(const n of [-1,1])oval(cookie,0xffb343,s*.19,n*.06,0,.096,.093,.069,18);
  const person=harborWalker(T,C,root);
  const heart=texture(128,128,c=>{
    c.fillStyle='#ff5061';c.strokeStyle='#fff7d8';c.lineWidth=6;
    c.beginPath();c.moveTo(64,118);c.bezierCurveTo(-54,42,31,-14,64,36);c.bezierCurveTo(97,-14,182,42,64,118);c.fill();c.stroke();
  });
  const love=Array.from({length:4},()=>{
    const a=new T.Sprite(new T.SpriteMaterial({map:heart,depthWrite:false,transparent:true}));
    root.add(a);return a;
  });
  const crown=new T.Vector3();
  function snuggle(dog,t,dt,age,extra){
    const bite=age>1.1&&age<4.72,pet=age>=4.72;
    dog.root.position.set(.55,.434,.56);dog.root.rotation.y=-.906+.064*Math.sin(t*2.86);
    dog.animate(t,dt,0,0,bite?'sniff':pet?'pet':'greet',bite?.235+.125*Math.sin(age*11):pet?.6+.47*Math.sin(t*3.2):age);
    dog.tail.rotation.y=(extra>0?1.43:1.13)*Math.sin(t*15);dog.tail.rotation.x=.32+.21*Math.sin(t*11);
    const owner=person.root;
    owner.rotation.y=.612;owner.position.set(-.908,.042,.061);
    // Contact stays on the forehead even while Pip tilts into the stroke.
    const stroke=Math.sin(t*4.67),amount=Math.max(0,Math.min(1,(age-4.26)*1.95));
    crown.set(.072+.098*stroke,.503-.048*stroke,.198+.135*stroke);
    dog.head.localToWorld(crown);
    person.cuddle(t,amount,crown);
    cookie.visible=bite;
    if(bite){
      cookie.position.set(0,-.225,.662);
      dog.head.localToWorld(cookie.position);
      cookie.rotation.y=dog.root.rotation.y;
      cookie.rotation.z=Math.sin(t*5)*.105;
      cookie.scale.setScalar(1-.21*Math.floor((age-1.1)/.87));
    }
    love.forEach((a,i)=>{
      const u=(age*.64+i*.25)%1;
      a.visible=pet&&(extra>0||age<10||i<2);
      a.position.set(.71+.42*Math.cos(i*4.22+u),2.13+.99*u,.7);
      a.scale.setScalar(.09+.24*Math.sin(u*Math.PI));a.material.opacity=Math.sin(Math.PI*u);
    });
  }
  return {root,rx:5,rz:5,bg,fog:null,steps:[],walls:[],ground:()=>0,blocked:()=>true,update(){},snuggle};
}
