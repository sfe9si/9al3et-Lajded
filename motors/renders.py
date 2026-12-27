"""Render the actual vehicle models for garage cards and a contact sheet."""
import concurrent.futures,subprocess
from pathlib import Path
from shape import lists
out=Path('build')
def view(i):
 name=out/f'0-{i}'
 png=name.with_suffix('.png')
 command=['jolteon','render',name.with_suffix('.glb'),'--mode','fast','--env','studio_3point','--az','129','--el','14','--res','864x490','--out',png]
 r=subprocess.run(command,capture_output=True)
 if not png.exists():raise RuntimeError(r.stderr)
 subprocess.run(['magick',png,'-gravity','center','-crop','498x288+0+0','+repage','-resize','288x166','-quality','88',name.with_suffix('.jpg')],check=True)
with concurrent.futures.ThreadPoolExecutor(3) as pool:list(pool.map(view,range(25)))

