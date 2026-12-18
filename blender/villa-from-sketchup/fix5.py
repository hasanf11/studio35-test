import bpy, sys
argv=sys.argv[sys.argv.index('--')+1:]; frames=[int(x) for x in argv]
sc=bpy.context.scene
for m in bpy.data.materials:
    if not m.use_nodes: continue
    for n in m.node_tree.nodes:
        if n.type=='BSDF_DIFFUSE':
            n.inputs['Color'].default_value=(0.55,0.51,0.46,1) if m.name=='Sand' else (0.68,0.64,0.59,1)
w_=bpy.data.materials['WATER']; nt=w_.node_tree; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED')
t=nt.nodes.get('LookTint')
if t: nt.nodes.remove(t)
b.inputs['Base Color'].default_value=(0.03,0.40,0.48,1); b.inputs['Coat Weight'].default_value=0.0
b.inputs['Roughness'].default_value=0.03
try: b.inputs['Specular IOR Level'].default_value=0.35
except KeyError: pass
f=bpy.data.materials['_'].node_tree.nodes.get('LookTint')
if f: f.inputs[1].default_value=tuple(x*0.85 for x in f.inputs[1].default_value)
w=sc.world.node_tree; N=w.nodes; L=w.links
g=N['SkyGrade']
if not N.get('HorizonMix'):
    tc=N.new('ShaderNodeTexCoord'); sep=N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'],sep.inputs[0])
    mr=N.new('ShaderNodeMapRange'); L.new(sep.outputs[2],mr.inputs[0]); mr.inputs[1].default_value=0.0; mr.inputs[2].default_value=0.4
    hm=N.new('ShaderNodeMix'); hm.name='HorizonMix'; hm.data_type='RGBA'
    L.new(mr.outputs[0],hm.inputs['Factor']); hm.inputs['A'].default_value=(1.10,0.96,0.86,1); hm.inputs['B'].default_value=(0.62,0.80,1.25,1)
    L.new(hm.outputs['Result'],g.inputs[1])
bpy.ops.wm.save_mainfile()
if frames:
    pr=bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type='OPTIX'; pr.get_devices()
    for d in pr.devices: d.use=d.type=='OPTIX'
    sc.cycles.device='GPU'; sc.cycles.samples=24; sc.cycles.use_denoising=True
    sc.render.resolution_x=640; sc.render.resolution_y=360
    sc.render.image_settings.file_format='JPEG'; sc.render.image_settings.quality=92
    for fr in frames:
        sc.frame_set(fr); sc.render.filepath=bpy.path.abspath(f'//ld/f{fr:04d}.jpg'); bpy.ops.render.render(write_still=True)
print('FIX5 OK')
