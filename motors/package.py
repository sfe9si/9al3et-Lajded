from pathlib import Path
import zipfile,subprocess,json
from shape import lists
p=Path('build')
tiles=[]
with zipfile.ZipFile('Sculta-69.zip','w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
 for c,models in enumerate(lists):
  for i,data in enumerate(models):
   key=f'{c}-{i}'
   for ext in ('glb','sculta'):
    f=p/(key+'.'+ext)
    z.write(f,'models/'+f.name)
   if c==0:
    tile=p/f'tile{i}.jpg'
    subprocess.run(['magick',p/(key+'.jpg'),'-gravity','south','-background','#121a20','-splice','0x56','-gravity','NorthWest','-font','DejaVu-Sans-Bold','-fill','#f6f3ee','-pointsize','17','-annotate','+13+173',f'{i+1:02}   {data[0]}','-font','DejaVu-Sans','-pointsize','14','-fill','#63e0c0','-annotate','+45+196',data[1],tile],check=True)
    tiles.append(tile)
 subprocess.run(['magick','montage',*tiles,'-background','#27323a','-tile','5x5','-geometry','+2+2','-quality','94','Garage-Sfax.jpg'],check=True)
 z.write('Garage-Sfax.jpg')
 z.write('list.json')
 for f in (*Path().glob('*.py'),*Path().glob('*.js'),*Path().glob('*.cjs'),*p.glob('body-*.sculta')):
  z.write(f,'sources/'+f.name)
with zipfile.ZipFile('baked.zip','w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
 for f in (*p.glob('*.json'),*p.glob('0-*.jpg')):
  z.write(f,f.name)

