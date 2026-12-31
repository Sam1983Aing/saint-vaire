import * as T from 'three'
import {seed} from './base.js'
import {STONE,PLASTER} from './mason.js'

// Section through the rolled lip of a clay pot. Include the return down
// the inside of the bore so the rim still reads against the dark throat.
const vessel=new T.LatheGeometry([
 [.158,0],[.167,.05],[.158,.084],[.152,.102],[.128,.313],
 [.15,.337],[.152,.374],[.141,.388],[.112,.384],[.101,.357],
 [.103,.302],[.121,.113],[.102,.049]
].map(row=>new T.Vector2(...row)),10)
const bricks=22,lead=0x49494b
export function stacks(s,x,z,width,depth,h,rh,full){
 // Keep the dye and timber sequence of all the neighbouring plots.
 const state=s.rand
 for(let j=0;j<4;j++)state()
 const R=s.rand=seed(Math.trunc(341007*x+25761*z))
 const near=full||Math.abs(z)<48&&x> -75&&x<54
 const middle=Math.abs(z)<68&&x> -91&&x<71
 function hearth(sign){
  const pos=sign*width*(.203+R()*.14)
  const a=(full||R()<.57?-1:1)
  const dz=a*depth*(.119+R()*.108)
  const slope=2*rh/depth
  const base=h+rh-slope*Math.abs(dz)+.155*Math.sqrt(1+slope*slope)
  const paired=R()<.47
  const w=paired?.892:.593,d=.533+R()*.164
  const top=Math.max(base+1.423,h+rh+.493+R()*1.104)
  const bottom=base-.55
  const fired=R()<.66
  const colour=fired?[0x9b513b,0xbc7151,0x934933,0x815142][Math.floor(R()*4)]:R()<.47?0xc89e76:0xd2af83
  const lip=fired?0x95543b:0xb08a66
  s.box(pos,(top+bottom)*.5,dz,w,top-bottom,d,colour,fired?bricks:PLASTER)
  if(near){
   s.box(pos,base+.031,dz,w+.223,.087,(d+.28)*Math.sqrt(1+slope*slope),lead,PLASTER,.75,0,a*Math.atan(slope))
   s.box(pos,top-.251,dz,w+.061,.083,d+.061,lip,bricks,.85)
   s.box(pos,top-.123,dz,w+.104,.109,d+.099,lip,bricks)
  }
  s.box(pos,top-.006,dz,w+.178,.115,d+.178,R()>.61?0xc29e83:0x7f5c49,STONE)
  if(!middle)return
  const height=.83+R()*.392
  const clay=R()<.599?0x974931:0xc5734b
  for(const side of paired?[-1,1]:[0]){
   const p=pos+.211*side
   if(near){
    s.place(vessel,p,top+.043,dz,1,height,1,clay,PLASTER)
    s.post(p,top+.064,dz,.102,.167,0x181419,PLASTER,1,10)
   }else{
    s.post(p,top+.046,dz,.136,.381*height,clay,PLASTER,.89,7)
   }
  }
 }
 const side=R()>.486?-1:1
 if(near||R()>.169)hearth(side)
 if(width>7.36&&R()<.097)hearth(-side)
 s.rand=state
}

export const chimneyLight=`
 #ifdef FRONTAGE
 if(kind==22.){
  vec2 brick=uv*vec2(3.49,9.65);
  vec2 rate=fwidth(brick);
  brick.x+=.5*mod(floor(brick.y),2.);
  vec2 d=abs(fract(brick)-.5);
  float joint=smoothstep(.386,.49,max(d.y,d.x*.905));
  float show=1.-smoothstep(.23,1.12,max(rate.x,rate.y));
  c=mix(c,vec3(.732,.587,.431),.44*joint*show);
  lum+=.271*show*(hash(floor(brick))-.5);
  lum-=.061*(1.-show);
 }
 #endif`

