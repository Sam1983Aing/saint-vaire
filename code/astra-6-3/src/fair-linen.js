import * as T from 'three'
import {vessels} from './vessels.js'
import {openBook} from './missal.js'
import {seed,ease,renderer,sin,cos,PI,TAU} from './base.js'

// In metres. The last few millimetres turn back toward the stone.
export function spread(){
 const pos=[],uv=[],idx=[],n=192,rows=8,bend=6,drop=12,roll=6
 const top=1.976,r=.0235,arc=PI*r*.5
 const last=rows+bend+drop
 const lower=new Float64Array(n+1),depth=new Float64Array(n+1)
 for(let j=0;j<=last+roll+1;j++){
  for(let i=0;i<=n;i++){
   const x=6.018*(i/n-.5)
   const flank=ease(2.47,3.009,Math.abs(x))
   const crest=sin(20.981*x+sin(3.1*x))+.28*cos(43*x-.31)
   const tulip=.011*(1+cos(TAU*x*24/6.018))
   const w=.171+flank*.068+tulip+.005*sin(7*x)
   let len=top*j/rows
   if(j<=rows){
    depth[i]=-.979+len
    lower[i]=.004
   }else if(j<=rows+bend){
    const f=(j-rows-.5)/bend
    len=top+arc*(j-rows)/bend
    lower[i]-=arc/bend*sin(f*PI/2)
    depth[i]+=arc/bend*cos(f*PI/2)
   }else if(j<=last){
    const f=(j-rows-bend-.5)/drop
    const angle=PI/2-f*(.117+.142*crest+.193*flank)
    len=top+arc+w*(j-rows-bend)/drop
    depth[i]+=cos(angle)*w/drop
    lower[i]-=sin(angle)*w/drop
   }else{
    const m=j-last
    const a=PI*(m-.5)/roll
    const returning=m>roll
    const ds=returning?.019:.0022*PI/roll
    len=top+arc+w+.0022*PI*Math.min(m/roll,1)+(returning?.019:0)
    lower[i]+=returning?ds:-cos(a)*ds
    depth[i]+=returning?0:-sin(a)*ds
   }
   pos.push(x,lower[i],depth[i])
   uv.push(x,len)
   const k=j*(n+1)+i
   if(i&&j)idx.push(k-n-2,k-1,k,k-n-2,k,k-n-1)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}
export function dress(s){
 const prev=s.rand;s.rand=seed(919)
 s.at(54.21,2.412,0,-PI/2,()=>{
  s.place(spread(),0,0,0,1,1,1,0xfff8e8,31)
  vessels(s)
  openBook(s)
 })
 s.rand=prev
}

// One square of plain weave. Each crossing consists of a narrow
// elliptical upper thread and the return of the thread below it.
export function weave(){
 const r=seed(3618),n=512,w=16
 const yarn=Array.from({length:64},()=>[.8+.167*r(),r(),.15*r(),r()])
 const p=new Uint8Array(n*n*4),h=new Float32Array(n*n)
 function strand([width,peak,bump,dye],s,t,top){
  const d=(t/32-peak+1.5)%1-.5
  const b=2*s/Math.min(.99,width*(1.+bump*Math.exp(-136*d*d)))
  const round=Math.sqrt(Math.max(0,1-b*b))
  const rise=.675+top*.325*cos(PI*(t%1-.5))
  return round*(rise+.045*sin(TAU*(3*t+.85*s+dye)))
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=(x+.5)/w,v=(y+.5)/w,a=u|0,b=v|0,k=x+y*n
  const sign=(a+b)%2?1:-1
  const warp=strand(yarn[a],u-a-.5,v,sign)
  const weft=strand(yarn[32+b],v-b-.5,u,-sign)
  h[k]=Math.max(warp,weft)
  p[4*k+2]=Math.min(255,h[k]*245)
  p[4*k+3]=yarn[warp>weft?a:32+b][3]*255
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const k=4*(x+y*n)
  const dx=h[(x+1)%n+y*n]-h[(x+n-1)%n+y*n]
  const dy=h[x+((y+1)%n)*n]-h[x+((y+n-1)%n)*n]
  const f=127/Math.hypot(dx,dy,.39)
  p[k]=128-f*dx;p[k+1]=128-f*dy
 }
 const map=new T.DataTexture(p,n,n)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.anisotropy=Math.min(16,renderer.capabilities.getMaxAnisotropy())
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.generateMipmaps=true;map.needsUpdate=true
 return map
}
export const embroidery=`
 #ifdef NAVE
 if(kind==31.||kind==27.){
  vec4 thread=texture2D(yarns,v/.0512);
  float crown=(thread.b-.497)*.41+(thread.a-.5)*.18+dot(thread.rg-.5,vec2(.196,.278));
  if(kind==31.){
   float x=abs(v.x);
   float drape=smoothstep(2.47,3.009,x);
   float hem=2.012914+.171+.068*drape+.011*(1.+cos(25.057*v.x))+.005*sin(7.*v.x)-v.y;
   float dist=min(hem,3.009-x);
   float edge=min(abs(x-2.417),abs(hem-.068));
   vec2 fw=fwidth(v);
   float fwHem=max(.00025,min(.119,max(fw.x,fw.y)));
   float wine=1.-smoothstep(.024-fwHem*.5,.024+fwHem*.5,edge);
   float gold=1.-smoothstep(.004-fwHem*.5,.004+fwHem*.5,abs(edge-.034));
   float needle=sin((x+v.y)*877.);
   float seam=1.-smoothstep(.0015,.0039+fwHem,abs(dist-.019));
   float small=1.-smoothstep(.005,.058,fwHem);
   float jewel=abs(fract(x*7.976+.5)-.5)+abs(hem-.068)*16.;
   float knot=1.-smoothstep(.212,.37,jewel);
   float stencil=1.-smoothstep(.062,.174,abs(jewel-.46));
   float pattern=(knot+stencil*.76)*small*wine;
   vec3 body=mix(A,vec3(.569,.099,.121),wine);
   vec3 dyed=mix(body,vec3(.976,.625,.208),max(gold,pattern));
   dyed*=1.-.291*seam*small*(.69+.31*needle);
   float fold=sin(20.981*v.x+sin(3.1*v.x))+.28*cos(43.*v.x-.31);
   float shade=1.-.193*smoothstep(2.01,2.19,v.y)*smoothstep(.233,1.14,-fold);
   float sheen=pow(1.-sat(dot(N,V)),3.);
   // Compress the peak as a group so the window keeps its colour.
   float peak=max(lit.r,max(lit.g,lit.b));
   float excess=max(0.,peak-.683);
   vec3 light=.906*lit*(1.-excess*excess/(peak*(excess+.363)));
   float base=length(vec2(P.x-54.725,P.z));
   shade*=.543+.457*smoothstep(.412,.596,base);
   vec2 clothPos=vec2(P.z,54.21-P.x);
   float cup=length(clothPos-vec2(-1.047,.19));
   float plate=length(clothPos-vec2(-.386,.43));
   shade*=.489+.511*smoothstep(.09,.164,cup);
   shade*=.386+.614*smoothstep(.118,.236,plate);
   vec2 a=clothPos-vec2(1.185,.344);
   vec2 book=abs(mat2(.98275,-.18493,.18493,.98275)*a)-vec2(.306,.217);
   shade*=.501+.499*smoothstep(-.014,.051,max(book.x,book.y));
   c=dyed*(light*shade*(.96+.082*chip+.065*grit)+.061*sheen);
   c+=dyed*vec3(.095,.063,.031)*reflected*(1.-thread.b);
  }
  c*=1.+crown;
 }
 #endif`

