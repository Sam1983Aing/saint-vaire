import * as T from 'three'
import {PI,TAU,cos,sin,ease,group} from './base.js'
import {Shop,bevel,STONE,OAK,IRON,BRASS,GOLD,ash,pale,warm,umber,bronze,shadow,gilt} from './mason.js'
import {stoneShader} from './light.js'
import {pinnacle} from './church.js'
const pair=[-1,1],marble=0xe7cead
import {figure} from './carving.js'
import {tabernacle} from './tabernacle.js'
import {carvingDistance} from './sculpture-lod.js'
import {hexafoil,knocker,lockBar,axle} from './forge.js'
import {west,carvingStation} from './measure.js'
function leaf(a,mat){
 const s=new Shop(176+13*a)
 function round(x,y,z,k,shape){
  s.at(x,y,z,k===1?0:PI,()=>{
   s.local.scale(new T.Vector3(.939/.827,.939/.965,1))
   shape(s,0,0,0)
  })
 }
 const b=0x60301c,m=0x473129
 s.box(0,2.21,0,2.211,4.419,.173,b,OAK)
 for(let j=0;j<11;j++)s.box((j-5)*.201,2.21,0,.193,4.401,.191,0x572e1c,OAK)
 for(const k of pair){
  for(let x of [-1.024,0,1.024])s.box(x,2.216,.133*k,.123,4.387,.116,b,OAK)
  for(let y of [.151,1.412,2.837,4.241])s.box(0,y,.141*k,2.176,.175,.123,b,OAK)
  for(let x of [-.522,.522])for(let y of [.779,2.124,3.566]){
   s.box(x,y,.131*k,.799,1.055,.071,0x482317,OAK)
   for(let j of pair){
    s.box(x+j*.396,y,.176*k,.041,1.11,.042,0x6c3b23,OAK)
    s.box(x,y+j*.539,.176*k,.83,.041,.04,0x6c3b23,OAK)
   }
   round(x,y,.164*k,k,hexafoil)
  }
  for(const y of [.195,1.412,2.837,4.215])lockBar(s,a,k,y,y<.4||y>4)
  round(-a*.831,1.724,.175*k,k,knocker)
  s.box(-a*1.005,2.213,.211*k,.093,4.361,.048,m,IRON)
  for(let j=0;j<21;j++)s.orb(-a*1.005,.125+.208*j,.236*k,.026,.026,.021,bronze,BRASS,12)
 }
 // A narrow tongue shelters the draught gap. Its outer edge lies forward
 // of the spindle so it moves away from the centre from the first degree.
 s.place(bevel,-1.053*a,2.203,.146,.139,4.369,.089,0x623720,OAK)
 s.place(bevel,-1.104*a,2.204,.198,.032,4.363,.027,m,IRON)
 for(const y of [.195,1.412,2.837,4.215])axle(s,1.128*a,y,.069,.059,.249)
 const joint=group(undefined,.491,0,1.862*a)
 const door=s.finish(mat,joint)
 door.scale.set(.827,.965,1)
 door.position.set(.069,.023,-.93286*a);door.rotation.y=-PI/2
 return joint
}
function casing(mat){
 const s=new Shop(455),timber=0x532d20
 for(const a of pair){
  s.box(.637,2.191,2.172*a,.755,4.382,.236,timber,OAK)
  s.place(bevel,.875,2.162,1.935*a,.093,4.321,.298,0x663723,OAK)
  s.place(bevel,.992,2.169,2.011*a,.204,4.338,.254,0x6e3822,OAK)
  s.place(bevel,.269,2.143,2.093*a,.1,4.282,.078,0x865437,OAK)
  s.box(.221,2.143,2.091*a,.027,4.268,.042,0x46342f,IRON)
  for(const y of [.195,1.412,2.837,4.215]){
   const cap=.023+.965*y
   for(let k of [-1,1]){
    const p=cap+.129*k
    s.box(.491,p,2.01*a,.083,.042,.237,0x372825,IRON)
    s.post(.491,p-.024,1.862*a,.046,.048,0x392721,IRON,1,12)
   }
   s.place(bevel,1.082,cap,2.089*a,.054,.247,.387,0x56372c,IRON)
   for(let z of [1.955,2.217])s.orb(1.118,cap,z*a,.015,.032,.032,gilt,BRASS,12)
  }
  for(let y=.112;y<4.25;y+=.226)s.orb(.206,y,2.091*a,.013,.018,.018,bronze,BRASS)
 }
 s.box(.703,4.374,0,.694,.135,4.505,timber,OAK)
 s.place(bevel,.932,4.319,0,.174,.19,4.361,0x704023,OAK)
 s.place(bevel,.284,4.358,0,.113,.099,4.157,0x6e3a24,OAK)
 return s.finish(mat)
}
export function makePortal(){
 const s=new Shop(288),inner=new Shop(289),mat=stoneShader(4)
 for(const a of pair){
  for(let j=0;j<west.jambs;j++){
   const z=a*carvingStation(j),x=-.92-.474*j
   s.at(x,.768,z,-PI/2-a*.43,()=>{
    s.post(0,-.985,0,.412,.947,warm,STONE,1,10)
    for(const [y,r,h,taper] of [[-.891,.482,.169,.954],[-.719,.453,.061,.97],[-.22,.428,.086,1.109],[-.134,.475,.053,.95],[-.08,.457,.084,1.038]])s.post(0,y,0,r,h,ash,STONE,taper,10)
    for(let k=0;k<6;k++)s.at(0,0,0,(k-2.5)*PI/5,()=>{
     s.post(-.126,-.685,.386,.023,.354,pale,STONE,1,6)
     s.arc(0,-.685,.396,.248,.319,.121,.022,ash,STONE,5,5)
     s.ring(0,-.467,.395,.071,.013,pale,STONE,12)
     s.orb(0,-.467,.395,.044,.044,.029,ash)
    })
    figure(s,j+(a>0?1:0),true,a<0?j:[4,5,3][j])
    tabernacle(s)
   },1.015)
  }
  for(let j=1;j<7;j++){
   inner.at(8+j*7,2.42,a*4.96,a===1?PI:0,s=>{
    // A corbel returns into the bundled shaft, with the top plate
    // tucked just inside the seated foot of the sculpture.
    s.box(0,-.207,-.34,.58,.383,.582,ash)
    s.link([0,-.853,-.422],[0,-.243,.053],.121,ash,STONE,8,2.346)
    s.post(0,-.434,0,.303,.335,ash,STONE,1.48,12)
    s.post(0,-.145,0,.443,.093,pale,STONE,1.085,12)
    s.post(0,-.054,0,.465,.056,warm,STONE,1,12)
    figure(s,j,false)
    pinnacle(s,0,2.65,0,.536,2.11,pale)
   },.904)
  }
 }
 const statues=s.finish(mat),saints=inner.finish(stoneShader(2))
 const doorMaterial=stoneShader(4,0,true)
 const doors=pair.map(a=>leaf(a,doorMaterial))
 const frame=casing(doorMaterial),range=carvingDistance(statues)
 return {statues,saints,doors,frame,update(t,look){
  const opening=ease(20.15,21.93,t)*(1-ease(23.6,27.6,t))
  statues.visible=t>5.01&&(t<22.54||look&&t<27.6)
  range(t)
  frame.visible=t>5.01
  saints.visible=t>20.84
  doors.forEach((door,i)=>{
   door.visible=t>5.01
   door.rotation.y=pair[i]*(1.48*opening)
  })
 }}
}
