"""Fit one colour grade that maps the Blender landing frames onto her renders, then export the web sets.
usage: python grade.py fit  <frames_dir>                 -> grade.npy
       python grade.py out  <frames_dir> <public_seq_dir> [first last]
       python grade.py test <frames_dir> <out.jpg> f1 f2 ...
"""
import sys, json, os, numpy as np
from PIL import Image

D = os.environ.get("HER_RENDERS", "renders/")   # folder with her V5.jpg and V11.jpg
HERE = os.path.dirname(os.path.abspath(__file__))
PLANT = ('PalmLeaf', 'FanLeaf', 'PalmTrunk', 'AgaveLeaf', 'GrassLeaf', 'bush', 'buxus', 'Mondo')
LAND = {150: ('150', 'V11.jpg'), 450: ('390', 'V5.jpg')}   # frame -> (matgrid key, her render)


def feats(x):
    r, g, b = x[..., 0], x[..., 1], x[..., 2]
    return np.stack([r, g, b, r * r, g * g, b * b, r * g, r * b, g * b, np.ones_like(r)], -1)


def load(fr, d):
    return np.asarray(Image.open(os.path.join(d, f'f{fr:04d}.png')).convert('RGB'), np.float32) / 255


def fit(d):
    grid = json.load(open(os.path.join(HERE, 'matgrid.json')))
    X, Y = [], []
    for fr, (key, ref) in LAND.items():
        mine = np.asarray(Image.open(os.path.join(d, f'f{fr:04d}.png')).convert('RGB').resize((320, 180), Image.BOX), np.float32) / 255
        hers = np.asarray(Image.open(D + ref).convert('RGB').resize((320, 180), Image.BOX), np.float32) / 255
        lab = np.array([[grid[key][j // 2][i // 2] for i in range(320)] for j in range(180)], dtype=object)
        ok = np.vectorize(lambda n: n is not None and not str(n).startswith('?') and not str(n).startswith(PLANT))(lab)
        X.append(mine[ok]); Y.append(hers[ok])
    X = np.concatenate(X); Y = np.concatenate(Y)
    keep = np.ones(len(X), bool)
    for _ in range(3):   # drop pixels where the two images disagree on what is there
        F = feats(X[keep]); lam = 1e-3 * np.eye(F.shape[1])
        W = np.linalg.solve(F.T @ F + lam, F.T @ Y[keep])
        res = np.abs(feats(X) @ W - Y).sum(1)
        keep = res < np.quantile(res[keep], 0.75)
    print('fit on', keep.sum(), 'px; mean abs err', float(np.abs(feats(X[keep]) @ W - Y[keep]).mean()))
    np.save(os.path.join(HERE, 'grade.npy'), W)


def apply(img, W=None, strength=1.0):
    """hand grade: a touch more saturation and an S-curve; deepens the greens and the sky."""
    l = (img @ np.array([0.2126, 0.7152, 0.0722], np.float32))[..., None]
    x = l + (img - l) * 1.14
    x = np.clip(x, 0, 1)
    x = x + 0.55 * x * (1 - x) * (x - 0.42)        # S-curve, pivot a little below mid grey
    x = np.clip(x, 0, 1) ** 1.06
    return np.clip(x, 0, 1)


def to_im(a):
    return Image.fromarray((a * 255 + 0.5).astype(np.uint8))


def export(d, pub, first=1, last=450):
    W = None
    for sub in ('1600', '1024', 'p'):
        os.makedirs(os.path.join(pub, sub), exist_ok=True)
    for fr in range(first, last + 1):
        im = to_im(apply(load(fr, d), W))
        n = f'f{fr:03d}.webp'
        im.resize((1600, 900), Image.LANCZOS).save(os.path.join(pub, '1600', n), 'WEBP', quality=62, method=5)
        im.resize((1024, 576), Image.LANCZOS).save(os.path.join(pub, '1024', n), 'WEBP', quality=64, method=5)
        if fr % 2 == 1 or fr in (150, 450):   # phones get every other frame (the player blends between them)
            im.crop((600, 0, 1320, 1080)).save(os.path.join(pub, 'p', n), 'WEBP', quality=58, method=5)
        if fr % 50 == 0: print('exported', fr, flush=True)


def test(d, out, frs):
    W = None
    tiles = []
    for fr in frs:
        a = load(fr, d)
        tiles.append(np.concatenate([a, apply(a, W)], 1))
    big = np.concatenate(tiles, 0)
    to_im(big).resize((1280, 360 * len(frs)), Image.LANCZOS).save(out, quality=88)


if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'fit': fit(sys.argv[2])
    elif cmd == 'out': export(sys.argv[2], sys.argv[3], *(int(x) for x in sys.argv[4:6]))
    elif cmd == 'test': test(sys.argv[2], sys.argv[3], [int(x) for x in sys.argv[4:]])


def export2(full, half, pub, first=1, last=899):
    """899-frame sequence: odd n = rendered frame (n+1)/2, even n = the in-between frame n/2 + 0.5."""
    for sub in ('1440', '1024', 'p'):
        os.makedirs(os.path.join(pub, sub), exist_ok=True)
    for n in range(first, last + 1):
        src = os.path.join(full, f'f{(n + 1) // 2:04d}.png') if n % 2 else os.path.join(half, f'h{n // 2:04d}.png')
        im = to_im(apply(np.asarray(Image.open(src).convert('RGB'), np.float32) / 255))
        name = f'f{n:03d}.webp'
        im.resize((1440, 810), Image.LANCZOS).save(os.path.join(pub, '1440', name), 'WEBP', quality=54, method=5)
        im.resize((1024, 576), Image.LANCZOS).save(os.path.join(pub, '1024', name), 'WEBP', quality=60, method=5)
        if n % 2:   # phones: the 450 rendered frames
            im.crop((600, 0, 1320, 1080)).save(os.path.join(pub, 'p', name), 'WEBP', quality=56, method=5)
        if n % 100 == 0: print('exported', n, flush=True)


if __name__ == '__main__' and sys.argv[1] == 'out2':
    export2(sys.argv[2], sys.argv[3], sys.argv[4], *(int(x) for x in sys.argv[5:7]))
