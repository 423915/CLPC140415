// Shared clock for the interactive tour, pooled jets and the offline film render.
const windClock={value:0};
let animateGarden=null;
function motionLayer(){
  const localSeed=seed,group=new T.Group();
  seed=194812;
  // A creased, five-lobed blade. The stem, leaf veins and lobes move as a single instance.
  const rim=[[0,-1.05],[.13,-.65],[.28,-.71],[.22,-.39],[.53,-.47],[.76,-.76],[.75,-.38],[.98,-.42],[.82,-.07],[.43,.12],[.78,.19],[.95,.46],[.64,.47],[.71,.63],[.34,.61],[.04,.44],[.015,1.09],[-.017,1.09],[-.035,.43],[-.34,.61],[-.72,.63],[-.65,.47],[-.94,.46],[-.78,.18],[-.43,.12],[-.82,-.07],[-.99,-.42],[-.73,-.38],[-.76,-.76],[-.53,-.47],[-.22,-.39],[-.31,-.71],[-.12,-.65]];
  let p=[],colors=[];
  const point=([x,z])=>[x,.115*Math.abs(x)+.126*Math.sin(z*2.73+x)+.078*z,z];
  for(let i=0;i<rim.length;i++){
    p.push(0,.024,.32,...point(rim[i]),...point(rim[(i+1)%rim.length]));
    colors.push(1,.829,.538,1,.962,.782,.893,.698,.411)
  }
  const leafG=new T.BufferGeometry();
  leafG.setAttribute('position',new T.Float32BufferAttribute(p,3));leafG.setAttribute('color',new T.Float32BufferAttribute(colors,3));leafG.computeVertexNormals();
  const foliageM=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,emissive:0x3b1b03});
  const count=848,leaves=new T.InstancedMesh(leafG,foliageM,count),data=[],dummy=new T.Object3D();
  leaves.frustumCulled=false;leaves.instanceMatrix.setUsage(T.DynamicDrawUsage);
  for(let i=0;i<count;i++){
    const main=i<565,nearPool=i>=745;
    const a=rand()*TAU,r=9+rand()*18;
    let x=main?(rand()-.5)*14:nearPool?Math.cos(a)*r:(rand()-.5)*153,
        z=main?92+rand()*163:nearPool?66+Math.sin(a)*r:rand()>.45?123+rand()*12:55+rand()*24;
    data.push({x,z,off:rand(),rate:.087+rand()*.088,h:8+rand()*6.3,a,s:.062+rand()*.074,twist:.63+rand()*.66});
    leaves.setColorAt(i,new T.Color(pick([0xe6a32b,0xc9751a,0xe98919,0xe6ab41,0xbd5220,0xfcbe4b,0xe8b66a])))
  }
  group.add(leaves);
  // Ballistic water particles from the central jet and the twelve small ring nozzles.
  const drops=[],pts=[],tint=[],scales=[];
  function drop(type,x,z,a,r,delay,size){
    drops.push({type,x,z,a,r,delay,sp:.82+rand()*.41,dy:rand()});pts.push(0,0,0);
    const c=new T.Color(pick([0xf3ffff,0xe3ffff,0x8bbdc4,0xbfe1df,0xd1f5f1]));
    tint.push(c.r,c.g,c.b);scales.push(size)
  }
  for(let i=0;i<1520;i++)drop(0,0,66,rand()*TAU,.14+rand()**1.7*1.36,rand(),.018+.053*rand());
  for(let j=0;j<12;j++){
    const a=TAU*j/12,x=Math.cos(a)*8.72,z=66+Math.sin(a)*8.72;
    for(let k=0;k<9;k++){
      const angle=k*TAU/9;
      for(let n=0;n<17;n++)drop(1,x,z,angle,.94,(rand()+n)/17,.019+rand()*.021);
      for(let n=0;n<10;n++)drop(2,x+.91*Math.cos(angle),z+.91*Math.sin(angle),rand()*TAU,.22+rand()*.165,rand(),.014+rand()*.031)
    }
  }
  for(let j=0;j<420;j++)drop(3,0,66,TAU*rand(),3.974+rand()*.104,rand(),.016+rand()*.022);
  const pg=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(pts,3);
  pos.setUsage(T.DynamicDrawUsage);pg.setAttribute('position',pos);
  pg.setAttribute('aSize',new T.Float32BufferAttribute(scales,1));pg.setAttribute('color',new T.Float32BufferAttribute(tint,3));
  const pm=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexColors:true,
    uniforms:{height:{value:1080}},vertexShader:`
    uniform float height;attribute float aSize;varying vec3 shade;
    void main(){
      vec4 cp=modelViewMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*cp;
      gl_PointSize=clamp(aSize*height*projectionMatrix[1][1]/max(1.,-cp.z),1.1,13.);
      shade=color;
    }`,fragmentShader:`
    varying vec3 shade;
    void main(){
      vec2 q=gl_PointCoord*2.-1.;float a=1.-smoothstep(.16,1.,dot(q,q));
      gl_FragColor=vec4(shade+vec3(.15)*max(0.,1.-length(q+vec2(.26,.4))*3.),a*.81);
      #include <colorspace_fragment>
    }`});
  const droplets=new T.Points(pg,pm);droplets.frustumCulled=false;droplets.renderOrder=4;group.add(droplets);
  const rings=new T.InstancedMesh(new T.RingGeometry(.976,1,52),
    new T.MeshBasicMaterial({color:0xc5efe6,side:T.DoubleSide,transparent:true,opacity:.42,depthWrite:false}),48);
  rings.frustumCulled=false;group.add(rings);
  const sheet=new T.Mesh(new T.CylinderGeometry(3.97,4.073,2.597,100,1,true),new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{clock:windClock},
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 v;uniform float clock;
      void main(){
        float a=v.x*6.283185;
        float strand=sin(a*202.+.3*sin(a*107.+v.y*3.));
        float l=sin(31.*a+sin(a*51.)+.7*cos(clock*2.+a*4.))-.45*sin(a*17.);
        float k=smoothstep(.28,.97,l)*(.13+.18*strand+.09*cos(clock*13.+v.y*28.+strand));
        gl_FragColor=vec4(.71,.927,.925,max(0.,k)*(.55+.45*v.y));
      }`
  }));sheet.position.set(0,2.218,66);group.add(sheet);
  seed=localSeed;
  function tick(t,inSummer,height){
    windClock.value=t;leaves.visible=!inSummer;
    if(!inSummer){
      for(let i=0;i<data.length;i++){
        const d=data[i],v=(d.off+t*d.rate)%1,phase=d.a+t*d.twist;
        const x=d.x+1.26*Math.sin(phase)+.27*Math.cos(phase*3.3)+1.72*v;
        const z=d.z+.67*Math.sin(phase*1.53)+.46*Math.cos(phase*2.6);
        const floor=x*x+(z-66)**2<211?.926:.167;
        const y=floor+(1-v)*d.h+.17*Math.sin(phase*3.4)*Math.sin(v*PI);
        const eye=camera.position;
        const near=T.MathUtils.smoothstep((x-eye.x)**2+(y-eye.y)**2+(z-eye.z)**2,.67,4.33);
        const k=d.s*Math.min(1,v*9,(1-v)*13)*near;
        dummy.scale.setScalar(k);
        dummy.position.set(x,y,z);dummy.rotation.set(.9*Math.sin(phase*2.84)+.41,t*d.twist*2.345+d.a,.84*Math.sin(phase*1.744)+.31);
        dummy.updateMatrix();leaves.setMatrixAt(i,dummy.matrix)
      }
      leaves.instanceMatrix.needsUpdate=true
    }
    const y0=.92;
    for(let i=0;i<drops.length;i++){
      const d=drops[i],k=d.type,v=(d.delay+t*d.sp*[.68,2.04,3.91,1.44][k])%1;
      let r,y;const q=d.a;
      if(k===0){
        const pulse=.92+.133*Math.sin(t*1.651)+.044*Math.cos(t*3.77);
        r=d.r*v*(.676+.42*v);y=3.55+(2.44+1.06*d.dy-1.131*d.r)*4*v*(1-v)*pulse
      }else if(k===1){r=d.r*v;y=1.321+.331*v-.743*v*v+.019*Math.sin(t*5.6+q)*Math.sin(v*PI)}
      else if(k===2){r=d.r*v;y=y0+.184*(.37+d.dy)*4*v*(1-v)}
      else{r=d.r+.12*v;y=3.499-2.578*v*v}
      pos.setXYZ(i,d.x+r*Math.cos(q),y,d.z+r*Math.sin(q))
    }
    pos.needsUpdate=true;pm.uniforms.height.value=height;
    for(let i=0;i<48;i++){
      const a=TAU*(i%12)/12,tick=(t*.54+Math.floor(i/12)*.25+.17*i)%1;
      dummy.position.set(8.72*Math.cos(a),.913,66+8.72*Math.sin(a));
      dummy.rotation.set(-PI/2,0,0);dummy.scale.setScalar(.74+tick*1.32);dummy.updateMatrix();rings.setMatrixAt(i,dummy.matrix)
    }
    rings.instanceMatrix.needsUpdate=true
  }
  group.visible=false;scene.add(group);
  return {group,tick}
}
