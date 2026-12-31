import * as T from 'three'
import {tracts} from './tracts.js'
import {tex,u,mesh,shader,PI,TAU,seed} from './base.js'
import {painter} from './engraving.js'
import {beam,shared} from './light.js'

// The outline, hatching and raised building use a single plot of land.
export function cadastralPlan(shop){
 const {g,c,line,rect,circle,path,flower}=painter(2048,2048)
 const k=2048/384,ink='#473325',rose='#984e36',pale='#986243'
 g.setTransform(k,0,0,k,1024-21*k,1024)
 g.globalAlpha=.39
 for(let j=-170;j<=200;j+=10){
  line(j,-178,j,178,.079,pale)
  line(-178,j,200,j,.079,pale)
 }
 g.globalAlpha=.9
 for(let s of [-1,1]){
  line(-156,s*3.18,-3.27,s*3.18,.173,ink)
  line(-158,s*3.55,-3.27,s*3.55,.101,rose)
  path([[-44,s*4.2],[-44,s*18.12],[-38,s*20.35],[1,s*20.35],[10,s*18.73],[57,s*18.73],[78,s*16.23]],.17,ink)
 }
 for(let r of [1.24,5.28,5.56,6.1])circle(-22,0,r,.124,ink)
 flower(-22,0,4.67,12,.105,rose)
 const mark=(x,z,angle=0,wait=0)=>{
  const d=Math.max(0,Math.abs(x-34)-42,Math.abs(z)-20)
  shop.startAt=12.637+Math.min(1.75,.01021*d)+.0022*Math.max(x,0)+wait
  g.save();g.translate(x,z);g.rotate(-angle)
 }
 // Inverse of the moving crease position in the paper vertex shader.
 const clear=(x,z,r,extra)=>{
  if(x+r< -8||x-r>132||z+r< -76||z-r>20)return
  const travel=Math.max(x+r-76,-z+r-20)
  if(travel<=0)return
  const k=Math.min(1,(travel+.95)/56)
  const at=.5-Math.sin(Math.asin(1-2*k)/3)
  shop.startAt=Math.max(shop.startAt,12.11+2.25*at+extra)
 }
 shop.plot=(x,z,angle,w,d,h)=>{
  mark(x,z,angle,.072*(.5+.5*Math.sin(x*29.3+z*.577)))
  clear(x,z,.5*Math.hypot(w,d)+.93,.031)
  g.globalAlpha=.89
  rect(-w*.5,-d*.5,w,d,.193,ink,'#d6c190')
  rect(.32-w*.5,.32-d*.5,w-.64,d-.64,.109,ink)
  line(-w*.5,0,w*.5,0,.136,rose)
  line(.22*w,0,.22*w,d*.5,.114,rose)
  const n=Math.ceil(w/.84)
  for(let j=0;j<n;j++)line(-w*.5+j*w/n,-d*.49,-w*.5+(j+.66)*w/n,-d*.07,.1,pale)
  g.restore()
 }
 shop.plant=(x,z,h)=>{
  mark(x,z,0,.156)
  clear(x,z,.344*h,.057)
  g.globalAlpha=.69
  circle(0,0,h*.238,.124,ink,'#a9ad72')
  circle(0,0,.26,.089,ink,ink)
  g.restore()
 }
 shop.visitor=(x,z)=>{
  mark(x,z,0,1.317+.22*Math.sin(z*x));g.restore()
 }
 return ()=>tex(c)
}

const edge=`
 float edgeOfSurvey(vec2 p){
  float u=max(0.,t-11.88);
  float travel=45.*u*u+21.*u-1.36*(1.-smoothstep(0.,.144,u));
  vec2 excess=abs(p-vec2(34.,0.))-vec2(41.9,19.95);
  return max(excess.x*.88,excess.y)-travel;
 }
`
const vertex='uniform float t;'+edge+`
 varying vec3 world;
 varying vec2 v;
 void main(){
  world=position;
  float z=max(-9.,edgeOfSurvey(position.xz));
  float curl=exp(-.43*z*z)*smoothstep(11.91,12.26,t);
  // The stock ripples below its nominal height. Keep the first paving
  // behind that entire surface until the ink reaches the square.
  vec2 outside=abs(position.xz-vec2(34.,0.))-vec2(42.,20.);
  float seam=smoothstep(.24,3.92,max(outside.x,outside.y));
  float clearance=.078*(1.-smoothstep(12.04,12.48,t))*(1.-seam);
  world.y=mix(-.664,-.56,smoothstep(12.1,13.15,t))+.633*curl-clearance;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }`

export const survey=edge+`
 uniform sampler2D lots;
 float planTime(vec2 p){
  float toEdge=max(abs(p.x-34.)-42.,abs(p.y)-20.);
  return t-12.094-.0107*max(0.,toEdge);
 }
 vec3 drawing(vec2 p,float front){
  vec4 plan=texture2D(lots,.5+(p-vec2(21.,0.))*vec2(1.,-1.)/384.,-.45);
  float outline=smoothstep(.02,.32,front);
  float cloud=.047*(fb(p*.267)-.5)+.052*(noise(p*5.)-.5);
  vec3 sheet=vec3(.908,.839,.712)+cloud;
  return mix(sheet,plan.rgb,plan.a*outline);
 }
 // One reflected colour at the point where the two surfaces meet.
 vec3 surveyStock(vec3 paper,float sun){
  float reveal=smoothstep(12.17,12.925,t);
  return (paper*(.97+.03*reveal)+vec3(.057,.048,.026)*reveal)*(.832+.168*sun);
 }
 vec3 printSheet(vec2 p,float tip,vec3 paving){
  float front=planTime(p);
  float ground=smoothstep(.49,1.84,front);
  vec3 sheet=drawing(p,front);
  float roll=1.-smoothstep(.016,.212,abs(tip));
  float light=smoothstep(-2.3,-.59,tip);
  sheet=surveyStock(sheet,direct(world,vec3(0.,1.,0.)));
  sheet+=vec3(.063,.052,.031)*light*(1.-smoothstep(12.17,12.925,t));
  sheet-=vec3(.296,.225,.149)*roll;
  return mix(sheet,paving,ground);
 }
`
export function makePavement(lots,square){
 const paper=new T.PlaneGeometry(354,354,239,239)
 paper.rotateX(-PI/2);paper.translate(21,0,0)
 const surface=mesh(paper,shader(beam+survey+square,{lots:u(lots),...shared},vertex,{defines:{PAVEMENT:1}}))
 tracts(surface,239,239,true)
 surface.frustumCulled=false
 return surface
}
