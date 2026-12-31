import * as T from 'three'
import {V,seed} from './base.js'
import {seats} from './measure.js'
import {bevel,BRASS,OAK} from './mason.js'
const colors=[0x873322,0x2f4e58,0x613a30,0x5a2526,0x364834]
const leaf=0xf0d49a,brass=0xcd9859,shadow=0x553128
function bound(s,col,h,angle){
 s.local.multiply(new T.Matrix4().makeRotationZ(-angle))
 s.place(bevel,0,h*.5,0,.036,h-.007,.134,leaf,28)
 for(const a of [-1,1]){
  s.place(bevel,a*.020,h*.5,0,.006,h,.144,col,28)
  s.place(bevel,-.0231,h*.5,a*.059,.0009,h-.024,.002,brass,BRASS)
  s.place(bevel,-.0231,h*.5+a*(h*.5-.012),0,.001,.002,.12,brass,BRASS)
 }
 s.place(bevel,0,h*.5,-.067,.046,h,.012,col,28)
 for(let a of [.122,.206,.782,.873])s.box(0,h*a,-.071,.047,.004,.009,shadow,28)
 s.box(-.0234,h*.54,0,.001,.067,.007,brass,BRASS)
 s.box(-.0235,h*.584,0,.001,.007,.042,brass,BRASS)
}
export function bindings(s){
 const prev=s.rand,r=seed(835)
 s.rand=seed(173)
 for(const side of [-1,1])for(const [i,x] of seats.entries()){
  const z=side*3.49
  if(i===0)continue
  // A lip along the lower ledge and three short dividers keep the
  // bindings seated. A few empty racks interrupt the long rows.
  s.place(bevel,x-.397,.722,z,.019,.084,3.064,0x845335,OAK)
  for(let j of [-1,0,1])s.place(bevel,x-.337,.758,z+j*1.481,.123,.064,.027,0x844f2e,OAK)
  for(let j=0;j<4;j++){
   const fixed=j===0&&[4,7,10].includes(i)
   if(!fixed&&r()<.46)continue
   const n=r()<.26?2:1
   const local=fixed?2.438:2.339+.745*j+(r()-.5)*.25
   for(let k=0;k<n;k++){
    const d=.35+.011*r(),h=.203+.024*r()
    // Place the lower edge on the ledge, then solve for the angle at
    // which the top of the binding touches the inclined back panel.
    const C=Math.cos(.11),S=Math.sin(.11)
    const chord=(d-.24)*C+(.838-.72938)*S-.048+.00031
    let a=.146
    for(let j=0;j<3;j++)a=Math.asin((chord-.023*C*Math.cos(a))/h)-.11
    const color=colors[Math.floor(r()*5)]
    s.at(x-d,.72938+.023*Math.sin(a),side*(local+.173*k),0,()=>bound(s,color,h,a))
   }
  }
 }
 s.rand=prev
}
