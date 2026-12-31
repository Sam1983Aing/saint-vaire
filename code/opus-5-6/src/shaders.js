import { D, SUN } from './dims.js';
import { BEND, FLIGHT, FOLDLIB } from './fold-glsl.js';
import { SEAT } from './mason.js';
import { GROUND } from './ground.js';
import { TABLE_F } from './table.js';
const n = Math.hypot(...SUN), S = SUN.map((v) => v / n), f = (v) => { const s = String(+v.toFixed(5)); return /[.e]/.test(s) ? s : s + '.0'; };
export const SUNN = S;

export const NOISE = /* glsl */`
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return vn(p)*.5+vn(p*2.03+7.)*.27+vn(p*4.1+3.)*.15+vn(p*8.3)*.08;}
float pit(vec3 p){ return vn(vec3(dot(p,vec3(.80,.36,-.48)),dot(p,vec3(-.60,.48,-.64)),dot(p,vec3(.13,.79,.60)))); }      // value noise lies along the axes, so its dents look like dashes. Turned, they look like dents
`;

// the same noise for stone, carving and town, but the random numbers lie ready in a small cube (filled by code when the page starts, main.js). One look instead of eight sums
export const NOISE3 = (([a, b]) => 'precision highp sampler3D; uniform sampler3D uNz;\n' + a + 'float vn(vec3 p){ vec3 i=floor(p),f=p-i; f=f*f*(3.-2.*f); return texture(uNz,(i+f+.5)/64.).r; }\nfloat fbm(vec3 p)' + b)([NOISE.split('float vn(vec3 p)')[0], NOISE.split('float fbm(vec3 p)')[1]]);

// The heart of it. From any point inside, walk toward the sun through the planes of the building in order. The ray
// is stopped by stone, passes under an arch, or leaves through a window, and then it carries that window's glass.
const arch = (o) => `archS(u,p.y,${f(o.w)},${f(o.sill)},${f(o.spring)},${f(o.k)},SB*L)`;
const ap = (o) => o.spring + Math.sqrt((o.k * o.w) ** 2 - (o.k * o.w - o.w / 2) ** 2);
const reg = (o, x, y, w, h) => `glassAt(vec2(u/${f(o.w)}+.5,(p.y-${f(o.sill)})/${f(ap(o) - o.sill)}),vec4(${x},${f(y)},${f(w)},${f(h)}),max(lod,log2((sL=L)*SB*sbK*${f(1.15 * h / (ap(o) - o.sill))})))`;
export const LIGHT = /* glsl */`
uniform sampler2D uAtlas; uniform float uGlow;
const vec3 SUN=vec3(${f(-S[0])},${f(S[1])},${f(S[2])});     // mirrored in x, so the sun always stands at +x
bool archIn(float u,float y,float w,float sill,float spring,float k){
  float a=abs(u); if(a>w*.5||y<sill) return false; if(y<spring) return true;
  float R=k*w,c=R-w*.5; vec2 q=vec2(a+c,y-spring); return dot(q,q)<R*R; }
float sL=0.,sbK=1.; vec3 sT=vec3(1.,0.,0.); const float SB=.0068;      // half the width of the sun, a little hazy
float archS(float u,float y,float w,float sill,float spring,float k,float b){
  float a=abs(u),R=k*w,c=R-w*.5,d=y<spring?min(w*.5-a,y-sill):R-length(vec2(a+c,y-spring)); return smoothstep(-b,b,d); }
vec3 glassAt(vec2 t,vec4 r,float lod){
  if(t.x<0.||t.x>1.||t.y<0.||t.y>1.) return vec3(0.);
  vec2 px=vec2(r.x+1.+t.x*(r.z-2.),r.y+1.+(1.-t.y)*(r.w-2.)); return textureLod(uAtlas,vec2(px.x,2048.-px.y)/2048.,lod).rgb; }
bool bay(float z,out float u,out float i){
  if(z>0.&&z<6.){u=z-3.;i=0.;return true;}
  if(z>14.&&z<44.){float k=floor((z-14.)/6.);u=z-(17.+6.*k);i=k+1.;return true;} return false; }
const vec3 SUNW=vec3(-SUN.x,SUN.y,SUN.z);
vec3 sunIn(vec3 p,float lod){
  p.x=-p.x; float u,i,L=0.,K=1.;
  float pass=smoothstep(6.6,5.5,abs(p.x)); if(p.x<=-6.&&p.x>-10.5){ vec3 s=p; float t=(-6.-p.x)/SUN.x; p+=SUN*t; L=t+.5; if(bay(p.z,u,i)) pass=mix(pass,${arch(D.arc)},smoothstep(-5.8,-6.7,s.x)); p=s; L=0.; }      // into the side aisle through the arches
  if(p.z<${f(D.zw)}&&pass>.01){                                   // the great rose
    float t=(${f(D.zw)}-p.z)/SUN.z; vec3 q=p+SUN*t;
    if(q.x<5.6){vec2 d=(q.xy-vec2(0.,${f(D.rose.y)}))/${f(D.rose.r)}; float r=length(d),b=t*SB/${f(D.rose.r)}; if(r>1.+b) return vec3(0.); d*=min(1.,.985/r); sT=vec3(0.,0.,1.); return glassAt(vec2(-d.x,d.y)*.5+.5,vec4(1024.,1024.,1024.,1024.),max(lod+.4,log2((sL=t)*SB*sbK*62.)))*smoothstep(1.+b,1.-b,r)*pass;} }
  if(p.x<-6.45){ float t=(-6.-p.x)/SUN.x; L+=t; p+=SUN*t;
    if(p.z>6.6&&p.z<13.4){ if(p.y>26.) return vec3(0.); }
    else { if(!bay(p.z,u,i)) return vec3(0.); K*=${arch(D.arc)}; if(K<.004) return vec3(0.); } }
  bool cross_=false;
  if(p.x<5.55){ float t=(6.-p.x)/SUN.x; L+=t; p+=SUN*t;
    if(p.z>6.6&&p.z<13.4){ if(p.y>26.5) return vec3(0.); cross_=true; }
    else { if(!bay(p.z,u,i)) return vec3(0.);
      if(p.y>14.) return ${reg(D.cler, 'mod(i,4.)*256.', 0, 256, 512)}*(K*${arch(D.cler)});
      K*=${arch(D.arc)}; if(K<.004) return vec3(0.); } }
  else cross_=p.z>6.3&&p.z<13.7;
  if(cross_){ float t=(${f(D.xt)}-p.x)/SUN.x; L+=t; p+=SUN*t; vec2 d=(vec2(p.z,p.y)-vec2(10.,${f(D.trose.y)}))/${f(D.trose.r)};
    float r=length(d),b=L*SB/${f(D.trose.r)}; if(r<1.+b){ d*=min(1.,.985/r); return glassAt(d*.5+.5,vec4(1024.,512.,512.,512.),max(lod,log2(L*SB*95.)))*smoothstep(1.+b,1.-b,r)*K; }
    float k=floor((p.z-10.)/2.3+.5); u=p.z-10.-k*2.3; if(abs(k)<1.5){ K*=archS(u,p.y,1.5,4.4,11.,1.,L*SB); if(K>.004) return glassAt(clamp(vec2(u/1.5+.5,(p.y-4.4)/7.9),.01,.99),vec4((k+1.)*128.,512.,128.,1024.),max(lod,log2(L*SB*120.)))*K; }
    return vec3(0.); }
  { float t=(${f(D.wa)}-p.x)/SUN.x; L+=t; p+=SUN*t; } if(!bay(p.z,u,i)) return vec3(0.);
  return ${reg(D.aisle, '1024.+mod(i+1.,4.)*256.', 0, 256, 512)}*(K*${arch(D.aisle)}); }
vec3 rich(vec3 s){ float m=max(s.r,max(s.g,s.b)); vec3 h=s/(m+.02); return pow(h,vec3(1.35))*smoothstep(0.,.55,m)*(.62+.38*m); }
bool inside(vec3 p){ float x=abs(p.x);
  if(p.z>${f(D.zw + 0.1)}) return false;
  if(p.z<0.) return length(p.xz)<6.2&&p.y<27.6;
  if(p.z>5.6&&p.z<14.4&&x<17.&&p.y<28.) return true;
  if(x<6.2&&p.y<27.9) return true;
  return x<11.5&&p.y<13.45&&p.z<44.; }
`;

// a phone gets a smaller shadow picture, with a little more slack to match
const SMALL = Math.min(globalThis.innerWidth || 9999, globalThis.innerHeight || 9999) < 560;
export const SHADOW = SMALL ? 2560 : 4096, FRONT = /* glsl */`
#define SN ${SHADOW}.
#define LO ${SMALL ? '-.00140' : '-.00095'}
#define HI ${SMALL ? '-.00070' : '-.00045'}
uniform vec3 uFront; uniform float uRise,uTime,uMode,uPx,uWash; uniform vec3 uCam,uSunDir; uniform sampler2D uShadow,uTown; uniform mat4 uShadowM,uTownM; uniform float uDay,uTownN;
// the same for the town: houses, trees and a plain stand-in for the church, seen from the sun, over the whole place
float townShade(vec3 p,vec3 n){
  vec4 q=uTownM*vec4(p+n*.16,1.); vec3 s=q.xyz*.5+.5; if(uTownN<1.||s.x<0.||s.x>1.||s.y<0.||s.y>1.) return 1.;
  float r=0.,z=s.z-.0007; vec2 u=s.xy*uTownN-.5,i=floor(u),f=u-i; { vec4 c=step(vec4(z),vec4(texture2D(uTown,(i+vec2(-.5,-.5))/uTownN).r,texture2D(uTown,(i+vec2(2.5,-.5))/uTownN).r,texture2D(uTown,(i+vec2(-.5,2.5))/uTownN).r,texture2D(uTown,(i+vec2(2.5,2.5))/uTownN).r)); float m=c.x+c.y+c.z+c.w+step(z,texture2D(uTown,(i+1.)/uTownN).r); if(m<.5) return 0.; if(m>4.5) return 1.; } for(int k=0;k<16;k++){ vec2 o=vec2(float(k%4)-1.,float(k/4)-1.),w=max(1.-abs(o-f)*.5,0.); r+=w.x*w.y*step(s.z-.0007,texture2D(uTown,(i+o+.5)/uTownN).r); } return r*.25; }
bool outBox(vec3 p){ return p.x<uFront.x||p.y>uFront.y||p.z>uFront.z; }
float shadowAt(vec3 p,vec3 n){
  vec4 q=uShadowM*vec4(p+n*.09,1.); vec3 s=q.xyz/q.w*.5+.5; if(s.x<0.||s.x>1.||s.y<0.||s.y>1.) return 1.;
  float r=0.; vec2 u=s.xy*SN-.5,i=floor(u),f=u-i;
  { vec4 c=vec4(texture2D(uShadow,(i+vec2(-.5,-.5))/SN).r,texture2D(uShadow,(i+vec2(2.5,-.5))/SN).r,texture2D(uShadow,(i+vec2(-.5,2.5))/SN).r,texture2D(uShadow,(i+vec2(2.5,2.5))/SN).r)-s.z; if(all(greaterThan(c,vec4(HI)))&&texture2D(uShadow,(i+.5)/SN).r-s.z>HI) return 1.; if(all(lessThan(c,vec4(LO)))&&texture2D(uShadow,(i+.5)/SN).r-s.z<LO) return 0.; }      // corners and middle agree: no edge here      // sixteen looks, weighted like a tent: a soft edge without a single dot of noise
  for(int k=0;k<16;k++){ vec2 o=vec2(float(k%4)-1.,float(k/4)-1.),w=max(1.-abs(o-f)*.5,0.); r+=w.x*w.y*smoothstep(LO,HI,texture2D(uShadow,(i+o+.5)/SN).r-s.z); } return r*.25; }
const vec3 PAPER=vec3(.93,.885,.795), RED=vec3(.60,.045,.03), INK=vec3(.022,.018,.015);
`;
export const SKY = /* glsl */`
vec3 skyCol(vec3 d){ float y=max(d.y,0.); vec3 c=mix(vec3(.95,.84,.68),vec3(.55,.70,.86),smoothstep(0.,.20,y)); c=mix(c,vec3(.24,.46,.78),smoothstep(.10,.66,y));
  float m=fbm(vec3(d.xz/(y+.22)*1.3+uTime*.004,2.)); float w=fbm(vec3(d.xz/(y+.22)*3.4,5.));
  float q=m*.75+w*.3+.055*(vn(vec3(d.xz/(y+.22)*21.,3.))-.5)*smoothstep(.02,.12,y),b0=vn(d*17.+4.)*.46+vn(d*37.)*.27,bw=b0+vn(d*81.)*.17+vn(d*173.)*.10-.5; q+=.30*bw*smoothstep(.02,.14,y); float cl=smoothstep(.550,.618,q); vec3 cc=mix(vec3(1.04,.97,.88),vec3(.72,.74,.80),smoothstep(.56,.86,q)*.75); if(cl>.01){ float lit=clamp((m-fbm(vec3((d.xz/(y+.22)+uSunDir.xz*.13)*1.3+uTime*.004,2.)))*3.0+.52+(b0-vn((d+uSunDir*.030)*17.+4.)*.46-vn((d+uSunDir*.018)*37.)*.27)*3.4,0.,1.); cc*=mix(vec3(.70,.76,.87),vec3(1.06,1.03,.97),lit); } c=mix(c,cc,cl*(.35+.6*smoothstep(.0,.25,y)));
  c+=vec3(1.,.72,.40)*.22*pow(max(dot(d,uSunDir),0.),5.);
  if(d.y<.09){ float az=atan(d.x,-d.z); for(int i=0;i<3;i++){ float k=float(i),h=(.052-.014*k)*(.45+.9*vn(vec3(az*(3.+2.*k)+k*7.,k,1.)))+.010*vn(vec3(az*(22.+9.*k),k,3.))*(1.-k*.2); c=mix(c,mix(vec3(.66,.72,.78),vec3(.50,.56,.52),k*.42),(1.-smoothstep(h-.0016,h+.0016,d.y))*(.62+.12*k)); }
  { float h=.0075+.010*vn(vec3(az*7.,4.,2.))+.0035*vn(vec3(az*95.,1.,7.))+.0020*vn(vec3(az*260.,1.,3.)); c=mix(c,mix(vec3(.43,.50,.42),vec3(.56,.62,.56),mix(.5,vn(vec3(az*60.,d.y*700.,1.)),smoothstep(.001,.005,d.y))),(1.-smoothstep(h-.0010,h+.0010,d.y))*.72); }
  { float mk=smoothstep(.30,.72,vn(vec3(az*11.,1.,11.))*.65+vn(vec3(az*41.,2.,5.))*.35),my=.003+.010*vn(vec3(az*8.,6.,2.)); c=mix(c,vec3(.86,.85,.80),mix(.20,.36,mk)*exp(-pow((d.y-my)*(150.+90.*vn(vec3(az*19.,3.,9.))),2.))+.10*exp(-abs(d.y)*120.)); } } return c; }      // mist lies in pools between the hills, never in one straight band
`;

