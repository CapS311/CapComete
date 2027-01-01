# Arène du mini-jeu Quel boulet ! : la cour d'un vieux fort au bord de la mer, ses plateaux tournants et ses canons. Style réaliste et coloré.
# blender -b --factory-startup --python canons.py -- cuire   (ajouter « essai » pour une cuisson rapide ; marche aussi avec « python canons.py » et bpy 4.5)
# Repère : la cour est à y = 0, la mer à y = MER, la caméra du côté +z. Mesures : shared/canons.js. Un plateau est centré sur son axe, canon vers +z.
# Les matières « r-… » sont celles de public/js/brume/matieres.js ; les modèles en « c » prennent la couleur du joueur.
import os
METRO = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'metro.py'), encoding='utf8').read()
exec(METRO.split('\nM = {}\n')[0]); M = {} # raccourcis : bx, b, tb, lt, cy, tore, plaque
from doux import feuille
MER = -6.5; MX, MZ = 10.9, 8.0; FER, LAITON, CHENE, CORDE = '#3b404d', '#f0b93a', '#a8683a', '#e6c68a'; SABLES = ('#f3d9a8', '#ecca92', '#f7e3bb', '#e6bf86')
el = lambda a, k=1.0, e=0.0: (math.sin(a) * (MX * k + e), math.cos(a) * (MZ * k + e)) # point de l'ellipse du rempart, agrandie de k puis écartée de e
def normale(a): nx, nz = math.sin(a) / MX, math.cos(a) / MZ; return math.atan2(nx, nz)
def arcs(k, e, pas, dec=0.0): # angles à espacement égal le long de l'ellipse
    A_ = np.linspace(0, TAU, 1441); P = np.array([el(a, k, e) for a in A_]); S = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); n = max(3, round(S[-1] / pas)); return [float(np.interp(((i + dec) % n) / n * S[-1], S, A_)) for i in range(n)], S[-1] / n
def pierre(A, w, h, d, p, c, ry=0, e=.05, m='r-pierre'): A.box(m, w, h, d, p, (A.r.uniform(-.008, .008), ry, 0), e, c, 1, .05)

# ---------- Le fort : tout est cuit ensemble, pour que les ombres et les couleurs se répondent ----------
A = M['fort'] = Atelier(1301)
NR = 12
for k in range(NR): # dallage en couronnes, une sur quatre en brique
    r0, r1 = .2 + .88 * k / NR, .2 + .88 * (k + 1) / NR; rm = (r0 + r1) / 2; brique = k in (4, 8); L, pas = arcs(rm, 0, .62 if brique else 1.08, .5 * (k % 2))
    for a in L:
        x, z = el(a, rm); n = normale(a); q0, q1 = el(a, r0), el(a, r1); ep = abs((q1[0] - q0[0]) * math.sin(n) + (q1[1] - q0[1]) * math.cos(n)); c = ('#d9764a', '#c9623c', '#e08a5a')[int(A.r.integers(3))] if brique else (('#8fb0c6', '#7fa3bd', '#a3bfd0', '#96b4c4') if 4 < k < 8 else SABLES)[int(A.r.integers(4))]
        pierre(A, pas - .035, .3, ep - .035, (x, -.15 + A.r.uniform(-.012, .012), z), c, n, .04)
A.grid('r-terre', lambda u, v: (math.sin(u * TAU) * MX * 1.16 * max(.001, v), -.1, math.cos(u * TAU) * MZ * 1.2 * max(.001, v)), 48, 6, tint='#b98f5e', jit=.02, flip=True)
# rose des vents au centre
lt(A, 'r-pierre', [(.0005, .012), (1.9, .012), (2.05, .0), (2.05, -.1)][::-1], '#fff3d6', n=64, s=(1.18, 1, .9)); tore(A, 'r-metal', 1.98, .04, (0, .015, 0), LAITON, 64); 
with A.at((0, .02, 0)):
    for i in range(16):
        a = i / 16 * TAU; R = 1.72 if i % 4 == 0 else 1.2 if i % 2 == 0 else .78; w = .3 if i % 4 == 0 else .22; c1, c2 = (('#2256c9', '#5fa8f0') if i % 4 == 0 else ('#e2453a', '#ff8a5c') if i % 2 == 0 else ('#e8a92c', '#ffd75a')); h = .03 if i % 4 == 0 else .02 if i % 2 == 0 else .012
        for s, c in ((1, c1), (-1, c2)): p = [(0, h, 0), (math.sin(a) * R, h * .6, math.cos(a) * R), (math.sin(a + s * .39) * w, h, math.cos(a + s * .39) * w)]; A.add('r-lisse', p, [[0, 1, 2] if s > 0 else [0, 2, 1]], c, jit=.02)
    b(A, 'r-metal', .2, (0, .02, 0), LAITON, (1, .35, 1), 24)
