import * as T from 'three'
import {V,sin,cos,TAU} from './base.js'
import {turned} from './lathe.js'

// The aperture has 48 voussoirs. Each one turns through four small chords.
// The 11 mm bevel to either side of the joint catches the high sun.
function archRing(){
 const positions=[],normals=[],uv=[],idx=[]
 const n=48,span=TAU/n
 const profile=[
  [.918,-.08],[.918,.066],[.932,.081],[.94,.102],[.943,.134],
  [.95,.144],[.963,.144],[.966,.119],[.977,.112],[.989,.111],
  [1.009,.121],[1.016,.129],[1.049,.129],[1.057,.084],[1.07,.068],
  [1.077,.062],[1.077,-.08]
 ]
 function pt(a,r,h){return V(cos(a)*r,sin(a)*r,h)}
 function quad(a,b,c,d){
  const j=positions.length/3
  const N=b.clone().sub(a).cross(c.clone().sub(a)).normalize()
  for(const p of [a,b,c,d]){
   positions.push(p.x,p.y,p.z)
   normals.push(N.x,N.y,N.z)
   uv.push(1,0)
  }
  idx.push(j,j+1,j+2,j,j+2,j+3)
 }
 for(let j=0;j<n;j++){
  const mid=j*span,hw=span*.5-.00071
  const a=mid-hw,b=mid+hw
  const line=[a,a+.0026,mid-span*.25,mid,mid+span*.25,b-.0026,b]
  const lift=.00097*sin(j*17.1)
  let prev
  for(const theta of line){
   const step=(theta===a||theta===b)?.0043:0
   const face=profile.map(([r,h])=>pt(theta,r,h<0?h:h+lift-step))
   if(prev)for(let i=1;i<profile.length;i++)quad(prev[i-1],prev[i],face[i],face[i-1])
   if(step)for(let i=2;i<profile.length-1;i++){
    const one=pt(theta,profile[i-1][0],-.08),two=pt(theta,profile[i][0],-.08)
    if(theta===a)quad(one,two,face[i],face[i-1])
    else quad(two,one,face[i-1],face[i])
   }
   prev=face
  }
 }
 const g=new T.BufferGeometry()
 for(const [k,a] of Object.entries({position:positions,normal:normals,uv}))
  g.setAttribute(k,new T.Float32BufferAttribute(a,k==='uv'?2:3))
 g.setIndex(idx);return g
}
export const rim=archRing()
export const boss=turned([
 [-.18,.742],[-.05,.931],[.04,.97],[.12,1.],[.15,.82],
 [.24,.996,.36],[.44,.878,.44],[.61,.684,.31],[.58,.318],
 [.666,.28],[.767,.191],[.796,.005]
],32,8).rotateX(TAU/4)
export const heart=turned([
 [.04,.314],[.04,.333],[.042,.411],[.092,.411],[.098,.404],
 [.092,.39],[.103,.379],[.12,.373],[.126,.365],[.127,.356],
 [.118,.346],[.092,.339],[.103,.329],[.103,.32],[.092,.314],[.04,.314]
],80).rotateX(TAU/4)

// Each piece of the little wheel has its own arc around the central disc.
// The far ends of both cusps meet the next bead under the chamfer.
function cusps(){
 const points=[],coord=[],normals=[],idx=[]
 const slice=[[-.91,-.94],[-1,.43],[-.77,.84],[-.44,1.13],[.44,1.13],[.77,.84],[1,.43],[.91,-.94]]
 function sweep(path,n,r){
  const k=slice.length
  for(let j=0;j<=n;j++){
   const p=path.getPoint(j/n),d=path.getTangent(j/n)
   const start=points.length/3
   for(let i=0;i<k;i++){
    const [u,v]=slice[i],l=slice[(i+k-1)%k],h=slice[(i+1)%k]
    const normal=V(-d.y*(l[1]-h[1]),d.x*(l[1]-h[1]),h[0]-l[0]).normalize()
    points.push(p.x-.17-d.y*r*u,p.y+d.x*r*u,v*r)
    normals.push(...normal.toArray());coord.push(1,0)
    if(j){
     const a=start+i,b=start+(i+1)%k
     idx.push(a-k,a,b,b,b-k,a-k)
    }
   }
  }
 }
 sweep(new T.EllipseCurve(0,0,.1,.1,-TAU/24,TAU/24),5,.0154)
 for(const a of [-1,1])sweep(new T.CubicBezierCurve(
  V(.097,a*.026),V(.15,a*.04),V(.225,a*.081),V(.267,0)
 ),13,.0128)
 const g=new T.BufferGeometry()
 g.setIndex(idx)
 for(const [k,a] of Object.entries({position:points,normal:normals,uv:coord}))
  g.setAttribute(k,new T.Float32BufferAttribute(a,k==='uv'?2:3))
 return g
}
const core=cusps()
const shaft=turned([
 [-.295,.026],[-.226,.036],[-.217,.036],[-.205,.025],
 [-.175,.017],[-.151,.021],[-.146,.021],[-.143,.017],
 [.147,.017],[.16,.022],[.166,.022],[.171,.017],[.249,.023],[.27,.031],[.301,.03]
],12).rotateZ(-TAU/4)
const axis=V(0,0,1),rotation=new T.Quaternion()
export function carving(s,at,r,a,colour,inner){
 s.place(inner?core:shaft,...at,r,r,r,colour,0,.974,rotation.setFromAxisAngle(axis,a))
}
