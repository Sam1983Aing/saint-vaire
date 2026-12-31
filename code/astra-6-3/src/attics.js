import * as T from 'three'
import {seed} from './base.js'
import {attic} from './tenements.js'
import {PLASTER,OAK,TILE,GLASS,ash,warm} from './mason.js'
const dark=0x412d27,oak=0x69452e,S=[-1,1],ridge=23
const roll=(()=>{
 const pos=[],n=[],uv=[],idx=[]
 const profile=[[-.24,-.071],[-.237,.093],[-.184,.213],[-.101,.279],[0,.301],[.101,.279],[.184,.213],[.237,.093],[.24,-.071]]
 const last=profile.length-1
 for(let i=0;i<=last;i++){
  const [z,y]=profile[i],a=Math.atan2(z,y+.008)
  for(const k of S){
   pos.push(.5*k,y,z)
   n.push(0,Math.cos(a),Math.sin(a))
   uv.push(.5+.5*k,i/last)
  }
  const j=2*i
  if(i>0)idx.push(j-2,j,j-1,j-1,j,j+1)
 }
 for(const k of S){
  const j=pos.length/3
  for(let i=0;i<=last;i++){
   const [z,y]=profile[i]
   pos.push(.5*k,y,k*z)
   n.push(k,0,0)
   uv.push(.5+.5*k,y+.48)
   if(i>=2)idx.push(j,j+i-1,j+i)
  }
 }
 const geo=new T.BufferGeometry()
 for(const [key,data,size] of [['position',pos,3],['normal',n,3],['uv',uv,2]])geo.setAttribute(key,new T.Float32BufferAttribute(data,size))
 geo.setIndex(idx)
 return geo
})()

export function ridgetile(s,x,z,w,d,h,rh,full,c){
 const state=s.rand
 state();state()
 const R=s.rand=seed(Math.trunc(876541*x-25135*z))
 if(full||x>-84&&x<64&&Math.abs(z)<44){
  s.place(roll,0,h+rh+.035,0,w+.657,1,1,c,ridge)
  const angle=Math.atan2(rh,d*.5),len=Math.hypot(rh,d*.5)
  for(const side of S)for(const end of S){
   s.box(end*(w*.5+.105),h+rh*.5-.168,side*d*.25,.158,.17,len+.33,dark,OAK,.74,0,side*angle)
  }
  if(full){
   for(const side of S)for(let i=.25;i<w;i+=.592)
    s.box(i-w*.5,h-.161,side*(d*.5+.058),.125,.164,.547,oak,OAK,.78,0,side*angle)
  }
 }else s.box(0,h+rh+.176,0,w+.524,.21,.31,c,PLASTER)
 s.rand=state
}

// The back of a dormer disappears exactly where the slope of the main
// roof catches it. The lead sill extends past the plaster returns.
export function dormers(s,x,z,w,d,h,rh,c,roof){
 const state=s.rand
 for(let k=0;k<12;k++)state()
 const R=s.rand=seed(Math.trunc(233411*x+98417*z))
 const slope=2*rh/d,surface=.155*Math.hypot(1,slope)
 const pair=w>5.69&&R()>.247
 const gabled=R()>.388
 const frame=R()<.54?0xdcb485:0x995d3c
 const width=pair?1.324+.235*R():1.592+.251*R()
 const front=(.352+.036*R())*d
 const base=h+rh-slope*front+surface
 const height=gabled?Math.min(1.356,.467*rh):Math.min(1.479,.481*rh)
 const rise=gabled?Math.min(.575,.147*rh):0
 const reach=(height+rise+.069)/(slope-(gabled?0:.109))
 const top=base+height,cy=base+height*.493,depth=front-reach*.5
 for(const sign of pair?S:[0]){
  const cx=sign*w*.229
  s.box(cx,cy-.063,depth,width,height+.146,reach,c,PLASTER,.86)
  s.box(cx,top-.036,front+.027,width+.086,.117,.168,oak,OAK)
  if(gabled){
   s.at(cx,top,depth,-Math.PI/2,()=>{
    s.place(attic,0,0,0,reach,rise,width,c,PLASTER)
    s.place(roll,0,rise+.018,0,reach+.394,.483,.57,roof,ridge)
   })
   const angle=Math.atan2(rise,width*.5)
   const span=Math.hypot(width*.5,rise)
   for(const side of S){
    s.box(cx+side*width*.25,top+rise*.5,depth,span+.192,.134,reach+.32,roof,TILE,1,-side*angle)
    s.box(cx+side*width*.25,top+rise*.5-.085,front+.077,span+.104,.117,.083,oak,OAK,.72,-side*angle)
   }
   s.box(cx,top+rise*.425,front+.028,.082,rise*.82,.069,oak,OAK)
  }else{
   s.box(cx,top+.0545*reach,depth,width+.224,.171,reach+.313,roof,TILE,1,0,Math.atan(.109))
  }
  const pane=width*.68,glass=height*.737
  s.box(cx,cy,front+.026,pane+.158,glass+.173,.09,dark,OAK)
  s.box(cx,cy,front+.08,pane,glass,.035,0x223849,GLASS)
  s.box(cx,cy,front+.118,.056,glass+.056,.061,frame,OAK)
  s.box(cx,cy+glass*.121,front+.118,pane+.049,.051,.061,frame,OAK)
  for(const side of S)s.box(cx+side*(pane*.5+.038),cy,front+.082,.084,glass+.065,.086,frame,OAK)
  s.box(cx,cy-.434*height,front+.06,pane+.348,.104,.313,warm)
 }
 s.rand=state
}
