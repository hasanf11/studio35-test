"""Look pass on villa_anim.blend -> villa_anim2.blend.
args: -- in_tints.json (material -> rgb multiplier, may be {}) out.blend [render frames...]"""
import bpy, sys, json, math
argv=sys.argv[sys.argv.index('--')+1:]
tints=json.load(open(argv[0])); out=argv[1]; frames=[int(x) for x in argv[2:]]
sc=bpy.context.scene

def tint(m, rgb):
    nt=m.node_tree; b=next((n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'),None)
    if not b: return
    s=b.inputs['Base Color']
    if s.is_linked:
        lk=s.links[0]; src=lk.from_socket
        mul=nt.nodes.get('LookTint')
        if mul is None:
            mul=nt.nodes.new('ShaderNodeVectorMath'); mul.name='LookTint'; mul.operation='MULTIPLY'
            mul.inputs[1].default_value=(1,1,1)
            nt.links.new(src,mul.inputs[0]); nt.links.new(mul.outputs[0],s)
        mul.inputs[1].default_value=tuple(a*c for a,c in zip(mul.inputs[1].default_value,rgb))
    else:
        c=s.default_value; s.default_value=(min(c[0]*rgb[0],1),min(c[1]*rgb[1],1),min(c[2]*rgb[2],1),1)

if not sc.get('look_v2'):
    sc['look_v2']=1
    # warm, strong desert sun; deeper blue sky with soft clouds
    sun=bpy.data.objects['Sun']; sun.data.energy=6.5; sun.data.color=(1.0,0.80,0.60); sun.data.angle=math.radians(1.2)
    w=sc.world.node_tree; N=w.nodes; L=w.links
    sky=next(n for n in N if n.type=='TEX_SKY'); bg=next(n for n in N if n.type=='BACKGROUND')
    try: sky.aerosol_density=0.35
    except Exception: pass
    try: sky.air_density=1.3
    except Exception: pass
    bg.inputs['Strength'].default_value=0.20
    # clouds: project view direction onto a plane high above, noise -> white, only above horizon
    tc=N.new('ShaderNodeTexCoord'); sep=N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'],sep.inputs[0])
    dz=N.new('ShaderNodeMath'); dz.operation='MAXIMUM'; L.new(sep.outputs[2],dz.inputs[0]); dz.inputs[1].default_value=0.02
    px=N.new('ShaderNodeMath'); px.operation='DIVIDE'; L.new(sep.outputs[0],px.inputs[0]); L.new(dz.outputs[0],px.inputs[1])
    py=N.new('ShaderNodeMath'); py.operation='DIVIDE'; L.new(sep.outputs[1],py.inputs[0]); L.new(dz.outputs[0],py.inputs[1])
    cmb=N.new('ShaderNodeCombineXYZ'); L.new(px.outputs[0],cmb.inputs[0]); L.new(py.outputs[0],cmb.inputs[1])
    nz=N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=1.1; nz.inputs['Detail'].default_value=8; nz.inputs['Roughness'].default_value=0.55
    L.new(cmb.outputs[0],nz.inputs['Vector'])
    cr=N.new('ShaderNodeMapRange'); L.new(nz.outputs['Fac'],cr.inputs[0]); cr.inputs[1].default_value=0.52; cr.inputs[2].default_value=0.72
    hz=N.new('ShaderNodeMapRange'); L.new(sep.outputs[2],hz.inputs[0]); hz.inputs[1].default_value=0.03; hz.inputs[2].default_value=0.25
    cm=N.new('ShaderNodeMath'); cm.operation='MULTIPLY'; L.new(cr.outputs[0],cm.inputs[0]); L.new(hz.outputs[0],cm.inputs[1])
    cm2=N.new('ShaderNodeMath'); cm2.operation='MULTIPLY'; L.new(cm.outputs[0],cm2.inputs[0]); cm2.inputs[1].default_value=0.85
    mix=N.new('ShaderNodeMix'); mix.data_type='RGBA'; mix.blend_type='MIX'
    L.new(cm2.outputs[0],mix.inputs['Factor']); L.new(sky.outputs['Color'],mix.inputs['A'])
    mix.inputs['B'].default_value=(9.0,8.6,8.2,1)   # sunlit cloud radiance (sky tex units)
    L.new(mix.outputs['Result'],bg.inputs['Color'])
    # base material corrections the model needs (Enscape tints she set are not in the .skp)
    base={'WATER':None,'Glass_Basic_01':None}
    w_=bpy.data.materials.get('WATER')
    if w_:
        b=next(n for n in w_.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value=(0.16,0.62,0.66,1)
    sc.view_settings.look='AgX - Base Contrast' if 'AgX - Base Contrast' in [i.identifier for i in bpy.types.ColorManagedViewSettings.bl_rna.properties['look'].enum_items] else sc.view_settings.look
    sc.view_settings.exposure=-0.35
for n,rgb in tints.items():
    m=bpy.data.materials.get(n)
    if m and m.use_nodes: tint(m,rgb)
bpy.ops.wm.save_as_mainfile(filepath=out)
if frames:
    pr=bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type='OPTIX'; pr.get_devices()
    for d in pr.devices: d.use=d.type=='OPTIX'
    sc.cycles.device='GPU'; sc.cycles.samples=24; sc.cycles.use_denoising=True
    sc.render.resolution_x=640; sc.render.resolution_y=360
    sc.render.image_settings.file_format='JPEG'; sc.render.image_settings.quality=92
    for f in frames:
        sc.frame_set(f); sc.render.filepath=bpy.path.abspath(f'//ld/f{f:04d}.jpg'); bpy.ops.render.render(write_still=True)
print('LOOKDEV OK')
