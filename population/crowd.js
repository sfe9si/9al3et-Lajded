// Keep the same street agents, root transforms, witnesses and avoidance state.
const residents=(()=>{
 HUMANOIT_SOURCE
 PERSON_SOURCE
 const T=VFX,material=new T.MeshStandardMaterial({vertexColors:true,roughness:.78})
 function make(id){
   const m=person(id),geometry=new T.BufferGeometry()
   for(const [name,data,n,normalized] of [['position',m.positions,3,false],['normal',m.normal,3,false],['color',m.colors,4,true],['skinIndex',m.joints,4,false],['skinWeight',m.weights,4,true]])
     geometry.setAttribute(name,new T.BufferAttribute(data,n,normalized))
   geometry.setIndex(new T.BufferAttribute(m.ix,1))
   const mesh=new T.SkinnedMesh(geometry,material)
   mesh.name='Sfax-'+String(id).padStart(5,'0')
   const bones=m.bones.map(b=>{
     const node=new T.Bone()
     node.name=b.name
     node.position.fromArray(b.at)
     if(b.parent>=0)node.position.sub(new T.Vector3().fromArray(m.bones[b.parent].at))
     return node
   })
   m.bones.forEach(({parent},i)=>(parent===-1?mesh:bones[parent]).add(bones[i]))
   mesh.bind(new T.Skeleton(bones))
   mesh.rotation.y=Math.PI
   mesh.castShadow=mesh.receiveShadow=true
   let angle=id*.57
   function walk(speed,dt){
     const power=Math.min(1,speed/1.12)
     angle+=dt*speed*4.34
     for(const side of [0,1]){
       const n=4+6*side,t=Math.sin(angle)*(side?1:-1)*power
       bones[n].rotation.x=-.42*t
       bones[n+1].rotation.x=.63*Math.max(0,t)
       bones[n+2].rotation.x=-.12*t
       bones[n+3].rotation.x=.32*t
       bones[n+4].rotation.x=-.21+.12*t
     }
     bones[1].rotation.y=Math.sin(angle)*.08*power
     bones[3].rotation.y=.08*Math.sin(angle*.31)
   }
   walk(0,0)
   return {id,mesh,walk}
 }
 const slots=og.map(({model})=>({model,old:model.root.children.slice(),walk:model.walk}))
 function use(page){
   if(!Number.isInteger(page)||page<0||page>500)throw RangeError('Group')
   IA.peoplePage=page
   slots.forEach((slot,j)=>{
     const root=slot.model.root
     if(slot.live){
       const {mesh}=slot.live
       root.remove(mesh);mesh.geometry.dispose();mesh.skeleton.dispose()
       slot.live=null
     }
     for(const child of slot.old)child.visible=!page
     if(!page){slot.model.walk=slot.walk;return}
     slot.live=make(1+(((page-1)*24+j)*499)%12000)
     root.add(slot.live.mesh);slot.model.walk=slot.live.walk
   })
 }
 function menu(J,L){
   J.className='story'
   J.innerHTML='<small>BAB DIWAN　/　12 000</small><h1>Passants</h1><p>24 modèles par groupe. La nuit, moins de passants sont visibles.</p>'
   const box=document.createElement('input')
   box.type='number';box.min=1;box.max=500;box.value=IA.peoplePage||1;box.setAttribute('aria-label','Groupe de 1 à 500')
   box.style.cssText='font:600 18px system-ui;padding:9px;width:7em;border-radius:8px'
   J.append(box)
   function choose(n){use(n);oi();ag(n?'Passants • '+n+' / 500':'Passants classiques')}
   L('Afficher ce groupe',()=>{const n=box.valueAsNumber;if(!Number.isInteger(n)||n<1||n>500)return ag('Choisis un groupe de 1 à 500');choose(n)})
   L('Groupe suivant',()=>choose((IA.peoplePage||0)%500+1))
   L('Au hasard',()=>choose(1+Math.floor(Math.random()*500)))
   L('Modèles classiques',()=>choose(0));L('Retour au jeu',()=>{})
 }
 use(Number.isInteger(IA.peoplePage)&&IA.peoplePage>=0&&IA.peoplePage<=500?IA.peoplePage:1)
 return {use,menu,ids:()=>slots.map(s=>s.live?.id)}
})()
