// The stationary choir sees a cold west light, two long banks of
// clerestory windows, a warm floor and the dull brown backs of pews.
export const gilding=`
 #ifdef NAVE
 vec3 leafGold(vec3 N,vec3 V,vec3 P,float kind,float dye,float ao,float salt){
  vec2 coords=vec2(P.z+.631*P.x,P.y-.752*P.x+.053*P.z);
  vec3 dimple=texture2D(rnd,coords*.57+salt).rgb-.5;
  vec3 tool=texture2D(rnd,coords*.063+dye).rgb-.5;
  float stain=smoothstep(.49,.98,noise(coords*4.3+salt*24.)+.19*tool.x+.167*dimple.g);
  float iron=1.-step(1.5,kind),brass=step(10.,kind);
  float rough=.146+.103*stain+.063*brass+.079*iron+.033*dye+.075*dimple.r;
  vec3 normal=normalize(N+(.016*dimple+.036*tool)*(.75+rough));
  vec3 R=reflect(-V,normal);
  float g=1.-sat(dot(V,normal));
  vec3 f0=mix(vec3(1.,.71,.29),vec3(.89,.72,.36),brass);
  f0=mix(f0,vec3(.56,.57,.58),iron);
  vec3 metal=mix(f0,vec3(1.),g*g*g*g*.74);
  float top=smoothstep(-.23,.48,R.y);
  float ground=1.-smoothstep(-.62,-.011,R.y);
  float width=.033+.293*rough;
  // A circular light card with a bright annular leadwork border.
  vec3 centre=normalize(vec3(1.03,18.45,0.)-P);
  float radius=min(.313,4.52/max(1.,P.x-1.03));
  float disc=length(centre-R);
  float roundPane=1.-smoothstep(radius-width,radius+.9*width,disc);
  float halo=gauss((disc-radius)/(.61*width));
  float tall=smoothstep(.005-width,.135+width,abs(R.z));
  float band=gauss((R.y-.656)/(.125+width));
  float detail=abs(fract(atan(R.z,R.x)*2.69)-.5);
  float mullion=1.-smoothstep(.209-width,.424+width,detail);
  float sky=band*tall*(.46+.54*mullion);
  float aisle=gauss((R.y-.183)/(.027+.169*rough))*(.421+.58*abs(R.z));
  float steps=gauss((R.y+.238)/(.032+.173*rough))*(.29+.71*abs(R.x));
  float key=pow(sat(dot(R,normalize(vec3(-.39,.62,.65)))),88.-76.*rough);
  vec3 env=vec3(.196,.158,.155)+vec3(.254,.252,.267)*top;
  env+=vec3(.273,.224,.191)*ground;
  env+=vec3(.807,.958,1.14)*(1.051*roundPane+.716*halo);
  env+=vec3(1.09,1.123,1.377)*sky;
  env+=vec3(1.,.889,.73)*(.76*aisle+.65*steps+1.57*key);
  float bounce=gauss((R.y+.524)/(.085+.29*rough));
  float stripe=gauss((R.y-.366)/(.038+.129*rough));
  float pin=gauss((abs(R.z)-.571)/(.022+.15*rough));
  env+=vec3(.762,.829,.853)*(.522*bounce+.681*stripe+.66*pin);
  float reflection=1.+.141*tool.y+.096*dimple.y-.104*stain;
  vec3 polish=1.-exp(-env*metal*reflection*(1.319-.188*brass-.81*iron));
  float facing=sat(dot(normal,normalize(vec3(-.721,.58,.319))));
  vec3 light=vec3(.105,.071,.045)*(.713+.369*facing);
  vec3 finish=mix(polish+light*(1.-polish),vec3(.291,.189,.084),.144*stain);
  return finish*mix(vec3(1.,1.017,.951),vec3(.611,.649,.724),iron)*ao;
 }
 #endif
`

export const cabochon=`
 #ifdef NAVE
 vec3 glassStone(vec3 N,vec3 V,vec3 R,vec3 tint,vec3 P,float salt){
  float edge=1.-sat(dot(N,V));
  float inset=pow(edge,2.);
  vec3 gleam=normalize(vec3(-.664,.617,.393));
  vec2 q=vec2(P.z+.386*P.x,P.y+.277*P.x);
  vec2 seed=texture2D(rnd,q*1.41+salt).rg;
  float body=.33+.138*noise(45.*q+salt)+.11*seed.y;
  float internal=gauss((N.y+.467)/.27)*gauss((N.z+.18)/.39);
  float fire=gauss((edge-.27-.049*seed.x)/.138)*smoothstep(-.2,.5,-N.y);
  vec3 enamel=tint*(body+.58*internal+.42*fire)*(1.-.76*inset);
  vec2 glint=R.yz-gleam.yz;
  float sharp=gauss(length(glint*vec2(2.8,3.9))/.326)*smoothstep(.19,.52,-R.x);
  float bars=1.-smoothstep(.068,.131,abs(fract(glint.y*15.08)-.5));
  float pane=gauss(length((R-vec3(.27,.806,-.538))*5.6));
  float rim=pow(sat(dot(R,normalize(vec3(.602,-.042,.796)))),68.);
  vec3 reflected=vec3(1.,.92,.814)*(sharp*(1.06-.514*bars)+.369*rim);
  reflected+=vec3(.665,.871,.954)*(.24*pane+.142*inset);
  return enamel+reflected;
 }
 #endif
`
