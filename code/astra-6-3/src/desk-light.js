// Three strips of coloured light on the binding and the table. Compute
// the nearest lit point on each strip and its reflection separately.
export const edgeLight=`
 float fromLine(vec3 p,vec3 N,vec3 R,vec3 source,vec3 axis,float halfWidth,float rough){
  vec3 offset=source-p;
  vec3 nearLamp=offset-axis*clamp(dot(offset,axis),-halfWidth,halfWidth);
  float d=length(nearLamp);
  float incidence=max(0.,dot(N,nearLamp)/d);
  vec3 v=offset-R*(offset.y/max(.119,R.y));
  vec3 dx=v-axis*clamp(dot(v,axis),-halfWidth,halfWidth);
  float cone=rough*(.46+.022*length(offset));
  float glare=gauss(length(dx)/cone)*smoothstep(.019,.24,R.y);
  return (incidence*1.84+glare*1.32)/(1.+dot(nearLamp,nearLamp)*.00176);
 }
 vec3 deskGlow(vec3 p,vec3 N,vec3 R,float gloss){
  if(t<=.74||t>=5.98)return vec3(0.);
  float rise=smoothstep(.74,2.41,t);
  float fade=1.-smoothstep(4.97,5.56,t);
  float f=72.*(1.-smoothstep(2.5,5.,t));
  float z=mix(-14.,6.,smoothstep(2.62,4.13,t));
  float lift=7.*(1.-smoothstep(2.82,4.56,t));
  vec3 side=vec3(1.,0.,0.),front=side.yzx;
  float red=fromLine(p,N,R,vec3(31.,lift+2.23,13.),side,29.,9.);
  float blue=fromLine(p,N,R,vec3(31.,14.1,z),side,30.,17.);
  float sun=fromLine(p,N,R,vec3(f,15.,0.),front,13.,16.);
  vec3 bounce=vec3(.242,.017,.039)*red+vec3(.015,.154,.205)*blue;
  bounce+=vec3(.328,.16,.038)*sun;
  vec3 light=rise*fade*bounce;
  float a=t-5.126;
  float hit=gauss(a/.139)+.43*gauss((a-.201)/.207);
  float core=fromLine(p,N,R,vec3(.53,10.8,0.),front,9.,14.);
  light+=vec3(.385,.215,.081)*core*hit*(1.-smoothstep(5.75,5.98,t));
  return light*gloss;
 }
`
