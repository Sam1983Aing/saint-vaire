import {rim,boss,heart,carving} from './rosework.js'
import {guild,column,canopy} from './gallery.js'
import {crown} from './crown.js'
import {sprout,firstRoof,finial,backing} from './foliate.js'
import {makeGrit} from './grit.js'
import {prepareBeds,activeLifts} from './raising.js'
import {PI,TAU,cos,sin,sqrt,abs,mix,clamp,group} from './base.js'
import {Shop,selectInstances,ogive,STONE,IRON,GOLD,OAK,SLATE,GLASS,GLASSROSE,GLASSTALL,BRASS,ash,pale,warm,umber,shadow,bronze,gilt,blue} from './mason.js'
import {bays,first,end,bay} from './engraving.js'
import {west,archivolt} from './measure.js'
import {stoneShader} from './light.js'
const sides=[-1,1],shell=0xe6cca8
export function cross(s,x,y,z,k=1,c=gilt,m=GOLD){
 s.post(x,y,z,.076*k,1.5*k,c,m)
 s.box(x,y+1.03*k,z,.92*k,.12*k,.12*k,c,m)
 for(const a of [-1,1])s.orb(x+a*.44*k,y+1.03*k,z,.105*k,.105*k,.105*k,c,m)
 s.orb(x,y+1.51*k,z,.118*k,.118*k,.118*k,c,m)
}
export function pinnacle(s,x,y,z,r,h,c=ash){
 s.post(x,y,z,r,h*.12,c,STONE,1,8)
 s.post(x,y+h*.12,z,r*.78,h*.32,pale,STONE,.92,8)
 for(let j=0;j<4;j++){
  const a=j*PI/2
  s.post(x+r*.68*cos(a),y+h*.14,z+r*.68*sin(a),r*.23,h*.34,c,STONE,1,5)
 }
 s.post(x,y+.42*h,z,r*.94,.043*h,pale,STONE,.99,8)
 s.post(x,y+.461*h,z,r*.93,h*.54,c,STONE,.037,8)
 for(let j=0;j<4;j++){
  const k=j*.135
  s.post(x,y+(.5+k)*h,z,r*(1.04-k*1.65),h*.032,pale,STONE,.83,8)
 }
 if(h>=4.17)finial(s,x,y+h,z,r)
 else s.orb(x,y+h,z,r*.158,r*.34,r*.158,pale)
}
function spire(s,x,y,z,r,h){
 for(let j=0;j<18;j++){
  const v=j/18,u=1-v
  const R=r*u,dh=h/18
  s.post(x,y+h*v,z,R,dh,blue,SLATE,Math.max(.006,(u-1/18)/u),8)
  s.post(x,y+h*v,z,R+.07,.088,0x776e60,BRASS,1,8)
  if(j%2===0)for(let k=0;k<8;k++)s.orb(x+sin(k*PI/4)*R,y+h*v,z+cos(k*PI/4)*R,.083,.14,.083,gilt,GOLD,6)
 }
 for(let i=0;i<8;i++)s.link([x+sin(i*PI/4)*r,y,z+cos(i*PI/4)*r],[x,y+h,z],.056,0x8c774d,BRASS)
 crown(s,x,y+h,z)
}
function rosette(s,x,y,z,r,n=12,detail=true){
 s.pane(x,y,z,2*r,2*r,0xffffff,GLASSROSE)
 for(const [k,d,c] of [[1,.084,warm],[1.055,.04,pale],[.915,.029,ash],[.36,.048,ash],[.28,.021,pale]]){
  if(detail&&k===1)s.place(rim,x,y,z,r,r,r,ash,STONE,.954)
  else if(detail&&k===.36)s.place(heart,x,y,z,r,r,r,ash)
  else if(detail&&k===.28)s.ring(x,y,z+r*.067,.286*r,.031*r,pale,STONE,72)
  else s.ring(x,y,z+r*.067,k*r,detail&&k>1?r*.026:d*r,c,STONE,detail?80:24)
 }
 for(let j=0;j<n;j++){
  const a=j*TAU/n,b=a+PI/n
  const pt=(a,h,k=.069)=>[x+cos(a)*r*h,y+sin(a)*r*h,z+r*k]
  if(detail)carving(s,pt(a,.642),r,a,pale,false)
  else s.link(pt(a,.33),pt(a,.954),r*.022,pale,STONE,7)
  s.ring(...pt(b,.69),r*.174,r*.024,ash,STONE,detail?32:10)
  if(detail){
   s.ring(...pt(a,.86),r*.057,r*.014,pale,STONE,24)
   s.link(pt(b,.34),pt(a,.622),r*.018,ash)
   s.link(pt(b,.34),pt(a+TAU/n,.622),r*.018,ash)
   s.place(boss,...pt(a,1.033,.13),r*.039,r*.039,r*.041,pale)
   carving(s,pt(a,.17),r,a,ash,true)
  }
 }
}
export function lancet(s,x,y,z,w,h,n=2,inside=false,detail=1){
 const leg=h-w*.84,rise=w*.84
 s.pane(x,y+h*.5,z,w,h,n===1?0x334058:n===2?0x254058:0x174058,GLASSTALL)
 const col=inside?warm:ash,depth=.09*detail
 for(const a of sides){
  s.post(x+a*w*.5,y,z+depth,w*.044,h-rise,col,STONE,1,8)
  s.post(x+a*w*.5,y+leg-.11,z+depth,w*.061,.18,pale)
 }
 s.arc(x,y,z+depth,w,leg,rise,w*.047,col,STONE,7)
 if(detail>0)s.arc(x,y,z+depth+.03,w*1.087,leg,rise*1.075,w*.022,pale,STONE,7)
 if(n>1){
  const mw=w*.9/n
  for(let j=0;j<n;j++){
   const u=x+mw*(j-(n-1)*.5)
   if(j>0)s.post(u-mw*.5,y,z+depth,w*.027,leg,col)
   s.arc(u,y,z+depth,mw,leg-.21*mw,mw*.83,w*.021,pale,STONE,5,5)
  }
  if(detail>0){
   s.ring(x,y+leg+w*.401,z+depth,.175*w,.023*w,col,STONE,18)
   for(let j=0;j<4;j++)s.ring(x+cos(j*PI/2)*w*.083,y+leg+w*(.401+sin(j*PI/2)*.083),z+depth,.069*w,.012*w,pale,STONE,10)
  }
 }
 s.box(x,y-.087,z,w*1.16,.162,.4,col)
}
function gable(s,x,y,z,w,h){
 for(const a of sides){
  for(const d of [-.15,.15])s.link([x+a*w*.5,y+d,z],[x,y+h+d,z],.124,ash,STONE,7)
  for(let k=1;k<9;k++)sprout(s,x,y,z,w,h,a,k)
 }
 s.post(x,y+h-.2,z,.19,1.1,ash,STONE,.2)
}
function archStones(s,x,y,z,w,rise,width,depth,n=14,c=pale,ao=1){
 const list=ogive(x,y,z,w,0,rise,n)
 for(let j=1;j<list.length;j++){
  const [x1,y1]=list[j-1],[x2,y2]=list[j]
  s.stone((x1+x2)*.5,(y1+y2)*.5,z,Math.hypot(x2-x1,y2-y1)+.064,width,depth,c,ao,Math.atan2(y2-y1,x2-x1))
 }
}
import {aislePair} from './forge.js'
function porch(s,main){
 for(let j=0;j<west.hoods;j++){
  const {radius:R,depth:D,rise:r}=archivolt(j)
  const h=west.spring
  archStones(s,0,h,D,2*R,r,.493,.48,13,j%2?pale:ash,.6+j*.066)
  s.arc(0,0,D+.242,2*R-.31,h,r-.21,.076,pale,STONE,14)
  for(const a of sides){
   let u=R*a
   for(let k=0;k<7;k++)s.stone(u,.31+k*.616,D,.497,.615,.48,warm,.65+.047*j)
   s.post(u,0,D+.232,.196,.77,ash,STONE,.9,10)
   s.post(u,.77,D+.232,.109,3.49,pale,STONE,1,12)
   for(let k of [.19,.69,.81,3.86,4.16,4.33])s.post(u,k,D+.228,.192,.129,pale,STONE,1.18,10)
  }
 }
 for(const a of sides){
  const x=a*4.91
  for(let j=0;j<14;j++)s.stone(x,.33+j*.655,1.11,.78,.646,1.59,ash)
  s.box(x,1,1.89,1.04,.34,.61,pale)
  for(let k of [0,1])s.post(x+(k-.5)*.46,.61,1.91,.166,8.45,pale,STONE,.84,8)
  for(let k of [1.3,4.41,7.56,8.9])s.stone(x,k,1.61,1.12,.23,1.23,pale)
  pinnacle(s,x,9,1.55,.54,4.18)
 }
 gable(s,0,4.67,1.76,9.42,5.44)
 for(let k=0;k<11;k++){
  const y=4.55+k*.271
  s.course(-2.52,2.52,y,-.14,.272,.65,k%2?ash:warm,.56)
 }
 rosette(s,0,5.59,.29,1.04,8,false)
 if(!main){
  s.box(0,2.18,-.18,4.5,4.36,.35,0x492e20,OAK)
  aislePair(s)
 }
}
function upperTower(s){
 // One stone bell chamber face per side, grouped around the tower centre.
 for(let j=0;j<42;j++){
  const y=10.75+(j+.5)*.5
  let gap=0
  for(const [base,cap] of [[13.45,21.75],[23.56,30.6]]){
   if(y>base&&y<cap)gap=1.32*(1-Math.pow(clamp((y-cap+2.53)/2.53),2))
  }
  if(gap<.04)s.course(-4.2,4.2,y,-.34,.5,.7,ash)
  else{
   s.course(-4.2,-1.68-gap,y,-.34,.5,.7,shell)
   s.course(-1.68+gap,1.68-gap,y,-.34,.5,.7,ash)
   s.course(1.68+gap,4.2,y,-.34,.5,.7,shell)
  }
 }
 for(const a of sides){
  for(const [y,h] of [west.gallery,west.belfry]){
   s.box(a*1.68,y+h*.5,-.65,2.84,h,.41,0x292432,STONE,.61)
   lancet(s,a*1.68,y,.018,2.64,h)
   // Each saddle bar follows a horizontal lead. Shorten the two highest
   // bars to the points of the opening instead of covering the faces.
   for(let j=0;j<8;j++){
    const v=1.-(117+177*j)/1536
    const u=clamp(1.-(1.-v)*h/(2.64*.84))
    s.box(a*1.68,y+v*h,.046,2.58*(1.-u*u),.024,.032,blue,IRON)
   }
  }
  for(let j=0;j<3;j++)s.post(a*(3.37+j*.25),11,.146,.123,20.64,ash)
 }
 for(let k=0;k<8;k++){
  const x=(k-3.5)*.93
  s.pane(x,12.17,.036,.83,1.42,0x472d23,GLASS)
  s.arc(x,11.53,.113,.84,.7,.68,.093,ash,STONE,5)
  s.post(x-.42,11.4,.14,.091,.89,pale)
  s.ring(x,12.19,.14,.233,.046,pale,STONE,10)
  s.box(x,32.22,.06,.81,.76,.22,ash)
  s.ring(x,32.2,.21,.275,.054,umber,STONE,12)
 }
 for(const y of [10.64,11.24,13.17,21.96,22.49,23.13,30.82,31.41,31.78,32.74]){
  s.course(-4.52,4.52,y,.087,.235,.68,pale,.99,2.35)
  s.box(0,y-.189,.1,8.76,.13,.41,warm)
 }
 for(let k=-1;k<=1;k++){
  const x=1.92*k
  s.box(x,34.04,-.5,1.58,2.9,1.09,ash)
  lancet(s,x,32.91,.064,1.15,2.96,1,false,0)
  gable(s,x,34.53,.31,1.79,1.81)
  s.post(x,35.49,-.43,.9,2.63,blue,SLATE,.06,4)
 }
}
function westwork(s){
 for(const a of sides){
  const x=a*west.axes
  s.at(x,0,-west.axle,0,()=>{
   for(let j=0;j<4;j++)s.at(0,0,0,j*PI/2,()=>{
    s.at(0,0,4.21,0,()=>upperTower(s))
    if(j!==0)for(let k=0;k<21;k++)s.course(-4.2,4.2,.259+.512*k,3.85,.512,.71,ash,.97,1.82)
    else{
     for(let k=0;k<21;k++)s.course(-4.2,4.2,.259+.512*k,3.85,.512,.71,ash,.79,1.82)
     s.at(0,0,4.4,0,()=>porch(s,false),west.side)
    }
    s.at(3.83,0,3.83,0,()=>{
     for(let k=0;k<51;k++){
      const r=k<18?1.75:k<36?1.51:1.25
      s.stone(0,.312+k*.623,0,r,.623,r,ash)
     }
     for(let y of [.39,1.31,5.46,10.63,11.16,16.81,22.51,23.04,27.35,31.68])s.stone(0,y,0,1.92,.306,1.92,pale)
     for(const y of [11.55,23.19,31.9])pinnacle(s,0,y,0,y>30?.93:.601,y>30?6.57:3.43)
    })
   })
   spire(s,0,31.97,0,4.32,18.32)
  })
 }
 for(let k=0;k<48;k++){
  let y=k*.506+.253
  let gap=0
  if(y<4.41)gap=2.28
  else if(y<7.54)gap=2.28*(1-((y-4.41)/3.13)**2)
  else if(abs(y-18.45)<4.52)gap=sqrt(Math.max(0,4.52**2-(y-18.45)**2))+.13
  if(gap<.001)s.course(-6.29,6.29,y,-.54,.506,1.1,ash)
  else for(const a of sides)s.course(a===1?gap:-6.3,a===1?6.3:-gap,y,-.54,.506,1.1,ash)
 }
 porch(s,true)
 for(let j=0;j<11;j++){
  const x=(j-5)*.952
  s.pane(x,12.38,.04,.91,1.67,0x3b2723,GLASS)
  canopy(s,x)
  guild(s,x,j)
 }
 for(let y of [10.65,11.28,13.48,23.43,24.24]){
  s.course(-6.32,6.32,y,.127,.29,.87,pale)
  s.box(0,y-.24,.074,12.2,.138,.57,warm)
 }
 rosette(s,0,west.rose[0],.21,west.rose[1])
 for(const a of sides)for(const b of sides)rosette(s,a*4.47,18.45+b*3.79,.12,.68,6,false)
 gable(s,0,24.33,.47,12.5,6.71)
 for(let j=0;j<15;j++){
  const r=5.96-j*.395
  const count=Math.round(2*(6.32-j*.42)/1.57)
  s.course(-r,r,24.52+.423*j,-.21,.424,.81,ash,1,2*r/count)
 }
 rosette(s,0,west.crown[0],.3,west.crown[1],8,false)
 cross(s,0,31.38,.27,1.43)
}
function aisle(s){
 for(let j=0;j<bays;j++){
  const x=first+(j+.5)*bay
  for(const [z,bottom,offset] of [[12.64,0,0],[6.21,11.67,1]]){
   let top=offset?24:12.09
   for(let h=bottom+.26;h<top;h+=.52){
    let gap=0,lo=offset?14.35:2.27
    if(h>lo&&h<lo+8.64)gap=2.41*(1-clamp((h-lo-4.46)/4.18)**2)
    if(!gap)s.course(x-3.5,x+3.5,h,z,.521,.62,ash,.99,1.7,false)
    else for(const a of sides)s.course(a===1?x+gap:x-3.5,a===1?x+3.5:x-gap,h,z,.521,.62,ash,1,1.57,false)
   }
   lancet(s,x,offset?west.glass[0]:2.27,z+.32,west.glass[1],west.glass[2],3)
   for(const y of [top-.4,top+.081,bottom+.57])s.course(x-3.51,x+3.51,y,z,.315,1.07,pale)
   for(let k=-3;k<=3;k++)s.box(x+k,top-.89,z+.38,.35,.47,.29,ash)
  }
  s.box(x,12.74,9.49,7.04,.18,7.15,blue,SLATE,1,0,.26)
  s.box(x,27,3.161,7.02,.23,9.45,blue,SLATE,1,0,.81)
  for(let k=0;k<6;k++)s.link([x-3.5+k*7/6,30.66,0],[x-3.5+k*7/6,23.74,6.57],.048,0x8c7960,BRASS)
  s.box(x,30.44,0,7,.38,.21,umber,BRASS)
  s.box(x,30.93,0,.17,.97,.135,gilt,BRASS)
 }
 for(let j=0;j<=bays;j++){
  let x=first+j*bay
  for(let k=0;k<22;k++){
   const a=1.39-.018*k
   s.stone(x,.34+k*.68,13.89,a,.68,2.45-.03*k,ash)
   if(k>15)s.box(x,13.51+(k-16)*1.72,6.51,1.08,1.73,.89,ash)
  }
  for(let y of [.63,1.97,6.26,10.59,13.18,14.89])s.stone(x,y,13.87,1.56,.31,2.38,pale)
  pinnacle(s,x,15,13.89,.68,5.65)
  pinnacle(s,x,23.49,6.41,.419,3.72)
  for(const [lo,hi] of [[12.75,18.77],[14.52,21.82]]){
   const A=[x,lo,13.6],B=[x,hi,6.52]
   s.link(A,B,.316,ash,STONE,8)
   s.link([x,lo+.25,13.6],[x,hi+.25,6.52],.173,pale,STONE,7)
   const q=[]
   for(let k=0;k<=11;k++){
    let u=k/11
    q.push([x,mix(lo,hi,u)-.39-2.76*(1-Math.sqrt(1-(1-u)**2)),mix(13.6,6.52,u)])
   }
   s.line(q,.227,ash)
  }
 }
}
function apse(s){
 for(let j=0;j<8;j++)s.at(end,0,0,(j+.5)*PI/8,()=>{
  for(const [w,z,y] of [[4.95,12.34,0],[2.54,6,12]]){
   for(let a=0;a<4;a++)s.box(0,y+.245+a*.51,z,w+.04,.52,.61,ash)
   for(let a of sides)s.box(a*(w/2-.18),y+6.16,z,.39,10.79,.71,ash)
   lancet(s,0,y+2.07,z+.29,w-.59,9.31,2)
   s.box(0,y+11.65,z,w+.24,1.52,.99,ash)
  }
  s.box(0,12.96,9.36,5.18,.26,7.18,blue,SLATE,1,0,.264)
  s.post(0,0,12.92,.537,13.18,ash,STONE,.8,8)
  pinnacle(s,0,13.15,12.92,.494,4.77)
 })
 s.post(end,24.19,0,6.87,6.33,blue,SLATE,0,16)
}
function foundation(s){
 // Six continuous treads, each with a short drip edge that casts a shadow across its riser.
 const base=-.65
 for(let j=0;j<west.stairs;j++){
  const top=-.56+(j+1)*.093,lead=-4.78+j*.456,back=lead+.46,w=32.41-.31*j
  const height=top-base-.071
  s.box((lead+back)*.5,base+height*.5,0,back-lead,height,w,warm,STONE,.79)
  const count=17+(j%2)
  for(let k=0;k<count;k++){
   const z=((k+.5)/count-.5)*w
   s.stone(lead+.192,top-.038,z,.572,.076,w/count-.004,pale,.968)
   s.box(lead-.019,top-.078,z,.074,.029,w/count-.002,ash)
  }
 }
 s.box(3.12,base*.5,0,10.39,-base,29.72,ash)
 s.box(32.56,base*.5,0,49.52,-base,26.14,warm)
 s.post(end,base,0,12.95,-base,ash,STONE,1,24)
 for(const a of sides){
  s.box(32.41,-.49,a*13.17,50.67,.282,.49,ash)
  for(let j=0;j<=bays;j++){
   const x=first+bay*j
   s.box(x,-.307,a*13.914,1.642,.663,2.47,warm)
   s.box(x,-.044,a*13.914,1.737,.107,2.77,pale)
   s.box(x,-.49,a*13.914,1.79,.214,2.81,ash)
  }
 }
}
export function makeChurch(){
 const s=new Shop(2410)
 s.at(0,0,0,-PI/2,()=>westwork(s))
 aisle(s);s.at(65,0,0,PI,()=>aisle(s))
 apse(s)
 spire(s,32.5,30.4,0,1.04,6.94)
 foundation(s)
 firstRoof(s)
 s.at(0,0,0,-PI/2,()=>column(s,5.236))
 backing(s)
 const stone=stoneShader(1),exterior=s.finish(stone)
 const {flying,first:start,last:finish,count,blocks,tips}=prepareBeds(exterior,stoneShader(1,1))
 const powder=makeGrit(flying),select=activeLifts(flying)
 const inner=selectInstances(exterior,stone,(x,y,z,kind)=>{
  if(y>24.77||y<-.04||abs(z)>13.14)return false
  if(x<-.42&&!(x>-.942&&y>13.4&&y<23.6&&abs(z)<5.6))return false
  if(x<7.94&&abs(z)>7.11&&y>10.66)return false
  if(x>8.4&&x<56.61&&y>12.1&&abs(z)>7.86)return false
  return true
 })
 return {exterior,inner,flying,lifts:{start,finish,count,blocks,tips,motes:powder.geometry.instanceCount},update(t,look){
  const inside=t>=22.54&&(!look||t>=27.6)
  inner.visible=inside
  exterior.visible=t>5.008&&!inside
  powder.visible=t>6.27&&t<10.93
  flying.visible=t>start-.001&&t<finish+.001
  if(flying.visible)select(t)
 }}
}
