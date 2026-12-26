"""Le socle de Brumebourg : relief, île, chemins, escaliers, ponts, et les outils communs aux quartiers.
Chaque quartier est un fichier voisin avec une fonction construire(W). Les cases viennent de cases.json (cases.mjs les lit dans shared/maps.js)."""
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from doux import *
import mathutils.geometry as mg
T0 = time.time(); log = lambda *a: print(f'[{time.time() - T0:5.1f}s]', *a, flush=True)
cases = json.load(open(os.path.join(HERE, 'cases.json'))); TOP = 2.6; EAU = -1.05
C0 = {}; [C0.setdefault(c['path'], c['id']) for c in cases]
# La place du départ (type D, dernière case) : son allée passe par « via », des points de passage sans case, ajoutés à la suite.
DEPART = next((c for c in cases if c['type'] == 'D'), None); NVRAI = len(cases); ALLEE = []
if DEPART:
    but = DEPART['next'][0]; ALLEE = [DEPART['id'], *range(NVRAI, NVRAI + len(DEPART['via'])), but]; cases += [dict(id=NVRAI + i, x=x, y=y, z=z, type='via', path='depart', next=[ALLEE[i + 2]], door=False, place=None, star=False) for i, (x, z, y) in enumerate(DEPART['via'])]; DEPART['next'] = [ALLEE[1]]
def case(chemin, i): return cases[C0[chemin] + i]
TERR = [(2.2, -14.2), (8.8, -7.7), (16, -6.8), (25, -6.2), (33.5, -8.8), (31.2, -13), (31, -19), (34, -24), (36, -38), (0, -38), (-1, -20)]
RNG = np.random.default_rng(11); rnd = RNG.random; uni = RNG.uniform
def dedans(x, z, P=TERR):
    r = False
    for i in range(len(P)): (a, b), (c, d) = P[i], P[i - 1]; r ^= (b > z) != (d > z) and x < (c - a) * (z - b) / (d - b) + a
    return r
E = [(cases[a['id']], cases[b]) for a in cases for b in a['next']]
PONTS = {C0['pont'] + i for i in range(1, 6)} | {C0['nord'] + 1, C0['sud']}; est_pont = lambda a, b: a['id'] in PONTS or b['id'] in PONTS
PLAT = [(a, b) for a, b in E if not est_pont(a, b)]; MARCHES = [(a, b) for a, b in E if abs(a['y'] - b['y']) > .6 and not est_pont(a, b)]
def dists(X, Z, L=E):
    m = np.full(np.shape(X), 1e9)
    for a, b in L: dx, dz = b['x'] - a['x'], b['z'] - a['z']; t = np.clip(((X - a['x']) * dx + (Z - a['z']) * dz) / (dx * dx + dz * dz), 0, 1); m = np.minimum(m, (X - a['x'] - dx * t) ** 2 + (Z - a['z'] - dz * t) ** 2)
    return np.sqrt(m)
dist = lambda x, z, L=E: float(dists(x, z, L))
ETANG = (-5.5, 3.6, 12.6, 7.6); ILE = (-7.0, 3.2, 3.9); ILOTS = [] # îlots en plus : (x, z, rayon, hauteur)
etang = lambda x, z: math.hypot((x - ETANG[0]) / ETANG[2], (z - ETANG[1]) / ETANG[3]) + bruit(x * .3, z * .3, 2) * .1
# Contour de l'île (spline fermée)
RIVE = [(-46, -36), (-36, -45), (-20, -47), (-6, -46), (14, -47), (32, -46), (46, -42), (57, -34), (62, -20), (64, -6), (62, 8), (60, 18), (54, 25), (42, 28), (33, 31), (28, 38), (18, 41.5), (4, 41.5), (-8, 38.5), (-15, 34), (-26, 32.5), (-38, 30), (-45, 24), (-47.5, 12), (-44, 0), (-45.2, -6.4), (-49.2, -8.9), (-54, -11.3), (-56.3, -16.2), (-54.9, -21.2), (-51, -23.8), (-47.2, -25.8), (-46, -30.5)]
def spline(P, k=10):
    n = len(P); P = np.array(P, float); return np.array([.5 * (2 * P[i] + (P[(i + 1) % n] - P[i - 1]) * t + (2 * P[i - 1] - 5 * P[i] + 4 * P[(i + 1) % n] - P[(i + 2) % n]) * t * t + (3 * P[i] - P[i - 1] - 3 * P[(i + 1) % n] + P[(i + 2) % n]) * t ** 3) for i in range(n) for t in np.arange(k) / k])
