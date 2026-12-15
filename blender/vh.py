# helpers for the Studio 35 stand-in villa (exec'd at the top of each Blender call)
import bpy, bmesh, math
from mathutils import Vector
sc = bpy.context.scene
MN = dict(plaster='Plaster', roof='RoofSlab', floor='Travertine', deck='Deck', coping='Coping', poolTile='PoolTile',
          water='Water', glass='Glass', frame='Frame', lawn='Lawn', sand='Sand', trunk='Trunk', frond='Frond',
          linen='Linen', oak='Oak', walnut='Walnut', marble='Marble', brass='Brass', rug='Rug', dark='Charcoal',
          pot='Planter', bush='Shrub', lamp='LampGlow')
M = {k: bpy.data.materials.get(v) for k, v in MN.items()}

def T(x, y, z):  # three.js -> blender
    return Vector((x, -z, y))

def uvbox(bm, s=1.2):
    uv = bm.loops.layers.uv.verify()
    bm.normal_update()
    for f in bm.faces:
        n = f.normal; a = max(range(3), key=lambda i: abs(n[i]))
        for l in f.loops:
            c = l.vert.co
            u, v = [(c.y, c.z), (c.x, c.z), (c.x, c.y)][a]
            l[uv].uv = (u / s, v / s)

def coll(name):
    c = bpy.data.collections.get(name) or bpy.data.collections.new(name)
    if c.name not in sc.collection.children: sc.collection.children.link(c)
    return c

def box_obj(name, w, d, h, m, loc=(0, 0, 0), rotz=0, uvs=1.2, coll=None, parent=None, bevel=0):
    """w along X, d along Y, h up; origin at bottom centre"""
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=(w, d, h), verts=bm.verts); bmesh.ops.translate(bm, vec=(0, 0, h / 2), verts=bm.verts)
    if bevel:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=3, affect='EDGES', profile=.5)
    uvbox(bm, uvs); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = bool(bevel)
    o = bpy.data.objects.new(name, me); o.data.materials.append(m)
    o.location = loc; o.rotation_euler.z = rotz
    (coll or sc.collection).objects.link(o)
    if parent: o.parent = parent
    return o

def empty(name, loc, c, parent=None):
    o = bpy.data.objects.new(name, None); o.location = loc; c.objects.link(o)
    if parent: o.parent = parent
    return o
