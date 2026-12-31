import * as T from 'three'
import {tex,seed} from './base.js'
import {painter} from './engraving.js'

// One card for every combination of storeys, window spacing and plaster or oak.
export function fronts(){
 const {g,c,line,rect,path,circle}=painter(2048,2048)
 const R=seed(7881)
 const shade='#301b1b70',ink='#392929',oak='#5f4030',edge='#eccea2',stone='#bd9f81'
 const enamel=['#526457','#613f35','#50636b','#547267','#4b5250','#76392b','#3b5762','#914830']
 const wood=(x,y,w,h,tone=oak)=>{rect(x,y,w,h,1,ink,tone);line(x,y,x+w,y,1.2,'#aa7b57')}
 function lintel(x,y,w,h,open,tint,style,door=false){
  const a=x-w/2,b=x+w/2
  // A return in the stone reveal darkens its upper and left edges.
  rect(a-2,y+3,w+7,h+6,0,null,shade)
  rect(a-3,y-3,w+6,h+6,1.7,ink,style?oak:stone)
  rect(a,y,w,h,1.6,ink,'#29242a')
  if(open&&!door){
   for(const sign of [-1,1]){
    const length=w*(.3+R()*.16),from=sign<0?a-4-length:b+4
    rect(from,y+1,length,h,1.6,ink,tint)
    for(let j=1;j<5;j++)line(from+length*j/5,y+2,from+length*j/5,y+h-1,.85,shade)
    for(const k of [.17,.81])rect(from,y+h*k,length,2,0,null,'#382d27')
    line(from,y+1,from+length,y+1,1.32,edge)
   }
  }
  if(door){
   g.save()
   rect(a+2,y+2,w-4,h-2,.9,'#32201c',tint)
   for(let k=1;k<7;k++)line(a+k*w/7,y+4,a+k*w/7,y+h,1,shade)
   for(let k=0;k<2;k++){
    rect(a+4,y+h*(.28+k*.36),w-8,h*.29,1.5,ink)
    rect(a+6,y+h*(.3+k*.36),w-12,h*.25,.88,edge)
   }
   rect(a+3,y+3,w-6,h*.18,1.2,ink,'#302e28')
   for(let k=1;k<5;k++)line(a+2+(w-4)*k/5,y+3,a+2+(w-4)*k/5,y+h*.18,1.05,stone)
   circle(a+.79*w,y+.581*h,1.82,1.2,'#462914','#d29542')
   g.restore()
   return
  }
  const warm=R()>.936
  for(let j=0;j<2;j++)for(let k=0;k<3;k++){
   const W=(w-4)/2,H=(h-5)/3,px=a+2+j*W,py=y+3+H*k
   const tone=warm?(R()>.5?'#ffce78':'#c79760'):['#4d5152','#303a40','#273136'][k]
   rect(px,py,W-1,H-1,.67,ink,tone)
   if(!warm&&R()>.58)path([[px,py+H],[px+W-2,py+2],[px+W-2,py+H]],0,null,'#bec2c52c',true)
  }
  if(R()>.57)path([[a+1,y+1],[a+w*.41,y+1],[a+.15*w,y+h*.57],[a+.237*w,y+h],[a,y+h]],0,null,'#c4aa89ae',true)
  line(x,y,x,y+h,1.86,style?stone:'#eadabc')
  for(let j=1;j<3;j++)line(a,y+j*h/3,b,y+j*h/3,1.41,stone)
  rect(a,y,w,4,0,null,shade)
  rect(a-5,y+h+3,w+10,4,1.1,ink,stone)
  line(a-5,y+h+3,b+5,y+h+3,1.32,edge)
 }
 for(let index=0;index<64;index++){
  const col=index%8,row=Math.floor(index/8),style=index%4
  const timber=style===2||style===3,tint=enamel[(8*R())|0]
  g.save();g.translate(256*col+5,256*row+5)
  g.beginPath();g.rect(-1,-1,248,248);g.clip()
  if(index>=48){
   const dark=index%3===1
   for(const sign of [-1,1]){
    line(123+sign*120,244,123,1,11,ink)
    line(123+sign*112,244,123,11,4.5,shade)
    if(timber){
     line(123+sign*96,231,123,114,6,oak)
     line(123+sign*72,232,123+sign*72,153,5.6,oak)
    }
   }
   if(timber){wood(119,0,8,244);wood(20,211,205,9)}
   if(index%3===0){
    circle(123,139,23,6,stone,ink)
    circle(123,139,19,2,ink,'#2b3540')
    for(const d of [-1,1])line(123+d*14,124,123-d*14,154,3,stone)
   }else{
    const pair=index%3===2
    for(const x of pair?[96,150]:[123])lintel(x,133,pair?19:33,68,dark,tint,timber)
   }
   wood(0,237,246,8)
  }else{
   const rows=1+Math.floor(index/12),cols=2+Math.floor(index%12/4)
   const u=246/cols,v=246/rows
   const top=g.createLinearGradient(0,0,0,34)
   top.addColorStop(0,'#402619be');top.addColorStop(1,'#60432904')
   g.fillStyle=top;g.fillRect(0,0,246,34)
   for(let j=0;j<rows;j++){
    const y=v*j
    if(timber)wood(0,y+1.8,247,5.21)
    else if(style===1){rect(0,y+1.3,246,3.6,.47,shade,stone);line(0,y+4.8,246,y+4.8,2.28,shade)}
    for(let i=0;i<cols;i++){
     const x=(i+.5)*u,door=j===rows-1&&i===((index+row)%cols)
     if(timber){
      wood(u*i-1,y,5.21,v)
      if(j<rows-1&&style===3)for(const a of [-1,1]){
       const p=x+a*(u*.5-2)
       line(p,y+v-1,x+a*(u*.18),y+v*.64,4.17,oak)
      }
     }
     const h=(door?.722:.464)*v,w=.413*u
     if(R()>.048||door)lintel(x,door?y+v-h:y+.213*v,w,h,!timber&&R()>.25,tint,timber,door)
    }
   }
   if(timber)wood(241,0,6,246)
   else for(const a of [0,1])for(let i=0;i<rows*9;i++){
    const w=i%2?8:13,h=246/(rows*9)
    rect(a*(246-w),h*i,w,h,.83,shade,'#c1a180c9')
   }
   rect(0,238,246,8,1,ink,timber?oak:stone)
  }
  g.restore()
 }
 return tex(c,4)
}

