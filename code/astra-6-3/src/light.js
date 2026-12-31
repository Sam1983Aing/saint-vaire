import {chimneyLight} from './stacks.js'
import {latten} from './latten.js'
import {gilding,cabochon} from './gilt.js'
import {cloth} from './kneeling.js'
import {weave,embroidery} from './fair-linen.js'
import {folio,script} from './missal.js'
import {dancing,candlelight} from './candles.js'
import {pipework} from './pipes.js'
import {highWindow} from './clerestory.js'
import {sill,flagstones} from './sill.js'
import {dressedStone} from './courses.js'
import {longGrain,saw,finishOak} from './heartwood.js'
import {staves} from './market.js'
import {limestone,patina} from './quarry.js'
import {linen} from './canvaswork.js'
import {drapery} from './drapery.js'
import {portraits} from './portrait.js'
import {panelVS,panelFS,fronts} from './tenements.js'
import {loadStone} from './raising.js'
import {wave} from './radiance.js'
import {litRose} from './corona.js'
import * as T from 'three'
import {PI,TAU,rad,cos,sin,seed,group,tex,shader,V,u,time,renderer,scene,camera,common} from './base.js'
import {glassWindows} from './glazier.js'
import {painter} from './engraving.js'
const sun=V(-.52,1,.36).normalize(),sunVP=new T.Matrix4()
const shadeRT=new T.WebGLRenderTarget(2048,2048,{format:T.RedFormat})
shadeRT.depthTexture=new T.DepthTexture(2048,2048,T.UnsignedIntType)
const modelRT=new T.WebGLRenderTarget(2048,2048,{format:T.RedFormat})
modelRT.depthTexture=new T.DepthTexture(2048,2048,T.UnsignedIntType)
const outskirts=new T.WebGLRenderTarget(2048,2048,{format:T.RedFormat})
outskirts.depthTexture=new T.DepthTexture(2048,2048,T.UnsignedIntType)
const crossing=new T.WebGLRenderTarget(1536,1536,{format:T.RedFormat})
crossing.depthTexture=new T.DepthTexture(1536,1536,T.UnsignedIntType)
const liftVP=new T.Matrix4()
for(const rt of [shadeRT,modelRT,crossing,outskirts]){
 const depth=rt.depthTexture
 depth.compareFunction=T.LessEqualCompare
 depth.magFilter=depth.minFilter=T.LinearFilter
}
export function bakeSun(land,target=shadeRT){
 if(target===shadeRT)bakeSun([land[0]],modelRT)
 const c=new T.OrthographicCamera(-69,69,68,-68,.1,264)
 const at=V(23,7,0)
 c.position.copy(at).addScaledVector(sun,125);c.lookAt(at);c.updateMatrixWorld()
 sunVP.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)
 const only=new T.Scene()
 only.overrideMaterial=new T.MeshDepthMaterial({side:T.DoubleSide})
 const held=land.map(b=>[b,b.parent,b.visible])
 for(const b of land){only.add(b);b.visible=true}
 renderer.setRenderTarget(target);renderer.render(only,c)
 // A second extent on the same light axis reaches the last row of houses.
 if(target===shadeRT){
  c.left=c.bottom=-184
  c.right=c.top=184
  c.updateProjectionMatrix()
  renderer.setRenderTarget(outskirts);renderer.render(only,c)
 }
 renderer.setRenderTarget(null)
 for(const [b,owner,on] of held){owner.add(b);b.visible=on}
 only.overrideMaterial.dispose()
}
// Only the flying stones need new shadows. Use the same instance buffer,
// clock, rotation and travel shader as the colour pass.
export function movingSun(flying){
 const c=new T.OrthographicCamera(-42,42,46,-46,.1,150)
 const at=V(21,11,0)
 c.position.copy(at).addScaledVector(sun,86);c.lookAt(at);c.updateMatrixWorld()
 liftVP.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)
 const pass=new T.Scene()
 const m=shader('void main(){gl_FragColor=vec4(0.);}',{flight:u(1),domain:u(1)},instanceVS,{defines:{BED:1,FIELD:'1.',LIFT:'1.'},side:T.FrontSide,colorWrite:false})
 for(const child of flying.children){
  if(child.count<20)continue
  const proxy=new T.InstancedMesh(child.geometry,m,0)
  proxy.instanceMatrix=child.instanceMatrix
  proxy.count=child.count
  proxy.userData.source=child
  proxy.frustumCulled=false
  pass.add(proxy)
 }
 return (warm=false)=>{
  if(!warm&&(time.value<6.1||time.value>10.48))return
  for(const m of pass.children){
   m.count=m.userData.source.count
   m.visible=m.count>0
  }
  const prior=renderer.getRenderTarget()
  renderer.setRenderTarget(crossing);renderer.render(pass,c);renderer.setRenderTarget(prior)
 }
}
export function glassArt(){
 const {c,g,circle,line,path,flower}=painter(1024,1024)
 const rand=seed(13236),lead='#201529'
 const blues=['#50cded','#297bd7','#392283','#2474af','#1369a0','#72edef','#3676fb','#297cc0','#69c9d4']
 const reds=['#da2a3a','#ff7960','#af282c','#ee4449','#eb497e','#c22548']
 const yellow=['#ffd675','#ffb239','#ffdf89','#fff2cb','#ffe573']
 const pick=a=>a[(rand()*a.length)|0],pal=[blues,reds,yellow]
 g.translate(512,512);g.fillStyle=lead;g.fillRect(-512,-512,1024,1024)
 const point=(a,r)=>[r*sin(a),r*cos(a)]
 function band(n,lo,hi,p,offset=0){
  for(let j=0;j<n;j++){
   let a=TAU*(j+offset)/n,b=a+TAU/n
   path([point(a,lo),point(b,lo),point(b,hi),point(a,hi)],3,lead,pick(p),true)
  }
 }
 function petal(cy,h,w,col,s=1){
  g.beginPath();g.moveTo(0,cy-h)
  g.bezierCurveTo(w*.43,cy-h*.46,w*1.55,cy+h*.51,0,cy+h)
  g.bezierCurveTo(-w*1.55,cy+h*.51,-w*.43,cy-h*.46,0,cy-h)
  g.fillStyle=col;g.strokeStyle=lead;g.lineWidth=3*s;g.fill();g.stroke()
 }
 for(let j=0;j<25;j++)band(96,j*21,j*21+21,blues,j%2*.5)
 for(let j=0;j<12;j++){
  g.rotate(TAU/12)
  for(const x of [-1,1]){
   g.save();g.scale(x,1)
   g.rotate(.137);petal(298,132,38,pick(reds))
   for(let k=0;k<6;k++)circle(0,239+k*22,8,2,lead,pick(yellow))
   g.restore()
  }
  petal(281,167,78,pick(yellow))
  petal(282,142,68,pick(blues))
  petal(259,111,41,pick(reds))
  for(let a=0;a<6;a++){
   g.save();g.translate(0,352);g.rotate(a*TAU/6);circle(0,32,18,3,lead,pick(yellow));g.restore()
  }
  circle(0,352,30,4,lead,pick(reds));circle(0,352,15,3,lead,pick(yellow))
  line(0,321,0,134,4,lead)
  for(let j=0;j<4;j++){
   const py=218+j*21
   for(let k of [-1,1])path([[0,py],[k*30,py+19],[k*24,py-3],[0,py-8]],3,lead,pick(blues),true)
  }
  line(0,439,0,491,3,lead)
  g.rotate(TAU/24)
  circle(0,398,31,4,lead,pick(yellow));circle(0,398,21,3,lead,pick(blues))
  g.rotate(-TAU/24)
 }
 for(let j=0;j<4;j++)band(144,446+j*16,462+j*16,[yellow,reds,blues,yellow][j],.5*(j%2))
 band(48,134,163,yellow);band(48,116,137,reds)
 for(let j=0;j<12;j++){g.rotate(PI/6);circle(0,87,22,3,lead,pick(blues));petal(65,43,18,pick(yellow))}
 circle(0,0,41,5,lead,'#fff6b1');circle(0,0,27,4,lead,'#ffaf29')
 return tex(c)
}
const member=longGrain+`
 #ifdef FITTING
 varying vec3 joint;
 #endif
`
const instanceVS=member+`
 attribute vec3 pig;
 attribute vec4 aux;
 #ifdef SUBDIVIDE
 attribute vec3 anchor;
 attribute vec4 relief;
 #endif
 uniform float t;
 const float domain=FIELD,flight=LIFT;
 varying vec2 v;
 varying vec3 n,world,rp,paint;
 varying vec4 detail;
 varying float land;
 ${loadStone}
 ${drapery}
 void main(){
  mat4 m=modelMatrix*instanceMatrix;
  vec3 pt=position,axis=normal;
  v=uv;
  #ifdef SUBDIVIDE
  float finer=smoothstep(17.93,19.54,t);
  if(finer<1.){
   pt=mix(anchor,pt,finer);
   axis=mix(relief.xyz,normal,finer);
   v.x=mix(relief.w,uv.x,finer);
  }
  #endif
  #ifdef FRONTAGE
  pt=hem(pt,uv,aux);
  #endif
  ${dancing}
  vec3 pos=(m*vec4(pt,1.)).xyz;
  vec3 p=instanceMatrix[3].xyz;
  mat3 b=mat3(m);
  n=normalize(b*(axis/vec3(dot(b[0],b[0]),dot(b[1],b[1]),dot(b[2],b[2]))));
  ${saw}
  rp=pos;paint=pig;detail=aux;
  #ifdef FITTING
  joint=(instanceMatrix*vec4(pt,1.)).xyz;
  #endif
  // Choose the complete leaded window once per pane, never per fragment.
  if(aux.x==13.){
   float ratio=length(b[0])/length(b[1]);
   float order=step(10.25,abs(p.z))+step(4.24,p.x)+step(21.,p.y)+step(0.,p.z);
   float pair=mod(order,3.)<1.?2.:mod(order,3.)<2.?4.:5.;
   detail.w=pig.r>.186?3.:pig.r>.126?pair:mod(floor((p.x-8.)/7.),2.);
   detail.y=ratio;
  }
  ${panelVS}
  #ifdef FRONTAGE
  if(aux.x==19.)rp=position;
  if(aux.x==20.)detail.xyz=vec3(14.,.456,1.);
  #endif
  thud=0.;
  land=1.;
  if(domain<1.5||domain==4.){
   hoist(pos,n,p);
   if(pos.y < -3900.){gl_Position=vec4(2.,2.,2.,1.);return;}
  }else if(domain==3.){
   float arrive=aux.w;
   float k=smoothstep(arrive,arrive+1.16,t);
   if(aux.x==18.){
    pos.xz=mix(aux.yz,pos.xz,k);
    detail.xyz=vec3(3.,.43,.94);
   }
   pos.y=(pos.y+.56)*k-.56;
   if(k<.002){gl_Position=vec4(2.,2.,2.,1.);return;}
  }
  world=pos;
  gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }`
