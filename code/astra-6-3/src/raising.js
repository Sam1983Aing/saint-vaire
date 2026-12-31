import * as T from 'three'
import {abs,sin,mix,clamp} from './base.js'
import {bevel,STONE,GOLD,selectInstances} from './mason.js'

// Time and motion are assigned to a whole stone. Save its final bed so a
// reverse view has the same joints and order even on a slower device.
export function prepareBeds(exterior,material){
 let last=0,first=12,count=0,blocks=0,tips=0
 const courses=[],trim=[]
 for(const child of exterior.children){
  const g=child.geometry,ms=child.instanceMatrix.array,aux=g.attributes.aux.array
  const beds=new Float32Array(child.count*4),isBlock=g.index===bevel.index
  for(let i=0;i<child.count;i++){
   const j=i*16,k=i*4,x=ms[j+12],y=ms[j+13],z=ms[j+14]
   const kind=aux[k],a=aux[k+1],b=aux[k+3]
   const w=Math.hypot(ms[j],ms[j+1],ms[j+2])
   const h=Math.hypot(ms[j+4],ms[j+5],ms[j+6])
   const d=Math.hypot(ms[j+8],ms[j+9],ms[j+10])
   const height=Math.max(0,y),volume=w*h*d
   // Long courses run from the back to the front. The two towers rise in canon.
   const frequency=.1097*Math.min(height,34)+.074*Math.max(0,height-34)
   let when=6.37+frequency+.0345*Math.min(8,Math.abs(z)*.618)
   when+=.093*sin(.41*x+.159*z)+.051*sin(z*.636)-.0037*clamp(x,0,56)+.024*(a-.5)
   let span=0,vx=0,vz=0
   const finial=y>50.26&&kind===GOLD
   // Do not fly the ends of wall courses through the quoins where they terminate.
   // Keep a single moving layer at each corner. Hidden backing still takes colour.
   const az=abs(z),pier=abs(az-14.08)<.01||abs(az-6.42)<.01
   const front=x<.6&&!(x>.36&&x<.40&&abs(az-10.25)>2.72)
   const flank=az>13.66&&x>1.37&&x<7.14
   const buttress=x>7.89&&(abs(az-13.89)<.002||abs(az-13.87)<.002)&&abs(x-Math.round(x))<.002
   const side=x>8.95&&x<56.6&&az>5.96&&az<13.02&&abs(((x-.99)%7)-.02)>1.03&&abs(((x-.99)%7)-7)>1.03
   const aperture=x>.32&&x<.6&&y<8.65&&((az>5.89&&az<14.3&&!pier)||(az>2.05&&az<5.22))
   // A through-stone goes behind the pier. It is set in place, not flown
   // through the face of the pier in front of it.
   const innerWidth=y<11.22?5.545:y<22.43?5.665:5.795
   const behind=(x>.19&&x<.6&&az<6.42&&az+.5*(abs(ms[j+2])+abs(ms[j+10]))>innerWidth+.001)
   const arch=x<-.5&&h<.56&&az<3.5
   const visible=(front||flank||buttress||side)&&!aperture&&!(pier&&!front)&&!behind&&!arch
   const dressed=isBlock&&kind===STONE&&visible&&y>0&&volume>.147&&Math.max(w,h,d)<4.25
   if(dressed){
    // Use the face in world axes. West and south have different local axes.
    const size=axis=>abs(ms[j+axis])+abs(ms[j+axis+4])+abs(ms[j+axis+8])
    const item={x,y,z,w:size(0),h:size(1),d:size(2),k,beds}
    if(h>.35)courses.push(item)
    else trim.push(item)
   }
   if(dressed&&h>.35){
    blocks++
    const corner=front&&az>13.34
    // Stones at the same corner follow the same path, each one bed higher.
    span=.236+.042*clamp(volume)+.024*b
    const throwLength=pier?4.62:buttress?4.24:3.34+.72*a+.84*clamp(volume)
    vx=front?-throwLength*(x<-.5?1.24:1.):-.038
    vz=(front?(corner?throwLength*.75:.047*b):throwLength)*(z<0?-1:1)
    // Before the projecting porch can rise the wall behind it must set.
    if(x<-.5)when+=.224
    if(pier||buttress){
     when-=.012*(a-.5)
     span=.302
    }
    if(x>10)span*=.89
   }else{
    when+=isBlock?.009:.056
   }
   if(y>31.67&&x>-.62&&x<9.1&&abs(abs(z)-10.25)<4.85){
    when=10.34+.0725*(y-31.67)+(z>0?.055:-.086)
    if(finial){
     tips++
     when=z>0?11.972:11.805
     span=.319;vx=0;vz=0
    }
   }
   if(span>0){
    first=Math.min(first,when-span);last=Math.max(last,when);count++
   }
   beds.set([when,span,vx,vz],k)
  }
  g.setAttribute('bed',new T.InstancedBufferAttribute(beds,4))
 }
 // Sort once, from the lowest beds. A stone cannot land before a course
 // touching its underside. Projecting strings are carved into the backing.
 const touches=(a,b)=>2*abs(a.x-b.x)<a.w+b.w-.004&&2*abs(a.z-b.z)<a.d+b.d-.004
 courses.sort((a,b)=>a.y-b.y)
 for(let i=0;i<courses.length;i++){
  const a=courses[i]
  for(let j=i-1;j>=0;j--){
   const b=courses[j]
   if(a.y-b.y>1.12)break
   if(abs(a.y-b.y-.5*(a.h+b.h))<.03&&touches(a,b)&&
      Math.min(a.w+b.w-2*abs(a.x-b.x),a.d+b.d-2*abs(a.z-b.z))>.17)
    a.beds[a.k]=Math.max(a.beds[a.k],b.beds[b.k]+.034)
  }
 }
 for(const a of trim){
  let support=0
  for(const b of courses)if(a.y>=b.y-.5*b.h&&a.y<b.y+.5*b.h+.12&&touches(a,b))
   support=Math.max(support,b.beds[b.k])
  if(support)a.beds[a.k]=support+.016
 }
 const flying=selectInstances(exterior,material,(x,y,z,kind,m,i,g)=>g.attributes.bed.array[i/4+1]>0)
 return {flying,first,last,count,blocks,tips}
}

