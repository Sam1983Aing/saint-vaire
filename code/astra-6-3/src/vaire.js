import {weatherMap} from './clouds.js'
import {paintWall} from './workshop.js'
import {quarry} from './quarry.js'
import {exposeCut} from './mason.js'
import {sight} from './sight.js'
import {makeRadiance} from './radiance.js'
import {makeCorona} from './corona.js'
import {makeAtmosphere} from './atmosphere.js'
import * as T from 'three'
import {scene,renderer,camera,V,time,PI,cos,sin,rad,clamp,mix,ease,u,tex} from './base.js'
import {drawPlate} from './engraving.js'
import {makeDesk} from './desk.js'
import {makeChurch} from './church.js'
import {bakeSun,movingSun} from './light.js'
import {makeTown} from './town.js'
import {makeNave} from './nave.js'
import {makePortal} from './portal.js'
import {makeInk} from './ink.js'
const ink=makeInk(),radiance=makeRadiance(),corona=makeCorona()
const printPlan=u(tex(drawPlate(1,1,30),8))
const nave=makeNave(printPlan),portal=makePortal()
const plots={value:null}
const desk=makeDesk(plots,printPlan),church=makeChurch(),town=makeTown()
plots.value=town.lots
const shadeBlocks=movingSun(church.flying)
const film=makeAtmosphere(()=>{desk.project();shadeBlocks()})
const whole=sight([church.exterior,church.inner,nave.inside,town.village,portal.saints,portal.statues,portal.frame,...portal.doors])
// Upload all materials and instance buffers once before the first click.
// Match the film target's format and sample count. Nothing here reaches the page.
function prepare(){
 // WebGL resets the background on restoration. Offscreen targets must
 // start with the same edge samples as their first upload.
 renderer.setClearColor(0xafd2d5)
 const target=new T.WebGLRenderTarget(8,8,{samples:4})
 const saved=[]
 pose(0,0,0)
 // Recreate the two fixed sun projections before computing paper contact.
 const prior=time.value
 time.value=0
 whole();exposeCut(0)
 town.update(0,false)
 quarry();paintWall();weatherMap();nave.bake()
 bakeSun([church.exterior,town.village])
 shadeBlocks(true)
 time.value=prior
 desk.prepare()
 town.prepare()
 scene.traverse(o=>{
  saved.push([o,o.visible,o.frustumCulled])
  o.visible=true;o.frustumCulled=false
 })
 try{
  renderer.setRenderTarget(target)
  renderer.render(scene,camera)
 }finally{
  renderer.setRenderTarget(null)
  for(const [o,v,c] of saved){o.visible=v;o.frustumCulled=c}
  target.dispose()
 }
}

