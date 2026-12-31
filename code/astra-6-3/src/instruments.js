import * as T from 'three'
import {PI,cos,sin,group,shader,plane,u,V,camera,ease,mix} from './base.js'
import {Shop,IRON,BRASS,OAK} from './mason.js'
import {milled,turned} from './lathe.js'
const brass=0xfad175,steel=0xb8bdc1,iron=0x615744,walnut=0x632e19,green=0x143434
const vertex=`
 attribute vec3 pig;
 attribute vec4 aux;
 varying vec3 base,N,world;
 varying float finish;
 varying vec2 v;
 void main(){
  mat4 m=modelMatrix*instanceMatrix;
  mat3 r=mat3(m);
  N=normalize(r*(normal/vec3(dot(r[0],r[0]),dot(r[1],r[1]),dot(r[2],r[2]))));
  v=uv;world=(m*vec4(position,1.)).xyz;
  base=pig;finish=aux.x;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }`
const body=`
 varying vec3 base,N;
 varying float finish;
 void main(){
  vec3 n=normalize(N),eye=normalize(cameraPosition-world);
  vec2 q=world.xz;
  vec2 patina=q+world.y*vec2(.423,.751);
  float bloom=fb(patina*vec2(1.16,.48));
  float oxide=smoothstep(.31,.77,bloom);
  vec3 scuff=texture2D(rnd,mat2(.092,.0021,-.017,.0063)*patina).rgb;
  float hair=smoothstep(.661,.96,scuff.r)*scuff.b;
  float rough=.057+.077*oxide+.021*hair;
  float groove=0.;
  if(finish==23.){
    float r=length(v),d=fract(r*39.);
    groove=(.5+.5*cos(d*6.283185))*(1.-smoothstep(.006,.018,fwidth(r)));
    rough+=groove*.009;
  }
  n=touch(n,.00032*scuff.r-.00051*hair-.000081*groove,.012);
  vec3 r=reflect(-eye,n);
  float D=max(0.,dot(n,normalize(atelierKey)));
  // A dark workroom around the metal, one window and a pale reflector.
  vec2 pane=vec2(r.x+.35*r.z,r.z-.21*r.x)+q.yx*vec2(.0012,.0014);
  float curtain=.26-.18*pane.x;
  float window=smoothstep(-.46-rough,-.46+rough,pane.x)*(1.-smoothstep(.49-rough,.49+rough,pane.x))
              *smoothstep(-.45-rough,-.45+rough,pane.y)*(1.-smoothstep(curtain-rough,curtain+rough,pane.y));
  float muntin=gauss((pane.x+.092)/(.025+rough*.81))+.79*gauss((pane.y+.074)/(.017+rough*.87));
  float key=window*(1.-muntin*(.79-rough*2.21));
  float rim=gauss((r.x+.264*r.z+.61)/(.027+rough*.71));
  float bounce=gauss((r.z+.33*r.x-.34)/(.11+rough*.73));
  float graze=pow(1.-sat(dot(n,eye)),3.);
  vec3 spec=base*vec3(1.08,1.,.943);
  vec3 c=spec*(.193+.164*D+.164*graze+.68*key+.576*rim+.218*bounce);
  c*=.939+.089*scuff.g-.161*oxide+.064*scuff.b;
  c+=vec3(.432,.386,.31)*(rim*.598+key*.43+.38*bounce+.146*graze);
  c+=spec*((.126*key+.067)*hair-.021*groove);
  if(finish==3.)c=base*(.4+.59*D+.138*scuff.r)+.085*window;
  c*=.54+.46*smoothstep(-1.26,-.08,world.y);
  c*=.8+.2*daylight(q);
  c*=1.-.905*smoothstep(.36,1.86,t);
  if(t>1.55&&hash(gl_FragCoord.xy+.5)<smoothstep(1.55,2.64,t))discard;
  gl_FragColor=vec4(c+speck(),1.);
 }`
