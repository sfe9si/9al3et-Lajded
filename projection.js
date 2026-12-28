 function project(mesh,slot,key){
   const p=mesh.attributes.position,uv=new Float32Array(p.count*2);
   const model=Number(key.slice(2))+Number(key[0])*29;
   const offsetU=(model*.61803399)%1,offsetV=(model*.41421356)%1;
   const scale=slot==='wheel_ink'?1:slot==='rim'||slot==='wheel_rim'||slot==='ink'?1.7:key[0]==='2'?.54:key[0]==='1'?1.42:1;
   for(let i=0;i<p.count;i+=3){
     // Select one plane per face, even where smooth corner normals differ.
     const a=p.getX(i+1)-p.getX(i),b=p.getY(i+1)-p.getY(i),c=p.getZ(i+1)-p.getZ(i);
     const d=p.getX(i+2)-p.getX(i),e=p.getY(i+2)-p.getY(i),f=p.getZ(i+2)-p.getZ(i);
     const ax=Math.abs(b*f-c*e),ay=Math.abs(c*d-a*f),az=Math.abs(a*e-b*d);
     for(let j=i;j<i+3;j++){
       const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
       let u,v;
       if(slot==='wheel_ink'&&ax<Math.max(ay,az)){
         u=x*3;v=Math.atan2(z,y)*4/Math.PI;
         if(j!==i)v+=8*Math.round((uv[2*i+1]-offsetV-v)/8);
       }else if(ax>=ay&&ax>=az){u=z;v=y}
       else if(ay>=az){u=x;v=z}
       else {u=x;v=y}
       uv[2*j]=u*scale+offsetU;uv[2*j+1]=v*scale+offsetV;
     }
   }
   mesh.setAttribute('uv',new qI(uv,2))
 }
