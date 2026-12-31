import * as T from 'three'
import {PI,TAU,sin,cos,seed} from './base.js'
import {bevel,ogive,bronze,gilt,ash,pale,warm,STONE,OAK,BRASS,GOLD} from './mason.js'
import {relief} from './pew-ends.js'
import {sprig} from './foliate.js'

const side=[-1,1],oak=0x793a20,honey=0x9b5a2f,heart=0x55311f
function haunch(){
 const path=new T.Shape()
 path.moveTo(-4.72,6.192);path.lineTo(-4.72,4.031)
 for(const [x,y] of ogive(0,0,0,8.994,4.031,1.889,24))path.lineTo(x,y)
 path.lineTo(4.72,4.031);path.lineTo(4.72,6.192);path.closePath()
 const g=new T.ExtrudeGeometry(path,{depth:.532,bevelEnabled:false})
 return g
}
function bridge(s){
 s.place(haunch(),0,0,-1.197,1,1,1,warm,STONE,.91)
 for(const [z,r,h,col] of [[-.568,.169,4.031,ash],[-.439,.074,4.221,pale],[-1.269,.137,4.031,ash]]){
  s.arc(0,0,z,8.994,h,1.889,r,col,STONE,19,8)
 }
 for(let a of side){
  s.post(a*4.8,5.762,-.91,1.051,.226,ash,STONE,1.114,12)
  s.post(a*4.8,5.967,-.91,1.214,.134,pale,STONE,1.018,12)
  s.box(a*4.657,6.025,-1.863,1.4,.227,4.081,heart,OAK)
  s.ring(a*3.577,5.531,-.661,.317,.064,ash,STONE,24)
  for(let n=0;n<4;n++){
   const theta=TAU*n/4+.7854
   s.ring(a*3.577+.15*cos(theta),5.531+.15*sin(theta),-.64,.134,.042,pale,STONE,14)
  }
 }
 for(let j=-3;j<=3;j++){
  const x=j*1.218
  s.place(bevel,x,6.027,-2.003,.168,.175,4.257,oak,OAK)
  s.place(bevel,x,5.946,-2.003,.123,.034,4.29,honey,OAK)
  for(let k=0;k<3;k++)s.place(bevel,x,6.03,-.614-1.348*k,1.221,.211,.132,heart,OAK)
 }
}
export function loft(s){
 const prev=s.rand
 for(let i=0;i<4;i++)prev()
 s.rand=seed(614)
 s.at(5,0,0,PI/2,()=>{
  bridge(s)
  s.box(0,6.41,-2,11.87,.69,4.47,oak,OAK)
  s.box(0,7.23,-.05,11.87,1.52,.44,heart,OAK)
  for(const [i,y] of [6.073,6.318,6.625,6.773,7.688,7.855,7.988].entries()){
   const width=[.355,.241,.314,.375,.263,.339,.427][i]
   const h=[.137,.226,.168,.106,.156,.219,.124][i]
   s.place(bevel,0,y,.134,11.993,h,width,honey,OAK)
   s.box(0,y+h*.287,.142+.5*width,12.052,.034,.056,gilt,BRASS)
  }
  const span=11.713/13
  for(let j=-6;j<=6;j++){
   const x=j*span
   s.place(bevel,x,7.218,.173,.827,.848,.066,oak,OAK)
   for(let k of side){
    s.place(relief,x+k*.179,6.58,.207,1.219,1.272,1.746,honey,OAK)
    s.orb(x+k*.18,7.298,.213,.039,.097,.051,gilt,BRASS)
   }
   s.place(sprig,x,7.332,.244,.152,.281,.135,bronze,BRASS)
   s.place(bevel,x,6.451,.26,.796,.182,.042,heart,OAK)
   for(let n=-1;n<=1;n++)s.orb(x+.233*n,6.459,.281,.049,.049,.024,bronze,BRASS)
  }
  for(let k=0;k<=13;k++){
   const x=(k-6.5)*span
   s.place(bevel,x,7.178,.214,.133,1.034,.202,honey,OAK)
   s.post(x,6.832,.309,.041,.776,bronze,BRASS,.921,8)
   for(const h of [6.836,7.535])s.place(bevel,x,h,.29,.158,.098,.168,oak,OAK)
   s.place(bevel,x,6.189,.082,.147,.362,.396,oak,OAK)
   s.link([x,5.964,-.137],[x,6.292,.205],.097,honey,OAK,6)
  }
 })
 s.rand=prev
}
