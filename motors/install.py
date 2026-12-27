"""Apply to the unpacked Cinema build, after district and lab."""
from pathlib import Path
import json,base64,zipfile
from .shape import colors,palette,profiles
root=Path(__file__).parent

def asset(name):
 path=root/'build'/name
 if path.exists():return path.read_bytes()
 with zipfile.ZipFile(root/'baked.zip') as archive:
  return archive.read(name)

def install(s):
 def replace(a,b):
  nonlocal s
  assert s.count(a)==1,a
  s=s.replace(a,b)
 def splice(start,end,new):
  nonlocal s
  i=s.index(start)
  s=s[:i]+new+s[s.index(end,i):]
 code=(root/'garage.js').read_text().replace('SCULTA_JSON',asset('parts.json').decode()).replace('SCULTA_PALETTE',json.dumps(palette)).replace('SCULTA_PAINT',json.dumps(colors))
 replace('function land(k,id){',code+';\nconst roofDimensions='+json.dumps(profiles)+';\nfunction land(k,id){')
 replace('q.visible=!bike;q.scale.copy(scale)','q.visible=false;q.scale.copy(scale)')
 splice(' const van=k===0&&(id===21||id===22);',' gg.recomputeMassPropertiesFromColliders();',''' if(bike){
 top.setHalfExtents(sI(.25,.31,.42));top.setTranslationWrtParent(sI(0,.58,.11));
 }else{
 const [nose,belt,start,front,back,end,roof,ratio]=roofDimensions[id]
 top.setHalfExtents(sI(.89*Wd*ratio,(roof-.28)/2,(end+back-start-front)*.515*len))
 top.setTranslationWrtParent(sI(0,(roof+.28)/2,(start+end+front+back)*.515*len))
 }
 top.setMass(bike?65:76);
''')
 splice(' let sport=id>=6&&id<=8',' ride=c(extra);',""" scultaWorks.mount(extra,'1-'+id,_I,true);
 for(let w of Ig)w.scale.x=1;
""")
 splice(' if([3,4,6,16].includes(id)){part(ink','E0.scale.set(bike?',""" if(id)_I.color.set(parseInt(scultaWorks.paint[id],16))
 scultaWorks.mount(extra,'0-'+id,_I,true)
 if(id===14)a(extra,t,taxiSign,0,1.068,.158,.55,.13,1)
 }
 """)
 splice(" kit.add(hand,'trim',0,0,0);"," flash=oval(hand,", """ let [, ,cap,,,,,,len]=arms[id];ammo=cap;
 if(ci(0,19)<1){zg=0;FB=.002}
 scultaWorks.mount(hand,'3-'+id,paintList[id%8]);
""")
 splice(' oval(air,white,0,0,0,rad',' if(heli){tube(air,ink,0,rad,0',""" scultaWorks.mount(air,'2-'+id,tint);
 """)
 splice(' if(!heli)for(let [x1,z1]', 'resetFlight();ag(', '')
 replace('return{key,tick,render,panel,get model()',"""land(0,0);
return{key,tick,render,panel,scultaWorks,get model()""")
 splice(' const tailGlow=new aI(', ' const target=new V.WebGLRenderTarget(',''' const tailGlow=fleet.scultaWorks.lamps, lamps=fleet.scultaWorks.traffic;
 tailGlow.emissiveMap=lens;
''')
 splice('  tails.forEach(o=>','  lamps.forEach(', '')
 replace('bob-(fleet.fastback?.108:0)','bob')
 replace('Garage & arsenal','Garage & arsenal · Sculta')
 for name in ['city','phone']:
  replace(Path('lab/'+name+'.json').read_text(),asset(name+'.json').decode())
 photos=[base64.b64encode(asset(f'0-{i}.jpg')).decode() for i in range(25)]
 replace('function panel(k){','const carPhotos='+json.dumps(photos)+';function panel(k){')
 replace('btn("section",'+chr(39)+'<small>',"""btn("section",(k===0?'<img alt="" style="display:block;width:100%;height:90px;object-fit:contain;background:#595d62;border-radius:7px;margin-bottom:6px" src="data:image/jpeg;base64,'+carPhotos[j]+'">':'')+'<small>""")
 replace('function person(id){','const surfaces='+ asset('body.json').decode()+';function person(id){')
 splice(' function loft(b,c,rows,n=12){',' function oval(b,c,x,y,z,w,a,d,n=8){',""" function loft(b,c,rows,n=12){
  const [coords,ix]=surfaces[n+'-'+rows.length],q=p.length/3
  for(const [u,r,v] of coords){
   const [y,w,d,x=0,z=0,t=c,j=b]=rows[r]
   vertex(x+w*u,y,z+d*v,t,j)
  }
  for(const index of ix)indices.push(q+index)
 }
""")
 return s
