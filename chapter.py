from pathlib import Path
import json,math,wave,io,struct,base64
def chapter(s):
 rows=Path('serial.txt').read_text().splitlines()
 chapters=[]
 for line in rows:
  if '|' not in line:chapters.append(dict(name=line,events=[]))
  else:
   i,name,body=line.split('|');chapters[-1]['events'].append([int(i),name,body])
 assert len(chapters)==6 and all(len(c['events'])==10 for c in chapters)
 buf=io.BytesIO()
 with wave.open(buf,'wb') as wav:
  wav.setparams((1,2,16000,0,'NONE',''))
  wav.writeframes(b''.join(struct.pack('<h',int(11500*math.sin(.42*i+.000052*i*i)*math.exp(-i/540))) for i in range(2400)))
 data=Path('lab/tour.js').read_text()+Path('tyres.js').read_text()+' D(-11,.50,13,.36,1,.32)\n D(-11,1.42,13.045,.71,.96,.51)\n'+Path('atlas.js').read_text()+Path('district.js').read_text().replace('LAST_CALL',Path('lab/last.js').read_text().replace('CALL_TREE',Path('lab/last.json').read_text()).replace('CALL_MODEL',Path('lab/phone.json').read_text())).replace('SERIAL_DATA',json.dumps(chapters,ensure_ascii=False)).replace('SIGNAL_DATA',base64.b64encode(buf.getvalue()).decode())
 def sub(a,b):
  nonlocal s
  assert s.count(a)==1,a
  s=s.replace(a,b)
 sub('<script>var VFX=', '<script>const sfWalls=[];\n'+Path('howler.min.js').read_text()+'\n;'+Path('yuka.min.js').read_text()+'\n;var VFX=')
 sub('function D(y,R,J,L,v,V){return e.createCollider','function D(y,R,J,L,v,V){sfWalls.push([y,R,J,L,v,V]);return e.createCollider')
 sub('function R2(y){location.hash',data+'function R2(y){location.hash')
 sub('challenge.tick();sprint.tick();','challenge.tick();sprint.tick();district.tick();')
 sub('J.translate(V.x,V.z),J.rotate(-zg)','district.paint(J,R,v),J.translate(V.x,V.z),J.rotate(-zg)')
 sub('N2(PI("map"),!1)}let F2','district.hud(),N2(PI("map"),!1)}let F2')
 sub('if(y==="local")return quartierUI','if(["call","serial","gps","streetlife","notes"].includes(y))return district.menu(y,J,L);if(y==="local")return quartierUI')
 sub('L("Fil du quartier · courses"', 'L("Le négatif • Enquête",()=>JB("serial")),L("Dernier appel • آخر مكالمة",()=>JB("call")),L("GPS • Destinations",()=>JB("gps")),L("Comptoir • Affaires",()=>JB("streetlife")),L("Fil du quartier · courses"')
 sub('if(y==="e"&&proche())','if(y==="e"&&district.available())return JB("serial");if(y==="e"&&proche())')
 sub('tick:M2,challenge,sprint','tick:M2,challenge,sprint,district')
 sub('let speed=ped.wait>0?0:', 'ped.panic=Math.max(0,(ped.panic||0)-A);let speed=ped.panic?3.85:ped.wait>0?0:')
 sub('1.07,.88]];','''1.07,.88],
 ["Sakiet Cargo","Fourgon",2070,3650,33,1.07,1.09,1.42],
 ["Thyna Service","Assistance",2240,4080,37,1.07,1.09,1.46],
 ["Mahres V6","Propulsion",1350,4800,54,1.03,1,.94],
 ["Jebli RX","Intégrale",1440,4250,47,1.03,1.04,1.07]];''')
 sub('if(id===20)detail(part);',Path('fleetplus.js').read_text()+'if(id===20)detail(part);')
 sub('get fastback(){return type', 'get model(){return type+"-"+idx},get axle(){return type===0&&idx===23?1:type===0&&idx===24?2:0},get fastback(){return type')
 sub('ZI.setWheelEngineForce(j,j<2?-V:0)','ZI.setWheelEngineForce(j,fleet.axle===2?-V*.5:fleet.axle===1?(j>=2?-V:0):j<2?-V:0)')
 sub('top.setHalfExtents(sI(bike?.25:.758*Wd,.31*ht,bike?.42:1.14*len));top.setTranslationWrtParent(sI(0,.58*ht,.11));', '''const van=k===0&&(id===21||id===22);
 top.setHalfExtents(van?sI(.953,.58,1.33):sI(bike?.25:.758*Wd,.31*ht,bike?.42:1.14*len));top.setTranslationWrtParent(van?sI(0,.88,.83):sI(0,.58*ht,.11));''')
 sub('N2(PI("full"),!0),L("Fermer"', 'N2(PI("full"),!0),district.choose(PI("full")),L("Fermer"')
 sub('if(Fe(),IA.colis)return ag(', 'if(Fe(),district.locked)return ag("Trajet rapide suspendu");if(IA.colis)return ag(')
 sub('if(flight)back();if(k!==3)endDuel();', 'if(k!==3&&district.locked)return ag("Garage suspendu pendant la recherche ou le chrono");if(flight)back();if(k!==3)endDuel();')
 sub('if(challenge.running||challenge.loading', 'if(district.locked)return ag("Sprint indisponible pendant la recherche ou le chrono");if(challenge.running||challenge.loading')
 sub("if(sprint.active)return ag(", "if(district.locked)return ag('Termine la recherche ou le chrono');if(sprint.active)return ag(")
 sub('fx.spring();challenge.tick();','tyres.apply();fx.spring();challenge.tick();')
 sub('IA.wear=NB(100,IA.wear+tA*1.7)','IA.wear=NB(100,IA.wear+tA*1.7),tyres.hit(tA)')
 sub('IA.wear=0,IA.fuel=100','IA.wear=0,tyres.repair(),IA.fuel=100')
 sub('j>1?.48:fx.grip(j)','j>1?.48:j===tyres.flat()?.53:fx.grip(j)')
 sub('L("Carnet de Yassine"', 'L("Dépannage • Retour et pneus • 6 DT",tyres.help),L("Carnet de Yassine"')
 sub('district.hud(),N2','district.hud(),uA&&tyres.flat()>=0&&(PI("drive").innerHTML+="<br>⚠ Pneu crevé • P"),N2')
 sub('tick:M2,challenge,sprint,district','tick:M2,challenge,sprint,district,tyres')
 return s
