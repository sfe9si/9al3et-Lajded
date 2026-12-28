// Wet-ground reflection with an oblique near plane at road height.
const mirror=Ne.clone(),mirrorVP=new V.Matrix4(),look=new V.Vector3(),plane=new V.Vector4(),corner=new V.Vector4();
const reflection=new V.WebGLRenderTarget(1,1,{type:target.texture.type});
const reflectedEye=new V.Vector3(),reflectedRotation=Ne.quaternion.clone();
let skip=0,lastMirrorQuality=-1;
function planar(){
 const h=.027;
 if(wet<.01||Ne.position.y<=h+.05||KB===0){skip=0;return 0}
 if(skip>0&&!first&&KB===lastMirrorQuality&&reflectedEye.distanceToSquared(Ne.position)<.09&&Math.abs(reflectedRotation.dot(Ne.quaternion))>.99965){skip--;return 1}
 reflectedEye.copy(Ne.position);reflectedRotation.copy(Ne.quaternion);lastMirrorQuality=KB;
 skip=KB===1?1:0;
 const fraction=KB===1?.32:.5;
 reflection.setSize(Math.max(1,Math.round(size.x*fraction)),Math.max(1,Math.round(size.y*fraction)));
 mirror.position.copy(Ne.position);mirror.position.y=2*h-Ne.position.y;
 Ne.getWorldDirection(look);look.y*=-1;
 mirror.up.set(0,1,0).applyQuaternion(Ne.quaternion);mirror.up.y*=-1;
 mirror.lookAt(look.add(mirror.position));mirror.updateMatrixWorld();
 mirror.projectionMatrix.copy(Ne.projectionMatrix);
 const e=mirror.matrixWorld.elements;
 plane.set(e[1],e[5],e[9],e[13]-h);
 const m=mirror.projectionMatrix.elements;
 corner.set((Math.sign(plane.x)+m[8])/m[0],(Math.sign(plane.y)+m[9])/m[5],-1,(1+m[10])/m[14]);
 const denom=plane.dot(corner);
 if(denom<.00001){skip=0;return 0}
 plane.multiplyScalar(2/denom);
 m[2]=plane.x;m[6]=plane.y;m[10]=plane.z+1;m[14]=plane.w;
 mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert();
 mirrorVP.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
 const shadow=Tg.shadowMap.autoUpdate;
 try{Tg.shadowMap.autoUpdate=false;Tg.setRenderTarget(reflection);Tg.render(gI,mirror);cinematic.metrics.reflections++}
 finally{Tg.shadowMap.autoUpdate=shadow;Tg.setRenderTarget(null)}
 return 1;
}
// Selective emissive pass and separable blur at quarter resolution.
const glowA=new V.WebGLRenderTarget(1,1,{type:target.texture.type,depthBuffer:false}),glowB=glowA.clone();
const bloomU={src:{value:null},dir:{value:new V.Vector2()},pick:{value:0}};
const blur=new V.FullScreenQuad(new V.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:bloomU,
 vertexShader:'varying vec2 loc;void main(){loc=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 loc;uniform vec2 dir;uniform sampler2D src;uniform float pick;
 vec3 fetchBright(vec2 at){
   vec4 sampleFx=texture2D(src,at);
   if(pick<0.5)return sampleFx.rgb;
   return min(sampleFx.rgb,vec3(5.0))*clamp(1.0-sampleFx.a,0.0,1.0);
 }
 void main(){
   vec3 b=fetchBright(loc)*.227027;
   b+=(fetchBright(loc+dir*1.3846)+fetchBright(loc-dir*1.3846))*.316216;
   b+=(fetchBright(loc+dir*3.23077)+fetchBright(loc-dir*3.23077))*.07027;
   gl_FragColor=vec4(b,1.);
 }`}));
function bloom(){
 const w=Math.max(1,size.x>>(KB===2?1:2)),h=Math.max(1,size.y>>(KB===2?1:2));
 glowA.setSize(w,h);glowB.setSize(w,h);
 bloomU.src.value=target.texture;bloomU.pick.value=1;bloomU.dir.value.set((KB===2?2:1)/w,0);
 Tg.setRenderTarget(glowA);blur.render(Tg);
 bloomU.src.value=glowA.texture;bloomU.pick.value=0;bloomU.dir.value.set(0,(KB===2?2:1)/h);
 Tg.setRenderTarget(glowB);blur.render(Tg);
}
