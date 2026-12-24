# Fabrique les textures raccordables de Brumebourg : couleur, relief (normales) et creux (occlusion + rugosité).
# blender -b --python textures.py -- [noms]
import bpy, sys, os
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, 'textures' if __name__ == '__main__' else 'textures-douces'); os.makedirs(OUT, exist_ok=True); N = 2048
only = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
F = np.float32
Y, X = np.meshgrid((np.arange(N) + .5) / N, (np.arange(N) + .5) / N, indexing='ij'); X = X.astype(F); Y = Y.astype(F)
fy = np.fft.fftfreq(N)[:, None] * N; fx = np.fft.rfftfreq(N)[None, :] * N; FR = np.sqrt(fx ** 2 + fy ** 2)

def hexc(s): s = s.lstrip('#'); return np.array([int(s[i:i + 2], 16) / 255 for i in (0, 2, 4)], F)
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def noise(seed, lo, hi, p=1.0, stretch=(1, 1)):
    """bruit raccordable, fréquences entre lo et hi cycles par texture, ramené à moyenne 0 et écart 1"""
    r = np.random.default_rng(seed); w = np.fft.rfft2(r.standard_normal((N, N)))
    f = np.sqrt((fx * stretch[0]) ** 2 + (fy * stretch[1]) ** 2); g = np.where(f > 0, 1 / np.maximum(f, lo) ** p, 0) * np.exp(-(f / hi) ** 2)
    o = np.fft.irfft2(w * g, s=(N, N)); return ((o - o.mean()) / o.std()).astype(F)
def blur(a, px): return np.fft.irfft2(np.fft.rfft2(a) * np.exp(-2 * (np.pi * FR / N * px) ** 2), s=(N, N)).astype(F)
def lerp(a, b, t): return a + (b - a) * (t[..., None] if np.ndim(t) == 2 and np.ndim(a + b) != 2 else t)

