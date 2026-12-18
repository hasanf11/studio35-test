import sys, os, glob
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
for w, q in ((1280, 64), (768, 58)):
    os.makedirs(f'{dst}/{w}', exist_ok=True)
n = 0
for f in sorted(glob.glob(src + '/f*.jpg')):
    i = int(os.path.basename(f)[1:5])
    for w, q in ((1280, 64), (768, 58)):
        o = f'{dst}/{w}/f{i:03d}.webp'
        if os.path.exists(o) and os.path.getmtime(o) > os.path.getmtime(f): continue
        im = Image.open(f).convert('RGB')
        if im.width != w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        im.save(o, 'WEBP', quality=q, method=6)
        n += 1
print('wrote', n)
