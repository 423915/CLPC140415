// Exhibition bases are cropped landscapes; campus mode restores the relative site layout.
function leafTex(){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
  const ctx=canvas.getContext('2d');
  for(let i=0;i<59;i++){
    let a=rand()*TAU,r=Math.sqrt(rand())*93,x=128+r*Math.sin(a),y=128+r*Math.cos(a),n=19+rand()*15;
    for(let j=0;j<n;j++){
      let b=rand()*TAU,t=rand()*28;
      const l=4+rand()*5,v=Math.floor(145+rand()*110);
      ctx.fillStyle='rgb('+v+','+v+','+v+')';
      const a0=b+rand()-.5;
      const px=x+t*Math.sin(b),py=y+t*Math.cos(b);
      ctx.beginPath();
      for(let m=0;m<10;m++){
        const u=a0+m*PI/5,len=l*(m%2?.45:1.);
        ctx.lineTo(px+Math.cos(u)*len,py+Math.sin(u)*len*.884)
      }
      ctx.fill();
    }
  }
  const tx=new T.CanvasTexture(canvas);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=3;return tx;
}
// Curved foliage clusters retain volume even when seen edge-on.
const plane=(()=>{
  const g=new T.PlaneGeometry(1,1,2,2),a=g.attributes.position;
  for(let i=0;i<a.count;i++){
    const x=a.getX(i),y=a.getY(i);
    a.setZ(i,.144-.57*(x*x+y*y)+.031*Math.sin(i*4.34))
  }
  g.computeVertexNormals();return g
})();
function spray(x,y,z,sx,sy,sz,c,n,k='canopy'){
  const leaf=new T.Color(c);
  for(let j=0;j<n;j++){
    const a=rand()*TAU,v=rand()*2-1,r=Math.sqrt(1-v*v),d=.41+rand()*.49,
      u=r*Math.sin(a),w=r*Math.cos(a);
    const norm=V(u*.83,.52+v*.72,w*.83).normalize();
    let q=new T.Quaternion().setFromUnitVectors(V(0,0,1),norm);
    q.multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),rand()*6));
    const s=(sx+sz)*(.265+rand()*.208);
    const col=leaf.clone().multiplyScalar((.77+rand()*.51)*(.86+v*.28));
    geo(plane,x+u*d*sx,y+v*d*sy,z+w*d*sz,s,s*(.85+rand()*.38),1,col,k,q);
  }
}
function tree(x,z,h,r=h*.33,small=false){
  const woodC=pick([0x867660,0x73644f,0x8e7b60]),c=pick([0x879658,0x788957,0x839953,0x748856,0x93a357,0x6d8857]),
    A=V(x,.044,z),B=V(x+h*(rand()-.5)*.044,h*.315,z+h*(rand()-.5)*.066),Y=h*.754;
  between(A,B,h*.023,woodC,h*.015,8);between(A,B.clone().multiplyScalar(.38).addScaledVector(A,.62),h*.024,0xe7dfcf,h*.02,8);
  for(let i=0;i<(small?4:7);i++){
    const a=i*2.393+rand()*.74,d=(i===0?.05:.38+rand()*.297)*r,top=i===0?Y+h*.096:Y+(rand()-.55)*h*.172;
    const end=V(x+Math.cos(a)*d,top,z+Math.sin(a)*d);
    const mid=B.clone().lerp(end,.47);mid.x+=Math.cos(a)*h*.045;mid.z+=Math.sin(a)*h*.054;
    between(B,mid,h*.0114,woodC,h*.0068);between(mid,end,h*.0076,woodC,h*.0027);
    if(!small)for(let j=0;j<3;j++){
      let tmp=mid.clone().lerp(end,.39+rand()*.6);
      tmp.x+=r*.28*Math.sin(j*2.11+a);tmp.z+=r*.28*Math.cos(j*2.11+a);
      between(mid,tmp,h*.0043,woodC,h*.0016,5);
    }
    let R=r*(.39+rand()*.267);
    spray(end.x,end.y,end.z,R,R*(.83+rand()*.43),R,c,small?12:29)
  }
}
function shrub(x,z,r=.91,h=r*.88){
  let c=pick([0x6e823f,0x6d804b,0x77944f,0x536d41,0x78854a]);
  orb(x,h*.65,z,r*.85,h*.733,r*.85,new T.Color(c).multiplyScalar(.65),'grass',9);
  spray(x,h*.626,z,r,h*.866,r,c,15)
}
function bed(x,z,w,d,y=0){
  box(x,y+.064,z,w,.138,d,0xe3dbc7);box(x,y+.152,z,w-.29,.091,d-.29,0x9ca86e,'grass')
}
function palm(x,z,h){
  const end=V(x+.143,h,z);
  between(V(x,0,z),end,.216,0x79624c,.176,9);
  for(let j=0;j<30;j++){
    const a=j*2.394,l=1.09+rand()*.83,u=Math.sin(a),v=Math.cos(a),t=rand()*1.86-.67;
    const tip=V(end.x+u*l,h+t,z+v*l),m=end.clone().lerp(tip,.61);m.y+=.66;
    const b=V(-v*.338,0,u*.338);
    const co=pick([0x486745,0x637837,0x718b4d,0x4a6538]);
    between(end,m,.031,0x62713e,.014,5);
    for(let j=-4;j<=4;j++){
      const root=end.clone().lerp(m,.49);
      const fan=tip.clone().addScaledVector(b,j*.278);
      fan.y-=Math.abs(j)*.036;
      face([root,m.clone().addScaledVector(b,(j-.45)*.202),fan,m.clone().addScaledVector(b,(j+.45)*.202)],co,'leaf')
    }
  }
}
function slab(pts,height=.72){
  const shape=new T.Shape(pts.map(v=>new T.Vector2(v[0],-v[1])));
  const q=new T.Quaternion().setFromAxisAngle(V(1,0,0),-PI/2);
  const g=new T.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false});
  geo(g,0,-height-.018,0,1,1,1,0xb2a38c,'solid',q);
  geo(new T.ShapeGeometry(shape),0,0,0,1,1,1,0xddd7c9,'paver',q);
  for(let i=0;i<pts.length;i++){
    const [x,z]=pts[i],[X,Z]=pts[(i+1)%pts.length];
    between(V(x,-.086,z),V(X,-.086,Z),.088,0xe0d6c1,.088,6);
  }
}
function pad(x,z,w,d,b=2,h=.69){
  const l=x-w*.5,r=x+w*.5,f=z+d*.5,k=z-d*.5;
  slab([[l+b,k],[r-b,k],[r,k+b],[r,f-b],[r-b,f],[l+b,f],[l,f-b],[l,k+b]],h)
}
function garden(id){
  start();
  if(id===0){
    slab([[-50,-21],[-23,-21],[-19,-28],[19,-28],[23,-21],[50,-21],[53,-18],[53,18],[49,22],[34,22],[23,32],[17,35],[-17,35],[-23,32],[-34,22],[-49,22],[-53,18],[-53,-18]]);
    for(let s of both){
      bed(27.19*s,13.49,17.69,11.55);bed(27.69*s,-12.34,16.97,11.4);
      bed(s*14.123,29.21,9.49,6.14);
      for(let j=0;j<10;j++){
        shrub(s*(19.97+j*1.596),8.531,.92+rand()*.364);
        shrub(s*(19.81+j*1.599),18.15,.71+rand()*.285);
      }
      for(let j=0;j<5;j++)shrub(s*(10.96+j*1.495),27.44,1.064+rand()*.46);
      for(let j=0;j<3;j++)shrub(s*(40+j*3.481),18.45,1.096,.875);
      tree(s*22.92,14.45,s>0?11.9:13.5,4.19);
      tree(s*33.4,13.16,9.91,3.235);
      tree(s*31.42,-14.072,14.66,4.86);
      tree(s*19.782,-11.537,12.64,3.77);
      tree(s*48.82,19.06,9.285,3.46);
      tree(s*51.134,-14.61,10.865,3.31);
      tree(s*17.39,29.5,s>0?8.58:9.56,2.82);
    }
  }
  if(id===1){
    pad(0,2,65,52,4);
    for(let s of both){
      bed(s*13.09,13.61,10.644,9.531);
      for(let j=0;j<5;j++)shrub(s*(9+j*1.72),9.971,1.48,1.91);
      for(let j=0;j<5;j++)shrub(s*(18.24+j*2.302),15.813,1.46,1.07);

      tree(s*27.073,19.565,11.136,3.993);
      tree(s*30.211,-12.572,11.295,3.61);
      tree(s*13.81,-10.614,10.2,3.212);
      shrub(s*6.54,12.714,.839,1.175)
    }
    cyl(0,.13,21.04,5.756,.26,trim,48);cyl(0,.284,21.04,5.57,.098,0x97a16a,48,5.57,'grass');
    for(let s of both)palm(s*4.68,20.308,11.4);
    cyl(0,.631,21.17,.319,.669,baseStone);cyl(0,1.1,21.17,.408,.44,edge,16,.834);shrub(0,21.17,.918,.934);
  }
  if(id===2){
    pad(0,2,74,44,3.2);
    for(let s of both){
      bed(s*19.598,17.835,29.52,9.974);
      for(let j=0;j<5;j++)tree(s*(7.63+j*6.076),15.31+rand()*1.7,9.15+rand()*3.75,2.81+rand()*1.01);
      tree(s*33.756,-13.489,12.71,3.61);
      for(let j=0;j<5;j++)shrub(s*(10.141+j*2.49),8.79,1.47,.985);
      for(let j=0;j<2;j++)shrub(s*(6.507+j*1.33),10.441,.94,1.27)
    }
  }
  if(id===3){
    pad(0,0,36,20,1.9,.429);
    for(let s of both){
      bed(s*12.702,2.355,7.411,3.724);bed(s*12.113,-5.542,8.361,7);
      for(let j=0;j<7;j++)shrub(s*(9.72+j*1.004),2.06,.803,.789);
      tree(s*12.113,-5.74,s<0?7.86:12.46,3.32);
      tree(s*15.221,2.77,s<0?6.41:10.43,3.18);
      tree(s*7.363,-7.514,s<0?7.62:10.47,3.25);
      for(let j=0;j<2;j++){cyl(s*(3.35+j*4.674),.449,3.976,.105,.896,0x423e33,10,.075);orb(s*(3.35+j*4.674),.9,3.976,.113,.099,.113,brass)}
    }
  }
  return finish()
}
