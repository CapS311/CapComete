# Arène du mini-jeu Averse de pièces : place ronde en haut d'une île, au milieu d'un lagon au trésor, style pâte à modeler.
# blender -b --factory-startup --python pluie.py -- cuire
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from doux import *
T0 = time.time(); log = lambda *a: print(f'[{time.time() - T0:5.1f}s]', *a, flush=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
HAUT = .5; MER = -9  # MER : niveau de l'eau, même valeur que public/js/arenes/pluie.js

def rentrer(P, d):
    """polygone convexe dont chaque côté recule de d"""
    P = [np.array(p, float) for p in P]; n = len(P); L = []
    for i in range(n): a, b = P[i], P[(i + 1) % n]; t = (b - a) / np.linalg.norm(b - a); L.append((a + np.array((-t[1], t[0])) * d, t))
    out = []
    for i in range(n): (a, t), (b, u) = L[i - 1], L[i]; k = np.linalg.solve(np.stack([t, -u], 1), b - a); out.append(a + t * k[0])
    return out
def galet(A, P, r, b, tint, h=HAUT):
    """dalle épaisse aux coins et aux bords ronds. P : contour dans le sens direct, r : rayon des coins, b : arrondi du bord"""
    I = rentrer(P, r); n = len(I); c = np.mean(I, 0); dirs = []
    for i in range(n):
        a0 = math.atan2(*((I[i] - I[i - 1])[::-1])) - PI / 2; a1 = math.atan2(*((I[(i + 1) % n] - I[i])[::-1])) - PI / 2; da = (a1 - a0) % TAU
        dirs += [(I[i], a0 + da * k / 4) for k in range(5)]
        L = np.linalg.norm(I[(i + 1) % n] - I[i]); m = int(L / .28); dirs += [(I[i] + (I[(i + 1) % n] - I[i]) * k / (m + 1), a1) for k in range(1, m + 1)]
    ring = lambda ins, y, k=1: [(*(c + (p + np.array((math.cos(a), math.sin(a))) * (r - ins) - c) * k), y) for p, a in dirs]
    arc_ = [(b * (1 - math.sin(t)), b * (1 - math.cos(t))) for t in np.linspace(0, PI / 2, 4)]  # du dessus vers le côté
    R = [ring(b, 0, k) for k in (.0002, .6)] + [ring(i, -y) for i, y in arc_] + [ring(0, -h * .6)]
    m = len(dirs); V = [(x, y, -z) for q in R for x, z, y in q]; F = [[j * m + i, (j + 1) * m + i, (j + 1) * m + (i + 1) % m, j * m + (i + 1) % m] for j in range(len(R) - 1) for i in range(m)]
    C = np.array([lin(tint) * mix(.62, 1, ss(-h, -.1, v[1])) for v in V]); A.add('uni', V, F, C, jit=0)

def nuage(A, B, tint='#ffffff'):
    for x, y, z, r in B: A.ball('uni', r, (x, y, z), (1.05, .86, 1), 22, tint=tint, jit=0)
# ---------- Petites pièces ----------
BOISC, BOISM = '#d79a5e', '#a8693c'; FAN = ('#ff6f61', '#ffd15c', '#5cc9a7', '#ff9f43', '#7ab8ff'); HERBE = '#8ac24f'
def guirlande(A, a, b, creux=.7, n=9, t=.42):
    a, b = np.array(a, float), np.array(b, float); pt = lambda u: a + (b - a) * u - np.array((0, 4 * creux * u * (1 - u), 0)); ry = math.atan2(-(b - a)[2], (b - a)[0])
    A.tube('uni', [tuple(pt(u)) for u in np.linspace(0, 1, 9)], .035, 7, 2, CREME, jit=0)
    for k in range(n): A.prism('uni', [(-t * .5, 0), (0, -t * 1.15), (t * .5, 0)], .06, tuple(pt((k + .7) / (n + .4))), (0, ry, 0), tint=FAN[k % 5], jit=0)
def poteau(A, p, h, r=.17):
    x, y, z = p; A.tube('uni', [(x, y - .2, z), (x, y + h * .5, z), (x, y + h, z)], r, 14, 3, BOISM, jit=0); A.ball('uni', r * 1.15, (x, y + h, z), (1, .45, 1), 14, tint=BOISC, jit=0)
    for q in (.25, .82): A.lathe('uni', [(r + .02 + math.cos(a) * .05, math.sin(a) * .07) for a in np.linspace(-PI, PI, 9)], 16, (x, y + h * q, z), '#f0d9a8', jit=0)
def fanal(A, p, s=1):
    """lanterne à quatre vitres et petit toit, posée sur son socle"""
    with A.at(p, .35, s):
        A.box('uni', .8, .14, .8, (0, .07, 0), b=.05, seg=2, tint=NOIR, jit=0); A.box('lumiere', .5, .72, .5, (0, .5, 0), b=.08, seg=2, tint='#ffe788', jit=0); [A.tube('uni', [(x, .1, z), (x, .95, z)], .055, 8, 2, NOIR, jit=0) for x in (-.3, .3) for z in (-.3, .3)]
        A.lathe('uni', [(.0005, 0), (.58, 0), (.6, .08), (.34, .3), (.14, .4), (.0005, .42)], 4, (0, .92, 0), NOIR, r=(0, PI / 4, 0), jit=0); A.lathe('uni', [(.11 + math.cos(a) * .03, math.sin(a) * .03) for a in np.linspace(-PI, PI, 9)], 16, (0, 1.46, 0), NOIR, r=(PI / 2, 0, 0), jit=0)
def cloture(A, a, b, h=.8):
    a, b = np.array(a, float), np.array(b, float); L = np.linalg.norm(b - a); n = max(1, round(L / 1.1))
    for k in range(n + 1): p = a + (b - a) * k / n; A.tube('uni', [tuple(p - (0, .1, 0)), tuple(p + (0, h, 0))], .11, 10, 2, BOISM, jit=.03); A.ball('uni', .125, tuple(p + (0, h, 0)), (1, .6, 1), 10, tint=BOISC, jit=0)
    for q in (.38, .74): A.tube('uni', [tuple(a + (0, h * q, 0)), tuple(b + (0, h * q, 0))], .075, 9, max(2, n * 2), BOISC, jit=0)
def raye(A, prof, n, pas, cs, bosse=.035, f=6):
    P = np.array(prof); q = np.linspace(0, len(P) - 1, 24); P = np.stack([np.interp(q, range(len(P)), P[:, k]) for k in (0, 1)], 1); K = len(P); g = lambda i: 1 + bosse * abs(math.sin(i / n * PI * f))
    A.add('uni', [(math.sin(i / n * TAU) * r * g(i), y, math.cos(i / n * TAU) * r * g(i)) for r, y in P for i in range(n)], [[j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i] for j in range(K - 1) for i in range(n)], np.array([cs[int(i / pas) % len(cs)] for _ in P for i in range(n)]), jit=0)

# ---------- Pièces, trésor, palmiers ----------
ETOILE = lambda r, k=.48: [(math.cos(PI / 2 + i * PI / 5) * r * (1 if i % 2 == 0 else k), math.sin(PI / 2 + i * PI / 5) * r * (1 if i % 2 == 0 else k)) for i in range(10)]
def piece(A, p=(0, 0, 0), s=1, rx=0, rz=0, ry=0, n=26, etoile=True):
    with A.at(p, ry, s, rx, rz):
        A.lathe('uni', [(.0005, -.055), (.33, -.055), (.37, -.1), (.43, -.1), (.47, -.05), (.47, .05), (.43, .1), (.37, .1), (.33, .055), (.0005, .055)], n, tint='#ffc52e', r=(PI / 2, 0, 0), jit=0)
        if etoile: [A.prism('uni', ETOILE(.25), .05, (0, 0, z * .065), tint='#ff9d1c', jit=0) for z in (-1, 1)]
def tas(A, p, r, n=26):
    """monticule de pièces"""
    x, y, z = p; A.ball('uni', r, (x, y, z), (1.15, .62, 1), 22, tint='#ffb927', jit=0)
    for k in range(n):
        t = math.acos(1 - .95 * (k + .5) / n); a = k * 2.4; piece(A, (x + math.sin(t) * math.cos(a) * r * 1.13, y + math.cos(t) * r * .62, z + math.sin(t) * math.sin(a) * r), .52, PI / 2 + math.sin(t) * math.sin(a) * .8, -math.sin(t) * math.cos(a) * .8, 0, 12, False)
def coffre(A, p, s=1, ry=0):
    with A.at(p, ry, s):
        for i in range(3): A.box('uni', 2.4, .42, 1.5, (0, .22 + i * .4, 0), b=.1, seg=3, tint=('#b8713f', '#c98050')[i % 2], jit=0)
        for x in (-1.0, 1.0): A.box('uni', .3, 1.32, 1.62, (x, .62, 0), b=.09, seg=3, tint=OR, jit=0)
        A.box('uni', 2.52, .22, 1.62, (0, 1.2, 0), b=.09, seg=3, tint=OR, jit=0); A.box('uni', .52, .6, .2, (0, 1.0, .8), b=.1, seg=3, tint='#ffe08a', jit=0); A.ball('uni', .1, (0, .98, .91), (1, 1.3, .5), 12, tint='#8a4f38', jit=0)
        tas(A, (0, 1.2, 0), .84, 30); A.ball('uni', .2, (.55, 1.72, .3), n=14, tint='#ff5f86', jit=0); A.ball('uni', .17, (-.5, 1.72, .42), n=14, tint='#4fd6ff', jit=0)
        with A.at((0, 1.3, -.78), 0, 1, -1.15): # couvercle bombé, ouvert vers l'arrière
            for x0, x1, c in ((-1.22, -.86, OR), (-.86, .86, '#c98050'), (.86, 1.22, OR)):
                e = .06 if c == OR else 0
                for q, f in ((.8 + e, False), (.68, True)): A.grid('uni', lambda u, v: (x0 + (x1 - x0) * u, math.sin(v * PI) * q, .8 - math.cos(v * PI) * q), 4, 14, tint=c, flip=not f, jit=0)
            for x, f in ((-1.22, True), (1.22, False)): A.add('uni', [(x, 0, .8)] + [(x, math.sin(v * PI) * .84, .8 - math.cos(v * PI) * .84) for v in np.linspace(0, 1, 13)], [[0, i + 1, i + 2] if f else [0, i + 2, i + 1] for i in range(12)], OR, jit=0)
def palmier(A, p, s=1, ry=0, penche=1.0):
    with A.at(p, ry, s):
        P = [(0, -.3, 0), (.12 * penche, 1.2, 0), (.5 * penche, 2.5, 0), (1.1 * penche, 3.6, 0)]; A.tube('uni', P, [.36, .27, .22, .2], 14, 6, '#c58a55', jit=0)
        for x, y, r in ((.03, .5, .33), (.1, 1.1, .3), (.24, 1.7, .27), (.42, 2.3, .25), (.68, 2.9, .24)): A.lathe('uni', [(r + math.cos(a) * .045, math.sin(a) * .07) for a in np.linspace(-PI, PI, 9)], 16, (x * penche, y, 0), '#e0a970', r=(0, 0, -.22 * penche), jit=0)
        T = (1.1 * penche, 3.62, 0)
        for k in range(10): a = k / 10 * TAU + .2; feuille(A, T, (math.cos(a), .62 if k % 2 else .28, math.sin(a)), 2.35 if k % 2 else 2.15, .4, ('#46b84c', '#63cf52', '#38a552')[k % 3], .5, .28, K=9)
        [A.ball('uni', .23, (T[0] + math.cos(a) * .25, T[1] - .16, math.sin(a) * .25), n=14, tint='#8a4f38', jit=0) for a in (.4, 2.5, 4.6)]
def parasol(A, p, s=1, c='#ff7a6b'):
    with A.at(p, 0, s, .1, -.12): A.tube('uni', [(0, -.1, 0), (0, 2.6, 0)], .07, 10, 2, CREME, jit=0); raye(A, [(1.6, 2.1), (1.42, 2.36), (.98, 2.68), (.5, 2.88), (.0005, 2.96)], 48, 4, [lin(c), lin('#fff1d6')], .02, 12); A.ball('uni', .12, (0, 3.0, 0), n=10, tint=OR, jit=0)
def pierres(A, L, tint=('#c79a74', '#b5865f', '#d6ab84')): [A.box('uni', w, h, d, (x, y, z), (rx, ry, 0), b=.28 * min(w, h, d), seg=3, tint=tint[i % 3], jit=.03) for i, (x, y, z, w, h, d, ry, rx) in enumerate(L)]
def coussins(A, L): [A.ball('uni', r, p, (1.1, .82, 1.05), 20, tint=('#79c544', '#94d35a', '#69b83f')[i % 3], jit=0) for i, (*p, r) in enumerate(L)]

M = {}
# ---------- La place : rosace en étoile, trois rangs de grosses dalles, bordure ----------
A = M['place'] = Atelier(31)
A.lathe('uni', [(10.4, -.5), (10.4, -.16), (.0005, -.16)], 72, tint='#e0b083', jit=0)
def secteur(r0, r1, a0, a1, j=.05):
    m = max(2, round((a1 - a0) * r1 / .8)); e0, e1 = j / r0, j / r1
    return [(math.cos(a) * (r1 - j), math.sin(a) * (r1 - j)) for a in np.linspace(a0 + e1, a1 - e1, m + 1)] + [(math.cos(a) * (r0 + j), math.sin(a) * (r0 + j)) for a in np.linspace(a1 - e0, a0 + e0, 2 if r0 < 4 else 3)]
def dalle(A, P, tint, r=.1, b=.07): # le contour intérieur est légèrement creux : on le redresse
    P = [np.array(p) for p in P]; ok = [i for i in range(len(P)) if np.cross(P[i] - P[i - 1], P[(i + 1) % len(P)] - P[i]) > 1e-4]; galet(A, [tuple(P[i]) for i in ok], r, b, tint, .4)
for (r0, r1), n, cs in (((3.3, 5.5), 14, ('#fff0d4', '#ffd9b0')), ((5.5, 7.8), 20, ('#ffcfa6', '#fff0d4')), ((7.8, 10.0), 28, ('#fff0d4', '#ffc49a'))):
    for k in range(n): dalle(A, secteur(r0, r1, k / n * TAU, (k + 1) / n * TAU), cs[k % 2])
A.lathe('uni', [(3.25, -.2), (3.25, -.05), (3.17, .0), (.0005, .0)], 64, tint='#4fcfc4', jit=0); A.lathe('uni', [(3.05 + math.cos(a) * .11, math.sin(a) * .035 + .005) for a in np.linspace(-PI, PI, 9)], 64, tint=OR, jit=0)
for k in range(8): # étoile à huit branches, deux tons par branche
    a = k / 8 * TAU; R1 = 2.75 if k % 2 == 0 else 1.9; f = lambda r, t: (math.cos(t) * r, .012 + (.004 if k % 2 == 0 else 0), -math.sin(t) * r); c = ('#ffd24a', '#ffb52e') if k % 2 == 0 else ('#fff3dc', '#ffe0ba')
    [A.add('uni', [f(0, 0), f(R1, a), f(.95, a + s * PI / 8)], [[0, 1, 2] if s > 0 else [0, 2, 1]], c[(s + 1) // 2], jit=0) for s in (-1, 1)]
for k in range(44): a = k / 44 * TAU; A.box('uni', 1.36, .5, .62, (math.sin(a) * 10.36, -.06, math.cos(a) * 10.36), (0, a, 0), b=.19, seg=3, tint=('#fff6e6', '#f6dfc0')[k % 2], jit=.02)

# ---------- Le haut de l'île : herbe, falaise, trésor et palmiers ----------
A = M['ilot'] = Atelier(32)
A.lathe('uni', [(.0005, -.62), (6, -.62), (12.6, -.72), (13.7, -.5), (13.6, -.2), (12.6, -.06), (10.3, -.08), (10.2, -.4)], 90, tint=HERBE, wob=.0, jit=0)
for k in range(64): a = k / 64 * TAU; r = 13.45 + .25 * math.sin(k * 2.1); A.ball('uni', .5 + .16 * (k % 3), (math.sin(a) * r, -.5, math.cos(a) * r), (1, .95, 1), 14, tint=('#79b544', '#94cb5a', '#84c04b')[k % 3], jit=0)
A.lathe('uni', [(13.6, -12), (12.8, -8), (12.2, -4), (12.7, -.6)], 40, tint='#a8744f', sub=2, wob=.1, jit=0)
for j in range(4):
    n = (22, 19, 21, 24)[j]
    for k in range(n):
        a = (k + .5 * (j % 2) + A.r.uniform(-.15, .15)) / n * TAU; q = (12.7, 12.0, 12.4, 13.4)[j]
        if math.cos(a) < -.3: continue  # l'arrière de la falaise n'est jamais visible
        A.box('uni', A.r.uniform(3.2, 4.3), A.r.uniform(2.3, 3.2), 2.2, (math.sin(a) * q, -1.9 - j * 2.3, math.cos(a) * q), (A.r.uniform(-.08, .08), a, A.r.uniform(-.07, .07)), b=.45, seg=2, tint=('#cf9c74', '#b98360', '#dcae86')[A.r.integers(3)], jit=.04)
for k in range(9): a = k * .7 + .3; A.ball('uni', .9, (math.sin(a) * 13.4, -4.3 - (k % 3) * 1.4, math.cos(a) * 13.4), (1.4, .5, .8), 16, tint=('#79b544', '#94cb5a')[k % 2], jit=0)
polar = lambda deg, r, y=-.07: (math.sin(math.radians(deg)) * r, y, math.cos(math.radians(deg)) * r)  # 0 : vers la caméra, 180 : au fond
coffre(A, polar(180, 12.0), 1.25, 0); tas(A, polar(170, 11.6, -.15), .62, 18); tas(A, polar(189.5, 11.7, -.15), .5, 14); coffre(A, polar(98, 12.2), .8, -PI / 2 + .3)
A = M['ilot_palmiers'] = Atelier(46)
for d, r, s, ry, pe in ((205, 12.1, 1.15, 1.9, 1), (214, 12.5, .9, 3.4, 1), (152, 12.2, 1.2, 1.0, 1), (143, 12.6, .88, -.4, 1), (258, 12.5, 1.0, 3.6, 1.1), (76, 12.6, .95, -.5, 1.1)): palmier(A, polar(d, r), s, ry, pe)
A = M['ilot']
for d in (165, 195): poteau(A, polar(d, 12.7), 4.3, .19)
guirlande(A, polar(195, 12.7, 4.05), polar(165, 12.7, 4.05), .75, 9, .6)
for d in (124, 236, 60, 300): poteau(A, polar(d, 11.9), 1.5, .2); fanal(A, polar(d, 11.9, 1.45), .85)
parasol(A, polar(272, 12.1), 1.05); parasol(A, polar(112, 12.2), .95, '#4fb6e8')
tonneau(A, polar(224, 11.6), 1.15); tonneau(A, polar(228, 12.3), 1.3); caisse(A, polar(219, 12.8), 1.1, .4); caisse(A, polar(134, 12.0), 1.0, .3); tonneau(A, polar(130, 11.8), 1.05); caisse(A, polar(88, 11.9), .8, .5)
for k, d in enumerate((246, 285, 312, 334, 50, 34, 64, 104)): rocher(A, polar(d, 12.3), .55 + .12 * (k % 3))
for k in range(46):
    d = 18 + k * 7.1
    if min(abs(d - 180), 99) < 14: continue
    p = polar(d, 11.1 + 1.9 * A.r.random()); (touffe(A, p, .62, 5) if k % 3 else fleur(A, p, .95, ('#ffffff', '#ff9ac0', '#ffd15c')[k % 9 // 3]))
[buisson(A, polar(d, 12.6), r, c) for d, r, c in ((198, .7, '#ff8fc0'), (162, .75, '#ffd15c'), (250, .7, '#ffd15c'), (117, .7, '#ff8fc0'))]

# ---------- Objets du jeu ----------
A = M['piece'] = Atelier(33); piece(A, n=30)
A = M['sac'] = Atelier(34); A.lathe('uni', [(.0005, -.5), (.36, -.5), (.55, -.32), (.58, -.05), (.44, .22), (.2, .36), (.18, .42), (.3, .56), (.26, .6), (.0005, .5)], 28, tint='#e8a35c', sub=2, jit=0); A.lathe('uni', [(.2 + math.cos(a) * .065, .39 + math.sin(a) * .07) for a in np.linspace(-PI, PI, 9)], 20, tint='#ff5f57', jit=0)
[A.prism('uni', ETOILE(.27), .1, (math.sin(a) * .55, -.1, math.cos(a) * .55), (0, a, 0), tint='#ffe27a', jit=0) for a in (0, TAU / 3, 2 * TAU / 3)]; piece(A, (.08, .62, .02), .42, .3, .5, 0, 18, False); piece(A, (-.1, .6, -.02), .38, -.2, -.6, 0, 18, False)
A = M['bombe'] = Atelier(35); A.ball('uni', .52, n=30, tint='#5b3fb8', jit=0); A.lathe('uni', [(.5 + math.cos(a) * .045, math.sin(a) * .12) for a in np.linspace(-PI, PI, 9)], 32, tint='#ff6f61', jit=0); A.lathe('uni', [(.0005, .42), (.2, .42), (.22, .5), (.2, .62), (.0005, .62)], 20, tint=OR, jit=0); A.tube('uni', [(0, .6, 0), (.04, .74, 0), (.16, .84, 0), (.27, .82, 0)], .045, 8, 4, CREME, jit=0); A.ball('uni', .12, (-.2, .3, .36), (1.3, .7, .5), 12, (0, 0, .6), tint='#a48cf0', jit=0)

# ---------- Le galion ----------
A = M['galion'] = Atelier(36); L = 7
lg = lambda s: 2.25 * (1 - (max(0, s) ** 2.6)) ** .8 * (1 - .22 * max(0, -s) ** 2) + .02; bord = lambda s: 2.5 + .9 * max(0, s) ** 2 + 1.5 * max(0, -s) ** 3
def coque(u, v): s = 2 * u - 1; q = 2 * v - 1; t = abs(q); return (s * L * (.8 + .2 * t), -1.4 + (bord(s) + 1.4) * t ** 1.5, math.copysign(lg(s) * t ** .5, q))
def bande(u, v): t = abs(2 * v - 1); return lin('#ffd24a') if t > .955 else lin('#e8584e') if t > .84 else lin('#ffe9c4') if t > .79 else lin('#c07a48') if int(t * 14) % 2 else lin('#ad6a3c')
[A.grid('uni', coque, 40, 56, col=bande, flip=f, jit=0) for f in (False, True)]
A.add('uni', [(-L * .98, .8, 0)] + [coque(0, v) for v in np.linspace(0, 1, 25)], [[0, i + 1, i + 2] for i in range(24)] + [[0, 1, 25]], '#c07a48', jit=0); A.add('uni', [(-L * .98, .8, 0)] + [coque(0, v) for v in np.linspace(0, 1, 25)], [[0, i + 2, i + 1] for i in range(24)] + [[0, 25, 1]], '#c07a48', jit=0)
A.grid('uni', lambda u, v: ((2 * u - 1) * L * .95, bord(2 * u - 1) - .55 if u > .3 else bord(-.4) - .55, (v - .5) * 1.9 * lg(2 * u - 1)), 30, 10, col=lambda u, v: lin(('#e0a568', '#d3955a')[int(v * 9) % 2]), flip=False, jit=0)
[boudin(A, [np.array(coque(u, v)) + (0, .06, 0) for u in np.linspace(0, .995, 16)], .14, '#ffd24a', 2) for v in (0, 1)]
A.box('uni', 3.6, 1.8, 3.3, (-5.0, 3.0, 0), b=.2, seg=3, tint='#d3955a', jit=0); A.box('uni', 4.0, .3, 3.7, (-5.0, 3.95, 0), b=.13, seg=3, tint='#e8584e', jit=0); [fenetre(A, (x, 2.75, s * 1.66), 0 if s > 0 else PI, .6, .5, cadre='#ffd24a', appui=False) for x in (-6.0, -4.9, -3.8) for s in (-1, 1)]
[cloture(A, (-6.8, 4.1, s * 1.65), (-3.2, 4.1, s * 1.65), .7) for s in (-1, 1)]; cloture(A, (-6.8, 4.1, -1.65), (-6.8, 4.1, 1.65), .7); fanal(A, (-6.7, 4.8, 0), 1.3)
def voile(A, x, y, w, h, c, creux=1.0):
    f = lambda u, v: (x + .15 + creux * math.sin(min(1, v * 1.05) * PI * .8) * math.cos((u - .5) * PI * .8), y - v * h + .25 * v * abs(u - .5) * 2, (u - .5) * w * (.84 + .16 * v))
    [A.grid('uni', f, 20, 12, col=lambda u, v: lin(c) if int(u * 4.999) % 2 == 0 else lin('#fff4de'), flip=q, jit=0) for q in (False, True)]
    A.tube('uni', [(x, y + .05, -w * .47), (x, y + .05, w * .47)], .13, 10, 2, '#8a4f38', jit=0)
for x, H, c in ((-1.9, 11.4, '#ff6f61'), (2.7, 9.8, '#ff6f61')):
    A.tube('uni', [(x, 1.0, 0), (x, H, 0)], [.27, .17], 14, 4, '#a8693c', jit=0); A.ball('uni', .25, (x, H + .1, 0), n=14, tint=OR, jit=0); voile(A, x, H - 3.3, 5.6, 3.4, c); voile(A, x, H - .9, 4.1, 2.2, c, .7)
    A.lathe('uni', [(.3, 0), (.62, 0), (.75, .55), (.66, .55), (.55, .1), (.3, .1)], 20, (x, H - .8, 0), '#d3955a', jit=0); [A.add('uni', [(x, H + .1 + dy, 0), (x, H + 1.1 + dy, 0), (x - 1.7, H + .55 + dy, .3)], [q], '#4fcfc4', jit=0) for dy in (.1,) for q in ([0, 1, 2], [0, 2, 1])]; A.tube('uni', [(x, H, 0), (x, H + 1.3, 0)], .07, 8, 1, '#a8693c', jit=0)
A.tube('uni', [(6.0, 3.2, 0), (9.4, 5.0, 0)], [.22, .12], 12, 3, '#a8693c', jit=0); A.ball('uni', .3, (9.5, 5.05, 0), n=16, tint=OR, jit=0); A.prism('uni', ETOILE(.75), .3, (6.9, 2.4, 0), (0, 0, .2), tint='#ffd24a', jit=0)
for a, b in (((9.3, 4.95, 0), (2.7, 9.6, 0)), ((2.7, 9.6, 0), (-1.9, 11.2, 0)), ((-1.9, 11.2, 0), (-6.7, 5.0, 0))): guirlande(A, a, b, .35, 9, .55)
[A.tube('uni', [(x + dx, bord(x / L) - .1, s * lg(x / L)), (x, H, 0)], .045, 6, 1, CREME, jit=0) for x, H in ((-1.9, 9.8), (2.7, 8.4)) for dx in (-.9, .9) for s in (-1, 1)]; coffre(A, (.5, 1.95, 0), .8, PI / 2)

# ---------- Le lagon : phare, paillote, falaise à cascade, petites îles ; eau à y = 0 ----------
def plage(A, r, s=(1, 1, 1), h=.7): A.lathe('uni', [(r * 1.18, -.9), (r * 1.05, -.12), (r * .86, h * .55), (r * .55, h * .92), (.0005, h)], 48, tint='#ffe3a8', sub=3, wob=.12, s=s, jit=0)
A = M['ile_phare'] = Atelier(37); plage(A, 5.2)
pierres(A, [(math.sin(a) * 2.6, .7, math.cos(a) * 2.6, 2.2, 1.9, 1.7, a, .1) for a in np.arange(8) / 8 * TAU]); A.lathe('uni', [(2.9, .8), (2.7, 1.75), (.0005, 1.8)], 32, tint=HERBE, sub=2, jit=0); coussins(A, [(math.sin(a) * 2.6, 1.6, math.cos(a) * 2.6, .5) for a in np.arange(12) / 12 * TAU])
with A.at((0, 1.75, 0), .3, 1.5): phare(A)
palmier(A, (3.6, .4, 1.0), 1.0, .4); palmier(A, (-3.7, .4, .5), .85, 2.8); rocher(A, (2.6, .5, 3.0), .9); tonneau(A, (-1.9, .5, 3.5), 1.1); caisse(A, (-3.0, .4, 2.9), 1.0, .3)
A = M['ile_paillote'] = Atelier(38); plage(A, 5.6, (1.25, 1, .9))
with A.at((-1.2, 0, -.4), .25):
    A.lathe('uni', [(.0005, 1.0), (3.2, 1.0), (3.3, 1.15), (3.2, 1.35), (.0005, 1.35)], 40, tint='#d3955a', jit=0); [A.tube('uni', [(math.sin(a) * 2.8, -.5, math.cos(a) * 2.8), (math.sin(a) * 2.8, 1.1, math.cos(a) * 2.8)], .2, 10, 1, '#a8693c', jit=0) for a in np.arange(9) / 9 * TAU]
    A.lathe('uni', [(2.15, 1.3), (2.1, 2.4), (2.05, 3.6)], 32, tint='#ffe9cc', sub=2, jit=0); porte(A, (0, 1.35, 2.12), 1.1, 1.2, '#3f9fd8'); [fenetre(A, (math.sin(a) * 2.1, 2.2, math.cos(a) * 2.1), a, .75, .7, power=0) for a in (-1.0, 1.0)]
    for i in range(3): r = 3.3 - i * .95; A.lathe('uni', [(r * .8, -.12), (r, -.1), (r * 1.03, .05), (r * .72, .75), (r * .4, 1.35), (.0005, 1.6)], 36, (0, 3.4 + i * .95, 0), ('#ffc95a', '#f7b844', '#ffd676')[i], sub=2, jit=0); [A.ball('uni', .2, (math.sin(a) * r * 1.0, 3.32 + i * .95, math.cos(a) * r * 1.0), (.9, 1.3, .7), 8, tint=('#f0ad3a', '#ffd676')[k % 2], jit=0) for k, a in enumerate(np.arange(int(r * 8)) / int(r * 8) * TAU)]
    epi(A, (0, 6.75, 0), 1.0); [A.box('uni', 1.5, .2, .55, (0, 1.1 - i * .3, 3.35 + i * .45), b=.08, seg=2, tint='#e0a568', jit=0) for i in range(3)]
palmier(A, (4.6, .3, -.6), 1.35, .2); palmier(A, (3.6, .3, 1.7), 1.0, 1.1); palmier(A, (-5.4, .3, .4), 1.1, 2.9); parasol(A, (2.8, .5, 2.6), 1.0, '#4fb6e8'); A.box('uni', .9, .16, 2.0, (4.3, .62, 3.0), (0, .5, 0), b=.07, seg=2, tint='#ff8fc0', jit=0); coffre(A, (-3.7, .45, 3.1), .7, -.4)
A = M['ile_cascade'] = Atelier(39); plage(A, 8.4, (1.2, 1, .85), .5)
pierres(A, [(-4.6, 2.2, -1.4, 4.4, 5.0, 4.2, .3, .03), (4.4, 2.6, -1.6, 4.6, 5.6, 4.4, -.25, .02), (0, 3.6, -2.6, 6.2, 8.0, 4.0, .05, 0), (-2.6, 2.0, .2, 2.6, 4.2, 2.6, .5, .05), (2.7, 2.1, .3, 2.6, 4.6, 2.6, -.5, .05), (-6.6, 1.0, .8, 2.6, 2.6, 2.4, .7, .1), (6.8, 1.0, .7, 2.6, 2.8, 2.4, -.6, .1), (-3.0, 5.6, -3.0, 3.6, 5.0, 3.4, .2, 0), (3.1, 6.2, -3.2, 3.6, 5.4, 3.4, -.3, 0), (-1.9, .4, 2.6, 1.5, 1.2, 1.4, .3, 0), (2.0, .4, 2.7, 1.6, 1.2, 1.4, -.4, 0)])
coussins(A, [(-4.6, 4.7, -1.4, 2.0), (-5.8, 4.3, -.6, 1.2), (4.5, 5.4, -1.6, 2.1), (5.8, 4.9, -.7, 1.3), (-3.0, 8.0, -3.0, 1.9), (3.1, 8.9, -3.2, 1.9), (0, 7.6, -3.4, 2.0), (-1.7, 8.0, -2.0, 1.0), (1.8, 8.2, -2.0, 1.0), (-6.7, 2.4, .8, 1.3), (6.8, 2.5, .7, 1.3), (-2.8, 4.1, .4, 1.1), (2.9, 4.4, .5, 1.1)])
palmier(A, (-5.0, 5.9, -1.5), 1.15, 2.6); palmier(A, (5.0, 6.7, -1.8), 1.2, .3); palmier(A, (.9, 9.0, -3.6), 1.0, 1.2); palmier(A, (-8.0, .4, 1.6), 1.2, 3.0); palmier(A, (8.4, .4, 1.2), 1.05, .2)
A = M['ile_palmiers'] = Atelier(40); plage(A, 2.8); palmier(A, (-.5, .5, 0), 1.25, 2.7); palmier(A, (.6, .5, -.2), 1.0, .3); rocher(A, (1.0, .5, 1.1), .7); coffre(A, (-.6, .5, 1.3), .55, .2)
A = M['rochers'] = Atelier(41); pierres(A, [(0, .5, 0, 2.4, 2.4, 2.0, .3, .1), (1.7, .2, .5, 1.6, 1.5, 1.4, .9, 0), (-1.5, .1, .6, 1.5, 1.2, 1.3, -.5, 0)]); coussins(A, [(0, 1.65, 0, .85), (1.7, .95, .5, .5)])
A = M['barque'] = Atelier(42); barque(A); coffre(A, (0, .35, .55), .42, PI / 2)
A = M['bouee'] = Atelier(43); A.lathe('uni', [(.0005, -.4), (.7, -.4), (.85, -.05), (.7, .3), (.3, .5), (.22, 1.3), (.0005, 1.35)], 24, tint='#ff6f61', sub=2, jit=0); A.lathe('uni', [(.84 + math.cos(a) * .06, math.sin(a) * .16) for a in np.linspace(-PI, PI, 9)], 24, tint='#fff4de', jit=0); A.ball('uni', .24, (0, 1.5, 0), n=14, tint=OR, jit=0)
A = M['dauphin'] = Atelier(44); A.tube('uni', [(-1.6, -.35, 0), (-1.0, .02, 0), (-.2, .22, 0), (.55, .16, 0), (1.05, -.05, 0), (1.45, -.2, 0), (1.75, -.27, 0)], [.09, .26, .46, .44, .3, .13, .07], 18, 5, '#4f9fe8', jit=0); A.ball('uni', .4, (.15, .0, 0), (2.0, .72, .86), 20, tint='#e8f5ff', jit=0)
A.ball('uni', .36, (-.2, .72, 0), (.75, 1, .16), 14, (0, 0, .5), tint='#3f8bd6', jit=0); [A.ball('uni', .36, (.4, -.2, s * .42), (.5, .16, 1), 14, (s * .5, 0, 0), tint='#3f8bd6', jit=0) for s in (-1, 1)]; [A.ball('uni', .4, (-1.75, -.42, s * .3), (.6, .14, 1), 14, (0, s * .4, 0), tint='#3f8bd6', jit=0) for s in (-1, 1)]; [A.ball('uni', .06, (1.0, .06, s * .26), n=10, tint='#1c1a3a', jit=0) for s in (-1, 1)]
A = M['nuage'] = Atelier(45); nuage(A, ((0, .3, 0, .82), (.85, .08, .1, .6), (-.85, .1, .05, .64), (.4, .0, .55, .52), (-.4, -.02, .52, .5), (1.4, -.1, 0, .36), (-1.42, -.08, .1, .38)))

MAT = materials(); objs = []
for i, (n, A) in enumerate(M.items()):
    for o in A.build(n, MAT): o.location = (i * 90, 0, 0); objs.append(o)  # chacun à l'écart, pour sa propre lumière
for m in MAT.values(): n = m.node_tree.nodes['Principled BSDF'].inputs['Normal']; [m.node_tree.links.remove(l) for l in list(n.links)]
log('sommets', sum(len(o.data.vertices) for o in objs))
Sc = cycles(48); W = bpy.data.worlds.new('ciel'); Sc.world = W; W.use_nodes = True; bg = W.node_tree.nodes['Background']; bg.inputs[1].default_value = 1.1
nt = W.node_tree; tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange'); cr = nt.nodes.new('ShaderNodeValToRGB'); mr.inputs['From Min'].default_value = -1; e = cr.color_ramp.elements
e[0].position = .3; e[0].color = (*lin('#7fa4ee'), 1); e[1].position = .7; e[1].color = (*lin('#f2f6ff'), 1); nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], mr.inputs['Value']); nt.links.new(mr.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0])
MAT['lumiere'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 0
so = sun((15, 30, 17), '#fff0d0', 3.4); so.hide_render = True; cuire(objs, 'jourA', ('DIRECT', 'INDIRECT'), 256); so.hide_render = False; bg.inputs[1].default_value = 0; cuire(objs, 'jourB', ('INDIRECT',), 256)
for o in objs:
    if 'lumiere' in o.name: continue
    me = o.data; me.color_attributes.new('jour', 'FLOAT_COLOR', 'POINT'); c = combler(me, lire(me, 'jourA') + lire(me, 'jourB')); me.color_attributes['jour'].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
exporter(objs, os.path.join(HERE, '..', 'public', 'brume3d', 'pluie'), ('jour',), nom=lambda o: o.name.rsplit('_', 1)[0]); log('exporté')
