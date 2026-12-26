"""Blender MCP shared library, metres. Model in game axes, export evaluated triangles."""
import bpy as b,math,json,os
from mathutils import Vector
from math import pi,cos,sin
b.ops.wm.read_factory_settings(use_empty=True)
coal=0x242930;steel=0x9ba2a2;brass=0xc69856;ivory=0xf6e6c8;blue=0x1d6068;red=0xaf4430;glass=0x344e60;wood=0xa56a44
library={};mats={}
def material(color):
 if color not in mats:
  m=b.data.materials.new('%06x'%color)
  m.diffuse_color=tuple(((color>>n&255)/255)**2.2 for n in (16,8,0))+(1,)
  mats[color]=m
 return mats[color]
# Build closed solids with shared rings, including tapered and inclined sections.
verts=[];faces=[];colors=[]
def rod(color,p,q,r,t=None,n=10,side=None):
 a=Vector(p);d=Vector(q)-a;v=d.normalized()
 x=Vector(side) if side else v.orthogonal().normalized()*r
 y=v.cross(x).normalized()*(t if side else r)
 start=len(verts)
 for end in [0,1]:
  for i in range(n):
   theta=i*2*pi/n
   point=(x*cos(theta)+y*sin(theta)) if not side else x*[-1,1,1,-1][i]+y*[-1,-1,1,1][i]
   X,Y,Z=a+d*end+point*(t/r if end and not side and t is not None else 1)
   verts.append((X,-Z,Y))
 for i in range(n):
  j=(i+1)%n
  faces.append([start+k for k in [i,j,n+j,n+i]])
 faces.extend([list(reversed(range(start,start+n))),list(range(start+n,start+2*n))])
 colors.extend([color]*(n+2))
def box(c,x,y,z,w,h,d):
 rod(c,(x,y-h/2,z),(x,y+h/2,z),0,d/2,4,(w/2,0,0))
