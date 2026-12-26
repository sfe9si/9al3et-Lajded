exec(open('verify.py').read().split('result=p.evaluate')[0])
p.keyboard.press('m')
p.locator('#full').tap()
p.evaluate('test.tick()')
assert p.evaluate('test.district.places.length')==9
p.keyboard.press('p')
p.get_by_text('Le négatif • Enquête').tap()
p.get_by_text('Suivre la piste').tap()
assert p.evaluate('test.state.negative.active')
assert not errors
print('Map, touch point selection and investigation OK')
