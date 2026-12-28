const fx=await (async()=>{
 const V=VFX;
 const scan=SCAN_DATA;
 const field=Uint8Array.from(atob('WET_MASK'),c=>c.charCodeAt(0));
 let wet=IA.rain?1:0;
 function grip(i){
   const dry=2.25*fleet.grip;
   if(!wet||!ZI.wheelIsInContact(i))return dry;
   const p=ZI.wheelContactPoint(i);
   const pool=sfMotion.coverage(field,p.x,p.z,wet);
   const tread=IA.gear.tyres;
   const damp=tread?1.96:1.59;
   const standing=tread?1.61:1.06;
   return dry+(Math.min(dry,damp+(standing-damp)*pool)-dry)*wet;
 }
 const geom=new iI;
 for(let [j,name] of ['position','normal','uv','index'].entries()){
   const raw=Uint8Array.from(atob(scan[j]),v=>v.charCodeAt(0)).buffer;
   if(j===3)geom.setIndex(Array.from(new Uint16Array(raw)));else geom.setAttribute(name,new qI(new Float32Array(raw),j===2?2:3))
 }
 const lods=[geom,...LOD_DATA.map(txt=>{
   const model=new iI;
   for(const key of ['position','normal','uv'])model.setAttribute(key,geom.getAttribute(key));
   model.setIndex(Array.from(new Uint16Array(Uint8Array.from(atob(txt),c=>c.charCodeAt(0)).buffer)));
   return model;
 })],rocks=[];
 const stone=await S(scan[4],scan[5],1);
 const placements=[[-10.58,10.96,.41],[11.52,10.65,.49],[21.36,19.42,.46],[-32.51,18,.39]];
 const rockBatches=lods.map((geometry,index)=>{
   const batch=new bB(geometry,stone,placements.length);
   batch.name='stone-lod-'+index;
   batch.castShadow=batch.receiveShadow=true;
   batch.count=0;batch.visible=false;gI.add(batch);
   return batch;
 });
 for(const [xx,zz,sz] of placements){
   const matrix=new YA().makeRotationY(xx);
   matrix.scale(new V.Vector3(sz,sz,sz));matrix.setPosition(xx,.079,zz);
   rocks.push({position:new V.Vector3(xx,.079,zz),matrix,lod:-1});
   D(xx,.15,zz,.42,.3,.48);
 }
 function level(){
   let dirty=false;
   for(const rock of rocks){
     const d=Ne.position.distanceToSquared(rock.position);
     const lod=d<81?0:d<729?1:2;
     if(rock.lod!==lod){rock.lod=lod;dirty=true}
   }
   if(!dirty)return;
   for(const batch of rockBatches)batch.count=0;
   for(const rock of rocks){
     const batch=rockBatches[rock.lod];
     batch.setMatrixAt(batch.count++,rock.matrix);
   }
   for(const batch of rockBatches){
     batch.visible=batch.count>0;
     if(batch.visible){batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere()}
   }
 }
 const select=()=>{if(uA&&Math.abs(Hg)>1.6)return ag("Arrête-toi avant de changer");fleet.selectCar();ag("Thyna S21 · E pour monter")};
 // Damped sprung body moves independently from the controller's wheel contact transforms.
 let lastSpeed=0,pitch=0,pitchRate=0,roll=0,rollRate=0,bob=0,bobRate=0,oldLift=0;
 function spring(){
  wet=Me(wet+A*(IA.rain?.65:-.32),0,1);
  // Jolt anti-roll bar adapted to impulses at Rapier contact points.
  if(uA&&!fleet.bike&&Math.abs(Hg)>.15)for(let i=0;i<4;i+=2){
    if(!ZI.wheelIsInContact(i)||!ZI.wheelIsInContact(i+1))continue;
    const impulse=sfMotion.antiRoll(ZI.wheelSuspensionLength(i),ZI.wheelSuspensionLength(i+1),i?4800:6100,A);
    if(Math.abs(impulse)<.001)continue;
    gg.applyImpulseAtPoint(sI(0,impulse,0),ZI.wheelContactPoint(i),true);
    gg.applyImpulseAtPoint(sI(0,-impulse,0),ZI.wheelContactPoint(i+1),true);
  }
  let change=Me((Hg-lastSpeed)/A,-10,10);lastSpeed=Hg;
  let lift=0;for(let i=0;i<4;i++)lift+=ZI.wheelSuspensionLength(i)*.25;
  let impulse=Me((lift-oldLift)*22,-.6,.6);oldLift=lift;
  pitchRate=sfMotion.spring(pitchRate,pitch-.006*change,104,14,A);
  rollRate=sfMotion.spring(rollRate,roll-Me(-r0*Hg*Hg*.0035,-.104,.104),108,13,A);
  bobRate=sfMotion.spring(bobRate+impulse*.33,bob,152,14,A);
  pitch+=pitchRate*A;roll+=rollRate*A;bob=Me(bob+bobRate*A,-.074,.074)
 }
 function pose(unwind=false){
  if(fleet.bike)return;
  const rot=new Jg().setFromAxisAngle(sI(1,0,0),pitch).multiply(new Jg().setFromAxisAngle(sI(0,0,1),roll));
  if(unwind)rot.invert();
  for(let part of JA.children)if(!Ig.includes(part)){
   let lift=bob-(fleet.fastback?.108:0);if(unwind)part.position.y-=lift;
   part.position.applyQuaternion(rot);part.quaternion.premultiply(rot);
   if(!unwind)part.position.y+=lift
  }
 }
 if(liteMode)return {grip,spring,select,active:false,render(){level();pose();Tg.render(gI,Ne);pose(true)},toggle(){ag("Mode WebGPU léger")}};
 let enabled=true,night=0;
 const sun=new V.Vector3(),lamp={value:0},daylight={value:1},clock={value:0};
 const csm=new V.CSM({camera:Ne,parent:gI,maxFar:142,cascades:3,mode:'practical',shadowMapSize:innerWidth<720?512:1024,lightDirection:new V.Vector3(-1,-1,-1).normalize(),shadowBias:-.00032,lightIntensity:3.8,lightMargin:60});
 I.visible=false;Tg.shadowMap.type=V.PCFShadowMap;
 for(let l of csm.lights){l.shadow.normalBias=.036;l.shadow.radius=1.55}
 const lit=new Set(),custom=new WeakMap();
 // Encode visible emission in inverse alpha only during the opaque scene pass.
 const emissionPass={value:0},surfaceDetail={value:KB};
 function setup(mat){
  if(Array.isArray(mat)){mat.forEach(setup);return}
  if(!mat||!mat.isMeshStandardMaterial||lit.has(mat))return;
  lit.add(mat);csm.setupMaterial(mat);
  const base=mat.onBeforeCompile;
  let kind=mat===stone?'rock':mat===_I?'paint':mat===u||mat===DA||mat===w||mat===G?'pom':mat.name==='palm-leaves'?'leaves':mat.name==='litWindow'?'window':mat.name==='litSign'?'sign':'base';
  if(kind==='base'){
   if(mat.transparent||(!mat.emissiveMap&&!mat.emissive?.getHex()))return;
   kind='emitter';
  }
  mat.customProgramCacheKey=()=>kind;
  mat.onBeforeCompile=function(sh){
   base(sh);Object.assign(sh.uniforms,{nightGlow:lamp,sunDir:{value:sun},skyPower:daylight});
   let fs='uniform float nightGlow,skyPower;uniform vec3 sunDir;\n'+sh.fragmentShader;
   if(kind==='paint'){
    sh.uniforms.wearFx=cinematic.damage;
    fs='uniform float wearFx;\n'+fs;
    sh.vertexShader='varying vec3 pigment;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npigment=position;');
    fs=`SCRATCH_SHADER`+'varying vec3 pigment;\n'+fs.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
     vec3 cell=floor(pigment*285.);
     float fleck=fract(sin(dot(cell,vec3(12.9,77.7,15.3)))*43758.5);
     float mask=smoothstep(.813,.985,fleck)*(1.-smoothstep(3.,12.,length(vViewPosition)));
     diffuseColor.rgb+=mask*vec3(.042,.059,.074);
     roughnessFactor=mix(roughnessFactor,.14,mask);
     float grime=wearFx*(.18+.38*(1.-smoothstep(-.45,.4,pigment.y)));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.145,.089,.046),grime*(.65+.35*fleck));
     roughnessFactor=mix(roughnessFactor,.86,grime);
     if(length(vViewPosition)<12.){
       vec2 panelUV=vec2(pigment.x+pigment.z*.76,pigment.y+.28*pigment.z);
       float wear=old_scratches(panelUV,2,vec2(.125,.063),.08,7.,.32,vec2(.3,.91));
       wear+=wearFx*old_scratches(panelUV*1.47,3,vec2(.22,.15),.16,32.,.49,vec2(.8,.25));
       wear=clamp(wear,0.,1.)*(.14+wearFx*.86)*(1.-smoothstep(5.,12.,length(vViewPosition)));
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.29,.21),wear*wearFx);
       roughnessFactor=mix(roughnessFactor,.62,wear);
       diffuseColor.rgb+=vec3(.045)*wear;
     // Incised coat catches light at grazing angles.
     float edgeWear=clamp(fwidth(wear),0.,1.)*wear;
     diffuseColor.rgb+=vec3(.07,.065,.056)*edgeWear;
     }`);
   }
   // World-locked value noise. Reuse the tileable weather seed without another pass.
   if(kind==='pom'||kind==='rock'){
    sh.uniforms.surfaceSeed={value:cloudNoise};
    sh.uniforms.surfaceDetail=surfaceDetail;
    fs=`uniform sampler2D surfaceSeed;
