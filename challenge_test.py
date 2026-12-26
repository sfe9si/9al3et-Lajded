from pathlib import Path
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':900,'height':480})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda m:print(m.type,m.text[:260]) if m.type in ('error','warning') else None)
 p.goto(Path('9al3et-Lajded-Cinema.html').resolve().as_uri()+'#sim')
 p.wait_for_function('!!window.test',timeout=90000)
 p.evaluate('test.close();test.state.intro=true')
 result=p.evaluate("""async()=>{const t=test,c=t.challenge;await c.start();
 if(!c.running)throw Error("Activation");
 for(let i=0;i<25;i++)t.tick();
 t.press('e');t.press('w');
 for(let i=0;i<190;i++){
   t.tick();
   if(c.events&&c.score<10)c.draw(1/60);if(c.score===10)break
 }
 t.release('w');
 const result={score:c.score,events:c.events,position:t.chassis.translation()};
 c.stop();return result}""")
 assert not errors,errors
 print(result)
 assert result['score']>=8 and result['events']==3
