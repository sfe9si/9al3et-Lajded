from playwright.sync_api import sync_playwright
from pathlib import Path
import os
pw=sync_playwright().start()
b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
p=b.new_page(viewport={'width':850,'height':410},has_touch=True)
errors=[]
p.on('pageerror',lambda e: print('PAGE',str(e)[:350],str(e.stack)[:400]) or errors.append(str(e)))
p.on('console',lambda m:print(m.type,m.text[:200]) if m.type=='error' else None)
p.goto(Path('9al3et-Lajded-Cinema.html').resolve().as_uri()+'#sim')
p.wait_for_function('!!window.test',timeout=35000)
p.evaluate('test.close();test.state.intro=true;test.tick()')
print(p.evaluate('''()=>{let d=test.district;return d.places.map(([n,x,z])=>[n,d.atlas.path(0,18,x,z).length,d.atlas.blocked(x,z)])}'''))
result=p.evaluate("""()=>{
const t=test,d=t.district,s=t.state.negative;
const click=(name,idx=0)=>{const list=[...document.querySelectorAll('#panel button')];const el=name?list.find(b=>b.textContent.includes(name)):list[idx];if(!el)throw Error('Missing '+name+' in '+list.map(x=>x.textContent));el.click()};
const open=name=>{t.press('p');click(name)};
function move(i){
 const [,x,z]=d.places[i];t.body.setTranslation({x,y:1,z},true);t.tick()
}
let ends=[];
for(let choice of [0,1,2]){
 Object.assign(s,{step:0,choices:[],active:false,trust:0});
 for(let i=0;i<60;i++){
  t.close();open('Enquête');click(null);
  const id=TEST_IDS[i];move(id);
  if(!d.available())throw Error('location '+i);
  t.press('e');
  if(i%10===9)click(null,choice===0?0:choice===1?1:(i===59?1:0));
  else if(i%10===8)click(null,Math.floor(i/10)%2);else click('Consigner');
  if(s.step!==i+1)throw Error('step '+i);
 }
 ends.push(s.ending)
}
t.close();move(0);open('Comptoir');click('Acheter le commerce');
for(let i=0;i<5402;i++)d.tick();
let balance=s.bank;open('Comptoir');click('Retirer');
move(2);open('Comptoir');click('Braquer');
const heat=s.heat;let cash=t.state.cash;
for(let i=0;i<1900;i++)d.tick();
return {ends,balance,heat,fine:cash-t.state.cash,heatAfter:s.heat,shops:s.shops}
}""".replace('TEST_IDS',str([int(l[0]) for l in Path('serial.txt').read_text().splitlines() if '|' in l])))
print(result)
assert len(set(result['ends']))==3 and result['balance']==4 and result['heat']>0 and result['heatAfter']==0
assert not errors,errors
