"""Build-up + walk-through animation on villa_scene.blend.
Act A (frames 1..A): plan view -> villa rises -> lands exactly on Enscape scene 11 (her V11).
Act B (A+1..A+B): from scene 11 down to the street, through the sliding gate, along the
drive, into the pool court -> lands exactly on Enscape scene 5 (her V5)."""
import bpy, sys, json, math
from mathutils import Vector, Matrix, Quaternion
argv = sys.argv[sys.argv.index('--') + 1:]
pages = json.load(open(argv[0])); out_blend = argv[1]
A, B = 150, 300
sc = bpy.context.scene
sc.frame_start, sc.frame_end = 1, A + B
sc.render.fps = 30

def page_cam(name):
    for p in pages:
        if p.get('cam') and p['strs'][0][1] == name:
            return p['cam']
def look_quat(fwd, up=Vector((0, 0, 1))):
    f = fwd.normalized(); r = f.cross(up).normalized(); u = r.cross(f)
    return Matrix(((r.x, u.x, -f.x), (r.y, u.y, -f.y), (r.z, u.z, -f.z))).to_quaternion()
def cam_of(c):
    e = Vector(c['eye']); t = Vector(c['tgt'])
    return e, look_quat(t - e, Vector(c['up'])), c['fov']
E11, Q11, F11 = cam_of(page_cam('Enscape scene 11'))
E5, Q5, F5 = cam_of(page_cam('Enscape scene 5'))
F5 = 60.0  # Enscape rendered V5 wider than the stored SketchUp lens; 60 deg lines up her architecture

def smooth(t): return t * t * (3 - 2 * t)
def ease(t): return 0.5 - 0.5 * math.cos(math.pi * min(max(t, 0), 1))
def catmull(pts, t):
    """centripetal-free uniform Catmull-Rom through pts, t in 0..1 by arc length"""
    n = len(pts) - 1
    # arc-length table
    samples = []
    tot = 0; prev = pts[0]
    def seg(i, u):
        p0 = pts[max(i - 1, 0)]; p1 = pts[i]; p2 = pts[i + 1]; p3 = pts[min(i + 2, n)]
        return 0.5 * ((2 * p1) + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u ** 3)
    for i in range(n):
        for k in range(40):
            q = seg(i, k / 40); tot += (q - prev).length; samples.append((tot, i, k / 40)); prev = q
    q = pts[-1]; tot += (q - prev).length; samples.append((tot, n - 1, 1.0))
    target = t * tot
    for s, i, u in samples:
        if s >= target:
            return seg(i, u)
    return pts[-1]

cam = bpy.data.objects.new('ShotCam', bpy.data.cameras.new('ShotCam'))
sc.collection.objects.link(cam); sc.camera = cam
cd = cam.data; cd.sensor_fit = 'VERTICAL'; cd.clip_start = 0.05; cd.clip_end = 2000
cam.rotation_mode = 'QUATERNION'

# ---------- Act A camera: top-down plan -> scene 11 ----------
_f = Q11 @ Vector((0, 0, -1)); heading = Vector((_f.x, _f.y, 0)).normalized()
centre = Vector((22.5, 0.0, 0))
top_eye = centre + Vector((0, 0, 66))
_ax = max([Vector((1, 0, 0)), Vector((-1, 0, 0)), Vector((0, 1, 0)), Vector((0, -1, 0))], key=lambda a: a.dot(heading))
top_q = look_quat(Vector((0, 0, -1)), _ax)            # plan view, square to the plot
mid = centre + Vector((22, -26, 55))
pathA = [top_eye, mid, E11]
for f in range(1, A + 1):
    t = (f - 1) / (A - 1)
    hold = 0.12                                         # hold the plan for a moment
    u = ease((t - hold) / (1 - hold)) if t > hold else 0.0
    cam.location = catmull(pathA, u) if u > 0 else top_eye
    cam.rotation_quaternion = top_q.slerp(Q11, smooth(u))
    cd.angle = math.radians(50 + (F11 - 50) * u)
    cam.keyframe_insert('location', frame=f); cam.keyframe_insert('rotation_quaternion', frame=f)
    cd.keyframe_insert('lens', frame=f)

