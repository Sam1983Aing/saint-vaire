import * as T from 'three'
import {PI,TAU,V,cos,sin,seed,clamp,ease} from './base.js'

const sign=[-1,1],sqrt=Math.sqrt,frac=t=>t-Math.floor(t)
const euler=new T.Euler(),tmp=V(),q=new T.Quaternion(),axis=V(0,-1,0)
const transform=(out,x,y,z,rx=0,ry=0,rz=0)=>out.makeRotationFromEuler(euler.set(rx,ry,rz,'YXZ')).setPosition(x,y,z)
const placeBone=(M,origin,target)=>{
 tmp.subVectors(target,origin).normalize()
 M.makeRotationFromQuaternion(q.setFromUnitVectors(axis,tmp))
 M.setPosition(origin)
}
const upper=.416,lower=.426,support=.565
export function newSkeleton(person){
 const make=()=>new T.Matrix4()
 Object.assign(person,{base:make(),waist:make(),head:make(),skirt:make(),flex:new Float32Array(2)})
 person.sides=sign.map(s=>({s,hip:V(),knee:V(),ankle:V(),hand:V(),elbow:V(),shoulder:V(),
  thigh:make(),calf:make(),shoe:make(),arm:make(),sleeve:make(),wrist:make()}))
 return person
}

// Foot targets are relative to a moving root. On the stance interval the
// negative root displacement is exact. The knee is the forward point on a circle.
function bend(a,b,c,l,r){
 const y=c.y-a.y,z=c.z-a.z,x=c.x-a.x
 const m=x*x+y*y+z*z,d=sqrt(m),k=(m+l*l-r*r)/(2*m)
 const h=sqrt(Math.max(0,l*l-m*k*k)),horiz=sqrt(x*x+y*y)
 b.set(a.x+x*k-x*z*h/(d*horiz),a.y+y*k-y*z*h/(d*horiz),a.z+z*k+horiz*h/d)
}

export function act(person,t){
 const {phase,yaw,x,z,pace,stride,scale,sides,base,waist,head,skirt}=person
 const walk=pace>0,travel=(t-20)*pace
 const approach=x> -15&&travel*sin(yaw)>0
 const dist=approach?travel/sqrt(1+(travel/(Math.abs(x)-5.512))**2):travel
 const cycle=phase+dist/stride
 const lean=sin((cycle-support*.5)*TAU)
 const breath=sin(t*2.26+phase*TAU)
 const sway=cos((cycle-support*.5)*TAU)
 const width=walk?-.029*sway:.012*breath
 let hipY=walk?.894+.019*cos((cycle-support*.5)*TAU*2.):.916+.003*breath
 const along=x+dist*sin(yaw),across=z+dist*cos(yaw)
 transform(base,along,-.56,across,0,yaw)
 base.scale(tmp.setScalar(scale))
 const twist=walk?lean*.086:.041*breath
 for(const b of sides){
  const a=b.s,p=frac(cycle+(a===1?.5:0)),s=clamp((p-support)/(1-support))
  const lift=walk?sin(PI*s)**2:0
  b.phase=p;b.flat=!walk||p<=support
  const step=walk?(support*.5-p+ease(0,1,s))*stride/scale:.067*a
  b.hip.set(a*.091+width,0,a*twist*.091)
  b.ankle.set(a*(.091+.011*lift),.092+.126*lift,step)
  const dy=b.hip.x-b.ankle.x,dz=b.hip.z-b.ankle.z
  hipY=Math.min(hipY,b.ankle.y+sqrt(Math.max(.4,(upper+lower-.002)**2-dy*dy-dz*dz)))
  transform(b.shoe,b.ankle.x,b.ankle.y,b.ankle.z,.37*lift*cos(PI*s),a*.057)
 }
 const bodyTurn=walk?-.118*lean:.072*breath
 transform(waist,width,hipY,0,walk?.052:.013*breath,bodyTurn,.36*width)
 transform(skirt,width,hipY,0,walk?-.025*sway:0,twist,-.81*width)
 const nod=walk?-.056+.013*breath:-.09+.056*breath
 transform(head,width*.73,hipY+.667+.006*breath,walk?.054:.011,nod,.198*sin(phase*TAU+t*.886),-.02*breath)
 for(const b of sides){
  const a=b.s
  b.hip.y=hipY
  bend(b.hip,b.knee,b.ankle,upper,lower)
  placeBone(b.thigh,b.hip,b.knee);placeBone(b.calf,b.knee,b.ankle)
  b.shoulder.set(a*.182,.431,0).applyMatrix4(waist)
  const gesture=person.gesture&&a===1
  const reach=walk?-a*.417*lean:gesture?.22+.16*breath:.038*breath
  const elbow=reach-.19
  const wrist=gesture?1.41+.31*breath:reach+.39
  b.elbow.copy(b.shoulder).add(tmp.set(.054*a,-.291*cos(elbow),.291*sin(elbow)))
  b.hand.copy(b.elbow).add(tmp.set(a*(gesture?-.082:.016),-.256*cos(wrist),.256*sin(wrist)))
  placeBone(b.arm,b.shoulder,b.elbow);placeBone(b.sleeve,b.elbow,b.hand)
  transform(b.wrist,b.hand.x,b.hand.y,b.hand.z,-wrist,0,0)
  for(const m of [b.thigh,b.calf,b.shoe,b.arm,b.sleeve,b.wrist])m.premultiply(base)
 }
 const [left,right]=sides
 const knee=Math.max(left.knee.z,right.knee.z)
 const out=Math.max(left.ankle.z,right.ankle.z)
 const behind=Math.max(-left.ankle.z,-right.ankle.z)
 person.flex[0]=Math.max(.018,knee-.166,out-.267)
 person.flex[1]=Math.max(.014,behind-.242)
 for(const m of [head,waist,skirt])m.premultiply(base)
}

// Local positive Z points along the street. Pairs have independent phases.
export function gathering(){
 const r=seed(15184),people=[]
 function add(x,z,yaw,pace=0,coat=0,gown=false,hat=0,gesture=false,size=.916+.152*r()){
  const phase=r(),stride=(1.057+.193*r())*size
  const p=newSkeleton({x,z,pace,yaw,phase,stride,scale:size,coat,gown,hat,gesture})
  people.push(p)
 }
 const E=PI/2
 add(-7.86,3.05,-.73,0,0,true,2,true,.991)
 add(-8.52,4.03,2.55,0,3,false,1,false,1.047)
 add(-7.86,-3.65,-E,1.096,2,false,1,false,1.025)
 add(-7.67,-4.61,-E,.986,5,true,0,false,.957)
 add(-9.55,6.65,E,.951,6,false,0)
 add(-15.31,-5.82,E,.97,7,true,2)
 add(-14.19,2.71,-E,.914,1,false,1)
 for(const a of sign){
  for(let j=0;j<6;j++){
   const x=-9.2-j*5.43+(r()-.5),z=a*(j%2?8.7:12.67)
   const b=(r()-.5)*1.3
   add(x,z,b,0,Math.floor(8*r()),j%2===0,j%3,j%2===1)
   add(x+1.04*sin(b),z+1.04*cos(b),b+PI+.036,0,Math.floor(8*r()),j%3===0,(j+1)%3,j%2===0)
  }
  for(let i=0;i<5;i++){
   const x=-22.29-i*4.04,z=a*(3.91+r()*.91)
   add(x,z,a*E,.85+.232*r(),Math.floor(8*r()),r()>.55,i%3)
  }
  add(-24,a*15.23,E,.92,4,true,0)
  add(-32.8,a*15.23,E,.78,0,false,1)
 }
 return people
}
