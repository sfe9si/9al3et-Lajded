"""Generate the Thyna S21 in Sculta axes. Python, numpy and scipy."""
import numpy as np, json,gzip
from scipy.interpolate import CubicSpline as CS, PchipInterpolator as P
from math import *
from pathlib import Path
D={}
def grid(k,rows,aim,wrap=False):
 a=np.array(rows,float);m,l,_=a.shape
 i=np.arange(l*m).reshape(m,l)[:-1];j=np.roll(i,-1,axis=1)
 if not wrap:i,j=i[:,:-1],j[:,:-1]
 t=np.stack([i,j,j+l,i,j+l,i+l],-1).reshape(-1,3)
 a=a.reshape(-1,3)
 v=a[t];n=np.cross(v[:,1]-v[:,0],v[:,2]-v[:,0])
 if (n*np.array(aim).reshape(-1,3)[t].mean(1)).sum()<0 if np.ndim(aim)>1 else (n@aim).sum()<0:t=t[:,::-1];n=-n
 N=np.zeros_like(a)
 for ii in t.T:np.add.at(N,ii,n)
 N/=np.maximum(1e-14,np.linalg.norm(N,axis=1)[:,None])
 A,T,H=D.setdefault(k,[[],[],[]]);T.extend((t+len(A)//3).flatten().tolist())
 a[:,1]-=.603
 A.extend(np.rint(a.flatten()*1e4).astype(int).tolist());H.extend(np.rint(N.flatten()*127).astype(int).tolist())
def unit(a):return a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-10)
def tube(k,path,r,div=8,up=(0,1,0),scale=1):
 q=np.array(path,float);t=unit(np.gradient(q,axis=0));u=unit(np.cross(t,up));v=np.cross(t,u)
 theta=np.arange(div)*2*pi/div
 d=(np.cos(theta)[None,:,None]*u[:,None,:]+scale*np.sin(theta)[None,:,None]*v[:,None,:])
 rr=np.broadcast_to(r,(len(q),)).copy();rr[[0,-1]]*=.08
 grid(k,q[:,None,:]+d*rr[:,None,None],d,True)
def curve(pts,n=18):return CS(np.linspace(0,1,len(pts)),pts)(np.linspace(0,1,n))
def line(k,pts,r,n=18,**kw):tube(k,curve(pts,n),r,**kw)
def ellipse(k,c,r):
 a=np.arange(16)*pi/8;b=np.linspace(-1.56,1.56,10)[:,None]
 d=np.stack(np.broadcast_arrays(np.cos(b)*np.cos(a),np.sin(b),np.cos(b)*np.sin(a)),-1)
 grid(k,c+d*r,d,True)
def power(x,n):return np.sign(x)*abs(x)**n
zs=[-2.27,-2.03,-1.65,-1.412,-1.02,-.44,.1,.65,1.05,1.412,1.8,2.1,2.26]
W=CS(zs,[.852,.945,.991,.998,.974,.92,.91,.967,1.014,1.03,1.013,.984,.914])
C=P(zs,[.502,.553,.602,.635,.679,.72,.744,.79,.826,.843,.85,.829,.773])
S=P(zs,[.508,.607,.761,.787,.744,.724,.75,.814,.874,.891,.868,.844,.778])
def end(x,s):return s*((2.26 if s>0 else 2.27)-(.135 if s>0 else .245)*abs(x)**2.55)
def zz(x,z):return z+(end(x,np.sign(z))-np.sign(z)*(2.26 if z>0 else 2.27))*max(0,(abs(z)-1.77)/(.49 if z>0 else .5))**2
def arch(z):
 d=abs(abs(z)-1.412)
 if d<=.369:return .328+sqrt(max(0,.369**2-d*d))
 return .328-.197*min(1,(d-.369)/.034)
def top(u,z):return float(C(z)+(S(z)-C(z))*exp(-((abs(u)-.806)/.235)**2)-.012*u*u)
def section(z):
 w=float(W(z));a=arch(z);h=top(.81,z)
 row=[[w*u,top(u,z)] for u in np.linspace(0,.81,10)]
 row+= [[.887*w,h-.004],[.949*w,h-.019],[.982*w,h-.042],[w,h-.065],[w+.003,.72*(h-.065)+.28*a],[w-.004,.36*(h-.065)+.64*a],[w-.014,a+.016],[w-.029,a],[w-.095,a-.003],[.707,a-.009],[.664,.132],[0,.132]]
 return [[x,y,zz(x,z)] for x,y in row]
Z=sorted(set(np.round(np.r_[np.linspace(-2.27,2.26,67),*[s*(1.412+np.r_[.369*np.cos(np.linspace(0,pi,25)),.403,-.403]) for s in [-1,1]]],6)))
for s in [-1,1]:
 rows=np.array([section(z) for z in Z]);rows[:,:,0]*=s
 grid('paint',rows,[s,1,0])
 for z in [-2.27,2.26]:
  row=np.array(section(z))[:-4];row[:,0]*=s
  edge=np.array([0,.19,end(0,np.sign(z))])
  q=np.array([row[0]]+list(row[1:])+[[0,.131,end(0,np.sign(z))]])
  rows=[]
  for f in [.001,.22,.52,.79,.95,1.]:
   b=edge+f*(q-edge);b[:,2]=end(b[:,0],np.sign(z));rows.append(b)
  grid('paint',rows,[0,0,np.sign(z)])
# Curved glazed canopy, inset roof and swept buttresses
A=[-1.24,-1.04,-.63,-.22,.06,.43,.76,1.18,1.64]
H=P(A,[.634,.718,.925,1.094,1.147,1.152,1.114,.972,.818])
B=P(A,[.798,.816,.802,.791,.788,.80,.82,.864,.884])
def cab(u,z):
 a=abs(u);y=float(H(z));b=float(C(z))-.06
 return [u*float(B(z)),b+(y-b)*max(0,1-a**4)**.54,z+.19*a*a*max(-1,min(1,-z))]
grid('glass',[[cab(u,z) for u in np.linspace(-1,1,41)] for z in np.linspace(-1.24,1.64,40)],[0,1,0])
grid('paint',[[np.array(cab(u,z+.066*u*u))+[0,.012,0] for u in np.linspace(-.825,.825,23)] for z in np.linspace(-.155,.696,16)],[0,1,0])
for s in [-1,1]:
 tube('paint',[cab(s*.82,z) for z in np.linspace(-1.185,1.55,40)],.033,12)
 line('paint',[(s*.63,1.087,.51),(s*.704,1.04,.815),(s*.788,.927,1.28),(s*.844,.843,1.78)],.084,24,scale=.7)
 line('ink',[(s*.776,.743,.295),(s*.713,.919,.435),(s*.647,1.078,.54)],.021,up=(1,0,0))
 line('ink',[(s*.78,.719,-.74),(s*.897,.809,-.69),(s*1.028,.854,-.632)],.022)
 ellipse('paint',[s*1.025,.867,-.636],[.118,.052,.096])
 ellipse('glass',[s*1.024,.864,-.575],[.104,.042,.047])
 # Rocker and sculpted side scoop
 line('ink',[(s*.966,.16,-1.05),(s*.947,.125,-.78),(s*.952,.111,.46),(s*1.012,.154,1.08)],.057,28,scale=.52)
 line('paint',[(s*.945,.22,-1.01),(s*.946,.168,-.55),(s*.965,.174,.27),(s*1.007,.35,.846)],.039,22,scale=.63)
 def side(y,z):return s*(float(W(z))+.015-.042*(y-.5)**2)
 rows=[]
 for f in np.linspace(0,1,18):
  z=.042+.953*f;lo=.507-.25*sin(f*1.65);hi=.518+.191*sin(f*1.56)
  rows.append([[side(y,z),y,z+.036*sin(pi*a)-.136*f**5*(1-a)] for a in np.linspace(0,1,7) for y in [lo+(hi-lo)*a]])
 grid('ink',rows,[s,0,0])
 line('paint',[(s*.928,.494,.03),(s*.965,.617,.37),(s*1.012,.708,.742),(s*1.044,.759,1.075)],.034,scale=.62)
 line('paint',[(s*.971,.235,.541),(s*1.006,.316,.78),(s*1.019,.516,.919),(s*1.031,.731,1.005)],.044,up=(1,0,0))
 for j in range(3):
  line('ink',[(s*.98,.441+j*.065,.553),(s*.998,.433+j*.066,.708),(s*1.012,.413+j*.064,.856)],.013,8,scale=.52)
 line('ink',[(s*.96,.691,-.908),(s*.963,.544,-.895),(s*.952,.28,-.73),(s*.94,.212,-.585)],.005,up=(1,0,0))
 ellipse('ink',[s*.93,.662,.199],[.013,.012,.081])
 for axle in [-1,1]:
  q=[(s*(float(W(z))-.017),arch(z)+.009,z) for z in Z if abs(z-axle*1.412)<.404]
  tube('paint',q,.016,8,up=(1,0,0))
# Grilles, lamp housings and swept light guides
def fascia(k,s,cx,cy,w,h,offset,tilt=0):
 rows=[]
 for a in np.linspace(-1,1,29):
  x=cx+w*a;v=h*max(.002,1-a**4)**.36
  rows.append([[x,cy+tilt*a+f*v,end(x,s)+s*(offset+.009*(1-f*f))] for f in np.linspace(-1,1,7)])
 grid(k,rows,[0,0,s])
def ribbon(k,s,pts,r):
 q=curve(pts,22);tube(k,[[x,y,end(x,s)+s*.04] for x,y in q],r,8,up=(0,0,1))
for s in [-1,1]:
 fascia('ink',-1,s*.61,.302,.263,.124,.015,.035*s)
 fascia('ink',1,s*.55,.586,.347,.119,.016,.028*s)
 for j in range(4):
  ribbon('ink',-1,[(s*.406,.215+j*.044),(s*.65,.242+j*.044),(s*.825,.278+j*.044)],.008)
 # Headlamps follow the fender surface
 def hood(x,z,d):
  return [s*x,top(x/float(W(z)),z)+d,zz(x,z)]
 rows=[]
 for a in np.linspace(0,1,24):
  z=-2.218+.451*a;cx=.488+.317*a
  rows.append([hood(cx+f*.11*(.09+sin(pi*a)**.63),z,.014) for f in np.linspace(-1,1,7)])
 grid('glass',rows,[0,1,0])
 for j in range(2):
  tube('lamp',[hood(.482+.29*a+j*.072+.011*sin(pi*a),-2.181+.343*a,.027) for a in np.linspace(0,1,15)],.010)
 ribbon('lamp',-1,[(s*.412,.448),(s*.621,.471),(s*.801,.495)],.012)
 ribbon('red',1,[(s*.246,.609),(s*.505,.64),(s*.815,.674),(s*.865,.643),(s*.786,.599),(s*.494,.578)],.017)
 ribbon('red',1,[(s*.468,.562),(s*.652,.564),(s*.823,.59)],.009)
 line('ink',[(s*.252,.519,-2.175),(s*.368,.615,-1.756),(s*.48,.666,-1.348),(s*.562,.705,-1.023)],.006)
fascia('ink',-1,0,.25,.343,.093,.017)
fascia('ink',1,0,.269,.843,.134,.016)
fascia('ink',1,0,.504,.265,.138,.031)
for s in [-1,1]:
 tube('ink',[[x,.128+.042*(x/.92)**4,end(x,s)+s*.018] for x in np.linspace(-.927,.927,49)],.067,12,scale=.42)
for s in [-1,1]:
 for j in range(3):
  ribbon('ink',s,[(-.299,.212+.034*j),(0,.21+.034*j),(.299,.212+.034*j)],.006)
 # rolled splitter corners
 line('ink',[(s*.70,.126,end(.70,s)+s*.02),(s*.892,.155,end(.892,s)),(s*.936,.18,s*1.97),(s*.946,.163,s*1.817)],.045,14,scale=.47)
 # Rear cooling slots sit below the brake light.
 for j in range(3):
  ribbon('ink',1,[(s*.324,.315+j*.043),(s*.59,.302+j*.043),(s*.757,.291+j*.043)],.009)
 # front fender vents
 for j in range(3):
  tube('ink',[[s*x,top(x/float(W(z)),z)+.009,zz(x,z)] for x in np.linspace(.688,.87,9) for z in [-1.545+.059*j+.032*(x-.72)]],.013,6,scale=.43)
for x in np.linspace(-.72,.72,9):
 line('ink',[(x,.119,end(x,1)-.218),(x,.154,end(x,1)+.032),(x,.276,end(x,1)+.041)],.023,10,up=(1,0,0),scale=1.8)
for s in [-1,1]:
 for k,rad,d in [('rim',.085,.086),('ink',.066,.089)]:
  a=np.linspace(0,2*pi,25)
  tube(k,[[s*.122+rad*cos(t),.52+rad*sin(t),2.26+d] for t in a],.013,8,up=(0,0,1))
 ellipse('ink',[s*.122,.52,2.326],[.086,.086,.024])
 line('ink',[(s*.32,.789,1.75),(s*.354,.91,1.86),(s*.437,1.036,2.032)],.04,14,up=(1,0,0),scale=.65)
# Rear foil
def foil(x):return [x,1.025+.071*x*x,2.043+.124*x*x]
tube('ink',[foil(x) for x in np.linspace(-.979,.979,47)],.123,16,scale=.193)
for s in [-1,1]:ellipse('paint',[s*.951,1.106,2.143],[.022,.054,.146])
for z in np.linspace(1.08,1.85,7):
 tube('ink',[[x,max(float(C(z)),cab(x,z)[1] if z<1.64 else 0)+.02,z+.084*x*x] for x in np.linspace(-.549,.549,19)],.04,6,scale=.39)
# Wheels, deep rim lips, paired swept spokes
for s in [-1,1]:
 for z in [-1.412,1.412]:
  def lathe(k,profile):
   a=np.arange(36)*pi/18
   q=[[[s*(.874+x),.328+r*cos(t),z+r*sin(t)] for t in a] for x,r in profile]
   dirs=[[[s*x,r*cos(t),r*sin(t)] for t in a] for x,r in profile]
   grid(k,q,dirs,True)
  lathe('wheel_ink',[(-.112,.215),(-.121,.274),(-.111,.307),(-.083,.326),(.083,.326),(.111,.307),(.121,.274),(.112,.215)])
  lathe('wheel_rim',[(-.123,.217),(-.12,.232),(.113,.232),(.123,.224),(.123,.213),(.107,.202),(-.123,.202)])
  lathe('wheel_ink',[(.074,.002),(.074,.198),(.056,.205)])
  ellipse('wheel_rim',[s*.98,.328,z],[.025,.053,.053])
  for j in range(5):
   for side in [-1,1]:
    q=[]
    for f in np.linspace(0,1,8):
     a=j*2*pi/5+side*.182*f+.26*f;r=.018+.214*f
     q.append([s*(.982+.008*f),.328+r*cos(a),z+r*sin(a)])
    tube('wheel_rim',q,.012,6,up=(1,0,0))
for k,(a,t,n) in D.items():
 v=np.array(a).reshape(-1,3)[np.array(t).reshape(-1,3)]
 valid=np.linalg.norm(np.cross(v[:,1]-v[:,0],v[:,2]-v[:,0]),axis=1)>0
 t[:]=np.array(t).reshape(-1,3)[valid].flatten().tolist()
 print(k,len(t)//3)
payload=json.dumps(D,separators=(',',':')).encode()
Path('gt20.json').write_bytes(payload);Path('gt20.json.gz').write_bytes(gzip.compress(payload,6,mtime=0))
