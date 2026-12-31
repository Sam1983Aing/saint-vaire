import * as T from 'three'
import {mesh,shader,abs,seed} from './base.js'

// The dust is released at the joint. Each grain gets one trajectory in film time.
const vertex=`
 uniform float t;
 attribute vec4 site,wind,idle;
 varying vec4 sediment;
 varying vec2 v;
 varying vec3 world;
 void main(){
  float age=t-site.w;
  if(age<=0.||age>idle.y){gl_Position=vec4(2.,2.,2.,1.);return;}
  float u=age/idle.y;
  bool grain=idle.w>.5;
  float drag=grain?age:(1.-exp(-6.4*age))*.15625;
  world=site.xyz+wind.xyz*drag;
  world.y-=age*age*(grain?4.905:.91);
  vec3 p=(viewMatrix*vec4(world,1.)).xyz;
  float d=idle.x*(grain?1.-.63*u:.24+1.12*sqrt(u));
  vec2 q=uv*2.-1.;
  float spin=idle.z*6.28+(grain?5.1:.57)*u;
  if(grain){
   q=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*q;
  }else q*=vec2(1.5,.56+.46*u);
  p.xy+=q*d;
  v=uv*2.-1.;
  float fade=(1.-smoothstep(.08,1.,u))*smoothstep(0.,.012,age);
  sediment=vec4(fade,wind.w,idle.z,idle.w);
  gl_Position=projectionMatrix*vec4(p,1.);
 }`
const fragment=`
 varying vec4 sediment;
 void main(){
  vec3 ivory=mix(vec3(.73,.51,.29),vec3(1.,.88,.659),sediment.y);
  float a=sediment.x;
  if(sediment.w>.5){
   if(abs(v.x)+abs(v.y*.78)>1.)discard;
   ivory*=.8+.29*step(0.,v.x+.45*v.y);
   a*=.896;
  }else{
   float d=dot(v,v);
   float irregular=.61+.87*noise(3.91*v+sediment.z*126.5);
   a*=.257*exp(-2.51*d)*irregular*(1.-smoothstep(.56,1.,d));
  }
  gl_FragColor=vec4(ivory,a);
 }`
export function makeGrit(flying){
 const site=[],wind=[],idle=[],random=seed(88421)
 for(const g of flying.children){
  const ms=g.instanceMatrix.array,bed=g.geometry.attributes.bed.array
  for(let i=0;i<g.count;i++){
   const j=i*16,k=i*4,x=ms[j+12],y=ms[j+13],z=ms[j+14],t=bed[k]
   if(y>40||x>45||x>3&&z<0)continue
   const w=abs(ms[j])+abs(ms[j+4])+abs(ms[j+8])
   const d=abs(ms[j+2])+abs(ms[j+6])+abs(ms[j+10])
   const h=abs(ms[j+1])+abs(ms[j+5])+abs(ms[j+9])
   const front=bed[k+2]<-1
   const length=front?d:w,weight=Math.min(1,Math.cbrt(w*h*d)*.782)
   if(random()>.54+weight*.53)continue
   const dx=front?-1:0,dz=front?0:Math.sign(z)
   const x0=x+dx*(w*.5+.018),z0=z+dz*(d*.5+.018)
   const heavy=weight>.79
   for(let n=0;n<(heavy?12:5);n++){
    const chip=n>=(heavy?4:2)
    const along=(random()-.5)*length*.98,forward=.98+random()*2.9,side=(random()-.5)*2.4
    site.push(x0+along*dz,y-h*.5+.024*random(),z0+along*dx,t+.021*random())
    wind.push(dx*forward+dz*side,chip?.33+random()*1.11:random()*1.37-.12,dz*forward+dx*side,random())
    idle.push(chip?.011+random()*.026:.31*weight+.26*random(),.17+random()*(chip?.16:.269),random(),+chip)
   }
  }
 }
 const quad=new T.PlaneGeometry(2,2),geometry=new T.InstancedBufferGeometry()
 geometry.index=quad.index
 for(const [name,value] of Object.entries(quad.attributes))geometry.setAttribute(name,value)
 for(const [name,data] of Object.entries({site,wind,idle}))geometry.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(data),4))
 geometry.instanceCount=site.length/4
 const material=shader(fragment,{},vertex,{transparent:true,depthWrite:false,side:T.FrontSide})
 const particles=mesh(geometry,material)
 particles.frustumCulled=false;particles.renderOrder=3
 return particles
}
