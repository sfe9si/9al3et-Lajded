import json,subprocess,concurrent.futures
d=json.load(open('rock.json'))['gltf']['1k']['gltf']
def fetch(n):
 url=n['url']
 if 'arm_' in url:return
 subprocess.run(['curl','-fsSL','--retry','2',url,'-o',url.split('/')[-1]])
with concurrent.futures.ThreadPoolExecutor(4) as pool:list(pool.map(fetch,[d,*d['include'].values()]))
