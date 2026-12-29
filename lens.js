// A shallow depth of field for portraits, with a sharp field for navigation.
// The standard renderer remains available on devices without multisampled float targets.
function harborLens(T,renderer,scene,camera){
  const gl=renderer.getContext(),direct=()=>renderer.render(scene,camera);
  if(!renderer.capabilities.isWebGL2||!renderer.extensions.has('EXT_color_buffer_float')||
    !gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES).includes(4)||
    !gl.getInternalformatParameter(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,gl.SAMPLES).includes(4))
    return direct;
  const screen=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType);
  const film=new T.WebGLRenderTarget(1,1,{samples:4,type:T.HalfFloatType,depthTexture});
  const uniforms={film:{value:film.texture},depth:{value:depthTexture},pixel:{value:new T.Vector2()},
    nearFar:{value:new T.Vector2(camera.near,camera.far)},focus:{value:0},iris:{value:0}};
  const grade=new T.ShaderMaterial({
    uniforms,depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 coord;
      void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
      varying vec2 coord;
      uniform sampler2D film,depth;
      uniform vec2 pixel,nearFar;
      uniform float focus,iris;
      float distanceAt(vec2 p){
        float d=texture2D(depth,p).x;
        return nearFar.x/(1.-d*(1.-nearFar.x/nearFar.y));
      }
      void main(){
        vec3 c=texture2D(film,coord).rgb;
        float amount=iris*smoothstep(focus+1.,focus+14.,distanceAt(coord));
        if(amount>.08){
          // Do not bleed nearby fur across the skyline at silhouette edges.
          vec3 sum=c;
          float weight=1.;
          vec2 v=vec2(.98,.2);
          for(int i=0;i<13;i++){
            vec2 p=coord+pixel*v*(amount*sqrt(float(i)+.55));
            float w=smoothstep(focus+.4,focus+2.,distanceAt(p));
            sum+=texture2D(film,p).rgb*w;
            weight+=w;
            v=mat2(-.73737,-.67549,.67549,-.73737)*v;
          }
          c=sum/weight;
        }
        vec2 xy=coord-.5;
        c*=1.-.34*dot(xy,xy);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  screen.add(new T.Mesh(new T.PlaneGeometry(2,2),grade));
  // The sky writes scene-linear light in this path and display color in the direct path.
  scene.traverse(o=>{if(o.material?.uniforms?.hdr)o.material.uniforms.hdr.value=true});
  return function render(focus,iris){
    const {width:w,height:h}=renderer.domElement;
    if(!w||!h)return;
    if(w!==film.width||h!==film.height){
      film.setSize(w,h);
      uniforms.pixel.value.set(1/w,1/h);
    }
    uniforms.focus.value=focus;
    uniforms.iris.value=iris*Math.min(1.25,h/790);
    renderer.setRenderTarget(film);
    renderer.render(scene,camera);
    renderer.setRenderTarget(null);
    renderer.render(screen,ortho);
  };
}
