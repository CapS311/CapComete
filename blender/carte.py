# Toute la carte de Brumebourg, style pâte à modeler.
# blender -b --factory-startup --python carte.py -- [rendu] [cuire] [vite]
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from doux import *
import mathutils.geometry as mg
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else ['rendu']; T0 = time.time(); log = lambda *a: print(f'[{time.time() - T0:5.1f}s]', *a, flush=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
cases = json.load(open(os.path.join(HERE, 'cases.json'))); TOP = 2.6; TERR = [(2.2, -14.2), (8.8, -7.7), (16, -6.8), (25, -6.2), (36.5, -10.6), (40, -18), (40, -37), (0, -37), (-1, -20)]
RNG = np.random.default_rng(11); rnd = RNG.random; uni = RNG.uniform
def dedans(x, z, P=TERR):
    r = False
    for i in range(len(P)): (a, b), (c, d) = P[i], P[i - 1]; r ^= (b > z) != (d > z) and x < (c - a) * (z - b) / (d - b) + a
    return r
E = [(cases[a['id']], cases[b]) for a in cases for b in a['next']]; PLAT = [(a, b) for a, b in E if (a['path'] != 'pont' and b['path'] != 'pont') or max(a['y'], b['y']) < .1]
def dists(X, Z, L=E):
    m = np.full(np.shape(X), 1e9)
    for a, b in L: dx, dz = b['x'] - a['x'], b['z'] - a['z']; t = np.clip(((X - a['x']) * dx + (Z - a['z']) * dz) / (dx * dx + dz * dz), 0, 1); m = np.minimum(m, (X - a['x'] - dx * t) ** 2 + (Z - a['z'] - dz * t) ** 2)
    return np.sqrt(m)
dist = lambda x, z, L=E: float(dists(x, z, L))
ETANG = (-5.5, 3.6, 11.2, 6.6); etang = lambda x, z: math.hypot((x - ETANG[0]) / ETANG[2], (z - ETANG[1]) / ETANG[3]) + bruit(x * .3, z * .3, 2) * .1
def sol(x, z, d=None):
    d = dist(x, z, PLAT) if d is None else d; y = .5 * bruit(x * .14, z * .14) * ss(2, 6, d); y += 9 * ss(.95, 2, math.hypot(x / 47, z / 40)) * (.12 + .88 * ss(26, -6, z)); p = etang(x, z)
    return mix(y, -1.5, ss(1.12, .72, p) * ss(1.5, 2.6, d)) if p < 1.25 else y
haut = lambda x, z: TOP if dedans(x, z) else sol(x, z)
# Zones : le jeu n'affiche que celles qui sont dans l'image
ZONES = {}
def Z(x, z):
    n = 'manoir' if dedans(x, z) else ('ouest' if x < -14 else 'est' if x > 14 else 'centre') + ('N' if z < -5 else 'S'); return ZONES.setdefault(n, Atelier(len(ZONES) + 5))
S = Atelier(7); ZONES['sol'] = S; M = ZONES['manoir'] = Atelier(8)
# ---------- Sol ----------
gx = np.concatenate([np.arange(-112, -50, 4.), np.arange(-50, 50, .42), np.arange(50, 113, 4.)]); gz = np.concatenate([np.arange(-104, -38, 4.), np.arange(-38, 34, .42), np.arange(34, 90, 4.)]); X, Y = np.meshgrid(gx, gz); D, DP = dists(X, Y), dists(X, Y, PLAT); V = []; C = []
base, fonce2, clair, sable, tombes, champ, vase = (lin(c) for c in ('#cfe0c0', '#98cb9c', '#e6eabc', '#ffd9a0', '#d9c4e6', '#f0b67c', '#e8d9a0'))
for j, z in enumerate(gz):
    for i, x in enumerate(gx):
        V.append((x, -.6 if dedans(x, z) else sol(x, z, DP[j, i]), z)); b = bruit(x * .11, z * .11, 5); c = base + (fonce2 - base) * ss(.0, .45, b); c = c + (clair - c) * ss(-.1, -.5, b); c = c + (tombes - c) * .8 * ss(11, 7, math.hypot(x + 32, z - 15.5)); c = c + (champ - c) * ss(1.15, .8, math.hypot((x - 21) / 8.4, (z - 1) / 5.4)); c = c + (vase - c) * ss(1.3, 1.05, etang(x, z)); C.append(c + (sable - c) * ss(3.0, 2.3, D[j, i] + bruit(x * .6, z * .6) * .8))
nx = len(gx); F = [[j * nx + i, (j + 1) * nx + i, (j + 1) * nx + i + 1, j * nx + i + 1] for j in range(len(gz) - 1) for i in range(nx - 1)]; U = np.array([(p[0], -p[2]) for p in V]) / UV['herbe']; S.add('herbe', V, F, np.array(C), [U[q] for q in F], jit=0); log('sol')
# ---------- Chemins ----------
def courbe(ids, pas=10):
    P = [np.array((cases[i]['x'], cases[i]['y'], cases[i]['z'])) for i in ids]; Q = []
    for i in range(1, len(P) - 2):
        for s in range(pas): t = s / pas; a, b, c, d = P[i - 1:i + 3]; Q.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    Q = np.array(Q + [P[-2]]); T = np.gradient(Q, axis=0); T[:, 1] = 0; T /= np.linalg.norm(T, axis=1)[:, None]; return Q, T, np.stack([-T[:, 2], T[:, 1] * 0, T[:, 0]], 1), np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))])
