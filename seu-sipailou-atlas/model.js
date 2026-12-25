/* Four historic buildings at Sipailou. Local +Z faces the south entrance.
   Units are metres; survey anchors and inferred work are distinguished in the catalogue. */
const T=THREE, V=(x,y,z)=>new T.Vector3(x,y,z), PI=Math.PI, TAU=2*PI;
const stone=0xd1c4b4, pale=0xede2d2, trim=0xe1d4bf, darkStone=0x9e8c78,
  baseStone=0xb7a998, edge=0x8a7968, wood=0x503327, frame=0x483d32, brass=0xc0944c,
  slate=0x514f4b, rust=0xa05440, patina=0x467968, deep=0x284e45, stucco=0xd9ceba;
let seed=177;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function pick(a){return a[Math.floor(rand()*a.length)]}
const both=[-1,1], materials=new Map(), cube=new T.BoxGeometry(), meshCache=new Map();
let root,matrices,bins;
function start(){
  root=new T.Group();matrices=[new T.Matrix4()];bins=new Map();
}
function at(x,y,z,a,fn){
  const m=new T.Matrix4().makeRotationY(a);m.setPosition(x,y,z);
  matrices.push(matrices.at(-1).clone().multiply(m));fn();matrices.pop()
}
function getMat(k){
  if(materials.has(k))return materials.get(k);
  let mat;
  if((k==='canopy'||k==='planeLeaves')){
    mat=new T.MeshLambertMaterial({map:leafTex(),alphaTest:.34,vertexColors:true,side:T.DoubleSide});
    if(k==='planeLeaves'){
      mat.emissive.setHex(0x412409);mat.emissiveIntensity=.38;
    }
    mat.onBeforeCompile=s=>{
      s.uniforms.clock=windClock;
      s.vertexShader='uniform float clock;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        vec3 p=position; float gain=clamp((p.y-3.)*.09,0.,1.);
        transformed.x+=gain*(.122*sin(clock*1.27+p.z*.48+p.x*.22)+.036*sin(clock*2.43+p.y*2.1));
        transformed.y+=gain*(.06*cos(clock*1.53+p.x*.71)+.018*sin(clock*3.3+p.z));
      `);
      s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
        float subsurface=pow(max(dot(normalize(vViewPosition),normalize(mat3(viewMatrix)*vec3(.91,-.86,-.67))),0.),2.);
        outgoingLight+=diffuseColor.rgb*(.134+.48*subsurface)*vec3(1.,.766,.395);
        #include <opaque_fragment>`);
      s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n if(!gl_FrontFacing)normal=-normal;')};
  } else {
    const glossy=k==='glass',metal=k==='metal';
    mat=new T.MeshStandardMaterial({vertexColors:true,roughness:glossy?.26:metal?.45:k==='copper'?.45:.83,metalness:metal?.27:glossy?.15:k==='copper'?.18:0,side:k==='roof'||k==='copper'||k==='leaf'?T.DoubleSide:T.FrontSide});
    mat.customProgramCacheKey=()=>k;
    mat.onBeforeCompile=s=>{
      s.vertexShader='varying vec3 wp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n wp=position;');
      s.fragmentShader='varying vec3 wp;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec3 p=wp;
        float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))))-.5;
        float cloud=sin(p.x*1.5+sin(p.y*5.+p.z*2.9))*sin(p.y*2.4+p.z*3.3);
        float ao=1.-.265*exp(-abs(p.y)*1.9);
        diffuseColor.rgb*=ao*(1.+grain*.032+cloud*.019);
        ${k==='wall'||k==='block'?`
          float yc=p.y*${k==='block'?'1.96':'1.63'};float course=min(fract(yc),1.-fract(yc));
          float tx=(p.x+p.z)*.725+floor(yc)*.5;float joint=min(fract(tx),1.-fract(tx));
          float m=1.-smoothstep(.009,.014+fwidth(yc)*.55,course);
          float n=1.-smoothstep(.002,.004+fwidth(tx)*.50,joint);
          diffuseColor.rgb*=1.-(${k==='block'?'.255':'.125'}*m+.071*n)*(1.-smoothstep(.11,.45,fwidth(yc)));
        `:''}
        ${k==='bark'?`
          vec3 v=wp*vec3(12.,4.8,12.);
          float m=sin(v.x+sin(v.z*2.))+sin(v.y+sin(v.x*2.2))+cos(v.z+sin(v.y*2.));
          float grey=smoothstep(-.08,.08,m+.82*sin(v.y*5.+v.z));
          diffuseColor.rgb*=mix(vec3(.74,.735,.66),vec3(1.14,1.13,1.08),grey);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.758,.748,.692),1.-smoothstep(1.18,1.27,wp.y));
        `:''}
        ${k==='grass'?'diffuseColor.rgb*=1.+.22*grain+cloud*.06+.045*sin(p.x*9.+p.z*13.);':''}
        ${k==='glass'?`diffuseColor.rgb*=.69+smoothstep(0.,17.,p.y)*.38; diffuseColor.rgb+=vec3(.028,.042,.048)*smoothstep(.2,.95,abs(dot(normalize(vViewPosition),normalize(vNormal)))); `:''}
        ${k==='water'?`
          float f=dot(sin(wp.xz*vec2(13.1,22.7)+sin(wp.zx*4.8)),vec2(.46,.44));
          float wave=sin(length(wp.xz-vec2(0.,66.))*12.+f*2.);
          diffuseColor.rgb*=1.+.13*f+.05*wave;
          diffuseColor.rgb+=vec3(.12,.17,.16)*smoothstep(.78,.91,f);
        `:''}
        ${k==='copper'?`diffuseColor.rgb*=1.+.028*sin(p.x*11.+p.z*10.+p.y*3.1)+.043*cloud+.068*grain;`:''}
        ${k==='paver'||k==='flat'?`
          vec2 f=vec2(p.x*.63+step(.5,fract(p.z*.48))*.5,p.z*.96);
          vec2 q=abs(fract(f)-.5);
          diffuseColor.rgb*=(1.-.15*smoothstep(.471,.51,min(.51,max(q.x,q.y)))*(1.-smoothstep(.12,.6,fwidth(f.y))))*(1.+.032*sin(dot(floor(f),vec2(73.,158.))));
          `:''}
      `);
      afternoonMaterial(s,k);
    }
  }
  materials.set(k,mat);return mat;
}
function geo(g,x,y,z,w,h,d,c,k='solid',rotation=null){
  let b=bins.get(k);
  if(!b){b={p:[],n:[],c:[],i:[],uv:[]};bins.set(k,b)}
  const m=new T.Matrix4().compose(V(x,y,z),rotation||new T.Quaternion(),V(w,h,d)).premultiply(matrices.at(-1));
  const nm=new T.Matrix3().getNormalMatrix(m),v=V(0,0,0);
  const color=new T.Color(c),off=b.p.length/3,attr=g.attributes;
  for(let j=0;j<attr.position.count;j++){
    v.fromBufferAttribute(attr.position,j).applyMatrix4(m);b.p.push(v.x,v.y,v.z);
    v.fromBufferAttribute(attr.normal,j).applyNormalMatrix(nm);b.n.push(v.x,v.y,v.z);
    b.c.push(color.r,color.g,color.b);if((k==='canopy'||k==='planeLeaves'))b.uv.push(attr.uv.getX(j),attr.uv.getY(j))
  }
  if(g.index){for(let j=0;j<g.index.count;j++)b.i.push(off+g.index.array[j])}
  else for(let j=0;j<attr.position.count;j++)b.i.push(off+j)
}
function finish(){
  for(const [k,b] of bins){
    const g=new T.BufferGeometry();
    for(let [name,field] of [['position','p'],['normal','n'],['color','c']])g.setAttribute(name,new T.Float32BufferAttribute(b[field],3));
    if(b.uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
    g.setIndex(b.i);const mesh=new T.Mesh(g,getMat(k));
    mesh.castShadow=k!=='paver'&&k!=='grass';mesh.receiveShadow=true;root.add(mesh)
  }
  bins=null;return root
}
function box(x,y,z,w,h,d,c=stone,k='solid',rot=null){geo(cube,x,y,z,w,h,d,c,k,rot)}
function cached(id,fn){if(!meshCache.has(id))meshCache.set(id,fn());return meshCache.get(id)}
function cyl(x,y,z,r,h,c,n=20,t=r,k='solid',a=0){
  const key=['c',n,(t/r).toFixed(4),a].join('/');
  geo(cached(key,()=>new T.CylinderGeometry(t/r,1,1,n,1,false,a)),x,y,z,r,h,r,c,k)
}
function orb(x,y,z,sx,sy,sz,c,k='solid',n=10){
  geo(cached('s'+n,()=>new T.SphereGeometry(1,n,Math.max(5,n/2))),x,y,z,sx,sy,sz,c,k)
}
function between(a,b,r,c,t=r,n=7,k='solid'){
  const v=b.clone().sub(a),l=v.length(),p=a.clone().lerp(b,.5);
  const q=new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize());
  const key='b'+n+'/'+(t/r).toFixed(3);
  geo(cached(key,()=>new T.CylinderGeometry(t/r,1,1,n)),p.x,p.y,p.z,r,l,r,c,k,q)
}
function beam(a,b,d,w,c,k='solid'){
  const v=b.clone().sub(a),l=v.length(),p=a.clone().lerp(b,.5);
  box(p.x,p.y,p.z,w,l,d,c,k,new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()))
}
function face(verts,c,k='roof'){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(verts.flatMap(p=>p.toArray()),3));
  g.setIndex(verts.length===3?[0,1,2]:[0,1,2,0,2,3]);g.computeVertexNormals();
  geo(g,0,0,0,1,1,1,c,k);
}
function ring(x,y,z,r,t,c){
  geo(cached('r'+(t/r).toFixed(3),()=>new T.TorusGeometry(1,t/r,7,24)),x,y,z,r,r,r,c);
}
function signs(label,x,y,z,space,size,color='#edc46f',font='KaiTi,STKaiti,serif'){
  [...label].forEach((s,i)=>{
    const cv=document.createElement('canvas');cv.width=cv.height=180;const ctx=cv.getContext('2d');
    ctx.font='bold 149px '+font;ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(s,90,95);
    const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;
    const obj=new T.Mesh(new T.PlaneGeometry(size,size),new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false}));
    obj.position.set(x+(i-(label.length-1)/2)*space,y,z);obj.applyMatrix4(matrices.at(-1));root.add(obj)
  })
}
function windows(x,y,z,w,h,opt={}){
  const {sill=true,cols=3,rows=4,paint=frame,border=.092,lintel=false}=opt;
  box(x,y,z+.016,w+.19,h+.21,.067,0x897762);
  box(x,y,z+.051,w+.08,h+.085,.074,0x382f28);
  box(x,y,z+.095,w-.06,h-.08,.031,pick([0x43545b,0x374951,0x4a5758,0x425057,0x324249]),'glass');
  for(let s of both){
    box(x+s*(w-border)*.5,y,z+.135,border,h,.105,paint);
    box(x,y+s*(h-border)*.5,z+.135,w,border,.11,paint)
  }
  for(let i=1;i<cols;i++)box(x+w*(i/cols-.5),y,z+.14,cols===2?.06:.045,h-.12,.062,paint);
  for(let i=1;i<rows;i++)box(x,y+h*(i/rows-.5),z+.14,w-.1,i===rows-1?.068:.039,.059,paint);
  if(sill){
    box(x,y-h*.5-.073,z+.121,w+.28,.128,.34,trim);
    box(x,y-h*.5-.156,z+.099,w+.143,.047,.252,baseStone);
    for(let s of both)box(x+s*(w/2+.075),y,z+.093,.055,h+.19,.136,trim)
  }
  if(lintel){box(x,y+h/2+.19,z+.141,w+.42,.17,.38,trim);box(x,y+h/2+.295,z+.18,w+.53,.076,.48,pale)}
}
function door(x,y,z,w,h,panes=true){
  box(x,y+h*.5,z+.035,w+.22,h+.1,.09,0x6e5a48);
  box(x,y+h*.5,z+.103,w,h,.12,0x302621);
  for(let s of both){
    const a=x+s*w*.237;
    for(let j of [.27,.47,.71])box(x+s*(w*.443),y+j*h,z+.234,.047,.126,.051,brass,'metal');
    for(let j=0;j<3;j++)for(let k of both)box(a+k*w*.153,y+h*(.164+.242*j),z+.266,.021,h*.18,.039,0x755043);
    box(a,y+h*.49,z+.182,w*.45,h*.935,.063,wood);
    for(let j=0;j<3;j++){
      const b=y+h*(.164+.242*j);
      box(a,b,z+.227,w*.34,h*.19,.041,0x321f19);
      box(a,b,z+.251,w*.296,h*.158,.031,panes&&j>0?0x384444:0x583326,panes&&j>0?'glass':'solid');
      if(panes&&j>0)box(a,b,z+.281,w*.027,h*.17,.035,wood)
    }
    box(x+s*.074,y+h*.44,z+.3,.045,.32,.067,brass,'metal');
    box(x+s*(w/2+.12),y+h/2,z+.106,.19,h+.12,.27,pale)
  }
  windows(x,y+h*.886,z+.255,w-.1,h*.184,{sill:false,cols:5,rows:2,border:.054});
  box(x,y+h+.14,z+.143,w+.46,.21,.37,trim);
}
function column(x,low,high,z,r){
  const h=high-low,b=.93*r,top=high-.84*r;
  box(x,low+.124*r,z,2.59*r,.248*r,2.59*r,pale);
  for(let [v,R,H] of [[.305,1.31,.15],[.445,1.245,.105],[.548,1.13,.12],[.68,1.22,.14],[.828,1.09,.15]])cyl(x,low+v*r,z,R*r,H*r,pale,28);
  const len=top-low-b;
  cyl(x,low+b+len/2,z,r,len,0xf4e9d8,36,r*.849);
  for(let j=1;j<5;j++)cyl(x,low+b+j*len/5,z,r*(1-.151*j/5)+.004,.019,0xc2b29d,32);
  for(let [v,R,H] of [[.9,.93,.108],[.787,1.017,.12],[.644,1.08,.16],[.48,1.15,.18]])cyl(x,high-v*r,z,R*r,H*r,pale,28);
  box(x,high-.135*r,z,r*2.62,.27*r,r*2.19,pale);
  for(let j=0;j<18;j++){
    const a=TAU*j/18;
    orb(x+Math.cos(a)*r*.996,high-.715*r,z+Math.sin(a)*r*.996,.087*r,.142*r,.087*r,trim,'solid',6);
  }
  for(let f of both){
    for(let k=-3;k<=3;k++){
      const X=x+k*.179*r;
      orb(X,high-.537*r,z+f*1.022*r,.081*r,.151*r,.070*r,pale,'solid',8)
    }
    box(x,high-.411*r,z+f*.85*r,2.22*r,.41*r,.37*r,trim);
    for(let s of both){
      const a=x+s*r*1.016,y=high-.57*r,zz=z+f*.998*r;
      orb(a,y,zz,.391*r,.391*r,.145*r,pale);
      ring(a,y,zz+f*.112*r,.284*r,.061*r,0xd3bd9d);
      ring(a,y,zz+f*.138*r,.153*r,.045*r,pale);
      orb(a,y,zz+f*.16*r,.079*r,.079*r,.04*r,baseStone);
      for(let l=0;l<16;l++){
        const point=t=>V(a+s*Math.sin(t)*r*(.056+.022*t),y+Math.cos(t)*r*(.056+.022*t),zz+f*.176*r);
        between(point(l*.7),point((l+1)*.7),r*.026,0xb8a283,r*.026,4);
      }
    }
  }
}
function cornice(x,y,z,w,d,c=trim){
  for(let [dy,extra,h,col] of [[-.42,.19,.11,c],[-.22,.31,.28,c],[-.046,.59,.11,pale],[.075,.83,.135,c],[.166,.91,.062,0x948372]])
    box(x,y+dy,z,w+extra,h,d+extra,col);
}
function pediment(y,z,w,rise,depth,decor=false,col=trim){
  const a=w/2;
  for(let s of both){
    beam(V(0,y+rise-.19,z+.043),V(s*(a-.28),y-.12,z+.043),.227,.066,pale);
    beam(V(0,y+rise-.271,z+.043),V(s*(a-.28),y-.207,z+.043),.173,.071,baseStone);
  }
  for(let zz of [z,z-depth])face([V(-a,y,zz),V(a,y,zz),V(0,y+rise,zz)],col);
  box(0,y-.17,z-depth/2,w,.34,depth,pale);
  for(let s of both){
    face([V(0,y+rise,z),V(s*a,y,z),V(s*a,y,z-depth),V(0,y+rise,z-depth)],slate);
    for(let [dy,w1,d1,c] of [[-.12,.168,.3,darkStone],[.005,.19,.44,pale],[.172,.154,.58,col],[.286,.077,.63,slate]]){
      beam(V(-s*.04,y+rise+dy,z),V(s*(a+.19),y+dy-.07,z),d1,w1,c);
    }
    if(decor)for(let j=.25;j<a-.2;j+=.215)box(s*j,y+rise*(1-j/a)-.267,z+.101,.114,.127,.21,pale)
  }
  if(decor)for(let j=-a+.1;j<a;j+=.22)box(j,y-.401,z+.01,.121,.145,.32,trim)
}
function lamp(x,y,z,h=.8){
  cyl(x,y-h/2,z,.026,h,frame,8);cyl(x,y-h,z,.155,.131,frame,12,.08);
  orb(x,y-h-.171,z,.177,.214,.177,0xffefc5);
  cyl(x,y-h-.34,z,.094,.087,0x69533d,16,.12);
  for(let s of both)between(V(x+s*.13,y-h,z),V(x+s*.104,y-h-.34,z),.012,frame,.012,5);cyl(x,y-h-.394,z,.057,.09,frame,10)
}
function stair(x,z,w,h,n,step=.32){
  for(let j=0;j<n;j++){const y=h*(n-j)/n;box(x,y/2,z+(j+.5)*step,w,y,step+.006,j%2?0xd6c9b9:0xded2c3);box(x,y-.028,z+(j+1)*step,w+.035,.06,.044,pale)}
}
function hip(x,y,z,w,d,h,c=rust){
  at(x,y,z,w<d?PI/2:0,()=>{
    if(w<d)[w,d]=[d,w];
    const a=w/2,b=d/2,r=Math.max(.01,a-b*.91);
    for(let s of both){
      face([V(-a,0,s*b),V(a,0,s*b),V(r,h,0),V(-r,h,0)],c);
      face([V(s*a,0,-b),V(s*a,0,b),V(s*r,h,0)],c);
      for(let f of both)between(V(s*a,.02,f*b),V(s*r,h+.024,0),.082,c);
      for(let j=-a+.27;j<a;j+=.39){let f=Math.min(1,(a-Math.abs(j))/(a-r));between(V(j,.015,s*b),V(j,h*f+.015,s*b*(1-f)),.016,0x784334,.016,4)}
    }
    for(let s of both)for(let j=-b+.38;j<b;j+=.39){
      const f=1-Math.abs(j)/b;
      between(V(s*a,.02,j),V(s*(a-f*(a-r)),h*f+.019,j),.016,0x76463e,.016,4);
    }
    between(V(-r,h,0),V(r,h,0),.096,c);box(0,-.069,0,w,.14,d,c)
  })
}
