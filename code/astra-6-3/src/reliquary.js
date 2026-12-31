import * as T from 'three'
import {PI,TAU,sin,cos,seed} from './base.js'
import {bevel,GOLD,bronze,gilt} from './mason.js'
import {turned} from './lathe.js'
const pair=[-1,1],blue=0x16345f,claret=0x841e1c,emerald=0x146252,enamel=29
const foot=turned([
 [0,.471],[.059,.47],[.089,.417],[.112,.417],[.127,.447],[.155,.451],
 [.18,.403],[.227,.397],[.238,.427],[.258,.429],[.28,.387],[.346,.338],
 [.428,.253],[.479,.241],[.496,.28],[.549,.28],[.578,.218],
 [.613,.208],[.651,.25],[.708,.276],[.776,.281],[.839,.261],[.887,.227],
 [.912,.189],[.951,.188],[.978,.236],[1.045,.239],[1.069,.201],[1.071,0]
],16,8)
const drum=turned([[0,.35],[.037,.371],[.153,.371],[.17,.35]],24,8)

export function highCross(s){
 const stream=s.rand
 // Keep the tiny colour differences between other parts of the choir.
 for(let j=0;j<10;j++)stream()
 s.rand=seed(22041)
 s.at(0,2.411,1.455,0,()=>{
  s.place(foot,0,0,0,1,1,1,gilt,GOLD)
  s.place(drum,0,.146,0,1.109,1,1.109,blue,enamel)
  for(let i=0;i<8;i++)s.at(0,0,0,TAU*i/8,()=>{
   s.ring(0,.216,.407,.043,.011,gilt,GOLD,14)
   s.orb(0,.216,.408,.034,.037,.027,i%2?claret:emerald,30,10)
   s.post(0,.338,.35,.013,.033,gilt,GOLD,1,8)
   s.orb(0,.74,.269,.052,.066,.028,i%2?blue:claret,30,12)
  })
  for(let y of [.179,.261,.504,.692,.79,.986]){
   const r=y<.3?.412:y<.93?.282:.24
   s.ring(0,y,0,r,.011,gilt,GOLD,32,true)
  }
 })
 s.at(0,7.231,1.455,0,()=>{
  // Each arm has a raised gold moulding, a channel of enamel and a
  // narrow inner rib. The four mitres are covered by the central rose.
  for(const [angle,length] of [[0,1.413],[PI/2,1.346],[-PI/2,1.346],[PI,3.801]]){
   const frame=s.local
   s.local=frame.clone().multiply(new T.Matrix4().makeRotationZ(angle))
   s.place(bevel,0,length*.5,0,.35,length,.22,bronze,GOLD)
   s.place(bevel,0,length*.5,.108,.212,length-.009,.018,blue,enamel)
   s.place(bevel,0,length*.5,.119,.091,length,.021,gilt,GOLD)
   for(const a of pair){
    s.post(a*.154,0,.101,.033,length,gilt,GOLD,1,12)
    s.post(a*.071,.26,.119,.009,length-.347,gilt,GOLD,1,8)
   }
   for(let u=.544;u<length-.3;u+=.319){
    s.place(bevel,0,u,.128,.119,.119,.041,gilt,GOLD,1,new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),PI/4))
    s.orb(0,u,.156,.052,.052,.035,claret,30,10)
   }
   if(angle!==PI){
    s.place(bevel,0,length-.17,.007,.445,.093,.277,gilt,GOLD)
    for(const [x,y,r] of [[0,.264,.136],[.203,.084,.129],[-.203,.084,.129],[0,.078,.194]]){
     s.orb(x,length+y,0,r,r,.119,gilt,GOLD,16)
     s.ring(x,length+y,.103,r*.643,.025,gilt,GOLD,20)
     s.orb(x,length+y,.116,r*.525,r*.525,.054,x!==0?emerald:y>.22?blue:claret,30,12)
    }
   }
   s.local=frame
  }
  s.orb(0,0,.078,.436,.436,.125,gilt,GOLD,28)
  s.ring(0,0,.14,.431,.032,gilt,GOLD,40)
  s.orb(0,0,.171,.373,.373,.064,blue,30,24)
  s.ring(0,0,.184,.366,.021,gilt,GOLD,40)
  for(let i=0;i<12;i++){
   const a=TAU*i/12,x=sin(a),y=cos(a)
   s.orb(.287*x,.287*y,.221,.061,.061,.042,gilt,GOLD,12)
   s.link([.12*x,.12*y,.237],[.249*x,.249*y,.233],.022,gilt,GOLD,8)
  }
  s.ring(0,0,.23,.167,.043,gilt,GOLD,32)
  s.orb(0,0,.234,.137,.137,.113,claret,30,24)
 })
 s.rand=stream
}
