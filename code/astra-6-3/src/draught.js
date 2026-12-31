import {west,archivolt,carvingStation} from './measure.js'

// Details of the stone jamb and oak leaves, drawn in metres. Use an
// opaque reserve behind each carving to interrupt the masonry courses.
export function drawDoors(D,ink,thin,ivory,needle){
 const {g,rect,circle,path,line,flower,arch}=D
 const dark='#493525',lineTone='#694727'
 function figure(x,style){
  g.save();g.translate(x,.768);g.scale(1.015,1.015)
  rect(-.337,-.76,.674,.76,.054,ink,'#ead6ac')
  for(let j=-1;j<=1;j++)arch(.212*j,-.689,.168,.379,.121,.038,lineTone)
  for(let y of [-.187,-.086,.064,.143])rect(-.389,y,.778,.073,.045,ink,ivory)
  // Mantle, edge of the tunic, feet and the turn of the hood.
  for(let s of [-1,1])rect(s*.117-.066,.204,.144,.095,.034,dark,thin)
  path([[-.286,.253],[-.223,1.146],[-.31,1.631],[-.204,1.783],[-.074,1.86],[.064,1.867],[.216,1.776],[.318,1.617],[.229,1.205],[.269,.82],[.302,.277],[.112,.235],[-.02,.288],[-.113,.242]],.051,ink,ivory,true)
  path([[.161,1.76],[.309,1.604],[.219,1.171],[.293,.27],[.154,.302],[.142,.993],[.007,1.201]],.031,thin,'#bca27d',true)
  for(let i=-1;i<=1;i++)path([[i*.126,.301],[i*.08-.05,.63],[i*.062,.972],[.13,1.207]],.026,lineTone)
  path([[-.236,1.72],[-.287,1.312],[-.195,1.204],[.089,1.47],[.008,1.552],[-.142,1.48],[-.089,1.69]],.04,ink,ivory)
  path([[.064,1.783],[.29,1.448],[.216,1.29],[-.051,1.475],[.048,1.571],[.173,1.507]],.04,dark,ivory)
  const d=style%2?.032:-.031
  circle(d,2.067,.228,.041,dark,'#cfb88e')
  path([[d-.138,2.113],[d-.077,2.211],[d+.131,2.15],[d+.118,1.974],[d+.017,1.866],[d-.091,1.917]],.038,ink,ivory,true)
  for(const sign of [-1,1]){
   line(d+sign*.023,2.088,d+sign*.088,2.093,.019)
   circle(d+sign*.056,2.057,.016,.011,ink,ink)
  }
  path([[d,2.078],[d-.017,2.016],[d+.01,2.011]],.015,lineTone)
  line(d-.04,1.977,d+.035,1.977,.018)
  if(style%2===0)path([[d-.118,2.009],[d-.039,1.947],[d+.113,2.002],[d+.077,1.864],[d-.017,1.802],[d-.087,1.904]],.018,ink,'#ad8966',true)
  if(style===0||style===3){
   rect(-.124,1.257,.246,.363,.044,ink,'#ecd19e')
   line(0,1.31,0,1.558,.032);line(-.078,1.48,.079,1.48,.034)
  }else if(style===2){
   line(.212,.27,.212,2.052,.046);circle(.267,2.126,.081,.04,ink,ivory)
  }
  for(let y of [2.57,2.67,2.801])rect(-.364,y,.728,.099,.04,ink,ivory)
  for(let a of [-1,0,1])path([[a*.25-.081,2.94],[a*.25,3.34],[a*.25+.081,2.94]],.035,ink,ivory)
  g.restore()
 }
 for(let j=-1;j<=1;j++){
  const k=j?west.side:1
  g.save();g.translate(j*west.axes,0);g.scale(k,k)
  for(let a=west.hoods-1;a>=0;a--){
   const {radius:R,rise:r}=archivolt(a),h=west.spring
   arch(0,0,2*R,h,r,.087,ink,'#5e382515')
   arch(0,0,2*R-.31,h,r-.21,.042,lineTone)
   for(const s of [-1,1]){
    for(let i=1;i<13;i++){
     const t=i/13
     const z=1-t*t,y=t*(1.1-.1*t)
     line(s*(R-.43)*z,h+(r-.484)*y,s*R*z,h+r*y,.035,thin)
    }
    for(let y of [.2,.71,.806,3.86,4.17,4.33])line(s*(R-.18),y,s*(R+.18),y,.052)
   }
  }
  for(let s of [-1,1]){
   const x=s*4.91
   rect(x-.376,0,.752,9,.078,ink,ivory)
   for(let i of [-1,1])line(x+i*.222,0,x+i*.222,9.04,.077)
   for(let y of [1.3,4.41,7.56,8.9])rect(x-.51,y,1.02,.208,.05,ink,ivory)
   needle(x,9,1.01,4.18)
   rect(s===1?0:-2.22,0,2.22,4.41,.099,ink,'#4b241438')
   if(!j){
    for(let a of [0,1]){
     const b=s*(.59+1.044*a)
     for(let u of [.779,2.124,3.566]){
      rect(b-.397,u-.522,.794,1.044,.055,dark,'#6f381d23')
      circle(b,u,.246,.041,ink)
      for(let i=0;i<6;i++)circle(b+.119*Math.cos(i*1.0472),u+.119*Math.sin(i*1.0472),.082,.027,lineTone)
     }
    }
    circle(s*.279,1.718,.132,.059,ink,ivory)
    for(let u of [.241,1.431,2.83,4.203]){
     line(s*.494,u,s*2.19,u,.09,dark)
     for(let a of [-1,1])line(s*1.79,u,s*1.19,u+a*.29,.051,dark)
    }
    for(let a=0;a<west.jambs;a++)figure(s*carvingStation(a),a+(s>0?1:0))
   }else for(let i=1;i<8;i++)line(s*i*.274,.109,s*i*.274,4.32,.054)
  }
  flower(0,5.59,1.04,8,.045)
  for(let y of [0,.249])path([[-4.71,4.67+y],[0,10.11+y],[4.71,4.67+y]],.106)
  g.restore()
 }
 for(let j=0;j<west.stairs;j++){
  const w=32.41-.31*j
  rect(-w*.5,-(west.stairs-j)*.152,w,.125,.047,ink,'#92522e24')
  for(let i=1;i<17+j%2;i++){const x=i*w/(17+j%2)-w*.5,y=-(west.stairs-j)*.152;line(x,y,x,y+.125,.036)}
 }
}

