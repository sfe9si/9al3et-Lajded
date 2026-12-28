// Arcade projectiles, integrated at the same fixed step as the Rapier world.
const rounds=(()=>{
 const live=[],pool=[],marks=[],gold=new ig({color:0xffe09c}),orange=new ig({color:0xff7941})
 const spark=new ig({color:0xffcd71}),dot=new ig({color:0x393028})
 let message='',remaining=0,cursor=0
 function notice(label){message=label;remaining=.78;hitTime=.22}
 function launch(origin,direction,impulse,burst,enemy=null){
   const tracer=pool.pop()||a(gI,B,gold,0,0,0)
   tracer.castShadow=tracer.receiveShadow=false
   tracer.visible=false;tracer.material=enemy?orange:gold
   const speed=enemy?47:burst.speed
   live.push({p:origin.clone(),v:direction.clone().multiplyScalar(speed),tracer,impulse,burst,enemy,
     mission:duel,travel:0,range:enemy?65:130})
 }
 function recycle(i){
   const [q]=live.splice(i,1);q.tracer.visible=false;pool.push(q.tracer)
 }
 function impact(p,wall){
   let m=marks[cursor]
   if(!m){
     const mesh=a(gI,Q,spark,0,0,0)
     mesh.castShadow=mesh.receiveShadow=false
     m=marks[cursor]={mesh}
   }
   cursor=(cursor+1)%48
   m.mesh.visible=true;m.mesh.position.copy(p);m.wall=wall;m.age=0
   m.mesh.material=spark;m.mesh.scale.setScalar(.053)
 }
 // Pedestrian roots are animated outside Rapier. Find the nearest point of
 // entry into their upright volume, clipped by the first solid world hit.
 function personHit(p,d,limit){
   let victim=null
   const k=d.x*d.x+d.z*d.z
   for(const ped of og){
     const root=ped.model.root
     if(!root.visible||ped.down>0)continue
     const x=p.x-root.position.x,z=p.z-root.position.z,y=p.y-root.position.y
     const b=x*d.x+z*d.z,c=x*x+z*z-.295**2,disc=b*b-k*c
     if(disc<0||k<1e-9&&c>0)continue
     let lo=0,hi=limit
     if(k>=1e-9){
       const h=Math.sqrt(disc)
       lo=Math.max(lo,(-b-h)/k);hi=Math.min(hi,(-b+h)/k)
     }
     if(Math.abs(d.y)<1e-8){if(y<.03||y>1.8)continue}
     else{
       const a=(.03-y)/d.y,b=(1.8-y)/d.y
       lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b))
     }
     if(lo<=hi&&lo<limit){limit=lo;victim=ped}
   }
   return victim&&{victim,distance:limit}
 }
 function damagePed(ped,damage){
   const old=ped.hp??100
   ped.hp=Math.max(0,old-damage);ped.wait=0;ped.panic=6
   if(!ped.hp){ped.down=14;ped.vel.set(0,0,0);ped.model.walk(0,A)}
   notice('Passant −'+(old-ped.hp)+' · '+ped.hp+' PV')
   district.alert()
 }
 function resolve(q,hit,point,dir){
   const body=hit.collider.parent(),handle=hit.collider.handle
   if(q.enemy){
     if(duel&&duel===q.mission&&handle===Ei.handle){
       duel.hp=Math.max(0,duel.hp-10);duel.wound=.28
       if(!duel.hp)endDuel('Échec · G pour réessayer')
     }
     return
   }
   const foe=foes.find(f=>f.hp>0&&f.col.handle===handle)
   if(foe){
     const old=foe.hp
     strike(hit,q.impulse)
     notice('Garde −'+(old-foe.hp)+' · '+foe.hp+' PV')
     return
   }
   if(body?.isDynamic())body.applyImpulseAtPoint(dir.clone().multiplyScalar(q.impulse),point,true)
   if(body?.handle===gg.handle){
     IA.wear=Math.min(100,IA.wear+Math.max(1,Math.round(q.burst.damage*.24)))
     notice('Véhicule · dégâts '+Math.round(IA.wear)+' %')
     oi()
   }
   const car=w2.find(o=>o.b.handle===body?.handle)
   if(car){
     car.damage=Math.min(100,(car.damage||0)+Math.ceil(q.burst.damage*.45))
     car.brakeTime=car.damage===100?8:1.6
     notice('Trafic · dégâts '+car.damage+' %')
     district.alert()
   }
   const crate=y2.find(([b])=>b.handle===body?.handle)
   if(crate){
     const [b,mesh]=crate
     crate.hp=Math.max(0,(crate.hp??55)-q.burst.damage)
     notice('Caisse · '+crate.hp+' PV')
     if(!crate.hp){b.setEnabled(false);mesh.visible=false;crate.reset=20}
   }
   const mark=targets.find(t=>t.col.handle===handle)
   if(mark&&Math.hypot(point.x-mark.p.position.x,point.y-1.5)<.54&&!q.burst.scored){
     q.burst.scored=true;score++;hitTime=.2
     if(score%10===0){IA.cash+=3;oi();ag('Série de 10 · +3 DT')}
   }
 }
 function step(){
   remaining=Math.max(0,remaining-A)
   for(const m of marks)if(m.mesh.visible){
     m.age+=A
     if(m.age>.075){m.mesh.material=dot;m.mesh.scale.setScalar(.024)}
     if(m.age>(m.wall?5:.1))m.mesh.visible=false
   }
   y2.forEach((crate,j)=>{
     if(!crate.reset)return
     crate.reset=Math.max(0,crate.reset-A)
     if(crate.reset)return
     const [b,mesh]=crate,x=26+j*.92
     if(Math.hypot(x-JA.position.x,28-JA.position.z)<3||ci(x,28)<1){crate.reset=1;return}
     b.setEnabled(true);b.setTranslation(sI(x,.48,28),true)
     b.setLinvel(sI(0,0,0),true);b.setAngvel(sI(0,0,0),true)
     b.setRotation({x:0,y:0,z:0,w:1},true);mesh.visible=true;crate.hp=55
   })
   for(let i=live.length-1;i>=0;i--){
     const q=live[i]
     if(q.mission!==duel||flight){recycle(i);continue}
     const displacement=q.v.clone().multiplyScalar(A)
     displacement.y-=4.905*A*A;q.v.y-=9.81*A
     const len=Math.min(displacement.length(),q.range-q.travel),dir=displacement.normalize()
     const ray=new wg.Ray(q.p,dir)
     const hit=e.castRay(ray,len,true,undefined,undefined,q.enemy?.col??Ei,q.enemy?.body??CI)
     const ped=!q.enemy&&personHit(q.p,dir,hit?.timeOfImpact??len)
     const distance=ped?ped.distance:hit?.timeOfImpact??len
     q.p.addScaledVector(dir,distance);q.travel+=distance
     if(ped||hit){
       impact(q.p,!ped&&!hit.collider.parent()&&!targets.some(t=>t.col.handle===hit.collider.handle))
       if(ped)damagePed(ped.victim,q.burst.damage)
       else resolve(q,hit,q.p,dir)
       recycle(i);continue
     }
     if(q.travel>=q.range-1e-6){recycle(i);continue}
     const streak=Math.min(.62,distance)
     q.tracer.position.copy(q.p).addScaledVector(dir,-streak*.5)
     q.tracer.lookAt(q.p);q.tracer.scale.set(.018,.018,streak);q.tracer.visible=true
   }
 }
 return {step,launch,get count(){return live.length},get label(){return remaining>0?message:''}}
})()
function fire(){
 if(gun<0||uA||flight||ni||delay>0||reload>0)return
 const [,,,rate,imp,spread,count]=arms[gun]
 if(!ammo)return load()
 ammo--;delay=rate;flash.visible=true
 const burst={scored:false,damage:Math.round(Math.min(70,imp*1.75+6)),speed:count>1?87:Math.min(215,102+imp*3)}
 const origin=cI.root.position.clone();origin.y+=1.53
 for(let j=0;j<count;j++){
   const dir=sI(-Math.sin(zg)*Math.cos(FB),-Math.sin(FB),-Math.cos(zg)*Math.cos(FB))
   dir.add(sI(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(spread*2)).normalize()
   rounds.launch(origin,dir,imp,burst)
 }
 if(!ammo)load()
}
