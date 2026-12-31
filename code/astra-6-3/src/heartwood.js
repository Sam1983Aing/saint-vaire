// Measure in metres along the log, retaining a three dimensional cross
// section so a sawn end and the face of the same board share growth rings.
export const longGrain=`
 #ifdef TIMBER
 varying vec4 grain;
 #endif
`
export const saw=`
 #ifdef TIMBER
 grain=vec4(0.);
 if(aux.x==3.){
  vec3 m=vec3(length(b[0]),length(b[1]),length(b[2]));
  vec3 block=position*m;
  grain=m.z>max(m.x,m.y)?vec4(block.xyz,normal.z):
        m.x>m.y?vec4(block.yzx,normal.x):vec4(block.xzy,normal.y);
 }
 #endif
`
export const finishOak=`
 #ifdef TIMBER
 vec3 oiled(vec3 N,vec3 V,vec3 R,vec3 here,vec3 A,vec3 key,float seed,float dye){
  float crosscut=smoothstep(.45,.91,abs(grain.w));
  vec3 p=grain.xyz;
  float bend=seed*126.19;
  vec2 diff=p.xy+vec2(.09+.213*dye,.23+.12*seed);
  vec2 tree=vec2(p.x+.509*p.y,p.z)+vec2(bend*.032,dye*7.);
  float strain=noise(tree*vec2(9.5,1.32))-.5;
  float streak=noise(tree*vec2(17.,2.37))-.5;
  // Deviate around the places where smaller branches emerge.
  vec2 knot=vec2(p.x-.162*(dye-.5),.48*(p.z-.729*(seed-.5)));
  float lump=exp(-380.*dot(knot,knot))*smoothstep(.248,.77,dye);
  diff.x+=.032*strain+.0062*streak+(.025+.019*seed)*lump;
  diff.y+=.76*lump*knot.x;
  float radial=length(diff);
  float index=radial*164.+3.63*strain+.975*streak+.82*lump;
  float filterWidth=fwidth(index);
  float rings=sin(index*6.283);
  float late=(smoothstep(.32,.99,rings)-.25)*(1.-smoothstep(.16,.49,filterWidth));
  vec2 course=vec2(radial+.017*strain+.0043*streak,p.z);
  // The large pale rays cross a few darker pores. They only resolve
  // at the distance of a hand in front of the eye.
  vec2 ray=vec2(p.x+.13*p.y+.0519*strain,p.z+.0045*streak);
  float rays=smoothstep(.286,.487,texture2D(rnd,(vec2(82.,768.)*ray+vec2(bend,0.))/512.).g-.5);
  float growth=noise(course*vec2(46.,.97))-.5;
  vec3 lengths=texture2D(rnd,course*vec2(153.,4.23)/512.).rgb-.5;
  vec3 veins=texture2D(rnd,course*vec2(948.,17.6)/512.).rgb-.5;
  vec3 edge=texture2D(rnd,course*vec2(503.,41.)/512.).rgb-.5;
  float broken=smoothstep(.22,.49,edge.y+.15*veins.r);
  float line=.897+.236*dye+.203*strain+.244*growth+.151*lengths.r;
  line+=-.092*late+.291*veins.g-.152*broken+.151*edge.r-.153*lump+.099*rays;
  // Fine pores stay visible in raking light even across the heart
  // where the tangent of a circular ring can be almost horizontal.
  vec2 fibres=vec2(p.x+.23*p.y+.011*strain+.0038*streak+.021*lump,p.z);
  float fibre=texture2D(rnd,(fibres*vec2(1607.,83.)+bend)/512.).a-.5;
  line+=.213*fibre*(1.-crosscut);
  line*=1.-.243*crosscut;
  float touch=0.;
  #ifdef FITTING
  vec2 handle=(vec2(abs(here.x),here.y)-vec2(.831,1.718))*vec2(4.9,4.);
  touch=gauss(length(handle));
  #endif
  #ifdef NAVE
  // Within a handspan reveal fine longitudinal vessels in the rail.
  vec3 vessel=texture2D(rnd,(fibres*vec2(5892.,217.)+bend)/512.).rgb-.5;
  float slit=smoothstep(.185,.473,vessel.g+.123*edge.g);
  line+=(.177*vessel.r-.176*slit)*(1.-crosscut);
  float hold=gauss((here.y-1.078)*4.29);
  touch=hold*gauss((abs(here.z)-1.86)*2.88)+.4*gauss((here.y-1.228)*34.);
  #endif
  float sheen=gauss(2.25*(R.y-.18))*(.42+.58*abs(R.x));
  float graze=pow(1.-sat(dot(N,V)),3.);
  vec3 wax=vec3(1.,.928,.849)*(.038*sheen+.069*graze+.071*touch);
  wax*=.99+lengths.g*.35+veins.g*.34-.26*broken-.12*late;
  return A*key*line+wax*(.656+.54*N.y+.37*abs(N.x));
 }
 #endif
`
