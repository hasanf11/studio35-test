# Builds the map files: countries.json (light world outlines, 110m) and detail.json
# (full-detail GeoJSON for the countries that have projects, so zooming in on them stays sharp).
# usage: python -I make_map.py <countries-110m.json> <countries-10m.json> <iso,iso,...>
import json, sys

w110, w10, isos = sys.argv[1], sys.argv[2], sys.argv[3].split(',')

light = json.load(open(w110))
light['objects'].pop('land', None)
json.dump(light, open('countries.json', 'w'), separators=(',', ':'))

t = json.load(open(w10))
sx, sy = t['transform']['scale']; tx, ty = t['transform']['translate']
arcs = []
for a in t['arcs']:
    x = y = 0; pts = []
    for dx, dy in a:
        x += dx; y += dy; pts.append([round(x * sx + tx, 4), round(y * sy + ty, 4)])
    arcs.append(pts)

def ring(ids):
    out = []
    for i in ids:
        pts = arcs[i] if i >= 0 else arcs[~i][::-1]
        out.extend(pts if not out else pts[1:])
    return out

feats = []
for g in t['objects']['countries']['geometries']:
    if g.get('id') not in isos: continue
    if g['type'] == 'Polygon':
        geom = {'type': 'Polygon', 'coordinates': [ring(r) for r in g['arcs']]}
    else:
        geom = {'type': 'MultiPolygon', 'coordinates': [[ring(r) for r in p] for p in g['arcs']]}
    feats.append({'type': 'Feature', 'id': g['id'], 'properties': g.get('properties', {}), 'geometry': geom})
json.dump({'type': 'FeatureCollection', 'features': feats}, open('detail.json', 'w'), separators=(',', ':'))
print('countries', len(light['objects']['countries']['geometries']), 'detail', [f['id'] for f in feats])
