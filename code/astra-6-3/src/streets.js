import {seed,sin,cos,PI,TAU} from './base.js'
const {abs,hypot,max,min}=Math
const towards=(p,x,z)=>.5*(p.w*abs(p.c*x-p.s*z)+p.d*abs(p.s*x+p.c*z))
function legal(lots,P){
 if(hypot(P.x-21,P.z)+P.r>169)return false
 if(P.x>-43&&P.x<75&&abs(P.z)<17.3+P.r)return false
 for(const q of lots){
  const dx=P.x-q.x,dz=P.z-q.z
  if(dx*dx+dz*dz>(P.r+q.r+.773)**2)continue
  const apart=(c,s)=>abs(c*dx+s*dz)>towards(P,c,s)+towards(q,c,s)+.77
  if(!apart(P.c,-P.s)&&!apart(P.s,P.c)&&!apart(q.c,-q.s)&&!apart(q.s,q.c))return false
 }
 return true
}

export function quarter(){
 const R=seed(23186),plots=[],orchard=[]
 function place(x,z,yaw,w,d,h,full,block){
  const c=cos(yaw),s=sin(yaw),r=hypot(w,d)*.5
  const f={x,z,yaw,w,d,h,c,s,r,full,block}
  if(legal(plots,f)){plots.push(f);return true}
  return false
 }
 const S=[-1,1]
 // A line is a building frontage. Positive local Z faces into the street.
 function row(X,Z,a,length,block,{depth=8,full=false,pitch=8.31,open=.011,irregular=.3}={}){
  const n=Math.max(1,Math.round(length/pitch)),w=length/n
  const c=cos(a),s=sin(a)
  let previous=-length*.5
  for(let i=0;i<n;i++){
   const next=i===n-1?length*.5:(i+1+R()*.28-.14)*w-length*.5
   const span=next-previous-.891,middle=(next+previous)*.5
   previous=next
   const d=depth-.5+R()*.93
   const back=-.5*d-irregular*R()
   const x=X+c*middle+s*back,z=Z-s*middle+c*back
   const front=full&&x>-87&&x<72
   let h=front?6.72+Math.floor(R()*3)*2.37+R()*.69:4.41+Math.floor(R()*3)*2.37+R()*.72
   if(x< -40&&x> -64&&z>0&&z<28)h=min(h,6.09)
   if(x>63&&z>0)h*=.91
   if(R()<open||span<4.03)continue
   place(x,z,a,span,d,h,front,block)
  }
 }
 // Different street mouths on either side keep a clear west alley.
 let block=0
 for(const side of S){
  const frontage=side===1?PI:0
  const lines=side===1?
   [[-49,-18,24.15,.048],[-11,19,23.02,.021],[24,51,22.94,-.02],[58,77,23.06,.041]]:
   [[-48,-31,23.66,-.044],[-25,6,22.7,.057],[12,39,23.4,-.027],[45,78,22.8,.036]]
  for(const [a,b,z,theta] of lines){
   row((a+b)*.5,z*side,frontage+theta,b-a,++block,{depth:8.51,full:true,pitch:7.23,open:0})
  }
  for(const [lo,hi,z] of [[-74,-44,7.68],[-102,-79,6.16],[-135,-108,6.31]]){
   row((lo+hi)/2,side*z,frontage-.038,hi-lo,++block,{depth:8.74,full:true,pitch:7.82,open:0})
  }
  row(-79,side*22,frontage+.015,54,++block,{depth:8.42,full:false,pitch:7.24,open:.09})
 }
 // Homes around the apse share a curving frontage.
 for(let j=-3;j<=3;j++){
  const a=j*.337,r=24.56
  row(57+cos(a)*r,sin(a)*r,-PI/2-a,r*.337,++block,{depth:7.5,full:false,open:0})
 }
 // A crooked network of narrow streets. Rows back onto a common yard.
 function court(x,z,yaw,w,d){
  const c=cos(yaw),s=sin(yaw),depth=min(8.31,d*.259)
  const along=R()>.43
  block++
  for(const a of S){
   const length=along?w:max(0,w-19.1)
   if(length>5)row(x+s*d*.5*a,z+c*d*.5*a,yaw+(a<0?PI:0),length,block,{depth,pitch:7.32,open:.076})
   const length2=along?max(0,d-2*depth-2.61):d
   if(length2>5)row(x+c*w*.5*a,z-s*w*.5*a,yaw+a*PI/2,length2,block,{depth:8.04,pitch:7.19,open:.09})
  }
 }
 for(const s of S){
  let b=35.41
  for(let band=0;band<4;band++){
   const depth=22+R()*8
   let a=-169+R()*13
   while(a<174){
    const w=25+R()*15,z=s*(b+depth*.5)+(R()-.5)*1.66,x=a+w*.5
    court(x,z,(R()-.5)*.217,w,depth)
    a+=w+4.56+R()*3.63
   }
   b+=depth+5.39+R()*2.23
  }
 }
 for(let j=0;j<2;j++)for(let k of S) court(106+j*36,15.54*k,.059*j,28,26)
 function grow(x,z,h,close=false){
  if(hypot(x-21,z)+h*.34>=172)return
  if(abs(z)<18&&x> -5&&x<75)return
  const r=h*.274
  for(const p of plots){
   const dx=x-p.x,dz=z-p.z
   if(abs(dx)>16||abs(dz)>16)continue
   if(max(abs(p.c*dx-p.s*dz)-p.w*.5,abs(p.s*dx+p.c*dz)-p.d*.5)<r+.39)return
  }
  if(orchard.some(p=>hypot(p.x-x,p.z-z)<.282*(p.h+h)))return
  orchard.push({x,z,h,close})
 }
 for(const s of S){
  for(let j=0;j<5;j++)grow(-7.26-j*7.77,s*(16.19+R()*2.3),6.39+R()*3.11,true)
  for(let j=0;j<7;j++)grow(3+j*10.45,s*(18.34+R()*.89),5.6+R()*3.61,true)
 }
 for(let j=0;j<1270&&orchard.length<247;j++){
  const x=21+(R()-.5)*338,z=(R()-.5)*336
  if(abs(z)<21&&x<78||x< -5&&x>-114&&abs(z)<30)continue
  grow(x,z,4+R()*7.2)
 }
 return {plots,orchard}
}