def chemin(ids, y=.07):
    Q, T, N, L = courbe(ids); n = len(Q); m = 8; V = []; U = []; k = UV['paves']
    for i in range(n):
        for j in range(m + 1): w = (j / m * 2 - 1) * 1.8; q = Q[i] + N[i] * w; V.append((q[0], y + .05 * (1 - (w / 1.8) ** 2), q[2])); U.append((q[0] / k, -q[2] / k))
    F = [[i * (m + 1) + j, i * (m + 1) + j + 1, (i + 1) * (m + 1) + j + 1, (i + 1) * (m + 1) + j] for i in range(n - 1) for j in range(m)]; U = np.array(U)
    if np.cross(np.array(V[1]) - V[0], np.array(V[m + 1]) - V[0])[1] < 0: F = [q[::-1] for q in F]
    S.add('paves', V, F, '#ffffff', [U[q] for q in F], jit=0); seg = {(a, b) for a, b in zip(ids, ids[1:])}; autres = [e for e in E if (e[0]['id'], e[1]['id']) not in seg]
    for s in (-1, 1):
        t = .2
        while t < L[-1] - .4:
            w = uni(1.05, 1.5); i = min(n - 1, np.searchsorted(L, t + w / 2)); q = Q[i] + N[i] * s * 1.95; t += w + .05
            if dist(q[0], q[2], autres) < 1.95: continue
            Z(q[0], q[2]).box('uni', w, .46, .52, (q[0], .06, q[2]), (0, -math.atan2(T[i][2], T[i][0]), 0), b=.2, tint=PIERRE, jit=.03, seg=2)
chemin([32, *range(33, 44), *range(0, 23), 23]); chemin([8, 9, 44, 45], .055); chemin([49, 50, 51, 38, 39], .055); chemin([3, 4, *range(52, 59), 13, 14], .055)
# Pont : planches rondes, poteaux et corde
Q, T, N, L = courbe([9, 44, 45, 46, 47, 48, 49, 50, 51], 16); t = 1.35
while t < L[-1] - 1.2:
    i = np.searchsorted(L, t); q = Q[i]; a = -math.atan2(T[i][2], T[i][0]); A = Z(q[0], q[2]); A.box('uni', .56, .22, 3.6 + .25 * (i % 2), (q[0], max(q[1], .0) - .02, q[2]), (0, a, 0), b=.1, tint=('#d9a066', '#c98a55', '#e3b077')[i % 3], jit=.03, seg=2); t += .6
for s in (-1, 1):
    P = [Q[np.searchsorted(L, t)] + N[np.searchsorted(L, t)] * s * 1.75 for t in np.linspace(1.4, L[-1] - 1.3, 14)]
    for k, p in enumerate(P):
        A = Z(p[0], p[2]); A.tube('uni', [(p[0], -1.4, p[2]), (p[0], p[1] + .75, p[2])], .16, 11, 3, BOISF, jit=0); A.ball('uni', .2, (p[0], p[1] + .8, p[2]), n=14, tint=OR, jit=0)
        if k: o = P[k - 1]; c = (o + p) / 2; A.tube('uni', [(o[0], o[1] + .62, o[2]), (c[0], c[1] + .36, c[2]), (p[0], p[1] + .62, p[2])], .065, 8, 5, CREME, jit=0)
