// South is +Z. The local frame follows the avenue, not magnetic north.
// Building footprints digitised approximately against the campus plan and overhead photograph.
const positions=[[0,0],[-51,105],[54,105],[0,256]];
const contextBlocks=[
  ['健雄院',98,39,20,95,-.375,'原科学馆。灰砖墙、红瓦坡屋面和老虎窗围绕突出的四柱门廊展开，北侧接弧形演讲教室。'],
  ['李文正楼',0,-103,30,132,-.62,'大礼堂以北的双院落组团。浅色立面两端各有一座青绿色圆顶，从中轴上方能同时看到它们。'],
  ['五四楼',-52,236,16,90,2.79,'从南门进入校园，西侧就是五四楼。它的两端向外凸出，坡屋顶围合中间的长条形教学空间。'],
  ['图书馆新楼',-54,175,23,93,.79,'位于孟芳图书馆以南。较深的挑檐、连续的竖向构件和架空入口，与老馆的古典柱廊形成对比。'],
  ['中山院',52,235,20,92,2.93,'隔着中央大道与五四楼相望，长条形楼身面向中大院前的开敞庭院。'],
  ['前工院',114,176,22,84,-1.16,'位于中大院前草坪东侧。两端楼体由较窄的连廊围合，面向草坪的一侧以竖向构件划分开间。'],
  ['东南院',102,237,19,58,-.52,'与中山院相接的院落式楼体。这里按总平面保留中央天井和相邻楼宇之间的连接。'],
  ['逸夫建筑馆与群贤楼',116,105,54,110,.69,'东门附近的高低楼组合。模型表现竖向窗带、浅色高楼和相连的低层体量。'],
  ['礼堂北侧楼群',0,-48,22,139,-.39,'依据俯视图与航拍表现礼堂北侧的横向楼体，以及它与大礼堂后部的连接。']
];
function liteWindow(x,y,z,w,h,light=false){
  box(x,y,z+.028,w+.18,h+.13,.098,light?0x938f85:0x8d8074);
  box(x,y,z+.103,w,h,.089,pick([0x52616a,0x415460,0x5a6467,0x46545b]),'glass');
  box(x,y,z+.165,.067,h,.065,light?0xd1ccbd:0x85786c);
  box(x,y+h*.24,z+.165,w,.082,.067,light?0xd1ccbd:0x85786c);
  box(x,y-h/2-.081,z+.133,w+.228,.142,.345,stucco)
}
function block(x,z,w,d,f,options={}){
  const {ht=3.97,stoneColor=0xd3cbb9,roof=null,rise=2.69,step=3.83,shade=0x757570,piers=false,glass=false}=options;
  at(x,0,z,0,()=>{
    const h=ht*f+.61;
    box(0,h/2,0,w,h,d,stoneColor,options.masonry||'wall');box(0,.513,0,w+.14,1.026,d+.14,0xac9f8c);
    box(0,h-.214,0,w+.5,.42,d+.5,stucco);box(0,h+.088,0,w+.96,.175,d+.96,0xb1a990);
    if(roof)hip(0,h+.279,0,w+.86,d+.86,rise,roof);
    else{
      box(0,h+.207,0,w,.163,d,shade,'flat');
      for(let a of both){box(0,h+.375,a*(d/2-.16),w,.46,.35,0xc4baa5);box(a*(w/2-.16),h+.375,0,.35,.46,d,0xc4baa5)}
    }
    for(let j=0;j<4;j++){
      const a=j*PI/2,L=j%2?d:w,F=j%2?w:d,n=Math.max(1,Math.round((L-1)/step)),S=(L-1)/n;
      at(Math.sin(a)*F*.5,0,Math.cos(a)*F*.5,a,()=>{
        for(let k=0;k<n;k++){
          const q=(k-(n-1)/2)*S;
          for(let v=0;v<f;v++)liteWindow(q,.36+ht*(v+.51),0,S*(glass?.755:.501),ht*.52,glass);
          if(piers)box(q-S/2,h/2,.147,.396,h-.45,.51,stucco)
        }
      })
    }
  })
}
function campusBlock(j){
  start();
  switch(j){
    case 0:{
      const opt={ht:4.57,step:4.19,stoneColor:0x968f7f,roof:0x9a4634,rise:4.21,glass:true,masonry:'brick'};
      block(0,0,54,17.9,3,opt);
      for(let s of both){
        for(let x of [6.19,14.53,22.683]){
          cyl(s*x,7.213,9.26,.092,14.36,0x615f55,9);
          for(let h=1;h<14;h+=2.6)cyl(s*x,h,9.26,.128,.073,0x848273,9)
        }
        for(let dy of [9.31,9.66,13.806,14.06])box(15.9*s,dy,9.08,18.93,.1,.428,0x746d60);
        for(let j=0;j<114;j++){
          box((.12+j*.215)*s,13.868,9.211,.116,.145,.303,0xb6ab91);
          if(j>31)box((.12+j*.215)*s,9.35,9.233,.128,.162,.28,0x978b77)
        }
      }
      for(let j=-6;j<=6;j++){
        const x=j*53/13;
        for(let f=0;f<3;f++){
          const y=.36+4.57*(f+.51);
          if(f<2&&Math.abs(j)<2)continue;
          for(let s of both){
            box(x+s*1.685,y,9.095,.158,2.982,.31,0xb5a58d);
            box(x+s*.804,y-.345,9.147,.055,1.643,.092,0xddd8c6);
          }
          box(x,y+1.327,9.114,3.58,.198,.439,0x706b61);
          box(x,y+1.482,9.142,3.79,.104,.526,0xafa48f);
        }
      }
      for(let s of both)block(s*30.6,0,12.61,28.62,3,{...opt,rise:3.199});
      for(let f of both)for(let k=-3;k<=3;k++){
        const x=k*7.24;box(x,16.02,f*5.686,2.69,1.975,3.56,stucco);
        box(x,16.158,f*7.49,1.75,1.481,.12,0x5e6666);box(x,16.158,f*7.56,.139,1.5,.114,trim);
        for(let v of both)box(x+v*.883,16.156,f*7.583,.145,1.648,.146,trim);
        box(x,16.987,f*7.631,3.19,.153,.32,0x56483c);
        box(x,15.362,f*7.45,2.97,.12,.319,pale);
        hip(x,17.034,f*5.686,3.29,4.041,.721,0x974d40)
      }
      cyl(0,5.22,-8.74,9.921,10.44,0xaaa48f,28);cyl(0,10.62,-8.74,10,.36,baseStone,28);cyl(0,11.76,-8.74,9.82,2.04,0x8f948b,28,1.49);
      box(0,5.376,9.07,14.53,10.752,.42,0x908878,'brick');
      for(let i=-1;i<=1;i++){
        const x=i*4.12;
        liteWindow(x,7.76,9.27,2.726,2.53,true);
        if(!i)door(0,.727,9.321,2.41,3.25);else liteWindow(x,2.754,9.277,1.43,2.26,true);
        for(let k=0;k<24;k++){
          for(let [r,depth,col] of [[1.357,9.595,baseStone],[1.445,9.67,trim],[1.528,9.568,0xbcb49e]]){
            const point=m=>V(x+Math.cos(m*PI/24)*r,4+Math.sin(m*PI/24)*r,depth);
            between(point(k),point(k+1),.062,col,.062,7)
          }
          if(!i){
            const edge=m=>V(x+Math.cos(m*PI/24)*1.294,4+Math.sin(m*PI/24)*1.294,9.568);
            face([V(x,4,9.568),edge(k),edge(k+1)],0x352c27);
            if(!(k%3))between(V(x,4,9.605),edge(k),.024,0x92826b)
          }
        }
        for(let v of both){
          box(x+1.441*v,2.331,9.589,.219,3.381,.321,trim);
          box(x+1.441*v,4.001,9.589,.392,.18,.446,stucco);
          box(x+1.441*v,.818,9.589,.341,.187,.448,baseStone)
        }
        box(x,5.438,9.653,.28,.311,.211,pale);
      }
      for(let k=-1.5;k<=1.5;k++){
        column(k*4.12,1.41,9.781,12.428,.462);
        box(k*4.12,1.027,12.428,1.235,.774,1.24,baseStone);
        box(k*4.12,1.378,12.428,1.332,.097,1.319,trim);
        if(Math.abs(k)<1)box(k*4.12,3.48,12.91,.598,.596,.04,brass,'metal')
      }
      box(0,.355,11,14.01,.71,4.596,baseStone);stair(0,13.26,13.81,.71,4,.391);
      box(0,10.417,11.094,14.03,1.32,4.21,baseStone);cornice(0,11.14,11.094,14.1,4.36);
      signs('健雄院',0,10.376,13.213,2.03,.702);break
    }
    case 1:{
      const o={ht:4.18,stoneColor:0xd7d6cf,step:4.13,piers:true};
      block(0,-13,81,16.9,6,o);block(0,19.9,68,14.3,5,o);
      block(0,4,15.51,50.9,6,o);
      for(let s of both){
        block(s*34,1,5.97,35,4,{...o,glass:true});block(s*41.42,-12.9,17.8,23.67,6,o);
        const tx=s*41.42;
        for(let [h,w,d] of [[25.82,19.58,25.08],[26.21,19.2,24.75],[26.608,17.74,23.68],[27.14,16.02,21.12]]){
          box(tx,h,-12.913,w,.358,d,0xe3dac9)
        }
        for(let i=0;i<5;i++)box(tx-7.36+i*3.68,13.95,-.884,.404,21.98,.543,0xe0ded4);
        for(let a=0;a<24;a++){
          const b=a*TAU/24;
          for(let k=0;k<12;k++){
            const point=v=>V(tx+6.77*Math.cos(v*PI/24)*Math.cos(b),28.485+7.606*Math.sin(v*PI/24),-14.18+6.77*Math.cos(v*PI/24)*Math.sin(b));
            between(point(k),point(k+1),.051,0x447368,.051,5)
          }
        }
        for(let k=1;k<6;k++){
          const b=k*PI/13;
          for(let a=0;a<40;a++){
            const point=v=>V(tx+6.765*Math.cos(b)*Math.cos(v*TAU/40),28.49+7.592*Math.sin(b),-14.18+6.765*Math.cos(b)*Math.sin(v*TAU/40));
            between(point(a),point(a+1),.022,0x548275,.022,4)
          }
        }
        for(let y of [27.894,28.359,28.49])cyl(tx,y,-14.18,6.879,.127,0x556c64,40);
        cyl(s*41.42,27.377,-14.18,6.32,2.35,0xd8cdb8,24);
        const hemi=cached('towerCap',()=>new T.SphereGeometry(1,28,15,0,TAU,0,PI/2));
        geo(hemi,s*41.42,28.478,-14.18,6.73,7.57,6.73,0x63968a,'copper');
        cyl(s*41.42,36.41,-14.18,.122,1.27,patina);orb(s*41.42,37.11,-14.18,.264,.293,.264,brass)
      }
      block(0,28,16.199,5,4,{...o,glass:true});
      for(let s of both){
        for(let i=0;i<5;i++)box(s*(10.6+i*5.68),21.914,19.883,.076,.042,13.24,0x7e7e74);
        for(let i=0;i<5;i++)box(s*(10.6+i*5.68),26.093,-13.22,.104,.079,15.44,0x918a7e);
      }
      for(let y of [5.03,9.19,13.33,17.61]){
        box(0,y,27.117,67.64,.166,.294,0xbeb9ae)
      }
      for(let s of both){
        for(let i=0;i<14;i++)box((i-6.5)*4.92,16.58,19.91+s*7.1,.52,9.07,.529,0xebe5d7);
        for(let h of [4.3,20.67,21.84])box(0,h,19.9+s*7.195,68.99,.369,.729,0xaaa49b);
        box(0,21.94,19.9+s*7.645,69.36,.179,.306,stucco);
      }
      for(let j=0;j<6;j++)box((j-2.5)*2.672,6.74,31.42,.626,13.48,1.14,trim);
      box(0,13.6,31.45,17.73,.681,3.731,0xd8d1bf);break
    }
    case 2:{
      const o={roof:0x736c63,ht:4.32,stoneColor:0xc1b7a6,step:3.4,rise:3.03};
      block(0,0,46,14.81,3,o);for(let s of both)block(s*25.22,0,12.52,22.1,3,o);
      for(let f of both){
        box(0,4.39,f*7.47,45,.338,.48,trim);
        for(let s of both)box(s*4.24,4.81,f*7.8,1.17,9.61,1.16,trim);
        box(0,9.71,f*7.8,9.077,1.03,1.13,trim);
        box(0,2.142,f*7.584,3.17,4.284,.415,frame)
      }
      break
    }
    case 3:{
      const o={ht:4.21,piers:true,step:4.122,stoneColor:0xc7bfae};
      block(4,1,31.81,39,5,o);block(-9,16,26.63,9.54,5,o);block(-13,-22,15.78,18,3,o);
      block(-1,-14,17.3,10,3,o);
      box(20.191,4.292,3,9.16,1.041,19.67,trim);
      for(let f of both)box(23.13,1.966,3+f*8.35,.73,3.93,.77,baseStone);
      at(20,0,3,PI/2,()=>{stair(0,4.51,14,.66,4);door(0,.66,-.014,4.63,3.056)});break
    }
    case 4:{
      block(0,0,57,15.62,5,{ht:3.856,stoneColor:0xd3c8b4,glass:true});
      for(let s of both)block(s*26,0,8.15,19.21,5,{ht:3.856,stoneColor:0xc8b8a7});
      for(let x=-16;x<=16;x+=4)box(x,10,-8.18,.529,19.6,1.737,trim);
      for(let y of [4.1,7.92,11.76,15.62])box(0,y,-8.42,43,.815,1.162,0xbbaa93);break
    }
    case 5:{
      const o={ht:4,stoneColor:0xcdbfa9,step:3.937};
      for(let s of both)block(0,s*17.784,32.92,11.521,5,o);
      block(14.49,0,4.017,25.737,4,o);block(-14.12,0,6.1,25.776,5,o);
      for(let k=0;k<7;k++)box(-17.96,10.341,(k-3)*5.382,2.199,20.682,.522,stucco);
      for(let j=1;j<=5;j++)box(-17.89,j*3.973,0,2.49,.67,32.77,baseStone);
      for(let s of both)for(let j=0;j<12;j++)for(let i=0;i<4;i++)box(-17.31,5.57+j*1.173,s*(15.39+i*1.319),.274,1.01,1.137,0x6d736d);
      break
    }
    case 6:{
      const o={ht:3.76,stoneColor:0xcab9a6,glass:true};
      for(let s of both){block(0,9.13*s,29,6.92,5,o);block(s*10.87,0,7.24,11.419,5,o)}
      box(-17.63,7.86,0,6.35,2.69,5.17,baseStone);break
    }
    case 7:{
      block(-3.2,0,37.21,19.87,3,{ht:4.81,stoneColor:0xbdb5a9,step:4.9});
      block(7.264,2.56,17,26.36,15,{ht:3.59,stoneColor:0xdbd7cc,step:4.38,piers:true});
      box(12.69,28.69,13.8,6.616,57.38,6.474,0xd7d1c1,'wall');
      for(let i=0;i<4;i++)box(10.24+1.68*i,33.02,17.11,.65,43.09,.142,0xafa796);
      box(6.98,55.41,1,14.74,2.253,14.69,stucco);break
    }
    case 8:{
      block(0,0,103.52,15.77,5,{ht:3.914,step:3.62,stoneColor:0xd7c7ad});
      box(0,20.897,0,19.5,2.33,14.28,0xc4ad98);
      box(0,21.408,7.17,14.46,1.05,.28,0x534d42);
      block(0,15.317,22.97,15.079,3,{ht:4.219,stoneColor:0xc3b29b});
      break
    }
  }
  const g=finish();g.position.set(contextBlocks[j][1],0,contextBlocks[j][2]);return g
}
function planeTree(x,z,h=17,r=7.32,main=true){
  // Mature pollarded London planes: pale mottled bark, knuckles, low horizontal forks, high canopy.
  const s=Math.sign(x),bark=0xbfbba3,c=pick([0xe4a438,0xd68d41,0xf1b740,0xe5a748,0xd1823a,0xb8a447,0xe9ab51]);
  const base=V(x,.13,z),fork=V(x+rand()*.38-.19,3.04+rand()*.66,z+rand()*.51-.24);
  const p=base.clone().lerp(fork,.37);
  between(base,p,.557,bark,.418,9,'bark');between(p,fork,.418,bark,.59,9,'bark');orb(fork.x,fork.y,fork.z,.618,.467,.601,bark,'bark',8);
  for(let k=0;k<5;k++){
    const a=k*2.402+z*.132,d=(k===0?.2:.52+rand()*.32)*r,tx=Math.cos(a)*d,tz=Math.sin(a)*d;
    const knee=fork.clone().add(V(tx*.43,.23+rand()*.79,tz*.36));
    const pivot=knee.clone().add(V(tx*.169+rand()*.38-.19,1.09+rand()*.75,tz*.28));
    const end=V(x+tx,h*(.69+.171*rand()),z+tz);
    const elbow=pivot.clone().lerp(end,.58);elbow.x+=rand()*.968-.48;elbow.z+=rand()*.984-.49;
    for(let [a,b,r,t] of [[fork,knee,.316,.251],[knee,pivot,.247,.183],[pivot,elbow,.183,.117],[elbow,end,.117,.027]])between(a,b,r,bark,t,7,'bark');
    orb(knee.x,knee.y,knee.z,.309,.299,.326,bark,'bark',7);
    for(let j=0;j<(main?3:1);j++){
      const tip=end.clone().add(V((rand()-.5)*r*.79,rand()*3.34-.56,(rand()-.5)*r*.803));
      const start=elbow.clone().lerp(pivot,j?.12:.44);
      if(main&&Math.abs(tip.x)<3.93)tip.x=s*(2.99+Math.abs(tip.x)*.45);
      if(main&&Math.abs(tip.z-142)<11&&Math.abs(tip.x)<6.3)tip.x=s*(5.76+Math.abs(tip.x)*.17);
      if(!main){
        const state=seed;
        for(let twig=0;twig<4;twig++){
          const a=twig*2.4+z;
          const q=tip.clone().add(V(Math.cos(a)*1.99,rand()*2.32-1,Math.sin(a)*2.07));
          between(start.clone().lerp(tip,.61),q,.067,bark,.015,5,'bark');
          spray(q.x,q.y,q.z,1.67,1.48,1.67,c,10,'planeLeaves');
        }
        seed=state;
      }
      between(start,tip,.102,bark,.018,5,'bark');
      const L=main?r*.43:r*.54;
      spray(tip.x,tip.y,tip.z,L,L*.867,L,new T.Color(c).lerp(new T.Color(pick([0xcd7036,0xe0bb47,0xa87939,0xefad44])),rand()*.45),main?15:8,'planeLeaves')
    }
  }
  if(main){
    for(let i=0;i<5;i++){
      const a=i*TAU/5;
      between(V(x,.471,z),V(x+.852*Math.cos(a),.183,z+.852*Math.sin(a)),.223,bark,.071,6,'bark')
    }
    box(x,.156,z,2.275,.141,2.275,0xb8b3a6);
    box(x,.241,z,2.07,.05,2.07,0x8b835f,'grass');
  }
}
function avenue(){
  start();pad(11,62,268,420,12,1.46);
  // Landscape beds, circulation and pool are in the same frame as the surveyed plans.
  box(11,.029,62,260,.062,411,0xb5b09f,'paver');
  function lawn(x,z,w,d){box(x,.072,z,w,.129,d,0x97a273,'grass')}
  for(let [x,z,w,d] of [[-63,40,97,33],[63,39,94,35],[-62,6,24,43],[62,5,22,42],[-29,2,15,41],[29,2,15,41],[-51,181,71,78],[54,176,79,83],[-65,-87,14,85],[68,-55,16,102],[-87,-50,31,146],[101,-49,46,132],[-99,165,12,156],[107,2,68,13]])lawn(x,z,w,d);
  for(let s of both){
    box(s*61.8,.052,66,122,.091,9.28,0x96968a,'flat');
    box(s*9.197,.061,169.4,6.67,.148,172.91,0xcfc7b6,'paver');
    box(s*5.888,.144,169.4,.36,.237,172.91,trim);
    box(s*5.515,.103,169.4,.097,.021,172.91,0xd8bb66);
    for(let j=0;j<17;j++){
      const z=89.9+j*9.75;
      planeTree(s*7.444,z,15.8+rand()*2.93,7.83+rand()*.693);
      if(j%3===1){
        const x=s*6.466;
        cyl(x,3.137,z+3.118,.083,6.274,0x6f736c,9,.05);
        between(V(x,6.21,z+3.118),V(x-s*1.229,6.581,z+3.118),.053,0x73776e);
        orb(x-s*1.262,6.577,z+3.118,.496,.119,.211,0xc8c4a8);
      }
    }
    for(let i=0;i<(s<0?9:10);i++){
      const x=s*(20.2+i*11.53);
      for(let z of [57.634,75.02]){
        const nearEntry=s>0&&z<60&&i===7;
        planeTree(nearEntry?106.95:x,z,12+rand()*3,nearEntry?4.57:5.3,false)
      }
    }
    for(let j=0;j<6;j++){
      const pos=[17,28.4,38,42.64,64.9,76.3][j];
      planeTree(s*pos,130.6,13.92,j===3||j===4?4.617:5.423,false);
    }
    for(let z of [142,152,164,188,198,210])planeTree(s*15.125,z,13.127,4.75,false);
    for(let j=0;j<4;j++)tree(s*(19.168+j*9.71),23.211,12.61,5.34,true);
    for(let i=0;i<15;i++){
      let x=s*(72+rand()*30),z=-118+i*9.61;
      tree(x,z,8+rand()*7,4.99,true)
    }
    for(let i=0;i<8;i++)tree(s*89.31,138+i*11.274,11.18,4.99,true);
    for(let i=0;i<7;i++)tree(s*(20+i*12.8),220.71,10.51,3.93,true);
    for(let i=0;i<4;i++)tree(s*(18+i*8.81),251.51,9.15,3.96,true);
    if(s<0)box(-23.527,.149,176,2.36,.05,81,0xd4cbb9);
    for(let j=0;j<8;j++)tree(s*(18.2+j*10.5),-63.027,10.234,4.561,true);
    for(let j=0;j<5;j++)tree(s*10.774,117.7+j*20.04,9.146,3.929,true)
  }
  box(0,.066,169.34,11.616,.081,172.76,0x777979,'asphalt');
  for(let j=0;j<22;j++){
    const a=j*TAU/22;
    between(V(Math.sin(a)*1.51,2.59,66+Math.cos(a)*1.51),V(Math.sin(a)*3.86,3.356,66+Math.cos(a)*3.86),.062,0x7e793f,.05,6)
  }
  for(let s of both)for(let j=0;j<4;j++)tree(s*(51.69+j*4.72),-12+j*5.021,10.46,4.15,true);
  for(let j=0;j<6;j++)tree(-82.763+j*11.91,140.821,11.048,3.93,true);
  for(let f of both)for(let j=0;j<7;j++)tree(101+f*26.7,-102.8+j*16.424,11.089,4.43,true);
  for(let i=0;i<27;i++)box(0,.111,91.12+i*6.02,.146,.013,3.46,0xf3ede2);
  box(53.16,.172,176,80,.056,3.94,0xe1d7c4);box(53.8,.171,174.2,3.779,.051,97,0xe4dbc8);
  cyl(53.8,.235,176,6.58,.165,0xb0ae93,24);cyl(53.8,.374,176,4.519,.151,0x8b9854,24);
  for(let j=0;j<22;j++)tree(-105.48,30.6+9.926*j,11.313,4.067,true);
  for(let j=0;j<12;j++)tree(-57+j*10.015,-137,12.62,4.014,true);
  for(let s of both)for(let i=0;i<3;i++)planeTree(s*(13.76+i*1.276),35.43+i*9.594,15.823,5.263,false);
  for(let s of both)for(let a of [.53,.99,1.97,2.48])planeTree(s*Math.sin(a)*23,66+Math.cos(a)*23,14.489,5.391,false);
  // The library planting bed belongs to the campus, not just its isolated exhibit.
  at(-51,0,105,0,()=>{
    cyl(0,.194,21,5.517,.324,baseStone,48);
    cyl(0,.377,21,5.318,.13,0x798857,48,5.318,'grass');
    for(let f of both){
      palm(f*4.473,20.495,10.683);
      for(let j=0;j<6;j++)shrub(f*(8.712+1.378*j),9.615,1.16,1.334);
      for(let j=0;j<3;j++)shrub(f*(19.18+j*3.753),16.687,1.281,1.1);
    }
    cyl(0,.75,21,.344,.776,baseStone);cyl(0,1.279,21,.298,.432,edge,16,.804);shrub(0,21,.81,1.62);
  });
  for(let s of both){
    for(let i=0;i<5;i++)shrub(s*(10.9+1.18*i),26.164,1.166,1.15);
    for(let i=0;i<7;i++)shrub(s*(18.88+2.237*i),8.872,1.231,.899);
    for(let j=0;j<9;j++)shrub(s*(9.37+j*.811),258.036,.874,.856);
    tree(s*13.19,258.5,13.128,5.729);
    tree(s*18.641,253,13.41,5.209);
    tree(s*10.71,249.609,14.26,4.826);
    for(let i=0;i<8;i++)shrub(54+s*(7.745+i*1.9),114.4,1.185,1.108)
  }
  // Garden edging along the teaching courtyards and the tower entrance.
  const oldSeed=seed;
  for(let s of both){
    for(let i=0;i<9;i++){
      shrub(98+s*(8.826+i*2.531),51.373+(i%2)*.673,1.836,2.226+rand()*.905);
      shrub(s*(18.48+i*2.217),-73.414,1.302,1.09+rand()*.31)
    }
    for(let i=0;i<4;i++){
      shrub(98+s*(7.972+i*.937),53.184,1.457,1.694);
      shrub(54+s*(8.122+i*4.139),116.45,1.13,.931)
    }
    for(let i=0;i<15;i++){
      const z=95.13+i*10.226;
      for(let k=0;k<5;k++)shrub(s*(11.734+rand()*.875),z+k*1.122,.78,.465+rand()*.362)
    }
    for(let i=0;i<7;i++)tree(s*(78.372+i*7.64),-125+rand()*5,12+rand()*5,5.629,true)
  }
  for(let i=0;i<22;i++){
    const x=-100+i*9.44;
    tree(x,-139.85+rand()*3.243,15.9+rand()*5.32,6.374,true)
  }
  for(let s of both){
    for(let i=0;i<5;i++)tree(s*(12.28+i*4.987),-103.87,8.3+rand()*4.873,3.48,true);
    for(let i=0;i<4;i++)shrub(s*(39.372+i*3.193),-98.44,2.167,1.891)
  }
  seed=oldSeed;
  // Octagonal pool with central bronze bowl on four supports.
  cyl(0,.191,66,19.98,.282,0xbfb6a6,8,19.98,'solid',PI/8);
  cyl(0,.45,66,15.48,.541,0x817d71,8,15.48,'solid',PI/8);
  cyl(0,.755,66,15.697,.176,0xe2dac9,8,15.697,'solid',PI/8);
  cyl(0,.85,66,14.357,.11,0x397878,8,14.357,'water',PI/8);
  for(let j=0;j<4;j++){
    let a=(j+.5)*PI/2,x=Math.cos(a)*1.498,z=66+Math.sin(a)*1.498;
    cyl(x,1.742,z,.334,1.724,0x956b35,16);for(let h of [1,1.17,2.41])cyl(x,h,z,.408,.1,brass,14)
  }
  for(let i=0;i<4;i++){
    const a=(i+.5)*PI/2,x=Math.cos(a)*1.498,z=66+Math.sin(a)*1.498;
    for(let j=0;j<14;j++)cyl(x+.329*Math.cos(TAU*j/14),1.781,z+.329*Math.sin(TAU*j/14),.03,1.175,0xb98b42,7,.029,'metal');
    for(let h of [1.058,1.238,2.357,2.469])cyl(x,h,z,.398,.046,0x6d512a,26)
  }
  for(let j=0;j<30;j++)at(0,0,66,j*TAU/30,()=>{
    let q=V(0,2.449,1.652);
    for(let k=1;k<=8;k++){
      const f=k/8,pt=V(0,2.449+.914*f-.122*Math.sin(f*PI),1.652+f*2.277);
      between(q,pt,.036+.018*Math.sin(PI*f),0x768157,.046,7);q=pt
    }
    for(let side of both)for(let i=0;i<8;i++){
      const edge=t=>V(side*.252*Math.sin(PI*t),2.439+.926*t-.127*Math.sin(t*PI),1.693+2.231*t);
      between(edge(i/8),edge((i+1)/8),.025,0x5d7347,.026,6)
    }
  });
  cyl(0,2.669,66,1.6,.4,0x3c5946,48,2.617);
  cyl(0,3.092,66,2.614,.47,0x395b4d,36,3.945);cyl(0,3.414,66,3.991,.229,0xb77a35,36);
  cyl(0,3.541,66,3.82,.059,0x4d877e,64);
  for(let y of [3.321,3.485,3.523])cyl(0,y,66,4.021,.033,0xc48d3b,72,4.021,'metal');
  for(let j=0;j<12;j++){
    let a=j*PI/6,x=Math.cos(a)*8.72,z=66+Math.sin(a)*8.72;
    cyl(x,1.119,z,.059,.44,patina,7);
    for(let k=0;k<9;k++){
      const dir=k*TAU/9;
      const pt=t=>V(x+Math.cos(dir)*t*.93,1.321+.33*t-.743*t*t,z+Math.sin(dir)*t*.93);
      for(let m=0;m<7;m++)between(pt(m/7),pt((m+1)/7),.013,0xb0d9ce,.013,4);
      for(let m=0;m<4;m++){let end=pt(.99);orb(end.x+rand()*.132-.066,.924+rand()*.059,end.z+rand()*.17-.085,.033,.032,.031,0xd8e6df,'solid',5)}
    }
  }
  return finish()
}
function leafLitter(){
  start();const g=new T.BufferGeometry(),p=[];
  const outline=[[0,-1],[.23,-.51],[.61,-.68],[.46,-.19],[.99,-.18],[.67,.16],[.75,.45],[.26,.39],[0,.83],[-.13,.42],[-.69,.51],[-.56,.21],[-1,-.14],[-.51,-.21],[-.59,-.64],[-.22,-.49]];
  for(let j=0;j<outline.length;j++){
    let a=outline[j],b=outline[(j+1)%outline.length];p.push(0,.109,0,a[0],0,a[1],b[0],0,b[1])
  }
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();
  for(let i=0;i<3683;i++){
    const side=rand()>.5?-1:1,x=side*(rand()<.68?5.493-rand()**2*2.16:rand()*5.6),z=84+rand()*166;
    const scale=.065+rand()*.117;
    geo(g,x,.119+rand()*.009,z,scale,scale,scale,pick([0xc7782e,0xe4ad49,0xb87933,0xe3c06a,0xaa632e]),'leaf',new T.Quaternion().setFromAxisAngle(V(0,1,0),rand()*TAU))
  }
  return finish()
}
