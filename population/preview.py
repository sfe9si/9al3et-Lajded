"""Inspect actual GLB files using a local Three.js bundle."""
import base64,os,sys,subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1])
ids=[2465,3155,5142,6044,8753,11797]
files=[root/('lot-%02d'%((i-1)//500+1))/('Sfax-%05d.glb'%i) for i in ids]
html=Path('review.html')
script="""import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
const scene=new T.Scene(),cam=new T.PerspectiveCamera(27,2.0,.1,60)
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
r.setSize(1440,720);document.body.appendChild(r.domElement)
scene.background=new T.Color(0x172932)
const sun=new T.DirectionalLight(0xffe6c7,2.05)
sun.position.set(-3,6,4);scene.add(sun,new T.HemisphereLight(0xfdeee9,0xceae9c,1.73))
const rim=new T.DirectionalLight(0xbceaff,2);rim.position.set(1,3,-3);scene.add(rim)
cam.position.set(0,1.22,4.75);cam.lookAt(0,1.02,0)
const loader=new GLTFLoader()
Promise.all(models.map(async(data,i)=>{
 const gltf=await loader.parseAsync(Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer,'')
 const m=gltf.scene;scene.add(m);m.position.x=(i-2.5)*.742;m.rotation.y=(2.5-i)*.13
 const mixer=new T.AnimationMixer(m);mixer.clipAction(gltf.animations[0]).play();mixer.update(i*.19)
})).then(()=>{r.render(scene,cam);window.done=true})
"""
js=subprocess.check_output(['../../node_modules/.bin/esbuild','--bundle','--minify'],input=script.encode()).decode()
html.write_text('<body style="margin:0"><script>const models='+str([base64.b64encode(f.read_bytes()).decode() for f in files])+';'+js+'</script>')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':1440,'height':720})
 p.on('pageerror',lambda e:print(e))
 p.goto(html.resolve().as_uri());p.wait_for_function('window.done')
 p.screenshot(path='characters.jpg',quality=95)
 b.close()
html.unlink()