// A single contact field per instrument. The key comes from the same
// window as the paper. Its projected direction stays fixed in the room
// when the tools turn to make space for the portfolio on a narrow screen.
function shadow(parent,x,z,theta,writing=false){
 const holder=group(parent,x,-1.291,z);holder.rotation.y=theta
 const w=writing?15:38,h=writing?84:80,origin=writing?30:22
 const material=shader(`
  varying vec2 sideLight;
  float dist(vec2 p){
   ${writing?`
   float width=1.065-.95*clamp((p.y-57.)/6.61,0.,1.);
   return length(vec2(p.x,p.y-clamp(p.y,-4.5,63.83)))-width;
   `:`
   p.x=abs(p.x);
   float z=dot(p,vec2(.20259,.97926));
   float a=dot(p,vec2(.97926,-.20259));
   float radius=mix(1.031,.92,smoothstep(2.,9.,z))-.705*sat((z-38.1)/9.15)-.19*sat((z-47.25)/6.71);
   float edge=length(vec2(a,z-clamp(z,1.94,54.)))-radius;
   float stem=length(vec2(p.x,p.y-clamp(p.y,-8.64,0.)))-1.22;
   float bolt=length(vec2(max(0.,p.x-5.85),p.y-14.65))-.18;
   float wheel=rectDist(p-vec2(0.,14.65),vec2(.81,1.08));
   return min(min(edge,stem),min(min(wheel,bolt),length(p)-3.57));
   `}
  }
  void main(){
   vec2 p=(v-.5)*vec2(${w}.,-${h}.)+vec2(0.,${origin}.);
   float ht=${writing?'1.017':'1.29*(1.-smoothstep(36.,54.,p.y))+.57*gauss((p.y-14.62)*1.55)'};
   float bleed=.1+.31*ht;
   float core=dist(p),drop=dist(p-ht*sideLight);
   float line=.55*exp(-max(core,0.)*2.34);
   float key=.58*(1.-smoothstep(-bleed,1.7*bleed,drop));
   float light=1.-smoothstep(.42,1.93,t);
   float alpha=(line+key*(1.-line)*(.31+.69*light))*(1.-smoothstep(1.34,2.64,t));
   gl_FragColor=vec4(vec3(.05,.016,.011)*light,alpha);
  }`,{},`
  varying vec3 world;
  varying vec2 v,sideLight;
  void main(){
   world=(modelMatrix*vec4(position,1.)).xyz;
   vec3 key=vec3(.92,0.,.7);
   sideLight=vec2(dot(normalize(modelMatrix[0].xyz),key),-dot(normalize(modelMatrix[1].xyz),key));
   v=uv;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
  }`,{transparent:true,depthWrite:false,side:T.FrontSide})
 plane(w,h,material,holder,0,0,origin)
}
const grip=turned([[-9.74,.01],[-9.74,.86],[-9.65,1.07],[-9.43,1.23],[-9.08,1.23],[-8.98,1.09],[-8.87,1.09],[-8.78,1.23],[-8.66,1.23,.083],[-4.92,1.23,.083],[-4.8,1.23],[-4.66,1.09],[-4.51,1.09],[-4.43,1.23],[-4.2,1.23],[-4.02,.96],[-3.15,.91],[-2.78,.01]],120,30)
const nut=turned([[-.91,.16],[-.91,.52],[-.84,.57],[-.77,.57],[-.77,.92],[-.706,1.05],[-.658,1.06,.062],[.658,1.06,.062],[.706,1.05],[.77,.92],[.77,.57],[.84,.57],[.91,.52],[.91,.16]],112,28)
function screw(s,x,y,z,r){
 const n=r>1?56:28
 s.post(x,y,z,r,.12,iron,IRON,1,n)
 s.post(x,y+.111,z,r*.932,.057,0x352417,IRON,.97,n)
 s.place(milled,x,y+.165,z,r,Math.sqrt(r),r,brass,23,1,new T.Quaternion().setFromAxisAngle(V(0,1,0),.69))
}
function dividers(s,parent,x,z,angle){
 s.at(x,-.02,z,angle,()=>{
  for(let a of [-1,1]){
   const t=.204*a
   s.at(0,0,0,t,()=>{
    s.link([0,0,1.59],[0,0,8.6],1.25,brass,BRASS,16,.69)
    s.link([0,0,7.73],[0,0,36.64],.96,brass,BRASS,8,.69)
    s.box(0,.67,21.54,1.03,.185,26.65,iron,IRON)
    s.box(0,.79,21.54,.88,.155,26.28,brass,BRASS)
    s.box(0,.89,22.16,.13,.047,23.3,walnut,OAK)
    s.link([0,0,35],[0,0,38.32],.92,brass,BRASS,20,.91)
    for(let j=0;j<3;j++)s.link([0,0,35.42+j*.43],[0,0,35.55+j*.43],.949,iron,IRON,18)
    s.link([0,0,38.34],[0,-.69,47.2],.697,steel,IRON,12,.29)
    s.link([0,-.69,47.2],[0,-1.27366,54],.205,steel,IRON,12,.031)
    screw(s,0,.69,37.56,.71);screw(s,0,.8,14.86,.61)
   })
  }
  s.place(grip,0,-.05,0,1,1,1,brass,BRASS,1,new T.Quaternion().setFromAxisAngle(V(1,0,0),PI/2))
  for(const z of [-8.93,-4.56])s.link([0,-.05,z-.064],[0,-.05,z+.064],1.119,iron,IRON,36)
  for(let h of [-1.11,1.01]){
   s.post(0,h,0,3.62,.34,brass,BRASS,1,40)
   s.post(0,h+.32,0,3.12,.095,iron,IRON,1,42)
   s.post(0,h+.396,0,2.928,.094,brass,BRASS,1,42)
  }
  s.ring(0,1.523,0,2.46,.047,iron,IRON,42,true)
  for(let j=0;j<48;j++){
   const a=j*PI/24
   s.box(2.734*sin(a),1.522,2.734*cos(a),.047,.04,j%4?.16:.37,iron,IRON,1,0,0,a)
  }
  screw(s,0,1.53,0,1.58)
  s.link([-5.78,.86,14.63],[6.43,.86,14.63],.169,steel,IRON,12)
  s.place(nut,0,.86,14.63,1,1,1,brass,BRASS,1,new T.Quaternion().setFromAxisAngle(V(0,0,1),-PI/2))
  for(const side of [-1,1]){
   for(let j=0;j<3;j++)s.link([side*(.92+j*.124),.86,14.63],[side*(.997+j*.124),.86,14.63],.21,iron,IRON,12)
   s.link([side*5.71,.86,14.63],[side*5.89,.86,14.63],.28,steel,IRON,20,.8)
  }
 })
 shadow(parent,x,z,angle)
}
function pencil(s,parent,x,z,a){
 const r=1.18,h=r*cos(PI/6)
 const polish=new T.Quaternion().setFromEuler(new T.Euler(PI/2,PI/6,0,'XYZ'))
 s.at(x,h-1.3,z,a,()=>{
  s.place(new T.CylinderGeometry(1,1,1,6),0,0,28.5,r,57,r,green,OAK,1,polish)
  s.place(new T.CylinderGeometry(.2,1,1,6),0,0,59.675,r,5.35,r,0xe7b475,OAK,1,polish)
  s.link([0,0,62.35],[0,0,63.99],.237,0x383537,OAK,12,.107)
  s.link([0,0,-2.9],[0,0,.05],1.006,brass,BRASS,32)
  for(let k=0;k<3;k++)s.link([0,0,-2.83+k*.93],[0,0,-2.65+k*.93],h,iron,IRON,32)
  s.link([0,0,-5.19],[0,0,-2.9],.97,0x882c1c,OAK,32)
  s.link([0,0,-5.31],[0,0,-5.19],.841,0x882c1c,OAK,32,1.153)
  for(let j of [-1,1])s.box(j*.44,h+.002,26.172,.043,.025,50.49,brass,BRASS)
  for(let k of [2.2,2.72,47.5,48.05])s.box(0,h+.006,k,.89,.019,.112,brass,BRASS)
 })
 shadow(parent,x,z,a,true)
}
export function instruments(parent,daylight){
 const g=group(parent),s=new Shop(678),tools=group(g),writing=group(g)
 const brassWork=shader(daylight+body,{},vertex,{side:T.FrontSide})
 dividers(s,tools,164,-61,-.157)
 s.finish(brassWork,tools)
 pencil(s,writing,-25.77,-6,-.322)
 s.finish(brassWork,writing)
 function arrange(bundle,X,Z,A,x=X,z=Z,a=A,scale=1){
  const r=a-A
  bundle.rotation.y=r
  bundle.scale.setScalar(scale)
  bundle.position.set(x-scale*(X*cos(r)+Z*sin(r)),1.3*(scale-1),z-scale*(Z*cos(r)-X*sin(r)))
 }
 let last=0
 return t=>{
  g.visible=t<2.64
  if(!g.visible||camera.aspect===last)return
  last=camera.aspect
  const tab=ease(.58,.977,last),sq=ease(.944,1.236,last),wide=ease(1.21,1.53,last)
  let divider=[116,mix(-134,-113,tab),mix(-1.214,-1.526,tab)]
  let lead=last<.53?[16,47,1.665]:[-6,-106,mix(2.026,1.684,tab)]
  if(last>.961){
   divider=last<1.234?[.4,mix(-116.5,-111,sq),1.491,mix(.94,.76,sq)]:
    [mix(153.3,164,wide),mix(-81,-61,wide),mix(-.052,-.157,wide),mix(.763,1,wide)]
   lead=[mix(-23.25,-46,wide),mix(-31,-36,wide),mix(-.066,.31,wide)]
  }
  arrange(tools,164,-61,-.157,...divider)
  arrange(writing,-25.77,-6,-.322,...lead)
 }
}
