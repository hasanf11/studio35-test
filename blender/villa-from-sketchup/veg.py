# Procedural plants that stand in for Enscape's asset library, built as Blender collections.
import bpy, bmesh, math, random
from mathutils import Vector, Matrix, noise


def mat_leaf(name, base, var=0.15, trans=0.35):
    m = bpy.data.materials.get(name)
    if m:
        return m
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    info = nt.nodes.new('ShaderNodeObjectInfo')
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = (*[c * (1 - var) for c in base], 1)
    ramp.color_ramp.elements[1].color = (*[min(1, c * (1 + var)) for c in base], 1)
    nt.links.new(info.outputs['Random'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.55
    for k in ('Subsurface Weight',):
        pass
    if 'Transmission Weight' in b.inputs:
        pass
    # thin translucent leaves: mix with translucent bsdf
    out = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL')
    tr = nt.nodes.new('ShaderNodeBsdfTranslucent')
    nt.links.new(ramp.outputs['Color'], tr.inputs['Color'])
    mix = nt.nodes.new('ShaderNodeMixShader'); mix.inputs['Fac'].default_value = trans
    nt.links.new(b.outputs['BSDF'], mix.inputs[1]); nt.links.new(tr.outputs['BSDF'], mix.inputs[2])
    nt.links.new(mix.outputs['Shader'], out.inputs['Surface'])
    return m


def mat_trunk():
    m = bpy.data.materials.get('PalmTrunk')
    if m:
        return m
    m = bpy.data.materials.new('PalmTrunk'); m.use_nodes = True
    nt = m.node_tree; b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['UV'], sep.inputs['Vector'])
    # diamond leaf-base pattern: two crossing waves along (u,v)
    def wave(scale, a, bb):
        mth = nt.nodes.new('ShaderNodeMath'); mth.operation = 'MULTIPLY_ADD'
        return mth
    w = nt.nodes.new('ShaderNodeTexWave'); w.wave_type = 'BANDS'; w.bands_direction = 'DIAGONAL'
    w.inputs['Scale'].default_value = 3; w.inputs['Distortion'].default_value = 0.6
    w2 = nt.nodes.new('ShaderNodeTexWave'); w2.wave_type = 'BANDS'; w2.bands_direction = 'DIAGONAL'
    w2.inputs['Scale'].default_value = 3; w2.inputs['Distortion'].default_value = 0.6
    mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (2, 2.2, 1)
    mp2 = nt.nodes.new('ShaderNodeMapping'); mp2.inputs['Scale'].default_value = (-2, 2.2, 1)
    nt.links.new(tc.outputs['UV'], mp.inputs['Vector']); nt.links.new(tc.outputs['UV'], mp2.inputs['Vector'])
    nt.links.new(mp.outputs['Vector'], w.inputs['Vector']); nt.links.new(mp2.outputs['Vector'], w2.inputs['Vector'])
    mn = nt.nodes.new('ShaderNodeMath'); mn.operation = 'MINIMUM'
    nt.links.new(w.outputs['Fac'], mn.inputs[0]); nt.links.new(w2.outputs['Fac'], mn.inputs[1])
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = (0.22, 0.15, 0.09, 1); ramp.color_ramp.elements[1].color = (0.62, 0.50, 0.37, 1)
    ramp.color_ramp.elements[0].position = 0.15; ramp.color_ramp.elements[1].position = 0.6
    nt.links.new(mn.outputs['Value'], ramp.inputs['Fac']); nt.links.new(ramp.outputs['Color'], b.inputs['Base Color'])
    bump = nt.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.9; bump.inputs['Distance'].default_value = 0.05
    nt.links.new(mn.outputs['Value'], bump.inputs['Height']); nt.links.new(bump.outputs['Normal'], b.inputs['Normal'])
    b.inputs['Roughness'].default_value = 0.9
    return m


def new_obj(name, bm, mats, coll):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for m in mats:
        me.materials.append(m)
    ob = bpy.data.objects.new(name, me); coll.objects.link(ob)
    for p in me.polygons:
        p.use_smooth = True
    return ob


def tube(bm, pts, radii, seg=10, uv=None):
    """Tube along a polyline with UVs (u around, v along)."""
    rings = []
    for i, p in enumerate(pts):
        d = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        a = d.orthogonal().normalized(); b2 = d.cross(a)
        ring = [bm.verts.new(p + (a * math.cos(t) + b2 * math.sin(t)) * radii[i]) for t in [2 * math.pi * k / seg for k in range(seg)]]
        rings.append(ring)
    uvl = bm.loops.layers.uv.verify()
    L = sum((pts[i + 1] - pts[i]).length for i in range(len(pts) - 1))
    acc = [0]
    for i in range(len(pts) - 1):
        acc.append(acc[-1] + (pts[i + 1] - pts[i]).length)
    for i in range(len(rings) - 1):
        for k in range(seg):
            f = bm.faces.new((rings[i][k], rings[i][(k + 1) % seg], rings[i + 1][(k + 1) % seg], rings[i + 1][k]))
            us = (k / seg, (k + 1) / seg, (k + 1) / seg, k / seg)
            vs = (acc[i], acc[i], acc[i + 1], acc[i + 1])
            for lp, u, v in zip(f.loops, us, vs):
                lp[uvl].uv = (u, v)
    return rings


def date_palm(coll, seed, height=5.6):
    rnd = random.Random(seed)
    bm = bmesh.new()
    lean = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), 0)).normalized() * rnd.uniform(0.1, 0.45)
    n = 18
    pts = [lean * (t / n) ** 2 + Vector((0, 0, height * t / n)) for t in range(n + 1)]
    radii = [0.27 - 0.05 * (t / n) + (0.07 * (1 - t / 2) if t < 2 else 0) for t in range(n + 1)]
    tube(bm, pts, radii, seg=16)
    trunk = new_obj('palm_trunk', bm, [mat_trunk()], coll)
    top = pts[-1] + Vector((0, 0, 0.15))
    bm = bmesh.new()
    nf = 42
    for i in range(nf):
        ang = i * 2.39996 + rnd.uniform(-0.12, 0.12)
        tier = i / nf                      # 0 = young, upright; 1 = old, drooping
        rise = math.radians(65 - 80 * tier + rnd.uniform(-8, 8))
        L = rnd.uniform(2.9, 3.6) * (0.8 + 0.25 * math.sin(math.pi * min(1, tier + 0.2)))
        dirh = Vector((math.cos(ang), math.sin(ang), 0))
        sag = 0.9 + 1.3 * tier
        def rach(u):
            return top + dirh * (L * u * math.cos(rise)) + Vector((0, 0, L * u * math.sin(rise) - sag * u * u))
        segs = 16
        prev = rach(0)
        for st in range(1, segs + 1):
            u = st / segs
            cur = rach(u); tang = (cur - prev).normalized()
            side = tang.cross(Vector((0, 0, 1)))
            side = side.normalized() if side.length > 0.05 else Vector((1, 0, 0))
            upv = side.cross(tang).normalized()
            if u > 0.14:
                ll = 0.62 * math.sin(math.pi * min(1.0, (u - 0.08) / 0.95)) + 0.07
                for sgn in (-1, 1):
                    for j in (0.0, 0.34, 0.67):
                        base = prev.lerp(cur, j)
                        k = 0.5 if (int(j * 3) % 2 == 0) else -0.3     # alternating V
                        d = (side * sgn * 0.85 + tang * 0.5 + upv * k).normalized()
                        tip = base + d * ll * rnd.uniform(0.85, 1.12) + Vector((0, 0, -0.06 * ll))
                        w = tang * 0.028
                        mid = base.lerp(tip, 0.4) + upv * 0.012
                        v = [bm.verts.new(base - w), bm.verts.new(mid + w * 0.8), bm.verts.new(tip), bm.verts.new(mid - w * 0.8)]
                        bm.faces.new((v[0], v[3], v[2], v[1]))
            w = side * 0.03 * (1 - u * 0.7)
            v = [bm.verts.new(prev - w), bm.verts.new(prev + w), bm.verts.new(cur + w * 0.8), bm.verts.new(cur - w * 0.8)]
            bm.faces.new(v)
            prev = cur
    crown = new_obj('palm_crown', bm, [mat_leaf('PalmLeaf', (0.27, 0.34, 0.11), 0.22, 0.45)], coll)
    for p in crown.data.polygons:
        p.use_smooth = False
    return trunk, crown