const beam=`
 uniform vec3 sun;
 uniform mat4 sunVP;
 uniform highp sampler2DShadow sunDepth,modelDepth,farDepth;
 uniform highp sampler2DShadow liftDepth;
 uniform mat4 liftVP;
 float crossingLight(vec3 P,vec3 N){
  if(t<6.1||t>10.48)return 1.;
  vec3 p=(liftVP*vec4(P+.045*N,1.)).xyz*.5+.5;
  if(min(p.x,p.y)<.002||max(p.x,p.y)>.998)return 1.;
  p.z-=.000244;
  vec3 d=vec3(.000705,.000346,0.);
  return .25*(texture(liftDepth,p+d)+texture(liftDepth,p-d)
    +texture(liftDepth,p+vec3(-d.y,d.x,0.))+texture(liftDepth,p+vec3(d.y,-d.x,0.)));
 }
 float direct(vec3 P,vec3 N){
  vec4 cp=sunVP*vec4(P+N*.061,1.);
  vec3 sc=cp.xyz*.5+.5;
  #if defined(FRONTAGE) || defined(PAVEMENT)
   float k=smoothstep(.927,.992,max(abs(cp.x),abs(cp.y)));
   float distant=1.;
   if(k>0.&&t>12.96){
    vec3 q=(sunVP*vec4(P+N*.126,1.)).xyz;
    q.xy*=vec2(69.,68.)/184.;
    float grow=smoothstep(12.96,14.86,t);
    distant=mix(1.,texture(farDepth,q*.5+vec3(.5,.5,.499579)),grow);
   }
   if(k>=1.)return distant;
  #else
   if(min(sc.x,sc.y)<.002||max(sc.x,sc.y)>.998)return 1.;
  #endif
  float result=0.;
  for(int j=0;j<4;j++){
    vec2 d=mat2(1.078,.526,-.526,1.078)*(vec2(float(j%2),float(j/2))-.5);
    vec2 uv=sc.xy+d/2048.;
    if(t<14.8)result+=(1.-smoothstep(12.8,14.8,t))*texture(modelDepth,vec3(uv,sc.z-.000157));
    if(t>12.8)result+=smoothstep(12.8,14.8,t)*texture(sunDepth,vec3(uv,sc.z-.000157));
  }
  #if defined(FRONTAGE) || defined(PAVEMENT)
   return mix(.25*result,distant,k);
  #else
   return result*.25;
  #endif
 }
 vec3 metal(vec3 R,vec3 f0,float k){
  float side=smoothstep(.2,.3,abs(R.z));
  float sky=smoothstep(.0,.35,R.y);
  float bar=smoothstep(.41,.485,abs(fract(atan(R.z,R.x)*1.91)-.5));
  float w=smoothstep(.02,.13,R.y)*(1.-smoothstep(.7,.84,R.y))*side*(1.-bar);
  vec3 env=mix(vec3(.125,.071,.061),vec3(.52,.52,.46),sky);
  env+=vec3(1.28,1.07,.69)*w*(1.-k);
  env+=vec3(1.,.714,.25)*pow(max(0.,dot(sun,R)),22.)*1.6;
  return (1.-exp(-env*f0*1.31))*vec3(1.04,.998,.93);
 }
 uniform sampler2D glassMap;
 uniform sampler2D glassLights;
 vec3 windowPane(vec2 p,float id,float blur){
  vec2 inset=clamp(p,.007,.993);
  vec2 tile=id<4.?vec2(mod(id,2.),1.-floor(id*.5)):vec2(2.,5.-id);
  vec2 uv=(inset+tile)/vec2(3.,2.);
  return texture2D(glassLights,uv,blur).rgb;
 }
 ${highWindow}
 vec3 tint(vec3 p,vec2 gradientX,vec2 gradientY){
  vec2 p2=highPoint(p),pane;
  float mask=openingAt(p2,pane);
  float x=p2.x;
  float bar=.35+.65*smoothstep(.012,.038,abs(fract((pane.x-.5)*3.333)-.5));
  float rosette=.26+.74*smoothstep(.01,.04,abs(length((pane-vec2(.5,.756))*vec2(1.,1.79))-.175));
  float steel=mix(bar,rosette,smoothstep(.5,.6,pane.y));
  float id=mod(floor((x-8.)/7.),2.);
  vec2 atlas=(clamp(pane,.007,.993)+vec2(id,1.))/vec2(3.,2.);
  vec3 light=textureGrad(glassLights,atlas,gradientX,gradientY).rgb;
  float amber=dot(light,vec3(.27,.52,.21));
  light=.84*light+amber*vec3(.27,.226,.172);
  return pow(light,vec3(1.13))*mask*steel;
 }
 vec3 tint(vec3 p){
  vec2 lookup=highPoint(p)*exp2(2.33)/vec2(14.34,17.12);
  return tint(p,dFdx(lookup),dFdy(lookup));
 }

`
const body=member+finishOak+latten+gilding+cabochon+wave+litRose+`
 #if defined(BED) || defined(CARVED) || defined(NAVE)
 uniform sampler2D cutStone;
 #endif
 #ifdef NAVE
 uniform sampler2D yarns,bookMap,panels;
 #endif
 #ifdef FRONTAGE
 uniform sampler2D sidesOfTown;
 #endif
 varying vec3 n,rp,paint;
 varying vec4 detail;
 varying float land,thud;
 const float domain=FIELD,flight=LIFT;
 ${portraits}
 ${sill}
 void main(){
  float kind=detail.x;
  vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);
  vec3 eye=cameraPosition-world;
  float depth=length(eye);
  vec3 V=eye/depth,R=reflect(-V,N);
  vec3 P=rp;
  vec2 colourPlane=highPoint(P)*exp2(2.33)/vec2(14.34,17.12);
  vec2 sunX=dFdx(colourPlane),sunY=dFdy(colourPlane);
  vec3 A=paint;
  float dotL=max(dot(N,sun),0.);
  float sky=N.y*.5+.5;
  float ao=detail.z;
  bool indoors=domain==2.||domain==4.;
  float inRoom=indoors?1.:0.;
  float enter=smoothstep(-1.,3.,cameraPosition.x);
  if(domain<1.5&&abs(P.z)<13.&&P.x>.6)inRoom=enter;
  vec2 q=vec2(P.x+P.z,P.y+P.x*.21-P.z*.36);
  vec2 uv=abs(N.y)>.68?P.xz:vec2(abs(N.x)>.68?P.z:P.x,P.y);
  float chip=fb(q*.63)-.5;
  float grit=noise(q*14.);
  float lum=.923+.128*detail.y+chip*.135+(grit-.5)*.085;
  vec3 c=A;
  ${patina}
  ${flagstones}
  ${dressedStone}
  #ifdef CARVED
  // A finer point dressed the features than the surrounding blocks.
  // One projection covers multiple sculpted pieces of the same stone.
  vec2 stoneUV=vec2(P.z-.54*P.x,P.y+.236*P.x-.075*P.z);
  vec4 skin=texture2D(cutStone,stoneUV/1.15);
  float pit=skin.r-.49;
  float flake=skin.b-.5;
  float ironStain=skin.g-.5;
  float splash=1.-smoothstep(.2,2.,P.y+.35*grit);
  float deposit=sat(.116+.21*splash+.235*(skin.a-.5)+.095*(1.-sky));
  float polish=kind==14.?.64:1.;
  lum+=polish*(.184*pit+ironStain*.138+(.131+.089*dotL)*flake);
  lum-=.147*deposit;
  c*=vec3(.981,1.044,1.139)+vec3(.029,-.047,-.113)*ironStain;
  c=mix(c,c.ggg,deposit*.519);
  #endif
  ${panelFS}
  ${chimneyLight}
  ${staves}
  ${linen}
  float outdoors=1.-inRoom;
  float beamOnFace=1.;
  if(dotL>0.&&outdoors>.01){
   beamOnFace=direct(world,N);
   // Daylight on the folded page reaches a stone from both sides.
   if(t>6.1&&t<10.48){
    float fill=flight>.5?.245:.39;
    beamOnFace=min(beamOnFace,mix(crossingLight(world,N),1.,fill));
   }
  }
  float shade=mix(1.,beamOnFace,smoothstep(6.,7.,t));
  if(kind==4.){
    vec2 r=vec2(uv.x*3.5,(uv.y+abs(N.y)*P.y*.5)*3.4);
    r.x+=.5*mod(floor(r.y),2.);
    vec2 f=fract(r);
    lum+=.15*hash(floor(r))-.18*smoothstep(.87,.98,f.y)-.08*smoothstep(.89,.98,f.x);
  }
  #ifdef FRONTAGE
  if(kind==7.){
    bool slate=paint.b>paint.r;
    float slope=detail.y;
    vec2 r=v*(slate?vec2(4.34,3.87):vec2(4.93,3.62));
    r.x+=slope;
    vec2 fw=max(vec2(.0001),fwidth(r));
    float fade=(1.-smoothstep(.185,.926,max(fw.x,fw.y)))*(1.-.358*smoothstep(11.,64.,depth));
    float row=floor(r.y);
    r.x+=.5*mod(row,2.)+.147*(hash(vec2(slope,row))-.5);
    float firing=hash(floor(r));
    vec2 f=fract(r);
    float foot=abs(f.x-.5)*2.;
    // Rounded lip, a narrow sunlit strip, then the dark return below it.
    float edge=f.y-.114-.045*firing-(slate?.033:.123)*foot*foot;
    float lip=smoothstep(-.024-fw.y*.34,.019+fw.y*.34,edge);
    float joint=1.-smoothstep(.015,.082+fw.x*.47,.5-foot*.5);
    float face=smoothstep(-.17-fw.y*.3,-.042,edge);
    float gleam=1.-smoothstep(.028,.111+fw.y*.37,edge);
    float tunnel=slate?.014:.106;
    float roll=tunnel*sin(6.283*(f.x+.086))*(1.-foot*.39);
    float overlap=lip*gleam*.206-(1.-lip)*face*.399;
    float groove=joint*(.148+.15*foot)*smoothstep(.026,.098,edge);
    float slopeLight=(overlap+roll-groove)*.21/(.21+fw.y*.85);
    float stain=fb(P.xz*.93+P.y*.4);
    float soot=(1.-smoothstep(.01,.87,v.y))*(.08+stain*.15);
    float chips=(grit-.51)*.122;
    lum+=-.008+fade*(slopeLight+chips+.211*(firing-.5))+.23*(stain-.5)-soot;
    if(!slate)c=mix(c,vec3(.464,.319,.232),.138);
    c+=fade*vec3(.054,.034,.018)*(firing-.42);
    c=mix(c,vec3(.184,.19,.082),smoothstep(.603,.898,stain)*(.089+.76*soot));
  }
  if(kind==24.){
    float px=fwidth(v.x)*4.;
    float lip=smoothstep(.02,.09,v.y);
    float seam=1.-smoothstep(.004,.087+px*.32,abs(fract(v.x*4.54)-.5));
    c*=.61+.29*lip-.19*seam*(1.-smoothstep(.12,1.,px));
  }
  #endif
  #ifndef NAVE
  if(kind==3.){
   float u=uv.x+.025*noise(uv*vec2(2.,.49));
   lum+=.26*(noise(vec2(u*82.,uv.y*2.))-.5)+.23*(noise(vec2(u*12.,uv.y*.38))-.5);
   lum-=.17*step(.89,fract(u*5.));
  }
  #endif
  float reflected=max(0.,dot(-N,sun));
  vec3 ambient=mix(vec3(.40,.273,.199),vec3(.65,.72,.90),sky);
  vec3 sunlight=vec3(.78,.633,.416)*shade*dotL;
  float base=.76+.24*smoothstep(0.,4.1,abs(P.y));
  vec3 lit=ambient*base+sunlight+.073*reflected;
  if(inRoom>.001){
   float crown=smoothstep(3.,23.,P.y);
   float west=(1.-smoothstep(0.,7.,P.x));
   float east=smoothstep(43.,57.,P.x);
   float rim=pow(1.-abs(dot(N,V)),3.);
   vec3 up=mix(vec3(.32,.285,.28),vec3(.68,.65,.63),sky);
   vec3 bounce=up*(.69+.45*crown)+vec3(.18,.17,.22)*max(0.,-N.z);
   bounce+=vec3(.4,.28,.135)*(east*.72+west*.62)*(.28+sky*.45);
   bounce+=rim*.09+vec3(.59,.49,.32)*dotL*(.2+.65*crown);
   lit=mix(lit,bounce,inRoom);
   if(P.z<6.1&&P.x>6.&&P.x<61.)lit+=tint(P,sunX,sunY)*(.18+dotL)*1.6;
  }
  if(domain==4.&&P.x<-.43){
   float recess=1.-smoothstep(1.82,4.75,abs(P.z));
   float light=mix(.586,1.,smoothstep(.31,2.76,P.y));
   vec3 stoneKey=normalize(vec3(-.86,.78,.39));
   float hit=max(dot(N,stoneKey),0.);
   vec3 porchLight=vec3(.419,.431,.494)*(.75+sky*.49)+vec3(.592,.481,.288)*hit;
   porchLight*=light*(1.-.269*recess);
   lit=mix(lit,porchLight,.85);
  }
  #ifdef FRONTAGE
  if(kind==19.){
   c=expression(P,paint,detail.y,v.x);
   lit=vec3(.634,.609,.627)+vec3(.412,.378,.341)*shade*max(0.,dot(N,sun));
   lum=.861+.142*v.x;
  }
  #endif
  c*=lit*lum*ao;
  #ifdef NAVE
  if(kind==3.){
   float top=smoothstep(.02,1.16,P.y);
   float endRail=gauss((abs(P.z)-1.87)/.26);
   vec3 skyKey=vec3(.136,.148,.179)*(.5+.5*max(N.y,0.));
   float penumbra=1.-.147*gauss((P.y-.709)/.194)*(1.-endRail);
   vec3 light=(lit+skyKey)*(.868+.132*top)*penumbra;
   light+=vec3(.116,.085,.056)*endRail*sat(-N.z*sign(P.z));
   vec3 dye=A*vec3(1.083,1.446,1.672);
   vec3 wood=oiled(N,V,R,P,dye,light,detail.w,detail.y);
   c=wood*ao;
  }
  #endif
  #ifdef BED
  if(kind==3.){
   vec3 key=vec3(.736,.679,.639)*(.847+.211*sky)+vec3(.16,.123,.072)*max(0.,-N.x);
   vec3 plank=oiled(N,V,R,P,A*vec3(.791,.86,1.093),key,detail.w,detail.y)*ao;
   if(P.y<3.142&&P.x<.1&&abs(abs(P.z)-10.25)<1.68)c=plank;
  }
  #endif
  #ifdef FITTING
  if(kind==3.){
   vec3 key=vec3(.716,.679,.696)*(.889+.203*sky)+vec3(.16,.123,.072)*max(0.,-N.x);
   vec3 stain=vec3(1.174,1.578,1.781)*A;
   c=oiled(N,V,R,joint,stain,key,detail.w,detail.y)*ao;
  }
  #endif
  ${cloth}
  ${embroidery}
  ${script}
  #ifdef NAVE
  if(kind==30.)c=glassStone(N,V,R,A,P,detail.y);
  if(kind==29.){
   float skyLight=gauss((R.y-.317)/.183);
   float star=pow(sat(dot(R,normalize(vec3(-.368,.769,.552)))),69.);
   float reflection=pow(1.-sat(dot(N,V)),2.);
   c=A*(.46+.54*sky+.46*abs(R.y))+vec3(.679,.823,.967)*(.86*star+.144*reflection+.069*skyLight);
  }
  #endif
  if(kind==14.){
   c*=v.x;
  }
  if(kind==2.||kind==1.||kind==11.){
   vec3 f0=kind==2.?vec3(1.,.71,.29):kind==1.?vec3(.32,.295,.267):vec3(.86,.56,.26);
   #ifdef FITTING
   c=reflectPorch(N,V,P,joint,kind,detail.w,ao);
   #elif defined(NAVE)
   c=leafGold(N,V,P,kind,detail.y,ao,detail.w);
   #else
   c=metal(R,f0,.125+chip*.27)*ao*(.85+.24*grit)+A*lit*.15;
   #endif
   #ifdef BED
   if(kind==2.||kind==11.){
    // Far above the square the metal sees the land and both long windows
    // of the workshop. Keep a slim hot line across the other side of the sun.
    float flare=pow(sat(dot(R,normalize(vec3(-.41,-.35,-.66)))),8.);
    float west=pow(sat(dot(R,normalize(vec3(.91,-.29,.13)))),11.);
    float rim=1.-sat(dot(N,V));
    float height=smoothstep(23.,43.,P.y);
    float field=.22+.143*sky+.16*smoothstep(-.37,.11,R.y);
    vec3 ground=vec3(1.,.712,.386)*(field+.38*flare+.24*west);
    vec3 returnLight=vec3(.16,.143,.126)*rim*rim;
    float grain=.932+.19*grit;
    float gilded=kind==2.?1.:.46;
    c+=((.51+.49*height)*ground*grain+returnLight)*gilded*ao*(1.-c);
   }
   if(kind!=2.){
    vec3 face=reflectPorch(N,V,P,P,kind,detail.w,ao);
    if(P.y<3.15&&P.x<0.&&abs(abs(P.z)-10.25)<1.59)c=face;
   }
   #endif
  }
  if(kind==5.||kind==12.||kind==13.){
   vec3 f=kind==12.?texture2D(glassMap,v).rgb:kind==13.?windowPane(v,detail.w,-.42):paint;
   float interior=indoors?1.:enter;
   float fleck=.862+.218*noise(uv*9.)+.12*(noise(uv*53.)-.5);
   float intensity=kind==12.?1.049:1.253;
   if(kind==13.&&detail.w==3.)intensity=.78;
   #ifdef NAVE
   if(kind==13.&&detail.w==3.){
    float i=floor(P.z/1.17+3.5);
    vec2 a=vec2((i+clamp(v.x,.006,.994))/7.,v.y);
    f=texture2D(panels,a,-.32).rgb;
    intensity=.858;
   }
   #endif
   c=f*(.632+interior*(intensity-.632))*fleck+vec3(.023,.069,.105)*outdoors;
   #ifdef FRONTAGE
   if(kind==5.){
    vec2 pane=v*vec2(4.,5.);
    vec2 fw=max(fwidth(pane),vec2(.0003));
    float cell=hash(floor(pane)+detail.y)-.5;
    float angle=1.-sat(dot(V,N));
    float height=R.y+cell*.064+chip*.061+.051*grit;
    float air=smoothstep(-.043,.299,height);
    float flare=gauss((height-.16)/.096);
    float strength=.102+.168*air+.234*angle*angle+.126*flare;
    vec3 reflected=mix(vec3(.523,.326,.163),vec3(.583,.764,.864),air);
    vec3 room=mix(vec3(.067,.086,.096),vec3(.26,.133,.059),smoothstep(.72,.96,detail.y));
    vec2 edge=abs(fract(pane)-.5);
    float muntin=smoothstep(.416,.502,max(edge.x,edge.y));
    float reveal=smoothstep(0.,.14,min(1.-v.y,min(v.x,1.-v.x)));
    float show=1.-smoothstep(.085,.774,max(fw.x,fw.y));
    c=mix(room,reflected,strength+.112*cell*show);
    c*=.61+reveal*.39-.44*muntin*show;
   }
   #endif
   #ifdef BED
   if(kind!=5.&&interior<1.){
    // Windblown streaks of light on slightly uneven glass. The luminance
    // of the lead separates its reflection from those of the coloured cells.
    float lead=smoothstep(.164,.341,max(f.x,max(f.y,f.z)));
    float angle=1.-sat(dot(N,V));
    float splay=dot(f-.41,vec3(-.073,.068,.085))+.092*chip-.017+.021*(grit-.5);
    float horizon=R.y+splay;
    float cloud=smoothstep(-.116,.23,horizon);
    float scatter=.16*noise(vec2(17.*R.x-7.*R.z,15.*horizon)+splay);
    float edge=.22*gauss((horizon-.065)/.065)+.074;
    float real=smoothstep(11.61,14.77,t);
    vec3 skyHue=mix(vec3(.744,.759,.823),vec3(.438,.721,.994),real);
    vec3 light=mix(vec3(.543,.351,.241),skyHue,cloud);
    float shine=(.076+angle*angle*.29+cloud*.074+scatter*.424+edge*.335)*lead;
    vec3 dark=f*fleck*(.502+.052*beamOnFace)+vec3(.025,.039,.072);
    vec3 outer=mix(dark,light,shine);
    c=mix(outer,c,interior);
   }
   #endif
   if(kind==12.&&length(v-.5)>.5)discard;
   if(kind==13.&&v.y>1.-.84*detail.y*(1.-sqrt(max(0.,1.-abs(v.x-.5)*2.))))discard;
  }
  ${candlelight}
  ${pipework}
  if((domain<1.5||domain==4.)&&t<12.8){
    float h=strike(P);
    if(t<h)discard;
    float f=gauss((t-h)/.068);
    // Plaster returns cool light from the window. The surrounding paper
    // adds a little warmth to undercuts and the backs of the buttresses.
    vec3 plaster=mix(vec3(.186,.16,.144),vec3(.96,.882,.72),sat(.095+sky*.48+dotL*.55))*ao;
    vec3 north=mix(vec3(.268,.217,.167),vec3(.589,.594,.617),sky);
    vec3 bounce=vec3(.048,.037,.026)*sat(.46-.22*N.z+.39*N.x);
    float edge=1.-sat(dot(N,V));
    float window=dotL*(.146+.854*beamOnFace);
    vec3 white=north+bounce+vec3(.522,.447,.328)*window;
    white+=vec3(.079,.092,.117)*edge*edge;
    // Compress the brightest upward-facing faces together, preserving the
    // colour of the moulding and the layers of the miniature roof.
    float peak=max(white.r,max(white.g,white.b));
    float over=max(0.,peak-.726);
    white*=1.-(over*over)/((.341+over)*peak);
    white*=ao*(.995+.043*chip+.023*(grit-.5));
    plaster=mix(plaster,white,smoothstep(.068,.379,t-h));
    float lift=.361+.319*sky+.208*dotL+.144*abs(dot(N,normalize(P-cameraPosition)));
    plaster+=f*vec3(.748,.354,.064)*lift;
    plaster+=vec3(.291,.144,.029)*gauss((t-h)/.019);
    plaster.g*=1.-.094*f;
    plaster.b*=1.-.359*f;
    if(t>5.11&&t<5.68&&P.x<.06&&abs(P.z)<6.2&&P.y>12.1&&P.y<30.)plaster+=petalLight(P,kind);
    
    float settled=land;
    #ifdef BED
     // The moving set uses exactly zero or one. On the tall elements
     // evaluate a narrow advancing edge in the fragment instead.
     {
      float age=(land-.5)/.06;
      if(kind==13.||kind==12.){
       vec2 q=v-.5;
       age+=.038*cos(11.*q.x+3.*q.y)+.03*chip;
       if(kind==12.)age-=.09*length(q);
       settled=smoothstep(-.079,.113,age);
       c+=vec3(.51,.338,.102)*gauss((age-.086)/.081);
      }else settled=smoothstep(-.014,.075,age);
     }
    #endif
    c=mix(plaster,c,settled);
    c*=1.-.16*thud;
  }
  if(domain==3.)c=mix(vec3(.86,.76,.61)*lit,c,smoothstep(detail.w+.12,detail.w+1.38,t));
  float haze=1.-exp(-depth*mix(.0038,.0051,inRoom));
  haze*=smoothstep(11.5,15.5,t);
  c=mix(c,mix(vec3(.977,.858,.74),vec3(.42,.47,.54),inRoom),haze);
  gl_FragColor=vec4(c+speck(),1.);
 }`
