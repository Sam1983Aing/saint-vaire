import * as T from 'three'
import {PI,sin,cos,V} from './base.js'

// Two sides of a slotted brass screw, cut through a turned head. Each
// station has a radius, a height and the half width of the milled slot.
function cap(){
 const position=[],normal=[],uv=[],idx=[]
 const contour=[[.881,0,.068],[.891,.074,.068],[.876,.106,.068],[.836,.14,.068],[.801,.153,.083]]
 const n=32
 function face(a,b,c,d){
  const id=position.length/3,p=V(...a)
  const N=V(...b).sub(p).cross(V(...c).sub(p)).normalize()
  for(const q of d?[a,b,c,d]:[a,b,c]){
   position.push(...q);normal.push(N.x,N.y,N.z);uv.push(q[0],q[2])
  }
  idx.push(id,id+1,id+2)
  if(d)idx.push(id,id+2,id+3)
 }
 for(const sign of [-1,1]){
  let prev
  for(const [r,y,h] of contour){
   const start=Math.asin(h/r)
   const row=Array.from({length:n+1},(_,i)=>{
    const a=start+i*(PI-2*start)/n
    return [sign*r*cos(a),y,sign*r*sin(a)]
   })
   if(prev){
    for(let i=0;i<n;i++)face(prev[i],row[i],row[i+1],prev[i+1])
    face(prev[n],row[n],row[0],prev[0])
   }
   prev=row
  }
  for(let i=1;i<n;i++)face(prev[0],prev[i+1],prev[i])
 }
 const g=new T.BufferGeometry()
 for(const [key,arr] of Object.entries({position,normal,uv}))g.setAttribute(key,new T.Float32BufferAttribute(arr,key==='uv'?2:3))
 g.setIndex(idx)
 return g
}
export const milled=cap()

// Handles and nuts use the same axis and share their radius profile.
export function turned(profile,n=56,flutes=0){
 const pts=[],normal=[],uv=[],idx=[]
 let len=profile.at(-1)[0]-profile[0][0]
 for(let i=1;i<profile.length;i++){
  const [a,ra,ka=0]=profile[i-1],[b,rb,kb=0]=profile[i]
  const start=pts.length/3
  for(let j=0;j<=n;j++){
   const angle=2*PI*j/n
   const l=sin(angle),c=cos(angle),groove=flutes?.5*(1.-cos(flutes*angle)):0
   const r1=ra-ka*groove,r2=rb-kb*groove
   pts.push(r1*l,a,r1*c,r2*l,b,r2*c)
   const slope=(r1-r2)/Math.max(.000001,b-a)
   for(let k of [ka,kb]){
    const knurl=flutes*Math.max(k,ka,kb)*.5*sin(angle*flutes)
    const t=knurl/Math.max(.01,(ra+rb)*.5),g=1/Math.hypot(1,slope,t)
    normal.push((l+t*c)*g,slope*g,(c-t*l)*g)
   }
   for(let z of [a,b])uv.push(j/n,(z-profile[0][0])/len)
   if(j===0)continue
   const k=start+2*j
   idx.push(k-2,k,k+1,k-2,k+1,k-1)
  }
 }
 const g=new T.BufferGeometry()
 for(const [k,x] of Object.entries({position:pts,normal,uv}))g.setAttribute(k,new T.Float32BufferAttribute(x,k==='uv'?2:3))
 g.setIndex(idx)
 return g
}
