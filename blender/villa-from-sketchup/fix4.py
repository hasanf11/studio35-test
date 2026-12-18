import bpy, sys
argv=sys.argv[sys.argv.index('--')+1:]; frames=[int(x) for x in argv]
sc=bpy.context.scene; w=sc.world.node_tree; N=w.nodes; L=w.links
bg=next(n for n in N if n.type=='BACKGROUND'); sky=next(n for n in N if n.type=='TEX_SKY')
if not N.get('LightSplit'):
    camcol=bg.inputs['Color'].links[0].from_socket
    lp=N.new('ShaderNodeLightPath')
    warm=N.new('ShaderNodeVectorMath'); warm.operation='MULTIPLY'; warm.inputs[1].default_value=(1.0,0.93,0.80)
    L.new(sky.outputs['Color'],warm.inputs[0])
    sp=N.new('ShaderNodeMix'); sp.name='LightSplit'; sp.data_type='RGBA'
    L.new(lp.outputs['Is Camera Ray'],sp.inputs['Factor']); L.new(warm.outputs[0],sp.inputs['A']); L.new(camcol,sp.inputs['B'])
    L.new(sp.outputs['Result'],bg.inputs['Color'])
bpy.ops.wm.save_mainfile()
if frames:
    pr=bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type='OPTIX'; pr.get_devices()
    for d in pr.devices: d.use=d.type=='OPTIX'
    sc.cycles.device='GPU'; sc.cycles.samples=24; sc.cycles.use_denoising=True
    sc.render.resolution_x=640; sc.render.resolution_y=360
    sc.render.image_settings.file_format='JPEG'; sc.render.image_settings.quality=92
    for fr in frames:
        sc.frame_set(fr); sc.render.filepath=bpy.path.abspath(f'//ld/f{fr:04d}.jpg'); bpy.ops.render.render(write_still=True)
print('FIX4 OK')