// daylight outside: a low warm sun, a blue sky, and warm light thrown back up by the ground
export const OUTL = /* glsl */`uniform vec3 uBack;
vec3 outLight(vec3 p,vec3 Ng,vec3 N,vec3 V,vec3 al,float gloss,float metal){
  float ndl=max(dot(N,uSunDir),0.),sh=ndl>0.?mix(shadowAt(p,Ng),1.,.26*(1.-uWash)):0.; vec3 sky=mix(vec3(.88,.77,.66),vec3(.48,.59,.81),uWash)*(.5+.5*N.y),gnd=mix(uBack,vec3(.86,.64,.42),uWash)*(.5-.5*N.y)*(.6+.8*exp(-max(p.y,0.)*.09));      // on the red table the shade is lit by paper and red cloth, out in the open by the sky
  vec3 c=al*(mix(vec3(1.,.88,.70),vec3(1.,.80,.56),uWash)*mix(1.62,2.25,uWash)*ndl*sh+(sky*.34+gnd*.22+vec3(.045,.040,.040))*mix(.98,1.,uWash)); vec3 H=normalize(uSunDir+V); float s=sh*pow(max(dot(N,H),0.),mix(14.,60.,metal));
  c+=al*vec3(.80,.70,.58)*uWash*.30*(1.-ndl*sh)*(max(dot(N,normalize(vec3(-uSunDir.x*1.2,.28,.75))),0.)-.66);      // the sunlit houses across the square give the shade a side to model with
  return c+s*gloss*mix(vec3(.5,.42,.32),al*4.,metal)+metal*al*.5*smoothstep(-.3,.9,reflect(-V,N).y); }
`;
// light inside: a dark church. Cool daylight falls from the high windows, candles warm what is near them, the sun paints
export const INL = /* glsl */`
vec3 candles(vec3 p,vec3 N){ float fl=1.+.05*sin(uT*7.)+.03*sin(uT*13.1); vec3 s=vec3(0.); float zi=clamp(floor((p.z-17.)/6.+.5),0.,4.);
  for(int i=-1;i<2;i++){ float z=17.+6.*(zi+float(i)); if(z<16.||z>42.) continue; for(int j=0;j<2;j++){ vec3 l=vec3(j==0?-3.3:3.3,9.2,z)-p; float d=dot(l,l); s+=vec3(1.,.56,.24)*(.30+.70*max(dot(N,l)/sqrt(d+.01),0.))/(1.+d*.20); } }
  s*=vec3(.92,1.12,1.45)*.62; vec3 l=vec3(0.,3.3,1.1)-p; float d=dot(l,l); s+=vec3(1.,.58,.26)*2.1*(.28+.72*max(dot(N,l)/sqrt(d+.01),0.))/(1.+d*.17);
  l=vec3(-3.75,1.55,31.6)-p; d=dot(l,l); s+=vec3(1.,.50,.20)*1.5*(.3+.7*max(dot(N,l)/sqrt(d+.01),0.))/(.5+d*.9); l=vec3(3.75,1.55,26.2)-p; d=dot(l,l); s+=vec3(1.,.50,.20)*1.5*(.3+.7*max(dot(N,l)/sqrt(d+.01),0.))/(.5+d*.9); if(abs(p.x)>7.){ l=vec3(sign(p.x)*15.1,1.7,p.x<0.?clamp(p.z,8.,12.):10.9)-p; d=dot(l,l); s+=vec3(1.,.54,.24)*2.3*(.3+.7*max(dot(N,l)/sqrt(d+.01),0.))/(1.+d*.40); } return s*fl; }
vec3 daylight(vec3 p,vec3 N){ float ax=abs(p.x),hy=smoothstep(3.,25.,p.y); vec3 a=vec3(.58,.72,1.)*(.034+.20*hy*hy+.055*hy)*(.72-.18*N.y+.34*abs(N.x));
  a+=vec3(.66,.76,1.)*(.05+.17*hy)*max(dot(N,normalize(vec3(-clamp(p.x*.5,-1.,1.)*.9,.62,.30))),0.)*smoothstep(8.4,6.4,ax);      // one side of every carving faces the high windows
  { float o=N.x*sign(p.x),b=smoothstep(4.2,5.2,ax)*smoothstep(9.,7.4,ax)*smoothstep(15.,8.,p.y); a*=1.-.30*b*max(.35-o,0.); a+=vec3(.52,.70,1.)*.30*b*pow(max(o*.88+N.z*.30,0.),1.6)*smoothstep(0.,2.5,p.y); a+=vec3(.56,.66,.92)*.036*smoothstep(4.0,4.6,ax)*smoothstep(9.,7.4,ax)*smoothstep(14.,7.,p.y)*smoothstep(8.,18.,p.z)*max(-N.z*.85+.25*max(o,0.),0.); }      /* and looking back to the door the near pillars get their share */
  { float up=smoothstep(9.,18.,p.y)*uGlow; a+=vec3(1.,.74,.46)*up*(.24*pow(max(dot(N,normalize(vec3(SUNW.x,.12,SUNW.z*.5))),0.),1.5)+.055*max(-N.y,0.)); a*=mix(vec3(1.),vec3(1.05,1.,.90),up*.7); }      // the sun that comes through the upper windows warms the wall across, the other side stays cool
  a+=vec3(.70,.78,1.)*.060*smoothstep(6.4,10.5,ax)*step(ax,12.)*(.5+.5*abs(N.x));                         // the aisles have their own windows
  float ch=smoothstep(17.,-2.,p.z); a+=vec3(.40,.46,1.)*.115*ch*ch*(.45+.55*max(-N.z,0.)+.35*abs(N.x))*(.4+.6*smoothstep(0.,14.,p.y));      // blue from the five tall windows
  a+=vec3(.95,.72,.80)*.055*smoothstep(30.,49.,p.z)*(.4+.6*max(N.z,0.)); a+=vec3(1.,.86,.70)*.085*smoothstep(43.,48.,p.z)*(.35+.65*max(dot(N,normalize(vec3(-p.x*.12,-.55,-.8))),0.))*smoothstep(16.,3.,p.y)*uGlow; a+=vec3(.62,.50,.42)*.040*max(-N.y,0.); a+=vec3(.60,.74,1.)*.052*smoothstep(-1.5,-5.,p.x)*smoothstep(3.6,.2,p.y)*smoothstep(12.,20.,p.z)*(.55+.45*max(N.y,0.)+.5*max(-N.x,0.));      // the side windows lift the dark rows on the left

  { vec3 l=vec3(0.,2.4,50.4)-p; float d=dot(l,l); a+=vec3(1.,.86,.64)*mix(1.25,2.6,smoothstep(.5,.9,N.y))*max(dot(N,l)/sqrt(d),0.)*smoothstep(.6,-.8,ax-2.1-(49.-p.z)*.42)*uGlow/(1.+d*.030)*step(p.z,49.4)*.60*mix(.10,1.,max(N.y*N.y,smoothstep(47.6,46.0,p.z))); }      // the open door
  return a; }
vec3 GN=vec3(0.);      // the true face of a wall, before the chisel marks: light that only grazes it must not catch on single joints
vec3 patch_(vec3 p,vec3 N){ float bi=mod(floor((p.z-6.)/6.)+1.,4.),d=length(vec2(p.x-3.,p.y*.8)); vec2 q=vec2(bi*256.+128.+104.*sin(p.z*1.35+p.x*1.1+p.y*.35),1792.+210.*sin(p.y*.62+p.x*.5+p.z*.3)); vec3 w=textureLod(uAtlas,q/2048.,5.2).rgb; w=mix(vec3(dot(w,vec3(.33))),w,.80); return w*w*.95*exp(-d*.40)*smoothstep(.36,.66,vn(p*vec3(1.2,.75,1.2)+3.))*(.55+.45*dot(N,normalize(vec3(3.-p.x,-p.y,0.)+vec3(0.,.001,0.)))); }
vec3 bounce_(vec3 p,vec3 N){ float bi=mod(floor((p.z-6.)/6.)+1.,4.); vec3 w=textureLod(uAtlas,vec2(bi*256.+128.,1792.)/2048.,7.).rgb; float d=length(vec2(p.x-3.,p.y*.8)); return w*w*4.4*exp(-d*.42)*(.55+.45*dot(N,normalize(vec3(3.-p.x,-p.y,0.)+vec3(0.,.001,0.)))); }
float west(float z){ return smoothstep(1.2,5.,z); }      // no sun picture lands on the choir wall
vec3 tame(vec3 c){ float m=max(c.r,max(c.g,c.b)); return c/(1.+m*m*.115); }
vec3 inLight(vec3 p,vec3 N,vec3 al,float px){ float ndl=max(dot(GN,GN)>0.?mix(dot(N,SUNW),dot(GN,SUNW),.82):dot(N,SUNW),0.),soft=smoothstep(.16,.74,ndl); vec3 s=vec3(0.); if(ndl>.17){ float l0=clamp(log2(px*34.)+.9+(N.y>.9?4.6*smoothstep(.75,.4,ndl):2.6*smoothstep(.75,.4,ndl)+2.6*smoothstep(.46,.22,ndl)),1.2,6.); vec3 q=p+N*.10; bool fl=N.y>.9&&p.y<.6; sbK=fl?.27:1.; sL=0.; sT=vec3(1.,0.,0.); s=sunIn(q,l0); if(fl&&sL>0.){ vec3 o=sT*sL*SB*.17; s=(s*1.2+sunIn(q+o,l0)+sunIn(q-o,l0)+.7*(sunIn(q+o*2.,l0)+sunIn(q-o*2.,l0)))/4.6; } sbK=1.; s*=mix(.62,1.,smoothstep(.4,.75,ndl))*(N.y>.9?1.:smoothstep(.45,.75,ndl)*mix(.30,1.,smoothstep(.4,2.6,p.y)))*west(p.z)*(p.y>2.5?smoothstep(48.,44.,p.z):1.); }
  return al*(daylight(p,N)*uAmb+candles(p,N)*.30+uGlow*((N.y>.9?bounce_(p,N)*.55:bounce_(p,N)*.40+patch_(p,N)*.7)+tame(rich(s)*(.35+.65*soft)*soft*4.1*(.72+.56*vn(p*.85+2.)))*(N.y>.9&&p.y<.05?mix(1.,.50,smoothstep(.20,.70,min(s.r,min(s.g,s.b))*2.2))*.80:mix(1.,.26,smoothstep(.12,.55,min(s.r,min(s.g,s.b))*2.2)*smoothstep(4.,1.5,p.y))))); }
// what polished things see: dark stone, tall coloured windows left and right, the choir, the rose, points of candle light
vec3 churchEnv(vec3 p,vec3 d){ vec3 c=vec3(.030,.027,.026)+vec3(.10,.13,.19)*smoothstep(.15,.95,d.y); float az=atan(d.z,abs(d.x)); float w=smoothstep(.30,.75,cos(az*9.+p.z*1.05))*smoothstep(.12,.30,d.y)*smoothstep(.92,.60,d.y); vec3 t=.5+.5*cos(vec3(0.,2.1,4.2)+floor((az*9.+p.z*1.05)/6.283+.5)*1.9); c+=(t*t*1.5+.25)*w*1.25*uGlow;
  c+=vec3(1.1,.75,1.)*1.6*pow(max(dot(d,normalize(vec3(-p.x*.05,.34,1.))),0.),26.)*uGlow; c+=vec3(.35,.45,1.3)*1.2*pow(max(dot(d,normalize(vec3(0.,.42,-1.))),0.),14.)*uGlow; c+=vec3(1.,.55,.22)*(1.5*pow(max(vn(d*7.+p*.35)-.45,0.)*2.,3.)*smoothstep(-.35,.1,d.y)*smoothstep(.7,.3,d.y)); return c; }
`;
// the colour of one stone outside. The wall and the blocks flying to it both ask here, so a block lands as the stones it was
export const OUTSTONE = /* glsl */`
vec3 outStone(vec3 P,float ny,vec2 q,float id,float mort,float fade){ float nz=fbm(P*1.1),i2=fract(id*17.3),i3=fract(id*41.7),vv=mix(.42,1.,fade);
  vec3 al=mix(vec3(.55,.468,.362),vec3(.83,.765,.65),clamp(.5+(id-.5)*.62*vv+(nz-.5)*.75,0.,1.)); al=mix(al,vec3(.69,.52,.375),step(.82,i2)*.36*vv); al=mix(al,vec3(.60,.605,.585),step(.82,i3)*.48*vv); al=mix(al,vec3(.92,.87,.77),step(.95,i2)*.6*vv);
  float camp=.86+.26*vn(vec3(0.,floor(P.y/3.)*.7,floor((P.x+P.z)/9.))); al*=camp+.10*(vn(P*.13)-.5); al*=.88+.24*fbm(P*7.5); float gk=smoothstep(.90,1.,fade); if(gk>0.){ al*=1.+gk*(.26*(vn(P*41.)-.5)+.16*(vn(P*87.)-.5)); al*=1.-gk*.20*smoothstep(.74,.92,pit(P*31.+id*7.)); } al*=1.-.30*mort; float age=.16+.84*uWash; vec3 al0=al; al*=(.86+.26*vn(vec3(3.,P.y*.24+.5*nz,(P.x+P.z)*.10)))/camp;      // years of rain blur the lines between one building season and the next
  float st=fbm(vec3(P.x*1.6,P.y*.16,P.z*1.6)); al*=mix(1.,.60,smoothstep(.40,.74,st)); al*=1.-.16*mort*smoothstep(.35,.75,vn(P*.33+7.)); al=mix(al,al*1.16+.015,(1.-mort)*smoothstep(.62,.80,vn(P*.41+17.))*.8); float led=min(min(mod(14.3-P.y,60.),abs(P.x)>6.3||P.z<45.?mod(28.1-P.y,60.):60.),min(mod(41.1-P.y,60.),abs(P.x)<6.3||P.z<45.?mod(26.0-P.y,60.):60.)); float lw=smoothstep(.05,1.5,led-.9*vn(vec3(q.x*.9,2.,7.))+.35*vn(vec3(q.x*5.,P.y*1.5,1.))); al*=1.-.70*lw*exp(-led*.30)*smoothstep(.26,.70,vn(vec3(q.x*1.9,P.y*.10,3.)))*step(abs(ny),.5); al*=1.-.24*lw*exp(-led*1.1)*step(abs(ny),.5);
  al*=mix(vec3(.50,.53,.50),vec3(1.),smoothstep(-.2,2.3,P.y+2.2*(nz-.5)+1.1*(vn(P*1.9)-.5))); al*=mix(.93,1.05,smoothstep(5.,36.,P.y)); al=mix(al,vec3(.50,.47,.38),smoothstep(.55,.8,fbm(P*.5+9.))*.22*step(.3,ny+.4)); al0=mix(al0,vec3(dot(al0,vec3(.34,.5,.16)))*vec3(1.05,1.,.905),.34)*.95; { float ax=abs(P.x); if(P.z>13.2&&P.z<44.8&&P.y<20.){ if(ax>10.8) al*=mix(.47,1.,smoothstep(11.5,14.3,ax)); } else if(P.z>13.2&&P.z<44.8&&ax>5.5&&ax<8.4) al*=mix(.70,1.,smoothstep(14.,24.,P.y)); al*=1.-.24*exp(-max(P.y-.4,0.)*.55); } return mix(al0,al,age); }
`;
export const DECO_V = /* glsl */`attribute float kind; attribute vec4 iA,iB,iC; varying vec3 vP,vN,vL; varying float vK,vR,vS; uniform float uT,uPx; uniform vec3 uCam;
// the carved work comes when the wall behind it stands, from out in front, face first and slow enough to see what it is
#define LATE_ .50*smoothstep(58.,10.,iA.y)
void main(){ float s=uT-iC.x-LATE_; if(s<-1.25){ gl_Position=vec4(2.,2.,2.,1.); return; } vec3 p=position*iB.xyz,n=normal/iB.xyz; if(kind>.55&&kind<1.46) n=mix(normalize(n),normalize(vec3(position.x,.12,position.z+.02)),.40*smoothstep(.010,.036,length(uCam-iA.xyz)*uPx)); vL=p; float u=clamp((s+1.25)/1.13,0.,1.),e=1.-pow(1.-u,2.3),tb=(1.-e)*.05*sin(iA.x*5.1+iA.y*3.7+iA.z*2.3),a=iC.y+tb,q=cos(a),r=sin(a); p.xy=vec2(p.x*q-p.y*r,p.x*r+p.y*q); n.xy=vec2(n.x*q-n.y*r,n.x*r+n.y*q);
  float d=clamp((s+.12)/.12,0.,1.); vec3 o=mix(vec3(0.,-.5,5.2),vec3(0.,.06,.42),e)*(1.-d*d); p=p*smoothstep(0.,.35,u)+o;
  a=iA.w+tb*.8; q=cos(a); r=sin(a); p.xz=vec2(p.x*q+p.z*r,-p.x*r+p.z*q); n.xz=vec2(n.x*q+n.z*r,-n.x*r+n.z*q); vP=p+iA.xyz; vN=normalize(n); vK=kind; vR=iB.w; vS=s; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
export const DECO_SH = /* glsl */`attribute vec4 iA,iB,iC; uniform float uT; void main(){ if(uT<iC.x+.50*smoothstep(58.,10.,iA.y)){ gl_Position=vec4(2.,2.,2.,1.); return; } vec3 p=position*iB.xyz; float a=iC.y,q=cos(a),r=sin(a); p.xy=vec2(p.x*q-p.y*r,p.x*r+p.y*q); a=iA.w; q=cos(a); r=sin(a); p.xz=vec2(p.x*q+p.z*r,-p.x*r+p.z*q); gl_Position=projectionMatrix*viewMatrix*vec4(p+iA.xyz,1.); }`;
export const DECO_F = /* glsl */`
precision highp float; varying vec3 vP,vN,vL; varying float vK,vR,vS;
${NOISE3}${LIGHT}${FRONT}${OUTL}${OUTSTONE}
void main(){ vec3 V=normalize(uCam-vP),Ng=normalize(vN); if(dot(Ng,V)<0.&&!gl_FrontFacing) Ng=-Ng; vec3 N=Ng; float k=floor(vK+.5),px=max(length(uCam-vP)*uPx,.0015),fade=1.-smoothstep(.02,.16,px*3.);
  vec3 al=outStone(vP,N.y,vec2(vP.x+vP.z,vP.y),vR,0.,fade)*.97; al*=1.-.34*smoothstep(.45,.8,fbm(vec3(vP.x*3.1,vP.y*.35,vP.z*3.1)+4.))*step(N.y,.6); al=mix(al,vec3(.34,.32,.26),.42*smoothstep(.35,.95,N.y)*smoothstep(.35,.65,fbm(vP*2.3+2.)));      // the same quarry as the wall, rain in streaks, soot on every ledge
  if(fade>.04){ float v0=vn(vP*13.); vec3 gr=vec3(vn(vP*13.+vec3(.4,0,0)),vn(vP*13.+vec3(0,.4,0)),vn(vP*13.+vec3(0,0,.4)))-v0; N=normalize(N-gr*.15*fade); }
  float cv=(vK-k)*(k>.5?mix(1.,.46,smoothstep(.012,.038,px)):mix(1.,.62,smoothstep(.014,.040,px)));

  if(k>.5){ float gr=fbm(vec3(vP.x*5.,vP.y*.7,vP.z*5.)+vR*9.); al*=mix(vec3(1.),k>2.5?vec3(.90,.85,.77):mix(vec3(.92,.878,.805),vec3(.86,.845,.80),smoothstep(.012,.036,px)),uWash); al*=1.-uWash*(k>2.5?.20:.46)*smoothstep(.44,.72,gr); al=mix(al,vec3(.245,.225,.19),uWash*(k>1.5?.32:.60)*smoothstep(-.02,-.34,cv)); al=mix(al,vec3(.40,.40,.31),uWash*(k>2.5?.10:.40)*smoothstep(.55,.72,fbm(vP*8.+vR*5.))); al*=1.-uWash*.30*smoothstep(.25,-.1,vL.y)*step(k,1.5); }      // k 3: the wall behind the carved field, darker, so what stands in front of it reads      // eight hundred years of rain: streaks, soot where the water never gets, a little lichen
  al*=max(1.+cv*(cv<0.?1.95:.45),.34); al=mix(al,al*vec3(.80,.74,.70),smoothstep(-.05,-.35,cv)*.8); { float pt=smoothstep(.76,.92,pit(vP*31.))*(1.-smoothstep(.004,.012,px)); al*=1.-(k>.5?.07:.22)*pt; } if(k>2.5&&abs(vP.x)>6.){ vec2 u=vec2(abs(vP.x)-9.4,vP.y); float m_=length((u-vec2(-.03,5.42))/vec2(.40,.98)),l_=length((vec2(abs(u.x),u.y)-vec2(.70,5.12))/vec2(.27,.68)); al*=1.-.62*uWash*smoothstep(1.35,.80,min(m_,l_)); }      /* the figures over the side doors press their shade into the wall */ { vec3 hd=vP-vec3(0.,7.86,49.85); al*=1.+.85*uWash*smoothstep(.42,.16,length(hd))*step(k,2.5); }      /* the face everybody looks at was cleaned once */      // the carver's hollows ride along in the fraction of the kind
  if(k>.5&&k<1.5){ float fr=smoothstep(.011,.028,px)*uWash; if(fr>.01){ float a_=atan(vL.x,vL.z),f_=sin(a_*8.+vL.y*5.+vR*20.); al*=1.-fr*min(.72,.60*pow(1.-clamp(abs(dot(Ng,V)),0.,1.),1.4)+.46*smoothstep(.25,-.70,f_)*smoothstep(.76,.62,vL.y)+.42*exp(-pow((vL.y-.835)/.030,2.))+.20*exp(-pow((vL.y-.60)/.05,2.))); } }      /* from across the square the fine folds are gone, so the big ones, the neck and the dark sides have to carry the figure */
  vec3 c=outLight(vP,Ng,N,V,al,.05,0.); if(!gl_FrontFacing) c=max(c,outStone(vP,N.y,vec2(vP.x+vP.z,vP.y),vR,0.,fade)*mix(vec3(.15,.16,.19),vec3(.66,.55,.42),shadowAt(vP+V*.09,V))); c+=al*vec3(.30,.235,.165)*(k>1.5&&k<2.5?.98:.62)*uWash*smoothstep(49.,50.5,vP.z)*smoothstep(13.,8.,vP.y)*(k>.5&&k<2.5?.10-.18*N.y+1.35*pow(max(dot(N,normalize(vec3(-clamp((vP.x-(abs(vP.x)<5.5?0.:sign(vP.x)*9.4))*1.4,-1.,1.),-.30,.55))),0.),1.7):.55-.45*N.y); if(inside(uCam)) c=al*mix(vec3(.050,.042,.046),vec3(.09,.075,.07),.5+.5*N.y); c*=1.+.24*exp(-max(vS,0.)*6.)*step(-.02,vS); gl_FragColor=vec4(c,1.); }`;

const FLOORF = Math.min(innerWidth, innerHeight) < 560 ? '.05' : '.0008';
export const STONE_V = /* glsl */`
invariant gl_Position; attribute float kind; varying vec3 vP,vN; varying vec2 vUv; varying float vK;
void main(){ vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vN=normalize(mat3(modelMatrix)*normal); vUv=uv; vK=kind; gl_Position=projectionMatrix*viewMatrix*w; }`;
// depth first: the same cut-outs as the stone shader, no colour. After this every pixel of stone is worked out only once
export const PRE_V = STONE_V.replace(' varying vec3 vP,vN; varying vec2 vUv;', ' varying vec3 vP; varying vec2 vUv;').replace('vN=normalize(mat3(modelMatrix)*normal); ', '').replace('vUv=uv; ', '');
export const PRE_F = `precision highp float; varying vec3 vP; varying float vK; uniform float uT; void main(){ float k=floor(vK+.5); if(!gl_FrontFacing&&uT>17.2&&(uT<21.||vP.z>49.2&&uT<24.)&&k!=2.) discard; if(k==4.&&vP.y>(abs(vP.x)<4.?4.74:4.32)) discard; if(uT>20.&&vP.z<.35){ if(k==2.&&vP.z<-.1) discard; if(k==3.&&vP.y<4.) discard; if(vP.y>20.5&&length(vP.xz)<5.74&&vP.z<.02) discard; } if(k==3.&&uT>20.&&vP.y>12.&&vP.y<28.5) discard; gl_FragColor=vec4(0.); }`;
// the three still drawings: paper, and black where the knife went. Its own small shader, so the big one is only prepared once
export const DRAW_F = `precision highp float; varying vec3 vP; varying float vK; uniform vec3 uFront; void main(){ if(vP.x<uFront.x||vP.y>uFront.y||vP.z>uFront.z) discard; float k=floor(vK+.5); gl_FragColor=vec4(vec3(k==2.?.93:gl_FrontFacing?(k==5.?.70:k==1.?.93:1.):(k==1.?.60:.04)),1.); }`;
export const STONE_F = /* glsl */`
precision highp float; varying vec3 vP,vN; varying vec2 vUv; varying float vK;
uniform float uAmb,uWarm;
${NOISE3}${LIGHT}${FRONT}${FOLDLIB}${SEAT}${OUTL}${OUTSTONE}
uniform float uT;
${INL}
void main(){
  if(outBox(vP)) discard; if(!gl_FrontFacing&&uT>17.2&&(uT<21.||vP.z>49.2&&uT<24.)&&floor(vK+.5)!=2.&&dot(vN,uCam-vP)<0.) discard;      // back faces outside only ever show as a dark thread along an edge
#ifdef FOLD
  float rv=reveal(vP); if(rv<0.) discard;
#endif
  float k=floor(vK+.5); float hol=vK-k; bool rnd=k==6.; if(rnd) k=0.; vec3 V=normalize(uCam-vP); vec3 N=normalize(vN); float dist=length(uCam-vP);
  if(dot(N,V)<0.&&k==2.) N=-N;
  // ---- the coursing
  vec3 an=abs(N); vec2 q; float ch=.50,bl=1.; bool wall=false;
  if(an.y>.72&&N.y>0.) q=vP.xz; else if(an.y>.3&&N.y<0.) { q=an.x>an.z?vec2(vP.z,vP.x):vec2(vP.x,vP.z); ch=.26; bl=.62; }
  else { vec3 T=normalize(cross(vec3(0,1,0),N)+1e-5); q=vec2(dot(vP,T),vP.y); wall=!rnd; }
  float row=floor(q.y/ch), xo=q.x/bl+h11(row*7.3+3.)*.9+row*.5, col=floor(xo); vec2 g=vec2(fract(xo)*bl,fract(q.y/ch)*ch);
  if(rnd){ row=floor(vP.y/.62); col=0.; ch=.62; bl=9.; g=vec2(4.5,fract(vP.y/.62)*.62); float pz=vP.z>11.?14.+6.*clamp(floor((vP.z-14.)/6.+.5),0.,5.):vP.z>3.?6.:0.; vec2 dc=vec2(abs(vP.x)-6.,vP.z-pz); float rr=length(dc); if(rr<1.7&&uCam.y>0.&&uT>20.&&vP.y<7.4){ float n_=4.,aa=(atan(dc.x,dc.y)/6.2832+.5)*n_+.5*mod(row,2.)+.34*(h11(row+pz*3.+vP.x)*0.+h11(row*3.+pz)); col=floor(mod(aa,n_))+1.; bl=6.2832*rr/n_; g.x=fract(aa)*bl; row+=pz*7.+(vP.x>0.?50.:0.); } }
  float id=h21(vec2(col,row)+(rnd?vec2(0.):floor(an.zx*3.)*17.)), px=max(dist*uPx,.0015), seat=vP.y+1.4+id*.8; if(wall){ seat=seatOf(q,an,step(9.5,uT),g,id,bl); if(uT<9.5) bl=1.; } else if(rnd) seat=(row+.5)*.62+2.6;
  // ---- stone climbs block by block
  float edge=uRise-seat;
  // slates run from the front to the choir once the walls carry them, then up the little spire
  if(k==1.) edge=vP.y>37.2?(uT-15.3-(vP.y-37.)*.035)*12.:(uT-(vP.y<18.?13.35:13.5)-(48.-vP.z)*.021-mod(vP.y,14.)*.016-h21(vec2(floor((an.x>an.z?vP.z:vP.x)/.5+floor(vP.y/.34)*.5),floor(vP.y/.34)))*.10)*14.; if(uRise>=69.99&&uT>17.) edge=99.; bool stone=edge>0.;
  float shadeI=.5+.5*dot(N,normalize(vec3(-.5,.75,.55)));
  if(!stone){
    vec3 c=PAPER*(.80+.24*shadeI); if(k==1.) c*=.96; if(k==5.) c*=.62; if(k==2.) c=mix(PAPER*.86,vec3(.55,.66,.72),.35);
    float cl=exp(-max(-edge,0.)*1.6); vec2 e=min(g,vec2(bl,ch)-g); float wood=k==1.?smoothstep(.2,1.6,uRise-vP.y-.8):0.; float ln=1.-smoothstep(px*.6,px*1.8,min(e.x,e.y));
    if(k==0.) c=mix(c,INK,ln*(.10+.65*cl)*smoothstep(1.2,.1,px*8.));
    if(!gl_FrontFacing&&k!=2.) c=PAPER*.70;
#ifdef FOLD
    { vec3 fl=foldLight(vP,gl_FrontFacing?N:-N); c=PAPER*fl; if(k==1.) c*=vec3(.80,.86,.93); if(k==5.) c*=.42; if(!gl_FrontFacing&&k!=2.) c*=.80; if(k==0.) c=mix(c,INK,ln*(.07+.65*cl)*smoothstep(1.2,.1,px*8.));
      if(wood>0.){ // before the slates: rafters, laths across them and the dark of the loft behind
        float al_=an.x>an.z?vP.z:vP.x,lt=smoothstep(.19,.16,abs(fract(vP.y/.34)-.5)),rf=smoothstep(.095,.075,abs(fract(al_/.85)-.5)*.85),fz=smoothstep(.20,.05,px); vec3 w=mix(vec3(.30,.19,.105),vec3(.52,.36,.215),h21(vec2(floor(vP.y/.34),floor(al_/3.4)))*.6+.4*vn(vec3(al_*1.3,vP.y*9.,vP.z*1.1))); vec3 dk=vec3(.055,.040,.030); w=mix(mix(dk,w*.62,rf),w,mix(.62,lt,fz)); c=mix(c,outLight(vP,normalize(vN),N,V,w,.02,0.),wood); }
      if(k==2.){ float rd=length(vP-vec3(0.,20.6,49.)),lit=max(smoothstep(0.,9.,uLamp*80.-rd),step(rd,4.6)*uRoseK); vec3 t=texture2D(uAtlas,vUv).rgb; c=mix(c*vec3(.50,.58,.66),pow(t,vec3(1.15))*1.9+t*.1,lit); }
#ifdef FIRST
      if(uIris.z>0.){ float fx=smoothstep(0.,.12,uIris.z); c*=mix(1.,smoothstep(-2.,9.,rv)*.45+.55,fx); c+=fx*(vec3(1.35,.92,.44)*exp(-rv*1.9)+vec3(.24,.135,.045)*exp(-rv*.17)*(.35+.65*shadeI)); }
#endif
      gl_FragColor=vec4(c,1.); return; }
#endif
    vec3 d=vec3(vP.x-uFront.x,uFront.y-vP.y,uFront.z-vP.z)+step(.8,an)*9.; float m=min(d.x,min(d.y,d.z)); c=mix(c,RED,1.-smoothstep(px*1.2,px*3.,m));
    c=mix(c,RED*1.1,(1.-smoothstep(0.,.10,-edge))*.55*step(k,1.5));
    gl_FragColor=vec4(c,1.); return; }
  if(k==4.&&vP.y>(abs(vP.x)<4.?4.74:4.32)) discard;      // the carved half-moon fills the arch over the leaves
  if(uT>20.&&vP.z<.35){ if(k==2.&&vP.z<-.1) discard; if(k==3.&&vP.y<4.) discard; if(vP.y>20.5&&length(vP.xz)<5.74&&vP.z<.02) discard; }      // the new choir end stands here (inside.js)
  bool in_=inside(vP+N*.32); if(!in_&&vP.y>.9&&vP.z<48.2&&inside(uCam)){ in_=true; if(k==1.||k==5.) k=0.; } if(k==3.&&uT>20.&&vP.y>12.&&vP.y<28.5) discard;
  if(k==2.){                                                     // glass
    vec3 t=texture2D(uAtlas,vUv).rgb; vec3 c; bool inV=inside(uCam);
    if(inV){ float w=(.55+.9*vn(vP*1.1+3.))*(.78+.44*vn(vP*8.)); { float mx=max(t.r,max(t.g,t.b))+.01; w*=1.-.30*pow(min(t.r,min(t.g,t.b))/mx,2.)-.20*smoothstep(.15,.6,(t.b-max(t.r,t.g))/mx); w*=.88+.46*pow(max(dot(-V,SUNW),0.),3.); } { float l1=dot(textureLod(uAtlas,vUv,2.5).rgb,vec3(.33)),l0=dot(t,vec3(.33)); w*=.40+1.18*vn(vP*vec3(3.1,2.6,3.1)+11.); w*=1.-.34*smoothstep(1.02,.62,l1/(l0+.02)); w*=1.-.38*smoothstep(.0,.16,l0-l1)*0.-.30*smoothstep(.55,.15,l1/(l0+.03)); w*=.90+.20*vn(vec3(vP.x*14.,vP.y*1.6,vP.z*14.)); } t=mix(t,t*vec3(.86,.80,.66),.55); { float lo=1.-smoothstep(12.,15.,vP.y),m=max(t.r,max(t.g,t.b)); t*=1.+lo*.55*smoothstep(.02,.10,m)*(1.-smoothstep(.25,.85,m)); t=mix(t,t+m*vec3(.10,.11,.12),lo*smoothstep(.02,.10,m)); } c=pow(t,vec3(1.75))*uGlow*w*(1.55+.6*smoothstep(4.,24.,vP.y))+t*.03; }
    else { vec3 R=reflect(-V,N); t=max(mix(vec3(dot(t,vec3(.3,.5,.2))),t,1.22),0.); c=pow(t,vec3(1.35))*.30+vec3(.022,.032,.050)*(.6+.9*max(R.y,0.))+.008; }
#ifdef FOLD
    // the glass goes dark as its wall turns to stone. When the last spire stone has landed the rose lights first, then the light runs down the nave
    if(!inV){ float go=(uT-16.05)*30.-length(vP-vec3(0.,20.6,49.)),on=smoothstep(0.,5.,go),fl=on*exp(-max(go,0.)*.075); c=mix(vec3(dot(c,vec3(.3,.5,.2)))*vec3(.42,.52,.66)*.75,c,.18+.82*on); t=mix(vec3(dot(t,vec3(.3,.5,.2))),t,.80)*vec3(1.10,.96,.80)*(.55+.75*vn(vP*1.9+3.))*(.74+.42*vn(vP*8.)); c+=pow(t,vec3(1.3))*1.35*uLamp*(1.-.66*uWash)*(on+1.5*fl); } gl_FragColor=vec4(mix(pow(t,vec3(1.15))*1.9+t*.1,c,smoothstep(0.,1.2,edge)),1.); return;
#endif
    gl_FragColor=vec4(mix(PAPER*.8,c,smoothstep(0.,1.2,edge)),1.); return; }
  vec3 al; float rough=1.;
  float nz=fbm(vP*1.1), fine=fbm(vP*7.5), fade=1.-smoothstep(.02,.16,px*3.*(in_?mix(1.,.45/max(abs(dot(N,V)),.12),.6):1.));
  if(k==1.){ float rw=floor(vP.y/.17), cx=(an.x>an.z?vP.z:vP.x)/.27+rw*.5+.3*h21(vec2(rw,7.)); float d=h21(vec2(floor(cx),rw)),sf=1.-smoothstep(.05,.16,px); d=mix(.5,d,.35+.65*sf); al=mix(vec3(.125,.165,.21),vec3(.215,.25,.29),d*.55+nz*.45); al=mix(al,al*vec3(1.10,1.02,.86),smoothstep(.5,.72,fbm(vP*.32))); al*=1.-.42*fade*(1.-smoothstep(.0,.12,fract(vP.y/.17))); al*=1.-.3*fade*(1.-smoothstep(.0,.07,fract(cx))); }
  else if(k==3.){ al=vec3(.86,.56,.18); }
  else if(k==4.){ float hu=abs(vP.x)<4.?length(vec2(abs(vP.x)-2.3,vP.z-48.9)):1.35-abs(abs(vP.x)-9.4),b=fract(hu/.29),pk=floor(hu/.29); al=mix(vec3(.115,.062,.032),vec3(.245,.140,.072),fbm(vec3(hu*13.,vP.y*.9,pk*7.)))*(.80+.40*h11(pk+3.)); al*=.42+.58*smoothstep(.0,.05,b)*smoothstep(1.,.95,b); al*=mix(.55,1.,smoothstep(0.,.9,vP.y));
    float yk=(vP.y-.75)/1.55,yi=floor(yk+.5),dy=(yk-yi)*1.55,ir=9.; if(yi>=0.&&yi<=2.){ ir=max(abs(dy)-.062*(1.15-.35*hu/2.3),hu-1.55); for(int j=0;j<2;j++){ float sg=j==0?1.:-1.; ir=min(ir,abs(length(vec2(hu-1.55,dy-sg*.17))-.17)-.024); ir=min(ir,abs(length(vec2(hu-.72,dy-sg*.13))-.13)-.020); } ir=min(ir,length(vec2(fract(hu/.29+.5)-.5,dy/.29))*.29-.034); }
    al=mix(al,vec3(.040,.037,.035)*(.8+.6*fbm(vP*9.)),smoothstep(px,-px,ir)); al*=1.-.45*smoothstep(.05,.0,ir)*step(0.,ir); }
  else if(k==5.){ al=vec3(.05,.045,.04); if(!in_&&vP.y>15.&&vP.y<28.&&an.y<.5){ bool fz=an.z>an.x; float u=fz?abs(abs(abs(vP.x)-9.4)-1.13):abs(abs(vP.z-47.)-1.13),v=vP.y; vec2 dg=vec2(u+v*.62,u-v*.62)/.36; float h=h21(floor(dg)+7.); vec2 f=.5-abs(fract(dg)-.5); float ld=1.-smoothstep(.035,.06+px*3.,min(f.x,f.y)); vec3 R=reflect(-V,normalize(N+(vec3(h,fract(h*7.),fract(h*13.))-.5)*.16));
    vec3 gc=mix(vec3(.018,.035,.060),vec3(.05,.085,.12),h)+vec3(.40,.56,.82)*(.10+.45*pow(1.-max(dot(N,V),0.),3.))*smoothstep(-.1,.8,R.y)*(.5+h); gc=mix(gc,vec3(.012),ld*.8); float bar=1.-smoothstep(.03,.045+px,abs(fract(v/1.15)-.5)*1.15); gc=mix(gc,vec3(.02),bar);
    if(u<.075) al=vec3(.62,.55,.44); else { gl_FragColor=vec4(gc*mix(1.6,1.,uWash),1.); return; } } }
  else {
    vec2 e=min(g,vec2(bl,ch)-g); float jn=min(e.x,e.y), chp=in_?0.:.022*smoothstep(.66,.95,pit(vP*8.+id*9.)),mort=(1.-smoothstep(.008,.008+px*1.3+.007,jn-chp*fade))*(in_?fade:min(1.,.034/px)*(1.-smoothstep(.18,.42,px*3.))); float jv=in_?1.:mix(1.,mix(.22,1.25,smoothstep(.30,.62,vn(vP*.83+3.)*.55+vn(vP*2.9+id*3.)*.45)),uWash); mort*=min(jv,1.);      /* some joints are open and dark, some were filled flush by the last mason */
    al=mix(vec3(.63,.55,.43),vec3(.80,.735,.62),nz*.75+id*.42); al=mix(al,vec3(.60,.49,.36),step(.88,id)*.35);
    float sk=.55*jv,sw=mix(.045,.028+.034*fract(id*23.7),in_?0.:uWash),tool=0.; vec3 tdir=vec3(0.);
    if(in_){ float i2=fract(id*17.3),i3=fract(id*41.7),gp=px*mix(1.,.45/max(abs(dot(N,V)),.12),.75),f2=1.-smoothstep(.004,.013,gp); vec2 tq=rnd?vec2(an.x>an.z?vP.z:vP.x,vP.y):q;
      al=mix(vec3(.57,.495,.40),vec3(.85,.785,.675),clamp(nz*.66+(id-.5)*(rnd?.52:.60)+.17,0.,1.)); al*=vec3(1.04,.975,.97)*(.86+.28*fine); al=mix(al,al*vec3(1.08,.94,.80),step(.74,i3)*(rnd?.52:.62)); al=mix(al,al*vec3(.88,.94,1.02),step(.80,i2)*(rnd?.5:.6)); if(rnd&&uT>20.){ al*=1.-.17*exp(-pow((vP.y-1.25)/.50,2.))*(.4+.9*vn(vP*2.7)); vec2 rk=vP.x<0.?vec2(-4.6,31.7):vec2(4.6,26.1); al*=1.-.46*smoothstep(1.9,.4,length(vP.xz-rk))*smoothstep(1.2,2.4,vP.y)*smoothstep(7.4,3.2,vP.y)*(.45+.8*vn(vec3(vP.x*2.6,vP.y*.7,vP.z*2.6))); }      /* touched by hands for centuries, and sooty over the candles */ 
      if(uCam.y>0.){ float ta=(i2-.5)*1.7+.8,ct=cos(ta),sn=sin(ta); tool=vn(vec3(dot(tq,vec2(ct,sn))*42.,dot(tq,vec2(-sn,ct))*6.,id*40.))-.5; al*=1.+tool*.20*f2; tool*=f2*(rnd?.45:1.); al*=1.-.16*smoothstep(.72,.88,pit(vP*58.))*f2; float g1=1.-smoothstep(.003,.010,gp),g2=1.-smoothstep(.008,.026,gp); al*=1.+(vn(vP*83.)-.5)*.22*g1+(vn(vP*29.+5.)-.5)*.20*g2; al*=1.-.17*smoothstep(.70,.86,pit(vP*47.+id*9.))*smoothstep(.50,.72,vn(vP*4.3+id*5.))*g2; }      // the picture in the floor does without the marks of the chisel
      al*=.88+.24*fbm(vP*.8+3.);
      float wv=vn(vec3(tq*2.1,id*3.)),wj=rnd?.005:.004+.009*wv*wv,chip=(rnd?.012:.044*i2*i2+.006)*smoothstep(.62,.92,vn(vP*10.+id*9.)); float mj=(1.-smoothstep(wj,wj+px*1.2+.0025,jn-chip))*fade; float lime=smoothstep(.30,.75,vn(vec3(tq*.21,an.x>.5?3.:8.))); al=mix(al,mix(al*(rnd?.68:.62),vec3(.70,.64,.54)*(.8+.3*fine),rnd?.18:lime*.6),mj*(rnd?.75:.84));
      al*=1.-.36*exp(-max(vP.y,0.)*.62)*(.5+fbm(vP*1.3+5.)); al*=1.-.26*smoothstep(.46,.80,fbm(vec3(vP.x*1.5,vP.y*.15,vP.z*1.5)+2.)); sk=rnd?.16+.14*i3:.24+.34*i3; sw=.014+.032*i2; if(!rnd) al*=1.-.26*fade*smoothstep(.45,.85,i2)*max(exp(-(ch-g.y)*34.),.6*exp(-g.x*34.));      /* a stone set back lies in the shade of its neighbour */ al*=1.+hol*(hol<0.?2.1:.7); { float ax=abs(vP.x); if(ax>4.6&&ax<6.6&&vP.z>12.&&vP.z<40.&&vP.y<7.8){ float pz=floor((vP.z-14.)/6.+.5)*6.+14.,dz=vP.z-pz+.10; bool pul=vP.x<0.&&pz==26.; al*=1.-(pul?.60*exp(-dz*dz*1.1)*smoothstep(.0,1.6,vP.y)*smoothstep(7.8,6.2,vP.y):.56*exp(-dz*dz*5.5)*smoothstep(2.3,3.6,vP.y)*smoothstep(7.2,5.7,vP.y)); } }
      float bu_,bi_; if(!rnd&&N.y<.25&&bay(vP.z,bu_,bi_)){ float ax=abs(vP.x),lo=step(6.3,ax),v=lo>.5?(ax-8.75)/2.75:ax/6.,w=abs(bu_)/3.,h=lo>.5?smoothstep(8.6,9.8,vP.y):smoothstep(20.6,22.4,vP.y); float d=min(abs(w-abs(v))*(lo>.5?2.03:2.68),min((1.-w)*3.,lo>.5?min(1.-abs(v),1.)*2.75:9.)); h*=mix(1.,smoothstep(6.5,8.2,ax),lo); h*=smoothstep(.45,1.1,min(abs(vP.z-6.),abs(vP.z-14.))); al*=1.-.50*h*exp(-max(d-.12,0.)*3.6); al*=1.-.18*h*smoothstep(.9,.2,d)*vn(vP*2.3); } }
    else al=outStone(vP,N.y,q,id,mort,fade);
    if(uCam.y>0.){ float bu=.05*fade; vec3 gr=vec3(vn(vP*13.+vec3(.4,0,0))-vn(vP*13.),vn(vP*13.+vec3(0,.4,0))-vn(vP*13.),vn(vP*13.+vec3(0,0,.4))-vn(vP*13.)); N=normalize(N-gr*bu*3.4); }
    N=normalize(N+(in_?vec3(id-.5,fract(id*41.7)-.5,fract(id*17.3)-.5)*(rnd?.07:.17):(id-.5)*.05*vec3(1.,.5,-1.))*fade);
    // every stone has a worn edge: the face rolls over into the joint
    if(an.y<.7){ vec3 T=normalize(cross(vec3(0.,1.,0.),normalize(vN))+1e-5); float w=sw+px*1.2; vec2 rl=vec2((1.-smoothstep(0.,w,e.x))*sign(g.x-bl*.5),(1.-smoothstep(0.,w,e.y))*sign(g.y-ch*.5)); N=normalize(N+(T*rl.x+vec3(0.,1.,0.)*rl.y)*sk*fade+(T*.8+vec3(0.,.6,0.))*tool*.16); } }
  vec3 c;
  if(in_){
    GN=normalize(vN); c=inLight(vP,N,al,px); if(rnd&&vP.y<7.9) c*=mix(.55,1.,smoothstep(-.06,.10,dot(GN,V))); if(k==3.){ vec3 R=reflect(-V,N); c=al*churchEnv(vP,R)*1.2+c*.5; }
  } else {
    c=outLight(vP,normalize(vN),N,V,al,k==1.?.30:k==3.?1.:.03,k==3.?1.:0.); if(uT>24.&&vP.y<.7&&vP.z>49.&&vN.z<-.5&&abs(vP.x)<4.) c=al*vec3(.62,.52,.40)*(.55+.45*smoothstep(0.,.35,vP.y)); }      // the back of the front step, seen from the nave: warm light from the floor.
  // the pen stays on the stone, and the newest course still shows its red line
  if(k<.5&&!in_) c*=1.+.22*exp(-max(edge,0.)*1.4)*step(uRise,69.); 
#ifdef FOLD
  c=mix(k==1.?vec3(.13,.115,.105):PAPER*.9,c,smoothstep(-.1,1.0,edge)); gl_FragColor=vec4(c,1.); return;
#endif
  c=mix(PAPER*(.8+.24*shadeI),c,smoothstep(-.1,1.0,edge));
  gl_FragColor=vec4(c,1.);
}`;

export const SHEET_V = /* glsl */`varying vec2 vUv; varying vec3 vP,vN,vL; uniform vec3 uFlatN;
#ifdef FOLD
${BEND}
uniform float uSheet; attribute vec3 aUVW; varying float vEdge;
void main(){ vUv=uv; vL=aUVW; vec3 N; vP=onSheet(uSheet,aUVW.x,aUVW.y,aUVW.z,N); vN=N; vEdge=aUVW.z; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }
#else
void main(){ vUv=uv; vL=position; vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }
#endif`;
export const SHEET_F = /* glsl */`
#define SHARP mix(-1.1,-.55,smoothstep(.01,.12,uLit)*(1.-smoothstep(.93,1.,uLit)))      // read the drawing a step finer than the graphics chip would by itself, so a shrunk line stays a line. Only half a step while the paper moves, or the finest lines would flicker
precision highp float; varying vec2 vUv; varying vec3 vP,vN,vL; uniform sampler2D uInk,uNotes,uMirror; uniform float uSheet,uDraw,uBox,uLit,uMirrorOn,uInside; uniform vec2 uRes,uSize;
${NOISE}${LIGHT}${FRONT}${SKY}${FOLDLIB}
uniform float uT,uAmb;
${GROUND}${INL}
#ifdef FOLD
varying float vEdge; ${FLIGHT}
#endif
// one look at the church floor: marble squares, the slabs round the pillars, the runner down the middle, the maze and the brass ribs
void floorAt(vec2 a,float px,float vein,out vec3 al,out float jn,out float hh,out float br){
  vec2 r=vec2(a.x+a.y,a.x-a.y)*.7071/.92; vec2 id=floor(r),e=abs(fract(r)-.5); jn=(.5-max(e.x,e.y))*.92; float chk=mod(id.x+id.y,2.); hh=h21(id);
    al=mix(vec3(.60,.545,.455),vec3(.105,.115,.135),chk)*(.80+.35*hh)*(.80+.38*vein);
    float ax=abs(a.x),pz=a.y>11.?14.+6.*clamp(floor((a.y-14.)/6.+.5),0.,5.):a.y>3.?6.:0.; vec2 d2=abs(vec2(ax-6.,a.y-pz)); float db=max(max(d2.x,d2.y),(d2.x+d2.y)*.7071)-(pz>5.&&pz<15.?1.52:1.24),bx=d2.x; vec3 pale=vec3(.60,.545,.455),dark=vec3(.085,.092,.108),rosso=vec3(.30,.105,.075);
    float path=step(ax,1.30)*step(14.,a.y);
    if(bx<1.02&&a.y<45.){ vec2 s=vec2((ax-6.)/2.04+.5,a.y/.86); id=floor(s)+vec2(a.x>0.?40.:0.,0.); hh=h21(id+7.); vec2 q=vec2(1.,(.5-abs(fract(s.y)-.5))*.86); jn=q.y; al=pale*vec3(.92,.94,.95)*(.72+.36*hh)*(.78+.40*vein); }
    else if(path>.5){ vec2 s=vec2(a.x,(a.y-14.)/1.5); id=vec2(3.,floor(s.y)); hh=h21(id+7.); vec2 l=vec2(a.x,(fract(s.y)-.5)*1.5); float lo=abs(l.x)/1.0+abs(l.y)/.70; vec2 q=vec2(1.05-ax,.75-abs(l.y)); jn=min(abs(q.x),q.y); vec3 v2=(.76+.40*vein)*vec3(1.); al=pale*(.82+.30*hh)*v2; al=mix(al,dark*(.8+.6*vein),smoothstep(px,-px,lo-.93)); al=mix(al,pale*1.05*v2,smoothstep(px,-px,lo-.80)); al=mix(al,rosso*(.7+.8*vein),smoothstep(px,-px,lo-.56)); al=mix(al,dark*(.8+.6*vein),smoothstep(-px,px,ax-1.05)); }
    { float b1=smoothstep(.10+px,.10-px,abs(bx-1.13))*step(a.y,45.); al=mix(al,dark*(.8+.6*vein),b1); jn=mix(jn,1.,b1); float b2=smoothstep(.32+px,.32-px,db); al=mix(al,pale*vec3(.98,.96,.92)*(.70+.42*vein),b2); jn=mix(jn,1.,b2); float b3=smoothstep(.085+px,.085-px,abs(db-.32)); al=mix(al,dark*(.8+.6*vein),b3); jn=mix(jn,1.,b3); }
    { float R=length(a-vec2(0.,35.)); if(R<4.95){ float w=.40,k=R/w,ring=floor(k),an=atan(a.x,a.y-35.),qd=floor(an/1.5708+.5),da=(an-qd*1.5708)*R; float ln=smoothstep(.055+px,.055-px,abs(fract(k+.5)-.5)*w); float gap=step(abs(da),.42)*step(.5,fract((floor(k+.5)+qd*1.3)*.5+.1)); ln*=1.-gap; ln=max(ln,smoothstep(.055+px,.055-px,abs(da))*step(.4,fract((ring+qd)*.5+.1))*step(1.,ring)); if(R<.95) ln=smoothstep(.05+px,.05-px,abs(length(a-vec2(0.,35.))-.60)); if(R>4.62) ln=1.; al=mix(vec3(.62,.565,.47)*(.85+.25*vein),vec3(.060,.066,.080),ln); jn=1.; } }
    al*=1.-.55*(1.-smoothstep(.004,.010+px*1.2,jn))*smoothstep(.10,.01,px); br=0.; { float hz=a.y>14.?3.:4.,cz=a.y>14.?a.y-(17.+6.*clamp(floor((a.y-14.)/6.),0.,4.)):a.y-10.,hx=ax<6.?6.:2.75,cx=ax<6.?ax:ax-8.75; if(a.y>6.&&a.y<44.&&ax<11.5&&(ax<6.||a.y>14.)){ float dl=min(abs(abs(cx)*hz-abs(cz)*hx)/length(vec2(hx,hz)),hz-abs(cz)),bo=length(vec2(cx,cz)); dl=mix(dl,1.,step(bo,.34)); dl=min(dl,abs(bo-.34)); if(bo<.24) dl=max(0.,abs(fract(atan(cz,a.x)/1.5708)-.5)*bo*1.3); float off=step(length(a-vec2(0.,35.)),5.02)+step(db,.42); if(off<.5){ float w=.030; br=smoothstep(w+px*.8,w-px*.8,dl)*min(1.,.075/(px+.02)); al=mix(al,dark*(.8+.5*vein),smoothstep(.085+px,.085-px,dl)*.92); jn=mix(jn,1.,step(dl,.085)); al=mix(al,vec3(.55,.36,.13),br); } } }
}
void main(){
  vec2 m=vUv*uSize; float dist=length(uCam-vP), px=dist*uPx; vec3 D3=normalize(vP-uCam);
  float drawn=smoothstep(0.,.10,uDraw*1.35-(vUv.x*.55+(1.-vUv.y)*.45)-.10*h21(floor(m*.35)));
  float ink=pow(1.-texture2D(uInk,vUv,SHARP).r,.72); vec4 nt=texture2D(uNotes,vUv,SHARP);
  float fib=fbm(vec3(m*vec2(3.1,.8),1.))*.5+fbm(vec3(m*vec2(.9,3.7),4.))*.5, tooth=vn(vec3(m*11.,2.));
  vec3 pap=PAPER*(.955+.07*fib+.03*(tooth-.5)*smoothstep(.3,.02,px));
  vec3 c=pap; float keep=1.;
  bool floor_=uSheet<.5; bool in_=floor_&&uFront.y>60.&&uRise>1.&&inside(vP+vec3(0.,.3,0.));
#ifndef FOLD
  // the sheet's outline is a deckle
  float ed=min(min(m.x,uSize.x-m.x),min(m.y,uSize.y-m.y)); if(ed<.10*fbm(vec3(m*3.,1.))+.02&&uWash<.02) discard;
#endif
  if(!in_){
#ifdef FOLD
    { bool top=vEdge>-.02, back_=vEdge<-.18; vec3 N=vN; if(dot(N,uCam-vP)<0.) N=-N; vec2 q=vL.xy; float left=1.,ghost=1.;
      drawn=1.; float ed=min(min(m.x,uSize.x-m.x),min(m.y,uSize.y-m.y));
      float gone=uFT-leaves(uSheet,q); left=mix(1.,.16,smoothstep(0.,.22,gone)); left=mix(left,.62,uInkBack);
      if(back_) left*=.10;
      // grain under a low light, the scored folds, and a worn edge
      float e0=vn(vec3(m*2.2,3.)),e1=vn(vec3(m*2.2+vec2(.35,.2),3.)); pap*=1.+(e1-e0)*(uDusk>.001?.17:.09)*smoothstep(.5,.1,px);
      float cr=1.; if(uSheet>.5) cr=smoothstep(0.,.55,m.y); else cr=smoothstep(0.,.55,min(uSize.y-m.y,uSize.x-m.x)); pap*=.86+.14*cr;
      pap*=1.-.10*exp(-ed*1.2)*fbm(vec3(m*.35,6.));
      vec3 hue=uSheet<.5?vec3(.03,.13,.85):uSheet<1.5?vec3(.80,.03,.06):vec3(.80,.36,.02); float dk=uDusk>.001?duskAt(vP):0.;
      c=pap; c=mix(c,mix(INK,hue,smoothstep(-.12,.16,gone)*(1.-uInkBack)),ink*mix(1.,left,max(dk,uInkBack))*.94); c=mix(c,nt.rgb,nt.a*(back_?.08:1.));
      float gl=0.; vec3 rc=vec3(0.);
      if(uSheet>.5&&uSheet<1.5){ vec2 r=(q-vec2(0.,20.6))/4.2; float rr=length(r); vec3 t=roseAt(r*min(1.,.985/max(rr,.001)),clamp(log2(px*122.),0.,6.)); gl=smoothstep(1.005,.985,rr)*uRoseK*(back_?.55:1.)*(1.-.86*uRoseOff); rc=pow(t,vec3(1.1))*(1.35+.95*duskAt(vP))+t*.12; 
        c+=roseAt(r/max(rr,.001)*.80,6.)*exp(-max(rr-1.,0.)*1.5)*.34*uRoseK*(1.-uRoseOff)*step(1.,rr); }
      vec3 lt=foldLight(vP,N); vec3 lit=c*lt; if(!top&&!back_) lit=PAPER*(1.04*lt+.13*dk);
      // the scored fold catches what light there is
      if(uSheet>.5) lit+=PAPER*lt*exp(-m.y*2.2)*.95;
      // the ink burns before it leaves, and its light stays in the paper around it, wider and softer as the model rises
      if(uDusk>.001&&!back_){ float gg=flown(uSheet,uFT-gone),on_=smoothstep(-.10,.30,gone)*dk; vec3 tint=uSheet<.5?vec3(.07,.27,1.05):uSheet<1.5?vec3(1.05,.07,.12):vec3(1.,.50,.06);
        float d1=1.-textureLod(uInk,vUv,3.6+3.*gg).r,d2=1.-textureLod(uInk,vUv,5.6+1.6*gg).r; lit+=pap*tint*(d1*.75*(1.-gg)*(1.-gg)+d2*.95*(1.-.80*gg))*on_*(1.-smoothstep(-.9,-.2,uFT-(uSheet<.5?3.35:uSheet<1.5?4.:3.75))); }
      c=mix(lit,rc,gl); c=max(c,0.); }
#else
    c=mix(c,INK,ink*drawn*.92); c=mix(c,nt.rgb,nt.a*drawn);
    // light on the paper: the fold catches it
    float lam=.90+.10*dot(vN,normalize(vec3(-.35,.8,.5)));  c*=mix(1.,lam*1.02,uLit);
    if(floor_&&uRise>.5){ float sh=shadowAt(vP,vec3(0.,1.,0.)); c*=mix(vec3(.60,.62,.72),vec3(1.05,1.02,.97),sh); }
#endif
    // each front leaves its red outline on the other two sheets
    if(uBox>.001&&!outBox(vP+vN*.2)){ vec3 d=abs(vP-uFront); float l=1e3; if(uSheet<.5) l=min(d.x,d.z); else if(uSheet<1.5) l=min(d.x,d.y); else l=min(d.y,d.z); c=mix(c,RED,(1.-smoothstep(px*.9,px*2.4,l))*uBox); c=mix(c,c*vec3(1.,.955,.94),uBox*.8); }
    // the paper turns into the place: a wash runs down the walls, the ground pales out to the horizon
    float wet=0.; if(uWash>0.) wet=fbm(vec3(m*.09,3.))*.55+fbm(vec3(m*.5,8.))*.12; if(uWash<=0.){} else
    if(!floor_){ float w=smoothstep(0.,.16,uWash*1.75-(1.-vUv.y)*.85-wet); vec3 s=skyCol(D3); float rim=smoothstep(0.,.45,w)*smoothstep(1.,.45,w); if(w>.78+.2*vn(vec3(m*2.6,5.))) discard; c=mix(c,s,w); c*=1.-rim*.16; }
    else { vec3 gd; if(vP.y<-.015){ float q=(vP.x+vP.z)/1.45,j=(.5-abs(fract(q)-.5))*1.45; gd=mix(vec3(.60,.50,.36),vec3(.82,.70,.52),h11(floor(q)+3.))*(.72+.50*fbm(vP*17.))*(1.-.55*(1.-smoothstep(.01,.025+px,j)))*(1.-.45*smoothstep(-.05,-.7,vP.y)); } else gd=square(vP,px,D3,dist); if(vP.x<-29.4) gd*=mix(vec3(1.),vec3(.40,.44,.54),smoothstep(17.,18.4,uT)*step(vP.y,-.012));
      gd=mix(gd,gd*.35,(ink*.30+nt.a*.25)*smoothstep(19.6,17.6,uT)); c=mix(c,gd,smoothstep(0.,.5,uWash*1.6-.3*wet)); if(inside(uCam)) c=c*.58+vec3(1.,.90,.74)*.06; }
  } else {
    // inside, the floor is still the plan: the vault's dotted lines are laid in brass
    vec2 a=vP.xz; float vein=fbm(vec3(a*1.9,2.)+2.*vn(vec3(a*.7,5.))),jn,hh,br; vec3 al; floorAt(a,px,vein,al,jn,hh,br);
    // far away a pixel covers a long strip of floor, so it takes a few more looks along that strip
    { float F=px/max(-D3.y,.03); if(F>${FLOORF}){ vec2 dv=normalize(D3.xz),du=vec2(-dv.y,dv.x)*px; dv*=F; vec3 s=al,q; float b=br,x1,x2,x3; for(int i=0;i<4;i++){ float o=(float(i<2?i-2:i-1))*.22,w=(i==0||i==2?.24:-.24); floorAt(a+dv*o+du*w,px*(F>.05?1.3:.7),vein,q,x1,x2,x3); s+=q; b+=x3; } al=s*.2; br=b*.2; } }
    vec3 N=normalize(vec3((hh-.5)*.010,1.,(fract(hh*7.)-.5)*.010)); c=inLight(vP+vec3(0.,.02,0.),vec3(0.,1.,0.),al,px);
    for(int i=0;i<2;i++){ vec3 k=i==0?vec3(-3.5,31.6,1.05):vec3(3.5,26.2,-1.15); vec2 o=a-k.xy; if(dot(o,o)>4.) continue; o=vec2(o.x*cos(k.z)-o.y*sin(k.z),o.x*sin(k.z)+o.y*cos(k.z)); vec2 f=vec2(abs(o.x)-.82,min(abs(o.y-.10),abs(o.y+.62))); c*=1.-.62*exp(-dot(f,f)*95.)-.20*exp(-dot(f,f)*9.); c*=1.-.30*smoothstep(1.15,.55,abs(o.x))*smoothstep(.75,.15,abs(o.y+.26)); }      // the racks of candles stand on the floor
    
    // polished by feet: sharp where the thing touches the floor, softer the further it stands, every slab a hair out of level
    if(uMirrorOn>.5){ vec2 uv=gl_FragCoord.xy/uRes; float cs=max(-D3.y,0.),fr=mix(.115,1.,pow(1.-cs,4.6)); vec2 tilt=vec2(hh-.5,fract(hh*7.)-.5)*vec2(.0035,.006); vec3 mr=vec3(0.); for(int i=0;i<6;i++){ float o=float(i); mr+=textureLod(uMirror,uv+tilt+vec2(0.,.0022*o*o*.6),.8+o*.55).rgb/(1.+.25*o); } mr/=4.3; float worn=.72+.28*smoothstep(.30,.62,fbm(vec3(a*.55,9.))); c=mix(c,mr*mix(vec3(1.),vec3(1.,.72,.34)*1.6,br),clamp(fr*.78*worn+.10*br,0.,.72)*(1.-.6*(1.-smoothstep(.004,.012+px,jn)))); }
    c=mix(pap,c,smoothstep(0.,2.5,uRise));
  }
  gl_FragColor=vec4(c,1.);
}`;