# rempart : mur bas, chemin de pierre et merlons ; il s'évase vers la mer
for k, y in enumerate((.17, .5)):
    L, pas = arcs(1, .95, .98, .5 * k)
    for a in L: x, z = el(a, 1, .95); pierre(A, pas - .03, .33, .9, (x, y, z), SABLES[int(A.r.integers(4))], normale(a), .06)
L, pas = arcs(1, .98, 1.02)
for a in L: x, z = el(a, 1, .98); pierre(A, pas - .02, .16, 1.08, (x, .74, z), '#fff0cf', normale(a), .05)
L, pas = arcs(1, 1.12, 1.95)
for i, a in enumerate(L): # merlons, moins hauts devant la caméra
    x, z = el(a, 1, 1.12); h = .36 if math.cos(a) > .35 else .62; n = normale(a); pierre(A, 1.12, h, .62, (x, .8 + h / 2, z), SABLES[i % 4], n, .07); pierre(A, 1.26, .14, .78, (x, .85 + h, z), '#d9764a', n, .05)
for k in range(13): # mur extérieur, en rangs de grosses pierres
    y = -.35 - k * .58; L, pas = arcs(1, 1.0 + .1 * k, 1.5, .5 * (k % 2))
    for a in L: x, z = el(a, 1, 1.0 + .1 * k); pierre(A, pas - .03, .55, .9, (x, y, z), ('#e6bf86', '#d9ae78', '#f0cf9a', '#cfa06c')[int(A.r.integers(4))], normale(a), .07)
# échauguettes aux quatre coins, toit de tuiles ; celles de devant restent des socles à lanterne
def tuiles(A, r, y, h, p, c=('#d9532e', '#e8683c', '#c9452a'), n=7):
    for k in range(n):
        u = k / n; rr = r * (1 - u) + .05; m = max(6, int(rr * TAU / .3)); yy = y + h * u ** .85
        for i in range(m): a = (i + .5 * (k % 2)) / m * TAU; A.box('r-crepi', rr * TAU / m * .98, .09, r / n * 1.6, (p[0] + math.sin(a) * (rr - .05), yy + .05, p[2] + math.cos(a) * (rr - .05)), (math.atan2(h, r), a, 0), .035, c[int(A.r.integers(3))], 1, .05)
    b(A, 'r-metal', .13, (p[0], y + h + .12, p[2]), LAITON); tb(A, 'r-metal', [(p[0], y + h, p[2]), (p[0], y + h + .9, p[2])], .035, LAITON, 8, 1)
def ronde(A, p, r, h, bas, n=5): # tour ronde en pierres de taille
    for k in range(int((h - bas) / .42)):
        m = max(10, int(r * TAU / .72)); y = bas + .21 + k * .42
        for i in range(m): a = (i + .5 * (k % 2)) / m * TAU; pierre(A, r * TAU / m - .025, .4, .34, (p[0] + math.sin(a) * (r - .12), y, p[2] + math.cos(a) * (r - .12)), SABLES[int(A.r.integers(4))], a, .05)
    cy(A, 'r-pierre', r - .2, r - .2, h - bas, (p[0], (h + bas) / 2, p[2]), '#8a6a48', 24); tore(A, 'r-pierre', r + .02, .13, (p[0], h, p[2]), '#fff0cf', 40)
    for i in range(n): a = i / n * TAU + .3; A.box('r-laque', .22, .8, .1, (p[0] + math.sin(a) * (r + .06), h - 1.05, p[2] + math.cos(a) * (r + .06)), (0, a, 0), .05, '#3a2a28', 2, 0)
COINS = [(2.42, 1.35, 2.5), (-2.42, 1.35, 2.5)]
for a, r, h in COINS:
    x, z = el(a, 1, 1.5); ronde(A, (x, 0, z), r, h, -6.2); tuiles(A, r + .32, h + .05, 1.55, (x, 0, z)); lt(A, 'r-pierre', [(.3, -3.4), (.9, -2.4), (r + .1, -1.3), (r + .1, -1.0), (r - .1, -.9)], '#e6bf86', (x, 0, z), 32, 2)
