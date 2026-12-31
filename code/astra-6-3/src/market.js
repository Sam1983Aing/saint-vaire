import * as T from 'three'
import {seed} from './base.js'
import {PLASTER,OAK,STONE} from './mason.js'

const S=[-1,1]
const cask=new T.LatheGeometry([
 [.263,0],[.271,.021],[.292,.106],[.313,.264],[.319,.45],[.313,.614],
 [.292,.769],[.273,.847],[.271,.89],[.237,.887],[.237,.861],[.001,.86]
].map(p=>new T.Vector2(...p)),14)
const jar=new T.LatheGeometry([
 [.078,.002],[.085,.017],[.083,.029],[.112,.118],[.117,.208],[.093,.261],
 [.061,.288],[.054,.309],[.072,.32],[.074,.339],[.058,.343],[.05,.335],[.044,.317],[.05,.294],[.041,.212]
].map(p=>new T.Vector2(...p)),12)

const slat=0xb2875a,dark=0x613826,plank=0x99643b
function barrel(s,x,z,k){
 s.place(cask,x,0,z,k,k,k,plank,25)
}
function pottery(s,R){
 const glazes=[0xa55831,0x3e7064,0xd1a562,0x496686,0xc27b52]
 const c=glazes[Math.floor(5*R())]
 for(let a of S)for(let i=0;i<5;i++){
  const k=.697+.422*R()+(a<0?.166:0)
  const u=(i-2)*.305
  s.place(jar,u,.885,a*.166,k,k,k,i===1||i===4?glazes[Math.floor(5*R())]:c,PLASTER)
  s.post(u,.895,a*.166,.047*k,.241*k,0x210e09,PLASTER,1,10)
 }
}
function fruits(s,R){
 const colours=[0xb53724,0xd78924,0x88923a,0x843537,0xc9b43a]
 for(const x of S){
  const u=x*.383,red=colours[Math.floor(colours.length*R())]
  s.box(u,.914,0,.693,.05,.627,dark,OAK)
  for(let a of S){
   s.box(u+a*.339,.985,0,.027,.169,.643,slat,OAK)
   for(let i=0;i<2;i++)s.box(u,.945+i*.083,a*.318,.712,.066,.029,plank,OAK)
  }
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
   const radius=.063+.021*R()
   const X=u+(i-1.5)*.151+(R()-.5)*.031,Z=(j-1.5)*.145+(R()-.5)*.023
   s.orb(X,.938+radius,Z,radius,radius*1.1,radius,red,PLASTER,6,.83)
   if(i<3&&j<3&&R()>.218)s.orb(X+.079,1.127,Z+.075,.072,.077,.072,red,PLASTER,6)
  }
 }
}
function bolts(s,R){
 const colour=[0xb08638,0xd8b591,0x913732,0x356164,0x364477]
 for(const side of S)for(let i=0;i<3;i++){
  const x=side*.375,y=1.006+i*.229
  const shift=.023*(R()-.5),c=colour[Math.floor(R()*5)]
  s.link([x-.302,y,shift],[x+.301,y,shift],.114,c,PLASTER,10)
  s.link([x-.351,y,shift],[x+.347,y,shift],.057,plank,OAK,10)
  for(let a of S)s.link([x+a*.202,y,shift],[x+a*.219,y,shift],.12,0xe5c38d,PLASTER,10)
 }
}
function trestle(s,x,z,dyed,ware,R){
 s.at(x,0,z,.058*(R()-.5),()=>{
  for(const a of S){
   for(const b of S)
    s.box(a*.674,.411,b*.263,.101,.832,.103,dark,OAK)
   s.box(a*.674,.339,0,.083,.094,.622,plank,OAK)
   s.box(0,.747,a*.274,1.392,.146,.089,plank,OAK)
  }
  s.box(0,.34,0,1.385,.085,.07,slat,OAK)
  s.box(0,.842,0,1.602,.077,.773,slat,OAK)
  if(R()>.35){
   s.box(0,.88,0,1.309,.016,.796,dyed,PLASTER)
   s.box(0,.682,.389,1.309,.403,.024,dyed,PLASTER)
   for(let y of [.516,.56])s.box(0,y,.401,1.309,.016,.008,0xe3be83,PLASTER)
  }
  ware(s,R)
 })
}
export function stall(s,x,z,w,d,tint){
 if(x>18||x< -55)return
 const state=s.rand
 const R=s.rand=seed(Math.trunc(x*98251+z*31151))
 const cols=Math.floor(w/2.26),n=Math.max(cols,2),bay=w/n
 const seller=[fruits,bolts,pottery][Math.floor(R()*3)]
 const mid=bay*.5-w*.5
 const f=d*.5+1.161
 trestle(s,mid,f,tint,seller,R)
 if(n>=3&&R()>.237)trestle(s,-mid,f,tint,seller===fruits?pottery:fruits,R)
 else if(n>=3)barrel(s,-mid,f-.287,.883)
 const free=n>=3?mid+bay*.5:mid-.5*bay+.31
 if(n>=3&&bay>2.32)barrel(s,free,f+.09,.917)
 else barrel(s,mid+.343,f-.654,.634)
 s.rand=state
}

export const staves=`
 #ifdef FRONTAGE
 if(kind==25.){
  vec2 r=vec2(v.x*18.,v.y*11.);
  float f=fract(r.x);
  float grain=sin(r.x*39.41+grit);
  float show=1.-smoothstep(.08,.58,max(fwidth(r.x),fwidth(r.y)));
  float gap=1.-smoothstep(.002,.084,min(f,1.-f));
  lum+=show*(.167*(hash(vec2(floor(r.x),detail.y))-.5)+.057*grain-.476*gap);
  float band=abs(abs(v.y-.355)-.206);
  if(band<.026||(abs(v.y-.355)<.019)){
    c=vec3(.193,.179,.146);
    lum+=.206*show*step(.02,band);
  }
 }
 #endif`
