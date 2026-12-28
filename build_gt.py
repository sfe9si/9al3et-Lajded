"""Run after build_coachwork.py to embed the rounded GT and rebuild both browser entries."""
from pathlib import Path
import gzip,re,hashlib,json
root=Path('docs')
html=(root/'index.html').read_text()
names=re.findall(r'medina-\w+.bin',html)
src=gzip.decompress(b''.join((root/n).read_bytes() for n in names)).decode()
data=gzip.decompress(Path('gt20.json.gz').read_bytes()).decode()
for v,t,n in json.loads(data).values():
 assert len(v)==len(n) and len(t)%3==0 and min(t)>=0 and max(t)*3<len(v)
anchor="   if(key.startsWith('0-'))insetLights(library[key],Number(key.slice(2)))"
if '// Rounded Sculta GT' not in src:
 assert src.count(anchor)==1
 src=src.replace(anchor,'   // Rounded Sculta GT\n   if(key==="0-20")library[key]=GT_DATA;\n   else '+anchor.strip())
 src=src.replace('for(const [slot,[xyz,indices]] of Object.entries(library[key]))','for(const [slot,[xyz,indices,normals]] of Object.entries(library[key]))')
 src=src.replace('if(!p){p=[];bins.set(bin,p)}','if(!p){p=[];if(normals)p.ns=[];bins.set(bin,p)}')
 src=src.replace('p.push(xyz[k]/10000,xyz[k+1]/10000,xyz[k+2]/10000)','''p.push(xyz[k]/10000,xyz[k+1]/10000,xyz[k+2]/10000)
         if(normals)p.ns.push(normals[k]/127,normals[k+1]/127,normals[k+2]/127)''')
 src=src.replace('mesh.computeVertexNormals();mesh.computeBoundingBox()','''if(p.ns){mesh.setAttribute("normal",new qI(new Float32Array(p.ns),3));mesh.normalizeNormals()}
       else mesh.computeVertexNormals()
       mesh.computeBoundingBox()''')
else:
 src=re.sub(r'if\(key==="0-20"\)library\[key\]=.*?;\n','if(key==="0-20")library[key]=GT_DATA;\n',src)
assert src.count('GT_DATA')==src.count('if(p.ns)')==src.count('if(normals)p.ns=[]')==1
src=src.replace('GT_DATA',data)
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
