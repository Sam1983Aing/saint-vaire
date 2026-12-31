import * as T from 'three'
import {drapery} from './drapery.js'
import {Shop,PEOPLE,BRASS} from './mason.js'
import {surface,head} from './carving.js'
import {act,gathering} from './gait.js'
import {PI,cos,sin,TAU,V,seed,scene,u,renderer,camera,shader,ease,mix} from './base.js'

const coats=[0x28545b,0x894936,0x495368,0xb14a29,0x61404a,0xb8823c,0x304839,0x826354]
const skins=[0xe2a57e,0xcf9369,0xb37352,0xd89061,0xba7954,0xe5a478]
const hair=[0x5a3528,0x2c1d1d,0x4d2a23,0x985833,0x382125,0x483127,0x704634]
const linen=0xf1d6b8,hide=0x492f29,ink=0x241a20
const S=[-1,1]
class Tailor extends Shop{
 place(geometry,...args){
  super.place(geometry,...args)
  const bin=this.map.get(geometry)
  ;(bin.parents??=[]).push(this.bone)
  ;(bin.cast??=[]).push(this.owner)
 }
 batch(material){
  const bins=[...this.map.values()],forms=[...this.map.keys()]
  const players=this.finish(material)
  const alt=new T.Matrix4(),next=new T.Matrix4()
  const parts=players.children.map((mesh,i)=>{
   const m=mesh.instanceMatrix,{aux:attr,pig}=mesh.geometry.attributes
   mesh.geometry.userData.grid=forms[i].userData.grid
   const buffers=[m,attr,pig]
   for(const a of buffers)a.setUsage(T.DynamicDrawUsage)
   return {...bins[i],mesh,m,attr,tint:pig,buffers,hems:attr.array[0]===20}
  })
  // Rebuild from local bind poses and immutable colours, in actor order.
  // The shadow pass reads the very same prefix of each buffer as the eye.
  const update=()=>{
   for(const {mat,m,parents,hems,attr,cast,tint,mesh,aux,pig,buffers} of parts){
    let count=0
    for(let k=0;k<parents.length;k++){
     if(!cast[k].on)continue
     for(let i=0;i<4;i++)attr.array[4*count+i]=aux[4*k+i]
     for(let i=0;i<3;i++)tint.array[3*count+i]=pig[3*k+i]
     if(hems){
      const flex=parents[k].flex
      attr.array[4*count+1]=flex[0]
      attr.array[4*count+2]=flex[1]
     }
     alt.fromArray(mat,k*16)
     next.multiplyMatrices(parents[k],alt).toArray(m.array,count++*16)
    }
    mesh.count=count
    mesh.visible=count>0
    if(count)for(const a of buffers){
     a.clearUpdateRanges()
     a.addUpdateRange(0,count*a.itemSize)
     a.needsUpdate=true
    }
   }
  }
  return {players,update}
 }
}

