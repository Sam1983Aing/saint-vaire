import {stacks} from './stacks.js'
import {compass} from './parvis.js'
import {joinery} from './joinery.js'
import {ridgetile,dormers} from './attics.js'
import {swifts} from './swifts.js'
import {daybreak} from './daybreak.js'
import {tailorShop} from './canvaswork.js'
import {citizens} from "./citizens.js"
import {linden,carried} from './orchard.js'
import {attic} from './tenements.js'
import {quarter} from './streets.js'
import {cadastralPlan,makePavement} from './cadastre.js'
import {countryside} from './country.js'
import * as T from 'three'
import {seed,cos,sin,PI,TAU,rad,u,V,camera,mesh,plane,group,shader,mix,ease} from './base.js'
import {Shop,STONE,IRON,GOLD,OAK,SLATE,TILE,BRASS,GLASS,PLASTER,LEAF,PEOPLE,ash,pale,warm,umber,shadow,bronze,gilt,blue} from './mason.js'
import {stoneShader,sun,beam,shared} from './light.js'
import {workshop,shelves} from './workshop.js'
import {cloudLight,weather} from './clouds.js'
const skyline=daybreak+workshop+`
 uniform vec3 sun;
`+cloudLight+`
 void main(){
  vec3 D=normalize(world-cameraPosition);
  float y=max(.001,D.y),cloud;
  vec3 first;
  vec3 sky=billows(D,y,cloud,first);
  float timeOfDay=morning(t-.18*y,842.);
  float reveal=smoothstep(11.67,13.38,t-.612*y);
  vec3 east=mix(vec3(.087,.047,.028),first,reveal);
  sky=mix(east,sky,smoothstep(.427,1.,timeOfDay));
  if(t<12.43)sky=mix(sky,cabinet(D),workshopLight());
  gl_FragColor=vec4(sky+speck(),1.);
 }`
const square=compass+`
 uniform sampler2D crowd;
 uniform float parvis;
 void main(){
  vec2 p=world.xz;
  float r=length(p-vec2(21.,0.));
  float d=rectDist(p-vec2(29.,0.),vec2(36.,14.));
  float tip=edgeOfSurvey(p);
  if(r>174.||tip>0.)discard;
  vec2 uv=p.yx*vec2(2.7,4.1);uv.x+=floor(uv.y)*.5;
  vec2 dp=fwidth(uv);
  vec2 f=abs(fract(uv)-.5);
  float joint=smoothstep(.422,.497,max(f.x,f.y))*(1.-smoothstep(.22,.85,dp.x+dp.y));
  float stone=fb(p*.73)*.11+.014*noise(p*31.);
  float setts=hash(floor(uv))*.103-.051;
  vec3 a=vec3(.739,.652,.541)+stone+setts-.119*joint;
  float lane=1.-smoothstep(2.78,3.,abs(p.y));
  a=mix(a,vec3(.79,.703,.627)+stone+setts-.06*joint,lane*.58);
  float edging=gauss((abs(p.y)-3.2)/.13);
  float roundel=length(p-vec2(-22.,0.));
  a+=vec3(.118,.096,.063)*edging;
  float shoe=max(.013,length(fwidth(p)));
  // Keep the derivative footprint inside the computed area, even where
  // the outer tiles span less than a pixel on a small portrait screen.
  if(roundel<6.25+2.*shoe)a=roundelStone(a,p+vec2(22.,0.),roundel,shoe,stone);
  float moss=smoothstep(16.,106.,r);
  a=mix(a,vec3(.352,.392,.201)+stone*1.81,smoothstep(.46,.78,fb(p*.18))*moss);
  float depth=distance(world,cameraPosition);
  float shadow=direct(world,vec3(0.,1.,0.));
  if(parvis>.5&&t>13.56&&p.x<0.&&p.x> -50.&&abs(p.y)<17.5){
   vec2 tc=(p+vec2(50.,17.5))/vec2(50.,35.);
   float silhouettes=texture2D(crowd,tc).r;
   shadow*=1.-.893*silhouettes*smoothstep(13.9,15.,t);
  }
  a*=mix(vec3(.53,.57,.671),vec3(1.03,.96,.88),shadow);
  a*=.74+.26*smoothstep(.0,4.,d);
  a=mix(a,vec3(.816,.811,.703),smoothstep(46.,282.,depth)*.97);
  if(t<15.77)a=printSheet(p,tip,a);
  gl_FragColor=vec4(a+speck(),1.);
 }`
