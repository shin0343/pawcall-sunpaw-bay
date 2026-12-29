// Shared, immutable geometry. The file is embedded for offline play.
const landscapeLibrary=new WeakMap();
function landscapeTools(T,C){
  if(landscapeLibrary.has(C))return landscapeLibrary.get(C);
  const cache=new Map();
  function sculpt(g,name,color,x,y,z,w,h=w,d=w){
    if(!cache.has(name)){
      const bytes=gardenModels[name].map(s=>Uint8Array.from(atob(s),ch=>ch.charCodeAt(0)));
      const geometry=new T.BufferGeometry();
      geometry.setAttribute('position',new T.BufferAttribute(Float32Array.from(new Int16Array(bytes[0].buffer),n=>n/4096),3));
      geometry.setIndex(new T.BufferAttribute(new Uint16Array(bytes[1].buffer),1));
      geometry.setAttribute('color',new T.BufferAttribute(bytes[2],3,true));
      geometry.computeVertexNormals();geometry.name=name;
      cache.set(name,geometry);
    }
    return C.mesh(g,cache.get(name),color,x,y,z,w,h,d);
  }
  // Smooth quarter-circle bevels with flat panel normals. Reuse normalized profiles.
  function rounded(g,color,x,y,z,w,h,d,r=.058){
    const short=Math.min(w,h,d);
    const radii=[w,h,d].map(n=>Math.max(.008,Math.round(Math.min(short*.45,r)/n*64)/64));
    const key=radii.join();
    if(!cache.has(key)){
      const shape=new T.BoxGeometry(1,1,1,5,5,5);
      const {position:p,normal:n}=shape.attributes;
      for(let i=0;i<p.count;i++){
        const a=[p.getX(i),p.getY(i),p.getZ(i)];
        const v=a.map(t=>Math.sign(t)*Math.max(0,Math.round((Math.abs(t)-.1)*5)));
        const len=Math.hypot(...v);
        p.setXYZ(i,...v.map((t,j)=>Math.sign(a[j])*(.5-radii[j])+radii[j]*t/len));
        n.setXYZ(i,...v.map((t,j)=>t/radii[j]));
      }
      shape.normalizeNormals();cache.set(key,shape);
    }
    return C.mesh(g,cache.get(key),color,x,y,z,w,h,d);
  }
  const tools={sculpt,rounded};
  landscapeLibrary.set(C,tools);
  return tools;
}

