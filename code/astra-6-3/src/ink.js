import {wave} from './radiance.js'
import {volumeDepth} from './measure.js'
import * as T from 'three'
import {shader,u} from './base.js'
import {Shop} from './mason.js'
import {naveSection,braces,elevation} from './crystal.js'
import {footings} from './footing.js'
// The same survey grid turns a section into a nave, a plan into footings and the front into the western towers.
const liftVS=volumeDepth+`
 attribute vec4 aux;
 uniform float t,id;
 varying vec3 world;
 varying vec3 N;
 varying vec2 v;
 varying float fade,seed,finish;
 void main(){
  finish=aux.x;
  vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
  mat3 m=mat3(instanceMatrix);
  seed=aux.y;
  N=normalize(m*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))));
  float depth=volumeDepth(id,t);
  
  float k=0.;
  vec3 q=p;
  if(id<.5){
    k=smoothstep(2.62,4.13,t);
    // Keep the inner face under its ink as the volume opens backwards.
    // Limit the early width so the north aisle stays in front of the fold.
    float face=5.99*(1.-clamp((p.y-24.04)/6.67,0.,1.));
    q.z=mix(-14.,face,k)+(p.z-face)*mix(k,depth,.24);
  }else if(id<1.5){
    k=smoothstep(2.82,4.56,t);
    q.y=7.*(1.-k)+p.y*depth;
  }else if(id<2.5){
    k=smoothstep(2.5,5.,t);
    q.x=72.*(1.-k)+p.x*depth;
  }else{
    k=smoothstep(2.82,4.56,t);
    float grow=smoothstep(0.,1.,(t-3.664+.006*(p.x-8.))/.955);
    // Before the first light, collapse each brace to a point. An
    // invisible horizontal face would still block ink behind it.
    q.xz=mix(instanceMatrix[3].xz,p.xz,smoothstep(0.,.115,grow));
    q.y=7.*(1.-k)+mix(2.4,p.y,grow);
    depth=grow;
  }
  v=uv;
  world=q+vec3(0.,.13,0.);
  fade=smoothstep(.0,.62,depth);
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }`
const liftFS=wave+`
 varying vec3 N;
 varying float fade,seed,finish;
 uniform vec3 color;
 uniform float id;
 void main(){
  float lag=t-strike(world);
  if(lag>0.)discard;
  vec3 n=normalize(N);
  float rim=pow(1.-abs(dot(normalize(cameraPosition-world),n)),2.);
  float surface=.17+.12*seed+.28*max(0.,dot(n,vec3(-.69,.64,.35)));
  float scan=gauss((world.y-(t-3.92)*46.)*.81);
  vec3 outLight=(color*(surface+rim*.47)+scan*vec3(.44,.29,.137));
  if(finish>50.5&&finish<51.5)outLight+=mix(color,vec3(1.),.22)*.327;
  if(finish>51.5&&finish<52.5)outLight*=.52;
  if(id>2.5){
    float cool=smoothstep(4.12,18.81,world.y);
    vec3 pigment=mix(vec3(.93,.057,.128),color,cool);
    outLight=pigment*(.212+surface+.138*rim+float(finish>50.5)*.213);
  }
  float lead=gauss(lag*13.3);
  float hot=gauss(lag*35.1);
  float strength=.48+surface*.46+.171*rim;
  vec3 ember=vec3(1.,.526,.122)*strength;
  outLight=mix(outLight,ember,lead*.93);
  outLight+=vec3(.463,.296,.129)*hot+vec3(.12,.053,.022)*lead;
  gl_FragColor=vec4(outLight,.91*fade);
 }`
function form(id,s,c){
 const material=shader(liftFS,{color:u(new T.Color(c)),id:u(id)},liftVS,{transparent:true,side:T.FrontSide,depthWrite:true})
 const b=s.finish(material)
 for(const o of b.children)o.renderOrder=-5+id
 return b
}
export function makeInk(){
 const plan=new Shop(500),cut=new Shop(102),front=new Shop(512)
 footings(plan)
 naveSection(cut)
 elevation(front)
 const flying=new Shop(1420)
 braces(flying)
 const bodies=[form(0,cut,0x2dcada),form(1,plan,0xf74465),form(2,front,0xffa12d),form(3,flying,0x2dcada)]
 function update(t){for(let i=0;i<4;i++)bodies[i].visible=t>(i===3?3.35:2.19+.14*i)&&t<5.735}
 return update
}
