import * as T from 'three'
import {effigy,locks,tress,whiskers,moustache} from './sculpture.js'
import {PI,TAU,cos,sin,sqrt,abs,clamp,ease,mix,seed} from './base.js'
import {STONE,ash,pale,warm} from './mason.js'
import {sprig} from './foliate.js'
import {turned} from './lathe.js'
import {grasp} from './gesture.js'
import {psalter,crozier,clasp} from './attributes.js'
const pair=[-1,1],cache=new Map()
const exp=x=>Math.exp(-x*x)
const relief=14
let small=false
// A half-scale version of each figure sits several storeys above the square.
export function niche(s,id){
 small=true
 try{figure(s,id,-1)}finally{small=false}
}
// Smooth the measured ring profiles without changing their end points.
function profile(list,t){
 let j=0
 while(j+2<list.length&&list[j+1][0]<t)j++
 const b=list[j],c=list[j+1],a=list[j-1]||b,d=list[j+2]||c
 const k=c[0]-b[0],u=clamp((t-b[0])/k),v=1-u
 return b.slice(1).map((p,i)=>{
  const h=i+1,l=(c[h]-a[h])/(c[0]-a[0])*k,r=(d[h]-b[h])/(d[0]-b[0])*k
  return mix(p,c[h],u*u*(3-2*u))+u*v*(l*v-r*u)
 })
}
// Angular and longitudinal loops. Separate surfaces keep sharp edges at the lips of the folds.
export function surface(name,w,h,point,wrap=true){
 if(small){
  if(name.startsWith('head')){w=24;h=20}
  else if(name==='sleeve'){w=9;h=6}
  else if(name==='cowl'||name==='beard'){w=16;h=7}
  else {w=24;h=12}
  name='high-'+name
 }
 if(cache.has(name))return cache.get(name)
 const geo=new T.BufferGeometry(),pos=[],uv=[],idx=[]
 const cols=wrap?w:w+1
 for(let j=0;j<=h;j++){
  for(let i=0;i<cols;i++){
   const [x,y,z,ao=1]=point((i/w-.5)*TAU,j/h)
   pos.push(x,y,z);uv.push(ao,0)
   if(j>0&&i<w){
    const br=j*cols+i,bl=j*cols+(i+1)%cols
    idx.push(br-cols,bl-cols,br,bl-cols,bl,br)
   }
  }
 }
 geo.setIndex(idx)
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.computeVertexNormals()
 if(wrap)geo.userData.grid=[w,h]
 cache.set(name,geo)
 return geo
}
const skull=[
 [-.162,.012,.033,.086],[-.158,.035,.047,.073],[-.143,.06,.071,.049],
 [-.108,.087,.096,.025],[-.071,.107,.116,.009],[-.03,.119,.131,.001],
 [0,.119,.134,0],[.035,.121,.143,0],[.087,.116,.139,-.004],
 [.129,.102,.111,-.009],[.155,.07,.081,-.009],[.174,.036,.042,-.009],[.18,.001,.001,-.009]
]
const nose=[[-.09,0,.021],[-.075,.003,.018],[-.067,.027,.017],[-.058,.052,.016],[-.05,.054,.0145],[-.022,.036,.014],[.01,.018,.0155],[.041,.003,.023],[.064,0,.021]]
export function head(lod){
 return surface('head'+lod,lod===-1?42:lod?116:62,lod===-1?38:lod?86:43,(a,u)=>{
  // Put additional samples on the central third of the face.
  a-=.61*sin(a)
  let y=mix(-.162,.18,u)
  const [rx,rz,dz]=profile(skull,y)
  const x=sin(a)*rx,q=abs(x),f=cos(a),ahead=ease(.08,.64,f)
  let z=dz+rz*f,ao=1
  if(ahead>0){
   const hill=(cx,cy,wx,hy)=>exp((q-cx)/wx)*exp((y-cy)/hy)
   let d=.011*hill(.073,-.038,.034,.03)+.009*hill(.08,.043,.042,.05)
   d-=.009*hill(.075,-.089,.025,.047)
   d+=.012*hill(0,-.094,.065,.039)+.009*hill(0,-.137,.046,.017)
   const [bridge,W]=profile(nose,y)
   d+=bridge*exp(q/W)
   d+=.0157*hill(.018,-.059,.009,.009)-.0065*hill(.014,-.065,.005,.004)
   ao-=.43*hill(.014,-.065,.005,.004)
   const edge=(q-.049)/.032
   const eyes=ease(1.135,.72,abs(edge))
   const lid=.0006+.002*edge+.0068*(1-edge*edge)
   const socket=hill(.05,.001,.042,.023)
   const shut=exp((y-lid)/.0026)*eyes
   d-=.017*socket
   d+=.009*hill(.049,-.002,.025,.009)+.0065*exp((y-lid-.005)/.0048)*eyes
   d-=.0037*shut
   d+=.0105*hill(.052,.029-.00014*edge,.039,.012)
   d+=.0038*hill(.047,-.011,.024,.006)
   const arch=exp((y-.027+.009*edge*edge)/.0039)*exp(edge*.84)
   d+=.002*arch
   ao-=.159*socket+.422*shut+.154*arch+.063*hill(.05,-.001,.011,.009)
   const line=-.1+.0025*exp((q-.012)/.008)+.002*exp((q-.028)/.008)
   const lip=exp(q/.03)
   d+=lip*(.0072*exp((y-line-.0047)/.0048)+.0061*exp((y-line+.0044)/.0053)-.002*exp((y-line)/.0024))
   ao-=.392*exp((y-line)/.0031)*lip
   d-=.004*hill(0,-.114,.028,.007)
   z+=ahead*d
  }
  return [x,y,z,ao*(.78+.22*ease(-.162,-.118,y))]
 })
}
function hair(style){
 return surface('hair'+style,72,31,(a,u)=>{
  const f=cos(a),front=ease(.19,.85,f),veil=style===0||style===3
  const sweep=style===1?.075:style===2?-.16:0
  const arc=abs(sin((a-sweep)*1.93))
  const part=(style===2?.151:.118)-.077*arc
  const base=mix(veil?-.375:-.224,part,front*front)
  const h=mix(base,.197,u)
  const fold=sin(a*17+4.1*h+2*sin(h*18+a*2))+.29*sin(a*32+7.*h)
  let r=sqrt(Math.max(.0001,1-(Math.max(0,h-.051)/.147)**2))
  r+=.037*fold+.02*cos(a*6+h*11)
  r*=1+.47*ease(-.126,-.34,h)
  const dz=-.011+.029*front*(1-u)
  const wave=.213*sin(h*9.4)*sin(a-sweep)+.041*cos(h*27+a*3.5)
  const x=.15*sin(a+wave)*r
  const z=dz+.166*cos(a+wave)*r
  return [x,h,z,.835+.08*fold+.12*ease(0,.06,u)]
 })
}
function beard(){
 return surface('beard',50,19,(a,u)=>{
  const edge=abs(a)/PI,v=sin(a*.53),f=cos(a*.53)
  const high=-.041-.076*exp(edge/.31)
  const bottom=-.284+.094*edge+.014*cos(a*7)
  const y=mix(bottom,high,u)
  const phase=a*10+.94*sin(u*6+a)
  const radius=.009*cos(phase)+.003*cos(phase*2)
  const x=v*(.116-.055*(1-u)**2)+.008*sin(u*3)
  const z=.043+f*(.114+radius+.019*sin(u*PI))+.008*(1-u)-.03*edge
  return [x,y,z,.87+.089*cos(phase)]
 },false)
}
const fillet=turned([[.081,.154],[.086,.171],[.093,.174],[.098,.176],[.103,.169],[.138,.169],[.14,.176],[.147,.178],[.154,.169],[.155,.145],[.156,.095]],40)
function diadem(s,q,c){
 s.at(0,0,.015,0,()=>{
  s.local.multiply(new T.Matrix4().makeRotationFromQuaternion(q))
  s.place(fillet,0,0,0,1,1,1,c)
  for(let j=0;j<12;j++){
   const h=j%2?.067:.101
   s.at(0,0,0,j*TAU/12,()=>{
    s.place(sprig,0,.15,.162,.096,h,.064,pale)
    s.orb(0,.119,.17,.011,.015,.008,pale,STONE,12)
    s.ring(0,.119,.168,.017,.003,ash,STONE,12)
    s.orb(.044,.119,.163,.006,.008,.005,pale)
   })
  }
 })
}
function bust(s,style,lod,c,id){
 const headSize=style===2?1.076:1
 s.at(style===2?.026:-.013,2.129,.027,(style-1.4)*.117,()=>{
  const q=new T.Quaternion().setFromEuler(new T.Euler(.136,.012,style%2?.045:-.038))
  const portrait=(name,w,h,point)=>surface('aisle'+name,58,56,point)
  const features=lod===-1?head(lod):effigy(lod?surface:portrait,profile,skull,nose,id)
  s.place(features,0,0,.022,1,1,1,c,relief,1,q)
  s.place(lod===true?locks(surface,id):hair(style),0,0,.022,1,1,1,ash,relief,1,q)
  if(lod===true){
   for(const k of pair){
    if(id!==1&&id!==3)for(let j=0;j<2;j++)s.place(tress(surface,id,k,j),0,0,.022,1,1,1,ash,relief,1,q)
    if(style===2)s.place(moustache(surface,k),0,0,.022,1,1,1,ash,relief,1,q)
   }
  }
  for(const k of pair)s.orb(k*.116,-.016,.017,.018,.046,.029,c,STONE,8)
  if(style===2)s.place(lod===true?whiskers(surface,id):beard(),0,0,.018,1,1,1,ash,relief,.98,q)
  if(style===0&&lod===true)diadem(s,q,c)
  else if(style===0){
   s.post(0,.093,-.008,.156,.052,c,STONE,1.112,20)
   for(const h of [.095,.139])s.post(0,h,-.008,.174,.014,pale,STONE,1,20)
   for(let j=0;j<12;j++){
    const a=TAU*j/12,x=.157*sin(a),z=-.008+.157*cos(a)
    s.post(x,.151,z,.031,j%2===0?.089:.054,pale,STONE,.128,7)
    s.orb(x,j%2===0?.235:.204,z,.014,.018,.014,c)
    s.orb(.176*sin(a),.121,-.008+.176*cos(a),.013,.013,.013,pale)
   }
  }
  const rim=lod===false?37:STONE
  s.ring(0,.011,-.183,.293,.019,ash,rim,32)
  s.ring(0,.011,-.181,.26,.009,ash,rim,32)
 },headSize)
}

