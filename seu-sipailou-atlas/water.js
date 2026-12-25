// Project the reflected scene into the octagonal pool. The mirror pass is culled from remote views.
function poolSurface(terrain){
  const pool=terrain.children.find(x=>x.material===materials.get('water'));
  const mirror=new T.PerspectiveCamera(),buffer=new T.WebGLRenderTarget(1024,576,{depthBuffer:true});
  const planeY=.905,plane=new T.Plane(V(0,1,0),-planeY),matrix=new T.Matrix4();
  const uniforms={clock:windClock,viewMirror:{value:matrix},image:{value:buffer.texture},blend:{value:0}};
  pool.material=new T.ShaderMaterial({uniforms,vertexShader:`
    varying vec3 wp;varying vec4 m;uniform mat4 viewMirror;
    void main(){wp=position;m=viewMirror*vec4(wp,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,fragmentShader:`
    varying vec3 wp;varying vec4 m;uniform sampler2D image;uniform float blend,clock;
    void main(){
      vec2 p=wp.xz-vec2(0.,66.);
      float r=length(p);
      float angle=atan(p.y,p.x);
      float phi=mod(angle+.261799, .523599)-.261799;
      float radius=length(vec2(cos(phi)*r-8.72,sin(phi)*r));
      float w=.32*sin(p.x*3.73+p.y*5.72+clock*1.6)+.28*sin(p.x*6.3-p.y*3.3+clock*2.37)
        +.24*sin(p.y*21.2+clock*2.14+2.*sin(p.x*7.6-clock*.73))+.16*cos(p.x*14.+sin(p.y*12.+clock));
      float rip=sin(radius*13.9-clock*6.2)*exp(-.59*radius)+.37*sin(r*9.-clock*3.3)*exp(-.29*abs(r-4.));
      float f=pow(1.-abs(normalize(cameraPosition-wp).y),2.);
      vec2 uv=m.xy/m.w*.5+.5+vec2(.0045*w,.012*w+.007*rip);
      vec3 reflection=texture2D(image,clamp(uv,.002,.998)).rgb;
      vec3 base=vec3(.019,.152,.161)*(.92+.11*w+.085*rip);
      vec3 col=mix(base,reflection*vec3(.76,.935,.94)+vec3(.014,.052,.043),(.29+.59*f)*blend);
      col+=vec3(.484,.535,.483)*smoothstep(.68,.995,w+.21*rip);
      vec3 viewDir=normalize(cameraPosition-wp);
      vec3 N=normalize(vec3(.101*sin(p.x*9.+p.y*3.+clock*2.2)+.12*rip,1.,.142*w));
      vec3 S=normalize(vec3(-.91,.86,.67));
      float sunGlitter=pow(max(0.,dot(N,normalize(S+viewDir))),42.);
      col+=vec3(1.,.796,.431)*sunGlitter*1.95;
      col+=vec3(.272,.202,.102)*smoothstep(.67,.899,w+.13*rip);
      col+=vec3(.21,.29,.25)*exp(-42.*abs(radius-.91))*(.93+w);
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`});
  pool.castShadow=false;
  const center=V(0,1,66),planeCamera=plane.clone(),q=new T.Vector4(),clip=new T.Vector4();
  return function reflect(){
    const d=center.distanceTo(camera.position);
    uniforms.blend.value=1-T.MathUtils.smoothstep(d,30,63);
    if(uniforms.blend.value<=0||camera.position.y<planeY)return;
    mirror.copy(camera);mirror.position.y=planeY*2-camera.position.y;
    const forward=camera.getWorldDirection(V(0,0,0));forward.y*=-1;
    mirror.up=V(0,1,0).applyQuaternion(camera.quaternion);mirror.up.y*=-1;
    mirror.lookAt(mirror.position.clone().add(forward));mirror.updateMatrixWorld();
    matrix.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
    planeCamera.copy(plane).applyMatrix4(mirror.matrixWorldInverse);
    clip.set(planeCamera.normal.x,planeCamera.normal.y,planeCamera.normal.z,planeCamera.constant);
    const m=mirror.projectionMatrix.elements;
    q.set((Math.sign(clip.x)+m[8])/m[0],(Math.sign(clip.y)+m[9])/m[5],-1,(1+m[10])/m[14]);
    clip.multiplyScalar(2/clip.dot(q));m[2]=clip.x;m[6]=clip.y;m[10]=clip.z+1;m[14]=clip.w;
    pool.visible=false;renderer.setRenderTarget(buffer);renderer.setClearColor(0xabcad5,1);
    renderer.render(scene,mirror);renderer.setRenderTarget(null);renderer.setClearColor(0,0);pool.visible=true
  }
}
