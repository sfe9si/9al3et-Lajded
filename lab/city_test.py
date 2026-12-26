exec(open('verify.py').read().split('result=p.evaluate')[0])
initial=p.evaluate('test.kit.report()')
print(initial)
assert initial['bench']==12 and initial['lantern']==8 and initial['rim']==4
assert initial['agave']==8 and initial['grille']==9 and initial['mirrors']==10
r=p.evaluate("""()=>{
 const t=test,seen={},counts=[]
 for(const tab of [0,1,3,2]){
  t.fleet.panel(tab)
  const count=document.querySelectorAll('.hangar section button:has(strong)').length
  counts.push(count)
  for(let j=0;j<count;j++){
   t.fleet.panel(tab)
   document.querySelectorAll('.hangar section button:has(strong)')[j].click()
   const a=t.kit.report()
   Object.assign(seen,a)
   if(tab===0&&a.mirrors!==10||tab===1&&a.exhaust!==1||tab===3&&a.trim!==1||tab===2&&a.vents!==1)throw Error('attachment '+tab+'/'+j)
  }
 }
 return {counts,seen}
}""")
print(r)
assert r['counts'][0:2]==[25,12] and r['seen']['jets']==1 and r['seen']['skids']==1
assert not errors
b.close()
pw.stop()
