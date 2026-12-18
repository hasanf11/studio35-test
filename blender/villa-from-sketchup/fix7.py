import bpy
from mathutils import Vector
n=0
for ob in bpy.data.objects:
    if ob.type=='MESH' and ob.data.materials and ob.data.materials[0] and ob.data.materials[0].name=='Sand':
        cs=[ob.matrix_world @ Vector(c) for c in ob.bound_box]
        if max(c.x for c in cs)-min(c.x for c in cs) > 300:
            ob.scale=(ob.scale.x*40, ob.scale.y*40, ob.scale.z); n+=1
            print('ground', ob.name, ob.location[:])
bpy.ops.wm.save_mainfile(); print('FIX7 OK', n)