def line(c,p,q,r=.017): rod(c,p,q,r,n=6)
def finish(name):
 mesh=b.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
 keys=list(dict.fromkeys(colors))
 for k in keys:mesh.materials.append(material(k))
 for poly,col in zip(mesh.polygons,colors):poly.material_index=keys.index(col)
 obj=b.data.objects.new(name,mesh);b.context.scene.collection.objects.link(obj)
 i=len(library);obj.location=((i%4)*6,(i//4)*4,0)
 mesh.calc_loop_triangles()
 coords=[round(v*10000) for vert in mesh.vertices for v in (vert.co.x,vert.co.z,-vert.co.y)]
 groups={k:[] for k in keys}
 for tri in mesh.loop_triangles:groups[keys[tri.material_index]].extend(tri.vertices)
 library[name]=[coords,groups]
 verts.clear();faces.clear();colors.clear()
# MCP detail pass
# Fan guard, condenser and mounting rail
box(ivory,0,0,.19,.76,.51,.35)
rod(coal,(-.11,0,.36),(-.11,0,.38),.213,n=16)
for j in range(-4,5):
 x=j*.042;h=math.sqrt(.21**2-x*x)
 box(steel,x-.11,0,.388,.009,h*2,.014)
for j in range(6):box(coal,.24,.09-j*.033,.371,.129,.011,.013)
box(red,.24,.159,.373,.107,.031,.015)
for x in [-.24,.24]:box(steel,x,-.275,.21,.052,.04,.42)
finish('condenser')
# Wrought iron balcony insert
for x in [-1.16,0,1.16]:box(coal,x,.47,0,.036,.85,.04)
for y in [.1,.85]:box(coal,0,y,0,2.36,.04,.05)
for j in range(6):
 x=(j-2.5)*.386
 for side in [-1,1]:
  line(coal,(x,.13,0),(x+side*.178,.47,0),.012)
  line(coal,(x+side*.178,.47,0),(x,.83,0),.012)
 rod(brass,(x,.47,-.018),(x,.47,.019),.039,n=8)
finish('ironwork')
for tint,name in [(blue,'awning'),(red,'awningRed')]:
 for i in range(19):
  x=(i-9)*.32
  color=tint if i%2==0 else ivory
  rod(color,(x,0,0),(x,-.32,1.12),0,.024,4,(.16,0,0))
  box(color,x,-.417,1.12,.32,.195,.036)
  rod(color,(x,-.516,1.10),(x,-.516,1.14),.102,n=10)
 for x in [-2.92,2.92]:line(coal,(x,-.72,0),(x,-.32,1.08),.025)
 finish(name)
# Wall lantern
rod(brass,(0,-.24,0),(0,.24,0),.238,n=8)
rod(coal,(0,.24,0),(0,.419,0),.31,.058,8)
rod(coal,(0,-.31,0),(0,-.237,0),.16,.29,8)
for k in range(8):
 x=.244*cos(k*pi/4);z=.244*sin(k*pi/4)
 line(coal,(x,-.25,z),(x,.25,z))
line(coal,(0,.415,0),(0,.56,0),.034)
finish('lantern')
# Slatted roof shade
for x in [-1.62,1.62]:
 for z in [-.92,.92]:box(wood,x,1,z,.092,2,.092)
 box(wood,x,2,0,.12,.16,2.16)
for i in range(11):box(wood,0,2.10,(i-5)*.215,3.61,.075,.124)
finish('pergola')
# MCP detail pass
# Street furniture, plants and shop counters
for j in range(5):
 box(wood,0,.48,.105*(j-2),1.89,.068,.087)
 if j<4:box(wood,0,.62+j*.105,-.25,1.89,.085,.056)
for x in [-.73,.73]:
 for z in [-.18,.18]:box(coal,x,.222,z,.08,.45,.073)
 box(coal,x,.444,0,.096,.059,.56)
 line(coal,(x,.4,-.22),(x,.98,-.29),.03)
finish('bench')
rod(red,(0,0,0),(0,.51,0),.224,.312,14)
rod(wood,(0,.46,0),(0,.55,0),.331,n=14)
rod(0x493729,(0,.55,0),(0,.56,0),.295)
for j in range(19):
 a=j*2.4;d=.14+.25*(j%5)/4
 rod([0x557043,0x869451,0x364d32][j%3],(.07*cos(a),.52,.07*sin(a)),(d*cos(a),.84+.12*(j%4),d*sin(a)),.063,.002,5)
finish('agave')
for j in range(3):
 for s in [-1,1]:box(wood,0,.04+j*.072,s*.25,.88,.052,.033)
for s in [-1,1]:box(wood,s*.426,.109,0,.036,.219,.485)
for i in range(5):
 for j in range(3):
  x=(i-2)*.16;z=(j-1)*.15;h=.19+.013*((i+j)%3)
  col=[0xf28b21,0xe8b73c,0xd66f12][(i+j)%3]
  rod(col,(x,h-.062,z),(x,h,z),.046,.082,7)
  rod(col,(x,h,z),(x,h+.069,z),.082,.041,7)
finish('oranges')
box(coal,0,.018,0,.37,.033,.26);box(glass,0,.153,-.06,.34,.247,.05)
box(steel,0,.151,-.089,.303,.198,.011)
for i in range(4):
 for j in range(3):box(steel,-.12+i*.068,.043,.026+j*.037,.058,.02,.03)
finish('till')
box(red,0,.234,0,.77,.46,.37)
for j in range(4):
 box(coal,0,.073+j*.103,.19,.71,.08,.017)
 box(steel,0,.094+j*.103,.204,.42,.014,.018)
box(coal,0,.479,0,.8,.033,.39)
finish('toolbox')
# MCP detail pass
# Body-mounted accessories and aircraft
for side in [-1,1]:
 for z in [-.46,.54]:
  box(steel,side*.948,.29,z,.139,.029,.043)
  box(coal,side*.94,.27,z,.164,.021,.035)
 line(coal,(side*.77,.48,-.78),(side*1.005,.54,-.81),.029)
 box(coal,side*1.004,.57,-.81,.208,.108,.108)
 box(steel,side*1.004,.57,-.749,.176,.082,.014)
finish('mirrors')
box(coal,0,0,0,.82,.22,.044)
for j in range(9):box(steel,(j-4)*.082,0,-.03,.014,.169,.024)
box(brass,0,.011,-.057,.113,.056,.022)
finish('grille')
for s in [-1,1]:
 rod(steel,(s*.18,.014,.28),(s*.18,.13,.84),.066,n=10)
 rod(coal,(s*.18,.13,.84),(s*.18,.14,.867),.05,n=10)
 line(coal,(s*.18,.014,.28),(s*.125,-.063,-.14),.028)
finish('exhaust')
for s in [-1,1]:
 box(coal,s*.91,0,0,.047,.39,.84)
 for i in range(6):box(steel,s*.94,0,(i-2.5)*.131,.027,.36,.038)
finish('vents')
for side in [-1,1]:
 for j in [-1,1]:
  line(steel,(side*.6,-.45,j*.7),(side*.884,-.96,j*.94),.052)
 line(coal,(side*.884,-.96,-1.62),(side*.884,-.74,-1.91),.068)
finish('skids')
for side in [-1,1]:
 box(steel,side*1.36,-.6,0,.84,.074,.58)
 rod(coal,(side*1.64,-.67,-.57),(side*1.64,-.67,.45),.245,.191,12)
 rod(steel,(side*1.64,-.67,-.62),(side*1.64,-.67,-.57),.259,n=12)
 rod(coal,(side*1.64,-.67,-.63),(side*1.64,-.67,-.62),.207,n=12)
finish('jets')
for s in [-1,1]:
 box(steel,s*.113,0,0,.039,.054,.022)
 box(coal,s*.113,0,.014,.021,.032,.009)
box(wood,0,-.053,0,.117,.05,.016)
finish('buckles')
box(blue,0,0,0,.32,.067,.237)
for j in range(4):box(ivory,0,0,-.086+j*.055,.323,.068,.018)
finish('scarf')
# MCP detail pass
for y in [0,.37,.72]:box(brass,0,y,0,1.17,.062,.066)
for x in [-.54,.54]:box(steel,x,.365,0,.047,.72,.055)
finish('rail')
for s in [-1,1]:
 for y in [0,1.08]:box(steel,s*.52,y,0,.052,.069,.43)
 box(coal,s*.52,.54,0,.066,1.15,.078)
for j in range(6):box(steel,0,.09+j*.18,0,1.01,.088,.071)
finish('louvre')
rod(coal,(0,0,0),(0,.75,0),.09,.064)
for y in [.51,.65]:rod(ivory,(0,y,0),(0,y+.041,0),.085)
rod(brass,(0,.75,0),(0,.817,0),.095,.053)
finish('post')
# MCP detail pass
for i in range(8):
 theta=pi*i/4
 line(steel,(.04*cos(theta),.04*sin(theta),0),(.19*cos(theta+.24),.19*sin(theta+.24),0),.016)
rod(coal,(0,0,-.028),(0,0,.019),.069,n=12)
rod(brass,(0,0,.019),(0,0,.024),.044,n=12)
finish('rim')
for sign in [-1,1]:
 for x in [-.34,.34]:
  box(coal,x,0,sign*.401,.049,.77,.016)
  for y in [-.32,.32]:box(steel,x,y,sign*.414,.076,.059,.016)
finish('clasps')
for s in [-1,1]:
 box(coal,0,0,2.10*s,.26,.18,.27)
 for x in [-.139,.139]:
  rod(steel,(x,0,2.10*s),(x*1.1,0,2.10*s),.061,n=8)
finish('timing')
for i in range(10):
 x=(i-4.5)*.056
 box(coal,x,0,0,.054,.015,.387)
 box(steel,x,.007,0,.018,.014,.348)
for z in [-.19,.19]:box(coal,0,.006,z,.58,.021,.036)
finish('drain')
rod(steel,(0,0,0),(0,1.10,0),.04)
for i in range(5):
 rod(red if i%2==0 else ivory,(i*.18,1.10-i*.032,0),((i+1)*.18,1.068-i*.032,0),.18-i*.021,.159-i*.021,12)
finish('windsock')
for sign in [-1,1]:
 for i in range(6):box(steel,sign*.054,.022,-.123+i*.04,.009,.026,.017)
finish('trim')
b.context.preferences.filepaths.save_version=0
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('city.blend'),compress=True)
with open('city.json','w') as stream:json.dump(library,stream,separators=(',',':'))
