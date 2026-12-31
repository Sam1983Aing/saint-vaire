import {survey} from './cadastre.js'
import {west,volumeDepth} from './measure.js'
import {support,bookVertex} from './book.js'
import {perimeter} from './stock.js'
import {atelier,shadowOnDesk,foldProjection} from './contact.js'
import {beam,shared} from './light.js'
import {wave} from './radiance.js'
import {reflectedLight} from './reflection.js'
import {edgeLight} from './desk-light.js'
import {instruments} from './instruments.js'
import * as T from 'three'
import {PI,TAU,cos,sin,seed,time,V,mesh,tex,coverage,shader,plane,group,u,ease,mix,noise,rad,camera,renderer} from './base.js'
import {painter,drawPlate,plates} from './engraving.js'
const daylight=`
// Convert a small change in height to a surface normal using the actual
// length under each pixel. Clamp slope on the edges of a debossed mark.
vec3 touch(vec3 n,float h,float limit){
 vec3 X=dFdx(world),Y=dFdy(world),s=cross(Y,n),b=cross(n,X);
 float det=dot(s,X);
 vec3 grad=sign(det)*(s*dFdx(h)+b*dFdy(h));
 float d=max(abs(det),.0000001);
 return normalize(n-grad*min(1./d,limit/max(.00000001,length(grad))));
}
float daylight(vec2 p){
 vec2 a=mat2(.92,-.392,.392,.92)*(p-vec2(55,-32));
 float along=a.x+a.y*.27;
 float sun=smoothstep(-148.,-48.,along)*(1.-smoothstep(54.,125.,along));
 float bar=gauss((along+69.)/7.)+.7*gauss((along-91.)/9.)+.63*gauss((a.y+66.)/6.);
 float leaf=fb(p*.061)+.14*noise(p*.21);
 float tree=smoothstep(.46,.73,leaf)*smoothstep(48.,99.,length(a));
 return sat(sun*.8+.18-.44*bar-.52*tree);
}
vec3 lamp(vec3 a,vec2 p){
 float k=daylight(p);
 return mix(a*mix(vec3(.49,.53,.61),vec3(1.075,1.026,.945),k),a*vec3(.145,.178,.218),smoothstep(.243,1.55,t)*(1.-smoothstep(4.9,6.36,t)));
}
`
import {workshop,shelves} from './workshop.js'
const wood=daylight+shadowOnDesk+workshop+edgeLight+`
float grain(vec2 q,out float relief,out float wax){
 vec2 p=q*vec2(.089,.0063);
 float drift=(fb(p)-.5)*3.2+.44*(noise(p*3.4)-.5);
 float radial=length(vec2(q.x*.23+drift,.8+noise(p*.33)*3.));
 // Pores follow a gentler warp than the visible rings. The surface
 // cannot double back on itself near the apex of a flame.
 float x=q.x+(noise(p)-.5)*2.86+.45*noise(p*2.6)+.063*noise(q*vec2(.68,.056));
 // Early wood vessels and late wood share the same cambium.
 float g=(radial+.066*noise(q*vec2(.63,.014)))*4.27+.258*noise(p*2.87);
 float dark=gauss((fract(g)-.76)*5.35);
 dark=mix(dark,.32,smoothstep(.19,.8,fwidth(g)));
 float streak=noise(vec2(x*3.7,q.y*.063));
 vec3 detail=texture2D(rnd,vec2(x*9.35,q.y*1.18)/512.).rgb;
 vec2 scale=vec2(24.8,4.19)/512.;
 vec3 splinter=textureGrad(rnd,vec2(x,q.y)*scale,dFdx(q)*scale,dFdy(q)*scale).rgb;
 float holes=smoothstep(.611,.93,splinter.r+.14*(detail.g-.5))*(1.18-.69*dark);
 float ray=smoothstep(.67,.9,detail.b)*smoothstep(.33,.63,streak);
 float vessel=.47*detail.r+.53*splinter.g;
 relief=-.011*holes-.008*detail.r-.004*splinter.b-.014*dark;
 wax=.38+.25*ray+.12*streak+.25*splinter.b-.21*holes;
 return .193+.162*dark+.21*(1.-noise(p*.42))+.182*(streak-.5)+.25*(vessel-.5)+.11*noise(p*vec2(13.,2.5))+.195*holes-.161*ray;
}
void main(){
 vec2 p=world.xz;
 vec2 q=mat2(.32,-.947,.947,.32)*p;
 float b=floor(q.x/38.);q.x=mod(q.x,38.)-19.;
 float rim=19.-abs(q.x),relief,wax;
 float al=grain(q+vec2(b*7.45,b*30.48),relief,wax);
 vec3 a=mix(vec3(.645,.352,.17),vec3(.151,.063,.042),al+hash(vec2(7.,b))*.26);
 a*=.42+.58*smoothstep(.02,.26,rim);
 a+=vec3(.074,.044,.011)*gauss((rim-.29)/.07);
 vec3 N=touch(vec3(0.,1.,0.),relief-.083*gauss(rim/.155),.31);
 vec3 V=normalize(cameraPosition-world),R=reflect(-V,N);
 float edge=pow(1.-sat(dot(N,V)),4.);
 float polish=gauss((R.z+.39+.24*R.x)*3.1)*gauss((R.x+.39)*1.53);
 a+=mix(vec3(.289,.19,.098),vec3(.373,.324,.255),edge)*wax*(.53*polish+edge*.8);
 a+=vec3(.203,.153,.074)*gauss(length((p-vec2(-52.,-56.))*vec2(.013,.02)))*(1.-al);
 float d=rectDist(p-vec2(63.,-32.5),vec2(78.,61.5));
 float d2=rectDist(p-vec2(62.,-34.),vec2(78.,61.5));
 a*=.38+.62*smoothstep(-.35,2.3,d);
 a*=.67+.33*smoothstep(-2.,6.,d2);
 a=lamp(a,p);
 a*=1.-.77*casting(world);
 a+=deskGlow(world,N,R,.34+wax*.75)*(.98-.54*al);
 a*=1.-.45*smoothstep(66.,155.,length((p-vec2(57.,-40.))*vec2(.87,1.2)));
 float farSide=smoothstep(173.,225.,length(p-vec2(30.,0.)));
 if(farSide>0.&&t>1.75){
   a=mix(a,vec3(.07,.041,.028),farSide*smoothstep(11.67,12.43,t));
   a=mix(a,cabinet(-V),farSide*workshopLight());
 }
 a+=speck();
 a=mix(a,vec3(.884,.82,.69),smoothstep(11.83,14.51,t));gl_FragColor=vec4(a,1.);
}`
function binder(){
 const W=156,H=123,D=painter(W*20,H*20),{g,c,rect,circle,line,flower,text,path}=D
 g.setTransform(20,0,0,-20,0,c.height);g.fillStyle='#000';g.fillRect(0,0,W,H)
 const gold='#fff',dim='#b9b9b9'
 for(const b of [1.52,1.91,2.34])rect(b,b,W-b*2,H-b*2,b===1.91?.155:.063,gold)
 for(const x of [4.04,W-4.04])line(x,12,x,H-12,.073,dim)
 for(const y of [4.04,H-4.04])line(12,y,W-12,y,.073,dim)
 for(let i=0;i<4;i++){
  g.save()
  g.translate(i%2?W:0,i>1?H:0);g.scale(i%2?-1:1,i>1?-1:1)
  // The inner fillet wraps around the rosette and rejoins the two rules.
  g.beginPath();g.moveTo(12,4.04)
  g.bezierCurveTo(7.77,4.04,9.96,6.47,8.04,8.04)
  g.bezierCurveTo(6.47,9.96,4.04,7.77,4.04,12)
  g.strokeStyle=dim;g.lineWidth=.082;g.stroke()
  flower(5.54,5.54,2.40,8,.067,gold)
  for(const m of [-1,1]){
   g.save();if(m<0)g.transform(0,1,1,0,0,0)
   path([[3.24,8.13],[3.51,9.18],[3.24,11.88],[2.97,9.18]],.062,gold,gold,true)
   circle(3.24,7.51,.158,.071,gold)
   g.restore()
  }
  path([[7.44,7.44],[8.04,8.04],[9.46,9.46]],.116,gold)
  circle(9.5,9.5,.206,.076,gold,gold);g.restore()
 }
 const y=H-11.7
 const side=text('SAINT VAIRE',W*.5,y,10.65,1.39,gold,false,'center',82)/2
 for(const j of [-1,1]){
  const offset=54.8,x=W*.5+j*offset
  flower(x,y,3.58,12,.077,gold)
  for(let k of [-1,1]){
   const reach=j===k?13.25:Math.min(13.25,offset-side-2.35)
   line(x+k*4.2,y,x+k*(reach-1.83),y,.131,gold)
   line(x+k*5.21,y-.46,x+k*(reach-2.64),y-.46,.061,gold)
   path([[x+k*(reach-2.15),y],[x+k*(reach-1.13),y+.49],[x+k*reach,y],[x+k*(reach-1.13),y-.49]],0,gold,gold,true)
  }
 }
 return coverage(c)
}
const leather=daylight+shadowOnDesk+edgeLight+`
uniform sampler2D cover;
varying vec3 axis;
varying float thickness;
void main(){
 vec2 p=world.xz;
 vec2 q=p+vec2(.72,-.89)*thickness;
 vec2 wrinkle=texture2D(rnd,q*.0034).bg-.5;
 q+=wrinkle*.114;
 vec3 f=texture2D(rnd,q*.014).rgb;
 float pores=smoothstep(.645,.925,f.g);
 float pebbles=smoothstep(.053,.28,abs(noise(q*4.2)-.5));
 float hide=fb(q*.38);
 float relief=(f.r-.5)*.042-pores*.049+(hide-.5)*.093+(pebbles-.45)*.017;
 float foil=texture2D(cover,v).r;
 vec2 along=vec2(-.051/156.,.038/123.);
 float before=texture2D(cover,v+along).r,after=texture2D(cover,v-along).r;
 float cut=before-after;
 float skew=texture2D(cover,v,1.72).r;
 vec3 surface=normalize(axis);
 vec3 N=touch(surface,.246*relief-.023*skew,.31);
 vec3 eye=normalize(cameraPosition-world),L=normalize(atelierKey);
 vec3 base=vec3(.087,.196,.183)+vec3(.9,.94,.81)*relief;
 float joint=gauss((thickness-.602)/.092)*smoothstep(-15.2,-13.5,p.x);
 float groove=gauss((p.x+10.77)*3.6);
 float hinge=1.-smoothstep(47.,53.,abs(p.y+34.));
 base*=1.-.39*groove*hinge;
 base+=vec3(.079,.067,.046)*gauss((p.x+11.28)*5.7)*hinge;
 base*=.6+.4*sat(N.y);
 base+=vec3(.098,.097,.084)*sat(dot(N,L)-.38)*1.3;
 base+=vec3(.146,.138,.11)*pow(sat(dot(N,normalize(eye+L))),46.);
 base*=1.-.68*joint;
 base*=.63+.37*smoothstep(.0,.48,1.105-thickness);
 base+=vec3(.051,.046,.024)*gauss((thickness-.258)*7.)*f.b;
 base*=1.-.58*skew;
 base+=vec3(.112,.088,.056)*cut;
 vec3 R=reflect(-eye,normalize(mix(surface,N,.25)));
 float band=R.x*.83+R.z*.39;
 float pane=gauss((band+.173)/.159)+.61*gauss((band-.295)/.113);
 float burnish=sat(.529+.15*cos(p.x*.146)+.173*sin(dot(p,vec2(.046,.28)))+relief*1.92);
 vec3 gold=mix(vec3(.661,.32,.076),vec3(1.238,1.026,.61),burnish);
 gold+=vec3(.253,.255,.241)*pane;
 gold*=1.+.31*cut-.098*pores*f.b;
 vec3 a=mix(base,gold,foil);
 a=lamp(a,p);
 a*=1.-casting(world)*vec3(.96,.92,.85);
 a+=deskGlow(world,N,R,.52+foil*.81+.119*hide);
 a+=speck();
 a=mix(a,vec3(.884,.82,.69),smoothstep(11.83,14.51,t));gl_FragColor=vec4(a,1.);
}`
const paperBasis=`
 float creaseTravel(){
  return 56.*smoothstep(12.11,14.36,t);
 }
 vec3 fold(vec2 p,float a,out vec3 U,out vec3 W){
  float shift=creaseTravel();
  float u=max(0.,p.x-76.-shift),w=max(0.,-p.y-20.-shift);
  float c=cos(a),s=sin(a),h=min(u,w);
  vec3 D=vec3(c+1.41421356*s*s,2.*s-1.41421356*c*s,-c-1.41421356*s*s)/(1.+s*s);
  U=u>0.?vec3(c,s,0.):vec3(1.,0.,0.);
  W=w>0.?vec3(0.,s,-c):vec3(0.,0.,-1.);
  vec3 q=vec3(p.x-u,0.,p.y+w)+D*h+U*(u-h)+W*(w-h);
  if(h>0.){
   // The unused corner is folded back over two slanting creases.
   // Reflect the diagonal in the projection of one hinge onto the
   // common symmetry plane. Both halves meet along this new edge.
   float k=.43;
   float curl=smoothstep(1.26,2.36,t)*(1.-smoothstep(11.92,13.21,t));
   float pocket=max(u,w)+k*h-(56.-shift)*(1.+k*(1.-curl));
   vec3 turn=vec3(0.);
   if(pocket>0.){
    vec3 pivot=D-(1.+k)*vec3(.5*c,s,-.5*c);
    turn=2.*(pivot*dot(D,pivot)/dot(pivot,pivot)-D)/(1.+k);
    q+=turn*pocket;
   }
   if(u<w){U=D-W+k*turn;W+=turn;}
   else{W=D-U+k*turn;U+=turn;}
  }
  return q;
 }
`
const bent=`
 uniform float t;
 varying vec2 v;
 varying vec3 world;
 varying vec2 flatP;
 varying float tilt;
 varying float crease,pulp;
`+paperBasis+`
 void main(){
  v=uv;
  vec2 p=position.xz;
  float a=1.555*smoothstep(.12,2.8,t);
  a*=1.-smoothstep(11.83,14.93,t);
  flatP=p;
  vec3 U,W;
  vec3 q=fold(p,a,U,W);
  vec3 N=normalize(cross(U,W));
  float shift=creaseTravel();
  crease=min(abs(p.x-76.-shift),abs(p.y+20.+shift));
  if(p.x>76.+shift&&p.y< -20.-shift)crease=min(crease,abs(p.x+p.y-56.));
  tilt=a;
  pulp=-position.y;
  // Bend two free ends around diagonal cylinders. The tangent and
  // normal travel with the panel, including the thin return of the edge.
  float sheet=1.-smoothstep(11.83,12.61,t);
  bool right=p.x>76.;
  vec2 dir=right?vec2(.8,.6):vec2(-.6,-.8);
  float run=(right?6.7:8.8)+dot(p-(right?vec2(132.,20.):vec2(-8.,-76.)),dir);
  if(run>0.&&sheet>.0001){
   float radius=(right?21.:25.)/sheet;
   float theta=run/radius;
   vec3 forward=U*dir.x-W*dir.y;
   q+=forward*(radius*sin(theta)-run)+N*(2.*radius*sin(.5*theta)*sin(.5*theta));
   N=cos(theta)*N-sin(theta)*forward;
  }
  float ripple=.012*sin(p.x*.18+p.y*.21)+.006*cos(p.x*.49-p.y*.22);
  q+=N*(ripple*sheet-pulp);
  q.y-=.076*sheet;
  q.y-=.574*smoothstep(4.753,5.098,t)+.174*smoothstep(11.93,12.81,t);world=q;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }`
