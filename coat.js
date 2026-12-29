// Each coat uses the same continuous sculpt. Only the torso has skin weights.
// Keep the large color shapes intact even at the size of a phone screen.
function coatWorkshop(T){
  const base=new Map(),cache=new Map();
  const sat=n=>Math.max(0,Math.min(1,n));
  function smooth(a,b,x){const t=sat((x-a)/(b-a));return t*t*(3-2*t)}
  // Coat, shade, cream, inner ear, collar, eyebrow, height.
  const swatches=[
    [0xff9221,0xe76110,0xfff4d9,0xff877c,0x245ff1,0xffedb9,1],
    [0x51425f,0x3a3147,0xffebcf,0xe58077,0xed4441,0xffaf5f,.94],
    [0xffd892,0xbb632e,0xfff6dc,0xf0886d,0x008b7f,0xb76b38,.845],
    [0xc05a32,0x772e2b,0xffe2ae,0xff897e,0xffb319,0xffce8e,1.04],
    [0xffe3ac,0xbf733b,0xfff6df,0xf5806c,0x437dea,0xc87844,.615]
  ];
  const paints=swatches.map(row=>row.slice(0,6).map(c=>new T.Color(c)));
  const peach=new T.Color(0xffbf8f);
  function decode(str,type){
    const data=atob(str),arr=new Uint8Array(data.length);
    for(let i=0;i<arr.length;i++)arr[i]=data.charCodeAt(i);
    return new type(arr.buffer);
  }
  function raw(key){
    if(base.has(key))return base.get(key);
    const [v,i]=pipMesh[key],g=new T.BufferGeometry();
    const pos=Float32Array.from(decode(v,Int16Array),x=>x/16000);
    g.setAttribute('position',new T.BufferAttribute(pos,3));
    g.setIndex(new T.BufferAttribute(decode(i,Uint16Array),1));g.computeVertexNormals();
    base.set(key,g);return g;
  }
  function skin(section,y,index,weight){
    if(section===0){
      index.push(0,0,0,0);weight.push(1,0,0,0);return;
    }
    const leg=1+3*(section-1);
    const limb=smooth(.816,.49,y);
    const knee=smooth(.452,.218,y),ankle=smooth(.252,.103,y);
    index.push(0,leg,leg+1,leg+2);
    weight.push(1-limb,limb*(1-knee),limb*knee*(1-ankle),limb*knee*ankle);
  }
  function pattern(out,part,k,X,y,z,nz){
    const x=Math.abs(X),[baseColor,shadow,vanilla,rose]=paints[k];
    out.copy(baseColor);
    if(part==='head'){
      // The face paint is mapped in local coordinates in faces.js.
      const cheek=smooth(-.09,-.194,y)*smooth(.2,-.06,z);
      out.lerp(vanilla,cheek*smooth(-.329,-.07,z));
      return out.multiplyScalar(1-.16*smooth(-.19,-.435,y));
    }
    if(part==='body'){
      const bib=smooth(.30,.39,z-.13*Math.sin(x*5))*smooth(.417,.305,x);
      const sockHeight=.336+.084*smooth(.08,.39,z)+.028*Math.cos(x*7);
      const socks=smooth(sockHeight+.017,sockHeight-.017,y);
      const rump=smooth(.018,-.025,Math.hypot(x-.153,(y-.5)*1.17)-.216)*smooth(-.514,-.613,z);
      const under=smooth(.47,.34,y)*smooth(.30,.195,x);
      out.lerp(shadow,.53*smooth(.62,.23,y)+.16*smooth(-.23,-.77,z));
      if(k===3)out.lerp(shadow,.5*smooth(.78,.95,y));
      out.lerp(vanilla,Math.max(bib,socks,rump,under));
      const arch=.59+.41*smooth(.012,.32,y);
      const contact=1-.29*smooth(.16,.0,x)*smooth(.72,.27,y);
      const neck=1-.41*smooth(.08,.29,z)*smooth(.415,.79,y);
      // Two tiny seams on each of the four mitten paws.
      const seam=Math.abs(Math.abs(x-.245)-.043);
      const toe=smooth(.126,.063,y)*smooth(.135,.177,z-(z>0?.421:-.441));
      return out.multiplyScalar(arch*contact*neck*(1-.69*smooth(.014,.004,seam)*toe));
    }
    if(part==='tail'){
      out.lerp(shadow,.51*smooth(.385,.01,y));
      const tip=y+.15*z-.019*Math.cos(X*19);
      return out.lerp(vanilla,smooth(.256,.285,tip));
    }
    if(part.startsWith('ear')){
      const center=(part==='ear1'?1:-1)*.078*(y+.123)/.599;
      const w=Math.abs(X-center);
      const d=Math.pow(w/.155,2.25)+Math.pow(Math.abs((y-.13)/.197),2.25)+.65*w*(y-.09)*7;
      out.lerp(shadow,.22*smooth(.26,.49,y));
      out.lerp(rose,smooth(1.11,.88,d)*smooth(.0,.042,nz));
      out.lerp(peach,smooth(.84,.045,d)*.34*smooth(.03,.5,nz));
      return out.multiplyScalar(1-.21*smooth(.31,.028,y));
    }
    if(part.startsWith('drop')){
      out.copy(shadow).lerp(baseColor,.14+.12*smooth(-.22,-.56,y));
      if(k===3)out.lerp(vanilla,.82*smooth(-.4,-.47,y));
    }
    return out;
  }
  function geometry(part,kind=0){
    const key=part+':'+kind;
    if(cache.has(key))return cache.get(key);
    const src=raw(part);
    if(part==='nose')return src;
    const g=new T.BufferGeometry();
    const sections=part==='body'?decode(pipMesh.body[2],Uint8Array):null;
    const {position,normal}=src.attributes;
    const color=[],uv=[],si=[],sw=[],tint=new T.Color();
    g.setIndex(src.index);g.setAttribute('position',position);g.setAttribute('normal',normal);
    for(let i=0;i<position.count;i++){
      const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
      if(sections)skin(sections[i],y,si,sw);
      if(part==='head')uv.push(.5+x/1.44,.5+y/1.2);
      pattern(tint,part,kind,x,y,z,normal.getZ(i));
      if(sections){
        if(!sections[i]){
          const occlusion=Math.hypot((Math.abs(x)-.245)*.92,z-(z<0?-.427:.358));
          tint.multiplyScalar(1-.24*smooth(.305,.117,occlusion)*smooth(.79,.31,y));
        }else{
          tint.multiplyScalar(.76+.24*smooth(.134,.35,Math.abs(x)));
        }
      }
      color.push(tint.r,tint.g,tint.b);
    }
    if(uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setAttribute('color',new T.Float32BufferAttribute(color,3));
    if(si.length){
      g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));
      g.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));
    }
    g.computeBoundingSphere();
    cache.set(key,g);return g;
  }
  // Broad, softly wrapped highlights keep the palette legible at sunset.
  function finish(map=null){
    const mat=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.87});
    mat.onBeforeCompile=shader=>{
      if(map){
        shader.vertexShader='varying float front;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          front=smoothstep(-.09,.15,position.z);
        `);
        shader.fragmentShader='varying float front;\n'+shader.fragmentShader
          .replace('#include <map_fragment>','')
          .replace('#include <color_fragment>',`
            #include <color_fragment>
            diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(map,vMapUv).rgb,front);
          `);
      }
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
        float key=clamp(.54+.46*dot(normal,normalize(vec3(-.33,.89,.48))),0.,1.);
        vec3 soft=mix(vec3(.44,.295,.265),vec3(1.39,1.30,1.19),key*key);
        float daylight=clamp(normal.y*.46+.76,.32,1.);
        outgoingLight=outgoingLight*.67*(.53+.5*daylight)+diffuseColor.rgb*soft*.52;
        outgoingLight+=vec3(.13,.113,.084)*pow(key,28.)*.46;
        outgoingLight+=vec3(.056,.039,.028)*pow(key,12.);
        outgoingLight+=edge*(diffuseColor.rgb*.19+vec3(.061,.038,.036));
        #include <opaque_fragment>`);
    };
    mat.customProgramCacheKey=()=>map?'face':'coat';
    return mat;
  }
  return {geometry,fur:finish(),swatches,finish};
}
