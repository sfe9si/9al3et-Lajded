// Shared vertex-coloured meshes. Only the transforms are instanced per block.
const kit=(()=>{
 const data=CITY_DATA,geo={},mat=new aI({vertexColors:true,roughness:.66})
 for(const [name,[coord,groups]] of Object.entries(data)){
   const p=[],rgb=[]
   for(const [color,indices] of Object.entries(groups)){
     const col=new EA(+color)
     for(const i of indices){
       p.push(coord[3*i]*.0001,coord[3*i+1]*.0001,coord[3*i+2]*.0001)
       rgb.push(col.r,col.g,col.b)
     }
   }
   const shape=new iI()
   shape.name='MCP/'+name
   shape.setAttribute('position',new qI(new Float32Array(p),3))
   shape.setAttribute('color',new qI(new Float32Array(rgb),3))
   shape.computeVertexNormals();shape.computeBoundingSphere()
   geo[name]=shape
 }
 function add(root,id,x,y,z,w=1,h=1,d=1){return a(root,geo[id],mat,x,y,z,w,h,d)}
 function batch(put,id,x,y,z,yaw=0,w=1,h=1,d=1){put(mat,x,y,z,w,h,d,0xffffff,yaw,0,0,geo[id])}
 function report(){
   const counts={}
   gI.traverse(o=>{
     const name=o.geometry?.name
     if(name?.startsWith('MCP/'))counts[name.slice(4)]=(counts[name.slice(4)]||0)+(o.isInstancedMesh?o.count:1)
   })
   return counts
 }
 return {mat,geo,add,batch,report}
})()
