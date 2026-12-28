 // Sculta coordinates in 0.1 mm. Clip the rear cap before fitting stepped lamp inserts.
 function insetLights(car,id){
  const [v,idx]=car.paint,[red,ri]=car.red;
  let z=-Infinity;
  // Ignore roof rails and spoilers beyond the planar back panel.
  const planes=new Map();
  for(let i=0;i<idx.length;i+=3){
   const d=v[idx[i]*3+2];
   if(d===v[idx[i+1]*3+2]&&d===v[idx[i+2]*3+2])planes.set(d,(planes.get(d)||0)+1);
  }
  for(const [d,n] of planes)if(n>=8)z=Math.max(z,d);
  const lamps=[],extras=[[],[]];
  for(let j=0;j<ri.length;j+=3){
   const tri=ri.slice(j,j+3).map(i=>red.slice(i*3,i*3+3));
   if(tri.every(p=>Math.abs(p[2]-z)<=330))lamps.push(...tri);
   else for(const p of tri){extras[1].push(extras[0].length/3);extras[0].push(...p)}
  }
  const pos=lamps.filter(p=>p[0]>0);
  if(!pos.length)return;
  const span=i=>[Math.min(...pos.map(p=>p[i])),Math.max(...pos.map(p=>p[i]))];
  const [l,r]=span(0),[b,t]=span(1),cy=(b+t)/2,h=Math.max(360,(t-b)/2);
  // Intersect the end cap at both heights. Leave a painted border at the shoulder.
  function widthAt(y){
   let max=0;
   for(let i=0;i<idx.length;i+=3){
    const ps=idx.slice(i,i+3).map(a=>v.slice(3*a,3*a+3));
    if(!ps.every(a=>a[2]===z))continue;
    for(let j=0;j<3;j++){
     const a=ps[j],b=ps[(j+1)%3];
     if(a[1]!==b[1]&&(y-a[1])*(y-b[1])<=0)
       max=Math.max(max,a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]));
    }
   }
   return max;
  }
  const outer=Math.floor(Math.min(r,widthAt(cy-h)-96,widthAt(cy+h)-96));
  if(outer-l<2000)return;
  const cx=(l+outer)/2,w=(outer-l)/2;
  car.red=extras;
  function face(slot,poly){
   const [a,d]=car[slot]??(car[slot]=[[],[]]);
   for(let j=2;j<poly.length;j++)for(const p of [poly[0],poly[j-1],poly[j]]){
    d.push(a.length/3);a.push(...p.map(Math.round));
   }
  }
  function clip(poly,k,bound,sign){
   const out=[];
   for(let j=0;j<poly.length;j++){
    const p=poly[j],q=poly[(j+1)%poly.length],a=sign*(p[k]-bound),b=sign*(q[k]-bound);
    if(a>=0)out.push(p);
    if(a*b<0)out.push(p.map((x,i)=>x+(q[i]-x)*a/(a-b)));
   }
   return out;
  }
  function remove(poly,side){
   if(!poly.length)return [];
   const keep=[];
   for(const [k,d,s] of [[0,side*cx-w,1],[0,side*cx+w,-1],[1,cy-h,1],[1,cy+h,-1]]){
    const outside=clip(poly,k,d,-s);if(outside.length>=3)keep.push(outside);
    poly=clip(poly,k,d,s);
   }
   return keep;
  }
  car.paint=[[],[]];
  for(let j=0;j<idx.length;j+=3){
   const p=idx.slice(j,j+3).map(i=>v.slice(3*i,3*i+3));
   if(p.every(q=>q[2]===z)){
    for(const a of remove(p,-1))for(const b of remove(a,1))face('paint',b);
   }else face('paint',p);
  }
  // Sections are ordered counterclockwise as seen from behind.
  // Each contour shares its boundary with the following bevel.
  function loft(x,y,steps,n=24,power=4){
   let prev;
   for(const [slot,rx,ry,d] of steps){
    const next=Array.from({length:n},(_,i)=>{
     const a=2*Math.PI*i/n,u=Math.cos(a),v=Math.sin(a);
     const f=slot?Math.pow(Math.abs(u)**power+Math.abs(v)**power,-1/power):1/Math.max(Math.abs(u),Math.abs(v));
     return [x+rx*u*f,y+ry*v*f,z+d];
    });
    if(prev)for(let i=0;i<n;i++){
     const j=(i+1)%n;
     face(slot,[prev[i],prev[j],next[j],next[i]]);
    }
    prev=next;
   }
   const [slot,,,d]=steps[steps.length-1];
   for(let i=0;i<n;i++)face(slot,[prev[i],prev[(i+1)%n],[x,y,z+d]]);
  }
  for(const side of [-1,1]){
   const center=side*cx;
   loft(center,cy,[[null,w,h,0],['ink',w-28,h-26,28],
    ['rim',w-65,h-56,122],['ink',w-113,h-85,134],
    ['red',w-142,h-112,22],['red',w-219,h-168,16],
    ['ink',w-244,h-187,-148]],32,id%2?4:6);
   const count=[5,3,7,4][id%4],pitch=2*(w-445)/count;
   for(let j=0;j<count;j++){
    const u=(j+.5)/count,dx=(u-.5)*pitch*count;
    const ry=(h-210)*(id%2?.66+.27*u:.88),rx=pitch*.42;
    const x=center+side*dx;
    loft(x,cy,[[null,rx,ry,-149],['rim',rx*.91,ry*.91,-95],
     [j===count-1&&id%3===1?'warm':'red',rx*.76,ry*.8,38],
     ['red',rx*.57,ry*.62,74]],12,id%3===0?2:4);
   }
   // Fasteners sit on the existing rear plate.
   for(const yy of [570,1330])loft(side*2010,yy,
    [[null,58,58,434],['rim',43,43,476],['ink',17,17,480]],8,2);
  }
  // Ribbed central valance. Keep the exhaust and wheel zones clear.
  const low=Math.min(...v.filter((_,i)=>i%3===1&&v[i+1]===z));
  const base=low+660;
  loft(0,base,[[null,3300,452,-8],['rim',3220,400,72],['ink',3130,340,107]],24,6);
  const ribs=5+2*(id%3);
  for(let j=0;j<ribs;j++){
   const x=(j/(ribs-1)-.5)*5260;
   loft(x,base,[[null,90,296,100],['ink',61,255,315],['rim',27,224,333]],8);
  }
  // Discard zero-area faces created at rounded clipping intersections.
  for(const slot of ['paint','ink','rim','red','warm']){
   if(!car[slot])continue;
   const [a,d]=car[slot],out=[];
   for(let i=0;i<d.length;i+=3){
    const p=d[i]*3,q=d[i+1]*3,r=d[i+2]*3;
    const x=a[q]-a[p],y=a[q+1]-a[p+1],z=a[q+2]-a[p+2];
    const u=a[r]-a[p],v=a[r+1]-a[p+1],w=a[r+2]-a[p+2];
    if(y*w!==z*v||z*u!==x*w||x*v!==y*u)out.push(d[i],d[i+1],d[i+2]);
   }
   car[slot][1]=out;
  }
 }
