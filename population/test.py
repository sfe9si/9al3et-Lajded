exec(open('verify.py').read().split('result=p.evaluate')[0])
def choose(value):
 p.keyboard.press('p')
 p.get_by_text('Passants • 12 000').tap()
 if value:
  p.get_by_label('Groupe de 1 à 500').fill(str(value))
  p.get_by_text('Afficher ce groupe').tap()
 else:p.get_by_text('Modèles classiques').tap()
 return p.evaluate('test.residents.ids()')
assert len(set(p.evaluate('test.residents.ids()')))==24
assert choose(0)==[None]*24
for g in [2,500,1]:
 assert choose(g)==[1+((g-1)*24+i)*499%12000 for i in range(24)]
assert p.evaluate("""()=>{const ids=new Set();for(let p=1;p<=500;p++)for(let j=0;j<24;j++)ids.add(1+((p-1)*24+j)*499%12000)
return ids.size}""")==12000
assert p.evaluate("""()=>{const mesh=test.og[0].model.root.children.at(-1)
test.og[0].model.walk(1,.11)
return mesh.isSkinnedMesh&&mesh.skeleton.bones.length===16&&Math.abs(mesh.skeleton.bones[4].rotation.x)>0}""")
assert not errors
print('Group selection, classic mode, 12,000 IDs and walking OK')
b.close();pw.stop()
