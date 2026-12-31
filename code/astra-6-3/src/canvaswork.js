import * as T from 'three'
import {stall} from './market.js'
import {sin,cos,PI,TAU,seed} from './base.js'
import {OAK,BRASS} from './mason.js'

// Develop the cloth one fixed-length section at a time. The direction changes
// at the rail. The selvage, stripes and hem all live in the unbent coordinates.
export const awningWidth=.918
export function cutCloth(){
 const strips=9,cross=8,W=strips*cross,N=18,curve=7,hem=7
 const positions=[],uv=[],idx=[]
 const y=new Float64Array(W+1),z=new Float64Array(W+1),arc=new Float64Array(W+1)
 let edge
 for(let j=0;j<=N+curve+hem;j++){
  for(let i=0;i<=W;i++){
   const x=i/W,q=i/cross,edgePull=sin(x*PI)
   let ds=0,angle=0
   if(j>0&&j<=N){
    const u=(j-.5)/N
    angle=.323+.243*(1-2*u)+(.062+.024*cos(2*TAU*q+.51))*edgePull*cos(u*PI)
    ds=1.83/N
   }else if(j>N&&j<=N+curve){
    angle=.08+(PI/2-.08)*(j-N-.5)/curve
    ds=.108/curve
   }else if(j>N+curve){
    const h=(j-N-curve-.5)/hem
    angle=PI*.5+.159*sin(q*TAU+1.49*h)+.084*edgePull*h
    ds=(.176+.108*(.5-.5*cos(TAU*q)))/hem
   }
   y[i]-=sin(angle)*ds
   z[i]+=cos(angle)*ds
   arc[i]+=ds
   const u=arc[i]
   positions.push(x-.5,y[i],z[i])
   uv.push(q,u)
   const k=j*(W+1)+i
   if(j&&i)idx.push(k-W-2,k-1,k,k-W-2,k,k-W-1)
  }
  if(j===N+curve)edge=[y[0],z[0]]
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx)
 g.computeVertexNormals()
 g.userData.edge=edge
 return g
}
const sheet=cutCloth()
export function tailorShop(s,x,z,w,depth,color){
 const W=w*awningWidth,h=3.187,d=depth*.5
 const state=s.rand
 // Keep the rest of the district on the same sequence as the plain canopy.
 for(let i=0;i<36;i++)state()
 s.rand=seed(Math.trunc(8971*x+3037*z))
 const oak=0x583b26,iron=0x513426
 s.place(sheet,0,h,d,W,1,1,color,21)
 const [dy,dz]=sheet.userData.edge
 for(const a of [-1,1]){
  const p=(.5*W-.086)*a
  const bar=[p,h+dy+.002,d+dz-.078]
  s.link([p,h-.109,d],bar,.039,oak,OAK,7)
  s.link([p,h-1.057,d],bar,.031,iron,OAK,7)
  s.box(p,h-.57,d+.088,.107,1.13,.159,oak,OAK)
  for(const b of [-1,1])s.orb(p,h-.57+b*.463,d+.17,.032,.032,.026,0xaf8542,BRASS,6)
  s.orb(p+.105*a,h+dy+.012,d+dz-.075,.059,.059,.059,0xa17e48,BRASS,7)
 }
 s.link([-.5*W-.036,h+dy+.009,d+dz-.078],[.5*W+.036,h+dy+.009,d+dz-.078],.038,oak,OAK,12)
 s.box(0,h-.036,d+.048,W+.124,.136,.114,oak,OAK)
 stall(s,x,z,w,depth,color)
 s.rand=state
}

export const linen=`
 #ifdef FRONTAGE
 if(kind==21.){
  vec2 uv=v;
  float hem=2.114+.054*(1.-cos(6.2831853*uv.x))-uv.y;
  vec2 fw=fwidth(uv);
  float w=max(.0005,fw.x*.6);
  float cream=smoothstep(-w*3.14,w*3.14,-sin(3.141593*uv.x));
  cream=mix(cream,.49,smoothstep(.45,1.1,w));
  vec3 ochre=vec3(.771,.501,.188);
  vec3 col=mix(paint,vec3(.841,.757,.594),cream);
  float seam=1.-smoothstep(.001,.009+fw.x,abs(fract(uv.x+.5)-.5));
  float piping=gauss((hem-.034)/(.009+fw.y));
  float selvedge=gauss((min(v.x,9.-v.x)-.053)/(.019+fw.x));
  float finish=(1.-smoothstep(.014,.119,fw.x+fw.y));
  col=mix(col,ochre,finish*max(piping,selvedge));
  col*=1.-.179*seam*finish;
  float warp=sin(v.x*872.)*sin(v.y*1144.);
  float weave=1.-smoothstep(.00084,.0036,fw.x+fw.y);
  col*=1.+.086*weave*warp;
  c=col*(.981+.039*noise(v*8.));
  c+=.049*pow(1.-abs(dot(V,N)),3.);
 }
 #endif
`
