"""Local Blender background adapter. Only accepts the fixed passes from the chosen project file."""
import bpy, socket, json, sys
from pathlib import Path
job=sys.argv[-2]
if job not in ('phone.py','city.py'):raise ValueError(job)
parts=Path(job).read_text().split('# MCP detail pass')
scope={}
stage=0
def scene():
 return dict(stage=stage,objects=len(bpy.context.scene.objects),faces=sum(len(o.data.polygons) for o in bpy.context.scene.objects if o.type=='MESH'))
def command(msg):
 global stage
 if msg['type']=='get_polyhaven_status':return {'enabled':False}
 if msg['type']=='get_scene_info':return scene()
 if msg['type']=='execute_code' and stage<len(parts) and msg['params']['code']==parts[stage]:
  # Only run the local file contents, never supplied socket code.
  exec(compile(parts[stage],job,'exec'),scope)
  stage+=1
  return {'result':str(scene())}
 raise ValueError('Unsupported operation')
with socket.socket() as server:
 server.bind(('127.0.0.1',0));server.listen(1);server.settimeout(40)
 Path(sys.argv[-1]).write_text(str(server.getsockname()[1]))
 conn,_=server.accept()
 with conn:
  conn.settimeout(45)
  while True:
   data=conn.recv(65536)
   if not data:break
   while True:
    try:msg=json.loads(data);break
    except (UnicodeError,json.JSONDecodeError):
     chunk=conn.recv(65536)
     if not chunk or len(data)>65536:raise
     data+=chunk
   try:reply={'status':'success','result':command(msg)}
   except Exception as exc:reply={'status':'error','message':str(exc)}
   conn.sendall(json.dumps(reply).encode())