// Keep navigation independent of geometry and clock time. Every seek starts
// from the authored camera pose, including after a free look or a cancelled drag.
const $=v=>document.querySelector(v)
const play=$('#play'),again=$('#again'),nav=$('nav'),canvas=$('canvas')
const query=new URLSearchParams(location.search)
let t=0,rate=0,tick=0,last=0,dx=0,dy=0,drag=null,hide=query.has('clean')
let interrupted=false,settle=null,baseElevation=0,direction=1
import {pose} from './route.js'
function render(x=t){
 time.value=t=clamp(x,0,42)
 if(interrupted)return
 if((window.devicePixelRatio||1)!==pixelRatio)return resize()
 const look=dx!==0||dy!==0
 exposeCut(t)
 baseElevation=pose(t,dx,dy)
 desk(t);ink(t);radiance(t);corona(t)
 church.update(t,look);town.update(t,look);nave.update(t);portal.update(t,look)
 film()
 nav.hidden=hide||t>.001||rate!==0
 again.hidden=hide||t<41.999||rate!==0
 canvas.style.cursor=drag?.moved?'grabbing':t>=22?'grab':t===0?'default':'pointer'
}
function unschedule(){last=0;cancelAnimationFrame(tick);tick=0}
function stop(){unschedule();rate=0;settle=null}
function release(){
 if(!drag)return
 const {id,pair}=drag
 drag=null
 for(const p of [id,pair?.id])if(p!=null&&canvas.hasPointerCapture(p))canvas.releasePointerCapture(p)
}
function scrub(x){stop();direction=1;dx=dy=0;render(x)}
function seek(x){release();scrub(x)}
function schedule(){if(!document.hidden&&!interrupted&&rate&&!tick)tick=requestAnimationFrame(frame)}
function frame(ms){
 tick=0
 if(document.hidden||!rate)return
 const step=last?clamp((ms-last)*.001,0,.1):0
 last=ms
 if(settle){
  const s=settle
  s.elapsed+=step
  const k=1-ease(0,s.duration,s.elapsed)
  dx=k*s.fromX;dy=k*s.fromY
  if(k===0)settle=null
  render()
 }else{
  const x=t+rate*step
  if((rate>0&&x>=42)||(rate<0&&x<=0)){stop();direction=1}
  render(x)
 }
 schedule()
}
function run(speed=1){
 release();stop();direction=rate=speed
 if(rate>0&&t>=42){dx=dy=t=0}
 if(dx||dy){
  // Take the shorter way back even after several full turns.
  dx-=360*Math.round(dx/360)
  settle={fromX:dx,fromY:dy,elapsed:0,duration:.19+Math.hypot(dx,dy)/184}
 }
 render();schedule()
}
function toggle(){
 release()
 if(rate){stop();render()}
 else run(t===42?-3.5:direction)
}
let pixelRatio=0
function followDisplay(){
 const density=window.devicePixelRatio||1
 // Changing screens can leave CSS dimensions unchanged. Watch this
 // exact density once and install the new query after the switch.
 matchMedia('(resolution: '+density+'dppx)').addEventListener('change',()=>{
  followDisplay()
  if(!document.hidden)checkDensity()
 },{once:true})
}
function checkDensity(){
 if(pixelRatio&&pixelRatio!==(window.devicePixelRatio||1))resize()
}
window.addEventListener('focus',checkDensity)
canvas.addEventListener('pointerenter',checkDensity)
function resize(){
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(!w||!h||interrupted)return
 camera.aspect=w/h
 // Estimate the lower leather edge where each of the two controls
 // actually sits. Its lowest corner misses both on wide screens.
 const hidden=nav.hidden
 nav.hidden=false
 const size=Math.min(h,w*153/182.8)
 const room=el=>{
  const {left,top}=el.getBoundingClientRect()
  const edge=h*.5+Math.min(.435*size,.381*size+.12*(w*.5-left))
  return (edge+Math.min(h*.032,15)-top)/(.88*h)
 }
 camera.userData.trim=clamp(Math.max(room(play),room(nav.querySelector('p'))),0,.32)
 nav.hidden=hidden
 pixelRatio=window.devicePixelRatio||1
 renderer.setPixelRatio(Math.min(pixelRatio,2,Math.sqrt(6300000/w/h)))
 renderer.setSize(w,h,false)
 render()
}
play.onclick=()=>run();again.onclick=()=>run(-3.5)
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return
 if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)toggle()}
 if(e.key==='Home'||e.key==='Escape')seek(0)
 if(e.key==='End')seek(42)
 if(e.key==='ArrowRight'||e.key==='ArrowDown')seek(t+(e.shiftKey?3:.4))
 if(e.key==='ArrowLeft'||e.key==='ArrowUp')seek(t-(e.shiftKey?3:.4))
 if(e.key==='h'&&!e.repeat){hide=!hide;render()}
})
window.addEventListener('wheel',e=>{
 if(e.ctrlKey||e.metaKey||!e.deltaY)return
 e.preventDefault()
 // Cancel tiny residuals on reverse scrubs before evaluating world transforms.
 const next=t+e.deltaY*(e.deltaMode===1?.34:e.deltaMode===2?3:.012)
 seek(Math.round(next*1e12)/1e12)
},{passive:false})
canvas.onpointerdown=e=>{
 if(e.button!==0)return
 const id=e.pointerId,x=e.clientX,y=e.clientY,touch=e.pointerType==='touch'
 if(drag){
  if(!touch||!drag.touch||drag.pair||id===drag.id)return
  canvas.setPointerCapture(id)
  // Follow the midpoint independently of the order of the fingers.
  drag.pair={id,x,y,ox:x+drag.px,oy:y+drag.py}
  drag.t=t;drag.moved=false
  return
 }
 if(!e.isPrimary)return
 canvas.setPointerCapture(id)
 drag={id,x,y,px:x,py:y,touch,dx,dy,t,rate,moved:false}
 stop()
}
canvas.onpointermove=e=>{
 if(!drag)return
 const b=drag.pair
 if(drag.id===e.pointerId){drag.px=e.clientX;drag.py=e.clientY}
 else if(b?.id===e.pointerId){b.x=e.clientX;b.y=e.clientY}
 else return
 const x=b?(b.x+drag.px-b.ox)*.5:drag.px-drag.x
 const y=b?(b.y+drag.py-b.oy)*.5:drag.py-drag.y
 if(!drag.moved){
  if(Math.abs(x)+Math.abs(y)<=4)return
  drag.moved=true;drag.vertical=Math.abs(y)>Math.abs(x)
 }
 if(drag.t>=22&&!b){
  const touch=e.pointerType==='touch'
  dx=drag.dx+x*(touch?clamp(110/canvas.clientWidth,.16,.35):.16)
  dy=clamp(drag.dy+y*(touch?clamp(132/canvas.clientHeight,.14,.29):.14),-89.8-baseElevation,89.8-baseElevation)
  render()
 }else scrub(drag.t+(drag.vertical?-y:x)*.026)
}
canvas.onpointerup=e=>{
 if(!drag||drag.id!==e.pointerId&&drag.pair?.id!==e.pointerId)return
 const d=drag
 release()
 if(!d.pair&&!d.moved&&!d.rate&&t>0&&t<42)run(direction)
 else render()
}
canvas.onlostpointercapture=canvas.onpointercancel=e=>{
 if(drag?.id===e.pointerId||drag?.pair?.id===e.pointerId){release();render()}
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){unschedule();release()}
 else{resize();schedule()}
})
canvas.addEventListener('webglcontextlost',e=>{
 e.preventDefault()
 interrupted=true
 unschedule();release()
 nav.hidden=again.hidden=true
 $('#status').hidden=false
})
canvas.addEventListener('webglcontextrestored',()=>{
 interrupted=false
 prepare();resize()
 $('#status').hidden=true
 schedule()
})
window.onresize=resize
document.fonts.ready.then(()=>{
 prepare()
 followDisplay()
 const start=Number(query.get('t'))
 t=Number.isFinite(start)?clamp(start,0,42):0
 resize();$('#status').hidden=true
})
window.vaire={seek,run,render,lifts:church.lifts,info:()=>({t,rate,dx,dy,elevation:baseElevation+dy,idle:!tick,position:camera.position.toArray(),triangles:renderer.info.render.triangles,calls:renderer.info.render.calls,buffer:[canvas.width,canvas.height],mem:renderer.info.memory})}
