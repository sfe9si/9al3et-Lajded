from pathlib import Path
import json,re,gzip,hashlib
root=Path('docs')
html=(root/'index.html').read_text()
names=re.findall(r'medina-\w+.bin',html)
src=gzip.decompress(b''.join((root/n).read_bytes() for n in names)).decode()
anchor=' function mount(parent,key,finish,rolling=false,overrides={}){'
assert src.count(anchor)==1
if ' // Aircraft sheet joints.' in src:
 src=src[:src.index(' // Aircraft sheet joints.')]+src[src.index(anchor):]
else:
 src=src.replace(anchor,anchor+"""
   if(key.startsWith('2-')){
     const {geo,mat}=makePanels(key);
     const sheet=a(parent,geo,mat,0,0,0);
     sheet.castShadow=false;sheet.receiveShadow=false;
     sheet.renderOrder=1;
   }""")
src=src.replace(anchor,Path('air-panels.js').read_text()+anchor)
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
