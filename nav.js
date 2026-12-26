// Cross-sections of continuous X-monotone sidewalk strips only.
// Cache conservative limits over 10 cm to handle vertical curb edges.
const nav = NAV_DATA;
const lanes=nav.map(n=>n.lane);
for(const route of nav){
 const [lo,hi,left,right]=route.lane;
 const edges=route.polys.flatMap(poly=>poly.map((a,i)=>[a,poly[(i+1)%poly.length]]));
 const cuts=[];
 for(let j=0;j<Math.round((right-left)*10);j++){
   const x=left+(j+.5)*.1;
   let floor=Infinity,ceil=-Infinity;
   for(const [[ax,az],[bx,bz]] of edges){
     if(x<Math.min(ax,bx)||x>=Math.max(ax,bx))continue;
     const z=az+(bz-az)*(x-ax)/(bx-ax);
     floor=Math.min(floor,z);ceil=Math.max(ceil,z);
   }
   if(floor<ceil)cuts[j]=[floor,ceil];
 }
 route.start=left+cuts.findIndex(Boolean)*.1+.05;
 route.end=left+cuts.length*.1-.05;
 if(!Number.isFinite(route.start)||route.end<=route.start)throw Error("Missing sidewalk");
 route.bounds=(x,r=.18)=>{
   const k=Math.floor((x-left)*10),span=Math.ceil(r*10);
   let a=lo,b=hi;
   for(let i=k-span;i<=k+span;i++)if(cuts[i]){
     a=Math.max(a,cuts[i][0]);b=Math.min(b,cuts[i][1]);
   }
   return [a+.04,b-.04];
 };
}
function furniture(pave){
 for(const [j,route] of nav.entries()){
   const y=j?.079:0;
   for(const [x,z] of route.benches){
     const side=z<route.lane[0]+1?-1:1;
     for(let k=-1;k<=1;k++){
       pave(0x996441,x,y+.46,z+k*.16,1.91,.057,.14);
       pave(0xa6744c,x,y+.64+k*.104,z+side*.263,1.91,.087,.052);
     }
     for(let d of [-.74,.74]){
       pave(0x34413f,x+d,y+.226,z,.086,.45,.39);
       pave(0x34413f,x+d,y+.56,z+.3*side,.06,.51,.06);
     }
     D(x,y+.235,z,1.93,.47,.56);
     D(x,y+.627,z+.27*side,1.93,.33,.085);
   }
 }
}