# ---------- Act B camera: scene 11 -> street -> gate -> court -> scene 5 ----------
EYE = 1.62
pathB = [E11,
         Vector((60.5, -9.5, 6.5)),
         Vector((56.5, -3.6, 2.6)),
         Vector((52.0, -2.9, EYE)),      # on the street, facing the gate
         Vector((47.8, -3.0, EYE)),
         Vector((43.2, -3.0, EYE)),      # through the gate
         Vector((41.0, -2.3, EYE)),
         Vector((40.2, 0.0, 1.70)),
         Vector((39.8, 2.2, 1.66)),      # her scene 6 spot, looking into the court
         Vector((38.4, 2.95, 1.60)),     # between the palm and the hedge
         Vector((36.4, 3.6, 1.50)),
         Vector((34.0, 4.3, 1.38)),
         Vector((31.9, 3.6, 1.22)),
         E5]
looks = [  # (arc fraction, look-at point)
    (0.00, E11 + (Q11 @ Vector((0, 0, -10)))),
    (0.45, Vector((45.2, -3.0, 1.7))),
    (0.64, Vector((30.0, -1.0, 1.6))),
    (0.74, Vector((30.0, 6.0, 1.5))),
    (0.86, Vector((22.0, 9.0, 1.3))),
    (1.00, E5 + (Q5 @ Vector((0, 0, -10)))),
]
def look_at_t(t):
    for (a, pa), (b, pb) in zip(looks, looks[1:]):
        if t <= b:
            w = smooth((t - a) / (b - a)); return pa.lerp(pb, w)
    return looks[-1][1]
# time -> arc fraction: fast in the air, walking pace on the ground
_S = 400; _pts = [catmull(pathB, i / _S) for i in range(_S + 1)]
_tt = [0.0]
for i in range(_S):
    ds = (_pts[i + 1] - _pts[i]).length; z = (_pts[i].z + _pts[i + 1].z) / 2
    _tt.append(_tt[-1] + ds / (0.42 + 0.58 * min(max((z - 1.6) / 9.0, 0), 1)))
_tt = [x / _tt[-1] for x in _tt]
def arc_of_time(t):
    for i in range(_S):
        if _tt[i + 1] >= t:
            w = (t - _tt[i]) / max(_tt[i + 1] - _tt[i], 1e-9); return (i + w) / _S
    return 1.0
qprev = Q11
for k in range(1, B + 1):
    f = A + k
    t = k / B
    te = ease(t) * 0.35 + t * 0.65                     # soft start and stop
    u = arc_of_time(te)
    p = catmull(pathB, u)
    cam.location = p
    if k == B:
        q = Q5
    else:
        q = look_quat(look_at_t(u) - p)
        sway = math.sin(t * math.pi) ** 2 * min(max((1.9 - p.z) * 3, 0), 1)   # only when walking
        q = q @ Quaternion((0, 0, 1), 0.004 * sway * math.sin(f * 0.19))
        if t > 0.90:
            q = q.slerp(Q5, smooth((t - 0.90) / 0.10))
        if t < 0.08:
            q = Q11.slerp(q, smooth(t / 0.08))
    q.make_compatible(qprev); qprev = q
    cam.rotation_quaternion = q
    cd.angle = math.radians(F11 + (55 - F11) * smooth(min(t / 0.3, 1)) if t < 0.7 else 55 + (F5 - 55) * smooth((t - 0.7) / 0.3))
    cam.keyframe_insert('location', frame=f); cam.keyframe_insert('rotation_quaternion', frame=f)
    cd.keyframe_insert('lens', frame=f)
for fc in (cam.animation_data.action.fcurves if hasattr(cam.animation_data.action, 'fcurves') else []):
    for kp in fc.keyframe_points: kp.interpolation = 'LINEAR'

