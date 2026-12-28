"""Check live Three.js materials after each garage selection."""
exec(open("verify.py").read().split("result=p.evaluate")[0])
result=p.evaluate("""()=>{
 const t=test,seen=new Set(),maps=new Set()
 let root=t.car
 while(root.parent)root=root.parent
 for(const [k,count] of [25,12,12].entries()){
  for(let j=0;j<count;j++){
   t.fleet.panel(k)
   document.querySelectorAll('#panel section button')[j].click()
   const prefix='Sculta/'+k+'-'+j+'/',slots=new Set()
   root.traverse(o=>{
     const g=o.geometry,m=o.material
     if(!g?.name?.startsWith(prefix))return
     const slot=g.name.slice(prefix.length)
     slots.add(slot)
     if(!g.attributes.uv?.array.every(Number.isFinite))throw Error(g.name+' invalid UV')
     if(slot==='paint'&&(!m.clearcoat||!m.roughnessMap||!m.normalMap))throw Error(g.name+' lacquer')
     if(slot==='glass'&&(!m.isMeshPhysicalMaterial||m.metalness!==0))throw Error(g.name+' glass')
     if(slot==='wheel_ink'&&(m.roughness<.8||!m.normalMap))throw Error(g.name+' tyre')
     if(slot==='rim'&&(m.metalness<.9||!m.metalnessMap))throw Error(g.name+' alloy')
     if(m.normalMap)maps.add(m.normalMap)
   })
   for(const slot of ['paint','glass','rim',...(k<2?['wheel_ink']:[])])
     if(!slots.has(slot))throw Error(prefix+slot+' missing')
   seen.add(prefix)
   if(k===2)t.fleet.back()
  }
 }
 return [seen.size,maps.size]
}""")
print(result)
assert not errors and result==[49,4]
b.close()
pw.stop()
