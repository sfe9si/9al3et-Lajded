// Revolved tyre profiles, rims, hubs and swept spokes on both axles.
function bikeWheels(car,id){
 const rubber=[[],[],[]],metal=[[],[],[]];
 for(const z0 of [-7900,7900]){
  const width=id<3?670:id===8||id===9?900:780;
  function lathe(out,profile){
   const [v,t,n]=out,base=v.length/3,N=40;
   profile.forEach(([x,r],k)=>{
    const [x1,r1]=profile[Math.max(k-1,0)],[x2,r2]=profile[Math.min(k+1,profile.length-1)];
    const d=Math.hypot(x2-x1,r2-r1);
    for(let j=0;j<N;j++){
     const a=j*2*Math.PI/N,c=Math.cos(a),s=Math.sin(a);
     v.push(x,-2750+r*c,z0+r*s);
     n.push((r1-r2)/d*127,(x2-x1)*c/d*127,(x2-x1)*s/d*127);
     if(k){const p=base+k*N+j,q=base+k*N+(j+1)%N;t.push(p-N,q-N,p,p,q-N,q)}
    }
   })
  }
  lathe(rubber,[[-.85,2150],[-.99,2500],[-.98,2780],[-.8,3010],[-.51,3180],[-.25,3250],[0,3280],[.25,3250],[.51,3180],[.8,3010],[.98,2780],[.99,2500],[.85,2150]].map(([x,r])=>[x*width,r]));
  lathe(metal,[[-630,2010],[-670,2160],[-605,2270],[605,2270],[670,2160],[630,2010],[535,1960],[-535,1960],[-630,2010]]);
  lathe(metal,[[-820,1],[-820,380],[-560,545],[560,545],[820,380],[820,1]]);
  const [v,t,n]=metal,count=[6,7,9,14,12,9,6,5,5,8,8,10][id];
  for(let h=0;h<count;h++){
   const base=v.length/3;
   for(let j=0;j<=5;j++){
    const u=j/5,a=h*2*Math.PI/count+u*.27,r=350+u*1700;
    for(let k=0;k<8;k++){
     const x=Math.cos(k*Math.PI/4),y=Math.sin(k*Math.PI/4),b=(count>10?56:145)*(1-.42*u)*y;
     v.push(225*x,-2750+r*Math.cos(a)-b*Math.sin(a),z0+r*Math.sin(a)+b*Math.cos(a));
     n.push(127*x,-127*y*Math.sin(a),127*y*Math.cos(a));
     if(j){const p=base+j*8+k,q=base+j*8+(k+1)%8;t.push(p-8,p,q-8,p,q,q-8)}
    }
   }
  }
 }
 car.wheel_ink=rubber;car.wheel_rim=metal;
}
