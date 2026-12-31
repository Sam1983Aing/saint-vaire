import * as T from 'three'
import {PI,cos,sin,mesh,V} from './base.js'

// A closed portfolio. Sweep the two rolled edges over a rounded
// rectangle. The boards meet in the channel halfway up the fore-edge.
function board(){
 const profile=[
   [1.76,0],[1,0],[.86,-.012],[.805,-.035],[.73,-.016],[.605,.02],[.53,.034],[.445,.013],
   [.32,-.006],[.21,-.043],[.11,-.116],[.035,-.213],[0,-.334],[.031,-.435],
   [.11,-.498],[.27,-.541],[.33,-.57],[.33,-.643],[.175,-.67],[.071,-.73],[.019,-.8],
   [.009,-.866],[.044,-.959],[.103,-1.028],[.208,-1.086],[.34,-1.105],[1.76,-1.105]]
 // One leather joint closes over the left edge, with enough slack for the boards to open.
 const back=profile.map(([d,y],i)=>{
  if(i===0||i===profile.length-1)return [d,y]
  if(i<6)return [[0,0],[1.45,.033],[1.24,.056],[1.05,.071],[.92,.074],[.76,.076]][i]
  const a=(i-6)*PI/(profile.length-8)
  return [.62-.77*sin(a),-.514+.59*cos(a)]
 })
 const pos=[],norm=[],coords=[],faces=[]
 const rx=78,rz=61.5,r=2.15,steps=14,count=4*(steps+1)
 for(let j=0;j<profile.length;j++){
  const previous=Math.max(0,j-1),next=Math.min(j+1,profile.length-1)
  for(let k=0;k<4;k++){
   const x0=(k===0||k===3?1:-1)*(rx-r),z0=(k<2?1:-1)*(rz-r)
   for(let i=0;i<=steps;i++){
    const angle=(k+i/steps)*PI/2,X=cos(angle),Z=sin(angle)
    const bound=Math.max(0,-X)**3
    const at=(i,k)=>profile[i][k]+(back[i][k]-profile[i][k])*bound
    const d=at(j,0),y=at(j,1),side=at(previous,1)-at(next,1),up=at(previous,0)-at(next,0)
    const x=x0+(r-d)*X,z=z0+(r-d)*Z
    pos.push(x,y,z)
    if(j===0||j===profile.length-1)norm.push(0,j?-1:1,0)
    else norm.push(...V(X*side,up,Z*side).normalize().toArray())
    coords.push(.5+x/(2*rx),.5-z/(2*rz))
    if(j){
     const a=k*(steps+1)+i,b=(a+1)%count,o=(j-1)*count
     faces.push(o+a,o+b,o+a+count,o+a+count,o+b,o+b+count)
    }
   }
  }
 }
 // Use an explicit centre on each face to avoid degenerate triangles at corners.
 for(const k of [0,1]){
  const base=k*count*(profile.length-1),id=pos.length/3
  pos.push(0,-1.105*k,0);norm.push(0,1-2*k,0);coords.push(.5,.5)
  for(let i=0;i<count;i++){
   const x=base+i,z=base+(i+1)%count
   faces.push(id,k?x:z,k?z:x)
  }
 }
 const g=new T.BufferGeometry()
 for(const [key,data,size] of [['position',pos,3],['normal',norm,3],['uv',coords,2]])g.setAttribute(key,new T.Float32BufferAttribute(data,size))
 g.setIndex(faces)
 return g
}
export const bookVertex=`
 varying vec2 v;
 varying vec3 world,axis;
 varying float thickness;
 void main(){
   v=uv;axis=normal;thickness=-position.y;
   world=(modelMatrix*vec4(position,1.)).xyz;
   gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }`
export function support(parent,material){
 return mesh(board(),material,parent,62,-.19,-34)
}
