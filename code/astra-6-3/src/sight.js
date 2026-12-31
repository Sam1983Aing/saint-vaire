import * as T from 'three'
import {scene,time} from './base.js'
import {facade} from './screening.js'

// Cull complete instances in their parent space, leaving the shared geometry intact.
// Every draw list is rebuilt from the original order. Shadows use the complete set.
function packet(mesh,padding){
 const geo=mesh.geometry,n=mesh.count
 const bound=new Float32Array(n*6)
 const domain=mesh.material.uniforms.domain.value
 const district=domain===3
 const moving=district?new Float32Array(n*6):null
 const birth=district?new Float32Array(n):null
 const points=new T.Matrix4(),box=new T.Box3(),center=new T.Vector3(),half=new T.Vector3()
 geo.computeBoundingBox()
 mesh.computeBoundingSphere()
 for(let i=0;i<n;i++){
  mesh.getMatrixAt(i,points)
  box.copy(geo.boundingBox).applyMatrix4(points)
  box.getCenter(center);box.getSize(half).multiplyScalar(.5)
  const guard=padding+(center.y>49?2:0)
  center.toArray(bound,6*i)
  half.addScalar(guard).toArray(bound,6*i+3)
  if(district){
   // During emergence include both the flattened footprint and the final solid.
   // A branch contracts to its own root in both horizontal coordinates.
   const a=geo.attributes.aux.array,j=i*4
   birth[i]=a[j+3]
   box.min.y=Math.min(box.min.y,-.56)
   box.max.y=Math.max(box.max.y,-.56)
   if(a[j]===18)box.expandByPoint(center.set(a[j+1],-.56,a[j+2]))
   box.getCenter(center).toArray(moving,6*i)
   box.getSize(half).multiplyScalar(.5).addScalar(guard).toArray(moving,6*i+3)
  }
 }
 const source=[mesh.instanceMatrix,...Object.values(geo.attributes).filter(a=>a.isInstancedBufferAttribute)]
 const props=source.map(a=>({a,size:a.itemSize,original:a.array.slice()}))
 for(const a of source)a.setUsage(T.DynamicDrawUsage)
 const selected=Uint32Array.from({length:n},(_,i)=>i)
 function publish(count){
  mesh.count=count
  mesh.visible=count>0
  if(!count)return
  for(const {a,size,original} of props){
   if(count===n)a.array.set(original)
   else{
    let j=0
    for(let k=0;k<count;k++){
     const start=size*selected[k]
     for(let l=0;l<size;l++)a.array[j++]=original[start+l]
    }
   }
   a.clearUpdateRanges()
   a.addUpdateRange(0,count*size)
   a.needsUpdate=true
  }
 }
 return function select(planes,cover){
  if(!planes){
   if(mesh.count<n){
    for(let i=0;i<n;i++)selected[i]=i
    publish(n)
   }
   return
  }
  let count=0,different=false
  const t=time.value
  const screen=cover&&(district||domain===1||domain===2)
  item:for(let i=0,k=0;i<n;i++,k+=6){
   if(district&&t<birth[i]-.001)continue
   const b=district&&t<birth[i]+1.17?moving:bound
   const x=b[k],y=b[k+1],z=b[k+2]
   const w=b[k+3],h=b[k+4],d=b[k+5]
   for(let j=0,p=0;j<6;j++,p+=7){
    if(planes[p]*x+planes[p+1]*y+planes[p+2]*z+planes[p+3]+
       planes[p+4]*w+planes[p+5]*h+planes[p+6]*d<0)continue item
   }
   if(screen&&cover(x,y,z,w,h,d))continue
   if(selected[count]!==i){different=true;selected[count]=i}
   count++
  }
  if(different||mesh.count!==count)publish(count)
 }
}
export function sight(groups){
 const list=[]
 for(const root of groups)root.traverse(parent=>{
  if(!parent.isGroup)return
  const tests=parent.children.filter(m=>m.isInstancedMesh&&m.material.uniforms.domain&&m.count*(m.geometry.index?.count??m.geometry.attributes.position.count)>=1200)
   .map(m=>packet(m,m.material.uniforms.domain.value===1?.14:.031))
  if(tests.length)list.push({root,parent,tests})
 })
 const frustum=new T.Frustum(),pv=new T.Matrix4(),matrix=new T.Matrix4()
 const planes=new Float64Array(42)
 const previous=scene.onBeforeRender
 scene.onBeforeRender=function(renderer,stage,lens,target){
  previous.call(this,renderer,stage,lens,target)
  if(time.value<5.)return
  pv.multiplyMatrices(lens.projectionMatrix,lens.matrixWorldInverse)
  const t=time.value
  const cover=t>11.73&&t<22&&lens.position.x<-.46?facade(lens.position,t>=20.15):null
  for(const {root,parent,tests} of list){
   if(!root.visible)continue
   frustum.setFromProjectionMatrix(matrix.multiplyMatrices(pv,parent.matrixWorld))
   for(let j=0;j<6;j++){
    const {normal:v,constant}=frustum.planes[j]
    v.toArray(planes,j*7)
    planes[j*7+3]=constant
    planes[j*7+4]=Math.abs(v.x)
    planes[j*7+5]=Math.abs(v.y)
    planes[j*7+6]=Math.abs(v.z)
   }
   for(const test of tests)test(planes,cover)
  }
 }
 return ()=>{for(const {tests} of list)for(const test of tests)test(null)}
}
