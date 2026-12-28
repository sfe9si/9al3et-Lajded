// Round each Sculta body once, before its material and wheel batches are cached.
// Coordinates use tenths of a millimetre. Only the painted shell, not the axles,
// determines the longitudinal profile of the bumpers.
function roundFleet(car,id,bike=false){
 const length=Math.abs(Math.min(...car.paint[0].filter((x,j)=>j%3===2)));
 const width=Math.max(...car.glass[0].filter((x,j)=>j%3===0))/.85;
 const roof=Math.max(...car.glass[0].filter((x,j)=>j%3===1));
 const sport=[3,4,5,6,16,23].includes(id);
 const van=[11,12,13,18,21,22].includes(id);
 const bend=van?1580:sport?2470:2220;
 const cabin=car.glass[0].filter((x,j)=>j%3===2);
 const front=Math.min(...cabin),back=Math.max(...cabin);
 const belt=Math.min(...car.glass[0].filter((x,j)=>j%3===1));
 const midZ=(front+back)/2,halfZ=(back-front)/2;
 // Reconstruct local axes from perpendicular edges even on raked seats.
 function boxBasis(g,P){
  const a=P[g.ids[0]],v=g.ids.slice(1).map(j=>sub(P[j],a));
  for(let i=0;i<5;i++)for(let j=i+1;j<6;j++)for(let k=j+1;k<7;k++){
   const vs=[v[i],v[j],v[k]],axes=vs.map(unit);
   if(axes.some((u,h)=>Math.abs(dot(u,axes[(h+1)%3]))>.008))continue;
   const radii=vs.map(u=>Math.sqrt(dot(u,u))*.5);
   const center=g.low.map((n,d)=>(n+g.high[d])*.5);
   if(g.ids.every(id=>axes.every((ax,r)=>Math.abs(Math.abs(dot(sub(P[id],center),ax))-radii[r])<5)))return {axes,radii,center};
  }
 }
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
   if(g.box)g.basis=boxBasis(g,P);
   if(bike)g.detail=g.box?6:skin?4:2;
   if(!bike&&g.box&&skin)g.detail=5;
   g.rail=!bike&&slot==="rim"&&g.low[1]>roof&&g.size[2]>7000;
   if(g.rail)g.detail=9;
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
  for(let it=0;it<7;it++){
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
    const limit=g.shell?940:slot==='glass'?620:Math.min(g.radius,320);
    const move=sum.map((s,d)=>s*.54/weight+p[d]-orig[i][d]);
    const scale=Math.min(1,limit/Math.max(.001,Math.sqrt(dot(move,move))));
    pts[i]=move.map((v,d)=>orig[i][d]+v*scale)
   }
  }
  for(let i=0;i<pts.length;i++){
   const group=groups[i],q=orig[i];
   if(group.basis&&group.detail>1&&(bike||skin||slot==='ink')){
    const {axes,radii,center}=group.basis;
    const local=axes.map((ax,d)=>dot(sub(q,center),ax)/radii[d]);
    const exponent=bike?(slot==='paint'?2.45:slot==='glass'?2.65:3.0):3.05;
    const len=local.reduce((v,h)=>v+Math.abs(h)**exponent,0)**(1/exponent);
    pts[i]=center.map((c,d)=>c+local.reduce((s,h,j)=>s+h*radii[j]*axes[j][d]/len,0));
   }else if(group.axis&&group.detail>1){
    const lamp=slot==='lamp',r=group.radius;
    const radii=group.size.map((v,d)=>lamp?Math.min(v*.49,d===0?610:495):Math.min(v*.48,r*1.25));
    const center=q.map((v,d)=>Math.max(group.low[d]+radii[d],Math.min(group.high[d]-radii[d],v)));
    const norm=unit(q.map((v,d)=>(v-center[d])/radii[d]));
    pts[i]=center.map((v,d)=>v+norm[d]*radii[d]);
   }
   if(wheel)continue;
   let [x,y,z]=pts[i];
   if(bike){
    const g=group;
    if(slot==='paint'&&!g.box&&g.ids.length>=36){
     const u=(z-g.low[2])/g.size[2],v=(y-g.low[1])/g.size[1];
     x*=.78+.27*Math.sin(Math.PI*clamp(u))+.046*Math.sin(Math.PI*clamp(v));
     y+=Math.sin(Math.PI*clamp(u))*(v-.32)*490;
    }
    if((slot==='seat'||slot==='ink')&&g.box&&g.size[2]>4200&&g.high[1]>3000){
     const u=(z-g.low[2])/g.size[2];
     y+=420*(u-.42)**2-185*Math.sin(Math.PI*u);
    }
    if(slot==='glass'&&g.size[0]>1800)z+=410*(x/1700)**2;
    pts[i]=[x,y,z];continue;
   }
   // Continuous crown over the hood, shoulder and cabin. The same warp
   // carries doors, glass, trim, lamps and pillars, leaving the axles alone.
   const end=clamp((Math.abs(z)/length-.65)/.35);
   const lateral=Math.min(1.14,Math.abs(x)/width);
   const h=clamp((y-belt)/(roof-belt));
   const u=Math.min(1.12,Math.abs((z-midZ)/halfZ));
   const cheek=clamp((y+1850)/(belt+1850));
   const arch=Math.max(0,1-((Math.abs(z)/length-.64)/.185)**2);
   const roofLift=(van?680:1030)*(1-1.58*(lateral/.83)**2)-(van?750:1290)*u*u;
   y+=h*roofLift;
   if(group.rail)y-=940;
   y+=cheek*(1-h)*(250-490*lateral**3+arch*445*lateral**2);
   y-=(van?380:790)*end**2*(.24+.76*cheek);
   x*=1-(van?.082:.136)*end**3-.063*h*h+.031*Math.sin(h*Math.PI)+.027*arch*cheek;
   z-=Math.sign(z)*bend*lateral**3*end*end*(3-2*end);
   z-=(z-midZ)*h*(van?.035:.092);
   z+=Math.sign(z-midZ)*Math.sin(Math.PI*h)*(van?255:480)*Math.min(1,u*2);
   if(slot==='lamp'&&group.box&&group.size[0]>2100){
    const t=(Math.abs(x)-Math.abs((group.low[0]+group.high[0])/2))/group.size[0];
    const mid=(group.high[1]+group.low[1])*.5;
    y=mid+(y-mid)*(.82-2.17*t*t)+t*(sport?580:315)+110*(1-4*t*t);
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
