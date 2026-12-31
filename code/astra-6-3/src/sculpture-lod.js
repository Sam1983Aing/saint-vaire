import * as T from 'three'
// Walk every third ring on the smallest detail and retain the original
// normals at its samples. Preserve both ends of each carving.
function web(original){
 const [w,h]=original.userData.loops
 const small=w<40
 const rows=Math.ceil(h/(small?2:3)),cols=Math.ceil(w/(small?2:3))
 const vertex=(i,j)=>w*Math.round(h*j/rows)+Math.round(w*(i%cols)/cols)%w
 const idx=[]
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const a=vertex(i,j),b=vertex(i+1,j),c=vertex(i,j+1),d=vertex(i+1,j+1)
  idx.push(a,b,c,b,d,c)
 }
 const g=new T.InstancedBufferGeometry()
 for(const [key,attr] of Object.entries(original.attributes))g.setAttribute(key,attr)
 g.instanceCount=original.instanceCount
 g.setIndex(idx)
 // On the first full frame each new point shares its closest old
 // position and normal. Only the old triangles span any area then.
 const {position,normal,uv}=g.attributes
 const p=new Float32Array(3*position.count),n=new Float32Array(4*position.count)
 for(let j=0;j<=h;j++)for(let i=0;i<w;i++){
  const k=j*w+i,l=vertex(Math.round(i*cols/w),Math.round(j*rows/h))
  for(let a=0;a<3;a++){
   p[3*k+a]=position.array[3*l+a]
   n[4*k+a]=normal.array[3*l+a]
  }
  n[4*k+3]=uv.array[2*l]
 }
 original.setAttribute('anchor',new T.BufferAttribute(p,3))
 original.setAttribute('relief',new T.BufferAttribute(n,4))
 return g
}
export function carvingDistance(s){
 const changes=[]
 let nearMat
 for(const mesh of s.children){
  const g=mesh.geometry
  if(!g.userData.loops)continue
  const m=mesh.material
  nearMat??=new T.ShaderMaterial({uniforms:m.uniforms,defines:{...m.defines,SUBDIVIDE:1},side:m.side,
   vertexShader:m.vertexShader,fragmentShader:m.fragmentShader})
  mesh.material=nearMat
  changes.push([mesh,g,web(g),m])
 }
 return t=>{
  const use=t>=17.912
  for(const [m,near,far,farMat] of changes){
   m.geometry=use?near:far
   m.material=use?nearMat:farMat
  }
 }
}
