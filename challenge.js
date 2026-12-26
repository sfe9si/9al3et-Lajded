const challenge=(()=>{
 const packed=RUNTIME_DATA;
 async function unpack(name){
   const bytes=Uint8Array.from(atob(packed[name]),v=>v.charCodeAt(0));
   return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 }
 async function moduleOf(name,suffix=''){
   const url=URL.createObjectURL(new Blob([await unpack(name),suffix],{type:'text/javascript'}));
   try{return (await import(url)).default}finally{URL.revokeObjectURL(url)}
 }
 let physics,loading,ctx,gl,ring,overlay,score=0,seconds=0,active=false,waiting=false,tail=0,events=0;
 const models=[];
 const hud=document.createElement('div');
 hud.style.cssText='position:fixed;top:4%;left:50%;transform:translateX(-50%);background:#101c24e8;border-bottom:2px solid #f7bf56;color:white;font:600 13px system-ui;padding:8px 15px;pointer-events:none;border-radius:6px;white-space:nowrap;z-index:2';
 hud.hidden=true;document.body.append(hud);
 async function initialize(){
   if(!physics){
     const init=await moduleOf('jolt.mjs');
     physics=crateWorld(await init());
     for(let i=0;i<10;i++){
       const box=c(gI);box.visible=false;models.push(box);
       n(box,0x754429,0,0,0,.756,.756,.756);
       for(const d of [-1,1]){
         for(const y of [-.316,.316]){
           n(box,0xd5a062,0,y,.38*d,.798,.108,.036);
           n(box,0xc1915b,.38*d,y,0,.036,.108,.798);
         }
         n(box,0xb78249,0,0,.38*d,.078,.845,.036).rotation.z=.81*d;
         n(box,0x26323b,d*.272,0,0,.048,.8,.8);
       }
       n(box,0xffe5a0,0,.005,.401,.245,.141,.006);
     }
   }
   if(!ctx){
     const engine=await moduleOf('effekseer.js','\nexport default effekseer;');
     const url=URL.createObjectURL(new Blob([await unpack('effekseer.wasm')],{type:'application/wasm'}));
     try{await new Promise((ok,fail)=>engine.initRuntime(url,ok,fail))}finally{URL.revokeObjectURL(url)}
     overlay=document.createElement('canvas');
     overlay.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:1';
     gl=overlay.getContext('webgl2',{alpha:true,antialias:false});
     if(!gl)throw Error('WebGL2');
     const renderer=engine.createContext();
     renderer.init(gl,{instanceMaxCount:384,squareMaxCount:512});
     ring=renderer.loadEffect(await unpack('ring.efk'),.085);
     if(!ring.isLoaded)throw Error('Ring');
     ctx=renderer;overlay.hidden=true;document.body.append(overlay);
   }
 }
 function stop(){
   active=waiting=false;seconds=tail=0;hud.hidden=true;
   for(const m of models)m.visible=false;
   if(ctx){ctx.stopAll();overlay.hidden=true}
 }
 function sync(i,x,y,z,qx,qy,qz,qw,hit){
   const model=models[i];model.visible=true;
   model.position.set(x,y,z);model.quaternion.set(qx,qy,qz,qw);
   if(hit&&active){
     score++;
     if(ctx&&events<3){
       const h=ctx.play(ring,x,y,z);
       if(h){events++;tail=1.8;h.setSpeed(1.6)}
     }
   }
 }
 async function start(){
   if(loading)return;
   if(sprint.active)return ag('Termine le sprint avant ce défi');
   if(active||waiting){stop();ag('Défi terminé');return}
   if(fleet.flight||Math.abs(Hg)>1.6)return ag('Arrête-toi au sol avant le défi');
   loading=true;ag('Préparation du défi…');
   try{
     await initialize();
     if(fleet.flight||Math.abs(Hg)>1.6)return ag('Arrête-toi pour lancer le défi');
     stop();fleet.selectCar();physics.reset();score=events=0;
     waiting=true;seconds=20;hud.hidden=false;hud.textContent='BAB DIWAN  /  Monte dans la Thyna';
     physics.step(gg.translation(),gg.rotation(),A,sync);
     ag('Fonce vers la pile • 8 caisses en 20 s');
   }catch(err){stop();console.error(err);ag('Défi indisponible • WebGL2 et navigateur récent requis')}
   finally{loading=false}
 }
 function tick(){
   if(!waiting&&!active&&seconds<=0)return;
   if(!fleet.fastback||fleet.flight||fleet.duel)return stop();
   if(waiting){
     if(!uA)return;
     waiting=false;active=true;
   }
   if(!uA)return stop();
   physics.step(gg.translation(),gg.rotation(),A,sync);
   seconds-=A;
   if(active){
     hud.textContent='BAB DIWAN   /   '+score+' sur 10   •   '+Math.ceil(seconds)+' s';
     if(score===10||seconds<=0){
       active=false;seconds=3;
       hud.textContent=(score>=8?'Défi réussi':'Réessaie')+'   •   '+score+' / 10';
     }
   }else if(seconds<=0)stop();
 }
 function draw(dt){
   if(!ctx||tail<=0)return;
   overlay.hidden=false;
   if(overlay.width!==innerWidth||overlay.height!==innerHeight){
     overlay.width=innerWidth;overlay.height=innerHeight;
   }
   gl.viewport(0,0,overlay.width,overlay.height);gl.clearColor(0,0,0,0);
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   ctx.setProjectionMatrix(Ne.projectionMatrix.elements);
   ctx.setCameraMatrix(Ne.matrixWorldInverse.elements);
   ctx.update(Math.min(4,dt*60));ctx.draw();
   tail-=dt;if(tail<=0)overlay.hidden=true;
 }
 return {start,stop,tick,draw,get loading(){return loading},get running(){return active||waiting},get score(){return score},get events(){return events}};
})();
