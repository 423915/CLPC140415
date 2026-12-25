// World-space positions in metres. Time in seconds; azimuth and elevation in degrees.
// The camera has a single prime lens and a level horizon. Each take is a natural
// cubic spline in real time: both angular velocity and acceleration are continuous.
const takes=[
  [
    [0,0,4.16,278.6,0,4.8],
    [2.4,0,3.67,273.2,0,5.4],
    [5.6,0,2.71,256,0,4.9],
    [9.7,0,2.43,222,0,4.4],
    [15.9,0,2.48,162,0,4.9],
    [20.9,0,2.59,114,0,5.77],
    [23.8,.26,2.72,91.6,-.4,6.36],
    [26.7,2.78,3.05,79.6,-3.54,7.39],
    [29.8,6.91,4.51,68.4,-8.17,8.87],
    [32.6,6.28,6.78,59.74,-7.93,8.96],
    [35.6,3.06,9.78,54.75,-4.16,7.65],
    [38.25,-.68,13.81,49.72,.87,6.08],
    [41.7,-8.24,21.89,40.85,11.69,3.8],
    [44.2,-13.88,27.1,36.4,20.5,-1.28],
    [46.1,-18.36,30.39,33.83,26.51,-5.43]
  ],
  [
    [44.7,92.33,5.01,72.9,13.7,8.5],
    [48.3,95.22,4.91,70.68,7.12,9.6],
    [51.9,98.02,4.7,68.3,0,10.45],
    [55.25,100.47,4.42,66.47,-7.41,11.09],
    [58.1,102.73,4.21,65.79,-14.56,11.98]
  ],
  [
    [56.7,60.8,5.1,142.55,-12.71,8.25],
    [60.1,58.36,5.62,139.73,-8.32,8.67],
    [63.8,54.1,6.34,137.52,-.12,8.4],
    [67.2,49.96,7.65,135.82,9.53,6.51],
    [70.1,47.41,9.31,134.37,15.4,3.86]
  ],
  [
    [68.7,-46.32,5.97,138.3,-10.98,4.99],
    [72.1,-48.69,6.39,135.46,-6.55,4.68],
    [75.23,-51.17,7.18,133.64,.46,3.61],
    [78.6,-53.68,8.38,132.55,8.29,1.77],
    [81.6,-56.62,9.88,132.03,15.76,-1.77]
  ],
  [
    [80.2,-65,52.32,-28.46,38.75,-18.93],
    [84.7,-48,54.6,-24.62,29.26,-20.22],
    [89,-30.4,55.7,-21.35,18.96,-21.99],
    [93.7,-9.74,55.91,-18.47,6.36,-22.81],
    [96.7,3.71,55.61,-17.79,-2.44,-22.88]
  ],
  [
    [95.3,-16.72,40.47,-39.85,159.63,-19.6],
    [99,-18.35,48.97,-52.14,162.46,-22.01],
    [103.3,-24.28,71.48,-70.8,164.95,-26.47],
    [107.2,-32.22,105.19,-91.73,166.18,-30.36],
    [110.9,-41.97,150.35,-119.59,166.81,-34.84],
    [113.8,-49.1,181.51,-137.7,166.76,-37.19],
    [116,-50.8,189.32,-142.47,166.71,-37.8]
  ]
];
const filmLength=takes.at(-1).at(-1)[0];
const subtitles=[
 [.49,5.08,'梧桐向晚','东南大学  ·  四牌楼校区'],
 [10.73,16.85,'中央大道','穿过南校门，沿着两行梧桐向北。'],
 [23.76,29.19,'涌泉池','百年校庆时，礼堂前添了这座水池。'],
 [33.1,40.25,'大礼堂','四根爱奥尼柱托起山花，八角铜穹顶从背后升起。'],
 [47.33,54.12,'健雄院','这里曾是科学馆。抬头看，红瓦上有一排老虎窗。'],
 [59.1,65.24,'中大院','原来的生物馆，四根圆柱紧贴南墙。'],
 [70.84,77.53,'孟芳图书馆','同样是四根柱子，这里却与墙面隔出一段门廊。'],
 [83.48,91.45,'李文正楼','两座青色圆顶之间，楼体围出两座内院。'],
 [108.33,114.82,'回望四牌楼','从大礼堂向南望，梧桐树冠一直延伸到校门。']
];
const filmState={active:false,playing:false,t:0,stamp:0,returnTo:0};
function spline(keys){
  const n=keys.length;
  const curves=keys[0].slice(1).map((_,k)=>{
    const v=keys.map(a=>a[k+1]),x=keys.map(a=>a[0]),c=Array(n).fill(0),m=Array(n).fill(0);
    for(let j=1;j<n-1;j++){
      const l=x[j]-x[j-1],r=x[j+1]-x[j],diag=2*(l+r)-l*c[j-1];
      c[j]=r/diag;m[j]=(6*((v[j+1]-v[j])/r-(v[j]-v[j-1])/l)-l*m[j-1])/diag;
    }
    for(let j=n-2;j>0;j--)m[j]-=c[j]*m[j+1];
    return {v,m}
  });
  return t=>{
    let j=0;
    while(j<n-2&&t>keys[j+1][0])j++;
    const h=keys[j+1][0]-keys[j][0],b=clamp((t-keys[j][0])/h,0,1),a=1-b;
    return curves.map(({v,m})=>a*v[j]+b*v[j+1]+h*h/6*((a*a*a-a)*m[j]+(b*b*b-b)*m[j+1]))
  }
}
const tracks=takes.map(spline);
function shotAt(t){
  let i=0;
  while(i<tracks.length-1&&t>=takes[i].at(-1)[0])i++;
  const start=takes[i+1]?.[0][0];
  const mix=start===undefined?0:T.MathUtils.smoothstep(t,start,takes[i].at(-1)[0]);
  return {i,mix}
}
function titleAt(t){
  const item=subtitles.find(([a,b])=>t>=a&&t<=b);
  if(!item)return {alpha:0,heading:'',body:''};
  const [a,b,heading,body]=item;
  const f=clamp(Math.min(t-a,b-t)/.82,0,1);
  return {alpha:f*f*(3-2*f),heading,body};
}
function flightCamera(t,aspect,track=shotAt(t).i){
  const [x,y,z,az,el]=tracks[track](t),deg=PI/180;
  camera.clearViewOffset();camera.aspect=aspect;camera.position.set(x,y,z);
  camera.fov=Math.min(89,2*Math.atan(Math.tan(44*deg*.5)*Math.max(1,1.36/aspect))/deg);
  camera.near=.28;camera.far=1550;
  camera.rotation.set(el*deg,-az*deg,0,'YXZ');camera.updateProjectionMatrix();camera.updateMatrixWorld();
  scene.fog.density=.00226*(1-T.MathUtils.smoothstep(y,30,165))+.00051;
  sky.uniforms.high.value=T.MathUtils.smoothstep(y,56,172);
  post.uniforms.grade.value=1;
}

