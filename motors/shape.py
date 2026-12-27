"""Sculta workshop. The loft axis is longitudinal. Units in metres."""
from math import sin,cos,pi
from pathlib import Path
import json
lists=json.loads(Path(__file__).with_name('list.json').read_text())
palette=dict(ink='15191f',glass='172f41',rim='abb3b7',lamp='ebfdff',red='e62d25',warm='ffad26',white='f4f1e6',seat='442e27',blue='2968aa')
colors='348176 de5641 457ca8 d03226 f2bf24 254360 fc5a23 50715d 414853 98b1b9 417185 96382c e6dfcc eeede4 f9be18 99b9ac 2861a4 29272e e58c20 91d1ce 9e2733 296289 f2f2ee 772532 d98226'.split()
class Kit:
 def __init__(self,i):
  self.parts=[]
  self.color=colors[i%25]
 def emit(self,m,expr,name='part'):
  col=self.color if m=='paint' else palette[m]
  rgb=tuple(round((int(col[j:j+2],16)/255),4) for j in (0,2,4))
  self.parts.append(f'{name}{len(self.parts)} = {expr} | mat("{m}",color={rgb},roughness={.19 if m in ("paint","glass") else .45},metallic={.78 if m=="rim" else .24})')
 def box(self,m,x,y,z,w,h,d,rot=(0,0,0),name='part'):
  self.emit(m,f'box({w},{h},{d},at=({x},{y},{z}),rot={rot})',name)
 def cyl(self,m,x,y,z,r,d,axis='z',name='part',n=20):
  self.emit(m,f'cyl({r},{d},axis={axis},at=({x},{y},{z}),segs={n})',name)
 def loft(self,m,rows,extra=''):
  profile=[(round(z,5),[(round(x,5),round(y,5)) for x,y in pts]) for z,pts in rows]
  self.emit(m,'loft('+str(profile)+')'+extra)
 def wheel(self,x,z,i):
  s=1 if x>0 else -1
  for m,r,width,off in [('ink',.328,.215,0),('rim',.235,.222,0),('ink',.204,.227,0),('rim',.058,.25,0)]:
   self.cyl(m,x+off,-.275,z,r,width,'x','wheel',32)
  n=[5,6,8,10][i%4]
  for j in range(n):
   a=2*pi*j/n
   self.box('rim',x+s*.117,-.275+.126*cos(a),z+.126*sin(a),.021,.196,.024+(i%3)*.009,(j*360/n+9,0,0),'wheel')
 def save(self):
  return '\n'.join(self.parts)+'\n'

