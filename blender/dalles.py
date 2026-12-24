# Arène du mini-jeu Dalles fragiles : dalles à six côtés en plein ciel, au-dessus d'une mer de nuages, style pâte à modeler.
# blender -b --factory-startup --python dalles.py -- cuire
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from doux import *
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else ['cuire']; T0 = time.time(); log = lambda *a: print(f'[{time.time() - T0:5.1f}s]', *a, flush=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = 1.04; JEU = .045; HAUT = .52  # S : même valeur que shared/arenes.js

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
    arc_ = [(b * (1 - math.sin(t)), b * (1 - math.cos(t))) for t in np.linspace(0, PI / 2, 5)]  # du dessus vers le côté
    R = [ring(b, 0, k) for k in (.0002, .4, .75)] + [ring(i, -y) for i, y in arc_] + [ring(0, -h * .5)] + [ring(i, -h + y) for i, y in arc_[::-1]] + [ring(b, -h, .0002)]
    m = len(dirs); V = [(x, y, -z) for q in R for x, z, y in q]; F = [[j * m + i, (j + 1) * m + i, (j + 1) * m + (i + 1) % m, j * m + (i + 1) % m] for j in range(len(R) - 1) for i in range(m)]
    C = np.array([lin(tint) * mix(.62, 1, ss(-h, -.1, v[1])) for v in V]); A.add('uni', V, F, C, jit=0)

hexa = [(math.cos(a) * (S - JEU / math.cos(PI / 6)), math.sin(a) * (S - JEU / math.cos(PI / 6))) for a in PI / 6 + np.arange(6) * PI / 3]
M = {}
A = M['dalle'] = Atelier(1); galet(A, hexa, .16, .11, '#ffffff')
# La même dalle cassée en cinq éclats autour d'un point décalé
bord = lambda e, t: tuple(np.array(hexa[e % 6]) * (1 - t) + np.array(hexa[(e + 1) % 6]) * t)
coupes = [(0, .45), (1, .6), (2, .75), (4, .3), (5, .35)]; cc = (.1, -.06)
for i, (e, t) in enumerate(coupes):
    e2, t2 = coupes[(i + 1) % 5]; e2 += 6 if e2 < e else 0; P = [cc, bord(e, t)] + [hexa[k % 6] for k in range(e + 1, e2 + 1)] + [bord(e2, t2)]
    A = M[f'eclat{i}'] = Atelier(2 + i); galet(A, rentrer(P, .018), .055, .05, '#ffffff')

# ---------- Nuages : grosses boules de pâte, ventre plat ----------
def nuage(A, B, tint='#ffffff'):
    for x, y, z, r in B: A.ball('uni', r, (x, y, z), (1.05, .86, 1), 22, tint=tint, jit=0)
A = M['nuage0'] = Atelier(11); nuage(A, ((0, .3, 0, .82), (.85, .08, .1, .6), (-.85, .1, .05, .64), (.4, .0, .55, .52), (-.4, -.02, .52, .5), (1.4, -.1, 0, .36), (-1.42, -.08, .1, .38)))
A = M['nuage1'] = Atelier(12); nuage(A, ((-.3, .28, 0, .74), (.5, .16, .05, .62), (1.12, -.02, .1, .42), (-1.0, .02, .1, .5), (.1, -.05, .5, .46)))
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
def arbre(A, p, s=1):
    with A.at(p, A.r.random() * 6, s):
        A.tube('uni', [(0, -.1, 0), (.06, .7, 0), (0, 1.5, 0)], [.34, .22, .2], 14, 5, '#a06a42', jit=0)
        for x, y, z, r, c in ((0, 2.5, 0, .98, '#6cc04a'), (.85, 2.0, .2, .7, '#5bb043'), (-.82, 2.05, .15, .72, '#62b846'), (.1, 2.0, .75, .66, '#74c850'), (-.1, 2.05, -.7, .66, '#55a83f'), (.35, 3.1, .1, .62, '#86d45c')): A.ball('uni', r, (x, y, z), (1.05, .9, 1.05), 22, tint=c, jit=0)
def ile(A, r, h):
    """île volante : dessus d'herbe bombé qui déborde, dessous en gros blocs de roche"""
    A.lathe('uni', [(.0005, .1), (r * .4, .1), (r * .8, .04), (r * .97, -.08), (r * 1.03, -.3), (r * .99, -.55), (r * .86, -.62), (r * .5, -.6)][::-1], 56, tint=HERBE, sub=3, wob=.13, jit=0)
    for k in range(int(r * 5)): a = k / int(r * 5) * TAU; A.ball('uni', .3 + .1 * (k % 3), (math.sin(a) * r * .97, -.5, math.cos(a) * r * .97), (1, 1.1, 1), 12, tint=('#79b544', '#94cb5a')[k % 2], jit=0)
    A.lathe('uni', [(r * .85, -.4), (r * .75, -h * .35), (r * .45, -h * .7), (r * .12, -h * .97), (.0005, -h)][::-1], 24, tint='#9a6a49', sub=2, wob=.2, jit=0)
    for j in range(4):
        q = r * (.84, .68, .44, .2)[j]; n = max(3, round(q * TAU / (r * .5))); bh = h * (.42, .4, .36, .34)[j]
        for k in range(n): a = (k + .5 * (j % 2) + A.r.uniform(-.12, .12)) / n * TAU; A.box('uni', r * A.r.uniform(.46, .58), bh * A.r.uniform(.85, 1.15), r * .36, (math.sin(a) * q, -.55 - h * (.17, .39, .6, .78)[j], math.cos(a) * q), (.22 + j * .06, a, A.r.uniform(-.1, .1)), b=r * .05, seg=2, tint=('#b98360', '#a06d4c', '#8d5d42')[A.r.integers(3)], jit=.05)
    for a, d, y in ((.6, 1.1, .75), (3.9, 1.0, .95), (2.3, .7, 1.12)): A.ball('uni', r * .06, (math.sin(a) * r * d, -h * y, math.cos(a) * r * d), (1, 1.3, .9), 8, tint='#a06d4c', jit=0)
def prairie(A, r, n=16):
    for k in range(n): a = k * 2.4; d = r * (.45 + .45 * A.r.random()); p = (math.sin(a) * d, .06, math.cos(a) * d); (touffe(A, p, .55, 5) if k % 3 else fleur(A, p, .75, ('#ffffff', '#c9a2ff', '#ffd6ec')[k % 9 // 3]))
def allee(A, L, w=.5): [A.ball('uni', w, (x, .08, z), (1.25, .09, 1), 18, tint='#ecc88a', jit=0) for x, z in L]
def raye(A, prof, n, pas, cs, bosse=.035, f=6):
    P = np.array(prof); q = np.linspace(0, len(P) - 1, 24); P = np.stack([np.interp(q, range(len(P)), P[:, k]) for k in (0, 1)], 1); K = len(P); g = lambda i: 1 + bosse * abs(math.sin(i / n * PI * f))
    A.add('uni', [(math.sin(i / n * TAU) * r * g(i), y, math.cos(i / n * TAU) * r * g(i)) for r, y in P for i in range(n)], [[j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i] for j in range(K - 1) for i in range(n)], np.array([cs[int(i / pas) % len(cs)] for _ in P for i in range(n)]), jit=0)

# ---------- Estrade des joueurs éliminés : terrasse de bois sur un nuage, dessus à y = 0 ----------
A = M['estrade'] = Atelier(13)
for k in range(17): A.box('uni', .74, .3, 4.4, (-6.24 + k * .78, -.15, 0), b=.07, seg=2, tint=('#e0a568', '#d3955a', '#e8b277')[k % 3], jit=.02)
A.box('uni', 13.4, .45, .3, (0, -.32, 2.12), b=.12, seg=3, tint=BOISM, jit=0); A.box('uni', 13.0, .4, 3.9, (0, -.45, 0), b=.12, seg=2, tint='#8d5a36', jit=0)
nuage(A, [(x, -1.55 - .3 * (i % 2), .5 * ((i * 2) % 3 - 1), 1.45 + .35 * math.cos(x / 5)) for i, x in enumerate(np.linspace(-5.7, 5.7, 8))] + [(x, -1.35, 1.5, .85) for x in np.linspace(-5.4, 5.4, 8)] + [(x, -2.6, .1, 1.3) for x in (-3, 0, 3)])
cloture(A, (-6.3, 0, -1.95), (6.3, 0, -1.95), .95); cloture(A, (-6.3, 0, -1.95), (-6.3, 0, 1.9), .95); cloture(A, (6.3, 0, -1.95), (6.3, 0, 1.9), .95); [cloture(A, (s * 6.3, 0, 1.9), (s * 5.2, 0, 1.9), .95) for s in (-1, 1)]
poteau(A, (-6.3, 0, -1.95), 4.7, .2); poteau(A, (6.3, 0, -1.95), 4.7, .2); guirlande(A, (-6.2, 4.5, -1.85), (6.2, 4.5, -1.85), .9, 15, .62)
A.tube('uni', [(6.3, 4.2, -1.95), (6.9, 4.55, -1.95), (7.3, 4.25, -1.95)], .07, 8, 5, NOIR, jit=0); fanal(A, (7.3, 2.75, -1.95), 1.0)
with A.at((-5.1, 0, -.9)):
    A.tube('uni', [(0, 0, 0), (0, 2.5, 0)], .07, 10, 2, CREME, jit=0); raye(A, [(1.45, 2.05), (1.3, 2.25), (.9, 2.55), (.45, 2.75), (.0005, 2.85)], 48, 4, [lin('#ff8a5c'), lin('#fff1d6')], .02, 12); A.lathe('uni', [(.0005, 0), (.62, 0), (.62, .1), (.0005, .1)], 24, (0, .85, 0), '#e8b277', jit=0); A.ball('uni', .12, (0, 2.9, 0), n=10, tint=OR, jit=0)
# ---------- Îles volantes ----------
A = M['ile_moulin'] = Atelier(21); ile(A, 9, 8.5); prairie(A, 9, 26)
with A.at((-2.6, .05, -2.2), .25, 1.05): moulin(A)
with A.at((4.9, .05, -.6), -.3, .84): chaumiere(A, ROUGE)
arbre(A, (-6.4, .05, -.6), 1.5); arbre(A, (-4.9, .05, -4.6), 1.35); allee(A, [(-.9, 1.0), (-.6, 2.1), (.4, 3.0), (1.6, 3.3), (2.7, 2.7), (3.4, 1.9), (.1, 4.4), (-.4, 5.6), (-.9, 6.8)], .85); rocher(A, (-3.6, .05, 3.6), .9); buisson(A, (7.0, .05, 2.2), .75, '#ff8fc0'); cloture(A, (-7.4, .02, 2.2), (-4.9, .02, 5.6), 1.0); fanal(A, (.7, .1, .6), .9)
M['ailes'] = Atelier(22); ailes(M['ailes'])
A = M['ile_cascade'] = Atelier(23); ile(A, 5, 6.2); prairie(A, 5, 12)
A.lathe('uni', [(1.7, .13), (.0005, .13)], 36, (-.5, 0, 1.3), '#4fc4f2', s=(1.25, 1, 1), jit=0); A.box('uni', 1.9, .1, 2.6, (-.5, .09, 3.6), b=.04, seg=1, tint='#4fc4f2', jit=0)
for k in range(13):
    a = .75 + k / 12 * (TAU - 1.5); A.ball('uni', .4 + .14 * (k % 3), (-.5 + math.sin(a) * 2.35, .12, 1.3 + math.cos(a) * 1.95), (1.1, .8, 1), 14, tint=('#c9bfae', '#b5a994', '#ddd3c0')[k % 3], jit=.03)
[A.ball('uni', .55, (x, .1, z), (1, .85, 1), 14, tint='#b5a994', jit=.03) for x, z in ((-1.75, 3.6), (.75, 3.6), (-1.75, 4.6), (.75, 4.6))]
for x, z, h, w in ((-.9, -1.7, 2.6, 1.5), (.35, -1.9, 1.9, 1.3), (-2.0, -1.4, 1.7, 1.2)): A.box('uni', w, h, w, (x, h / 2, z), (.03, x, .04), b=.3, seg=3, tint='#bfb29c', jit=.03); A.ball('uni', w * .62, (x, h, z), (1, .32, 1), 18, tint=HERBE, jit=0)
arbre(A, (2.5, .05, -1.4), 1.25); arbre(A, (3.4, .05, .7), .9); buisson(A, (-3.5, .05, .4), .7, '#b48cff'); buisson(A, (2.6, .05, 2.6), .55, '#b48cff')
A = M['ile_arbre'] = Atelier(24); ile(A, 3.6, 4.6); prairie(A, 3.6, 14); arbre(A, (-1.5, .05, -.9), 1.25); allee(A, [(.6, .6), (1.2, 1.0), (.2, 1.0)], .7); cloture(A, (.3, 0, -2.6), (2.7, 0, -1.8), .75); cloture(A, (-3.1, 0, .5), (-1.9, 0, 2.6), .75); buisson(A, (2.3, .05, .4), .5, '#b48cff')
A = M['ile_mini'] = Atelier(25); ile(A, 2.4, 3.0); prairie(A, 2.4, 7); buisson(A, (-.8, .05, -.2), .7, '#b48cff'); cloture(A, (.3, 0, -1.2), (1.8, 0, -.7), .6)
# ---------- Nuages décorés, montgolfières, dirigeable ----------
A = M['nuage_fanions'] = Atelier(26); nuage(A, ((0, 0, 0, 2.6), (2.9, -.5, .2, 2.0), (-2.9, -.4, .2, 2.1), (1.3, -.8, 1.9, 1.7), (-1.4, -.8, 1.8, 1.7), (4.7, -1.1, 0, 1.3), (-4.8, -1.0, .3, 1.35)))
poteau(A, (-3.3, 1.2, .9), 2.5, .22); poteau(A, (-1.3, 1.9, -.6), 2.6, .22); poteau(A, (3.0, 1.0, -.2), 2.9, .22); guirlande(A, (-3.3, 3.5, .9), (-1.3, 4.2, -.6), .3, 4, .5); guirlande(A, (-1.3, 4.2, -.6), (3.0, 3.7, -.2), .55, 7, .55)
A = M['nuage_lanterne'] = Atelier(27); nuage(A, ((0, 0, 0, 1.9), (1.9, -.4, .1, 1.4), (-1.9, -.4, .1, 1.45), (.8, -.6, 1.3, 1.15), (-.8, -.65, 1.2, 1.1), (3.1, -.8, 0, .8)))
fanal(A, (-.3, 1.55, .3), 1.45)
def ballon(A, c):
    raye(A, [(.12, -1.25), (.3, -1.05), (.62, -.6), (.92, -.05), (1.0, .35), (.88, .78), (.55, 1.1), (.0005, 1.22)], 48, 4, [lin(c), lin('#fff1d6')], .035, 12); A.lathe('uni', [(.1, -1.3), (.17, -1.3), (.17, -1.2), (.1, -1.2)], 18, tint=c, jit=0)
    A.box('uni', .42, .32, .42, (0, -1.85, 0), b=.1, seg=3, tint='#c98a55', jit=0); A.box('uni', .47, .08, .47, (0, -1.7, 0), b=.035, seg=2, tint=BOISM, jit=0); [A.tube('uni', [(sx * .17, -1.7, sz * .17), (sx * .13, -1.2, sz * .13)], .02, 6, 1, NOIR, jit=0) for sx in (-1, 1) for sz in (-1, 1)]
A = M['ballon_rouge'] = Atelier(14); ballon(A, '#ff6f61')
A = M['ballon_bleu'] = Atelier(15); ballon(A, '#6db7ee')
A = M['dirigeable'] = Atelier(28)
with A.at((0, 0, 0), 0, 1, 0, PI / 2): raye(A, [(.0005, -4.2), (.55, -3.95), (1.15, -3.1), (1.6, -1.6), (1.72, 0), (1.6, 1.6), (1.15, 3.1), (.55, 3.95), (.0005, 4.2)], 48, 4, [lin('#8fdcc6'), lin('#fff1d6')], .03, 12)
for r, rx in ((1.67, -1.1), (1.67, 1.1)): A.lathe('uni', [(r + math.cos(a) * .08, math.sin(a) * .12) for a in np.linspace(-PI, PI, 9)], 40, (rx, 0, 0), OR, r=(0, 0, PI / 2), jit=0)
[A.ball('uni', .85, p, k, 20, tint='#ff8f7a', jit=0) for p, k in (((3.7, 1.0, 0), (1, .9, .14)), ((3.7, -1.0, 0), (1, .9, .14)), ((3.7, 0, 1.0), (1, .14, .9)), ((3.7, 0, -1.0), (1, .14, .9)))]
A.box('uni', 2.9, .75, 1.1, (0, -2.75, 0), b=.33, seg=3, tint=BOISC, jit=0); A.box('uni', 3.1, .16, 1.25, (0, -2.4, 0), b=.07, seg=2, tint=BOISM, jit=0); [A.tube('uni', [(x, -2.4, z), (x * .9, -1.3, z * .9)], .045, 7, 1, NOIR, jit=0) for x in (-1.3, 0, 1.3) for z in (-.5, .5)]; guirlande(A, (-1.9, -1.0, 1.35), (1.9, -1.0, 1.35), .35, 7, .4)
A.tube('uni', [(1.4, -2.75, 0), (2.0, -2.75, 0)], .1, 8, 1, NOIR, jit=0); [A.ball('uni', .5, (2.02, -2.75 + s * .42, 0), (.12, 1, .32), 12, tint=CREME, jit=0) for s in (-1, 1)]; fanal(A, (-1.75, -3.0, 0), .45)

MAT = materials(); objs = []
for i, (n, A) in enumerate(M.items()):
    for o in A.build(n, MAT): o.location = (i * 60, 0, 0); objs.append(o)  # chacun à l'écart, pour sa propre lumière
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
exporter(objs, os.path.join(HERE, '..', 'public', 'brume3d', 'dalles'), ('jour',), nom=lambda o: o.name.rsplit('_', 1)[0]); log('exporté')
