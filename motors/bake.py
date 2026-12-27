import sys, struct, json, subprocess, pathlib, concurrent.futures, math
import shape
from pathlib import Path

out=Path('build')
out.mkdir(exist_ok=True)

def convert(key, kit=None):
 target=out/key
 src=target.with_suffix('.sculta')
 dst=target.with_suffix('.glb')
 if kit is None:
  cat,i=map(int,key.split('-'))
  kit=shape.car(i) if cat==0 else shape.other(cat,i)
 src.write_text(kit.save())
 res=subprocess.run(['sculta','eval','--scene','--strict','--out',dst,src],capture_output=True)
 if res.returncode: raise RuntimeError(key+str((res.stderr+res.stdout)[:350]))
 raw=dst.read_bytes()
 size=struct.unpack_from('<I',raw,12)[0]
 doc=json.loads(raw[20:20+size])
 data=bytearray(raw[28+size:])
 def read(idx):
  acc=doc['accessors'][idx]
  view=doc['bufferViews'][acc['bufferView']]
  assert 'byteStride' not in view
  p=view.get('byteOffset',0)+acc.get('byteOffset',0)
  return p,acc
 groups={}
 cache={}
 for node in doc['nodes']:
  assert node.pop('extras')['sculta']['watertight']
  for field in ('translation','rotation','scale'):
   if field in node:
    vals=node[field]
    vals[1],vals[2]=(vals[2] if field=='scale' else -vals[2]),vals[1]
  mesh=doc['meshes'][node['mesh']]
  mesh.pop('extras',None)
  for prim in mesh['primitives']:
   prim.pop('extras',None)
   mat=doc['materials'][prim['material']]['name']
   for attr in ['POSITION','NORMAL']:
    if attr not in prim['attributes']: continue
    idx=prim['attributes'][attr]
    if idx in cache:
     if attr=='POSITION': coords=cache[idx]
     continue
    offset,a=read(prim['attributes'][attr])
    points=[]
    for j in range(a['count']):
     p=offset+j*12
     x,z,neg_y=struct.unpack_from('<fff',data,p)
     pt=(x,-neg_y,z)
     assert all(math.isfinite(f) for f in pt)
     struct.pack_into('<fff',data,p,*pt)
     points.append(pt)
    cache[idx]=points
    if attr=='POSITION':
     a.update(min=list(map(min,zip(*points))),max=list(map(max,zip(*points))))
     coords=points
   if node['name'].startswith('wheel'):mat='wheel_'+mat
   if node['name'].startswith('rotor'):continue
   offset,index=read(prim['indices'])
   ix=struct.unpack_from('<'+str(index['count'])+{5123:'H',5125:'I',5121:'B'}[index['componentType']],data,offset)
   pos,tri=groups.setdefault(mat,([],[]))
   tri.extend(len(pos)//3+j for j in ix)
   tx,ty,tz=node.get('translation',(0,0,0))
   sx,sy,sz=node.get('scale',(1,1,1))
   a,b,c,d=node.get('rotation',(0,0,0,1))
   for x,y,z in coords:
    x,y,z=x*sx,y*sy,z*sz
    u,v,w=2*(b*z-c*y),2*(c*x-a*z),2*(a*y-b*x)
    pos.extend(round(f*10000) for f in (x+d*u+b*w-c*v+tx,y+d*v+c*u-a*w+ty,z+d*w+a*v-b*u+tz))
 # Native glTF for previews and reuse. Compact grouped geometry for the HTML.
 enc=json.dumps(doc,separators=(',',':')).encode()
 enc+=b' '*(-len(enc)%4)
 dst.write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(enc)+len(data),len(enc),b'JSON')+enc+struct.pack('<I4s',len(data),b'BIN\0')+data)
 return key,groups

if __name__=='__main__':
 keys=[f'{c}-{i}' for c,models in enumerate(shape.lists) for i in range(len(models))]
 if sys.argv[1:]:keys=sys.argv[1:]
 with concurrent.futures.ThreadPoolExecutor(5) as pool:
  result=dict(pool.map(convert,keys))
 (out/'parts.json').write_text(json.dumps(result,separators=(',',':')))
 print(len(result),'models')

