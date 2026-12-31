import * as T from 'three'

// Trace each edge in the original sheet coordinates. The three panels
// must meet at the very same point even at the end of a torn edge.
function value(t,k){
 const v=i=>{
  let n=Math.imul(i+2307,271231)+Math.imul(k,154891)
  n=Math.imul(n^(n>>>14),0x45d9f3b)
  return ((n^(n>>>15))>>>0)/4294967296-.5
 }
 const a=Math.floor(t),f=t-a
 return v(a)+(v(a+1)-v(a))*f*f*(3-2*f)
}
function cut(t,k){
 const central=value(t*.31,k)*.105+value(t*1.21,k+31)*.049+value(t*4.8,k+95)*.027
 const pulled=value(t*15.8,k+21)
 const w=k===1||k===2?.59:1
 return (.044+central+pulled*.019-Math.pow(Math.max(0,pulled*2),11)*.021)*w
}
export function perimeter(g,plate){
 const {position:P}=g.attributes
 const xyz=Array.from(P.array),uv=Array.from(g.attributes.uv.array),faces=[],peripheral=[]
 const add=(x,y,z)=>{
  const id=xyz.length/3
  xyz.push(x,y,z)
  uv.push((x-plate.x)/plate.w,1-(z-plate.z)/plate.h)
  return id
 }
 function mask(i){
  const x=xyz[i*3],z=xyz[i*3+2]
  return (x===-8?1:x===132?2:0)|(z===-76?4:z===20?8:0)
 }
 function edge(i){
  const x=xyz[3*i],z=xyz[3*i+2]
  // Carry the tear through the outer half-unit so the first points
  // along either side of a corner cannot double back over one another.
  if(x< -7.5)xyz[3*i]+=(1-2*(x+8))*cut(z,0)
  if(x>131.5)xyz[3*i]-=(1-2*(132-x))*cut(z,1)
  if(z< -75.5)xyz[3*i+2]+=(1-2*(z+76))*cut(x,2)
  if(z>19.5)xyz[3*i+2]-=(1-2*(20-z))*cut(x,3)
  xyz[3*i+1]=0
 }
 // Keep the original interior sampling. Split boundary triangles only.
 // Every open edge also gets a narrow continuous cross-section.
 function split(a,b,center){
  if(!(mask(a)&mask(b))){faces.push(a,b,center);return}
  const x=xyz[a*3],z=xyz[a*3+2],dx=xyz[b*3]-x,dz=xyz[b*3+2]-z
  let last=a
  for(let k=1;k<=8;k++){
   const next=k===8?b:add(x+dx*k/8,0,z+dz*k/8)
   faces.push(last,next,center)
   peripheral.push(last,next)
   last=next
  }
 }
 const list=g.index.array
 for(let k=0;k<list.length;k+=3){
  const a=list[k],b=list[k+1],c=list[k+2]
  if((mask(a)&mask(b))|(mask(b)&mask(c))|(mask(c)&mask(a))){
   const mid=add((P.getX(a)+P.getX(b)+P.getX(c))/3,0,(P.getZ(a)+P.getZ(b)+P.getZ(c))/3)
   split(a,b,mid);split(b,c,mid);split(c,a,mid)
  }else faces.push(a,b,c)
 }
 for(let i=0;i<xyz.length/3;i++)edge(i)
 const base=new Map()
 function bottom(i){
  if(!base.has(i)){
   const x=xyz[i*3],z=xyz[i*3+2]
   base.set(i,add(x,-.09-.006*value((x+z)*7.9,151),z))
  }
  return base.get(i)
 }
 for(let j=0;j<peripheral.length;j+=2){
  const a=peripheral[j],b=peripheral[j+1],c=bottom(a),d=bottom(b)
  faces.push(b,a,c,b,c,d)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(faces)
 return geo
}