# ---------- Terrasse du manoir ----------
xs = [p[0] for p in TERR]; zs = [p[1] for p in TERR]; st = .4; pts = [Vector(p) for p in TERR] + [Vector((x + .01, z + .013)) for x in np.arange(min(xs), max(xs), st) for z in np.arange(min(zs), max(zs), st) if dedans(x, z)]; n = len(TERR); ov, _, of, *_ = mg.delaunay_2d_cdt(pts, [], [list(range(n))], 1, 1e-4)
V = [(p.x, TOP, p.y) for p in ov]; F = [list(q) for q in of]; F = [q if np.cross(np.array(V[q[1]]) - V[q[0]], np.array(V[q[2]]) - V[q[0]])[1] > 0 else q[::-1] for q in F]; U = np.array([(p.x, -p.y) for p in ov]) / (UV['paves'] * 1.05); M.add('paves', V, F, '#f3e4ff', [U[q] for q in F], jit=0)
trous = []
for a, b in E:
    ia, ib = dedans(a['x'], a['z']), dedans(b['x'], b['z'])
    if ia != ib:
        lo, hi = 0, 1
        for _ in range(16): t = (lo + hi) / 2; lo, hi = (t, hi) if dedans(mix(a['x'], b['x'], t), mix(a['z'], b['z'], t)) == ia else (lo, t)
        trous.append((mix(a['x'], b['x'], lo), mix(a['z'], b['z'], lo)))
A = M
for i in range(len(TERR)):
    (x, z), (X2, Z2) = TERR[i], TERR[(i + 1) % len(TERR)]; L = math.hypot(X2 - x, Z2 - z)
    if 5 <= i <= 7: continue
    with A.at(((x + X2) / 2, 0, (z + Z2) / 2), -math.atan2(Z2 - z, X2 - x)):
        paroi(A, 'mur', L + .1, TOP + .6, (0, -.6, .02), tint='#ffffff', ao=.8, pas=.35); A.box('uni', L + .3, .5, .6, (0, .05, .12), tint=OMBRE, b=.22, seg=3, jit=0)
        libre = lambda u, r=2.35: all(math.hypot(mix(x, X2, u / L + .5) - g[0], mix(z, Z2, u / L + .5) - g[1]) > r for g in trous)
        n = round(L / 1.7)
        for k in range(n): u = -L / 2 + (k + .5) * L / n; A.box('uni', L / n - .03, .46, 1.0, (u, TOP + .06, -.05), b=.2, seg=3, tint=PIERRE, jit=.02) if libre(u, 2.0) else 0
        n = max(2, round(L / 3.4))
        for k in range(n + 1):
            u = -L / 2 + k * L / n; w = L / n
            if libre(u) and (k < n or i in (4, 8)): A.box('uni', .82, 1.35, .82, (u, TOP + .85, -.05), b=.2, seg=3, tint=PIERRE, jit=0); A.box('uni', 1.05, .3, 1.05, (u, TOP + 1.55, -.05), b=.14, seg=3, tint=OMBRE, jit=0); A.ball('uni', .4, (u, TOP + 1.98, -.05), n=20, tint=OR if k % 2 else PIERRE, jit=0)
            if k < n:
                for j in range(1, 5): v = u + j * w / 5; (A.tube('uni', [(v, TOP + .2, -.05), (v, TOP + 1.25, -.05)], .075, 10, 2, NOIR, jit=0), A.ball('uni', .13, (v, TOP + 1.36, -.05), n=12, tint=OR, jit=0)) if libre(v) else 0
                if libre(u + w / 2, 2.6): A.tube('uni', [(u + .35, TOP + .98, -.05), (u + w / 2, TOP + .9, -.05), (u + w - .35, TOP + .98, -.05)], .07, 10, 5, NOIR, jit=0)
        for q in range(int(L / 4)):
            u0 = uni(-L / 2 + .8, L / 2 - .8); ww = uni(.6, 1.1); hh = uni(1, 2)
            if libre(u0, 2.8): lierre(A, lambda u, v: (u0 + (u - .5) * ww * 2 * (1 - v * .6), TOP + .1 - v * hh, .42 - .34 * min(1, v * 3)), (0, 0, 1), 260)