RIVES = spline(RIVE)
# Points qui façonnent le relief : (x, z, hauteur, poids). Les quartiers peuvent en ajouter avant monte().
RELIEF = [(45.5, -28, 6.6, 6), (39, -29, 5.6, 4), (52, -25, 5.2, 3), (43.5, -14.5, 4.2, 1.5), (10, -43, 2.2, 3), (26, -43, 2.6, 3), (-40, -40, 1.2, 2), (-28, -24, .8, 1), (-30, -28, 1.1, 1), (-46, 20, .4, 2), (41, 9.5, .55, 3), (56, -8, 1.6, 2)]
PAS = .5; GX = np.arange(-62, 78.01, PAS); GZ = np.arange(-60, 56.01, PAS); H = COTE = DC = None
ADOUCI = [] # zones aplanies : (x, z, rayon, hauteur ou None)
def ssn(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def monte():
    """calcule le relief sur une grille ; sol(x, z) le lit ensuite"""
    global H, COTE, DC
    X, Z = np.meshgrid(GX, GZ); S = np.zeros_like(X); W = np.zeros_like(X)
    for a, b in PLAT:
        L = math.hypot(b['x'] - a['x'], b['z'] - a['z']); marche = abs(a['y'] - b['y']) > .6
        for k in np.linspace(0, 1, 9): u = (np.clip((k * L - 1.35) / (L - 2.5), 0, 1) if marche else k); h = mix(a['y'], b['y'], u); w = ((X - mix(a['x'], b['x'], k)) ** 2 + (Z - mix(a['z'], b['z'], k)) ** 2 + .25) ** -2.; S += w * h; W += w
    for x, z, h, p in RELIEF: w = p * 4 * ((X - x) ** 2 + (Z - z) ** 2 + 2) ** -2.; S += w * h; W += w
    y = S / W; DC = dists(X, Z, PLAT); B = np.array([[bruit(x * .14, z * .14) for x in GX] for z in GZ]); B2 = np.array([[bruit(x * .3, z * .3, 2) for x in GX] for z in GZ]); y += .55 * B * ssn(2.2, 6, DC)
    for x, z, r, h in ADOUCI: h = sol0(y, x, z) if h is None else h; y = y + (h - y) * ssn(r + 1.6, r, np.hypot(X - x, Z - z))
    # côte : distance signée au rivage, positive à l'intérieur
    m = np.full(X.shape, 1e9); ins = np.zeros(X.shape, bool); R = RIVES
    for i in range(len(R)):
        a, b = R[i - 1], R[i]; d = b - a; t = np.clip(((X - a[0]) * d[0] + (Z - a[1]) * d[1]) / (d @ d), 0, 1); m = np.minimum(m, np.hypot(X - a[0] - d[0] * t, Z - a[1] - d[1] * t)); ins ^= ((a[1] > Z) != (b[1] > Z)) & (X < (b[0] - a[0]) * (Z - a[1]) / (b[1] - a[1] + 1e-12) + a[0])
    COTE = np.where(ins, m, -m) + B2 * 1.1 * ssn(3, 6, DC); y = -2.6 + (y + 2.6) * ssn(-3.2, 2.4, COTE) - 1.6 * ssn(-3, -14, COTE)
    p = np.hypot((X - ETANG[0]) / ETANG[2], (Z - ETANG[1]) / ETANG[3]) + B2 * .1; y = np.where(p < 1.25, y + (-1.6 - y) * ssn(1.1, .72, p) * ssn(1.5, 2.8, DC), y)
    i = np.hypot(X - ILE[0], (Z - ILE[1]) * 1.1); y = y + (.78 - y) * ssn(ILE[2], ILE[2] - 1.6, i)
    for x, z, r, h in ILOTS: y = np.maximum(y, y + (h - y) * ssn(r, r - 1.5, np.hypot(X - x, Z - z)))
    H = y
def lire_grille(G, x, z):
    u = min(max((x - GX[0]) / PAS, 0), len(GX) - 1.001); v = min(max((z - GZ[0]) / PAS, 0), len(GZ) - 1.001); i, j = int(u), int(v); u -= i; v -= j; return float((G[j, i] * (1 - u) + G[j, i + 1] * u) * (1 - v) + (G[j + 1, i] * (1 - u) + G[j + 1, i + 1] * u) * v)
sol0 = lire_grille; sol = lambda x, z: lire_grille(H, x, z); cote = lambda x, z: lire_grille(COTE, x, z)
haut = lambda x, z: TOP if dedans(x, z) else sol(x, z)

class Monde:
    """Le chantier : un atelier par quartier et par carré de 22 unités (le jeu n'affiche que ceux de l'image)."""
    def __init__(W): W.at = {}; W.z = 'sol'; W.pris = []; W.inst = {}; W.modeles = {}; W.mobiles = {}; W.ancres = {}; W.places = {}
    def A(W, x, z, zone=None): k = (zone or W.z, math.floor(x / 22), math.floor(z / 22)); return W.at.setdefault(k, Atelier(len(W.at) + 5))
    def pose(W, x, z, ry, s, fn, r=1.5, rz=0, y=None):
        """pose une construction, au niveau du sol ; r : rayon occupé"""
        if r: W.pris.append((x, z, r))
        A = W.A(x, z)
        with A.at((x, haut(x, z) - .04 if y is None else y, z), ry, s, 0, rz): fn(A)
    def pres(W, x, z, r): return any((a - x) ** 2 + (b - z) ** 2 < (q + r) ** 2 for a, b, q in W.pris)
    def copie(W, n, x, z, s=1, ry=None, y=None, d=0): W.inst.setdefault(n, []).append((x, (haut(x, z) if y is None else y) - d, z, rnd() * TAU if ry is None else ry, s))
    def modele(W, n, fn): W.modeles.setdefault(n, fn)
    def mobile(W, n, fn, p=None, ry=0, s=1):
        """pièce animée par le jeu : modelée autour de son pivot, posée en p"""
        W.modeles.setdefault(n, fn); W.mobiles.setdefault(n, [])
        if p is not None: W.mobiles[n].append((*(round(float(v), 3) for v in p), round(ry, 4), s))
    def lampe(W, x, z, a, p=55): W.pose(x, z, a, 1, lambda A: reverbere(A, (0, 0, 0), 0, p), .8)
def degage(x, z, h, y, r=0):
    """vrai si rien de haut n'est posé entre la caméra et une case"""
    for n in cases:
        d = z + r - n['z']
        if 0 <= d <= 15 and abs(x - n['x']) <= 3.2 + r and y + h >= n['y'] + .4 + d * .72: return False
    return True

# ---------- Chemins ----------
STYLE = dict(main=('#ffffff', PIERRE), pont=('#fff3e0', PIERRE), nord=('#fff3e0', PIERRE), sud=('#fff3e0', PIERRE), cimetiere=('#d9cdf5', '#cfc6ee'), bois=('#e8d3b0', 'rondin'), ruelle=('#ffdcc4', '#f3c9a8'), potager=('#ffe2bd', 'brique'), moulin=('#fff0cf', '#f7deb0'), colline=('#d8e2ff', '#c9d6fb'), quai=('#e9e6f2', '#d5dcec'), depart=('#ffeec9', PIERRE))
def courbe(ids, pas=10):
    P = [np.array((cases[i]['x'], cases[i]['y'], cases[i]['z'])) for i in ids]; Q = []
    for i in range(1, len(P) - 2):
        for s in range(pas): t = s / pas; a, b, c, d = P[i - 1:i + 3]; Q.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    Q = np.array(Q + [P[-2]]); T = np.gradient(Q, axis=0); T[:, 1] = 0; T /= np.linalg.norm(T, axis=1)[:, None]; return Q, T, np.stack([-T[:, 2], T[:, 1] * 0, T[:, 0]], 1), np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))])
