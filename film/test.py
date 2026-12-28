"""From repository root, run CHROMIUM=/path/to/chrome python film/test.py."""
exec(open('verify.py').read().split('result=p.evaluate')[0].replace('#sim','#bench').replace('35000','90000').replace('print(m.type,m.text[:200])','errors.append(m.text[:200]) or print(m.type,m.text[:400])'))
p.wait_for_function("test.frames>=2",timeout=90000)
p.set_default_timeout(65000)
p.evaluate('test.press("p")')
p.get_by_text('Prologue • Le négatif').tap()
p.evaluate('document.querySelector("#negativeFilm footer button").click()')
for i in range(6):
 print(p.locator('#negativeFilm strong').inner_text())
 assert p.locator('#negativeFilm strong').inner_text().startswith(str(i+1)+'/6')
 if os.getenv('PREVIEW'):p.screenshot(path=os.environ['PREVIEW']+str(i)+'.jpg')
 p.evaluate('document.querySelector("#negativeFilm footer button:last-child").click()')
assert not p.evaluate('test.prologue.active')
p.evaluate('test.prologue.play();test.press("escape");test.tick()')
assert not p.evaluate('test.prologue.active') and not errors
print('PASS film')
b.close();pw.stop()
