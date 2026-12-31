import * as T from 'three'
import {PI,TAU,cos,sin,seed} from './base.js'
import {bevel,bronze,gilt,GOLD,BRASS,OAK} from './mason.js'
import {turned} from './lathe.js'
import {sprig} from './foliate.js'
const tin=35,balcony=2.58
// The bore is open. The foot is formed in a separate piece, keeping
// the little rolled edge and the mouth independent of sounding length.
const openTop=new T.LatheGeometry([[1,0],[1,.995],[1.016,.996],[1.015,.999],[1,1],[.936,1],[.931,.998],[.932,0]].map(q=>new T.Vector2(...q)),16)
function shoe(){
 const profile=[[0,.261],[.035,.326],[.057,.349],[.093,.343],[.304,.749],[.406,.96],[.438,.949],[.463,1.011],[.481,1.0],[.523,1.0],[.677,1.],[.778,1.]]
 const pos=[],uv=[],idx=[]
 const n=16
 for(let j=0;j<profile.length;j++){
  const [y,r]=profile[j]
  for(let i=0;i<n;i++){
   const a=TAU*i/n,u=Math.min(i,n-i)
   // Press the two lips into a shallow V at the front.
   const z=u<=2&&j>6&&j<=9?Math.min(.717,r*cos(a)):r*cos(a)
   const h=j===9&&u<2?y+.027*(1-u*.5):y
   pos.push(r*sin(a),h,z);uv.push(i/n,h)
   if(!j||j===9&&(i<2||i>=n-2))continue
   const k=j*n+i,m=j*n+(i+1)%n
   idx.push(k-n,m-n,k,m-n,m,k)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}
const foot=shoe()
const band=turned([[0,.991],[.007,1.043],[.023,1.056],[.029,.989]],16)
const oak=0x794125,heart=0x492514
export const towers=[[0,1.983,7,3.513,.38],[-1.831,1.576,9,2.478,.118],[1.831,1.576,9,2.478,.118],
 [-3.156,1.022,7,3.25,.136],[3.156,1.022,7,3.25,.136],
 [-4.658,1.889,7,5.739,.356],[4.658,1.889,7,5.739,.356]]
export function mouths(s){
 const prev=s.rand
 s.rand=seed(9274)
 s.at(balcony,8.032,0,PI/2,()=>{
  // The seven soundboards sit on a single chest behind the rail.
  s.place(bevel,0,-.689,-.282,11.574,1.369,2.146,heart,OAK)
  s.place(bevel,0,.018,-.279,11.747,.089,1.835,oak,OAK)
  for(const [x,width,n,peak,arc] of towers){
   const step=(width-.067)/n,half=(n-1)*.5
   for(let j=0;j<n;j++){
    const f=j/half-1,k=Math.abs(f)
    const forward=arc*(1.-f*f)
    const length=peak>3.4?peak-k*.92:peak>3?peak-.614*k:peak-.621+.613*(.5+.5*Math.sign(x)*f)
    const radius=step*(.451-.044*k),h=.214+8.04*radius
    const x0=x+f*half*step
    s.at(x0,.058,.117+forward,0,()=>{
     s.place(foot,0,0,0,radius,h,radius,0xc5b9aa,tin)
     s.place(openTop,0,.776*h,0,radius,length-.776*h,radius,0xccc6bc,tin)
     s.place(band,0,.414*h,0,radius,1,radius,gilt,GOLD)
     s.place(band,0,length-.147,0,radius,.823,radius,gilt,GOLD)
     s.box(0,.511*h,.292*radius,1.46*radius,.161*h,.326*radius,0x1e1113,28)
     s.box(0,.466*h,.707*radius,1.451*radius,.026,.025,bronze,BRASS)
    })
   }
  }
 })
 s.rand=prev
}

export const pipework=`
 #ifdef NAVE
 if(kind==35.){
  // The two banks of lancets and the dark gallery below them stretch
  // into vertical reflections in the straight sides of the pipes.
  vec2 xy=vec2(P.z+P.x*.735,P.y);
  float brush=texture2D(rnd,xy*vec2(.864,.051)).g-.5;
  vec3 r=normalize(R+vec3(.021,.002,.013)*brush);
  float arc=atan(r.z,r.x);
  float bay=abs(fract(arc*2.228+.173)-.5);
  float line=1.-smoothstep(.04,.158,bay);
  float key=smoothstep(.1,.36,r.x);
  float side=gauss((abs(r.z)-.904)/.137);
  float crest=smoothstep(-.18,.38,r.y);
  float shadow=gauss((r.y+.104)/.162);
  float sky=gauss((r.y-.24)/.383);
  float angle=1.-abs(dot(V,N));
  vec3 inner=vec3(.125,.088,.066)+.064*sky;
  vec3 hall=vec3(.251,.264,.271)*(.47+.39*crest)+vec3(.134,.094,.061);
  hall+=vec3(.341,.234,.157)*side;
  hall+=vec3(.617,.677,.737)*sky*key*(.283+.762*line);
  hall+=vec3(.317,.34,.42)*angle*angle;
  hall*=.928+.071*grit+.086*brush-.242*shadow;
  float ring=smoothstep(8.183,8.714,P.y);
  c=mix(inner,hall,gl_FrontFacing?1.:.17)*(.777+.231*ring);
 }
 #endif`


const pilaster=turned([[0,.097],[.071,.118],[.098,.117],[.152,.076],[.193,.063],[.218,.073],
 [.254,.089],[.31,.071],[.341,.044],[.466,.019],[.531,.001]],12)
export function cases(s){
 const prev=s.rand
 s.rand=seed(7185)
 const pair=[-1,1]
 s.at(balcony,8.032,0,PI/2,()=>{
  for(const [x,width,n,peak,arc] of towers){
   const h=peak+.212,forward=.398+arc
   s.place(bevel,x,h*.5,-.263,width+.056,h,.395,heart,OAK)
   s.place(bevel,x,.078,.21,width+.061,.172,1.082,oak,OAK)
   s.box(x,.16,.724,width+.056,.058,.086,gilt,BRASS)
   s.place(bevel,x,h+.009,.036,width+.02,.194,1.429,oak,OAK)
   s.place(bevel,x,h+.153,.146,width+.199,.109,1.373,oak,OAK)
   s.box(x,h+.111,.797,width+.253,.057,.091,gilt,GOLD)
   s.box(x,h-.068,.766,width+.061,.037,.082,bronze,BRASS)
   // The arch hangs just ahead of the longest speaking lengths.
   const rise=Math.min(.856,width*.464)
   s.arc(x,0,forward,width,h-rise-.036,rise,.095,oak,OAK,10,7)
   s.arc(x,0,forward+.08,width-.073,h-rise-.061,rise,.031,gilt,GOLD,9)
   for(const a of pair){
    for(let m=1;m<=4;m++){
     const f=m/5,d=f*(2-f)*width*.5
     const Y=h-.033-rise*f*(.9+.1*f)
     s.post(x+a*d,Y,forward,.018,h-Y,bronze,BRASS,1,7)
     s.place(sprig,x+a*d,Y+.032,forward+.064,.129,.193,.121,gilt,GOLD)
    }
    s.post(x+a*width*.5,h-rise-.526,forward,.081,.542,oak,OAK,1.17)
    s.place(pilaster,x+a*width*.425,h+.194,.539,.916,x===0?.539:1,.916,gilt,GOLD)
   }
  }
  for(const a of pair){
   for(const [x,h] of [[1.001,3.91],[2.619,3.64],[3.682,6.153],[5.643,6.153]]){
    const z=.635
    s.place(bevel,a*x,h*.5,z,.152,h,.251,oak,OAK)
    s.post(a*x,.203,z+.148,.045,h-.321,gilt,BRASS,1,10)
    for(let y of [.227,h-.516,h-.214]){
     s.place(bevel,a*x,y,z,.239,.117,.388,heart,OAK)
     s.place(bevel,a*x,y+.052,z,.221,.041,.398,gilt,BRASS)
    }
    s.place(sprig,a*x,h-.488,z+.174,.182,.346,.213,gilt,GOLD)
   }
   s.place(bevel,a*5.69,3.068,-.096,.198,6.113,1.437,oak,OAK)
  }
 })
 s.rand=prev
}
