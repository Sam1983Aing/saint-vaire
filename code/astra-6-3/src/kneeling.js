import * as T from 'three'
import {seed} from './base.js'
import {seats} from './measure.js'

// The corner seam is pulled around the wadding, then turns under the
// edge. There are two shallow depressions on top of each pad.
function cushion(depth){
 const pos=[],uv=[],idx=[]
 const contour=[[0,.017],[.004,.009],[.015,.002],[.038,0],[.045,.004],[.049,.001],
  [.053,.002],[.058,.009],[.063,.019],[.067,.05],[.07,.13]]
 const loops=16
 const zList=[.323,.205,.109,0,-.109,-.205,-.323]
 for(let r=0;r<contour.length;r++){
  for(let i=0;i<loops;i++){
   const [y,inset]=contour[r]
   const sign=i<8?1:-1
   const n=i%8,edge=n===7
   const x=sign*(edge?0:.162-inset-(n===0||n===6?.015:0))
   const z=sign*(edge?-.365+inset:zList[n]*(1-inset*2.21))
   const dip=r>8?depth*Math.exp(-(((Math.abs(z)-.114)/.069)**2+(x/.083)**2)):0
   pos.push(x,y-dip,z)
   uv.push(x,z)
   if(r>0){
    const j=r*loops+i,k=r*loops+(i+1)%loops
    idx.push(j-loops,k-loops,j,k-loops,k,j)
   }
  }
 }
 const l=(contour.length-1)*loops
 for(let j=0;j<loops;j++){
  const k=pos.length/3
  pos.push(0,.067,0);uv.push(0,0)
  idx.push(l+j,l+(j+1)%loops,k)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}
const kneeler=[cushion(.008),cushion(.016)]
export function pads(s){
 const saved=s.rand,r=seed(4825)
 s.rand=seed(4434)
 const shades=[0x853833,0x973f2d,0x773334,0x653534,0x365958]
 for(const side of [-1,1])for(const x of seats){
  if(x<10)continue
  for(let i=0;i<4;i++){
   if(r()<.061)continue
   const hue=shades[Math.floor(r()*4.297)]
   s.at(x-.485+(r()-.5)*.036,.192,side*(3.49+(i-1.5)*.751),.064*(r()-.5),()=>{
    s.place(kneeler[(Math.round(10*x)+i)%2],0,0,0,1,.769+r()*.252,1,hue,27)
   })
  }
 }
 s.rand=saved
}
export const cloth=`
 #ifdef NAVE
 if(kind==27.){
  vec2 p=abs(v);
  vec2 corner=max(p-vec2(.104,.292),0.);
  float border=.041-length(corner);
  float threads=texture2D(rnd,v*1.24).r-.5;
  float fade=1.-smoothstep(.002,.012,fwidth(border));
  float stitch=sin(690.*(v.x+v.y));
  float piping=1.-smoothstep(.001,.0031,abs(border));
  float wear=gauss(length(vec2(v.x+.026*chip,p.y-.112+.009*grit)*9.7));
  float k=.809+.117*detail.w+.372*threads+.089*grit;
  c=c*k+vec3(.026,.032,.028)*wear;
  c+=vec3(.184,.129,.047)*piping*sky*fade*(.74+.37*stitch);
 }
 #endif`
