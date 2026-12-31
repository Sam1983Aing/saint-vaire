import * as T from 'three'
import {renderer,shader,mesh} from './base.js'

// The piece of quarry face is 2.4 m across. Cut it from a periodic field,
// then let the texture unit filter the different sizes of grain on the way out.
const target=new T.WebGLRenderTarget(1024,1024,{
 depthBuffer:false,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,
 generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,anisotropy:4
})
export const limestone=target.texture
const surface=shader(`
 float vein(vec2 p,vec2 size){
  vec2 q=p*size;
  vec2 a=floor(q),b=fract(q);
  b=b*b*(3.-2.*b);
  ivec2 l=ivec2(mod(a,size)),h=ivec2(mod(a+1.,size));
  return mix(mix(texelFetch(rnd,l,0).g,texelFetch(rnd,ivec2(h.x,l.y),0).g,b.x),
             mix(texelFetch(rnd,ivec2(l.x,h.y),0).g,texelFetch(rnd,h,0).g,b.x),b.y);
 }
 void main(){
  vec2 p=v;
  float bed=vein(p,vec2(4.,8.));
  float marl=vein(p,vec2(24.,29.));
  float aggregate=vein(p,vec2(172.,195.));
  float dust=textureLod(rnd,p,0.).b;
  float flake=vein(p,vec2(65.,71.));
  p.y+=.043*bed+.0095*marl+.0022*flake;
  float stria=vein(p,vec2(6.,36.));
  float shell=vein(p,vec2(47.,136.));
  float pore=smoothstep(.69,.91,.58*aggregate+.29*dust+.13*flake);
  float grain=.5+.44*(aggregate-.5)+.25*(shell-.5)+.266*(flake-.5)+.53*(dust-.5)-.47*pore;
  float ochre=.295*marl+.40*bed+.24*stria+.065*shell;
  float ridge=.28*flake+.16*stria+.18*shell+.21*aggregate+.17*dust-.406*pore;
  float drip=.56*vein(p,vec2(26.,3.))+.302*vein(p,vec2(85.,8.))+.138*marl;
  gl_FragColor=vec4(grain,ochre,.5+1.18*dFdy(ridge)-.71*dFdx(ridge),drip);
 }`,{},'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}')
const plate=new T.Scene(),lens=new T.Camera()
mesh(new T.PlaneGeometry(2,2),surface,plate)
export function quarry(){
 const old=renderer.getRenderTarget()
 renderer.setRenderTarget(target);renderer.render(plate,lens);renderer.setRenderTarget(old)
}

export const patina=`
 #ifdef BED
 if(kind==0.||kind==14.){
  // Attach the grain to the final block before it starts moving.
  vec2 stone=vec2(P.x*.94+P.z,P.y-.143*P.x+.132*P.z);
  vec4 rock=texture2D(cutStone,stone/2.4+detail.yw);
  float fleck=rock.r-.5;
  float limestone=rock.g-.5;
  float ribbon=rock.a-.5;
  float water=1.-smoothstep(.24,3.5,P.y+.74*chip);

  float patina=clamp(.081+water*.2+.34*ribbon-.22*chip,0.,.4);
  float cool=detail.y-.5;
  float edge=0.;
  if(v.x>1.48){
   vec2 border=abs(v-2.);
   edge=smoothstep(.397,.479,max(border.x,border.y)+.056*limestone+.031*fleck);
  }
  // Open pores and iron deposits darken in sheltered joints.
  lum+=.232*fleck+.22*limestone+(.119+.121*dotL)*(rock.b-.5)+.048*cool;
  lum-=edge*(.123-.16*fleck)+patina*.269;
  c*=vec3(.952,1.039,1.139)+vec3(-.027,.036,.091)*cool;
  c*=1.+vec3(.053,-.042,-.135)*limestone;
  c=mix(c,c.ggg,patina*.55);
 }
 #endif`
