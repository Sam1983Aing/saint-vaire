import * as T from 'three'
import {PI,TAU,cos,sin} from './base.js'
import {ash,pale,warm,STONE} from './mason.js'
import {turned} from './lathe.js'
import {sprig} from './foliate.js'
// A continuous stone section travels out from the hanging boss,
// under the ribs, up and round the drip and back to the spire.
function canopy(){
 const data=[],uv=[],idx=[]
 const section=[
  [0,2.549],[.031,2.554],[.046,2.582],[.071,2.585],
  [.084,2.609],[.077,2.633],[.157,2.675],[.227,2.671],
  [.297,2.626],[.372,2.55],[.395,2.533],[.411,2.516],
  [.451,2.516],[.463,2.543],[.443,2.563],[.453,2.588],
  [.424,2.627],[.417,2.692],[.454,2.706],[.458,2.727],
  [.394,2.748],[.358,2.792],[.318,2.821],[.128,3.195],
  [.093,3.204],[.01,3.359]
 ]
 for(let i=0;i<8;i++)for(let j=1;j<section.length;j++){
  const start=data.length/3
  for(let k of [j-1,j])for(let u of [i,i+1]){
   const [r,h]=section[k],a=TAU*(u-.5)/8
   data.push(r*sin(a),h,r*cos(a));uv.push(0,0)
  }
  idx.push(start,start+1,start+2,start+2,start+1,start+3)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(data,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}
const shell=canopy()
const rib=turned([[0,.027],[.018,.039],[.038,.027],[.069,.029],[.079,.021],[.285,.019],[.299,.028],[.315,.025],[.328,.046],[.348,.037],[.354,.043],[.367,.028],[.543,.006]],8)
const post=turned([[0,.07],[.027,.078],[.049,.065],[.074,.051],[.135,.054],[.16,.034],[2.352,.034],[2.368,.048],[2.404,.049],[2.446,.074],[2.483,.075],[2.525,.111],[2.614,.12]],10)
const boss=turned([[-.054,.004],[-.016,.039],[-.003,.052],[.013,.043],[.025,.048],[.054,.038]],8)

export function tabernacle(s){
 // Return the coping into the wall and support it on a slender colonnette.
 s.place(shell,0,0,0,1,1,1,ash)
 s.box(0,2.749,-.313,.698,.247,.45,warm,STONE,.785)
 for(let side of [-1,1])s.place(post,side*.373,0,-.137,1,1,1,pale)
 for(let j=-2;j<=2;j++)s.at(0,0,0,TAU*j/8,()=>{
  s.box(0,2.654,.39,.293,.051,.012,warm,STONE,.9)
  for(let k of [-1,0,1])s.orb(k*.098,2.655,.398,.018,.019,.015,pale)
  s.arc(0,2.755,.373,.297,.043,.163,.021,pale,STONE,6,6,.983)
  s.ring(0,2.803,.362,.061,.013,ash,STONE,16)
  s.orb(0,2.802,.341,.04,.046,.016,warm)
  for(const a of [-1,1]){
   s.link([a*.157,2.805,.374],[0,3.011,.374],.023,ash,STONE,6)
   s.place(sprig,a*.099,2.917,.378,.055,.064,.048,pale,STONE,.993,
      new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),-a*.47))
  }
  s.place(sprig,0,3.005,.37,.072,.11,.069,pale)
 })
 for(let j=0;j<8;j++)s.at(0,0,0,(j-.5)*TAU/8,()=>{
  s.line([[0,2.613,.057],[0,2.665,.157],[0,2.657,.231],[0,2.612,.292],[0,2.538,.371],[0,2.516,.419]],.016,pale,STONE,6)
  s.place(boss,0,2.521,.418,.84,.872,.84,pale)
  if(j<4||j>=6){
   s.place(rib,0,2.566,.411,1,1,1,pale)
   s.place(sprig,0,3.082,.412,.098,.119,.092,ash)
  }
  s.link([0,2.766,.367],[0,3.225,.117],.017,pale,STONE,6)
 })
 s.place(sprig,0,3.302,0,.175,.216,.178,pale)
}
