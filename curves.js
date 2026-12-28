// Round each Sculta body once, before its material and wheel batches are cached.
// Coordinates use tenths of a millimetre. Only the painted shell, not the axles,
// determines the longitudinal profile of the bumpers.
function roundFleet(car,id){
 const length=Math.abs(Math.min(...car.paint[0].filter((x,j)=>j%3===2)));
 const width=Math.max(...car.glass[0].filter((x,j)=>j%3===0))/.85;
 const roof=Math.max(...car.glass[0].filter((x,j)=>j%3===1));
 const sport=[3,4,5,6,16,23].includes(id);
 const van=[11,12,13,18,21,22].includes(id);
 const bend=van?995:sport?2120:1670;
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const unit=a=>{const m=Math.sqrt(dot(a,a))||1;return [a[0]/m,a[1]/m,a[2]/m]};
 const clamp=x=>Math.max(0,Math.min(1,x));
 for(const [slot,[pos,idx]] of Object.entries(car)){
  const wheel=slot.startsWith('wheel_'),skin=slot==='paint'||slot==='glass';
  const P=[],map=new Map(),faces=[],adj=[],edges=new Map();
  function vertex(i){
   const p=pos.slice(3*i,3*i+3),k=p.join(',');
   if(!map.has(k)){map.set(k,P.length);P.push(p);adj.push(new Set())}
   return map.get(k);
  }
  for(let j=0;j<idx.length;j+=3){
   const a=vertex(idx[j]),b=vertex(idx[j+1]),c=vertex(idx[j+2]);
   if(a===b||b===c||a===c)continue;
   faces.push([a,b,c]);
   for(const [u,v] of [[a,b],[b,c],[c,a]]){
    adj[u].add(v);adj[v].add(u);
    const key=Math.min(u,v)*65536+Math.max(u,v);
    edges.set(key,(edges.get(key)||0)+1);
   }
  }
  const group=[],components=[];
  for(let a=0;a<P.length;a++)if(!group[a]){
   const g={ids:[a],low:[Infinity,Infinity,Infinity],high:[-Infinity,-Infinity,-Infinity]};
   components.push(g);group[a]=g;
   for(const j of g.ids){
    for(let d=0;d<3;d++){g.low[d]=Math.min(g.low[d],P[j][d]);g.high[d]=Math.max(g.high[d],P[j][d])}
    for(const b of adj[j])if(!group[b]){group[b]=g;g.ids.push(b)}
   }
   g.size=sub(g.high,g.low);g.box=g.ids.length===8&&g.size.every(x=>x>0);
   g.shell=slot==='paint'&&g.ids.length>150;
   g.radius=Math.min(...g.size)*.44;
   g.axis=g.box&&g.ids.every(a=>P[a].every((x,d)=>x===g.low[d]||x===g.high[d]));
   g.detail=slot==='lamp'&&g.box?6:g.shell||slot==='glass'?4:skin?3:g.box?3:wheel?1:1;
   if(g.box&&Math.min(...g.size)<150)g.detail=1;
   g.closed=g.ids.every(u=>[...adj[u]].every(v=>edges.get(Math.min(u,v)*65536+Math.max(u,v))===2));
  }
  // Insert samples on shared edges before relaxing. Protect the open seams at
  // the inset tail lamps and keep the bevel smaller than the thinnest part.
  const pts=[],tris=[],links=[],pin=[],groups=[],samples=new Map();
  function sample(a,b,c,i,j,n){
   const h=n-i-j;
   let key;
   if(!i&&!j)key=a;else if(i===n)key=b;else if(j===n)key=c;
   else if(!i||!j||!h){
    const u=!h?b:a,v=!j?b:c,f=!j?i:j;
    key=u<v?u+':'+v+':'+f:v+':'+u+':'+(n-f)
   }
   if(key!==undefined&&samples.has(key))return samples.get(key);
   const m=pts.length;
   if(key!==undefined)samples.set(key,m);
   const q=[0,1,2].map(d=>(P[a][d]*h+P[b][d]*i+P[c][d]*j)/n);
   pts.push(q);links.push([]);groups.push(group[a]);
   pin.push(group[a].shell&&q[2]>length-50);
   return m;
  }
  function tri(a,b,c){
   tris.push(a,b,c);links[a].push(b);links[b].push(c);links[c].push(a)
  }
  for(const [a,b,c] of faces){
   const n=group[a].detail;let prev;
   for(let j=0;j<=n;j++){
    const row=[];
    for(let i=0;i<=n-j;i++){
     row.push(sample(a,b,c,i,j,n));
     if(j){tri(prev[i],prev[i+1],row[i]);if(i)tri(row[i-1],prev[i],row[i])}
    }
    prev=row;
   }
  }
  const orig=pts.slice();
  for(let it=0;it<5;it++){
   const old=pts.slice();
   for(let i=0;i<old.length;i++){
    const g=groups[i];
    if(pin[i]||g.detail===1||!links[i].length)continue;
    const p=old[i],sum=[0,0,0];
    let weight=0;
    for(const j of links[i]){
     const v=sub(old[j],p),w=1/Math.max(30,Math.sqrt(dot(v,v)));
     for(let d=0;d<3;d++)sum[d]+=v[d]*w;
     weight+=w;
    }
    const limit=g.shell?675:slot==='glass'?455:Math.min(g.radius,320);
    const move=sum.map((s,d)=>s*.54/weight+p[d]-orig[i][d]);
    const scale=Math.min(1,limit/Math.max(.001,Math.sqrt(dot(move,move))));
    pts[i]=move.map((v,d)=>orig[i][d]+v*scale)
   }
  }
  for(let i=0;i<pts.length;i++){
   const group=groups[i],q=orig[i];
   if(group.axis&&group.detail>1){
    const lamp=slot==='lamp',r=group.radius;
    const radii=group.size.map((v,d)=>lamp?Math.min(v*.49,d===0?610:495):Math.min(v*.48,r*1.25));
    const center=q.map((v,d)=>Math.max(group.low[d]+radii[d],Math.min(group.high[d]-radii[d],v)));
    const norm=unit(q.map((v,d)=>(v-center[d])/radii[d]));
    pts[i]=center.map((v,d)=>v+norm[d]*radii[d]);
   }
   if(wheel)continue;
   let [x,y,z]=pts[i];
   const end=clamp((Math.abs(z)/length-.72)/.28);
   const lateral=Math.abs(x)/width;
   z-=Math.sign(z)*bend*lateral**3*end*end*(3-2*end);
   const crown=clamp((y-roof*.68)/(roof*.32));
   y+=crown*(van?270:475)*(1-Math.min(1,lateral*1.23)**2);
   if(slot==='lamp'&&group.box&&group.size[0]>2100){
    const t=(Math.abs(x)-Math.abs((group.low[0]+group.high[0])/2))/group.size[0];
    const mid=(group.high[1]+group.low[1])*.5;
    y=mid+(y-mid)*(.82-2.17*t*t)+t*(sport?580:315)+110*(1-4*t*t);
   }
   if(groups[i].shell){
    const round=clamp((lateral-.76)/.19);
    x*=1-.032*end**4*round;
   }
   pts[i]=[x,y,z];
  }
  // Angle-weighted normals keep the long hood and compact curved edges smooth.
  const ns=pts.map(()=>[0,0,0]),valid=[];
  for(let i=0;i<tris.length;i+=3){
   const a=tris[i],b=tris[i+1],c=tris[i+2];
   const normal=cross(sub(pts[b],pts[a]),sub(pts[c],pts[a]));
   if(dot(normal,normal)<.01)continue;
   const n=unit(normal);valid.push(a,b,c);
   for(let j=0;j<3;j++){
    const u=tris[i+j],v=tris[i+(j+1)%3],w=tris[i+(j+2)%3];
    const f=Math.acos(Math.max(-1,Math.min(1,dot(unit(sub(pts[v],pts[u])),unit(sub(pts[w],pts[u]))))));
    for(let d=0;d<3;d++)ns[u][d]+=n[d]*f;
   }
  }
  car[slot]=[pts.flat(),valid,ns.flatMap(v=>dot(v,v)<1e-10?[0,127,0]:unit(v).map(x=>Math.round(x*127)))];
 }
}
