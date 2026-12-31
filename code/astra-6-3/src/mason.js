import * as T from 'three'
import {PI,TAU,rad,cos,sin,seed,V,group,mesh,clamp} from './base.js'
export const STONE=0,IRON=1,GOLD=2,OAK=3,SLATE=4,GLASS=5,FLAME=6,TILE=7,LEAF=8,PEOPLE=9,PLASTER=10,BRASS=11,GLASSROSE=12,GLASSTALL=13
export const ash=0xd6bc94,pale=0xf4deb3,warm=0xbe9877,umber=0x7c6255,shadow=0x503b39,bronze=0x875232,gilt=0xffc050,blue=0x334657
const pool=new Map()
const M=new T.Matrix4(),M2=new T.Matrix4(),Q=new T.Quaternion(),ey=V(0,1,0),E=new T.Euler(),scale=V(),pt=V(),v3=V()
function shape(name,fn){
 if(!pool.has(name))pool.set(name,fn())
 return pool.get(name)
}
const block=new T.BoxGeometry(),sheet=new T.PlaneGeometry(1,1)
const cyl=(n,k)=>shape('c'+n+'/'+k,()=>new T.CylinderGeometry(k,1,1,n))
const ball=n=>shape('s'+n,()=>new T.SphereGeometry(1,n,Math.max(4,Math.round(n*.66))))
const hoop=(n,k)=>shape('o'+n+'/'+k,()=>new T.TorusGeometry(1,k,6,n))
function dressed(){
 // 6 planar faces, twelve arrises and eight corners.
 const g=new T.BufferGeometry(),pos=[],idx=[],norm=[],uv=[]
 function face(...a){
  const i=pos.length/3
  const n=V(...a[1]).sub(V(...a[0])).cross(V(...a[2]).sub(V(...a[0]))).normalize()
  if(n.dot(V(...a[0]))<0){n.negate();a.reverse()}
  const plane=Math.max(Math.abs(n.x),Math.abs(n.y),Math.abs(n.z))>.999
  for(const p of a){
   pos.push(...p);norm.push(...n.toArray())
   if(plane)uv.push(2+p[n.x?2:0],2+p[n.y?2:1])
   else uv.push(2.485,2.485)
  }
  idx.push(i,i+1,i+2);if(a.length===4)idx.push(i,i+2,i+3)
 }
 const h=.5,k=.474,S=[-1,1]
 for(let j=0;j<3;j++){
  const p=(x,y,z)=>j===0?[x,y,z]:j===1?[y,z,x]:[z,x,y]
  for(const s of S){
   face(p(h*s,k,k),p(h*s,k,-k),p(h*s,-k,-k),p(h*s,-k,k))
   for(const a of S)face(p(h*s,k*a,k),p(h*s,k*a,-k),p(k*s,h*a,-k),p(k*s,h*a,k))
  }
 }
 for(const x of S)for(const y of S)for(const z of S)face([h*x,k*y,k*z],[k*x,h*y,k*z],[k*x,k*y,h*z])
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);return g
}
export const bevel=dressed()
// Thin glass, open surfaces and custom sculpture must still draw on both sides.
// A closed primitive is safe only if every instance keeps its winding.
const shells=new WeakMap(),sliced=[]
let open=false
// The rising luminous edge temporarily reveals the inside of closed forms.
export function exposeCut(t){
 const illuminated=t>=5&&t<5.77
 if(open===illuminated)return
 open=illuminated
 for(const [mesh,whole,front] of sliced)mesh.material=open?whole:front
}
function closedMaterial(m,g){
 if(!m.uniforms?.domain||!g.userData.solid)return m
 if(!shells.has(m)){
  const {uniforms,defines,vertexShader,fragmentShader}=m
  shells.set(m,new T.ShaderMaterial({uniforms,defines,vertexShader,fragmentShader,side:T.FrontSide}))
 }
 return shells.get(m)
}
function intact(g,mat){
 if(g!==bevel&&!['BoxGeometry','SphereGeometry','CylinderGeometry','TorusGeometry'].includes(g.type))return false
 for(let i=0;i<mat.length;i+=16)if(M.fromArray(mat,i).determinant()<=0)return false
 return true
}
export function ogive(x,y,z,width,leg,rise,n=10){
 const a=[]
 for(let i=0;i<=2*n;i++){
  const s=(i-n)/n,t=Math.abs(s)
  a.push([x+width*.5*Math.sign(s)*t*(2-t),y+leg+rise*(1-t)*(.1*t+1),z])
 }
 return a
}
export class Shop{
 constructor(key=14){this.map=new Map();this.local=new T.Matrix4();this.rand=seed(key);this.total=0}
 at(x,y,z,yaw,fn,s=1){
  const prev=this.local
  const next=new T.Matrix4().makeRotationY(yaw).setPosition(x,y,z)
  if(s!==1)next.scale(V(s,s,s))
  this.local=prev.clone().multiply(next)
  fn(this)
  this.local=prev
 }
 place(geo,x,y,z,w,h,d,c=ash,kind=STONE,ao=1,q=null){
  if(!this.map.has(geo))this.map.set(geo,{mat:[],pig:[],aux:[]})
  const a=this.map.get(geo)
  M.compose(pt.set(x,y,z),q||Q.identity(),scale.set(w,h,d))
  M2.multiplyMatrices(this.local,M).toArray(a.mat,a.mat.length)
  a.pig.push((c>>16)&255,(c>>8)&255,c&255)
  const dye=this.rand(),serial=this.rand()
  if(kind===18)a.aux.push(kind,this.root.x,this.root.z,this.startAt)
  else a.aux.push(kind,dye,ao,this.startAt??serial)
  this.total++
 }
 box(x,y,z,w,h,d,c=ash,kind=STONE,ao=1,rz=0,rx=0,ry=0){
  this.place(block,x,y,z,w,h,d,c,kind,ao,Q.setFromEuler(E.set(rx,ry,rz,'YXZ')))
 }
 stone(x,y,z,w,h,d,c=ash,ao=1,rz=0){
  this.place(bevel,x,y,z,w,h,d,c,STONE,ao,Q.setFromAxisAngle(v3.set(0,0,1),rz))
 }
 pane(x,y,z,w,h,c,kind,ao=1){this.place(sheet,x,y,z,w,h,1,c,kind,ao)}
 post(x,y,z,r,h,c=ash,kind=STONE,k=1,n=10,ao=1){
  this.place(cyl(n,k),x,y+h*.5,z,r,h,r,c,kind,ao)
 }
 orb(x,y,z,w,h,d,c=ash,kind=STONE,n=8,ao=1){this.place(ball(n),x,y,z,w,h,d,c,kind,ao)}
 link(a,b,r,c=ash,kind=STONE,n=6,k=1,ao=1){
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],h=Math.hypot(x,y,z)
  if(h<.00001)return
  this.place(cyl(n,k),a[0]+x*.5,a[1]+y*.5,a[2]+z*.5,r,h,r,c,kind,ao,Q.setFromUnitVectors(ey,v3.set(x/h,y/h,z/h)))
 }
 line(pts,r,c=ash,kind=STONE,n=6,ao=1){
  for(let i=1;i<pts.length;i++)this.link(pts[i-1],pts[i],r,c,kind,n,1,ao)
 }
 arc(x,y,z,w,h,rise,r,c=ash,kind=STONE,segments=10,n=6,ao=1){
  this.line(ogive(x,y,z,w,h,rise,segments),r,c,kind,n,ao)
 }
 ring(x,y,z,r,tube,c=ash,kind=STONE,n=32,horizontal=false,ao=1){
  this.place(hoop(n,Math.round(tube/r*1000)*.001),x,y,z,r,r,r,c,kind,ao,horizontal?Q.setFromAxisAngle(v3.set(1,0,0),PI/2):null)
 }
 // Random lengths stay tied to the bed, never to playback time.
 course(x1,x2,y,z,h,d,c=ash,ao=1,l=1.57,fine=true){
  if(x2-x1<.02)return
  const n=Math.max(1,Math.round((x2-x1)/l)),w=(x2-x1)/n
  let cursor=x1
  for(let j=0;j<n;j++){
   const end=j===n-1?x2:x1+(j+.72+this.rand()*.56)*w
   if(fine)this.stone((cursor+end)/2,y,z,end-cursor-.002,h-.003,d,c,ao)
   else this.box((cursor+end)/2,y,z,end-cursor,h,d,c,STONE,ao)
   cursor=end
  }
 }
 finish(material,parent){
  const bundle=group(parent)
  for(const [g,a] of this.map){
   const geo=new T.InstancedBufferGeometry()
   geo.index=g.index
   for(const [name,v] of Object.entries(g.attributes))geo.setAttribute(name,v)
   geo.setAttribute('pig',new T.InstancedBufferAttribute(new Uint8Array(a.pig),3,true))
   geo.setAttribute('aux',new T.InstancedBufferAttribute(new Float32Array(a.aux),4))
   geo.instanceCount=a.pig.length/3
   geo.userData.solid=intact(g,a.mat)
   geo.userData.loops=g.userData.grid
   const obj=new T.InstancedMesh(geo,closedMaterial(material,geo),geo.instanceCount)
   if(obj.material!==material&&[1,4].includes(material.uniforms.domain.value))
    sliced.push([obj,material,obj.material])
   obj.instanceMatrix.array.set(a.mat)
   obj.frustumCulled=false
   bundle.add(obj)
  }
  this.map.clear()
  bundle.userData.total=this.total
  return bundle
 }
}

