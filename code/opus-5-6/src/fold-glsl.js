// Shader pieces for the opening. Only compiled when FOLD is defined, so ?fold=now keeps the exact shaders of the first
// version.
// The paper: two sheets on hinges that roll up from their far edge and end as flat walls. The same function places the
// paper and everything that leaves it, so nothing ever slips off the sheet.
export const BEND = /* glsl */`
uniform vec4 uBendA,uBendB; uniform vec2 uCurl;                                  // x how far up, y how much the far edge leads, z shake, w which corner goes first
float thB(float s,float un,vec4 b){ float x=b.x+b.w*(un-.5)*4.*b.x*(1.-b.x); float e=clamp(x*(1.+b.y)-(1.-s)*b.y,0.,1.); e=e*e*(3.-2.*e); return 1.5707963*e+b.z*s*s+(b.w>0.?uCurl.x:uCurl.y)*.95*s*s*s*s*s*smoothstep(.30,1.05,un); }
void rollB(float v,float un,vec4 b,out vec2 P,out vec2 T){ P=vec2(0.); float h=v/14.; for(int i=0;i<14;i++){ float t=thB((float(i)+.5)*h/66.,un,b); P+=vec2(cos(t),sin(t))*h; } float t=thB(v/66.,un,b); T=vec2(cos(t),sin(t)); }
// sheet i (0 plan, 1 front, 2 section), a point u across and v up from the hinge, lifted w off the paper
vec3 onSheet(float i,float u,float v,float w,out vec3 N){
  if(i<.5){ float d=max(0.,(v-u)-74.)/22.; N=normalize(vec3(.31*d*uCurl.x,1.,-.31*d*uCurl.x)); return vec3(u,3.4*d*d*uCurl.x,v)+N*w; }
  vec2 P,T; if(i<1.5){ rollB(v,(u+30.)/58.,uBendA,P,T); N=vec3(0.,T.x,T.y); return vec3(u,P.y,-11.-P.x)+N*w; }
  rollB(v,(u+11.)/77.,uBendB,P,T); N=vec3(-T.y,T.x,0.); return vec3(28.+P.x,P.y,u)+N*w; }
`;
// when each spot of each drawing lets go of the paper, and how far along its flight is. The plan's church arrives first,
// the front's drops onto it, the section's waits by its wall, then slams in last.
export const FLIGHT = /* glsl */`
uniform float uFT;
float leaves(float i,vec2 q){ if(i<.5) return .55+.80*length(q-vec2(0.,-11.))/75.; if(i<1.5) return .03+.80*length(q-vec2(0.,20.6))/50.; return .75+.80*length(q-vec2(-11.,0.))/85.; }
float flown(float i,float s){ float TL=i<.5?3.35:i<1.5?4.:4.7; float x=clamp((uFT-s)/(TL-s),0.,1.); if(i<.5) return mix(x*x*(3.-2.*x),x*x*x,.4); float k=i<1.5?.13:.16; return k*smoothstep(0.,.5,x)+(1.-k)*pow(x,i<1.5?5.:7.); }
`;
// the light goes out toward the round window and comes back from it: one circle, closing and then opening
export const IRIS = /* glsl */`
uniform vec4 uIris; uniform vec3 uEye; uniform float uDusk;  // radius, softness, how bright its edge is
float night(vec3 p){ return smoothstep(uIris.x,uIris.x+uIris.y,length(p-uEye)); }
`;
export const FOLDLIB = /* glsl */`
#ifdef FOLD
uniform sampler2D uFSh; uniform mat4 uFShM; uniform float uLamp,uRoseK,uRoseOff,uInkBack; uniform vec3 uRoseC; uniform vec3 uGlowP[3]; uniform vec3 uGlowC[3];
${IRIS}
const vec3 KL=vec3(-.4584,.6576,.5979);
float duskAt(vec3 p){ return uDusk*night(p); }
float reveal(vec3 p){ float d=length(p-vec3(0.,20.6,49.)); return uIris.w-d+(.34*sin(p.y*.62+p.x*.21+p.z*.13)+.20*sin(p.z*.83-p.y*.41+p.x*.57+2.))*smoothstep(3.,14.,d); }      // the paper building is there once the light has reached it. Two slow waves keep the edge from being a compass line
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
float foldSh(vec3 p,vec3 n){ vec3 s=(uFShM*vec4(p+n*.3,1.)).xyz*.5+.5; if(s.x<.002||s.x>.998||s.y<.002||s.y>.998||s.z>1.) return 1.;
  float a=ign(gl_FragCoord.xy)*6.2832,b=0.,c=0.;
  for(int i=0;i<8;i++){ float f=float(i)+.5,r=sqrt(f/8.)*.016,t=a+f*2.39996; float d=texture2D(uFSh,s.xy+vec2(cos(t),sin(t))*r).r; if(d<s.z-.0012){ b+=d; c+=1.; } }
  if(c<.5) return 1.; float pen=clamp((s.z-b/c)*.17,.0005,.016),o=0.;
  for(int i=0;i<18;i++){ float f=float(i)+.5,r=sqrt(f/18.)*pen,t=a+f*2.39996; o+=step(s.z-.0012,texture2D(uFSh,s.xy+vec2(cos(t),sin(t))*r).r); } return o/18.; }
vec3 roseAt(vec2 q,float lod){ vec2 px=vec2(1024.,1024.)+(vec2(q.x,-q.y)*.5+.5)*1024.; return textureLod(uAtlas,vec2(px.x,2048.-px.y)/2048.,lod).rgb; }
#ifdef FIRST
uniform vec3 uAmbC,uSunC; uniform vec2 uPane; uniform float uSweep;
#define AMBC uAmbC
#define SUNC uSunC
#define PANE uPane.x,uPane.y
#define ARCH(y) smoothstep(90.,83.,y)
#define SWEEP vec2(-74.,26.)*uSweep
#else
#define AMBC vec3(.52,.565,.675)
#define SUNC vec3(.80,.68,.44)
#define PANE .56,1.10
#define ARCH(y) 1.
#define SWEEP 0.
#endif
// the room's own window, thrown long across the desk: two tall lights with pointed heads
float panes(vec3 p){ vec2 q=p.xz-KL.xz*(p.y/KL.y)-vec2(12.,2.)-SWEEP; q=vec2(q.x*.90+q.y*.44,q.y*.90-q.x*.44); float r=0.; for(int i=0;i<2;i++){ vec2 a=vec2(abs(q.x-(float(i)*2.-1.)*37.),-q.y); float w=30.*sqrt(clamp(1.-max(a.y-38.,0.)/52.,0.,1.)); float bar=smoothstep(.6,4.2,abs(mod(a.y+15.,42.)-21.)); r=max(r,smoothstep(5.,-5.,a.x-w)*smoothstep(-108.,-96.,a.y)*bar*ARCH(a.y)); } return mix(PANE,r); }
// light in the room: a window up on the left by day. In the dark, the rose and the three glowing models
vec3 foldLight(vec3 p,vec3 N){ float dk=duskAt(p); vec3 c=vec3(0.);
  if(dk<.999){ float nl=max(dot(N,KL),0.); float sh=nl>.001?foldSh(p,N):0.; c=(AMBC*(.88+.12*N.y)+SUNC*nl*sh*panes(p))*(1.-dk);
  }
  if(dk>.001){ vec3 L=uRoseC-p; float d2=dot(L,L); vec3 k=vec3(.058,.047,.040)*(.66+.34*N.y)+vec3(.46,.27,.24)*uRoseK*(.35+.65*max(dot(N,normalize(L)),0.))/(1.+d2/90.);
    for(int i=0;i<3;i++){ L=uGlowP[i]-p; d2=dot(L,L); k+=uGlowC[i]*(.20+.80*max(dot(N,normalize(L)),0.))/(1.+d2/170.); } c+=k*dk; }
  float e=(length(p-uEye)-uIris.x-uIris.y*.5)/(uIris.y*.42); return c+vec3(.62,.43,.23)*uIris.z*exp(-e*e); }
#endif
`;