def fan_palm(coll, seed, height=1.3, spread=1.0):
    """Fan palm: short boot-covered trunk, crown of split, pleated fans."""
    rnd = random.Random(seed)
    bm = bmesh.new()
    pts = [Vector((0, 0, height * t / 8)) for t in range(9)]
    tube(bm, pts, [0.24 - 0.03 * t / 8 for t in range(9)], seg=14)
    trunk = new_obj('fan_trunk', bm, [mat_trunk()], coll)
    top = pts[-1]
    bm = bmesh.new()
    nl = 30
    for i in range(nl):
        ang = i * 2.39996 + rnd.uniform(-.1, .1)
        el = math.radians(rnd.uniform(-15, 75))
        d = Vector((math.cos(ang) * math.cos(el), math.sin(ang) * math.cos(el), math.sin(el)))
        side = d.cross(Vector((0, 0, 1)))
        side = side.normalized() if side.length > .05 else Vector((1, 0, 0))
        nrm = side.cross(d).normalized()
        plen = rnd.uniform(0.7, 1.1) * spread
        stem = top + d * plen
        w = side * 0.018
        bm.faces.new([bm.verts.new(top - w), bm.verts.new(top + w), bm.verts.new(stem + w), bm.verts.new(stem - w)])
        R = 0.62 * spread * rnd.uniform(0.9, 1.1)
        nfing = 34
        for k in range(nfing):
            a0 = -2.2 + 4.4 * k / (nfing - 1)
            dd = (d * math.cos(a0) + side * math.sin(a0)).normalized()
            fold = nrm * (0.03 if k % 2 else -0.03)
            prev = [bm.verts.new(stem + dd * 0.08 - side * 0.0), None]
            pts2 = []
            for s2 in range(1, 5):
                u = s2 / 4
                droop = Vector((0, 0, -0.35 * R * u * u * (0.6 + abs(a0) * 0.3)))
                pts2.append(stem + dd * (0.08 + R * u) + fold * (1 - u) + droop)
            width = 0.045
            perp = dd.cross(nrm).normalized()
            last_l = bm.verts.new(stem + dd * 0.08 - perp * width * 0.5)
            last_r = bm.verts.new(stem + dd * 0.08 + perp * width * 0.5)
            for j, p in enumerate(pts2):
                ww = width * (1 - 0.8 * (j + 1) / 4)
                l = bm.verts.new(p - perp * ww * 0.5); r = bm.verts.new(p + perp * ww * 0.5)
                bm.faces.new((last_l, last_r, r, l))
                last_l, last_r = l, r
    crown = new_obj('fan_crown', bm, [mat_leaf('FanLeaf', (0.20, 0.31, 0.10), 0.25, 0.35)], coll)
    for p in crown.data.polygons:
        p.use_smooth = False
    return trunk, crown


