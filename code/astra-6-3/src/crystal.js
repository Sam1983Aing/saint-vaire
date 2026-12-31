import {PI,TAU,sin,cos} from './base.js'
import {STONE,ash,bevel} from './mason.js'
import {first,bays,bay,end} from './engraving.js'
import {west,archivolt} from './measure.js'

const light=51,shadow=52,both=[-1,1]
function pointed(s,x,y,z,w,h,thin=.135,m=2){
 const rise=.84*w,straight=h-rise,step=w/m
 for(const sign of both)s.box(x+w*.5*sign,y+straight*.5,z,thin*1.84,straight,thin*1.93,ash,light)
 s.arc(x,y,z,w,straight,rise,thin,ash,light,5,5)
 for(let i=1;i<m;i++)s.box(x-w*.5+step*i,y+straight*.5,z,thin*1.16,straight,thin*1.45,ash,STONE)
 s.box(x,y,z,w*1.05,.144,.286,ash,light)
}
function tip(s,x,y,z,r,h){
 s.post(x,y,z,r,h*.392,ash,STONE,1,8)
 s.post(x,y+h*.392,z,r*1.127,.185,ash,light,1,8)
 s.post(x,y+h*.408,z,r,h*.592,ash,STONE,.026,8)
}
function metal(s,x,y,z,k){
 s.box(x,y+.77*k,z,.151*k,1.54*k,.151*k,ash,light)
 s.box(x,y+1.03*k,z,.938*k,.151*k,.151*k,ash,light)
}

export function naveSection(s){
 for(const a of both){
  const central=6*a,aisle=12.64*a
  s.box(32.5,12.44,central,49,1.91,.743)
  s.box(32.5,23.67,central,49,1.068,.779)
  s.box(32.5,27.16,a*3.141,49,.238,9.41,ash,STONE,1,0,.817*a)
  for(const [h,d] of [[11.58,1.11],[13.54,.978],[23.44,1.11],[24.17,1.17]]){
   s.box(32.5,h,central,49,.184,d,ash,light)
  }
  for(let j=0;j<=bays;j++){
   const x=first+j*bay
   s.post(x,0,central,.698,24,ash,STONE,.67,10)
   for(const y of [6.87,11.65,13.71,23.7])s.post(x,y,central,.934,.213,ash,light,1,10)
   s.place(bevel,x,18.46,a*6.21,1.932,9.51,.882)
   tip(s,x,23.49,a*6.41,.419,3.72)
   if(j<bays){
    const m=x+.5*bay
    s.arc(m,0,central,7,7,4.58,.288,ash,STONE,8)
    s.arc(m,0,central+.215*a,6.58,7,4.36,.139,ash,light,8)
    pointed(s,m,west.glass[0],6.41*a,west.glass[1],west.glass[2],.144,3)
    s.link([x,30.55,0],[x,23.91,6.57*a],.073,ash,light)
    for(let k=-2;k<=2;k++)s.box(m+k*1.07,12.792,6.405*a,.236,1.37,.169,ash,shadow)
   }
  }
 }
 s.box(32.5,30.48,0,49,.295,.392,ash,light)
 s.post(32.5,30.4,0,1.04,6.94,ash,STONE,.026,8)
 metal(s,32.5,37.34,0,1.12)
 for(let j=0;j<8;j++)s.at(end,0,0,(j+.5)*PI/8,()=>{
  for(const [w,z,y] of [[4.95,12.34,0],[2.54,6,12]]){
   if(y)s.box(0,y+.913,z,w+.109,2.17,.683)
   for(const a of both)s.box(a*(w/2-.18),y+6.16,z,.39,10.79,.71)
   pointed(s,0,y+2.07,z+.29,w-.59,9.31,.127)
   s.box(0,y+11.65,z,w+.24,1.52,.99)
   s.box(0,y+12.35,z,w+.29,.209,1.21,ash,light)
  }
  s.box(0,12.96,9.36,5.18,.26,7.18,ash,STONE,1,0,.264)
  s.post(0,2.49,12.92,.51,10.713,ash,STONE,.67,10)
  tip(s,0,13.15,12.92,.494,4.77)
 })
 s.post(end,24.19,0,6.87,6.33,ash,STONE,.026,16)
}