const chapterMarks=[[0,'南校门'],[8.5,'中央大道'],[23,'涌泉池'],[31,'大礼堂'],[46.2,'健雄院'],[58.2,'中大院'],[70.2,'孟芳图书馆'],[81.7,'李文正楼'],[96.8,'回望中轴']];
const score=$('score');
let soundOn=false;
function setSound(active){
  soundOn=active;
  $('sound').innerHTML=icon(active?'music':'muted');
  $('sound').title=active?'关闭配乐':'开启配乐';
  $('sound').setAttribute('aria-label',$('sound').title);
  if(!active)score.pause();else syncMusic()
}
function syncMusic(){
  if(!soundOn||!filmState.active)return;
  score.currentTime=filmState.t;
  if(!filmState.playing)score.pause();
  else score.play().catch(e=>{if(e.name!=='AbortError')setSound(false)})
}
function beginFilm(){
  filmState.wasWalking=walking;filmState.position=Number($('distance').value);
  filmState.summer=summer;
  const lastView=current;select(4);filmState.returnTo=lastView;
  if(summer)changeSeason();
  filmState.t=0;filmState.active=true;filmState.playing=true;filmState.stamp=performance.now();
  scene.fog=new T.FogExp2(0xf2e6d2,.0026);stage.classList.add('inflight');sky.mesh.visible=true;
  $('cinema').hidden=false;$('reel').max=filmLength;$('reel').value=0;
  $('playpause').setAttribute('aria-label','暂停');$('playpause').innerHTML=icon('pause');
  $('chapter').selectedIndex=0;
  document.title='梧桐向晚 · 四牌楼飞行导览';syncMusic();dirty=true
}
function exitFilm(){
  filmState.active=false;filmState.playing=false;score.pause();
  stage.classList.remove('inflight');$('cinema').hidden=true;sky.mesh.visible=false;
  post.uniforms.grade.value=0;
  if(summer!==filmState.summer)changeSeason();
  if(filmState.wasWalking)startWalk(filmState.position);else select(filmState.returnTo);
  $('tour').focus({preventScroll:true})
}
function playFilm(){
  if(filmState.t>=filmLength)filmState.t=0;
  filmState.playing=!filmState.playing;filmState.stamp=performance.now();
  $('playpause').innerHTML=icon(filmState.playing?'pause':'play');
  $('playpause').setAttribute('aria-label',filmState.playing?'暂停':'继续播放');syncMusic();dirty=true
}
function syncFilmUI(){
  let t=filmState.t;
  $('reel').value=t;
  const idx=chapterMarks.findLastIndex(x=>x[0]<=t);
  if(document.activeElement!==$('chapter'))$('chapter').selectedIndex=idx;
  const stamp=n=>Math.floor(n/60)+':'+String(Math.floor(n)%60).padStart(2,'0');
  $('elapsed').textContent=stamp(t)+' / '+stamp(filmLength);
  const {heading,body,alpha}=titleAt(t);
  $('placard').style.opacity=alpha;
  if($('shotName').textContent!==heading){$('shotName').textContent=heading;$('shotText').textContent=body}
  if(t>=filmLength){score.pause();filmState.playing=false;$('playpause').innerHTML=icon('home');$('playpause').setAttribute('aria-label','重播')}
}
function setupFilm(){
  for(let [time,name] of chapterMarks)$('chapter').add(new Option(name,time));
  $('chapter').onchange=e=>{
    filmState.t=Number(e.target.value);filmState.stamp=performance.now();
    if(!filmState.playing)playFilm();else syncMusic();
    $('playpause').focus({preventScroll:true});dirty=true
  };
  $('sound').onclick=()=>setSound(!soundOn);
  $('tour').onclick=beginFilm;$('quit').onclick=exitFilm;$('playpause').onclick=playFilm;
  $('reel').oninput=e=>{
    filmState.t=Number(e.target.value);filmState.stamp=performance.now();dirty=true;
    if(!filmState.playing&&filmState.t<filmLength){
      $('playpause').innerHTML=icon('play');$('playpause').setAttribute('aria-label','继续播放')
    }
    syncMusic()
  };
  $('cinFull').onclick=$('full').onclick;if(!document.fullscreenEnabled)$('cinFull').hidden=true
}
function buildSky(){
  const uniforms={high:{value:0}};
  const mat=new T.ShaderMaterial({depthWrite:false,side:T.BackSide,uniforms,vertexShader:`
    varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,fragmentShader:`
    uniform float high;varying vec3 v;
    float hash(vec2 q){vec3 p=fract(q.xyx*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
    float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
    void main(){
      vec3 d=normalize(v);
      float h=smoothstep(-.025,.62,d.y);
      vec3 col=mix(vec3(.96,.829,.647),vec3(.125,.358,.604),pow(h,.61));
      vec2 p=d.xz/(max(.035,d.y)+.14)*1.85;
      float index=noise(p)*.56+noise(p*2.5)*.27+noise(p*5.5)*.13+noise(p*11.)*.04;
      col=mix(col,vec3(1.,.966,.908),.59*smoothstep(.485,.815,index)*smoothstep(.015,.32,d.y));
      col+=vec3(.9,.627,.286)*pow(max(0.,dot(normalize(vec3(-.91,.86,.67)),d)),12.)*.52;
      // Distant, deliberately indistinct foliage softens the edge of the model.
      float a=atan(d.x,-d.z);
      float horizon=.014+.022*noise(vec2(a*5.,7.))+.009*noise(vec2(a*61.,8.));
      float top=.059+.056*noise(vec2(a*2.3,2.))+.019*noise(vec2(a*9.,3.));
      vec3 hillColor=mix(vec3(.548,.624,.621),vec3(.826,.732,.584),smoothstep(.0,.45,abs(d.x)));
      col=mix(col,hillColor,.58*(1.-smoothstep(top-.014,top+.014,d.y)));
      float haze=clamp(1.+d.y*3.2,0.,1.);
      vec3 distanceColor=mix(vec3(.313,.374,.307),vec3(.559,.616,.544),haze);
      float canopy=noise(vec2(a*82.,d.y*64.+2.))*.22+noise(vec2(a*24.,d.y*19.-13.))*.48+noise(vec2(a*9.,d.y*22.))*.3;
      distanceColor*=.818+.31*canopy;
      col=mix(col,distanceColor,(1.-smoothstep(horizon-.012,horizon+.014,d.y))*(1.-.58*smoothstep(.15,.42,-d.y)));
      col=mix(col,vec3(.78,.765,.696),smoothstep(.13,.58,-d.y));
      col=mix(col,vec3(.782,.798,.752),high);
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`});
  const mesh=new T.Mesh(new T.SphereGeometry(850,36,22),mat);mesh.visible=false;mesh.renderOrder=-100;mesh.frustumCulled=false;
  scene.add(mesh);return {mesh,uniforms}
}
