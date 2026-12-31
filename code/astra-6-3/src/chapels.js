import * as T from 'three'
import {PI,TAU,sin,cos,sqrt,abs} from './base.js'
import {ogive,STONE,GOLD,ash,pale,warm,umber,gilt} from './mason.js'
import {first,end,bays,bay} from './engraving.js'
const both=[-1,1],wax=0xecd1a7
// The survey's ogive is shared by the arch mouldings and the stone behind them.
// A wall sized in metres, open below its spring line, with a continuous curved soffit.
function opening(width,height,span,leg,rise,depth){
 const path=new T.Shape()
 path.moveTo(-width*.5,0)
 path.lineTo(-width*.5,height)
 path.lineTo(width*.5,height)
 path.lineTo(width*.5,0)
 path.lineTo(span*.5,0)
 for(const [x,y] of ogive(0,0,0,span,leg,rise,18).reverse())path.lineTo(x,y)
 path.lineTo(-span*.5,0)
 path.closePath()
 const g=new T.ExtrudeGeometry(path,{depth,bevelEnabled:false})
 g.translate(0,0,-depth)
 return g
}
function surround(s,profile,z,y,w,leg,rise,scale=1){
 s.place(profile,0,y,z,1,1,1,ash,STONE,.982)
 s.box(0,y-.195,z-.027,w+.63,.37,.29,warm)
 s.box(0,y-.063,z+.09,w+.73,.145,.32,pale)
 for(const [a,b,r,c] of [[.15,.04,.106,warm],[.44,.16,.061,wax]]){
  let width=w+a*scale,t=r*scale
  s.arc(0,y,z+b,width,leg,rise+.46*a*scale,t,c,STONE,11,7)
  for(const k of both){
   const u=k*width*.5
   s.post(u,y,z+b,t,leg,c,STONE,1,8)
   s.post(u,y+leg-.09,z+b,t*1.43,.147,pale,STONE,1.13,8)
   s.post(u,y+.04,z+b,t*1.63,.15,pale,STONE,.81,8)
  }
 }
 const n=w>4?3:2
 for(let k=1;k<n;k++)s.post((k/n-.5)*w,y,z-.094,.069,leg+.15,warm,STONE,1,7)
 for(let k=0;k<n;k++)s.arc(((k+.5)/n-.5)*w,y,z-.088,w/n,leg-.29,w/n*.813,.059,pale,STONE,8)
 const cy=y+leg+rise*.468,d=z-.068
 s.ring(0,cy,d,w*.162,.073,pale,STONE,24)
 const outer=ogive(0,y,z+.04,w+.15*scale,leg,rise+.069*scale,11)
 for(const side of both){
  s.link([side*w*.126,cy+w*.1,d],outer[11+side*3],.052,warm)
  const i=side===1?n-1:0
  const inner=ogive(((i+.5)/n-.5)*w,y,z-.088,w/n,leg-.29,w/n*.813,8)
  s.link([side*w*.133,cy-w*.091,d],inner[8-side*2],.052,warm)
 }
}
// Each of eight webs has its own normals at the diagonal arrises. The subdivisions
// cluster at the spring points, where the curvature changes fastest.
function aisleVault(){
 const xyz=[],ix=[]
 for(const axis of [0,1])for(const x of both)for(const z of both){
  const origin=xyz.length/3,rev=x*z*(axis?-1:1)
  for(let i=0;i<=12;i++){
   const u=i/12,side=1-u*u
   for(let j=0;j<=4;j++){
    const travel=j/4,q=side+travel*(1-side)
    const y=7.09+4.54*u*(1.1-.1*u)+.21*(1-q*q)
    xyz.push(x*3.507*(axis?q:side),y,z*3.19*(axis?side:q))
    if(i*j===0)continue
    const k=origin+i*5+j
    if(rev>0)ix.push(k-6,k-5,k,k-6,k,k-1)
    else ix.push(k-6,k,k-5,k-6,k-1,k)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(ix);g.computeVertexNormals()
 return g
}
function aisles(s){
 const roof=aisleVault()
 const reveal=opening(7.018,9.84,4.47,4.37,3.997,.316)
 const high=opening(7.018,9.66,4.54,4.52,3.96,.2)
 for(const a of both){
  for(let j=0;j<bays;j++){
   let x=first+(j+.5)*bay
   s.at(x,0,a*9.16,a===1?PI:0,()=>{
    s.place(roof,0,0,0,1,1,1,0xc6aa8b,STONE,.95)
    s.post(0,11.46,0,.346,.43,pale,STONE,.93,8)
    s.orb(0,11.46,0,.22,.14,.22,gilt,GOLD)
    for(const k of both){
     for(const b of both){
      const rib=[]
      for(let i=0;i<=12;i++){
       const u=i/12,q=1-u*u
       rib.push([k*q*3.5,6.98+4.52*u*(1.1-.1*u)+.21*(1-q*q),b*q*3.17])
      }
      s.line(rib,.133,wax,STONE,7)
     }
     s.at(k*3.5,0,0,PI*.5,()=>s.arc(0,0,0,6.34,7.01,4.49,.132,ash,STONE,9))
    }
    surround(s,reveal,-2.985,2.38,4.47,4.37,3.997)
    s.place(high,0,14.29,3.24,1,1,1,ash,STONE,.94)
    for(const y of [.29,1.76,1.94])s.box(0,y,-3.026,7.01,.114,.45,y>1.9?pale:warm)
    for(let k=-2;k<=2;k++){
     const dx=k*1.13
     s.arc(dx,.31,-2.944,1.105,.702,.539,.067,wax,STONE,6)
     s.post(dx-.545,.32,-2.944,.061,.741,ash)
    }
   })
  }
  for(let j=0;j<=bays;j++){
   const x=first+j*bay
   s.post(x,0,a*12.13,.475,7.11,ash,STONE,1,10)
   for(let i=-1;i<=1;i++)s.post(x+.31*i,0,a*(11.71+.138*abs(i)),.14,7.1,pale)
   for(const h of [.33,.6,6.63,6.88,7.02])s.post(x,h,a*12.13,.56,.15,wax,STONE,1.14,10)
  }
 }
}
function ambulatory(s){
 const bottom=opening(4.93,9.99,4.14,5.48,3.54,.43)
 const top=opening(2.419,9.62,1.83,7.19,1.58,.38)
 for(let j=0;j<8;j++){
  const a=(j+.5)*PI/8
  s.at(end,0,0,a+PI,()=>{
   surround(s,bottom,-11.842,2.165,4.14,5.48,3.54,.82)
   surround(s,top,-5.543,14.13,1.83,7.19,1.58,.58)
   s.box(0,1.037,-12.06,4.96,2.111,.64,ash)
   s.box(0,13.32,-5.79,2.438,1.58,.54,ash)
   for(let y of [12.79,13.84,14.02])s.box(0,y,-5.618,2.55,.096,.44,pale)
   // Tapered ribs below the lead roof of each radiating chapel.
   const ring=[]
   for(let k=0;k<=12;k++){
    const q=k/12
    ring.push([0,10.86+3.14*q*(1-q),-6.-q*5.81])
   }
   s.line(ring,.127,pale)
  })
  if(j===0)continue
  const b=j*PI/8,x=end+sin(b)*5.92,z=cos(b)*5.92
  s.post(x,0,z,.304,13.95,ash,STONE,.99,9)
  for(const y of [.18,.36,3.12,8.48,11.71,11.92,12.27,13.61])s.post(x,y,z,.405,.178,wax,STONE,1.07,9)
 }
}
function westWindow(s){
 s.at(1.14,0,0,PI*.5,()=>{
  for(const [r,z,t,c] of [[4.45,0,.21,warm],[4.67,.073,.127,pale],[4.881,0,.062,wax],[4.13,-.55,.139,pale],[4.365,-.85,.178,ash]])s.ring(0,18.45,z,r,t,c,STONE,72)
  for(let k=0;k<12;k++){
   const a=k*TAU/12+PI/12
   s.ring(3.174*cos(a),18.45+3.174*sin(a),-.75,.771,.082,wax,STONE,18)
  }
  s.box(0,13.36,0,11.98,.337,.77,warm)
  s.box(0,13.58,0,12.03,.113,1.14,pale)
 })
}
export function chapels(s){
 aisles(s);ambulatory(s);westWindow(s)
}
