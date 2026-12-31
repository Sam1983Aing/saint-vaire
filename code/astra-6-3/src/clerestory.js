// The single plane shared by the glass, its coloured silhouette on
// the floor and the shafts of light suspended between the two.
export const glazing=5.64
export const highWindow=`
 const float glassZ=${glazing};
 vec2 highPoint(vec3 p){
  return p.xy+(glassZ-p.z)*(sun.xy/sun.z);
 }
 float openingAt(vec2 p,out vec2 pane){
  float cell=mod(p.x-8.,7.)-3.5;
  float band=1.-smoothstep(2.11,2.36,abs(cell));
  float group=smoothstep(8.,9.,p.x)*(1.-smoothstep(56.,57.,p.x));
  pane=vec2(cell/4.78+.5,(p.y-14.31)/8.56);
  float top=.531+.469*sqrt(max(0.,1.-abs(pane.x-.5)*2.));
  float foot=smoothstep(-.025,.03,pane.y)*(1.-smoothstep(top-.038,top+.012,pane.y));
  return band*foot*group;
 }
`
