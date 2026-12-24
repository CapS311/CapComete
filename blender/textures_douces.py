# Textures « pâte à modeler » : grandes formes, teintes presque unies, reliefs très doux.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from textures import *
import textures as T

def poser(nom, col, h, rough, k=.35): save(nom, col.astype(F), h.astype(F), 1.0, rough + 0 * h, k)
def dalles(nom, n, seed, pal, joint, d_joint=.004, bord=.05, ondul=.004):
    c, d, dx, dy = voronoi(relaxed(n, seed), 60, ondul, seed + 4); r = np.random.default_rng(seed); t = np.clip((d - d_joint) / bord, 0, 1); p = 1 - (1 - t) ** 2.4; P = np.array([hexc(x) for x in pal]); m = c.max() + 1
    col = P[r.integers(0, len(P), m)][c] * (.965 + .07 * r.random(m).astype(F))[c][..., None]; col = col * (1 + .035 * blur((p - .5), 20))[..., None]; k = ss(.0, .34, blur(t, 2)); poser(nom, lerp(hexc(joint) + 0 * col, col, k), blur(p * .02, 5), .62)
def paves(): dalles('paves', 15, 5, ['#f1dfc2', '#ecd6b6', '#f6e7cf', '#e8d2bd'], '#cba98c')
def mur():
    r = np.random.default_rng(4); R = 4; D = np.zeros((N, N), F); C = np.zeros((N, N, 3), F); P = [hexc(x) for x in ('#d9cdf2', '#cfc1ec', '#e2d8f6', '#c9bbea')]
    for i in range(R):
        cuts = np.array([0, .36, .7, 1]) + np.array([0, *r.uniform(-.05, .05, 2), 0]); o = (i % 2) * .18 + r.uniform(-.03, .03); u = (X - o) % 1; a, b = i / R, (i + 1) / R; m = (Y >= a) & (Y < b)
        for p, q in zip(cuts[:-1], cuts[1:]):
            g = m & (u >= p) & (u < q); w, h = q - p, b - a; rr = .055; qx, qy = np.abs(u[g] - (p + q) / 2) - w / 2 + rr, np.abs(Y[g] - (a + b) / 2) - h / 2 + rr; D[g] = rr - (np.sqrt(np.maximum(qx, 0) ** 2 + np.maximum(qy, 0) ** 2) + np.minimum(np.maximum(qx, qy), 0)); C[g] = P[r.integers(4)] * r.uniform(.97, 1.03)
    t = np.clip((D - .004) / .045, 0, 1); k = ss(0, .34, blur(t, 2)); poser('mur', lerp(hexc('#a595cf') + 0 * C, C, k), blur((1 - (1 - t) ** 2.4) * .022, 5), .62)
def tuiles():
    r = np.random.default_rng(3); R, K = 4, 4; h = np.zeros((N, N), F); col = np.zeros((N, N, 3), F); rh, cw = N / R, N / K; P = [hexc(x) for x in ('#e4e6f0', '#eef0f8', '#d9dcea', '#f7f8fd')]
    for row in range(R):
        for c in range(K):
            cx = (c + .5 + (row % 2) * .5) * cw; y0 = row * rh; L = rh * 1.7; ys = np.arange(int(y0 - 8), int(y0 + L)); xs = np.arange(int(cx - cw / 2 - 4), int(cx + cw / 2 + 4)); yy, xx = np.meshgrid(ys, xs, indexing='ij'); u, v = xx - cx, yy - y0; rad = cw * .5; low = rad * .8 * (1 - np.sqrt(np.clip(1 - (np.abs(u) / rad) ** 2.2, 0, 1))); d = np.minimum(cw / 2 - np.abs(u), (v - low) * .8); m = d > 0; t = np.clip(d / 70, 0, 1); hh = ((.03 * (1 - v / L) + .004) * (.55 + .45 * (1 - (1 - t) ** 2.2))).astype(F); iy, ix = ys[:, None] % N, xs[None] % N; cur = h[iy, ix]; top = m & ((hh > cur) | (v < rh * .8)); cc = (P[r.integers(4)] * r.uniform(.97, 1.04)) * (1.1 - .3 * np.clip(v / rh, 0, 1.1) + .14 * (1 - t) * (v < rh * .55))[..., None]; h[iy, ix] = np.where(top, hh, cur); o = col[iy, ix]; o[top] = cc[top]; col[iy, ix] = o
    poser('tuiles', col, blur(h, 4), .45)
def bois():
    P = 3; i = np.floor(X * P).astype(int) % P; f = X * P % 1; pal = np.array([hexc(x) for x in ('#c98a55', '#bd7d4b', '#d49660')])[i]; w = noise(71, 1, 5, 1.8) * .05; g = np.zeros((N, N), F)
    for q, a in ((.3, .5), (.52, 1), (.74, .6)): g += a * np.exp(-((f - q - w - .02 * np.sin(Y * TAU * 2 + i)) / .022) ** 2)
    d = np.minimum(f, 1 - f) / P; t = np.clip((d - .003) / .03, 0, 1); poser('bois', lerp(hexc('#7d4a34') + 0 * pal, pal * (1 - .16 * g)[..., None], ss(0, .4, blur(t, 2))), blur((1 - (1 - t) ** 2.2) * .016 - g * .0009, 4), .58)
TAU = np.pi * 2
def platre(): a = noise(81, 1, 5, 1.6); poser('platre', np.ones((N, N, 3), F) * hexc('#fbf4f2') * (1 + a * .012)[..., None], a * .0012, .66)
def roche(): a = noise(91, 1, 5, 1.7); poser('roche', np.ones((N, N, 3), F) * hexc('#f4eefb') * (1 + a * .015)[..., None], a * .0016, .6)
def herbe():
    a = noise(101, 1, 6, 1.7); col = lerp(hexc('#5fc94a'), hexc('#7bdc55'), ss(-.9, .9, a)); h = np.zeros((N, N), F); r = np.random.default_rng(2); q = np.zeros((N, N), F)
    for x, y in relaxed(150, 9) * N: # petites virgules d'herbe, claires et larges
        for k in (-1, 0, 1):
            S = 46; ys = np.arange(int(y - S), int(y + S)); xs = np.arange(int(x - S), int(x + S)); v, u = np.meshgrid(ys - y, xs - x, indexing='ij'); s = np.clip((v + 22) / 46, 0, 1); d = np.abs(u - k * (7 + 13 * s * s)) / np.maximum(.5, 6.5 * (1 - s ** 1.6)); m = np.clip(1.6 - d * 1.2, 0, 1) * (v > -22) * (v < 24); iy, ix = ys[:, None] % N, xs[None] % N; q[iy, ix] = np.maximum(q[iy, ix], m)
    q = blur(q, 2); poser('herbe', lerp(col, hexc('#a3ee6c') + 0 * col, q * .42), blur(q, 3) * .004 + a * .001, .8)
for f in (paves, mur, tuiles, bois, platre, roche, herbe): f()
planche(['paves', 'mur', 'tuiles', 'bois', 'platre', 'roche', 'herbe'])