for a in (.78, -.78): # lanternes de devant
    x, z = el(a, 1, 1.3); cy(A, 'r-pierre', .62, .52, 1.0, (x, .9, z), '#f3d9a8', 20); cy(A, 'r-metal', .3, .34, .1, (x, 1.45, z), FER, 8); cy(A, 'lumiere', .2, .2, .46, (x, 1.72, z), '#ffe08a', 8); [tb(A, 'r-metal', [(x + math.sin(q) * .27, 1.45, z + math.cos(q) * .27), (x + math.sin(q) * .27, 2.0, z + math.cos(q) * .27)], .025, FER, 6, 1) for q in np.linspace(0, TAU, 7)[:-1]]; lt(A, 'r-metal', [(.38, 0), (.3, .12), (.08, .3), (.0005, .42)], FER, (x, 1.98, z), 16, 2)
# porte du fort, au fond : grande arche, herse, créneaux et logis
with A.at((0, 0, -11.1)):
    for s in (-1, 1):
        for k in range(9):
            for i in range(3): pierre(A, .9 - .03, .44, 2.6, (s * (1.75 + .45 + i * .9 - (.45 if k % 2 else 0) * (i > 0)), .22 + k * .46, 0), SABLES[int(A.r.integers(4))], 0, .05)
    for i in range(13): a = -PI / 2 + i / 12 * PI; A.box('r-pierre', .5, .62, 2.75, (math.sin(a) * 1.75, 1.75 + math.cos(a) * 1.75, 0), (0, 0, -a), .05, ('#d9764a', '#fff0cf')[i % 2], 1, .04)
    for k in range(5):
        for i in range(8):
            x, y = (i - 3.5) * .9, 2.05 + k * .46
            if math.hypot(x, y - 1.75) > 2.05 and y > 1.75: pierre(A, .87, .44, 2.5, (x, y, 0), SABLES[int(A.r.integers(4))], 0, .05)
    bx(A, 'r-bois-y', 3.3, 3.4, .2, (0, 1.7, -.7), '#7a4526', seg=1); [bx(A, 'r-metal', .09, 3.4, .1, (x, 1.75, .2), FER, e=.02, seg=1) for x in np.arange(-1.4, 1.5, .4)]; [bx(A, 'r-metal', 3.2, .09, .1, (0, y, .24), FER, e=.02, seg=1) for y in (.5, 1.1, 1.7, 2.3, 2.9)]
    bx(A, 'r-pierre', 8.4, .3, 3.2, (0, 4.35, 0), '#fff0cf', e=.08)
    for i in range(6): pierre(A, .85, .8, .5, ((i - 2.5) * 1.5, 4.9, 1.3), SABLES[i % 4], 0, .07); pierre(A, .98, .14, .64, ((i - 2.5) * 1.5, 5.35, 1.3), '#d9764a', 0, .04)
    for s in (-1, 1): ronde(A, (s * 4.7, 0, -.2), 1.5, 5.4, -3); tuiles(A, 1.85, 5.45, 2.3, (s * 4.7, 0, -.2), ('#2f7fc9', '#3f93dd', '#2a6fb5'), 9)
    lt(A, 'r-metal', [(.62, -.08), (.7, 0), (.62, .06), (.0005, .1)], LAITON, (0, 3.9, 1.42), 32, 1, (PI / 2, 0, 0)); b(A, 'r-laque', .34, (0, 3.9, 1.5), '#e2342f', (1, 1, .4), 20) # blason au boulet
# logis de chaque côté, murs blancs et volets bleus
for s, w, vol in ((-1, 6.4, '#1f9e9a'), (1, 6.4, '#2f7fc9')):
    with A.at((s * 10.9, 0, -11.6), -s * .32):
        bx(A, 'r-crepi', w, 3.0, 3.0, (0, 1.5, 0), '#fff4de', e=.06); bx(A, 'r-pierre', w + .2, .5, 3.2, (0, .25, 0), '#e6bf86', e=.06); [bx(A, 'r-pierre', .35, 3.0, .12, (q * (w / 2 - .1), 1.5, 1.5), '#f0cf9a', e=.04) for q in (-1, 1)]
        for x in (-2.1, 0, 2.1): bx(A, 'r-lisse', .8, 1.15, .1, (x, 1.75, 1.49), '#3d6f9a', e=.03); bx(A, 'r-pierre', 1.05, .16, .3, (x, 1.08, 1.55), '#fff0cf', e=.03); [bx(A, 'r-bois-y', .42, 1.2, .08, (x + q * .66, 1.75, 1.56), vol, e=.03) for q in (-1, 1)]; [b(A, 'r-feuillage', .16, (x + i * .2, 1.27, 1.62), ('#3f9e4a', '#ff5f95', '#ffd23f')[abs(i) % 3], n=9) for i in range(-2, 3)]; bx(A, 'r-lisse', .05, 1.1, .05, (x, 1.75, 1.55), '#fffaf0', e=.01, seg=1)
        for q in (-1, 1):
            for k in range(6):
                for i in range(int(w / .36) + 1): A.box('r-crepi', .35, .09, .46, (-w / 2 + i * .36, 3.05 + k * .24, q * (1.7 - k * .3)), (q * .68, 0, 0), .035, ('#d9532e', '#e8683c', '#c9452a')[int(A.r.integers(3))], 1, .05)
        A.prism('r-crepi', [(-1.5, 0), (1.5, 0), (0, 1.35)], w, (0, 2.95, 0), (0, PI / 2, 0), tint='#fff4de'); bx(A, 'r-pierre', .6, 1.3, .6, (1.6, 4.2, -.5), '#d9764a', e=.05)
