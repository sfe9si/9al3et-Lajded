// Vehicle-specific damage. Impacts use a simulated velocity loss in m/s.
const tyres=(()=>{
 const damage=IA.punctures??={};
 let last='';
 function flat(){return damage[fleet.model]??-1}
 function apply(){
   const id=fleet.model+':'+flat();
   if(last===id)return;
   last=id;
   for(let i=0;i<4;i++){
     const bad=i===flat();
     ZI.setWheelRadius(i,bad?.253:.328);
     Ig[i].scale.y=Ig[i].scale.z=bad?.253/.328:1
   }
 }
 function hit(delta){
   if(delta<8||fleet.bike||flat()>=0)return;
   damage[fleet.model]=(Hg<0?2:0)+(r0>0?1:0);
   apply();oi()
 }
 function repair(){delete damage[fleet.model];apply()}
 function help(){
   if(Math.abs(Hg)>1.6||fleet.flight)return ag('Immobilise le véhicule au sol');
   if(sprint.active||challenge.running||fleet.duel||district.locked)return ag('Intervention indisponible pendant cette activité');
   if(IA.cash<6)return ag('Solde insuffisant');
   IA.cash-=6;repair();IA.fuel=Math.max(IA.fuel,12);Xo();oi();ag('Retour à Bab Diwan • Pneus changés • −6 DT')
 }
 return {apply,hit,repair,help,flat};
})();
