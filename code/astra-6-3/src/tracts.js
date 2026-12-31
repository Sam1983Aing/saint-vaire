import * as T from 'three'
import {scene,time} from './base.js'
import {facade} from './screening.js'

// Both grids are immutable. Lay the index spans out once, by bearing
// from the west door. Keep the seam behind the direction of approach.
// Changing the draw range never updates a buffer or splits a draw.
export function tracts(surface,cols,rows,city=false){
 const g=surface.geometry,index=g.index,grid=index.array.slice(),p=g.attributes.position
 const side=city?16:12,tiles=[],frustum=new T.Frustum(),pv=new T.Matrix4()
 const v=new T.Vector3(),near=new T.Vector3(21,0,0)
 for(let j=0;j<rows;j+=side)for(let i=0;i<cols;i+=side){
  const area=new T.Box3(),end=Math.min(cols,i+side),last=Math.min(rows,j+side)
  for(let y=j;y<last;y++){
   const start=y*cols*6
   for(let x=start+6*i;x<start+6*end;x++)area.expandByPoint(v.fromBufferAttribute(p,grid[x]))
  }
  area.min.y=Math.min(area.min.y,city?-.82:-4.74)
  area.max.y=Math.max(area.max.y,city?.114:-4.72)
  area.expandByScalar(.155)
  const ctr=area.getCenter(new T.Vector3()),half=area.getSize(new T.Vector3()).multiplyScalar(.5)
  const empty=city&&area.distanceToPoint(near)>174.14
  const x=ctr.x-21,z=ctr.z
  const order=city?Math.max(0,-x-25)+Math.abs(z)*.76:Math.atan2(z+.46*x,x-.46*z)
  tiles.push({area,ctr,half,empty,i,end,j,last,order})
 }
 let out=0
 tiles.sort((a,b)=>a.order-b.order)
 for(const o of tiles){
  o.first=out
  for(let k=o.j;k<o.last;k++){
   const start=(k*cols+o.i)*6,end=(k*cols+o.end)*6
   index.array.set(grid.subarray(start,end),out)
   out+=end-start
  }
  o.after=out
 }
 const previous=scene.onBeforeRender
 scene.onBeforeRender=function(renderer,stage,lens,target){
  previous.call(this,renderer,stage,lens,target)
  if(!surface.visible)return
  frustum.setFromProjectionMatrix(pv.multiplyMatrices(lens.projectionMatrix,lens.matrixWorldInverse))
  const cover=time.value>12.1&&time.value<20.91&&lens.position.x< -3?facade(lens.position):null
  function visible({empty,area,ctr,half}){
   const keep=(!empty&&frustum.intersectsBox(area)&&
    (!cover||!cover(ctr.x,ctr.y,ctr.z,half.x,half.y,half.z)))?1:0
   return keep
  }
  let a=0,b=tiles.length-1
  while(a<=b&&!visible(tiles[a]))a++
  while(b>a&&!visible(tiles[b]))b--
  if(b<a)g.setDrawRange(0,0)
  else g.setDrawRange(tiles[a].first,tiles[b].after-tiles[a].first)
 }
}
