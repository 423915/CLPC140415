const stage=$('stage'),canvas=$('world'),drawer=$('drawer');
const scene=new T.Scene(),camera=new T.PerspectiveCamera(29,1,1,850);
let renderer;
try{
  renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance',preserveDrawingBuffer:false})
}catch(e){$('error').hidden=false;$('load').hidden=true;throw e}
renderer.setClearColor(0x000000,0);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate=false;
const hemi=new T.HemisphereLight(0xe1efff,0xc0ae96,1.17);
const sun=new T.DirectionalLight(0xffe1b0,4.38);
const fill=new T.DirectionalLight(0xb2d3fa,.48);
fill.position.set(22,36,-42);sun.castShadow=true;
sun.shadow.mapSize.setScalar(Math.min(3072,renderer.capabilities.maxTextureSize));sun.shadow.normalBias=.021;sun.shadow.bias=-.000097;
scene.add(hemi,sun,sun.target,fill);
const sky=buildSky();let mirrorWater,ambientTime=0;
const models=[],grounds=[],cards=[],contextModels=[],camState={yaw:0,pitch:.25,zoom:1,x:0,y:0,z:0};
let current=0,previous=0,spin=false,tagged=false,detail=false,focusIndex=-1,dirty=true,flight=null,pins=[],held=0;
const coarse=()=>innerWidth<=650&&innerHeight>innerWidth;
let focusSide=1,contextIndex=-1,walking=false,summer=false,litter,leafColors,foliage,walkYaw=0,walkTilt=.067,down=null;
const ray=new T.Raycaster(),cursor=new T.Vector2();
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(x,a,b)=>Math.min(Math.max(x,a),b);
const shadowBase=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({transparent:true,depthWrite:false,color:0x372e1a}));
shadowBase.rotation.x=-PI/2;scene.add(shadowBase);
function groundFade(id){
  const [w,d,z]=[[104,53,2.1],[65,52,2],[74,44,2],[36,20,0],[268,420,62]][id];
  const cv=document.createElement('canvas');cv.width=1024;cv.height=768;const g=cv.getContext('2d');
  const a=1.37;
  g.translate(512,384);g.scale(1024/(w*a),768/(d*a));
  for(let [blur,alpha,f] of [[35,.21,.99],[12,.195,.994],[4,.12,.997]]){
    g.save();g.filter='blur('+blur+'px)';g.translate(w*.012,-d*.018);
    g.scale(f,f);g.globalAlpha=alpha;g.fillStyle='white';
    g.beginPath();
    if(!id){
      let pts=[[-50,-21],[-23,-21],[-19,-28],[19,-28],[23,-21],[50,-21],[53,-18],[53,18],[49,22],[34,22],[23,32],[17,35],[-17,35],[-23,32],[-34,22],[-49,22],[-53,18],[-53,-18]];
      pts.forEach(([x,y])=>g.lineTo(x,y-z));g.closePath();
    }else g.roundRect(-w/2,-d/2,w,d,w*.05);
    g.fill();g.restore()
  }
  shadowBase.material.map?.dispose();shadowBase.material.map=new T.CanvasTexture(cv);
  shadowBase.material.needsUpdate=true;shadowBase.position.set(id===4?11:.1,id===4?-1.55:id===3?-.49:-.79,z);shadowBase.scale.set(w*a,d*a,1)
}
function light(id){
  const r=[65,44,46,25,242][id],z=id===4?62:0;
  sun.position.set(-.91*r*2,.86*r*2,z+.67*r*2);sun.target.position.set(0,0,z);
  Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:.2,far:r*5.6});
  sun.shadow.camera.updateProjectionMatrix();renderer.shadowMap.needsUpdate=true;
}
// Depth-pair ambient shading, in metres, keeps relief legible at different zoom levels.
const postScene=new T.Scene(),screenCam=new T.OrthographicCamera(-1,1,1,-1,0,1);
let target=null;
const soft=renderer.capabilities.isWebGL2;
const post=new T.ShaderMaterial({depthTest:false,depthWrite:false,transparent:false,
  uniforms:{viewBasis:{value:new T.Matrix3()},viewPos:{value:new T.Vector3()},fieldAngle:{value:new T.Vector2()},fade:{value:0},outgoingShot:{value:null},grade:{value:0},src:{value:null},depthMap:{value:null},size:{value:new T.Vector2(1,1)},clip:{value:new T.Vector2(1,850)},unit:{value:1}},
  vertexShader:'varying vec2 coord; void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`${afternoonGLSL}
    uniform vec3 viewPos;uniform mat3 viewBasis;uniform vec2 fieldAngle;uniform float fade;
    uniform sampler2D src,depthMap,outgoingShot;
    uniform vec2 size,clip;uniform float unit,grade; varying vec2 coord;
    float dist(vec2 uv){float f=textureLod(depthMap,uv,0.).x; return clip.x*clip.y/(clip.y-f*(clip.y-clip.x));}
    void main(){
      vec4 col=texture2D(src,coord);
      if(col.a<.01){gl_FragColor=vec4(0.);return;}
      float z=dist(coord);
      if(z<clip.y*.999&&col.a>.94){
        float rad=clamp(size.y*unit/z,4.,64.);
        float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))));
        float a=noise*6.283185;
        vec2 dir=vec2(cos(a),sin(a));float occ=0.;
        for(int i=0;i<10;i++){
          dir=mat2(-.7374,.6755,-.6755,-.7374)*dir;
          float r=(float(i)+.65)/10.;
          float rr=1.4+rad*r*r;
          vec2 delta=dir*rr/size;
          float w=z*rr*.517/size.y;
          vec2 D=z-vec2(dist(coord+delta),dist(coord-delta));
          vec2 val=D/sqrt(D*D+w*w);
          val*=1.-smoothstep(vec2(unit*.11),vec2(unit*1.9),abs(D));
          occ+=max(0.,val.x+val.y-.073);
        }
        col.rgb*=1.-clamp(occ*.077,0.,.57);
        col.rgb+=vec3((noise-.5)*.0028);
      }
      ${amberPass}
      gl_FragColor=col;
      #include <colorspace_fragment>
    }`});
postScene.add(new T.Mesh(new T.PlaneGeometry(2,2),post));
function createTarget(w,h,samples=4){
  const hdr=renderer.extensions.has('EXT_color_buffer_float');
  return new T.WebGLRenderTarget(w,h,{samples,depthTexture:new T.DepthTexture(w,h),
    type:hdr?T.HalfFloatType:T.UnsignedByteType,colorSpace:hdr?T.LinearSRGBColorSpace:T.SRGBColorSpace})
}
function resize(){
  const w=stage.clientWidth,h=stage.clientHeight,ratio=Math.min(window.devicePixelRatio||1,2,Math.sqrt(3700000/(w*h)));
  renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);camera.aspect=w/h;
  if(soft){
    const px=canvas.width,py=canvas.height;
    target?.dispose();target=createTarget(px,py);
    post.uniforms.src.value=target.texture;post.uniforms.depthMap.value=target.depthTexture;post.uniforms.size.value.set(px,py)
  }
  dirty=true
}
function pose(c,x,y,z,yaw,pitch,span){
  const r=span/(2*Math.tan(c.fov*PI/360));
  const l=r*Math.cos(pitch);
  c.position.set(x+Math.sin(yaw)*l,y+r*Math.sin(pitch),z+Math.cos(yaw)*l);c.lookAt(x,y,z);
  c.near=Math.max(.145,r*.042);c.far=r+(current===4?430:176);c.updateProjectionMatrix();c.updateMatrixWorld()
}
function defaultCam(id=current){
  let [yaw,pitch,y,z]=records[id].cam;
  if(id===4&&camera.aspect<1.12){yaw=.385;pitch=.83;z=72}
  if(id===4&&camera.aspect>=1.12){yaw=.978;pitch=.652;z=63}
  if(id===0&&coarse())yaw=.312;
  return {yaw,pitch,zoom:1,x:0,y,z}
}
function span0(){
  const c=records[current].cam;
  if(current===4)return camera.aspect<1.12?Math.max(419/camera.aspect,innerHeight<671?704:541):Math.max(694/camera.aspect,457);
  return Math.max(c[4]/camera.aspect*(coarse()?.868:1),c[5]*(innerHeight<640&&innerWidth>innerHeight?1.215:1))
}
function render(){
  const {x,y,z,zoom,yaw,pitch}=camState;
  const h=stage.clientHeight,w=stage.clientWidth;
  const compact=coarse()&&h<671;
  const cy=coarse()?(current===4&&compact?.448:.464):w<911&&h>630?.451:current===4?.446:.455;
  const cx=detail&&!coarse()?.585:coarse()?.49:current===0?.49:current===3?.553:current===4?.532:.519;
  camera.setViewOffset(w,h,w*(.5-cx),h*(.5-cy),w,h);
  if(filmState.active){
    syncFilmUI()
  }else if(walking){
    const t=Number($('distance').value)/100;
    const pos=249-160*t;
    camera.clearViewOffset();camera.fov=coarse()?60:39;camera.position.set(0,2.13,pos);
    camera.lookAt(Math.sin(walkYaw)*40,2.13+Math.tan(walkTilt)*40,pos-Math.cos(walkYaw)*40);
    camera.near=.32;camera.far=1250;camera.updateProjectionMatrix();camera.updateMatrixWorld()
  }else{
    camera.fov=29;pose(camera,x,y,z,yaw,pitch,span0()/zoom);
  }
  stage.classList.toggle('closer',!walking&&(detail||zoom>1.14));
  if(contextIndex!==-1){
    // Remove only foreground masses which cut between camera and the chosen subject.
    const [,tx,tz]=contextBlocks[contextIndex],u=Math.cos(yaw),v=Math.sin(yaw);
    for(let group of [...models,...contextModels]){
      if(group===contextModels[contextIndex])continue;
      const x=group.position.x-tx,z=group.position.z-tz,along=x*v+z*u,side=Math.abs(x*u-z*v);
      const radius=group.userData.radius;
      const visible=along<14||side>radius+21||along*Math.tan(pitch)>group.userData.height+18;
      if(visible!==group.visible){group.visible=visible;renderer.shadowMap.needsUpdate=true}
    }
  }
  if(filmState.active)drawFlight(filmState.t,w/h);else drawWorld(ambientTime);
  if(filmState.active){dirty=false;return}
  alignMarkers(yaw,w,h);dirty=false
}
let outgoingTarget;
function drawFlight(t,aspect){
  const {i,mix}=shotAt(t);
  flightCamera(t,aspect,i);
  if(soft&&mix>0){
    if(!outgoingTarget){
      outgoingTarget=new T.WebGLRenderTarget(canvas.width,canvas.height,{depthBuffer:false,colorSpace:T.SRGBColorSpace});
    }
    outgoingTarget.setSize(canvas.width,canvas.height);
    drawWorld(t,outgoingTarget);
    flightCamera(t,aspect,i+1);
    post.uniforms.outgoingShot.value=outgoingTarget.texture;
    post.uniforms.fade.value=1-mix;
  }
  drawWorld(t);
  post.uniforms.outgoingShot.value=null;post.uniforms.fade.value=0
}
function drawWorld(t,destination=null){
  if(current===4){
    animateGarden.tick(t,summer,canvas.height);
    if(sky.mesh.visible)sky.mesh.position.copy(camera.position);
    mirrorWater()
  }
  if(soft){
    post.uniforms.clip.value.set(camera.near,camera.far);post.uniforms.unit.value=(filmState.active?Math.min(4,.96+camera.position.y*.018):walking?.95:current===4?6:current===3?.86:1.89);
    post.uniforms.viewBasis.value.setFromMatrix4(camera.matrixWorld);
    post.uniforms.viewPos.value.copy(camera.position);
    post.uniforms.fieldAngle.value.set(1/camera.projectionMatrix.elements[0],1/camera.projectionMatrix.elements[5]);
    renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.setRenderTarget(destination);renderer.render(postScene,screenCam);renderer.setRenderTarget(null)
  }else renderer.render(scene,camera);
}
function alignMarkers(yaw,w,h){
  $('needle').setAttribute('transform','rotate('+yaw*180/PI+' 32 32)');
  let boxes=[];
  const compactTags=coarse()||w<920;
  for(const [index,p] of pins.entries()){
    let v=p.pos.clone().project(camera);const a=(v.x+1)*w/2,b=(1-v.y)*h/2;
    p.el.hidden=detail||walking||v.z>1||v.z<-1||a<3||a>w-3||b<60||b>h-72;
    if(p.el.hidden)continue;
    let tw=p.tw,th=compactTags?28:34;
    let X=a,Y=b-(compactTags?40:51);
    if(current!==4){
      X+=[-1,1,-1,0][index]*(compactTags?54:85);
      Y=b-(index===0?39:index===1?19:2);
      if(current===1&&index===2)Y=b-60;
      if(index===3)Y=b-49;
    }
    if(current===4&&compactTags&&index===0){X+=53;Y=b-16}
    if(current===4&&index===3){Y=b-30;if(compactTags)X-=50}
    if(current===4&&!compactTags&&index===2){X+=64;Y=b-41}
    X=clamp(X,tw/2+7,w-tw/2-7);Y=clamp(Y,74,h-110);
    const collision=(x,y)=>boxes.some(q=>Math.abs(q[0]-x)<(q[2]+tw)/2+5&&Math.abs(q[1]-y)<th+7);
    if(collision(X,Y)){
      const opts=[[X,Y-42],[X,Y+41],[a+68,b-25],[a-68,b-26],[a,b+35]];
      const free=opts.find(([x,y])=>x>tw/2+6&&x<w-tw/2-6&&y>64&&y<h-95&&!collision(x,y));
      if(free)[X,Y]=free;else {p.el.hidden=true;continue}
    }
    boxes.push([X,Y,tw]);
    p.el.style.left=a+'px';p.el.style.top=b+'px';
    p.text.style.transform='translate('+ (X-a)+'px,'+(Y-b)+'px)';
    p.line.style.width=Math.hypot(X-a,Y-b)+'px';
    p.line.style.transform='rotate('+Math.atan2(Y-b,X-a)+'rad)'
  }
  dirty=false
}
function animateTo(next,duration=550){
  const from={...camState};next={...from,...next};
  next.yaw=from.yaw+Math.atan2(Math.sin(next.yaw-from.yaw),Math.cos(next.yaw-from.yaw));
  flight={from,next,start:performance.now(),duration:reduced?1:duration};dirty=true;
}
let last=0;
function frameLoop(now){
  const dt=Math.min(40,now-last);last=now;
  if(filmState.active){
    if(filmState.playing){
      const dt=Math.max(0,Math.min(.08,(now-filmState.stamp)*.001));
      const drift=soundOn&&!score.paused&&score.readyState>=2?(score.currentTime-filmState.t-dt):0;
      filmState.t=clamp(filmState.t+dt+clamp(drift*.12,-dt*.12,dt*.12),0,filmLength);
      filmState.stamp=now;dirty=true
    }
  }else if(current===4&&!drawer.open&&!reduced&&!document.hidden){
    ambientTime+=dt*.001;
    if(walking||camState.zoom>1.2||now-(frameLoop.redraw||0)>60){dirty=true;frameLoop.redraw=now}
  }
  if(flight){
    const k=clamp((now-flight.start)/flight.duration,0,1),t=k*k*(3-2*k);
    for(const a in camState)camState[a]=T.MathUtils.lerp(flight.from[a],flight.next[a],t);
    if(k===1)flight=null;
    dirty=true
  }else if(spin&&!drawer.open&&!held){camState.yaw+=dt*.000151;dirty=true}
  if(dirty)render();requestAnimationFrame(frameLoop)
}
function setSpin(v){spin=v;$('spin').setAttribute('aria-pressed',String(v))}
function makePins(){
  $('pins').hidden=false;$('pins').replaceChildren();pins=[];const ov=current===4;
  $('labels').setAttribute('aria-pressed',String(tagged||ov));$('labels').querySelector('span').textContent=ov?'建筑名称':'构件标注';
  if(!tagged&&!ov)return;
  let markers=ov?positions.map(([x,z],j)=>[records[j].name,[x,[32,14,19,11][j],z]]):records[current].views;
  markers.forEach(([title,arr],j)=>{
    const el=document.createElement('button');el.className='pin';el.innerHTML='<span class="linkline"></span><span class="bubble">'+title+'</span>';el.title=ov?'进入单体':'查看构件特写';
    el.onclick=()=>ov?select(j):focusAt(j);$('pins').appendChild(el);pins.push({el,pos:V(...arr),text:el.lastElementChild,line:el.firstElementChild,tw:Math.max(67,el.lastElementChild.offsetWidth)})
  });
  dirty=true
}
function clearFocus(){
  if(contextIndex!==-1){
    contextIndex=-1;
    for(let g of [...models,...contextModels])g.visible=true;
    renderer.shadowMap.needsUpdate=true
  }
  stage.classList.remove('inspecting');detail=false;focusIndex=-1;$('focusNote').hidden=true;document.querySelector('.caption').hidden=false;dirty=true
}
function focusAt(i){
  let [name,arr,yaw,pitch,width,note]=records[current].views[i];
  if(current===0&&i===3&&focusSide<0){arr=[-arr[0],arr[1],arr[2]];yaw=-yaw}
  focusSide=1;
  setSpin(false);stage.classList.add('inspecting');detail=true;focusIndex=i;drawer.close();document.querySelector('.caption').hidden=true;
  $('focusNote').querySelector('strong').textContent=name;$('focusNote').querySelector('p').textContent=note;$('focusNote').hidden=false;
  animateTo({yaw,pitch,zoom:span0()/Math.max(width/camera.aspect*1.24,width*.807),x:arr[0],y:arr[1],z:arr[2]},685)
}
function reset(){if(walking){select(4);return}clearFocus();setSpin(false);animateTo(defaultCam())}
function select(id){
  sky.mesh.visible=false;post.uniforms.grade.value=.32;
  walking=false;stage.classList.remove('walking');$('route').hidden=true;
  document.querySelector('.sky').hidden=id!==4;
  stage.classList.toggle('overview-mode',id===4);
  $('north').title=id===4?'中轴俯视':'正南立面';$('north').setAttribute('aria-label',$('north').title);
  if(id===4&&!grounds[4])buildCampus();
  camera.fov=29;scene.fog=null;sun.shadow.normalBias=.021;
  $('walk').setAttribute('aria-pressed','false');
  if(current!==4)previous=current;
  current=id;flight=null;setSpin(false);clearFocus();
  const item=records[id],ov=id===4;
  models.forEach((m,i)=>{
    m.visible=ov||i===id;grounds[i].visible=i===id;
    m.position.set(ov?positions[i][0]:0,0,ov?positions[i][1]:0);
    cards[i].setAttribute('aria-current',String(i===id))
  });
  if(grounds[4]){
    animateGarden.group.visible=ov;
    grounds[4].visible=ov;contextModels.forEach(m=>m.visible=ov);litter.visible=ov&&!summer
  }
  groundFade(id);light(id);
  $('name').textContent=item.name;$('era').textContent=item.era;$('latin').textContent=item.en;
  document.title=item.name+' · 四牌楼建筑志 · 东南大学';
  document.querySelector('.caption').classList.toggle('long',item.name.length>3);
  $('overview').querySelector('span').textContent=ov?'单体模型':'中轴总览';
  $('overview').querySelector('i').innerHTML=icon(ov?'cube':'map');$('overview').setAttribute('aria-pressed',String(ov));
  $('archive').querySelector('span').textContent=ov?'布局说明':'建筑档案';
  Object.assign(camState,defaultCam());
  makePins();dirty=true
}
function openInfo(all=false){
  const o=records[current];
  $('kind').textContent=all?'建模依据':'四牌楼校区 · '+(current===4?'布局说明':'建筑档案');
  $('copy').innerHTML=all?
    '<h2 id="drawerTitle">模型与实景</h2><p>这组模型展示四牌楼校区中轴一带四座建筑的现状外观，包含后期扩建的部分。单体视图裁取建筑近旁的场地，中轴总览展示它们的位置关系。飞行导览沿同一模型取景，另可近看健雄院与李文正楼的环境模型。水花、波纹、飘叶与光照为模拟效果。</p><h3>尺度从哪里来？</h3><p>优先采用校方明确公布的高度和跨度。其余尺度从正立面照片、斜向照片、校园总平面和航拍图比对估算。四座主建筑的档案分别列明了取值与限制。总览中的其他楼宇均为简化的环境模型。</p><h3>如何看待精度？</h3><p>未取得完整实测图纸或现场点云。侧后立面、屋面节点、装饰、材料色泽与绿化均作了简化，室内未建模。模型适合观察建筑形制，不用于测量、施工或文保修缮。</p><h3>文献与图像来源</h3>'+references([1,5,6,0,7,2,3,4,8,9,10,11,12]):
    '<h2 id="drawerTitle">'+o.name+'</h2><div class="meta">'+o.era+' · '+o.by+'</div><p>'+o.text+'</p><a class="photolink" href="'+photos[current]+'" target="_blank" rel="noopener noreferrer">查看校方'+(current===4?'航拍图':'实景照片')+'</a>'+
    (o.views.length?'<h3>构件特写</h3>'+o.views.map(([name],j)=>'<button data-focus="'+j+'">'+name+'<i>'+icon('focus')+'</i></button>').join(''):'')+
    '<h3>建模依据与估算</h3><p>'+o.evidence+'</p><h3>对照原始资料</h3>'+references(o.sources);
  $('copy').querySelectorAll('[data-focus]').forEach(b=>b.onclick=()=>focusAt(+b.dataset.focus));
  if(current===4&&!all){
    const section=document.createElement('section');section.innerHTML='<h3>周边建筑</h3>'+contextBlocks.map(([title],i)=>'<button data-block="'+i+'">'+title+'<i>'+icon('focus')+'</i></button>').join('');
    section.querySelectorAll('button').forEach(b=>b.onclick=()=>{drawer.close();localView(+b.dataset.block)});
    $('copy').querySelector('.photolink').after(section)
  }
  drawer.showModal();drawer.scrollTop=0
}
function zoom(f){
  if(walking){moveRoute(Math.log(f)*30);return}
  flight=null;camState.zoom=clamp(camState.zoom*f,.55,current===4?7:9);dirty=true
}
function pan(x,y){
  const c=camState,f=span0()/c.zoom/stage.clientHeight,u=Math.cos(c.yaw),v=Math.sin(c.yaw);
  c.x-=f*(x*u+y*v*Math.sin(c.pitch));c.z+=f*(x*v-y*u*Math.sin(c.pitch));c.y+=y*f*Math.cos(c.pitch);dirty=true
}
function turn(x,y){
  if(walking){walkYaw=clamp(walkYaw-x*.0038,-1.42,1.42);walkTilt=clamp(walkTilt+y*.0038,-.32,.81);dirty=true;return}
  camState.yaw-=x*.0065;camState.pitch=clamp(camState.pitch+y*.005,.011,1.533);dirty=true
}
const touch=new Map();
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('pointerdown',e=>{
  canvas.setPointerCapture(e.pointerId);touch.set(e.pointerId,[e.clientX,e.clientY]);held=touch.size;flight=null;setSpin(false);
  down=held===1&&e.button===0?[e.clientX,e.clientY]:null
});
canvas.addEventListener('pointermove',e=>{
  if(!touch.has(e.pointerId))return;
  if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)down=null;
  const [x,y]=touch.get(e.pointerId),a=e.clientX,b=e.clientY;
  if(touch.size===2){
    const [u,v]=[...touch.entries()].find(t=>t[0]!==e.pointerId)[1];
    zoom(Math.hypot(a-u,b-v)/Math.max(2,Math.hypot(x-u,y-v)));if(!walking)pan((a-x)/2,(b-y)/2)
  }else if(!walking&&(e.buttons===2||e.shiftKey))pan(a-x,b-y);
  else turn(a-x,b-y);
  touch.set(e.pointerId,[a,b])
});
function release(e){
  if(e.type==='pointerup'&&down&&held===1&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<=6)pickModel(e);
  touch.delete(e.pointerId);held=touch.size;down=null
}
for(let key of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(key,release);
canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(clamp(-e.deltaY*.00132,-.32,.32)))},{passive:false});
window.addEventListener('keydown',e=>{
  if(drawer.open||e.altKey||e.ctrlKey||e.metaKey)return;
  if(filmState.active){
    if(e.target===$('chapter'))return;
    if(e.key==='Escape'){e.preventDefault();exitFilm()}
    else if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();playFilm()}
    else if(e.target!==$('reel')&&['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();filmState.t=clamp(filmState.t+(e.key==='ArrowRight'?5:-5),0,filmLength);syncMusic();dirty=true
    }
    return
  }
  if(walking&&e.target===$('distance')&&e.key!=='Escape')return;
  if(walking&&(e.key==='ArrowUp'||e.key==='ArrowDown')){e.preventDefault();moveRoute(e.key==='ArrowUp'?3:-3);return}
  const keys={ArrowLeft:()=>turn(-16,0),ArrowRight:()=>turn(16,0),ArrowUp:()=>turn(0,13),ArrowDown:()=>turn(0,-13),'+':()=>zoom(1.2),'=':()=>zoom(1.2),'-':()=>zoom(1/1.2),Home:reset,Escape:reset};
  if(keys[e.key]){e.preventDefault();flight=null;keys[e.key]()}
});
$('spin').onclick=()=>{if(detail)reset();setSpin(!spin)};
$('labels').onclick=()=>{
  if(detail)reset();
  if(current===4){
    let visible=$('pins').hidden;$('pins').hidden=!visible;$('labels').setAttribute('aria-pressed',String(visible))
  }else{tagged=!tagged;makePins()}
};
$('plus').onclick=()=>zoom(1.22);$('minus').onclick=()=>zoom(1/1.22);
$('north').onclick=()=>{setSpin(false);clearFocus();animateTo({...defaultCam(),yaw:0,pitch:current===4?1.526:.066,zoom:current===4?Math.min(1,span0()/573):1})};
$('home').onclick=reset;$('back').onclick=reset;
$('archive').onclick=()=>openInfo();$('sources').onclick=()=>openInfo(true);
$('close').onclick=()=>drawer.close();drawer.addEventListener('click',e=>{if(e.clientX<drawer.getBoundingClientRect().left)drawer.close()});
$('overview').onclick=()=>select(current===4?previous:4);
$('full').onclick=async()=>{
  if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()
};
if(!document.fullscreenEnabled)$('full').hidden=true;
document.addEventListener('fullscreenchange',()=>{const full=!!document.fullscreenElement;$('full').innerHTML=icon(full?'collapse':'expand');$('full').title=full?'退出全屏':'全屏';$('full').setAttribute('aria-label',$('full').title)});
window.addEventListener('resize',resize);
function thumbnail(i){
  const aspect=2.2;camera.aspect=aspect;camera.clearViewOffset();
  const [yaw,pitch,y,z,w]=records[i].thumb;
  pose(camera,0,y,z,yaw,pitch,w/aspect);
  renderer.render(scene,camera);
  const url=canvas.toDataURL('image/png');
  const b=document.createElement('button');b.className='tile';b.innerHTML='<img alt="" draggable="false" src="'+url+'"><span>'+records[i].name+'</span>';
  b.onclick=()=>select(i);cards.push(b);$('gallery').appendChild(b)
}
function buildCampus(){
  grounds[4]=avenue();scene.add(grounds[4]);litter=leafLitter();scene.add(litter);
  foliage=grounds[4].children.find(m=>m.material===materials.get('planeLeaves')).geometry.attributes.color;
  leafColors=foliage.array.slice();
  animateGarden=motionLayer();mirrorWater=poolSurface(grounds[4]);
  contextBlocks.forEach((_,j)=>{const m=campusBlock(j);contextModels.push(m);scene.add(m)});
  for(let group of [...models,...contextModels]){
    const box=new T.Box3().setFromObject(group),size=box.getSize(V(0,0,0));
    group.userData.radius=Math.hypot(size.x,size.z)*.5;group.userData.height=size.y
  }
}
function localView(index){
  contextIndex=index;
  setSpin(false);detail=true;focusIndex=-1;stage.classList.add('inspecting');
  const [title,x,z,h,width,yaw,description]=contextBlocks[index];
  document.querySelector('.caption').hidden=true;$('focusNote').hidden=false;
  $('focusNote').querySelector('strong').textContent=title;
  $('focusNote').querySelector('p').textContent='环境模型 · '+description;
  animateTo({x,y:h*.463,z,yaw,pitch:.485,zoom:span0()/Math.max(width/camera.aspect*1.38,width*.93)},695)
}
function pickModel(e){
  const bounds=canvas.getBoundingClientRect();
  cursor.set((e.clientX-bounds.left)/bounds.width*2-1,1-(e.clientY-bounds.top)/bounds.height*2);
  ray.setFromCamera(cursor,camera);
  const targets=current===4?[...models,...contextModels].filter(m=>m.visible):[models[current]];
  const hit=ray.intersectObjects(targets,true)[0];
  if(!hit){
    if(current===4&&!walking&&!detail){
      const p=ray.ray.intersectPlane(new T.Plane(V(0,1,0),0),new T.Vector3());
      if(p&&Math.abs(p.x)<13.3&&p.z>84&&p.z<251)startWalk(100*(249-p.z)/160)
    }
    return;
  }
  let group=hit.object;
  while(group.parent!==scene&&group.parent)group=group.parent;
  if(current===4){
    if(models.includes(group))select(models.indexOf(group));
    else if(!walking)localView(contextModels.indexOf(group));
    return
  }
  const {x,y,z}=hit.point;let i=0;
  if(current===0){
    if(Math.abs(x)>15.4&&y<17.3){
      focusSide=Math.sign(x);focusAt(3);return
    }
    i=y>19.47?0:y<5.37?2:1
  }
  if(current===1)i=z<3||Math.abs(x)>12?2:y>10.56?1:0;
  if(current===2)i=Math.abs(x)>22.4?2:Math.abs(x)>6.51?1:0;
  if(current===3)i=y>7.98?0:Math.abs(x)<8.74?1:2;
  focusAt(i)
}
function startWalk(t=68){
  select(4);sky.mesh.visible=true;sky.uniforms.high.value=0;walking=true;walkYaw=0;walkTilt=.083;
  $('distance').value=Math.round(clamp(t,0,100));stage.classList.add('walking');
  $('walk').setAttribute('aria-pressed','true');$('route').hidden=false;
  document.querySelector('.sky').hidden=true;scene.fog=new T.FogExp2(0xe1e6d9,.00168);
  sun.shadow.normalBias=.014;post.uniforms.grade.value=1;dirty=true;
  document.title='梧桐大道 · 四牌楼建筑志 · 东南大学'
}
function moveRoute(delta){
  $('distance').value=clamp(+ $('distance').value+delta,0,100);dirty=true
}
$('walk').onclick=()=>walking?select(4):startWalk();
$('leave').onclick=()=>select(4);
$('distance').oninput=()=>{dirty=true};
document.querySelectorAll('.season').forEach(b=>b.onclick=changeSeason);
function changeSeason(){
  summer=!summer;
  if(summer)for(let i=0;i<leafColors.length;i+=3){
    const t=leafColors[i]*.288+leafColors[i+1]*.47;
    foliage.array[i]=t*.49;foliage.array[i+1]=t*.841;foliage.array[i+2]=t*.251
  }else foliage.array.set(leafColors);
  materials.get('planeLeaves').emissive.setHex(summer?0x162419:0x412409);
  foliage.needsUpdate=true;litter.visible=!summer;stage.classList.toggle('summer',summer);
  document.querySelectorAll('.season span').forEach(el=>el.textContent=summer?'切换秋景':'切换夏景');
  dirty=true
}
function initialize(){
  renderer.setSize(396,180,false);renderer.shadowMap.enabled=false;shadowBase.visible=false;
  for(let [i,fn] of [hall,library,biology,gate].entries()){
    const model=fn(),env=garden(i);models.push(model);grounds.push(env);
    scene.add(model,env);env.visible=false;light(i);thumbnail(i);model.visible=false
  }
  renderer.shadowMap.enabled=true;shadowBase.visible=true;
  resize();select(0);render();
  $('load').hidden=true;requestAnimationFrame(frameLoop);
}
setupFilm();initialize();
