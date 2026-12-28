from pathlib import Path

def integrate(s):
 def read(name):return Path('film',name).read_text().strip()
 def sub(a,b):
  nonlocal s
  assert s.count(a)==1,a
  s=s.replace(a,b)
 sub('function person(id){','const headModel='+read('head.json')+';\nfunction person(id){')
 start=s.index(' const skull=[[1.537')
 s=s[:start]+read('face.js')+'\n'+s[s.index(' if(haircut!==4||female)',start):]
 sub('return {use,menu,ids:','return {use,menu,make,ids:')
 sub('function R2(y){',read('prologue.js').replace('PLAN_SOURCE',read('plan.js'))+';\nfunction R2(y){')
 sub('L("Carte",()=>JB("map"))','L("Prologue • Le négatif",()=>prologue.play()),L("Carte",()=>JB("map"))')
 sub('function vi(y){if(!p2)','function vi(y){if(prologue.active){if(y==="escape"||y==="p")prologue.stop();return}if(!p2)')
 sub('window.test={loadBlock','window.test={prologue,loadBlock')
 start=s.index('  loft(face,hair,[[1.699')
 s=s[:start]+read('hair.js')+'\n'+s[s.index('  oval(face,hair,0,1.673',start):]
 sub('return {metrics:cinematic.metrics,grip,render,','return {cut(){first=true},metrics:cinematic.metrics,grip,render,')
 return s
