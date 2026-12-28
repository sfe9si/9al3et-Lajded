from compress import pack,unpack
from pathlib import Path
import json,base64
scan=json.loads(Path('scan.json').read_text())
scan[:4]=json.loads(Path('stone.json').read_text())
wet=Path('wet.b64').read_text().strip()
assert len(base64.b64decode(wet,validate=True))==192*192
s=next(Path('.').glob('*GI.html')).read_text()
def sub(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b)
def cut(a,b,s2):
 global s
 k=s.index(a);s=s[:k]+s2+s[s.index(b,k):]
vendor=Path('vendor.out').read_text().replace('</script','<\\/script')
sub('<script>', '<script>') if s.count('<script>')==1 else None
vendor+=';\n'+Path('motion.js').read_text()
sub('let AA=Math.min(1,x*.53);Q.position.y=-AA*.026','let gait=sfMotion.gait(x),AA=gait.weight;Q.position.y=-AA*gait.bob')
vendor+=';\n'+Path('stride.js').read_text().replace('GAIT_DATA',Path('gait.json').read_text())
sub('let O=0;return{root:t,shirt:G','let O=0;const joints=new Float32Array(4);return{root:t,shirt:G')
sub('let yA=E(O)*nA*AA;iA.rotation.z=nA*.049,iA.rotation.x=.59*yA+.12*AA,cA.rotation.x=-Math.max(.08,o(O)*nA)*AA*.85,Z.rotation.x=-.58*yA-.083,DA.rotation.x=.27+x*.12','sfStride(O,x,nA,joints);iA.rotation.z=nA*.049,iA.rotation.x=joints[0],cA.rotation.x=joints[1],Z.rotation.x=joints[2],DA.rotation.x=joints[3]')
sub('O+=W*x*3.55','O=sfMotion.cycle(O,W,x)')
k=s.index('<script>');s=s[:k]+'<script>'+vendor+'</script>'+s[k:]
sub('Tg=new Ar({antialias:!0})','liteMode=location.hash==="#lite",Tg=liteMode?new Ar({antialias:!0}):new VFX.WebGLRenderer({antialias:true,powerPreference:"high-performance"})')
sub('wg.init(),Tg.init()', 'wg.init(),Tg.init?.()')
sub('length:12},(y,R)=>({model:aC','length:24},(y,R)=>({model:aC')
sub('let w2=[];for(let y=0;y<3;y++){let R=c(gI),J=[16761642,16249832,5531510][y]','let w2=[];for(let y=0;y<9;y++){let R=c(gI),J=[16761642,16249832,5531510,0x732a32,0x35454e,0xc2bec1,0xb6150d,0x69736f,0xf6be12][y]')
cut('for(let j of w2){let sA=[[-16','e.step();let tA=Ag(Hg','streets.drive();')
cut('for(let j of og){let sA=j.model.root;', '(t0(Ag(mC().x)','streets.walk();')
sub('IA.rain?IA.gear.tyres?1.75:1.15:2.25*fleet.grip','fx.grip(j)')
sub('function M2(){if(fleet.tick())return;', 'function M2(){if(fleet.tick())return;fx.spring();challenge.tick();sprint.tick();')
sub('["Nour E","Électrique",1620,4800,47,1.01,1.02,.95]', '["Nour E","Électrique",1620,4800,47,1.01,1.02,.95],["Thyna S21","Fastback",1450,4400,53,1.04,1.07,.88]')
sub('if(id===14){part(white','if(id===20)detail(part);if(id===14){part(white')
sub('function R2(y){location.hash',Path('street.js').read_text().replace('NAV_SOURCE',Path('nav.js').read_text().replace('NAV_DATA',Path('sidewalks.json').read_text()))+Path('cinema.js').read_text()+Path('fx.js').read_text().replace('PASSES_SOURCE',Path('passes.js').read_text()).replace('SCAN_DATA',json.dumps(scan,separators=(',',':'))).replace('WET_MASK',wet).replace('LOD_DATA',Path('lod.json').read_text()).replace('SCRATCH_SHADER',Path('scratches.glsl').read_text()).replace('POST_FRAGMENT',Path('post.glsl').read_text())+Path('crates.js').read_text()+Path('challenge.js').read_text().replace('RUNTIME_DATA',Path('runtimes.json').read_text())+Path('sprint.js').read_text()+'function R2(y){location.hash')
sub('fleet.render(),Tg.render(gI,Ne)','fleet.render(),fx.render(R),challenge.draw(R)')
sub('window.test={fleet,tick','window.test={fx,streets,og,fleet,tick')
sub('side:Dg,roughness:.79','side:Dg,name:"palm-leaves",roughness:.79')
sub('L("Carte",()=>JB("map"))','L("Carte",()=>JB("map")),L("Effets • "+(fx.active?"Cinéma":"Simple"),()=>fx.toggle()),L("Essayer la Thyna S21",()=>fx.select())')
sub('if(y==="j")return quarters','if(y==="k")return fx.toggle();if(y==="j")return quarters')
sub('return{key,tick,render,panel,get guards','return{key,tick,render,panel,get fastback(){return type===0&&idx===20},selectCar:()=>{if(flight)back();endDuel();uA=false;CI.setEnabled(true);Xo();land(0,20);weapon(-1);JC=0;zg=-.8;FB=.16},get guards')
sub('sA.onclick=()=>{Fe(),j()}','sA.onclick=()=>{Fe(),j()}')
sub('function land(k,id){','function land(k,id){')
sub('Tg.setPixelRatio(NB(devicePixelRatio,[.72,1,1.6][KB]))','Tg.setPixelRatio(NB(devicePixelRatio,[.82,1,1.6][KB]))')
sub('if(fleet.duel&&lo===30)','if(fleet.duel&&lo<35)')
sub('fleet.duel&&lo===30?4.8','fleet.duel&&lo<35?4.8')
sub('if(ride){ride.visible','if(ride){ride.visible') if 'if(ride){ride.visible' in s else None
sub('l0.position.copy(J);','l0.material.size=.022;l0.position.copy(J);')

