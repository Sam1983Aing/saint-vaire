import {daybreak} from './daybreak.js'
import {facade} from './screening.js'
import * as T from 'three'
import {TAU,cos,sin,seed,ease,mesh,u,shader,scene,time} from './base.js'
import {sun} from './light.js'

// The fields and rows of trees share one warped survey. q is in metres.
export function farmPoint(x,z){
 const a=.839*x-.544*z,b=.544*x+.839*z
 return [a+7.2*sin(b*.033+1.3)+9.1*sin(a*.021+.7)+3.2*cos(x*.072),
         b+8.7*sin(a*.019-.31)+5.2*cos(b*.041+.73)+1.13*cos(z*.081)]
}
function inversion(a,b){
 let x=.839*a+.544*b,z=-.544*a+.839*b
 for(let j=0;j<6;j++){
  const [u,v]=farmPoint(x,z)
  x+=.839*(a-u)+.544*(b-v)
  z-=.544*(a-u)-.839*(b-v)
 }
 return [x,z]
}

// One irregular crown has a shaded underside, a small trunk and a high shoulder.
function crown(){
 const rings=[[0,.052],[.25,.042],[.181,.37],[.431,1],[.692,.92],[.92,.56],[1,.011]]
 const n=7,points=[],idx=[]
 for(let i=0;i<rings.length;i++)for(let k=0;k<n;k++){
  const a=k/n*TAU+i*.31,[h,r]=rings[i],w=r*(1+.14*sin(k*13.11+i*4.7))
  points.push(cos(a)*w,h+.059*r*sin(i*72.+k*53.17),sin(a)*w)
  if(i){
   const j=i*n+k,p=i*n+(k+1)%n
   idx.push(j-n,j,p,j-n,p,p-n)
  }
 }
 const geo=new T.InstancedBufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setIndex(idx);geo.computeVertexNormals()
 return geo
}