# terre-plein derrière la cour, sur son rocher
bx(A, 'r-pierre', 34, 1.0, 9, (0, -.62, -13.2), '#dcb884', e=.1); 
for k in range(12):
    for i in range(24): pierre(A, 1.42, .55, .8, (-17 + i * 1.45 + (.7 if k % 2 else 0), -1.4 - k * .55, -9.2 - .04 * k), ('#e6bf86', '#d9ae78', '#f0cf9a')[int(A.r.integers(3))], 0, .07) if abs(-17 + i * 1.45) > 7 else None
def rocher(A, p, r, s=(1, .8, 1), c='#a88f78'):
    g = A.r.uniform(0, 50)
    def f(u, v):
        t, q = u * TAU, .001 + v * (PI - .002); d = (math.sin(q) * math.sin(t), math.cos(q), math.sin(q) * math.cos(t)); k = r * (1 + .34 * bruit(d[0] * 1.3 + g, d[1] * 1.3, d[2] * 1.3) + .12 * bruit(d[0] * 4 + g, d[1] * 4, d[2] * 4)); return tuple(p[i] + d[i] * k * s[i] for i in range(3))
    A.grid('r-rocaille', f, 26, 16, tint=c, jit=.06, flip=True)
L, pas = arcs(1, 3.4, 2.6)
for a in L: x, z = el(a, 1, A.r.uniform(2.6, 3.6)); rocher(A, (x, MER + A.r.uniform(-.6, .5), z), A.r.uniform(1.2, 2.1), c=('#a88f78', '#b59a7e', '#98826f')[int(A.r.integers(3))])
for i in range(20): rocher(A, (-18.5 + i * 1.95, MER + A.r.uniform(-.5, 1.0), -17.8 + A.r.uniform(-.7, .7) ), A.r.uniform(1.4, 2.4)); 
for s in (-1, 1): [rocher(A, (s * (17.6 + A.r.uniform(-.4, .8)), MER + A.r.uniform(-.4, 1.4), -9.5 - i * 1.8), A.r.uniform(1.4, 2.5)) for i in range(5)]
# bazar contre le rempart : boulets, tonneaux, caisses, cordages
def boulets(A, x, z, n=3, r=.2):
    bx(A, 'r-bois', n * r * 2.3, .1, n * r * 2.3, (x, .05, z), CHENE, (0, .3, 0))
    with A.at((x, .1, z), .3): [b(A, 'r-metal', r, ((i - (n - 1 - k) / 2) * 2 * r, r + k * r * 1.42, (j - (n - 1 - k) / 2) * 2 * r), FER, n=16) for k in range(n) for i in range(n - k) for j in range(n - k)]
def tonneau(A, x, z, s=1, c='#b8743e'):
    with A.at((x, 0, z), A.r.uniform(0, 3), s):
        A.grid('r-bois-y', lambda u, v: (lambda a, r: (math.sin(a) * r, v * .95, math.cos(a) * r))(u * TAU, .31 + .09 * math.sin(v * PI) - .012 * (abs((u * 14) % 1 - .5) > .42)), 70, 12, col=lambda u, v: lin(c) * (.85 + .3 * ((int(u * 14 - 1e-6) * 7) % 5) / 5)); lt(A, 'r-bois', [(.0005, .88), (.3, .88), (.33, .95)][::-1], '#c98a50', n=32, sub=1); [tore(A, 'r-metal', r, .025, (0, y, 0), FER, 32) for y, r in ((.14, .355), (.34, .39), (.62, .39), (.82, .355))]
