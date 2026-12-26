// Walkable grid rasterized from the same fixed cuboids as the Rapier scene.
const atlas=(()=>{
 const N=531,half=265,mask=new Uint8Array(N*N),prev=new Int32Array(N*N),queue=new Int32Array(N*N);
 const clamp=v=>Math.max(0,Math.min(N-1,v)),ix=x=>clamp(Math.round(x/2)+half),node=(x,z)=>ix(z)*N+ix(x);
 const point=i=>[(i%N-half)*2,((i/N|0)-half)*2];
 for(const [x,y,z,w,h,d] of sfWalls){
   if(y+h/2<.22||y-h/2>1.72)continue;
   const lo=Math.max(0,Math.ceil((x-w/2-.38)/2)+half),hi=Math.min(N-1,Math.floor((x+w/2+.38)/2)+half);
   if(lo>hi)continue;
   for(let j=Math.max(0,Math.ceil((z-d/2-.38)/2)+half);j<=Math.min(N-1,Math.floor((z+d/2+.38)/2)+half);j++)mask.fill(1,j*N+lo,j*N+hi+1)
 }
 function near(x,z){
   let id=node(x,z);
   if(!mask[id])return id;
   for(let r=1;r<=8;r++)for(let a=-r;a<=r;a++)for(const b of [id+a+r*N,id+a-r*N,id+a*N-r,id+a*N+r])if(mask[b]===0)return b;
   return -1;
 }
 function path(x,z,tx,tz){
   const start=near(x,z),goal=near(tx,tz);
   if(start<0||goal<0||Math.max(Math.abs(x),Math.abs(z))>528)return [];
   prev.fill(-1);prev[start]=start;queue[0]=start;
   let head=0,end=1;
   while(head<end&&prev[goal]===-1){
     const id=queue[head++];
     for(const d of [-N,N,-1,1]){
       const k=id+d;
       if(prev[k]!==-1||mask[k]||(d===1&&k%N===0)||(d===-1&&id%N===0))continue;
       prev[k]=id;queue[end++]=k
     }
   }
   if(prev[goal]===-1)return [];
   let result=[],last=0;
   for(let i=goal;i!==start;i=prev[i]){
     let dir=i-prev[i];
     if(last!==dir)result.push(point(i));
     last=dir;
   }
   result.push(point(start));return result.reverse()
 }
 return {path,blocked:(x,z)=>mask[node(x,z)]===1};
})();
