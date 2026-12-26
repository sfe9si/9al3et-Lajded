exec(open('verify.py').read().split('result=p.evaluate')[0])
for name,axle in [('Sakiet Cargo',0),('Thyna Service',0),('Mahres V6',1),('Jebli RX',2)]:
 p.evaluate("test.press('g')")
 p.get_by_text(name,exact=True).click()
 r=p.evaluate("""()=>{const t=test; for(let i=0;i<24;i++)t.tick();
 t.press('e');t.press('w');
 for(let i=0;i<80;i++) t.tick();
 const forces=[0,1,2,3].map(i=>t.vehicle.wheelEngineForce(i));
 t.release('w');t.press('s');
 for(let i=0;i<150&&t.chassis.linvel().z<-.2;i++)t.tick();
 t.release('s');
 return [t.fleet.axle,forces,t.chassis.translation().z]}""")
 print(name,r)
 assert r[0]==axle and r[2]<15
 assert [abs(v)>1 for v in r[1]]==[[True,True,False,False],[False,False,True,True],[True]*4][axle]
assert not errors

status=p.evaluate('''()=>{
 const t=test;t.tyres.hit(9);t.tick();
 const wheel=t.tyres.flat(),radius=t.vehicle.wheelRadius(wheel);
 t.press('p');[...document.querySelectorAll('#panel button')].find(x=>x.textContent.includes('Dépannage')).click();
 return [wheel,radius,t.tyres.flat(),t.vehicle.wheelRadius(wheel),t.state.cash]
}''')
print(status)
assert status[0]>=0 and status[1]<.26 and status[2]==-1 and status[3]>.32 and status[4]==14
