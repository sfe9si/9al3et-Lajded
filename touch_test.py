from pathlib import Path
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':850,'height':410},has_touch=True)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda m:print(m.type,m.text[:320]) if m.type=='error' else None)
 p.goto(Path('9al3et-Lajded-Cinema.html').resolve().as_uri())
 p.wait_for_selector('.story button',timeout=120000)
 p.locator('.story button').last.tap(timeout=60000)
 p.keyboard.press('p')
 p.get_by_text('Défi • 10 caisses').tap(timeout=90000)
 p.get_by_text('BAB DIWAN  /  Monte dans la Thyna').wait_for(timeout=90000)
 p.keyboard.press('e')
 p.get_by_text('0 sur 10',exact=False).wait_for(timeout=90000)
 p.screenshot(path='test-stacks.jpg',timeout=90000)
 p.keyboard.press('p')
 p.get_by_text('Quitter le défi').tap(timeout=90000)
 assert not errors,errors
 print('Menu, physics launch and exit OK')