export const DESK_F = /* glsl */`
precision highp float; varying vec3 vP; uniform float uFold;
${NOISE}${LIGHT}${FRONT}${SKY}${FOLDLIB}
uniform float uT;
${GROUND}
#ifdef FIRST
${TABLE_F}
#endif
void main(){ vec3 d=normalize(vP-uCam); vec3 desk=vec3(.70,.655,.575); 
  float t=d.y<0.?(-.06-uCam.y)/d.y:1e5; vec3 g=uCam+d*t; 
  // how far the place has come at this pixel. Known first, so the table isn't worked out where the square already covers it
  bool place=uT>=16.2; float w=0.,edge_=1.;
  if(place){ float skyIn=d.y>-.2?smoothstep(0.,.22,ss1(16.28,18.45,uT)*1.74-max(.40-d.y,0.)*2.1-.42*fbm(vec3(d.xz/(max(d.y,-.12)+.3)*2.2,8.))):0.;      // the square runs out over the table like a wash, and the sky comes down to meet it, one front above and below the horizon
    if(d.y<0.){ if(uT>19.7) w=1.; else { vec2 off=max(abs(g.xz-vec2(-1.,27.5))-vec2(29.,38.5),0.); float nk=clamp((spread(uT)+1.5)/7.,0.,1.),r=spread(uT)-length(off)-nk*9.*(fbm(vec3(g.xz*.10,3.))-.35)*min(1.,.25+length(off)*.05)-nk*(2.2*(vn(vec3(g.xz*.9,3.))-.5)+.8*(vn(vec3(g.xz*3.1,3.))-.5)); w=smoothstep(0.,.5+.007*t,r)*smoothstep(-1.5,1.5,spread(uT)); edge_=1.-.30*smoothstep(2.6+.02*t,.2,r)*smoothstep(400.,150.,t); w=max(w,skyIn*smoothstep(150.,400.,t)); } } else w=skyIn; }
#ifdef FOLD
  if(w<1.){ float fd=d.y<0.?smoothstep(900.,240.,t):0.; vec3 hz=vec3(.066,.104,.145); float px=t*uPx; float wv=(sin(g.x*7.)*sin(g.z*7.))*.05*smoothstep(.35,.05,px); desk=vec3(.105,.165,.225)*(.93+.14*fbm(vec3(g.xz*.10,1.))+wv+(vn(vec3(g.xz*5.,2.))-.5)*.10*smoothstep(.4,.1,px)); 
    vec2 off=max(abs(g.xz-vec2(-1.,27.5))-vec2(29.,38.5),0.); float rest=1.-.62*exp(-length(off)*.16);      // the sheet sits on the table
    float pool=exp(-dot(g.xz-vec2(-10.,-10.),g.xz-vec2(-10.,-10.))/26000.); 
#ifdef FIRST
    vec3 l=vec3(.7),own=vec3(0.),gn=uCam+d*min(t,360.);      // the light reaches the far end of the room in one go
    // the table of the new first frames: its own colour, lit where it lies and not by how far the lens is
    hz=uFar; fd=d.y<0.?smoothstep(mix(620.,1500.,uDrift),150.,length(g.xz-vec2(20.,0.))):0.;
    if(uDrift>0.&&fd<1.){ vec3 sk=vec3(.80,.775,.715); if(d.y>-.02) sk=mix(sk,skyCol(normalize(vec3(d.x,max(d.y,.02),d.z))),smoothstep(.022,.075,d.y)); hz=mix(hz,mix(vec3(dot(sk,vec3(.33))),sk,.85),smoothstep(.10,1.,uDrift)*.96); }      // the room behind the table opens up to the sky it is about to become
    if(fd>0.){ vec3 N; float shn; top(g.xz,px,px*mix(1.,1./max(-d.y,.05),.62),desk,N,own,shn); vec3 Nl=vec3(N.x,N.y,-N.z); l=foldLight(g,Nl);      // the cuts are lit from the top of the picture, or the eye reads a groove as a ridge
      vec3 H=normalize(vec3(KL.x,KL.y,-KL.z)-d),V=-d; 
      l+=l*shn*(.40*pow(max(dot(Nl,H),0.),26.)+.10*pow(1.-max(V.y,0.),4.))/max(max(desk.r,desk.g),.12)*.30;
    }
    #define REACH 300.
    #define FARDUSK .022
    pool=.62; vec2 f1=max(abs(g.xz-vec2(-1.,-44.))-vec2(29.,33.),0.),f2=max(abs(g.xz-vec2(61.,27.5))-vec2(33.,38.5),0.); rest=mix(rest,1.,.35)*(1.-uFlat*.34*exp(-min(length(f1),length(f2))*.42));
    #define DESKDK -.35
    #define DUSKH duskAt(gn)
#else
    vec3 l=d.y<0.?foldLight(g,vec3(0.,1.,0.)):vec3(.7),own=vec3(0.);
    #define DESKDK 1.5
    #define DUSKH (d.y<0.?duskAt(g):duskAt(uCam+d*REACH))
    #define REACH 900.
    #define FARDUSK .10
#endif
    desk=mix(hz*mix(1.,FARDUSK,DUSKH),desk*l*(.62+.55*pool+DESKDK*(d.y<0.?duskAt(g):0.))*rest+own,fd); }
#else
  if(d.y<0.){ desk*=.96+.07*fbm(vec3(g.xz*.12,1.)); 
    // the sheet's shadow on the desk
    vec2 h=g.xz-vec2(1.6,1.8); float wx=mix(66.,0.,uFold); vec2 q1=max(abs(h-vec2(-1.+wx*.5,27.5))-vec2(29.+wx*.5,38.5),0.),q2=max(abs(h-vec2(-1.,27.5-wx*.5))-vec2(29.,38.5+wx*.5),0.); desk*=1.-.34*exp(-min(length(q1),length(q2))*.5); }
#endif
  if(w<=0.){ gl_FragColor=vec4(desk,1.); return; }      // the place is not there yet, so it isn't worked out either
  vec3 s=(d.y<0.?square(g,t*uPx,d,t):skyCol(d))*edge_;
  if(inside(uCam)) s=s*.58+vec3(1.,.90,.74)*.06;
  gl_FragColor=vec4(mix(desk,s,w),1.); }`;
