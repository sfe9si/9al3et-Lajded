from math import sin,cos,pi
def other(cat,i):
 from shape import Kit,lists
 k=Kit(i)
 b=k.box;c=k.cyl
 def roundloft(m,sections,n=12):
  k.loft(m,[(z,[(w*cos(a*2*pi/n),h*sin(a*2*pi/n)+y) for a in range(n)]) for z,w,h,y in sections])
 def strut(m,x,y,z,X,Y,Z,r):
  k.emit(m,f'tube([({x},{y},{z}),({X},{Y},{Z})],r={r})')
 if cat==1:
  scoot=i<3;trail=i in (3,4,5);race=i in (7,8);cruise=i in (9,10)
  seat=.31 if cruise else .48 if trail else .39
  front=.5 if trail else .42 if race else .59 if scoot else .37
  for s in [-1,1]:
   strut('rim',s*.125,-.275,-.79,s*.125,front+.15,-.49,.032)
   strut('ink',s*.119,-.275,.79,s*.119,.068,.05,.051)
   strut('paint',s*.135,.27,-.37,s*.135,-.1,.18,.036)
   strut('rim',s*.12,-.256,.74,s*.156,seat,.35,.026)
   strut('ink',s*.147,seat-.05,.25,s*.126,seat+.11,.84,.036)
   c('rim',s*.2,-.061,.53,.057,.54)
   c('ink',s*.2,-.061,.81,.04,.021)
   if i in (5,9,10):b('seat',s*.254,.21,.604,.17,.362,.43)
   strut('rim',s*.25,front+.13,-.478,s*.33,front+.32,-.55,.013)
   b('glass',s*.33,front+.32,-.55,.124,.076,.045)
   c('warm',s*.147,front-.08,-.799,.037,.058)
  for z in (-.79,.79):
   c('ink',0,-.275,z,.328,.148,'x','wheel',32)
   c('rim',0,-.275,z,.225,.153,'x','wheel',28)
   c('ink',0,-.275,z,.176,.159,'x','wheel')
   c('rim',0,-.275,z,.098,.165,'x','wheel')
  c('ink',0,.018,.02,.24,.32,'x')
  for j in range(4): b('rim',0,.13-j*.052,-.055,.35,.017,.208)
  c('ink',0,front+.13,-.48,.03,.684,'x')
  if scoot:
   b('ink',0,.018,-.23,.432,.061,.554)
   roundloft('paint',[(-.78,.18,.18,.35),(-.61,.258,.334,.308),(-.53,.214,.3,.31)])
   roundloft('paint',[(.01,.165,.12,.19),(.36,.265,.204,.205),(.75,.185,.14,.25)])
  else:
   roundloft('paint',[(-.512,.103,.12,.283),(-.336,.221,.164,seat-.023),(-.105,.193,.143,seat-.07),(.061,.122,.096,.212)])
  b('ink',0,seat,.294,.348,.113,.634,(-4,0,0))
  b('paint',0,seat+.015,.677,.343,.108,.332,(-11,0,0))
  b('red',0,seat+.043,.858,.231,.062,.032)
  if race or i in (1,5,10):
   roundloft('paint',[(-.923,.074,.069,front),(-.681,.285,.186,front),(-.405,.212,.128,front)])
   b('glass',0,front+.21,-.664,.331,.346,.048,(38,0,0))
   for s in (-1,1):
    b('lamp',s*.093,front,-.872,.173,.055,.051,(0,-s*20,s*16))
    if race:b('paint',s*.203,.096,-.207,.078,.462,.62,(15,0,0))
  else:c('lamp',0,front,-.708,.108,.186)
  if i==2:
   c("rim",0,.765,-.61,.137,.15)
   c("lamp",0,.765,-.693,.107,.027)
   b("seat",0,.515,.67,.41,.155,.281)
  if i==4:
   b("paint",0,.715,-.59,.26,.334,.077,(15,0,0))
   for s in (-1,1):b("warm",s*.32,.72,-.548,.17,.084,.098)
  if i==11:
   b("seat",0,.447,.366,.37,.167,.754)
   c("rim",.24,.245,.48,.066,.806)
   c("ink",0,.561,-.68,.126,.17)
  if i==8:
   b("paint",0,.58,.684,.31,.155,.534,(-15,0,0))
   for s in (-1,1):
    b("ink",s*.269,.118,-.269,.042,.215,.34,(30,0,0))
    b("paint",s*.28,.323,-.607,.262,.03,.18,(0,s*22,0))
  if trail:b('paint',0,.18,-.77,.214,.05,.532,(8,0,0))
 elif cat==2:
  _,_,_,span,mot=lists[cat][i]
  heli=mot<0
  l=span*(.74 if heli else .98 if mot==0 else .7)
  r=span*(.071 if i!=7 else .055)
  roundloft('white',[(l*z,r*w,r*h,r*y) for z,w,h,y in
     ([(-.49,.31,.35,-.18),(-.42,.84,.77,.02),(-.25,1.12,1.06,0),(-.04,1,.96,0),(.124,.56,.53,.26),(.29,.175,.18,.46),(.54,.088,.088,.73)] if heli else
      [(-.5,.072,.075,-.19),(-.435,.69,.54,-.12),(-.316,.966,.91,0),(-.16,1,1,0),(.18,1,1,0),(.34,.71,.656,.14),(.5,.155,.18,.42)])],20)
  roundloft('glass',[(l*z,r*w,r*h,r*y) for z,w,h,y in [(-.478,.535,.37,.12),(-.375,.866,.695,.43),(-.281,1.007,.734,.446),(-.22,.92,.43,.46)]])
  b('paint',0,r*1.16,l*.421,r*.18,r*1.97,l*.137,(25,0,0))
  b('paint',0,r*.46,l*.419,span*.316,r*.167,l*.093)
  for s in (-1,1):
   for j in range(4 if heli else 12 if i==6 else 6):
    b('glass',s*r*(1.04 if heli else 1),r*.225,l*(-.204+j*(.042 if i==6 else .064)),.053,r*.26,l*.028)
   b('paint',s*r*.991,-r*.16,0,.055,r*.134,l*.439)
   if heli:
    c('ink',s*r*.86,-1.32*r,-l*.12,.062,l*.58)
    for z in [-.26,.017]:strut('rim',s*r*.56,-r*.51,l*z,s*r*.86,-1.32*r,l*z,.051)
   else:
    sweep=.26 if i==7 else .155 if mot==0 else .052
    for y in ([0,1.57] if i==8 else [0]):
     wing=[(.026,-.28 if i==7 else -.173),(.49,sweep-.039),(.5,sweep+.034),(.081,.247 if i==7 else .121)]
     k.emit('white',f'extrude2d({[(round(s*u*span,4),round(z*l,4)) for u,z in wing]},{y-.08},{y+.08},plane="xz")')
     b('paint',s*span*.488,y+.039,l*sweep,span*.031,.222,l*.082)
     b('red' if s<0 else 'lamp',s*.505*span,y+.03,l*sweep,.093,.084,.112)
    if i==8:strut('ink',span*s*.305,0,0,span*s*.305,1.57,0,.045)
    if mot==2 or (mot==0 and i!=7):
     c('paint',s*span*.21,-r*.49,-.49,r*.44,l*.235)
     c('ink',s*span*.21,-r*.49,-.50-l*.118,r*.339,.05)
    if i==4: c('paint',s*1.15,-1.36,0,.296,3.56)
  if heli:
   c('ink',0,r,0,.082,r,'y')
   for a in (0,90):b('ink',0,r*1.44,0,span,.041,.16,(0,a,0),'rotor')
  else:
   for x,z in [(0,-l*.29),(-r*.97,l*.081),(r*.97,l*.081)]:
    c('rim',x,-r*.9,z,.055,r*.8,'y')
    c('ink',x,-r*1.24,z,r*.21,.16,'x')
   if mot>0:
    for s in ([0] if mot==1 else [-1,1]):
     b('ink',span*.21*s,-r*.49 if s else 0,-.52-l*.123 if s else -l*.494,.1,r*3,.06,name='rotor')
 else:
  # Fictional game props, local camera coordinates, no functional internals.
  length=lists[3][i][8]
  w=.077+i%4*.007
  b('ink',0,0,0,w,.114,length*.63)
  b('paint',0,.048,-.015,w+.006,.041,length*.5)
  b('seat',0,-.105,length*.146,.078,.172,.082,(-14,0,0))
  c('rim',0,.012,-length*.401,.023,length*.34)
  if i>4:
   b('ink',0,-.103,-.06,.058,.176,.061,(12,0,0))
   b('ink',0,-.04,length*.345,.084,.115,length*.214)
  if i in (4,11):c('ink',0,-.03,0,.078,.121,'x')
  if i in (15,16):c('ink',0,.13,-.045,.051,.244)
  if i>=17:
   for z in (-.21,-.12,.12,.21):c('blue',0,0,z*length,.089,.023)
  for z in range(4):b('rim',0,.071,length*(.11+z*.029),w+.012,.012,.008)
 return k
