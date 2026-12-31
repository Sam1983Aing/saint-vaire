// Only the light source is subject to the depth test. Diffraction
// within the lens is free to cross the silhouette of a step.
export const aperture=`
 float transmission(vec2 p,float distance){
  float z=linearZ(p);
  return smoothstep(distance-.49,distance-.12,z);
 }
 vec3 diffraction(vec3 lamp,float age){
  float rise=smoothstep(-.075,.019,age);
  float energy=rise*(1.-smoothstep(.026,.304,age));
  if(energy<=0.)return vec3(0.);
  vec3 eye=(lamp-origin)*orientation;
  float d=-eye.z;
  if(d<=0.)return vec3(0.);
  vec2 anchor=.5+.5*eye.xy/(d*slope);
  vec2 p=(v-anchor)*(2.*d*slope);
  float r=length(p);
  if(r>42.)return vec3(0.);
  vec2 delta=vec2(.089,0.)/(d*slope);
  float visibility=.34*transmission(anchor,d);
  visibility+=.165*(transmission(anchor+delta,d)+transmission(anchor-delta,d));
  visibility+=.165*(transmission(anchor+delta.yx,d)+transmission(anchor-delta.yx,d));
  if(visibility<.001)return vec3(0.);
  float expansion=.51+.764*smoothstep(-.074,.147,age);
  float size=r/expansion;
  float a=atan(p.y,p.x+.00001);
  float petals=pow(abs(cos(6.*a)),26.);
  float needles=pow(abs(cos(13.*a+.17)),59.);
  float warmth=.39+.47*smoothstep(0.,11.,size);
  vec3 amber=mix(vec3(1.,.924,.753),vec3(1.,.451,.073),warmth);
  float star=gauss(p.y/(.066+abs(p.x)*.013))*gauss(size/21.1);
  float core=1.23*gauss(size/1.812)+.732*gauss(size/4.94);
  float fans=(petals*.381+needles*.181)*gauss(size/12.1);
  float flare=.54*star+fans+.364*gauss(size/9.17)+.061*gauss(size/20.74);
  return (vec3(1.,.873,.582)*core+amber*flare)*visibility*energy;
 }
`
