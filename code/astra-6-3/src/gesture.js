import * as T from 'three'
import {V,sin,cos,PI,TAU} from './base.js'
// Sweep an elliptical section along the heel of a palm or a sequence
// of knuckles. The wide axis follows the palm as it turns at the wrist.
const archive=new Map()
function carving(){
 const points=[],tex=[],faces=[],parts=[]
 function sweep(name,line,width=[0,1,0],n=10){
  let direction=V(...width).normalize()
  const centers=line.map(p=>V(...p.slice(0,3)))
  const start=points.length/3
  for(let j=0;j<line.length;j++){
   const [x,y,z,major,minor=major,tone=1]=line[j]
   const along=centers[Math.min(j+1,line.length-1)].clone().sub(centers[Math.max(j-1,0)]).normalize()
   const up=V().crossVectors(along,direction).normalize()
   direction=V().crossVectors(up,along).normalize()
   for(let i=0;i<n;i++){
    const a=i*TAU/n
    const p=V(x,y,z).addScaledVector(direction,major*cos(a)).addScaledVector(up,minor*sin(a))
    points.push(...p.toArray());tex.push(tone,0)
    if(j){
     const k=start+j*n+i,l=start+j*n+(i+1)%n
     faces.push(k-n,l-n,k,l-n,l,k)
    }
   }
  }
  const end=points.length/3
  for(let i=1;i<n-1;i++)faces.push(start,start+i+1,start+i,end-n,end-n+i,end-n+i+1)
  parts.push({name,start,end,n})
 }
 function finish(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
  g.setIndex(faces);g.computeVertexNormals()
  g.userData.parts=parts
  return g
 }
 return {sweep,finish}
}
function crook(a){
 const {sweep,finish}=carving()
 const x=.208,y=a===1?1.488:1.345,z=.297
 const p=(dx,dy,dz,...r)=>[x+a*dx,y+dy,z+dz,...r]
 const socket=p(.103,-.054,-.074)
 sweep('heel',[
  p(.124,-.066,-.093,.033,.029,.69),[...socket,.043,.038,.85],
  p(.078,-.038,-.05,.042,.036,.95),p(.061,-.014,-.029,.051,.034),
  p(.049,-.004,-.004,.052,.029),p(.046,-.001,.013,.048,.023),
  p(.04,0,.019,.042,.017),p(.032,0,.025,.036,.009)
 ],[0,1,0],14)
 for(let f=0;f<4;f++){
  const h=(1.5-f)*.0223,w=[.0127,.0131,.0123,.0107][f]
  const bend=[3.43,3.71,3.58,3.09][f]
  const joint=(t,scale,ao=1,r=.0295)=>{
   r+=[.00042,.0007,.00023,-.00142][f]
   return p(r*cos(t),h+.0023*sin(t+f)-.0025*t,r*sin(t),w*scale,w*scale,ao)
  }
  sweep('digit'+f,[
   p(.054,h*.728,.003,.007,.008,.89),p(.051,h*.829,.016,.012,.014,.94),p(.042,h*.941,.023,.0128,.0148),
   joint(.79,.983,1,.036),joint(1.18,.92,.95,.0315),
   joint(1.53,1.04),joint(1.72,.974,.935),joint(2.077,.919),
   joint(2.43,.967),joint(2.536,.9,.93),joint(2.873,.829,1,.028),
   joint(bend-.115,.791,1,.027),joint(bend,.611,1,.027),joint(bend+.121,.143,1,.026)
  ])
 }
 sweep('thumb',[
  p(.059,-.022,-.041,.023),p(.045,.003,-.04,.027),p(.03,.026,-.035,.022),
  p(.01,.04,-.032,.0168),p(-.005,.044,-.032,.015),p(-.022,.042,-.024,.0144,.015,.92),
  p(-.031,.036,-.014,.013),p(-.034,.034,-.008,.009),p(-.035,.034,-.005,.004)
 ])
 return {g:finish(),socket}
}
export function grasp(a,style){
 const key=style*2+(a>0?1:0)
 if(!archive.has(key))archive.set(key,style===2?crook(a):style===1?prayer(a):reader(a))
 return archive.get(key)
}

