"""Import the preview's baked mesh export as an editable Blender asset.
Usage: blender --background --python scripts/import_current_watch_blender.py -- INPUT_JSON OUTPUT_BLEND OUTPUT_GLB
"""
import bpy, sys, json, math, base64, tempfile
from pathlib import Path
from mathutils import Vector
args = sys.argv[sys.argv.index('--') + 1:]
source, blend_path, glb_path = map(Path, args[:3])
data = json.loads(source.read_text())
texture_dir = Path(tempfile.mkdtemp(prefix='omnitrix-textures-'))
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
collection = bpy.data.collections.new('Classic Omnitrix — current design')
bpy.context.scene.collection.children.link(collection)
material_cache = {}
for i, item in enumerate(data['meshes']):
    raw = item['positions']
    points = [(raw[j], -raw[j+2], raw[j+1]) for j in range(0, len(raw), 3)]
    indices = item.get('indices') or list(range(len(points)))
    faces = [tuple(indices[j:j+3]) for j in range(0, len(indices)-2, 3)]
    mesh = bpy.data.meshes.new(item.get('name') or f'Part {i+1:03}')
    mesh.from_pydata(points, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(mesh.name, mesh)
    collection.objects.link(obj)
    spec = item.get('material') or {}
    colors = item.get('colors')
    key = json.dumps([spec, bool(colors)], sort_keys=True)
    if key not in material_cache:
        material = bpy.data.materials.new(spec.get('name') or f'Finish {len(material_cache)+1:02}')
        material.use_nodes = True
        shader = material.node_tree.nodes.get('Principled BSDF')
        rgb = spec.get('color', [.2,.25,.2])
        alpha = spec.get('opacity', 1)
        material.diffuse_color = (*rgb[:3], alpha)
        shader.inputs['Base Color'].default_value = (*rgb[:3], alpha)
        shader.inputs['Metallic'].default_value = spec.get('metalness', 0)
        shader.inputs['Roughness'].default_value = spec.get('roughness', .65)
        shader.inputs['Alpha'].default_value = alpha
        emission = spec.get('emissive', [0,0,0])
        shader.inputs['Emission Color'].default_value = (*emission[:3], 1)
        shader.inputs['Emission Strength'].default_value = spec.get('emissiveIntensity', 1)
        if colors:
            vertex_color = material.node_tree.nodes.new('ShaderNodeVertexColor')
            vertex_color.layer_name = 'Finish'
            material.node_tree.links.new(vertex_color.outputs['Color'], shader.inputs['Base Color'])
        tex = spec.get('map')
        if tex and isinstance(tex, str) and tex.startswith('data:image/'):
            texture_path = texture_dir / f'current-watch-texture-{len(material_cache):02}.png'
            texture_path.write_bytes(base64.b64decode(tex.split(',',1)[1]))
            image = bpy.data.images.load(str(texture_path))
            image.pack()
            node = material.node_tree.nodes.new('ShaderNodeTexImage')
            node.image = image
            material.node_tree.links.new(node.outputs['Color'], shader.inputs['Base Color'])
        material_cache[key] = material
    mesh.materials.append(material_cache[key])
    if colors and len(colors) >= len(points)*3:
        color_layer = mesh.color_attributes.new(name='Finish', type='FLOAT_COLOR', domain='POINT')
        for vertex_index in range(len(points)):
            offset = vertex_index*3
            color_layer.data[vertex_index].color = (*colors[offset:offset+3], 1)
    uvs = item.get('uvs')
    if uvs and len(uvs) >= len(points)*2:
        layer = mesh.uv_layers.new(name='UVMap')
        for poly in mesh.polygons:
            for li in poly.loop_indices:
                vi = mesh.loops[li].vertex_index
                layer.data[li].uv = (uvs[vi*2], uvs[vi*2+1])
    for poly in mesh.polygons:
        poly.use_smooth = not spec.get('flatShading', False)
    obj['source'] = 'Current portfolio watch, baked from the interactive Three.js model'

scene = bpy.context.scene
scene.render.engine = 'BLENDER_EEVEE'
scene.render.resolution_x = scene.render.resolution_y = 1400
scene.render.resolution_percentage = 100
scene.world.color = (.025,.035,.025)
scene.world.use_nodes = True
scene.world.node_tree.nodes['Background'].inputs['Color'].default_value = (.035,.055,.04,1)
scene.world.node_tree.nodes['Background'].inputs['Strength'].default_value = .4
scene.view_settings.view_transform = 'Standard'
scene.view_settings.look = 'None'
points = [obj.matrix_world @ Vector(corner) for obj in collection.objects for corner in obj.bound_box]
low = Vector(tuple(min(p[i] for p in points) for i in range(3)))
high = Vector(tuple(max(p[i] for p in points) for i in range(3)))
center = (low + high) * .5
extent = max((high-low).x, (high-low).z)
def area(name, location, energy, size):
    light = bpy.data.lights.new(name, 'AREA')
    light.energy, light.shape, light.size = energy, 'DISK', size
    obj = bpy.data.objects.new(name, light)
    scene.collection.objects.link(obj)
    obj.location = center + Vector(location) * extent
    obj.rotation_euler = (center-obj.location).to_track_quat('-Z','Y').to_euler()
area('Soft key', (-.6,-1,1.2), 900, extent)
area('Soft fill', (.8,-.5,.3), 450, extent*.8)
area('Cuff rim', (.3,.7,.6), 600, extent*.7)
camera = bpy.data.cameras.new('Front comparison camera')
cam = bpy.data.objects.new(camera.name, camera)
scene.collection.objects.link(cam)
cam.location = center + Vector((0,-extent*2.8,0))
cam.rotation_euler = (center-cam.location).to_track_quat('-Z','Y').to_euler()
camera.type = 'ORTHO'
camera.ortho_scale = extent * 1.15
scene.camera = cam
for screen in bpy.data.screens:
    for area_space in screen.areas:
        if area_space.type == 'VIEW_3D':
            area_space.spaces.active.shading.color_type = 'MATERIAL'
scene.render.image_settings.file_format = 'PNG'
scene.render.film_transparent = False
bpy.ops.object.select_all(action='DESELECT')
for obj in collection.objects:
    obj.select_set(True)
blend_path.parent.mkdir(parents=True, exist_ok=True)
glb_path.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=str(blend_path))
bpy.ops.export_scene.gltf(filepath=str(glb_path), export_format='GLB', use_selection=True)
scene.render.filepath = str(blend_path.with_suffix('.png'))
bpy.ops.render.render(write_still=True)
print(f'WATCH_MODEL_READY {len(collection.objects)} parts | {blend_path} | {glb_path}')
