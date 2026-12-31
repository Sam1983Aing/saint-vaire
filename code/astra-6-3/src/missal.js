import * as T from 'three'
import {seed,tex,sin,cos} from './base.js'
import {gilt,GOLD,bevel} from './mason.js'
import {family,painter} from './engraving.js'

// A quire viewed edge on. The leaf curves toward the sewn spine and the
// fore edge rolls out as the pages beneath it become progressively splayed.
function quire(side){
 const pos=[],uv=[],idx=[],n=32
 const point=(x,y,z,u,v)=>{pos.push(x*side,y,z);uv.push(u,v)}
 for(let j=0;j<4;j++){
  for(let i=0;i<=n;i++){
   const t=i/n
   const h=.036+.049*(1-Math.exp(-9*t))-.022*t-.011*t*t
   const x=.286*t
   point(x+(j===0||j===3?.006*t:0),j===0||j===3?.011:h,j<2?.203:-.203,.5*(1+side*t),j<2?0:1)
   const k=j*(n+1)+i
   if(i&&j)idx.push(k-n-2,k-1,k,k-n-2,k,k-n-1)
  }
 }
 const end=n+1
 idx.push(n,n+end,n+2*end,n,n+2*end,n+3*end)
 if(side===1)idx.reverse()
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals();return g
}
export function openBook(s){
 const binding=0x681e1c
 s.at(1.185,.0039,.344,-.186,()=>{
  for(let a of [-1,1]){
   s.place(bevel,a*.154,.006,0,.304,.012,.434,binding,28)
   s.place(quire(a),0,0,0,1,1,1,0xf2d69a,32)
   for(let b of [-1,1]){
    s.place(bevel,a*.274,.012,b*.191,.054,.004,.046,gilt,GOLD)
    s.orb(a*.299,.012,b*.204,.004,.003,.004,gilt,GOLD)
   }
  }
  s.place(bevel,0,.007,0,.037,.014,.429,binding,28)
  s.link([.004,.041,.204],[-.018,.0028,.237],.0049,binding,28)
  s.box(-.031,.0026,.29,.019,.002,.112,binding,28,1,0,0,-.21)
 })
}
export function folio(){
 const {g,c,line,circle,rect,flower}=painter(1024,768)
 const ink='#412c29',red='#9f2522',navy='#1d406b',gold='#de9436'
 const r=seed(981)
 rect(0,0,1024,768,0,ink,'#ffe4b0')
 for(let page=0;page<2;page++){
  g.save();g.translate(page*512,0)
  for(const [d,color] of [[34,navy],[39,gold],[46,red]])rect(d,d,512-2*d,768-2*d,2,color)
  for(const x of [39,473])for(const y of [39,729]){
   circle(x,y,19,2,red,navy)
   flower(x,y,18,8,.73,gold)
  }
  for(const x of [39,473])for(let j=0;j<16;j++){
   const y=77+j*41
   circle(x,y,7,2,navy,gold)
   line(x,y-15,x+(j%2?8:-8),y-20,2,red)
  }
  for(let row=0;row<27;row++){
   const y=81+row*23
   for(const x of [64,263]){
    line(x,y+5,x+184,y+5,.62,'#c49b74')
    let i=x+(row<5&&x===64?117:0)
    const limit=x+184-(row%9===8?85*r():0)
    const color=(row%9===0||row%9===1&&x===263)?red:ink
    while(i<limit-7){
     const h=6+5*r(),d=.7+3*r()
     line(i+2,y-h,i,y,2.3,color)
     line(i+1,y-6,i+d+3,y-8,1.75,color)
     line(i,y,i+4,y+1,1.75,color)
     if(r()<.21)line(i,y-5,i+2,y-16,2,color)
     i+=d+3.8+(r()<.22?6.2:0)
    }
   }
  }
  rect(64,64,104,104,5,gold,page?red:navy)
  rect(69,69,94,94,1.5,'#ffe5ac')
  g.fillStyle='#ffe09c';g.font='italic 100px '+family
  g.textAlign='center';g.fillText(page?'V':'S',114,150)
  for(const x of [76,155])for(const y of [77,155])circle(x,y,4,2,gold)
  g.restore()
 }
 return tex(c,8)
}
export const script=`
 #ifdef NAVE
 if(kind==32.){
  vec3 page=texture2D(bookMap,v).rgb;
  float trough=1.-smoothstep(.0,.113,abs(v.x-.5));
  float ends=min(v.y,1.-v.y);
  float leaves=sin(1840.*P.y);
  float close=1.-smoothstep(.0003,.003,fwidth(P.y));
  float margin=min(ends,min(v.x,1.-v.x));
  float edge=1.-smoothstep(.0001,.002,margin);
  vec3 gutter=vec3(.96,.769,.402)*(.819+.194*close*leaves);
  vec3 key=(lit+.072)/(.943+.563*lit);
  c=mix(page,gutter,edge)*key*(1.-.37*trough);
 }
 #endif`

