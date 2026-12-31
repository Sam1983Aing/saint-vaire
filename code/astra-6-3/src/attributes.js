import * as T from 'three'
import {PI,TAU,cos,sin} from './base.js'
import {bevel,STONE,pale,ash,warm} from './mason.js'
import {turned} from './lathe.js'
import {sprig} from './foliate.js'
const pair=[-1,1]
export function psalter(s,c,id){
 s.at(0,1.443,.272,0,()=>{
  s.local.multiply(new T.Matrix4().makeRotationX(-.113))
  s.place(bevel,0,0,0,.245,.349,.066,warm,STONE,.876)
  for(let j=-2;j<=2;j++)s.place(bevel,0,0,.0117*j,.25,.353,.01,ash,STONE,.918)
  for(const k of pair)s.place(bevel,0,0,k*.036,.265,.361,.016,c)
  s.post(-.116,-.177,0,.023,.354,ash,STONE,1,12)
  for(const y of [-.158,-.091,0,.091,.158])s.post(-.116,y,0,.026,.008,c,STONE,1,12)
  // Seven intervals in the raised borders recall the bays of the nave.
  for(const side of pair){
   s.place(bevel,side*.091,0,.044,.007,.287,.006,ash,STONE,.93)
   s.place(bevel,0,side*.14,.044,.186,.007,.006,ash,STONE,.93)
   for(let j=0;j<8;j++)s.orb(side*.091,-.14+.04*j,.046,.0065,.0065,.004,warm,STONE,8)
  }
  s.ring(0,.003,.046,.065,.004,ash,STONE,28)
  s.ring(0,.003,.045,.052,.0033,warm,STONE,28)
  const petals=id===0?6:8
  for(let i=0;i<petals;i++){
   const a=i*TAU/petals
   s.orb(.035*sin(a),.003+.035*cos(a),.047,.009,.009,.008,c,STONE,8)
   s.box(.023*sin(a),.003+.023*cos(a),.047,.006,.034,.007,ash,STONE,1,-a)
  }
  s.orb(0,.003,.049,.014,.014,.009,warm,STONE,10)
  for(let k of pair)s.place(bevel,0,.003+k*.088,.045,.014,.056,.008,ash)
 })
}

// Keep the shaft cylindrical across both grips. The knot sits above
// those hands and the spiral springs from its topmost fillet.
const staff=turned([
 [.19,.027],[.232,.026],[.236,.031],[.251,.031],[.257,.024],[.302,.018],
 [1.864,.018],[1.888,.022],[1.896,.034],[1.903,.033],[1.91,.026],[1.922,.027],
 [1.945,.042,.008],[1.958,.043,.008],[1.976,.029],[1.991,.027],[2.002,.038],
 [2.012,.037],[2.019,.024],[2.032,.021],[2.131,.018]
],24,8)
function crozierTip(){
 const pts=[],uv=[],idx=[]
 // Sweep the twelve-sided, lightly fluted staff in its own plane.
 for(let j=0;j<=64;j++){
  const t=j/64,angle=PI-2.37*PI*t,r=.089-.071*t
  const x=.089+r*cos(angle),y=r*sin(angle)
  for(let k=0;k<12;k++){
   const q=TAU*k/12,thickness=(.018-.011*t+.008*t**8)*(.916+.084*cos(4*q))
   pts.push(x+cos(angle)*thickness*cos(q),y+sin(angle)*thickness*cos(q),thickness*sin(q))
   uv.push(.85+.15*cos(4*q),0)
   if(j){
    const a=j*12+k,b=j*12+(k+1)%12
    idx.push(a-12,b-12,a,b-12,b,a)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}
const volute=crozierTip()
export function crozier(s,c){
 s.place(staff,.208,0,.297,1,1,1,pale)
 s.place(volute,.208,2.123,.297,1,1,1,c,14)
 s.orb(.29,2.139,.297,.017,.021,.017,pale,STONE,12)
 for(let i=0;i<8;i++){
  const a=i*TAU/8
  s.at(.208,2.01,.297,a,()=>s.place(sprig,0,0,.026,.027,.035,.022,ash))
 }
}
export function clasp(s,c){
 s.at(0,1.765,.225,0,()=>{
  s.local.multiply(new T.Matrix4().makeRotationX(-.31))
  s.orb(0,0,0,.071,.071,.026,warm,STONE,20)
  s.ring(0,0,.016,.058,.008,c,STONE,24)
  for(let i=0;i<6;i++){
   const a=i*TAU/6
   s.orb(.033*sin(a),.033*cos(a),.024,.012,.012,.014,ash,STONE,10)
  }
  s.orb(0,0,.029,.021,.021,.017,pale,STONE,12)
 })
}
