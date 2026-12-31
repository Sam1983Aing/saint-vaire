// Project a world box onto the west wall. The maximum shift from the
// centre of the projection occurs at one of the near corners. Inset each
// screen from the actual masonry and keep every box that crosses an edge.
export function facade(eye,open=false){
 const cx=eye.x,cy=eye.y,cz=eye.z
 const d=.26-cx
 return (x,y,z,w,h,b)=>{
  if(x-w<1.29)return false
  const depth=x-cx,f=d/depth,k=d/(depth-w)
  const q=f*(z-cz),p=f*(y-cy)
  const lateral=k*(b+Math.abs(q)*w/d)
  const edge=Math.abs(cz+q)
  if(edge+lateral>13.76)return false
  const vertical=k*(h+Math.abs(p)*w/d)
  const floor=cy+p-vertical
  if(floor<-.408)return false
  // During the approach, leave the full width of the door and its
  // lintel clear. Test the closest box edge, even as the doors swing.
  if(open&&floor<4.57&&edge-lateral<2.38)return false
  const top=cy+p+vertical
  return top<23.65||(top<31.53&&edge-lateral>6.64)
 }
}