def escalier(lo, hi):
    a, b = cases[lo], cases[hi]; dx, dz = b['x'] - a['x'], b['z'] - a['z']; L = math.hypot(dx, dz); s0 = 1.2; ln = L - s0 - .9; n = max(4, round((b['y'] - a['y']) / .19) - 2); H = b['y'] - a['y']; A = M
    with A.at((a['x'], 0, a['z']), math.atan2(dx, dz)):
        for i in range(n): h = a['y'] + (i + 1) * H / n; A.box('uni', 3.4, h + .5, ln / n + .14, (0, h / 2 - .25, s0 + (i + .5) * ln / n), tint=PIERRE if i % 2 else '#ddd0f5', b=.1, seg=3, jit=0)
        for s in (-1, 1): y1, y2 = a['y'], a['y'] + H; A.prism('uni', [(0, -.3), (ln, -.3), (ln, y2 + .35), (0, y1 + .35)], .55, (s * 1.95, 0, s0), (0, -PI / 2, 0), tint='#cdbdf0', jit=0); boudin(A, [(s * 1.95, y1 + .42, s0 - .05), (s * 1.95, y2 + .42, s0 + ln)], .33, PIERRE, 6); A.box('uni', .86, y1 + 1.35, .86, (s * 1.95, (y1 + 1.35) / 2 - .1, s0 - .2), b=.2, seg=3, tint=PIERRE, jit=0); A.ball('uni', .4, (s * 1.95, y1 + 1.5, s0 - .2), n=20, tint=OR, jit=0)
        if a['y'] > 1: A.box('mur', 4.3, a['y'] + .5, 3.4, (0, a['y'] / 2 - .27, 0), b=.15, seg=3, tint='#ffffff', jit=0); A.box('paves', 4.4, .2, 3.5, (0, a['y'] - .01, 0), b=.09, tint='#ffffff', jit=0)
escalier(22, 23); escalier(23, 24); escalier(33, 32); escalier(32, 31)
# ---------- Constructions ----------
pris = []
def pose(x, z, ry, s, fn, r=1.5, rz=0, y=None):
    pris.append((x, z, r)); A = Z(x, z)
    with A.at((x, haut(x, z) - .04 if y is None else y, z), ry, s, 0, rz): fn(A)
pose(18, -28.5, 0, 1.08, manoir, 13); log('manoir'); pose(18.2, -11.4, 0, 1, lambda A: fontaine(A, (0, 0, 0)), 2.8)
pose(-33.5, -13.5, .75, 1.08, lambda A: chaumiere(A, ROUGE, 5.4), 4.4, .02); pose(-26.5, -20.8, .35, 1.12, lambda A: chaumiere(A, BLEU, 5, h=3.1, pic=3.2, mur='#ffd9e2', volet=ROUGE, ch=-1, pt='#4a8fe8'), 4.4, -.025)
pose(-18.5, -22.6, -.08, 1.05, lambda A: chaumiere(A, PRUNE, 5.8, 4.6, volet=VERT, pt='#3fae9a'), 4.6, .015); pose(-10.2, -21.2, -.3, 1.05, lambda A: chaumiere(A, VERT, 4.7, h=2.9, pic=3.3, mur='#fff2b8', volet=PRUNE, ch=-1), 4.2, .03); pose(-37.5, -5.8, 1.25, 1, lambda A: chaumiere(A, TURQ, 4.8, mur='#ffe0c8', volet='#ff8a4a', pt='#9a5fd6'), 4, -.02)
MOULIN = (38.4, 2.4); pose(*MOULIN, -.55, 1.05, moulin, 4.2)
for x, z, a, s, f, r in ((.8, 14.6, .3, 1, puits, 1.8), (-19.3, -7.2, .7, 1, charrette, 2.4), (20.8, 1.6, -.25, 1.05, epouvantail, 1.8), (-30.3, 15.2, .3, .78, crypte, 2.6), (5.8, 25.8, .4, 1, panneau, 1), (-12.8, 17.2, -.4, 1, panneau, 1), (-26, 5.2, .9, 1, panneau, 1), (10.6, 9.6, .5, 1, panneau, 1)): pose(x, z, a, s, f, r)
for x, z, f in ((-14.5, -7.4, 0), (-30.8, -16.4, 0), (5.9, 11.9, 0), (-13.5, -8.0, 1), (4.7, 11.4, 1)): pose(x, z, .4, 1, (lambda A: caisse(A, (0, 0, 0))) if f else (lambda A: tonneau(A, (0, 0, 0))), .8)
pose(-10.5, .4, .7, 1.1, barque, 0, y=-.5); pris.pop(); pose(cases[0]['x'], cases[0]['z'] - 2.75, 0, .95, portail, 3)
for i, dx, dz, a, s, f in ((0, 5.4, -6, -.2, .86, phare), (6, 2.9, -2.9, -.2, .92, etal), (15, -3.3, -2.6, .6, .95, baron), (26, 1.6, -3.5, 0, 1, pie), (33, -3.7, -.2, .7, .92, lambda A: etal(A, CREME, ROUGE))): pose(cases[i]['x'] + dx, cases[i]['z'] + dz, a, s, f, 2.2)
for a, b in E:
    if b['door'] and not a['door']: x, z = mix(a['x'], b['x'], .5), mix(a['z'], b['z'], .5); pose(x, z, math.atan2(b['x'] - a['x'], b['z'] - a['z']), 1, grille, 0, y=0); pris.pop()
