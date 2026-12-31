import * as T from 'three'
import {PI,seed} from './base.js'
import {seats} from './measure.js'
import {bevel,OAK,BRASS} from './mason.js'
const mould=0x915a32,walnut=0x744024,hollow=0x5b3020,bolt=0x956335

// Three cusps on a single oak panel. Carry a continuous moulding from
// the foot of one side, round the springing and down to the other foot.
function cusps(){
 const half=[[.124,.204],[.124,.487],[.121,.52],[.109,.549],[.087,.57],
  [.063,.582],[.049,.602],[.076,.606],[.098,.626],[.105,.661],
  [.091,.703],[.056,.739],[.023,.761],[0,.79]]
 const line=half.concat(half.slice(0,-1).reverse().map(([x,y])=>[-x,y]))
 const pos=[],uv=[],idx=[],section=[[-.016,0],[-.011,.011],[-.006,.017],[.005,.018],[.014,.011],[.019,-.003]]
 for(let i=0;i<line.length;i++){
  const [x,y]=line[i],l=line[Math.max(i-1,0)],r=line[Math.min(line.length-1,i+1)]
  const h=r[1]-l[1],w=l[0]-r[0],length=Math.hypot(w,h)
  for(let j=0;j<section.length;j++){
   const [d,z]=section[j],k=pos.length/3,p=k-section.length
   pos.push(x+d*h/length,y+d*w/length,z)
   uv.push(j/5,i/(line.length-1))
   if(i&&j)idx.push(p-1,p,k-1,p,k,k-1)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(idx);geo.computeVertexNormals()
 return geo
}
export const relief=cusps()
export function panelling(s){
 const stream=s.rand
 s.rand=seed(748)
 for(const side of [-1,1])for(const x of seats)s.at(x,0,side*1.87,side===1?PI:0,()=>{
  s.place(bevel,0,.528,.071,.58,.654,.014,hollow,OAK,.929)
  for(const k of [-1,1]){
   s.place(bevel,k*.312,.526,.076,.076,.734,.039,walnut,OAK)
   s.place(relief,k*.142,0,.078,1,1,1,mould,OAK)
   for(const y of [.271,.794])s.orb(k*.312,y,.096,.014,.014,.007,bolt,BRASS,7)
  }
  s.place(bevel,0,.213,.079,.569,.039,.034,mould,OAK)
  s.place(bevel,0,.848,.079,.555,.088,.036,walnut,OAK)
  s.place(bevel,0,.817,.087,.563,.026,.028,mould,OAK)
 })
 s.rand=stream
}
