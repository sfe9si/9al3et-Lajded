exec(open('verify.py').read().split('result=p.evaluate')[0])
script=open('verify.py').read().split('result=p.evaluate("""')[1].split('let ends=[]')[0]
print(p.evaluate(script+"""
const cash=t.state.cash,ends=[];
function phone(){open('Dernier appel')}
phone();click('تونسي');click('Français');click('Suivre le GPS')
for(const [i,j,k] of [[0,0,6],[0,1,5],[1,0,3],[1,1,6]]){
 if(ends.length){phone();click('Rejouer');click('Retour')}
 move(7);phone();click('',i);move(i?2:4);phone();click('',j);move(k);phone()
 ends.push(document.querySelector('#panel p').textContent.slice(0,17));click('Terminer')
}
if(t.state.cash-cash!==32||new Set(ends).size!==3)throw Error(ends)
return [ends,t.state.cash-cash]}"""))
assert not errors
b.close()
pw.stop()
