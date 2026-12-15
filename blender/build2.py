# Stand-in villa v2: laid out from Dayana's renders so each photo stop has a matching camera.
#   r10 pool court   camera C10 looks west down a long pool to an arched pavilion, long wing on the right
#   r04 living room  camera C04 looks north at a walnut TV wall
#   r06 dining       camera C06 looks west along the wing: kitchen run right, court windows left
# Coordinates are three.js metres (x east, y up, z south); T() converts to Blender.
import bpy, bmesh, math
exec(open(bpy.path.abspath('//vh.py')).read())

# ---------- clear the old stand-in (keep materials, images and the palm mesh) ----------
for o in list(bpy.data.objects):
    if o.name.startswith(('V_', 'Icosphere')): bpy.data.objects.remove(o, do_unlink=True)
for c in ('Villa_Arch', 'Villa_Furniture', 'Villa_Garden', 'Villa_Palms'): coll(c)
A, F, X, P = (bpy.data.collections[c] for c in ('Villa_Arch', 'Villa_Furniture', 'Villa_Garden', 'Villa_Palms'))

def mat(name, color, rough=.6, metal=0, img=None):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    return m
M['blackMarble'] = mat('BlackMarble', (.03, .03, .03), .12)
M['leather'] = mat('TanLeather', (.42, .2, .08), .45)
M['greyFab'] = mat('GreyFabric', (.25, .23, .21), .95)
M['beigeFab'] = mat('BeigeFabric', (.62, .57, .5), .95)
M['tv'] = mat('Screen', (.01, .01, .012), .2)
M['tile'] = mat('PatternTile', (.62, .6, .55), .7)
M['wood'] = M['walnut']

FLOOR = .2          # interior floor level
WH = 3.0            # interior wall height (floor to ceiling)
EXT = 3.4           # outer walls rise to the parapet

def place(o, x0, z0, x1, z1, y=FLOOR):
    o.location = T((x0 + x1) / 2, y, (z0 + z1) / 2); o.rotation_euler.z = -math.atan2(z1 - z0, x1 - x0)

walls = []
def wall(x0, z0, x1, z1, h=WH, t=.3, m=None, arches=()):
    """straight wall, origin at its bottom centre; arches = [(offset along wall from its start, width, height)]"""
    L = math.hypot(x1 - x0, z1 - z0) + t
    me = bpy.data.meshes.new('w'); bm = bmesh.new()
    def cube(cx, cz, sx, sz):
        r = bmesh.ops.create_cube(bm, size=1)['verts']
        bmesh.ops.scale(bm, vec=(sx, t, sz), verts=r); bmesh.ops.translate(bm, vec=(cx, 0, cz), verts=r)
    if not arches:
        cube(0, h / 2, L, h)
    else:
        # wall split into piers + spandrels around each arched opening (semicircular head approximated in 8 steps)
        cuts = sorted((a - L / 2 + t / 2, w, ah) for a, w, ah in arches)
        x = -L / 2
        for cx, w, ah in cuts:
            if cx - w / 2 > x: cube((x + cx - w / 2) / 2, h / 2, cx - w / 2 - x, h)
            spring = ah - w / 2; n = 8
            for k in range(n):
                a0, a1 = math.pi * k / n, math.pi * (k + 1) / n
                xa, xb = cx - w / 2 * math.cos(a0), cx - w / 2 * math.cos(a1)
                ya = spring + w / 2 * min(math.sin(a0), math.sin(a1))
                cube((xa + xb) / 2, (ya + h) / 2, abs(xb - xa) + .002, h - ya)
            x = cx + w / 2
        if x < L / 2: cube((x + L / 2) / 2, h / 2, L / 2 - x, h)
    uvbox(bm); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(f'V_Wall_{len(walls):02d}', me); me.materials.append(m or M['plaster']); A.objects.link(o)
    place(o, x0, z0, x1, z1); walls.append(o); return o

glass = []
def glazing(x0, z0, x1, z1, h=WH, panes=None):
    L = math.hypot(x1 - x0, z1 - z0)
    me = bpy.data.meshes.new('g'); bm = bmesh.new()
    def cube(cx, cz, sx, sy, sz, mi):
        r = bmesh.ops.create_cube(bm, size=1)['verts']
        bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=r); bmesh.ops.translate(bm, vec=(cx, 0, cz), verts=r)
        for f in {f for v in r for f in v.link_faces}: f.material_index = mi
    cube(0, h / 2, L, .03, h, 0); cube(0, .03, L, .09, .06, 1); cube(0, h - .04, L, .09, .08, 1)
    n = panes or max(2, round(L / 1.8))
    for k in range(n + 1): cube(-L / 2 + L * k / n, h / 2, .06, .09, h, 1)
    uvbox(bm); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(f'V_Glass_{len(glass):02d}', me); me.materials.append(M['glass']); me.materials.append(M['frame']); A.objects.link(o)
    place(o, x0, z0, x1, z1); glass.append(o); return o