function dress(long){
 const cloth=surface('dress'+long,32,14,(a,u)=>{
  const v=1-u,t=long?.833:.326
  const y=.099-v*t
  const fold=.81*sin(a*9+1.4*v)+.35*cos(a*6-.52*u)
  const r=.185+v*(long?.202:.076)+(.014+.019*v)*fold
  return [r*sin(a),y+.008*fold*v,(r-.017+v*(long?.063:.045))*cos(a)+.034*v,.904+fold*.083]
 })
 const uv=cloth.attributes.uv
 for(let k=0;k<uv.count;k++)uv.setY(k,cos((k%32/32-.5)*TAU))
 return cloth
}
function jerkin(){
 return surface('jerkin',22,12,(a,u)=>{
  const r=.143+.055*ease(.125,.836,u)-.112*ease(.848,1,u)
  const fold=(1-u)*.007*sin(a*8-u*2)
  const y=.058+.454*u
  return [(r+fold)*sin(a),y,(r*.71+fold)*cos(a),.95+fold*4]
 })
}
function coiffure(gown){
 return surface('haircut'+gown,42,16,(a,u)=>{
  const front=ease(.20,.92,cos(a))
  const low=mix(gown?-.119:-.075,.064+.009*sin(4*a),front)+.007*cos(a*9)
  const y=mix(low,.154,u)
  const curl=sin(a*9+u*1.85)+.52*cos(12*a)
  const r=Math.sqrt(Math.max(.0001,1-(Math.max(0,y-.036)/.118)**2))*(1.04+.04*curl-.21*(1-front)*Math.max(0,-y/.125))
  const q=a+.17*sin(a*2.3+.2)+.064*cos(12*u+a)
  return [.098*r*sin(q),y,.121*r*cos(q)-.005-.011*(1-u)*(1-front),.886+.098*curl]
 })
}
function citizen(s,p,index){
 const col=coats[p.coat],R=seed(59433+307*index)
 const skin=skins[Math.floor(R()*skins.length)],locks=hair[Math.floor(R()*hair.length)]
 const vest=R()>.54?linen:col
 const trim=R()>.57?0xd0974c:linen
 const fancy=R()>.46
 const ball=(x,y,z,w,h,d,c,n=7,ao=1)=>s.orb(x,y,z,w,h,d,c,PEOPLE,n,ao)
 const cuff=(y,r,h,c,k=1)=>s.post(0,y,0,r,h,c,PEOPLE,k,8)
 s.bone=p.waist
 ball(0,-.02,0,.16,.123,.124,col)
 s.place(jerkin(),0,0,0,1,1,1,col,14)
 ball(0,.425,-.009,.212,.073,.113,col,10)
 cuff(.469,.063,.145,skin,.96)
 ball(0,.504,0,.126,.031,.114,linen,14)
 cuff(.073,.151,.061,hide,.99)
 s.box(0,.102,.15,.085,.047,.011,0xb57828,BRASS)
 for(let j=0;j<5;j++)ball(0,.181+.067*j,.117+.008*j,.012,.012,.009,trim,5)
 s.bone=p.skirt
 p.skirt.flex=p.flex
 s.place(dress(p.gown),0,0,0,1,1,1,col,20)
 s.bone=p.head
 s.place(head(-1),0,0,0,.762,.778,.778,skin,19,1.026)
 s.place(coiffure(p.gown),0,0,0,1,p.gown&&p.hat===2?.928:1,1,locks,14)
 for(const a of S){
  ball(a*.085,-.016,.003,.017,.036,.022,skin,6)
 }
 if(p.gown){
  ball(0,-.036,-.115,.081,.088,.082,locks)
  if(p.hat===2){
   
   
   s.place(surface('cap',48,16,(a,h)=>{
    const u=h*PI*.5
    const y=.049+sin(u)*.134+.038*cos(a)*cos(u)
    const r=(.133+.017*sin(u*2))*(1+.022*sin(a*11+u*3))*cos(u)
    return [r*sin(a),y,r*1.164*cos(a)-.031-h*.013,.935+.041*sin(a*11+u*3)]
   }),0,0,0,1,1,1,linen,14)
  }
 }else if(fancy)ball(0,-.094,.058,.071,.071,.066,locks,9)
 if(p.hat===1){
  cuff(.063,.187,.014,0xc99957,1.041)
  cuff(.064,.121,.113,0xc39254,.81)
  cuff(.078,.123,.032,hide,.977)
 }else if(!p.gown&&p.hat===2){
  ball(.014,.112,-.046,.152,.083,.153,col,9)
  cuff(.061,.109,.038,col,1.19)
 }
 for(const b of p.sides){
  s.bone=b.thigh
  cuff(-.426,.068,.435,0x443338,1.34)
  ball(0,-.412,0,.069,.067,.073,0x443338)
  s.bone=b.calf
  cuff(-.43,.047,.44,hide,1.39)
  cuff(-.133,.071,.042,0x714637,1.04)
  s.bone=b.shoe
  ball(0,-.048,.061,.068,.042,.141,0x342228)
  ball(0,-.072,.061,.068,.021,.145,0x241b1b,10)
  ball(0,-.009,.001,.055,.068,.076,hide)
  s.bone=b.arm
  ball(0,0,0,.081,.076,.08,col)
  cuff(-.299,.06,.306,vest,1.25)
  ball(0,-.295,0,.058,.061,.059,vest)
  s.bone=b.sleeve
  cuff(-.26,.041,.269,vest,1.39)
  cuff(-.267,.048,.043,trim,1.04)
  s.bone=b.wrist
  ball(0,-.063,0,.033,.075,.049,skin)
  ball(-b.s*.031,-.044,.027,.018,.04,.022,skin)
 }
}

