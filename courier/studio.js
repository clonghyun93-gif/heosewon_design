import * as T from 'three'
import {createPino} from './model.js'
export function render(){
   const scene=new T.Scene(),camera=new T.OrthographicCamera(-2.61,2.61,2.61,-2.61,.1,50)
   const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
   camera.position.set(0,4.85,12);camera.lookAt(0,2.3,0)
   const model=createPino()
   const studio=document.createElement('canvas')
   studio.width=512;studio.height=256
   const brush=studio.getContext('2d')
   brush.fillStyle='#222a42';brush.fillRect(0,0,512,256)
   brush.fillStyle='white'
   for(const rect of [[21,44,46,73],[274,42,64,74],[371,42,92,22],[113,80,21,96],[452,90,12,66]])brush.fillRect(...rect)
   const env=new T.CanvasTexture(studio)
   env.mapping=T.EquirectangularReflectionMapping
   scene.environment=env;scene.environmentIntensity=1.28
   renderer.shadowMap.enabled=true
   renderer.shadowMap.type=T.PCFSoftShadowMap
   model.root.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})
   scene.add(model.root,new T.HemisphereLight(0xfffaff,0xa7c2ed,.96))
   for(const [x,y,z,color,power] of [[-4,8,5,0xfff2df,1.85],[5,3,3,0xb7dbff,.45],[3,5,-4,0xbddfff,2.25]]){
     const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l)
     if(x<0){
       l.target.position.y=2;scene.add(l.target);l.castShadow=true
       Object.assign(l.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:1,far:16})
       l.shadow.camera.updateProjectionMatrix()
       l.shadow.mapSize.set(1024,1024);l.shadow.normalBias=.014;l.shadow.bias=-.0004
     }
   }
   return (n,count,motion)=>{
     const atlas=document.createElement('canvas'), ctx=atlas.getContext('2d')
     const cols=count===1?1:8
     atlas.width=n*cols;atlas.height=n*Math.ceil(count/cols)
     renderer.setSize(n*2,n*2)
     ctx.imageSmoothingQuality='high'
     for(let i=0;i<count;i++){
       model[motion](count===1?1:i/(count-1),i)
       renderer.render(scene,camera)
       ctx.drawImage(renderer.domElement,i%cols*n,Math.floor(i/cols)*n,n,n)
     }
     return atlas.toDataURL(count===1?'image/png':'image/webp',.92)
   }
}