export const DESK_V = `varying vec3 vP; void main(){ vP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); gl_Position.z=gl_Position.w*.99999; }`;

export const DEPTH_F = `precision highp float; void main(){ gl_FragColor=vec4(gl_FragCoord.z,0.,0.,1.); }`;
export const QUAD_V = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;

const REC = /* glsl */`uniform sampler2D uDepth; uniform mat4 uInv; uniform vec3 uCam;
vec3 worldAt(vec2 uv){ float z=texture2D(uDepth,uv).r; vec4 p=uInv*vec4(uv*2.-1.,z*2.-1.,1.); return p.xyz/p.w; }`;
export const AO_F = /* glsl */`precision highp float; varying vec2 vUv; uniform vec2 uTexel; uniform float uK,uRad; ${NOISE}${REC}
void main(){ float z0=texture2D(uDepth,vUv).r; if(z0>=.99998){ gl_FragColor=vec4(1.); return; } vec3 p=worldAt(vUv);
  vec3 a=worldAt(vUv+vec2(uTexel.x,0.))-p,a2=p-worldAt(vUv-vec2(uTexel.x,0.)),b=worldAt(vUv+vec2(0.,uTexel.y))-p,b2=p-worldAt(vUv-vec2(0.,uTexel.y));
  a=dot(a,a)<dot(a2,a2)?a:a2; b=dot(b,b)<dot(b2,b2)?b:b2; vec3 n=normalize(cross(a,b)); float d=length(p-uCam); 
  float occ=0.,an=h21(gl_FragCoord.xy)*6.2832; 
  for(int k=0;k<2;k++){ float R=k==0?uRad:uRad*3.2; float sr=min(R*uK/d,.22);
    for(int i=0;i<8;i++){ float r=(float(i)+.6)/8.; float t=an+float(i)*2.399+float(k); vec2 o=vec2(cos(t),sin(t)*uTexel.y/uTexel.x)*r*sr; vec3 v=worldAt(vUv+o)-p; float l=length(v); occ+=max(dot(v/max(l,1e-4),n)-.12,0.)*smoothstep(R*1.6,R*.5,l)*(k==0?1.:.85); } }
  gl_FragColor=vec4(clamp(1.-occ/16.*2.5,0.,1.)); }`;