// The transverse arches grow from the red plan after both sets
// of bases cross. Keep the aisle open so the section remains legible.
export function braces(s){
 for(const a of both)for(let i=0;i<=bays;i++){
  const x=first+bay*i,z=13.89*a
  s.place(bevel,x,8.736,z,1.019,12.6,1.959,ash,STONE)
  for(const y of [6.26,10.59,13.18,14.89])s.place(bevel,x,y,z,1.385,.231,2.277,ash,light)
  tip(s,x,15,z,.68,5.65)
  for(const [low,high] of [[12.75,18.77],[14.52,21.82]]){
   s.link([x,low,13.6*a],[x,high,6.52*a],.231,ash,light)
   const curve=[]
   for(let j=0;j<=9;j++){
    const u=j*j/81
    curve.push([x,low+u*(high-low)-.39-2.76*(1-Math.sqrt(1-(1-u)**2)),(13.6-7.08*u)*a])
   }
   s.line(curve,.211,ash,STONE)
  }
  if(i===bays)continue
  const m=x+bay*.5
  pointed(s,m,2.27,12.96*a,4.85,8.59,.126,3)
  s.box(m,11.73,12.64*a,7,.93,.732)
  s.box(m,12.09,12.64*a,7,.178,1.048,ash,light)
  s.link([x,11.85,a*12.916],[x,13.631,a*6.18],.151,ash,STONE)
 }
}

function gallery(s){
 for(const [y,h] of [west.gallery,west.belfry]){
  for(const a of both){
   s.box(a*1.68,y+h*.5,-.456,2.64,h,.213,ash,shadow)
   pointed(s,a*1.68,y,.045,2.64,h,.127)
  }
  s.place(bevel,0,y+h*.5,-.181,.744,h,.779)
  for(const a of both)s.box(a*3.29,y+h*.5,-.153,.638,h,.709)
 }
 for(const [y,h] of [[5.56,11.16],[12.277,2.414],[22.6,1.829],[31.64,2.194]]){
  s.place(bevel,0,y,-.284,8.32,h,.623)
 }
 for(const y of [10.64,11.24,13.17,21.96,23.13,30.82,31.78,32.74]){
  s.box(0,y,.073,8.71,.203,.479,ash,light)
 }
 for(let j=-1;j<=1;j++){
  s.box(j*1.92,34.17,-.39,1.6,2.629,.79)
  s.post(j*1.92,35.49,-.43,.9,2.63,ash,STONE,.026,8)
 }
}

function porch(s){
 s.box(0,2.155,.017,4.58,4.31,.148,ash,shadow)
 for(const j of [0,2,4,5]){
  const {radius,depth,rise}=archivolt(j)
  s.arc(0,0,depth,radius*2,west.spring,rise,.147,ash,j%2?light:STONE,7)
  for(const side of both)s.post(radius*side,0,depth,.184,west.spring,ash,STONE,1,8)
 }
 s.box(0,4.272,.59,6.59,.227,1.232,ash,light)
}

function steeple(s){
 const r=4.32,h=18.32
 s.post(0,31.97,0,r,h,ash,STONE,.008,8)
 for(let i=0;i<8;i++){
  const a=i*PI/4
  s.link([r*sin(a),31.97,r*cos(a)],[0,50.29,0],.069,ash,light)
 }
 for(let j=2;j<18;j+=2)s.post(0,31.97+j*h/18,0,r*(1-j/18)+.087,.126,ash,light,1,8)
 metal(s,0,50.29,0,1.12)
}

function eye(s,y,r,n){
 s.ring(0,y,.273,r,.081*r,ash,light,36)
 s.ring(0,y,.269,r*.342,.028*r,ash,light,36)
 for(let j=0;j<n;j++){
  const a=j*TAU/n,b=a+PI/n
  s.link([.32*r*cos(a),y+.32*r*sin(a),.233],[.941*r*cos(a),y+.941*r*sin(a),.233],.027*r,ash,light)
  s.ring(.69*r*cos(b),y+.69*r*sin(b),.247,.174*r,.024*r,ash,light,12)
 }
}

export function elevation(s){
 s.at(0,0,0,-PI/2,()=>{
  for(const a of both)s.at(a*west.axes,0,-west.axle,0,()=>{
   steeple(s)
   for(let j=0;j<4;j++)s.at(0,0,0,j*PI/2,()=>{
    s.at(0,0,4.21,0,()=>gallery(s))
    if(j===0)s.at(0,0,4.4,0,()=>porch(s),west.side)
    const u=3.83
    s.place(bevel,u,15.97,u,1.381,31.94,1.381)
    for(const y of [5.46,10.63,16.81,22.51,27.35,31.68])s.box(u,y,u,1.92,.287,1.92,ash,light)
    tip(s,u,31.9,u,.93,6.57)
   })
  })
  s.place(bevel,0,12.08,-.76,12.18,24.16,1.231)
  for(const y of [10.65,11.28,13.48,23.43,24.24])s.box(0,y,.094,12.62,.277,.708,ash,light)
  for(let j=0;j<16;j++)s.box(0,24.449+.418*j,-.26,12.5-.783*j,.426,.782)
  for(const a of both)s.link([0,31.04,.471],[a*6.25,24.33,.471],.179,ash,light)
  metal(s,0,31.07,.291,1.58)
  eye(s,...west.rose,12)
  eye(s,...west.crown,8)
  porch(s)
 })
}
