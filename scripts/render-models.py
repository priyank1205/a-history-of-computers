# Run with blender --background --python scripts/render-models.py -- /tmp/computing-model-review
import bpy,json,math,sys,os
from mathutils import Matrix,Vector
folder=sys.argv[sys.argv.index('--')+1]
files=json.load(open(os.path.join(folder,'manifest.json')))
conv=Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)))
for file in files:
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
 data=json.load(open(file));mats={};geos={}
 for key,entry in data['materials'].items():
  m=bpy.data.materials.new(key);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*entry['color'],1);p.inputs['Metallic'].default_value=entry['metalness'];p.inputs['Roughness'].default_value=entry['roughness']
  if entry['opacity']<.6:p.inputs['Transmission Weight'].default_value=.75;p.inputs['Alpha'].default_value=.32
  p.inputs['Emission Color'].default_value=(*entry['emissive'],1);p.inputs['Emission Strength'].default_value=entry['emissiveIntensity']
  mats[key]=m
 for key,entry in data['geometries'].items():
  pos=entry['p'];verts=[pos[i:i+3] for i in range(0,len(pos),3)];idx=entry['i'] or list(range(len(verts)));faces=[idx[i:i+3] for i in range(0,len(idx),3)];mesh=bpy.data.meshes.new(key);mesh.from_pydata(verts,[],faces);mesh.update()
  for p in mesh.polygons:p.use_smooth=True
  if entry['n']:
   try:mesh.normals_split_custom_set_from_vertices([entry['n'][i:i+3] for i in range(0,len(entry['n']),3)])
   except:pass
  geos[key]=mesh
 actual=[]
 for entry in data['objects']:
  matrix=conv@Matrix([entry['matrix'][i::4] for i in range(4)])
  if entry['text']:
   curve=bpy.data.curves.new('print','FONT');curve.body=entry['text'];curve.align_x='CENTER';curve.align_y='CENTER';obj=bpy.data.objects.new('print',curve);bpy.context.collection.objects.link(obj);bpy.context.view_layer.update();sx=1/max(obj.dimensions.x,.001);sy=1/max(obj.dimensions.y,.001);obj.matrix_world=matrix@Matrix.Diagonal((sx,sy,1,1));curve.materials.append(mats[entry['material']]);actual.append(obj);continue
  obj=bpy.data.objects.new('part',geos[entry['geometry']]);bpy.context.collection.objects.link(obj);obj.matrix_world=matrix
  if not obj.data.materials:obj.data.materials.append(mats[entry['material']])
  obj.material_slots[0].link='OBJECT';obj.material_slots[0].material=mats[entry['material']];actual.append(obj)
 bpy.context.view_layer.update();corners=[o.matrix_world@Vector(c) for o in actual for c in o.bound_box];lo=Vector(tuple(min(v[a] for v in corners) for a in range(3)));hi=Vector(tuple(max(v[a] for v in corners) for a in range(3)));center=(lo+hi)/2;size=hi-lo
 bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,lo.z-.018));floor=bpy.context.object;material=bpy.data.materials.new('gallery');material.diffuse_color=(.72,.76,.68,1);material.use_nodes=True;material.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(.72,.76,.68,1);material.node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value=.83;floor.data.materials.append(material)
 bpy.ops.object.camera_add();camera=bpy.context.object;angle=.34;elev=.65 if data['id'] in ['binary','slide-rule','planar','accelerator','param','chip4004'] else .34
 camera.data.type='PERSP';camera.data.lens=44
 radius=max(size.length/2,.7);direction=Vector((math.sin(angle)*math.cos(elev),-math.cos(angle)*math.cos(elev),math.sin(elev)));camera.location=center+direction*radius*3.6;camera.rotation_euler=(center-camera.location).to_track_quat('-Z','Y').to_euler();bpy.context.scene.camera=camera
 for location,power,scale,color in [((-4,-5,8),1300,5,(1,.86,.67)),((5,3,6),1600,4,(.78,.89,1)),((0,-1,8),600,3,(1,1,1))]:
  bpy.ops.object.light_add(type='AREA',location=location);light=bpy.context.object;light.data.energy=power;light.data.shape='DISK';light.data.size=scale;light.data.color=color;light.rotation_euler=(center-light.location).to_track_quat('-Z','Y').to_euler()
 scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=20;scene.cycles.use_denoising=True;scene.world.color=(.45,.48,.41);scene.render.resolution_x=800;scene.render.resolution_y=600;scene.render.resolution_percentage=100;scene.render.image_settings.file_format='PNG';scene.render.filepath=os.path.join(folder,data['id']+'.png');scene.view_settings.view_transform='AgX';scene.render.film_transparent=False
 bpy.ops.render.render(write_still=True);print('MODEL_RENDERED '+data['id'],flush=True)
