# Turn the rebuilt SketchUp model into a render scene: plants, ground, sky and sun.
import bpy, sys, os, math, random
from mathutils import Vector, Matrix
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) if '__file__' in dir() else '')
argv = sys.argv[sys.argv.index('--') + 1:]
sys.path.insert(0, argv[0])
import veg
out = argv[1]
scene = bpy.context.scene
rnd = random.Random(7)

# ground beyond the plot
me = bpy.data.meshes.new('Ground')
me.from_pydata([(-400, -400, -0.36), (400, -400, -0.36), (400, 400, -0.36), (-400, 400, -0.36)], [], [(0, 1, 2, 3)])
g = bpy.data.objects.new('Ground', me); scene.collection.objects.link(g)
gm = bpy.data.materials.new('Sand'); gm.use_nodes = True
b = next(n for n in gm.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
b.inputs['Base Color'].default_value = (0.55, 0.38, 0.27, 1); b.inputs['Roughness'].default_value = 0.95
me.materials.append(gm)

# sky and sun
w = bpy.data.worlds.new('Sky'); scene.world = w; w.use_nodes = True
nt = w.node_tree; bg = next(n for n in nt.nodes if n.type == 'BACKGROUND')
sky = nt.nodes.new('ShaderNodeTexSky')
try: sky.sky_type = 'MULTIPLE_SCATTERING'
except TypeError: pass
for a, v in (('sun_disc', False), ('sun_elevation', math.radians(38)), ('sun_rotation', math.radians(250)), ('air_density', 1.0), ('aerosol_density', 0.6)):
    if hasattr(sky, a): setattr(sky, a, v)
nt.links.new(sky.outputs['Color'], bg.inputs['Color']); bg.inputs['Strength'].default_value = 0.26
sun = bpy.data.objects.new('Sun', bpy.data.lights.new('Sun', 'SUN')); scene.collection.objects.link(sun)
sun.data.energy = 5.0; sun.data.angle = math.radians(1.2); sun.data.color = (1.0, 0.87, 0.70)
import json
bpy.ops.wm.save_as_mainfile(filepath=out, compress=False)
print('SAVED')
