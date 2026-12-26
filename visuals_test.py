from playwright.sync_api import sync_playwright
from pathlib import Path
from compress import unpack
import os,sys,json
name=sys.argv[1]
src=unpack(Path(sys.argv[2]).read_text())
src=src.replace('window.test={fx,streets','window.test={lens:()=>{optics.update(.1);return Ne.fov},cam:Ne,render:R2,renderer:Tg,lights:_i,fx,streets')
Path('graphics-test.html').write_text(src)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':960,'height':432})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)) or print('EXCEPTION',str(e)[:320]))
 p.on('console',lambda m: errors.append(m.text) or print(m.text[:1800]) if m.type=='error' else None)
 p.goto(Path('graphics-test.html').resolve().as_uri()+'#sim')
 p.wait_for_function('!!window.test',timeout=60000)
 p.evaluate("""()=>{let t=test;t.close();t.state.intro=true;t.fx.select();for(let i=0;i<30;i++)t.tick();t.press('e');t.press('u');t.lights.intensity=125}""")
 for sky,hour,wet,damage in [('jour',12,False,0),('pluie',18.25,True,57),('nuit',22,False,80)]:
  result=p.evaluate("""([time,rain,wear])=>{const t=test;t.state.rain=rain;t.state.wear=wear;for(let i=0;i<195;i++)t.tick();t.state.time=time;t.render(performance.now());return [t.cam.fov,t.renderer.info.render.calls,t.fx.metrics]}""",[hour,wet,damage])
  print(sky,result)
  if errors:raise RuntimeError(errors[0][:300])
  p.screenshot(path=name+'-'+sky+'.jpg',quality=92,timeout=120000)
  if wet and 'const optics=' in src:
   assert result[2]['reflections'] > 0 and result[2]['surfaces']==4 and result[2]['instances']==528
 if 'const optics=' in src:
  start,fast,fixed=p.evaluate("""()=>{let t=test,start=t.cam.fov;t.press('w');for(let i=0;i<80;i++)t.tick();let fast=t.lens();t.state.staticLens=true;return [start,fast,t.lens()]}""")
  print('FOV',start,fast,fixed)
  assert fast>start and fixed==start
 assert not errors, errors
