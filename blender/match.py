# Camera matching: render the stand-in villa from a three.js-style camera and blend it over one of Dayana's renders.
import bpy, math, os, numpy as np
from mathutils import Vector
sc = bpy.context.scene
ROOT = bpy.path.abspath('//')
SRC = os.path.join(ROOT, '..', 'src')

def T(x, y, z):
    return Vector((x, -z, y))

def set_cam(pos, tgt, vfov):
    cam = sc.camera
    cam.location = T(*pos); d = T(*tgt) - cam.location
    cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    cam.data.sensor_fit = 'VERTICAL'; cam.data.angle = math.radians(vfov)
    cam.data.shift_x = cam.data.shift_y = 0
    cam.data.clip_start = .05

def compare(photo, out, pos, tgt, vfov, alpha=.5, w=800):
    set_cam(pos, tgt, vfov)
    r = sc.render; old = (r.engine, r.resolution_x, r.resolution_y, r.filepath)
    r.engine = 'BLENDER_WORKBENCH'; r.resolution_x, r.resolution_y = w, round(w * 9 / 16); r.resolution_percentage = 100
    sh = sc.display.shading; sh.light = 'STUDIO'; sh.color_type = 'MATERIAL'; sh.show_object_outline = True; sh.show_cavity = True
    tmp = os.path.join(ROOT, '_match_tmp.png'); r.filepath = tmp
    bpy.ops.render.render(write_still=True)
    r.engine, r.resolution_x, r.resolution_y, r.filepath = old
    a = bpy.data.images.load(tmp); b = bpy.data.images.load(os.path.join(SRC, photo))
    b.scale(a.size[0], a.size[1])
    A = np.array(a.pixels[:], np.float32).reshape(a.size[1], a.size[0], 4)
    B = np.array(b.pixels[:], np.float32).reshape(b.size[1], b.size[0], 4)
    # model edges drawn in teal over the photo so lines can be compared
    g = A[..., :3].mean(-1); e = np.zeros_like(g)
    e[1:-1, 1:-1] = np.abs(g[2:, 1:-1] - g[:-2, 1:-1]) + np.abs(g[1:-1, 2:] - g[1:-1, :-2])
    m = np.clip(e * 4, 0, 1)[..., None]
    C = B.copy(); C[..., :3] = B[..., :3] * (1 - alpha) + A[..., :3] * alpha
    C[..., :3] = C[..., :3] * (1 - m) + np.array([0, 1, 1]) * m
    img = bpy.data.images.new('cmp', a.size[0], a.size[1]); img.pixels.foreach_set(C.ravel())
    img.filepath_raw = os.path.join(ROOT, out); img.file_format = 'PNG'; img.save()
    for i in (a, b, img): bpy.data.images.remove(i)
    return os.path.join(ROOT, out)
