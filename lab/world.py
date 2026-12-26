"""Apply the MCP mesh library after the story and vehicle extensions."""
from pathlib import Path

def world(s):
 def sub(a,b):
  nonlocal s
  assert s.count(a)==1,a
  s=s.replace(a,b)
 def before(a,b):sub(a,b+'\n'+a)
 before('function cA(){let y=new Map',Path('lab/city.js').read_text().replace('CITY_DATA',Path('lab/city.json').read_text()))
 sub('tick:M2,challenge,sprint,district,tyres','tick:M2,challenge,sprint,district,tyres,kit')
 sub('part(0xe8dfc9,u,y-.44,.19,.73,.52,.39);flat(vent,u,y-.44,.39,.7,.48)',"part(kit.mat,u,y-.44,.01,1,1,1,0,kit.geo.condenser)")
 sub('for(let k=0;k<=Math.round(W/.19);k++)part(metal,x+W*(k/Math.round(W/.19)-.5),y+.59,.865,.028,.78,.03);',"""if(wide)for(let k=0;k<=Math.round(W/.19);k++)part(metal,x+W*(k/Math.round(W/.19)-.5),y+.59,.865,.028,.78,.03);
     else part(kit.mat,x,y+.114,.865,1,1,1,0,kit.geo.ironwork);""")
 before('if(seed%4===2)put(metal,cx+width',"""if(near&&seed%3===1)kit.batch(put,'pergola',cx,h+.073,cz);""")
 sub('Z(3156258,y,4.49,R*2.27,.31,.52,.28),Z(16507827,y,4.49,R*2.28,.26,.4,.3)',"""kit.batch(Z,'lantern',y,4.43,R*2.27,0,.82,.72,.82),Z(16507827,y,4.43,R*2.28,.266,.293,.33)""")
 before('ly({put:Z,solid:D,label:H',"""for(const [j,shop] of uB.entries()){
  kit.batch(Z,j%2?'awningRed':'awning',shop.x,2.84,shop.z+2.83,0,j<2?1:1.18,1,1)
  kit.batch(Z,j<2?'till':'toolbox',shop.x+2.22,1.045,shop.z-1.99)
  kit.batch(Z,'rail',shop.x,4.158,shop.z+2.72,0,4,1,1)
  for(const side of [-1,1]){
    const x=shop.x+side*(j<2?3.24:3.75),z=shop.z+3.19
    kit.batch(Z,'agave',x,.045,z)
    D(x,.325,z,.59,.56,.59)
  }
 }
 for(const x of [-3.5,3.5,-10,10]){
   kit.batch(Z,'post',x,.03,2.52)
   D(x,.42,2.52,.18,.84,.18)
 }
 kit.batch(Z,'oranges',-24.5,1.165,22)
 kit.batch(Z,'till',-27.5,1.166,22)
 """)
 sub('function pI(y,R,J,L){D(y,.56',"""function pI(y,R,J,L){kit.batch(Z,'oranges',y,1.21,R,0,1.4,1.15,1);D(y,.56""")
 before('let aA=0;function wA(j,sA)',"""if(Math.round(y*11)%3===0)kit.add(L,'scarf',0,1.491,0,1.13,1.42,1.13);
 kit.add(L,'buckles',0,1.197,.238,.88,.8,.85);""")
 before('M(cI.root,0,0,1.2,.87,.82,.048)',"kit.add(cI.torso,'buckles',0,1.08,.302);")
 before('let L=e.createRigidBody(wg.RigidBodyDesc.kinematicPositionBased().setTranslation(20+y*12',"""kit.add(R,'grille',0,.58,-2.01);kit.add(R,'mirrors',0,.488,0,.95,.93,.93);""")
 before('E0.scale.set(bike?1.5:',"""if(bike)kit.add(extra,'exhaust',0,0,0)
 else{
   kit.add(extra,'mirrors',0,0,0,Wd,ht,len)
   if(id===11||id===18)kit.add(extra,'toolbox',0,.54,1.46*len)
 }""")
 before('resetFlight();ag("Z /',"""kit.add(air,'vents',0,-rad*.17,0,rad,rad,rad)
 if(heli)kit.add(air,'skids',0,0,0,rad,rad,length*.154)
 if(motors===0&&id===7)kit.add(air,'jets',0,0,0,rad,rad,rad)""")
 before('put(0xa2a8a8,681,6,z,34,12,47);',"""for(const d of [-1,1])kit.batch(put,'louvre',663.54,7,z+21.8*d,-Math.PI/2,1.5,2,1)""")
 before("function clear(group){group.clear()}", "kit.add(extra,'mirrors',0,0,0);")
 sub("Vo(J,R),ZI.addWheel","Vo(J,R),kit.add(J,'rim',.138*R,0,0).rotation.y=R*Math.PI/2,ZI.addWheel")
 before("let IA={stage:0","for(const [,crate] of y2)kit.add(crate,'clasps',0,0,0,1,1,1.06);")
 before("n(box,0x754429", "kit.add(box,'clasps',0,0,0);")
 before("const accent=i===5?gold:lime;", "kit.add(group,'timing',0,3.49,0);")
 before("put(0x474e54,570", "for(const z of [-270,270])kit.batch(put,'windsock',595,.04,z,0,3,3,3);")
 before("let [, ,cap,,,,,,len]=arms[id]", "kit.add(hand,'trim',0,0,0);")
 before("ly({put:Z,solid:D,label:H", "for(let x=-70;x<=70;x+=10)kit.batch(Z,'drain',x,.048,38);")
 return s
