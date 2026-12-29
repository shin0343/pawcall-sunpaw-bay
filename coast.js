// The puppy faces local +Z. Feet, hips and spine have independent motion.
function coastTools(T,scene){
  const pi=Math.PI,tau=2*pi,cream=0xfff1d1,ink=0x2f2030;
  const materials=new Map(),geos=new Map();
  function material(color){
    if(color.isMaterial)return color;
    if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.84}));
    return materials.get(color);
  }
  function geo(name,make){
    if(!geos.has(name))geos.set(name,make());
    return geos.get(name);
  }
  function group(parent,x=0,y=0,z=0){
    const obj=new T.Group();
    obj.position.set(x,y,z);parent.add(obj);return obj;
  }
  function mesh(g,geometry,c,x,y,z,w=1,h=1,d=1){
    const o=new T.Mesh(geometry,material(c));o.position.set(x,y,z);o.scale.set(w,h,d);
    o.castShadow=true;o.receiveShadow=true;
    g.add(o);return o;
  }
  const oval=(g,c,x,y,z,w,h,d,steps=16)=>mesh(g,geo('s'+steps,()=>new T.SphereGeometry(1,steps,Math.max(6,steps*.66|0))),c,x,y,z,w,h,d);
  const box=(g,c,x,y,z,w,h,d)=>mesh(g,geo('cube',()=>new T.BoxGeometry()),c,x,y,z,w,h,d);
  const tube=(g,c,x,y,z,r,h,tip=1,sides=12)=>mesh(g,geo('tube'+tip+':'+sides,()=>new T.CylinderGeometry(tip,1,1,sides)),c,x,y,z,r,h,r);
  const ring=(g,c,x,y,z,r,width)=>mesh(g,geo('ring'+r+':'+width,()=>new T.TorusGeometry(r,width,7,32)),c,x,y,z);
  function link(g,c,a,b,r,tip=1,n=8){
    const v=new T.Vector3(...a),w=new T.Vector3(...b),m=v.clone().lerp(w,.5);
    const o=tube(g,c,m.x,m.y,m.z,r,v.distanceTo(w),tip,n);
    o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),w.sub(v).normalize());
    return o;
  }
  function texture(w,h,draw){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    draw(c.getContext('2d'),w,h);
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
    return tex;
  }
  const shadeTex=texture(64,64,ctx=>{
    const ramp=ctx.createRadialGradient(32,32,1,32,32,32);
    ramp.addColorStop(0,'rgba(33,20,32,.87)');ramp.addColorStop(.6,'rgba(38,23,38,.46)');ramp.addColorStop(1,'rgba(48,24,39,0)');
    ctx.fillStyle=ramp;ctx.fillRect(0,0,64,64);
  });
  function shade(parent,x,z,rx,rz,a=.7){
    const o=mesh(parent,geo('flat',()=>new T.PlaneGeometry()),new T.MeshBasicMaterial({map:shadeTex,transparent:true,opacity:a,depthWrite:false}),x,.014,z,rx,rz,1);
    o.rotation.x=-pi/2;o.castShadow=false;return o;
  }
  const coats=coatWorkshop(T);
  const {geometry,fur,swatches}=coats;
  const face=puppyFaces(T,{group,mesh,oval,texture},coats);
  function cord(g,c,points,r){
    const path=new T.CatmullRomCurve3(points.map(t=>new T.Vector3(...t)));
    return mesh(g,new T.TubeGeometry(path,24,r,10,false),c,0,0,0);
  }
  // Extrude backfaces a fraction of a paw width for a continuous ink silhouette.
  // The skinned pass uses the very same skeleton as the animated surface.
  function inkPen(color,width){
    const pen=new T.MeshBasicMaterial({color,side:T.BackSide});
    pen.onBeforeCompile=shader=>{
      shader.uniforms.inkWidth={value:width};
      shader.vertexShader='uniform float inkWidth;\n'+shader.vertexShader.replace('#include <begin_vertex>',[
        'vec3 inv=1./vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));',
        'vec3 transformed=position+normalize(normal*inv)*inv*inkWidth;'
      ].join('\n'));
    };
    return pen;
  }
  function outline(source,mat){
    const edge=source.isSkinnedMesh?new T.SkinnedMesh(source.geometry,mat):new T.Mesh(source.geometry,mat);
    if(source.isSkinnedMesh){
      edge.bind(source.skeleton,source.bindMatrix);
      edge.frustumCulled=false;
    }
    edge.raycast=()=>{};
    source.add(edge);
  }
  function dog(kind=0){
    const [,,,,scarf,,size]=swatches[kind];
    const baby=kind===4,spaniel=kind===2||baby;
    const root=group(scene),pivot=group(root);
    const shadow=shade(root,0,0,1.65,2.38,.68);
    const torso=new T.SkinnedMesh(geometry('body',kind),fur);
    torso.castShadow=true;torso.frustumCulled=false;torso.receiveShadow=true;pivot.add(torso);
    const bones=[];
    function joint(parent,x,y,z){
      const b=new T.Bone();bones.push(b);parent.add(b);b.position.set(x,y,z);return b;
    }
    const body=joint(torso,0,.64,0),legs=[];
    for(const front of [false,true])for(const s of [-1,1]){
      const p=joint(torso,s*.245,.59,front?.358:-.427);
      const lower=joint(p,0,-.245,front?.016:-.014);
      const paw=joint(lower,0,-.236,front?.045:0);
      const contact=shade(root,s*.24,front?.44:-.446,.59,.72,.78);
      const beans=group(paw,0,-.112,.041);
      oval(beans,0xf58883,0,0,0,.072,.017,.056,24);
      for(const j of [-1,0,1])oval(beans,0xff9390,.077*j,0,.098-.026*Math.abs(j),.031,.014,.031,20);
      legs.push({p,lower,paw,front,s,contact,beans});
    }
    torso.updateMatrixWorld(true);torso.bind(new T.Skeleton(bones));
    root.scale.setScalar(size);
    const tail=group(body,0,.061,-.618);
    mesh(tail,geometry('tail',kind),fur,0,0,0);
    if(spaniel)tail.scale.setScalar(baby?.61:.78);
    if(kind===1)tail.scale.set(1,.92,1.03);

    const band=group(body,0,.114,.386);
    // A rolled collar and an enamel charm. The reverse has a two-loop tie.
    const webbing=new T.MeshStandardMaterial({color:scarf,roughness:.79});
    const gold=new T.MeshStandardMaterial({color:0xffbb28,metalness:.09,roughness:.42});
    oval(band,webbing,0,.015,0,.45,.106,.43,48);
    const badge=group(band,0,-.046,.371);
    const inset=group(badge,0,-.091,0);
    ring(badge,gold,0,.003,.008,.042,.014);
    oval(inset,0xc75b18,0,0,0,.113,.113,.044,32);
    oval(inset,gold,0,0,.018,.107,.107,.046,32);
    if(kind===0){
      for(const a of [0,pi/2]){
        const dash=group(inset,0,0,.065);dash.rotation.z=a;
        link(dash,0xa54813,[-.048,0,0],[.048,0,0],.015,1,14);
        for(const s of [-1,1])oval(dash,0xa54813,.048*s,0,0,.015,.015,.015);
      }
    }else if(spaniel){
      for(let j=0;j<5;j++){
        const a=j*2*pi/5;
        oval(inset,0xffffea,.052*Math.sin(a),.052*Math.cos(a),.06,.03,.034,.016).rotation.z=-a;
      }
      oval(inset,0xff8821,0,0,.079,.034,.034,.017);
    }else if(kind===3){
      // A three-lobed maple leaf for the chestnut pup.
      for(const s of [-1,0,1])oval(inset,0xba441d,.033*s,.016-.022*Math.abs(s),.064,.021,.05,.009,24).rotation.z=-s*.91;
      oval(inset,0xa5341d,0,-.038,.065,.009,.028,.008);
    }else{
      for(const s of [-1,1])oval(inset,0xfff4cf,.023*s,.001,.061,.033,.058,.016).rotation.z=-s*.62;
    }
    const flap=group(band,0,.005,-.426);
    for(const s of [-1,1]){
      oval(flap,webbing,.099*s,0,-.023,.097,.048,.126,24).rotation.y=-s*.59;
    }
    const head=group(body,0,.561,.455);
    if(kind===1)head.scale.set(.968,.977,1.02);
    if(kind===2)head.scale.set(1,.984,.963);
    if(kind===3)head.scale.set(1.022,.94,1.035);
    if(baby)head.scale.set(1.09,1.022,.996);
    const expression=face(head,kind);
    const crest=group(head,0,.474,.04);
    if(!spaniel){
      const curl=geometry('curl',kind);
      mesh(crest,curl,fur,.035,0,0,1,kind===1?.81:1.23,1).rotation.z=-.45;
      mesh(crest,curl,fur,-.052,0,-.004,.84,kind===1?.68:1,.91).rotation.z=.07;
      if(kind===3)crest.rotation.z=.36;
    }
    const ears=[];
    for(const s of [-1,1]){
      const long=spaniel||kind===3&&s===1;
      const ear=group(head,s*.385,.307,.01);
      mesh(ear,geometry((long?'drop':'ear')+s,kind),fur,0,0,0);
      if(long){
        ear.position.set(s*.481,.273,.121);
        ear.scale.set(1.17,baby?.892:kind===3?.754:.99,1.25);
        ear.rotation.y=-s*.26;
      }else if(kind===3)ear.scale.set(1.06,.79,1.02);
      else if(kind===1)ear.scale.set(.91,1.13,.93);
      ears.push({ear,long});
    }
    if(baby){
      const bow=group(head,.397,.35,.352);
      bow.rotation.order='YXZ';bow.rotation.y=.47;bow.rotation.z=-.42;
      for(const s of [-1,1]){
        oval(bow,0x2473ee,s*.107,.016,0,.114,.101,.071,32).rotation.z=s*.28;
        oval(bow,0x124bb5,s*.097,.012,.058,.059,.023,.009,24).rotation.z=s*.23;
        oval(bow,0x469afa,s*.066,-.083,-.019,.042,.109,.034,28).rotation.z=s*.51;
      }
      oval(bow,0x51aeff,0,0,.036,.067,.074,.065,28);
    }

    const pen=inkPen([0x83392a,0x281b3a,0x945d3e,0x712f2f,0x8b5439][kind],.0095);
    const edged=[];
    root.traverse(obj=>{if(obj.isMesh&&obj.material.vertexColors)edged.push(obj)});
    edged.forEach(obj=>outline(obj,pen));
    const bend=new T.Euler(),lowerPose=new T.Quaternion(),padPose=new T.Quaternion();
    function animate(time,dt,speed,jump=0,gesture='',age=0,sick=false){
      const run=Math.min(1,speed/4.1),phase=dogState.phase+=speed*dt*4.9;
      const stand=Math.max(0,1-run),breath=Math.sin(time*3.54);
      const pet=gesture==='pet'?Math.sin(pi*Math.min(1,age/1.2)):0;
      const wave=gesture==='wave'?Math.sin(pi*Math.min(1,age/1.35)):0;
      const dip=gesture==='sniff'?Math.sin(pi*Math.min(1,age/1.4)):0;
      const glad=gesture==='greet'?Math.sin(pi*Math.min(1,age/1.15)):0;
      const brace=gesture==='brace'?Math.min(1,age*6):0;
      const lift=Math.abs(Math.sin(phase))*.08*run;
      pivot.position.y=jump+glad*.16;
      shadow.material.opacity=.74-Math.min(.5,jump*.43);
      body.position.y=.64+.022*breath+lift-.07*pet-brace*(.17+.033*Math.sin(time*13));
      body.rotation.x=brace*.21-.09*Math.sin(phase*2)*run-.15*Math.sin(jump*3)+.32*dip;
      body.rotation.z=.035*Math.sin(phase)*run+.018*stand*Math.sin(time*2)+wave*.12;
      const curious=Math.pow(.5+.5*Math.cos(time*1.54+kind*3),4);
      head.rotation.y=.126*Math.sin(time*1.61+kind)*stand+.126*pet;
      head.rotation.z=stand*(.052*Math.sin(time*2.18+kind)+curious*(kind%2?.166:-.16))+pet*.299+glad*.186;
      head.rotation.x=-.114-.225*brace+.03*breath-.077*run+.56*dip-.119*pet+(sick?.23:0);
      tail.rotation.y=Math.sin(time*(sick?4:11+2*run))*(sick?.24:.87+pet*.32);
      tail.rotation.x=.18*Math.sin(time*7)+.35*pet-(sick?.93:0);
      flap.rotation.x=Math.sin(time*11)*.23+run*.48;
      badge.rotation.z=Math.sin(time*6)*.21;
      badge.rotation.x=.048*Math.sin(time*7)-Math.abs(Math.sin(phase))*.32*run;
      expression(time,run,pet,glad,brace,dip,sick);
      crest.rotation.x=-.093*run+.058*Math.sin(phase*2.3)+.03*breath;
      for(let i=0;i<2;i++){
        const s=i?1:-1,{ear,long}=ears[i];
        ear.rotation.z=-s*((long?-.058:.214)+lift*1.52+.027*Math.sin(time*5+s)
          +pet*.364+(sick?.535:0)-curious*.093*(i===kind%2));
        ear.rotation.x=long?
          -.14+.28*run*Math.sin(phase*2+.41*i)+.058*breath:
          -run*.22+.082*run*Math.sin(phase*2+.32*i);
      }
      for(const {p,lower,paw,s,front,contact,beans} of legs){
        const a=phase+(s===1?pi:0)+(front?0:pi);
        const swing=Math.cos(a)*run;
        const flex=Math.max(0,-Math.sin(a))*run;
        contact.material.opacity=.89*Math.max(0,1-2.4*jump-flex*1.2-(front&&s===-1?wave*2:0));
        contact.position.z=(front?.44:-.435)+.27*swing;
        p.rotation.x=brace*(front?-.72:.51)-.636*swing+(front?-.64:.75)*Math.min(1,jump*2);
        const raised=front&&s===-1?wave:0;
        p.rotation.z=0;
        p.position.y=.59-brace*.088+flex*.078-.087*swing*swing+.038*raised;
        lower.rotation.set(flex*(front?.8:-.68),0,0);
        paw.rotation.set(-p.rotation.x-lower.rotation.x*.83,0,0);
        beans.visible=raised>.17||jump>.21;
        if(raised>0){
          const flick=Math.sin(age*15.7);
          p.rotation.z=(-.91+.071*flick)*raised;
          p.rotation.x-=1.19*raised;
          lowerPose.setFromEuler(bend.set(-1.99*raised,0,(-.66+.28*flick)*raised));
          padPose.setFromEuler(bend.set(-1.545*raised,-.135*raised,.39*flick*raised));
          lower.quaternion.copy(p.quaternion).invert().multiply(lowerPose);
          paw.quaternion.copy(lowerPose).invert().multiply(padPose);
        }
      }
    }
    const dogState={root,animate,phase:kind,head,body,legs,tail,band};
    return dogState;
  }
  return {group,mesh,oval,box,tube,ring,link,texture,shade,dog,material,cord,inkPen,outline};
}