# ---------- plan ----------
# long wing (north of the court): x -15.5..17, z -12..-3 ; pavilion (west end of the court): x -15.5..-9.5, z -3..9.5
# court windows on the wing's south facade light the dining room (x -9.5..4) and living room (x 4..17)
wall(-15.5, -12, 17, -12, EXT)                                   # 00 north
wall(17, -12, 17, -3, EXT)                                       # 01 east end
wall(-15.5, -12, -15.5, 9.5, EXT)                                # 02 west (wing + pavilion)
wall(-15.5, 9.5, -9.5, 9.5, EXT)                                 # 03 pavilion south end
# pavilion east facade: three arches on the pool axis, solid ends
wall(-9.5, 9.5, -9.5, -3, EXT, arches=[(4.5, 2.4, 2.6), (7.7, 2.4, 2.6), (10.9, 2.4, 2.6)])   # 04
# wing south facade (to the court): arched doors west of the living room, glass to the dining room
wall(-9.5, -3, -7.5, -3, EXT)                                    # 05
glazing(-7.5, -3, 2.5, -3)                                        # dining windows
wall(2.5, -3, 6.7, -3, EXT, arches=[(2.1, 1.6, 2.6)])             # 06
wall(6.7, -3, 9, -3, EXT)                                        # 07
wall(9, -3, 17, -3, EXT)                                         # 08 (walnut front door under the porch)
# inside
wall(-9.5, -12, -9.5, -3)                                        # 09 dining back wall
wall(6.7, -12, 6.7, -6.5)                                        # 10 living-room side wall (left of the TV wall)

# floor slabs and roof
for i, (x0, z0, x1, z1) in enumerate([(-15.5, -12, 17, -3), (-15.5, -3, -9.5, 9.5)]):
    box_obj(f'V_Slab_{i}', x1 - x0 + .3, z1 - z0 + .3, FLOOR, M['floor'], loc=T((x0 + x1) / 2, 0, (z0 + z1) / 2), coll=A)
for i, (x0, z0, x1, z1) in enumerate([(-15.5, -12, 17, -3), (-15.5, -3, -9.5, 9.5)]):
    r = box_obj(f'V_Roof_{i}', x1 - x0 + .5, z1 - z0 + .5, .3, M['roof'], loc=T((x0 + x1) / 2, FLOOR + WH, (z0 + z1) / 2), coll=A)
    box_obj(f'V_Roof_{i}_ceiling', x1 - x0 - .3, z1 - z0 - .3, .02, bpy.data.materials.get('Ceiling') or M['roof'], loc=(0, 0, -.02), coll=A, parent=r)
roof1 = bpy.data.objects['V_Roof_1']
# pavilion roof: two timber pergolas and a small stair block (as in the render)
TOP = FLOOR + WH + .3
def on_roof(name, w, d, h, m, x, y, z):
    o = box_obj(name, w, d, h, m, loc=T(x, y, z), coll=A); wl = o.matrix_world.copy(); o.parent = roof1; o.matrix_world = wl; return o
for k, (x, z) in enumerate([(-12.6, 7.0), (-12.6, 0.6)]):
    w, d = 4.4, 3.4
    for s_ in range(8): on_roof(f'V_Roof_1_perg{k}_{s_}', .12, d, .14, M['oak'], x - w / 2 + .2 + s_ * (w - .4) / 7, TOP + 1.3, z)
    for cx in (-w / 2 + .1, w / 2 - .1):
        for cz in (-d / 2 + .1, d / 2 - .1): on_roof(f'V_Roof_1_post{k}_{cx:.1f}_{cz:.1f}', .14, .14, 1.3, M['oak'], x + cx, TOP, z + cz)
on_roof('V_Roof_1_block', 2.4, 2.2, 1.5, M['plaster'], -12.6, TOP, 3.8)
# parapets of the wing roof
r0 = bpy.data.objects['V_Roof_0']
box_obj('V_Roof_0_parapet_s', 32.8, .25, .5, M['plaster'], loc=(0, -4.6, .3), coll=A, parent=r0)
box_obj('V_Roof_0_screen', 14, .25, 1.1, M['plaster'], loc=(9, -4.6, .8), coll=A, parent=r0)

# ---------- court ----------
box_obj('V_Deck', 26, 12.5, .12, M['coping'], loc=T(3, 0, 3.4), coll=A, uvs=2.4)     # stone paving
cop = empty('V_Coping', T(1, 0, 1.1), A)
PL, PW = 17, 3.4
for n, (cx, cy, w, d) in enumerate([(0, PW / 2 + .15, PL + .6, .3), (0, -PW / 2 - .15, PL + .6, .3), (PL / 2 + .15, 0, .3, PW), (-PL / 2 - .15, 0, .3, PW)]):
    box_obj(f'V_Coping_{n}', w, d, .18, M['coping'], loc=(cx, cy, 0), coll=A, parent=cop)
