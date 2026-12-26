// Last call. Precompiled Ink tree and Blender meshes, no network required.
const call=(()=>{
 const story=CALL_TREE, parts=CALL_MODEL
 const palette={rubber:0x182129,steel:0xa6b0b3,vermilion:0xc73518,glass:0xadffed}
 for(const [key,coords,indices] of parts){
   const geom=new iI()
   geom.setAttribute('position',new qI(Float32Array.from(coords,n=>n/10000),3))
   geom.setIndex(indices);geom.computeVertexNormals()
   const mat=new VFX.MeshStandardMaterial({color:palette[key],metalness:key==='steel'?.74:.12,roughness:.42,emissive:key==='glass'?0x62e8cd:0,emissiveIntensity:1.6})
   const mesh=a(gI,geom,mat,-11,.04,13,1,1,1)
   mesh.castShadow=mesh.receiveShadow=true
 }
 const state=IA.lastCall??={path:[],lang:0,paid:false}
 const node=()=>state.path.reduce((n,i)=>n.choices[i][1],story)
 const target=()=>({intro:7,witness:4,mechanic:2,public:6,private:5,fix:3})[node().id]
 let active=false
 function cancel(){if(active){active=false;redirect(-1)}}
 function open(J,L){
   const n=node(),id=target(),ar=state.lang,lang=(fr,arabic)=>ar?arabic:fr
   const here=dist(id)<3.6&&!uA&&!fleet.flight
   const busy=()=>s.active||tour.active()||s.heat||sprint.active||challenge.running||fleet.duel||fleet.flight
   const ready=here&&!busy()
   J.innerHTML='<small>SFAX　•　'+(state.path.length+1)+'/3</small><h1></h1><p></p>'
   const h=J.querySelector('h1'),p=J.querySelector('p')
   h.dir=p.dir=ar?'rtl':'ltr'
   h.textContent=lang('Dernier appel','آخر مكالمة')
   p.textContent=state.paid||ready?n.text[ar]:busy()?lang('Termine ton activité en cours.','كمّل اللي تعمل فيه.'):lang('Rejoins ce lieu à pied, puis rouvre Dernier appel dans le téléphone. ','امشي على ساقيك وعاود حلّ آخر مكالمة في التليفون. ')+places[id][0]+' · '+Math.round(dist(id))+' m'
   if(state.paid){
     L(lang('Rejouer sans prime','عاود من غير منحة'),()=>{state.path=[];state.paid=false;oi();JB('call')})
   }else if(ready){
     if(n.choices.length)n.choices.forEach(([label],i)=>L(label[ar],()=>{
       state.path.push(i);active=true;redirect(target());oi();tick();sound();ag(places[target()][0])
     }))
     else L(lang(IA.callReward?'Terminer':'Terminer • +32 DT',IA.callReward?'كمّل':'كمّل • 32 د'),()=>{
       if(!IA.callReward){IA.cash+=32;IA.callReward=true}
       state.paid=true;cancel();save(lang('Dernier appel • Fin','آخر مكالمة • النهاية'))
     })
   }else if(!busy())L(lang('Suivre le GPS','تبّع الطريق'),()=>{active=true;redirect(id);tick();ag(places[id][0])})
   if(active)L(lang('Suspendre le guidage','وقّف التوجيه'),cancel)
   L(ar?'Français':'تونسي',()=>{state.lang=1-ar;oi();JB('call')})
   L(lang('Retour','رجوع'),()=>{})
 }
 return {open,cancel,get active(){return active}}
})()
