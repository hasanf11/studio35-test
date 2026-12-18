import bpy, sys, time
argv=sys.argv[sys.argv.index('--')+1:]
sc=bpy.context.scene
pr=bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type='OPTIX'; pr.get_devices()
for d in pr.devices: d.use=d.type=='OPTIX'
sc.cycles.device='GPU'; sc.cycles.samples=int(argv[3]); sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=0.02
sc.cycles.use_denoising=True
try: sc.cycles.denoiser='OPTIX'
except Exception: pass
try: sc.cycles.denoising_input_passes='RGB_ALBEDO_NORMAL'
except Exception: pass
sc.render.resolution_x=int(argv[1]); sc.render.resolution_y=int(argv[2]); sc.render.resolution_percentage=100
sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGB'; sc.render.image_settings.color_depth='8'; sc.render.image_settings.compression=15
sc.render.use_persistent_data=True
first=int(argv[5]); last=int(argv[6]); step=int(argv[4])
import os
for f in range(first,last+1,step):
    p=argv[0]%f
    if os.path.exists(p) and '--resume' in argv: continue
    t=time.time(); sc.frame_set(f, subframe=0.5); sc.render.filepath=p; bpy.ops.render.render(write_still=True)
    print('FRAME',f,round(time.time()-t,1),flush=True)
