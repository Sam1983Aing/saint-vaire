import * as T from 'three'
import {V,PI,TAU,sin,cos,mix,u,shader,scene,clamp} from './base.js'
import {flock,passage} from './migration.js'
import {sun} from './light.js'

// Alpine swift, bill to fork 225 mm. Local Z is the heading. The reference
// for the body and the wings is the sternum just above the tucked feet.
function swift(){
 const xyz=[],tone=[],part=[],index=[]
 const quill=0x282532,back=0x423d43,snow=0xffefd8,collar=0x33292b
 const add=(x,y,z,k,c,zone)=>{
  const n=xyz.length/3
  xyz.push(x,y+.031,z)
  tone.push((c>>16&255)*k/255,(c>>8&255)*k/255,(c&255)*k/255)
  part.push(zone)
  return n
 }
 const quad=(i,j,k,l)=>index.push(i,j,k,k,l,i)
 function body(rows,segs,c,zone=0){
  const start=part.length
  for(const [i,[z,y,w,h]] of rows.entries()){
   for(let j=0;j<segs;j++){
    const a=TAU*j/segs
    const color=typeof c==='function'?c(z,cos(a),sin(a)):c
    add(w*sin(a),y+h*cos(a),z,.953+.04*cos(a*3),color,zone)
    if(!i)continue
    const b=start+i*segs+j,next=start+i*segs+(j+1)%segs
    quad(b-segs,b,next,next-segs)
   }
  }
 }
 body([[-.084,.002,.001,.002],[-.07,.001,.011,.011],[-.051,0,.019,.015],
  [-.029,-.001,.025,.021],[.002,0,.029,.026],[.021,.001,.028,.0265],[.029,.002,.026,.025],
  [.041,.004,.022,.021],[.05,.005,.019,.017],[.057,.005,.006,.009]],16,
  (z,y)=>y>-.18?back:z>-.05&&z<.026?snow:collar)
 body([[.038,.007,.014,.013],[.054,.009,.019,.018],[.066,.01,.018,.017],
       [.076,.011,.014,.011],[.081,.01,.008,.005]],14,(z,y)=>y<-.36?snow:quill,3)
 body([[.075,.009,.011,.006],[.08,.009,.009,.005],[.09,.008,.0003,.0005]],9,0x211f28,3)
 // Every tail blade and flight feather has a curved shaft and two vanes
 // meeting at a ridge above a second, shallower underside.
 function feather(root,end,width,arch,bow,c,k,zone,n){
  const [x,y,z]=root,[u,v,w]=end
  const L=Math.hypot(u-x,w-z)
  const nx=(w-z)/L,nz=-(u-x)/L
  const ribs=[[-.75,0],[0,.23],[1,-.11],[0,-.17]]
  for(let i=0;i<=n;i++){
   const f=i/n,shape=sin(PI*f)
   const cx=mix(x,u,f)+bow*nx*shape,cz=mix(z,w,f)+bow*nz*shape
   const cy=mix(y,v,f)+arch*shape
   const r=width*(.018+Math.pow(shape,.411))
   const first=xyz.length/3
   for(let j=0;j<4;j++){
    const [s,lift]=ribs[j]
    add(cx+s*r*nx,cy+r*lift,cz+s*r*nz,k*(j===1?1.11:.924),c,zone)
    if(i){
     const b=first+j,a=first+(j+1)%4
     quad(b-4,b,a,a-4)
    }
   }
  }
 }
 for(const side of [-1,1]){
  // Eyes and legs lie flush against the small streamlined head and hips.
  feather([.016*side,.011,.057],[.0165*side,.011,.071],.004,.001,.001,0x06040b,1,3,5)
  feather([.008*side,-.015,-.021],[.011*side,-.013,-.059],.004,-.005,0,collar,.884,0,5)
  for(let j=0;j<5;j++){
   const a=j/4
   feather([.007*side*a,.001,-.047],[(.003+.028*a)*side,.003,-.105-.028*a*a],.009,.003,0,quill,.86+.16*a,2,6)
  }
  // The leading edge follows the wrist. Secondary feathers share a single
  // vaulted surface under them which closes the silhouette on the upstroke.
  const tip=f=>-.034-.009*(1-f)*(1-f)-.042*f*f-.018*f**7
  const front=f=>.041+.029*sin(f*PI)-.144*f**2.64
  const arch=f=>.005+.0035*sin(f*PI)
  for(let i=0;i<=28;i++){
   const f=i/28
   const x=(.012+.242*f)*side
   const first=part.length
   for(let j=0;j<10;j++){
    const a=TAU*j/10
    const k=(1.-cos(a))*.5
    const depth=.0081*(1-f**2.5)*sin(a)
    add(x,arch(f)+depth-.004*k,mix(front(f),tip(f),k),1.11-.231*k,quill,1)
    if(i){
     const b=first+j,m=first+(j+1)%10
     quad(b-10,b,m,m-10)
    }
   }
  }
  for(let j=0;j<11;j++){
   const a=j/10
   const f=.984-a*.507
   const x=.012+.242*f
   feather([(.052+.036*(1-a))*side,.007,.044-.038*a],
    [x*side,arch(f)-.004,tip(f)-.0045],.0108,.003,(.016+.002*a)*-side,quill,1.17+.06*cos(j*5),1,8)
  }
  for(let j=0;j<8;j++){
   const a=j/7,f=.086+.39*a
   feather([(.015+.067*a)*side,.004,.026+.015*a],[(.012+.242*f)*side,.001,tip(f)-.005],
    .0105,.01,-.002*side,back,.864+.036*sin(j*12),1,5)
  }
  // Coverts bridge the shoulder and the forward ends of the primaries.
  for(let j=0;j<9;j++){
   const a=j/8
   feather([.015*side,.007,.031-.025*a],[(.148-.11*a)*side,.006,.001-.034*a],
    .012,.009,-side*.012,back,.889+.11*sin(a*4),1,6)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('tint',new T.Float32BufferAttribute(tone,3))
 g.setAttribute('tract',new T.Float32BufferAttribute(part,1))
 g.setIndex(index);g.computeVertexNormals()
 return g
}
const vs=`
 attribute float tract;
 attribute vec3 tint;
 attribute vec4 stroke;
 varying vec2 v;
 varying vec3 world;
 varying vec3 colour,plume;
 mat2 turn(float a){
  float c=cos(a),s=sin(a);
  return mat2(c,s,-s,c);
 }
 void main(){
  vec3 p=position,n=normal;
  colour=tint;
  p.y-=.031;
  if(tract==1.){
   float side=sign(p.x);
   // The shoulder leads. The elbow and wrist yield on the return stroke.
   float s=abs(p.x);
   float wrist=smoothstep(.062,.104,s);
   mat2 sweep=turn(-side*stroke.z*wrist);
   p.xz=vec2(.078*side,.023)+sweep*(p.xz-vec2(.078*side,.023));
   n.xz=sweep*n.xz;
   mat2 distal=turn(side*stroke.y*wrist);
   p.xy=vec2(.083*side,.008)+distal*(p.xy-vec2(.083*side,.008));
   n.xy=distal*n.xy;
   mat2 shoulder=turn(side*stroke.x*smoothstep(.013,.039,s));
   p.xy=vec2(.017*side,.009)+shoulder*(p.xy-vec2(.017*side,.009));
   n.xy=shoulder*n.xy;
  }else if(tract==2.){
   mat2 pitch=turn(stroke.w);
   p.yz=vec2(0.,-.051)+pitch*(p.yz-vec2(0.,-.051));
   n.yz=pitch*n.yz;
  }else if(tract==3.){
   mat2 heading=turn(.065+stroke.w*.41);
   p.xz=vec2(0.,.05)+heading*(p.xz-vec2(0.,.05));
   n.xz=heading*n.xz;
  }
  p.y+=.031;
  world=(instanceMatrix*vec4(p,1.)).xyz;
  plume=mat3(instanceMatrix)*n;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }`
const pigment=`
 uniform vec3 sun;
 varying vec3 colour,plume;
 void main(){
  vec3 eye=cameraPosition-world;
  vec3 n=normalize(plume);
  if(dot(n,eye)<0.)n=-n;
  float rim=1.-abs(dot(n,normalize(eye)));
  float glaze=pow(max(0.,dot(reflect(-sun,n),normalize(eye))),9.);
  float light=max(0.,dot(n,sun));
  vec3 c=colour*(vec3(.55,.54,.617)+n.y*.155+vec3(.77,.68,.48)*light);
  c+=vec3(.242,.228,.209)*glaze+vec3(.11,.094,.071)*rim*rim;
  gl_FragColor=vec4(mix(c,vec3(.91,.836,.756),1.-exp(-.0038*length(eye)))+speck(),1.);
 }`
export function swifts(){
 const g=swift(),material=shader(pigment,{sun:u(sun)},vs)
 const count=flock.length
 const pose=new T.InstancedBufferAttribute(new Float32Array(4*count),4).setUsage(T.DynamicDrawUsage)
 g.setAttribute('stroke',pose)
 const m=new T.InstancedMesh(g,material,count)
 m.instanceMatrix.setUsage(T.DynamicDrawUsage)
 m.frustumCulled=false
 scene.add(m)
 const ahead=V(),across=V(),up=V(),vertical=V(0,1,0),matrix=new T.Matrix4()
 return function fly(t){
  m.visible=t>12.45&&t<16.93
  if(!m.visible)return
  for(let i=0;i<count;i++){
   const {x,y,z,vx,vy,vz,bank,phase}=passage(t,i)
   ahead.set(vx,vy,vz).normalize()
   across.crossVectors(vertical,ahead).normalize().applyAxisAngle(ahead,-bank)
   up.crossVectors(ahead,across)
   const beats=TAU*(6.34+.17*cos(phase))*t+phase
   const drive=clamp(.57+.88*sin(5.031*t+phase)+.139*sin(t*4.7+phase*3))
   const shoulder=.141+.081*cos(3.89*t+phase)+.81*drive*sin(beats)
   const wrist=-.12-drive*(.165+.362*cos(beats+.31))
   const stroke=.033+.045*cos(t*1.7+phase)+.145*drive*(1.+cos(beats))
   pose.setXYZW(i,shoulder,wrist,stroke,.029+.101*sin(12.2*t+phase))
   matrix.makeBasis(across,up,ahead).setPosition(x,y-.011*drive*sin(beats),z)
   m.setMatrixAt(i,matrix)
  }
  m.instanceMatrix.needsUpdate=pose.needsUpdate=true
 }
}
