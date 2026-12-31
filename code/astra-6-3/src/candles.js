import * as T from 'three'
import {PI,TAU,cos,sin,seed} from './base.js'
import {FLAME} from './mason.js'

function wax(n){
 const pts=[],uv=[],idx=[]
 const rim=[[0,.056],[.05,.058],[.911,.057],[.973,.058],[.991,.056],[1,.051],[.979,.044],[.957,.034],[.95,.027],[.947,.001]]
 for(let j=0;j<rim.length;j++){
  const [h,r]=rim[j]
  for(let i=0;i<n;i++){
   const a=TAU*i/n
   const height=h+(.013*sin(3*a)+.007*sin(5*a+1.37)+.007*cos(7*a))*(j===4||j===5?1:j===3||j===6?.55:0)
   const b=r+.001*sin(3*a+.7*h)
   pts.push(b*sin(a),height,b*cos(a))
   uv.push(i/n,height)
   if(!j)continue
   const u=j*n+i,v=j*n+(i+1)%n
   idx.push(u-n,v-n,u,v-n,v,u)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}
const beeswax=wax(16)
const flame=new T.LatheGeometry([[.002,0],[.013,.047],[.021,.109],[.027,.18],[.029,.249],[.028,.331],[.024,.426],[.013,.643],[.001,1]].map(p=>new T.Vector2(...p)),12)
const run=new T.LatheGeometry([[.0001,0],[.0044,.019],[.0064,.05],[.007,.097],[.0061,.153],[.0043,.197],[.0038,.265],[.0046,.433],[.0038,.67],[.0046,.859],[.007,.959],[.006,1]].map(p=>new T.Vector2(...p)),7)
const runPoint=run.attributes.position
for(let i=0;i<runPoint.count;i++){
 const v=runPoint.getY(i)
 runPoint.setX(i,runPoint.getX(i)+.00179*sin(10.52*v))
 runPoint.setZ(i,runPoint.getZ(i)+.00128*cos(7.71*v+.211))
}
run.computeVertexNormals()
const filament=0x241311
export function candle(s,x,y,z,h=.33){
 const stream=s.rand,r=seed(stream()*2**31)
 for(let j=0;j<3;j++)stream()
 s.rand=r
 const a=TAU*r(),w=.889+.156*r()
 s.at(x,y,z,a,()=>{
  // A simpler stem for each of the high pendant lights.
  if(h>.4){
   s.place(beeswax,0,0,0,w,h,w,0xffe4af,33)
   for(let j=0;j<4;j++){
    const b=j*1.57+r(),d=h*(.046+r()**2*.24)
    const x=.0559*w*sin(b),z=.0559*w*cos(b)
    const r0=.692+.46*r()
    s.place(run,x,h*.98-d,z,r0,d,r0,0xffe9b4,34)
   }
   s.link([0,h*.932,0],[.005,h+.025,-.004],.0028,filament,28,6)
  }else s.post(0,0,0,.052,h,0xffdea1,33,1,8)
  s.place(flame,.004,h+.009,-.004,1.01+r()*.157,.148+r()*.027,1.,0xffb344,FLAME)
 })
 s.rand=stream
}
export const dancing=`
 #ifdef NAVE
 if(aux.x==6.){
  float phase=6.283*aux.w;
  float f=.61*sin(t*9.315+phase)+.39*sin(t*17.75-4.95*phase);
  float q=uv.y*uv.y;
  pt.x+=q*.019*f;
  pt.z+=q*.009*cos(t*6.5+phase);
  pt.y+=q*.097*f;
 }
 #endif`
export const candlelight=`
 #ifdef NAVE
 if(kind==33.||kind==34.){
  float top=kind==34.?.814+.164*v.y:clamp(v.y,0.,1.);
  float rim=pow(1.-sat(dot(V,N)),2.);
  float wax=.61+.053*grit+.103*chip+.123*sky;
  float glow=exp(-9.*(1.-top));
  float through=.22*dotL+.17*rim;
  float foot=.79+.21*smoothstep(.0,.18,top);
  c=A*(wax*foot+through)*mix(vec3(.896,.922,1.),lit,.211);
  c+=vec3(.59,.344,.126)*glow;
 }
 if(kind==6.){
  float hot=gauss((v.y-.32)/.281);
  float edge=1.-abs(dot(V,N));
  float tip=smoothstep(.47,1.,v.y);
  float blue=1.-smoothstep(.0,.157,v.y);
  float phase=6.283*detail.w;
  float power=1.+.041*sin(t*9.315+phase)+.026*sin(t*17.75-4.95*phase);
  vec3 fire=mix(vec3(1.,.693,.256),vec3(1.,.997,.81),hot*(1.-.71*edge));
  fire=mix(fire,vec3(.944,.325,.121),.82*tip);
  c=power*mix(fire,vec3(.397,.431,.664),.923*blue);
 }
 #endif`

