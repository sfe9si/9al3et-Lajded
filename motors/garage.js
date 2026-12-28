// Lazy cache, one geometry per material and wheel. Model units are metres.
const scultaWorks=(()=>{
 const library=SCULTA_JSON, cache=new Map(),paint=SCULTA_PAINT
 // Packed linear data (G = roughness, B = metallic coverage) and tangent
 // normals. One deterministic, mipmapped tile per finish, shared by the fleet.
 function surface(kind,variation,strength){
   const N=128,h=new Float32Array(N*N),at=(x,y)=>((y&127)<<7)+(x&127)
   let seed=803
   for(let y=0;y<N;y++)for(let x=0;x<N;x++){
     seed=(Math.imul(seed,1664525)+1013904223)>>>0
     const grain=seed/4294967296-.5
     h[at(x,y)]=kind==='metal'?grain*.25+Math.sin(y*Math.PI*.625)*.19:
       kind==='tyre'?grain*.48-(Math.abs(Math.sin(Math.PI*(y+Math.abs(x-64)*.55)/16))<.24?.68:0):
       kind==='leather'?grain*.6+.17*Math.sin(x*Math.PI/4)*Math.cos(y*Math.PI/4):grain
   }
   function tile(normal){
     const canvas=document.createElement('canvas')
     canvas.width=canvas.height=N
     const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(N,N)
     for(let y=0;y<N;y++)for(let x=0;x<N;x++){
       const j=at(x,y),u=h[at(x-1,y)]-h[at(x+1,y)],v=h[at(x,y-1)]-h[at(x,y+1)]
       const f=127.5/Math.hypot(u,v,1)
       pixels.data.set(normal?[127.5+u*f,127.5+v*f,127.5+f,255]:
          [255,255-variation*(.5+h[j]),kind==='metal'?250+8*h[j]:255,255],4*j)
     }
     ctx.putImageData(pixels,0,0)
     const texture=new ki(canvas)
     texture.flipY=false
     texture.wrapS=texture.wrapT=VFX.RepeatWrapping
     texture.name='Sfax/'+kind+(normal?'/normal':'/rough-metal')
     return texture
   }
   const packed=tile(false),normalMap=tile(true)
   return mat=>{
     mat.roughnessMap=packed
     if(kind==='metal')mat.metalnessMap=packed
     mat.normalMap=normalMap
     mat.normalScale.setScalar(strength)
     return mat
   }
 }
 const enamel=surface('enamel',76,.036),alloy=surface('metal',120,.108),
       rubber=surface('tyre',54,.38),hide=surface('leather',74,.26)
 const finishes=new Map()
 function lacquer(color){
   if(color===_I)return color
   if(!finishes.has(color))finishes.set(color,enamel(new It({
     color,metalness:.46,roughness:.32,clearcoat:1,clearcoatRoughness:.105
   })))
   return finishes.get(color)
 }
 enamel(_I)
 const lamps=new aI({color:0xb01c17,emissive:0xff1404,emissiveIntensity:.5,roughness:.19})
 const mats={red:lamps,
   tyre:rubber(new aI({color:0x202125,roughness:.94,metalness:0})),
   ink:new aI({color:0x171a20,roughness:.59,metalness:0}),
   rim:alloy(new aI({color:0xd6dbde,roughness:.34,metalness:.97})),
   glass:new It({color:0x122538,metalness:0,roughness:.063,ior:1.52,
     clearcoat:.5,clearcoatRoughness:.04}),
   seat:hide(new aI({color:0x482e23,roughness:.79,metalness:0})),
   white:lacquer(0xf4f1e6),blue:lacquer(0x2968aa),
   warm:new aI({color:0xffad26,roughness:.18}),
   lamp:new aI({color:0xebfdff,roughness:.14,emissive:0xfff4df,emissiveIntensity:.85})
 }
 for(const [name,mat] of Object.entries(mats))mat.name='Sfax/'+name
 // Triangle-local dominant plane keeps the projection attached through turns,
 // wheel rotation and suspension movement. Align tyre UVs to the axle.
 function project(mesh,slot){
   const p=mesh.attributes.position,n=mesh.attributes.normal
   const uv=new Float32Array(p.count*2)
   for(let i=0;i<p.count;i++){
     const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
     const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i))
     let u,v
     if(slot==='wheel_ink'&&ax<.55){
       u=x*3;v=Math.atan2(z,y)*4/Math.PI
       if(i%3)v+=8*Math.round((uv[2*(i-i%3)+1]-v)/8)
     }else if(ax>=ay&&ax>=az){u=z;v=y}
     else if(ay>=az){u=x;v=z}
     else {u=x;v=y}
     uv[2*i]=u;uv[2*i+1]=v
   }
   mesh.setAttribute('uv',new qI(uv,2))
 }
 function parts(key){
   if(cache.has(key))return cache.get(key)
   const items=[]
   for(const [slot,[xyz,indices]] of Object.entries(library[key])){
     const wheel=slot.startsWith('wheel_'),bins=new Map()
     for(let j=0;j<indices.length;j+=3){
       const i=indices[j]*3
       const bin=wheel?(xyz[i+2]>0?2:0)+(key[0]==='1'||xyz[i]>0?1:0):-1
       let p=bins.get(bin)
       if(!p){p=[];bins.set(bin,p)}
       for(let h=j;h<j+3;h++){
         const k=indices[h]*3
         p.push(xyz[k]/10000,xyz[k+1]/10000,xyz[k+2]/10000)
       }
     }
     for(const [bin,p] of bins){
       const mesh=new iI()
       mesh.setAttribute("position",new qI(new Float32Array(p),3))
       mesh.computeVertexNormals();mesh.computeBoundingBox()
       if(wheel){
         const bb=mesh.boundingBox
         mesh.translate(-(bb.min.x+bb.max.x)/2,.275,-(bb.min.z+bb.max.z)/2)
       }
       if(key[0]!=='3')project(mesh,slot)
       mesh.computeBoundingSphere()
       mesh.name="Sculta/"+key+"/"+slot
       items.push([mesh,slot==='wheel_ink'?'tyre':slot.replace('wheel_',''),bin])
     }
   }
   cache.set(key,items)
   return items
 }
 function mount(parent,key,finish,rolling=false,overrides={}){
   if(rolling)for(const w of Ig){
     for(const q of [...w.children]){
       if(q.userData.scultaWheel)w.remove(q)
       else q.visible=false
     }
   }
   for(const [mesh,slot,bin] of parts(key)){
     const mat=overrides[slot]??(slot==='paint'?(key[0]==='3'?finish:lacquer(finish)):mats[slot])
     if(bin>=0&&rolling){
       const item=a(Ig[bin],mesh,mat,0,0,0)
       item.userData.scultaWheel=true
     }else if(bin<0)a(parent,mesh,mat,0,0,0)
     else{
       const [, , , , ,wd,len]=cars[+key.slice(2)]
       a(parent,mesh,mat,(bin%2?1:-1)*wd*.84,-.275,(bin<2?-1:1)*1.32*len)
     }
   }
 }
 // Existing traffic colliders are 4 m long and 1.8 m wide.
 const traffic=w2.map(({model},j)=>{
   const id=[14,2,10,5,15,8,3,19,0][j%9]
   const [, , , , ,wd,len]=cars[id]
   const rear=lamps.clone(),front=mats.lamp.clone()
   model.clear()
   const chassis=c(model,0,.603,0)
   chassis.scale.set(.96/wd,1,.971/len)
   mount(chassis,'0-'+id,parseInt(paint[id],16),false,{red:rear,lamp:front})
   return {rear,front}
 })
 return {mount,paint,lamps,traffic,count:Object.keys(library).length}
})()