// World-space surface painting. All variation has its own seed, independent of collisions.
function landscapeFloor(C,id,paths,ground,trail){
  let seed=id*8756231;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const fair=id===2,forest=id===3,rail=id===4,village=id===5;
  const paved=rail||fair,pi=Math.PI;
  let ctx;
  function patch(x,z,w,h,color){
    ctx.save();ctx.translate(x,z);ctx.scale(w,h);
    const grad=ctx.createRadialGradient(0,0,0,0,0,1);
    grad.addColorStop(0,color);grad.addColorStop(1,color.slice(0,7)+'00');
    ctx.fillStyle=grad;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  function trace(c,points){
    c.beginPath();c.moveTo(...points[0]);
    for(let j=1;j<points.length-1;j++){
      const [x,z]=points[j],[u,v]=points[j+1];
      c.quadraticCurveTo(x,z,x+.19*(u-x),z+.19*(v-z));
    }
    c.lineTo(...points.at(-1));
  }
  const map=C.texture(2048,2048,(c,W,H)=>{
    ctx=c;c.fillStyle=ground;c.fillRect(0,0,W,H);
    c.translate(W/2,H/2);c.scale(W/80,H/80);c.lineCap='round';c.lineJoin='round';
    for(let i=0;i<1720;i++){
      const r=.34+rand()**2*4.36;
      patch(rand()*80-40,rand()*80-40,1.3*r,r,i%3===1?'#13343640':forest?'#55ffee17':paved?'#ffcbac11':'#fff8a82b');
    }
    for(const {w,points} of paths){
      trace(c,points);
      for(const [extra,color] of [[1.15,'#25442b14'],[.65,'#51402330'],[.34,rail?'#ffd792':'#694c3f30'],[.17,trail+'88'],[0,trail]]){
        c.lineWidth=w+extra;c.strokeStyle=color;c.stroke();
      }
      c.lineWidth=w*.83;c.strokeStyle='#ffffd41d';c.stroke();
      if(!paved){
        for(let i=1;i<points.length;i++){
          const [x,z]=points[i-1],[X,Z]=points[i],d=Math.hypot(X-x,Z-z);
          for(let k=0;k<d*19;k++){
            const t=rand(),r=(w*.5+(rand()-.48)*.88)*(rand()>.5?1:-1);
            const u=x+t*(X-x)+r*(Z-z)/d,v=z+t*(Z-z)-r*(X-x)/d;
            c.fillStyle=k%2?ground+'81':trail+'92';c.beginPath();
            c.ellipse(u,v,.057+rand()*.18,.04+rand()*.11,rand()*pi,0,2*pi);c.fill();
          }
        }
      }
    }
    if(paved||village){
      function bricks(y,a,b){
        for(let x=a;x<b;x+=1.18){
          const X=x+Math.round(y/.64)%2*.59;
          c.beginPath();c.roundRect(X,y,1.154,.607,.065);
          c.fillStyle=rand()<.43?'#fff0ca16':'#2418350f';c.fill();
          c.lineWidth=.033;c.strokeStyle='#1e163332';c.stroke();
          c.beginPath();c.moveTo(X+.07,y+.056);c.lineTo(X+1.09,y+.056);
          c.lineWidth=.025;c.strokeStyle='#ffefda47';c.stroke();
        }
      }
      for(let i=-64;i<64;i++){
        let y=i*.64;
        if(paved||Math.abs(y+7)<2.5)bricks(y,-41,40);
        else if(y>-5)bricks(y,-3,2.6);
        else if(y>-21)for(const x of [-11,0,11])bricks(y,x-1.55,x+1.36);
      }
    }
    for(let i=0;i<15800;i++){
      let x=rand()*80-40,z=rand()*80-40;
      c.fillStyle=i%3===0?'#18223f1f':i%3===1?'#fffeb925':'#fffffb35';
      c.beginPath();c.ellipse(x,z,.016+rand()*.105,.012+rand()*.055,rand()*pi,0,2*pi);c.fill();
    }
    for(let i=0;i<1780;i++){
      const x=rand()*80-40,z=rand()*80-40;
      patch(x,z,.25+rand()*1.72,.22+rand(),i%2?'#ffeca729':'#122b431a');
    }
    if(id===1||forest)for(const s of [-1,1]){
      for(let j=-40;j<=40;j++)patch(j,2.98*s,1.5,.79+rand(),forest?'#10263ac0':'#3b733f9a');
    }
    if(fair){
      for(const {points} of paths){
        trace(c,points);c.setLineDash([.2,.6]);c.lineWidth=.105;c.strokeStyle='#ffde90';c.stroke();c.setLineDash([]);
      }
      for(let j=-3;j<=3;j++)for(let k=-4;k<=4;k++)patch(j*4,k*8-3,4,3,(j+k)%2?'#ff83534e':'#ffc88957');
      for(let i=0;i<1500;i++){
        c.fillStyle=['#fff687','#5de3df','#ff90ae'][i%3];
        c.save();c.translate(rand()*26-13,rand()*55-26);c.rotate(rand()*pi);
        c.fillRect(0,0,.08,.159);c.restore();
      }
    }
    if(rail){
      c.fillStyle='#e7cfb5';for(let i=-5;i<=5;i++)c.fillRect(-2.8,i*.86,5.6,.45);
      c.fillStyle='#edd14c';for(const s of [-1,1])c.fillRect(-40,s*5,80,.18);
      for(let i=0;i<95;i++){
        const x=rand()*64-32,z=rand()*64-32;
        patch(x,z,.26+rand()*.72,4+rand()*4,i%3?'#93dfff29':'#ffab8436');
      }
    }
  });
  map.anisotropy=8;
  return {map,patch,trace};
}

// Flow, low ripples and a bright meniscus, anchored to both banks.
function streamSurface(T,C,root,forest,motion){
  const time={value:0};
  const material=new T.MeshStandardMaterial({color:forest?0x2e98ac:0x42bcca,roughness:.32,metalness:.04});
  material.onBeforeCompile=s=>{
    s.uniforms.uClock=time;
    s.vertexShader='varying vec2 vStream;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvStream=position.xy;');
    s.fragmentShader='uniform float uClock;varying vec2 vStream;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      vec2 q=vStream;
      float t=uClock;
      float edge=abs(q.y)+0.10*sin(q.x*3.+t)+.052*sin(q.x*8.3+t*1.5);
      float slow=sin(q.y*14.+1.43*t+sin(1.57*q.x-t)+.72*sin(q.x*3.25+2.*q.y-2.6*t));
      float fast=sin(q.y*39.+1.8*sin(q.x*4.-2.*t)+2.3*t);
      float glints=smoothstep(1.46,1.92,fast+slow);
      diffuseColor.rgb*=.83+.13*slow+.06*fast;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.18,.79,.63),.53*smoothstep(1.28,2.86,edge));
      diffuseColor.rgb+=vec3(.82,1.,.97)*(.52*glints+.73*smoothstep(2.51,2.61,edge));
    `);
  };
  const water=C.mesh(root,new T.PlaneGeometry(80,5.8),material,0,.025,0);
  water.rotation.x=-Math.PI/2;water.castShadow=false;
  motion.push(t=>time.value=t);
}


// A shallow film of rain. Reproject individual lamps towards the viewer and break up
// their colour with fine ripples. No reflection render target or second scene pass.
function wetTiles(surface,motion){
  const time={value:0};
  const mat=surface.material;
  mat.onBeforeCompile=s=>{
    s.uniforms.uRain=time;
    s.vertexShader='varying vec3 vTile;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvTile=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader=`uniform float uRain;
      varying vec3 vTile;
      float wash(vec2 uv,vec2 lamp,vec2 dir){
        vec2 v=uv-lamp;
        float along=dot(v,dir);
        float across=abs(dot(v,vec2(-dir.y,dir.x)));
        return smoothstep(-.32,.83,along)*(1.-smoothstep(1.,11.,along))*(1.-smoothstep(.036,.37+.043*along,across));
      }
    `+s.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      vec2 d=normalize(cameraPosition.xz-vTile.xz+vec2(.001));
      vec2 p=vTile.xz;
      float t=uRain;
      float wav=sin(p.y*53.+sin(p.x*4.2+t)+t)+.4*cos(134.*p.y+p.x*3.-2.*t);
      p.x+=wav*.15;
      float k=0.;
      for(int i=0;i<8;i++){
        float z=float(i)*8.-32.;
        k+=wash(p,vec2(7.,z),d)+wash(p,vec2(-7.,z),d);
      }
      float blue=wash(p,vec2(4.,-6.7),d)+wash(p,vec2(-4.,-6.7),d);
      float pool=.5+.27*sin(2.*p.x+.5*p.y)+.19*sin(3.*p.y)+.12*wav;
      vec2 cell=vTile.xz*1.7;
      float h=fract(sin(dot(floor(cell),vec2(11.72,51.31)))*97.8);
      float u=fract(t*1.21+h*13.);
      float ripple=(1.-smoothstep(.002,.031,abs(length(fract(cell)-.5)-.42*u)))*(1.-u)*step(.75,h);
      totalEmissiveRadiance+=vec3(.46,.72,1.)*(.14*ripple+.073*max(0.,pool-.28))
        +(.14+max(0.,pool)*.84)*(vec3(1.,.42,.12)*k+vec3(.15,.86,1.)*blue);
    `);
  };
  motion.push(t=>time.value=t);
}


