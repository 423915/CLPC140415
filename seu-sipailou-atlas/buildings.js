// Dimensions supported by the linked sources are kept separate from photo-derived proportions.
const HALL={eave:16.7,ridge:31.2,tip:34,span:32};
function oct(r,y,h,c,top=r,k='solid'){cyl(0,y,0,r/Math.cos(PI/8),h,c,8,top/Math.cos(PI/8),k,PI/8)}
function octSides(r,fn){
  for(let j=0;j<8;j++){let a=j*PI/4;at(Math.sin(a)*r,0,Math.cos(a)*r,a,()=>fn(j))}
}
function dome(){
  // The copper skin is faceted in plan. Each facet curves over the steel frame.
  const R=HALL.span/2+.38;
  oct(R,20.69,.77,0x497666);oct(R+.23,20.43,.12,deep);oct(R+.14,20.85,.109,deep);
  oct(R+.02,21.12,.189,0x6d9380);oct(R-.09,21.3,.18,deep);
  const seg=18,steps=14,half=Math.tan(PI/8);
  function pt(u,t,e=0){
    const a=.27+t*1.058,r=R-.08-14.18*(Math.cos(.27)-Math.cos(a)),y=21.36+9.12*(Math.sin(a)-Math.sin(.27));
    return V((r+e)*half*u,y+e,r+e)
  }
  // Smooth normals along each panel; raised standing seams and hip rolls are separate geometry.
  for(let side=0;side<8;side++)at(0,0,0,side*PI/4,()=>{
    for(let i=0;i<steps;i++){
      const u=2*i/steps-1,v=2*(i+1)/steps-1;
      const color=new T.Color(pick([0x81ac8d,0x85ad8e,0x89ae8e,0x84a889,0x8ab397,0x7fa987]));
      let p=[],indices=[];
      for(let j=0;j<=seg;j++){
        const t=j/seg;
        for(let r of [u,v])p.push(...pt(r,t).toArray());
        if(j<seg){const m=j*2;indices.push(m,m+1,m+2,m+1,m+3,m+2);
          between(pt(u,t,.022),pt(u,(j+1)/seg,.022),i?.025:.086,i?0x486d5b:0x386551,i?.025:.086,i?4:7);
        }
      }
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(indices);g.computeVertexNormals();
      geo(g,0,0,0,1,1,1,color,'copper');
    }
  });
  const foot=pt(0,1).y,red=0x984734;
  oct(6.34,foot+.005,.29,deep);oct(6.06,foot+.275,.42,red);
  oct(6.16,foot+.49,.145,0xc9754b);oct(5.97,29.23,2.22,red);
  octSides(5.98,()=>{
    for(let j=-1;j<2;j++)windows(j*1.54,29.36,0,1.37,1.43,{paint:0x672e21,border:.078,cols:3,rows:3,sill:false});
    for(let s of both)box(s*2.43,29.33,.05,.14,2.19,.18,0xc86d49)
  });
  oct(6.12,30.26,.19,0xa05c42);oct(6.29,30.43,.16,deep);oct(6.48,30.56,.12,patina);
  oct(6.37,30.82,.49,0x658a78,.86);oct(.9,HALL.ridge-.096,.192,deep,.55);
  for(let j=0;j<8;j++)at(0,0,0,j*PI/4,()=>{
    for(let i=-5;i<=5;i++)between(V(i*.462,30.59,6.367),V(i*.061,31.098,.869),.023,0x3e6159,.023,5);
    for(let k=-2;k<=2;k++){
      const x=1.222*k;
      cyl(x,30.711,6.233,.056,.28,deep,9,.041);orb(x,30.873,6.233,.079,.094,.079,deep)
    }
    for(let l of [28.196,28.402,30.111])box(0,l,6.097,4.965,.049,.179,0xb46a4b)
  });
  for(let i=0;i<24;i++){
    const a=(i/3+.5)*PI/4,r=(i%3?6.24:6.69);
    cyl(r*Math.sin(a),30.705,r*Math.cos(a),.074,.34,deep,8,.045)
  }
  cyl(0,31.33,0,.32,.26,patina,12,.14);cyl(0,(31.46+HALL.tip)/2,0,.049,HALL.tip-31.46,0x423d32,9,.034);
  orb(0,33.913,0,.087,.087,.087,brass)
}
function hall(){
  start();
  const w=29.6,z=24.15,h=HALL.eave;
  // Octagonal auditorium, flanking passages and north stage block
  oct(16.58,10.12,20.24,stone,16.58,'wall');
  oct(16.82,2.195,4.39,baseStone,16.82,'block');oct(16.94,4.54,.33,trim);
  oct(16.71,18.86,.26,baseStone);oct(16.88,19.23,.45,trim);oct(16.99,19.56,.23,pale);oct(16.84,19.94,.57,stone);
  octSides(16.58,j=>{
    if(j%2===0)return;
    for(let s of both){
      box(s*5.84,11.75,.07,1.04,13.95,.28,trim);
      windows(s*3.73,10.13,.01,1.52,3.43,{cols:4,rows:6,lintel:true});
      windows(s*3.73,2.52,.25,1.11,1.69,{cols:3,rows:4});
      windows(s*3.73,15.64,.01,1.52,2.43,{cols:4,rows:5})
    }
    box(0,15.88,.076,2.31,.67,.19,baseStone);
  });
  box(0,8.1,-19.58,23,16.2,10.4,stone,'wall');cornice(0,16.14,-19.58,23,10.4);
  box(0,16.36,-19.58,22.99,.23,10.36,slate);
  at(0,0,-24.78,PI,()=>{for(let i=-3;i<=3;i++)for(let j=0;j<3;j++)windows(i*3.1,2.6+j*4.88,0,1.52,2.31)});
  for(let s of both){
    at(s*27.66,0,0,0,()=>{
      box(0,5.45,0,22.32,10.9,10.9,stone,'wall');box(0,2.14,0,22.38,4.28,11,baseStone,'block');
      box(0,4.45,0,22.47,.32,11.45,trim);cornice(0,10.94,0,22.43,11.18);
      box(0,11.13,0,22.22,.17,11.03,0x777168,'flat');
      for(let f of both)at(0,0,f*5.45,f>0?0:PI,()=>{
        for(let j=-2;j<=2;j++){
          const x=j*4.1;
          box(x-1.99,7.56,.066,.54,5.81,.18,trim);
          windows(x,7.56,0,1.92,2.85,{cols:4,rows:5,lintel:true});
          windows(x,2.25,0,1.37,1.88,{cols:3,rows:4})
        }
      })
    });
    at(s*43.44,0,-.24,0,()=>{
      const W=10.4,D=33.4;
      box(0,6.05,0,W,12.1,D,0xcebda2,'wall');box(0,.44,0,W+.27,.88,D+.27,baseStone);
      cornice(0,12,0,W,D);box(0,12.16,0,W-.06,.19,D-.06,0x75716a,'flat');
      for(let v of both){
        box(v*4.44,12.273,0,.091,.065,32.84,0x504f4c);
        box(v*4.14,12.271,0,.055,.06,32.84,0x878581);
      }
      for(let j=-4;j<=4;j++)box(0,12.268,j*3.51,9.94,.055,.047,0x605f58);
      for(let f of both){
        box(f*(W/2-.13),12.37,0,.26,.48,D,baseStone);
        box(0,12.37,f*(D/2-.13),W,.48,.26,baseStone);
        for(let side=0;side<2;side++)at(side?f*W/2:0,0,side?0:f*D/2,side?f*PI/2:f>0?0:PI,()=>{
          const count=side?10:3;
          for(let j=0;j<count;j++){
            let x=(j-(count-1)/2)*(side?3.19:2.69);
            for(let i=0;i<3;i++)windows(x,2.45+i*3.79,0,1.9,2.12,{cols:3,rows:3});
          }
          for(let e of both)box(e*((side?D:W)/2-.31),6.17,.054,.54,10.9,.18,trim);
        });
      }
    })
  }
  // Entrance bay with three doors, two blind panels, and four Ionic columns
  box(0,h/2,17.53,w,h,13.24,stone,'wall');
  box(0,2.31,17.54,w+.12,4.62,13.41,baseStone,'block');
  box(0,4.76,17.61,w+.68,.28,13.71,trim);box(0,4.964,17.59,w+.77,.114,13.89,pale);
  cornice(0,h,17.53,w,13.24);
  box(0,16.95,17.52,w-.02,.365,13.16,slate,'flat');
  for(let s of both){
    for(let j=0;j<6;j++)box(s*(9.1+j*1.016),17.15,17.52,.043,.066,13.18,0x64605b);
    box(s*14.724,17.16,17.52,.156,.19,13.28,baseStone);
  }
  for(let s of both){
    at(s*w/2,0,17.51,PI*s/2,()=>{
      for(let i=-1;i<=1;i++){windows(i*3.44,2.35,.105,1.19,1.9);windows(i*3.44,11.11,0,1.62,3.19,{cols:4,rows:6,lintel:true})}
      for(let x of [-5.61,5.61])box(x,10.55,.031,1.13,11.13,.27,trim);
    });
    box(13.59*s,10.47,z+.074,1.37,10.92,.21,trim);
    box(s*8.77,10.44,z+.047,.49,10.83,.17,trim);
    windows(s*11.17,2.61,z+.08,1.11,1.94,{cols:3,rows:4});
    windows(s*11.17,12.33,z,1.676,3.18,{cols:4,rows:6});
    box(s*11.17,8.15,z+.064,1.88,2.94,.17,0xb19d84);
    box(s*11.17,8.15,z+.16,1.60,2.63,.13,stone);
    box(s*11.17,9.65,z+.16,2.23,.16,.4,trim);box(s*11.17,9.79,z+.199,2.38,.119,.47,pale);
    for(let x of [6.77,2.31])box(x*s,10.44,z+.027,.39,10.81,.19,trim);
  }
  box(0,15.91,z+.109,w,.22,.34,trim);box(0,15.67,z+.06,w,.08,.24,baseStone);
  box(0,2.41,25.52,16.82,4.82,2.89,baseStone,'block');
  box(0,4.88,25.56,17.37,.26,3.43,trim);box(0,5.08,25.6,17.68,.135,3.53,pale);
  for(let j=-1;j<=1;j++){
    const x=j*4.96;
    stair(x,27.04,4.63,.818,5,.335);door(x,.818,26.95,1.78,3.18);
    for(let s of both)box(x+s*1.27,2.65,27.01,.31,3.66,.35,trim);
    windows(x,8.003,z,1.58,2.34,{cols:4,rows:5,lintel:true});
    windows(x,13.27,z,1.78,1.91,{cols:4,rows:4});
    box(x,5.67,25.56,2.65,1.012,2.22,stone,'wall');box(x,6.19,25.56,2.81,.124,2.35,pale);
    lamp(x,15.018,25.81,.98);
    for(let n=-3;n<=3;n++)box(x+n*.231,7.528,z+.339,.033,1.77,.051,0x433930);
    for(let y of [6.71,8.39])box(x,y,z+.347,1.74,.047,.058,0x453b32);
  }
  for(let s of both){
    for(let j=0;j<2;j++)column(s*(2.48+j*4.96),5.145,14.99,26.22,.526);
    for(let j=0;j<5;j++)box(s*14.01,5.81+2.067*j,z+.189,.94,.033,.028,0xb3a693);
    box(s*7.43,3.19,27.054,.32,.94,.17,edge);orb(s*7.43,3.19,27.21,.135,.392,.124,0xffecc7);
  }
  for(let x of [-4.96,0,4.96]){
    for(let f of both){
      box(x+f*1.367,14.983,25.267,.083,.144,2.239,0xb7a589);
      box(x,14.983,25.267+f*1.08,2.795,.144,.083,0xb7a589);
    }
    box(x,14.98,25.273,2.566,.077,1.98,0xd1bfa2)
  }
  box(0,15.805,25.51,16.81,1.63,3.73,trim);
  box(0,15.16,25.57,17.05,.19,3.86,pale);
  box(0,15.48,25.59,17.01,.101,3.81,baseStone);
  box(0,16.558,25.57,17.54,.204,4.16,pale);
  pediment(16.87,27.63,17.5,2.6,9.66,false,pale);
  dome();return finish()
}
function library(){
  start();
  const W=36,D=13.6;
  box(0,6,0,W,12,D,stone,'wall');cornice(0,11.91,0,W,D);hip(0,12.14,0,W+.58,D+.54,2.14,0xa65e49);
  box(0,.54,0,W+.07,1.08,D+.1,baseStone,'block');
  box(0,1.17,0,W+.36,.18,D+.36,pale);
  box(0,10.37,0,W+.22,.21,D+.22,trim);
  box(0,6.27,0,W+.23,.265,D+.23,trim);
  box(0,6.01,0,W+.165,.131,D+.165,baseStone);
  // Central stack, north gallery, and the two light courts
  box(0,6,-12.45,12.68,12,11.52,stone,'wall');cornice(0,11.92,-12.45,12.68,11.52);
  hip(0,12.13,-12.45,13.1,11.93,2,0x925141);
  box(0,5.58,-17.77,36,11.16,4.06,baseStone,'wall');cornice(0,11.08,-17.77,36,4.06);
  hip(0,11.31,-17.77,36.54,4.62,.978,0x935241);
  at(0,0,-19.8,PI,()=>{for(let j=-5;j<=5;j++)for(let f of [3.44,8.06])windows(j*3.16,f,0,1.56,2.8)});
  for(let s of both){
    for(let j=0;j<3;j++){
      const x=s*(8.69+j*3.11);
      for(let f of [3.68,8.37]){windows(x,f,6.8,1.54,f>5?2.66:3.06,{rows:3,cols:2});windows(x,f,-6.97,1.54,2.7)}
    }
    for(let x of [6.73,16.4])box(x*s,5.8,6.91,.97,9.15,.39,trim,'wall');
    at(s*22.51,0,-1.11,0,()=>{
      const a=12.71,b=30.91;
      box(0,6.11,0,a,12.22,b,stone,'wall');
      box(0,.53,0,a+.15,1.06,b+.15,baseStone,'block');
      box(0,1.17,0,a+.42,.21,b+.42,pale);
      box(0,10.47,0,a+.26,.27,b+.26,pale);
      cornice(0,12.11,0,a,b);hip(0,12.38,0,a+.62,b+.62,2.36,0xa65f49);
      for(let f of both){
        at(0,0,b*f/2,f>0?0:PI,()=>{
          for(let j=-1;j<=1;j++){
            for(let y of [3.69,8.59])windows(j*3.12,y,0,1.54,y<5?3:2.61,{cols:2,rows:3,lintel:y<5})
          }
          for(let j=-1.5;j<2;j++){
            box(j*3.12,5.8,.134,.88,9.05,.39,trim,'wall');box(j*3.12,10.26,.159,1.08,.26,.52,pale);
            ring(j*3.12,11.092,.094,.266,.051,trim);orb(j*3.12,11.092,.06,.21,.21,.08,baseStone)
          }
        });
        at(f*a/2,0,0,f*PI/2,()=>{
          for(let j=-3;j<=3;j++){
            for(let y of [3.69,8.59])windows(j*4.01,y,0,1.69,y<5?3:2.61,{cols:2,rows:3});
            box(j*4.01,5.93,.02,1.54,.55,.15,0xb9a58a)
          }
          for(let j=-1;j<=1;j++)box(j*8.12+1.96,5.8,.033,.51,9.05,.21,trim)
        })
      }
    })
  }
  const Z=10.41;
  box(0,.698,8.644,11.59,1.396,3.98,baseStone,'block');box(0,1.455,8.673,11.83,.141,4.069,pale);
  stair(0,10.70,10.73,1.514,9,.316);
  for(let s of both){
    beam(V(s*5.66,1.63,10.81),V(s*5.66,.24,13.64),.68,.65,trim);
    for(let j of [1.72,5.16])column(s*j,1.524,10.833,9.87,.536);
    windows(s*3.44,3.686,6.8,1.48,3.01);
  }
  for(let j=-1;j<=1;j++){windows(j*3.44,8.342,6.8,1.73,2.72,{cols:2,rows:3});lamp(j*3.44,10.8,9.45,1.15)}
  door(0,1.506,6.8,2.51,3.69,false);
  for(let s of both){
    cyl(s*6.72,5.996,7.166,.081,11.86,0x948c79,10);
    for(let j=0;j<5;j++)cyl(s*6.72,1.26+j*2.442,7.166,.108,.091,0x827968,10);
  }
  for(let j=-20;j<=20;j++){
    let x=j*.265;
    box(x,6.407,6.967,.221,.202,.121,baseStone);box(x,6.407,7.03,.142,.121,.032,trim)
  }
  box(0,11.578,8.73,11.87,1.5,4.16,trim);box(0,10.94,8.79,12.04,.169,4.28,pale);
  box(0,11.246,8.83,12.06,.1,4.32,baseStone);
  for(let s of both){
    for(let j=0;j<2;j++)ring(s*5.36,11.646,10.82,.251-j*.073,.037,pale);
    for(let k=0;k<12;k++){
      const a=k*PI/6;
      orb(s*5.36+Math.cos(a)*.217,11.646+Math.sin(a)*.217,10.854,.022,.022,.025,trim,'solid',6)
    }
  }
  for(let x of [-3.44,0,3.44])for(let s of both){
    box(x+s*1.551,10.815,8.633,.096,.178,3.385,baseStone);
    box(x,10.815,8.643+s*1.555,3.197,.171,.103,baseStone)
  }
  pediment(12.53,11.132,12.61,2.29,6.21,true);
  signs('館書圖',0,11.645,10.838,3.51,.799);return finish()
}
function biology(){
  start();
  const W=45.9,D=15;
  box(0,7.82,0,W,15.64,D,0xcec7b8,'wall');cornice(0,15.56,0,W,D);
  hip(0,15.797,0,W+.84,D+.95,3.039,0xb75648);
  box(0,.58,0,W+.3,1.16,D+.21,baseStone,'block');
  box(0,1.27,0,W+.34,.218,D+.37,trim);
  box(0,14.1,0,W+.19,.24,D+.17,trim);
  for(let s of both){
    for(let f of both)at(0,0,f*7.5,f>0?0:PI,()=>{
      for(let j=0;j<3;j++){
        const a=s*(9.35+j*5.07);
        for(let y of [3.39,7.96,12.37])for(let b of both)windows(a+b*.923,y,0,1.41,2.19,{rows:2,cols:2,sill:false,paint:0x393d39});
      }
    });
    for(let x of [6.41,21.74])box(s*x,7.67,7.538,.728,12.67,.235,trim,'wall');
    at(s*28.29,0,-2.856,0,()=>{
      const a=10.36,b=23.93;
      box(0,7.311,0,a,14.622,b,0xc5bbaa,'wall');cornice(0,14.59,0,a,b);
      box(0,14.78,0,a,.236,b,0x635c55);
      for(let f of both){
        for(let side=0;side<2;side++)at(side?f*a/2:0,0,side?0:f*b/2,side?f*PI/2:f>0?0:PI,()=>{
          const n=side?6:3;
          for(let j=0;j<n;j++)for(let k=0;k<3;k++){
            let x=(j-(n-1)/2)*(side?3.76:2.91);
            if(!side&&j===1&&!k)door(0,.22,0,2.18,3.1);
            else windows(x,2.68+k*4.62,0,side?2.72:2.026,2.79,{cols:3,rows:3})
          }
          box(0,4.733,.187,side?b:a,.19,.537,trim);
        })
      }
    });
    box(s*13.79,6.55,-12.834,18.639,13.1,5.78,baseStone,'wall');
    hip(s*13.79,13.1,-12.834,18.788,6,1.3,0x8e5044);
    at(s*13.79,0,-15.74,PI,()=>{for(let j=-2;j<=2;j++)for(let y of [2.38,6.565,10.779])windows(j*3.38,y,0,2.01,2.37)});
  }
  box(0,7.84,-11.54,10,15.68,8.51,stone,'wall');
  hip(0,15.68,-11.54,10.38,9.04,2.016,0xa05344);
  at(0,0,-15.82,PI,()=>{for(let j=-1;j<=1;j++)for(let y of [3,7.61,12.18])windows(j*2.945,y,0,1.84,2.68)});
  box(0,.647,8.371,12.541,1.294,1.802,baseStone);stair(0,9.265,12.54,1.29,8,.338);
  door(0,1.294,7.51,2.57,3.46,false);box(0,5.258,7.76,3.72,.25,.71,trim);
  for(let s of both){
    for(let v of [1.92,5.57])column(s*v,1.293,13.68,8.067,.554);
    for(let y of [3.39,7.96,12.37])windows(s*3.717,y,7.5,1.46,2.19,{cols:2,rows:2,sill:false});
    for(let y of [7.96,12.37])windows(.846*s,y,7.5,1.267,2.19,{cols:2,rows:2,sill:false});
    box(1.92*s,3.756,8.634,.72,.418,.032,0x493c30)
  }
  box(0,14.673,7.97,12.77,1.982,2.019,0xb6a38e);
  box(0,13.77,7.96,12.94,.245,2.206,trim);box(0,14.154,7.997,13.1,.173,2.178,trim);
  pediment(15.716,9.206,13.31,3.278,8.93,false,0xc4b49d);
  signs('中大院',0,14.784,8.999,3.07,.788);return finish()
}
function gate(){
  start();const c=0xe1cda6,W=17.88,Y=7.93;
  for(let x of [-8.05,-3.341,3.341,8.05]){
    for(let s of both){
      const z=s*1.067;
      box(x,.77,z,1.234,1.54,1.29,0xc0ad91,'wall');
      box(x,4.55,z,1.144,6.101,1.135,c,'wall');
      box(x,7.48,z,1.226,.84,1.275,c);
      box(x,7.778,z,1.445,.25,1.467,trim);
      box(x,7.945,z,1.568,.115,1.6,pale);
      for(let j=1;j<4;j++)box(x,1.58+j*1.457,z,1.15,.022,1.15,0xa49072);
      for(let a of [0,.5,1,1.5])at(x,0,z,a*PI,()=>{
        for(let j=-2;j<=2;j++){box(j*.193,4.516,.569,.092,5.874,.027,0xb49e7c);box(j*.193-.051,4.516,.58,.031,5.915,.035,pale)}
      });
    }
    box(x,7.774,0,1.198,.344,2.24,c);
    const sign=Math.sign(x)*(Math.abs(x)>4?-1:1);
    for(let j=0;j<=13;j++){
      const z=-1.12+j*.181;
      const xx=x+sign*.75;
      box(xx,1.426,z,.048,2.763,.041,0x32332e);
      cyl(xx,2.882,z,.062,.222,0x34352e,5,.002);
    }
    for(let y of [.28,2.419,2.679])box(x+sign*.75,y,.047,.074,.078,2.54,0x34332f)
  }
  box(0,9.232,0,W,2.604,3.538,c,'wall');
  for(let [dy,ex,h,col] of [[10.426,.08,.108,trim],[10.583,.36,.191,c],[10.728,.641,.117,pale],[10.837,.69,.089,baseStone]])box(0,dy,0,W+ex,h,3.578+ex,col);
  for(let i=0;i<3;i++)box(0,10.978+i*.19,0,6.184-i*1.824,.197,2.7,c);
  cyl(0,12.482,0,.044,2.194,edge);
  for(let j=-1.5;j<=1.5;j++)box(2.585*j,9.242,1.78,1.222,1.323,.042,0x283335);
  for(let j=-1.5;j<=1.5;j++)for(let s of both){
    box(j*2.585+s*.629,9.242,1.792,.035,1.377,.034,0x93805d);
    box(j*2.585,9.242+s*.684,1.792,1.294,.035,.034,0x93805d);
    for(let f of both)orb(j*2.585+s*.544,9.242+f*.591,1.818,.021,.021,.015,brass,'metal',7)
  }
  for(let i=-43;i<=43;i++)box(i*.211,10.477,1.854,.111,.106,.19,trim);
  signs('東南大學',0,9.245,1.818,2.585,1.22,'#e6ba59');
  for(let s of both){
    box(s*12.49,2.188,0,8.7,4.376,.634,c,'block');
    box(s*12.49,4.41,0,8.835,.232,.865,trim);
    box(s*12.49,.39,0,8.71,.78,.762,baseStone);
    box(s*16.631,2.234,0,.63,4.466,.83,trim);
    box(s*16.631,4.5,0,.89,.25,1.08,pale);
  }
  for(let x of [-5.713,0,5.713]){
    box(x,7.893,0,1.24,.102,.537,0x938463);
    box(x,7.812,0,1.073,.069,.371,0xffebc5);
  }
  return finish()
}
