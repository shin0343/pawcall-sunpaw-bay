// Coastal light and surfaces, generated at load so the standalone build stays offline.
function shoreMaterials(T,scene,town,C){
  const {texture,group,oval,box,tube,link,mesh}=C;
  let state=5179;
  const rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
  const dusk={value:0},seconds={value:0};
  const noiseData=new Uint8Array(256*256);
  for(let i=0;i<noiseData.length;i++)noiseData[i]=rand()*255;
  const field=new T.DataTexture(noiseData,256,256,T.RedFormat);
  field.wrapS=field.wrapT=T.RepeatWrapping;field.magFilter=T.LinearFilter;
  field.minFilter=T.LinearMipmapLinearFilter;field.generateMipmaps=true;field.needsUpdate=true;
  const uniforms={hdr:{value:false},noiseMap:{value:field},dusk,seconds};
  const skies=`
    uniform sampler2D noiseMap;
    uniform float seconds,dusk;
    uniform bool hdr;
    vec4 exposeSky(vec3 lum){
      if(!hdr)return vec4(lum,1.);
      vec3 v=max(lum,vec3(.0));
      return vec4(v*v/(1.96-1.29*min(v,vec3(1.)))+max(v-1.,vec3(.0))*3.,1.);
    }
    float grain(vec2 p){return texture2D(noiseMap,p/256.).r;}
    float cloud(vec2 p){
      vec2 uv=p;
      float f=.52*grain(uv);
      mat2 m=mat2(1.68,1.27,-1.27,1.68);
      uv=m*uv; f+=.25*grain(uv);
      uv=m*uv; f+=.13*grain(uv);
      uv=m*uv; f+=.067*grain(uv);
      return f+.033*grain(m*uv);
    }
    vec3 sunDir(){return normalize(vec3(.3,.51-.32*dusk,-1.));}
    vec3 air(vec3 dir){
      float h=max(.0,dir.y);
      float s=max(0.,dot(dir,sunDir()));
      vec3 horizon=mix(vec3(1.,.925,.808),vec3(1.,.62,.34),dusk);
      vec3 noon=mix(horizon,vec3(.18,.59,.85),smoothstep(-.08,.69,pow(h,.73)));
      vec3 evening=mix(horizon,vec3(.76,.33,.44),smoothstep(.01,.35,h));
      evening=mix(evening,vec3(.145,.166,.375),smoothstep(.22,.65,h));
      vec3 c=mix(noon,evening,dusk);
      c+=vec3(1.,.66,.3)*(.09*pow(s,5.)+.32*pow(s,55.)+.33*pow(s,450.));
      return c+smoothstep(.99899,.99921,s)*vec3(1.,.87,.58);
    }`;
  const sky=new T.Mesh(new T.SphereGeometry(130,32,20),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms,
    vertexShader:`varying vec3 ray;void main(){ray=position;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:skies+`
    varying vec3 ray;
    void main(){
      vec3 v=normalize(ray);
      vec3 c=air(v);
      if(v.y>.008){
        vec2 uv=v.xz/(v.y+.045)*2.05+vec2(seconds*.021,0.);
        uv.y*=1.38;
        float n=cloud(uv);
        float fog=smoothstep(.015,.14,v.y)*smoothstep(.447,.67,n);
        float silver=clamp(.68+3.3*(cloud(uv+vec2(.0,.19))-n),.2,1.);
        vec3 vapor=mix(vec3(.74,.816,.92),vec3(1.,.99,.96),silver);
        vapor=mix(vapor,mix(vec3(.57,.31,.48),vec3(1.,.76,.54),silver),dusk);
        c=mix(c,vapor,fog*.8);
      }
      gl_FragColor=exposeSky(c);
    }`
  }));
  sky.onBeforeRender=(_,s,camera)=>{
    sky.position.copy(camera.position);sky.updateMatrixWorld();
  };
  sky.renderOrder=-50;scene.add(sky);
  const water=new T.Mesh(new T.PlaneGeometry(180,180,100,100),new T.ShaderMaterial({
    uniforms,vertexShader:`
      varying vec3 vWorld;uniform float seconds;
      void main(){
        vec3 p=position;p.z+=.049*sin(1.9*p.y+seconds*1.5)+.029*sin(1.2*p.x+seconds*.89);
        vWorld=(modelMatrix*vec4(p,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.);
      }`,
    fragmentShader:skies+`
      varying vec3 vWorld;
      float height(vec2 p){
        return grain(p*vec2(1.4,5.4)+vec2(seconds*.39,-seconds*.94))*.42+
               grain(p*vec2(3.,11.)+vec2(-seconds*.4,seconds*1.2))*.21+
               grain(p*vec2(.53,1.65)+seconds*.32);
      }
      void main(){
        vec2 q=vWorld.xz;
        float f=height(q);
        vec3 N=normalize(vec3((f-height(q+vec2(.066,0.)))*.51,1.,(f-height(q+vec2(0.,.046)))*.75));
        vec3 V=normalize(cameraPosition-vWorld);
        vec3 r=reflect(-V,N);
        float fr=.18+.78*pow(1.-max(0.,dot(V,N)),4.);
        vec3 base=mix(vec3(.05,.332,.49),vec3(.098,.705,.69),smoothstep(.32,1.42,f+grain(q*.12)*.25));
        vec3 color=mix(base*(1.-dusk*vec3(.05,.64,.43)),air(r)*vec3(.72,.85,.99),fr);
        float shine=max(dot(sunDir(),r),0.);
        float sun=pow(shine,520.)+.45*pow(shine,67.);
        color+=vec3(1.,.78,.38)*sun;
        color+=.33*smoothstep(1.31,1.53,f);
        float edge=min(abs(q.y+21.5),abs(abs(q.x)-24.5));
        color+=.2*(1.-smoothstep(.1,.6,edge+f*.35));
        gl_FragColor=exposeSky(mix(color,air(vec3(0.,.001,-1.)),smoothstep(28.,100.,length(q))*.74));
      }`
  }));
  water.rotation.x=-Math.PI/2;water.position.y=-.52;scene.add(water);

  // Build a tileable material with pigments at three scales, bevels and width variation.
  function surface(kind){
    const wood=kind==='wood',stone=kind==='stone',lawn=kind==='grass';
    const w=stone?1024:512;
    const map=texture(w,w,ctx=>{
      ctx.fillStyle=lawn?'#788c41':wood?'#60402c':stone?'#8a7663':'#dbd5cb';ctx.fillRect(0,0,w,w);
      if(wood||stone){
        const rows=wood?7:14,cols=wood?2:7;
        for(let j=0;j<rows;j++){
          let offset=wood?rand():j%2*.5;
          for(let i=-1;i<cols;i++){
            const x=(i+offset)*w/cols,y=j*w/rows,ww=w/cols,hh=w/rows;
            const stripe=(l,fill)=>{
              ctx.beginPath();ctx.roundRect(x+l,y+l,ww-l*2,hh-l*2,wood?2:4);ctx.fillStyle=fill;ctx.fill();
            };
            stripe(.95,wood?'#805535':'#b6a891');
            stripe(1.9,wood?'#fae3b6':'#f6ead5');
            const level=stone?rand()*9+70:rand()*11+51;
            const gradient=ctx.createLinearGradient(x,y,x+ww*.26,y+hh);
            for(const [k,b] of [[0,2],[.65,-1],[1,-4]])gradient.addColorStop(k,
              'hsl('+(wood?29:34)+','+(wood?45:24)+'%,'+(level+b)+'%)');
            stripe(3.1,gradient);
            if(wood)for(const px of [x+11,x+ww-11])for(const py of [y+13,y+hh-13]){
              ctx.fillStyle='#57412b88';ctx.beginPath();ctx.arc(px,py,1.9,0,Math.PI*2);ctx.fill();
            }
          }
        }
      }
      const im=ctx.getImageData(0,0,w,w),data=im.data;
      const scale=wood?14:lawn?38:stone?12:7;
      for(let y=0;y<w;y++)for(let x=0;x<w;x++){
        const p=(x+w*y)*4;
        let g=scale*(rand()-.5)+.04*noiseData[((y>>3)&255)*256+((x>>3)&255)]-5;
        if(wood)g+=Math.sin(y*4+2*Math.sin(x*.047+y*.03)+Math.sin(x*.033+y*.11))*6+5*Math.sin(.94*y+Math.sin(x*.04));
        if(lawn)g+=(noiseData[(y>>1)*256+(x>>1)]-127)*.15;
        for(let i=0;i<3;i++)data[p+i]+=g;
      }
      ctx.putImageData(im,0,0);
    });
    map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8;
    return map;
  }
  const paving=surface('stone'),wood=surface('wood'),grass=surface('grass'),plaster=surface('wall');
  // A contact map keeps overhangs and street furniture grounded in the shade.
  const ao=texture(1024,1024,ctx=>{ctx.fillStyle='#fff';ctx.fillRect(0,0,1024,1024)});
  ao.colorSpace=T.NoColorSpace;
  function groundPlane(map,x,z,y,w,d,unit,tint=0xffffff){
    const geo=new T.PlaneGeometry(w,d);geo.rotateX(-Math.PI/2);
    const uv=geo.attributes.uv;
    const coords=uv.clone();
    for(let i=0;i<4;i++){
      const a=geo.attributes.position.getX(i)+x,b=geo.attributes.position.getZ(i)+z;
      uv.setXY(i,a/unit,-b/unit);coords.setXY(i,a/52+.5,.5-b/52);
    }
    geo.setAttribute('uv1',coords);
    ao.channel=1;
    const material=new T.MeshStandardMaterial({color:tint,map,aoMap:ao,bumpMap:map,bumpScale:.022,roughness:.8});
    const m=new T.Mesh(geo,material);m.position.set(x,y,z);m.receiveShadow=true;scene.add(m);
  }
  groundPlane(grass,0,1,-.012,48.6,44.4,3.3,0xc5efa4);
  groundPlane(paving,0,1,0,12,44,6.96);
  for(const z of [-6,5,17])groundPlane(paving,0,z,.003,47,5.6,6.96);
  for(const x of [-16,16])groundPlane(paving,x,1,.001,4,43,6.96,0xbdada7);
  function bake(walls){
    const ctx=ao.image.getContext('2d');
    ctx.save();ctx.translate(512,512);ctx.scale(1024/52,1024/52);
    ctx.fillStyle='#4c4c4c';ctx.shadowColor='#080809b0';ctx.shadowBlur=23;
    for(const {x,z,dx,dz} of walls){
      ctx.fillRect(x-dx,z-dz,dx*2,dz*2);
    }
    ctx.restore();ao.needsUpdate=true;
  }
  const timber=new T.MeshStandardMaterial({map:wood,bumpMap:wood,bumpScale:.01,roughness:.63});
  wood.repeat.set(.82,.52);
  const masonry=new T.MeshStandardMaterial({map:plaster,bumpMap:plaster,bumpScale:.046,roughness:.9});
  const windowTexture=texture(512,512,ctx=>{
    const gradient=ctx.createLinearGradient(0,0,0,512);
    for(const [p,c] of [[0,'#a6c4c9'],[.23,'#5d8e9e'],[.47,'#335565'],[.69,'#24343d'],[1,'#545c58']])gradient.addColorStop(p,c);
    ctx.fillStyle=gradient;ctx.fillRect(0,0,512,512);
    for(let i=0;i<20;i++){
      ctx.fillStyle='rgba(21,29,43,.24)';ctx.fillRect(i*31,180+rand()*110,14+rand()*43,394);
    }
    for(const y of [322,416]){
      ctx.fillStyle='#0e1d24';ctx.fillRect(0,y,512,11);
      for(let j=0;j<11;j++){
        ctx.fillStyle=['#b6896866','#d9a37377','#69847888','#2c3a46bb'][j%4];
        const h=13+rand()*36;
        ctx.fillRect(j*47,y-h,18+rand()*24,h);
      }
    }
    ctx.fillStyle='rgba(179,234,255,.12)';
    ctx.transform(1,0,-.48,1,0,0);
    for(const [x,w] of [[120,67],[202,19],[503,128]])ctx.fillRect(x,0,w,512);
  });
  const windows=new T.MeshStandardMaterial({map:windowTexture,metalness:.11,roughness:.23,
    emissiveMap:windowTexture,emissive:0xffc575,emissiveIntensity:.18});
  const bulb=new T.MeshStandardMaterial({color:0xffedc2,emissive:0xffa347,emissiveIntensity:.43});
  function materialOf(m){
    if(m.userData.finish==='lit')return bulb;
    if(m.userData.finish==='wood')return timber;
    if(m.userData.finish==='wall')return masonry;
    if(m.userData.finish==='window')return windows;
  }
  function update(t){seconds.value=t}
  function light(k){dusk.value=k;bulb.emissiveIntensity=.4+3*k;windows.emissiveIntensity=.2+1.7*k}
  return {update,light,materialOf,bake,random:rand,field};
}

// The skyline surrounds the playable island. Leave a break in the marina for the setting sun.
function skyline(T,town,C,rand){
  const {box,group,tube,link}=C,pi=Math.PI;
  const blue=[0x385572,0x426279,0x345775,0x5d7c8c,0x698793];
  for(let i=0;i<70;i++){
    const a=i*2*pi/70;
    const coast=group(town,Math.sin(a)*55,-.7,Math.cos(a)*55);
    coast.rotation.y=a+pi;
    const cluster=.5+.5*Math.sin(a*7.7);
    const h=1+cluster*3+rand()**2*(6+14*cluster),w=3.1+rand()*2.8;
    if(Math.abs(a-pi+.29)<.23)continue;
    const city=group(coast,0,0,rand()*10-3);
    box(city,blue[i%5],0,h*.5,0,w,h,4);
    box(city,0x9ca6a6,0,h+.08,0,w+.18,.18,4.18);
    box(city,blue[(i+2)%5],0,h+.43,.1,w*.7,.85,2.7);
    if(i%4===0)tube(city,0x304252,.2,h+1.9,.22,.06,3,.3);
    for(let j=1;j<h-.5;j+=1.08){
      box(city,0x20385a,0,j,2,w*.9,.72,.04);
      box(city,0x99abaf,0,j-.39,2,w+.2,.13,.55);
      for(let k=-2;k<=2;k++)if(rand()<.34)
        box(city,0xffce88,k*.17*w,j,2.03,w*.128,.59,.02).userData.finish='lit';
    }
    if(i%3===0)for(const k of [-1,1])
      box(city,0xa8b8be,k*w*.46,h*.5,2.04,w*.088,h,.27);
    if(h<5&&i%2===0){
      link(city,0xae604b,[1,0,2],[1,9,2],.11);
      link(city,0xae604b,[-4,8,2],[4,8,2],.116);
      link(city,0xae604b,[-4,8,2],[1,9,2],.047);
      link(city,0xae604b,[-3,8,2],[-3,6,2],.033);
    }
  }
}
