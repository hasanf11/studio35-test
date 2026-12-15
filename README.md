# Studio 35 by Dayana Hamad · website prototype

## What's here
- `site/`: the finished site, ready to host. Open `index.html` (dark) or `light.html` (light).
  It must be served over http (for example `python -m http.server` inside `site/`), not opened as a file,
  because it loads `villa.json` and `countries.json`.
- `source/template.html`: the single source page. Colours and map settings are `{{PLACEHOLDERS}}`.
- `source/build.py`: fills the template and writes the pages. Run `python build.py` inside `source/`;
  it writes to `source/pub/`.
- `source/src/`: Dayana's renders, unedited.
- `source/img/logo.png`, `source/countries.json` (world map outlines), `source/villa.json` (the 3D villa, a GLB packed as base64).
- `blender/villa.blend`: the stand-in villa. `vh.py` holds the helpers used to build it, `tex/` the textures,
  `villa.glb` the export, and the two PNGs are Cycles previews.

## Updating
- Projects, countries and pins: edit `PROJECTS` in `template.html`.
- 3D villa: edit `villa.blend`, export selected meshes and empties as GLB (+Y up), then pack it:
  `python -c "import base64,json;json.dump({'glb':base64.b64encode(open('villa.glb','rb').read()).decode()},open('villa.json','w'))"`
  The page finds parts by name: `V_Wall_*`, `V_Glass_*`, `V_Slab_*`, `V_Roof_0/1`, `V_Furn_*`, `V_Palm_*`, `V_Extra_*`,
  `V_Deck`, `V_Ground`, `V_Coping`, `V_Water`, and materials `Plaster`, `RoofSlab`, `Water`.

Libraries load from CDNs: three.js 0.170, Leaflet 1.9.4, topojson-client.