const S=[-1,1],roofs=[0x924733,0x833c2b,0x78402b,0x63514b,0x994b2c,0xa65541,0x43525e],walls=[0xc28e6c,0xe2c39e,0xfde4bc,0xba7044,0xdfa968,0xa2a598,0xf2d8ba]
function house(s,x,z,yaw,w,h,full,depth){
 const r=s.rand,pick=a=>a[Math.floor(r()*a.length)]
 const rh=2+r()*2.17,c=pick(walls),roof=pick(roofs),oak=0x55362c
 s.plot(x,z,yaw,w,depth,h)
 s.at(x,-.56,z,yaw,()=>{
  s.box(0,h/2,0,w,h,depth,c,full?16:15)
  const len=Math.hypot(depth/2,rh)
  for(const a of S){
   const mid=.5+.158/len
   s.box(0,h+rh*(1-mid),depth*.5*a*mid,w+.5,.31,len+.414,roof,TILE,1,0,a*Math.atan2(rh,depth*.5))
   s.box(0,h-.28,depth*.5*a,w+.59,.39,.46,oak,OAK)
  }
  ridgetile(s,x,z,w,depth,h,rh,full,roof)
  stacks(s,x,z,w,depth,h,rh,full)
  s.place(attic,0,h-.002,0,w,rh+.01,depth,c,17)
  if(!full)return
  const stories=Math.max(2,Math.round(h/3.3)),dh=h/stories,cols=Math.max(2,Math.floor(w/2.26))
  const frame=r()>.41
  for(let j=0;j<stories;j++){
   let y=j*dh,z=depth/2
   if(frame||!j)s.box(0,y+.12,z,w,.24,.25,oak,OAK)
   for(let k=0;k<cols;k++){
    const u=w*((k+.5)/cols-.5),door=!j&&k===(cols>>1)
    const v=door?1.19:dh*.56
    s.box(u,y+v,z+.02,1.27,door?2.35:1.51,.12,oak,OAK)
    s.box(u,y+v,z+.093,.97,door?2.26:1.25,.045,door?bronze:0x21313a,door?OAK:GLASS)
    if(!door){
     s.box(u,y+v-.83,z+.173,1.42,.158,.368,warm)
     s.box(u,y+v,z+.146,.068,1.31,.058,ash)
     s.box(u,y+v+.238,z+.146,1.05,.072,.058,ash)
    }
    if(frame){
     s.box(u-w/cols*.5,y+dh/2,z+.07,.15,dh,.17,oak,OAK)
     if(j>0){
      // Brace the sill from the post. Never cross the window opening.
      const a=w/cols*.5-.391,b=v-.839-.213
      s.box(u-w/cols*.5+a*.5,y+.213+b*.5,z+.095,.122,Math.hypot(a,b)+.072,.124,oak,OAK,1,-Math.atan2(a,b))
     }
    }
   }
  }
  if(r()>.4){
   const fabric=pick([0x822f21,0xb78638,0x486e60,0xcc6138])
   tailorShop(s,x,z,w,depth,fabric)
  }
  dormers(s,x,z,w,depth,h,rh,c,roof)
  joinery(s,x,z,w,depth,h,stories,cols,frame)
 })
}
function tree(s,x,z,H,close){
 s.plant(x,z,H)
 const r=s.rand
 const col=[0x536632,0x8c902b,0x597034,0xab7225,0x667629][Math.floor(5*r())]
 s.post(x,-.6,z,H*.036,H*.74,0x513624,OAK,.47,7)
 const n=close?10:5
 for(let j=0;j<n;j++){
  const a=j*2.398,rad=H*.211*(1-j/n),y=H*(.51+j/n*.44)-.6
  const u=x+cos(a)*rad,v=z+sin(a)*rad
  if(close)s.link([x,H*.325-.6,z],[u,y,v],H*.019,0x644630,OAK,6,.3)
  const size=H*(.107+r()*.09)
  s.orb(u,y,v,size,size*1.2,size*.92,col,LEAF,6)
  if(close)for(let k=0;k<9;k++){
   const q=TAU*k/9
   s.orb(u+size*cos(q)*.96,y+(r()-.4)*size*1.56,v+size*sin(q),size*.52,size*.48,size*.49,col,LEAF,5)
  }
 }
}
export function makeTown(){
 const fly=swifts(),land=countryside()
 const s=new Shop(549),map=cadastralPlan(s)
 const {plots,orchard}=quarter()
 for(const p of plots)house(s,p.x,p.z,p.yaw,p.w,p.h,p.full,p.d)
 s.rand=seed(64204)
 const crowns=[]
 for(const [i,t] of orchard.entries()){
  if(t.close)crowns.push(linden(s,t,i))
  else tree(s,t.x,t.z,t.h,false)
 }
 const material=stoneShader(3)
 const troupe=citizens(s,material)
 const village=s.finish(material)
 village.add(...crowns)
 const litter=carried(orchard)
 village.add(litter.fall)
 litter.fall.visible=false
 const ground=makePavement(map(),square)
 ground.renderOrder=12
 ground.material.uniforms.crowd=u(troupe.shadows)
 const parvis=ground.material.uniforms.parvis=u(0)
 const sky=mesh(new T.SphereGeometry(1660,64,32),shader(skyline,{shelves,weather,sun:u(sun)},undefined,{depthWrite:false,side:T.BackSide}))
 sky.renderOrder=50
 return {village,lots:ground.material.uniforms.lots.value,prepare:troupe.prepare,update(t,turned){
  fly(t)
  const glimpse=turned&&t>=22.5&&t<27.61
  const outside=t<20.91||camera.aspect>2.4||turned
  land(t>11.41&&outside&&(t<22.8||glimpse),t)
  sky.position.copy(camera.position);sky.visible=t<22.8||glimpse
  ground.visible=t>=11.88&&(t<=23.8||glimpse)
  village.visible=t>12.6&&outside&&(t<22.7||glimpse)
  parvis.value=village.visible?1:0
  // Reset the animated leaves as well as their parent. The fixed sun
  // projection may temporarily show the town while the clock is at zero.
  if(village.visible)litter.update(t)
  else litter.fall.visible=false
  troupe.stage(t,village.visible)
 }}
}
