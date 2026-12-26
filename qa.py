import os
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,json
file=Path(sys.argv[1])
s=file.read_text().replace('window.test={fx,streets,og,fleet,tick','window.test={l2,render:R2,cam:Ne,move:(x,z,angle,pitch)=>{CI.setTranslation(sI(x,1,z),true);zg=angle;FB=pitch},oA,fx,streets,og,fleet,tick')
Path('qa.html').write_text(s)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'), args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':800,'height':450})
 p.on('pageerror',lambda e:print('ERROR',str(e)[:200]))
 p.on('console',lambda m:print(m.type,m.text[:1600]) if m.type=='error' else None)
 p.goto(Path('qa.html').resolve().as_uri()+'#sim')
 p.wait_for_function('!!window.test',timeout=90000)
 data=p.evaluate('''()=>{test.close();test.state.intro=true;return test.l2}''')
 Path('plots.json').write_text(json.dumps(data))
 print(len(data))
 result=p.evaluate("""()=>{let t=test;let min=100,side=100,walked=0;let a=t.streets.cars;let loc=a.map(c=>c.t);
 t.fx.select();
 for(let frame=0;frame<4600;frame++){
  t.streets.drive();t.streets.walk();
  for(let [j,c] of a.entries()){
   let dist=c.model.position.distanceTo(a[(j+1)%a.length].model.position);min=Math.min(dist,min);
   if(c.t<loc[j])walked++;loc[j]=c.t;
  }
  for(let p of t.og){let z=p.model.root.position.z;side=Math.min(side,z-p.lane[0],p.lane[1]-z)}
 }
 for(let i=0;i<25;i++)t.tick();t.press('e');t.press('w');for(let j=0;j<50;j++)t.tick();let driving=t.driving;
 t.press('p');let options=document.querySelector('#panel').innerText;
 return {min,side,walked,driving,position:t.chassis.translation(),options}}""")
 print(result)
 assert result['driving'] and result['walked']>0 and result['min']>4 and result['side']>=0
 assert 'Nuit • phares' in result['options']