def save(name, col, h, depth, rough, ao_k=1.0, size=N):
    """h en unités de texture (1 = largeur de la tuile), depth = exagération"""
    h = h * depth
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * N / 2; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * N / 2
    n = np.stack([-gx, -gy, np.ones_like(h)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    ao = np.ones_like(h)
    for px, k in ((6, 16), (18, 9), (50, 4)): ao -= np.clip((blur(h, px) - h) * k * ao_k, 0, .5)
    ao = np.clip(ao, .12, 1)
    for suffix, img, cs in (('couleur', np.clip(col, 0, 1) * (0.55 + .45 * ao)[..., None], 'sRGB'), ('normale', n * .5 + .5, 'Non-Color'), ('creux', np.stack([ao, np.clip(rough, 0, 1), np.clip(h / max(1e-6, h.max()), 0, 1)], -1), 'Non-Color')):
        px = np.ones((N, N, 4), F); px[..., :3] = img
        im = bpy.data.images.new(f'{name}_{suffix}', N, N, alpha=False); im.colorspace_settings.name = cs; im.pixels.foreach_set(px.ravel()); im.filepath_raw = os.path.join(OUT, f'{name}_{suffix}.png'); im.file_format = 'PNG'; im.save(); bpy.data.images.remove(im)
    print('OK', name, flush=True)

def voronoi(sites, k, warp=0.0, seed=1):
    """identifiant de cellule et distance au bord, arrondie dans les angles (k grand = angles vifs)"""
    x = (X + noise(seed, 3, 26, 1.4) * warp) if warp else X; y = (Y + noise(seed + 1, 3, 26, 1.4) * warp) if warp else Y
    pts = np.array([(a + i, b + j, n) for n, (a, b) in enumerate(sites) for i in (-1, 0, 1) for j in (-1, 0, 1) if -.4 < a + i < 1.4 and -.4 < b + j < 1.4])
    best = np.full((N, N), 9, F); idx = np.zeros((N, N), np.int32)
    for n, (a, b, _) in enumerate(pts): d = (x - F(a)) ** 2 + (y - F(b)) ** 2; m = d < best; best[m] = d[m]; idx[m] = n
    ax = pts[idx, 0].astype(F); ay = pts[idx, 1].astype(F); acc = np.zeros((N, N), F)
    for n, (a, b, _) in enumerate(pts):
        dx = F(a) - ax; dy = F(b) - ay; L = np.sqrt(dx * dx + dy * dy); near = (L > 1e-6) & (L < .5)
        d = np.where(near, ((ax + F(a)) / 2 - x) * dx / np.maximum(L, 1e-6) + ((ay + F(b)) / 2 - y) * dy / np.maximum(L, 1e-6), 9); acc += np.exp(-np.clip(d, -.1, 1) * k)
    return pts[idx, 2].astype(np.int32), -np.log(np.maximum(acc, 1e-30)) / k, x - ax, y - ay
def relaxed(n, seed, it=60):
    r = np.random.default_rng(seed); p = r.random((n, 2))
    for _ in range(it):
        d = p[:, None] - p[None]; d -= np.round(d); L = np.sqrt((d ** 2).sum(-1)) + np.eye(n); R = .92 / np.sqrt(n); f = np.clip(R - L, 0, None) / L; f[np.eye(n, dtype=bool)] = 0; p = (p + (d * f[..., None]).sum(1) * .3) % 1
    return p
def stones(cell, d, dx, dy, pal, seed, joint, edge, dome=.35, tilt=.25):
    """relief et couleur de pierres peintes : bord usé, éclats, teinte propre à chacune, lichen"""
    r = np.random.default_rng(seed); n = cell.max() + 1; t = np.clip((d - joint) / edge, 0, 1); prof = np.sqrt(np.clip(1 - (1 - t) ** 2, 0, 1))
    A, B, C = r.normal(0, tilt, n).astype(F), r.normal(0, tilt, n).astype(F), r.random(n).astype(F)
    chips = np.clip(noise(seed + 9, 14, 70, 1.2) - 1.15, 0, 1.4); h = prof * (.02 + C[cell] * .006 + (A[cell] * dx + B[cell] * dy) * .14 + dome * .02 * np.clip(d / .09, 0, 1)) + prof * (noise(seed + 2, 5, 40, 1.5) * .0009 + noise(seed + 3, 40, 260, 1) * .00022 - chips * .0016)
    pal = np.array([hexc(c) for c in pal]); col = pal[r.integers(0, len(pal), n)][cell] * (.88 + .24 * r.random(n).astype(F))[cell][..., None]
    col = col * (1 + noise(seed + 4, 3, 18, 1.4) * .07 + noise(seed + 5, 20, 120, 1) * .035)[..., None]
    cur = np.clip((h - blur(h, 9)) * 260, -1, 1); col = lerp(col, col * 1.25 + .07, np.clip(cur, 0, 1) * .75); col = lerp(col, col * hexc('#6f6590'), np.clip(-cur, 0, 1) * .6)
    return h, col, prof

def paves():
    s = relaxed(46, 5); c, d, dx, dy = voronoi(s, 130, .0045, 11); h, col, p = stones(c, d, dx, dy, ['#b9b0c4', '#a79fb8', '#c8bdc6', '#9b95b2', '#bfb2b4'], 21, .0055, .021)
    dirt = lerp(hexc('#4b4358'), hexc('#5f5a52'), ss(-1, 1, noise(31, 4, 40))); moss = ss(.2, 1.2, noise(32, 3, 30, 1.3)); dirt = lerp(dirt, hexc('#5d7a4e') * (1 + noise(33, 80, 500, .4) * .16)[..., None], moss)
    k = ss(.05, .5, p); h = h + (1 - k) * (.004 + moss * .006 + noise(34, 60, 400, .6) * .0009); save('paves', lerp(dirt, col, k), h, 1.0, .93 - .3 * k + noise(35, 6, 60) * .04)
def mur():
    r = np.random.default_rng(8); rows = [0];
    while rows[-1] < .93: rows.append(rows[-1] + r.choice([.085, .105, .13, .15]))
    rows = np.array(rows) / rows[-1]; wy = Y + noise(41, 3, 14, 1.5) * .0028; wx = X + noise(42, 3, 14, 1.5) * .0028; wy %= 1; wx %= 1; cell = np.zeros((N, N), np.int32); D = np.zeros((N, N), F); DX = D.copy(); DY = D.copy(); n = 0
    for a, b in zip(rows[:-1], rows[1:]):
        cuts = [0]
        while cuts[-1] < .86: cuts.append(cuts[-1] + r.uniform(.13, .3))
        cuts = np.array(cuts) / cuts[-1]; o = r.random(); m = (wy >= a) & (wy < b); u = (wx - o) % 1
        for p, q in zip(cuts[:-1], cuts[1:]):
            g = m & (u >= p) & (u < q); w, hh = q - p, b - a; x, y = u[g] - (p + q) / 2, wy[g] - (a + b) / 2; R = .026; qx, qy = np.abs(x) - w / 2 + R, np.abs(y) - hh / 2 + R
            D[g] = R - (np.sqrt(np.maximum(qx, 0) ** 2 + np.maximum(qy, 0) ** 2) + np.minimum(np.maximum(qx, qy), 0)); DX[g] = x; DY[g] = y; cell[g] = n; n += 1
    h, col, p = stones(cell, D, DX, DY, ['#a49abb', '#978db3', '#b5a9c0', '#8a83a8', '#ab9fae'], 51, .005, .017, .5, .3); k = ss(.05, .5, p)
    mort = hexc('#6a607c') * (1 + noise(52, 30, 300, .7) * .1)[..., None]; save('mur', lerp(mort, col, k), h + (1 - k) * (.007 + noise(53, 40, 300, .8) * .0007), 1.05, .9 - .15 * k)
def tuiles():
    r = np.random.default_rng(3); R, C = 9, 9; h = np.zeros((N, N), F); col = np.zeros((N, N, 3), F); pal = [hexc(c) for c in ('#5f6fa3', '#53639a', '#6d78a8', '#5a5f92', '#7682ad', '#4d6a92')]; grain = noise(61, 20, 260, .8, (1.6, .35)); stain = noise(62, 3, 20, 1.4)
    rh, cw = N / R, N / C
    for row in range(R):
        for c in range(C): # du bas vers le haut : chaque rang recouvre le précédent (y croissant = vers le faîte)
            w = cw * r.uniform(.93, 1.0); L = rh * 1.75; cx = (c + .5 + (row % 2) * .5) * cw + r.normal(0, 2.5); y0 = row * rh + r.normal(0, 7); ang = r.normal(0, .018); W2 = int(w / 2 + 14); ys = np.arange(int(y0 - 12), int(y0 + L)); xs = np.arange(int(cx - W2), int(cx + W2)); yy, xx = np.meshgrid(ys, xs, indexing='ij'); u = (xx - cx) + (yy - y0) * ang; v = yy - y0; rad = w * .5
            low = rad * .62 * (1 - np.sqrt(np.clip(1 - (np.abs(u) / rad) ** 2.6, 0, 1))); d = np.minimum(w / 2 - np.abs(u), v - low); m = d > 0
            t = np.clip(d / 17, 0, 1); prof = np.sqrt(1 - (1 - t) ** 2); iy, ix = ys[:, None] % N, xs[None] % N; hh = (.026 * (1 - v / L) + .003 + r.random() * .003 + (1 - (u / rad) ** 2) * .003) * (.35 + .65 * prof) + grain[iy, ix] * .00035; hh = hh.astype(F)
            cur = h[iy, ix]; top = m & ((hh > cur) | (v < rh * .9)); base = pal[r.integers(len(pal))] * r.uniform(.82, 1.14); cc = base * (1 + grain[iy, ix] * .06 + stain[iy, ix] * .07)[..., None]; cc = cc * (1.12 - .42 * np.clip(v / rh, 0, 1.2))[..., None]; e = ((1 - t) * (v < rh * .7))[..., None]; cc = cc + e * (cc * .35 + .05)
            cur = np.where(top, hh, cur); h[iy, ix] = cur; o = col[iy, ix]; o[top] = cc[top]; col[iy, ix] = o
    moss = ss(1.0, 1.9, noise(63, 3, 34, 1.2)); col = lerp(col, hexc('#5f8a63') * (1 + noise(64, 80, 500, .4) * .15)[..., None], moss * .8); save('tuiles', col, h, 1.0, .62 + moss * .3 + stain * .04)
def bois():
    P = 6; u = X * P; i = np.floor(u).astype(int) % P; f = u % 1; r = np.random.default_rng(5); off = r.random(P)[i].astype(F); base = np.array([hexc(c) for c in ('#8d6248', '#7d553f', '#9a6e50', '#86603f', '#74503f', '#926a55')])[i]
    warp = noise(71, 2, 12, 1.6, (1, 1)) * .22; g = f * 5.5 + off * 9 + warp * 3 + noise(72, 2, 40, 1.2, (.25, 2.2)) * .5; ring = np.abs((g % 1) - .5) * 2; fine = noise(73, 60, 500, .5, (.2, 4)); d = np.minimum(f, 1 - f) / P
    e = np.clip((d - .0025) / .011, 0, 1); prof = np.sqrt(1 - (1 - e) ** 2); h = prof * (.012 + r.random(P)[i].astype(F) * .004) + prof * (ss(.0, .5, ring) * .0014 + fine * .0003); col = base * (1 + (ss(0, .6, ring) - .6) * .32 + fine * .05 + noise(74, 2, 9, 1.4) * .08)[..., None]
    cr = np.clip((h - blur(h, 8)) * 300, -1, 1); col = lerp(col, col * 1.3 + .05, np.clip(cr, 0, 1) * .5); save('bois', lerp(hexc('#2f2230'), col, ss(.05, .6, prof)), h.astype(F), 1.0, .78 + fine * .03)
def platre():
    a, b = noise(81, 2, 14, 1.5), noise(82, 20, 200, 1.1); tr = noise(83, 5, 90, 1.1, (.5, 1.6)); h = a * .0014 + b * .0004 + np.clip(tr, -.4, 1.2) * .0011; col = hexc('#e6d3c4') * (1 + a * .035 + tr * .03)[..., None]; col = lerp(col, hexc('#c7a9a6'), ss(.6, 2, noise(84, 2, 10, 1.4)) * .55); save('platre', col, h, 1.4, .88 + b * .02)
def roche():
    a = noise(91, 2, 12, 1.7); fold = np.abs(noise(92, 3, 60, 1.5)); b = noise(93, 30, 300, .9); h = a * .006 - np.exp(-fold * 9) * .004 + b * .0004; col = lerp(hexc('#8f87a8'), hexc('#b3a8bd'), ss(-1.4, 1.4, a)) * (1 + b * .04)[..., None]; col = lerp(col, hexc('#6c8a6a'), ss(.8, 1.7, noise(94, 3, 40, 1.2)) * .6); save('roche', col, h, 1.2, .86 + b * .03)
def herbe():
    r = np.random.default_rng(12); h = noise(101, 3, 30, 1.4) * .0022; big = noise(102, 2, 9, 1.5); col = lerp(hexc('#3d5142'), hexc('#54503f'), ss(-.6, 1.2, big)) * (1 + noise(103, 40, 400, .6) * .1)[..., None]; h = h.astype(F); col = col.astype(F)
    def stamp(cx, cy, S, fn):
        ys = np.arange(int(cy - S), int(cy + S)); xs = np.arange(int(cx - S), int(cx + S)); v, u = np.meshgrid(ys - cy, xs - cx, indexing='ij'); m, hh, cc = fn(u, v); iy, ix = ys[:, None] % N, xs[None] % N; b = h[iy, ix]; loc = float(np.median(b)); b[m] = (loc * .75 + hh)[m]; h[iy, ix] = b; c = col[iy, ix]; c[m] = cc[m]; col[iy, ix] = c
    greens = [hexc(c) for c in ('#5f8c56', '#6f9c5c', '#4c7a55', '#83aa66', '#588a6b', '#94ad63')]
    def blade(k):
        a = r.uniform(0, 6.283); L = r.uniform(34, 74); w = r.uniform(4.2, 8); bend = r.normal(0, .010); ca, sa = np.cos(a), np.sin(a); base = greens[r.integers(6)] * r.uniform(.72, 1.12) * (.72 + .38 * k)
        def f(u, v):
            s = u * ca + v * sa; t = -u * sa + v * ca + bend * s * s; q = np.clip((s + L / 2) / L, 0, 1); ww = w * np.sqrt(np.clip(q * 3, 0, 1)) * (1 - q ** 2.2); m = (np.abs(t) < ww) & (s > -L / 2) & (s < L / 2); e = np.abs(t) / np.maximum(ww, .1)
            return m, (.0035 + .009 * np.sin(q * 2.2) + (1 - e) * .0012 + k * .004).astype(F), (base * (.62 + .55 * q + .16 * (e < .22))[..., None]).astype(F)
        return L / 2 + 3, f
    M = 24000; P = r.random((M, 2)) * N
    for i, (x, y) in enumerate(P):
        if big[int(y), int(x)] > .75 + r.normal(0, .35): continue
        S, f = blade(i / M); stamp(x, y, S, f)
    def leaf():
        a = r.uniform(0, 6.283); L = r.uniform(20, 34); ca, sa = np.cos(a), np.sin(a); base = [hexc(c) for c in ('#c98548', '#a8623f', '#d6a552', '#8d5a5e')][r.integers(4)] * r.uniform(.8, 1.1)
        def f(u, v): s = (u * ca + v * sa) / L; t = (-u * sa + v * ca) / L; ww = .48 * np.clip(1 - s * s, 0, 1) * (1 + .12 * np.sin(s * 22)); m = np.abs(t) < ww; return m, (.016 + np.abs(t) * .008).astype(F), (base * (1 - .25 * (np.abs(t) < .05) + .25 * np.abs(t))[..., None]).astype(F)
        return L + 2, f
    for x, y in r.random((230, 2)) * N: S, f = leaf(); stamp(x, y, S, f)
    def peb():
        L = r.uniform(9, 26); q = r.uniform(.65, 1); a = r.uniform(0, 3.14); ca, sa = np.cos(a), np.sin(a); base = [hexc(c) for c in ('#9a93ad', '#b3a9b6', '#857f9c')][r.integers(3)]
        def f(u, v): d = np.sqrt(((u * ca + v * sa) / L) ** 2 + ((-u * sa + v * ca) / L / q) ** 2); z = np.sqrt(np.clip(1 - d ** 2, 0, 1)); return d < 1, (.003 + z * L / N * .9).astype(F), (base * (.7 + .4 * z)[..., None]).astype(F)
        return L + 2, f
    for x, y in r.random((260, 2)) * N: S, f = peb(); stamp(x, y, S, f)
    save('herbe', col, h, .8, .9 + 0 * h, .8)

ALL = dict(paves=paves, mur=mur, tuiles=tuiles, bois=bois, platre=platre, roche=roche, herbe=herbe)
def planche(names):
    S = 512; sheet = np.ones((S * 2, S * len(names), 4), F)
    for i, k in enumerate(names):
        for j, sfx in enumerate(('normale', 'couleur')):
            im = bpy.data.images.load(os.path.join(OUT, f'{k}_{sfx}.png')); a = np.empty(N * N * 4, F); im.pixels.foreach_get(a); a = a.reshape(N, N, 4).reshape(S, N // S, S, N // S, 4).mean((1, 3)); sheet[j * S:(j + 1) * S, i * S:(i + 1) * S] = a
    im = bpy.data.images.new('planche', S * len(names), S * 2); im.pixels.foreach_set(sheet.ravel()); im.filepath_raw = os.path.join(OUT, 'planche.png'); im.file_format = 'PNG'; im.save()
if __name__ == '__main__':
    for k, f in ALL.items():
        if not only or k in only: f()
    planche([k for k in ALL if os.path.exists(os.path.join(OUT, f'{k}_couleur.png'))])
