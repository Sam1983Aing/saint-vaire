// Dress the inside with the same beds as the porch, at a finer scale on
// the statuary. The voussoirs change course as the ribs turn overhead.
export const dressedStone=`
 #ifdef NAVE
 float bedWidth=fwidth(P.y);
 if(kind==0.||kind==14.||kind==36.||kind==37.){
  bool carving=kind==14.;
  bool ceiling=kind==36.;
  vec2 face=vec2(P.x-.721*P.z,P.y+.21*P.x+.236*P.z);
  if(abs(N.y)>.792)face=P.xz+.13*P.y;
  if(carving)face=vec2(P.x+P.z*.311,P.y-.157*P.z);
  vec4 limestone=texture2D(cutStone,face*(carving?.945:.458));
  float vein=limestone.g-.531,grain=limestone.r-.505;
  float grit=limestone.b-.44,water=limestone.a-.501;
  float under=sat(-N.y);
  float dust=smoothstep(.741,1.61,P.y)*under;
  float wear=gauss((P.y-1.17)/.72);
  float dip=smoothstep(14.,22.,P.y);
  lum+=.264*grain+.218*vein+.214*grit+.116*water;
  c*=vec3(.974,1.055,1.134)+vec3(.073,-.081,-.172)*vein;
  c=mix(c,c.ggg,.147+.158*dust);
  if(carving){
   float faceLight=sat(-N.z*sign(P.z));
   c*=vec3(1.039,1.086,1.134)+.118*faceLight;
  }else if(ceiling){
   // Courses turn with the springing curves, with shorter stones
   // alternating at half intervals.
   vec2 p=P.xz;
   float stripe=min(abs(fract((P.x-8.)/7.)-.5)*7.,abs(P.z));
   float row=(23.65-P.y+stripe*.328)*2.17;
   float where=abs(fract((P.x-8.)/7.)-.5)>.5*abs(P.z)/6.?p.x:p.y;
   if(P.x>57.01){
    row=(P.y+length(P.xz-vec2(57.,0.))*.654)*1.69;
    where=atan(P.x-57.,P.z)*4.7;
   }
   vec2 a=vec2(where*.871,row);
   vec2 fw=max(fwidth(a),vec2(.001));
   a.x+=.5*mod(floor(a.y),2.);
   vec2 gap=.5-abs(fract(a)-.5);
   vec2 mortar=1.-smoothstep(vec2(0.),vec2(.013,.019)+fw*.524,gap);
   mortar*=vec2(.016,.024)/(fw+vec2(.011,.019));
   float joint=max(mortar.x,mortar.y);
   float variation=hash(floor(a))-.5;
   lum+=.092*variation-.257*joint;
   c*=vec3(1.038,1.063,1.091);
  }else if(kind==0.&&abs(N.y)<.19&&(P.y>5.65||abs(P.z)>5.076||P.x>51.)){
   float f=(P.y-.272)*1.974;
   float fw=max(.001,bedWidth*1.974);
   float w=.5-abs(fract(f)-.5);
   float line=1.-smoothstep(.001,.019+fw*.67,w);
   float edge=gauss((w-.026)/(.016+fw*.32));
   float course=hash(vec2(floor(f),floor(P.x*1.117+P.z+.371)));
   float detailOn=.02/(.017+fw);
   lum+=.051*(course-.5)+detailOn*(.086*edge-.334*line);
   lum-=wear*.054+.088*sat(1.-P.y);
  }
 }
 #endif`

