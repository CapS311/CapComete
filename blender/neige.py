# Arène de T'as perdu la boule : un plateau de glace et de neige au-dessus de la mer, une banquise, un vieux bateau pris dans les glaces, un igloo, des manchots et des montagnes.
# python reel.py neige [rapide]   (toujours par reel.py : les matières « r-… » viennent de là)
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from doux import *
T0 = time.time(); log = lambda *a: print(f'[{time.time() - T0:5.1f}s]', *a, flush=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
# Mêmes valeurs que shared/neige.js
RAYON, PARTS, TOUR, MER = [4.6, 6.8, 9], [0, 10, 12], [0, .16, .37], -7.0
bord = lambda k, a: RAYON[k] + math.sin(a * 3 + k * 2.1) * .14 + math.sin(a * 7 + k * 1.3) * .08 + math.sin(a * 13 + k) * .05
NG, GL, GP, ROC = lin('#f4f9ff'), lin('#7fd6f2'), lin('#2f9fd6'), lin('#6d7690')
M = {}

# ---------- Plateau : chaque morceau est un bloc de glace sous la neige (la neige du dessus est faite par le jeu, pour garder les traces) ----------
def bloc_glace(A, tour, c, niveaux, seed, fin=True):
    """tour : points (x, z) du contour ; niveaux : (y, rétrécissement en unités, relief)"""
    P = np.array(tour); c = np.array(c); n = len(P); D = P - c; L = np.linalg.norm(D, axis=1); V = []; F = []; C = []; y0 = niveaux[0][0]; y1 = niveaux[-1][0]
    for j, (y, ret, rel) in enumerate(niveaux):
        for i in range(n):
            x, z = P[i]; d = D[i] / L[i]; strie = bruit(x * 1.5 + seed, y * .35, z * 1.5); gros = bruit(x * .55 + seed, y * .8, z * .55 + 9)
            l = max(.05, L[i] - ret + rel * (strie * .30 + gros * .34)); V.append((c[0] + d[0] * l, y + rel * bruit(x * .9, seed, z * .9) * .28 * (0 if j == 0 else 1), c[1] + d[1] * l))
            k = (y0 - y) / max(.1, y0 - y1); t = GL * (1 - k) + GP * k; t = t * (1 + strie * .45) + np.array((.05, .10, .10)) * max(0, gros); C.append(NG if y > -.5 else t)
    for j in range(len(niveaux) - 1):
        for i in range(n): a, b = j * n + i, j * n + (i + 1) % n; F.append([b, a, a + n, b + n])
    k = len(V); V += [(c[0], y0, c[1]), (c[0], y1 - .25, c[1])]; C += [NG, GP]; m = (len(niveaux) - 1) * n
    F += [[k, i, (i + 1) % n] for i in range(n)] + [[k + 1, m + (i + 1) % n, m + i] for i in range(n)]
    A.add('r-glace', V, F, np.clip(np.array(C), 0, 1.3), jit=0)
def glacons(A, pts, r):
    for x, y, z, l in pts: A.lathe('r-glace', [(.0005, -l), (l * .07, -l * .6), (l * .15, -l * .2), (l * .22, .12)], 7, (x, y, z), '#a9e6fa', jit=.05)
RNG = np.random.default_rng(12)
for k in (1, 2):
    for j in range(PARTS[k]):
        A = M[f'p{1 + j + (PARTS[1] if k == 2 else 0)}'] = Atelier(60 + k * 20 + j); w = TAU / PARTS[k]; a0, a1 = TOUR[k] + j * w, TOUR[k] + (j + 1) * w; e = .035; s = .17; n1 = round((a1 - a0) * RAYON[k] / s); n0 = round((a1 - a0) * RAYON[k - 1] / s); nr = round((RAYON[k] - RAYON[k - 1]) / s); T = []
        pt = lambda a, r: (math.sin(a) * r, math.cos(a) * r)
        for i in range(n1): a = a0 + (a1 - a0) * i / n1; T.append(pt(a + e / 9 * (1 if i == 0 else 0), bord(k, a) - .05))
        for i in range(nr): u = i / nr; r = bord(k, a1) * (1 - u) + bord(k - 1, a1) * u; T.append(pt(a1 - e / r, r - .05 * (1 - u)))
        for i in range(n0): a = a1 + (a0 - a1) * i / n0; T.append(pt(a, bord(k - 1, a) + e))
        for i in range(nr): u = i / nr; r = bord(k - 1, a0) * (1 - u) + bord(k, a0) * u; T.append(pt(a0 + e / r, r - .05 * u))
        m = (RAYON[k] + RAYON[k - 1]) / 2; am = (a0 + a1) / 2; f = .9 if k == 2 else 1.15; c = pt(am, m)
        bloc_glace(A, T, c, [(-.3, 0, 0), (-.5, .01, .25), (-.8, .04, .7), (-1.15, -.02, 1), (-1.5 * f, .12, 1), (-1.95 * f, .34, 1), (-2.4 * f, .62, 1), (-2.8 * f, .9, .8), (-3.1 * f, 1.02, .5)], j * 3.1 + k)
        glacons(A, [(math.sin(a) * (bord(k, a) - .28), -1.5 * f + RNG.uniform(-.2, .1), math.cos(a) * (bord(k, a) - .28), RNG.uniform(.5, 1.25)) for a in np.linspace(a0 + .06, a1 - .06, 6) + RNG.uniform(-.03, .03, 6)], RNG)
A = M['p0'] = Atelier(60); N = 168
bloc_glace(A, [(math.sin(a) * bord(0, a), math.cos(a) * bord(0, a)) for a in np.arange(N) / N * TAU], (0, 0), [(-.3, 0, 0), (-.5, .01, .25), (-.8, .05, .7), (-1.3, .05, 1.1), (-1.9, .3, 1.3), (-2.6, .85, 1.5), (-3.4, 1.3, 1.6), (-4.3, 1.45, 1.6), (-5.2, 1.3, 1.6), (-6.1, .9, 1.6), (-6.8, .35, 1.6), (-7.6, .1, 1.4)], 5)
glacons(A, [(math.sin(a) * 4.15, -1.95, math.cos(a) * 4.15, RNG.uniform(.5, 1.3)) for a in RNG.uniform(0, TAU, 34)], RNG)

# ---------- Banquise autour ----------
def plaque(A, x, z, r, y, h=1.3, seed=0, n=56, s=1.0):
    """plaque de glace flottante : dessus enneigé un peu bosselé, tranche bleue"""
    R = lambda a: r * (1 + .2 * bruit(math.sin(a) * 1.3 + seed, 2, math.cos(a) * 1.3) + .1 * bruit(math.sin(a) * 4 + seed, 7, math.cos(a) * 4)); nv = max(5, int(r * 1.1))
    sol = lambda a, v: (x + math.sin(a) * R(a) * v * s, y + .16 * bruit(x + math.sin(a) * v * r * .5, seed, z + math.cos(a) * v * r * .5) - .1 * v ** 8, z + math.cos(a) * R(a) * v)
    A.grid('r-neige', lambda u, v: sol(u * TAU, max(.001, v)), n, nv, NG, closed=True, flip=True, jit=0)
    def flanc(u, v): a = u * TAU; px, py, pz = sol(a, 1 + .03 * math.sin(v * PI) * r ** -.5 + .05 * bruit(math.sin(a) * 6, v * 3 + seed, math.cos(a) * 6) * min(1, v * 4)); return px, py - v * h, pz
    A.grid('r-glace', flanc, n, 5, jit=0, flip=True, col=lambda u, v: NG * max(0, 1 - v * 3.2) + (GL * (1 - v) + GP * v) * min(1, v * 3.2))
def iceberg(A, x, z, r, h, seed, ry=0, s=(1, 1, 1), y=MER):
    """montagne de glace à pans coupés : faces raides turquoise, dessus enneigés"""
    rng = np.random.default_rng(seed); K = rng.normal(size=(26, 3)); K[:, 1] = np.abs(K[:, 1]) * .55 + .05; K /= np.linalg.norm(K, axis=1)[:, None]; W = rng.uniform(.62, 1, 26); nu, nv = 72, 30; V = []
    for j in range(nv + 1):
        for i in range(nu): a = i / nu * TAU; b = j / nv * PI / 2; d = np.array((math.sin(a) * math.cos(b), math.sin(b), math.cos(a) * math.cos(b))); q = K @ d; l = np.where(q > .05, W / np.maximum(q, .05), 9).min(); p = d * min(l, 1.25); p = p + .025 * np.array([bruit(*(p * 5 + o)) for o in (seed, seed + 9, seed + 17)]); V.append((p[0] * r, p[1] * h * 1.1 - .6, p[2] * r))
    V = np.array(V); F = [[j * nu + i, j * nu + (i + 1) % nu, (j + 1) * nu + (i + 1) % nu, (j + 1) * nu + i] for j in range(nv) for i in range(nu)]; g = {'r-neige': [], 'r-glace': []}; C = np.zeros((len(V), 3)); cn = np.zeros(len(V)); up = np.zeros(len(V))
    for q in F: nn = np.cross(V[q[1]] - V[q[0]], V[q[3]] - V[q[0]]) + np.cross(V[q[3]] - V[q[2]], V[q[1]] - V[q[2]]); nn /= np.linalg.norm(nn) + 1e-9; up[q] += nn[1]; cn[q] += 1; g['r-neige' if nn[1] > .52 else 'r-glace'].append(q)
    up /= np.maximum(cn, 1); t = np.clip(V[:, 1] / h, 0, 1); k = np.clip((up - .3) * 2.6, 0, 1)[:, None]; C = (GP * .9 * (1 - t[:, None]) + GL * 1.1 * t[:, None]) * (1 + .22 * np.sin(V[:, 1:2] * 2.6 + V[:, :1] * .5)) * (1 - k) + NG * k
    with A.at((x, y, z), ry, s): [A.add(m, V, q, np.clip(C, 0, 1.3), jit=0) for m, q in g.items() if q]
A = M['decor'] = Atelier(3)
HAUT = -5.5; plaque(A, -29, -25, 13, HAUT, 2.4, 1, 90, 1.15); plaque(A, 32, -27, 14, HAUT, 2.4, 2, 96, 1.2)
for i, (x, z, r) in enumerate(((-18, 7, 2.6), (-23, -2, 3.4), (-16.5, -6, 1.4), (18.5, 8, 2.9), (22, -3, 2.2), (16.5, -12, 1.8), (26, 4, 3.2), (-29, 9, 3.8), (3, -24, 2.9), (-7, -29, 2.1), (11, -33, 3.3), (-3, -41, 4.2), (-14, 15, 1.8), (13.5, 15.5, 1.5), (21, 16, 2.5), (-24, 17, 2.8), (36, -7, 4), (-38, -6, 3.6))): plaque(A, x, z, r, MER + .42 + .1 * (i % 3), 1.1, i + 5, 36)
for i, (x, z, r, h) in enumerate(((-11, -52, 6, 10), (13, -58, 8, 15), (54, -24, 8, 13), (-54, -17, 9, 14), (-37, -55, 7, 9), (38, -60, 7, 10), (-23, -66, 6, 13), (1, -36, 2.3, 3), (24, -15, 1.7, 2.6), (-41, 4, 4, 6), (45, 6, 5, 7))): iceberg(A, x, z, r, h, 30 + i, i * .9)
# Petit plateau des éliminés
T = M['banc'] = Atelier(4); plaque(T, 0, 0, 3.3, 0, 1.5, 21, 52, 1.25); bloc_glace(T, [(math.sin(a) * 3.5, math.cos(a) * 2.9) for a in np.arange(80) / 80 * TAU], (0, 0), [(-.9, 0, .3), (-1.5, .2, 1), (-2.4, .6, 1.4), (-3.6, .7, 1.5), (-4.8, .3, 1.5), (-6, -.1, 1.4)], 8)
# Rivage et montagnes
def relief(x, z):
    k = ss(-66, -104, z); d = 0; f = .028; a = 1
    for o in range(5): d += a * (1 - abs(bruit(x * f + o * 7.1, 3.3, z * f + o * 3.7)) * 2.1); f *= 2.05; a *= .5
    return MER - 1.6 + 2.6 * ss(-58, -66, z + 4 * bruit(x * .06, 1, 0)) + k * max(0, d - .55) * 22 * (.75 + .5 * ss(20, 110, abs(x)))
nu, nv = 190, 74; X = lambda u: (u - .5) * 320; Z = lambda v: -56 - 92 * v; Hm = np.array([[relief(X(i / nu), Z(j / nv)) for i in range(nu + 1)] for j in range(nv + 1)]); gz, gx = np.gradient(Hm, 92 / nv, 320 / nu); pente = 1 / np.sqrt(1 + gx ** 2 + gz ** 2)
def roche(u, v): i, j = round(u * nu), round(v * nv); k = np.clip((.66 + .12 * bruit(X(u) * .2, 4, Z(v) * .2) - pente[j, i]) * 6, 0, 1); return NG * (1 - k) + ROC * .8 * k
A.grid('r-neige', lambda u, v: (X(u), Hm[round(v * nv), round(u * nu)], Z(v)), nu, nv, col=roche, jit=0)
log('relief')

# ---------- Igloo, feu et luges ----------
with A.at((-27, HAUT - .1, -27), .55, 1.25):
    R_ = 2.7
    for j in range(7):
        b0 = j / 7 * PI / 2 * .97; b1 = (j + 1) / 7 * PI / 2 * .97; n = max(4, round(13 * math.cos(b0) + 2))
        for i in range(n):
            am = (i + .5 * (j % 2)) / n * TAU; 
            if j < 3 and abs(math.atan2(math.sin(am), math.cos(am))) < .36: continue
            bm = (b0 + b1) / 2; l = TAU * R_ * math.cos(bm) / n * .965; h = R_ * (b1 - b0) * .95
            with A.at((math.sin(am) * R_ * math.cos(bm), R_ * math.sin(bm) * 1.02, math.cos(am) * R_ * math.cos(bm)), am, 1, -bm): A.box('r-neige', l, h, .5, b=.09, seg=2, tint=lin('#e6f2ff') * (1 + .1 * A.r.normal()), jit=.03)
    A.ball('r-neige', R_ * .9, (0, 0, 0), n=26, tint='#9db9dd', jit=0)
    for j in range(7): # entrée voûtée
        t = (j + .5) / 7 * PI
        for z in (2.6, 3.2): 
            with A.at((math.cos(t) * 1.02, math.sin(t) * 1.22, z), 0, 1, 0, t - PI / 2): A.box('r-neige', .58, .42, .58, b=.08, tint='#eaf4ff', jit=.05)
    A.ball('lumiere', .8, (0, .62, 2.35), (1, 1.1, .1), 18, tint='#ff9a3c'); A.light((0, .9, 3.9), 90, '#ff9440')
    A.box('r-bois-x', 1.5, .07, .5, (-2.9, .42, 2.5), (0, .5, 0), b=.03, tint='#c0662e'); [A.tube('r-bois-x', [(-3.6 + dx, .1, 2.6 + dz), (-2.4 + dx, .1, 2.0 + dz), (-2.15 + dx, .36, 1.88 + dz)], .05, 7, 4, '#8a4f38') for dx, dz in ((0, 0), (.2, .42))]; [A.tube('r-bois-z', [(-3.3 + i * .5, .1, 2.45 - i * .25), (-3.3 + i * .5, .42, 2.45 - i * .25)], .035, 6, 1, '#8a4f38') for i in range(3)]
def feu(x, z): # brasero de manchots
    with A.at((x, HAUT, z)):
        for i in range(7): a = i / 7 * TAU; A.ball('r-rocaille', .26, (math.sin(a) * .7, .1, math.cos(a) * .7), (1, .75, 1), 10, tint='#7d8399')
        for i in range(4): a = i / 4 * TAU; A.tube('r-bois', [(math.sin(a) * .5, .08, math.cos(a) * .5), (-math.sin(a) * .1, .62, -math.cos(a) * .1)], .085, 7, 1, '#6b4430')
        A.light((0, 1.0, 0), 130, '#ff8a30')
feu(-21.5, -20.5)
# ---------- Vieux bateau pris dans la glace ----------
with A.at((31, HAUT + .25, -28), -.5, 1.28, .05, -.13):
    L_ = 7.6; B_, B2, NOIR = '#9a5a34', '#6e3d28', '#4a2c22'
    larg = lambda u, v: 2.25 * (1 - abs(u) ** (3.2 if u < 0 else 2.2)) ** .7 * (.28 + .72 * min(1, v * 1.25) ** .55) + .05; pont = lambda u: 1.75 + .95 * u * u + (.25 if u > 0 else .1)
    coque = lambda s: (lambda u, v: ((u * 2 - 1) * L_ * (1 + .09 * v * (u * 2 - 1)), -1.5 + v * (pont(u * 2 - 1) + 1.5), s * larg(u * 2 - 1, v)))
    for s in (1, -1): A.grid('r-bois-x', coque(s), 48, 14, jit=0, flip=s < 0, double=True, col=lambda u, v: lin(NOIR if v < .25 else '#2f8f9c' if .72 < v < .84 else B_) * (.8 + .35 * (int(v * 14) % 2)))
    for s in (1, -1):
        for v, r in ((.72, .07), (.84, .07), (1, .13)): A.tube('r-bois-x', [tuple(np.array(coque(s)(u, v)) + (0, 0, s * .03)) for u in np.linspace(0, 1, 17)], r, 7, 2, '#e0b070' if v == 1 else B2)
        for u in (.3, .42, .54, .66): x, y, z = coque(s)(u, .62); A.box('r-bois-x', .5, .46, .1, (x, y, z + s * .03), b=.04, tint=B2); A.box('lumiere', .34, .3, .06, (x, y, z + s * .09), b=.02, tint='#ffb45a')
    A.grid('r-neige', lambda u, v: ((u * 2 - 1) * L_ * .99, pont(u * 2 - 1) - .28 + .1 * bruit(u * 9, v * 3), (v * 2 - 1) * (larg(u * 2 - 1, .93) - .02)), 40, 8, '#eef5ff', jit=0, flip=True)
    A.box('r-bois-x', 2.9, 1.5, 3.0, (-4.9, 2.9, 0), b=.08, tint='#b0693c'); A.box('r-neige', 3.3, .34, 3.4, (-4.9, 3.75, 0), b=.16, seg=3, tint=NG)
    for z in (-.9, 0, .9): A.box('lumiere', .08, .5, .5, (-3.43, 3.0, z), b=.02, tint='#ffc56a')
    for s in (1, -1): [A.box('lumiere', .5, .5, .08, (x, 3.0, s * 1.52), b=.02, tint='#ffc56a') for x in (-5.6, -4.3)]
    for x, h in ((-1.6, 9.6), (3.0, 8.2)):
        A.tube('r-bois', [(x, 1, 0), (x - .1, 1 + h * .5, 0), (x - .25, 1 + h, 0)], [.2, .16, .08], 9, 3, '#8d5535')
        for y, w in ((h * .5, 2.9), (h * .78, 2.1)):
            A.tube('r-bois-z', [(x - .1, 1 + y, -w), (x - .1, 1 + y + .05, 0), (x - .1, 1 + y, w)], [.07, .11, .07], 7, 3, '#8d5535')
            A.tube('r-toile', [(x, .84 + y, t * w * .92) for t in np.linspace(-1, 1, 15)], [.1 + .13 * abs(math.sin(i * PI / 3.5)) for i in range(15)], 9, 2, '#f1e3c8'); A.tube('r-neige', [(x - .02, 1.08 + y, t * w * .9) for t in np.linspace(-1, 1, 9)], .1, 7, 2, NG)
        for s in (1, -1): [A.tube('r-toile', [(x - .15, 1 + h * .88, 0), (x + dx, 1.9, s * 2.05)], .028, 5, 1, '#4b4038') for dx in (-.9, 0, .9)]
    A.tube('r-bois-x', [(6.6, 2.5, 0), (9.9, 4.1, 0)], [.17, .08], 8, 1, '#8d5535'); [A.tube('r-toile', p, .028, 5, 3, '#4b4038') for p in ([(9.8, 4.05, 0), (2.8, 8.4, 0)], [(2.75, 9.0, 0), (-1.8, 10.3, 0)], [(-1.85, 10.4, 0), (-7.2, 3.1, 0)])]
    A.grid('r-toile', lambda u, v: (-1.9 - u * 1.7, 10.25 - v * .85 + .1 * math.sin(u * 7), .22 * math.sin(u * 6)), 12, 4, '#e8453c', double=True, jit=0); A.grid('r-toile', lambda u, v: (-1.9 - u * 1.7, 10.25 - v * .85 + .1 * math.sin(u * 7), .22 * math.sin(u * 6) - .01), 12, 4, '#e8453c', flip=True, jit=0)
    for x, y, z in ((7.2, 3.3, .5), (-6.6, 4.4, 1.3), (-6.6, 4.4, -1.3), (.7, 4.0, 1.9), (.7, 4.0, -1.9)): A.ball('lumiere', .2, (x, y, z), n=12, tint='#ffc25a'); A.lathe('r-metal', [(.0005, .36), (.1, .3), (.24, .2)][::-1], 8, (x, y, z), '#4a4038'); A.light((x, y, z), 34, '#ffa94a')
    for u in np.linspace(.08, .95, 26): x, y, z = coque(1)(u, 1); glacons(A, [(x, y - .1, z + .05, .3 + .5 * A.r.random())], A.r)
# ---------- Sapins, manchots, souffle d'eau ----------
def sapin_enneige(A):
    A.tube('r-ecorce', [(0, -.3, 0), (0, 1.4, 0), (0, 5.2, 0)], [.24, .17, .04], 8, 2, '#6a4632')
    for j in range(7):
        y = .8 + j * .66; r = 1.75 * (1 - j / 7.6); n = 9 - j // 2
        for i in range(n):
            a = (i + .5 * (j % 2)) / n * TAU + A.r.uniform(-.1, .1); l = r * A.r.uniform(.88, 1.12)
            with A.at((0, y + .2, 0), a, 1, .38): A.ball('r-feuillage', 1, (0, -.06, l * .52), (l * .25, .13, l * .55), 9, tint=lin('#1f7a5c') * A.r.uniform(.8, 1.25), jit=0); A.ball('r-neige', 1, (0, .035, l * .5), (l * .215, .12, l * .5), 9, tint=NG, jit=0)
    A.ball('r-neige', .2, (0, 5.3, 0), (1, 1.5, 1), 10, tint=NG, jit=0)
sapin_enneige(M.setdefault('sapin', Atelier(8)))
def manchot(A, n, dos_='#2b3a63'):
    a = lambda k: max(8, round(n * k)); BEC = '#ff9a35'
    A.lathe('r-plume', [(.0005, .02), (.3, .03), (.44, .2), (.48, .5), (.43, .86), (.35, 1.1), (.33, 1.28), (.24, 1.46), (.1, 1.55), (.0005, 1.56)], n, tint=dos_, sub=2, jit=0)
    A.ball('r-plume', .4, (0, .56, .19), (.92, 1.2, .9), a(1.1), tint='#fffdf6', jit=0); [A.ball('r-plume', .17, (s * .12, 1.24, .18), (1, 1.1, .9), a(.55), tint='#fff3d8', jit=0) for s in (-1, 1)]; A.ball('r-plume', .2, (0, 1.0, .25), (1.3, .5, .8), a(.6), tint='#ffc15a', jit=0)
    A.lathe('r-caoutchouc', [(.085, 0), (.06, .12), (.0005, .24)], a(.4), (0, 1.19, .32), BEC, r=(PI / 2 + .1, 0, 0), jit=0); [A.ball('r-laque', .042, (s * .13, 1.3, .33), (1, 1.3, .6), 8, tint='#11131f', jit=0) for s in (-1, 1)]
    [A.ball('r-caoutchouc', .17, (s * .19, .05, .16), (.95, .42, 1.4), a(.5), tint=BEC, jit=0) for s in (-1, 1)]
manchot(M.setdefault('manchot', Atelier(9)), 22)
A2 = M['aile'] = Atelier(10); A2.ball('r-plume', .3, (0, -.24, 0), (.28, 1.1, .62), 12, tint='#2b3a63', jit=0)
A2 = M['echarpe'] = Atelier(11); A2.lathe('r-bouclette', [(.36 + math.cos(a) * .09, math.sin(a) * .08) for a in np.linspace(-PI, PI, 9)], 20, (0, 1.05, .02), '#ffffff', jit=0); A2.box('r-bouclette', .19, .42, .1, (.18, .82, .42), (-.2, .2, .1), b=.045, tint='#ffffff', jit=0); A2.lathe('r-bouclette', [(.35, 1.38), (.34, 1.47), (.2, 1.62), (.0005, 1.67)], 18, tint='#ffffff', sub=1, jit=0); A2.ball('r-bouclette', .11, (0, 1.72, 0), n=10, tint='#ffffff', jit=0)
def sol(x, z):
    i = (x / 320 + .5) * nu; j = (-56 - z) / 92 * nv; return float(Hm[min(nv, max(0, round(j))), min(nu, max(0, round(i)))])
SAP = []
for _ in range(1500):
    x, z = RNG.uniform(-120, 120), RNG.uniform(-98, -64); y = sol(x, z)
    if len(SAP) < 110 and MER + .1 < y < 7 and all((x - q[0]) ** 2 + (z - q[2]) ** 2 > 9 for q in SAP) and bruit(x * .05, 8, z * .05) > -.12: SAP.append((x, y - .1, z, RNG.uniform(0, 6), RNG.uniform(1.0, 1.9)))
for x, z, s in ((-36, -31, 1.25), (-33.5, -34, 1.0), (-38.5, -26, .95), (-31, -35, .8), (40, -33, 1.2), (43, -28, 1.0), (37.5, -36.5, .9), (-41, -22, .7), (22.5, -31, .8)): SAP.append((x, HAUT - .1, z, x, s))
MAN = [[-22.9, HAUT, -19.3, 1.9, 1], [-20.2, HAUT, -19.6, -1.9, 1.05], [-20.6, HAUT, -21.9, -.7, .9], [-23.1, HAUT, -21.8, .8, .95], [-25, HAUT, -17.2, .5, 1], [-27.5, HAUT, -17.6, .7, .8], [-31.5, HAUT, -16.3, .8, 1.05], [22.5, HAUT, -21, -.6, 1], [24.3, HAUT, -19.4, -.7, .85], [26.2, HAUT, -18.4, -.7, 1.05], [-22.6, MER + .55, -2, 1.5, 1], [-24.3, MER + .55, -3, 1.4, .8], [18, MER + .55, 7.6, -1.9, .95], [3.2, MER + .55, -24, .1, 1], [4.6, MER + .55, -23.4, -.2, .8]]
log('formes')

MAT = materials(); objs = []
for i, (n, A) in enumerate(M.items()):
    for o in A.build(n, MAT):
        o.location = (0, 0, 0) if n == 'decor' else (600 + (i % 6) * 40, (i // 6) * 40, 0); objs.append(o)  # chacun à l'écart, pour sa propre lumière
        if n == 'sapin':
            for x, y, z, ry, s in SAP: c = bpy.data.objects.new('copie', o.data); c.location = (x, -z, y); c.rotation_euler = (0, 0, ry); c.scale = (s, s, s); bpy.context.scene.collection.objects.link(c)
for m in MAT.values():
    n = m.node_tree.nodes['Principled BSDF'].inputs['Normal']; [m.node_tree.links.remove(l) for l in list(n.links)]
log('sommets', sum(len(o.data.vertices) for o in objs))
lampes = []
for p, w, c, r in M['decor'].lights: l = bpy.data.lights.new('feu', 'POINT'); l.energy = w * 2.2; l.color = lin(c)[:3]; l.shadow_soft_size = .3; o = bpy.data.objects.new('feu', l); o.location = (p[0], -p[2], p[1]); bpy.context.scene.collection.objects.link(o); lampes.append(o)
Sc = cycles(48); W = bpy.data.worlds.new('ciel'); Sc.world = W; W.use_nodes = True; bg = W.node_tree.nodes['Background']; bg.inputs[1].default_value = 1.05
# Ciel de crépuscule polaire : bleu lumineux au-dessus, violet rosé à l'horizon, mer bleue en dessous
nt = W.node_tree; tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange'); cr = nt.nodes.new('ShaderNodeValToRGB'); mr.inputs['From Min'].default_value = -1; e = cr.color_ramp.elements
e[0].position = .35; e[0].color = (*lin('#4a7fd0'), 1); e[1].position = .9; e[1].color = (*lin('#dfeaff'), 1); k = e.new(.55); k.color = (*lin('#e0c4ff'), 1); nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], mr.inputs['Value']); nt.links.new(mr.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0])
MAT['lumiere'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 0
so = sun((-16, 24, 15), '#ffe3cf', 3.2); so.hide_render = True; cuire(objs, 'jourA', ('DIRECT', 'INDIRECT'), 256); so.hide_render = False; bg.inputs[1].default_value = 0
for l in lampes: l.hide_render = True
cuire(objs, 'jourB', ('INDIRECT',), 256)
for o in objs:
    if 'lumiere' in o.name: continue
    me = o.data; me.color_attributes.new('jour', 'FLOAT_COLOR', 'POINT'); c = combler(me, lire(me, 'jourA') + lire(me, 'jourB')); me.color_attributes['jour'].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
r = lambda v: round(float(v), 3); exporter(objs, os.path.join(HERE, '..', 'public', 'brume3d', 'neige'), ('jour',), nom=lambda o: o.name.split('_')[0], extra=dict(sapins=[[r(v) for v in p] for p in SAP], manchots=[[r(v) for v in p] for p in MAN])); log('exporté')