for x, z, a in ((-7.4, 18.6, -1.4), (-16.4, 14.8, .4), (-32.4, 5.5, 0), (-26.2, -5.4, 3.1), (-21.3, -17, -1.2), (-9.4, -16.6, -1.8), (-2.2, -10.8, -1.2), (28.2, -3.4, .2), (25.2, 11.2, 1.8), (11, 13.4, .1), (15.4, 18.6, 1.2), (9.2, -20.6, 0), (25.6, -20.8, 3.1), (32.2, -14.4, 2.4), (6.2, -17, .5), (13.6, -9, 1.2), (23.2, -8.9, 1.9)): pose(x, z, a, 1, lambda A: reverbere(A, (0, 0, 0)), .8)
for x, y, z, a in ((-26, 2.35, 5.2, 1), (-12.8, 2.35, 17.2, -.5), (5.8, 2.35, 25.8, .3)): corbeau(Z(x, z), (x, y + sol(x, z), z), a)
for i in range(300):
    x, z = -45 + rnd() * 30, 2 + rnd() * 28
    if math.hypot((x + 32) / 12, (z - 15.5) / 11) < 1 and dist(x, z) > 2.6 and all(math.hypot(a - x, b - z) > r + .75 for a, b, r in pris): pose(x, z, (rnd() - .5) * .6, .95 + rnd() * .25, lambda A: tombe(A, i % 4), .8, (rnd() - .5) * .1)
log('constructions')
# ---------- Végétation : un modèle, beaucoup de copies ----------
INST = {}; put = lambda n, x, y, z, s, ry=None: INST.setdefault(n, []).append((x, y, z, rnd() * TAU if ry is None else ry, s))
def degage(x, z, h, y): # rien de haut entre la caméra et une case
    for n in cases:
        d = z - n['z']
        if 0 <= d <= 14 and abs(x - n['x']) <= 4 + h * .35 and y + h >= n['y'] + .2 + d * .7: return False
    return True
pres = lambda x, z, r: any(math.hypot(a - x, b - z) < q + r for a, b, q in pris)
for i in range(200):
    a = rnd() * TAU; r = math.sqrt(rnd()); x, z = 21 + math.cos(a) * r * 7.2, 1 + math.sin(a) * r * 4.5; s = uni(.4, .85)
    if len(INST.get('citrouille', ())) < 24 and dist(x, z) > 2.6 and not pres(x, z, s * 1.1):
        pris.append((x, z, s)); k = len(INST.get('citrouille', ()))
        if k % 5 == 0 and k not in getattr(degage, 'k', set()): degage.k = getattr(degage, 'k', set()) | {k}; citrouille(Z(x, z), (x, sol(x, z) - .05, z), max(.6, s), True, uni(-.4, .4)); continue
        put('citrouille', x, sol(x, z) - .05, z, s)
