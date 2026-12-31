// Start the light at the horizon. Use one transfer curve on the leaves and
// the fields. Early hills pick up the sky before the valley floor sees sun.
export const daybreak=`
 float morning(float t,float r){
  return smoothstep(11.92,14.62,t+.187*smoothstep(170.,835.,r));
 }
 // The same air between the eye and either a field or a leaf. The valley
 // holds a low mist while the top of the ridge catches the first amber light.
 vec3 valley(vec3 paint,float y,float depth,float k){
  float crown=smoothstep(13.,97.,y);
  float blue=4.*k*(1.-k);
  float mist=1.-smoothstep(5.,55.,y);
  float morning=smoothstep(.041,.924,k);
  float d=max(0.,depth-78.);
  vec3 dim=vec3(.07,.041,.028);
  vec3 shade=mix(dim,paint*vec3(.58,.63,.76)+vec3(.043,.081,.137),blue);
  vec3 hills=mix(shade,paint,morning);
  float fog=1.-exp(-d*(.00149-.00036*crown+.00029*mist));
  vec3 pearl=mix(vec3(.788,.82,.842),vec3(.747,.827,.912),crown);
  vec3 sky=mix(vec3(.478,.498,.556),pearl,morning);
  sky+=blue*vec3(.165,.086,.031)*crown;
  float veil=smoothstep(0.,.428,k);
  vec3 air=mix(dim,sky,veil);
  float fold=mist*smoothstep(163.,440.,d)*(.191+.203*blue);
  vec3 light=mix(hills,air,fog);
  light+=vec3(.085,.045,.006)*blue*crown*(1.-fog);
  return mix(light,air+vec3(.126,.041,-.083)*veil,fold);
 }
`
