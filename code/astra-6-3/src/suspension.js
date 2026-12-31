import * as T from 'three'
import {seed,PI,TAU,sin,cos,V} from './base.js'
import {gilt,GOLD,BRASS,bronze,STONE,ash} from './mason.js'
import {turned} from './lathe.js'
import {sprig} from './foliate.js'

const lapis=0x183b6a,ruby=0x8c221f
const collar=turned([[0,.057],[.026,.096],[.047,.104],[.072,.063],[.103,.092],
 [.151,.114,.013],[.211,.118,.017],[.266,.091,.009],[.294,.074],[.31,.108],[.347,.101],[.366,.056]],16,8)
const weight=turned([[-1.143,.004],[-1.081,.091],[-1.026,.118],[-1.014,.14],[-.982,.125],
 [-.948,.086],[-.909,.087],[-.883,.176,.027],[-.821,.233,.047],[-.732,.259,.061],
 [-.64,.27,.051],[-.561,.229,.019],[-.541,.193],[-.526,.309],[-.484,.311],
 [-.473,.299],[-.391,.283],[-.337,.186],[-.327,.232],[-.302,.232],[-.277,.141],
 [-.222,.143],[-.177,.114],[-.123,.102],[-.092,.058]],32,8)
const dew=turned([[-.382,.003],[-.296,.073],[-.247,.082],[-.212,.071],[-.168,.048],[-.104,.019]],8)
const point=turned([[-.184,.023],[-.161,.043],[-.103,.031],[-.061,.086],
 [-.028,.072],[.094,.066],[.139,.103],[.152,.107],[.162,.061],[.213,.061]],10)
function curlicue(side=1){
 const pos=[],uv=[],idx=[]
 // The spine is a tilted scroll in a radial plane. The round wire
 // follows the curve, changing thickness toward the outer joint.
 const sample=t=>{
  const r=.304+1.265*t
  return V(.22*sin(PI*t)**1.3,-.512+.497*t-.134*sin(TAU*t),r)
 }
 const n=21,k=7
 for(let i=0;i<=n;i++){
  const t=i/n,p=sample(t)
  const tangent=sample(Math.min(1,t+.001)).sub(sample(Math.max(t-.001,0))).normalize()
  const u=V(0,1,0).cross(tangent).normalize(),v=tangent.clone().cross(u)
  const size=.022+.014*(1.-sin(PI*t))
  for(let j=0;j<k;j++){
   const a=j*TAU/k
   const q=p.clone().addScaledVector(u,size*cos(a)).addScaledVector(v,size*sin(a))
   pos.push(q.x*side,q.y,q.z);uv.push(t,j/k)
   const start=i*k+j,next=i*k+(j+1)%k
   if(i)idx.push(start-k,next-k,start,next-k,next,start)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(side===1?idx:idx.reverse());g.computeVertexNormals()
 return g
}
const scroll=curlicue(),other=curlicue(-1)
export function corona(s,x,y){
 const prior=s.rand;s.rand=seed(150+x)
 s.at(x,y,0,0,()=>{
  s.place(weight,0,0,0,1,1,1,gilt,GOLD)
  s.post(0,-.477,0,.302,.063,lapis,29,.979,24)
  for(let h of [.449,1.731,2.827,4.055,22.57-y])s.place(collar,0,h,0,1,1,1,gilt,BRASS)
  s.ring(0,-.292,0,.919,.035,gilt,GOLD,36,true)
  s.ring(0,-.397,0,.439,.042,gilt,GOLD,24,true)
  for(let j=0;j<12;j++)s.at(0,0,0,j*PI/6,()=>{
   s.place(scroll,0,0,0,1,1,1,gilt,GOLD)
   s.place(other,0,0,0,1,1,1,gilt,GOLD)
   s.place(point,0,0,1.62,1,1,1,gilt,GOLD)
   s.place(dew,0,0,1.62,1,1,1,j%2?ruby:lapis,30)
   s.orb(0,-.292,.919,.072,.048,.102,j%2?lapis:ruby,30,8)
   s.orb(0,-.446,.297,.021,.026,.027,ruby,30,8)
  })
 })
 s.rand=prior
}