def agave(coll, seed, size=1.4):
    rnd = random.Random(seed)
    bm = bmesh.new()
    nl = 28
    for i in range(nl):
        ang = i * 2.39996; t = i / nl
        el = 1.25 - 1.0 * t
        L = size * (0.35 + 0.35 * t) * rnd.uniform(0.9, 1.1)
        d = Vector((math.cos(ang) * math.cos(el), math.sin(ang) * math.cos(el), math.sin(el)))
        side = Vector((-math.sin(ang), math.cos(ang), 0))
        seg = 6
        prevL = prevR = None
        for s in range(seg + 1):
            u = s / seg
            p = d * L * u + Vector((0, 0, -0.15 * L * u * u * (1 - el)))
            w = 0.09 * size * (1 - u) ** 0.8 + 0.004
            cup = Vector((0, 0, 0.02))
            l = bm.verts.new(p - side * w + cup); r = bm.verts.new(p + side * w + cup)
            if prevL:
                bm.faces.new((prevL, prevR, r, l))
            prevL, prevR = l, r
    ob = new_obj('agave', bm, [mat_leaf('AgaveLeaf', (0.25, 0.36, 0.30), 0.15, 0.15)], coll)
    return ob


def grass(coll, seed, size=0.8):
    rnd = random.Random(seed)
    bm = bmesh.new()
    for i in range(260):
        ang = rnd.uniform(0, 6.283); r0 = rnd.uniform(0, size * 0.25)
        base = Vector((math.cos(ang) * r0, math.sin(ang) * r0, 0))
        out = Vector((math.cos(ang), math.sin(ang), 0))
        L = size * rnd.uniform(0.55, 0.95)
        side = Vector((-out.y, out.x, 0))
        prevL = prevR = None
        for s in range(6):
            u = s / 5
            p = base + out * L * 0.7 * u + Vector((0, 0, L * (u - 0.75 * u * u)))
            w = 0.008 * (1 - u) + 0.001
            l = bm.verts.new(p - side * w); r = bm.verts.new(p + side * w)
            if prevL:
                bm.faces.new((prevL, prevR, r, l))
            prevL, prevR = l, r
    return new_obj('grass', bm, [mat_leaf('GrassLeaf', (0.22, 0.38, 0.08), 0.2, 0.4)], coll)


