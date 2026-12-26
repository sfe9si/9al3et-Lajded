// Boulevard sprint. The timing gates are non-solid race markers.
const sprint=(()=>{
 const gates=[[0,52.4],[11,49.85],[23,54.95],[35,49.85],[47,54.95],[59,52.4]];
 const startX=-10,half=2.1;
 let active=false,ready=false,time=0,penalty=0,index=0,cleared=0,last,notice=0;
 const root=c(gI);root.visible=false;
 const lime=new ig({color:0x60ffd2}),gold=new ig({color:0xffba45}),ink=new ig({color:0x19232b}),white=new ig({color:0xfff9ed});
 const arches=gates.map(([x,z],i)=>{
   const group=c(root,x,0,z);
   const accent=i===5?gold:lime;
   for(const dir of [-1,1]){
     const side=dir*half;
     n(group,ink,0,.12,side,.45,.22,.45);
     n(group,accent,0,1.8,side,.096,3.4,.096);
     for(let j=0;j<3;j++)n(group,ink,0,.45+j*.37,side,.103,.14,.103);
   }
   n(group,accent,0,3.5,0,.12,.12,half*2+.12);
   if(i===5)for(let j=0;j<16;j++)for(let r=0;r<2;r++)
     n(group,(j+r)%2?ink:white,0,3.66+.24*r,(j-7.5)*.275,.09,.24,.275);
   for(let j=-3;j<=3;j++)n(group,accent,0,.065,j*.56,.18,.016,.32);
   return group;
 });
 const hud=document.createElement('div');
 hud.style.cssText='position:fixed;top:3%;left:50%;transform:translateX(-50%);padding:8px 14px;background:#0b1822ed;border-bottom:2px solid #60ffd2;border-radius:5px;font:600 clamp(10px,1.5vw,14px) system-ui;color:white;text-align:center;white-space:nowrap;pointer-events:none;z-index:3;font-variant-numeric:tabular-nums';
 document.body.append(hud);hud.hidden=true;
 const best=()=>Number.isFinite(IA.sprintMs)&&IA.sprintMs>0?(IA.sprintMs/1000).toFixed(2)+' s':'—';
 function stop(msg){
   active=ready=root.visible=false;hud.hidden=true;
   if(msg)ag(msg);
 }
 function start(){
   if(active)return stop('Sprint annulé');
   if(challenge.running||challenge.loading||fleet.duel||fleet.flight)return ag('Termine ton activité avant le sprint');
   if(Math.abs(Hg)>1.6)return ag('Arrête-toi pour démarrer le sprint');
   if(IA.fuel<=0)return ag('Fais le plein avant le sprint');
   fleet.selectCar();
   const q=new Jg().setFromAxisAngle(sI(0,1,0),-Math.PI/2);
   gg.setTranslation(sI(startX,.78,52.4),true);gg.setRotation(q,true);
   JA.position.copy(gg.translation());JA.quaternion.copy(q);
   CI.setEnabled(false);uA=true;JC=0;zg=-Math.PI/2;FB=.15;Oi=true;r0=0;
   index=cleared=penalty=time=notice=0;last=gg.translation();
   active=ready=root.visible=true;
   arches.forEach(a=>a.visible=true);
   hud.hidden=false;hud.textContent='4 portes • 15 DT   /   6 portes • 25 DT';
 }
 function tick(){
   if(!active)return;
   if(!uA||!fleet.fastback||fleet.duel||fleet.flight)return stop('Sprint interrompu');
   const p=gg.translation();
   if(Math.hypot(p.x-last.x,p.z-last.z)>2.5||Math.abs(p.z-52.4)>14||p.x<startX-5)return stop('Hors parcours');
   if(ready){
     if(Math.abs(p.x-startX)<.08)return;
     ready=false;
   }
   time+=A;notice=Math.max(0,notice-A);
   if(time>40)return stop('Temps écoulé');
   const [x,z]=gates[index];
   if(last.x<x&&p.x>=x){
     const fraction=(x-last.x)/(p.x-last.x);
     const cross=last.z+(p.z-last.z)*fraction;
     if(Math.abs(cross-z)<=half&&p.y<2.3)cleared++;
     else{penalty+=3;notice=1}
     arches[index++].visible=false;
     if(index===gates.length){
       if(cleared<4)return stop('Sprint • '+cleared+'/6 • Il faut 4 portes');
       const ms=Math.round((time-A*(1-fraction)+penalty)*1000);
       const record=!IA.sprintMs||ms<IA.sprintMs;
       if(record)IA.sprintMs=ms;
       const prize=cleared===6?25:15;
       IA.cash+=prize;
       const saved=oi();
       return stop((record?'Record ! ':'Sprint ')+(ms/1000).toFixed(2)+' s • '+cleared+'/6 • +'+prize+' DT'+(saved?'':' • Non sauvegardé'));
     }
   }
   last=p;
   const dz=gates[index][1]-p.z;
   hud.textContent='SPRINT   '+(index+1)+'/6   '+(time+penalty).toFixed(2)+' s   '+(notice?' +3 s ':Math.abs(dz)<1?' ↑ ':dz>0?' → ':' ← ')+' • '+Math.ceil(gates[index][0]-p.x)+' m';
 }
 return {start,tick,stop,get active(){return active},get label(){return active?'Abandonner le sprint':'Sprint • Bab Diwan  /  '+best()}};
})();
