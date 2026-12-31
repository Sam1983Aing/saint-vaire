import {PI,cos,sin,mix,ease,abs,clamp} from './base.js'
// Width, jaw, cheeks, length of bridge, nostril width, tilt at the
// corner of the eye, weight of the brow, fullness of lips and age.
const studies=[
 [.996,.885,1.14,.67,.96,.0031,.81,1.16,.19],
 [.951,.97,1.18,.798,.916,-.001,.73,1.21,.07],
 [1.065,1.19,.892,.857,1.212,-.003,1.21,.829,.81],
 [1.033,1.05,1.24,.706,1.159,.001,1.,1.04,.369],
 [1.014,.954,1.08,.679,.939,.003,.963,1.09,.238],
 [1.,1.08,.936,.783,1.03,.0004,1.04,.834,.63]
]
const bell=t=>Math.exp(-t*t)
// Parameters are in metres. Draw a family of profiles from the chin
// to the crown. Concentrate samples at the mouth and between the brows.
export function effigy(surface,profile,skull,nose,id){
 const [width,jaw,cheeks,length,ala,tilt,weight,full,age]=studies[id]
 return surface('portrait'+id,108,105,(a,u)=>{
  a-=.676*sin(a)
  const [y]=profile([[0,-.162],[.107,-.12],[.25,-.083],[.439,-.028],[.68,.024],[.77,.06],[1,.18]],u)
  const [rx,rz,dz]=profile(skull,y)
  const x=sin(a)*(rx+.011*bell((y+.127)/.041))*width*(1+(jaw-1)*bell((y+.117)/.049))
  const front=cos(a),q=abs(x),side=Math.sign(x),view=ease(.01,.64,front)
  let z=dz+rz*front,ao=1
  if(view>0){
   const hill=(x0,y0,w,h)=>bell((q-x0)/w)*bell((y-y0)/h)
   const soft=1.-age
   let d=.01*cheeks*hill(.071,-.036,.036,.042)
   d+=.008*hill(.083,.04,.038,.042)-.006*age*hill(.081,-.091,.022,.049)
   d+=.014*hill(.016,-.094,.057,.039)+.011*hill(.002,-.135,.043,.019)
   // The bridge broadens into the tip before turning under.
   let [bridge,W]=profile(nose,y)
   const root=hill(.003,-.046,.028,.021)
   d+=length*bridge*bell(q/(.0031+W*ala))+.0032*root
   d+=.014*hill(.018*ala,-.054,.0105,.012)
   d-=.0062*hill(.015*ala,-.062,.006,.0033)
   d-=.003*hill(.027*ala,-.058,.0045,.011)
   ao-=.392*hill(.015*ala,-.062,.006,.0035)+.11*hill(.029*ala,-.058,.005,.012)
   const h=.049*width
   const e=(q-h)/.0303,eye=ease(1.099,.719,abs(e))
   const line=.00043+tilt*e-.0029*e*e-.0009*side
   const shut=id===1||id===4
   const upper=shut?line-.0036*(1-e*e):line+(.0046+.0007*soft)*(1.-e*e)
   const lower=line-(.0042+.0006*soft)*(1.-e*e)
   const socket=hill(h,.003,.042,.024)
   d-=.0127*socket
   d+=.011*hill(h,-.001,.028,.016)
   const light=bell((y-upper-.0041)/.0038)*eye
   const shade=bell((y-upper+.0001)/.0026)*eye
   const ledge=bell((y-lower+.0045)/.0045)*eye
   d+=.0034*light+(shut?.0005:.0019)*ledge-.0023*shade
   const ball=bell((y-line)/.0121)*eye
   d+=.0029*ball
   const r=Math.hypot(q-h+.001,y+.0021+side*.001)
   const pupil=shut?0:bell(r/.0043)
   const iris=shut?0:bell((r-.0067)/.00161)*ease(.0085,.005,abs(y))
   d-=.0026*pupil+.00081*iris
   ao-=.105*socket+.279*shade+.028*ledge+.412*pupil+.21*iris
   ao-=(shut?.085:.142)*bell((y-upper-.0105)/.0034)*eye
   const arch=.027-.0066*e*e+.0024*e+tilt*e+.0019*side
   d+=.007*weight*hill(h,.028,.041,.016)
   const brow=bell((y-arch)/.0052)*bell(e*.846)
   d+=.00245*brow
   ao-=.107*brow+.075*hill(h,-.016,.024,.006)*age
   const tear=bell((y+.018-.0048*e*e)/.0033)*eye
   d-=.0016*tear*age
   // A shallow comma in the cheek makes the corner of the mouth turn.
   const groove=.022+(.059+Math.min(y,-.057))*(-.54)
   const curl=hill(groove,-.079,.0058,.023)
   d-=.0031*age*curl
   d+=.00246*hill(.006,-.079,.0047,.011)
   ao-=.172*age*curl
   const lipY=-.097+.0014*bell((q-.009)/.007)+(.0059*soft-.0014)*bell((q-.035)/.012)
   const lip=bell((q/(.036*width))**2)
   d+=lip*(full*(.0061*bell((y-lipY-.0052)/.0048)+.0071*bell((y-lipY+.0064)/.0059))-.00126*bell((y-lipY)/.0024))
   d-=.0048*hill(.002,-.114,.032,.006)
   ao-=.303*bell((y-lipY)/.0028)*lip+.123*hill(.035,-.096,.006,.0046)
   d+=.0011*hill(.039,.046,.065,.019)*age*sin(568*y+cos(e))
   z+=view*d
  }
  return [x,y,z,clamp(ao,.441,1)*(.803+.197*ease(-.156,-.113,y))]
 })
}