# ---------- sliding gate ----------
GATE0 = A + 1
for k in range(1, B + 1):
    sc.frame_set(A + k)
    if cam.matrix_world.translation.x < 53.5:
        GATE0 = A + k - 15; break
for k in range(1, B + 1):
    sc.frame_set(A + k)
    if cam.matrix_world.translation.x < 45.5:
        print('AT GATE', A + k); break
print('GATE0', GATE0)
for nm in ('Group#148', 'Group#148.001'):
    g = bpy.data.objects.get(nm)
    if g:
        base = g.location.copy() if g.parent is None else None
        M0 = g.matrix_world.copy()
        g.matrix_world = M0; g.keyframe_insert('location', frame=GATE0)
        g.matrix_world = Matrix.Translation((0, 4.7, 0)) @ M0; g.keyframe_insert('location', frame=GATE0 + 50)
        g.matrix_world = M0

# ---------- reveal shader (Act A) ----------
ng = bpy.data.node_groups.new('Reveal', 'ShaderNodeTree')
ng.interface.new_socket('Mask', in_out='OUTPUT', socket_type='NodeSocketFloat')
ng.interface.new_socket('Edge', in_out='OUTPUT', socket_type='NodeSocketFloat')
N = ng.nodes; L = ng.links
go = N.new('NodeGroupOutput'); geo = N.new('ShaderNodeNewGeometry'); sep = N.new('ShaderNodeSeparateXYZ')
L.new(geo.outputs['Position'], sep.inputs[0])
H = N.new('ShaderNodeValue'); H.name = 'H'; H.label = 'H'
# distance in plan from the reveal origin (the gate)
dx = N.new('ShaderNodeMath'); dx.operation = 'SUBTRACT'; L.new(sep.outputs[0], dx.inputs[0]); dx.inputs[1].default_value = 45.0
dy = N.new('ShaderNodeMath'); dy.operation = 'SUBTRACT'; L.new(sep.outputs[1], dy.inputs[0]); dy.inputs[1].default_value = -2.0
hx = N.new('ShaderNodeCombineXYZ'); L.new(dx.outputs[0], hx.inputs[0]); L.new(dy.outputs[0], hx.inputs[1])
ln = N.new('ShaderNodeVectorMath'); ln.operation = 'LENGTH'; L.new(hx.outputs[0], ln.inputs[0])
k = N.new('ShaderNodeMath'); k.operation = 'MULTIPLY'; L.new(ln.outputs['Value'], k.inputs[0]); k.inputs[1].default_value = 0.22
thr = N.new('ShaderNodeMath'); thr.operation = 'SUBTRACT'; L.new(H.outputs[0], thr.inputs[0]); L.new(k.outputs[0], thr.inputs[1])
fl = N.new('ShaderNodeMath'); fl.operation = 'MAXIMUM'; L.new(thr.outputs[0], fl.inputs[0]); fl.inputs[1].default_value = 0.2
d = N.new('ShaderNodeMath'); d.operation = 'SUBTRACT'; L.new(fl.outputs[0], d.inputs[0]); L.new(sep.outputs[2], d.inputs[1])  # >0 visible
m = N.new('ShaderNodeMath'); m.operation = 'GREATER_THAN'; L.new(d.outputs[0], m.inputs[0]); m.inputs[1].default_value = 0.0
L.new(m.outputs[0], go.inputs['Mask'])
e = N.new('ShaderNodeMapRange'); L.new(d.outputs[0], e.inputs[0]); e.inputs[1].default_value = 0.0; e.inputs[2].default_value = 0.12
e.inputs[3].default_value = 1.0; e.inputs[4].default_value = 0.0
L.new(e.outputs[0], go.inputs['Edge'])
# H keys: hold at the floor line, then sweep up and out
H.outputs[0].default_value = 0.05
Hk = [(1, 0.05), (int(A * 0.14), 0.05), (int(A * 0.86), 8.5 + 0.22 * 52), (A, 8.5 + 0.22 * 52)]
for fr, v in Hk:
    H.outputs[0].default_value = v; H.outputs[0].keyframe_insert('default_value', frame=fr)

