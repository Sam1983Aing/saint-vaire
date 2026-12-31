import * as T from 'three'
import {renderer,u} from './base.js'

// Two views of the fixed interior, sampled in metres along the floor.
// Red holds the silhouette towards the clerestory. Green records the
// closest obstruction to the stone from overhead.
export function footprints(inside,sun){
 const stamp=new T.WebGLRenderTarget(2880,1280,{format:T.RGFormat,depthBuffer:false,
  generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const axis=u(1)
 const mat=new T.ShaderMaterial({
  uniforms:{axis,ray:u(sun)},side:T.DoubleSide,depthTest:false,depthWrite:false,
  blending:T.CustomBlending,blendEquation:T.MaxEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,
  vertexShader:`
   uniform float axis;
   uniform vec3 ray;
   varying float height;
   void main(){
    vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
    height=p.y-.008;
    p.xz-=axis*height*ray.xz/ray.y;
    gl_Position=vec4((p.x-36.)/36.,p.z/16.,height/13.83,1.);
   }`,
  fragmentShader:`
   uniform float axis;
   varying float height;
   void main(){
    if(height<.001||axis==0.&&height>2.)discard;
    gl_FragColor=vec4(axis,(1.-axis)*exp(-height*2.15),0.,1.);
   }`})
 const all=new T.Scene(),camera=new T.Camera()
 for(const part of inside.children){
  if(!part.isInstancedMesh)continue
  const proxy=new T.InstancedMesh(part.geometry,mat,0)
  proxy.instanceMatrix=part.instanceMatrix
  proxy.count=part.count
  proxy.frustumCulled=false
  all.add(proxy)
 }
 function bake(){
  const color=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha()
  const old=renderer.getRenderTarget(),clear=renderer.autoClear
  try{
   renderer.setRenderTarget(stamp);renderer.setClearColor(0,0)
   renderer.autoClear=false;renderer.clear()
   for(const v of [1,0]){
    axis.value=v
    renderer.render(all,camera)
   }
  }finally{
   renderer.autoClear=clear;renderer.setClearColor(color,alpha);renderer.setRenderTarget(old)
  }
 }
 return {print:u(stamp.texture),bake}
}