box_obj('V_Coping_floor', PL, PW, .02, M['poolTile'], loc=(0, 0, .12), coll=A, parent=cop, uvs=2.0)
box_obj('V_Water', PL, PW, .04, M['water'], loc=T(1, .12, 1.1), coll=A)
box_obj('V_Ground', 140, 140, .01, M['lawn'], loc=(0, 0, -.01), coll=A, uvs=4)

# porch in front of the living room: timber canopy on two columns
por = empty('V_Extra_porch', T(10, FLOOR, -2.3), X)
box_obj('V_Extra_porch_roof', 7, 1.6, .16, M['oak'], loc=(0, 0, 2.55), coll=X, parent=por)
box_obj('V_Extra_porch_col', .55, .55, 2.55, M['plaster'], loc=(2.9, .3, 0), coll=X, parent=por)
box_obj('V_Extra_door', 1.4, .08, 2.5, M['wood'], loc=T(9.6, FLOOR, -2.86), coll=X)
# planters with agave-like shrubs, patterned tile pad between them
for n, (x, z, w, d) in enumerate([(11.7, 3.6, 3.4, 3.4), (11.7, -1.9, 3.4, 1.8), (6, 5.4, 5, 1.6), (13, 9, 3, 3)]):
    p = empty(f'V_Extra_planter{n}', T(x, 0, z), X)
    box_obj(f'V_Extra_planter{n}_p', w, d, .45, M['coping'], coll=X, parent=p)
    box_obj(f'V_Extra_planter{n}_s', w - .4, d - .4, .75, M['bush'], loc=(0, 0, .45), coll=X, parent=p, bevel=.2)
box_obj('V_Extra_tilepad', 3, 2.2, .14, M['tile'], loc=T(11.5, 0, .5), coll=X)
box_obj('V_Extra_hedge', 1.6, 16, 1.0, M['bush'], loc=T(16.5, 0, 0.5), coll=X, bevel=.3)
for n, z in enumerate((5.5, 7.5)):
    l = empty(f'V_Extra_lounger{n}', T(-3, .12, z), X); l.rotation_euler.z = math.pi / 2
    box_obj(f'V_Extra_lounger{n}_f', .7, 1.9, .3, M['oak'], coll=X, parent=l)
    box_obj(f'V_Extra_lounger{n}_c', .66, 1.9, .08, M['linen'], loc=(0, 0, .3), coll=X, parent=l, bevel=.03)
for n, (x0, z0, x1, z1) in enumerate([(-15.5, 20, 22, 20), (22, 20, 22, -12), (-15.5, 9.5, -15.5, 20)]):
    L = math.hypot(x1 - x0, z1 - z0)
    box_obj(f'V_Extra_wall{n}', L, .3, 1.6, M['plaster'], loc=T((x0 + x1) / 2, 0, (z0 + z1) / 2), rotz=-math.atan2(z1 - z0, x1 - x0), coll=X)

# palms
pm = bpy.data.meshes['PalmMesh_1']
for n, (x, z, h) in enumerate([(12.2, 3.0, 8.5), (11.0, -2.5, 7.5), (15.6, -2.2, 9), (-1, 12, 8), (4, 14, 7), (-6, 15, 8.5), (8, 11, 6.5), (-11, 13, 7.5), (0, 6.5, 7)]):
    o = bpy.data.objects.new(f'V_Palm_{n:02d}', pm); P.objects.link(o)
    o.location = T(x, 0, z); o.rotation_euler.z = n * 1.7; o.scale = (h / 8,) * 3

# ---------- living room (r04): TV wall on the north wall, camera looks north ----------
def furn(name, x, z, rot=0):
    g = empty(name, T(x, FLOOR, z), F); g.rotation_euler.z = rot; return g
def b(g, n, w, d, h, m, x=0, y=0, z=0, bev=0):
    return box_obj(f'{g.name}_{n}', w, d, h, m, loc=(x, y, z), coll=F, parent=g, bevel=bev)
g = furn('V_Furn_00', 9.8, -11.75)                # walnut TV wall, TV, marble console
b(g, 'panel', 6.2, .2, WH, M['wood'])
b(g, 'tv', 1.8, .06, 1.02, M['tv'], y=.14, z=.82)
b(g, 'console', 4.6, .45, .4, M['blackMarble'], y=.3, z=.0)
g = furn('V_Furn_01', 9.85, -10.7)                  # tufted ottoman
b(g, 'o', 1.8, .6, .42, M['leather'], bev=.06)
for i, (x, z, r) in enumerate([(7.9, -9.2, -.45), (11.8, -9.85, .45)]):       # two sculptural armchairs
    g = furn(f'V_Furn_0{2 + i}', x, z, r)
    b(g, 's', .9, .85, .42, M['greyFab'], bev=.12); b(g, 'b', .9, .25, .85, M['greyFab'], y=-.3, bev=.1)
