import * as T from 'three'
import {PI,TAU,cos,sin,seed,mesh,shader} from './base.js'
import {west} from './measure.js'

// Tapered volumes radiating from the step and the two lights above it.
// Keep a fixed world axis, turning only the cross-section to the lens.
const rayVS=`
 uniform float t;
 attribute vec4 root;
 attribute vec4 direction;
 attribute vec3 shape;
 varying vec3 world;
 varying vec2 v;
 varying vec2 energy;
 void main(){
  float phase=(t-root.w)/shape.x;
  float envelope=smoothstep(0.,.197,phase)*(1.-smoothstep(.224,1.,phase));
  if(envelope==0.){gl_Position=vec4(2.,2.,2.,1.);return;}
  vec3 axis=normalize(direction.xyz);
  vec3 side=cross(axis,normalize(cameraPosition-root.xyz));
  float projected=length(side);
  vec3 across=side/max(.0001,projected);
  float front=1.-pow(1.-smoothstep(0.,.915,phase),2.9);
  float tail=.427*smoothstep(.216,1.,phase);
  float u=mix(tail,front,uv.y);
  v=vec2(uv.x*2.-1.,uv.y);
  world=root.xyz+direction.xyz*u+across*v.x*direction.w*(.03+u);
  energy=vec2(envelope*shape.y*smoothstep(.12,.54,projected),shape.z);
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }`
const rayFS=`
 varying vec2 energy;
 void main(){
  float x=abs(v.x),u=v.y;
  float strength=gauss(x*2.51)+.37*gauss(x*8.14);
  float mask=smoothstep(0.,.045,u)*(1.-smoothstep(.18,1.,u));
  float air=1.+(noise(world.xz*.266+world.y*.19)-.5)*.44;
  vec3 colour=mix(vec3(1.,.421,.069),vec3(1.,.867,.521),energy.y);
  gl_FragColor=vec4(colour*strength*mask*air*energy.x,1.);
 }`
export function makeCorona(){
 const root=[],directions=[],shape=[],r=seed(190231)
 function fan(x,y,z,begin,n,length,power){
  for(let j=0;j<n;j++){
   const a=TAU*(j+.81*r())/n
   const radius=length*(.53+.65*r())
   const alpha=.082+.39*r()**2
   const elevation=.077+1.394*r()**1.72
   const side=.42+.535*r()
   const vx=-Math.abs(sin(a))*(1-side)-.212,vy=sin(elevation),vz=cos(a)*cos(elevation)*1.18
   const scale=radius/Math.hypot(vx,vy,vz)
   const band=j%3===0
   root.push(x,y,z,begin-.007+.039*r())
   directions.push(vx*scale,vy*scale,vz*scale,radius*(band?.007+.028*r():.047+.132*r()))
   shape.push(.264+.231*r(),power*alpha*(band?1:.357),r()**1.47)
  }
 }
 fan(-3.14,1.263,0,5,78,36.2,1.29)
 // Send broad light out through the tracery. The start of each
 // ray sits between the two stone spokes bounding its petal.
 function wheel([y,radius],petals,base,spread,gain){
  for(let j=0;j<petals;j++){
   const angle=TAU*(j+.5)/petals
   const z=radius*.69*cos(angle),h=radius*.69*sin(angle)
   for(let i=0;i<3;i++){
    const q=angle+(i-1)*.089
    const w=spread*(.852+.47*r())
    const depth=(.42+r()*.381)*w
    const bloom=i===1
    root.push(-.487,y+h,z,base+.012*h+.016*r())
    directions.push(-depth,w*sin(q),w*cos(q),w*(bloom?.157:.022))
    shape.push(.294+.109*r(),gain*(bloom?.34:.56),.346+r()*.478)
   }
  }
 }
 wheel(west.rose,12,5.161,18.81,.88)
 wheel(west.crown,8,5.263,10.41,.62)
 const plane=new T.PlaneGeometry(1,1,1,5),g=new T.InstancedBufferGeometry()
 g.index=plane.index
 for(const [key,a] of Object.entries(plane.attributes))g.setAttribute(key,a)
 for(const [key,list,n] of [['root',root,4],['direction',directions,4],['shape',shape,3]])g.setAttribute(key,new T.InstancedBufferAttribute(new Float32Array(list),n))
 g.instanceCount=root.length/4
 const mat=shader(rayFS,{},rayVS,{transparent:true,blending:T.AdditiveBlending,depthWrite:false,forceSinglePass:true})
 const cone=mesh(g,mat)
 cone.frustumCulled=false;cone.renderOrder=3.5
 return t=>{cone.visible=t>4.989&&t<5.82}
}

// Light in the aperture dies as the last threads of light leave it.
export const litRose=`
 vec3 petalLight(vec3 p,float material){
  bool high=p.y>24.22;
  vec2 u=vec2(p.z,p.y-(high?${west.crown[0]}:${west.rose[0]}));
  float phase=t-(high?5.263:5.161)-.012*u.y;
  u/=high?${west.crown[1]}:${west.rose[1]};
  float glow=smoothstep(.012,.084,phase)*(1.-smoothstep(.142,.338,phase));
  float radius=length(u);
  float petals=high?8.:12.;
  float stepAngle=6.2831853/petals;
  float theta=(floor(atan(u.y,u.x+.0001)/stepAngle)+.5)*stepAngle;
  float delta=length(u-.69*vec2(cos(theta),sin(theta)));
  float glass=material==12.?1.:0.;
  float cell=gauss(delta*7.4);
  vec3 pigment=material==12.?texture2D(glassMap,v,-.43).rgb:vec3(0.);
  float lead=dot(pigment,vec3(.32,.428,.252));
  float veins=.337+.152*cos(theta*3.)+.716*lead;
  float sun=cell*(.057+.492*glass*veins)+glass*.108*gauss(radius*1.26);
  float reflection=.039*gauss((radius-.71)*2.73);
  vec3 transmitted=vec3(.916,.564,.154)+pigment*.31;
  return transmitted*glow*(sun+reflection);
 }
`
