import * as T from 'three'
import {TAU,cos,sin,seed,mesh,shader,scene,u,renderer} from './base.js'

// A wave of reflected light from the threshold reaches the parapets before the finials.
// The same phase is evaluated by the model, the ink, the sheet and the airborne flecks.
export const wave=`
 // Time of arrival on a family of expanding ellipsoids. Light
 // travels farthest parallel to the long axis of the cathedral.
 const vec3 threshold=vec3(-2.82,.53,0.);
 float strike(vec3 p){
  vec3 offset=(p-threshold)*vec3(.477,1.,.834);
  float radius=length(offset);
  // Vary the travel along the masonry. Keep the wave continuous at
  // every interface by evaluating the same distances in world space.
  float ripple=sin(dot(p,vec3(.53,.24,.71)))+.41*sin(dot(p,vec3(-1.31,.87,.59)));
  radius+=.798*ripple*smoothstep(1.22,12.8,radius);
  return 5.009+radius*(.00983+.000041*radius);
 }
`
const vertex=wave+`
 uniform float t,resolutionY;
 attribute vec4 source;
 attribute vec4 motion;
 attribute vec3 spawn;
 varying vec2 v;
 varying vec3 world;
 varying vec3 pigment;
 varying float amp;
 varying float mode;
 void main(){
  v=uv*2.-1.;
  float age=t-strike(source.xyz)-spawn.x;
  vec3 at=source.xyz;
  float size=source.w;
  mode=motion.w;
  float life=spawn.y;
  float phase=clamp(age/life,0.,1.);
  float shine=smoothstep(0.,.042,phase)*(1.-smoothstep(.098,1.,phase));
  if(age<=0.||age>life){gl_Position=vec4(2.,2.,2.,1.);return;}
  // One solution for dv/dt = gravity - resistance * v.
  // Use its derivative for orientation and shutter length.
  float drag=(1.-exp(-age*4.))*.25;
  vec3 gravity=vec3(0.,-9.81,0.);
  world=at+motion.xyz*drag+gravity*(age-drag)*.25;
  vec3 velocity=motion.xyz*(1.-4.*drag)+gravity*drag;
  world.y=max(.07,world.y);
  vec3 center=(viewMatrix*vec4(world,1.)).xyz;
  vec3 speed=mat3(viewMatrix)*velocity;
  float pixelSize=2.*max(-center.z,.01)/(resolutionY*projectionMatrix[1][1]);
  float width=sqrt(size*size+1.42*pixelSize*pixelSize);
  vec2 card=v*size;
  amp=shine;
  pigment=mix(vec3(1.,.48,.086),vec3(1.,.935,.718),spawn.z);
  if(mode<.5){
   vec2 heading=normalize(speed.xy+vec2(.0001));
   float len=width+min(1.718,.023*length(speed.xy));
   card=heading*v.x*len+vec2(-heading.y,heading.x)*v.y*width;
   amp*=(.755+.245*sin(22.*age+at.x*41.))*(size/width);
  }else if(mode<1.5){
   card=v*width;
   amp*=(.78+.22*sin(38.*age+at.z*31.))*pow(size/width,1.65);
  }else{
   world=at;
   center=(viewMatrix*vec4(world,1.)).xyz;
   amp=shine;
  }
  center.xy+=card;
  gl_Position=projectionMatrix*vec4(center,1.);
 }`
const fragment=`
 varying vec3 pigment;
 varying float amp;
 varying float mode;
 void main(){
  float d=dot(v,v),r=sqrt(d),f=1.-smoothstep(.61,1.,r);
  float light=exp(-5.2*d);
  if(mode>.5){
   float a=atan(v.y,v.x);
   float line=gauss(v.y*.87/(.006+.042*abs(v.x)))*gauss(v.x*2.1);
   if(mode<1.5){
    light=.56*exp(-3.25*d)+.881*exp(-31.*d);
   }else{
    float rays=pow(abs(cos(a*6.)),19.)+.47*pow(abs(sin(a*17.+.37)),23.);
    light=gauss(r*15.)+.271*gauss(r*3.67)+line*.97+gauss(v.x*71.)*gauss(v.y*5.)*.39;
    light+=rays*.584*gauss(r*3.01);
   }
  }
  vec3 c=mix(pigment,vec3(1.),smoothstep(.56,1.88,light));
  gl_FragColor=vec4(c*light*f*amp,1.);
 }`
export function makeRadiance(){
 const rand=seed(3819),source=[],motion=[],spawn=[]
 function emit(x,y,z,size,vx,vy,vz,kind,delay,life,tone){
  source.push(x,y,z,size);motion.push(vx,vy,vz,kind);spawn.push(delay,life,tone)
 }
 // A short fan of glints is pushed away from the illuminated footings.
 for(let j=0;j<630;j++){
  const a=rand()*TAU,r=rand()*3.4+.64,v=12+rand()*63
  emit(-2.76+r*cos(a),.2+.44*rand(),r*sin(a),.043+.099*rand()**3,
   cos(a)*v,rand()**1.56*54+6,sin(a)*v,0,-.021+.094*rand(),.32+rand()*.56,rand())
 }
 // Secondary flashes follow the elevations, with fewer perched above the roof.
 for(let i=0;i<1640;i++){
  const b=rand(),height=rand(),s=rand()>.5?1:-1
  let x,y,z,dx,dz
  if(b<.51){
   x=-2.17;y=height*23;z=rand()*29-14.5
   dx=-1;dz=s*.52
  }else if(b<.846){
   x=8+49*rand();y=height*23;z=(y>12?7.59:13.8)*s
   dx=-.42;dz=s
  }else{
   const a=rand()*TAU
   y=22+height*29.6
   const radius=4.78*Math.min(1,(52-y)/18.55)
   x=4+cos(a)*radius;z=10.25*s+sin(a)*radius
   dx=cos(a);dz=sin(a)
  }
  const v=4+rand()*32,size=.051+.117*rand()**3
  emit(x,y,z,size,dx*v,4+rand()*19,dz*v,rand()>.65?1:0,-.026+rand()*.065,.24+.435*rand(),rand()*.91)
 }
 // The main flare is resolved after the depth buffer in aperture.js.
 for(const a of [-1,1]){
  emit(-1.72,.59,a*10.24,8.7,0,0,0,2,-.023,.225,.49)
  emit(4,51.24,a*10.25,8.25,0,0,0,2,-.042,.256,.683)
 }
 const plane=new T.PlaneGeometry(2,2),g=new T.InstancedBufferGeometry()
 g.index=plane.index
 for(const [name,a] of Object.entries(plane.attributes))g.setAttribute(name,a)
 for(const [k,a,n] of [['source',source,4],['motion',motion,4],['spawn',spawn,3]])g.setAttribute(k,new T.InstancedBufferAttribute(new Float32Array(a),n))
 g.instanceCount=source.length/4
 const resolutionY=u(1)
 const mat=shader(fragment,{resolutionY},vertex,{transparent:true,blending:T.AdditiveBlending,depthWrite:false,depthTest:true,forceSinglePass:true})
 const pool=mesh(g,mat,scene)
 pool.frustumCulled=false
 pool.renderOrder=4
 return t=>{resolutionY.value=renderer.domElement.height;pool.visible=t>4.9&&t<6.43}
}