def caisse(A, x, z, s, ry, c='#c98a50', y=0):
    with A.at((x, y, z), ry, s): bx(A, 'r-bois', .92, .9, .92, (0, .46, 0), c, e=.02); [bx(A, 'r-bois', 1.0, .14, 1.0, (0, q, 0), '#a8683a', e=.03) for q in (.08, .86)]; [bx(A, 'r-bois-y', .14, .9, .14, (i * .44, .46, j * .44), '#a8683a', e=.03) for i in (-1, 1) for j in (-1, 1)]
def rouleau(A, x, z): [tore(A, 'r-tissu', .36 - .02 * (i % 2), .065, (x, .07 + i * .11, z), (CORDE, '#d8b478')[i % 2], 28) for i in range(4)]
for a, t in ((1.18, 'b'), (1.32, 't'), (1.42, 't2'), (-1.22, 'b'), (-1.36, 'r'), (1.95, 'c'), (2.1, 't'), (-1.9, 't'), (-2.02, 't2'), (-2.14, 'c'), (2.78, 'b'), (-2.78, 'b'), (2.92, 'r'), (.5, 'r'), (-.46, 'b'), (-.6, 't'), (.62, 't')):
    x, z = el(a, 1, .1); 
    if t == 'b': boulets(A, x, z)
    elif t == 't': tonneau(A, x, z)
    elif t == 't2': tonneau(A, x, z, .85, '#c9543a')
    elif t == 'r': rouleau(A, x, z)
    else: caisse(A, x, z, .8, .4); caisse(A, x + .1, z, .55, .9, '#dba866', .76)
# ---------- Plateau tournant ----------
A = M['socle'] = Atelier(1310); lt(A, 'r-pierre', [(1.42, .0), (1.42, .1), (1.5, .14), (1.82, .14), (1.92, .08), (1.95, -.02)][::-1], '#e9cfa4', n=72); tore(A, 'r-metal', 1.43, .045, (0, .13, 0), LAITON, 72)
for i in range(24): a = i / 24 * TAU; cy(A, 'r-metal', .045, .035, .05, (math.sin(a) * 1.87, .1, math.cos(a) * 1.87), FER, 8, e=.01)
A = M['plateau'] = Atelier(1311); n = 9; R = 1.24
for i in range(n): # planches de chêne taillées en rond
    x = (i - (n - 1) / 2) * 2 * R / n; w = 2 * R / n - .02; xx = [x - w / 2, x, x + w / 2]; zz = [math.sqrt(max(.0, R * R - q * q)) for q in xx]; A.prism('r-bois-z', [(xx[0], -zz[0]), (xx[1], -zz[1]), (xx[2], -zz[2]), (xx[2], zz[2]), (xx[1], zz[1]), (xx[0], zz[0])], .16, (0, .2, 0), (-PI / 2, 0, 0), tint=('#c98a50', '#b8743e', '#d79a5e')[i % 3])
    for s in (-1, 1): z = s * (zz[1] - .14); b(A, 'r-metal', .03, (x, .285, z), FER, (1, .5, 1), 8)
lt(A, 'r-metal', [(1.15, .1), (1.36, .1), (1.38, .2)], FER, n=64); bx(A, 'r-metal', .09, .03, 2.1, (.62, .285, 0), FER, e=.01); bx(A, 'r-metal', .09, .03, 2.1, (-.62, .285, 0), FER, e=.01)
A = M['plateauc'] = Atelier(1312); lt(A, 'r-laque', [(1.23, .26), (1.24, .31), (1.28, .335), (1.35, .335), (1.385, .3), (1.385, .2), (1.36, .16)][::-1], '#ffffff', n=72)
A = M['affut'] = Atelier(1313) # flasques, essieux, roues
for s in (-1, 1):
    A.prism('r-bois-z', [(-.55, .0), (.62, .0), (.62, .46), (.3, .5), (.18, .34), (-.12, .34), (-.2, .2), (-.55, .2)], .13, (s * .36, .36, .28), (0, -PI / 2, 0), tint='#9a5a30'); [bx(A, 'r-metal', .15, .07, .05, (s * .36, y, z), FER, e=.01) for y, z in ((.5, -.15), (.72, .8))]
    for z, r in ((.78, .27), (-.12, .2)): lt(A, 'r-bois', [(.0005, -.06), (r, -.06), (r, .06), (.0005, .06)], '#b8743e', (s * .55, .29 + r, z), 24, 0, (0, 0, PI / 2)); tore(A, 'r-metal', r, .035, (s * .55, .29 + r, z), FER, 24, (0, 0, PI / 2)); b(A, 'r-metal', .07, (s * .63, .29 + r, z), LAITON, (.6, 1, 1), 12)
