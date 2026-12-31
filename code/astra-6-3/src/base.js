import * as T from 'three'
export const PI=Math.PI,TAU=2*PI,{sin,cos,sqrt,abs,min,max}=Math
export const V=(...args)=>new T.Vector3(...args)
export const rad=x=>x*PI/180, mix=(a,b,k)=>a+(b-a)*k
export function clamp(v,a=0,b=1){return min(b,max(a,v))}
export function ease(a,b,x){const r=clamp((x-a)/(b-a));return r*r*(3-2*r)}
export function seed(n){return ()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)}
export const scene=new T.Scene(),camera=new T.PerspectiveCamera(31,1,.07,2300)
const canvas=document.querySelector('canvas')
// All geometry goes through the four sample offscreen color and depth targets.
// The canvas only receives a full screen composite.
export const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:false,depth:false,powerPreference:'high-performance'})

export const time={value:0}
export function tex(c,an=4){
 const map=new T.CanvasTexture(c);map.anisotropy=min(renderer.capabilities.getMaxAnisotropy(),an)
 return map
}
// A coverage mask needs a single channel. Keep the same texels and
// sampling as the canvas, including its origin on the upper left.
export function coverage(c,channel=0,an=4){
 const w=c.width,h=c.height,g=c.getContext('2d')
 const data=new Uint8Array(w*h)
 for(let y=0;y<h;y+=192){
  const rows=Math.min(192,h-y),src=g.getImageData(0,y,w,rows).data
  for(let i=0,j=y*w;i<src.length;i+=4,j++)data[j]=src[i+channel]
 }
 const map=new T.DataTexture(data,w,h,T.RedFormat)
 map.flipY=true;map.generateMipmaps=true;map.magFilter=T.LinearFilter
 map.minFilter=T.LinearMipMapLinearFilter
 map.anisotropy=min(renderer.capabilities.getMaxAnisotropy(),an)
 map.needsUpdate=true
 return map
}
export const u=t=>({value:t})
export function mesh(geo,mat,parent=scene,x=0,y=0,z=0){
 const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m
}
export function group(parent=scene,x=0,y=0,z=0){
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
}
export function plane(w,h,mat,parent,x,y,z){
 const m=mesh(new T.PlaneGeometry(w,h),mat,parent,x,y,z)
 m.rotation.x=-PI/2
 return m
}
const random=seed(77),d=new Uint8Array(512*512*4)
for(let k=0;k<d.length;k++)d[k]=random()*256
const field=new T.DataTexture(d,512,512)
field.wrapS=field.wrapT=T.RepeatWrapping;field.magFilter=T.LinearFilter
field.minFilter=T.LinearMipMapLinearFilter;field.generateMipmaps=true;field.needsUpdate=true
export const common={t:time,rnd:u(field)}
export const noise=`
 uniform float t;
 uniform sampler2D rnd;
 float sat(float a){return clamp(a,0.,1.);}
 float hash(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.11369,.13787));a+=dot(a,a.yzx+19.19);return fract((a.x+a.y)*a.z);}
 float noise(vec2 p){
  vec2 k=floor(p),f=fract(p);
  return texture2D(rnd,(k+f*f*(3.-2.*f)+.5)/512.).r;
 }
 float fb(vec2 p){
  mat2 r=mat2(1.72,1.31,-1.31,1.72);
  return .55*noise(p)+.27*noise(r*p)+.13*noise(r*r*p)+.05*noise(p*9.);
 }
 float gauss(float a){return exp(-a*a);}
 float speck(){return (hash(gl_FragCoord.xy)-.5)*.021;}
 float rectDist(vec2 q,vec2 b){vec2 d=abs(q)-b;return length(max(d,0.))+min(max(d.x,d.y),0.);}
`
export const vertex=`
 varying vec2 v;
 varying vec3 world;
 void main(){v=uv;world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}
`
export function shader(fragment,uniforms={},vs=vertex,options={}){
 return new T.ShaderMaterial({uniforms:{...common,...uniforms},vertexShader:vs,fragmentShader:noise+'\nvarying vec2 v;varying vec3 world;\n'+fragment,side:T.DoubleSide,...options})
}
export function basic(color,more={}){return new T.MeshBasicMaterial({color,side:T.DoubleSide,...more})}
