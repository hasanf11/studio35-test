# Rashidiya Villa film: from her SketchUp model to the home page

The scroll film in the "From plan to place" section is rendered in Blender 5.3 (Cycles) from
`RASHIDIYA VILLA.skp`. Run the steps in this order (`B` is the Blender executable):

1. `python parse.py "RASHIDIYA VILLA.skp"` reads the SketchUp file into `model.pkl`, and `python pages.py` writes `pages.json`, her saved Enscape scene cameras.
2. `B -b --factory-startup --python build_blend.py -- model.pkl mats villa_skp.blend` builds the flattened model with her materials. Her Enscape plant stand-ins become the procedural plants from `veg.py`.
3. `B -b villa_skp.blend --python prep_scene.py` adds the sun, the sky and the ground, and saves `villa_scene.blend`.
4. `B -b villa_scene.blend --python anim.py -- pages.json villa_anim.blend` creates the camera and the reveal:
   - Act A (frames 1–150): the plan rises as a white model, the colour comes in, and the shot lands on her V11 camera.
   - Act B (frames 151–450): the camera walks from the street through the sliding gate, past her scene 6 spot and into the court, and lands on her V5 camera.
5. Look pass, matched to her renders V11 and V5:
   - `B -b villa_anim.blend --python lookdev.py -- t1f.json villa_anim2.blend`
   - then `fix3.py` to `fix7.py` on `villa_anim2.blend`, in order. They cover the glass, the floor, the sky grade, the warm sky light, the white model and the water, the palm trunk, and the ground extent.
6. Render the frames with `B -b villa_anim2.blend --python prevhq.py -- out/f%04d.png 1920 1080 64 1 1 450`. Then render the in-between frame of every pair (frames 1.5 to 449.5) with `prevhalf.py`, using the same arguments, to `half/h%04d.png`. Each frame takes about 4–10 s on an RTX 4050 laptop GPU.
7. `python grade.py out2 out half ../../public/seq/villa` applies a light contrast grade and interleaves the two renders into 899 frames. It writes three sets:
   - `1440`: desktop
   - `1024`: small screens and data saver
   - `p`: a 720×1080 portrait crop of the 450 main frames, for phones
