import {PI,cos,sin} from './base.js'
import {ash,STONE,bevel} from './mason.js'
import {first,bays,bay,end} from './engraving.js'
import {west,seats} from './measure.js'

// The red plate becomes the low stonework, including the eastern curve,
// the foot of each column and the stair nosings. No overlapping room box.
export function footings(s){
 const band=51,shade=52
 function block(x,y,z,w,h,d,kind=STONE){s.place(bevel,x,y,z,w,h,d,ash,kind)}
 for(let j=0;j<west.stairs;j++){
  const x=-4.78+j*.456,w=32.41-.31*j,h=.093*(j+1)
  block(x+.23,h*.5,0,.462,h,w)
  block(x+.029,h+.018,0,.141,.044,w+.031,band)
 }
 for(let sign of [-1,1]){
  const z=sign*west.axes
  block(4,.19,z,8.4,.38,8.38)
  block(4,.433,z,8.58,.132,8.47,band)
  // Leave the centre open for the spiral stair.
  for(const a of [-1,1]){
   block(4,.994,z+3.567*a,7.19,1.04,.825)
   block(.72,1.08,z+2.79*a,1.09,1.22,1.423)
   for(const x of [.474,7.537]){
    block(x,1.26,z+a*3.633,1.814,2.51,1.962)
    block(x,2.54,z+a*3.633,1.907,.16,2.05,band)
   }
  }
  s.post(4,.46,z,2.779,.58,ash,shade,1,16)
  s.post(4,1.01,z,.64,.78,ash,band,1,12)
  for(let i=0;i<15;i++)s.at(4,1.031,z,2*PI*i/15,()=>{
   block(0,.016*i,1.51,.162,.065,2.03,band)
  })
  for(const a of [3.32,5.2,7.64,12.62])block(.23,1.07,sign*a,2.72,2.14,1.37)
  for(let j=0;j<=bays;j++){
   const x=first+j*bay,p=sign*13.87
   block(x,.189,p,1.78,.378,2.77)
   block(x,.423,p,1.75,.122,2.682,band)
   block(x,1.49,p,1.429,2.047,2.328)
   block(x,2.572,p,1.527,.133,2.49,band)
   s.post(x,0,sign*6,.996,.27,ash,band,1,12)
   s.post(x,.26,sign*6,.96,.55,ash,STONE,.87,12)
   s.post(x,.78,sign*6,.782,1.1,ash,STONE,1,12)
   for(let k=0;k<8;k++){
    const a=k*PI/4
    s.post(x+.721*sin(a),.35,6*sign+.721*cos(a),.158,1.48,ash,STONE,1,6)
   }
   s.post(x,1.77,sign*6,.994,.22,ash,band,1,12)
   if(j<bays){
    block(x+3.5,.507,12.64*sign,bay-.23,1.014,.867)
    block(x+3.5,1.087,12.64*sign,bay-.14,.148,1.166,band)
    block(x+3.5,1.632,12.64*sign,bay-.32,.95,.621)
    block(x+3.5,2.187,12.64*sign,bay-.42,.16,.844,band)
   }
  }
  for(const x of seats){
   block(x,.338,sign*3.49,.506,.625,3.24,shade)
   block(x-.245,.872,sign*3.49,.116,.735,3.246)
  }
 }
 for(let j=0;j<8;j++)s.at(end,0,0,(j+.5)*PI/8,()=>{
  block(0,.964,12.34,4.95,1.928,.715)
  block(0,2.027,12.34,5.035,.156,.916,band)
  s.post(0,0,12.92,.541,2.49,ash,STONE,1,8)
 })
 for(let j=0;j<5;j++){
  const x=49+j*.386
  block((x+61)*.5,j*.16+.082,0,61-x,.165,10.52-j*.398,shade)
  block(x-.042,.145+j*.16,0,.113,.064,10.52-j*.398,band)
 }
 block(54.21,1.52,0,1.67,1.404,5.45)
 block(54.21,2.31,0,1.99,.204,5.93,band)
}