sap = []
for i in range(12000):
    x, z = (rnd() - .5) * 176, -80 + rnd() * 116; o = math.hypot(x / 40, (z + 2) / 31)
    if len(sap) >= 400: break
    if o < 1.02 or z > 34 or dedans(x, z) or dist(x, z) < 3.8 or pres(x, z, 1.8) or math.hypot(x - 18, z + 28) < 14: continue
    y, s = sol(x, z), uni(.8, 1.45)
    if not degage(x, z, 8.5 * s, y) or any(math.hypot(a - x, b - z) < 3.1 for a, b in sap): continue
    sap.append((x, z)); put('sapinLoin' if o > 1.55 or z < -46 else ('sapinA', 'sapinB')[i % 2], x, y - .2, z, s)
for x, z, s in ((-42.5, 13, 1.2), (-41.5, 3, 1.1), (-24, 11, .8), (-15, -10, .85), (36, -4, 1), (43, 9, 1.2), (-33, 28, .9), (-1.5, -17.5, 1), (5.2, -23.5, 1.05), (33.5, -21.5, 1.15), (-14, -27, 1.2), (-39, -15, 1.2), (36, 12, 1), (13.2, 1.2, .72)):
    y = haut(x, z)
    if dist(x, z) > 2.5 and degage(x, z, 4.8 * s, y): put('arbre', x, y, z, s); pris.append((x, z, 1.1))
for i in range(5200):
    x, z = (rnd() - .5) * 96, -36 + rnd() * 70; d = dist(x, z)
    if d < 2.75 or dedans(x, z) or etang(x, z) < 1.1 or pres(x, z, .35): continue
    y, t, massif = sol(x, z), rnd(), bruit(x * .16, z * .16, 9)
    if t < .05 and d > 3.2 and not pres(x, z, 1.0): put('buisson', x, y - .1, z, uni(.65, 1.1)); pris.append((x, z, 1.1))
    elif t < .065: put('rocher', x, y - .1, z, uni(.35, .8)); pris.append((x, z, .7))
    elif t < .085: put('champignon', x, y, z, uni(.8, 1.4)); pris.append((x, z, .4))
    elif massif > .08 and t < .3: put(('bouquetA', 'bouquetB')[i % 2], x, y - .02, z, uni(.9, 1.3)); pris.append((x, z, .45))
    elif t > .925: put('touffe', x, y - .03, z, uni(.8, 1.35)); pris.append((x, z, .3))
for i in range(60):
    a = rnd() * TAU; x, z = ETANG[0] + math.cos(a) * ETANG[2] * 1.02, ETANG[1] + math.sin(a) * ETANG[3] * 1.02
    if dist(x, z) > 2.3: put('roseau', x, sol(x, z) - .05, z, uni(.8, 1.3))
for i in range(60):
    a = rnd() * TAU; r = uni(.3, .8); x, z = ETANG[0] + math.cos(a) * ETANG[2] * r, ETANG[1] + math.sin(a) * ETANG[3] * r
    if dist(x, z) > 2.4 and math.hypot(x + 10.5, z - .4) > 2.6 and all(math.hypot(x - q[0], z - q[2]) > 1.5 for q in INST.get('nenuphar', ())): put('nenuphar', x, -.43, z, uni(.8, 1.4))
def roseau(A):
    for i in range(5): a = i * 1.26; A.tube('uni', [(math.cos(a) * .15, 0, math.sin(a) * .15), (math.cos(a) * .25, .8, math.sin(a) * .25), (math.cos(a) * .42, 1.25 + .2 * (i % 2), math.sin(a) * .42)], [.05, .045, .03], 7, 2, '#4cb85a', jit=0); i % 2 or A.ball('uni', .1, (math.cos(a) * .42, 1.45 + .2 * (i % 2), math.sin(a) * .42), (1, 2.2, 1), 10, tint='#a8643c', jit=0)
