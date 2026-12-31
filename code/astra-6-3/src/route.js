import {camera,rad,sin,cos,clamp,mix,ease,PI} from './base.js'
// A monotone cubic on each channel preserves the tangent through a key without crossing a stop.
export function sample(rows,t){
 let i=0
 while(i<rows.length-2&&t>rows[i+1][0])i++
 let a=rows[i],b=rows[i+1],dt=b[0]-a[0],s=clamp((t-a[0])/dt)
 const tangent=(i,k)=>{
  if(i===0||i===rows.length-1)return 0
  const a=rows[i-1],b=rows[i],c=rows[i+1]
  const u=(b[k]-a[k])/(b[0]-a[0]),v=(c[k]-b[k])/(c[0]-b[0])
  return u*v<=0?0:2*u*v/(u+v)
 }
 return a.slice(1).map((v,k)=>mix(v,b[k+1],s*s*(3-2*s))+s*(1-s)*dt*((1-s)*tangent(i,k+1)-s*tangent(i+1,k+1)))
}
// Time, sightline centre, yaw from south, downward pitch, vertical span, lens and portrait width.
const track=[
 [0,62,0,-29,7,76,153,24,173],
 [.85,58,1.75,-25,12,69,143,26,169],
 [1.8,48,8,-15,26,52,124,31,154],
 [2.9,35,15,-2,39,33,97,35,121],
 [4.14,25,19,0,49,19,82,37,96],
 [5.1,22,21,0,54,14,78,37,84],
 [6.101,18.7,21.45,0,56,11.9,77.57,38,79.3],
 [7.23,8,8.97,2,48,9,38,44,50],
 [8.32,2,14,4,41,4.7,25,46,35],
 [9.4,2,24,6,51,2,22,43,31],
 [10.6,3,34,4,66,-2,31,42,39],
 [11.9,9,24,0,72,4,72,39,65],
 [13.15,17,22,0,61,13,78,39,83],
 [15.5,13,23,0,53,11,83,40,83],
 [16.6,9,22.5,0,57,9,77,43,73],
 [18,5,18,0,74,4,54,48,55],
 [19.6,1,9,0,85,-8,27,55,31],
 [20.8,0,4,0,90,-7,12,62,14],
 [21.8,3,2.7,0,90,-3,6.2,71,5.8],
 [22.8,11,3.1,0,90,-6,9,71,6],
 [24.7,22,6,0,90,-15,16,74,8.5],
 [27,33,6.1,0,90,-12,18,72,10],
 [29.5,45,4,0,90,-8,16,66,9],
 [31.6,53,5,0,90,-12,14,62,9],
 [33,54,7,0,90,-22,14,68,9],
 [34.5,53,12,0,90,-50,18,78,10],
 [36,49,16,0,90,-80,22,80,12],
 [37.8,48,16,0,190,-84,22,80,12],
 [39.3,41,11,0,270,-48,18,76,11],
 [42,35,6.8,0,270,-13,19,68,11],
]
// Beyond the square, eye height and gaze are independent. Looking up must not lift a visitor off the floor.
const walk=[
 [18.45,-44.3,15.4,10.3,78,1],
 [19.2,-31,6.5,3.64,82,-7],
 [20,-18.14,2.13,.87,87.6,-12],
 [20.85,-8.85,1.39,.24,89.7,-9],
 [21.58,-3.35,1.54,.01,90,-6.5],
 [22.19,.68,1.69,0,90,-4.6],
 [23.21,6.25,1.71,0,90,-9.35],
 [24.92,13.4,1.77,0,90,-16.25],
 [26.1,19.14,1.788,0,90,-8.1],
 [27.46,24.59,1.727,0,90,22.62],
 [27.89,25.72,1.729,0,90,27.53],
 [28.45,27.31,1.713,0,90,22.4],
 [30.04,35.37,1.72,0,90,-10.52],
 [31.65,42.65,1.72,0,90,-15.2],
 [33,45.71,1.73,0,90,-23.3],
 [34.6,47.22,1.74,0,90,-54],
 [35.52,47.53,1.74,0,93,-75],
 [36.47,47.64,1.74,0,126,-83.45],
 [37.55,47.64,1.74,0,181,-84.6],
 [38.71,47.64,1.74,0,239,-76.25],
 [39.84,47.64,1.74,0,267,-48],
 [42,47.64,1.74,0,270,-14.6],
]
export function aisleTime(t){
 // Ease into the brass plan, leave enough time to recognize it and catch
 // the original tilt at the altar. The slope stays above 0.37 throughout.
 if(t<=24.5||t>=31.85)return t
 return t+.445*ease(24.5,26.66,t)-.88*ease(26.66,28.76,t)+.435*ease(28.76,31.85,t)
}
// Ease the push into the masonry. Average the camera parameters over a
// symmetric interval, never the image. A scrub has the same tangent in
// either direction since this filter has no memory of past frames.
function miniature(t){
 const point=sample(track,t)
 if(t<=5.95||t>=9.05)return point
 const radius=.51*ease(5.95,6.93,t)*(1-ease(8.42,9.05,t))
 let sum=1
 for(let i=1;i<8;i++){
  const f=i/8,w=.5+.5*cos(PI*f)
  const a=sample(track,t-radius*f),b=sample(track,t+radius*f)
  for(let j=0;j<point.length;j++)point[j]+=(a[j]+b[j])*w
  sum+=2*w
 }
 return point.map(k=>k/sum)
}
function shot(t,aspect){
 t=aisleTime(t)
 let [cx,cy,cz,yaw,pitch,span,fov,wide]=miniature(t)
 const narrow=1-ease(.59,1.57,aspect)
 // Round the transition between horizontal and vertical framing to keep the dolly smooth at square ratios.
 const page=1-ease(.14,1.8,t)
 const portrait=mix(narrow,1-ease(1.12,1.37,aspect),page)*(1-ease(11.8,16.65,t))
 // Keep both terminal crosses below the sheet edge until the camera
 // descends. A narrow device is already high enough to clear it.
 pitch+=5.82*ease(.748,1.125,aspect)*ease(3.22,5.94,t)*(1-ease(6.42,7.89,t))
 // Follow the near corner as the rose opens behind it. At portrait
 // widths keep the same stone, with the tower centred further in shot.
 const lift=ease(6.41,8.69,t)*(1-ease(8.69,10.91,t))
 const cut=lift*lift
 cx+=(3.12-.68*narrow)*cut
 cz+=(1.58+1.16*narrow)*cut
 cy+=.73*cut
 yaw+=3.1*cut
 span*=1-.246*lift
 wide*=1-.42*lift
 fov-=3.91*cut
 const widthAtHeight=(wide+9.8*page)/aspect
 const radius=span*.196
 const join=clamp(1-Math.abs(span-widthAtHeight)/radius)
 span=mix(span,Math.max(span,widthAtHeight)+radius*.25*join*join,portrait)
 const mid=ease(.61,1.,aspect)*(1-ease(1.15,1.48,aspect))
 span*=1+.104*lift*mid
 cx+=1.46*page*portrait
 cy+=2.82*ease(10.38,11.44,t)*(1-ease(11.65,12.55,t));
 cy+=narrow*ease(22,24,t)*.26
 // The short-window adjustment is fixed for each viewport, even with
 // hidden controls. Ease back to the same flight as the paper folds.
 const inset=(camera.userData.trim||0)*page
 span/=1-inset
 const d=span*.5/Math.tan(rad(fov*.5)),a=rad(yaw),b=rad(pitch)
 let px=cx-d*sin(a)*cos(b),py=cy+d*sin(b),pz=cz+d*cos(a)*cos(b)
 const shift=span*.5*inset
 px-=shift*sin(a)*sin(b);py-=shift*cos(b);pz+=shift*cos(a)*sin(b)
 if(t>18.45){
  const k=ease(18.45,19.74,t)
  const [x,y,z,turn,gaze]=sample(walk,t)
  // Step back briefly as each narrow frame approaches a foreground landmark.
  const phone=1-ease(.46,.88,aspect)
  const [retreat]=sample([[18.45,0],[20.15,1.65],[21.25,2.53],[23.7,0],[25.24,0],[27.96,2.53],[29.32,1.68],[31.64,2.89],[33.8,3.41],[36.3,0]],t)
  px=mix(px,x-phone*retreat,k);py=mix(py,y,k);pz=mix(pz,z,k)
  pitch=mix(pitch,gaze,k);yaw=mix(yaw,turn,k)
 }
 // A small pan about the eye keeps the two visible rims clear of the
 // phone edge. It finishes before we rise above the tower shoulder.
 const portraitPan=ease(7.49,8.86,t)*(1-ease(8.86,10.21,t))
 const reframe=portraitPan*(1-ease(.63,1.37,aspect))
 yaw-=Math.atan(.378*reframe*aspect*Math.tan(rad(fov*.5)))*180/PI
 fov+=ease(11.8,16.65,t)*narrow*mix(29,15,ease(18,21.9,t))
 fov+=(1-ease(.46,.94,aspect))*ease(19.24,21,t)*(1-ease(33.44,35.6,t))*6.31
 return [px,py,pz,yaw,pitch,fov,mix(Math.max(.15,.052*d),.056,ease(16.5,21,t))]
}

// A symmetric exposure in space around the authored eye and the look.
// After the map has opened, progressively shorten the interval so the
// descent settles into the original walk exactly at the doorstep.
function flight(t,aspect){
 const centre=shot(t,aspect)
 if(t<=10.15||t>=21.15)return centre
 const reach=(.643-.281*ease(13.55,15.13,t)+.082*ease(16.04,18.9,t))*ease(10.15,11.68,t)*(1-ease(19.66,21.15,t))
 let mass=1
 for(let j=1;j<9;j++){
  const f=j/9,w=.5+.5*cos(PI*f)
  const a=shot(t-f*reach,aspect),b=shot(t+f*reach,aspect)
  for(let i=0;i<centre.length;i++)centre[i]+=w*(a[i]+b[i])
  mass+=2*w
 }
 return centre.map(k=>k/mass)
}
export function pose(t,dx,dy){
 const [x,y,z,yaw,pitch,fov,near]=flight(t,camera.aspect)
 camera.position.set(x,y,z)
 camera.rotation.set(rad(clamp(dy-pitch,-89.9,89.9)),rad(dx-yaw),0,'YXZ')
 camera.fov=fov
 camera.near=near
 camera.far=2200
 camera.updateProjectionMatrix()
 return -pitch
}
