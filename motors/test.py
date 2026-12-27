"""Exercise all 69 garage buttons from a clean Cinema game."""
exec(open("verify.py").read().split("result=p.evaluate")[0])
result=p.evaluate("""()=>{
 const out=[],t=test
 for(const [k,count] of [25,12,12,20].entries()){
  const shapes=new Set()
  for(let j=0;j<count;j++){
   t.fleet.panel(k)
   document.querySelectorAll('#panel section button')[j].click()
   if(k===2){if(!t.fleet.flight)throw Error('flight '+j);t.fleet.back()}
   if(k===3&&!t.fleet.armed)throw Error('hand '+j)
   if(k<2){
    const key=k+'-'+j
    if(t.fleet.model!==key)throw Error(key)
    const meshes=[]
    t.car.traverseVisible(item=>{
     if(item.geometry?.name?.startsWith('Sculta/'+key+'/')){
       const attr=item.geometry.attributes.position
       if(!attr.count||!attr.array.every(Number.isFinite))throw Error(key+' invalid')
       meshes.push(item.geometry)
     }
    })
    if(meshes.length<6)throw Error(key+' no geometry')
    shapes.add(meshes.filter(m=>!m.name.includes("wheel_")).map(m=>m.attributes.position.array.join(",")).join("|"))
   }
  }
  if(k<2&&shapes.size!==count)throw Error('duplicate bodies '+shapes.size)
  out.push(count)
 }
 return out
}""")
assert not errors and result==[25,12,12,20],(errors,result)
print('PASS garage',result)
b.close()
pw.stop()
