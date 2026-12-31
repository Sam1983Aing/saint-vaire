import * as T from 'three'
import {PI,TAU,rad,cos,sin,sqrt,abs,seed,u,clamp,mix,ease,mesh,plane,group,shader,tex,V} from './base.js'
import {Shop,ogive,STONE,IRON,GOLD,OAK,SLATE,GLASS,GLASSROSE,GLASSTALL,FLAME,BRASS,ash,pale,warm,umber,shadow,bronze,gilt,blue} from './mason.js'
import {first,bay,bays,end} from './engraving.js'
import {furniture} from './stalls.js'
import {highCross} from './reliquary.js'
import {frontal} from './antependium.js'
import {dress} from './fair-linen.js'
import {candle} from './candles.js'
import {lamps} from './prickets.js'
import {predella,spires} from './retable.js'
import {loft} from './loft.js'
import {fan} from './ambulatory.js'
import {corona} from './suspension.js'
import {mouths,cases} from './pipes.js'
import {glazing} from './clerestory.js'
import {lancet,cross,pinnacle} from './church.js'
import {stoneShader,shared,beam} from './light.js'
import {chapels} from './chapels.js'
import {footprints} from './cast.js'
import {sun} from './light.js'
import {limestone} from './quarry.js'
const S=[-1,1],wood=0x6c3620,cream=0xf5dfb7,capital=0xc99c72
const floorFS=`
 uniform sampler2D printPlan,floorShade,faceGrain;
 float grouting(vec2 uv,vec2 h,float w){
  vec2 a=.5-abs(fract(uv)-.5);
  h=max(h,vec2(.0005));
  vec2 f=clamp((w-a)/h+.5,0.,1.)-clamp((-w-a)/h+.5,0.,1.);
  return max(f.x,f.y);
 }
 void main(){
  vec2 p=world.xz;
  vec2 q=vec2(p.x,abs(p.y));
  vec2 uv=mat2(.707,-.707,.707,.707)*p*1.46;
  vec2 f=floor(uv);
  vec4 shale=texture2D(faceGrain,mat2(.27,.35,-.35,.27)*p);
  float f1=.76*fb(p*.93)+.24*shale.g;
  float marble=.67*shale.g+.33*noise(p*5.7+f1*7.);
  vec3 ivory=vec3(.692,.601,.49),dark=vec3(.182,.201,.219);
  vec3 base=mix(ivory,dark,.83*step(1.,mod(f.x+f.y,2.)));
  float edge=abs(q.y-1.55);
  vec2 grainSize=fwidth(p),jointSize=fwidth(uv);
  float fine=clamp(.52*(grainSize.x+grainSize.y),.0007,.09);
  float detailOn=1.-smoothstep(.025,.09,fine);
  if(q.y<1.76){
   float along=(p.x-31.05)/1.18133333;
   uv=vec2(along,p.y/1.18+.5);
   jointSize=grainSize/vec2(1.18133333,1.18);
   if(q.y>.59){
    float lateral=q.y>1.353?.407:.763;
    float offset=q.y>1.353?1.+(q.y-1.353)/lateral:(q.y-.59)/lateral;
    uv.y=.5+sign(p.y)*(.5+offset);
    jointSize.y=grainSize.y/lateral;
   }
   f=floor(uv);
   base=ivory*.903;
   if(edge<.19)base=dark;
   if(edge<.06)base=vec3(.716,.391,.159);
   if(abs(edge-.17)<.029)base=ivory;
   if(q.y<.584){
    // A wheel in an eight-pointed star, like the crosses on old
    // survey marks. Let the steps of the plan interrupt the pattern.
    vec2 c=abs(vec2((fract(along)-.5)*1.18133333,p.y));
    float r=c.x+c.y,d=length(c),s=max(c.x,c.y);
    float stroke=abs(r-.49);
    vec3 russet=vec3(.438,.221,.157),sea=vec3(.235,.369,.358);
    base=mix(base,russet,1.-smoothstep(.033-fine,.033+fine,stroke));
    if(detailOn>.0){
     float edgeLine=abs(stroke-.05);
     base=mix(base,sea,detailOn*(1.-smoothstep(.009-fine,.009+fine,edgeLine)));
     float button=length(vec2(s-.49,min(c.x,c.y)));
     base=mix(base,dark,detailOn*(1.-smoothstep(.047-fine,.047+fine,button)));
     base=mix(base,ivory,detailOn*(1.-smoothstep(.025-fine,.025+fine,button)));
    }
    float star=min(s,.7071*r);
    base=mix(base,dark,1.-smoothstep(.203-fine,.203+fine,star));
    base=mix(base,sea,1.-smoothstep(.175-fine,.175+fine,star));
    base=mix(base,vec3(.869,.647,.355),1.-smoothstep(.132-fine,.132+fine,d));
    if(detailOn>0.){
     float petals=length(vec2(max(s,.7071*r)-.072,min(min(c.x,c.y),.7071*abs(c.x-c.y))));
     base=mix(base,russet,detailOn*(1.-smoothstep(.026-fine,.026+fine,petals)));
     base=mix(base,dark,detailOn*(1.-smoothstep(.031-fine,.031+fine,d)));
    }
   }
  }
  // A survey in brass set in polished dark limestone. Its plan faces the altar.
  // Centre on the two furthest engraved strokes. Keep the same scale on
  // both axes so the tower stairs remain circular when viewed from above.
  vec2 uvPlan=(p-vec2(31.239,0.))/vec2(7.161,3.41)+.5;
  float brass=0.,slab=0.;
  float depthEdge=rectDist(p-vec2(31.05,0.),vec2(3.657,1.74));
  vec2 q1=abs(p-vec2(31.05,0.));
  float fieldEdge=max(max(q1.y-1.353,q1.x-3.544),.70710678*(q1.x+q1.y-4.501));
  float filterW=clamp(fwidth(fieldEdge)*.55,.001,.052);
  vec2 lookup=uvPlan*vec2(1.,-1.)+vec2(0.,1.);
  vec2 stepX=dFdx(lookup),stepY=dFdy(lookup);
  if(depthEdge<.01){
   slab=1.-smoothstep(-filterW,filterW,fieldEdge);
   float artwork=textureGrad(printPlan,lookup,stepX,stepY).a;
   float detail=textureGrad(printPlan,lookup+vec2(.00079,.00145),stepX,stepY).a;
   brass=smoothstep(.016,.58,max(artwork,detail*.74));
   float border=abs(fieldEdge+.071);
   brass=max(brass,.631*(1.-smoothstep(.007-filterW,.007+filterW,border)));
   vec2 joints=(p-vec2(31.05,0.))*vec2(.8465,1.8477)+.5;
   vec2 tile=floor(joints);
   float bed=hash(tile)*.52+.48*f1;
   vec3 jade=mix(vec3(.103,.139,.165),vec3(.263,.337,.323),bed);
   float fillet=1.-smoothstep(.041-filterW,.041+filterW,fieldEdge);
   base=mix(base,vec3(.391,.224,.132),fillet);
   base=mix(base,jade,slab);
   if(fieldEdge<0.){
    uv=joints;f=tile;
    jointSize=grainSize*vec2(.8465,1.8477);
   }
  }
  // Change cut direction between neighbouring marble slabs. Hairline
  // inclusions and rubbed edges disturb the polish and the reflected view.
  float cut=hash(f);
  vec2 veining=vec2(p.x+cut*1.8,p.y+p.x*(cut-.58));
  vec4 lamina=textureGrad(faceGrain,veining*.34,stepX*vec2(2.43,-1.16),stepY*vec2(2.43,-1.16));
  float dent=lamina.r-.5;
  float line=abs(lamina.g-.503+.098*(shale.a-.5));
  float rake=(1.-smoothstep(.009,.049,line))*smoothstep(.36,.731,f1+.157*dent);
  float tooth=cut*.082+(marble-.5)*.152-.058*f1+.119*dent-.044*rake;
  tooth*=1.-.31*slab;
  float seam=grouting(uv,jointSize,.0068+.005*shale.a+.007*dent);
  base*=1.-(.491+.081*slab)*seam;
  base+=tooth+vec3(.02,.034,.051)*rake*slab;
  float lustre=1.-.541*seam-.138*rake+.15*dent;
  vec3 V=normalize(cameraPosition-world),R=reflect(-V,vec3(0.,1.,0.));
  float column=length(vec2(mod(q.x-4.5,7.)-3.5,q.y-6.));
  float ao=mix(.16,1.,smoothstep(.44,2.23,column));
  vec2 at=p/vec2(72.,32.)+vec2(0.,.5);
  vec2 shadow=textureLod(floorShade,at,1.2).rg;
  vec2 fall=textureLod(floorShade,at,3.6).rg;
  float filling=textureLod(floorShade,at,5.).g;
  ao*=1.-.571*shadow.g-.338*fall.g-.351*filling;
  ao=max(ao,.105);

  // Bound reflected rays by the physical glass, rather than repeating the choir to infinity.
  float fres=pow(1.-abs(V.y),3.);
  float warp=.861*(marble-.5)+.561*(f1-.5)+.47*(shale.b-.5)+.126*(cut-.5);
  vec3 ref=vec3(.197,.157,.137);
  float side=sign(R.z);
  float d=(5.9-world.z*side)/max(.015,abs(R.z));
  float x=world.x+d*R.x+warp*2.61;
  float h=d*R.y+warp*1.93;
  float ar=mod(x-8.,7.)-3.5;
  float match=smoothstep(1.,9.,x)*(1.-smoothstep(56.,62.,x));
  float cone=1.-smoothstep(.56,4.07,abs(ar));
  float band=match*smoothstep(7.,17.,h)*(1.-smoothstep(20.,31.,h));
  ref+=vec3(.296,.377,.458)*band*(cone*.56+.44);
  float farSide=mix(.96,55.,smoothstep(-.09,.09,R.x));
  float dist=(farSide-world.x)*sign(R.x)/max(.018,abs(R.x));
  float z=world.z+dist*R.z+warp*1.08;
  float y=dist*R.y+warp;
  float glass=gauss(length(vec2(z,y-18.4))/6.5)*(1.-smoothstep(-.69,-.11,R.x));
  ref+=vec3(.54,.48,.54)*glass;
  float choir=gauss(z/3.7)*gauss((y-5.61)/5.2)*smoothstep(.28,.96,R.x);
  ref+=vec3(.72,.392,.161)*choir;
  ref+=vec3(.129,.098,.06)*gauss(q.y/1.2);
  vec3 lit=base*(vec3(.592,.585,.586)+.21*smoothstep(37.,54.,p.x))*(.9+tooth);
  vec3 sunSpot=tint(world)*(1.-.796*shadow.r-.183*fall.r);
  lit+=sunSpot*(vec3(1.03,.914,.888)*(.294+base*.75))*(1.-slab*.15)*(.49+.51*lustre);
  lit+=ref*(.138+.429*fres)*(.83+marble*.29)*lustre;
  // Inlaid brass shares the light from the glass and the reflected
  // choir with the stone. Some of its polish is rubbed away at centre.
  if(slab>0.){
   vec3 grit=textureGrad(rnd,p*.82,stepX*vec2(5.872,-2.796),stepY*vec2(5.872,-2.796)).rgb-.5;
   float worn=smoothstep(.23,.815,marble+.157*grit.y);
   float scratch=smoothstep(.01,.982,.27*f1+.73*marble+.17*grit.x);
   float soft=.956-.157*worn-.096*gauss(q.y/.61);
   float gild=smoothstep(-.05,.82,R.y)+.441*fres;
   vec3 room=vec3(.69,.612,.528)*(.953+.15*gild)+ref*.775+sunSpot*.61;
   vec3 warm=vec3(.89,.72,.36)*vec3(.98,.89,.701);
   vec3 gold=mix(warm,vec3(.908,.818,.638),fres*.38);
   vec3 leaf=1.-exp(-gold*room*soft*(1.77+.39*scratch+.179*grit.y));
   lit=mix(lit,leaf,brass*slab);
  }
  lit*=ao;
  float depth=distance(world,cameraPosition);
  lit=mix(lit,vec3(.44,.407,.378),1.-exp(-depth*.008));
  gl_FragColor=vec4(lit+speck(),1.);
 }`