const shared={sun:u(sun),sunDepth:u(shadeRT.depthTexture),modelDepth:u(modelRT.depthTexture),sunVP:u(sunVP),liftDepth:u(crossing.depthTexture),liftVP:u(liftVP),glassMap:u(glassArt()),glassLights:u(glassWindows()),farDepth:u(outskirts.depthTexture)}
let choirMaterials
export function stoneShader(id,flight=0,fitting=false){
 const defines=id===1?{BED:1,TIMBER:1}:id===3?{FRONTAGE:1}:fitting?{FITTING:1,TIMBER:1}:id===4?{CARVED:1}:id===2?{NAVE:1,TIMBER:1}:{}
 if(id===2&&!choirMaterials)choirMaterials={yarns:u(weave()),bookMap:u(folio()),panels:u(glassWindows(true)),cutStone:u(limestone)}
 const local=id===3?{sidesOfTown:u(fronts())}:id===1||defines.CARVED?{cutStone:u(limestone)}:id===2?choirMaterials:{}
 // The set and the lifting rig never change for a given draw. Expose
 // them at link time and keep their metadata for the visibility tests.
 defines.FIELD=id+'.'
 defines.LIFT=flight+'.'
 return shader(beam+body,{domain:u(id),flight:u(flight),...shared,...local},instanceVS,{defines})
}
export {sun,beam,shared}
