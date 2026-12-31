import {seed} from './base.js'
import {STONE,OAK,GLASS,warm} from './mason.js'
const S=[-1,1],iron=0x34302e,oak=0x55362c
const paint=[0x456452,0x324550,0x683b2a,0x466471,0x955338,0x747960]
function porch(s,u,z,colour){
 s.box(u,.111,z+.21,1.354,.217,.566,warm,STONE)
 s.box(u,2.135,z+.129,.847,.217,.038,0x203135,GLASS)
 for(let i=-2;i<=2;i++)s.box(u+.145*i,2.135,z+.169,.024,.236,.039,colour,OAK)
 s.box(u,1.973,z+.148,1.006,.092,.111,oak,OAK)
 for(const side of S){
  const x=u+side*.42
  s.box(x,1.067,z+.143,.089,1.736,.064,colour,OAK)
  s.box(u+side*.203,1.063,z+.146,.308,1.529,.039,colour,OAK)
 }
 for(const y of [.326,1.107,1.867])
  s.box(u,y,z+.157,.897,.106,.067,oak,OAK)
 s.box(u+.296,1.162,z+.195,.121,.195,.018,iron,OAK)
 s.orb(u+.296,1.164,z+.247,.056,.057,.072,0xc99854,STONE,6)
 s.box(u,2.403,z+.075,1.427,.136,.322,0xac8461,STONE,.91)
}

export function joinery(s,x,z,w,d,h,stories,cols,frame){
 const state=s.rand
 const R=s.rand=seed(Math.trunc(523643*x+65749*z))
 const pick=()=>paint[Math.floor(paint.length*R())]
 const trim=pick(),leaf=R()>.5?trim:pick()
 const f=d*.5,bay=w/cols,floor=h/stories
 const shutters=!frame&&R()>.203
 const weather=R()>.5?0xbd997a:0xcfaf8b
 if(frame)s.box(w*.5-.053,h*.5,f+.059,.157,h,.157,oak,OAK)
 s.box(0,h-.463,f+.069,w,.107,.254,frame?oak:weather,frame?OAK:STONE,.84)
 for(let j=0;j<stories;j++){
  const y=j*floor+floor*.56
  for(let i=0;i<cols;i++){
   const u=bay*(i+.5)-w*.5
   if(!j&&i===(cols>>1)){
    porch(s,u,f,leaf)
    continue
   }
   // The lip above the frame runs beyond the jambs and shields the glass.
   s.box(u,y+.793,f+.07,1.442,.123,.252,frame?oak:weather,frame?OAK:STONE,.89)
   if(frame){
    for(const a of S)s.box(u+a*.542,y,f+.091,.082,1.37,.111,0x985d3d,OAK)
   }else if(shutters&&bay>2.19&&j&&R()>.119){
    for(const a of S){
     const turn=.15+.574*R()
     s.at(u+a*.61,y,f+.104,-a*turn,()=>{
      s.box(a*.195,0,0,.399,1.393,.06,trim,OAK)
      s.box(a*.195,0,.034,.296,1.194,.017,trim,OAK,.756)
      for(const k of S)s.box(a*.169,k*.459,.053,.291,.041,.022,iron,OAK)
     })
    }
   }else for(const a of S)s.box(u+a*.601,y,f+.036,.104,1.53,.148,weather,STONE,.89)
  }
 }
 s.rand=state
}
