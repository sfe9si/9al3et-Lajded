 // Decode the selected model only. Three.js keeps the finished batches in cache.
 function unpackFleet(key){
   const model=roundedBodies[key],out={};
   for(const [slot,[n,encoded]] of Object.entries(model)){
    const bytes=atob(encoded),m=(bytes.length-3*n)/2;
    const v=new Int16Array(n),idx=new Uint16Array(m),normal=new Int8Array(n);
    for(let j=0;j<n;j++){
     v[j]=bytes.charCodeAt(j)|(bytes.charCodeAt(j+n)<<8);
     normal[j]=bytes.charCodeAt(j+2*n);
    }
    for(let j=0;j<m;j++)idx[j]=bytes.charCodeAt(3*n+j)|(bytes.charCodeAt(3*n+m+j)<<8);
    out[slot]=[v,idx,normal];
   }
   return out;
 }
