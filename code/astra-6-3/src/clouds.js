import * as T from 'three'
import {renderer,mesh,u,shader} from './base.js'
import {sun} from './light.js'

// The vault of air is keyed to the position on two planes, in kilometres.
// Pack the broad cloud, its shading, its sunward rim and a layer of cirrus.
const air=new T.WebGLRenderTarget(1536,1536,{depthBuffer:false,
 generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
export const weather=u(air.texture)
const paint=shader(`
 uniform vec3 sun;
 float bank(vec2 a){
  float f=fb(a);
  vec2 p=a*2.39+vec2(f,-f)*.73;
  float relief=1.-abs(2.*fb(p)-1.);
  return .72*f+.183*relief+.097*fb(p*4.1);
 }
 void main(){
  vec2 q=(v-.5)*3.36;
  float r=max(.19,1.-.5*length(q));
  vec2 p=q/r;
  vec2 a=1.413*p+vec2(-5.,.29);
  a.x+=.49*(fb(.614*p+5.9)-.5);
  a.y+=.32*(fb(.77*p-4.1)-.5);
  float c=bank(a);
  float near=bank(a+.095*sun.xz);
  float far=bank(a+.358*sun.xz);
  float cap=smoothstep(.482,.678,c);
  float ridge=clamp(.48+(c-near)*3.1+(c-far)*1.42,0.,1.);
  float rim=max(0.,cap-smoothstep(.471,.58,near));
  vec2 b=p*vec2(.806,2.752);
  b.y+=.848*fb(p*1.1);
  float white=fb(b)+.169*fb(b*3.21);
  gl_FragColor=vec4(cap,ridge,rim,smoothstep(.54,.903,white));
 }`,{sun:u(sun)},'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}')
const place=new T.Scene(),eye=new T.Camera()
mesh(new T.PlaneGeometry(2,2),paint,place).frustumCulled=false
export function weatherMap(){
 const old=renderer.getRenderTarget()
 renderer.setRenderTarget(air)
 renderer.render(place,eye)
 renderer.setRenderTarget(old)
}
export const cloudLight=`
 uniform sampler2D weather;
 vec4 skyPlane(vec3 D,float y,float h,vec2 wind){
  vec3 obs=cameraPosition*.001;
  vec2 p=(obs.xz+wind*(t-15.)+D.xz*((h-obs.y)/(y+.147)))/h;
  vec2 uv=.5+p/((1.+.5*length(p))*3.36);
  return texture2D(weather,uv);
 }
 vec3 billows(vec3 D,float y,out float cloud,out vec3 twilight){
  vec3 sky=mix(vec3(1.017,.883,.718),vec3(.43,.703,.839),smoothstep(.024,.326,y));
  sky=mix(sky,vec3(.133,.327,.582),smoothstep(.168,.899,y));
  float sep=max(0.,dot(D,sun));
  float sunlight=pow(sep,7.);
  sky+=vec3(.509,.339,.147)*sunlight+pow(sep,440.);
  // The camera looks slightly down at the horizon while the hills lift.
  // Turn the cloud plane gradually below level instead of repeating
  // its last row. Keep both the value and slope at the join.
  float dip=max(0.,.024-D.y);
  float rise=D.y<.024?.024-dip*inversesqrt(1.+324.*dip*dip):D.y;
  vec4 front=skyPlane(D,rise,.897,vec2(-.0084,-.0021));
  float cirrus=skyPlane(D,rise,3.93,vec2(-.024,-.003)).a;
  float thickness=front.r;
  float coverage=1.-smoothstep(.29,.88,y);
  vec3 vapour=mix(vec3(.718,.764,.818),vec3(1.065,1.024,.928),front.g);
  vapour+=front.b*vec3(.315,.248,.151);
  vapour=mix(vapour,vec3(1.,.912,.79),.49*(1.-smoothstep(.046,.215,y)));
  sky=mix(sky,vec3(1.017,.989,.953),cirrus*.32);
  cloud=thickness*coverage;
  sky=mix(sky,vapour,cloud*.914);
  twilight=mix(vec3(.837,.676,.514),vec3(.219,.347,.516),smoothstep(.037,.291,y));
  vec3 rose=mix(vec3(.487,.415,.425),vec3(1.,.716,.489),front.g+.24*front.b);
  twilight=mix(twilight,rose,.69*cloud);
  twilight+=cirrus*vec3(.168,.079,.044);
  vec3 hot=max(sky-.824,vec3(0.));
  return sky-hot*hot/(.874+hot);
 }`

