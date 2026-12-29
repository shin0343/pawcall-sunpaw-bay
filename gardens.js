// One wind-deformed buffer for the lane's ground cover, palm leaves and flowering vines.
function plantHarbor(T,scene,town,C,rand){
  const {link,tube,oval,box}=C;
  const pos=[],color=[],idx=[],bend=[],clock={value:0};
  const jade=[0x195b4b,0x216445,0x276441,0x368459,0x61964a,0x85ac4b];
  const flower=[0xec4856,0xff8385,0xdc3559,0xffb05b,0xfff5d8];
  const green=()=>jade[Math.floor(rand()*jade.length)];
  const hue=new T.Color();
  function vertex(x,y,z,brightness,wind){
    pos.push(x,y,z);
    color.push(hue.r*brightness,hue.g*brightness,hue.b*brightness);
    bend.push(wind);
  }
  function leaf(x,y,z,dx,dy,dz,w,col,bow,wind=1){
    hue.set(col);
    const start=pos.length/3,f=w/Math.max(.001,Math.hypot(dx,dz));
    const nx=-dz*f,nz=dx*f;
    const light=.83+rand()*.46;
    vertex(x,y,z,.42,wind*.15);
    for(const s of [1,-1]){
      vertex(x+dx*.45+s*nx,y+dy*.5+bow,z+dz*.45+s*nz,light,wind*.62);
    }
    vertex(x+dx,y+dy,z+dz,light*1.34,wind);
    vertex(x+dx*.38,y+dy*.54+bow+w*.33,z+dz*.38,light*.85,wind*.54);
    for(const i of [0,1,4,1,3,4,4,3,2,2,0,4])idx.push(start+i);
  }
  function rosette(x,y,z,r,petals,col){
    for(let i=0;i<petals;i++){
      const a=i*2.399,l=r*(.64+rand()*.52);
      leaf(x,y,z,l*Math.sin(a),(.43+rand()*.6)*l,l*Math.cos(a),.36*l,col,.14*l,.4);
    }
  }
  function bouquet(x,y,z,r,red=false){
    for(let i=0;i<80;i++){
      const a=i*2.399,b=rand()*r;
      const xx=x+Math.sin(a)*b,zz=z+Math.cos(a)*b;
      const l=r*(.53+.53*rand()),h=l*(1-b/r);
      leaf(xx,y,zz,Math.sin(a)*l*.61,h+.18,Math.cos(a)*l*.61,l*.251,green(),.16,.53);
      if(i%5===0)rosette(xx,y+h+.17,zz,.098,6,red?flower[i%3]:flower[3+(i%2)]);
    }
  }
  function palm(x,z,h){
    for(let j=0;j<13;j++){
      const angle=j*2.399,dx=Math.sin(angle),dz=Math.cos(angle);
      const len=1.65+rand()*1.27,fall=.25+rand()*1.75;
      const lift=1.53+rand();
      const at=t=>[x+dx*len*t,h+lift*t-(fall+lift*.49)*t*t,z+dz*len*t];
      const shade=green();
      for(let v=0;v<5;v++)link(town,0x587938,at(v/5),at((v+1)/5),.035-.0048*v);
      for(let f=1;f<=23;f++){
        const u=f/24,[a,b,c]=at(u),l=Math.sin(u*Math.PI)**.48*(.58+.38*rand());
        for(const s of [-1,1]){
          leaf(a,b,c,(dx*.58+s*dz*.73)*l,(.04-.76*u)*l,(dz*.58-s*dx*.73)*l,.088*(1-.6*u),shade,.097,1.24);
        }
      }
    }
    for(let i=0;i<88;i++){
      const a=i*2.399,r=rand()*.71;
      leaf(x+r*Math.sin(a),.018,z+r*Math.cos(a),.18*Math.sin(a),.06+.24*rand(),.18*Math.cos(a),.033,green(),.06,.3);
    }
  }
  function orchard(x,z){
    for(let i=0;i<9;i++){
      const a=i*2.39,r=.46+rand()*.43;
      const cx=x+r*Math.sin(a),cz=z+r*Math.cos(a),cy=2.25+rand()*1.42;
      link(town,0x624736,[x,1.6,z],[cx,cy,cz],.095,.57);
      oval(town,0x356c3b,cx,cy,cz,.74,.66,.76,22);
      for(let j=0;j<132;j++){
        const t=j*2.399,b=rand()*2-1,rad=Math.sqrt(1-b*b);
        const u=Math.sin(t)*rad,v=Math.cos(t)*rad;
        leaf(cx+.54*u,cy+.51*b,cz+.54*v,.48*u,.23+.36*b,.48*v,.14,green(),.1,1.1);
      }
      if(i%2===0)rosette(cx,cy+.68,cz,.17,9,flower[2]);
    }
  }
  function windowBox(g,u,v){
    const p=new T.Vector3();
    for(let i=0;i<32;i++){
      const a=i*2.4,dy=Math.sin(a)*.22;
      p.set(u+rand()*1.5-.75,v-.83,3.12).applyMatrix4(g.matrix);
      leaf(p.x,p.y,p.z,Math.cos(a)*.33,.28+dy,Math.sin(a)*.35,.083,green(),.09,.62);
      if(i%2===0)rosette(p.x,p.y+.26+dy,p.z,.135,6,flower[i%5]);
    }
  }
  function finish(){
    for(let i=0;i<7800;i++){
      const x=(6.02+rand()*12)*(rand()<.5?-1:1),z=-17.7+rand()*35;
      if(Math.abs(x-16*Math.sign(x))<2||[-6,5,17].some(u=>Math.abs(z-u)<2.78))continue;
      const a=rand()*6.28,h=.08+.22*rand();
      leaf(x,0,z,.055*Math.sin(a),h,.081*Math.cos(a),.018,green(),.02,.3);
      if(i%12===0)rosette(x,h,z,.084,6,flower[i%5]);
    }
    for(const z of [-14,-6,1,8,12,16])for(const side of [-1,1]){
      for(let j=0;j<13;j++){
        const a=rand()*Math.PI*2;
        leaf(side*(3.6+rand()*1.65),.017,z+rand()*1.7,.18*Math.sin(a),.005,.18*Math.cos(a),.045,rand()>.5?0xf59743:0xb98938,.009,0);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new T.Float32BufferAttribute(color,3));
    g.setAttribute('sway',new T.Float32BufferAttribute(bend,1));
    g.setIndex(idx);g.computeVertexNormals();
    const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.79,side:T.DoubleSide});
    mat.onBeforeCompile=shader=>{
      shader.uniforms.treeTime=clock;
      shader.vertexShader='attribute float sway; uniform float treeTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float breeze=sin(treeTime*1.67+position.x*.77+position.z*.25);
        transformed.x+=sway*.053*breeze;transformed.y+=.024*sway*cos(treeTime*2.+position.z);
      `);
    };
    const grove=new T.Mesh(g,mat);grove.castShadow=grove.receiveShadow=true;scene.add(grove);
  }
  return {bouquet,palm,orchard,windowBox,finish,clock};
}
