from pathlib import Path

def integrate_shots(s):
 def sub(old,new):
  nonlocal s
  assert s.count(old)==1,old
  s=s.replace(old,new)
 i=s.rindex('function fire(){')
 s=s[:i]+Path('shots/rounds.js').read_text()+s[s.index('const hoop=a(gI',i):]
 sub('battle();stand(gun', 'rounds.step();battle();stand(gun')
 sub('return{key,tick,render,panel,scultaWorks,','return{key,tick,render,panel,scultaWorks,rounds,')
 sub('score:uA?lists[type]',"score+(rounds.label?' · '+rounds.label:''):uA?lists[type]")
 sub("m+' coups · '+(1/h).toFixed(1)+'/s'", "m+' coups · '+(1/h).toFixed(1)+'/s · '+Math.round(Math.min(70,v*1.75+6))+(arms[j][6]>1?' × '+arms[j][6]:'')+' dégâts'")
 sub('f.hp-Math.min(70,imp*1.75+6)','f.hp-Math.round(Math.min(70,imp*1.75+6))')
 sub('if(Math.random()<Math.max(.36,.95-dist*.018)){d.hp=Math.max(0,d.hp-10);d.wound=.28}',"""if(Math.random()>=Math.max(.36,.95-dist*.018)){
    dir.x+=Math.random()>.5?.16:-.16;dir.normalize()
   }
   rounds.launch(src,dir,0,null,f)""")
 sub('return {tour,menu,tick,hud,paint,',"""function alert(){
    if(!s.heat){agent.position.set(12,0,32);route=[];patrolClock=0;s.trust--}
    s.heat=Math.max(s.heat,26)
   }
 return {alert,tour,menu,tick,hud,paint,""")
 sub('car.speed+=Me(Math.min(limit,',"""if(car.damage){
   car.brakeTime=Math.max(0,car.brakeTime-A)
   limit=car.brakeTime?0:limit*(1-car.damage*.006)
   if(!car.brakeTime)car.damage=Math.max(0,car.damage-A*3)
 }
 car.speed+=Me(Math.min(limit,""")
 sub('if(!root.visible)continue;\n if(fleet.duel',"""if(ped.down>0){
   ped.down=Math.max(0,ped.down-A)
   root.rotation.x=-1.48*Math.min(1,(14-ped.down)*3,ped.down*2)
   if(!ped.down){ped.hp=100;ped.panic=3}
   continue
 }
 if(!root.visible)continue;
 if(fleet.duel""")
 sub('window.test={prologue,','window.test={setAim:(yaw,pitch)=>{zg=yaw;FB=pitch},boxes:y2,prologue,')
 return s
