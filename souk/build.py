"""Architectural parts in metres, Y up, +Z toward the street. Run inside souk."""
from math import cos,sin,pi
from pathlib import Path
import json,sys,zipfile,concurrent.futures
sys.path.insert(0,str(Path('../motors').resolve()))
import shape,bake
shape.palette.update(stone='cf9e6e',sand='e7bd8c',chalk='ffe1ae',dark='454138',jade='16605e',teal='358781',bronze='ac7440',olive='536b3b',leaf='849652',rose='cc3963',clay='a54d32',lemon='edbe4d',wood='895639',water='285074')
parts={}
def model(name):
 global b,c,k
 k=parts[name]=shape.Kit(0)
 b,c=k.box,k.cyl
def rod(m,p,q,r=.018):
 k.emit(m,f'tube([{p},{q}],r={r},segs=6)')
def ring(m,x,y,z,outer,inner,depth):
 k.emit(m,f'pipe({outer},{inner},{depth},at=({x},{y},{z}),segs=16)')
def frame(w,h,d,m,z=0,t=.06):
 for s in [-1,1]:
  b(m,s*(w-t)/2,0,z,t,h,d)
  b(m,0,s*(h-t)/2,z,w-2*t,t,d)
def panel(m,w,h,d):
 k.emit(m,f'box({w},{h},{d}) | bevel(vertical,{min(w,h)*.045},segs=3)')

# Cut stone, voussoirs and cap mouldings.
model('voussoirs')
for i in range(25):
 a=pi*(i+.5)/25
 r=2.99
 x,y=r*cos(a),r*sin(a)
 b(['sand','stone','sand','chalk'][i%4],x,y,0,.36,.32,.17,(0,0,a*180/pi))
 b('chalk',3.23*cos(a),3.23*sin(a),-.02,.115,.406,.19,(0,0,a*180/pi))
 if i%2==0:c('bronze',x,y,.096,.042,.033,n=8)
model('keyStone')
for y,w,h in [(0,.76,.14),(.16,.58,.18),(.34,.46,.19),(.52,.35,.16)]:
 b('chalk' if y==0 else 'sand',0,y,0,w,h,.21)
ring('bronze',0,.23,.113,.109,.07,.052)
model('pilaster')
for y,w,h in [(0,1.73,.13),(.15,1.59,.15),(.37,1.48,.32),(.59,1.65,.11),(.72,1.79,.14)]:b('sand' if h>.12 else 'chalk',0,y,0,w,h,.24)
for j in range(-4,5):b('stone',j*.158,.39,.127,.093,.093,.035,(0,0,45))
model('wallCap')
for y,w,d in [(0,.805,2.28),(.116,.745,2.24),(.201,.68,2.18)]:b('sand',0,y,0,w,.118,d)
model('bracket')
b('dark',0,0,0,.16,.65,.093)
rod('bronze',(0,-.24,.03),(0,.21,.38),.037)
b('dark',0,.25,.21,.103,.084,.48)
ring('bronze',0,.07,.072,.067,.044,.05)

# Repeated residential parts, restricted to nearby blocks.
for color in ['jade','blue','clay']:
 model('shutter'+color)
 frame(.432,1.76,.07,color,0,.045)
 for i in range(12):b(color,0,(i-5.5)*.137,.006,.345,.138,.026,(-24,0,0))
 for s in [-1,1]:b('dark',0,s*.57,.044,.38,.038,.017)
model('sash')
frame(1.48,1.86,.098,'chalk',0,.064)
b('chalk',0,0,.022,.045,1.77,.048)
b('chalk',0,.43,.022,1.38,.036,.048)
model('canopy')
for j in range(8):b('stone',-.756+j*.216,0,.04,.19,.138,.23)
b('chalk',0,.102,.05,1.88,.081,.28)
model('entry')
for s in [-1,1]:
 b('sand',s*.68,0,0,.106,2.5,.196)
 for j in range(3):b('chalk',s*.68,1.07-j*1.07,.042,.167,.103,.209)
b('chalk',0,1.261,.01,1.6,.135,.238)
for j in range(-4,5):b('jade',j*.153,1.355,.078,.116,.066,.051)
model('knocker')
ring('bronze',0,0,.027,.098,.068,.04)
c('warm',0,.087,.03,.036,.064,n=10)
model('shopFrame')
frame(3.47,2.34,.086,'jade',0,.065)
for x in [-.91,0,.91]:b('jade',x,0,.014,.034,2.23,.055)
b('bronze',0,.73,.017,3.4,.04,.056)
model('roller')
for j in range(15):b('rim',0,(j-7)*.148,.012,3.46,.027,.042)
b('dark',0,-1.105,.029,3.47,.066,.068)
model('balcony')
for x in [-.91,.91]:
 b('chalk',x,0,0,.16,.34,.65)
 b('sand',x,-.167,-.14,.139,.144,.38)