// Compact distant instances in place before Three builds the draw list.
// Preserve the same order and values across a reversed shot and the test lenses.
function visibleTrees(wood){
 const geom=wood.geometry
 const {root,tints}=geom.attributes
 const original=root.array.slice(),colors=tints.array.slice()
 root.setUsage(T.DynamicDrawUsage);tints.setUsage(T.DynamicDrawUsage)
 const frustum=new T.Frustum(),pv=new T.Matrix4()
 const previous=scene.onBeforeRender
 scene.onBeforeRender=function(renderer,stage,camera,target){
  previous.call(this,renderer,stage,camera,target)
  if(!wood.visible||time.value<12.43)return
  const t=time.value
  frustum.setFromProjectionMatrix(pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  const f=frustum.planes,cover=facade(camera.position)
  let n=0
  tree: for(let i=0;i<original.length;i+=4){
   const x=original[i],z=original[i+2],base=original[i+1],h=original[i+3]
   if(t+.27*colors[i+3]<12.769)continue
   const half=h*.5,cy=base+half,extent=half+1.54*colors[i]+.46
   for(let j=0;j<6;j++){
    const pl=f[j],m=pl.normal
    const d=m.x*x+m.z*z+pl.constant+extent
    if(d+m.y*cy<0&&(t>=14.7||d+m.y*(-4.74+half)<0))continue tree
   }
   if(t>14.7&&cover(x,cy,z,extent,extent,extent))continue
   for(let k=0;k<4;k++){
    root.array[n]=original[i+k];tints.array[n]=colors[i+k];n++
   }
  }
  geom.instanceCount=n>>2
  if(!n)return
  for(const a of [root,tints]){
   a.clearUpdateRanges()
   a.addUpdateRange(0,n)
   a.needsUpdate=true
  }
 }
}
export function groves(growth,landH,bottom){
 const rand=seed(30075),root=[],tints=[]
 const side=1024,data=new Uint8Array(side*side)
 function shade(x,z,r,s){
  const cx=(x+635)*side/1270,cy=(z+635)*side/1270,R=1+r*side/1270
  for(let i=Math.floor(cx-R);i<cx+R;i++){
   for(let j=Math.floor(cy-R);j<cy+R;j++){
    const d=((i+.5-cx)**2+(j+.5-cy)**2)/(R*R)
    if(d>=1||i<0||i>=side||j<0||j>=side)continue
    const k=i+j*side
    data[k]=Math.min(255,data[k]+(1-d)**1.75*245*s)
   }
  }
 }
 function plant(x,z,h,r,leaf){
  const d=Math.hypot(x-21,z)
  if(d<178||d>613||x< -149)return
  const y=landH(x,z)
  if(Math.abs(landH(x+3,z)-y)>1.59)return
  root.push(x,bottom(x,z)-Math.min(.54,.12*h),z,h)
  tints.push(r,leaf,rand(),rand())
  shade(x,z,1.43*r,.64)
  shade(x+.26*h,z-.19*h,1.49*r,.87)
 }
 // Short groups of hawthorn and occasional pollards follow the open field edges.
 for(let j=-19;j<19;j++)for(let i=-13;i<=13;i++){
  const offset=(i-j*.399)*53,u=offset,v=j*32
  if(Math.hypot(u,v)>608||Math.hypot(u,v)<130||rand()>.67)continue
  const main=rand()>.47,count=main?14:8,first=Math.floor(rand()*6)
  const dense=rand()>.53,b=rand()
  for(let k=first;k<count;k++){
   if(rand()>(dense?.97:.63))continue
   const [x,z]=inversion(u+(main?k*3.77:0),v+(main?0:k*3.9))
   const tall=rand()>.88,H=tall?4.5+4*rand():1.79+2.38*rand()
   plant(x+1.06*(rand()-.5),z+1.06*(rand()-.5),H,H*(tall?.24:.61),.32*rand()+.61*b)
  }
 }
 // Wooded pockets have a dense centre and scattered saplings along the edge.
 for(let i=0;i<191;i++){
  const theta=(rand()-.5)*3.83,d=186+rand()*396
  const x=21+cos(theta)*d,z=sin(theta)*d
  const color=rand()*.74
  const length=10+51*rand(),a=rand()*TAU
  for(let j=0;j<length*.92;j++){
   const f=rand()-.5,U=length*f,V=(rand()-.5)*20
   const h=(4+rand()*7.4)*(1-.58*Math.abs(f))
   plant(x+U*cos(a)+V*sin(a),z+U*sin(a)-V*cos(a),h,h*(.24+.21*rand()),color+.27*rand())
  }
 }
 const contact=new T.DataTexture(data,side,side,T.RedFormat)
 contact.minFilter=T.LinearMipMapLinearFilter;contact.magFilter=T.LinearFilter;contact.generateMipmaps=true;contact.needsUpdate=true
 const tree=crown()
 for(const [name,values] of [['root',root],['tints',tints]])tree.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(values),4))
 tree.instanceCount=root.length/4
 const vertex='uniform float t;'+growth+daybreak+`
  attribute vec4 root,tints;
  uniform vec3 sun;
  varying vec3 leaf,world;
  varying vec2 v;
  void main(){
   float r=length(root.xz-vec2(21.,0.));
   float emerged=unfoldHill(r);
   float k=smoothstep(12.77,14.74,t+.27*tints.w);
   if(k<.001){gl_Position=vec4(2.,2.,2.,1.);return;}
   float a=tints.z*6.283;
   mat2 rot=mat2(cos(a),sin(a),-sin(a),cos(a));
   vec3 N=normal;
   N.xz=rot*N.xz;
   world=root.xyz;
   world.y=mix(-4.73,world.y,emerged)+position.y*root.w*k;
   world.xz+=tints.x*(rot*position.xz+position.y*(tints.zw-.5)*.32)*k;
   float lit=.67*max(0.,dot(N,sun))+.47*position.y+.24;
   leaf=mix(vec3(.116,.218,.128),vec3(.457,.479,.159),tints.y)*lit;
   leaf*=.89+.26*tints.z;
   if(position.y<.241)leaf=vec3(.134,.105,.074);
   float d=distance(world,cameraPosition);
   leaf=valley(leaf,world.y,d,morning(t,r));
   gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
  }`
 const fragment=`
  varying vec3 leaf;
  void main(){
   vec3 c=leaf*(.916+.176*noise(world.xz*1.21+world.y*.7));
   gl_FragColor=vec4(c+speck(),1.);
  }`
 const wood=mesh(tree,shader(fragment,{sun:u(sun)},vertex,{side:T.FrontSide}))
 wood.frustumCulled=false;visibleTrees(wood)
 return {wood,contact}
}
