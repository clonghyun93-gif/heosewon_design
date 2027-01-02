import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const V=T.Vector3, pi=Math.PI
export function createPino(){
 const root=new T.Group()
 root.name='PINO'
 function add(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
 function group(p,...xyz){return add(p,new T.Group(),...xyz)}
 function mat(color,metalness=.08,roughness=.42,emissive=0){
   return new T.MeshStandardMaterial({color,metalness,roughness,emissive})
 }
 const white=mat(0xf2f6ff,.15,.26),silver=mat(0x9eafcc,.48),suit=mat(0x233354),lapel=mat(0x394d74),ink=mat(0x101a32),black=mat(0x080d1b,.24,.22),blue=mat(0x1463df,.26),cyan=mat(0x18caff,.1,.2,0x007bff),light=mat(0xffffff,0,.3,0xd5faff),paper=mat(0xffffff),gold=mat(0xffae20),teal=mat(0x00ab97)
 function mesh(p,g,m,...xyz){return add(p,new T.Mesh(g,m),...xyz)}
 function ball(p,m,x,y,z,a,b=a,c=a,n=24){
   const o=mesh(p,new T.SphereGeometry(1,n,n/2),m,x,y,z)
   o.scale.set(a,b,c);return o
 }
 function box(p,m,x,y,z,a,b,c,r=.02){
   return mesh(p,r?new RoundedBoxGeometry(a,b,c,2,r):new T.BoxGeometry(a,b,c),m,x,y,z)
 }
 function aim(o,a,b){
   o.position.lerpVectors(a,b,.5)
   o.quaternion.setFromUnitVectors(new V(0,1,0),new V().subVectors(b,a).normalize())
   o.scale.y=a.distanceTo(b)
 }
 function rod(p,m,a,b,r,t=r){
   const o=mesh(p,new T.CylinderGeometry(t,r,1,24),m)
   aim(o,new V(...a),new V(...b));return o
 }
 // Smooth cross-sections for fabric, molded plastic and leather.
 function turned(p,m,profile,depth=1,x=0,y=0,z=0){
   const path=new T.SplineCurve(profile.map(([r,h])=>new T.Vector2(r,h)))
   const o=mesh(p,new T.LatheGeometry(path.getPoints(profile.length*4),56),m,x,y,z)
   o.scale.z=depth
   return o
 }
 const wool=mat(0x222c48,0,.78),leather=mat(0x111728,.08,.32)
 suit.roughness=.73
 const legs=[]
 for(const s of [-1,1]){
   const leg=group(root,s*.43,.59,0);leg.rotation.z=s*.132
   turned(leg,wool,[[0,-.39],[.36,-.39],[.394,-.36],[.386,-.28],[.364,-.23],[.37,-.2],[.359,-.11],[.355,.26],[.373,.56],[0,.61]],1.12)
   const shoe=group(root,s*.49,0,.064);shoe.rotation.y=s*.2
   turned(shoe,ink,[[0,.015],[.33,.018],[.382,.043],[.382,.092],[.32,.128],[0,.13]],1.47,0,0,.083)
   turned(shoe,leather,[[0,.087],[.362,.091],[.386,.129],[.376,.184],[.329,.235],[.24,.274],[0,.292]],1.46,0,0,.083)
   legs.push({leg,shoe,s})
 }
 const body=group(root,0,1.02,0)
 turned(body,suit,[[0,.025],[.757,.015],[.87,.04],[.876,.111],[.787,.338],[.734,.72],[.744,1.056],[.68,1.229],[.437,1.356],[0,1.385]],.715)
 rod(body,ink,[0,1.18,0],[0,1.58,0],.32)
 ball(body,suit,0,1.098,.193,.635,.313,.339,48)
 const head=group(body,0,2.191,.028)
 const shell=mat(0xeaf0fc,.13,.245)
 const helmet=ball(head,shell,0,0,0,1.16,.881,.957,80)
 const hp=helmet.geometry.attributes.position
 for(let i=0;i<hp.count;i++){
   const h=hp.getY(i)
   hp.setX(i,hp.getX(i)*(1-.112*h))
   hp.setZ(i,hp.getZ(i)*(1-.087*h))
 }
 helmet.geometry.computeVertexNormals()
 // Flush, wraparound visor. Each ring follows the helmet surface.
 const glass=mat(0x080b17,.29,.19),trim=mat(0x7685a1,.65,.31)
 function visor(m,a,b,offset){
   const pts=[],idx=[],N=112
   for(let j=0;j<=24;j++)for(let i=0;i<N;i++){
     const r=(j+.001)/24.001,ang=2*pi*i/N
     const power=v=>Math.sign(v)*Math.abs(v)**.82
     const y=b*r*power(Math.sin(ang))-.049
     const x=a*r*power(Math.cos(ang))*(1-.115*y)
     const z=.957*(1-.087*y/.881)*Math.sqrt(Math.max(.001,1-(y/.881)**2-(x/(1.16*(1-.112*y/.881)))**2))
     pts.push(x,y,z+offset+.051*(1-r*r))
     const k=j*N+i,n=j*N+(i+1)%N
     if(j)idx.push(k-N,k,n,n,n-N,k-N)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
   g.setIndex(idx);g.computeVertexNormals();mesh(head,g,m)
 }
 visor(trim,1.016,.596,.009)
 visor(ink,.998,.576,.019)
 visor(glass,.979,.552,.026)
 const eyes=[]
 const azure=mat(0x008dff,.36,.22,0x003280)
 for(const s of [-1,1]){
   const eye=group(head,s*.411,-.045,.946);eye.rotation.y=s*.35
   ball(eye,light,0,0,.01,.112,.191,.047,40)
   eyes.push(eye)
   const ear=group(head,s*1.057,-.101,0);ear.rotation.z=-s*pi/2
   turned(ear,ink,[[0,-.135],[.405,-.1],[.443,-.025],[.437,.066],[0,.068]])
   turned(ear,shell,[[0,.008],[.4,.015],[.455,.067],[.45,.163],[.393,.24],[0,.245]])
   turned(ear,azure,[[0,.185],[.352,.195],[.39,.243],[.355,.321],[.211,.358],[0,.369]])
   for(const [r,h,w,m] of [[.314,.34,.019,cyan],[.354,.313,.012,white],[.119,.366,.013,cyan]]){
     mesh(ear,new T.TorusGeometry(r,w,12,64),m,0,h,0).rotation.x=pi/2
   }
   ball(ear,cyan,0,.365,0,.102,.038,.102)
   ball(ear,light,0,.391,0,.054,.013,.054)
 }
 for(let i=-2;i<=2;i++)box(head,trim,i*.102,-.28,-.929+i*i*.004,.043,.135,.033,.015).rotation.x=.26
 // Delivery uniform and parcel. Base shell and boots adapted from pino_3d a0c7fde.
 const uniform=mat(0x0064de,0,.68), navy=mat(0x122343,0,.66),accent=mat(0x003b9f)
 function print(parent,w,h,x,y,z,draw){
   const c=document.createElement('canvas'); c.width=512;c.height=256
   draw(c.getContext('2d'))
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
   return mesh(parent,new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,transparent:true}),x,y,z)
 }
 turned(head,uniform,[[0,.39],[1.11,.385],[1.13,.44],[1.06,.76],[.84,.985],[.46,1.108],[0,1.14]],.87)
 turned(head,uniform,[[1.126,.42],[1.133,.46],[1.13,.49]],.872)
 ball(head,uniform,0,1.14,0,.098,.055,.098)
 for(const s of [-1,1]){
   const seam=new T.CatmullRomCurve3([[0,1.14,0],[s*.32,1.085,.37],[s*.54,.96,.59],[s*.65,.735,.742],[s*.695,.49,.78]].map(p=>new V(...p)))
   mesh(head,new T.TubeGeometry(seam,24,.012,8),lapel)
 }
 const brim=group(head,0,.445,.793);brim.rotation.x=.084
 ball(brim,uniform,0,0,0,1.09,.077,.672,64)
 ball(brim,navy,0,-.032,0,1.057,.059,.665,64)
 print(head,.91,.425,0,.756,.948,c=>{
   c.font='900 203px Arial';c.fillStyle='white';c.textAlign='center';c.fillText('PINO',256,199,486)
 }).rotation.x=-.36
 turned(body,uniform,[[0,.01],[.88,.012],[.9,.11],[.803,.38],[.76,.85],[.78,1.09],[.65,1.29],[0,1.37]],.74)
 box(body,navy,0,1.078,.574,.164,.422,.06)
 for(const y of [1.014,1.167])ball(body,white,0,y,.613,.026)
 for(const s of [-1,1]){
   const collar=new T.Shape()
   collar.moveTo(0,0);collar.lineTo(s*.171,-.174);collar.lineTo(s*.38,.016);collar.lineTo(s*.255,.098);collar.closePath()
   mesh(body,new T.ExtrudeGeometry(collar,{depth:.025,bevelThickness:.012,bevelSize:.012,bevelSegments:3}),navy,0,1.253,.556).rotation.y=s*.26
 }
 print(body,.354,.157,-.4,1.007,.52,c=>{
   c.fillStyle='white';c.font='900 204px Arial';c.fillText('PINO',0,202,502)
 }).rotation.y=-.4
 function brandMark(c){
   c.fillStyle='#df210c'
   for(const x of [6,86]){
     c.save()
     c.translate(x+68,47)
     c.transform(1,0,-.43,1,0,0)
     c.fillRect(0,0,55,160)
     c.restore()
   }
 }
 print(body,.41,.19,.492,1.021,.461,brandMark).rotation.y=.42
 const cargo=group(body,0,.45,1.145)
 const kraft=mat(0xe3b37c,0,.87), tape=mat(0xe9be88,0,.36)
 box(cargo,kraft,0,0,0,1.83,1.025,1.09,.034)
 box(cargo,tape,0,0,0,.338,1.032,1.097,.009)
 box(cargo,mat(0x976032),0,.518,0,.012,.004,1.07,0)
 print(cargo,1.36,.68,0,.064,.555,c=>{
   brandMark(c)
   c.fillStyle='#101111';c.font='1000 138px Arial';c.fillText('PNO',213,169,295)
   c.font='bold 37px Arial';c.fillText('PARTS OFFICE',223,216)
 })
 print(cargo,.62,.31,.448,.518,.064,c=>{
   c.fillStyle='#fffaf0';c.fillRect(296,9,208,140)
   c.fillStyle='#142138';c.font='bold 26px Arial';c.fillText('PINO   /   01',308,42)
   for(let i=0;i<43;i++)c.fillRect(309+i*4.25,55,1+(i*7%3),51)
   c.fillRect(309,119,87,6);c.fillRect(408,119,55,6)
 }).rotation.x=-pi/2
 const grips=[]
 for(const s of [-1,1]){
   const shoulder=[s*.737,1.03,0], elbow=[s*1.01,.335,.55]
   ball(body,uniform,...shoulder,.296)
   rod(body,uniform,shoulder,elbow,.30,.24)
   rod(body,accent,[s*.864,.71,.251],[s*.91,.593,.345],.289,.275)
   ball(body,white,...elbow,.245)
   const arm=rod(body,white,elbow,[s*1.05,.18,1.3],.211,.146)
   const cuff=rod(body,uniform,elbow,[s*1.05,.18,1.3],.177,.17)
   // Local coordinates start at the carton corner. Mirror the complete grip.
   const glove=group(cargo,s*.915,-.245,.545)
   grips.push({arm,cuff,elbow:new V(...elbow),wrist:new V(s*1.055,-.269,.233)})
   glove.scale.x=s
   ball(glove,white,.136,0,-.206,.153,.247,.249,40)
   function digit(r,points){
     const path=new T.CatmullRomCurve3(points.map(p=>new V(...p)))
     mesh(glove,new T.TubeGeometry(path,24,r,16),white)
     ball(glove,white,...points.at(-1),r,r,r,32)
   }
   digit(.086,[[.158,.072,-.213],[.131,.178,-.166],[.085,.298,-.126]])
   for(const [y,end] of [[.117,-.137],[0,-.181],[-.117,-.161],[-.224,-.081]]){
     digit(y < -.2 ? .052 : .059,[[.175,y*.77,-.133],[.134,y,-.01],[.055,y,.053],[end,y*1.06+.018,.058]])
   }
 }
 const smooth=t=>{t=T.MathUtils.clamp(t,0,1);return t*t*(3-2*t)}
 function pose(t){
   // Six short steps, decelerating into the final plant. Look ahead of the turn.
   const walk=1-smooth((t-.49)/.18), phase=6*pi*Math.min(t/.66,1)
   const offer=smooth((t-.68)/.125)-smooth((t-.84)/.16)
   const nod=smooth((t-.72)/.12)-smooth((t-.84)/.16)
   const plant=Math.exp(-(((t-.668)/.037)**2))
   root.rotation.y=-.105-1.17*(1-smooth((t-.24)/.33))+.04*Math.sin(phase)*walk
   for(const {leg,shoe,s} of legs){
     const stride=-s*Math.cos(phase)*walk
     const lift=Math.max(0,s*Math.sin(phase))*walk
     shoe.position.set(.49*s,.20*lift,.064+stride*.424)
     shoe.rotation.x=-.30*stride*lift
     leg.position.set(.43*s,.59+.14*lift,.21*stride)
     leg.rotation.x=-.48*stride
   }
   body.position.y=1.02+.084*walk*Math.sin(phase)**2-.064*plant-.068*nod
   body.rotation.z=.044*walk*Math.sin(phase)
   head.rotation.set(-.035+.18*nod+.04*plant,.1+.33*Math.sin(pi*smooth((t-.13)/.48)),.05*nod)
   cargo.position.set(0,.45+.13*offer-.027*walk*Math.sin(2*phase)-.035*plant,1.145+.16*offer)
   followBox()
   for(const eye of eyes)eye.scale.y=1-.94*Math.exp(-(((t-.832)/.024)**2))
 }
 function followBox(){
   for(const {arm,cuff,elbow,wrist} of grips){
     const joint=wrist.clone().add(cargo.position)
     aim(arm,elbow,joint)
     aim(cuff,elbow.clone().lerp(joint,.79),elbow.clone().lerp(joint,.94))
   }
 }
 // Curved light strips sit just above the visor and follow the head tilt.
 const smiles=eyes.map(eye=>{
   const arc=group(head,...eye.position.toArray())
   arc.rotation.copy(eye.rotation)
   const path=new T.QuadraticBezierCurve3(new V(-.15,-.046,.047),new V(0,.245,.047),new V(.15,-.046,.047))
   mesh(arc,new T.TubeGeometry(path,24,.048,12),light)
   for(const x of [-.15,.15])ball(arc,light,x,-.046,.047,.048)
   arc.visible=false
   return arc
 })
 // Atlas rows 0-5 breathe, 6-9 settle the parcel, 10-11 smile.
 function idle(_,i){
   pose(1)
   const breath=i<48 ? Math.sin(pi*i/47)**2 : 0
   const t=(i-48)/31
   const lift=smooth((t-.12)/.28)-smooth((t-.47)/.44)
   const dip=smooth(t/.12)-smooth((t-.12)/.18)
   const smile=smooth((i-80)/15)
   const blink=Math.exp(-(((i-29)/1.12)**2))
   const pulse=breath+.65*lift+smile
   azure.emissiveIntensity=1+2.7*pulse
   cyan.emissiveIntensity=1+2*pulse
   body.position.y+=.043*breath-.05*dip+.028*lift
   cargo.position.y+=.012*breath+.18*lift-.05*dip
   cargo.position.z-=.085*lift
   followBox()
   head.rotation.x+=.012*breath+.15*(smooth(t/.22)-smooth((t-.35)/.42))
   head.rotation.z=.176*smile
   for(const eye of eyes){
     eye.visible=smile<.36
     eye.scale.y=(1-.93*blink)*(1-smooth(smile/.39))
   }
   for(const arc of smiles){
     arc.visible=smile>=.36
     arc.scale.y=.26+.74*smooth((smile-.36)/.55)
   }
 }
 return {root,pose,idle}
}