CL = N.new('ShaderNodeValue'); CL.name = 'Clay'; CL.label = 'Clay'
ng.interface.new_socket('Clay', in_out='OUTPUT', socket_type='NodeSocketFloat')
L.new(CL.outputs[0], go.inputs['Clay'])
for fr, v in [(1, 1.0), (int(A * 0.55), 1.0), (int(A * 0.92), 0.0)]:
    CL.outputs[0].default_value = v; CL.outputs[0].keyframe_insert('default_value', frame=fr)
def clayify(nt, src, grp):
    cb = nt.nodes.new('ShaderNodeBsdfDiffuse'); cb.inputs['Color'].default_value = (0.80, 0.78, 0.75, 1)
    cm = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(grp.outputs['Clay'], cm.inputs[0]); nt.links.new(src, cm.inputs[1]); nt.links.new(cb.outputs[0], cm.inputs[2])
    return cm.outputs[0]
skip = {'PalmLeaf', 'FanLeaf', 'PalmTrunk', 'AgaveLeaf', 'GrassLeaf', 'Sand', 'buxus', 'bush'}
n = 0
for mat in bpy.data.materials:
    if not mat.use_nodes or any(mat.name.startswith(s) for s in skip): continue
    nt = mat.node_tree
    out = next((x for x in nt.nodes if x.type == 'OUTPUT_MATERIAL'), None)
    if not out or not out.inputs['Surface'].links: continue
    src = out.inputs['Surface'].links[0].from_socket
    grp = nt.nodes.new('ShaderNodeGroup'); grp.node_tree = ng
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value = (1.0, 0.62, 0.28, 1); em.inputs['Strength'].default_value = 3
    src = clayify(nt, src, grp)
    addE = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(grp.outputs['Edge'], addE.inputs[0]); nt.links.new(src, addE.inputs[1]); nt.links.new(em.outputs[0], addE.inputs[2])
    mix = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(grp.outputs['Mask'], mix.inputs[0]); nt.links.new(tr.outputs[0], mix.inputs[1]); nt.links.new(addE.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs['Surface'])
    n += 1
print('REVEAL mats', n)
for mat in bpy.data.materials:   # plants and ground: clay only, no reveal
    if not mat.use_nodes or not any(mat.name.startswith(x) for x in skip): continue
    nt = mat.node_tree
    out = next((x for x in nt.nodes if x.type == 'OUTPUT_MATERIAL'), None)
    if not out or not out.inputs['Surface'].links: continue
    grp = nt.nodes.new('ShaderNodeGroup'); grp.node_tree = ng
    nt.links.new(clayify(nt, out.inputs['Surface'].links[0].from_socket, grp), out.inputs['Surface'])
# after Act A, H keeps its last value (everything visible) -> the edge glow is gone since all z << H

# ---------- plants grow in Act A ----------
pl = bpy.data.collections.get('Plants')
for ob in pl.objects:
    M = ob.matrix_world.copy(); loc, rot, scl = M.decompose()
    dist = (Vector((loc.x, loc.y, 0)) - Vector((45, -2, 0))).length
    start = int(A * 0.30 + dist * 1.3); end = start + 26
    ob.scale = scl * 0.001; ob.keyframe_insert('scale', frame=1); ob.keyframe_insert('scale', frame=start)
    ob.scale = scl; ob.keyframe_insert('scale', frame=min(end, A - 2))

az, el = 290, 38
sun = bpy.data.objects['Sun']; sun.rotation_euler = (math.radians(90 - el), 0, math.radians(az))
sky = next(n for n in sc.world.node_tree.nodes if n.type == 'TEX_SKY')
sky.sun_elevation = math.radians(el); sky.sun_rotation = math.radians(az + 90)
sc.cycles.max_bounces = 6; sc.cycles.transparent_max_bounces = 16
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = -0.6
sc.render.use_persistent_data = True
bpy.ops.wm.save_as_mainfile(filepath=out_blend)
print('ANIM SAVED', A, B)
