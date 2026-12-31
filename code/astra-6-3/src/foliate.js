import * as T from 'three'
import {TAU,sin,cos,V} from './base.js'
import {STONE,pale,ash,SLATE,blue,BRASS,bronze} from './mason.js'
import {turned} from './lathe.js'

// A folded leaf in the direction of a gable. A raised rib catches light
// while the two smaller lobes turn over on either side of the stem.
function crocket(){
 const positions=[],indices=[],coords=[]
 function leaf(sign,outline,n){
  const base=positions.length/3
  for(let i=0;i<outline.length;i++){
   const [x,y,z,rx,rz]=outline[i]
   for(let j=0;j<n;j++){
    const a=j*TAU/n
    const vein=1.-.34*sin(2*a)**2
    positions.push(x*sign+rx*sin(a),y,z+rz*cos(a)*vein)
    coords.push(1,0)
    if(i){
     const a=base+i*n+j,b=base+i*n+(j+1)%n
     indices.push(a-n,b-n,a,b-n,b,a)
    }
   }
  }
 }
 leaf(0,[[0,-.25,0,.128,.18],[0,.17,-.03,.092,.111],[0,.57,.05,.166,.185],[0,.76,.139,.22,.214],[0,.913,.105,.143,.149],[0,1.,-.011,.001,.001]],8)
 for(const a of [-1,1])leaf(a,[[.04,.09,-.064,.054,.069],[.222,.376,.047,.127,.124],[.328,.56,.106,.119,.163],[.385,.70,.015,.002,.002]],5)
 const g=new T.BufferGeometry()
 g.setIndex(indices)
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(coords,2))
 g.computeVertexNormals()
 return g
}
export const sprig=crocket()
const rotation=new T.Quaternion(),Z=V(0,0,1)
export function sprout(s,x,y,z,w,h,side,k){
 const light=w<3,f=k/9
 const theta=Math.atan2(2*h,w)
 const a=-side*theta,root=light?.157:.184
 const px=x+w*.5*side*f-root*sin(a),py=y+h*(1.-f)+root*cos(a)
 const r=light?.27:w>10?.63:.489
 s.place(sprig,px,py,z+.051,light?.234:r,r,r*.984,k%3?pale:ash,STONE,.976,rotation.setFromAxisAngle(Z,a+side*.17))
}

const bud=turned([[-.29,.12],[-.23,.18],[-.15,.118],[-.088,.113],[-.052,.219],[.02,.226],[.109,.262,.096],[.227,.175,.055],[.242,.095],[.313,.102],[.337,.123],[.51,.004]],16,4)
export function finial(s,x,y,z,r){
 s.place(bud,x,y,z,r,r,r,pale,STONE)
}
// The first roof bay bridges the gap above the organ. The projecting
// ridge and the two rake stones cover the ends of the horizontal beds.
export function firstRoof(s){
 for(const a of [-1,1]){
  s.box(4.246,27,a*3.161,7.62,.23,9.45,blue,SLATE,1,0,a*.81)
  for(let k=0;k<6;k++){
   const x=1.02+k*7/6
   s.link([x,30.66,0],[x,23.74,a*6.57],.048,0x8c7960,BRASS)
  }
 }
 s.box(4.21,30.44,0,7.68,.38,.21,0x7c6255,BRASS)
 s.at(0,0,0,-TAU/4,()=>{
  const angle=Math.atan2(6.71,6.25)
  for(const a of [-1,1]){
   s.box(3.125*a,27.673,-.119,9.22,.623,1.061,ash,STONE,.943,-a*angle)
   s.box(3.125*a,27.823,-.12,9.32,.159,1.146,pale,STONE,.98,-a*angle)
  }
  // Wall piers carry the tiny roofs between each pair of windows.
  for(const side of [-1,1])s.at(side*10.25,0,-4.24,0,()=>{
   for(let k=0;k<4;k++)s.at(0,0,0,k*TAU/4,()=>{
    for(const dx of [-2.86,-.96,.96,2.86]){
     s.box(dx,33.839,3.736,.611,2.187,1.039,ash,STONE,.71)
     s.post(dx,32.805,4.421,.134,1.616,pale,STONE,.826,8)
     s.post(dx,34.369,4.421,.201,.162,ash,STONE,1.19,8)
     s.post(dx,34.513,4.421,.204,.097,pale,STONE,.91,8)
    }
    s.at(3.83,31.9,3.83,0,()=>{
     for(const y of [.601,.766,2.566,3.069])s.post(0,y,0,y===.766?.866:.917,.119,pale,STONE,1.024,8)
     for(let q=0;q<4;q++)s.at(0,0,0,q*TAU/4,()=>{
      s.at(0,0,0,TAU/8,()=>{
       s.arc(0,.859,.679,.522,1.084,.479,.051,pale,STONE,5,5)
       for(const a of [-1,1])s.post(.261*a,.859,.679,.048,1.113,pale,STONE,1,6)
      })
      s.link([0,3.33,.805],[0,6.4,.055],.062,pale,STONE,6,.541)
      for(let j=0;j<3;j++){
       const r=.393-j*.041
       s.place(sprig,0,3.739+j*.871,.703-j*.204,r,r,r,pale,STONE,.977,rotation.setFromAxisAngle(V(1,0,0),.501))
      }
     })
    })
    for(const x of [-1.92,0,1.92]){
     finial(s,x,36.998,4.52,.558)
     s.post(x,38.016,3.78,.117,.241,bronze,BRASS,.45,8)
     for(const sign of [-1,1]){
      s.box(x+sign*.448,35.429,3.912,2.068,.192,1.21,ash,STONE,.932,-sign*1.111)
     }
    }
   })
  })
 })
}

// Behind the carved courses, a continuous inner leaf supports each sill.
// Keep it clear of the glass and the swing of the doors.
export function backing(s){
 s.at(0,0,0,-TAU/4,()=>{
  for(const side of [-1,1])s.at(side*10.25,0,-4.24,0,()=>{
   for(let j=0;j<4;j++)s.at(0,0,0,j*TAU/4,()=>{
    for(const y of [13.29,23.34])s.box(0,y,3.742,6.582,.551,.275,ash,STONE,.58)
   })
  })
  s.box(0,5.998,-.49,5.224,3.196,.215,ash,STONE,.441)
  s.box(0,4.387,-.25,4.788,.105,.073,ash,STONE,.479)
  s.ring(0,18.45,.031,4.553,.168,ash,STONE,96,false,.587)
  // Mortar between the faces of the west wall. Keep a narrow channel
  // for the open doors and leave the rose free on both sides.
  for(const a of [-1,1]){
   s.box(a*10.25,6.667,-.439,8.152,13.365,.157,ash,STONE,.516)
   s.box(a*4.234,3.807,-.447,3.886,7.652,.172,ash,STONE,.516)
   s.box(a*5.408,18.458,-.452,1.752,9.173,.153,ash,STONE,.516)
  }
  s.box(0,10.691,-.448,12.567,6.484,.158,ash,STONE,.516)
  s.box(0,23.581,-.453,12.532,1.129,.173,ash,STONE,.516)
 })
}
