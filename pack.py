"""Pack binary browser dependencies from the pinned Git trees, without a CDN."""
from pathlib import Path
import json, gzip, base64, hashlib
sources={
 'jolt.mjs':'81bb0cd39dc465cb803cda3f158ec1a1aa9d1191',
 'effekseer.js':'9d90abff9ec9e24812aea2ce07d93c8798a10920',
 'effekseer.wasm':'c4c0e39ad688caec1401f2c408f88b3a387ea9a1',
 'ring.efk':'6dcce5e1f8686cab66ddebad2d6640d974dea3a3'}
encoded={}
for name,sha in sources.items():
 data=Path(name).read_bytes()
 assert hashlib.sha1(b'blob %d\0'%len(data)+data).hexdigest()==sha
 encoded[name]=base64.b64encode(gzip.compress(data,compresslevel=6,mtime=0)).decode()
Path('runtimes.json').write_text(json.dumps(encoded))
