"""Run from lab with the blender-mcp and mcp packages installed."""
import asyncio,json,os,sys,tempfile,subprocess
from pathlib import Path
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client
job='city.py' if '--city' in sys.argv else 'phone.py'
async def main(port):
 env=dict(os.environ,BLENDER_MCP_DISABLE_TELEMETRY='1',BLENDER_HOST='127.0.0.1',BLENDER_PORT=port)
 server=StdioServerParameters(command=sys.executable,args=['-m','blender_mcp.server'],env=env)
 async with stdio_client(server) as (r,w), ClientSession(r,w) as m:
  await m.initialize()
  async def tool(name,**args):
   response=await m.call_tool(name,{'user_prompt':'Build Bab Diwan assets',**args})
   text=response.content[0].text
   print(name,text,flush=True)
   if response.isError or text.startswith('Error'): raise RuntimeError(text)
   return text
  await tool('get_scene_info')
  for code in Path(job).read_text().split('# MCP detail pass'):
   await tool('execute_blender_code',code=code)
   result=json.loads(await tool('get_scene_info'))
  assert result['objects']>=1 and result['stage']==len(Path(job).read_text().split('# MCP detail pass')) and result['faces']>0
with tempfile.TemporaryDirectory() as tmp:
 port=Path(tmp)/'port'
 proc=subprocess.Popen(['blender','-b','--factory-startup','-t','2','--python-exit-code','1','-P','mcp_headless.py','--',job,str(port)])
 try:
  import time
  for _ in range(300):
   if port.exists() and port.read_text():break
   if proc.poll()!=None:raise RuntimeError('Blender exited')
   time.sleep(.1)
  asyncio.run(main(port.read_text()))
  if proc.wait(timeout=15):raise RuntimeError('Export failed')
 finally:
  if proc.poll() is None:proc.terminate();proc.wait()
