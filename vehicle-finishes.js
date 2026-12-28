 // Embedded CC0 photo materials, shared across the vehicle catalogue.
 // The original finish stays in place until the complete set has decoded.
 const surfaceSources=__SOURCES__;
 function capturedFinish(kind,fallback,strength){
   const waiting=new Set();
   let ready=false;
   const textures=surfaceSources[kind].map((url,index)=>{
     const image=new Image();
     const promise=new Promise((resolve,reject)=>{
       image.onload=()=>{try{
         const canvas=document.createElement('canvas');
         canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
         canvas.getContext('2d').drawImage(image,0,0);
         const texture=new ki(canvas);
         texture.wrapS=texture.wrapT=VFX.RepeatWrapping;
         texture.anisotropy=4;
         if(index===0)texture.colorSpace=GI;
         texture.name='Sfax/Photo/'+kind+'/'+['color','rough','normal'][index];
         resolve(texture);
       }catch(error){reject(error)}};
       image.onerror=()=>reject(Error('Vehicle texture '+kind+' '+index));
     });
     image.src=url;
     return promise;
   });
   let maps;
   function bind(mat){
     mat.map=maps[0];mat.roughnessMap=maps[1];mat.normalMap=maps[2];
     mat.normalScale.setScalar(strength);
     mat.needsUpdate=true;
     return mat;
   }
   Promise.all(textures).then(images=>{
     maps=images;ready=true;waiting.forEach(bind);waiting.clear();
   }).catch(err=>{waiting.clear();console.warn(err)});
   return mat=>{
     fallback(mat);
     if(ready)return bind(mat);
     waiting.add(mat);return mat;
   }
 }
 const bodyPhoto=capturedFinish('finish',enamel,.31);
 const alloyPhoto=capturedFinish('alloy',alloy,.205);
 const photoRim=alloyPhoto(new aI({color:0xd6dbde,roughness:.41,metalness:.95}));
 const photoTrim=alloyPhoto(new aI({color:0x171a20,roughness:.64,metalness:.24}));
 const photoWhite=bodyPhoto(new It({color:0xf4f1e6,roughness:.34,metalness:.45,clearcoat:1,clearcoatRoughness:.12}));
 const photoBlue=bodyPhoto(new It({color:0x2968aa,roughness:.34,metalness:.45,clearcoat:1,clearcoatRoughness:.12}));
 const vehicleSlots={rim:photoRim,ink:photoTrim,white:photoWhite,blue:photoBlue};
 function vehicleMaterial(key,slot,finish,overrides){
   if(overrides[slot])return overrides[slot];
   if(slot==='paint')return key[0]==='3'?finish:lacquer(finish);
   return key[0]==='3'?mats[slot]:(vehicleSlots[slot]??mats[slot]);
 }
