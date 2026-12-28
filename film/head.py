"""Extract the CC0 MakeHuman hm08 head from base.obj. No network at runtime."""
from pathlib import Path
import sys,json,hashlib
raw=Path(sys.argv[1]).read_bytes()
assert hashlib.sha1(b'blob %d\0'%len(raw)+raw).hexdigest()=='d26635e9326e3cca30778fd7b9c00062b03cce09'
points=[];faces=[];group=''
for line in raw.decode().splitlines():
 if line.startswith('v '):points.append([float(n) for n in line.split()[1:4]])
 if line.startswith('g '):group=line[2:]
 if line.startswith('f ') and group=='body':
  f=[int(t.split('/')[0])-1 for t in line.split()[1:]]
  if min(points[i][1] for i in f)>=6.01:faces.append(f)
# Merge tiny anatomical details for street-scale display. Keep finer lips and eyelids.
buckets={};ix={};out=[];tri=[]
for i in sorted({v for f in faces for v in f}):
 x,y,z=points[i]
 step=.002 if 7.10<y<7.46 and z>1.19 and abs(x)<.53 else .039 if z>1.29 and abs(x)<.51 else .083
 key=(step,round(x/step),round(y/step),round(z/step))
 ix[i]=list_index=buckets.setdefault(key,len(buckets))
 if list_index==len(out):out.append([])
 out[list_index].append((x,y,z))
pos=[]
for cell in out:
 x,y,z=[sum(c)/len(c) for c in zip(*cell)]
 # Neck centre shifts back below the chin.
 pos.extend([round(1050*x),round(15350+1000*(y-6.1)),round(1050*(z-.58)+max(0,6.9-y)*285*max(0,1-z))])
for f in faces:
 for j in range(1,len(f)-1):
  abc=[ix[f[0]],ix[f[j]],ix[f[j+1]]]
  if len(set(abc))==3:tri.extend(abc)
print(len(out),len(tri)//3)
Path('film/head.json').write_text(json.dumps([pos,tri],separators=(',',':')))
