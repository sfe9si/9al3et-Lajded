// Third-person walk. Automatic yaw never feeds back into the held movement vector.
const follow46=(()=>{
 let base=0,held=false,lastX=0,lastY=0,pause=0,pace=0;
 const delta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
 function free(){pause=1.2;held=false}
 function manual(){return zo||gp28.active&&(gp28.rx||gp28.ry||gp28.rear||gp28.aim)}
 function reset(){held=false;pace=0;pause=0}
 function heading(x,y){
  const n=Math.hypot(x,y);
  if(JC||fleet.armed||n<.08){held=false;return zg}
  x/=n;y/=n;
  // A new key or a deliberate new stick direction starts from the current view.
  if(!held||manual()||pause>0||lastX*x+lastY*y<.78){
   base=zg;lastX=x;lastY=y;held=true
  }
  return base
 }
 function update(dt){
  if(uA||JC||fleet.armed||fleet.flight||ni){reset();return}
  if(manual())free();
  pause=Math.max(0,pause-dt);
  const v=CI.linvel(),speed=Math.hypot(v.x,v.z);
  pace+=(Math.min(1,speed/6)-pace)*(1-Math.exp(-5*dt));
  if(!held||pause>0||speed<.35)return;
  const diff=delta(cI.root.rotation.y,zg);
  const step=Math.min(Math.abs(diff)*(1-Math.exp(-(4.6+pace*1.6)*dt)),dt*(3.25+pace));
  zg+=Math.sign(diff)*step
 }
 return {heading,update,free,reset,get distance(){return 5.3+.38*pace}}
})();
