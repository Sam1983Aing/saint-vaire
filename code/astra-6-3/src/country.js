import {daybreak} from './daybreak.js'
import {tracts} from './tracts.js'
import {groves,farmPoint} from './groves.js'
import * as T from 'three'
import {PI,TAU,cos,sin,mix,ease,mesh,shader,seed,u} from './base.js'
import {sun} from './light.js'

// A shallow pass runs through the foothills behind the spires. Every field,
// copse and lane uses this one elevation in metres above the city pavement.
const levels=new Float32Array(256*256),random=seed(605771)
for(let i=0;i<levels.length;i++)levels[i]=random()
function swell(x,z){
 const i=Math.floor(x),j=Math.floor(z)
 const a=x-i,b=z-j,u=a*a*(3-2*a),v=b*b*(3-2*b)
 const x0=i&255,x1=(i+1)&255,z0=(j&255)*256,z1=((j+1)&255)*256
 return mix(mix(levels[z0+x0],levels[z0+x1],u),mix(levels[z1+x0],levels[z1+x1],u),v)
}
function broad(x,z){
 return .534*swell(x,z)+.266*swell(1.8*x-.78*z+17,.78*x+1.8*z+21)+.137*swell(x*4.06,z*4.06)+.063*swell(8.31*x-17,8.31*z)
}
export function landH(x,z){
 const r=Math.hypot(x-21,z)
 if(r<176)return 0
 const warp=swell(.009*x+3.07,.009*z+4.25)-.5
 const lx=x+warp*63,lz=z+(swell(.011*x-12,.011*z)-.5)*48
 const side=lx*.636+lz*.771
 const brook=side+32*sin(lx*.017)+50*sin(lz*.004)
 const hollow=ease(11,167,Math.abs(brook))
 const rise=ease(176,284,r),foothill=ease(270,611,r),mountain=ease(591,1010,r)
 const shape=broad(.0062*lx+9,.0062*lz+5)
 const ridges=1-Math.abs(2*broad(.0055*lx,.0055*lz)-1)
 const folds=swell(.025*lx,.025*lz)
 const local=2+(shape-.23)*34+folds*2
 const mid=foothill*(shape*25+ridges*11)
 const high=mountain*(17+shape*38+23*ridges*ridges+5*folds)
 const valley=mix(.16+.37*mountain,1,hollow)
 return (local+mid+high)*rise*valley+4*rise
}
const count=576,rings=128
export function rangeMesh(){
 const points=new Float32Array((rings+1)*count*3),idx=[],lots=[]
 for(let k=0;k<=rings;k++){
  const h=k/rings,r=152+422*h+836*h*h*h
  for(let a=0;a<count;a++){
   const angle=TAU*a/count,x=21+r*cos(angle),z=r*sin(angle)
   lots.push(...farmPoint(x,z))
   const i=k*count+a
   points[3*i]=x;points[3*i+1]=landH(x,z)-.592;points[3*i+2]=z
   if(k===rings)continue
   const j=k*count+(a+1)%count
   idx.push(i,j,i+count,i+count,j,j+count)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(points,3))
 g.setAttribute('fieldMark',new T.Float32BufferAttribute(lots,2))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}
// Find the two intersecting ring edges at the queried azimuth. The diagonal
// between them divides the cell into the same two triangles used by the GPU.
export function bedOf(terrain){
 const a=terrain.attributes.position.array
 return (x,z)=>{
  const angle=(Math.atan2(z,x-21)+TAU)%TAU
  const col=Math.floor(angle/TAU*count)
  const r=Math.hypot(x-21,z)*cos(angle-(col+.5)*TAU/count)/cos(PI/count)
  let l=0,h=rings
  while(h-l>1){
   const m=(h+l)>>1
   if(a[3*m*count]-21>r)h=m
   else l=m
  }
  let i=(l*count+col)*3,j=(l*count+(col+1)%count)*3,k=i+3*count
  for(let n=0;n<2;n++){
   const dx=x-a[i],dz=z-a[i+2]
   const U=a[j]-a[i],V=a[j+2]-a[i+2],A=a[k]-a[i],B=a[k+2]-a[i+2]
   const d=U*B-A*V,u=(dx*B-dz*A)/d,v=(dz*U-dx*V)/d
   if(n||u+v<=1)return a[i+1]+u*(a[j+1]-a[i+1])+v*(a[k+1]-a[i+1])
   i=j+3*count
  }
 }
}
export const growth=`
 float unfoldHill(float r){
  return smoothstep(11.82,14.69,t+.41*smoothstep(155.,940.,r));
 }
`
const fieldVertex='uniform float t;'+growth+`
 varying vec3 world,site,hillNormal;
 varying vec2 v;
 attribute vec2 fieldMark;
 void main(){
  v=fieldMark;
  site=position;
  world=position;
  float r=length(position.xz-vec2(21.,0.));
  float u=unfoldHill(r);
  world.y=mix(-4.73,position.y,u);
  hillNormal=normalize(mix(vec3(0.,1.,0.),normal,u));
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }`
import {workshop,shelves} from './workshop.js'
const fieldFragment=growth+daybreak+workshop+`
 varying vec3 site,hillNormal;
 uniform vec3 sun;
 uniform sampler2D groveShadow;
 void main(){
  vec2 p=site.xz;
  float r=length(p-vec2(21.,0.)),depth=distance(cameraPosition,world);
  vec3 N=normalize(hillNormal);
  float daylight=morning(t,r);
  float crack=noise(p*.33);
  float undergrowth=fb(p*.125);
  float variation=fb(p*.024);
  float moisture=fb(p*.0072+vec2(.7,3.19));
  float slope=1.-N.y;
  float rock=smoothstep(.087,.315,slope);
  float rough=smoothstep(.094,.46,slope+variation*.176);
  float cover=smoothstep(.387,.645,moisture*.51+variation*.32+undergrowth*.17+rough*.48);
  vec2 q=v+vec2(undergrowth,crack)*1.12;
  vec2 field=q/vec2(53.,32.);
  field.x+=floor(field.y)*.399;
  vec2 id=floor(field);
  vec2 edge=min(fract(field),1.-fract(field))*vec2(53.,32.);
  float border=min(edge.x,edge.y);
  float hedgerow=1.-smoothstep(.32,1.43+2.84*undergrowth,border);
  float rows=.5+.5*cos(2.3*(hash(id+37.)>.5?q.x:q.y));
  float soil=hash(id)*.65+.35*noise(p*.028);
  vec3 grain=mix(vec3(.348,.456,.258),vec3(.817,.696,.417),soil);
  grain+=.081*rows*(1.-smoothstep(178.,431.,depth));
  vec3 grove=mix(vec3(.136,.223,.157),vec3(.352,.396,.155),undergrowth);
  float forest=max(cover,.76*hedgerow);
  vec3 earth=mix(grain,grove,forest);
  earth=mix(earth,vec3(.557,.481,.387),rock);
  float path=1.-smoothstep(.669,1.88,abs(q.x+.25*q.y+12.*sin(.023*q.y)-83.));
  earth=mix(earth,vec3(.82,.683,.475),path*(1.-rock));
  float detail=.9+.175*crack+.21*(variation-.36);
  float d=max(dot(N,sun),0.);
  vec3 light=vec3(.36,.434,.525)+d*vec3(.681,.566,.34);
  float cloud=smoothstep(.412,.61,fb(p*.004+4.));
  vec3 color=earth*light*detail*(1.-.16*cloud);
  float shade=texture2D(groveShadow,p/1270.+.5).r;
  color*=1.-vec3(.62,.55,.45)*shade*smoothstep(12.77,14.69,t);
  float farHill=smoothstep(428.,920.,depth);
  vec3 stone=vec3(.277,.339,.385)+vec3(.231,.198,.124)*d;
  color=mix(color,stone,farHill*.68);
  color=valley(color,world.y,depth,daylight);
  if(t<12.43)color=mix(color,cabinet(normalize(world-cameraPosition)),workshopLight());
  gl_FragColor=vec4(color+speck(),1.);
 }`
export function countryside(){
 const terrain=rangeMesh()
 const {wood,contact}=groves(growth,landH,bedOf(terrain))
 const landscape=mesh(terrain,shader(fieldFragment,{shelves,sun:u(sun),groveShadow:u(contact)},fieldVertex,{side:T.FrontSide}))
 tracts(landscape,count,rings)
 wood.renderOrder=16;landscape.renderOrder=17
 return (visible,t)=>{landscape.visible=visible;wood.visible=visible&&t>12.43}
}
