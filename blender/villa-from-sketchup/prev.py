import bpy, sys
argv=sys.argv[sys.argv.index('--')+1:]
sc=bpy.context.scene
sc.render.engine='CYCLES'
pr=bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type='OPTIX'; pr.get_devices()
for d in pr.devices: d.use=d.type=='OPTIX'
sc.cycles.device='GPU'; sc.cycles.samples=int(argv[3]); sc.cycles.use_denoising=True
sc.render.resolution_x=int(argv[1]); sc.render.resolution_y=int(argv[2]); sc.render.resolution_percentage=100
sc.render.image_settings.file_format='JPEG'; sc.render.image_settings.quality=88
step=int(argv[4]); first=int(argv[5]) if len(argv)>5 else 1; last=int(argv[6]) if len(argv)>6 else sc.frame_end
for f in range(first,last+1,step):
    sc.frame_set(f); sc.render.filepath=argv[0]%f; bpy.ops.render.render(write_still=True)
