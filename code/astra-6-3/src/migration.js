import {cos,sin,clamp} from './base.js'
// Times of closest approach, offsets across the stream, height and turn.
// The two asymptotes are straight flight either side of the bank.
export const flock=[
 [15.28, 3.48, .21,5.31,1.2],
 [15.42,-1.26,-.43,4.29,4.7],
 [15.47, 1.74, .48,4.98,3.6],
 [15.71,  .33,-.21,4.68,2.9],
 [15.78, 5.73,-.64,4.08,1.9],
 [15.89,-4.14,-2.47,4.32,5.1],
 [16.03, 2.19,-1.27,5.22,.65]
]
export function passage(t,i){
 const [at,depth,dy,b,phase]=flock[i],r=t-at
 const h=Math.sqrt(.31+r*r),bend=b*(h-Math.sqrt(.31))
 const a=1.67*r+phase
 const x=-65.13+.79*depth+10.72*r+bend
 // Start outside the long phone view too. Use the derivatives of the same
 // arrival curve for the heading and bank, including during a reverse seek.
 const e=clamp((14.86-t)/3.46),d=19.5
 const away=d*e*e*e*(10-15*e+6*e*e)
 const extra=d/3.46*30*e*e*(1-e)*(1-e)
 const slow=-d/(3.46*3.46)*60*e*(1-e)*(1-2*e)
 const z=58.32-.6*depth+11.69*r-.826*bend-away
 const y=45.68+dy-2.8*r-.57*r*r+.38*sin(a)
 const u=b*r/h,m=b*.31/(h*h*h)
 const vx=10.72+u,vz=11.69-.826*u+extra,vy=-2.8-1.14*r+.6346*cos(a)
 const speed=Math.hypot(vx,vz)
 const bank=Math.atan2((m*(vz+.826*vx)-slow*vx)/speed,9.81-1.14-1.06*sin(a))
 return {x,y,z,vx,vy,vz,bank,phase}
}