sub('hand.visible=active;aim.hidden','hand.visible=active;aim.hidden')
sub('function HA(y){','function HA(y){')
sub('function sg(y,R,J,L,v,V,tA,BA)',Path('detail.js').read_text()+'function sg(y,R,J,L,v,V,tA,BA)')
sub('function detail(part){','function detail(part){')
sub('function HA(y){','function HA(y){')
sub('function Q0(){Tg.setPixelRatio','function Q0(){Tg.setPixelRatio')
sub('if(fleet.armed&&!uA','if(fleet.armed&&!uA')
sub('const bounce=(()=>{','for(let windowMat of panes)windowMat.name="litWindow";for(let signMat of signs)signMat.name="litSign";const bounce=(()=>{')
sub('L("Essayer la Thyna S21",()=>fx.select())','L("Essayer la Thyna S21",()=>fx.select()),L("Crépuscule • pluie",()=>{IA.rain=true;IA.time=18.32}),L("Midi • soleil",()=>{IA.rain=false;IA.time=12;_i.intensity=0}),L("Nuit • phares",()=>{IA.rain=false;IA.time=22;_i.intensity=125})')
sub('if(duel&&["p","escape","i"]','if(duel&&["p","escape","i"]')
sub('window.test={fx,streets,og,fleet,tick:M2','window.test={fx,streets,og,fleet,tick:M2,challenge,sprint')
sub('L("Essayer la Thyna S21",()=>fx.select())','L("Essayer la Thyna S21",()=>fx.select()),L(sprint.label,()=>sprint.start()),L(challenge.running?"Quitter le défi":"Défi • 10 caisses",()=>challenge.start())')
sub('V=uA?fleet.bike?5.6:7.8:5.3;if(JC)','lag=optics.update(R),V=uA?(fleet.bike?5.6:7.8)+1.65*lag:5.3;if(JC)')
sub('L("Carte",()=>JB("map"))','L("Carte",()=>JB("map")),L(IA.staticLens?"Caméra • Fixe":"Caméra • Vitesse",()=>{IA.staticLens=!IA.staticLens;oi()}),L("Flou • "+(["Normal","Désactivé","Fort"][IA.blurMode||0]),()=>{IA.blurMode=((IA.blurMode||0)+1)%3;oi()}),L(IA.rawGrade?"Couleur • Neutre":"Couleur • Sfax",()=>{IA.rawGrade=!IA.rawGrade;oi()})')
from chapter import chapter
s=chapter(s)
from lab.world import world
s=world(s)
crowd=Path('population/crowd.js').read_text().replace('HUMANOIT_SOURCE',Path('population/humanoit.js').read_text()).replace('PERSON_SOURCE',Path('population/person.js').read_text())
sub('const streets=(()=>{',crowd+'\nconst streets=(()=>{')
sub('window.test={fx,streets','window.test={fx,streets,residents')
sub('L("Carte",()=>JB("map"))','L("Carte",()=>JB("map")),L("Passants • 12 000",()=>JB("residents"))')
sub('if(["call","serial","gps"', 'if(y==="residents")return residents.menu(J,L);if(["call","serial","gps"')
from motors.install import install
s=install(s)
from souk.install import add_district
s=add_district(s)
from film.install import integrate
s=integrate(s)
from shots.install import integrate_shots
s=integrate_shots(s)
packed=pack(s)
assert unpack(packed)==s
s=packed
Path('./9al3et-Lajded-Cinema.html').write_text(s+'\n<!-- '+(Path('THIRD_PARTY.txt').read_text()+'\n'+Path('lab/licenses.txt').read_text()+'\n'+Path('population/NOTICE.txt').read_text()+'\n'+Path('film/NOTICE.txt').read_text()).replace('--','- -')+' -->\n<!-- Boulder 01, Poly Haven, CC0. https://polyhaven.com/a/boulder_01 | Three.js MIT, CSM, FullScreenQuad -->')