for z in (.78, -.12): cy(A, 'r-metal', .05, .05, 1.1, (0, .52, z), FER, 10, (0, 0, PI / 2))
cy(A, 'r-metal', .09, .09, .92, (0, .84, .46), LAITON, 14, (0, 0, PI / 2))
A = M['bouclierc'] = Atelier(1314); BA = .9 # plaque de blindage courbe, percée pour le canon
def blinde(ra, rb, y0, y1, A, m, c, trou=.34):
    for s in (-1, 1): A.grid(m, lambda u, v: (lambda a, k: (math.sin(a) * mix(ra, rb, k), y0 + (y1 - .22 * ss(.5, 1, abs(a) / BA) - y0) * v, math.cos(a) * mix(ra, rb, k)))(s * (trou * .62 + (BA - trou * .62) * u), 0), 16, 8, tint=c, flip=s > 0); A.grid(m, lambda u, v: (lambda a: (math.sin(a) * rb, y0 + (y1 - .22 * ss(.5, 1, abs(a) / BA) - y0) * v, math.cos(a) * rb))(s * (trou * .62 + (BA - trou * .62) * u)), 16, 8, tint=c, flip=s < 0)
blinde(1.36, 1.28, .3, 1.28, A, 'r-laque', '#ffffff')
A = M['bouclier'] = Atelier(1315)
for s in (-1, 1):
    H = lambda a: 1.28 - .22 * ss(.5, 1, abs(a) / BA); T = [s * (.21 + (BA - .21) * u) for u in np.linspace(0, 1, 9)]; tb(A, 'r-metal', [(math.sin(a) * 1.32, H(a), math.cos(a) * 1.32) for a in T], .055, FER, 8, 3); tb(A, 'r-metal', [(math.sin(a) * 1.32, .33, math.cos(a) * 1.32) for a in T], .05, FER, 8, 3)
    for a in (s * .21, s * BA): tb(A, 'r-metal', [(math.sin(a) * 1.32, .33, math.cos(a) * 1.32), (math.sin(a) * 1.32, H(a), math.cos(a) * 1.32)], .055, FER, 8, 2)
    [b(A, 'r-metal', .035, (math.sin(a) * 1.375, y, math.cos(a) * 1.375), LAITON, n=8) for a in (s * .32, s * .55, s * .78) for y in (.47, 1.0)]; tb(A, 'r-metal', [(math.sin(s * .6) * 1.28, .8, math.cos(s * .6) * 1.28), (s * .44, .42, .25)], .04, FER, 8, 2)