const shadeOnPaper=`
 float contact(vec3 n){
   float shade=0.;
   for(int i=0;i<8;i++){
    float a=float(i)*2.39996;
    float radius=.076+.023*float(i);
    vec3 offset=vec3(cos(a),.0,sin(a))*radius;
    shade+=1.-direct(world+offset,n);
   }
   return shade;
 }
`
// Both the cathedral shadow and the fold are still between the flash and
// the moving crease. Bake the filtered contact into sheet coordinates once.
function paperShadow(page,contactPaper){
 const result=new T.WebGLRenderTarget(2048,1408,{
  format:T.RedFormat,depthBuffer:false,generateMipmaps:true,
  minFilter:T.LinearMipMapLinearFilter,anisotropy:4
 })
 const fixed=bent.replace('gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);',
  'gl_Position=vec4((p.x-62.)/70.,(-28.-p.y)/48.,0.,1.);')
 const pass=shader(beam+shadeOnPaper+`
  void main(){
   vec3 n=normalize(cross(dFdx(world),dFdy(world)));
   gl_FragColor=vec4(contact(n)*.125,0.,0.,1.);
  }`,{...shared,t:u(6.25)},fixed)
 const scene=new T.Scene()
 for(const paper of page.children)mesh(paper.geometry,pass,scene).frustumCulled=false
 const last=renderer.getRenderTarget()
 renderer.setRenderTarget(result)
 renderer.render(scene,camera)
 renderer.setRenderTarget(last)
 pass.dispose()
 contactPaper.value=result.texture
}
// Ink and paper see one leading edge. The source is the crossing
// of both creases. A wave travels outwards to the distant margins.
const transfer=`
 float develop(vec2 sheet){
  return t-.269-.00419*length((sheet-vec2(76.,-20.))*vec2(.97,1.09));
 }
`
const stock=beam+shadeOnPaper+daylight+survey+transfer+wave+reflectedLight+`
 varying vec2 flatP;
 varying float tilt,crease,pulp;
 uniform sampler2D marks,ink,contactPaper;
 void main(){
  vec2 p=flatP;
  vec3 n=normalize(cross(dFdx(world),dFdy(world)));
  vec2 grain=texture2D(rnd,p*.0047).gb-.5;
  vec2 warp=p+.083*grain;
  vec3 fibres=texture2D(rnd,warp*.0141).rgb;
  float edge=min(min(p.x+8.,132.-p.x),min(20.-p.y,76.+p.y));
  float rind=smoothstep(.0,.022,pulp);
  float formation=(fb(p*.22)-.5)*.073+(fb(p*.048)-.5)*.097;
  // The copper screen leaves a close set of laid lines and more widely
  // spaced chain lines. Filter both by their projected period.
  float laid=p.y*4.45+.47*noise(p*vec2(.15,.63));
  float lay=sin(6.283185*laid)*(1.-smoothstep(.18,.55,fwidth(laid)));
  float chain=p.x*.24+.003*grain.r;
  float rib=gauss((fract(chain)-.5)*70.)*(1.-smoothstep(.01,.05,fwidth(chain)));
  float coarse=texture2D(rnd,warp*vec2(.0028,.029)).g;
  float fine=texture2D(rnd,warp*vec2(.043,.0046)).b;
  float threads=smoothstep(.66,.938,max(coarse,fine));
  float tooth=formation+(fibres.r-.5)*.044-.072*smoothstep(.82,.99,fibres.g);
  tooth+=.0095*lay+.009*threads-.014*rib+.017*grain.x;
  vec3 paper=vec3(.951,.901,.803)+tooth;
  float feather=exp(-max(0.,edge)*2.39);
  float foxing=exp(-max(0.,edge)*.43)*(.88+1.36*(fibres.g-.5));
  paper-=vec3(.037,.078,.128)*foxing;
  paper+=vec3(.101,.078,.051)*feather*threads;
  paper-=vec3(.04,.04,.03)*exp(-crease*1.7)*tilt;
  paper+=.025*gauss((crease-.35)*6.)*tilt;
  paper=mix(paper,paper*vec3(.933,.884,.823)*(.883+.3*fibres.b),rind);
  float age=develop(p);
  float lift=smoothstep(.124,.328,age);
  vec4 print=texture2D(marks,v);
  vec4 line=texture2D(ink,v);
  paper=mix(paper,print.rgb,min(1.,print.a*1.16)*(1.-.91*smoothstep(.42,1.324,t)));
  float pigment=sat(line.a*1.31)*(1.-lift);
  paper=mix(paper,line.rgb,pigment);
  vec3 relief=touch(n,.0017*lay+.0039*threads+.0042*grain.r+.007*tooth-.0031*pigment,.177);
  float skim=dot(relief-n,normalize(vec3(-.92,1.,-.7)));
  paper+=.21*skim;
  vec3 a=lamp(paper,p);
  float cool=smoothstep(-.202,.255,age)*(1.-smoothstep(.71,1.568,t));
  a*=mix(vec3(1.),vec3(.257,.324,.412),cool);
  float thin=sat(.43-formation*3.4-.096*threads+.27*feather);
  float backlit=sat(tilt*.64)*(1.-pigment);
  a+=vec3(.062,.04,.023)*thin*backlit*(1.-smoothstep(10.,12.,t));
  a+=.054*vec3(.14,.6,.86)*tilt*exp(-crease*.31);
  a*=.65+.35*abs(n.y)+.23*max(0.,n.z);
  float d=rectDist(world.xz-vec2(30.,0.),vec2(32.,13.));
  a*=1.-.27*smoothstep(4.1,6.3,t)*exp(-max(0.,d)*.24)*exp(-abs(world.y)*.26);
  if(t>5.1&&t<12.46){
   float shade=t<11.83?texture2D(contactPaper,vec2(p.x+8.,20.-p.y)/vec2(140.,96.)).r*8.:contact(n);
   if(t>6.1&&t<10.48)shade=max(shade,(1.-crossingLight(world,n))*(2.15+1.84*abs(n.y)));
   a*=1.-vec3(.332,.343,.305)*.125*shade*smoothstep(5.12,5.81,t);
  }
  if(t>11.79){
   float r=smoothstep(11.79,12.46,t);
   float reach=planTime(p);
   vec3 cloth=drawing(p,reach+.096*smoothstep(.36,4.,world.y));
   float cosine=.736+.168*abs(n.y)+.052*max(0.,n.z);
   vec3 color=cloth*cosine*(.924+.076*daylight(p));
   color+=vec3(.018,.029,.041)*smoothstep(.48,17.,world.y);
   float sunHere=direct(world,n);
   color*=.85+.15*sunHere;
   color*=1.-.091*gauss(crease/.403);
   color*=1.-.114*exp(-edge*.92);
   float meet=smoothstep(11.88,12.222,t)*(1.-smoothstep(-.51,1.16,world.y));
   color=mix(color,surveyStock(cloth,sunHere),meet);
   a=mix(a,color,mix(r,1.,meet));
  }
  if(t>4.719&&t<6.179)a+=spill(world,n)*(.52+.48*paper);
  float dev=smoothstep(1.02,1.92,t)*(1.-smoothstep(4.96,5.39,t));
  float cyan=-14.+19.91*smoothstep(2.62,4.13,t);
  float gold=72.*(1.-smoothstep(2.5,5.,t));
  float red=7.*(1.-smoothstep(2.82,4.56,t));
  vec3 rays=vec3(.016,.477,.675)*exp(-.106*abs(world.z-cyan)-.053*abs(world.y-14.));
  rays+=vec3(.892,.392,.07)*exp(-.104*abs(world.x-gold)-.033*abs(world.y-11.));
  rays+=vec3(.623,.027,.115)*exp(-.153*abs(world.y-red)-.051*max(0.,d));
  a+=dev*.413*rays;
  a+=texture2D(ink,v,4.).a*rays*.18*dev;
  gl_FragColor=vec4(a+speck()*.62,1.);
 }`