export function citizens(mark,material){
 const s=new Tailor(5512),actors=gathering()
 for(const [i,p] of actors.entries()){
  mark.visitor(p.x,p.z)
  s.startAt=mark.startAt
  p.born=mark.startAt
  s.owner=p
  citizen(s,p,i)
 }
 const {players,update}=s.batch(material)
 const cast=shadowMap(players)
 const view=new T.Frustum(),pv=new T.Matrix4(),bound=new T.Sphere(V(),1.58)
 return {actors,players,shadows:cast.target.texture,prepare:cast.print,stage(t,on){
  players.visible=on&&t>13.56
  if(!players.visible)return
  camera.updateMatrixWorld()
  view.setFromProjectionMatrix(pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  for(const p of actors){
   if(t<p.born-.001){p.on=false;continue}
   act(p,t)
   // Include both the tip of the hat and its diagonal projection on the paving.
   const a=p.base.elements
   bound.center.set(a[12]+.36,.12,a[14]-.22)
   p.on=view.intersectsSphere(bound)
  }
  update()
  cast.print()
 }}
}

// The shadow texels span 39 mm. Walk the same loops with a longer
// stride for hair and heads, keeping the original vertices at both ends.
function outline(g){
 const grid=g.userData.grid
 if(!grid)return g
 const [w,h]=grid
 // Preserve the longitudinal folds on a hem. Use every other ring
 // on a dress, every third on a face, and half the rings elsewhere.
 const cols=w===32?32:w===42?14:w===48?16:11
 const rows=h===38?13:Math.ceil(h/2)
 const vertex=(j,i)=>Math.round(j*h/rows)*w+Math.round((i%cols)*w/cols)
 const indices=[]
 for(let j=1;j<=rows;j++)for(let i=0;i<cols;i++){
  const a=vertex(j-1,i),b=vertex(j-1,i+1),c=vertex(j,i),d=vertex(j,i+1)
  indices.push(a,b,c,b,d,c)
 }
 const slim=new T.InstancedBufferGeometry()
 for(const [key,attr] of Object.entries(g.attributes))slim.setAttribute(key,attr)
 slim.setIndex(indices)
 slim.instanceCount=g.instanceCount
 return slim
}

// Project all the current silhouettes onto a small map aligned to the paving.
// One draw per geometry, sharing the live matrices, so a rewind has no history.
function shadowMap(players){
 const target=new T.WebGLRenderTarget(1280,896,{format:T.RedFormat,samples:4,depthBuffer:false})
 const casters=new T.Scene()
 casters.background=new T.Color(0)
 const mat=shader('void main(){gl_FragColor=vec4(1.);}',{},`
  ${drapery}
  attribute vec4 aux;
  uniform float t;
  void main(){
   vec3 p=(instanceMatrix*vec4(hem(position,uv,aux),1.)).xyz;
   float rise=smoothstep(aux.w,aux.w+1.16,t);
   vec2 base=p.xz+vec2(.52,-.36)*(p.y+.56)*rise;
   gl_Position=vec4((base+vec2(25.,0.))/vec2(25.,17.5),0.,1.);
   if(rise<.08)gl_Position=vec4(2.,2.,2.,1.);
  }`,{depthTest:false,depthWrite:false})
 for(const actor of players.children){
  const proxy=new T.InstancedMesh(outline(actor.geometry),mat,actor.count)
  proxy.instanceMatrix=actor.instanceMatrix
  proxy.frustumCulled=false
  proxy.userData.source=actor
  casters.add(proxy)
 }
 return {target,print(){
  for(const proxy of casters.children){
   const src=proxy.userData.source
   proxy.count=src.count
   proxy.visible=src.visible
  }
  const old=renderer.getRenderTarget()
  renderer.setRenderTarget(target)
  renderer.render(casters,camera)
  renderer.setRenderTarget(old)
 }}
}
