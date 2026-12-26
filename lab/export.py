"""Run from project root to capture the actual game collision grid."""
import json
exec(open('verify.py').read().split('result=p.evaluate')[0])
scene=p.evaluate('''()=>{let {places,atlas}=test.district;
let grid=Array.from({length:111},(_,z)=>Array.from({length:111},(_,x)=>+atlas.blocked(x*2-110,z*2-110)));
return {places,grid,routes:places.map(([,x,z])=>atlas.path(0,18,x,z))}}''')
assert not errors and all(scene['routes'])
Path('lab/scene.json').write_text(json.dumps(scene,separators=(',',':')))
b.close()
pw.stop()
