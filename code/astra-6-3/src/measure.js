// Coordinates in metres. The engraving, luminous forms and built work
// use the same stations. Vertical measurements start at the nave floor.
export const west={
 axes:10.25,axle:4.24,side:.715,
 rose:[18.45,4.53],crown:[26.54,1.54],
 gallery:[13.48,8.29],belfry:[23.47,7.08],
 hoods:6,jambs:3,stairs:6,
 spring:4.31,glass:[14.35,4.85,8.59]
}
export function archivolt(j){
 return {radius:2.29+j*.448,depth:.04+j*.264,rise:2.98+j*.496}
}
export const volumeDepth='float volumeDepth(float id,float at){return smoothstep(2.19+.14*id,3.46+.26*id,at);}'
export const carvingStation=j=>2.767+.747*j
export const seats=Array.from({length:20},(_,i)=>9.42+i*1.779)

