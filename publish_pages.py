"""Build GitHub Pages from the standalone game produced by base.py."""
from pathlib import Path
from compress import START,END
from base64 import b64decode
from hashlib import sha256
import json
out=Path("docs")
out.mkdir(exist_ok=True)
html=Path("9al3et-Lajded-Cinema.html").read_text()
packed=html.split(START,1)[1].split(END,1)[0]
payload=b64decode(packed,validate=True)
names=[]
size=720000
for i in range(0,len(payload),size):
    part=payload[i:i+size]
    name='medina-'+sha256(part).hexdigest()[:16]+'.bin'
    (out/name).write_bytes(part)
    names.append(name)
assert b''.join((out/n).read_bytes() for n in names)==payload
prefix=html[:html.index(" const encoded="+START)]
suffix=html[html.index(" const script=document.createElement('script');",html.index(START)):]
loader=""" const chunks=await Promise.all(%s.map(async file=>{
   const response=await fetch(file);
   if (!response.ok) throw Error(file+' HTTP '+response.status);
   return response.arrayBuffer();
 }));
 const source=await new Response(new Blob(chunks).stream().pipeThrough(new DecompressionStream('gzip'))).text();
""" % json.dumps(names)
for name in ['index.html','9al3et-Lajded-Cinema.html']:
    (out/name).write_text(prefix+loader+suffix)
(out/'.nojekyll').write_text('\n')
