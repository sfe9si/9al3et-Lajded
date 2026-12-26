// Arc-length tracks along the existing boulevard, with tangent-continuous turns.
const streets=(()=>{
const V=VFX;
const path=new V.CatmullRomCurve3([[-10,45.92],[12,45.92],[38,45.94],[61,45.98],[65.55,47.57],[67.62,52.13],[65.45,56.94],[61,58.94],[38,58.86],[12,58.74],[-10,58.64],[-14.05,56.94],[-15.84,52.18],[-14.14,47.61]].map(([x,z])=>new V.Vector3(x,0,z)),true);
path.arcLengthDivisions=600;path.updateArcLengths();
const len=path.getLength(),sample=t=>path.getPointAt((t%len)/len);
const cars=w2.map((entry,j)=>Object.assign(entry,{t:j*len/w2.length+7,speed:0,cruise:5.4+(j*3%7)*.51}));
for(let car of cars){const p=sample(car.t);car.model.position.copy(p);car.b.setTranslation(sI(p.x,.68,p.z),true)}
function drive(){
 for(let j=0;j<cars.length;j++){
 let car=cars[j],ahead=cars[(j+1)%cars.length],gap=(ahead.t-car.t+len)%len;
 let p=sample(car.t),limit=car.cruise*(IA.rain?.74:1)*(p.x>57||p.x< -6?.59:1);
 for(let block of [JA.position,...(uA?[]:[cI.root.position])]){
 if(block.distanceToSquared(p)>360)continue;
 for(let k=1;k<=16;k++){let q=sample(car.t+k);if(Math.hypot(q.x-block.x,q.z-block.z)<(block===JA.position?4.7:3.1)){gap=Math.min(gap,k+5);break}}
 }
 car.speed+=Me(Math.min(limit,Math.max(0,(gap-7)*.7))-car.speed,-6*A,2.3*A);
 let next=sample(car.t+Math.min(A*car.speed,Math.max(0,gap-6.7)));
 if(cars.some(o=>o!==car&&next.distanceToSquared(o.model.position)<27))car.speed=0;
 else{car.t=(car.t+Math.min(A*car.speed,Math.max(0,gap-6.7)))%len;p=next}
 const f=sample(car.t+.16).sub(sample(car.t+len-.16));
 car.model.position.copy(p);car.model.rotation.y=Math.atan2(-f.x,-f.z);car.b.setNextKinematicTranslation(sI(p.x,.68,p.z));car.b.setNextKinematicRotation(car.model.quaternion)
 }
}
NAV_SOURCE
// Low curb and segmented walkway along the boulevard.
const [pave,finishPave]=cA();
for(let [lo,hi,x0,x1] of [[34.86,38.29,-38,37],[66.77,71.02,-43,47]]){
 let cols=Math.round((x1-x0)/1.28),step=(x1-x0)/cols;
 for(let j=0;j<cols;j++){
 let px=x0+step*(j+.5);
 pave(0xcbbda9,px,.039,(lo+hi)/2,step-.012,.071,hi-lo,0xffffff);
 pave(0xded6bd,px,.047,lo<40?hi:lo,step-.019,.08,.21)
 }
 D((x1+x0)/2,.036,(lo+hi)/2,x1-x0,.072,hi-lo)
}
furniture(pave);finishPave(gI);
og.forEach((ped,j)=>{let lane=lanes[j%3],k=Math.floor(j/3);ped.lane=lane;ped.dir=k%2?1:-1;ped.prefer=lane[0]+.78+((k*7)%5)/5*(lane[1]-lane[0]-1.56);ped.model.root.position.set(lane[2]+3+(lane[3]-lane[2]-6)*(k/7),j%3?.079:0,ped.prefer);ped.route=nav[j%3];
 const pos=ped.model.root.position;
 pos.z=Me(pos.z,...ped.route.bounds(pos.x));
 ped.vel=sI();ped.pause=0});
function walk(){
 for(let [j,ped] of og.entries()){
 const root=ped.model.root,p=root.position,[lo,hi]=ped.lane,{start:left,end:right}=ped.route;
 root.visible=(IA.time>=6&&IA.time<21)||j%3===0&&j<9;
 if(!root.visible)continue;
 if(fleet.duel&&lo===30){ped.dir=p.x<0?-1:1;ped.wait=0}
 else if(p.x<left+.28&&ped.dir<0||p.x>right-.28&&ped.dir>0){ped.dir*=-1;ped.prefer=lo+.55+Math.random()*(hi-lo-1.1);ped.wait=.3+Math.random()*2}
 ped.wait-=A;
 let speed=ped.wait>0?0:fleet.duel&&lo===30?4.8:ped.v,vx=ped.dir*speed,vz=(Me(ped.prefer,...ped.route.bounds(p.x+ped.dir*.85,1.1))-p.z)*1.65;
 function steer(q,range,extra){
 let x=p.x-q.x,z=p.z-q.z,dist=Math.hypot(x,z);if(dist>range||dist<.001)return;
 let pressure=(1-dist/range)*extra;
 if(x*ped.dir<0&&Math.abs(z)<.86){vz+=(Math.abs(z)<.08?ped.dir:Math.sign(z))*pressure;vx*=Me(dist-.65,.05,1)}
 if(dist<1.17){vx+=x/dist*pressure;vz+=z/dist*pressure}
 }
 for(let other of og)if(other!==ped&&other.lane===ped.lane&&other.model.root.visible){
   const q=other.model.root.position;
   const t=sfMotion.entry(q.x-p.x,q.z-p.z,ped.vel.x-other.vel.x,ped.vel.z-other.vel.z,.78);
   if(t<1.25 && q.x*ped.dir>p.x*ped.dir){
     // Near a kerb, step toward the interior and slow down.
     let side=ped.dir;
     if(p.z<lo+.8)side=1;
     if(p.z>hi-.8)side=-1;
     vz+=side*(1.25-t)*1.14;
     vx*=.53+.35*t;
   }
   steer(q,2.5,1.94);
 }
 steer(JA.position,4.1,4);if(!uA)steer(cI.root.position,2.3,2.8);
 if(ped.wait>0)vx=vz=0;
 sfMotion.approach(ped.vel,vx,vz,(ped.wait>0?6:4.8)*A);
 let nx=Me(p.x+ped.vel.x*A,left,right),nz=Me(p.z+ped.vel.z*A,...ped.route.bounds(nx));
 if(og.some(q=>q!==ped&&q.lane===ped.lane&&q.model.root.visible&&Math.hypot(q.model.root.position.x-nx,q.model.root.position.z-nz)<.57)){nx=p.x;nz=p.z}
 let pace=Math.hypot(nx-p.x,nz-p.z)/A;
 if(pace>.07){let diff=Math.atan2(p.x-nx,p.z-nz)-root.rotation.y;root.rotation.y+=Math.atan2(Math.sin(diff),Math.cos(diff))*.2}
 p.x=nx;p.z=nz;ped.model.walk(pace,A)
 }
}
return {drive,walk,cars,nav}
})();
