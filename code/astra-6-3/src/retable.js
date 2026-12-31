import * as T from 'three'
import {seed,PI,TAU,cos,sin,V} from './base.js'
import {sprig} from './foliate.js'
import {bevel,bronze,gilt,BRASS,GOLD,OAK} from './mason.js'
import {candle} from './candles.js'
import {dripTray} from './prickets.js'
import {turned} from './lathe.js'

const oak=0x713621
const socket=turned([[0,.126],[.032,.129],[.055,.113],[.081,.115],[.103,.079],
 [.143,.053],[.19,.038],[.237,.04],[.255,.067],[.291,.072],[.341,.046],[.35,.035]],16)

export function predella(s){
 const prev=s.rand
 s.rand=seed(5917)
 s.place(bevel,0,.919,.005,8.492,.234,1.738,oak,OAK)
 s.place(bevel,0,1.29,.046,8.332,.677,1.55,oak,OAK)
 s.place(bevel,0,1.69,.031,8.461,.137,1.686,oak,OAK)
 for(const y of [.841,1.021,1.552,1.731])s.place(bevel,0,y,.04,8.513,.034,1.693,bronze,BRASS)
 for(let j=-3;j<=3;j++){
  const x=j*1.17
  s.place(bevel,x,1.289,.834,1.054,.427,.045,0x562816,OAK)
  s.place(bevel,x,1.293,.858,.968,.325,.021,bronze,BRASS)
  s.place(bevel,x,1.293,.874,.93,.287,.018,0x1c3b55,29)
  for(let k=-2;k<=2;k++)s.orb(x+.169*k,1.293,.883,.041,.085,.023,gilt,GOLD,8)
 }
 // Leave the middle of each panel free. The lights line up with the shafts.
 for(let i=-4;i<=3;i++){
  const x=(i+.5)*1.157,y=3.288-.176*Math.abs(i+.5)
  s.place(socket,x,1.755,.695,1,1,1,gilt,GOLD)
  s.post(x,2.101,.695,.035,y-2.191,bronze,BRASS,1,12)
  s.place(dripTray,x,y-.121,.695,1,1,1,gilt,GOLD)
  candle(s,x,y,.695,.496+.069*s.rand())
 }
 s.rand=prev
}

const summit=turned([[0,.137],[.047,.181],[.104,.199],[.116,.178],[.141,.172],
 [.158,.182],[.187,.184],[.242,.147],[.256,.109],[.458,.077],[.465,.089],[.497,.088],
 [.527,.067],[.948,.023],[.971,.047],[1.023,.05],[1.044,.018]],10)
const shoulder=turned([[0,.081],[.044,.089],[.099,.134],[.108,.147],[.15,.147],
 [.171,.124],[.181,.133],[.189,.134],[.202,.121]],12)
const cap=turned([[0,.459],[.019,.52],[.057,.557],[.078,.562],[.107,.547],[.12,.527],
 [.13,.514],[.19,.514],[.225,.542],[.262,.541],[.318,.454]],8)
const blue=0x143660,red=0x982a22,axis=V(0,0,1)
const pair=[-1,1]
function canopy(s,x,h,k){
 const w=h+1
 s.place(cap,x,w-.009,0,1,1,1,gilt,GOLD)
 s.post(x,w+.281,0,.477,1.56,blue,29,.087,8)
 for(let j=0;j<8;j++)s.at(x,w,0,PI*j/4,()=>{
  s.link([0,.273,.474],[0,1.872,.041],.029,gilt,GOLD,6,.519)
  for(let u=1;u<=4;u++){
   const y=u*.272+.312,z=.48-(y-.273)*.274
   s.place(sprig,0,y,z,.119,.154,.185,gilt,GOLD)
  }
 })
 for(let j=0;j<3;j++){
  const y=w+.653+j*.385,r=.378-j*.107
  s.post(x,y,0,r,.035,gilt,GOLD,.984,8)
 }
 s.post(x,w+1.787,0,.078,.181,bronze,BRASS,.76,10)
 s.orb(x,w+1.95,0,.105,.117,.106,gilt,GOLD,12)
 s.place(sprig,x,w+2.063,0,.283,.351,.293,gilt,GOLD)
 // A narrow quatrefoil pinned to the arch instead of a loose ring over a face.
 const y=h+.253
 const c=.446,r=.176
 for(const a of pair){
  s.link([x+a*.156,y,c],[x+a*.493,y-.331,c-.053],.028,gilt,GOLD)
  s.link([x+a*.124,y+.116,c],[x+a*.383,y+.204,c-.076],.021,gilt,GOLD)
 }
 s.ring(x,y,c,r,.024,gilt,GOLD,24)
 for(let j=0;j<4;j++){
  const a=PI*.5*j
  s.ring(x+.089*sin(a),y+.089*cos(a),c,.076,.011,bronze,GOLD,16)
 }
 s.orb(x,y,c,.04,.04,.026,k%2?red:blue,30,10)
 s.arc(x,1,.439,1.052,h-1.221,1.184,.029,bronze,BRASS,9)
 s.place(sprig,x,h+.957,.527,.241,.402,.259,gilt,GOLD)
 s.place(bevel,x,2.505,.298,1.149,.125,.378,gilt,GOLD)
 for(let a of pair){
  s.link([x+a*.54,2.498,.353],[x+a*.54,h-.219,.353],.041,gilt,GOLD)
  s.place(shoulder,x+a*.54,h-.386,.333,.861,1,.861,gilt,GOLD)
  for(let j=1;j<=5;j++){
   const t=j/7
   const u=t*(2-t)*.546,v=1.25*(1-t)*(1+.1*t)
   s.place(sprig,x+a*u,h-.21+v,.413,.157,.213,.139,gilt,GOLD,1,new T.Quaternion().setFromAxisAngle(axis,-a*.617))
  }
 }
}
export function spires(s){
 const prev=s.rand
 // Keep the stream for the other parts of the building.
 s.rand=seed(611)
 for(let j=-3;j<=3;j++){
  const x=j*1.17,h=8.25-Math.abs(j)*1.218
  canopy(s,x,h,Math.abs(j))
 }
 for(let j=-4;j<=3;j++){
  const y=8.25-(Math.abs(j+.5)-.5)*1.218
  const x=(j+.5)*1.17
  s.post(x,1.71,.264,.124,y-.494,gilt,BRASS,.851,10)
  for(const u of [1.781,2.152,2.362,y+.886])s.post(x,u,.264,.151,.113,gilt,GOLD,.931,10)
  s.place(summit,x,y+1.114,.264,1,1.27,1,gilt,GOLD)
  s.place(sprig,x,y+2.406,.264,.296,.437,.284,gilt,GOLD)
 }
 s.rand=prev
}
