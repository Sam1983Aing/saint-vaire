import * as T from 'three'
import {V} from './base.js'
import {bevel,bronze,OAK} from './mason.js'
import {seats} from './measure.js'
import {turned} from './lathe.js'
import {panelling} from './pew-ends.js'
import {pads} from './kneeling.js'
import {bindings} from './bindings.js'
const pair=[-1,1],oak=0x6c3924,trim=0x855138,heart=0x67351e
const post=turned([
 [0,.081],[.014,.093],[.036,.099],[.051,.083],
 [.059,.081],[.065,.088],[.072,.089],[.084,.084],
 [.109,.08,.008],[.153,.081,.009],[.174,.087],[.181,.105],[.199,.106],[.213,.089]
],20,4)
const bud=turned([
 [-.569,.667],[-.53,.722],[-.48,.735],[-.417,.64],
 [-.363,.696,.034],[-.24,.892,.098],[-.142,.972,.106],[0,1,.121],
 [.11,.995,.132],[.243,.949,.141],[.376,.886,.138],[.53,.754,.11],
 [.649,.624,.086],[.794,.412,.054],[.906,.179,.028],[1,.001]
],24,8)
const lean=new T.Quaternion().setFromAxisAngle(V(0,0,1),.11)
export function furniture(s){
 for(const a of pair){
  for(const x of seats){
   const z=a*3.49
   s.place(bevel,x,.506,z,.57,.121,3.1,oak,OAK)
   s.place(bevel,x-.24,.838,z,.096,.726,3.16,oak,OAK,1,lean)
   s.place(bevel,x-.298,1.19,z,.153,.105,3.36,bronze,OAK)
   s.place(bevel,x-.317,.67,z,.166,.119,3.21,trim,OAK)
   s.place(bevel,x-.46,.132,z,.452,.123,3.29,heart,OAK)
   for(const k of pair){
    const u=z+k*1.62
    s.place(bevel,x,.459,u,.713,.892,.145,oak,OAK)
    s.place(post,x-.181,.979,u,1,1,1,trim,OAK)
    s.place(bud,x-.181,1.27,u,.127,.166,.127,bronze,OAK)
    s.place(bevel,x,.082,u,.823,.173,.211,trim,OAK)
    s.place(bevel,x,.943,u,.76,.094,.192,bronze,OAK)
   }
  }
 }
 panelling(s)
 pads(s)
 bindings(s)
}
