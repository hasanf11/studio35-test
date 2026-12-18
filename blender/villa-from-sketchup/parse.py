# Read the geometry tree of a SketchUp 2021+ model.dat (tag u16, length u32, payload; nested)
# and write a pickle Blender can rebuild from.
# usage: python -I parse.py model.dat out.pkl
import sys, struct, mmap, pickle, collections

f = open(sys.argv[1], 'rb')
m = mmap.mmap(f.fileno(), 0, access=mmap.ACCESS_READ)
U = struct.unpack_from


def children(a, b):
    out = []
    p = a
    while p < b:
        if p + 6 > b:
            return None
        t, l = U('<HI', m, p)
        if p + 6 + l > b:
            return None
        out.append((t, p + 6, p + 6 + l))
        p += 6 + l
    return out


def kids(a, b, t):
    return [c for c in (children(a, b) or []) if c[0] == t]


def kid(a, b, t):
    k = kids(a, b, t)
    return k[0] if k else None


def raw(c):
    return bytes(m[c[1]:c[2]])


def ent_info(a, b):
    """The 0x7d0 entity block: id, material, layer, flags."""
    e = kid(a, b, 0x7d0)
    info = {}
    if not e:
        return info
    for t, s, x in children(e[1], e[2]) or []:
        if t == 0x5dc:
            i = kid(s, x, 0x5de)
            if i:
                info['id'] = raw(i)
        elif t in (0x7d1, 0x7d2, 0x7d3, 0x7d4, 0x7d5, 0x7d6):
            info[t] = bytes(m[s:x])
    return info


stats = collections.Counter()


def entities(a, b):
    """Parse one 0x1388 entities block."""
    out = {'v': {}, 'e': {}, 'f': [], 'i': []}
    for t, s, x in children(a, b) or []:
        if t == 0x1389:  # vertices
            for _, vs, vx in kids(s, x, 0x9c4):
                i = kid(vs, vx, 0x5dc)
                iid = raw(kid(i[1], i[2], 0x5de))
                p = kid(vs, vx, 0x9c5)
                out['v'][iid] = U('<3d', m, p[1])
        elif t == 0x138a:  # edges
            for _, es, ex in kids(s, x, 0xbb8):
                inf = ent_info(es, ex)
                out['e'][inf.get('id')] = (raw(kid(es, ex, 0xbb9)), raw(kid(es, ex, 0xbba)))
        elif t == 0x138b:  # faces
            for _, fs, fx in kids(s, x, 0xdac):
                inf = ent_info(fs, fx)
                back = kid(fs, fx, 0xdaf)
                loops = []
                lo = kid(fs, fx, 0xdae)
                if lo:
                    for _, ls, lx in kids(lo[1], lo[2], 0x1194):
                        uses = []
                        for _, us, ux in kids(ls, lx, 0x1195):
                            for _, es, ex in kids(us, ux, 0xfa0):
                                eid = raw(kid(es, ex, 0xfa1))
                                rv = m[kid(es, ex, 0xfa2)[1]]
                                uses.append((eid, rv))
                        loops.append(uses)
                out['f'].append((inf.get(0x7d1), raw(back) if back else None, loops, inf.get(0x7d3), inf.get(0x7d2)))
                stats['faces'] += 1
        elif t in (0x138c, 0x138d):  # groups and component instances
            for c in children(s, x) or []:
                inst = c if c[0] == 0x1964 else kid(c[1], c[2], 0x1964)
                if not inst:
                    continue
                inf = ent_info(inst[1], inst[2])
                xf = kid(inst[1], inst[2], 0x1966)
                ref = kid(inst[1], inst[2], 0x1967)
                nm = kid(inst[1], inst[2], 0x1965)
                out['i'].append({
                    'ref': raw(ref), 'xf': U('<13d', m, xf[1]), 'mat': inf.get(0x7d1),
                    'layer': inf.get(0x7d2), 'flags': inf.get(0x7d3),
                    'name': raw(nm).decode('utf-8', 'replace') if nm else '',
                })
                stats['instances'] += 1
    return out


def loops_to_vertices(ents):
    """Turn edge-use loops into vertex coordinate loops."""
    V, E = ents['v'], ents['e']
    faces = []
    for mat, back, loops, flags, layer in ents['f']:
        vl = []
        ok = True
        for uses in loops:
            pts = []
            for eid, rv in uses:
                e = E.get(eid)
                if not e:
                    ok = False
                    break
                pts.append(V[e[1] if rv else e[0]])
            if not ok:
                break
            vl.append(pts)
        if ok and vl and len(vl[0]) >= 3:
            faces.append((mat, back, vl, flags, layer))
    return faces


root = kid(0, len(m), 0x1f4)
top = root[1], root[2]

# materials
mats = {}
mt = kid(*top, 0x1f7)
mt = kid(mt[1], mt[2], 0x30d4)
mt = kid(mt[1], mt[2], 0x30d5)
for _, s, x in children(mt[1], mt[2]):
    ch = {t: bytes(m[a:b]) for t, a, b in children(s, x)}
    mats[ch[0x5dc][6:]] = ch[0x32cc].decode('utf-8', 'replace')

# layers: look for (id, name, visibility) groups
layers = {}
ly = kid(*top, 0x1f8)


def walk_layers(a, b, d=0):
    ch = children(a, b) or []
    tags = {t for t, _, _ in ch}
    if 0x3c8d in tags:
        info = {t: bytes(m[s:x]) for t, s, x in ch}
        idb = None
        for t, s, x in ch:
            if t == 0x5dc:
                i = kid(s, x, 0x5de)
                idb = raw(i) if i else None
        layers[idb] = {'name': info[0x3c8d].decode('utf-8', 'replace'), 'raw': {hex(k): v.hex() for k, v in info.items() if k != 0x3c8d and len(v) < 16}}
        return
    if d < 6:
        for t, s, x in ch:
            if x - s >= 6:
                walk_layers(s, x, d + 1)


walk_layers(ly[1], ly[2])

defs = {}
dl = kid(*top, 0x1f9)
dl = kid(dl[1], dl[2], 0x1770)
dl = kid(dl[1], dl[2], 0x1771)
for _, s, x in kids(dl[1], dl[2], 0x157c):
    e = kid(s, x, 0x1388)
    did = ent_info(e[1], e[2]).get('id')
    nm = kid(s, x, 0x157e)
    ents = entities(e[1], e[2])
    defs[did] = {'name': raw(nm).decode('utf-8', 'replace') if nm else '', 'faces': loops_to_vertices(ents), 'inst': ents['i']}

re_ = kid(*top, 0x1f6)
re_ = kid(re_[1], re_[2], 0x1388)
rents = entities(re_[1], re_[2])
rootd = {'name': 'ROOT', 'faces': loops_to_vertices(rents), 'inst': rents['i']}

pickle.dump({'mats': mats, 'layers': layers, 'defs': defs, 'root': rootd}, open(sys.argv[2], 'wb'), protocol=4)
print(stats, 'defs', len(defs), 'mats', len(mats), 'layers', len(layers))
print('root inst', len(rootd['inst']), 'root faces', len(rootd['faces']))
fl = collections.Counter(i['flags'] for d in defs.values() for i in d['inst'])
print('inst flags', fl.most_common(6))
print('face flags', collections.Counter(f[3] for d in list(defs.values())[:300] for f in d['faces']).most_common(6))
print('inst layers', collections.Counter(i['layer'] for i in rootd['inst']).most_common(8))
print(list(layers.items())[:4])
