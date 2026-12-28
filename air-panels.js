 // Aircraft sheet joints. Separate UVs leave the paint and photo maps intact.
 const panelSheets=new Map(),panelMeshes=new Map();
 function panelSheet(heli){
   if(panelSheets.has(heli))return panelSheets.get(heli);
   const canvas=document.createElement('canvas');
   canvas.width=2048;canvas.height=1024;
   const ctx=canvas.getContext('2d');
   ctx.lineJoin='round';ctx.lineCap='round';
   function stroke(draw,w=3){
     ctx.beginPath();draw();
     ctx.strokeStyle='rgba(16,24,33,.29)';ctx.lineWidth=w+2;ctx.stroke();
     ctx.strokeStyle='rgba(8,14,22,.79)';ctx.lineWidth=w;ctx.stroke();
   }
   function seam(x,y,u,v,w=3){
     stroke(()=>{ctx.moveTo(x,y);ctx.lineTo(u,v)},w);
     const n=Math.floor(Math.hypot(x-u,y-v)/19);
     ctx.fillStyle='rgba(27,32,38,.62)';
     for(let j=0;j<n;j++){
       const f=(j+.5)/n;
       ctx.fillRect(x+f*(u-x)+(x===u?6:0),y+f*(v-y)+(y===v?6:0),2.6,2.6)
     }
   }
   function hatch(x,y,w,h,r=9){
     stroke(()=>{
       ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);
       ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
       ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r);
       ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath()
     },3.8);
     for(const dx of [10,w-12])for(const dy of [9,h-11])ctx.fillRect(x+dx,y+dy,3,3);
   }
   // Fuselage unwrapped from belly to belly. Port and starboard doors.
   const stations=heli?[116,312,605,945,1105,1300,1515,1740,1890]:[107,209,382,612,821,1032,1243,1454,1665,1810,1940];
   for(const x of stations)seam(x,7,x,505,heli&&x>=1105?2:3.2);
   for(const y of [65,191,321,447])seam(96,y,heli?1300:1870,y,2.2);
   for(const y of [128,384]){
     if(heli){
       hatch(336,y-54,238,108,14);hatch(645,y-55,269,110,12);
       seam(815,y+20,871,y+20,5);hatch(972,y-30,103,60);
       for(let j=0;j<6;j++)seam(988+14*j,y-12,983+14*j,y+13,2)
     }else{
       hatch(422,y-49,139,98);hatch(1500,y-37,124,74);
       hatch(678,y+12,79,34,6);seam(510,y+19,537,y+19,5)
     }
   }
   hatch(1180,221,85,70);
   // Spanwise wing joints, separate flap and aileron hinge lines.
   for(const x of [96,260,453,667,862,1070,1260,1497,1668,1856])seam(x,530,x,1008,2.8);
   seam(12,602,2035,602);seam(12,800,2035,800,2);
   seam(92,885,1070,885,5);seam(1115,907,1945,907,5);
   for(const [x,y] of [[92,885],[1070,885],[1115,907],[1945,907]])seam(x,y,x,1008,4);
   hatch(311,667,98,70);hatch(724,686,86,65);
   stroke(()=>ctx.arc(1372,699,31,0,Math.PI*2));
   const map=new ki(canvas);map.flipY=false;map.anisotropy=4;map.name=heli?'Sfax/HeliJoints':'Sfax/PlaneJoints';
   const mat=new aI({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,roughness:.8,metalness:.12});
   mat.name=map.name;panelSheets.set(heli,mat);return mat;
 }
 function makePanels(key){
   if(panelMeshes.has(key))return panelMeshes.get(key);
   const heli=Number(key.slice(2))>=9;
   const pos=[],uv=[],normal=[];
   const stats={body:0,wing:0,fin:0,stabilizer:0};
   function triangles(slot){
     const [v,t]=library[key][slot],out=[];
     for(let j=0;j<t.length;j+=3)out.push(t.slice(j,j+3).map(i=>v.slice(3*i,3*i+3)));
     return out;
   }
   function emit(tri,chart,section){
     const [p,q,r]=tri;
     const [a,b,c]=q.map((x,i)=>x-p[i]),[d,e,f]=r.map((x,i)=>x-p[i]);
     const n=[b*f-c*e,c*d-a*f,a*e-b*d],len=Math.hypot(...n);
     if(!len)return;
     for(let j=0;j<3;j++){
       pos.push(...tri[j].map(x=>x/10000));normal.push(...n.map(x=>x/len));
       uv.push(chart[j][0]/2048,chart[j][1]/1024)
     }
     stats[section]++;
   }
   const white=triangles('white'),skin=white.slice(0,240);
   const rings=new Map();
   for(const [,y,z] of skin.flat()){
     const [lo,hi]=rings.get(z)||[Infinity,-Infinity];
     rings.set(z,[Math.min(lo,y),Math.max(hi,y)]);
   }
   const nose=Math.min(...rings.keys()),tail=Math.max(...rings.keys());
   for(const tri of skin){
     const chart=tri.map(([x,y,z])=>{
       const [lo,hi]=rings.get(z);
       const phi=Math.atan2(x,y-(lo+hi)/2);
       return [8+2032*(z-nose)/(tail-nose),256+248*phi/Math.PI];
     });
     if(Math.max(...chart.map(t=>t[1]))-Math.min(...chart.map(t=>t[1]))>248)
       for(const t of chart)if(t[1]>490)t[1]-=496;
     emit(tri,chart,'body');
   }
   // Main wing quads have swept and tapered edges. Match their actual corners
   // on each side and on both decks of the biplane.
   for(let j=276;j<white.length;j+=12){
     const faces=white.slice(j,j+12).filter(t=>t.every(p=>p[1]===t[0][1]));
     const corners=[...new Map(faces.flat().map(([x,y,z])=>[Math.abs(x),z]))].sort((a,b)=>a[0]-b[0]);
     if(corners.length!==4)continue;
     const lookup=new Map(corners.map(([x],i)=>[x,[[8,530],[8,1008],[2040,530],[2040,1008]][i]]));
     for(const tri of faces)emit(tri,tri.map(p=>lookup.get(Math.abs(p[0]))),'wing');
   }
   const aft=triangles('paint').filter(t=>t.every(p=>p[2]>tail*.53));
   for(const [axis,section] of [[0,'fin'],[1,'stabilizer']]){
     const faces=aft.filter(t=>t.every(p=>p[axis]===t[0][axis]&&(axis===1||Math.abs(p[0])<tail*.055)));
     const all=faces.flat();
     if(!all.length)continue;
     if(section==='fin'){
       // The fin is a swept parallelogram. Use its own chord for the rudder.
       const pts=[...new Map(all.map(p=>[p[1],p])).values()].sort((a,b)=>a[1]-b[1]);
       const chart=new Map(pts.map((p,i)=>[p[1],[[25,1006],[25,532],[2010,1006],[2010,532]][i]]));
       for(const tri of faces)emit(tri,tri.map(p=>chart.get(p[1])),section);
       continue;
     }
     const bounds=d=>[Math.min(...all.map(p=>p[d])),Math.max(...all.map(p=>p[d]))];
     const [lo,hi]=bounds(1-axis),[front,back]=bounds(2);
     if(hi<=lo||back<=front)continue;
     for(const tri of faces)emit(tri,tri.map(p=>[20+1960*(p[1-axis]-lo)/(hi-lo),534+470*(p[2]-front)/(back-front)]),section);
   }
   const geo=new iI();
   geo.setAttribute('position',new qI(new Float32Array(pos),3));
   geo.setAttribute('normal',new qI(new Float32Array(normal),3));
   geo.setAttribute('uv',new qI(new Float32Array(uv),2));
   geo.computeBoundingSphere();geo.name='Sculta/'+key+'/panel-lines';
   const bundle={geo,mat:panelSheet(heli),stats};
   panelMeshes.set(key,bundle);return bundle;
 }
