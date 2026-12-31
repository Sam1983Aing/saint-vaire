// The paired fittings see sky beyond the tapering arch, golden square,
// pale jambs on both sides, dark oak and cool light from the nave.
export const latten=`
 #if defined(FITTING) || defined(BED)
 vec3 reflectPorch(vec3 N,vec3 V,vec3 place,vec3 p,float type,float seed,float ao){
  vec2 surface=vec2(p.x+.347*p.z,p.y-.89*p.z);
  vec3 bits=texture2D(rnd,(surface*286.+seed*18.)/512.).rgb-.5;
  vec3 beaten=texture2D(rnd,(surface*31.+seed*73.)/512.).rgb-.5;
  float bloom=noise(surface*6.+seed*25.);
  float oxide=smoothstep(.58,.978,bloom+.21*bits.y+.19*beaten.y);
  float black=1.-step(1.5,type);
  float rough=.249+.197*black+.19*oxide+.11*beaten.x+.098*bits.y;
  vec3 R=reflect(-V,normalize(N+(.021*bits+.052*beaten)*(.72+rough)));
  float nl=sat(.51-.52*N.x+.14*N.y);
  float rim=1.-sat(dot(N,V));
  // Reflect a splayed opening with broad side lights and a dimmer floor.
  float a=.34*rough;
  float mouth=smoothstep(.12-a,.498+a,-R.x-.19*abs(R.z));
  float high=smoothstep(-.039-a,.365+a,R.y);
  float flags=smoothstep(.02-a,.67+a,-R.y);
  float side=gauss((abs(R.z)-.72)/(.06+.26*rough))*gauss((R.y-.21)/.54);
  float narrow=gauss((R.y+.32)/(.042+.238*rough))*(.18+.82*mouth);
  float light=gauss((R.y-.425)/(.27+rough))*(.23+.77*mouth);
  float arc=smoothstep(.46-a,.72+a,R.x)*smoothstep(.01-a,.51+a,R.y);
  float heat=pow(sat(dot(R,normalize(vec3(-.816,.628,.471)))),92.-78.*rough);
  vec3 room=vec3(.113,.083,.082)+vec3(.25,.158,.113)*flags;
  room+=vec3(.364,.475,.659)*arc+vec3(.114,.098,.128)*high;
  room+=vec3(.48,.553,.684)*mouth*high;
  room+=vec3(1.,.775,.492)*(.81*side+.78*narrow+1.18*light+1.45*heat);
  room*=.7+.34*nl+.15*smoothstep(.3,1.78,place.y)-.27*oxide;
  vec3 metal=mix(vec3(.89,.72,.36)*vec3(.958,.744,.572),vec3(.56,.57,.58)*vec3(.47,.402,.353),black);
  vec3 f0=mix(metal,vec3(.97),pow(rim,4.)*.66);
  vec3 patina=mix(vec3(.246,.217,.157),vec3(.128,.076,.059),black);
  vec3 film=1.-exp(-room*f0*(1.031+.16*bits.r+.11*beaten.x));
  return mix(film,patina*(.54+.47*nl),oxide*(.41+.23*black))*ao;
 }
 #endif
`
