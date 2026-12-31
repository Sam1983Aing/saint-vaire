import * as T from 'three'
import {PI,TAU,cos,sin,V,seed} from './base.js'
import {bevel,bronze,BRASS,gilt,GOLD,OAK} from './mason.js'
const axis=V(0,0,1),lapis=0x193450,wine=0x74251d,blue=0x193975,celadon=0x185452,pair=[-1,1]

// A petal seen in section. The raised rim turns down inside the cell.
function petal(){
 const pos=[],uv=[],idx=[]
 const course=[[1.09,-.031],[1.03,.002],[.921,.014],[.774,.013],[.686,-.008]]
 const n=20
 for(let j=0;j<course.length;j++){
  const [r,z]=course[j]
  for(let i=0;i<n;i++){
   const a=TAU*i/n
   pos.push(r*sin(a)*(.81+.29*cos(a)),r*cos(a),z)
   uv.push(i/n,j/4)
   if(j){
    const k=j*n+i,m=j*n+(i+1)%n
    idx.push(k-n,k,m-n,k,m,m-n)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}
const cell=petal()
function flower(s,n,k,hue){
 s.orb(0,0,.001,.343,.343,.032,lapis,29,24)
 s.ring(0,0,.012,.354,.018,gilt,GOLD,40)
 s.ring(0,0,.004,.389,.028,gilt,GOLD,40)
 s.ring(0,0,.006,.429,.011,bronze,BRASS,40)
 for(let i=0;i<n;i++){
  const angle=i*TAU/n,x=sin(angle),y=cos(angle)
  const q=new T.Quaternion().setFromAxisAngle(axis,-angle)
  const radius=.654/n
  s.place(cell,x*.196,y*.196,.041,radius,.118,1,gilt,GOLD,1,q)
  s.orb(.218*x,.218*y,.037,radius*.449,radius*.449,.012,hue,30,10)
  s.orb(.327*x,.327*y,.031,.016,.016,.011,bronze,BRASS,8)
 }
 s.ring(0,0,.047,.102,.018,gilt,GOLD,20)
 s.orb(0,0,.049,.089,.089,.04,k?blue:wine,30,16)
}

// The central wheel has the same twelve divisions as the west window.
export function frontal(s){
 const prior=s.rand
 for(let j=0;j<20;j++)prior()
 s.rand=seed(533)
 s.place(bevel,0,1.552,2.831,5.414,.987,.073,0x482317,OAK)
 for(const y of [1.112,2.012]){
  s.place(bevel,0,y,2.876,5.44,.059,.055,gilt,GOLD)
  s.place(bevel,0,y+(y>1.55?.063:-.063),2.878,5.47,.044,.037,bronze,BRASS)
 }
 for(let j=-2;j<=2;j++){
  const k=Math.abs(j),n=[12,8,6][k],hue=[wine,celadon,wine][k]
  const x=j*1.047
  s.place(bevel,x,1.563,2.87,.978,.869,.028,lapis,29)
  s.at(x,1.563,2.884,0,()=>flower(s,n,k,hue),1.-.046*k)
  for(const a of pair)for(const b of pair){
   const y=1.563+b*.346
   s.place(bevel,x+a*.396,y,2.889,.097,.097,.021,gilt,GOLD,1,new T.Quaternion().setFromAxisAngle(axis,PI/4))
   s.orb(x+a*.396,y,2.904,.031,.031,.02,hue,30,8)
  }
 }
 for(let j=-3;j<=2;j++){
  const x=1.047*(j+.5)
  s.post(x,1.11,2.89,.039,.911,bronze,BRASS,1,8)
  for(const y of [1.158,1.231,1.898,1.979])s.post(x,y,2.89,.067,.029,gilt,GOLD,1,8)
 }
 s.rand=prior
}
