import * as T from 'three'
import {Shop,ash,pale,STONE} from './mason.js'
import {niche,surface} from './carving.js'
import {sin,cos,V} from './base.js'

// Cast the carving in one mesh so the gallery needs just four draw calls.
// The folds retain the local colour and the soft shading of the large sculpture.
const models=[]
class Bench extends Shop{
 orb(x,y,z,w,h,d,c,m,n,ao){
  if(w<.018)return
  super.orb(x,y,z,w,h,d,c,m,6,ao)
 }
 post(x,y,z,r,h,c,m,k,n,ao){
  if(r<.017)return
  super.post(x,y,z,r,h,c,m,k,10,ao)
 }
 link(a,b,r,c,m,n,k,ao){
  if(r<.011)return
  super.link(a,b,r,c,m,6,k,ao)
 }
 ring(x,y,z,r,t,c,m,n,hor,ao){
  if(r<.034)return
  super.ring(x,y,z,r,t,c,m,r>.1?20:9,hor,ao)
 }
}
function carve(id){
 const s=new Bench(715)
 niche(s,id)
 const positions=[],uv=[],normals=[],indices=[]
 const matrix=new T.Matrix4(),normal=new T.Matrix3(),p=V()
 for(const [g,entry] of s.map){
  const a=g.attributes
  for(let i=0;i<entry.mat.length/16;i++){
   matrix.fromArray(entry.mat,i*16)
   normal.getNormalMatrix(matrix)
   const base=positions.length/3
   const tone=entry.pig[i*3+1]/222*entry.aux[i*4+2]
   const shading=entry.aux[i*4]===14
   for(let j=0;j<a.position.count;j++){
    p.fromBufferAttribute(a.position,j).applyMatrix4(matrix)
    positions.push(p.x,p.y,p.z)
    p.fromBufferAttribute(a.normal,j).applyNormalMatrix(normal)
    normals.push(p.x,p.y,p.z)
    uv.push(tone*(shading?a.uv.getX(j):1),0)
   }
   for(const v of g.index.array)indices.push(base+v)
  }
 }
 const g=new T.BufferGeometry()
 g.setIndex(indices)
 for(const [k,a] of Object.entries({position:positions,normal:normals,uv}))g.setAttribute(k,new T.Float32BufferAttribute(a,k==='uv'?2:3))
 return g
}
const turn=new T.Quaternion(),yAxis=V(0,1,0)
export function guild(s,x,j){
 const i=[2,1,0,3,1,0,2,3,0,1,2][j],model=models[i]??=carve(i)
 const height=.602+.018*sin(j*2.47)
 const k=height*1.03
 turn.setFromAxisAngle(yAxis,.145*sin(j*5.27)-x*.026)
 s.place(model,x,11.489,.302,k,height,k,pale,14,.947,turn)
 s.post(x,11.418,.287,.31,.089,ash,STONE,.948,10)
}

// A continuous sweep avoids open joints at the shoulders of a small lancet.
function rib(sign,r,reach){
 return surface('hood'+sign+'-'+r,10,14,(a,f)=>{
  const t=f*(1+r*.96)
  const x=.476*sign*(1-t*t),y=t*reach*(1.1-.1*t)
  const w=-sign*.952*t,h=reach*(1.1-.2*t)
  const q=r*sin(a)/Math.hypot(w,h)
  return [x+q*h,y-q*w,r*cos(a)]
 })
}
export function column(s,x){
 s.post(x,11.389,.28,.077,1.106,pale,STONE,.956,12)
 s.post(x,11.414,.28,.129,.072,ash,STONE,.945,8)
 s.post(x,11.48,.28,.118,.07,pale,STONE,.73,12)
 s.post(x,11.558,.28,.091,.023,ash,STONE,1,12)
 s.post(x,12.312,.28,.091,.042,pale,STONE,1,12)
 s.post(x,12.354,.28,.085,.076,ash,STONE,1.55,10)
 s.box(x,12.44,.28,.279,.061,.29,pale)
}
export function canopy(s,x){
 for(const a of [-1,1]){
  s.place(rib(a,.083,.648),x,12.464,.243,1,1,1,ash)
  s.place(rib(a,.033,.709),x,12.464,.322,1,1,1,pale)
 }
 column(s,x-.476)
}