model('downpipe')
c('rim',0,0,0,.058,3.3,'y',n=8)
for s in [-1,1]:c('dark',0,1.21*s,0,.073,.074,'y',n=8)
model('planter')
b('clay',0,.127,0,.8,.254,.318)
b('stone',0,.237,0,.845,.055,.349)
for j in range(7):
 x=(j-3)*.105
 b('leaf' if j%2 else 'olive',x,.348,.032,.121,.25,.143,(0,0,27-j*9))
 c('rose',x,.415+.045*sin(j),.129,.06,.076,n=7)
model('line')
b('dark',0,0,0,2.41,.018,.02)
for j,m in enumerate(['white','jade','lemon','blue']):
 x=(j-1.5)*.54
 b(m,x,-.286,0,.47,.593,.03,(-5,0,0))
 for s in [-1,1]:b('wood',x+s*.169,.015,.015,.031,.086,.032)
model('waterTank')
c('white',0,.69,0,.576,1.27,'y',n=16)
for y in [.165,.31,.99,1.19]:c('sand',0,y,0,.60,.047,'y',n=16)
c('jade',0,1.36,0,.21,.1,'y')
b('dark',0,.065,0,1.22,.13,1.22)
model('dish')
c('ink',0,.57,0,.046,1.14,'y')
b('dark',0,.046,0,.68,.092,.68)
for i in range(4):c('white',0,1.04,.035*i,.225+i*.118,.046,n=20)
rod('rim',(0,.61,.122),(0,.98,.53),.029)
c('dark',0,1,.53,.052,.115)
model('collector')
for s in (-1,1):b('dark',s*.69,.525,-.572,.061,1.05,.061)
b('rim',0,.64,0,1.91,.13,1.68,(28,0,0))
b('water',0,.709,.032,1.79,.023,1.56,(28,0,0))
for j in range(-3,4):b('rim',j*.237,.727,.04,.016,.016,1.56,(28,0,0))
c('white',0,1.29,-.62,.23,1.94,'x',n=16)
model('aerial')
c('dark',0,1.14,0,.03,2.28,'y',n=6)
b('rim',0,2.17,0,1.94,.044,.045)
for j in range(7):b('rim',j*.28-.84,2.21,0,.027,.027,.45+.082*j)
model('parapet')
for z in [-.48,.48]:b('chalk',0,.16,z,1,.32,.04)
for x in [-.48,.48]:b('chalk',x,.16,0,.04,.32,.92)

# Working storefronts and cafes
model('stool')
for x in [-.164,.164]:
 for z in [-.155,.155]:b('wood',x,.215,z,.038,.429,.038)
 b('wood',x,.715,-.18,.039,.555,.039)
