// One architectural survey. X runs east along the nave. Z runs south across the doors.
import {west,seats} from './measure.js'
import {drawDoors,drawEye} from './draught.js'
export const bay=7, bays=7, first=8, end=first+bay*bays, apex=52
export const ink='#302619',red='#a14128',thin='#867053',wash='#b68e54',ivory='#fff5de'
export const family='Baskerville,"Times New Roman",serif'
export const plates=[
 {name:'Longitudinal section',x:-8,z:-76,w:84,h:56,ox:2,oz:-25.2,k:.91,code:'I',light:0x3ff1ff},
 {name:'Ground plan',x:-8,z:-20,w:84,h:40,ox:2,oz:0,k:.91,code:'II',light:0xff5579},
 {name:'West elevation',x:76,z:-76,w:56,h:96,ox:104,oz:11.9,k:1.53,code:'III',light:0xffc346}
]
export function painter(w,h) {
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 const g=c.getContext('2d')
 g.lineCap='round';g.lineJoin='round'
 const begin=()=>g.beginPath()
 function finish(b,wd,col){if(b){g.fillStyle=b;g.fill()}if(wd>0){g.lineWidth=wd;g.strokeStyle=col;g.stroke()}}
 function path(a,wd=.08,col=ink,b=null,close=false){
  begin();g.moveTo(...a[0]);for(let i=1;i<a.length;i++)g.lineTo(...a[i]);if(close)g.closePath();finish(b,wd,col)
 }
 const line=(x,y,u,v,wd,col)=>path([[x,y],[u,v]],wd,col)
 const rect=(x,y,w,h,wd=.08,col=ink,b=null)=>{begin();g.rect(x,y,w,h);finish(b,wd,col)}
 const circle=(x,y,r,wd=.08,col=ink,b=null)=>{begin();g.arc(x,y,r,0,Math.PI*2);finish(b,wd,col)}
 function text(s,x,y,size,spacing=0,col=ink,italic=false,align='center',limit=Infinity){
  g.save();g.translate(x,y);g.scale(1,-1);g.font=(italic?'italic ':'')+'100px '+family
  const a=size/100,letters=Array.from(s),widths=letters.map(l=>g.measureText(l).width*a)
  // Each letter is laid down separately. Measuring a kerned word would
  // pull the starting point to the right without moving the final letter.
  const w=widths.reduce((r,d)=>r+d)+spacing*(letters.length-1),fit=Math.min(1,limit/w)
  g.fillStyle=col;g.textAlign='left';g.textBaseline='middle'
  g.scale(a*fit,a)
  let left=align==='center'?-w/2:align==='right'?-w:0
  for(let i=0;i<letters.length;i++){g.fillText(letters[i],left/a,0);left+=widths[i]+spacing}
  g.restore()
  return w*fit
 }
 function flower(x,y,r,n=12,wd=.065,col=ink,filled=false){
  g.save();g.translate(x,y)
  for(const k of [1,.94,.83,.33,.26,.19])circle(0,0,r*k,k===1?wd*1.7:wd,col,k===1&&filled?'#a46e3128':null)
  for(let i=0;i<n;i++){
   g.rotate(2*Math.PI/n)
   const s=r*Math.sin(Math.PI/n),l=s*.62
   line(r*.26,0,.89*r,0,wd,col);circle(.85*r,0,s*.24,wd*.84,col)
   g.save();g.rotate(Math.PI/n)
   circle(.698*r,0,l,wd,col)
   circle(.698*r,0,l*.67,wd*.84,col)
   path([[.32*r,0],[.52*r,-l*.85],[.7*r,-l],[.52*r,-l*.85],[.7*r,0],[.52*r,l*.85],[.7*r,l],[.52*r,l*.85],[.32*r,0]],wd,col)
   g.restore()
  }
  g.restore()
 }
 function arch(x,y,w,leg,rise,wd=.09,col=ink,b=null){
  begin();g.moveTo(x-w/2,y);g.lineTo(x-w/2,y+leg)
  g.quadraticCurveTo(x-w/2,y+leg+rise*.55,x,y+leg+rise)
  g.quadraticCurveTo(x+w/2,y+leg+rise*.55,x+w/2,y+leg);g.lineTo(x+w/2,y);finish(b,wd,col)
 }
 function lance(x,y,w,h,m=2,fancy=true){
  const dh=w*.91,lg=h-dh
  arch(x,y,w,lg,dh,.12,ink,'#95654a22')
  for(const q of [.08,.18])arch(x,y,w*(1-q),lg,dh*(1-q*.75),.06)
  for(let i=0;i<m;i++){
   const cx=x+(i-(m-1)*.5)*.79*w/m,r=.36*w/m
   arch(cx,y,r*2,lg-.55*r,r*1.95,.087,ink,'#58351b2a')
   if(fancy){
    arch(cx,y,r*1.57,lg-.55*r,r*1.65,.05)
    circle(cx,y+lg,r*.54,.05)
    for(let j=1;j<lg/.64;j++)line(cx-r,y+j*.64,cx+r,y+j*.64,.037)
    line(cx,y,cx,y+lg,.04)
   }
  }
  if(m>1){circle(x,y+lg+w*.408,w*.167,.073)
   for(let i=0;i<4;i++)circle(x+w*.086*Math.cos(i*1.57),y+lg+w*.408+w*.086*Math.sin(i*1.57),w*.065,.04)}
  line(x-w*.55,y,x+w*.55,y,.14)
 }
 return {g,c,line,path,rect,circle,text,flower,arch,lance}
}
export function drawPlate(i,mode=0,density=30){
 const P=plates[i],W=P.w,H=P.h,D=painter(Math.ceil(W*density),Math.ceil(H*density))
 const {g,c,line,path,rect,circle,text,flower,arch,lance}=D
 g.setTransform(c.width/W,0,0,-c.height/H,0,c.height)
 const guide=(...p)=>line(...p,.039,thin)
 const dash=(...p)=>{g.setLineDash([.6,.25,.09,.25]);line(...p,.047,red);g.setLineDash([])}
 function measure(x,y,l,k,rot=0){
  g.save();g.translate(x,y);g.rotate(rot)
  line(0,0,l,0,.05,thin)
  for(const u of [0,l]){
   line(u,-.51,u,.51,.06,thin)
   line(u-.25,-.22,u+.25,.22,.12)
  }
  text(k,l*.5,.68,1,.03,ink,true)
  g.restore()
 }
 if(mode===0){
  // Marginalia are printed separately so the ink can leave the page.
  const L=i===2?1.3:2.35,R=W-(i===2?2.35:1.25),top=H-(i===1?1:2.35),B=i===0?1:2.35
  guide(L,top,R,top);guide(L,B,R,B);guide(L,B,L,top);guide(R,B,R,top)
  for(const x of [L,R])for(const y of [top,B]){circle(x,y,.22,.066,red);line(x-.6,y,x+.6,y,.045,red);line(x,y-.6,x,y+.6,.045,red)}
  const t=i===0?2.9:4.4
  text(P.name.toUpperCase(),W*.5,t,1.54,.235,ink)
  const len=[14.5,8.35,9.7][i]
  for(const s of [-1,1]){const v=W*.5+s*len;line(v,t,v+s*4.3,t,.06,thin);circle(v,t,.13,.055,red,red)}
  if(i!==1){text('Fig. '+P.code,W-5.4,top-1.9,1.38,.02,red,true,'right')}
  if(i===0){
   for(let k=0;k<10;k++)rect(5+k*.89,3,.89,.42,.058,ink,k%2?ink:null)
   text('10 m',15.8,3.1,1.02);text('0',4.2,3.1,.97)
   text('A',7.6,38,1.38,.1,red,true);text('B',74.4,38,1.38,.1,red,true)
  }
  if(i===1){text('Fig. II',5,top-2,1.38,.02,red,true,'left')
   g.save();g.translate(76.1,top-5);g.rotate(.44)
   circle(0,0,1.8,.06,thin)
   path([[0,2.9],[.49,0],[0,-2.4],[-.5,0]],.06,ink,null,true)
   path([[0,2.9],[0,-2.4],[-.5,0]],0,ink,ink,true)
   guide(-2.1,0,2.1,0);text('N',0,3.7,1.03,0,red);g.restore()
  }
  if(i===2){
   text('1 : 100',6.5,4.45,1.1,.035)
   text('W',W-6.5,4.45,1.2,.025,red)
  }
 }
 g.translate(P.ox-P.x,H-(P.oz-P.z));g.scale(P.k,P.k)
 if(mode===0){
  if(i===2){
   for(const y of [0,10,13,24,32,51])guide(-16.8,y,16.8,y)
   for(const x of [-14.5,-10.5,-6,0,6,10.5,14.5])guide(x,-1,x,x===0?43:53)
   dash(0,-1,0,49);measure(-16.25,0,32,'32',Math.PI/2);measure(-16.25,32,20,'20',Math.PI/2)
   measure(-14.5,34.4,8.5,'8.50')
  }
  if(i===1){
   dash(-6,0,72,0)
   for(const s of [-1,1]){
    for(let k=0;k<=bays;k++){const x=first+k*bay;guide(x,0,x,16*s)}
    guide(-3,s*6,69,s*6);guide(-3,s*12,60,s*12)
   }
   text('A',-7,0,1.6,.1,red,true);text('B',73,0,1.6,.1,red,true)
   measure(-4.7,-12,24,'24.00',Math.PI/2)
   measure(8,16.3,49,'49.00')
  }
  if(i===0){
   for(const y of [0,11.5,14,24,27,32])guide(-5,y,73,y)
   for(let k=0;k<=bays;k++)guide(first+k*bay,-1,first+k*bay,34)
   measure(-4,0,32,'32.00',Math.PI/2);measure(70,0,24,'24.00',Math.PI/2)
   measure(8,35,49,'49.00')
   for(let k=0;k<bays;k++)measure(first+k*bay,32.2,bay,'7')
   dash(4,0,4,52);dash(36,0,36,36)
  }
  return c
 }
 const belt=(x,y,w,h=.3)=>{rect(x-w*.5,y,w,h,.091,ink,'#92522e36');line(x-w*.52,y+h+.12,x+w*.52,y+h+.12,.09)}
 const needle=(x,y,w,h)=>{
  const q=y+h
  path([[x-w*.5,y],[x,q],[x+w*.5,y]],.14,ink,'#52392517')
  for(let k=-2;k<=2;k++)line(x+w*.19*k,y,x,q,.05)
  const tiers=h>15?18:12
  for(let k=1;k<tiers;k++){
   const r=w*(tiers-k)/(tiers*2),cy=y+h*k/tiers
   line(x-r,cy,x+r,cy,.065)
   if(k%2)for(const s of [-1,1])circle(x+s*r,cy,w*.028,.051,ink,ink)
  }
  if(h>15){line(x,q-.28,x,q+1.691,.12);line(x-.493,q+1.154,x+.493,q+1.154,.114)}
  else{line(x,q-.28,x,q+w*.25,.12);line(x-w*.092,q+w*.135,x+w*.092,q+w*.135,.114)}
 }
 const tower=(x,y,w)=>{
  rect(x-w/2,y,w,32,.13,ink,'#84532810')
  for(let j=0;j<64;j++)line(x-w/2,y+j*.5,x+w/2,y+j*.5,.026,thin)
  for(const sy of [10.7,11.25,13.1,22.1,23,30.9,31.65])belt(x,y+sy,w+.45)
  for(const s of [-1,1]) {
   for(const [lo,h] of [west.gallery,west.belfry]){
    const u=x+s*1.68
    lance(u,lo,2.64,h)
    for(let j=0;j<8;j++)line(u-1.28,lo+.38+.43*j,u+1.28,lo+.38+.43*j,.041)
   }
   for(const h of [0,11.5,23.4]){
    let u=x+s*(w/2-.38)
    rect(u-.57,h,1.14,h===0?11.4:h>20?8.4:11.5,.12,ink,'#b698754a')
    for(let j=-1;j<=1;j++)line(u+j*.34,h,u+j*.34,h+(h>20?8.4:11.3),.05)
    belt(u,h+.32,1.45);needle(u,h+(h>20?8.5:10),h>20?1.83:1.21,h>20?6.57:3.43)
   }
  }
  for(let j=0;j<8;j++){
   const u=x+(j-3.5)*.93
   arch(u,11.53,.84,.7,.68,.076)
   circle(u,12.19,.233,.062)
   rect(u-.405,31.84,.81,.76,.062)
   circle(u,32.2,.275,.065)
  }
  needle(x,31.97,8.64,18.32)
  for(let j=-1;j<=1;j++){const u=x+j*1.92;lance(u,32.91,1.15,2.96,1,false);needle(u,35.49,1.8,2.63)}
 }
 if(i===2){
  rect(-6,0,12,24.1,.15,ink,'#8f723416')
  for(let j=0;j<47;j++)line(-6,j*.5,6,j*.5,.027,thin)
  for(const s of [-1,1])tower(s*west.axes,0,8.5)
  for(const y of [10.65,11.24,13.42,23.52,24.11])belt(0,y,12.5)
  for(let j=-5;j<=5;j++){arch(j*.99,11.55,.83,.85,.67,.085,ink,'#54381955');line(j*.99,11.57,j*.99,12.7,.072)}
  for(let j=-1;j<=1;j++)path([[-6.25,24.33+j*.17],[0,31.04+j*.17],[6.25,24.33+j*.17]],.103)
  for(const s of [-1,1])for(let j=1;j<9;j++){
   const f=j/9
   circle(6.25*s*f,24.68+6.71*(1-f),.113,.06)
  }
  line(0,30.84,0,33.54,.132);line(-.657,32.85,.657,32.85,.163)
  drawEye(D,0,west.crown[0],west.crown[1],8,ink)
  drawEye(D,0,west.rose[0],west.rose[1],12,ink)
  for(const s of [-1,1])for(const a of [-1,1])flower(s*4.47,west.rose[0]+a*3.79,.68,6,.043)
  drawDoors(D,ink,thin,ivory,needle)
 }
 if(i===0){
  tower(4,0,8)
  for(const y of [0,11.55,13.55,23.5,24.25])belt(36,y,56,.39)
  for(let a=0;a<26;a++)line(8,24.68+.219*a,65-.18*a,24.68+.219*a,.046,thin)
  path([[7.5,30.7],[60,30.7],[65.8,24]],.24)
  for(let k=0;k<bays;k++){
   const x=first+bay*k,mid=x+3.5
   for(let a=0;a<3;a++)arch(mid,0,bay-.46*a,7,4.58-.252*a,.133)
   lance(mid,west.glass[0],west.glass[1],west.glass[2],3)
   for(let j=-2;j<=2;j++){
    const u=mid+j*1.07
    arch(u,11.96,1.071,.79,.86,.095,ink,'#76431d30')
    circle(u,13.02,.191,.061);line(u-.494,11.93,u-.494,12.849,.124)
   }
   for(const s of [-1,1]){line(mid+s*3.5,15,mid,24,.11);line(mid+s*3.5,24.6,mid,30.6,.08)}
   for(let j=-2;j<=2;j++)line(x+j*.24,0,x+j*.24,23.6,.105)
   for(const y of [.41,1,6.7,7.15,11.65,13.8,23.75])belt(x,y,1.91)
   needle(x,24.7,.94,2.75)
   if(k===3){needle(mid,30.4,2.08,6.94);belt(mid,30.47,2.41)}
  }
  for(let a=0;a<3;a++){const x=57+a*2.6;lance(x+1.31,3,2.23,8);lance(x+1.31,14.5,2.23,8.39)}
  for(const x of seats){
   line(x-.24,.14,x-.24,1.19,.094)
   rect(x-.32,.46,.62,.12,.072)
   circle(x-.181,1.27,.127,.061,ink,ink)
   line(x+.22,.18,x+.22,.95,.071)
  }
  for(let x of [18.5,32.5,46.5]){
   const h=16.93-(x-18.5)*.105
   line(x,h,x,23.1,.055,thin)
   for(let k of [1,.65]){
    const y=h+(1-k)*3.37,r=1.62*k
    rect(x-r,y,r*2,.19,.064,ink,wash)
    for(let j=-3;j<=3;j++){
     const u=x+j*r*.333
     line(u,y+.19,u,y+.67,.067)
     if(j%3===0)line(u,y+.16,x,h+2.97,.057)
    }
   }
  }
  rect(64.75,0,1.09,24,.12,ink,'#46301a88')
  rect(53.38,.8,1.67,1.404,.074,ink,'#42271588')
  rect(53.215,2.208,1.99,.204,.054,ink,ink)
  for(let j=0;j<5;j++)rect(49+j*.386,j*.16,12-j*.386,.157,.063)
  rect(55.79,.8,.96,8.44,.109,ink,'#56341843')
  for(let i=0;i<3;i++){const x=55.85+i*.302;line(x,.81,x,9.33,.055)}
  needle(56.27,9.17,1.31,2.26)
  for(const y of [-.26,-.55,-1.1])line(-1,y,66.52,y,.16)
 }
 if(i===1){
  for(const s of [-1,1]){
   g.save();g.scale(1,s)
   for(const u of [5.95,12.35,13.45])line(.25,u,end,u,.13)
   for(let k=0;k<=bays;k++){
    let x=first+bay*k
    rect(x-.51,12,1.02,2.93,.125,ink,ink)
    rect(x-.83,11.5,1.66,1.8,.13,ink,ink)
    rect(x-1.04,5.36,2.08,1.26,.1,ink,ink)
    rect(x-.52,4.84,1.04,2.28,.12,ink,ink)
    for(let j=0;j<8;j++)circle(x+.84*Math.cos(j*.785),6+.84*Math.sin(j*.785),.22,.11,ink,ink)
    circle(x,6,.42,.1,ivory)
    if(k<bays){
     for(const y of [0,6.2]){
      path([[x,y?y:6],[x+bay*.5,y?9:0],[x+bay,y?y:6]],.09)
      if(y)path([[x,12],[x+bay*.5,9],[x+bay,12]],.075)
     }
     for(const j of [1,-1])line(x+j*.25,-.2,x+j*.25,12,.074)
     for(const y of [12.7,13.08])line(x,y,x+7,y,.038)
    }
   }
   for(const x of seats){
    rect(x-.285,1.94,.57,3.1,.079,thin,'#9a692f35')
    line(x-.241,1.82,x-.241,5.18,.11)
    for(const s of [-1,1])rect(x-.348,3.49+s*1.62-.074,.703,.148,.059,thin,thin)
   }
   rect(0,5.5,8,8.67,.18)
   for(let j=0;j<15;j++)line(4,10,4+2.6*Math.cos(j*.419),10+2.6*Math.sin(j*.419),.082)
   circle(4,10,2.77,.21);circle(4,10,.78,.14,ink,ink)
   for(const x of [.6,6.86])for(const y of [5.82,13.3])rect(x-.85,y-.83,2,1.93,.17,ink,ink)
   for(const y of [2.8,7.55,12.46])rect(-1.37,y,3.1,1.46,.16,ink,ink)
   for(let a=0;a<4;a++){
    const z=a*.393,b=(a+1)*.393
    for(const k of [6,11.95,12.4,13.25])line(57+Math.sin(z)*k,Math.cos(z)*k,57+Math.sin(b)*k,Math.cos(b)*k,.14)
    for(const k of [6,12.57])circle(57+Math.sin(z)*k,Math.cos(z)*k,.77,.14,ink,ink)
    line(57,0,57+Math.sin(z)*12,Math.cos(z)*12,.076)
   }
   g.restore()
  }
  for(let j=0;j<west.stairs;j++){
   const x=-4.78+j*.456,d=(32.41-.31*j)/2
   path([[x+.46,-d],[x,-d],[x,d],[x+.46,d]],.094)
  }
  for(let a=0;a<5;a++)rect(49+a*.386,-5.26+a*.199,12-a*.386,10.52-a*.398,.081)
  rect(53.215,-2.965,1.99,5.93,.14,ink,ink)
  rect(56.18,-4.119,.82,8.238,.102,ink,'#5b381758')
  for(let x of [18.5,32.5,46.5]){
   circle(x,0,1.62,.082);circle(x,0,1.051,.052)
   for(let j=0;j<12;j++)circle(x+1.62*Math.cos(j*Math.PI/6),1.62*Math.sin(j*Math.PI/6),.123,.063)
  }
 }
 return c
}