A = M['canon'] = Atelier(1316) # pivot : les tourillons ; la bouche est à z = 1.3
lt(A, 'r-metal', [(.0005, -.82), (.07, -.82), (.1, -.74), (.06, -.68), (.1, -.62), (.3, -.56), (.34, -.5), (.34, -.4), (.315, -.36), (.305, .0), (.285, .1), (.275, .65), (.25, 1.0), (.26, 1.06), (.33, 1.18), (.34, 1.26), (.3, 1.3), (.22, 1.3), (.2, 1.2), (.2, .9), (.0005, .88)], FER, n=40, r=(PI / 2, 0, 0))
for z, r in ((-.45, .345), (.05, .305), (.68, .285), (1.22, .335)): tore(A, 'r-metal', r, .032, (0, 0, z), LAITON, 40, (PI / 2, 0, 0))
cy(A, 'r-metal', .05, .04, .12, (0, .33, -.3), LAITON, 10); [tb(A, 'r-metal', [(s * .05, .27, .28), (s * .05, .4, .33), (s * .05, .4, .47), (s * .05, .26, .52)], .03, LAITON, 8, 4) for s in (-1, 1)]
A = M['canonc'] = Atelier(1317); lt(A, 'r-laque', [(.298, .3), (.306, .32), (.3, .5), (.292, .52)], '#ffffff', n=40, r=(PI / 2, 0, 0))
A = M['boulet'] = Atelier(1318); b(A, 'r-metal', .24, (0, 0, 0), '#454b5a', n=24)
A = M['eclat'] = Atelier(1319); b(A, 'r-laque', .5, (0, 0, 0), '#ffffff', n=14)
A = M['planche'] = Atelier(1320); bx(A, 'r-bois', .7, .09, .2, (0, 0, 0), '#c98a50', e=.02)
A = M['vie'] = Atelier(1321); b(A, 'r-laque', .5, (0, 0, 0), '#ffffff', n=18)
A = M['brule'] = Atelier(1322) # ce qui reste d'un plateau
A.lathe('r-rocaille', [(1.38, .02), (1.3, .12), (.8, .06), (.0005, .04)], 40, tint='#4a3f3c', sub=2, wob=.1); [bx(A, 'r-bois', A.r.uniform(.5, 1.0), .1, .2, (A.r.uniform(-.8, .8), .14 + .04 * i % .2, A.r.uniform(-.8, .8)), ('#6a452c', '#4d3528')[i % 2], (A.r.uniform(-.3, .3), A.r.uniform(0, 3), A.r.uniform(-.25, .25)), e=.02) for i in range(9)]
with A.at((.35, .2, .2), .8, 1, .25): lt(A, 'r-metal', [(.0005, -.56), (.3, -.56), (.34, -.45), (.3, 0), (.27, .7), (.33, 1.1), (.28, 1.15), (.2, .9), (.0005, .88)], '#33363f', n=28, r=(PI / 2, 0, 0))
# ---------- Au large ----------
A = M['navire'] = Atelier(1330); LN = 5.2
def coque(u, v, k=1): s = 2 * u - 1; lg = 1.35 * (1 - max(0, s) ** 2.6) ** .75 * (1 - .22 * max(0, -s) ** 2) + .03; q = 2 * v - 1; return (s * LN * (.88 + .12 * abs(q)), -.9 + 2.6 * abs(q) ** 1.5 + .5 * max(0, s) ** 2 + .9 * max(0, -s - .2) ** 1.3, math.copysign(lg * abs(q) ** .45 * k, q))
for fl in (False, True): A.grid('r-bois-x', coque, 40, 30, col=lambda u, v: lin('#ffd75a') if .78 < abs(2 * v - 1) < .88 else lin('#e2453a') if abs(2 * v - 1) > .7 else lin('#8a5230'), flip=fl)
A.grid('r-bois-x', lambda u, v: ((2 * u - 1) * LN * .92, 1.25 + .5 * max(0, 2 * u - 1) ** 2 + .9 * max(0, 1 - 2 * u - .2) ** 1.3, (v - .5) * 2 * 1.25 * (1 - max(0, 2 * u - 1) ** 2.6) ** .75), 24, 4, tint='#d79a5e', flip=True)
for s in (-1, 1): [(bx(A, 'r-laque', .5, .42, .08, (x, .75, s * 1.22), '#3a2a28', e=.03), cy(A, 'r-metal', .1, .1, .6, (x, .72, s * 1.4), FER, 10, (PI / 2, 0, 0))) for x in (-2.4, -1.2, 0, 1.2)]
for x, h, w in ((-2.8, 5.6, 2.9), (.1, 7.2, 3.9), (2.8, 6.0, 3.1)):
    cy(A, 'r-bois-y', .15, .09, h, (x, 1.1 + h / 2, 0), CHENE, 12)
    for k, (y, ww) in enumerate(((2.3, 1), (4.3, .74)) if h < 7 else ((2.3, 1), (4.4, .78), (6.1, .5))):
        W_ = w * ww; hh = 1.75 if k == 0 else 1.6 if k == 1 else 1.1; cy(A, 'r-bois', .06, .06, W_ + .4, (x, y + hh, 0), CHENE, 8, (PI / 2, 0, 0))
        for fl in (False, True): A.grid('r-tissu', lambda u, v: (x + .12 + .6 * math.sin(v * PI * .9) * math.sin(u * PI) ** .6, y + hh - v * hh, (u - .5) * W_ * (1 + .12 * v)), 14, 10, col=lambda u, v: lin('#fffaf0') if int(u * 7) % 2 else lin('#ff6a55'), flip=fl)
