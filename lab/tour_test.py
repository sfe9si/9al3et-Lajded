exec(open('verify.py').read().split('result=p.evaluate')[0])
p.keyboard.press('p')
p.get_by_text('GPS • Destinations').tap()
p.get_by_text('Tournée à pied').tap()
result=p.evaluate("""()=>{
 const t=test,d=t.district,before=t.state.cash,visits=[];
 if(!d.tour.active())throw Error('not started');
 for(let i=0;i<4;i++){
   const j=d.tour.next; visits.push(j);
   const [,x,z]=d.places[j]; t.body.setTranslation({x,y:1,z},true);t.tick();t.tick()
 }
 return [visits,t.state.cash-before,d.tour.active()]
}""")
print(result)
assert sorted(result[0])==[4,5,6,7] and result[0][-1]==5 and result[1:]==[18,False] and not errors
b.close()
pw.stop()