function sheetGeo(p){
 const nx=p.w*2,nz=p.h*2,g=new T.PlaneGeometry(p.w,p.h,nx,nz)
 g.rotateX(-PI/2);g.translate(p.x+p.w/2,0,p.z+p.h/2)
 return g
}
// Separate the ink, leaving the underlying stock as one continuous folded surface.
function fragment(p,a,b){
 const g=sheetGeo({...p,x:p.x+p.w*a,w:p.w*(b-a)})
 const uv=g.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setX(i,mix(a,b,uv.getX(i)))
 return g
}
const glowVS=volumeDepth+`
 uniform float t,plate,section;
 uniform vec2 anchor;
 uniform float scale;
 varying vec2 v;
 varying vec3 world;
 varying vec2 sourceP;
`+paperBasis+`
 void main(){
  v=uv;
  vec2 p=position.xz;
  sourceP=p;
  float r=smoothstep(.84,2.62,t);
  float f=1.555*smoothstep(.12,2.8,t);
  vec3 U,W;
  vec3 q=fold(p,f,U,W);
  vec3 n=normalize(cross(U,W));
  q+=n*(.012*sin(p.x*.18+p.y*.21)+.006*cos(p.x*.49-p.y*.22));
  q.y-=.076;
  vec2 ink=(p-anchor)/vec2(scale,-scale);
  vec3 finish;
  // The 52 m crosses are not on the front wall. As thickness develops,
  // carry the elevation's outlines back across the lead roof onto the axle of the spire.
  float taper=smoothstep(31.42,32.23,ink.y)*clamp((ink.y-31.97)/18.32,0.,1.);

  if(plate<.5){
   float k=smoothstep(2.62,4.13,t);
   float roof=clamp((ink.y-24.04)/6.67,0.,1.);
   float wall=mix(5.99,0.,roof);
   float spire=mix(14.47,10.25,taper);
   finish=vec3(ink.x,ink.y,mix(-14.,mix(wall,spire,section),k));
  }else if(plate<1.5){
   float k=smoothstep(2.82,4.56,t);
   finish=vec3(ink.x,7.*(1.-k),-ink.y);
  }else{
   float k=smoothstep(2.5,5.,t);
   float depth=volumeDepth(2.,t);
   float side=smoothstep(5.93,6.17,abs(ink.x));
   float a=${west.axle}*taper*side*depth;
   finish=vec3(72.*(1.-k)+a,ink.y,ink.x);
  }
  vec3 target=finish+vec3(0.,.13,0.);
  if(plate<.5){
   float pitch=mix(f,1.5707963,r);
   vec3 pivot=vec3(mix(2.,0.,r),mix(5.2*sin(f)-.076,.13,r)+1.79*sin(r*3.14159265),mix(-20.-5.2*cos(f),-14.,r));
   vec3 rail=vec3(ink.x,ink.y*sin(pitch),-ink.y*cos(pitch));
   world=pivot+rail*mix(scale,1.,r);
   world.z+=target.z+14.;
   world=mix(q,world,smoothstep(.81,1.19,t));
  }else if(plate<1.5){
   float u=smoothstep(.74,2.48,t);
   world=mix(q,target,u);
   world.z+=2.47*sin(3.14159265*u);
  }else{
   // Unfold the diagonal, then turn two perpendicular axes about
   // the centre of the west face. Only the projected scale changes.
   float grip=1.555*smoothstep(.12,2.8,.947);
   float pitch=1.5707963*smoothstep(.93,2.44,t);
   float yaw=1.5707963*smoothstep(1.29,2.62,t);
   float angle=grip*(1.-smoothstep(.94,1.76,t));
   float k=mix(scale,1.,smoothstep(.926,2.076,t));
   vec3 across=vec3(cos(angle),sin(angle)*cos(pitch),sin(angle)*sin(pitch));
   vec3 up=vec3(0.,sin(pitch),-cos(pitch));
   vec3 local=(ink.x*across+(ink.y-26.)*up)*k;
   local.xz=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw))*local.xz;
   vec3 pivot=vec3(mix(76.+28.*cos(grip),72.,r),mix(28.*sin(grip)-.076,.13,r)+26.*k*sin(pitch),mix(11.9-26.*scale,0.,r));
   pivot.y+=.59*sin(r*3.14159265);
   pivot.x+=target.x-72.;
   world=mix(q,pivot+local,smoothstep(.842,1.137,t));
  }
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }`
const glowFS=wave+transfer+`
 varying vec2 sourceP;
 uniform sampler2D ink;
 uniform vec3 light;
 uniform float plate,occluded;
 void main(){
  float a=texture2D(ink,v,-.65).a;
  float b=texture2D(ink,v,2.4).a;
  float age=develop(sourceP);
  float lag=t-strike(world);
  if(occluded>.5&&t>4.83&&plate<.5){
   // A late mark at the apse cannot shine through set plaster.
   // Find the nearer of the west face and the side on this sightline.
   vec3 eye=cameraPosition-world;
   float front=(world.x+.42)/max(-eye.x,.0001);
   float side=(14.68-abs(world.z))/max(abs(eye.z),.0001);
   vec3 shell=world+eye*clamp(min(front,side),0.,1.);
   lag=max(lag,t-strike(shell));
  }
  float on=smoothstep(0.,.243,age)*(1.-smoothstep(-.072,.03,lag));
  // The back of a raised line still glows through the new volume.
  float veil=plate<.5?.396:plate<1.5?.587:.158;
  on*=1.-occluded*veil*smoothstep(2.42,3.57,t);
  float assemble=smoothstep(3.97,4.92,t);
  if(plate<.5)on*=1.-.27*assemble;
  float focus=gauss(lag*11.);
  vec3 col=mix(light,vec3(1.,.803,.386),.92*focus);
  col=mix(col,vec3(1.),.15*a+.38*focus);
  float emission=min(1.,a*.88+b*.262)*on;
  float solid=smoothstep(1.49,2.81,t)*(1.-smoothstep(4.989,5.434,t));
  float filterLight=sat(.706*emission+.63*b*on);
  float cover=mix(emission*.42,filterLight,solid);
  gl_FragColor=vec4(col*emission*(1.+.095*solid),cover);
 }`