// A cap, a head covering and the turned edges of the hair are separate
// forms. On the underside of the edge the loops return into the head.
export function locks(surface,id){
 const covered=id===1||id===3,curls=id===4||id===5
 const w=covered?78:96
 return surface('cap'+id,w,32,(a,u)=>{
  const sweep=[-.04,.024,.153,-.177,.219,-.102][id]
  const arc=Math.abs(sin((a-sweep)*1.84)),f=cos(a)
  const front=ease(.242,.831,f)
  const part=(id===2?.137:covered?.128:id===4?.106:.114)-(covered?.039:.047)*arc
  const hem=[-.326,-.398,-.237,-.421,-.149,-.205][id]+.021*cos(a*4+id)
  const base=mix(hem,part,front*front)
  const t=clamp((u-.092)/.908)
  const h=mix(base,covered?.217:.198,t)
  let wind=sin(h*11.9)*sin(a-sweep)+.285*cos(h*24+a*3.3)
  const angle=a+wind*(covered?.065:.189)
  const phase=(a-sweep)*(covered?11:curls?27:21)+5.3*h+1.12*sin(h*21+a*2)+.76*wind
  const fold=.81*cos(phase)+.32*sin(2*phase)
  const wave=.02*cos(a*5+17*h)+(curls?.048:.032)*fold
  const edge=ease(.021,.106,u)
  const rim=bell((u-.13)/.057)
  const body=1.+wave+.32*ease(-.104,-.311,h)+.06*rim
  const sphere=Math.sqrt(Math.max(.0001,1.-(Math.max(0,h-.046)/(covered?.171:.152))**2))
  const r=body*sphere*(.657+.343*edge)*(1-(id===0?.153:covered?.026:.09)*front*bell((h-.11)/.081))
  const x=(covered?.168:.152)*sin(angle)*r
  const z=(covered?.193:.17)*cos(angle)*r-.013+.023*front*(1.-t)
  return [x,h+.006*(1.-edge),z,.718+.236*edge+.072*fold+.055*rim]
 })
}
// A plait down the outside of the ear. Narrow channels cut into the
// strand catch less light than the roll. Each end tucks behind a fold.
export function tress(surface,id,k,j){
 return surface('tress'+id+','+k+','+j,14,31,(a,u)=>{
  const style=id===0?1:0,short=id===4||id===5
  const phase=u*13.3+k*.646+id*.822+j*1.67
  const top=.132+.028*j
  const length=short?.314+j*.019:id===0?.46:.408
  const y=top-(1-u)*length
  const from=.066+k*.016
  const x=mix(.117+j*.026+.028*bell((u-.2)/.166),from,ease(.748,1.,u))+.012*cos(phase)
  const z=.022+.111*ease(.483,.955,u)+.071*bell((u-.178)/.279)+.016*sin(phase*.807)-j*.051-.049*ease(.868,1.,u)
  const braid=style?6:4
  const channel=cos(braid*a+u*(style?47:13)+j*.38)
  const r=(.028+.006*cos(u*9.4))*(.867+.151*channel+.06*cos(a*9.-u*19))*(.34+.66*ease(0,.16,u))*(1-.812*ease(.83,1.,u))
  return [k*x+r*sin(a),y,z+1.362*r*cos(a),.811+.118*channel+.083*u]
 })
}
export function whiskers(surface,id){
 const long=id===2
 return surface('chin'+id,68,28,(a,u)=>{
  const ang=a*.52,side=abs(a)/PI
  const top=-.026-.071*bell(side/.458)
  const bottom=(long?-.323:-.25)+.078*side+.011*sin(a*6.5)
  const y=mix(bottom,top,u)
  const curl=8*a+1.81*sin(5.9*u+1.42*a)+.67*sin(2.7*a+12*u)
  const wave=.72*cos(curl)+.294*cos(1.94*curl)
  const beard=.008*wave+.0027*cos(6*a-y*71)
  const r=.118-(long?.062:.035)*(1-u)**2
  const x=sin(ang)*(r+beard)+.006*sin(5*u)*sin(PI*u)
  const z=mix(.055,.006,u)+cos(ang)*(.111+beard+.027*sin(PI*u))-.014*side
  return [x,y,z,.886+.119*wave]
 },false)
}
export function moustache(surface,k){
 return surface('lip'+k,14,20,(a,u)=>{
  const r=.0152*(.54+.46*sin(PI*u))*(.91+.09*cos(5*a+7*u))
  const x=.064*(1.-u)-.004-.013*bell(u/.186)
  const y=-.079-.057*(1.-u)**2+r*sin(a)
  const z=.148-.015*u+.009*sin(PI*u)-.023*(1-u)**2+r*cos(a)
  return [k*x,y,z,.861+.08*cos(5*a+7*u)]
 })
}
