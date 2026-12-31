// The table under the paper: a slab of the cathedral's own stone with the name cut into it and laid with gold. The oak
// and the red cloth it won against are in versions/v8-chiselled-name.
// No picture files: every spot and chisel mark is worked out per pixel, and each detail bows out once it is thinner than a pixel.
import * as THREE from 'three';
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// the colour of the text on it, the room behind it, what it throws back up at the walls
export const LOOK = { on: '#f5e8cd', page: '#51432f', btn: ['#f5e8cd', '#2a2117'], far: V(0.090, 0.070, 0.048), amb: V(0.52, 0.525, 0.56), sun: V(0.98, 0.80, 0.54), pane: [0.26, 1.16], back: V(0.90, 0.70, 0.48) };

// how far each spot is from the edge of its letter, in the table's own metres (Felzenszwalb's exact distance, both ways)
export function edges(alpha, w, h) {
  const run = (f) => { const n = Math.max(w, h), v = new Int32Array(n), z = new Float32Array(n + 1), a = new Float32Array(n), one = (len, get, set) => { let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20; for (let q = 0; q < len; q++) a[q] = get(q); for (let q = 1; q < len; q++) { let s; do { const r = v[k]; s = (a[q] + q * q - a[r] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = 1e20; } k = 0; for (let q = 0; q < len; q++) { while (z[k + 1] < q) k++; const r = v[k]; set(q, (q - r) * (q - r) + a[r]); } };
    for (let x = 0; x < w; x++) one(h, (q) => f[q * w + x], (q, d) => { f[q * w + x] = d; }); for (let y = 0; y < h; y++) one(w, (q) => f[y * w + q], (q, d) => { f[y * w + q] = d; }); return f; };
  const A = new Float32Array(w * h), B = new Float32Array(w * h), big = 1e6; for (let i = 0; i < A.length; i++) { const a = alpha[i] / 255; A[i] = a > 0.99 ? 0 : a < 0.01 ? big : Math.max(0, 0.5 - a) ** 2; B[i] = a > 0.99 ? big : a < 0.01 ? 0 : Math.max(0, a - 0.5) ** 2; }
  run(A); run(B); const o = new Float32Array(w * h); for (let i = 0; i < o.length; i++) o[i] = Math.sqrt(B[i]) - Math.sqrt(A[i]);
  // a breath of blur takes the pixel steps out of the slope
  const t = new Float32Array(o.length); for (let n = 0; n < 12; n++) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; t[i] = (o[y * w + Math.max(x - 1, 0)] + 2 * o[i] + o[y * w + Math.min(x + 1, w - 1)]) / 4; } for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; o[i] = (t[Math.max(y - 1, 0) * w + x] + 2 * t[i] + t[Math.min(y + 1, h - 1) * w + x]) / 4; } }
  return o;
}

