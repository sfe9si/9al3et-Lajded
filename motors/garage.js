// Lazy cache, one geometry per material and wheel. Model units are metres.
const scultaWorks=(()=>{
 const library=SCULTA_JSON, swatches=SCULTA_PALETTE, cache=new Map(),paint=SCULTA_PAINT
 const lamps=new aI({color:0xb01c17,emissive:0xff1404,emissiveIntensity:.5})
 const mats={red:lamps}
 for(const [key,hex] of Object.entries(swatches)){
  if(key==="red")continue
  mats[key]=new aI({color:parseInt(hex,16),metalness:key==="rim"?.75:.18,
    roughness:key==="glass"?.12:.42,emissive:key==="lamp"?0xfff4df:0,emissiveIntensity:.85})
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
       mesh.computeBoundingSphere()
       mesh.name="Sculta/"+key+"/"+slot
       items.push([mesh,slot.replace('wheel_',''),bin])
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
     const mat=overrides[slot]??(slot==="paint"?finish:mats[slot])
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
