// Real-time prequel. Game simulation stays paused and the camera is restored on exit.
const prologue=(()=>{
 PLAN_SOURCE
 const film=validateFilmPlan({title:'Le négatif',voice:'Hédia, en sous-titres',scenes:[
  ['Bab Diwan · Sfax','Mon frère tenait un labo photo derrière les remparts. Le soir, il rentrait toujours par la petite porte.'],
  ['Café du rempart','Le jeudi de sa disparition, j’ai attendu ici jusqu’à la fermeture. Le patron m’a laissé les clés.'],
  ['Hédia · Le rendez-vous','Ce matin, quelqu’un a glissé une pellicule sous le rideau du labo. Sur la boîte, mon prénom. De sa main.'],
  ['La table du fond','J’ai reconnu la table sur la première photo. Deux cafés, trois cartes. Le reflet d’un taxi dans la vitre.'],
  ['Le douzième cliché','Sur la douzième, mon frère sourit dans les gradins. Derrière lui, la banderole du match de dimanche. Trois jours après.'],
  ['Retour à Bab Diwan','J’ai caché le négatif à Bab Diwan. Retrouve le rouleau. Et si le taxi jaune revient, regarde qui conduit.']
 ].map(([action,narration])=>({duration:10,action,narration}))})
 const shots=[
  [[-4,3.4,18],[1,2.3,14],[0,4,0],49],
  [[-31,2.4,35],[-27,2.1,34],[-26,2.1,25],48],
  [[-.36,.04,1.13],[.09,.02,.84],[0,-.045,0],34,true],
  [[-25.65,1.46,28.7],[-26.38,1.35,28.55],[-26,.87,28],44],
  [[.25,.04,.98],[-.09,.02,.85],[0,-.022,.018],31,true],
  [[4,1.75,13],[.1,1.55,7],[0,2.7,0],51]
 ]
 let active=null
 function play(){
  if(active)return
  const actor=residents.make(315),mesh=actor.mesh,head=mesh.skeleton.bones[3]
  mesh.position.set(-26,.01,26.65);mesh.rotation.y=0;gI.add(mesh)
  const previous=[Ne.position.clone(),Ne.quaternion.clone(),Ne.fov]
  const hidden=[...og.map(a=>a.model.root),cI.root,JA].map(o=>[o,o.visible])
  for(const [o] of hidden)o.visible=false
  ni=true;DI={};ri=hi=0;bi.volume=0
  HA(sI(-8,0,16))
  const ui=document.createElement('div')
  ui.id='negativeFilm'
  ui.innerHTML=`<style>
  #hud,#touch,#panel{display:none!important}
  #negativeFilm{position:fixed;inset:0;z-index:10000;background:linear-gradient(#060b11bb,transparent 27%,transparent 50%,#04080bf5);color:white;font:500 clamp(13px,2vw,18px) system-ui;display:flex;flex-direction:column;justify-content:space-between;align-items:center;padding:3vh 4vw;box-sizing:border-box;pointer-events:auto}
  #negativeFilm header,#negativeFilm footer{width:min(100%,940px);display:flex;align-items:center;gap:8px}
  #negativeFilm header{justify-content:space-between;font-weight:700;letter-spacing:.08em;font-size:.85em}
  #negativeFilm button{display:block;position:static;min-width:44px;margin:0;padding:9px 13px;border:1px solid #ffffff62;border-radius:9px;background:#111820cd;color:white;font:inherit;touch-action:manipulation}
  #negativeFilm p{margin:0 auto 1.6vh;max-width:61ch;text-align:center;text-shadow:0 1px 5px black;line-height:1.35}
  #negativeFilm input{flex:1;min-width:55px;height:32px;accent-color:#ffc15e;touch-action:none}
  #negativeFilm strong{color:#ffc15e}
  </style><header><span>LE NÉGATIF　/　<strong></strong></span><button>Quitter</button></header>
  <section style="width:min(100%,940px)"><p></p><footer><button>Pause</button><input aria-label="Position du film" type="range" min="0" max="60" step=".1"><span></span><button>Suivant</button></footer></section>`
  document.body.append(ui)
  const [exit,pause,next]=ui.querySelectorAll('button'),slider=ui.querySelector('input')
  let time=0,last=0,paused=false,frame,shot=-1
  function stop(){
   if(!active)return
   active=null;cancelAnimationFrame(frame);ui.remove();gI.remove(mesh)
   mesh.geometry.dispose();mesh.skeleton.dispose()
   for(const [o,v] of hidden)o.visible=v
   Ne.position.copy(previous[0]);Ne.quaternion.copy(previous[1]);Ne.fov=previous[2];Ne.updateProjectionMatrix()
   HA(mC());fx.cut?.();DI={};ni=false;F2=performance.now()
  }
  function draw(){
   const i=Math.min(5,Math.floor(time/10)),scene=film.scenes[i]
   const [a,b,t,f,portrait]=shots[i]
   const changed=i!==shot
   if(changed){
    fx.cut?.()
    shot=i;ui.querySelector('strong').textContent=(i+1)+'/6　'+scene.action
    ui.querySelector('p').textContent=scene.narration
    next.textContent=i===5?'Fin':'Suivant'
   }
   slider.value=time;ui.querySelector('footer span').textContent=Math.floor(time)+' / 60 s'
   head.rotation.y=.13*Math.sin(.91*time);head.rotation.x=.035*Math.sin(2.3*time)
   const origin=portrait?head.getWorldPosition(sI(0,0,0)):sI(0,0,0)
   if(portrait)origin.y+=.123
   const x=time/10-i
   Ne.position.copy(origin).add(sI(...a).lerp(sI(...b),x*x*(3-2*x)))
   Ne.fov=f;Ne.updateProjectionMatrix();Ne.lookAt(origin.clone().add(sI(...t)))
   if(ui.animate&&changed&&time>0)ui.querySelector('p').animate([{opacity:0},{opacity:1}],{duration:320,easing:'cubic-bezier('+EASE_IN_OUT.join(',')+')'})
   fx.render(1/30)
  }
  function tick(now){
   if(!active)return
   if(!paused){
    if(last)time+=Math.min(.5,(now-last)/1000)
    if(time>=60)return stop()
    draw()
   }
   last=now;frame=requestAnimationFrame(tick)
  }
  exit.onclick=stop
  pause.onclick=()=>{paused=!paused;pause.textContent=paused?'Lecture':'Pause'}
  slider.oninput=()=>{fx.cut?.();time=Math.min(59.99,+slider.value);draw()}
  next.onclick=()=>{if(shot===5)return stop();time=(shot+1)*10;draw()}
  for(const event of ['pointerdown','pointerup','touchstart','touchend','click'])ui.addEventListener(event,e=>e.stopPropagation())
  active={stop};draw();frame=requestAnimationFrame(tick)
 }
 return {play,get active(){return !!active},stop(){active?.stop()}}
})()
