import {tex,seed,sin,cos,PI,TAU} from './base.js'
import {painter} from './engraving.js'

// A cartoon in lead and coloured glass. Each figure carries a tool from the first scene.
export function glassWindows(altarpiece=false){
 const {g,c,circle,line,rect,path}=altarpiece?painter(2240,1600):painter(3072,3072)
 let r=seed(25723)
 const lead='#100e21',ink='#352136'
 const blue=['#193782','#284395','#1838a4','#1351b3','#2252ac','#154a9d','#1a2379','#16306d','#3168b8']
 const deep=['#072751','#0e1750','#101c49','#1e2e76','#19274d','#243475','#312950']
 const sky=['#337aca','#579de4','#7cc5da','#389ac7','#2b69b9','#8694d6','#437dbc']
 const ruby=['#8a0929','#a91529','#db3341','#9b0a22','#f34538','#ab133a','#d92028']
 const gold=['#fcbd49','#ffdc6d','#d58324','#c22110','#e79622','#f5c554','#e88917','#ffe69a']
 const lily=['#cbded4','#a3cce5','#fff4d5','#fff0b8','#daede4','#98c4cb','#fdf3dc']
 const green=['#159788','#25a896','#197a78','#2ecdad','#1b6a6d','#86bd67','#6dba91']
 const flame=['#eaa476','#dd7558','#ffc889','#ffe0a2','#ffc198']
 const pick=a=>a[Math.floor(r()*a.length)]
 const disk=(x,y,r,col,w=4)=>circle(x,y,r,w,lead,col)
 const join=(points,col,w=4)=>path(points,w,lead,col,true)
 const edge=(pts,w=3,col=lead)=>path(pts,w,col)
 const paint=(d,col,w=4,pig=lead)=>{
  const a=new Path2D(d)
  if(col){g.fillStyle=col;g.fill(a)}
  if(w){g.strokeStyle=pig;g.lineWidth=w;g.stroke(a)}
 }
 function at(x,y,angle,s,draw){
  g.save();g.translate(x,y);g.rotate(angle);g.scale(s,s);draw();g.restore()
 }
 function mirrored(draw){
  for(const a of [-1,1]){g.save();g.scale(a,1);draw(a);g.restore()}
 }
 function star(x,y,r,n=8,col=pick(lily)){
  const p=[]
  for(let k=0;k<2*n;k++){
   const a=k*PI/n,R=r*(k%2?.387:1)
   p.push([x+sin(a)*R,y+cos(a)*R])
  }
  join(p,col,2.4);disk(x,y,r*.18,pick(gold),1.81)
 }
 function halo(x,y,r,n,a,b){
  const p=(t,R)=>[x+sin(t)*R,y+cos(t)*R]
  for(let k=0;k<n;k++){
   const l=k*TAU/n,h=(k+1)*TAU/n
   join([p(l,r*.71),p(l,r),p(h,r),p(h,r*.71)],pick(k%2?a:b),2.7)
   disk(...p((l+h)*.5,r*.86),r*.039,pick(lily),1.45)
  }
 }
 function leaf(x,y,theta,scale,pal){
  at(x,y,theta,scale,()=>{
   paint('M0 0 Q-29 -20 -3 -55 Q31 -23 0 0 Z',pick(pal),3)
   paint('M0 0 Q-8 -17 -3 -42',null,2)
  })
 }
 function flower(x,y,scale,pal,pal2,n=8){
  at(x,y,0,scale,()=>{
   disk(0,0,106,pick(gold))
   disk(0,0,95,pick(deep))
   for(let i=0;i<n;i++){
    g.rotate(TAU/n)
    paint('M0 -14 C-22 -34 -36 -69 0 -94 C36 -69 22 -34 0 -14Z',pick(pal),3.5)
    paint('M0 -23 Q-18 -55 0 -72 Q18 -55 0 -23Z',pick(pal2),2.8)
    disk(0,-57,6,pick(lily),2)
   }
   disk(0,0,23,pick(gold));star(0,0,21,6,pick(lily))
  })
 }
 function frieze(n,pal){
  for(let i=0;i<n;i++)at(0,i*60,0,1,()=>{
   rect(-30,0,60,60,4,lead,pick(deep))
   join([[0,0],[-30,30],[0,60],[30,30]],pick(pal),2.97)
   if(i%2)star(0,30,21,6,pick(lily))
   else{
    for(let k=0;k<4;k++){g.rotate(0);disk(10*cos(k*PI/2),30+10*sin(k*PI/2),7,pick(gold),1.58)}
    disk(0,30,6,pick(lily),2)
   }
  })
 }
 function canopy(color){
  mirrored(()=>{
   for(let k=0;k<13;k++){
    const y=54*k-215
    rect(122,y,22,54,3,lead,pick(k%3?lily:gold))
    if(k%2===0)join([[123,y+24],[133,y+5],[144,y+24],[133,y+44]],pick(color),2)
   }
   paint('M120 -131 Q105 -205 0 -308 L0 -328 Q125 -236 143 -131Z',pick(lily))
   paint('M130 -187 Q67 -280 0 -307 L0 -284 Q113 -195 112 -155Z',pick(gold),3)
   for(let j=0;j<4;j++)leaf(28+j*28,-289+j*27,1.21,.54,color)
   rect(108,-147,46,23,4,lead,pick(gold))
   rect(108,421,46,33,4,lead,pick(lily))
  })
  flower(0,-200,.43,color,gold,6)
 }
 function person(x,y,scale,role,theme,guild=-1){
  const warm=theme%2===1
  const robe=[warm?ruby:sky,warm?blue:ruby,warm?green:blue][role]
  const cloak=[green,warm?ruby:sky,lily][role]
  const hair=[gold,[...deep,'#893220','#662328'],['#5b2a1e','#60321f','#643132','#905038']][role]
  at(x,y,0,scale,()=>{
   canopy(warm?blue:ruby)
   disk(0,0,113,pick(gold),6)
   halo(0,0,106,24,gold,lily)
   disk(0,0,80,'#f3a521')
   for(let i=0;i<36;i++)line(cos(i*TAU/36)*58,sin(i*TAU/36)*58,cos(i*TAU/36)*80,sin(i*TAU/36)*80,2.4,ink)
   paint('M-13 33 L-72 77 L-63 138 L-95 405 L-18 432 L96 411 L58 165 L79 87 L13 41Z',pick(robe),5)
   for(let i=-2;i<=2;i++){
    const ax=32*i
    join([[ax*.48,151],[ax-19,412],[ax+3,426],[ax+14,412]],pick(robe),3.6)
   }
   mirrored(()=>{
    paint('M15 64 Q53 50 76 73 Q104 79 112 186 L84 223 Q86 341 112 388 L91 408 C47 281 44 183 15 64Z',pick(cloak),5)
    paint('M29 64 C39 91 59 294 96 389 L78 396 Q37 287 13 69 Z',pick(gold),3)
    paint('M-7 425 Q38 382 71 422 L58 443 L6 439Z',pick(lily),4)
    paint('M96 101 Q92 119 91 185 L104 170',null,3)
    for(let i=0;i<4;i++)star(63+i*10,275+i*32,7,4,pick(lily))
   })
   paint('M-20 20 L-25 57 L0 93 L31 56 L19 8 Z',flame[0],3.5)
   g.save()
   if(guild>=0){
    g.translate(0,34)
    g.rotate([.187,-.129,.152,0,-.246,.127,-.19][guild])
    g.translate(0,-34)
   }
   paint('M-55 -28 Q-32 -93 14 -63 Q71 -61 50 83 Q27 51 0 31 Q-61 78 -55 -28Z',pick(hair))
   paint('M-35 -23 Q-17 -58 32 -31 Q42 -7 23 29 Q11 46 0 45 Q-17 42 -31 15Z',flame[3],4)
   mirrored(()=>{
    for(let i=0;i<5;i++)disk(38+8*sin(i*.85),-29+i*18,12,pick(hair),3)
    paint('M6 -8 Q20 -17 28 -10 M10 -5 Q16 1 23 -5',null,2.45)
    paint('M-1 -39 Q4 -65 37 -36 Q35 -26 31 -19 Q18 -31 -1 -39Z',pick(hair),3)
   })
   edge([[1,-8],[-3,11],[4,12]],2)
   edge([[-8,22],[1,20],[9,21]],2.6,'#ad4a31')
   if(role===1)paint('M-47 -39 L-53 -90 L-21 -59 L0 -100 L21 -59 L53 -90 L45 -39 Q0 -62 -47 -39Z','#ffdf78')
   if(guild===0||guild===5)paint('M-29 13 Q-11 36 1 28 Q18 35 29 14 Q31 60 0 72 Q-33 53 -29 13Z',guild===0?'#f5d7ab':'#692919',3)
   g.restore()
   g.save()
   if(guild>=0){
    g.translate(0,165)
    g.rotate([-.16,.18,-.14,0,.12,-.23,.08][guild])
    g.translate(0,-165)
   }
   mirrored(()=>{
    paint('M84 130 C127 185 124 261 33 206 L22 163 L39 116 L74 178Z',pick(cloak),5)
    paint('M15 169 L39 147 L75 179 L51 195Z',pick(gold))
   })
   if(guild===1){
    flower(0,165,.579,ruby,lily,12)
   }else if(guild===2){
    // The drafting pencil, with its brass crimp and a freshly cut point.
    at(0,163,.871,1,()=>{
     rect(-11,-78,22,171,4,lead,'#267960')
     line(-4,-76,-4,90,3,'#94c78b')
     rect(-11,61,22,19,3,lead,'#ffd161')
     rect(-11,80,22,14,3,lead,'#c93228')
     join([[-11,-78],[0,-113],[11,-78]],'#ffd791')
     line(0,-115,0,-102,5,lead)
    })
   }else if(guild===5){
    at(-8,161,-.589,1,()=>{
     rect(-7,-61,14,151,4,lead,pick(gold))
     join([[-51,-71],[-42,-36],[43,-36],[51,-71]],pick(lily))
    })
    at(1,161,.671,1,()=>{
     join([[-11,-91],[10,-91],[8,53],[0,94],[-7,53]],'#99afd0')
     rect(-12,-65,23,67,4,lead,'#eeaa31')
    })
   }else if(guild===6){
    rect(-55,134,110,64,3.8,lead,pick(lily))
    for(let i of [-1,1]){
     rect(43*i-11,99,22,101,3,lead,pick(gold))
     join([[43*i-14,100],[43*i,58],[43*i+14,100]],pick(blue))
     join([[43*i-6,125],[43*i,106],[43*i+6,125]],pick(deep))
    }
    join([[-35,134],[0,108],[35,134]],pick(gold))
    flower(0,149,.162,ruby,gold,8)
    paint('M-12 197 L-12 179 Q-10 172 0 168 Q10 172 12 179 L12 197 Z',pick(deep),2.6)
   }else if(role===0){
    mirrored(()=>{
     paint('M0 138 L59 112 L58 185 L0 207Z',pick(lily))
     for(let j=0;j<5;j++)line(9,145+j*10,48,130+j*10,2.7,ink)
    })
    line(0,136,0,210,5,lead)
   }else if(role===1){
    join([[-48,162],[0,113],[48,162],[2,218]],pick(blue))
    star(0,164,42,8,'#ffeea4')
    line(0,208,0,304,4,lead)
    join([[0,275],[14,307],[0,335],[-14,307]],'#ffda58')
   }else{
    mirrored(()=>join([[0,111],[19,136],[69,292],[45,243]],pick(gold)))
    disk(0,113,22,pick(gold));disk(0,113,9,pick(deep))
   }
   mirrored(()=>{
    paint('M53 173 L40 149 Q14 151 22 164 L35 163 L19 179 Q37 206 53 173Z',flame[2],3.7)
    edge([[24,182],[35,174]],2.1)
   })
   g.restore()
   rect(-133,444,266,23,4,lead,pick(gold))
   for(let i=-5;i<=5;i++)disk(i*22,455,6,pick(blue),2)
  })
 }
 function panel(id){
  g.beginPath();g.rect(0,0,1024,1536);g.clip()
  const sw=id===1||id===4?ruby:id===2?green:id===5?gold:blue
  rect(0,0,1024,1536,0,lead,pick(deep))
  for(let y=0;y<1610;y+=64)for(let x=-64;x<1100;x+=64){
   const u=x+(y%128?32:0)
   join([[u,y-32],[u+32,y],[u,y+32],[u-32,y]],pick(r()<.18?sky:id===3?ruby:blue),3.8)
   if(r()<.14)star(u,y,15,5,pick(gold))
  }
  for(const x of [48,976])at(x,0,0,1,()=>frieze(26,sw))
  at(1024,1483,PI/2,1,()=>frieze(17,sw))
  if(id<2){
   for(let j=0;j<3;j++){
    const x=202+310*j
    person(x,927,.97,j,id)
    flower(x,1420,.37,sw,lily,6)
   }
   for(const k of [-1,1])at(512,0,0,1,()=>{
    g.scale(k,1)
    for(let j=0;j<12;j++){
     const x=(1-(j/12)**2)*404,y=753-j*55
     leaf(x,y,-.62,.77,green);leaf(x,y,.38,.69,gold)
     disk(x,y,9,pick(ruby),2)
    }
    flower(273,516,.631,green,ruby,6)
    flower(136,266,.532,ruby,lily,6)
   })
   flower(512,130,.828,sw,lily,8)
   flower(512,447,1.728,id?sky:ruby,gold,10)
   halo(512,447,216,36,gold,sw)
  }else{
   // The single at the altar and the two lights of the towers share
   // colours. Give the two new figures a separate random stream.
   const pair=id!==3
   const y0=id===5?898:884
   const shrink=id===5?.767:.668
   g.save()
   if(pair){g.translate(281,y0);g.scale(1.224,shrink)}
   else {g.translate(512,0);g.scale(2.35,1.07)}
   person(0,pair?0:826,1.2,id===2?2:id===5?0:1,id)
   g.restore()
   flower(512,264,1.33,sw,gold,8)
   for(const a of [-1,1])for(let k=0;k<9;k++){
    const x=512+a*(373-64*Math.max(0,3-k)),y=212+k*139
    if(pair){
     g.save();g.translate(512+a*232,k>4?1401+(k-6)*37:312+54*k);g.scale(1.,.59)
     flower((k%4-1.5)*88,0,.407,k%2?gold:ruby,sky,6)
     g.restore()
    }else flower(x,y,.638,k%2?gold:ruby,sky,6)
   }
   if(pair){
    const original=r
    r=seed(4917+id*175)
    g.save();g.translate(743,y0);g.scale(1.224,shrink)
    person(0,0,1.2,id===2?0:id===5?1:2,id+1)
    g.restore()
    for(const a of [-1,1]){
     at(512+a*231,1326,0,1,()=>{
      g.scale(1.05,.54);flower(0,0,.85,lily,id===4?green:ruby,8)
     })
    }
    r=original
   }else{g.fillStyle='#b9421236';g.fillRect(0,0,1024,1536)}
  }
  for(let y=117;y<1500;y+=177)line(0,y,1024,y,id===2||id>3?3.4:4.5,'#180f1bce')
 }
 if(altarpiece){
  // Lay out the cartoon at a common physical scale before packing it.
  for(let i=0;i<7;i++){
   g.save()
   const k=Math.abs(i-3),height=8.25-1.218*k-1.92
   const H=height*320/.94
   const color=[blue,ruby,green,ruby,blue,ruby,green][i]
   g.translate(320*i,0);g.scale(1,1600/H)
   g.beginPath();g.rect(0,0,320,H);g.clip()
   rect(0,0,320,H,0,lead,pick(deep))
   for(let j=0;j<=H/42;j++)for(let m=0;m<=7;m++){
    const x=m*46+(j%2?-23:0),y=42*j
    join([[x-23,y],[x,y-42],[x+23,y],[x,y+42]],pick(r()<.19?blue:color),3.3)
    if(r()<.26)star(x,y,11,5,pick(gold))
   }
   for(let a of [-1,1])at(160+a*144,0,0,.49,()=>frieze(Math.ceil(H/29),color))
   const y=H-549
   for(let j=0;j<3-k;j++){
    const h=y-531-373*j
    flower(160,h,1.11,color,gold,8)
    for(let a of [-1,1])for(let l=-2;l<=2;l++){
     const x=160+a*(103-12*l*l)
     leaf(x,h+66*l,.9*a,.69,l%2?green:lily)
    }
   }
   person(160,y,.938,[2,0,2,1,0,2,0][i],i+2,i)
   at(320,H-34,PI/2,.757,()=>frieze(8,color))
   g.restore()
  }
  return tex(c,8)
 }
 for(let i=0;i<6;i++)at(i<4?(i%2)*1024:2048,(i<4?Math.floor(i/2):i-4)*1536,0,1,()=>panel(i))
 return tex(c,8)
}
