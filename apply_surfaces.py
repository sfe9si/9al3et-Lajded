"""Build the embedded fleet materials after the geometry packs."""
import json,re,gzip,hashlib,base64
from pathlib import Path
root=Path('docs')
html=(root/'index.html').read_text()
names=re.findall(r'medina-\w+.bin',html)
src=gzip.decompress(b''.join((root/n).read_bytes() for n in names)).decode()
sources={k:['data:image/jpeg;base64,'+base64.b64encode(Path('fleet-textures',k+'-'+m+'.jpg').read_bytes()).decode() for m in ['color','rough','normal']] for k in ['finish','alloy']}
code=Path('vehicle-finishes.js').read_text().replace('__SOURCES__',json.dumps(sources))
start=src.index('const scultaWorks')
a=src.index(' // Embedded CC0 photo materials' if ' // Embedded CC0 photo materials' in src else ' const finishes=new Map()',start)
b=src.index(' const finishes=new Map()',a)
src=src[:a]+code+src[b:]
src=src.replace('finishes.set(color,enamel(new It','finishes.set(color,bodyPhoto(new It').replace(' enamel(_I)',' bodyPhoto(_I)')
a=src.index(' function project(mesh,slot',start);b=src.index(' // BEGIN procedural coachwork',a)
src=src[:a]+Path('projection.js').read_text()+src[b:]
src=src.replace("if(key[0]!=='3')project(mesh,slot)","if(key[0]!=='3')project(mesh,slot,key)")
src=src.replace("const mat=overrides[slot]??(slot==='paint'?(key[0]==='3'?finish:lacquer(finish)):mats[slot])","const mat=vehicleMaterial(key,slot,finish,overrides)")
assert all(src.count(q)==1 for q in ['bodyPhoto(_I)','finishes.set(color,bodyPhoto','const mat=vehicleMaterial(','function project(mesh,slot,key)'])
blob=gzip.compress(src.encode(),6,mtime=0)
chunks=[]
for i in range(0,len(blob),720000):
 b=blob[i:i+720000]
 name='medina-'+hashlib.sha256(b).hexdigest()[:16]+'.bin'
 chunks.append(name)
 if name not in names:
  (root/name).write_bytes(b)
  print(name)
html=html.replace(json.dumps(names),json.dumps(chunks))
assert gzip.decompress(b''.join((root/n).read_bytes() for n in re.findall(r'medina-\w+.bin',html))).decode()==src
for n in ['index.html','9al3et-Lajded-Cinema.html']:
 (root/n).write_text(html)
Path('gt-test.js').write_text(src)
