import * as T from 'three'
import {seed,cos,sin,TAU,V,u,shader,ease,clamp} from './base.js'
import {beam,shared} from './light.js'
import {STONE} from './mason.js'


// A shallow, folded blade. Local Z runs from the stem to the tip.
function leaf(){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([
  0,0,0, -.32,.043,.36, -.24,.032,.71, 0,-.089,1,
  .227,.058,.73, .32,.051,.35, 0,-.029,.49
 ],3))
 g.setAttribute('uv',new T.Float32BufferAttribute([0,0,-1,.36,-.7,.71,0,1,.7,.73,1,.35,0,.49],2))
 g.setIndex([0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6])
 g.computeVertexNormals()
 return g
}
const blade=leaf()
const vs=`
 uniform float t;
 uniform vec3 pivot;
 uniform float bud;
 attribute vec4 dye;
 varying vec2 v;
 varying vec3 world,tone,n;
 varying float facing;
 void main(){
  v=uv;
  mat3 m=mat3(instanceMatrix);
  n=normalize(m*normal);
  vec3 a=instanceMatrix[3].xyz;
  float k=smoothstep(bud,bud+1.16,t);
  float az=t*2.35-dot(a.xz,vec2(.69,.38));
  float flex=(.55+.45*sin(az*.331))*(.84+.16*sin(az*.741));
  vec3 d=m*position;
  d.y+=dye.w*.049*position.z*flex*sin(4.5*t+az+dye.y*26.);
  world=a+d;
  world.xz+=vec2(.061,.023)*sin(az)*flex;
  world=pivot+(world-pivot)*k;
  tone=mix(vec3(.76,.619,.389),dye.rgb,smoothstep(bud+.21,bud+1.33,t));
  facing=.63+.37*dye.w;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }`
const fs=beam+`
 varying vec3 tone,n;
 varying float facing;
 void main(){
  vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);
  vec3 V=cameraPosition-world;
  float dst=length(V);
  float nd=dot(N,sun);
  float shade=direct(world,sun*.91);
  float L=.528+.105*N.y+.539*max(nd,0.)*shade;
  L+=.38*max(-nd,0.)*shade;
  float transmission=pow(max(0.,-dot(V/dst,sun)),4.);
  vec3 c=tone*facing*L;
  c+=vec3(.41,.248,.057)*(.106+.894*transmission)*shade;
  c*=.84+.18*v.y+.076*abs(v.x);
  float vein=(1.-smoothstep(.008,.066,abs(v.x)))*(1.-smoothstep(.01,.16,fwidth(v.x)));
  float lines=abs(fract((v.y-.26*abs(v.x))*5.+.25)-.5);
  float ribs=(1.-smoothstep(.016,.058,lines))*(1.-smoothstep(.008,.05,fwidth(v.x)));
  c+=vec3(.155,.149,.07)*(vein+.31*ribs);
  c=mix(c,vec3(.977,.858,.74),1.-exp(-dst*.0038));
  gl_FragColor=vec4(c+speck(),1.);
 }`

const palette=[[.432,.564,.194],[.61,.591,.194],[.357,.473,.222],[.73,.46,.139],[.541,.571,.164]]
const wood=0x684635
export function linden(s,{x,z,h:H},index){
 const r=seed(index*354521+374),angle=r()*TAU
 const pig=palette[Math.floor(r()*palette.length)]
 const brown=0x57392d
 s.plant(x,z,H)
 const pivot=V(x,-.56,z)
 s.root=pivot
 const point=(a,R,y)=>V(x+H*R*cos(a),H*y-.56,z+H*R*sin(a))
 const link=(a,b,w,ratio=.58,n=5,c=wood)=>{
  const end=b.clone().lerp(a,-.026)
  s.link(a.toArray(),end.toArray(),w*H,c,18,n,ratio)
 }
 const rr=H*.0901
 s.post(x,-.587,z,rr,.065,0x402d20,STONE,1,20)
 for(let j=0;j<16;j++){
  const t=j*TAU/16
  s.box(x+rr*sin(t),-.525,z+rr*cos(t),rr*.39,.109,.132,0x98816a,STONE,.83,0,0,t)
 }
 const height=t=>point(angle+.79*t,t*(.012+.025*sin(t*6)),t)
 let y=0
 for(const end of [.064,.29,.45,.61,.73,.908]){
  const w=t=>(.029-.028*t)+(t===0?.021:0)
  link(height(y),height(end),w(y),w(end)/w(y),9,brown)
  y=end
 }
 const bark=seed(433+index)
 for(let j=0;j<7;j++){
  const a=angle+j*2.39
  const knee=point(a,.029+bark()*.008,.025+bark()*.019)
  link(point(a,.009,.08+.08*bark()),knee,.014,.71,6,brown)
  link(knee,point(a-.17,.066+bark()*.012,-.003),.011,.44,6,brown)
 }
 const count=12*4*4*27
 const g=new T.InstancedBufferGeometry()
 for(const name in blade.attributes)g.setAttribute(name,blade.attributes[name])
 g.setIndex(blade.index)
 const tint=new Float32Array(count*4)
 g.setAttribute('dye',new T.InstancedBufferAttribute(tint,4))
 g.instanceCount=count
 const mat=shader(fs,{...shared,pivot:u(pivot),bud:u(s.startAt)},vs)
 const crown=new T.InstancedMesh(g,mat,count),M=new T.Matrix4(),rot=new T.Euler()
 let n=0
 for(let j=0;j<12;j++){
  const d=j/12,a=angle+2.4*j+r()*.33,level=.28+.503*d
  const width=(.155+.034*r())*(1-d*d*.87)
  const start=height(level)
  const fork=point(a+.147,width*.65,level+.058)
  const tip=point(a,width,level+.163)
  link(start,fork,.012-.005*d,.66,6)
  link(fork,tip,.008-.003*d,.46)
  for(let k=0;k<4;k++){
   const b=a+k*2.399
   const source=k?fork.clone().lerp(tip,.25+r()*.39):tip
   const L=source.clone().addScaledVector(V(.087*cos(b),r()*.093+.035,.087*sin(b)),H)
   link(source,L,.0043,.28)
   for(let m=0;m<4;m++){
    const q=m*2.38+b
    const drift=V(cos(q)*.052,.062*r()-.012,sin(q)*.052)
    const base=L.clone().addScaledVector(drift,H)
    link(L,base,.0016,.17,4)
    const fade=.63+.38*r()+.119*d+.091*cos(q)
    const gold=.047*r()+.05*r()
    for(let l=0;l<27;l++){
     const w=l*2.4+r()*.45
     const spread=H*(.009+.044*r()),u=base.x+spread*cos(w),v=base.z+spread*sin(w)
     const Y=base.y+H*(r()-.57)*.084
     const len=.089+H*(.012+.011*r())
     rot.set(.2+(r()-.5)*1.53,w+1.57,(r()-.5)*1.61,'YXZ')
     M.makeRotationFromEuler(rot).multiplyScalar(len)
     M.elements[15]=1
     crown.setMatrixAt(n,M.setPosition(u,Y,v))
     const f=fade*(.88+.18*r())
     tint.set([(pig[0]+gold)*f,pig[1]*f,pig[2]*f,.43+.57*r()],4*n++)
    }
   }
  }
 }
 crown.boundingSphere=new T.Sphere(point(0,0,.473),H*.648)
 return crown
}

