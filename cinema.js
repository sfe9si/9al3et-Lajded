// Cinematic camera and material extensions. No speed multiplier or physics changes.
const optics=(()=>{
 const baseFov=Ne.fov;
 let pace=0;
 function update(dt){
   const goal=uA&&!fleet.flight?Math.min(1,Math.abs(Hg)/38):0;
   pace+=(goal-pace)*(1-Math.exp(-Math.min(.12,dt)*(goal>pace?3.6:5.2)));
   const f=baseFov+(IA.staticLens?0:pace*(JC?5:11));
   if(Math.abs(f-Ne.fov)>.025){Ne.fov=f;Ne.updateProjectionMatrix()}
   return IA.staticLens||JC?0:pace;
 }
 return {update,get pace(){return pace}};
})();
function surfaceDetail(material){
 const src=material.map?.image;
 if(!src||!src.width)return false;
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});
 const width=canvas.width=Math.min(1024,src.width),height=canvas.height=Math.min(1024,src.height);
 ctx.drawImage(src,0,0,width,height);
 const rgba=ctx.getImageData(0,0,width,height),data=rgba.data,lum=new Float32Array(width*height);
 for(let i=0,j=0;i<lum.length;i++,j+=4)lum[i]=(data[j]*.21+data[j+1]*.72+data[j+2]*.07)/255;
 for(let i=0;i<lum.length;i++){
   const x=i%width,y=(i-x)/width;
   const avg=(lum[i+(x===0?width-1:-1)]+lum[i+(x===width-1?1-width:1)]+lum[i+(y===0?lum.length-width:-width)]+lum[i+(y===height-1?width-lum.length:width)])*.25;
   const crease=Math.max(0,avg-lum[i]);
   data[i*4]=255*(1-Math.min(.49,crease*3.1));
   data[i*4+1]=255*Math.min(1,.94-.29*lum[i]+crease*1.9);
   data[i*4+2]=0;
 }
 ctx.putImageData(rgba,0,0);
 const packed=new ki(canvas);
 for(const k of ['wrapS','wrapT','flipY','rotation','anisotropy'])packed[k]=material.map[k];
 packed.repeat.copy(material.map.repeat);packed.offset.copy(material.map.offset);
 material.roughnessMap=material.aoMap=packed;material.aoMapIntensity=.78;material.needsUpdate=true;
 return true;
}
const cinematic=(()=>{
 const V=VFX,damage={value:0},metrics={surfaces:0,instances:0,reflections:0};
 for(const mat of new Set([u,w,G,DA]))if(surfaceDetail(mat))metrics.surfaces++;
 // Deterministic gravel and succulent leaves in curb beds, batched by material.
 const [put,bake]=cA(),beds=c(gI);
 let seed=1928;
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 for(const [x,z] of [[-10.58,10.96],[11.52,10.65],[21.36,19.42],[-32.51,18]]){
   for(let i=0;i<72;i++){
     const angle=rand()*Math.PI*2,r=.38+rand()*.58,size=.019+rand()*.062;
     put(0xffffff,x+r*Math.cos(angle),.073,z+r*Math.sin(angle),size,.014+rand()*.023,size*.73,[0xb29c80,0x8d7257,0xdfc6a2][i%3],angle,0,0,Q);
     metrics.instances++;
   }
   for(let j=0;j<5;j++){
     const phi=j*1.257+rand()*.36,bx=x+.65*Math.cos(phi),bz=z+.65*Math.sin(phi);
     for(let k=0;k<12;k++){
       const a=k*2.399,h=.09+rand()*.12,r=.06+rand()*.07;
       put(0xffffff,bx+r*Math.sin(a),.075+h*.68,bz+r*Math.cos(a),.037,h,.022,[0x667339,0x838b4e,0x495b32][k%3],a,.64+rand()*.41,0,Q);
       metrics.instances++;
     }
   }
 }
 bake(beds);
 return {damage,metrics};
})();
