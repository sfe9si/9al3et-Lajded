import os
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':1150,'height':760})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)) or print(str(e)[:300]))
 p.on('console',lambda m:errors.append(m.text) or print(m.text[:400]) if m.type=='error' else None)
 p.goto('http://127.0.0.1:8014/?studio')
 p.wait_for_selector('#model canvas',timeout=20000)
 p.wait_for_function("document.querySelector('#gpu').textContent.includes('GPU')")
 p.wait_for_timeout(1600)
 print(p.locator('#gpu').inner_text(),p.locator('#caption').inner_text())
 p.screenshot(path='studio-test.jpg')
 assert not errors