bouquet = lambda cs: lambda A: [fleur(A, (math.cos(k * 2.4) * .34 * k ** .5, 0, math.sin(k * 2.4) * .34 * k ** .5), 1 - .1 * k, c) for k, c in enumerate(cs)]
MODELES = dict(sapinA=lambda A: sapin(A, (0, 0, 0), 1, .7), sapinB=lambda A: sapin(A, (0, 0, 0), 1, .7), sapinLoin=lambda A: sapin(A, (0, 0, 0), 1, .4), arbre=lambda A: arbre_mort(A, (0, 0, 0)), buisson=lambda A: buisson(A, (0, 0, 0), 1), rocher=lambda A: rocher(A, (0, 0, 0), 1), champignon=lambda A: champignon(A, (0, 0, 0)), bouquetA=bouquet(('#ff6fa0', '#ffc02e', '#ffffff')), bouquetB=bouquet(('#4fb4ff', '#ff7d5a', '#c07bff')), touffe=lambda A: touffe(A, (0, 0, 0)), roseau=roseau, nenuphar=lambda A: nenuphar(A, (0, 0, 0)), citrouille=lambda A: citrouille(A, (0, 0, 0), 1), ailes=ailes)
# Collines rondes au loin
for i in range(15): a = PI + i / 14 * PI; r = 134 + (i % 3) * 9; S.ball('uni', 26 + (i % 4) * 4, (math.cos(a) * r, -5, math.sin(a) * r * .9), (1.25, .85 + .25 * (i % 3), 1), 28, tint=('#8fd6a0', '#7cc9b0', '#9adf9a')[i % 3], jit=0)
# Cases : l'anneau est sculpté, le dôme coloré est posé par le jeu
DO = Atelier(3)
for c in cases:
    Z(c['x'], c['z']).lathe('uni', [(1.1, .05), (1.27, .05), (1.33, .12), (1.28, .2), (1.17, .22), (1.1, .16)], 40, (c['x'], c['y'] + .03, c['z']), '#ffffff', sub=2, jit=0); DO.lathe('uni', [(1.18, .12), (1.14, .2), (.95, .28), (.6, .335), (.0005, .36)], 40, (c['x'], c['y'] + .03, c['z']), dict(B='#1f7dff', R='#ff3b4e', C='#5fd02f', G='#ff3b4e', E='#17bf6c', K='#ffb11f', X='#ff8a1f', I='#17bf6c', V='#a042f0').get(c['type'], '#a042f0'), sub=2, jit=0)
LAMPES = [l for A in ZONES.values() for l in A.lights]; MAT = materials(); objs = []
for n, A in ZONES.items(): objs += A.build(n, MAT)
objs = [o for o in objs if len(o.data.polygons)]; domes = DO.build('domes', MAT)
tri = lambda o: len(o.data.loops) - 2 * len(o.data.polygons); log('triangles fixes', sum(map(tri, objs)), {k: len(v) for k, v in INST.items()})
# Modèles : rangés loin de la carte, sur leur petit rond d'herbe, pour recevoir leur propre lumière
protos = []; copies = []; G = Atelier(9)
for i, (n, f) in enumerate(MODELES.items()):
    A = Atelier(40 + i); f(A); px = 600 + i * 40
    if n != 'ailes': G.lathe('uni', [(7, 0), (.0005, 0)], 24, (px, -.02, 0), '#6fcf52', jit=0)
    for o in A.build(n, MAT):
        o.location = (px, 0, 0); protos.append(o)
        for x, y, z, ry, s in (INST.get(n, ()) if n != 'ailes' else ()): c = bpy.data.objects.new('copie', o.data); c.location = (x, -z, y); c.rotation_euler = (0, 0, ry); c.scale = (s, s, s); bpy.context.scene.collection.objects.link(c); copies.append(c)
G.build('ronds', MAT); a, s = -.55, 1.05; hx, hz = MOULIN[0] + math.sin(a) * 2.95 * s, MOULIN[1] + math.cos(a) * 2.95 * s; HUB = (round(hx, 3), round(sol(*MOULIN) - .04 + 6.5 * s, 3), round(hz, 3), a, s)
for o in protos:
    if o.name.startswith('ailes'): c = bpy.data.objects.new('copie', o.data); c.location = (HUB[0], -HUB[2], HUB[1]); c.rotation_euler = (0, 0, a); c.scale = (s, s, s); bpy.context.scene.collection.objects.link(c); copies.append(c)
