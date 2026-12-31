import * as T from 'three'
import {scene,camera,renderer,mesh,shader,u,PI,rad,time,V} from './base.js'
import {sun} from './light.js'
import {highWindow} from './clerestory.js'
import {aperture} from './aperture.js'
const quad=`
 varying vec2 v;
 varying vec3 world;
 void main(){v=uv;world=position;gl_Position=vec4(position.xy,0.,1.);}
`
const gpu=`
 uniform sampler2D picture,zmap;
 uniform vec2 pixel,limits,slope;
 uniform mat3 orientation;
 uniform vec3 origin;
 uniform vec3 sun;
 float linearZ(vec2 uv){
  float d=texture2D(zmap,uv).r;
  return (limits.x*limits.y)/(limits.y-d*(limits.y-limits.x));
 }
 vec3 viewPoint(vec2 uv){
  float z=linearZ(uv);
  return vec3((uv-.5)*2.*slope*z,-z);
 }
 float lightLevel(vec3 c){return dot(c,vec3(.236,.678,.086));}
 ${highWindow}
 float shafts(vec3 P,float r){
  vec3 ray=orientation*P;
  float len=min(length(ray),58.);
  ray=normalize(ray);
  vec2 base=highPoint(origin),d=ray.xy-ray.z*(sun.xy/sun.z);
  float lo=0.,hi=len;
  // A sightline parallel to the panes' projection can stay in the
  // sunlit band for the entire length of the church.
  if(abs(d.y)>.00001){
   float a=(14.09-base.y)/d.y,b=(23.-base.y)/d.y;
   lo=max(0.,min(a,b));hi=min(len,max(a,b));
  }else if(base.y<14.09||base.y>23.)return 0.;
  if(hi<=lo)return 0.;
  float s=0.;
  for(int j=0;j<12;j++){
   float stepM=mix(lo,hi,(float(j)+r)/12.);
   vec2 pane;
   float value=openingAt(base+d*stepM,pane);
   float mullion=abs(fract((pane.x-.5)*3.333)-.5);
   float trace=1.-(1.-smoothstep(.018,.073,mullion))*.625*(1.-smoothstep(.49,.661,pane.y));
   s+=value*trace*(1.-smoothstep(glassZ-.582,glassZ,origin.z+ray.z*stepM));
  }
  float facing=max(0.,dot(ray,sun));
  return (1.-exp(-s*(hi-lo)*.00235))*(.76+1.11*facing*facing);
 }
`
const gather=gpu+`
 void main(){
  vec2 ref=(floor(v/pixel)+.5)*pixel;
  vec3 P=viewPoint(ref);
  vec2 r=gl_FragCoord.xy;
  float phase=fract(52.982*.0001+52.982*fract(dot(r,vec2(.06711056,.00583715))));
  float occlusion=0.;
  float zoom=smoothstep(4.65,5.9,t);
  if(P.z>-245.&&zoom>0.){
   vec2 d=pixel*2.;
   vec3 dx1=viewPoint(ref+vec2(d.x,0.))-P;
   vec3 dx2=P-viewPoint(ref-vec2(d.x,0.));
   vec3 dy1=viewPoint(ref+vec2(0.,d.y))-P;
   vec3 dy2=P-viewPoint(ref-vec2(0.,d.y));
   vec3 N=normalize(cross(abs(dx1.z)<abs(dx2.z)?dx1:dx2,abs(dy1.z)<abs(dy2.z)?dy1:dy2));
   float R=clamp(-P.z*.041,.36,1.69);
   vec2 radius=R/max(-P.z,.001)*.5/slope;
   vec2 p=vec2(cos(phase*6.283),sin(phase*6.283));
   for(int j=0;j<14;j++){
    float q=(float(j)+phase)/14.;
    vec2 uv=v+p*radius*(.088+.94*q*q);
    vec3 L=viewPoint((floor(uv/pixel)+.5)*pixel)-P;
    float dl=length(L);
    occlusion+=max(0.,dot(L,N)/max(.001,dl)-.102)*(1.-smoothstep(.15*R,R*1.61,dl));
    p=mat2(-.73737,.67549,-.67549,-.73737)*p;
   }
   occlusion=sat(occlusion*.146)*zoom;
  }
  float air=t>20.?shafts(P,phase):0.;
  gl_FragColor=vec4(occlusion,air,min(1.,(-P.z)/144.),1.);
 }`
const highlights=gpu+`
 void main(){
  vec3 glow=vec3(0.);
  for(int j=0;j<9;j++){
   vec2 d=vec2(float(j%3),float(j/3))-1.;
   vec3 c=texture2D(picture,v+d*pixel*1.29).rgb;
   float l=max(lightLevel(c),max(c.b,c.r)*.77);
   float k=mix(.66,.432,smoothstep(.67,2.,t)*(1.-smoothstep(4.86,5.21,t)));
   glow+=c*smoothstep(k,min(1.,k+.317),l);
  }
  gl_FragColor=vec4(glow/9.,1.);
 }`
