// A solid door projects a hexagon onto the level stone. Its three
// pairs of edges are parallel to the leaf, its thickness and the sun.
export const sill=`
 #ifdef BED
 float doorCast(vec2 p,float side,float sn,float cs){
  vec2 n=vec2(cs,-side*sn),u=vec2(-sn,-side*cs);
  vec2 delta=p-vec2(.491,1.862*side)-.069*n-.93286*u;
  vec2 mid=-sun.xz/sun.y*(.023+.965*2.21);
  vec2 span=-sun.xz/sun.y*(.965*2.2095);
  vec2 rayN=normalize(vec2(-sun.z,sun.x));
  vec2 r=vec2(.125,.914);
  vec2 a=abs(vec2(dot(n,delta),dot(u,delta)))-r;
  float low=length(max(vec2(0.),a));
  vec2 from=delta-mid;
  vec2 q=abs(vec2(dot(n,from),dot(u,from)))-r-abs(vec2(dot(n,span),dot(u,span)));
  float v=abs(dot(rayN,from))-dot(r,abs(vec2(dot(rayN,n),dot(rayN,u))));
  float inside=1.-smoothstep(-.031,.036,max(v,max(q.x,q.y)));
  return .392*inside+.27*exp(-low*5.7);
 }
 #endif
`
export const flagstones=`
 #ifdef BED
 vec2 sillWidth=fwidth(P.xz);
 if(kind==0.&&abs(P.y)<.0005&&N.y>.92&&P.x>=-2.076&&P.x<1.517&&abs(P.z)<14.861){
  vec2 stone=vec2((P.x+2.075)/.67875,P.z/1.047+.5);
  vec2 fw=max(sillWidth/vec2(.67875,1.047),vec2(.0005));
  stone.y+=.5*mod(floor(stone.x),2.);
  float stoneHue=hash(floor(stone))-.5;
  vec2 gap=.5-abs(fract(stone)-.5);
  vec2 joint=(1.-smoothstep(vec2(.001),vec2(.013,.009)+fw*.58,gap))*vec2(.021,.018)/(fw+vec2(.014,.013));
  vec2 bevel=1.-smoothstep(vec2(.003),vec2(.026,.021)+fw*.49,gap);
  float wear=gauss(P.z/1.18);
  lum+=.122*stoneHue+.102*max(bevel.x,bevel.y)-(.386-.064*wear)*max(joint.x,joint.y);
  float jamb=abs(P.z);
  float seat=gauss((jamb-2.05)/.291)*smoothstep(-1.16,.29,P.x);
  float shelter=smoothstep(-2.13,.684,P.x);
  float strip=smoothstep(.27,.31,P.x);
  float edge=abs(P.x-.335);
  c=mix(c,c*vec3(.679,.698,.773),strip);
  c*=1.-.347*shelter-.237*seat-.171*gauss(edge/.021);
  float angle=1.48*smoothstep(20.15,21.93,t)*(1.-smoothstep(23.6,27.6,t));
  float sn=sin(angle),cs=cos(angle);
  float shade=max(doorCast(P.xz,1.,sn,cs),doorCast(P.xz,-1.,sn,cs));
  c*=1.-shade*vec3(1.,.958,.857)*smoothstep(18.,19.6,t);
 }
 #endif`