tb(A, 'r-bois', [(LN * .9, 2.0, 0), (LN * 1.3, 2.9, 0)], [.13, .06], CHENE, 10, 1); [tb(A, 'r-tissu', [(a, y, z * 1.1), (c, h, 0)], .018, '#8a6a48', 5, 1) for z in (-1, 1) for a, y, c, h in ((-3.6, 1.9, -2.8, 6.4), (-2, 1.7, -2.8, 6.4), (-.9, 1.6, .1, 8), (1.1, 1.6, .1, 8), (2, 1.6, 2.8, 6.8), (3.6, 1.7, 2.8, 6.8))]
A = M['ilot'] = Atelier(1331); rocher(A, (0, .4, 0), 3.2, (1.3, .8, 1)); rocher(A, (3.0, .0, .8), 1.9, (1.2, .9, 1)); rocher(A, (-3.0, .0, .5), 2.0); A.grid('r-herbe', lambda u, v: (math.sin(u * TAU) * 2.5 * v * 1.3, 2.9 - .9 * v * v + .2 * bruit(u * 6, v * 3), math.cos(u * TAU) * 2.4 * v), 30, 8, tint='#7fc04a', jit=.05)
for x, z, s in ((-.8, .2, 1), (.9, -.4, .8), (.2, .9, .6)): cy(A, 'r-ecorce', .12 * s, .09 * s, 1.1 * s, (x, 3.2, z), '#8a5a38', 9); [b(A, 'r-feuillage', r * s, (x + dx * s, 3.9 + y * s, z + dz * s), c, n=14) for r, dx, y, dz, c in ((.8, 0, 0, 0, '#4fa83f'), (.6, .5, -.1, .2, '#67bb48'), (.62, -.45, .05, -.1, '#3f9440'), (.5, .05, .55, .1, '#7fcc55'))]
A = M['mouette'] = Atelier(1332); tb(A, 'r-plume', [(0, 0, -.55), (0, .02, -.2), (0, .05, .2), (0, .12, .5)], [.05, .17, .2, .13], '#ffffff', 14, 4); b(A, 'r-plume', .17, (0, .18, .6), '#ffffff', n=14); lt(A, 'r-laque', [(.0005, .22), (.055, 0), (.0005, -.02)][::-1], '#ff9f2e', (0, .16, .74), 10, r=(PI / 2, 0, 0))
A = M['aile'] = Atelier(1333); feuille(A, (0, .06, .05), (1, .12, -.12), 1.25, .24, '#dfe6f4', .25, .1, mat='r-plume', K=9); b(A, 'r-plume', .11, (1.12, -.06, -.08), '#4a4580', (1.6, .4, .7), 10)

# ---------- Cuisson : le ciel et ses rebonds ; le soleil reste en direct dans le jeu ----------
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
ESSAI = 'essai' in sys.argv; objs = []; Sc = cycles(48); N = 24 if ESSAI else 128; base = materials()
class D(dict):
    def __missing__(d, nom):
        m = bpy.data.materials.new(nom); m.use_nodes = True; T = m.node_tree; q = T.nodes['Principled BSDF']; v = T.nodes.new('ShaderNodeVertexColor'); v.layer_name = 'teinte'; q.inputs['Roughness'].default_value = .7; T.links.new(v.outputs[0], q.inputs['Base Color']); d[nom] = m; return m
MAT = D(base)
for i, (n, A) in enumerate(M.items()):
    for o in A.build(n, MAT): o.location = (i * 200, 0, 0); objs.append(o)
log('sommets', sum(len(o.data.vertices) for o in objs), {n: sum(len(o.data.vertices) for o in objs if o.name.rsplit('_', 1)[0] == n) for n in M})
W = bpy.data.worlds.new('ciel'); Sc.world = W; W.use_nodes = True; bg = W.node_tree.nodes['Background']; bg.inputs[1].default_value = 1.05
nt = W.node_tree; tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange'); cr = nt.nodes.new('ShaderNodeValToRGB'); mr.inputs['From Min'].default_value = -1; e = cr.color_ramp.elements
e[0].position = .35; e[0].color = (*lin('#8fc8e0'), 1); e[1].position = .7; e[1].color = (*lin('#e6f1ff'), 1); nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], mr.inputs['Value']); nt.links.new(mr.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0])
so = sun((-14, 30, 12), '#fff0d0', 3.4); so.hide_render = True; J = reunir(objs); cuire_reuni(J, 'jourA', ('DIRECT', 'INDIRECT'), N); log('ciel')
so.hide_render = False; bg.inputs[1].default_value = 0; cuire_reuni(J, 'jourB', ('INDIRECT',), N); bpy.data.objects.remove(J[0], do_unlink=True); log('rebonds')
FIXES = ('fort', 'socle', 'brule', 'navire', 'ilot')
for o in objs:
    if 'lumiere' in o.name: continue
    me = o.data; me.color_attributes.new('jour', 'FLOAT_COLOR', 'POINT'); n = o.name.rsplit('_', 1)[0]; c = lire(me, 'jourA') + lire(me, 'jourB'); c = c if n == 'fort' else combler(me, c)
    if n in ('boulet', 'eclat', 'planche', 'vie', 'mouette', 'aile'): c = np.tile(c.mean(0), (len(c), 1)).astype(np.float32) # ils tournent : lumière égale partout
    elif n not in FIXES: c = (c * .6 + c.mean(0) * .4).astype(np.float32) * 1.1
    me.color_attributes['jour'].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
exporter(objs, os.path.join(HERE, '..', 'public', 'brume3d', 'canons'), ('jour',), nom=lambda o: o.name.rsplit('_', 1)[0]); log('exporté')
