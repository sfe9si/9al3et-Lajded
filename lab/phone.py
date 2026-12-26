"""Original freestanding street call box. Run in Blender in lab/."""
import bpy as b, math, os
b.ops.wm.read_factory_settings(use_empty=True)
def mat(name,c):
 m=b.data.materials.new(name);m.diffuse_color=(*c,1);return m
red=mat('vermilion',(.57,.034,.014));dark=mat('rubber',(.014,.021,.027));metal=mat('steel',(.34,.39,.42));lit=mat('glass',(.42,.91,.77))
def part(m,x,y,z,w,d,h,r=.01,angle=0):
 b.ops.mesh.primitive_cube_add(size=1,location=(x,y,z))
 o=b.context.object;o.dimensions=w,d,h
 b.ops.object.transform_apply(location=False,rotation=False,scale=True)
 o.rotation_euler[1]=angle
 o.data.materials.append(m)
 if r:
  bevel=o.modifiers.new('edge','BEVEL');bevel.width=r;bevel.segments=2
part(metal,0,0,.065,.52,.44,.13)
part(red,0,0,.53,.28,.23,.94,.03)
part(red,0,0,1.36,.65,.36,.83,.045)
part(red,0,-.06,1.8,.73,.52,.09,.03)
part(lit,0,-.235,1.758,.48,.09,.015)
part(metal,0,-.183,1.36,.54,.036,.67)
part(dark,.066,-.212,1.56,.31,.04,.14)
part(lit,.066,-.235,1.56,.26,.012,.087)
for i in range(12):part(dark,.055+(i%3-1)*.071,-.217,1.41-i//3*.063,.052,.038,.041,.004)
part(dark,-.17,-.253,1.38,.065,.062,.37,.02)
for h in (1.18,1.58):part(dark,-.17,-.25,h,.117,.12,.105,.024)
part(dark,.05,-.209,1.09,.16,.019,.023)
for i in range(10):
 a=math.pi*(i+.5)/10
 part(dark,-.07-.10*math.cos(a),-.25,1.12-.26*math.sin(a),.014,.014,.032+.055*abs(math.cos(a)),0,-math.atan2(.10*math.sin(a),.26*math.cos(a)))
# MCP detail pass
def legend(label,x,y,z,size,material):
 b.ops.object.text_add(location=(x,y,z),rotation=(math.pi/2,0,0))
 t=b.context.object.data
 t.body=label;t.align_x='CENTER';t.align_y='CENTER'
 t.size=size;t.extrude=.00045;t.resolution_u=3
 t.materials.append(material)
 b.ops.object.convert(target='MESH')
for i,digit in enumerate('123456789*0#'):
 legend(digit,.055+(i%3-1)*.071,-.237,1.41-i//3*.063,.031,metal)
legend('SFAX   07',.066,-.242,1.56,.047,dark)
for i in range(5):
 part(dark,.213,-.204,1.36-.019*i,.047,.009,.007,.002)
for x in (-.24,.24):
 for h in (1.055,1.665):
  b.ops.mesh.primitive_cylinder_add(vertices=12,radius=.009,depth=.005,location=(x,-.203,h),rotation=(math.pi/2,0,0))
  b.context.object.data.materials.append(dark)
  part(metal,x,-.206,h,.011,.001,.002,0,.45)
for o in list(b.context.scene.objects):
 b.context.view_layer.objects.active=o
 for mod in list(o.modifiers):b.ops.object.modifier_apply(modifier=mod.name)
b.ops.object.select_all(action='SELECT');b.ops.object.join()
b.ops.object.transform_apply(location=True,rotation=True,scale=True)
b.context.object.name='Bab Diwan - Dernier appel'
b.context.preferences.filepaths.save_version=0
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('cabine.blend'),compress=True)
b.ops.export_scene.gltf(filepath=os.path.abspath('phone.glb'),export_format='GLB',export_texcoords=False)
