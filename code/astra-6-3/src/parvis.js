// Repeat the twelvefold mark in the middle of the survey, on a compass
// of cream limestone, russet and darker stone cut in radial courses.
export const compass=`
 float pencilled(float d,float radius,float px){
  return 1.-smoothstep(max(0.,radius-px*.47),radius+px*.6,abs(d));
 }
 float chord(vec2 p,vec2 a,vec2 b){
  vec2 v=b-a;
  return length(p-a-v*sat(dot(p-a,v)/dot(v,v)));
 }
 vec3 roundelStone(vec3 road,vec2 p,float r,float px,float grain){
  float theta=atan(p.y,p.x+.000001);
  float chip=(noise(p*43.)-.5)*.016;
  float moss=noise(p*1.77+grain*2.);
  float scrape=noise(p*17.);
  r+=chip;
  float turn=theta*1.90985932;
  float phi=abs(fract(turn)-.5)*.523598776;
  float spoke=r*sin(.261799388-phi);
  vec2 q=vec2(cos(phi),sin(phi))*r;
  float outer=pencilled(r-5.69,.432,px);
  float wreath=pencilled(r-4.529,.17,px);
  float nave=pencilled(r-1.351,.21,px);
  float leaf=length(q-vec2(3.26,0.));
  float blossom=length(vec2(r-3.969,spoke));
  float petal=min(chord(q,vec2(1.495,0.),vec2(2.427,.637)),
    chord(q,vec2(2.427,.637),vec2(3.269,.749)));
  float point=chord(q,vec2(2.427,.637),vec2(3.269,0.));
  float stroke=min(min(petal,point),abs(leaf-.749));
  stroke=min(stroke,abs(leaf-.503));
  stroke=min(stroke,min(abs(r-3.877),abs(r-.888)));
  float lotus=1.-smoothstep(.713,.75+px*.48,leaf);
  float division=pencilled(spoke,.048,px)*smoothstep(1.16,1.245,r)*(1.-smoothstep(3.647,3.78,r));
  float dots=pencilled(blossom,.293,px);
  float lines=max(pencilled(stroke,.065,px),division);
  vec3 chalk=vec3(.846,.77,.648);
  vec3 blue=vec3(.364,.38,.379);
  vec3 red=vec3(.557,.33,.241);
  vec3 fieldStone=vec3(.716,.625,.491);
  vec3 a=mix(fieldStone,chalk,smoothstep(4.41,4.75,r));
  a=mix(a,blue,.78*max(nave,wreath));
  a=mix(a,red,.574*outer);
  a=mix(a,red,.747*lotus);
  a=mix(a,blue,.893*lines);
  a=mix(a,blue,.69*dots);
  a=mix(a,chalk,pencilled(blossom,.162,px));
  a=mix(a,red,.856*(1.-smoothstep(.79,.866,r)));
  a=mix(a,chalk,pencilled(r,.403,px));
  float fine=min(min(abs(r-5.28),abs(r-6.1)),min(abs(r-4.679),abs(r-4.368)));
  fine=min(fine,min(abs(r-1.238),abs(r-1.54)));
  a=mix(a,chalk,pencilled(fine,.066,px));
  // Each ring uses an integer number of setts. Hide the joint where
  // two consecutive courses approach the pixel footprint of the lens.
  float row=floor(r*5.2);
  float parts=2.*floor(.6+row*1.72);
  vec2 uv=vec2(theta*parts*.159154943+.5*mod(row,2.),r*5.2);
  vec2 seam=abs(fract(uv)-.5);
  float detail=1.-smoothstep(.075,.249,px);
  float mortar=smoothstep(.424,.502,max(seam.x,seam.y))*(1.-smoothstep(.042,.193,px));
  float block=hash(vec2(mod(floor(uv.x),max(parts,1.)),row));
  float edge=min(abs(stroke-.064),min(abs(fine-.067),abs(leaf-.69)));
  edge=min(edge,min(abs(blossom-.291),abs(blossom-.162)));
  float groove=pencilled(edge,.01,px)*detail;
  float bevel=pencilled(edge-.023,.011,px)*detail;
  float wear=.5+.5*scrape;
  float rough=(.057*(scrape-.5)+.124*(moss-.49))*(.31+.69*detail);
  float mortarLines=max(.13*mortar*smoothstep(.21,.42,r),.157*groove);
  a=mix(a,vec3(.699,.579,.413),.142+.114*moss);
  a+=grain+rough+(.143*(block-.5))*(.2+.8*detail)-mortarLines+.079*bevel*wear;
  return mix(road,a,1.-smoothstep(6.133,6.221,r));
 }
`
