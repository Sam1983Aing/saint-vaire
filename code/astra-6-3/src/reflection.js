// The folds receive light from discrete parts of the model.
// A broad scatter on the vertical paper leads to a tighter pool on its floor.
export const reflectedLight=`
 float scatter(vec3 sheetPoint,vec3 normal,vec3 from,float range,float duration){
  vec3 d=from-sheetPoint;
  float len=sqrt(dot(d,d)+.02);
  float arrival=strike(from)+.00241*len+.014;
  float a=gauss((t-arrival)/duration);
  float angle=.188+.812*abs(dot(normal,d)/len);
  return a*angle*range*range/(range*range+len*len);
 }
 vec3 spill(vec3 p,vec3 n){
  float base=gauss((t-strike(p)-.018)*13.14);
  float ground=abs(n.y);
  float e=base*(.081+.338*ground);
  e+=.67*scatter(p,n,threshold,15.,.101);
  e+=.312*scatter(p,n,vec3(-.6,18.45,0.),18.,.118);
  for(int i=0;i<2;i++){
   float z=i==0?-10.25:10.25;
   e+=.504*scatter(p,n,vec3(4.24,30.,z),14.,.094);
   e+=.48*scatter(p,n,vec3(4.24,47.34,z),13.,.119);
  }
  // The three roof stations are staggered naturally by their
  // positions in the same wave that turns ink into stone.
  for(int i=0;i<3;i++){
   float x=15.+float(i)*18.;
   e+=.369*scatter(p,n,vec3(x,13.8,-13.44),9.67,.107);
   e+=.323*scatter(p,n,vec3(x,24.27,-6.37),13.44,.119);
  }
  e+=.515*scatter(p,n,vec3(68.7,11.,0.),12.,.143);
  e+=.42*scatter(p,n,vec3(63.,24.12,0.),14.,.123);
  e*=smoothstep(4.719,4.854,t)*(1.-smoothstep(5.893,6.179,t));
  return vec3(.693,.391,.149)*e;
 }
`
