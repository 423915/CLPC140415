// Light falling through plane leaves is sampled in world space. The moving pattern
// is locked to the avenue, never to the camera or the screen.
const afternoonGLSL=`
  float ha(vec2 p){
    vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));
    p3+=dot(p3,p3.yzx+33.33);
    return fract((p3.x+p3.y)*p3.z);
  }
  float smoothField(vec2 p){
    vec2 f=fract(p),i=floor(p); f=f*f*(3.-2.*f);
    return mix(mix(ha(i),ha(i+vec2(1.,0.)),f.x),mix(ha(i+vec2(0.,1.)),ha(i+1.),f.x),f.y);
  }
  float canopyGap(vec2 z,float t){
    z+=.08*vec2(sin(z.y*.54+t*.92),cos(z.x*.86+t*.76));
    float v=smoothField(z*.352)*.49+smoothField(z*.84+71.)*.228+smoothField(z*2.6)*.16+smoothField(z*6.67)*.084+smoothField(z*12.73)*.038;
    return smoothstep(.412,.579,v);
  }
`;
function afternoonMaterial(shader,k){
  shader.uniforms.sunTime=windClock;
  shader.vertexShader='varying vec3 sitePoint;\n'+shader.vertexShader.replace('#include <project_vertex>',
    'sitePoint=(modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>');
  shader.fragmentShader='varying vec3 sitePoint;uniform float sunTime;\n'+afternoonGLSL+shader.fragmentShader;
  const surface=`
    vec3 wpos=sitePoint;
    float wDepth=length(cameraPosition-wpos);
    ${k==='wall'||k==='block'||k==='brick'?`
      float courseScale=${k==='brick'?'11.1':'1.63'};
      vec2 q=vec2((wpos.x+wpos.z)*${k==='brick'?'3.61':'.69'},wpos.y*courseScale);
      q.x+=floor(q.y)*.5;
      float transmissionPatch=(ha(floor(q))-.5);
      diffuseColor.rgb*=1.+transmissionPatch*${k==='brick'?'.186':'.078'}+.039*(smoothField(q*.59)-.5);
      ${k==='brick'?`
        float j=min(abs(fract(q.x)-.5)*.52,abs(fract(q.y)-.5));
        diffuseColor.rgb*=.84+smoothstep(.015,.05+fwidth(q.y)*.06,j)*.16;`:''}
    `:''}
    ${k==='paver'||k==='asphalt'||k==='grass'?`
      float variance=smoothField(wpos.xz*1.76)-.5;
      float roughnessField=smoothField(wpos.xz*33.)-.5;
      diffuseColor.rgb*=1.+variance*.133+roughnessField*.137*(1.-smoothstep(9.,40.,wDepth));
      ${k==='asphalt'?`
        float shoulder=smoothstep(4.5,5.88,abs(wpos.x));
        diffuseColor.rgb*=.89+.1*smoothField(wpos.xz*vec2(.81,.06))-.19*shoulder;
      `:''}
    `:''}
  `;
  shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',surface+'\n#include <roughnessmap_fragment>');
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 Nworld=inverseTransformDirection(normal,viewMatrix);
    vec3 sunDir=normalize(vec3(-.91,.86,.67));
    float facing=max(0.,dot(Nworld,sunDir));
    float planeMask=smoothstep(76.,90.,sitePoint.z)*(1.-smoothstep(248.,264.,sitePoint.z))*(1.-smoothstep(8.,19.,abs(sitePoint.x)))*(1.-smoothstep(3.,11.,sitePoint.y));
    float courtMask=(1.-smoothstep(3.,16.,abs(sitePoint.z-117.)))*(1.-smoothstep(12.,24.,sitePoint.y))*.68;
    float porchMask=(1.-smoothstep(7.,15.,abs(sitePoint.z-29.)))*smoothstep(4.,22.,abs(sitePoint.x))*(1.-smoothstep(11.,19.,sitePoint.y))*.56;
    float gateMask=smoothstep(244.,259.,sitePoint.z)*(1.-smoothstep(271.,277.,sitePoint.z))*.55;
    float gobo=max(max(planeMask,courtMask),max(porchMask,gateMask))*(1.-smoothstep(48.,119.,wDepth));
    if(gobo>.001){
      vec2 project=sitePoint.xz+vec2(1.058,-.779)*sitePoint.y;
      float transmissionPatch=canopyGap(project*vec2(.89,1.12),sunTime);
      outgoingLight*=mix(vec3(1.),mix(vec3(.47,.56,.69),vec3(1.06,1.04,1.),transmissionPatch),gobo*(.36+.64*facing));
      outgoingLight+=diffuseColor.rgb*vec3(.38,.257,.113)*gobo*transmissionPatch*transmissionPatch*facing;
    }
    ${k==='glass'?`
      vec3 ray=reflect(normalize(sitePoint-cameraPosition),Nworld);
      float up=ray.y+.022*sin(sitePoint.x*2.+sitePoint.z);
      float glint=pow(max(0.,dot(ray,sunDir)),49.);
      float trees=smoothField(ray.xz*8.9+sitePoint.xz*.063);
      float skyline=smoothstep(.03,.126,up+.27*(trees-.71));
      vec3 reflected=mix(vec3(.036,.043,.036),vec3(.31,.471,.577),skyline);
      float fresnel=1.-abs(dot(normalize(cameraPosition-sitePoint),Nworld));
      outgoingLight=outgoingLight*.61+reflected*(.18+.37*fresnel)+vec3(.73,.49,.23)*glint;
    `:''}
    ${k==='copper'||k==='metal'?`
      vec3 ray=reflect(normalize(sitePoint-cameraPosition),Nworld);
      float rim=pow(max(0.,dot(ray,sunDir)),32.);
      float fresnel=pow(1.-abs(dot(normalize(cameraPosition-sitePoint),Nworld)),3.);
      outgoingLight+=vec3(.51,.355,.169)*rim+vec3(.06,.114,.127)*fresnel;
    `:''}
    #include <opaque_fragment>`);
}
const amberPass=`
  if(grade>.01){
    vec3 ray=normalize(viewBasis*vec3((coord*2.-1.)*fieldAngle,-1.));
    vec3 sunlight=normalize(vec3(-.91,.86,.67));
    vec3 rgb=col.rgb;
    float lightDot=max(dot(ray,sunlight),0.);
    float distanceEye=min(z*length(vec3((coord*2.-1.)*fieldAngle,1.)),80.);
    float scatter=0.;
    if(viewPos.y<9.&&viewPos.z>82.&&viewPos.z<261.&&abs(viewPos.x)<13.){
      float hint=fract(dot(gl_FragCoord.xy,vec2(.75487766,.56984029)));
      float l=min(distanceEye,36.)*.125;
      for(int i=0;i<8;i++){
        vec3 pos=viewPos+ray*(float(i)+hint)*l;
        vec2 proj=pos.xz+pos.y*vec2(1.058,-.779);
        float value=smoothField(proj*vec2(.311,.398))*.63+smoothField(proj*.838)*.37;
        scatter+=smoothstep(.532,.741,value)*(1.-smoothstep(8.,15.,pos.y))*smoothstep(0.,1.,pos.y);
      }
      scatter*=.00099*l*(1.-smoothstep(5.,9.,viewPos.y))*smoothstep(82.,103.,viewPos.z)*(1.-smoothstep(237.,261.,viewPos.z));
    }
    float haze=pow(lightDot,5.)*.083*(1.-exp(-distanceEye*.09));
    rgb+=vec3(1.,.736,.379)*(scatter+haze);
    float luma=dot(rgb,vec3(.2126,.7152,.0722));
    rgb=mix(vec3(luma),rgb,1.076);
    rgb=max(rgb,vec3(0.));
    vec3 filmic=rgb*(1.52*rgb+.16)/(rgb*(1.17*rgb+.626)+.245);
    filmic=mix(filmic,rgb,.143);
    filmic=pow(filmic,vec3(1.074,1.067,1.047));
    filmic=filmic*vec3(1.013,.989,.956)+vec3(.0015,.004,.007);
    filmic*=1.-.268*dot(coord-.5,coord-.5);
    col.rgb=mix(col.rgb,filmic,grade);
  }
  if(fade>0.)col.rgb=mix(col.rgb,texture2D(outgoingShot,coord).rgb,fade);
`;