const habit=[
 [.179,.295,.206,.019],[.211,.34,.239,0],[.27,.34,.239,0],[.43,.309,.24,-.009],
 [.7,.272,.214,-.006],[1.03,.245,.195,0],[1.24,.216,.18,.006],[1.4,.2,.157,.01],
 [1.6,.226,.166,.004],[1.74,.257,.168,0],[1.804,.29,.156,-.011],[1.859,.24,.134,-.012],
 [1.917,.096,.103,-.012],[1.961,.078,.08,.003],[2.035,.09,.088,.004]
]
function tunic(style){
 return surface('tunic'+style,64,39,(a,u)=>{
  const y=mix(.178,2.032,u)
  const [rx,rz,z0]=profile(habit,y)
  const lower=ease(1.85,.32,y),t=a+.117*sin(y*2.7+style)
  const phi=12*t+1.48*sin(t*3+style)+2.9*y
  const crease=sin(phi)*.72+.32*sin(phi*2-.41)+.16*cos(7*t-3*y)
  const arch=cos(24*y+cos(a*1.64)*3.3+style*.63)*exp((y-1.535)/.37)
  const radius=(.007+.026*lower)*crease+.013*arch
  const lean=.037*sin(y*2.77+style)*lower
  return [lean+(rx+radius)*sin(a),y+.024*sin(phi)*exp((y-.18)/.104),z0+(rz+radius)*cos(a),.913+.088*crease+.054*arch]
 })
}
function mantle(style,dressed){
 return surface('mantle'+style+dressed,dressed?72:64,38,(angle,u)=>{
  // The seam rolls into the volume at the shoulder.
  const extra=dressed?Math.max(0,Math.round(abs(angle)*36/PI)-32):0
  if(dressed)angle=Math.sign(angle)*Math.min(PI,abs(angle)*1.125)
  const back=(angle+PI)/TAU
  const s=Math.sign(angle)
  const hem=.241+.929*(1-sin(back*PI))**4+.067*sin(angle+style)
  const y=mix(hem,1.894,u)
  const theta=angle*(1-(.204+.071*sin(5.2*u+style)+.157*(1-u)))
  const [rx,rz,z0]=profile(habit,y)
  const phase=theta*10.71+1.76*sin(theta*3+style)-2.5*y
  const edges=exp((abs(angle)-PI)/.072)
  const fold=sin(phase)*.73+.39*cos(phase*2)
  const radius=.052+.03*fold+.022*edges+.019*(1-u)
  const bend=(.035+.027*style)*sin(PI*u)
  const inset=[0,.003,.018,.038,.118][extra],flare=[0,.012,.017,.014,-.017][extra]
  const az=theta+s*flare/(rx+radius)
  return [(rx+radius-inset)*sin(az)+bend,y+.026*fold*exp(u/.153),z0-(rz+radius-inset)*cos(az)+.02*edges,.934+.084*fold+.086*edges-inset*3.6]
 },false)
}
function cowl(dressed){
 return surface(dressed?'binding':'cowl',52,dressed?22:18,(a,u)=>{
  const j=dressed?Math.max(0,4-Math.round(22*u)):0
  if(dressed)u=clamp((u*22-4)/18)
  const gather=cos(u*PI*6.16)
  const inset=[0,.005,.017,.056,.18][j]
  const r=.133+.181*sqrt(1-u)+.011*gather-inset
  const y=1.807+u*.133-.21*(1-u)*(cos(a)*.5+.5)**3+.009*sin(3*a+3*u)-[0,.009,.012,.006,-.012][j]
  return [r*sin(a),y,r*cos(a)*.846,.94+.08*gather-2.5*inset]
 })
}
function sleeve(){
 return surface('sleeve',24,21,(a,u)=>{
  const v=u
  const folds=sin(a*7+v*2.9)*.46+cos(v*19+1.81*cos(a))*.59
  const roll=exp((v-.89)/.029)
  const radius=((.957+.078*folds+.155*roll)*(1-.59*ease(.922,1,v)))*(1-.283*v)*(.45+.55*ease(0,.136,v))
  return [sin(a)*radius,u,cos(a)*radius,.951+.086*folds]
 })
}
const up=new T.Vector3(0,1,0)
function limb(s,A,B,r,c){
 const start=A.map((v,j)=>v+(v-B[j])*.142)
 const q=new T.Quaternion(),v=new T.Vector3(...B).sub(new T.Vector3(...start))
 const length=v.length()
 q.setFromUnitVectors(up,v.normalize())
 s.place(sleeve(),...start,r,length,r,c,relief,1,q)
}
const cuff=turned([[-.055,.065],[-.049,.083],[-.043,.088],[-.036,.086],[-.035,.079],[-.014,.071,.003],[-.011,.075],[-.005,.075],[-.001,.072],[.001,.043],[.002,.033]],32,12)
function arm(s,a,style,c,lod){
 const book=style===0||style===3,rod=style===2
 const outer=book&&a===1
 const shoulder=[a*.227,1.76,.01],elbow=[a*.31,1.344,.068]
 if(lod===true){
  const {g,socket}=grasp(a,style)
  limb(s,shoulder,elbow,.121,c);limb(s,elbow,socket,.117,c)
  s.orb(...elbow,.101,.108,.112,c,STONE,12)
  const axis=new T.Vector3(...socket).sub(new T.Vector3(...elbow)).normalize()
  s.place(cuff,...socket,1,1,1,ash,STONE,1,new T.Quaternion().setFromUnitVectors(up,axis))
  s.place(g,0,0,0,1,1,1,c,relief)
  return
 }
 const palm=book?[a*.113,outer?1.495:1.304,.289]:rod?[a>0?.243:.139,a>0?1.475:1.35,.296]:[a*.037,1.578,.319]
 const wrist=[palm[0]+.065*a,palm[1]-(book?.021:.055),palm[2]-.079]
 limb(s,shoulder,elbow,.121,c);limb(s,elbow,wrist,.117,c)
 s.orb(...elbow,.101,.108,.112,c,STONE,12)
 s.link(wrist,palm,.048,c,STONE,9,.94)
 s.orb(...palm,book?.051:.037,.064,.043,c,STONE,10)
 for(let k=0;k<4;k++){
  const l=.104-.019*abs(k-1)
  let b=[palm[0],palm[1]+(k-1.5)*.018,palm[2]+.027]
  let d=[b[0]-a*l,b[1]+(outer?.037:.009),b[2]+.031]
  if(!book&&!rod){
   b=[palm[0],palm[1]+.035,palm[2]-(k-1.5)*.021]
   d=[a*.018,b[1]+l,b[2]+.012]
  }
  s.link(b,d,.012,c,STONE,7,.827)
  s.orb(...d,.011,.011,.012,c,STONE,6)
 }
 const thumb=[palm[0]-.036*a,palm[1]+.058,palm[2]+.004]
 s.link([palm[0],palm[1],palm[2]+.009],thumb,.022,c,STONE,8,.72)
}
export function figure(s,index,lod=true,id=index%4){
 const style=index%4,c=style%2?0xead2b0:0xf7e5c9
 for(const [y,r,h,t] of [[0,.41,.047,1.04],[.047,.44,.058,.96],[.105,.378,.069,.94],[.174,.397,.042,1]])s.post(0,y,0,r,h,c,STONE,t,12)
 s.place(tunic(style),0,0,0,1,1,1,c,relief)
 s.place(mantle(style,lod===true),0,0,0,1,1,1,ash,relief)
 s.place(cowl(lod===true),0,0,0,1,1,1,c,relief)
 s.post(0,1.817,.017,.094,.247,c,STONE,1.04,12)
 bust(s,style,lod,c,id)
 for(const a of pair){
  s.orb(.123*a,.243,.194,.078,.052,.119,c,STONE,12)
  arm(s,a,style,c,lod)
 }
 if(lod===true&&(style===0||style===3))psalter(s,c,id)
 else if(lod===true&&style===2)crozier(s,c)
 else if(lod===true)clasp(s,c)
 else if(style===0||style===3){
  s.box(0,1.443,.272,.245,.352,.064,warm,STONE,1,0,-.113)
  for(const k of [-1,1])s.box(0,1.443,.272+k*.036,.265,.361,.016,c,STONE,1,0,-.113)
  s.ring(0,1.445,.324,.051,.009,ash,STONE,17)
  s.box(0,1.45,.327,.012,.189,.016,ash)
 }else if(style===2){
  s.post(.208,.225,.297,.018,1.915,pale,STONE,1,10)
  for(const k of [1.91,1.969,1.996,2.035])s.post(.208,k,.297,.032,.016,c,STONE,1.07,10)
  s.ring(.271,2.129,.297,.063,.014,c,STONE,20)
  s.orb(.271,2.126,.297,.024,.026,.018,c)
  for(let i=0;i<4;i++)s.ring(.271+.031*sin(i*PI/2),2.13+.031*cos(i*PI/2),.295,.021,.007,pale,STONE,10)
 }else{
  s.orb(0,1.765,.214,.051,.062,.034,pale)
 }
}
