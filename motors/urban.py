"""Convert the existing Blender geometry through Sculta by material.
Preserve scene units, colours and transforms. Only store a validated result.
"""
import json, tempfile, subprocess
from pathlib import Path
from collections import Counter
lab=Path('../lab')
build=Path('build')
build.mkdir(exist_ok=True)
def triangles(v,t):
 return Counter(tuple(sorted(tuple(v[3*j:3*j+3]) for j in t[i:i+3])) for i in range(0,len(t),3))
def convert(v,tri,folder):
 obj=folder/'surface.obj'
 out=folder/'model.obj'
 with obj.open('w') as file:
  for x,y,z in zip(v[::3],v[1::3],v[2::3]):
   print('v',x/10000,y/10000,z/10000,file=file)
  for x,y,z in zip(tri[::3],tri[1::3],tri[2::3]):
   print('f',x+1,y+1,z+1,file=file)
 subprocess.run(['sculta','convert',obj,'-o',out],check=True,capture_output=True)
 xyz=[];ix=[]
 for line in out.read_text().splitlines():
  fields=line.split()
  if line.startswith('v '):xyz.extend(round(float(t)*10000) for t in fields[1:])
  if line.startswith('f '):
   face=[int(t.split('/')[0])-1 for t in fields[1:]]
   for j in range(1,len(face)-1):ix.extend([face[0],face[j],face[j+1]])
 before,after=triangles(v,tri),triangles(xyz,ix)
 assert not (after-before) and all(len(set(t))<3 for t in before-after)
 return xyz,ix

city=json.loads((lab/'city.json').read_text())
phone=json.loads((lab/'phone.json').read_text())
with tempfile.TemporaryDirectory() as d:
 for name,(coords,groups) in city.items():
  all_xyz=[];indices={}
  for tint,tri in groups.items():
   xyz,ix=convert(coords,tri,Path(d))
   indices[tint]=[n+len(all_xyz)//3 for n in ix]
   all_xyz.extend(xyz)
  city[name]=[all_xyz,indices]
 for row in phone:
  row[1:]=convert(row[1],row[2],Path(d))
for name,asset in [('city',city),('phone',phone)]:
 (build/(name+'.json')).write_text(json.dumps(asset,separators=(',',':')))
print(len(city),'urban models and phone verified')

