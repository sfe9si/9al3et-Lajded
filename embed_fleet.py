"""From the project root run python embed_fleet.py after building the S21."""
import json,re,gzip,hashlib,subprocess
from pathlib import Path
subprocess.run(['node','bake_fleet.cjs'],check=True)
root=Path('docs')
html=(root/'index.html').read_text()
names=re.findall(r'medina-\w+.bin',html)
src=gzip.decompress(b''.join((root/n).read_bytes() for n in names)).decode()
a=src.index(' // BEGIN procedural coachwork')
b=src.index(' // END procedural coachwork',a)
src=src[:a]+' // BEGIN procedural coachwork\n'+Path('unpack.js').read_text()+' const roundedBodies='+Path('fleet-data.json').read_text()+';\n'+src[b:]
src=src.replace("else if(key.startsWith('0-'))insetLights(library[key],Number(key.slice(2)))","else if(key.startsWith('0-'))library[key]=unpackFleet(key)")
src=src.replace("else if(key.startsWith('0-'))library[key]=unpackFleet(key)","else if(key[0]==='0'||key[0]==='1')library[key]=unpackFleet(key)")
assert src.count('library[key]=unpackFleet(key)')==1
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