export const attic=(()=>{
 const g=new T.BufferGeometry(),points=[],normals=[],uv=[],indices=[]
 for(const a of [-1,1]){
  const i=points.length/3
  for(const [y,z] of [[0,-.5],[1,0],[0,.5]]){
   points.push(a*.5,y,a*z)
   normals.push(a,0,0)
   uv.push(z+.5,y)
  }
  indices.push(i,i+1,i+2)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices)
 return g
})()

export const panelVS=`
 #ifdef FRONTAGE
 if(aux.x==23.)v.x*=length(b[0]);
 if(aux.x==7.){
  vec3 dimensions=vec3(length(b[0]),length(b[1]),length(b[2]));
  // S across, T uphill. Keep every tile coursed from the eave.
  if(normal.y<.5){
   detail.x=24.;
   v=uv*(abs(normal.z)>.5?dimensions.xy:dimensions.zy);
  }else if(abs(b[0].y)>abs(b[2].y)){
   v=vec2(uv.y,b[0].y<0.?1.-uv.x:uv.x)*dimensions.zx;
  }else v=vec2(uv.x,b[2].y>0.?1.-uv.y:uv.y)*dimensions.xz;
 }
 if(aux.x==15.||aux.x==16.){
  if(abs(normal.y)>.5||(aux.x==16.&&normal.z>.5))detail.x=10.;
  else{
   float floors=clamp(floor(length(b[1])*.305+.5),1.,4.);
   float width=abs(normal.x)>.5?length(b[2]):length(b[0]);
   float bays=clamp(floor(width*.435+.32),2.,4.);
   float panel=12.*(floors-1.)+4.*(bays-2.)+floor(aux.y*3.999);
   v=(vec2(mod(panel,8.),7.-floor(panel/8.))+(5.+246.*uv)/256.)/8.;
  }
 }else if(aux.x==17.){
  float panel=48.+floor(aux.y*15.999);
  v=(vec2(mod(panel,8.),7.-floor(panel/8.))+(5.+246.*uv)/256.)/8.;
 }
 #endif
`
export const panelFS=`
 #ifdef FRONTAGE
 if(kind==23.){
  float u=v.x*2.43;
  float px=max(.002,fwidth(u));
  float show=1.-smoothstep(.115,.794,px);
  float joint=abs(fract(u)-.059);
  float edge=1.-smoothstep(.009,.06+px*.53,joint);
  lum+=show*(.19*(hash(vec2(floor(u),detail.y))-.5)-.36*edge*.08/(px+.08));
  lum-=.039;
 }
 if(kind>=15.&&kind<=17.){
  vec4 casement=texture2D(sidesOfTown,v,-.33);
  c=mix(c,casement.rgb,casement.a);
 }
 #endif
`
