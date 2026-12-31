import * as T from 'three'
import {PI,TAU,cos,sin,seed} from './base.js'
import {GOLD,BRASS,bronze,gilt} from './mason.js'
import {candle} from './candles.js'
import {turned} from './lathe.js'

const standard=turned([
 [0,.25],[.023,.251],[.046,.243],[.064,.19],[.086,.185],[.091,.209],[.106,.21],
 [.119,.188,.013],[.15,.173,.021],[.19,.112,.018],[.212,.096],[.237,.126],[.263,.113],
 [.282,.084],[.38,.077],[.398,.096],[.429,.114,.006],[.476,.131,.009],
 [.518,.11,.008],[.56,.079],[.566,.084],[.623,.087],[.646,.065,.008],
 [.868,.054,.008],[.979,.052,.006],[.986,.079],[1.013,.076],[1.036,.049],
 [1.202,.044],[1.259,.096],[1.301,.109],[1.351,.094],[1.38,.049],
 [2.395,.045],[2.408,.065],[2.462,.042]
],24,8)
export const dripTray=turned([[0,.031],[.02,.064],[.046,.073],[.055,.058],[.059,.082],
 [.08,.109],[.097,.114],[.109,.116],[.111,.11],[.112,.064],[.159,.064],[.161,.059]],16)
const pair=[-1,1]
const lampY=i=>2.576-i*.201
function arm(n){
 const p=[],idx=[],uv=[]
 const width=n*.274,base=1.746-(n-1)*.224,height=lampY(n)-.11-base
 const N=24,B=8
 function at(t){
  const k=t*.5*PI,f=sin(k)
  return [width*(1.-(1.-f)**1.44),base+height*(1.-cos(k))+.029*sin(4*k)]
 }
 for(let j=0;j<=N;j++){
  const t=j/N,[x,y]=at(t)
  const [a,b]=at(t+.0001),[c,d]=at(t-.0001)
  const theta=Math.atan2(b-d,a-c)
  const r=.021+.015*(.5+.5*cos(TAU*t))
  for(let i=0;i<B;i++){
   const angle=TAU*i/B,z=r*sin(angle),v=r*cos(angle)
   p.push(x-sin(theta)*v,y+cos(theta)*v,z);uv.push(i/B,t)
   if(!j)continue
   const q=j*B+i,k=j*B+(i+1)%B
   idx.push(q-B,k-B,q,k-B,k,q)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}
const scrolls=[null,arm(1),arm(2),arm(3)]
function light(s,i){
 s.place(dripTray,0,lampY(i)-.121,0,1,1,1,gilt,GOLD)
 candle(s,0,lampY(i),0,.626-i*.031+.022*s.rand())
}
export function lamps(s){
 const prev=s.rand
 for(let i=0;i<14*12;i++)prev()
 s.rand=seed(3517)
 for(const side of pair)s.at(52.78,.803,side*3.306,-PI/2-side*.264,()=>{
  s.place(standard,0,0,0,1,1,1,bronze,BRASS)
  for(let [y,r,hue] of [[.061,.205,GOLD],[.219,.111,GOLD],[.484,.13,GOLD],[1,.077,GOLD],[1.299,.106,GOLD],[1.532,.071,GOLD],[1.74,.071,GOLD],[2.26,.082,BRASS]]){
   s.post(0,y-.014,0,r,.029,gilt,hue,1,16)
  }
  for(let n=0;n<8;n++){
   const a=n*PI/4
   s.orb(.131*sin(a),.482,.131*cos(a),.018,.027,.017,n%2?0x94231b:0x164675,30,8)
  }
  light(s,0)
  for(let i=1;i<4;i++)for(let a of pair)s.at(0,0,0,a===1?0:PI,()=>{
   s.place(scrolls[i],0,0,0,1,1,1,gilt,GOLD)
   s.at(i*.274,0,0,0,()=>light(s,i))
  })
 })
 s.rand=prev
}
