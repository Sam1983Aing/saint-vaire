import * as T from 'three'
import {seed,cos,sin,PI} from './base.js'
import {OAK,BRASS,IRON,bevel} from './mason.js'

// The curving edge of a strap hinge is upset with a hammer. The narrow
// bevel runs all the way around the scroll, including its rolled tip.
export function strip(lines){
 const g=new T.BufferGeometry(),xyz=[],uv=[],idx=[]
 const rim=[[-.785,-1],[.785,-1],[1,-.55],[1,.42],[.766,1],[-.766,1],[-1,.42],[-1,-.55]]
 for(const pts of lines){
  const start=xyz.length/3
  for(let i=0;i<pts.length;i++){
   const [x,y,r]=pts[i],p=pts[Math.max(0,i-1)],q=pts[Math.min(i+1,pts.length-1)]
   const dx=q[0]-p[0],dy=q[1]-p[1],s=1/Math.hypot(dx,dy)
   for(let j=0;j<8;j++){
    const [u,z]=rim[j]
    xyz.push(x-u*r*dy*s,y+u*r*dx*s,z)
    uv.push(i/(pts.length-1),j/7)
    if(i===0)continue
    const k=start+i*8+j,l=start+i*8+(j+1)%8
    idx.push(k-8,l-8,k,l-8,l,k)
   }
  }
  const end=xyz.length/3-8
  for(let j=1;j<7;j++)idx.push(start,start+j+1,start+j,end,end+j,end+j+1)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx)
 g.computeVertexNormals()
 return g
}
// Branch the strap in two toward the free edge of the door.
function branch(k){
 const p=[[.354,0,.047],[.511,.014*k,.041],[.679,.057*k,.037],[.84,.176*k,.031],[.996,.308*k,.029],[1.139,.4*k,.028]]
 for(let i=0;i<=25;i++){
  const t=i/25,a=2.08-PI*2.19*t,d=.232-.17*t
  p.push([1.36+d*cos(a),(.226+d*sin(a))*k,.028-.012*t+.023*t**13])
 }
 return p
}
export const forks=strip([branch(1),branch(-1),[[0,0,.061],[1.52,0,.049],[1.606,0,.042],[1.666,0,.082],[1.774,0,.064],[1.885,0,.004]]])
const iron=0x33262a,amber=0xbe8141
export function axle(s,x,y,z,r,h){
 s.post(x,y-h/2,z,r,h,iron,IRON,1,12)
 for(const k of [-1,1]){
  s.post(x,y+k*(h/2-.034)-.013,z,r*1.14,.026,amber,BRASS,1,12)
  s.orb(x,y+k*h*.5,z,r,r*.71,r,iron,IRON,12)
 }
}
export function aislePair(s){
 // Keep the west wall's stone schedule and random stream independent.
 const saved=s.rand
 s.rand=seed(7059)
 for(const a of [-1,1]){
  const board=0x7e492c
  for(let i=0;i<9;i++){
   const x=a*(.152+.234*i)
   s.place(bevel,x,2.166,.024,.232,4.274,.097,i%2?board:0x714329,OAK)
  }
  for(const y of [.162,4.213]){
   s.place(bevel,1.105*a,y,.084,2.17,.235,.083,0x643421,OAK)
   s.box(1.101*a,y,.127,2.152,.109,.014,iron,IRON)
   for(let i=0;i<7;i++)s.orb(a*(.122+i*.305),y,.141,.023,.023,.016,amber,BRASS)
  }
  for(const x of [.106,2.022]){
   s.place(bevel,x*a,2.186,.079,.157,3.821,.061,0x754026,OAK)
   s.box(x*a,2.183,.109,.05,3.813,.027,iron,IRON)
   for(let i=0;i<12;i++)s.orb(x*a,.433+i*.315,.124,.021,.021,.015,amber,BRASS)
  }
  for(const y of [.842,2.351,3.594]){
   axle(s,2.062*a,y,.153,.056,.366)
   s.place(forks,2.05*a,y,.11,-a,-a,.029,iron,IRON)
   for(const [x,r] of [[.128,.031],[.457,.029],[.904,.026],[1.28,.023],[1.704,.034]]){
    s.orb(a*(2.05-x),y,.143,r,r,r*.63,amber,BRASS,12)
   }
   for(let k of [-1,1])s.orb(a*.685,y+.288*k,.14,.025,.025,.019,amber,BRASS,12)
  }
  s.orb(a*.38,1.66,.092,.188,.253,.047,iron,IRON,12)
  s.ring(a*.38,1.613,.202,.141,.026,amber,BRASS,28)
  s.orb(a*.38,1.756,.171,.068,.066,.066,amber,BRASS,12)
 }
 s.rand=saved
}