for j in range(4):b('wood',0,.516+j*.126,-.18,.34,.077,.042)
for j in range(4):b('jade',0,.45,-.15+j*.1,.414,.05,.088)
model('table')
c('ink',0,.048,0,.29,.065,'y')
c('ink',0,.424,0,.052,.754,'y')
c('bronze',0,.791,0,.427,.076,'y')
c('chalk',0,.836,0,.414,.022,'y')
model('coffee')
c('white',0,.013,0,.112,.019,'y')
c('white',0,.067,0,.067,.097,'y')
c('seat',0,.117,0,.057,.006,'y')
ring('white',.077,.067,0,.034,.025,.017)
model('cards')
for j in range(4):
 x=(j%2)*.108;z=(j//2)*.144
 b('white',x,.004,z,.091,.009,.13,(0,7*j,0))
 for s in [-1,1]:b('red' if j%2 else 'ink',x+s*.02,.011,z+s*.033,.014,.006,.022)
model('machine')
b('rim',0,.08,0,.81,.15,.442)
b('jade',0,.342,-.166,.819,.599,.172)
b('jade',0,.601,0,.849,.185,.476)
for s in [-1,1]:
 c('dark',.18*s,.46,.124,.071,.102,'y')
 c('white',.18*s,.61,.25,.044,.036)
 c('white',.18*s,.236,.114,.081,.199,'y')
 b('ink',.18*s,.16,.132,.194,.024,.148)
model('bottle')
for h,r,y in [(.206,.061,.104),(.038,.049,.225),(.079,.032,.28)]:
 c('jade',0,y,0,r,h,'y',n=10)
c('chalk',0,.13,0,.063,.099,'y',n=10)
c('red',0,.334,0,.037,.028,'y',n=10)
model('bread')
for j in range(4):
 c('bronze',-.237+.158*j,.089,0,.084,.455,n=12)
 for t in [-1,0,1]:b('lemon',-.237+.158*j,.172,t*.111,.102,.015,.035,(0,18,0))
model('scales')
b('teal',0,.059,0,.352,.118,.271)
c('rim',0,.245,0,.161,.126)
c('white',0,.245,.073,.137,.023)
b('red',.024,.282,.089,.013,.107,.008,(0,0,-29))
c('rim',0,.418,0,.218,.045,'y')
model('dolly')
for s in [-1,1]:
 c('ink',s*.33,.107,0,.103,.061,'x')
 b('red',s*.298,.57,-.043,.046,1.08,.058)
b('rim',0,1.09,-.043,.641,.058,.048)
b('rim',0,.065,.24,.667,.062,.537)
for j in range(3):b('wood',0,.235+j*.28,.21,.58,.262,.424)
model('hanger')
rod('rim',(-.359,0,0),(0,.164,0))
rod('rim',(.359,0,0),(0,.164,0))
ring('dark',0,.213,0,.062,.047,.024)
b('wood',0,0,0,.719,.028,.026)
model('folded')
for i,m in enumerate(['blue','chalk','jade','white']):
 b(m,0,.039+.074*i,0,.477,.069,.35,(0,4*i,0))
 b('sand',.125,.041+.074*i,.179,.042,.032,.012)
model('helmet')
for j in range(5):c('red',0,.04+j*.069,0,.196-.005*j*j,.079,'y',n=16)
b('glass',0,.154,.157,.291,.122,.076)
b('ink',0,.028,.139,.301,.052,.134)
model('tools')
b('dark',0,0,0,1.7,1.11,.06)
for j in range(9):
 x=(j-4)*.162
 ring('rim',x,.328,.059,.062,.043,.027)
 b('rim',x,.079-j*.015,.059,.039,.419+j*.031,.033)
 b('red',x,-.147-j*.028,.062,.064,.217,.047)
model('jack')
for s in (-1,1):
 b('red',s*.122,.119,0,.081,.117,.67)
 for z in (-.24,.24):c('ink',s*.177,.059,z,.058,.042,'x')
b('rim',0,.224,.048,.104,.072,.497,(-17,0,0))
c('ink',0,.312,.237,.074,.063,'y')
model('cabinet')
b('red',0,.503,0,1.13,.907,.552)
for j in range(5):
 b('clay',0,.179+.167*j,.286,1.061,.147,.036)
 b('rim',0,.226+.167*j,.322,.819,.027,.037)
b('ink',0,.984,0,1.19,.084,.611)
model('lampPost')
for y,r,h in [(.18,.109,.36),(.489,.082,.281),(3.24,.052,5.7)]:
 c('dark',0,y,0,r,h,'y',n=10)
rod('dark',(0,5.36,0),(0,6,1.35),.048)
b('ink',0,6,1,.113,.114,2.09)
b('dark',0,6,2,.54,.18,.874)
b('lamp',0,5.905,2,.507,.08,.82)
for h in [1.41,1.55]:c('white',0,h,0,.057,.093,'y',n=10)
model('ventRoof')
b('rim',0,.336,0,2.12,.672,1.123)
for s in [-1,1]:
 c('ink',s*.52,.694,0,.442,.043,'y')
 for j in range(-3,4):b('rim',s*.52+.111*j,.724,0,.029,.021,.796)
model('hangarDoor')
frame(18,9,.253,'dark',0,.33)
for j in range(12):
 b('rim',0,-3.94+j*.715,-.047,17.4,.679,.13)
for j in range(-4,5):b('glass',j*1.8,.364,.065,1.61,.462,.08)
model('safety')
for j in range(6):b('lemon' if j%2 else 'ink',0,.143+j*.272,0,.29,.276,.27)
model('runway')
b('dark',0,.045,0,.246,.09,.246)
c('lemon',0,.203,0,.054,.292,'y')
c('blue',0,.392,0,.097,.13,'y')
model('bollard')
for y,r,h,m in [(.06,.113,.108,'dark'),(.432,.078,.709,'dark'),(.648,.08,.054,'white'),(.79,.096,.087,'bronze')]:
 c(m,0,y,0,r,h,'y',n=10)
model('trunk')
for s in [-1,1]:
 b('wood',s*.448,0,0,.068,.878,.892)
 b('bronze',s*.311,0,0,.069,.905,.915)
for j in range(6):b('wood',0,-.365+j*.146,0,.894,.139,.88)
for z in [-.452,.452]:b('seat',0,0,z,.814,.078,.027,(0,0,36))

def make(name):
 _,groups=bake.convert(name,parts[name])
 xyz=[];faces={}
 for key,(v,ix) in groups.items():
  faces.setdefault(str(int(shape.palette[key],16)),[]).extend(len(xyz)//3+n for n in ix)
  xyz.extend(v)
 assert max(map(abs,xyz))<100000
 return name,[xyz,faces]
with concurrent.futures.ThreadPoolExecutor(4) as pool:
 data=dict(pool.map(make,parts))
Path('district.json').write_text(json.dumps(data,separators=(',',':')))
with zipfile.ZipFile('Sfax-Decors.zip','w',zipfile.ZIP_DEFLATED) as archive:
 for name in parts:
  for extension in ('glb','sculta'):
   file=Path('build')/(name+'.'+extension)
   archive.write(file,file.name)
print(len(data),sum(len(ix)//3 for xyz,groups in data.values() for ix in groups.values()),'triangles')
