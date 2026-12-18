# Rebuild Dayana's SketchUp model in Blender from the parsed pickle.
# usage: blender -b --factory-startup --python build_blend.py -- model.pkl mats_dir out.blend
import bpy, pickle, sys, os, re, math
import xml.etree.ElementTree as ET
from mathutils import Matrix, Vector
from mathutils.geometry import tessellate_polygon

argv = sys.argv[sys.argv.index('--') + 1:]
pkl, mats_dir, out = argv[:3]
D = pickle.load(open(pkl, 'rb'))
IN = 0.0254
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# ---------- materials ----------
NS = '{http://sketchup.google.com/schemas/sketchup/1.0/material}'
matcache = {}


def make_mat(mid):
    if mid in matcache:
        return matcache[mid]
    dname = D['mats'].get(mid)
    m = bpy.data.materials.new(dname or 'default')
    m.use_nodes = True
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    col = (0.8, 0.8, 0.8)
    tex = None
    sx = sy = 39.37
    alpha = 1.0
    avg = None
    lname = (dname or '').lower()
    xml = os.path.join(mats_dir, dname or '_', 'material.xml')
    if dname and os.path.exists(xml):
        try:
            r = ET.parse(xml).getroot().find(NS + 'material')
            col = tuple((int(r.get(k, 200)) / 255.0) ** 2.2 for k in ('colorRed', 'colorGreen', 'colorBlue'))
            if r.get('useTrans') == '1':
                alpha = float(r.get('trans', '1'))
            t = r.find(NS + 'texture')
            if t is not None and r.get('hasTexture') == '1':
                sx = float(t.get('xScale', 39.37)); sy = float(t.get('yScale', 39.37))
                if t.get('avgColor'):
                    a = int(t.get('avgColor'))
                    avg = tuple((((a >> sh) & 255) / 255.0) ** 2.2 for sh in (0, 8, 16))
                img = t.find(NS + 'images')
                if img is not None and len(img):
                    fn = img[0].get('file_name')
                    p = os.path.join(mats_dir, dname, fn)
                    if os.path.exists(p):
                        tex = p
        except Exception as e:
            print('mat xml fail', dname, e)
    b.inputs['Base Color'].default_value = (*col, 1)
    b.inputs['Roughness'].default_value = 0.6
    if tex:
        try:
            im = bpy.data.images.load(tex, check_existing=True)
            tn = nt.nodes.new('ShaderNodeTexImage'); tn.image = im
            tn.projection = 'BOX'; tn.projection_blend = 0.25
            tc = nt.nodes.new('ShaderNodeTexCoord')
            mp = nt.nodes.new('ShaderNodeMapping')
            mp.inputs['Scale'].default_value = (1 / max(sx * IN, 1e-3), 1 / max(sy * IN, 1e-3), 1 / max(sx * IN, 1e-3))
            nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
            nt.links.new(mp.outputs['Vector'], tn.inputs['Vector'])
            # SketchUp colorizes a texture toward the material colour: scale by colour / texture average
            src = tn.outputs['Color']
            if avg:
                fac = tuple(min(4.0, c / max(a, 1e-3)) for c, a in zip(col, avg))
                if max(abs(f - 1) for f in fac) > 0.06:
                    mul = nt.nodes.new('ShaderNodeVectorMath'); mul.operation = 'MULTIPLY'
                    mul.inputs[1].default_value = fac
                    nt.links.new(src, mul.inputs[0]); src = mul.outputs['Vector']
            nt.links.new(src, b.inputs['Base Color'])
        except Exception as e:
            print('tex fail', tex, e)
    glassy = alpha < 0.99 or any(k in lname for k in ('glass', 'glazing', 'translucent', 'vidrio', 'water'))
    if glassy:
        b.inputs['Transmission Weight'].default_value = 1.0
        b.inputs['Roughness'].default_value = 0.02
        b.inputs['IOR'].default_value = 1.45
        if 'water' in lname or 'pool' in lname:
            # read like Enscape's pool water: bright turquoise, glossy, not see-through
            b.inputs['Transmission Weight'].default_value = 0.0
            b.inputs['Base Color'].default_value = (0.10, 0.52, 0.62, 1)
            b.inputs['Roughness'].default_value = 0.04
            b.inputs['Coat Weight'].default_value = 1.0
    if any(k in lname for k in ('metal', 'alum', 'chrome', 'steel', 'brass', 'gold')):
        b.inputs['Metallic'].default_value = 0.9; b.inputs['Roughness'].default_value = 0.3
    matcache[mid] = m
    return m


# ---------- meshes ----------
def build_mesh(name, faces, inh):
    verts = []
    vidx = {}
    polys = []
    pmat = []
    slots = {}

    def vi(p):
        k = (round(p[0], 4), round(p[1], 4), round(p[2], 4))
        i = vidx.get(k)
        if i is None:
            i = len(verts); vidx[k] = i; verts.append((p[0] * IN, p[1] * IN, p[2] * IN))
        return i
    for fm, back, loops, flags, layer in faces:
        if flags and flags[0] & 1:
            continue
        mid = fm or inh or back
        s = slots.setdefault(mid, len(slots))
        if len(loops) == 1:
            idx = [vi(p) for p in loops[0]]
            # drop consecutive duplicates
            idx = [v for j, v in enumerate(idx) if v != idx[j - 1]]
            if len(idx) >= 3:
                polys.append(idx); pmat.append(s)
        else:
            vl = [[Vector(p) for p in lp] for lp in loops]
            try:
                tris = tessellate_polygon(vl)
            except Exception:
                tris = []
            flat = [p for lp in loops for p in lp]
            ids = [vi(p) for p in flat]
            for t in tris:
                tri = [ids[t[0]], ids[t[1]], ids[t[2]]]
                if len(set(tri)) == 3:
                    # keep the face's winding: compare with the outer loop normal
                    polys.append(tri); pmat.append(s)
    if not polys:
        return None
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], polys)
    for mid in sorted(slots, key=slots.get):
        me.materials.append(make_mat(mid))
    me.polygons.foreach_set('material_index', pmat)
    me.validate(clean_customdata=False)
    me.update()
    return me