// Revolve the section of a casting about the door normal. The back
// starts inside the oak. Squeeze the radius between adjacent petals.
function casting(profile,steps=48,petals=6){
 const g=new T.BufferGeometry(),xyz=[],uv=[],idx=[]
 const m=profile.length
 for(let j=0;j<steps;j++){
  const a=2*PI*j/steps
  for(let k=0;k<m;k++){
   const [base,z,cut=0,ridge=0]=profile[k]
   const w=(1-cos(a*petals))*.5
   const r=base-cut*w
   xyz.push(r*cos(a),r*sin(a),z-ridge*w)
   uv.push(j/steps,k/m)
   if(k===0)continue
   const u=m*j+k,b=m*((j+1)%steps)+k
   idx.push(u-1,u,b,b,b-1,u-1)
  }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx)
 g.computeVertexNormals()
 return g
}
const bed=casting([[.001,.012],[.098,.012],[.204,.027,.015],[.224,.016,.012],[.232,.039],[.248,.044],[.261,.034],[.271,.012],[.272,-.012]],48,12)
const flower=casting([[.004,.089],[.037,.078],[.049,.056],[.059,.05],[.081,.079,.015,.034],[.159,.089,.075,.051],[.201,.061,.089,.021],[.198,.045,.089,.013],[.201,.030,.089,.013],[.198,.009,.089]],60)
const vein=casting([[.035,.072],[.05,.055],[.063,.036],[.066,.048],[.117,.078,.06,.038],[.137,.07,.069,.035],[.159,.057,.087,.036],[.152,.04,.081,.025],[.07,.026]],60)
const petalEdge=casting([[.216,.028,.009],[.218,.044,.01],[.225,.047,.01],[.229,.035,.01],[.225,.023,.01]],60,12)
export function hexafoil(s,x,y,z){
 s.place(bed,x,y,z,1,1,1,iron,IRON)
 s.place(petalEdge,x,y,z,1,1,1,amber,BRASS,.84)
 s.place(flower,x,y,z,1,1,1,amber,BRASS,.85)
 s.place(vein,x,y,z+.026,1,1,1,iron,IRON,.88)
 s.orb(x,y,z+.086,.042,.042,.032,amber,BRASS,16)
}
const escutcheon=casting([[.001,.059],[.047,.067,.003],[.061,.044],[.084,.034,.024],[.102,.036,.035],[.133,.006,.059],[.129,-.03,.059]],48,8)
const inset=casting([[.001,.051],[.034,.058],[.056,.045],[.062,.027],[.053,.025]],24)
const pull=new T.TorusGeometry(.132,.028,16,64)
export function knocker(s,x,y,z){
 const boss=y+.131
 s.place(escutcheon,x,boss,z,1,1,1,iron,IRON)
 s.place(escutcheon,x,boss,z+.023,.726,.726,.762,amber,BRASS,.77)
 s.place(inset,x,y-.133,z,.88,.88,1.605,iron,IRON)
 s.link([x,boss,z+.039],[x,boss,z+.139],.046,iron,IRON,20)
 s.orb(x,boss,z+.139,.059,.061,.056,amber,BRASS,20)
 s.place(pull,x,y,z+.115,1,1,1,amber,BRASS)
 for(const a of [-1,1]){
  for(let i=0;i<2;i++){
   const h=.867+.134*i
   s.link([x+a*.132*sin(h),y+.132*cos(h),z+.115],
    [x+a*.132*sin(h+.095),y+.132*cos(h+.095),z+.115],.032,iron,IRON,16)
  }
 }
}

const branching=strip([
 [[.049,0,.068],[.284,0,.056],[.748,0,.051],[1.36,0,.05],[1.755,0,.044],[1.817,0,.072],[1.893,0,.066],[2.018,0,.002]],
 ...[-1,1].map(k=>{
  const path=[[.17,0,.044],[.366,.026*k,.031],[.482,.069*k,.029],[.623,.166*k,.025],[.797,.283*k,.022]]
  for(let i=0;i<=23;i++){
   const u=i/23,a=2.03-6.89*u,d=.148-.102*u
   path.push([.944+d*cos(a),k*(.191+d*sin(a)),.025-.014*u+.022*u**14])
  }
  return path
 })
])
export function lockBar(s,a,k,y,short){
 // A reduced spread at the sill and lintel keeps the scrolls on the door.
 const wide=short?.49:1
 s.place(branching,1.127*a,y,.221*k,-a,-a*wide,.024,iron,IRON)
 s.link([a*1.041,y,.206*k],[a*1.131,y,.069],.052,iron,IRON,10)
 for(let j=0;j<9;j++){
  const r=j===8?.031:.023
  s.orb(a*(.927-.205*j),y,k*.246,r,r,r*.762,amber,BRASS,12)
 }
 for(let j of [-1,1]){
  s.orb(.176*a,y+j*.236*wide,k*.246,.021,.021*wide,.012,amber,BRASS,10)
  if(short)s.box(.111*a,y+j*.027,k*.216,1.866,.012,.028,iron,IRON)
 }
}