// The leading in the large window revolves around twelve radial bars.
// Pointed links in the annulus alternate with round openings.
export function drawEye(D,x,y,r,n,ink){
 const {g,circle,line,path}=D
 g.save();g.translate(x,y)
 const u=Math.PI/n,w=.071*Math.min(1,r)
 circle(0,0,1.054*r,w*1.12,ink,'#83511911')
 circle(0,0,r,w*1.86);circle(0,0,.917*r,w)
 circle(0,0,.363*r,1.46*w);circle(0,0,.28*r,w,ink,'#6b3a2019')
 for(let i=0;i<n;i++){
  g.rotate(2*u)
  const a=Math.cos(u),b=Math.sin(u),mid=.69*r
  line(.33*r,0,.956*r,0,w*1.31)
  circle(.86*r,0,.057*r,w*.85);circle(.17*r,0,.061*r,w*.71)
  circle(1.044*r,0,.034*r,w)
  g.save();g.rotate(u)
  circle(mid,0,.174*r,1.34*w,ink,'#915f3e27')
  circle(mid,0,.131*r,w*.64)
  for(let k of [-1,1]){
   line(.34*r,0,.622*a*r,k*b*.622*r,w)
   path([[.517*r,0],[.595*r,.042*r*k],[mid,.047*r*k],[.76*r,0]],w*.6)
  }
  g.restore()
 }
 for(let i=0;i<36;i++){
  g.rotate(Math.PI/18);line(.93*r,0,1.017*r,0,w*.51)
 }
 g.restore()
}
