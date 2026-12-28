exec(open("verify.py").read().split("result=p.evaluate")[0])
p.evaluate("""()=>{
 const t=test,f=t.fleet
 window.ticks=n=>{for(let i=0;i<n;i++)t.tick()}
 window.equip=i=>{f.panel(3);document.querySelectorAll('#panel section button')[i].click()}
 window.fire=()=>{t.press('tir');t.release('tir')}
 window.move=(x,z)=>{t.body.setTranslation({x,y:.95,z},true);ticks(5)}
 window.aim=(x,y,z)=>{
   const p=t.hero.root.position,dx=x-p.x,dz=z-p.z
   t.setAim(Math.atan2(-dx,-dz),Math.atan2(p.y+1.53-y,Math.hypot(dx,dz)))
 }
 window.check=(ok,msg)=>{if(!ok)throw Error(msg+' / '+f.rounds.label)}
 ticks(8);equip(0);fire()
 check(f.rounds.count===1&&f.ammo===11&&!f.score,'instant')
 ticks(1);check(f.rounds.count===1&&!f.score,'time of flight')
 ticks(8);check(f.score===1&&!f.rounds.count,'target')
 for(let i=0;i<20;i++){
  equip(i);const cap=f.ammo;t.setAim(0,-.5);fire()
  check(f.ammo===cap-1&&f.rounds.count===({12:8,13:11,14:6,18:4}[i]||1),'rounds '+i)
  ticks(100);check(!f.rounds.count,'cleanup '+i)
 }
}""")
print('PASS 20 weapons and delayed scoring')
p.evaluate("""()=>{
 const t=test,f=t.fleet
 equip(15);move(26,33)
 {
   const [body,mesh]=t.boxes[0]
   const p=mesh.position;aim(p.x,p.y,p.z);fire();ticks(5)
   check(!body.isEnabled()&&!mesh.visible,'crate '+p.toArray())
 }
 equip(15);move(0,19);const c=t.car.position,w=t.state.wear
 aim(c.x,c.y,c.z);fire();ticks(6)
 check(t.state.wear>w,'car '+c.toArray())
 equip(15);f.panel(3);document.querySelector('#panel header button:last-child').click()
 ticks(2);check(f.duel&&f.guards.length===3,'mission')
 aim(0,1.25,37);fire();ticks(1);check(f.guards.length===3,'delayed damage')
 ticks(6);check(f.guards.length===2,'guard '+f.guards.length)
 const random=Math.random
 Math.random=()=>.1
 ticks(350)
 Math.random=random
 check(f.duel.hp<100,'return fire')
 t.press('x')
}""")
print('PASS destructible crate, wear and guard damage')
p.evaluate("""()=>{
 const t=test,f=t.fleet,ped=t.og[0],root=ped.model.root
 move(0,19);equip(15);const walk=t.streets.walk;t.streets.walk=()=>{}
 function place(z){root.visible=true;root.position.set(0,0,z);ped.vel.set(0,0,0);ped.wait=5}
 place(6);aim(0,1.48,6);fire();ticks(9);check(!ped.hp,'target blocks shot')
 equip(15);place(15);aim(0,1.2,15);fire();ticks(3)
 check(ped.hp===30&&t.state.negative.heat>0,'pedestrian')
 equip(15);place(15);aim(0,1.2,15);fire();ticks(3);check(ped.down>0,'down');t.streets.walk=walk
}""")
print('PASS cover, pedestrians and police response')
p.evaluate("""()=>{
 const t=test,car=t.streets.cars[0],c=car.model.position.clone()
 t.streets.drive=()=>{}
 move(c.x,c.z-5);equip(15);aim(c.x,.65,c.z);fire();ticks(4)
 check(car.damage>0&&car.brakeTime>0,'traffic '+c.toArray())
}""")
print('PASS traffic')
assert not errors
b.close();pw.stop()
