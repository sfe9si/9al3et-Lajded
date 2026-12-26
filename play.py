import os
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'), args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':850,'height':410},has_touch=True)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda m:print(m.type,m.text[:820]) if m.type=='error' else None)
 p.goto(Path(sys.argv[1]).resolve().as_uri())
 p.wait_for_selector('.story button',timeout=120000)
 print(p.locator('.story').inner_text()[:90])
 p.locator('.story button').last.tap(timeout=60000)
 p.wait_for_timeout(500)
 p.keyboard.press('p')
 p.get_by_text('Essayer la Thyna S21').tap(timeout=60000)
 p.wait_for_timeout(350)
 p.keyboard.press('e')
 p.keyboard.down('w')
 p.wait_for_timeout(550)
 p.keyboard.up('w')
 p.keyboard.press('p')
 print(p.locator('#panel').inner_text(timeout=60000)[-450:])
 p.get_by_text('Crépuscule • pluie').tap(timeout=60000)
 p.wait_for_timeout(1800)
 print(p.locator('#drive').inner_text(timeout=60000),p.locator('#stats').inner_text(timeout=60000))
 p.screenshot(path="actual.jpg",timeout=120000)

 p.keyboard.press('p')
 p.get_by_text('Nuit • phares').tap(timeout=60000)
 p.wait_for_function("document.querySelector('#stats').innerText.includes('22:')",timeout=30000)
 assert 'km/h' in p.locator('#drive').inner_text()
 assert not errors,errors
 print('Night drive OK')
