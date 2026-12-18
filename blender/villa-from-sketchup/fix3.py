import bpy, sys
argv=sys.argv[sys.argv.index('--')+1:]; frames=[int(x) for x in argv]
sc=bpy.context.scene
g=bpy.data.materials['Glass_Basic_01']; b=next(n for n in g.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
lt=g.node_tree.nodes.get('LookTint')
if lt: g.node_tree.nodes.remove(lt)
b.inputs['Base Color'].default_value=(0.10,0.11,0.11,1); b.inputs['Roughness'].default_value=0.0; b.inputs['IOR'].default_value=1.52
b.inputs['Transmission Weight'].default_value=1.0
f=bpy.data.materials['_']; t=f.node_tree.nodes.get('LookTint')
if t: t.inputs[1].default_value=tuple(x*0.85 for x in t.inputs[1].default_value)
w=sc.world.node_tree; N=w.nodes; L=w.links
sky=next(n for n in N if n.type=='TEX_SKY')
if not N.get('SkyGrade'):
    mix=next(n for n in N if n.type=='MIX')
    m=N.new('ShaderNodeVectorMath'); m.name='SkyGrade'; m.operation='MULTIPLY'; m.inputs[1].default_value=(0.62,0.80,1.25)
    L.new(sky.outputs['Color'],m.inputs[0]); L.new(m.outputs[0],mix.inputs['A'])
    try: sky.aerosol_density=0.15
    except Exception: pass
bpy.ops.wm.save_mainfile()
pr=bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type='OPTIX'; pr.get_devices()
for d in pr.devices: d.use=d.type=='OPTIX'
sc.cycles.device='GPU'; sc.cycles.samples=24; sc.cycles.use_denoising=True
sc.render.resolution_x=640; sc.render.resolution_y=360
sc.render.image_settings.file_format='JPEG'; sc.render.image_settings.quality=92
for fr in (frames if "--nosave" in sys.argv else frames):
    sc.frame_set(fr); sc.render.filepath=bpy.path.abspath(f'//ld/f{fr:04d}.jpg'); bpy.ops.render.render(write_still=True)
print('FIX3 OK')