// Work in the plane of the tilted binding. The thumb is behind the
// cover and the fingers bear against its face. One hand carries it lower.
function reader(a){
 const {sweep,finish}=carving()
 const hi=a>0,y0=hi?.077:-.121
 function p(x,y,z,...r){
  y+=y0
  return [a*x,1.443+y*cos(.113)+z*sin(.113),.272+z*cos(.113)-y*sin(.113),...r]
 }
 const socket=p(.204,hi?-.062:-.026,-.037)
 sweep('heel',[
  p(.222,hi?-.081:-.044,-.056,.031,.028,.68),[...socket,.041,.037,.9],
  p(.188,hi?-.034:-.013,-.019,.044,.035),p(.176,-.006,.003,.047,.031),
  p(.165,.001,.026,.048,.027),p(.155,.002,.044,.048,.023),
  p(.143,.005,.055,.043,.017),p(.124,.007,.061,.035,.012),
  p(.116,.008,.062,.028,.006)
 ],[0,1,0],14)
 for(let f=0;f<4;f++){
  const dy=(1.5-f)*.0219
  const w=[.012,.0127,.0119,.0104][f]
  const run=[.082,.094,.086,.064][f]
  const joint=(u,h,r,m=1)=>p(.132-u*run,.008+(hi?.032:.013)*u+dy*(1.+.05*u),h,r*w,r*w,m)
  sweep('digit'+f,[p(.155,dy*.68,.045,.006,.008,.94),p(.145,.004+dy*.79,.054,w*1.1,w*1.2),
   joint(0,.061,1.11),joint(.23,.062,.958),joint(.38,.062,1.019),joint(.47,.061,.939,.96),
   joint(.633,.059,.89),joint(.702,.058,.956),joint(.8,.056,.848,.937),
   joint(.907,.044+w*.806,.861),joint(.977,.044+w*.69,.709),joint(1.036,.044+w*.696,.17)])
 }
 sweep('thumb',[
  p(.187,-.015,-.014,.027),p(.163,.01,-.027,.021),p(.152,.021,-.047,.019),
  p(.123,.038,-.062,.0148),p(.105,.042,-.062,.016,.016,.951),
  p(.082,.038,-.057,.014),p(.069,.032,-.054,.011),p(.065,.03,-.053,.006)
 ])
 return {g:finish(),socket}
}
// Reflect the gesture round the axis of the nave. Index fingers meet
// first and the thumbs turn across the heel of the opposite hand.
function easePalm(x){return (Math.max(0,x)/.009)**1.19}
function prayer(a){
 const {sweep,finish}=carving()
 const p=(x,y,z,...r)=>[x*a,y,z,...r]
 const socket=p(.089,1.484,.266)
 sweep('heel',[
  p(.112,1.474,.245,.031,.036,.711),[...socket,.042,.036,.941],
  p(.064,1.507,.289,.047,.036),p(.044,1.528,.31,.051,.037),
  p(.029,1.555,.328,.049,.03),p(.022,1.584,.335,.047,.024),
  p(.017,1.601,.338,.041,.017),p(.016,1.611,.339,.028,.009)
 ],[0,0,1],14)
 for(let f=0;f<4;f++){
  const z=.303+f*.0218
  const w=[.0128,.0126,.0118,.0107][f]
  const h=[.094,.101,.093,.075][f]
  const joint=(u,x,r,tone=1)=>p(x,1.597+u*h,z+.011*u+.0016*(f-1)*u,w*r,w*r,tone)
  sweep('digit'+f,[
   p(.025,1.567,.332+(z-.332)*.52,.008),
   p(.022,1.583,.335+(z-.335)*.9,w*1.17),joint(0,.019,1.1),joint(.132,.0164,1.017),joint(.312,.014,.939),
   joint(.433,.0128,1),joint(.515,.0119,.94,.931),joint(.69,.0107,.908),
   joint(.775,.0102,.881,.944),joint(.889,w*.759,.852),joint(.969,w*.77,.722),
   joint(1.024,w*.776,.28)
  ],[0,0,1])
 }
 sweep('thumb',[
  p(.05,1.528,.294,.022),p(.029,1.549,.285,.022),
  p(.019,1.563,.273,.018),p(.013,1.587,.276,.014,.014,.94),
  p(.013,1.608,.279,.0135),p(.012,1.617,.283,.008),p(.013,1.621,.284,.004)
 ],[0,0,1])
 const g=finish(),palm=g.userData.parts[0]
 const vertex=g.attributes.position
 for(let i=palm.start;i<palm.end;i++){
  const x=vertex.getX(i)*a
  if(x<.009)vertex.setX(i,a*(-.0005+.0095*easePalm(x)))
 }
 g.computeVertexNormals()
 return {g,socket}
}