// Build a smaller draw list once. Positions, indices and vertex normals stay shared
// with the full building. The surviving instances retain their original draw order.
export function selectInstances(all,material,keep){
 const target=group()
 for(const child of all.children){
  const g=child.geometry,ms=child.instanceMatrix.array
  const ids=[]
  for(let i=0;i<child.count;i++){
   const n=i*16
   if(keep(ms[n+12],ms[n+13],ms[n+14],g.attributes.aux.array[i*4],ms,n,g))ids.push(i)
  }
  if(!ids.length)continue
  const take=(a,k)=>{
   const result=new a.constructor(k*ids.length)
   for(let i=0;i<ids.length;i++)for(let j=0;j<k;j++)result[i*k+j]=a[ids[i]*k+j]
   return result
  }
  const geo=new T.InstancedBufferGeometry()
  geo.index=g.index;geo.instanceCount=ids.length
  for(const [attr,v] of Object.entries(g.attributes)){
   const data=v.isInstancedBufferAttribute?new T.InstancedBufferAttribute(take(v.array,v.itemSize),v.itemSize,v.normalized):v
   geo.setAttribute(attr,data)
  }
  geo.userData.solid=g.userData.solid
  const m=new T.InstancedMesh(geo,closedMaterial(material,geo),ids.length)
  m.instanceMatrix.array.set(take(ms,16))
  m.frustumCulled=false;target.add(m)
 }
 return target
}