uniform float surfaceDetail;
float sfStoneNoise(vec3 p){
 vec3 cell=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 vec2 uv=cell.xz+f.xz+vec2(37.,17.)*cell.y+.5;
 return mix(texture2D(surfaceSeed,uv/256.).r,texture2D(surfaceSeed,(uv+vec2(37.,17.))/256.).r,f.y)-.5;
}
`+fs.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 vec3 sfPos=cameraPosition-vViewPosition*mat3(viewMatrix);
 float footprint=max(length(dFdx(sfPos)),length(dFdy(sfPos)));
 float stains=sfStoneNoise(sfPos*.39);
 float flecks=sfStoneNoise(sfPos*3.71+9.3)*(1.-smoothstep(.085,.29,footprint));
 float grit=0.;
 if(surfaceDetail>.5){
   grit=sfStoneNoise(sfPos*28.7+43.)*(1.-smoothstep(.012,.042,footprint));
   if(surfaceDetail>1.5)grit+=.55*sfStoneNoise(sfPos*104.1+15.)*(1.-smoothstep(.003,.011,footprint));
 }
 diffuseColor.rgb*=1.+stains*vec3(.21,.245,.28)+vec3(.145*flecks+.12*grit);
 roughnessFactor=clamp(roughnessFactor+.11*stains+.14*flecks+.09*grit,.055,1.);
`);
   }
   if(kind==='pom')fs=fs.replace('#include <map_fragment>',`
    vec2 uvp=vMapUv;
    if(length(vViewPosition)<24.){
     vec3 vv=normalize(vViewPosition);
     vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
     vec2 tx=dFdx(vMapUv),ty=dFdy(vMapUv);
     float det=tx.x*ty.y-ty.x*tx.y;
     vec3 tanX=normalize((dx*ty.y-dy*tx.y)*sign(det)+vec3(1.e-12));
     vec3 tanY=normalize((dy*tx.x-dx*ty.x)*sign(det)+vec3(1.e-12));
     vec2 stepUV=vec2(dot(vv,tanX),dot(vv,tanY))*.00097*(1.-smoothstep(10.,24.,length(vViewPosition)))/max(.24,abs(dot(vv,vNormal)));
     float layer=0.;
     for(int k=0;k<10;k++){
      float height=clamp(1.-dot(texture2D(map,uvp).rgb,vec3(.6,1.2,.2)),.08,.97);
      if(layer>height){uvp+=stepUV*clamp((layer-height)*10.,0.,1.);break;}
      uvp-=stepUV;layer+=.1;
     }
    }
    diffuseColor*=texture2D(map,uvp);`);
   if(kind==='leaves')fs=fs.replace('#include <opaque_fragment>',`vec3 lightView=(viewMatrix*vec4(sunDir,0.)).xyz;
    float through=pow(max(0.,dot(-normalize(vViewPosition),lightView)),2.);
    outgoingLight+=skyPower*diffuseColor.rgb*vec3(1.42,1.78,.51)*(.09+through*1.75)*(.45+.55*abs(dot(normal,lightView)));
    #include <opaque_fragment>`);
   if(kind==='window'||kind==='sign'){
     sh.vertexShader='varying float warm;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     warm=1.;
     #ifdef USE_INSTANCING
     warm=step(.4,fract(sin(dot(instanceMatrix[3].xyz,vec3(16.82,7.53,11.2)))*21373.));
     #endif`);
     fs='varying float warm;\n'+fs.replace('#include <opaque_fragment>',(kind==='window'?'vec3 facadeLight=warm*nightGlow*vec3(2.85,1.28,.44)*(.045+diffuseColor.rgb);outgoingLight+=facadeLight;':'vec3 facadeLight=nightGlow*diffuseColor.rgb*1.72;outgoingLight+=facadeLight;')+'\n#include <opaque_fragment>');
   }
   if(!mat.transparent&&['window','sign','emitter'].includes(kind)){
    sh.uniforms.emissionPass=emissionPass;
    const extra=kind==='emitter'?'':'+facadeLight';
    fs='uniform float emissionPass;\n'+fs.replace('#include <opaque_fragment>',`#include <opaque_fragment>
     vec3 radianceForGlow=totalEmissiveRadiance${extra};
     float sourcePower=max(radianceForGlow.r,max(radianceForGlow.g,radianceForGlow.b));
     gl_FragColor.a*=1.0-emissionPass*smoothstep(0.04,1.3,sourcePower);`);
   }
   sh.fragmentShader=fs;
  }
 }
 _I.clearcoat=1;_I.clearcoatRoughness=.083;_I.roughness=.29;_I.metalness=.54;_I.envMapIntensity=2.05;
 const lensCanvas=document.createElement('canvas');lensCanvas.width=128;lensCanvas.height=32;
 const ll=lensCanvas.getContext('2d');ll.fillStyle='#430300';ll.fillRect(0,0,128,32);
 for(let j=0;j<12;j++){ll.fillStyle='#fff0d9';ll.fillRect(5+j*10,6,7,6);ll.fillRect(5+j*10,18,7,7)}
 const lens=new ki(lensCanvas);lens.colorSpace=GI;
 const tailGlow=new aI({color:0xaa1210,emissive:0xff1404,emissiveMap:lens});
 for(let sign of [-1,1])a(JA,t,tailGlow,sign*.575,.25,2.11,.42,.085,1);
 const tails=JA.children.slice(-2);
 const lamps=[];
 for(let [j,item] of w2.entries()){
  const rear=new aI({color:0xad1917,emissive:0xff1506,emissiveMap:lens}),front=new aI({color:0xffedce,emissive:0xffe7bb});
  lamps.push({rear,front});
  for(let side of [-1,1]){
   n(item.model,rear,.575*side,.66,2.04,.52,.118,.056);n(item.model,front,.575*side,.665,-2.04,.52,.118,.056);
   n(item.model,metalTrim(),.819*side,1.04,.41,.043,.61,1.4);n(item.model,0x394652,.813*side,1.04,-.63,.05,.61,.55)
  }
 }
 function metalTrim(){return 0x243440}
 const target=new V.WebGLRenderTarget(1,1,{type:Tg.extensions.has('EXT_color_buffer_float')?V.HalfFloatType:V.UnsignedByteType,depthTexture:new V.DepthTexture(1,1)});
 const size=new V.Vector2(),vp=new V.Matrix4(),prev=vp.clone(),inv=vp.clone();
 let ripple=new Float32Array(9216),prior=ripple.slice(),waveData=new Uint8Array(9216).fill(128);
 const wave=new V.DataTexture(waveData,96,96,V.RedFormat);
 wave.wrapS=wave.wrapT=V.RepeatWrapping;wave.magFilter=wave.minFilter=V.LinearFilter;wave.needsUpdate=true;
 let accum=0;
 function rain(dt){
  accum+=dt;
  while(accum>1/30){
   accum-=1/30;
   // Fewer hits as the shower starts. Residual waves decay after it stops.
   if(IA.rain)for(let i=0;i<5;i++){
    if(Math.random()<wet)ripple[Math.floor(Math.random()*9216)]+=(Math.random()-.8)*.77;
   }
   for(let i=0;i<9216;i++){
    let sum=ripple[i%96===95?i-95:i+1]+ripple[i%96===0?i+95:i-1]+ripple[(i+96)%9216]+ripple[(i+9120)%9216];
    // Dampen velocity separately so that a flat surface stays flat.
    prior[i]=ripple[i]+.942*(ripple[i]-prior[i])+.435*(sum-4*ripple[i]);
    prior[i]*=.996;
    waveData[i]=Me(128+260*prior[i],0,255)
   }
   let temp=prior;prior=ripple;ripple=temp;wave.needsUpdate=true
  }
 }
 let objects=[...w2.map(k=>k.model),...og.map(k=>k.model.root)],movers=objects.map(()=>new V.Vector4()),motion=objects.map(()=>new V.Vector3()),old=objects.map(()=>new V.Vector3());
 const basins=new V.DataTexture(field,192,192,V.RedFormat);
 basins.wrapS=basins.wrapT=V.RepeatWrapping;
 basins.magFilter=V.LinearFilter;
 basins.minFilter=V.LinearMipmapLinearFilter;
 basins.generateMipmaps=true;
 basins.needsUpdate=true;
 PASSES_SOURCE
 // Adjacent noise slices share one repeatable linear texture.
 const weatherData=new Uint8Array(256*256);
 let weatherSeed=72439;
 for(let i=0;i<weatherData.length;i++){
  weatherSeed=(Math.imul(weatherSeed,1664525)+1013904223)>>>0;
  weatherData[i]=weatherSeed>>>24;
 }
 const cloudNoise=new V.DataTexture(weatherData,256,256,V.RedFormat);
 cloudNoise.wrapS=cloudNoise.wrapT=V.RepeatWrapping;
 cloudNoise.magFilter=cloudNoise.minFilter=V.LinearFilter;
 cloudNoise.generateMipmaps=false;cloudNoise.needsUpdate=true;
 const un={cloudNoise,solarDir:sun,solarHeight:0,skyQuality:1,weatherFx:0,reflectionTex:reflection.texture,mirrorVP,planarOn:0,glow:glowB.texture,grade:1,speedFx:0,beam:0,basins,frame:target.texture,depthTex:target.depthTexture,wave,invVP:inv,vp,prev,eye:Ne.position,autoPos:JA.position,movers,motion,pixel:new V.Vector2(),carAxis:new V.Vector2(),clockFx:0,sprayFx:0,rainFx:0,lightFx:1,shutter:0,showCar:1};
 const uniforms=Object.fromEntries(Object.entries(un).map(([k,v])=>[k,{value:v}]));
 const quad=new V.FullScreenQuad(new V.ShaderMaterial({depthTest:false,depthWrite:false,uniforms,vertexShader:'varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`POST_FRAGMENT`}));
 let first=true,lastAspect=0,lastFov=0;
 function render(dt){
  level();
  let hour=IA.time,elev=Math.sin((hour-6)*Math.PI/12),day=Me((elev+.12)*1.34,0,1);
  const dusk=Math.exp(-Math.pow(elev/.235,2)),angle=(hour-6)*Math.PI/12;
  night=1-Me((elev+.12)/.39,0,1);lamp.value=night;daylight.value=day;
  sun.set(Math.cos(angle),Math.max(.068,elev*.83),.36).normalize();
  csm.lightDirection.copy(sun).negate();
  for(let l of csm.lights){
   l.color.set(0xfff0db).lerp(new V.Color(0xff9151),dusk);
   l.intensity=day*(IA.rain?.68:3.24)
  }
  const sky=new V.Color(0x141d43).lerp(new V.Color(0x884980),Math.exp(-Math.pow((elev+.11)/.13,2))).lerp(new V.Color(0xff9460),dusk*.88).lerp(new V.Color(0xfffaf4),day*(1-dusk));
  if(IA.rain)sky.multiplyScalar(.62);
  K.material.color.copy(sky);gI.fog.color.lerp(sky,.39);g.color.set(0xabbcff).lerp(new V.Color(0xffecd6),day);
  g.intensity=.42+day*.78;gI.environmentIntensity=.095+day*.42;
  _I.envMapIntensity=.57+day*2.45;
  Wo.emissiveIntensity=.7+night*2.7;
  tailGlow.emissiveIntensity=.32+night*3+(DI[" "]||DI.s&&Hg>0?2:0);
  tails.forEach(o=>{o.visible=!fleet.bike;o.position.z=Ig[2].position.z/1.32*2.112});
  lamps.forEach(({front,rear},j)=>{rear.emissiveIntensity=.2+night*2.9+(w2[j].speed<2?1:0);front.emissiveIntensity=night*2.35});
  Ne.updateMatrixWorld();if(lastAspect!==Ne.aspect||Math.abs(lastFov-Ne.fov)>1){lastFov=Ne.fov;csm.updateFrustums();lastAspect=Ne.aspect;first=true}
  csm.update();gI.traverseVisible(obj=>{if(obj.material)setup(obj.material)});
  cinematic.damage.value=Me((IA.wear||0)/100,0,1);
  pose();
  if(!enabled){Tg.render(gI,Ne);pose(true);first=true;return}
  Tg.getDrawingBufferSize(size);target.setSize(size.x,size.y);
  un.pixel.set(1/size.x,1/size.y);un.carAxis.set(Math.sin($o()),Math.cos($o()));
  uniforms.showCar.value=JA.visible?1:0;
  vp.multiplyMatrices(Ne.projectionMatrix,Ne.matrixWorldInverse);inv.copy(vp).invert();
  if(first)prev.copy(vp);
  objects.forEach((obj,j)=>{
   let p=obj.position;
   movers[j].set(p.x,p.y+(j<9?.67:.94),p.z,!obj.visible?0:j<9?4.85:.96);
   motion[j].subVectors(p,old[j]);old[j].copy(p)
  });
  if(wet>0)rain(Math.min(.12,dt));
  else if(accum!==0){ripple.fill(0);prior.fill(0);waveData.fill(128);wave.needsUpdate=true;accum=0}
  uniforms.sprayFx.value=uA&&!fleet.bike&&Hg>3&&ZI.wheelIsInContact(2)&&ZI.wheelIsInContact(3)?wet*Me((Hg-3)/13,0,1):0;
  uniforms.rainFx.value=wet;uniforms.lightFx.value=day;uniforms.clockFx.value=u2;
  uniforms.solarHeight.value=elev;
  uniforms.skyQuality.value=KB;surfaceDetail.value=KB;
  uniforms.weatherFx.value=IA.rain?.65+.35*wet:wet*.35;
  uniforms.shutter.value=first||dt>.12||IA.blurMode===1?0:Math.min(1,(IA.blurMode===2?.023:.012)/Math.max(.001,dt));
  uniforms.planarOn.value=planar();
  uniforms.speedFx.value=IA.staticLens?0:optics.pace;
  uniforms.grade.value=IA.rawGrade?0:1;
  uniforms.beam.value=_i.intensity>0&&!fleet.flight?Math.max(night,wet*.36):0;
  Tg.setRenderTarget(target);
  emissionPass.value=1;
  try{Tg.render(gI,Ne)}finally{emissionPass.value=0}
  bloom();Tg.setRenderTarget(null);quad.render(Tg);
  pose(true);first=false;prev.copy(vp)
 }
 return {metrics:cinematic.metrics,grip,render,spring,select,get active(){return enabled},toggle(){enabled=!enabled;ag(enabled?'Cinéma':'Simple')}}
})();