// everything below is spliced into the table's shader. top() fills in colour, slope and any light of its own
export const TABLE_F = /* glsl */`
uniform vec3 uFar; uniform vec4 uWordA,uWordB; uniform vec2 uPrintK; uniform float uFlat,uDrift; uniform highp sampler2D uPrint;
// x how deep inside the letter, y which letter, z how high up in it
vec3 word(vec2 p){ vec2 a=(p-uWordA.xy)/uWordA.zw,b=(p-uWordB.xy)/uWordB.zw; if(a.x>0.&&a.x<1.&&a.y>0.&&a.y<1.) return textureLod(uPrint,vec2(a.x*.5,a.y),0.).xyz; if(b.x>0.&&b.x<1.&&b.y>0.&&b.y<1.) return textureLod(uPrint,vec2(.5+b.x*.5,b.y),0.).xyz; return vec3(-4.,0.,0.); }
vec2 slope(vec2 p,float d){ const float e=.30; return vec2(word(p+vec2(e,0.)).x-d,word(p+vec2(0.,e)).x-d)/e; }
float line(float x,float w,float px){ return smoothstep(w+px*.75,max(w-px*.75,0.),abs(x))*min(1.,w*2./max(px,1e-4)); }
// whatever the table was, it ends as the same square: slabs seven metres apart, where the square's own bands will lie
float runs(vec2 p,float k,float reach){ float f=length(max(abs(p-vec2(-1.,27.5))-vec2(29.,38.5),0.)); return smoothstep(0.,14.,k*reach-min(f,260.)*1.15-12.*vq(vec3(p*.09,6.))); }
// the drawing outgrows its sheet: the plan of the town in ink, houses with a wash in them, trees as rings. The heights come from the town itself, looked at from straight above
uniform sampler2D uMap; uniform vec4 uMapB; uniform float uMapK;
void country(vec2 p,float fp,inout vec3 al){ float of=smoothstep(92.,104.,max(abs(p.x)*1.06,max(p.y-118.,-p.y+16.))); if(of<=0.) return; float f=length(max(abs(p-vec2(-1.,27.5))-vec2(29.,38.5),0.)),go=uMapK-f-40.*(vq(vec3(p*.018,3.))-.5); if(go<=0.) return; of*=smoothstep(0.,14.,go);
  vec2 q=p/vec2(104.,150.)+vec2(p.y*.0016,p.x*.0022)+.62*vec2(vq(vec3(p*.012,2.)),vq(vec3(p*.012,6.))); q.x+=.5*mod(floor(q.y),2.); float h=h21(floor(q)); vec2 e=.5-abs(fract(q)-.5); float md=min(e.x*96.,e.y*140.),wash=smoothstep(4.,70.,go);
  float r_=p.y+262.+52.*sin(p.x*.0062+1.)+p.x*.22,w_=15.+4.*sin(p.x*.013),bd=abs(r_)-w_,wet=smoothstep(1.,-1.,bd); vec3 c=vec3(.655,.600,.500)*(.93+.14*vq(vec3(p*.03,9.))); vec3 tint=h<.3?vec3(.80,.90,.62):h<.55?vec3(1.02,.90,.62):h<.8?vec3(.70,.84,.60):vec3(.96,.88,.72); c*=mix(vec3(1.),tint,wash*.75*(1.-wet)); c=mix(c,vec3(.52,.62,.68),wet*wash*.8);
  float ink=max(line(md,.55,fp),line(bd,.60,fp)); ink=max(ink,.55*line(bd+3.2,.28,fp)); ink=max(ink,.40*line(bd+7.5,.24,fp)); float fur=h<.55?p.x+.12*p.y:p.y-.2*p.x; ink=max(ink,.34*line(fract(fur/5.5)*5.5-2.75,.20,fp)*smoothstep(3.,6.,md)*(1.-wet)*smoothstep(2.4,.8,fp));
  { vec2 t=p/11.,i=floor(t); float g=h21(i+40.),wd=smoothstep(.60,.66,fq(vec3(p*.013,8.))); vec2 o=(vec2(h21(i+5.),h21(i+8.))-.5)*4.; float R=(fract(t.x)-.5)*(fract(t.x)-.5); R=length((fract(t)-.5)*11.-o)-3.2-1.4*g; ink=max(ink,line(R,.30,fp)*wd*.8*(1.-wet)); c*=1.-.16*wd*smoothstep(.5,-.5,R)*(1.-wet); }      // woods, as a map draws them: a ring for every crown
  c=mix(c,vec3(.085,.070,.060),clamp(ink,0.,1.)*.80); al=mix(al,c,of); }
void plan(vec2 p,float fp,inout vec3 al){ if(uMapK<=0.) return; country(p,fp,al); vec2 u=(p-uMapB.xy)/uMapB.zw; if(u.x<.01||u.y<.01||u.x>.99||u.y>.99) return; float f=length(max(abs(p-vec2(-1.,27.5))-vec2(29.,38.5),0.)),go=uMapK-f-16.*(vq(vec3(p*.045,3.))-.5)-3.*vq(vec3(p*.4,7.)); if(go<=0.) return;
  vec2 e=vec2(max(.13,fp*.5))/uMapB.zw; float c=texture2D(uMap,u).r,a=texture2D(uMap,u+vec2(e.x,0.)).r,b=texture2D(uMap,u-vec2(e.x,0.)).r,g=texture2D(uMap,u+vec2(0.,e.y)).r,h=texture2D(uMap,u-vec2(0.,e.y)).r; float in_=smoothstep(.985,.965,c),st=(abs(a-b)+abs(g-h))*100.,rg=abs(a+b-2.*c)+abs(g+h-2.*c);
  float ln=smoothstep(2.2,4.2,st)*smoothstep(.860,.880,max(max(a,b),max(g,h))),rd=smoothstep(.0016,.0040,rg)*(1.-smoothstep(.008,.020,rg))*in_*.55,ht=line(fract((p.x+p.y)*.55)-.5,.07,fp*.8)*smoothstep(.5,.1,fp); float wet=exp(-go*.16),fa=smoothstep(170.,95.,f); vec3 ink=vec3(.085,.070,.060);
  al=mix(al,vec3(.800,.755,.665)*(.95+.10*vq(vec3(p*.5,2.))),.86*in_*fa*smoothstep(3.,16.,go)*smoothstep(.925,.905,c)); al=mix(al,ink,clamp(max(ln,rd)+.28*ht*in_,0.,1.)*fa*smoothstep(0.,2.5,go)*(.72+.28*wet)); }
void paved(vec2 p,float n,float fp,float go,float full,inout vec3 al,inout vec3 N){ if(go<=0.) return; vec2 gr=abs(mod(p+vec2(3.5,2.),7.)-3.5),fi=floor((p+vec2(3.5,2.))/7.); float j=max(line(gr.x-.25,.045,fp),line(gr.y-.25,.045,fp)),t=h21(fi+3.); al=mix(al,al*(.86+.28*t),go*.8); al*=1.-.50*j*go; al=mix(al,vec3(.62,.555,.46)*(.80+.34*n+.10*t)*(1.-.45*j*go),full); N=normalize(mix(N,vec3(0.,1.,0.),max(.5*go,full))); }
// ---- the slab: the same beds of limestone as the church. Dressed with a wide chisel, worn, pitted
// four slabs meet under the sheet, so the name lies on two whole ones
vec3 slab(vec2 p){ float r=step(-6.,p.y)+step(66.,p.y)-step(p.y,-79.),x=p.x-(r<.5&&r>-.5?-2.:r>.5&&r<1.5?-46.:87.),w=r<.5&&r>-.5?128.:120.,c=floor(x/w),jy=min(min(abs(p.y+6.),abs(p.y-66.)),abs(p.y+79.)),jx=(.5-abs(fract(x/w)-.5))*w; return vec3(min(jx,jy),h21(vec2(c,r)+4.),h21(vec2(c,r)+19.)); }
float dress(vec2 p,float worn){ vec2 r=vec2(p.x*.961+p.y*.276,p.y*.961-p.x*.276); float b=r.y/6.4+.55*vq(vec3(r*.045,3.)),row=floor(b),f=fract(b); float s=r.x*1.02+r.y*.30+h11(row+5.)*9.+1.4*vq(vec3(r*.16,row)); float g=abs(fract(s)-.5)*2.; return (.085*g*g*(3.-2.*g)+.05*smoothstep(.10,.0,min(f,1.-f)))*(1.-worn)-.20*smoothstep(.84,.95,vq(vec3(p*1.25,11.)))*smoothstep(.50,.68,vq(vec3(p*.11,15.)))-.05*smoothstep(.76,.92,vq(vec3(p*3.3,5.)))+.07*vq(vec3(p*4.9,1.))+.10*vq(vec3(p*1.1,21.)); }
void top(vec2 p,float px,float fp,out vec3 al,out vec3 N,out vec3 own,out float sheen){ own=vec3(0.); sheen=0.;
  float n=fq(vec3(p*.052,2.)),m=fq(vec3(p*.21,7.)),bed=vq(vec3(p.x*.018,p.y*.115+.9*n,4.)),fine=vq(vec3(p*2.6,9.));
  vec3 sl=slab(p); al=mix(vec3(.430,.362,.262),vec3(.600,.530,.412),clamp(.5+(n-.5)*1.5+(m-.5)*.7,0.,1.)); al=mix(al,vec3(.560,.415,.262),smoothstep(.50,.78,bed)*.40); al=mix(al,vec3(.455,.430,.372),smoothstep(.56,.76,fq(vec3(p*.085+4.,17.)))*.40); al*=(.91+.18*fine)*(.86+.26*sl.y); al=mix(al,al*vec3(1.05,.97,.86),sl.z*.7);
  float near=smoothstep(.62,.16,fp),worn=.25+.75*smoothstep(.36,.60,fq(vec3(p*.07,31.)));
  // old sea: shells and crumbs of shell, paler than the mud they lie in
  { vec2 c=p/3.1,i=floor(c),f=fract(c)-.5; float h=h21(i+3.); if(h>.72){ vec2 o=(vec2(h21(i+9.),h21(i+17.))-.5)*.5; f=(f-o)*3.1; float a=h*40.; f=vec2(f.x*cos(a)-f.y*sin(a),f.x*sin(a)+f.y*cos(a)); float R=.28+.55*fract(h*17.),r=length(f*vec2(1.,1.45)),arc=line(r-R,.045,fp)*smoothstep(-.2,.35,f.y/R)+.6*line(r-R*.66,.03,fp)*smoothstep(-.1,.4,f.y/R); al=mix(al,vec3(.62,.57,.475),clamp(arc,0.,1.)*.55*near); } }
  // two hairlines that found their own way, and the stain of water that stood in them
  { float c1=p.x*.42+p.y*.91-34.+13.*(vq(vec3(p*.043,8.))-.5)+2.2*(vq(vec3(p*.33,2.))-.5); al*=1.-.55*line(c1,.055,fp)*smoothstep(.30,.55,vq(vec3(p*.05,44.)))-.10*exp(-abs(c1)*.8); }
  al=mix(al,al*vec3(.78,.74,.66),smoothstep(.60,.80,fq(vec3(p*.13,23.)))*.45);
  float jd=sl.x-.16*fq(vec3(p*mat2(.8,.6,-.6,.8)*.42,2.))-.55*smoothstep(.70,.88,fq(vec3(p*mat2(.8,.6,-.6,.8)*.55,8.)))-.05,jo=smoothstep(.10+fp*.6,-.10-fp*.6,jd-.10); al*=1.-.80*jo; al*=1.-.22*exp(-max(jd,0.)*.55);      // the joints, their broken edges and the dirt beside them
  const float e=.15; float h0=dress(p,worn),hx=dress(p+vec2(e,0.),worn),hz=dress(p+vec2(0.,e),worn); vec2 g=vec2(hx-h0,hz-h0)/e*near; al*=1.-.55*near*smoothstep(-.02,-.16,h0); al*=1.+.10*near*(h0*6.);
  N=normalize(vec3(-g.x*1.10,1.,-g.y*1.10));
  al*=mix(vec3(.440,.408,.380),vec3(1.),smoothstep(.0,.8,uDrift));      // in here the slab lies in the shade of a room. Outside, later, the sun is on it
  // the name: a V cut down the middle of every stroke. The mason opens the middle first and takes the walls out to the line
  vec3 w=word(p); if(w.x>-1.6&&uPrintK.y>0.){ float k=clamp(uPrintK.x*2.35-w.y*1.10-(1.-w.z)*.28,0.,1.); k=k*k*(3.-2.*k); float d=w.x+.05*(vq(vec3(p*1.3,6.))-.5)-mix(4.6,0.,k); float in_=smoothstep(-px*.7,px*.7,d)*uPrintK.y; vec2 s=slope(p,w.x); float L=max(length(s),.3); s/=L; float flank=smoothstep(.10,.55,L),lit=dot(s,vec2(-.60,-.80))*flank; 
    // the walls of the cut are laid with gold leaf: one side takes the window, the other keeps the shade, and a line of light runs along the bottom
    float cr=vq(vec3(p*vec2(.9,.9)+s.yx*2.,9.)),lf=fq(vec3(p*1.6,51.)); vec3 Nc=normalize(vec3(s.x*1.25+(cr-.5)*.22+(lf-.5)*.20,1.,s.y*1.25+(vq(vec3(p*1.7,3.))-.5)*.22)); N=normalize(mix(N,Nc,in_*mix(.55,1.,flank)));
    vec3 gold=mix(vec3(.52,.290,.075),vec3(.78,.525,.205),smoothstep(-.55,.75,lit+.5*(cr-.5)))*(.88+.24*lf); gold*=lit>0.?1.+.70*lit:1.+1.02*lit; gold*=1.-.55*smoothstep(1.5,.0,d)*max(-lit,0.); 
    float bare=smoothstep(.60,.68,fq(vec3(p*mat2(.8,.6,-.6,.8)*.9,41.)))*smoothstep(1.2,.1,d); gold=mix(gold,vec3(.20,.125,.065),bare*.75);
    gold*=mix(.42,1.,smoothstep(.0,.16+px,d)); al=mix(al,gold,in_); sheen=mix(sheen,1.5*(1.-bare),in_);
    own=vec3(1.5,.90,.30)*in_*exp(-pow((k-.80)*5.,2.))*step(.02,k)*(1.-step(.999,k))*.55;      // the leaf flares once as it is pressed in
    al*=1.+.55*exp(-abs(d+.22)*5.)*max(lit,0.)*(1.-in_)*k*uPrintK.y; }
  // the square is already in it: while the walls go up the joints run out over the slab, seven metres apart, where the square's own bands will lie
  float k=uDrift; if(k>0.){ paved(p,n,fp,runs(p,k,340.),smoothstep(.25,1.,k)*.75,al,N); plan(p,fp,al); }
}
`;
