// The original carved head is also the basis of the smaller painted faces.
// Place features in skull space so the pigment follows a turned or nodding head.
export const portraits=`
 #ifdef FRONTAGE
 vec3 expression(vec3 P,vec3 skin,float seed,float shade){
  float x=abs(P.x),y=P.y;
  float a=max(.0009,length(fwidth(P.xy))*.61);
  float q=(x-.049)*37.5;
  float mask=smoothstep(.067,.092,P.z);
  float angle=gauss((x-.067)*20.)*gauss((y+.034)*26.);
  vec3 A=skin+angle*vec3(.049,-.044,-.028);
  A*=.8+.2*smoothstep(-.167,-.094,y);
  A-=vec3(.166,.127,.102)*gauss((x-.017)*117.)*gauss((y+.067)*253.);
  float beat=mod(t+.58+seed*4.,3.27+.8*seed);
  float lid=smoothstep(.012,.089,abs(beat-.16));
  float arch=(1.-q*q);
  float eye=(y-.001-q*.002);
  float segment=1.-smoothstep(.023-a,.024+a,abs(x-.049));
  float iris=length(vec2(x-.047+.0019*sin(t*1.37),eye));
  float white=1.-smoothstep(-a,a,abs(eye)-.0076*lid*arch);
  float lined=1.-smoothstep(.0003,.0016+a,abs(eye-.0078*lid*arch));
  vec3 paint=mix(vec3(.933,.848,.746),vec3(.225,.113,.069),1.-smoothstep(.007-a,.009+a,iris));
  paint=mix(paint,vec3(.1,.052,.039),1.-smoothstep(.003-a,.0041+a,iris));
  paint+=vec3(.71,.656,.61)*gauss(length(vec2(x-.048,eye-.0027))/.002);
  A=mix(A,paint,white*segment);
  A=mix(A,vec3(.152,.06,.033),.9*segment*lined);
  float brow=gauss((y-.026+.006*q*q)/(.0044+a))*gauss(.75*q);
  A=mix(A,vec3(.191,.083,.052),brow);
  float line=y+.099-.0021*gauss((x-.013)/.008)-.002*gauss((x-.029)/.009);
  float width=sat(1.-pow(x/.039,2.));
  float mouth=1.-smoothstep(.003-a,.008+a,abs(line)/max(.1,width));
  A=mix(A,skin*vec3(.88,.512,.551),mouth*(1.-smoothstep(.024,.038,x)));
  A*=1.-.33*gauss(line/(.00168+a))*width;
  return mix(skin,A,mask*(1.-smoothstep(.004,.019,a)))*mix(.92,1.,shade);
 }
 #endif
`