def shrub(coll, seed, name='shrub', color=(0.08, 0.17, 0.05), leaves=4500, leafsize=0.05):
    """A leafy mass: an irregular blob covered with small leaf quads."""
    rnd = random.Random(seed)
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=3, radius=0.5)
    for v in bm.verts:
        n = v.co.normalized()
        v.co = n * (0.5 + 0.13 * noise.noise(n * 2.2 + Vector((seed, 0, 0))) + 0.05 * noise.noise(n * 6 + Vector((0, seed, 0))))
        v.co.z = v.co.z * 0.9 + 0.45
    bm.faces.ensure_lookup_table()
    faces = list(bm.faces)
    core = bmesh.new()
    leafbm = bmesh.new()
    for f in faces:
        core.faces.new([core.verts.new(v.co) for v in f.verts])
    area = sum(f.calc_area() for f in faces)
    for f in faces:
        k = int(leaves * f.calc_area() / area + rnd.random())
        vs = [v.co for v in f.verts]
        for _ in range(k):
            a, b = rnd.random(), rnd.random()
            if a + b > 1:
                a, b = 1 - a, 1 - b
            p = vs[0] + (vs[1] - vs[0]) * a + (vs[2] - vs[0]) * b
            n = f.normal + Vector((rnd.uniform(-.6, .6), rnd.uniform(-.6, .6), rnd.uniform(-.6, .6)))
            n.normalize()
            t = n.orthogonal().normalized(); bb = n.cross(t)
            ang = rnd.uniform(0, 6.283)
            t, bb = t * math.cos(ang) + bb * math.sin(ang), -t * math.sin(ang) + bb * math.cos(ang)
            s = leafsize * rnd.uniform(0.7, 1.3)
            p = p + n * 0.02
            q = [leafbm.verts.new(p + t * s), leafbm.verts.new(p + bb * s * 0.45), leafbm.verts.new(p - t * s), leafbm.verts.new(p - bb * s * 0.45)]
            leafbm.faces.new(q)
    bm.free()
    m = mat_leaf(name + 'Leaf', color, 0.25, 0.3)
    core_m = bpy.data.materials.get(name + 'Core') or bpy.data.materials.new(name + 'Core')
    core_m.diffuse_color = (*[c * 0.4 for c in color], 1)
    core_m.use_nodes = True
    next(n for n in core_m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Base Color'].default_value = (*[c * 0.6 for c in color], 1)
    a = new_obj(name + '_core', core, [core_m], coll)
    b = new_obj(name + '_leaves', leafbm, [m], coll)
    for p in b.data.polygons:
        p.use_smooth = False
    return a, b


def build_library(parent):
    lib = {}
    def make(key, fn, variants):
        cols = []
        for v in range(variants):
            c = bpy.data.collections.new(f'VEG_{key}_{v}')
            parent.children.link(c)
            fn(c, v)
            cols.append(c)
        lib[key] = cols
    make('date', lambda c, v: date_palm(c, 10 + v, 5.6), 5)
    make('fan', lambda c, v: fan_palm(c, 20 + v, 1.3, 1.0), 3)
    make('agave', lambda c, v: agave(c, 30 + v, 1.0), 3)
    make('grass', lambda c, v: grass(c, 40 + v, 1.0), 3)
    make('buxus', lambda c, v: shrub(c, 50 + v, 'buxus', (0.10, 0.20, 0.05), 7000, 0.03), 3)
    make('bush', lambda c, v: shrub(c, 60 + v, 'bush', (0.13, 0.24, 0.07), 6000, 0.04), 3)
    return lib