def sous_marches(x, z, seg):
    """1 au milieu d'un escalier : les pavés passent dessous"""
    m = 0.
    for a, b in MARCHES:
        if (a['id'], b['id']) not in seg: continue
        dx, dz = b['x'] - a['x'], b['z'] - a['z']; L = math.hypot(dx, dz); t = ((x - a['x']) * dx + (z - a['z']) * dz) / L; e = abs((x - a['x']) * dz - (z - a['z']) * dx) / L
        if e < 2.2: m = max(m, float(ssn(1.25, 1.6, t) * ssn(L - 1.25, L - 1.6, t)))
    return m
def route(W, ids, style, y=.07, larg=1.8):
    teinte, bord = STYLE[style]; Q, T, N, L = courbe(ids); n = len(Q); m = 8; V = []; U = []; k = UV['paves']; pas = set(zip(ids, ids[1:])); S = W.A(Q[n // 2][0], Q[n // 2][2], 'sol')
    for i in range(n):
        for j in range(m + 1): w = (j / m * 2 - 1) * larg; q = Q[i] + N[i] * w; V.append((q[0], (Q[i][1] if Q[i][1] < TOP - .5 and dedans(q[0], q[2]) else haut(q[0], q[2])) + y + .05 * (1 - (w / larg) ** 2) - .45 * sous_marches(q[0], q[2], pas), q[2])); U.append((q[0] / k, -q[2] / k))
    F = [[i * (m + 1) + j, i * (m + 1) + j + 1, (i + 1) * (m + 1) + j + 1, (i + 1) * (m + 1) + j] for i in range(n - 1) for j in range(m)]; U = np.array(U)
    if np.cross(np.array(V[1]) - V[0], np.array(V[m + 1]) - V[0])[1] < 0: F = [q[::-1] for q in F]
    S.add('paves', V, F, teinte, [U[q] for q in F], jit=0); seg = {(a, b) for a, b in zip(ids, ids[1:])}; autres = [e for e in E if (e[0]['id'], e[1]['id']) not in seg]
    for s in (-1, 1):
        t = .2
        while t < L[-1] - .4:
            w = uni(1.05, 1.5); i = min(n - 1, np.searchsorted(L, t + w / 2)); q = Q[i] + N[i] * s * (larg + .15); t += w + .05; a = -math.atan2(T[i][2], T[i][0])
            if dist(q[0], q[2], autres) < 1.95 or dist(q[0], q[2], MARCHES) < 1.96 and MARCHES or dedans(q[0], q[2]): continue
            h = sol(q[0], q[2]); A = W.A(q[0], q[2], 'sol')
            if bord == 'rondin': u = np.array((math.cos(a) * w / 2, 0, -math.sin(a) * w / 2)); c = np.array((q[0], h + .1, q[2])); A.tube('uni', [tuple(c - u), tuple(c + u)], .2, 10, 1, ('#b0744a', '#a0663f', '#c08556')[int(rnd() * 3)], jit=.05); [A.tube('uni', [tuple(c + e * u), tuple(c + e * u * 1.03)], .15, 10, 1, '#f0cf9d', jit=0) for e in (-1, 1)]
            elif bord == 'brique': [A.box('uni', w / 3 - .04, .4, .3, (q[0] + e * math.cos(a) * w / 3, h + .06, q[2] - e * math.sin(a) * w / 3), (0, a, .35), b=.09, tint=('#ff9b72', '#f0835c', '#ffb08a')[int(rnd() * 3)], jit=.04, seg=2) for e in (-1, 0, 1)]
            else: A.box('uni', w, .46, .52, (q[0], h + .04, q[2]), (0, a, 0), b=.2, tint=bord, jit=.03, seg=2)
def marches(W, a, b):
    """escalier taillé entre deux cases, avec murets et boules"""
    lo, hi = (a, b) if a['y'] < b['y'] else (b, a); dx, dz = hi['x'] - lo['x'], hi['z'] - lo['z']; L = math.hypot(dx, dz); s0 = 1.32; ln = L - 2 * s0; Hh = hi['y'] - lo['y']; n = max(4, round(Hh / .2)); A = W.A(lo['x'], lo['z'], 'sol'); st = STYLE[hi['path'] if lo['path'] == 'main' else lo['path']]; c1 = st[1] if st[1][0] == '#' else PIERRE; c2 = tuple(lin(c1) * .9)
    with A.at((lo['x'], lo['y'], lo['z']), math.atan2(dx, dz)):
        for i in range(n): h = (i + 1) * Hh / n; A.box('uni', 3.5, h + 1.2, ln / n + .14, (0, h / 2 - .52, s0 + (i + .5) * ln / n), tint=c1 if i % 2 else c2, b=.09, seg=3, jit=0)
        for s in (-1, 1):
            A.prism('uni', [(0, -1), (ln, -1), (ln, Hh + .3), (0, .3)], .5, (s * 2.0, 0, s0), (0, -PI / 2, 0), tint=c2, jit=0); A.grid('uni', lambda u, v: (s * 2.27, mix(-1, .3 + u * Hh, v), s0 + u * ln), 8, 12, c1, jit=0, flip=s > 0); boudin(A, [(s * 2.0, .36, s0 - .05), (s * 2.0, Hh + .36, s0 + ln)], .3, c1, 6)
            for z, y in ((s0 - .15, 0), (s0 + ln + .15, Hh)): A.box('uni', .74, 1.7, .74, (s * 2.0, y - .1, z), b=.18, seg=3, tint=c1, jit=0); A.ball('uni', .33, (s * 2.0, y + 1.0, z), n=18, tint=OR, jit=0)
def pont(W, ids, bouts=(1.35, 1.2), teintes=('#d9a066', '#c98a55', '#e3b077')):
    """pont de planches : pieux plantés dans l'eau, traverses, garde-corps de corde"""
    Q, T, N, L = courbe(ids, 16); t = bouts[0]; fin = L[-1] - bouts[1]; A = lambda q: W.A(q[0], q[2], 'etang'); i0 = 0
    while t < fin: i = np.searchsorted(L, t); q = Q[i]; A(q).box('uni', .56, .22, 3.6 + .25 * (i0 % 2), (q[0], q[1] - .04, q[2]), (0, -math.atan2(T[i][2], T[i][0]), 0), b=.1, tint=teintes[i0 % 3], jit=.03, seg=2); t += .6; i0 += 1
    K = max(3, round((fin - bouts[0]) / 2.1) + 1); ts = np.linspace(bouts[0] + .05, fin - .1, K)
    for s in (-1, 1):
        P = [Q[np.searchsorted(L, t)] + N[np.searchsorted(L, t)] * s * 1.78 for t in ts]
        for k, p in enumerate(P):
            B = A(p); y0 = min(-1.5, sol(p[0], p[2]) - .3); B.tube('uni', [(p[0], y0, p[2]), (p[0], p[1] + .78, p[2])], .17, 11, 3, BOISF, jit=0); B.ball('uni', .21, (p[0], p[1] + .83, p[2]), n=14, tint=OR, jit=0)
            if k: o = P[k - 1]; c = (o + p) / 2; B.tube('uni', [(o[0], o[1] + .64, o[2]), (c[0], c[1] + .4, c[2]), (p[0], p[1] + .64, p[2])], .07, 8, 5, CREME, jit=0); B.tube('uni', [(o[0], o[1] - .28, o[2]), (p[0], p[1] - .28, p[2])], .13, 8, 2, '#8f5a3a', jit=0)
    for t in ts: i = min(len(Q) - 1, np.searchsorted(L, t)); a, b = Q[i] + N[i] * 1.7, Q[i] - N[i] * 1.7; A(a).tube('uni', [(a[0], a[1] - .26, a[2]), (b[0], b[1] - .26, b[2])], .12, 8, 1, '#8f5a3a', jit=0)
def chemins(W):
    n = C0; r = lambda c, k: [n[c] + i for i in range(k)]
    route(W, [23, 24, 25, 26, 27, 28, 29, 30, 31, 32], 'main', .06)
    route(W, [31, *range(32, 44), *range(0, 23), 23, 24], 'main')
    route(W, [8, 9, n['pont'], n['pont'] + 1], 'pont', .055); route(W, [n['pont'] + 5, n['pont'] + 6, n['pont'] + 7, 38, 39], 'pont', .055); route(W, [21, 21, n['nord'], n['nord'] + 1], 'nord', .055); route(W, [n['sud'], n['sud'] + 1, n['sud'] + 2, 0, 0], 'sud', .055)
    for c, de, vers, k in (('cimetiere', 4, 12, 8), ('bois', 14, 21, 10), ('ruelle', 17, n['bois'] + 6, 3), ('potager', n['pont'] + 5, 32, 5), ('moulin', 32, 36, 10), ('colline', 30, n['moulin'] + 1, 5), ('quai', 39, 3, 9)): route(W, [de, de, *r(c, k), vers, vers], c, .055 if c != 'colline' else .06)
    if ALLEE: g = RNG.bit_generator.state; route(W, [ALLEE[1], *ALLEE[1:], ALLEE[-1]], 'depart', .06); RNG.bit_generator.state = g # tirage remis en place : rien d'autre ne bouge sur l'île
    p = n['pont']; pont(W, [9, p, p + 1, p + 2, p + 3, p + 4], (1.35, 2.6)); pont(W, [p + 2, p + 3, p + 4, p + 5, p + 6, p + 7], (2.6, 1.2)); pont(W, [21, n['nord'], n['nord'] + 1, p + 3, p + 4], (1.35, 2.3)); pont(W, [p + 2, p + 3, n['sud'], n['sud'] + 1, n['sud'] + 2], (2.3, 1.35))
    for a, b in MARCHES: marches(W, a, b)
    for c in cases[:NVRAI - bool(DEPART)]: W.A(c['x'], c['z'], 'sol').lathe('uni', [(1.1, .05), (1.27, .05), (1.33, .12), (1.28, .2), (1.17, .22), (1.1, .16)], 36, (c['x'], c['y'] + .03, c['z']), '#ffffff', sub=2, jit=0)

# ---------- Terre battue et sable : nappes souples posées sur l'herbe, bord arrondi qui rentre dans le sol ----------
SABLE = '#f3cf9c'
def nappe(A, V, nu, nv, c, closed=False): # V : lignes de nu + 1 points, du bord extérieur vers le milieu ou d'un bord à l'autre
    I = lambda i, j: j * (nu + 1) + i; F = [[I(i, j), I(i + 1, j), I(i + 1, (j + 1) % (nv + 1) if closed else j + 1), I(i, (j + 1) % (nv + 1) if closed else j + 1)] for j in range(nv + (1 if closed else 0)) for i in range(nu)]; V = np.array(V, float); n = sum(np.cross(V[f[1]] - V[f[0]], V[f[3]] - V[f[0]]) for f in F)
    if n[1] < 0: F = [f[::-1] for f in F]
    C = np.array([lin(c) * (1 + .1 * bruit(x * .9, z * .9, 4)) for x, y, z in V]); A.add('uni', V, F, C, jit=0)
def terre(W, x, z, rx, rz, c=SABLE):
    V = []; m = 40; R = (1.06, .98, .86, .6, .3, .001)
    for j in range(m):
        a = j / m * TAU; w = 1 + .16 * bruit(math.cos(a) * 1.4 + x, math.sin(a) * 1.4 + z)
        for k in R: px, pz = x + math.cos(a) * rx * w * k, z + math.sin(a) * rz * w * k; V.append((px, haut(px, pz) + (-.12 if k > 1 else .035 if k > .95 else .06), pz))
    nappe(W.A(x, z), V, len(R) - 1, m - 1, c, True)
def piste(W, P, l, c=SABLE, ferme=True):
    """chemin de terre avec ses deux ornières"""
    Q = spline(P, 8) if ferme else np.array([mix(np.array(P[min(int(t), len(P) - 2)]), np.array(P[min(int(t), len(P) - 2) + 1]), t - min(int(t), len(P) - 2)) for t in np.linspace(0, len(P) - 1, 14)]); n = len(Q); V = []; T = (np.roll(Q, -1, 0) - np.roll(Q, 1, 0)) if ferme else np.gradient(Q, axis=0); E1 = (-1.1, -.98, -.72, -.5, -.28, 0, .28, .5, .72, .98, 1.1)
    for j in range(n):
        t = T[j] / np.linalg.norm(T[j]); N = np.array((-t[1], t[0])); w = l * (1 + .1 * bruit(*(Q[j] * .8)))
        for e in E1: p = Q[j] + N * e * w; V.append((p[0], haut(*p) + (-.12 if abs(e) > 1 else .04 if abs(e) == .5 else .1), p[1]))
    nappe(W.A(*Q[0]), V, len(E1) - 1, n - 1, c, ferme)
def plages(W):
    """plage de sable tout autour de l'île, bord ondulé, qui descend sous l'eau"""
    R = spline(RIVE, 22); n = len(R); T = np.roll(R, -1, 0) - np.roll(R, 1, 0); T /= np.linalg.norm(T, axis=1)[:, None]; N = np.stack([-T[:, 1], T[:, 0]], 1); s = 1 if cote(*(R[0] + N[0] * 2)) > cote(*R[0]) else -1; L = []
    for j in range(n):
        ligne = []; k = 3.0 + 1.0 * bruit(j * .11, 3.) + .35 * bruit(j * .5, 8.)
        for e in (-3.6, -2.4, -1.6, -.9, -.3, .3, .9, 1.4, mix(1.4, k, .35), mix(1.4, k, .7), k - .1, k + .12): p = R[j] + N[j] * s * e; ligne.append((p[0], sol(*p) + (.1 if e < k - .2 else .05 if e < k else -.15), p[1]))
        L.append(ligne)
    B = 24
    for j0 in range(0, n, B): bout = [L[(j0 + i) % n] for i in range(min(B, n - j0) + 1)]; x, _, z = bout[0][6]; nappe(W.A(x, z, 'sol'), [p for l in bout for p in l], 11, len(bout) - 1, '#ffe6b0')

# ---------- Terrain ----------
TACHES = [] # (x, z, rx, rz, couleur, force) : terre des champs, cour d'un bâtiment…
def sous_escalier(x, z, y):
    """le sol ne traverse jamais une volée de marches"""
    for a, b in MARCHES:
        dx, dz = b['x'] - a['x'], b['z'] - a['z']; L = math.hypot(dx, dz); t = ((x - a['x']) * dx + (z - a['z']) * dz) / L; e = abs((x - a['x']) * dz - (z - a['z']) * dx) / L
        if e < 2.1 and .9 < t < L - .9: y = min(y, mix(a['y'], b['y'], min(1, max(0, (t - 1.32) / (L - 2.64)))) - .55)
    return y
def terrain(W):
    plages(W)
    gx = np.concatenate([np.arange(-61, -58, 1.5), np.arange(-58, 66, .44), np.arange(66, 77, 1.5)]); gz = np.concatenate([np.arange(-59, -48, 1.5), np.arange(-48, 43, .44), np.arange(43, 55, 1.5)]); X, Y = np.meshgrid(gx, gz); D = dists(X, Y); nx = len(gx)
    base, fonce2, clair, sable, vase, plage, fond = (lin(c) for c in ('#cfe0c0', '#98cb9c', '#e6eabc', '#ffd9a0', '#e8d9a0', '#ffe9b8', '#8fc9c4')); V = np.zeros((len(gz), nx, 3)); C = np.zeros((len(gz), nx, 3)); T = [(x, z, rx, rz, lin(c), f) for x, z, rx, rz, c, f in TACHES]
    for j, z in enumerate(gz):
        for i, x in enumerate(gx):
            y = -.6 if dedans(x, z) else sous_escalier(x, z, sol(x, z)); V[j, i] = (x, y, z); b = bruit(x * .11, z * .11, 5); c = base + (fonce2 - base) * ss(.0, .45, b); c = c + (clair - c) * ss(-.1, -.5, b)
            for tx, tz, rx, rz, tc, f in T:
                q = math.hypot((x - tx) / rx, (z - tz) / rz)
                if q < 1.35: c = c + (tc - c) * f * ss(1.18, .82, q + bruit(x * .5, z * .5, 8) * .16)
            c = c + (vase - c) * ss(1.3, 1.05, etang(x, z)); k = cote(x, z) + bruit(x * .5, z * .5, 3) * .7; c = c + (plage - c) * ss(2.6, 1.3, k) * ss(3.4, 1.8, y); c = c + (fond - c) * ss(-1.2, -4, k); C[j, i] = c + (sable - c) * ss(3.0, 2.3, D[j, i] + bruit(x * .6, z * .6) * .8)
    # découpé en carrés pour que le jeu n'affiche que ceux de l'image
    P = 48
    for j0 in range(0, len(gz) - 1, P):
        for i0 in range(0, nx - 1, P):
            j1, i1 = min(j0 + P, len(gz) - 1), min(i0 + P, nx - 1); v = V[j0:j1 + 1, i0:i1 + 1].reshape(-1, 3); c = C[j0:j1 + 1, i0:i1 + 1].reshape(-1, 3); m = i1 - i0 + 1; F = [[j * m + i, (j + 1) * m + i, (j + 1) * m + i + 1, j * m + i + 1] for j in range(j1 - j0) for i in range(m - 1)]; U = np.stack([v[:, 0], -v[:, 2]], 1) / UV['herbe']
            A = W.at.setdefault(('terre', i0, j0), Atelier(3)); A.add('herbe', v, F, c, [U[q] for q in F], jit=0)