const blur=`
 uniform vec2 axis;
 uniform sampler2D bright;
 void main(){
  vec3 sum=texture2D(bright,v).rgb*.1997;
  for(int i=1;i<=4;i++){
   float k=float(i);
   vec2 d=axis*(k*1.81-.61);
   float w=.2*exp(-k*k*.126);
   sum+=w*(texture2D(bright,v+d).rgb+texture2D(bright,v-d).rgb);
  }
  gl_FragColor=vec4(sum,1.);
 }`
const finish=gpu+aperture+`
 uniform sampler2D halo,factors;
 void main(){
  vec3 c=texture2D(picture,v).rgb;
  float z=linearZ(v);
  float on=smoothstep(.41,1.41,t);
  float real=smoothstep(5.,6.15,t);
  float town=smoothstep(11.41,15.,t);
  float nave=smoothstep(20.51,22.76,t);
  vec3 bloom=texture2D(halo,v).rgb;
  vec2 field=vec2(0.);
  float weights=.001;
  for(int j=0;j<9;j++){
   vec2 d=vec2(float(j%3),float(j/3))-1.;
   vec3 f=texture2D(factors,v+d*pixel*2.).rgb;
   float w=1./(1.+abs(min(144.,z)-144.*f.b)*.77+dot(d,d)*.15);
   field+=f.rg*w;weights+=w;
  }
  field/=weights;
  float room=1.-smoothstep(21.06,22.07,t);
  float contact=field.r;
  c*=1.-vec3(.84,.824,.757)*contact;
  float l=lightLevel(c);
  vec3 rich=(c-l)*mix(1.16,1.29,nave)+l;
  rich=mix(rich,pow(max(rich,vec3(0.)),vec3(1.06,1.12,1.16)),.65);
  vec3 toe=mix(vec3(.062,.076,.117),vec3(.047,.061,.09),nave);
  vec3 lift=mix(vec3(1.05,1.06,1.055),vec3(1.11,1.084,1.056),nave);
  vec3 printColor=smoothstep(vec3(.03),vec3(1.08),rich)*lift;
  printColor+=toe*pow(1.-sat(l),2.);
  c=mix(c,printColor,.73*real);
  float edge=dot(v-.5,v-.5);
  c*=1.-(.25+.28*nave)*edge;
  float lantern=smoothstep(1.65,2.72,t)*(1.-smoothstep(4.81,5.12,t));
  c+=bloom*(mix(.54,.115,real)+.233*lantern)*on*(1.-c*.54);
  c+=field.g*nave*vec3(.796,.767,.726);
  c+=bloom*nave*vec3(.318,.215,.123);
  float door=gauss((t-21.989)/.41);
  c*=1.-door*(.247+.44*smoothstep(0.,.23,edge));
  if(t>4.92&&t<5.34){
   c+=diffraction(vec3(-3.14,1.263,0.),t-5.009)*(1.-.58*c);
  }
  gl_FragColor=vec4(c+speck()*.49,1.);
 }`
export function makeAtmosphere(project){
 const photo=new T.WebGLRenderTarget(1,1,{samples:4})
 photo.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
 const fields=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
 const soft=[0,1].map(()=>new T.WebGLRenderTarget(1,1,{depthBuffer:false}))
 const stage=new T.Scene(),orth=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const common={picture:u(photo.texture),zmap:u(photo.depthTexture),pixel:u(new T.Vector2()),limits:u(new T.Vector2()),slope:u(new T.Vector2()),origin:u(camera.position),orientation:u(new T.Matrix3()),sun:u(sun),factors:u(fields.texture),halo:u(soft[0].texture)}
 const make=(fs,extra={})=>shader(fs,{...common,...extra},quad,{depthWrite:false,depthTest:false})
 const ao=make(gather),lights=make(highlights),grade=make(finish),filters=soft.map(rt=>make(blur,{axis:u(new T.Vector2()),bright:u(rt.texture)}))
 const screen=mesh(new T.PlaneGeometry(2,2),grade,stage);screen.frustumCulled=false
 const pass=(mat,to)=>{screen.material=mat;renderer.setRenderTarget(to);renderer.render(stage,orth)}
 const size=new T.Vector2()
 renderer.info.autoReset=false
 return ()=>{
  renderer.info.reset()
  project()
  renderer.getDrawingBufferSize(size)
  const W=size.x,H=size.y,ww=Math.ceil(W/4),hh=Math.ceil(H/4)
  if(W!==photo.width||H!==photo.height){
   photo.setSize(W,H)
   fields.setSize(Math.ceil(W/2),Math.ceil(H/2))
   for(let a of soft)a.setSize(ww,hh)
   filters[0].uniforms.axis.value.set(1/ww,0)
   filters[1].uniforms.axis.value.set(0,1/hh)
   common.pixel.value.set(1/W,1/H)
  }
  renderer.setRenderTarget(photo)
  renderer.render(scene,camera)
  common.limits.value.set(camera.near,camera.far)
  const s=Math.tan(rad(camera.fov*.5))
  common.slope.value.set(camera.aspect*s,s)
  common.orientation.value.setFromMatrix4(camera.matrixWorld)
  pass(ao,fields);pass(lights,soft[0]);pass(filters[0],soft[1]);pass(filters[1],soft[0]);pass(grade,null)
 }
}