export const RAY_F = /* glsl */`precision highp float; varying vec2 vUv; uniform float uTime,uSteps; ${NOISE}${REC}${LIGHT}
void main(){ vec3 p=worldAt(vUv),d=p-uCam; float L=min(length(d),52.); d=normalize(d); float n=uSteps,ds=L/n,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); vec3 s=vec3(0.);
  for(int i=0;i<44;i++){ if(float(i)>=n) break; vec3 q=uCam+d*(float(i)+j)*ds; if(!inside(q)) continue; float dn=.55+.9*vn(q*.42+vec3(uTime*.06,-uTime*.03,uTime*.05)); { vec3 b=pow(sunIn(q,4.2),vec3(1.5)); b=mix(b,dot(b,vec3(.34,.5,.16))*vec3(1.34,1.06,.70),.68); s+=b*dn*smoothstep(1.2,5.,q.z)*smoothstep(0.,5.,(float(i)+j)*ds)*(.44+.56*smoothstep(0.,7.,q.y)); } }
  gl_FragColor=vec4(s*ds*.050*uGlow,1.); }`;
// the same blur for the contact shade, but a pixel only listens to neighbours that are as far away as it is
export const BLURD_F = /* glsl */`precision highp float; varying vec2 vUv; uniform sampler2D uTex; uniform vec2 uDir; uniform sampler2D uDepth; uniform mat4 uInv; float far_(vec2 u){ return 1./(uInv[2][3]*(texture2D(uDepth,u).r*2.-1.)+uInv[3][3]); } void main(){ float d0=far_(vUv),c=0.,w=0.; for(int i=-4;i<=4;i++){ vec2 u=vUv+uDir*float(i); float d=far_(u),g=exp(-float(i*i)/8.)*exp(-abs(d-d0)/(.02*d0+.06)); c+=texture2D(uTex,u).r*g; w+=g; } gl_FragColor=vec4(c/w); }`;
export const BLUR_F = /* glsl */`precision highp float; varying vec2 vUv; uniform sampler2D uTex; uniform vec2 uDir; void main(){ vec4 c=vec4(0.); float w=0.; for(int i=-4;i<=4;i++){ float g=exp(-float(i*i)/8.); c+=texture2D(uTex,vUv+uDir*float(i))*g; w+=g; } gl_FragColor=c/w; }`;
export const BRIGHT_F = `precision highp float; varying vec2 vUv; uniform sampler2D uTex; void main(){ vec3 c=min(texture2D(uTex,vUv).rgb,vec3(9.)); float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(1.05,2.1,l),1.); }`;
export const FINAL_F = /* glsl */`precision highp float; varying vec2 vUv; uniform sampler2D uTex,uAO,uRays,uBloom,uBloom2; uniform float uAOk,uRayK,uBloomK,uIn,uTime,uExp,uFlash,uOut; ${NOISE}
vec3 film(vec3 x){ vec3 a=x*(x*.22+.03)*1.; return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){ vec3 c=texture2D(uTex,vUv).rgb; float ao=texture2D(uAO,vUv).r; vec3 occ=mix(vec3(1.),pow(vec3(ao),vec3(.92,1.,1.1)),uAOk); float gl=max(c.r,max(c.g,c.b)); c*=mix(occ,vec3(1.),smoothstep(1.2,2.6,gl));
  c+=texture2D(uRays,vUv).rgb*uRayK; c+=(texture2D(uBloom,vUv).rgb*.5+texture2D(uBloom2,vUv).rgb*.8)*uBloomK;
  // outside, the page is paper and must stay the paper's own white. inside, a film curve holds the windows
  vec3 o=1.-exp(-c*1.0); vec3 paperTone=mix(c,min(vec3(1.),.72+(1.-exp(-(c-.72)*2.2))*.28),step(.72,c)); vec3 inn=film(c*uExp); inn=mix(inn,inn*inn*(3.-2.*inn),.62); { float l=dot(inn,vec3(.3,.6,.1)); inn=max(mix(vec3(l),inn,1.16),0.); } { vec3 p=max(paperTone,0.); float l=dot(p,vec3(.3,.6,.1)); vec3 d=p*pow(max(l,1e-4)/.46,.24)*mix(vec3(.95,.985,1.07),vec3(1.03,1.,.955),smoothstep(.04,.50,l)); d=mix(vec3(dot(d,vec3(.3,.6,.1))),d,1.10); paperTone=mix(paperTone,min(d,1.),uOut); }      // once it's a real place the sun gets a real sun's contrast
  o=mix(paperTone,inn,uIn);
  o=mix(o,vec3(1.,.985,.94),uFlash); vec2 q=vUv-.5; o*=1.-dot(q,q)*mix(.10,.55,uIn); o=mix(o*12.92,1.055*pow(max(o,1e-5),vec3(1./2.4))-.055,step(.0031308,o)); o+=(h21(gl_FragCoord.xy+fract(uTime)*91.)-.5)*.012; gl_FragColor=vec4(o,1.); }`;