g = furn('V_Furn_04', 9.7, -7.6)                  # black marble coffee table on a rug
b(g, 'rug', 4.8, 4.0, .015, M['rug'], y=-1.2)
b(g, 't', 2.0, 1.2, .4, M['blackMarble'])
g = furn('V_Furn_05', 7.4, -7.9, -math.pi / 2)     # left sofa facing the room
b(g, 'base', 2.6, 1.0, .42, M['beigeFab'], bev=.08); b(g, 'back', 2.6, .25, .8, M['beigeFab'], y=-.38, bev=.08)
g = furn('V_Furn_06', 12.4, -7.9, math.pi / 2)     # right sofa
b(g, 'base', 2.8, 1.1, .42, M['beigeFab'], bev=.15); b(g, 'back', 2.8, .3, .75, M['beigeFab'], y=-.4, bev=.12)
g = furn('V_Furn_07', 15.2, -11.4)                 # kitchen counter beyond the column
b(g, 'base', 3.2, .7, .9, M['wood']); b(g, 'top', 3.24, .74, .05, M['blackMarble'], z=.9); b(g, 'tall', 3.2, .4, 2.2, M['wood'], y=-.15, z=.95)
g = furn('V_Furn_08', 13.2, -11.6)                 # walnut column panel
b(g, 'c', .6, .6, WH, M['wood'])

# ---------- dining (r06): camera looks west, kitchen run on the right (north), windows left (south) ----------
g = furn('V_Furn_09', -5.4, -11.65)                # walnut kitchen run: base units, black top, tall units
b(g, 'base', 8.2, .62, .86, M['wood']); b(g, 'top', 8.24, .66, .05, M['blackMarble'], z=.86)
b(g, 'tall', 8.2, .38, 1.4, M['wood'], y=-.12, z=1.45)
g = furn('V_Furn_10', -5, -8.1)     # long dining table with ten chairs
b(g, 'top', 4.2, 1.15, .06, M['marble'], z=.72); b(g, 'base', 2.6, .3, .72, M['dark'])
for k in range(5):
    for sgn in (1, -1):
        c = empty(f'V_Furn_10_ch{k}{sgn}', (-1.7 + k * .85, sgn * .9, 0), F, g); c.rotation_euler.z = 0 if sgn < 0 else math.pi
        box_obj(f'V_Furn_10_ch{k}{sgn}_s', .52, .52, .48, M['greyFab'], coll=F, parent=c, bevel=.06)
        box_obj(f'V_Furn_10_ch{k}{sgn}_b', .52, .14, .9, M['greyFab'], loc=(0, -.22, 0), coll=F, parent=c, bevel=.05)
g = furn('V_Furn_11', -9.3, -7.5)                  # walnut slat feature on the back wall
b(g, 'slats', .1, 2.4, WH, M['wood'])
g = furn('V_Furn_12', -8.4, -9.0, -math.pi / 2)     # lounge seating at the far end
b(g, 'sofa', 2.6, .9, .7, M['beigeFab'], bev=.1)
print('walls', len(walls), 'glass', len(glass), 'objects', len([o for o in bpy.data.objects if o.name.startswith('V_')]))

# ---------- fine placement from the photo overlays (match.py) ----------
def mv(n, x, z, r=None, sx=None):
    o = bpy.data.objects[n]; o.location.x = x; o.location.y = -z
    if r is not None: o.rotation_euler.z = r
    if sx: o.scale.x = sx
mv('V_Furn_01', 9.5, -11.05)
mv('V_Furn_02', 7.3, -10.3, -.5); mv('V_Furn_03', 11.6, -10.3, .5)
mv('V_Furn_04', 9.6, -6.6); mv('V_Furn_05', 6.9, -6.6); mv('V_Furn_06', 12.9, -6.4)
mv('V_Furn_10', -3.2, -5.3, sx=1.15)
mv('V_Furn_09', -2.95, -11.65, sx=12.9 / 8.2)

# cameras matched to Dayana's renders, three.js coordinates [pos, target, vertical fov]
MATCH = {'court': ([20, 1.7, 0], [-10, 1.7, -0.5], 45),
         'living': ([9.65, 1.45, -4.65], [9.65, 1.2, -11.7], 50),
         'dining': ([4.0, 1.55, -7.2], [-9.5, 1.55, -7.8], 55)}
