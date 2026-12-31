import * as T from 'three'
import {turned} from './lathe.js'
import {PI,V} from './base.js'
import {gilt,GOLD} from './mason.js'

// The six fittings on each mast have separate pivots at their final seats.
// The socket has chased flutes above and below a plain girdle.
const socket=turned([
 [-.36,.064],[-.319,.117],[-.297,.124],[-.279,.102],[-.256,.103],[-.207,.156,.019],
 [-.134,.211,.024],[-.064,.245,.022],[-.039,.246],[-.031,.26],[-.016,.257],[-.012,.247],
 [.012,.247],[.016,.257],[.031,.26],[.039,.246],[.064,.245,.022],[.134,.211,.024],
 [.207,.156,.019],[.245,.123],[.25,.123],[.259,.15],[.29,.15],[.306,.107],[.321,.053]
],32,8)
const post=turned([
 [-.55,.071],[-.438,.091],[-.42,.104],[-.401,.104],[-.393,.075],[-.34,.092],
 [-.296,.068,.011],[.068,.068,.011],[.087,.085],[.104,.085],[.114,.068],
 [.174,.068],[.201,.118],[.326,.118],[.387,.066],[.54,.066,.011],[.62,.071],[.71,.075]
],24,6)
const half=[[0,.125],[.078,.094],[.106,.066],[.142,.056],[.235,.056,.011],[.262,.071],[.285,.084],[.301,.077],[.318,.054],[.376,.062]]
const beam=turned([...half.slice(1).reverse().map(([a,b,k])=>[-a,b,k]),...half],20,5)
const bead=turned([
 [-.139,.052],[-.119,.081],[-.091,.08],[-.077,.061],[-.031,.107,.018],[.011,.11,.018],
 [.057,.086,.016],[.076,.052],[.091,.052],[.14,.001]
],24,6)
const z=V(0,0,1),left=new T.Quaternion().setFromAxisAngle(z,PI/2),right=new T.Quaternion().setFromAxisAngle(z,-PI/2)
export function crown(s,x,y,z){
 const k=1.12
 s.place(socket,x,y,z,1,1,1,gilt,GOLD)
 s.place(post,x,y+.75*k,z,k,k,k,gilt,GOLD)
 s.place(beam,x,y+1.03*k,z,k,k,k,gilt,GOLD,1,right)
 for(const a of [-1,1])s.place(bead,x+a*.44*k,y+1.03*k,z,k,k,k,gilt,GOLD,1,a===1?right:left)
 s.place(bead,x,y+1.51*k,z,k,k,k,gilt,GOLD)
}