function pier(s,x,z,h=14.17){
 s.post(x,.0,z,.981,.27,warm,STONE,1,12)
 s.post(x,.26,z,.96,.55,ash,STONE,.87,12)
 s.post(x,.78,z,.782,h-.78,ash,STONE,.917,14,.893)
 for(let j=0;j<10;j++){
  let a=TAU*j/10,u=x+.712*cos(a),v=z+.712*sin(a)
  let H=j%5===0?7.19:h
  let r=j%5===0?.22:.144
  s.post(u,.6,v,r,H-.6,j%2===0?cream:ash,STONE,.915,10)
  for(const k of [.48,.62,.78,.91,1.03,H-.56,H-.37,H-.13])s.post(u,k,v,r*1.22,.113,capital,STONE,1.06,8)
 }
 for(const k of [1.15,6.79,7.01,7.3,11.43,13.78,14.09].filter(k=>k<=h)){
  s.post(x,k,z,.931,.127,cream,STONE,1.097,14)
  if(k===7.01||k===13.78)for(let j=0;j<12;j++){
   const a=TAU*j/12
   s.orb(x+.879*cos(a),k-.17,z+.879*sin(a),.13,.223,.132,capital,STONE,7)
  }
 }
}
function arcade(s){
 const outline=new T.Shape()
 outline.moveTo(1,0);outline.lineTo(1,1);outline.lineTo(0,1)
 outline.quadraticCurveTo(1,.55,1,0)
 const spandrel=new T.ExtrudeGeometry(outline,{depth:1,bevelEnabled:false,curveSegments:16})
 spandrel.translate(0,0,-.5)
 for(const a of S){
  for(let j=0;j<=bays;j++)pier(s,first+j*bay,a*6)
  for(let j=0;j<bays;j++){
   const x=first+(j+.5)*bay
   const z=a*6
   for(let i=0;i<3;i++){
    s.arc(x,0,z-a*.311+i*.275,bay-i*.46,7,4.58-i*.252,.228,i===1?warm:pale,STONE,12,8)
   }
   s.box(x,11.74,z,7.04,.44,.963,ash)
   s.box(x,11.45,z,7.09,.156,1.24,capital)
   s.box(x,13.76,z,7.08,.267,1.118,ash)
   s.box(x,13.93,z,7.08,.107,1.35,pale)
   for(let i=-2;i<=2;i++){
    let xx=x+i*1.07
    s.box(xx,12.78,z,1.08,1.76,.92,shadow)
    s.arc(xx,11.96,z-a*.59,1.071,.79,.86,.083,cream,STONE,6)
    s.post(xx-.494,11.93,z-a*.59,.084,.919,pale)
    if(i===2)s.post(xx+.494,11.93,z-a*.59,.084,.919,pale)
    s.ring(xx,13.02,z-a*.57,.191,.042,ash,STONE,14)
    for(const k of S){
     s.link([xx+k*.147,13.13,z-a*.57],[xx+k*.349,13.266,z-a*.59],.039,pale)
     s.link([xx+k*.143,12.9,z-a*.57],[xx+k*.464,12.69,z-a*.59],.041,ash)
    }
    s.link([xx,13.205,z-a*.57],[xx,13.559,z-a*.59],.037,pale)
   }
   lancet(s,x,14.31,a*glazing,4.78,8.56,3,true)
   for(const a of S)s.place(spandrel,x,7,z,3.5*a,4.64,.5,ash,STONE,.83)
  }
 }
}
function vaultHeight(x,z){
 return 14.09+sqrt(Math.max(0,1-Math.min(x,z)))*9.56-.53*x*x-.18*z*z
}
// Eight triangles, each with its own normals, share the station spacing
// of the stone joints on each diagonal. Both slopes use the same arris.
function vaultGeometry(){
 const pos=[],uv=[],idx=[],N=17
 const at=(j,k)=>j*(j+1)/2+k
 for(const a of S)for(const b of S)for(const reverse of [false,true]){
  const start=pos.length/3
  const triangle=(i,j,k)=>a*b*(reverse?-1:1)>0?idx.push(i,k,j):idx.push(i,j,k)
  for(let i=0;i<=N;i++){
   const u=1-(i/N)**2
   for(let j=0;j<=i;j++){
    const v=1-(j/N)**2
    const x=reverse?v:u,z=reverse?u:v
    pos.push(3.5*x*a,vaultHeight(x,z),6*z*b)
    uv.push(x,z)
    if(!i||!j)continue
    const k=start+at(i,j),l=start+at(i-1,j-1)
    triangle(k-1,k,l)
    if(j<i)triangle(k,l+1,l)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals();return g
}
function vaults(s){
 const geo=vaultGeometry()
 for(let j=0;j<bays;j++){
  const x=first+(j+.5)*bay
  s.place(geo,x,0,0,1,1,1,0xccab86,36,.891)
  for(const a of S)for(const b of S){
   const l=[],k=[]
   for(let i=0;i<=17;i++){
    const t=i/17,r=1-t*t
    l.push([x+a*r*3.5,vaultHeight(r,r)-.073,b*r*6])
    k.push([x+a*3.5,vaultHeight(1,r)-.129,b*r*6])
   }
   s.line(l,.162,pale,STONE,9)
   if(a===1||!j)s.line(k,.186,cream,STONE,9)
   else for(let n=0;n<34;n++)s.rand()
   if(a===1)s.line(k.map(([x,y,z])=>[x-.191,y+.048,z]),.084,capital)
  }
  const stream=s.rand
  for(let n=0;n<4;n++)stream()
  s.rand=seed(j+917)
  const ridge=[]
  for(let i=-6;i<=6;i++)ridge.push([x+3.5*i/6,vaultHeight(abs(i)/6,0)-.067,0])
  s.line(ridge,.122,cream,STONE,8)
  s.rand=stream
  s.post(x,23.07,0,.52,.61,gilt,GOLD,.9,12)
  s.orb(x,23.01,0,.27,.191,.27,gilt,GOLD)
 }
 s.box(4.18,23.82,0,7.96,.46,12.21,warm)
 fan(s)
 for(let i=0;i<8;i++)s.at(57,0,0,(i+.5)*PI/8,()=>s.box(0,12.42,9.12,4.8,1.17,6.32,ash))
}
function chandelier(s,x,z,h,r){
 s.post(x,h-.52,z,.056,23.11-h+.52,gilt,BRASS)
 for(let k of [1,.65]){
  const y=h+(1-k)*3.37
  s.ring(x,y,z,r*k,.073,gilt,GOLD,40,true)
  s.ring(x,y+.17,z,r*k,.034,gilt,GOLD,40,true)
  for(let j=0;j<12;j++){
   const a=TAU*j/12,u=x+cos(a)*r*k,v=z+sin(a)*r*k
   if(k===1){s.rand();s.rand()}
   else s.post(u,y-.08,v,.098,.287,gilt,GOLD,.62,7)
   candle(s,u,y+.18,v)
   if(j%3===0)s.link([u,y+.154,v],[x,h+2.97,z],.029,gilt,GOLD)
   s.link([u,y,v],[x,h-.53,z],.029,gilt,BRASS)
  }
 }
 s.rand();s.rand()
 corona(s,x,h)
}
function sanctuary(s){
 for(let j=0;j<5;j++){
  const u=49+j*.386
  s.box((u+61)*.5,j*.16+.082,0,61-u,.165,10.52-j*.398,pale)
  s.box(u-.047,.151+j*.16,0,.115,.044,10.52-j*.398,gilt,GOLD)
 }
 s.box(54.21,1.52,0,1.67,1.404,5.45,bronze,GOLD)
 s.box(54.21,2.31,0,1.99,.204,5.93,pale)
 dress(s)
 for(const y of [.94,1.09,2.04,2.17])s.box(54.21,y,0,1.91,.084,5.79,gilt,GOLD)
 s.at(56.18,0,0,-PI/2,()=>{
  predella(s)
  for(let j=-3;j<=3;j++){
   let x=j*1.17,h=8.25-abs(j)*1.218
   s.box(x,1+h*.5,-.41,1.219,h,.778,0x652f1e,OAK)
   s.box(x,1+h*.5,.021,1.191,h,.089,bronze,GOLD)
   s.pane(x,2.58+(h-1.94)*.5,.115,.94,h-1.92,0x4b1318,GLASSTALL)
   for(let spare=0;spare<20;spare++)s.rand()
   s.arc(x,1,.33,1.092,h-1.21,1.25,.11,gilt,GOLD)
   for(let spare=0;spare<10;spare++)s.rand()
  }
  spires(s)
  cross(s,0,11.21,0,1.225)
  highCross(s)
  frontal(s)
 })
 lamps(s)
}
function organ(s){
 loft(s)
 mouths(s)
 cases(s)
 for(let i=0;i<182;i++)s.rand()
 for(const a of S){
  for(let i=0;i<18;i++)s.rand()
  pier(s,4.09,a*4.8,6.25)
 }
}
export function makeNave(printPlan){
 const s=new Shop(55)
 arcade(s);vaults(s);furniture(s);sanctuary(s);organ(s)
 for(let x of [18.5,32.5,46.5])chandelier(s,x,0,16.93-(x-18.5)*.105,1.62)
 chapels(s)
 const mat=stoneShader(2),inside=s.finish(mat)
 // Start on the first tile joint behind the doors. Even at floor level
 // the change of material stays in shadow until the doors are in motion.
 const {print,bake}=footprints(inside,sun)
 plane(69.783333,28.58,shader(beam+floorFS,{...shared,printPlan,floorShade:print,faceGrain:u(limestone)}),inside,36.4083335,.008,0)
 return {inside,bake,update(t){inside.visible=t>20.15}}
}