def xf_matrix(x):
    w = x[12] if x[12] else 1.0
    return Matrix((
        (x[0] / w, x[3] / w, x[6] / w, x[9] * IN / w),
        (x[1] / w, x[4] / w, x[7] / w, x[10] * IN / w),
        (x[2] / w, x[5] / w, x[8] / w, x[11] * IN / w),
        (0, 0, 0, 1)))


import random, json
sys.path.insert(0, os.path.dirname(pkl))
import veg
rnd = random.Random(7)
vegc = bpy.data.collections.new('_veg'); scene.collection.children.link(vegc)
lib = veg.build_library(vegc)
bpy.context.view_layer.layer_collection.children['_veg'].exclude = True
PROXY = {
    'Evergreen Tree 077: Date Palm': 'date', 'Evergreen Tree 048: Palm': 'fan',
    'Asparagaceae 001: Agave': 'agave', 'Agave angustifolia 006': 'agave',
    'Hakonechloa macra Green Forest Grass 003': 'grass', 'Buxus sempervirens 005': 'buxus',
    'Bush 077: Dwarf Peppermint': 'bush',
}
REF = {'date': 7.4, 'fan': 2.6}

villa = bpy.data.collections.new('Villa'); scene.collection.children.link(villa)
plants = bpy.data.collections.new('Plants'); scene.collection.children.link(plants)
mesh_cache = {}
stats = {'meshes': 0, 'faces': 0, 'objects': 0}
counts = {}
lights = []


def local_bbox(did):
    d = D['defs'][did]
    lo = [1e18] * 3; hi = [-1e18] * 3
    for f in d['faces']:
        for lp in f[2]:
            for p in lp:
                for k in range(3):
                    lo[k] = min(lo[k], p[k] * IN); hi[k] = max(hi[k], p[k] * IN)
    return Vector(lo), Vector(hi)


def place(did, inh, M, depth=0):
    d = D['defs'].get(did)
    if d is None or depth > 40:
        return
    nm = d['name']
    if nm.startswith('Enscape.'):
        lights.append((nm, [list(r) for r in M]))
        return
    kind = PROXY.get(nm)
    if kind:
        lo, hi = local_bbox(did)
        # proxy size in world terms
        sc = M.to_scale()
        size = Vector(((hi.x - lo.x) * sc.x, (hi.y - lo.y) * sc.y, (hi.z - lo.z) * sc.z))
        bottom = M @ Vector(((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, lo.z))
        rot = Matrix.Rotation(rnd.uniform(0, 6.283), 4, 'Z')
        if kind in REF:
            s = size.z / REF[kind] * rnd.uniform(0.92, 1.08); S = Matrix.Diagonal((s, s, s, 1))
        elif kind == 'agave':
            s = max(size.x, size.y) * 0.95; S = Matrix.Diagonal((s, s, s, 1))
        elif kind == 'grass':
            s = max(size.x, size.y); S = Matrix.Diagonal((s, s, max(size.z, s * 0.5), 1))
        else:
            S = Matrix.Diagonal((size.x, size.y, size.z / 0.95, 1))
        e = bpy.data.objects.new(kind, None)
        e.instance_type = 'COLLECTION'; e.instance_collection = rnd.choice(lib[kind])
        e.matrix_world = Matrix.Translation(bottom) @ rot @ S
        plants.objects.link(e)
        counts[kind] = counts.get(kind, 0) + 1
        return
    key = (did, inh)
    if key not in mesh_cache:
        me = build_mesh((nm or 'def')[:50], d['faces'], inh)
        mesh_cache[key] = me
        if me:
            stats['meshes'] += 1
    me = mesh_cache[key]
    if me:
        ob = bpy.data.objects.new(me.name, me)
        ob.matrix_world = M
        villa.objects.link(ob)
        stats['objects'] += 1; stats['faces'] += len(me.polygons)
    for ins in d['inst']:
        if ins['flags'] and ins['flags'][0] & 1:
            continue
        place(ins['ref'], ins['mat'] or inh, M @ xf_matrix(ins['xf']), depth + 1)


for ins in D['root']['inst']:
    if ins['flags'] and ins['flags'][0] & 1:
        continue
    place(ins['ref'], ins['mat'], xf_matrix(ins['xf']))
print('PLANTS', counts, 'LIGHTS', len(lights))
json.dump(lights, open(os.path.join(os.path.dirname(pkl), 'lights.json'), 'w'))
# drop anything that sits entirely off site (the duplicate block north of the plot)
gone = 0
for ob in list(villa.objects):
    ys = [(ob.matrix_world @ Vector(c)).y for c in ob.bound_box]
    if min(ys) > 45:
        bpy.data.objects.remove(ob); gone += 1
print('OFFSITE removed', gone)
print('STATS', stats, 'materials', len(matcache))
bpy.ops.wm.save_as_mainfile(filepath=out, compress=False)
print('SAVED', out)
