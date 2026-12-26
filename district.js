const district=(()=>{
 const chapters=SERIAL_DATA;
 const places=[...uB.map(p=>[p.name,p.x,p.z+2.4]),['Café du rempart',-26,25],['Bab Diwan',0,5],['Bancs du boulevard',12,32],['Place des affiches',-11,13]];
 const tour=SfaxTour.create(places,atlas);
 function choose(canvas){
   canvas.style.cursor='crosshair';
   canvas.title='Touche la carte pour suivre un point à pied';
   canvas.onclick=event=>{
     if(tour.active())return ag("Arrête la tournée dans le GPS");
     if(s.active)return ag('Suspends l’enquête avant de changer de destination');
     const r=canvas.getBoundingClientRect();
     const x=((event.clientX-r.left)/r.width-.5)*1060,z=((event.clientY-r.top)/r.height-.5)*1060;
     const pos=mC(),path=atlas.path(pos.x,pos.z,x,z);
     if(!path.length){Fe();return ag('Point inaccessible depuis cette zone')}
     places[8]=['Repère libre',...path.at(-1)];
     call.cancel();redirect(8);tick();Fe();ag('Repère GPS ajouté');
   }
 }
 const decisions=[
 ['Confier le film à Rim','Confier le film à Sami'],
 ['Masquer la signature','Publier la signature'],
 ['Accorder un délai','Prévenir Hédia'],
 ['Protéger Anis','Donner la parole à Anis'],
 ['Publier le dossier intégral','Épargner ton père'],
 ['Remettre les preuves','Fonder la coopérative']
 ];
 const answers=[
 ['Rim a mis le film à l’abri dans une boîte à outils.','Sami a gardé un second négatif dans sa presse.'],
 ['Le mécanicien a gardé son emploi.','Le mécanicien a perdu son poste. Il témoignera.'],
 ['Leïla a pu prévenir sa fille.','Hédia a reçu les premières excuses de Leïla.'],
 ['Anis reprend une vie discrète.','Anis devient le porte-parole des familles.'],
 ['Ton père figure en tête de la seconde page.','Inès garde le nom de ton père dans ses notes.']
 ];
 const s=IA.negative??={step:0,active:false,choices:[],shops:[],income:0,bank:0,trust:0,heat:0,visits:[0,0,0,0],cool:[0,0,0,0]};
 let manual=-1,line=[],clock=0,patrolClock=0,route=[],pulse,nearby=false;
 const beacon=a(gI,new Mi(1.35,.055,6,36),new ig({color:0x5eeada}),0,.12,0);
 beacon.rotation.x=Math.PI/2;beacon.visible=false;
 const quizzes=[
  ['Quel numéro cachait la poche ?','12','28'],
  ['Qui possède le dépôt ?','Naceur','Sami'],
  ['Qu’a financé la commission ?','Les études de Yassine','La presse de Sami'],
  ['Qui est le frère d’Hédia ?','Anis','Naceur'],
  ['Que propose Naceur ?','Les clés contre le silence','Une place au journal'],
  ['Qui a retrouvé la page ?','Sami','Inès']
 ];
 const agent=new YUKA.Vehicle(),aimPoint=new YUKA.Vector3();
 agent.maxSpeed=3.7;agent.maxForce=13;agent.steering.add(new YUKA.SeekBehavior(aimPoint));
 const cop=aC(12,32,0x162b48);cop.root.visible=false;
 n(cop.root,0x183456,0,1.82,0,.32,.085,.35);
 n(cop.root,0x98b7dc,0,1.34,-.159,.27,.056,.024);
 if(s.heat>0)agent.position.set(12,0,32);
 function sound(){
   try{pulse??=new Howl({src:['data:audio/wav;base64,SIGNAL_DATA'],format:['wav'],volume:.32});pulse.play()}catch{}
 }
 const episode=()=>chapters[Math.floor(s.step/10)]?.events[s.step%10];
 const goal=()=>s.active?episode()?.[0]??-1:manual;
 const dist=i=>ci(places[i][1],places[i][2]);
 function save(msg){ag(msg+(oi()?'':' • Sauvegarde indisponible'))}
 function redirect(i){
   manual=i;clock=0;line=[];nearby=false;
 }
 function patrol(p){
   const v=agent.position;
   cop.root.visible=s.heat>0;
   if(!s.heat)return;
   const distance=Math.hypot(p.x-v.x,p.z-v.z);
   s.heat=Math.max(0,s.heat-A*(distance>28?2:1));
   patrolClock-=A;
   if(patrolClock<=0){
     route=atlas.path(v.x,v.z,p.x,p.z).slice(1);patrolClock=.65;
   }
   while(route.length&&Math.hypot(route[0][0]-v.x,route[0][1]-v.z)<.7)route.shift();
   const [tx,tz]=route[0]||[p.x,p.z];
   aimPoint.set(tx,0,tz);
   const x=v.x,z=v.z;
   agent.update(A);
   if(atlas.blocked(v.x,v.z)){v.set(x,0,z);agent.velocity.set(0,0,0);patrolClock=0}
   cop.root.position.set(v.x,.04,v.z);
   cop.root.rotation.y=Math.atan2(x-v.x,z-v.z);
   cop.walk(Math.hypot(v.x-x,v.z-z)/A,A);
   if(distance<1.65||s.heat<=0){
     const fine=distance<1.65?Math.min(IA.cash,22):0;
     IA.cash-=fine;s.heat=0;cop.root.visible=false;
     save(fine?'Interpellé • −'+fine+' DT':'Recherche terminée');
   }
 }
 function tick(){
   const p=mC();patrol(p);
   if(tour.active()){
     if(uA||fleet.flight||fleet.duel||challenge.running||sprint.active||s.heat){
       tour.stop();redirect(-1);ag('Tournée interrompue');
     }else{
       const event=tour.step(p.x,p.z,A);
       if(event==='timeout'){redirect(-1);ag('Temps écoulé • Relance la tournée')}
       if(event==='next'){redirect(tour.next);sound();ag('Étape validée • '+tour.count+'/4')}
       if(event==='done'){redirect(-1);IA.cash+=18;sound();save('Bab Diwan • Tournée réussie • +18 DT')}
     }
   }
   beacon.scale.setScalar(tour.active()?tour.pulse:1);
   for(let i=0;i<4;i++)s.cool[i]=Math.max(0,s.cool[i]-A);
   if(s.shops.length&&(s.income+=A)>=90){s.income-=90;s.bank+=s.shops.length*4;oi()}
   if(s.active&&s.remaining>0&&(s.remaining-=A)<=0){
     s.active=false;s.remaining=0;redirect(-1);save('Délai dépassé • Relance la scène');
   }
   const id=goal();
   beacon.visible=id>=0&&!fleet.flight;
   if(!beacon.visible)return;
   const [,x,z]=places[id];beacon.position.set(x,.15,z);
   if((clock-=A)<=0){
     clock=.55;line=atlas.path(p.x,p.z,x,z);
     if(!tour.active()&&!nearby&&dist(id)<3.6){nearby=true;sound();ag(s.active?'À pied • E ou Agir pour enquêter':'Destination atteinte')}
   }
 }
 function paint(ctx,full,scale){
   if(goal()>=0){
     ctx.save();ctx.strokeStyle='#42f5dd';ctx.lineWidth=(full?4:3)/scale;ctx.beginPath();
     for(const [x,z] of line)ctx.lineTo(x,z);ctx.stroke();
     const [,x,z]=places[goal()];ctx.fillStyle='#ffcc59';ctx.beginPath();ctx.arc(x,z,6/scale,0,7);ctx.fill();ctx.restore();
   }
   if(s.heat){ctx.fillStyle='#ff564d';ctx.beginPath();ctx.arc(agent.position.x,agent.position.z,5/scale,0,7);ctx.fill()}
 }
 function hud(){
   const id=goal();
   if(id>=0)PI('task').innerHTML+='<br><span style="color:#6dffe2">'+(tour.active()?'Tournée '+(tour.count+1)+'/4 • '+tour.seconds+' s • ':s.active?'Dossier '+(s.step+1)+'/60 · ':call.active?'Dernier appel · ':'GPS · ')+places[id][0]+' · '+Math.round(dist(id))+' m'+(s.remaining>0?' · '+Math.ceil(s.remaining)+' s':'')+'</span>';
   if(s.heat)PI('task').innerHTML+='<br><b style="color:#ff8e73">Recherche • '+Math.ceil(s.heat)+' s</b>';
 }
 const available=()=>s.active&&goal()>=0&&dist(goal())<3.6&&!uA&&!fleet.flight&&!fleet.duel;
 function finish(choice){
   if(!available())return;
   if(s.step%10===9){
     s.choices.push(choice);s.trust+=choice?0:1;
   }
   const reward=s.step%10===9?25:s.remaining>0?12:6;
   IA.cash+=reward;s.step++;s.remaining=0;s.active=false;redirect(-1);sound();oi();
   if(s.step===60){
     s.ending=choice===0?'La déposition':s.trust>=3?'Les clés du quartier':'La porte entrebâillée';
     s.epilogue=choice===0?'Le dossier est public. Inès appelle un à un les anciens chauffeurs. Ton père se présente le premier.':s.trust>=3?'Le premier taxi de la coopérative porte le numéro 12. Anis laisse sa première recette sur le comptoir d’Hédia.':'Les clés sont rendues, mais trois familles refusent de signer. Rim te garde un siège au prochain vote.';
     oi();
   }
   JB('serial');ag('Dossier • +'+reward+' DT')
 }
 LAST_CALL
 function menu(page,J,L){
   J.className='story';
   function title(k,h,p){J.innerHTML='<small>'+k+'</small><h1>'+h+'</h1><p>'+p+'</p>'}
   if(page==='call')return call.open(J,L);
   if(page==='serial'){
     const item=episode(),act=Math.floor(s.step/10);
     if(!item){title('LE NÉGATIF • 60/60',s.ending,s.epilogue)}
     else{
       const [id,name,story]=item;
       const last=act>0&&s.step%10===0?answers[act-1][s.choices[act-1]]+' ':'';
       title('LE NÉGATIF • '+(s.step+1)+'/60 • '+chapters[act].name,name,last+(available()?story:'Rejoins '+places[id][0]+' à pied pour examiner la piste.')+(s.remaining>0?' • '+Math.ceil(s.remaining)+' s':''));
       if(!s.active)L(s.step%10===6?'Course • 55 s':'Suivre la piste',()=>{
         if(tour.active()||s.heat||sprint.active||challenge.running||fleet.duel||fleet.flight)return ag('Termine ton activité en cours');call.cancel();s.active=true;s.remaining=s.step%10===6?55:0;redirect(-1);oi();tick();if(available())JB('serial')
       });
       else{
         if(available()){
           if(s.step%10===9)decisions[act].forEach((d,i)=>L(d,()=>finish(i)));
           else if(s.step%10===8){
             const [question,yes,no]=quizzes[act];
             const prompt=document.createElement('p');prompt.textContent=question;J.append(prompt);
             for(const label of (act%2?[no,yes]:[yes,no]))L(label,()=>{
               if(label===yes)finish(0);else{ag('Vérifie tes notes puis réessaie');JB('serial')}
             })
           }else L('Consigner l’indice',()=>finish(0));
         }
         if(s.step>0)L('Relire les notes',()=>JB('notes'));
         L('Suspendre la piste',()=>{s.active=false;s.remaining=0;redirect(-1);oi()})
       }
     }
   }else if(page==='notes'){
     title('ARCHIVES','Carnet de bord','Les dernières pistes du chapitre');
     for(const [,name,story] of chapters[Math.floor(s.step/10)].events.slice(0,s.step%10)){
       const row=document.createElement('p');row.textContent=name+' • '+story;J.append(row)
     }
     L('Retour à l’enquête',()=>JB('serial'));
   }else if(page==='gps'){
     title('BAB DIWAN • GPS','Où aller ?',s.active?'Suspends l’enquête pour changer de trajet.':'Itinéraire piéton turquoise • distance à vol d’oiseau');
     if(tour.active()){
       L('Arrêter la tournée',()=>{tour.stop();redirect(-1)})
     }else if(!s.active){
       L('Tournée à pied • 4 étapes • 90 s • 18 DT',()=>{
         if(uA||s.heat||sprint.active||challenge.running||fleet.duel||fleet.flight)return ag('Reviens à pied en mode libre');
         const p=mC();
         if(!tour.start(p.x,p.z))return ag('Rejoins le quartier de Bab Diwan');
         call.cancel();redirect(tour.next);tick();ag('Suis les quatre repères turquoise à pied')
       });
       places.forEach(([name],i)=>L(name+' · '+Math.round(dist(i))+' m',()=>{call.cancel();redirect(i);tick();ag(line.length?'Trajet calculé':'Hors zone GPS')}));
       L('Effacer le trajet',()=>{call.cancel();redirect(-1)})
     }
   }else{
     const i=places.slice(0,4).findIndex((_,k)=>dist(k)<4.5);
     title('QUARTIER • '+IA.cash+' DT','Comptoir',i<0?'Approche-toi à pied de l’une des quatre boutiques.':places[i][0]+' • '+s.visits[i]+' visites • '+(s.shops.includes(i)?'Propriétaire':s.cool[i]>0?'Rideau fermé':'Ouvert'));
     if(s.bank)L('Retirer les bénéfices • '+s.bank+' DT',()=>{IA.cash+=s.bank;s.bank=0;save('Recette encaissée')});
     if(i>=0&&!uA&&!s.heat&&!s.cool[i]&&!fleet.duel&&!sprint.active&&!challenge.running){
       if(!s.shops.includes(i)){
         L('Acheter le commerce • 85 DT',()=>{if(IA.cash<85)return ag('Solde insuffisant');IA.cash-=85;s.shops.push(i);save('Revenu • 4 DT toutes les 90 s')});
         L('Braquer la caisse',()=>{
           const witnesses=og.filter(o=>o.model.root.visible&&ci(o.model.root.position.x,o.model.root.position.z)<15);
           IA.cash+=14;s.cool[i]=120;s.heat=18+Math.min(12,witnesses.length*3);s.trust--;
           agent.position.set(12,0,32);agent.velocity.set(0,0,0);patrolClock=0;
           for(const o of witnesses){o.dir=o.model.root.position.x<mC().x?-1:1;o.wait=0;o.panic=6}
           sound();save('+14 DT • '+witnesses.length+' témoins')
         });
       }
       L('Discuter avec le gérant',()=>{s.visits[i]++;save(s.visits[i]===1?'Aslema, Yassine !':s.cool[i]===0&&s.trust<0?'Je sais ce qui s’est passé.':'Ahla, te revoilà !')})
     }
     L('Adresses GPS',()=>JB('gps'));
   }
   L('Retour au jeu',()=>{})
 }
 return {tour,menu,tick,hud,paint,available,places,atlas,choose,get locked(){return tour.active()||s.heat>0||s.remaining>0}};
})();