// Split downward speed from lateral glide. Integrating the oscillation avoids
// a tiny drift at each display refresh, especially when returning to the sheet.
export function flight(leaf,t,out){
 const {h,phase,speed,begin,x,z,omega,wind,tilt}=leaf
 const start=h/speed
 const a=clamp(t-begin,0,start),p=phase+omega*a
 const above=Math.max(0,h-speed*a)
 const settle=1-ease(.024,.405,above)
 const yaw=p*.58+tilt+.65*sin(.53*p)
 const drift=.95*(cos(phase)-cos(p))/omega
 out[0]=x+.619*wind*a+.68*drift
 out[1]=-.558+leaf.len*.089+above+.067*sin(p-phase)*(1-settle)
 out[2]=z-.343*wind*a+drift
 out[3]=(1-settle)*(.86*sin(p)+tilt)
 out[4]=yaw
 out[5]=(1-settle)*(.21+.53*sin(p*1.49))
}
export function carried(orchard){
 const leaves=[],dye=[],r=seed(82845),M=new T.Matrix4(),E=new T.Euler(),out=[]
 for(const {close,x,z,h} of orchard){
  if(!close)continue
  for(let j=0;j<61;j++){
   const airborne=j<13,a=r()*TAU
   const d=airborne?.168*h*r():.69+Math.pow(r(),2)*3.5
   const color=r()
   leaves.push({x:x+cos(a)*d,z:z+sin(a)*d,h:airborne?h*(.39+.385*r()):0,
    len:.118+.117*r(),omega:3+2.3*r(),phase:r()*TAU,wind:.67+.68*r(),
    speed:.87+.59*r(),tilt:r()-.5,begin:airborne?14.2+6.04*r():13+r()})
   dye.push(.6+.31*color,.33+r()*.27,.071+.065*r(),r())
  }
 }
 const g=new T.InstancedBufferGeometry()
 for(const name in blade.attributes)g.setAttribute(name,blade.attributes[name])
 g.setIndex(blade.index)
 g.setAttribute('dye',new T.InstancedBufferAttribute(new Float32Array(dye),4))
 g.instanceCount=leaves.length
 const freeVS=`
  uniform float t;
  attribute vec4 dye;
  varying vec2 v;
  varying vec3 world,tone,n;
  varying float facing;
  void main(){
   world=(instanceMatrix*vec4(position,1.)).xyz;
   n=normalize(mat3(instanceMatrix)*normal);
   v=uv;tone=dye.rgb;facing=.84+.16*dye.w;
   gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
  }`
 const fall=new T.InstancedMesh(g,shader(fs,shared,freeVS),leaves.length)
 fall.frustumCulled=false
 fall.instanceMatrix.setUsage(T.DynamicDrawUsage)
 function update(t){
  fall.visible=t>13
  if(!fall.visible)return
  for(let i=0;i<leaves.length;i++){
   const l=leaves[i]
   if(t<=l.begin-.16){
    M.makeScale(0,0,0).setPosition(0,-10,0)
    fall.setMatrixAt(i,M)
    continue
   }
   flight(l,t,out)
   E.set(out[3],out[4],out[5],'YXZ')
   M.makeRotationFromEuler(E).multiplyScalar(l.len*ease(l.begin-.16,l.begin,t))
   M.elements[15]=1
   M.setPosition(out[0],out[1],out[2])
   fall.setMatrixAt(i,M)
  }
  fall.instanceMatrix.needsUpdate=true
 }
 return {fall,update,leaves}
}