// A single wind field for every patch. The plants bend away from passing paws.
// The foot of each blade is anchored. The depth pass uses the same displacement.
function meadowWind(T,motion){
  const clock={value:0},paws={value:new T.Vector3(1e3,0,1e3)},strength={value:1};
  motion.push((time,dt,pack)=>{
    clock.value=time;
    strength.value=Motion.reduced.matches?0:1;
    paws.value.copy(pack[0].dog.root.position);
  });
  const paint=new T.MeshStandardMaterial({roughness:.89,vertexColors:true});
  const shadow=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
  for(const m of [paint,shadow]){
    m.onBeforeCompile=s=>{
      Object.assign(s.uniforms,{uBreeze:clock,uPaws:paws,uSway:strength});
      s.vertexShader='uniform float uBreeze,uSway; uniform vec3 uPaws;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        #ifdef USE_INSTANCING
          vec2 centre=instanceMatrix[3].xz;
          vec2 v=centre-uPaws.xz;
          float wave=.13*sin(uBreeze*2.7+dot(centre,vec2(.78,.54)))+.057*sin(uBreeze*5.2+centre.x*2.3);
          vec2 bend=vec2(wave,.39*wave)+v*1.26*(1.-smoothstep(.0,1.17,length(v)));
          vec2 along=normalize(instanceMatrix[0].xz);
          float fraction=smoothstep(.05,1.0,position.y)*uSway;
          transformed.xz+=fraction*vec2(dot(bend,along),dot(bend,vec2(-along.y,along.x)));
          transformed.y-=.48*fraction*dot(bend,bend);
        #endif
      `);
    };
  }
  return {paint,shadow};
}

