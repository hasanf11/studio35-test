import bpy
m=bpy.data.materials['PalmTrunk']; nt=m.node_tree; N=nt.nodes; L=nt.links
if not N.get('TrunkNoise'):
    tc=next(n for n in N if n.type=='TEX_COORD')
    nz=N.new('ShaderNodeTexNoise'); nz.name='TrunkNoise'; nz.inputs['Scale'].default_value=9; nz.inputs['Detail'].default_value=10; nz.inputs['Roughness'].default_value=0.65
    L.new(tc.outputs['UV'],nz.inputs['Vector'])
    off=N.new('ShaderNodeVectorMath'); off.operation='MULTIPLY_ADD'
    L.new(nz.outputs['Color'],off.inputs[0]); off.inputs[1].default_value=(0.10,0.10,0.0); L.new(tc.outputs['UV'],off.inputs[2])
    for mp in [n for n in N if n.type=='MAPPING']: L.new(off.outputs[0],mp.inputs['Vector'])
    ramp=next(n for n in N if n.type=='VALTORGB')
    ramp.color_ramp.elements[0].color=(0.20,0.14,0.09,1); ramp.color_ramp.elements[1].color=(0.55,0.45,0.33,1)
    ramp.color_ramp.elements[0].position=0.05; ramp.color_ramp.elements[1].position=0.75
    # fibre streaks + grime
    nz2=N.new('ShaderNodeTexNoise'); nz2.inputs['Scale'].default_value=40; nz2.inputs['Detail'].default_value=6
    mp3=N.new('ShaderNodeMapping'); mp3.inputs['Scale'].default_value=(1,12,1); L.new(tc.outputs['UV'],mp3.inputs['Vector']); L.new(mp3.outputs['Vector'],nz2.inputs['Vector'])
    mn=next(n for n in N if n.type=='MATH' and n.operation=='MINIMUM')
    mul=N.new('ShaderNodeMath'); mul.operation='MULTIPLY'; L.new(mn.outputs[0],mul.inputs[0])
    r2=N.new('ShaderNodeMapRange'); L.new(nz2.outputs['Fac'],r2.inputs[0]); r2.inputs[3].default_value=0.6; r2.inputs[4].default_value=1.15
    L.new(r2.outputs[0],mul.inputs[1])
    L.new(mul.outputs[0],ramp.inputs['Fac'])
    bump=next(n for n in N if n.type=='BUMP'); L.new(mul.outputs[0],bump.inputs['Height']); bump.inputs['Strength'].default_value=1.0
bpy.ops.wm.save_mainfile(); print('FIX6 OK')