export function makeDesk(lots,printPlan){
 const contactPaper=u(null)
 const desktop=group(),page=group(),rays=group()
 const adjustProps=instruments(desktop,atelier+daylight)
 const foldedShadow=u(null)
 const table=plane(2700,2700,shader(wood,{shelves,foldedShadow}),desktop,60,-1.3,-30)
 const pad=support(desktop,shader(leather,{cover:u(binder()),foldedShadow},bookVertex,{side:T.FrontSide}))
 for(const [i,p] of plates.entries()){
  const density=30
  const marks=u(tex(drawPlate(i,0,density),8)),ink=i===1?printPlan:u(tex(drawPlate(i,1,density),8))
  const geo=perimeter(sheetGeo(p),p)
  const paper=mesh(geo,shader(stock,{marks,ink,lots,contactPaper,...shared},bent),page)
  paper.frustumCulled=false
  const cut=(p.ox+8.11*p.k-p.x)/p.w
  const patches=i===0?[[fragment(p,0,cut),1],[fragment(p,cut,1),0]]:[[sheetGeo(p),0]]
  for(const [piece,part] of patches){
   const settings={ink,plate:u(i),section:u(part),anchor:u(new T.Vector2(p.ox,p.oz)),scale:u(p.k),light:u(new T.Color(p.light))}
   for(const hidden of [1,0]){
    const material=shader(glowFS,{...settings,occluded:u(hidden)},glowVS,{
     transparent:true,depthFunc:hidden?T.GreaterDepth:T.LessEqualDepth,depthWrite:false,forceSinglePass:true,
     blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor
    })
    const glow=mesh(piece,material,rays)
    glow.frustumCulled=false;glow.renderOrder=1+i
   }
  }
 }
 const update=t=>{
  // The large solid model can screen the materials underneath it.
  const cover=t>=5.09
  pad.renderOrder=cover?14:0;table.renderOrder=cover?15:0
  for(const paper of page.children)paper.renderOrder=cover?13:0
  adjustProps(t)
  desktop.visible=t<14.7;page.visible=t<14.9;desktop.position.y=-.574*ease(4.753,5.098,t)-2*ease(12.1,14.36,t);table.scale.setScalar(1-.955*ease(11.93,14.7,t))
  rays.visible=t>.266&&t<5.758
 }
 update.project=foldProjection(bent,foldedShadow)
 update.prepare=()=>{paperShadow(page,contactPaper);update.project(true)}
 return update
}
