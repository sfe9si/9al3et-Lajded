"""From the repository root, run python build_coachwork.py after changing coachwork.js."""
from pathlib import Path
import gzip,re,hashlib
root=Path('docs')
html=(root/'index.html').read_text()
names=re.findall(r'medina-\w+.bin',html)
src=gzip.decompress(b''.join((root/n).read_bytes() for n in names)).decode()
start=' // BEGIN procedural coachwork'
stop=' // END procedural coachwork'
anchor=' function parts(key){\n   if(cache.has(key))return cache.get(key)'
assert src.count(anchor)==1
if start in src:
 src=src[:src.index(start)]+src[src.index(stop)+len(stop)+1:]
else:
 src=src.replace(anchor,anchor+"\n   if(key.startsWith('0-'))insetLights(library[key],Number(key.slice(2)))")
src=src.replace(anchor,start+'\n'+Path('coachwork.js').read_text()+stop+'\n'+anchor)
data=gzip.compress(src.encode(),6,mtime=0)
assert len(names)==(len(data)+719999)//720000
for i,n in enumerate(names):
 b=data[i*720000:(i+1)*720000]
 name='medina-'+hashlib.sha256(b).hexdigest()[:16]+'.bin'
 if n!=name:
  (root/name).write_bytes(b)
  print(name)
  html=html.replace(n,name)
assert gzip.decompress(b''.join((root/n).read_bytes() for n in re.findall(r'medina-\w+.bin',html))).decode()==src
for n in ['index.html','9al3et-Lajded-Cinema.html']:
 (root/n).write_text(html)