# Nose, belt, cabin start, roof leading/trailing stations, rear glass end,
# roof height, roof half width factor, rear deck height, nose width factor.
profiles=[
(.24,.39,-.56,-.22,.30,.65,.94,.77,.36,.85),
(.18,.37,-.66,-.31,.52,.87,1.01,.84,.36,.80),
(.21,.35,-.62,-.29,.44,.82,.89,.80,.37,.83),
(.13,.32,-.49,-.09,.18,.71,.72,.73,.34,.77),
(.09,.30,-.61,-.18,.15,.74,.61,.69,.32,.78),
(.18,.35,-.36,.00,.34,.77,.75,.72,.35,.88),
(.045,.295,-.68,-.21,.09,.69,.575,.64,.38,.71),
(.34,.49,-.47,-.33,.78,.93,1.32,.87,.51,.96),
(.26,.49,-.55,-.22,.59,.88,1.18,.82,.44,.89),
(.20,.42,-.72,-.36,.64,.92,1.13,.81,.39,.79),
(.22,.40,-.54,-.22,.71,.93,.97,.81,.40,.84),
(.32,.49,-.45,-.24,.15,.22,1.08,.84,.41,.92),
(.37,.53,-.78,-.57,.87,.96,1.64,.91,.54,.93),
(.30,.48,-.83,-.62,.89,.98,1.52,.90,.46,.90),
(.19,.40,-.56,-.19,.28,.60,.96,.76,.32,.78),
(.32,.37,-.43,-.25,.37,.55,.89,.84,.35,.94),
(.15,.37,-.58,-.28,.36,.73,.86,.79,.34,.86),
(.265,.405,-.63,-.38,.48,.70,1.0,.81,.39,.91),
(.34,.45,-.69,-.52,-.08,-.01,1.18,.86,.37,.95),
(.12,.36,-.68,-.24,.23,.82,.88,.75,.29,.74),
(.14,.34,-.52,-.11,.245,.83,.715,.74,.325,.80),
(.235,.48,-.68,-.41,.80,.95,1.34,.89,.43,.89),
(.35,.50,-.71,-.5,.82,.96,1.48,.92,.46,.94),
(.195,.34,-.42,-.10,.29,.60,.79,.79,.40,.88),
(.21,.435,-.54,-.23,.48,.8,.95,.78,.425,.85)]
def car(i):
 k=Kit(i);b=k.box;c=k.cyl
 W,L,_=lists[0][i][5:];W*=.935;L*=2.06
 nose,belt,start,front,back,end,roof,ratio,tail,narrow=profiles[i]
 sport=i in (3,4,5,6,20,23)
 truck=i in (11,18)
 van=i in (12,13,21,22)
 arch=.405
 y0=-.29 if sport else -.235
 rows=[]
 for t,f,h in [(-1,narrow,nose),(-.948,narrow+.08,nose+.056),(-.79,.989,max(.255,nose+.094)),(-.62,1.01,belt-.016),(-.36,.984,belt),(.02,.966,belt-.018),(.42,.987,belt),(.66,1.016,belt+.032),(.91,.98,tail+.025),(1,.91,tail)]:
  w=W*f
  half=[(w*.84,y0),(w*.965,y0+.047),(w,-.055),(w*.997,h*.61),(w*.963,h*.87),(w*.876,h),(w*.53,h+.017)]
  rows.append((t*L,half+[(-x,y) for x,y in half[::-1]]))
 # Side cavities stop inside the body so the underfloor remains intact.
 cuts=''.join(f' | cut(cyl({arch},.68,axis=x,segs=28,at=({s*W},-.275,{z*L*1.32/2.06})))' for s in (-1,1) for z in (-1,1))
 k.loft('paint',rows,cuts)
 def canopy(t,r,h):
  w=r*W
  return (t*L,[(-w,belt-.07),(w,belt-.07),(w*.99,belt+.025),(w*.88,h-.038),(w*.76,h),(-w*.76,h),(-w*.88,h-.038),(-w*.99,belt+.025)])
 k.loft('glass',[canopy(start,.854,belt+.086),canopy(front,ratio,roof-.038),canopy((front+back)/2,ratio+.01,roof),canopy(back,ratio,roof-.029),canopy(end,.86,belt+.085)])
 # Crown and structural pillars.
 def crown(t,h):
  w=W*ratio*.90
  return (t*L,[(-w,h-.039),(w,h-.039),(w*.88,h+.012),(w*.44,h+.027),(-w*.44,h+.027),(-w*.88,h+.012)])
 k.loft('paint',[crown(front-.012,roof-.028),crown((front+back)/2,roof),crown(back+.012,roof-.02)])
 for s in (-1,1):
  for a,d,r in [(start,front,.041),(end,back,.088)]:
   k.emit('paint',f'tube([({s*W*.853},{belt+.01},{a*L}),({s*W*ratio*.86},{roof-.053},{d*L})],r={r})')
  if not sport:
   for t in ([.34,.66] if van and i==13 else [.40]):
    z=(front+(back-front)*t)*L
    b('ink',s*ratio*W*.955,(belt+roof)/2,z,.064,roof-belt-.025,.075,(0,0,s*9))
  if i in (12,21,22):
   b('paint',s*W*.849,(roof+belt)/2,.365*L,.105,roof-belt-.042,1.13*L,(0,0,s*6))
  if i in (13,22):
   b('red',s*W,.20,.08*L,.028,.126,1.52*L)
  b('ink',s*.988*W,y0+.025,0,.09,.096,L*1.28-.81)
  for f in [-.08] if sport or truck else [-.20,.30]:
   b('rim',s*.963*W,belt-.112,f*L,.038,.028,.153)
  b('ink',s*.939*W,belt+.098,(start+.115)*L,.26,.038,.07)
  b('paint',s*1.064*W,belt+.136,(start+.12)*L,.144,.101,.206,(0,s*13,0))
  # Chrome window surrounds, door shut lines and a character crease.
  k.emit('ink', f'tube([({s*W*.86},{belt+.012},{start*L}),({s*W*.927},{belt+.006},{(start+end)*L/2}),({s*W*.86},{belt+.02},{end*L})],r=0.015)')
  if not sport:
   for split in ([.31,.52,.73] if i in (9,13,17) else [.43]):
    z=(front+(back-front)*split)*L
    if not (i in (12,21,22) and split>.4):
     k.emit('ink', f'tube([({s*W*.928},{belt-.005},{z}),({s*W*ratio*.88},{roof-.021},{z})],r=0.043)')
  for split in ([-.19,.17] if sport or truck else [-.316,.016,.342]):
   f=.965+.048*abs(split)/.4
   # narrow gaps sit on the outside of the panel
   x=s*W*f
   k.emit('ink',f'tube([({x*.961},{belt*.84},{split*L}),({x*.991},{belt*.53},{split*L}),({x},-.056,{split*L}),({x*.99},{y0+.086},{(split+.013)*L})],r=0.008)')
  for t in ([-.03] if sport or truck else [-.073,.236]):
   b('ink',s*.975*W,belt*.6,t*L,.049,.045,.172)
   b('rim',s*.997*W,belt*.606,t*L,.024,.022,.137)
  if truck or i in (7,8,24):
   b('ink',s*W,-.209,0,.16,.115,L*1.28-.805)
   b('rim',s*W*1.065,-.196,0,.037,.036,L*1.28-.8)
   for z in (-.641,.641):
    path=[(round(s*W*1.007,4),round(-.275+.438*sin(a*pi/16),4),round(z*L+.438*cos(a*pi/16),4)) for a in range(1,16)]
    k.emit('ink','tube('+str(path)+',r=0.039)')
  if i in (12,21,22):
   b('ink',s*.92*W,.48,L*.37,.05,.072,1.1*L)
   for u in [.64,.78,.92]:
    b('ink',s*.909*W,u,.12*L,.034,.03,.22)
  if i in (7,15,16):
   b('rim',s*.65*W,-.163,-L,.465,.085,.175)
  if i==19:
   b('lamp',s*.31*W,.088,-L-.018,.68*W,.032,.013)
  if i in (4,6,20):
   for j in range(3):
    b('ink',s*.945*W,.113-j*.052,.276*L,.066,.024,.33,(-9,0,0))
  if i in (4,16,24):
   for z in [.70,.78,.86]:
    b('ink',s*.85*W,.4,z*L,.051,.031,.079)
  # Light signatures and vents
  if i in (7,15,16):
   for dx in ([.46,.72] if i==16 else [.61]):
    c('rim',s*dx*W,nose-.102,-L,.111,.072)
    c('lamp',s*dx*W,nose-.102,-L-.041,.087,.018)
  else:
   for j in range(2 if i in (4,6,19,20) else 1):
    b('lamp',s*W*narrow*.72,nose-.048-j*.052,-L-.008,W*narrow*.49,.025 if sport or i==19 else .085,.042,(0,0,s*(9 if sport else 2)))
  b('red',s*W*.62,tail-.082,L+.01,W*.49,.051 if sport else .107,.044)
  if sport:
   b('ink',s*.66*W,-.123,-L,.275,.112,.038)
   b('ink',s*.957*W,.041,.295*L,.055,.184,.337,(19,0,0))
   for dx in [.49,.63]:
    c('rim',s*dx,-.179,L+.012,.057,.097)
    c('ink',s*dx,-.179,L+.07,.041,.025)
  if i in (7,8,9,10,17,24):
   b('rim',s*W*.61,roof+.059,(front+back)*L/2,.044,.045,(back-front)*L)
  for sign in (-1,1):
   k.wheel(s*.84*W/.935,sign*L*1.32/2.06,i)
 if sport:
  for side in (-1,1):
   # A swept intake and a raised LED blade that follows the sloping bonnet.
   for m,base,height in [('ink',.0,.055),('lamp',.023,.019)]:
    k.loft(m,[(u*L,[(side*W*x,y+base+dy) for x,dy in [(edge-.21,0),(edge,0),(edge,height),(edge-.21,height)]]) for u,y,edge in [(-.984,nose+.01,.73),(-.937,nose+.064,.8),(-.843,max(.20,nose+.093),.87)]])
   if i in (4,6,23):
    for z in [-.18,-.09,0]:
     b('ink',side*.42*W,belt+.016+z*.31,(-.53+z)*L,.205,.024,.052,(-8,0,side*2))
  if i in (4,6):
   for dx in [-.5,-.31,0,.31,.5]:b('ink',dx,-.224,L-.056,.027,.122,.236)
 if i in (7,8,11,12,18,21,22,24):
  b('ink',0,nose*.33,-L-.016,W*1.025,.294,.043)
  for j in range(-4,5):
   b('rim',j*W*.106,nose*.33,-L-.05,.028,.247,.024)
  b('ink',0,-.153,-L-.03,W*1.85,.112,.142)
 if i in (4,16,23):
  for s in [-1,1]:
   b('white' if i==16 else 'ink',s*.152,nose+.15,-.767*L,.119,.023,.64,(-14,0,0))
 if i in (8,10,13,17):
  b('ink',0,roof+.014,(front+.09)*L,ratio*W*1.36,.03,.445)
 if i==16:
  for x in [-.36,-.12,.12,.36]:
   c('ink',x,.16,-L-.084,.112,.111)
   c('lamp',x,.16,-L-.147,.093,.018)
 b('ink',0,y0+.006,-L+.07,W*narrow*2,.051,.247)
 b('ink',0,-.066 if sport else .012,-L-.012,W*(.79 if sport else .91),.17 if sport else .25,.042)
 for v in range(0 if i in (7,8,11,12,18,21,22,24) else 3):
  b('rim',0,(-.107 if sport else -.061)+v*.05,-L-.036,W*.71,.011,.014)
 b('ink',0,-.16 if not sport else -.198,-L-.078,.417,.078,.016)
 for j in range(9):b('white',-.152+j*.037,-.16 if not sport else -.198,-L-.09,.012,.036,.006)
 b('ink',0,-.136,L,W*1.65,.081,.065)
 b('ink',0,.095,L+.026,.44,.115,.035)
 for j in range(8):
  b('white',-.167+j*.047,.095,L+.046,.012,.05,.008)
 if i in (4,6,16,20,24):
  for s in (-1,1):
   b('ink',s*.50,tail+.135,L*.875,.043,.281,.11)
   b('ink',s*W*.95,tail+.28,L*.875,.029,.141,.267)
  b('ink',0,tail+.261,L*.875,W*1.91,.042,.242,(-8,0,0))
 if truck:
  b('ink',0,belt+.04,L*.59,1.62,.055,.73*L)
  for s in (-1,1):
   b('paint',s*.823,belt+.131,L*.59,.105,.26,.73*L)
  if i==18:
   b('warm',0,.94,.45*L,.24,.22,2.07,(-23,0,0))
   b('ink',0,1.12,0,1.31,.092,.151)
  else:b('paint',0,belt+.113,L*.94,1.72,.242,.094)
 if i==7:
  c('ink',0,.59,L+.069,.356,.19)
  c('rim',0,.59,L+.176,.212,.03)
 if i in (14,22,18):
  for s in (-1,1):b('warm' if i!=22 else ('blue' if s>0 else 'red'),s*.20,roof+.107,L*(front+back)*.5,.399,.133,.209)
 return k

if __package__:
 from .more import other
else:
 from more import other
