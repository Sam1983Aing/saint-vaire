import * as T from 'three'
import {PI,sin,cos,seed} from './base.js'
import {end} from './engraving.js'
import {STONE,pale,ash} from './mason.js'

function height(u,s){
 // At the arris, match the north and south ends of the last transverse
 // arch. The web turns steeply at its edges to clear the tall lancet.
 const w=Math.abs(s)**6
 return 13.56+9.56*Math.sqrt(1-u*w)-.18*u*u-.22*u*(1-w)
}
function web(){
 const xyz=[],uv=[],idx=[]
 const L=24,A=22
 for(let j=0;j<=L;j++){
  const u=1-(j/L)**2
  for(let i=0;i<=A;i++){
   const p=2*i/A-1,s=p*(2-Math.abs(p))
   const a=PI/16*(1+s)
   xyz.push(6*u*sin(a),height(u,s),6*u*cos(a))
   uv.push(u,s)
   const k=j*(A+1)+i
   if(i&&j){
    idx.push(k-A-2,k-1,k-A-1)
    if(j<L)idx.push(k-A-1,k-1,k)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}
export function fan(s){
 const stream=s.rand
 for(let j=0;j<2*(8*16+1);j++)stream()
 s.rand=seed(4811)
 const g=web()
 for(let j=0;j<8;j++){
  s.at(end,0,0,j*PI/8,()=>{
   s.place(g,0,0,0,1,1,1,0xccab86,36,.891)
   if(!j)return
   const q=[]
   for(let k=0;k<=20;k++){
    const t=k/20,u=1-t*t
    q.push([0,height(u,1)-.108,6*u])
   }
   s.line(q,.183,pale,STONE,8)
  })
 }
 s.post(end,22.624,0,.514,.592,ash,STONE,.847,16)
 s.rand=stream
}
