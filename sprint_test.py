from playwright.sync_api import sync_playwright
import os
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':850,'height':410},has_touch=True)
 p.on('pageerror',lambda e:print(str(e)[:220]))
 p.goto(Path('9al3et-Lajded-Cinema.html').resolve().as_uri()+'#sim')
 p.wait_for_function('!!window.test',timeout=60000)
 p.evaluate('test.close();test.state.intro=true')
 p.keyboard.press('p')
 p.get_by_text('Sprint • Bab Diwan',exact=False).tap(timeout=6000)
 result=p.evaluate("""()=>{let t=test;t.close();let points=[];t.press('w');
 for(let j=0;j<2400&&t.sprint.active;j++){
  t.tick();const p=t.chassis.translation();
  if(j%60===0)points.push([p.x.toFixed(1),p.z.toFixed(1)])
 }
 return [points,t.sprint.active,t.state.cash,t.state.sprintMs]}""")

 print('Straight',result)
 assert result[2:]==[20,None]
 p.reload()
 p.wait_for_function('!!window.test',timeout=60000)
 result=p.evaluate('''()=>{const t=test;t.close();t.state.intro=true;
 t.sprint.start();let points=[],next=0;const targets=[0,11,23,35,47,59];
 for(let i=0;i<1500&&t.sprint.active;i++){
   const pos=t.chassis.translation(),v=t.chassis.linvel();
   if(pos.x>=targets[next])next++;
   const goal=[52.4,51,53.8,51,53.8,52.4][next];
   const error=goal-pos.z-v.z*.48;
   t.release('q');t.release('d');t.release('w');t.release('s');
   if(v.x<6)t.press('w');else if(v.x>7)t.press('s');
   if(Math.abs(error)>.18)t.press(error>0?'d':'q');
   t.tick();
   if(i%60===0)points.push([pos.x.toFixed(1),pos.z.toFixed(1)]);
 }
 return [points,t.state.cash,t.state.sprintMs,t.sprint.active]}''')
 print('Slalom',result)
 assert result[1]==45 and 0<result[2]<40000 and not result[3]
 p.reload()
 p.wait_for_function('!!window.test',timeout=60000)
 assert p.evaluate('[test.state.cash,test.state.sprintMs]')==result[1:3]
 assert p.evaluate("""()=>{test.close();test.sprint.start();test.sprint.start();return !test.sprint.active && test.state.cash===45}""")
 print('Persistence and cancellation OK')