// Compact only while the lifts are running. Both passes see the same
// buffers in their original order. Seek and replay require no history.
export function activeLifts(flying){
 const layers=[]
 for(const m of flying.children){
  if(m.count<20)continue
  const n=m.count,attrs=m.geometry.attributes
  const fields=[m.instanceMatrix,attrs.bed,attrs.pig,attrs.aux].map(a=>{
   a.setUsage(T.DynamicDrawUsage)
   return {a,size:a.itemSize,store:a.array.slice()}
  })
  const beds=fields[1].store,order=new Uint32Array(n)
  layers.push(t=>{
   let count=0
   for(let i=0;i<n;i++){
    const toGo=beds[4*i]-t
    if(toGo<-.001||toGo>beds[4*i+1]+.001)continue
    order[count++]=i
   }
   m.visible=count>0
   m.count=count
   if(!count)return
   for(const {a,size,store} of fields){
    let cursor=0
    for(let k=0;k<count;k++){
     const j=order[k]*size
     for(let l=j;l<j+size;l++)a.array[cursor++]=store[l]
    }
    a.clearUpdateRanges()
    a.addUpdateRange(0,cursor)
    a.needsUpdate=true
   }
  })
 }
 return t=>{for(const run of layers)run(t)}
}
export const loadStone=`
#ifdef BED
 attribute vec4 bed;
#endif
varying float thud;
void hoist(inout vec3 pos,inout vec3 N,vec3 p){
 thud=0.;
 land=1.;
 if(t>=12.7)return;
 float when;
 #ifdef BED
  when=bed.x;
 #else
  when=6.435+max(p.y,0.)*.1097+.0212*abs(p.z)+.051*sin(.636*p.z);
 #endif
 float f=when-t;
 land=1.-smoothstep(-.075,.014,f);
 #ifdef BED
  if(flight<.5){
   if(p.y>50.26&&bed.y>0.&&f>0.){
    // The plaster tip seats into the socket before the gilded one is lowered.
    float recess=smoothstep(.31,.54,f);
    pos.y=50.29+(pos.y-50.29)*recess;
    pos.xz=mix(vec2(4.24,sign(p.z)*10.25),pos.xz,.007+.993*recess);
   }
   if(bed.y<=0.){
    // Preserve the signed arrival time through interpolation on tall
    // members. In particular the glass is one plane many courses high.
    float pitch=p.y<31.67?.1097:.0725;
    land=.5-.06*(f+pitch*(rp.y-p.y));
   }
   if(bed.y>0.){
    land=step(f,0.);
    thud=land*exp(min(0.,f*26.));
    if(f>0.&&p.y<50.){
     float socket=1.-smoothstep(.068,.219,f);
     pos.xz-=normalize(bed.zw)*socket*.112;
     thud=socket*2.86;
    }
   }
   return;
  }
  if(f<=0.||f>=bed.y){pos=vec3(0.,-4000.,0.);return;}
  float s=f/bed.y;
  float advance=1.-s;
  float factor=smoothstep(.0,.32,advance);
  vec3 local=rp-p;
  bool tip=p.y>50.26;
  // A falling stone keeps its momentum all the way to the joint. The
  // face squares up in two axes before the bottom edge strikes the bed.
  float plunge=1.-advance*advance;
  float fall=plunge*mix(2.19,2.36,aux.w);
  if(!tip)factor=smoothstep(0.,.168,advance);
  if(tip){
   vec3 center=vec3(4.24,50.29,sign(p.z)*10.25);
   p=mix(center,p,factor);
  }
  if(tip)fall=(1.-advance*advance)*3.74;
  float turn=tip?0.:(aux.y-.5)*.152*s*s;
  float cant=tip?0.:s*s*(.195+.086*aux.w);
  float c=cos(cant),d=sin(cant);
  if(abs(bed.z)>abs(bed.w)){
   mat2 bank=mat2(c,d,-d,c);
   local.xy=bank*local.xy;N.xy=bank*N.xy;
  }else{
   mat2 bank=mat2(c,sign(bed.w)*d,-sign(bed.w)*d,c);
   local.yz=bank*local.yz;N.yz=bank*N.yz;
  }
  mat2 pitch=mat2(cos(turn),sin(turn),-sin(turn),cos(turn));
  local.xz=pitch*local.xz;
  N.xz=pitch*N.xz;
  pos=p+local*factor;
  pos.xz+=bed.zw*(.20*s+.80*sin(1.5707963*s));
  pos.y+=fall;
  land=1.;
 #endif
}
`