bpy.ops.mesh.primitive_plane_add(size=2); eau = bpy.context.object; eau.scale = (ETANG[2] * 1.25, ETANG[3] * 1.25, 1); eau.location = (ETANG[0], -ETANG[1], -.42); w = bpy.data.materials.new('eau'); w.use_nodes = True; w.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*lin('#35c4e8'), 1); w.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .1; eau.data.materials.append(w)
Sc = bpy.context.scene; [setattr(o, 'visible_shadow', False) for o in Sc.objects if o.type == 'MESH' and 'lumiere' in o.data.name]
log('triangles affichés', sum(map(tri, objs)) + sum(map(tri, copies)), 'modèles', {o.name: tri(o) for o in protos})
cycles(32 if 'vite' in args else 96); W = bpy.data.worlds.new('ciel'); Sc.world = W; W.use_nodes = True; bg = W.node_tree.nodes['Background']
def ambiance(nuit):
    for o in [o for o in Sc.objects if o.type == 'LIGHT']: bpy.data.objects.remove(o)
    bg.inputs[0].default_value = (*lin('#6f78ff' if nuit else '#bcdcff'), 1); bg.inputs[1].default_value = .85 if nuit else 1.15; MAT['lumiere'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 1.7 if nuit else 1.0
    if nuit:
        for p, w, c, r in LAMPES: l = bpy.data.lights.new('l', 'POINT'); l.energy = w * 5; l.color = lin(c); l.shadow_soft_size = r; o = bpy.data.objects.new('l', l); o.location = (p[0], -p[2], p[1]); Sc.collection.objects.link(o)
        return sun((-17, 28, 11), '#a9b8ff', 2.3)
    return sun((15, 30, 17), '#fff0d0', 3.6)
if 'rendu' in args:
    VUES = dict(ensemble=((2, 24, 44), (1, 1, -6), 42), village=((-24, 11, 4), (-24, 2.5, -15), 46), marais=((-6, 9, 20), (-6, .5, 2), 46), tombes=((-30, 10, 33), (-31, 1, 14), 46), entree=((3, 8, 34), (2, 3, 18), 46), champ=((26, 9, 19), (27, 2, 0), 46), manoir=((13, 11.5, 14), (17.5, 5.2, -14), 44))
    for nom, (p, t, f) in VUES.items():
        camera(p, t, f)
        for nuit in ((0,) if 'vite' in args else (0, 1)): ambiance(nuit); Sc.render.filepath = os.path.join(HERE, 'rendus', f'{nom}-{"nuit" if nuit else "jour"}.png'); bpy.ops.render.render(write_still=True); log(nom, nuit)
if 'cuire' in args:
    [bpy.data.objects.remove(o) for o in domes]
    for m in MAT.values():
        n = m.node_tree.nodes['Principled BSDF'].inputs['Normal']; [m.node_tree.links.remove(l) for l in list(n.links)]
    lum = MAT['lumiere'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength']; k = 320; tous = objs + protos
    for nuit, nom in ((True, 'nuit'), (False, 'jour')):
        so = ambiance(nuit); so.hide_render = True; cuire(tous, nom + 'A', ('DIRECT', 'INDIRECT'), k); so.hide_render = False
        for o in [o for o in Sc.objects if o.type == 'LIGHT' and o != so]: bpy.data.objects.remove(o)
        bg.inputs[1].default_value = 0; e = lum.default_value; lum.default_value = 0; cuire(tous, nom + 'B', ('INDIRECT',), k); lum.default_value = e
        for o in tous:
            if 'lumiere' in o.name: continue
            me = o.data; me.color_attributes.new(nom, 'FLOAT_COLOR', 'POINT'); c = combler(me, lire(me, nom + 'A') + lire(me, nom + 'B')); me.color_attributes[nom].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
        log('cuit', nom)
    LP = np.array([p for p, *_ in LAMPES]); LC = np.array([lin(c) * w for _, w, c, _ in LAMPES])
    def lueur(x, y, z): d2 = ((LP - (x, y + 1, z)) ** 2).sum(1) + 1.5; return [round(float(v), 3) for v in np.minimum(1.4, (LC * (5 / (4 * PI * PI * d2) * .55)[:, None]).sum(0))]
    r = lambda v: round(float(v), 3); extra = dict(copies={n: [[r(x), r(y), r(z), r(ry), r(s), *lueur(x, y, z)] for x, y, z, ry, s in L] for n, L in INST.items()}, lampes=[[*(r(v) for v in p), r(w), c] for p, w, c, _ in LAMPES], moulin=HUB, etang=ETANG)
    dst = os.path.join(HERE, '..', 'public', 'brume3d'); exporter(tous, os.path.join(dst, 'carte'), ('nuit', 'jour'), nom=lambda o: o.name.rsplit('_', 1)[0], extra=extra); textures_web(dst); log('exporté')
