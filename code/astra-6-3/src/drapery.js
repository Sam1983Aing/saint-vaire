export const drapery=`
 vec3 hem(vec3 p,vec2 uv,vec4 a){
  if(a.x==20.){
   float knee=smoothstep(-.031,.244,-p.y);
   p.z+=(uv.y>0.?a.y:a.z)*knee*uv.y;
  }
  return p;
 }
`
