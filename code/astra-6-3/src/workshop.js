import * as T from 'three'
import {mesh,renderer,shader,u} from './base.js'

// Spend most of the samples on the bookcase behind the spires. The wider
// lenses can see past its ends, so compact both axes rather than clamping.
const constants=`
 const vec2 originOfWall=vec2(-71.,-29.);
 const vec2 roomSize=vec2(764.,376.);
`
const wall=new T.WebGLRenderTarget(1536,768,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
export const shelves=u(wall.texture)
const stage=new T.Scene(),eye=new T.Camera()
const shelvesFS=constants+`
 float pool(vec2 p,float r,float blur){
  return 1.-smoothstep(r-blur,r+blur,length(p));
 }
 void main(){
  vec2 a=v*2.-1.;
  vec2 p=originOfWall+roomSize*a/(1.-abs(a));
  float bounce=gauss((p.x+241.)*.0035);
  vec2 cell=vec2(356.,157.);
  vec2 bay=mod(p+vec2(166.,47.),cell);
  vec2 key=floor((p+vec2(166.,47.))/cell);
  float column=min(bay.x,cell.x-bay.x);
  float rail=min(bay.y,cell.y-bay.y);
  float gap=gauss((bay.y-16.)/13.)+.41*gauss((bay.y-142.)/7.);
  // Each book has its own crown and raised bands. Convolve two spines
  // across each joint instead of interpolating their respective heights.
  float run=bay.x+.071*bay.y*sin(key.x*1.27+key.y);
  float u=run/28.2+.23*sin(run*.053+key.y);
  float startBook=floor(u);
  vec3 leather=vec3(.071,.063,.048);
  vec3 body=leather;
  float sidelight=.71+.29*cos(p.x*.014-p.y*.006);
  for(int j=0;j<2;j++){
   float k=startBook+float(j);
   vec3 book=textureLod(rnd,(vec2(k,key.y+key.x*79.)+.5)/512.,0.).rgb;
   float height=69.+70.*book.g;
   float spine=smoothstep(1.,20.,bay.y)*(1.-smoothstep(height-11.,height+10.,bay.y));
   float roundness=.96-.58*abs(u-k+.13);
   float gilt=gauss((bay.y-height+22.)*.147)+gauss((bay.y-31.)*.14);
   float label=gauss((bay.y-height+39.)*.097);
   vec3 dye=mix(vec3(.106,.211,.193),vec3(.354,.142,.063),book.b);
   dye=mix(dye,vec3(.365,.253,.137),smoothstep(.78,.96,book.r));
   dye*=.78+.47*book.r;
   dye*=1.-.31*label;
   dye+=vec3(.267,.193,.079)*gilt*(.27+.73*book.r);
   body+=spine*(roundness*dye-leather)*(1.-smoothstep(.096,.904,abs(u-k)));
  }
  vec3 wood=vec3(.164,.098,.052)+vec3(.1,.08,.035)*gauss((column-9.)/6.);
  wood+=vec3(.204,.134,.058)*gauss((rail-7.)/6.);
  body*=.41+.59*smoothstep(14.,46.,column);
  body*=1.-.5*gap;
  float reveal=smoothstep(6.,26.,column)*smoothstep(.0,16.,rail);
  vec3 c=mix(wood,body,reveal);
  c*=(.81+.37*bounce)*sidelight;
  // Diffuse daylight through the left panes. The brass latches catch a
  // little of this light over a much smaller outline than the wood.
  vec2 pane=p-vec2(-408.,177.);
  float jamb=rectDist(pane,vec2(89.,174.));
  float bar=gauss(pane.x/10.)+gauss((pane.y+23.)/14.);
  vec3 glass=mix(vec3(.297,.387,.44),vec3(.688,.555,.352),smoothstep(-56.,171.,pane.y));
  c=mix(c,glass*(1.-.54*min(1.,bar)),1.-smoothstep(-15.,16.,jamb));
  c+=vec3(.136,.122,.095)*gauss(max(0.,jamb)/131.);
  vec2 pin=bay-vec2(14.,48.);
  float shine=.157+.57*bounce*hash(key+vec2(5.,.9));
  c+=vec3(.67,.48,.227)*pool(pin,6.,6.)*shine;
  c+=vec3(.145,.093,.054)*pool(pin,16.,19.)*shine;
  c+=vec3(.067,.058,.053)*bounce*smoothstep(0.,180.,p.y);
  c*=.65+.35*smoothstep(-63.,55.,p.y);
  // More code values in the shadows of the shelves.
  gl_FragColor=vec4(sqrt(max(c,vec3(0.))),1.);
 }`
const pass=shader(shelvesFS,{},'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}')
mesh(new T.PlaneGeometry(2,2),pass,stage).frustumCulled=false
export function paintWall(){
 const old=renderer.getRenderTarget()
 renderer.setRenderTarget(wall)
 renderer.render(stage,eye)
 renderer.setRenderTarget(old)
}

// The camera looks past the end of the table as it lowers to model height.
// All materials use the same back wall. The broad penumbrae are in room
// coordinates, so that the soft edge stays put when the lens moves.
export const workshop=constants+`
 uniform sampler2D shelves;
 float workshopLight(){
  return smoothstep(1.75,3.66,t)*(1.-smoothstep(11.67,12.43,t));
 }
 vec3 cabinet(vec3 D){
  vec3 cellar=vec3(.07,.041,.028);
  if(t>=12.43||t<=1.75)return cellar;
  vec2 axis=vec2(.815,-.579),side=vec2(.579,.815);
  vec2 start=cameraPosition.xz-vec2(30.,0.);
  float travel=(460.-dot(start,axis))/max(.14,dot(D.xz,axis));
  vec2 p=vec2(dot(start+travel*D.xz,side),cameraPosition.y+D.y*travel);
  vec2 q=p-originOfWall;
  vec3 paint=texture2D(shelves,.5+.5*q/(roomSize+abs(q))).rgb;
  vec3 light=mix(vec3(.36,.44,.51),vec3(.84,.82,.84),smoothstep(4.9,6.36,t));
  return paint*paint*light;
 }`
