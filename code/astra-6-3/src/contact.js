import * as T from 'three'
import {shader,mesh,renderer,camera,time,u,clamp} from './base.js'

// The same projection for caster and receiver. Work in the coordinates
// of the portfolio so a moving table never invalidates a stationary fold.
export const atelier=`
const vec3 atelierKey=vec3(-.92,1.,-.7);
float padHeight(float x){
 return -.19-.574*smoothstep(4.753,5.098,x)-2.*smoothstep(12.1,14.36,x);
}
vec2 pressUV(vec3 P,float x){
 vec2 p=P.xz-(P.y-padHeight(x))*atelierKey.xz;
 return (p+vec2(32.,104.))/vec2(240.,180.);
}`

// The second channel records distance travelled down the shaft.
// Softness increases with the separation between the two surfaces.
export const shadowOnDesk=atelier+`
uniform sampler2D foldedShadow;
float casting(vec3 position){
 vec2 coord=pressUV(position,t);
 vec2 local=textureLod(foldedShadow,coord,3.8).rg;
 float lift=local.g/max(.01,local.r);
 float h=96.*lift*lift+max(0.,padHeight(t)-position.y);
 float lod=clamp(log2(1.47+.376*h),.5,5.);
 float direct=textureLod(foldedShadow,coord,lod).r;
 float soft=textureLod(foldedShadow,coord,lod+1.41).r;
 float wide=textureLod(foldedShadow,coord,4.78).r;
 float k=.355*direct+.157*soft+.14*wide;
 return k*(1.-smoothstep(11.84,12.78,t));
}`
export function foldProjection(bend,handle){
 const target=new T.WebGLRenderTarget(1536,1152,{
  format:T.RGFormat,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipMapLinearFilter
 })
 target.texture.name='Paper coverage and height'
 handle.value=target.texture
 const at=u(0)
 const project=atelier+bend.replace('gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);',
  'gl_Position=vec4(pressUV(world,t)*2.-1.,0.,1.);')
 // Max blending retains the highest part at every overlap. No depth texture.
 const silhouette=shader(atelier+`
 void main(){
  float height=clamp((world.y-padHeight(t))/96.,0.,1.);
  gl_FragColor=vec4(1.,sqrt(height),0.,1.);
 }`,{t:at},project,{
  depthTest:false,depthWrite:false,transparent:true,forceSinglePass:true,
  blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquation:T.MaxEquation
 })
 const stage=new T.Scene(),savedColor=new T.Color()
 // Two-unit cells meet both hinges and run along the diagonal. The
 // penumbra does not need the subdivision used to print the engraving.
 const shadowMesh=new T.PlaneGeometry(140,96,70,48)
 shadowMesh.rotateX(-Math.PI/2);shadowMesh.translate(62,0,-28)
 mesh(shadowMesh,silhouette,stage).frustumCulled=false
 let last=-1
 return (force=false)=>{
  const now=time.value
  if(now>12.78&&!force)return
  const key=now>11.83?now:clamp(now,.12,2.8)
  if(key===last&&!force)return
  const saved=renderer.getRenderTarget(),alpha=renderer.getClearAlpha()
  renderer.getClearColor(savedColor)
  at.value=key
  try{
   renderer.setClearColor(0,0)
   renderer.setRenderTarget(target)
   renderer.render(stage,camera)
   last=key
  }finally{
   renderer.setRenderTarget(saved)
   renderer.setClearColor(savedColor,alpha)
  }
 }
}
