"""Build reusable surface templates for the existing Humanoit shape channels."""
import json,math,subprocess,tempfile
from pathlib import Path
types=[(12,3),(16,15),(14,3),(18,9),(8,4),(8,5),(16,4),(12,5),(12,8),(12,6),(10,10),(6,5),(16,9),(5,5),(12,4)]
templates={}
for n,layers in types:
 ring=[(math.cos(i*math.tau/n),math.sin(i*math.tau/n)) for i in range(n)]
 stem=Path('build')/f'body-{n}-{layers}'
 src=stem.with_suffix('.sculta')
 obj=stem.with_suffix('.obj')
 src.write_text('surface = loft('+str([(i,ring) for i in range(layers)])+')\n')
 subprocess.run(['sculta','eval','--strict','--out',obj,src],check=True,capture_output=True)
 points=[];ix=[]
 for line in obj.read_text().splitlines():
  if line.startswith('v '):
   x,y,z=map(float,line.split()[1:])
   points.append([y,int(z),x])
  if line.startswith('f '):
   face=[int(t.split('/')[0])-1 for t in line.split()[1:]]
   for j in range(1,len(face)-1):ix.extend([face[0],face[j],face[j+1]])
 assert len(points)==n*layers and len(ix)==6*(n*layers-2)
 templates[f'{n}-{layers}']=[points,ix]
Path('build/body.json').write_text(json.dumps(templates,separators=(',',':')))

