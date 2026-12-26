"""Render the actual game with a fixed camera for each review shot."""
from pathlib import Path
from compress import unpack
from playwright.sync_api import sync_playwright
import os
src=unpack(Path('9al3et-Lajded-Cinema.html').read_text())
src=src.replace('window.test={fx,streets','''window.test={view:(x,y,z,a,b,d,h)=>{
 IA.time=h; HA(sI(x,y,z));Ne.position.set(x,y,z);Ne.lookAt(a,b,d);fx.render(.016);fx.render(.016)
 return kit.report()
},fx,streets''')
Path('graphics-test.html').write_text(src)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':1060,'height':550})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
 p.goto(Path('graphics-test.html').resolve().as_uri()+'#sim')
 p.wait_for_function('!!window.test',timeout=60000)
 p.evaluate("()=>{test.close();test.state.intro=true;test.fx.select();for(let i=0;i<45;i++)test.tick()}")
 p.add_style_tag(content='body>*:not(canvas){visibility:hidden!important}#map{visibility:hidden!important}')
 for name,view in [('shops',[-8,1.72,31,-14,1.97,24,15]),('gate',[6.4,1.74,21,1.7,1.96,8,16]),('boulevard',[14,1.48,36,5,2.55,27,14])]:
  print(name,p.evaluate('v=>test.view(...v)',view))
  p.screenshot(path='lab/'+name+'.jpg',quality=93,timeout=90000)
  assert not errors,errors[0][:300]
