# Arène du mini-jeu Bonne couleur : dalles en gelée sur leurs sucres d'orge, fabrique de bonbons et rivière de chocolat. Style pâte à modeler.
# blender -b --factory-startup --python couleur.py -- cuire
import os
# Mêmes outils que l'île d'Averse de pièces : on reprend le début et la fin (lumière de jour, export) de pluie.py.
SRC = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pluie.py'), encoding='utf8').read()
exec(SRC.split('\nM = {}\n')[0])
S = 2.7  # côté d'une dalle, même valeur que shared/arenes.js
ROSEB, MENTHE, CIEL, CITRON, VIOLET, FRAISE, CHOCO, LAIT, BISC, BISC2 = '#ff9fcb', '#8fe8c4', '#8fd0ff', '#ffe07a', '#c9a2ff', '#ff5f7e', '#7a4327', '#b9764a', '#eebb78', '#d99a55'
BONB = ('#ff6f8f', '#5fb8ff', '#ffd24a', '#7fdc8f', '#b98cff')
tore = lambda A, R, r, p, c, rx=0, rz=0, n=32, sy=1: A.lathe('uni', [(R + math.cos(a) * r, math.sin(a) * r * sy) for a in np.linspace(-PI, PI, 11)], n, p, c, r=(rx, 0, rz), jit=0)
def raie(A, r, h, p, cs=('#ff5f6e', '#fff6ee'), n=24, tours=3, k=30, rot=(0, 0, 0), dome=False):
    """bâton rayé en spirale"""
    V = []; C = []
    for j in range(k + 1):
        for i in range(n): a = i / n * TAU; V.append((math.sin(a) * r, h * j / k, math.cos(a) * r)); C.append(lin(cs[int((i / n * len(cs) + j / k * tours * len(cs)) % len(cs))]))
    with A.at(p, rot[1], 1, rot[0], rot[2]):
        A.add('uni', V, [[j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i] for j in range(k) for i in range(n)], np.array(C), jit=0)
        if dome: A.ball('uni', r * 1.01, (0, h, 0), n=n, tint=cs[1], jit=0)
def tubraye(A, pts, r, cs=('#ff5f6e', '#fff6ee'), pas=.32, n=14):
    """bâton courbe à rayures droites"""
    P = [Vector(p) for p in pts]; Q = []
    for i in range(len(P) - 1):
        a, b, c, d = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, len(P) - 1)]
        Q += [.5 * (2 * b + (c - a) * q + (2 * a - 5 * b + 4 * c - d) * q * q + (3 * b - a - 3 * c + d) * q ** 3) for q in np.linspace(0, 1, 13)[:-1]]
    Q.append(P[-1]); L = np.concatenate([[0], np.cumsum([(Q[i + 1] - Q[i]).length for i in range(len(Q) - 1)])]); m = max(2, round(L[-1] / pas)); at = lambda s: Vector([np.interp(s, L, [q[k] for q in Q]) for k in range(3)])
    for k in range(m): a, b = L[-1] * k / m, L[-1] * (k + 1) / m; A.tube('uni', [tuple(at(a)), tuple(at((a + b) / 2)), tuple(at(b))], r, n, 2, cs[k % 2], cap=False, jit=0)
    [A.ball('uni', r * 1.02, tuple(at(s)), n=n, tint=c, jit=0) for s, c in ((0, cs[0]), (L[-1], cs[(m - 1) % 2]))]
def canne(A, p, h=3.2, s=1, ry=0, cs=('#ff5f6e', '#fff6ee')):
    with A.at(p, ry, s): tubraye(A, [(0, -.3, 0), (0, h * .5, 0), (0, h, 0), (.25, h + .62, 0), (.8, h + .8, 0), (1.3, h + .5, 0), (1.42, h + .05, 0)], .2, cs)
def sucette(A, p, h=2.6, r=.95, c='#ff7fae', s=1, ry=0, rz=0):
    with A.at(p, ry, s, 0, rz):
        A.tube('uni', [(0, -.3, 0), (0, h, 0)], .1, 10, 2, '#fff6ee', jit=0); A.lathe('uni', [(.0005, -.2), (r * .8, -.2), (r * .97, -.12), (r, 0), (r * .97, .12), (r * .8, .2), (.0005, .2)], 36, (0, h + r * .8, 0), c, r=(PI / 2, 0, 0), jit=0)
        for z in (-1, 1): A.tube('uni', [(math.cos(t) * r * .84 * t / 11, h + r * .8 + math.sin(t) * r * .84 * t / 11, z * .2) for t in np.linspace(.6, 11, 26)], .07, 6, 2, '#fff6ee', jit=0)
def coulure(A, R, y, n, c, p=(0, 0, 0), h=.5, r=None, graine=0):
    """glaçage qui déborde en gouttes rondes"""
    q = np.random.default_rng(graine); x, _, z = p; r = r or R * TAU / n * .36
    for k in range(n): a = k / n * TAU; l = h * q.uniform(.45, 1.25); X, Z = x + math.sin(a) * R, z + math.cos(a) * R; A.tube('uni', [(X, y + .05, Z), (X, y - l * .5, Z), (X, y - l, Z)], [r, r * .92, r], 10, 2, c, jit=0); A.ball('uni', r * 1.02, (X, y - l, Z), n=10, tint=c, jit=0)
def etage(A, R, h, y, c, g, p=(0, 0, 0), n=16):
    x, _, z = p; A.lathe('uni', [(R * .96, y), (R, y + .15), (R, y + h - .2), (R * .96, y + h), (.0005, y + h)], 44, (x, 0, z), c, jit=0); A.lathe('uni', [(R * 1.03, y + h - .22), (R * 1.05, y + h - .05), (R * .98, y + h + .16), (R * .8, y + h + .2), (.0005, y + h + .2)], 44, (x, 0, z), g, sub=2, jit=0); coulure(A, R * 1.0, y + h - .1, n, g, p, h * .42, graine=int(R * 10))
def chantilly(A, p, r, c='#fffaf2'):
    x, y, z = p; A.lathe('uni', [(.0005, 0), (r, 0), (r * 1.08, r * .3), (r * .8, r * .55), (r * .86, r * .75), (r * .55, r * 1.05), (r * .58, r * 1.2), (r * .2, r * 1.6), (.0005, r * 1.8)][1:], 22, (x, y, z), c, sub=2, jit=0)
def fraise(A, p, s=1):
    with A.at(p, 0, s): A.lathe('uni', [(.0005, -.5), (.2, -.4), (.42, -.02), (.4, .22), (.2, .34), (.0005, .34)], 20, tint='#ff4f62', sub=2, jit=0); [A.ball('uni', .2, (math.sin(a) * .2, .35, math.cos(a) * .2), (1, .35, .55), 8, (0, a + PI / 2, 0), tint='#5cc76a', jit=0) for a in np.arange(5) / 5 * TAU]; [A.ball('uni', .035, (math.sin(a) * .4 * w, y, math.cos(a) * .4 * w), n=6, tint='#ffe9a0', jit=0) for k in range(12) for a, y, w in ((k * 2.4, -.25 + .05 * (k % 9), .8 + .045 * (k % 5)),)]
def cupcake(A, p, s=1, c=ROSEB, t=CIEL):
    with A.at(p, 0, s): raye(A, [(.62, 0), (.95, .95)], 48, 3, [lin(t), lin('#ffffff')], .05, 12); A.lathe('uni', [(.98, .9), (1.12, 1.1), (1.0, 1.4), (.98, 1.45), (.8, 1.75), (.76, 1.8), (.5, 2.1), (.42, 2.15), (.15, 2.5), (.0005, 2.6)], 30, tint=c, sub=2, jit=0); fraise(A, (0, 2.75, 0), .55); [A.tube('uni', [(math.sin(a) * r - .06, y, math.cos(a) * r), (math.sin(a) * r + .06, y + .05, math.cos(a) * r)], .035, 6, 1, BONB[k % 5], jit=0) for k in range(16) for a, y, r in ((k * 2.4, 1.2 + .055 * k, 1.1 - .043 * k),)]
def barbe(A, p, s=1, c=ROSEB, h=1.6):
    """arbre en barbe à papa"""
    with A.at(p, 0, s): raie(A, .16, h + .3, (0, -.3, 0), ('#fff6ee', '#ffd9b0'), 14, 3, 14); [A.ball('uni', r, (x, h + y, z), (1.05, .95, 1), 20, tint=c, jit=.02) for x, y, z, r in ((0, .7, 0, 1.0), (-.75, .45, .2, .66), (.78, .5, .1, .68), (.1, .5, .72, .62), (-.3, 1.4, -.05, .68), (.42, 1.3, .1, .6))]
def bonbon(A, p, s=1, c='#ff6f8f', ry=0, rz=0):
    with A.at(p, ry, s, 0, rz): A.ball('uni', .5, n=20, tint=c, jit=0); [A.lathe('uni', [(.06, 0), (.16, .12), (.42, .42), (.36, .46), (.0005, .2)], 12, (sx * .42, 0, 0), c, r=(0, 0, -sx * PI / 2), jit=0) for sx in (-1, 1)]; tore(A, .5, .045, (0, 0, 0), '#ffffff', 0, PI / 2, 24)
def donut(A, p, R=1, c=ROSEB, rx=0, ry=0, s=1):
    with A.at(p, ry, s, rx): tore(A, R, R * .42, (0, 0, 0), BISC, n=36, sy=.85); A.lathe('uni', [(R + math.cos(a) * R * .445, math.sin(a) * R * .39 + R * .02) for a in np.linspace(.12, PI - .12, 10)], 36, tint=c, jit=0); [A.tube('uni', [(math.sin(a) * q - .05 * R, R * .4, math.cos(a) * q), (math.sin(a) * q + .05 * R, R * .4, math.cos(a) * q + .04)], .035 * R, 6, 1, BONB[k % 5], jit=0) for k in range(18) for a, q in ((k * 2.4, R * (.86 + .1 * (k % 4))),)]
def rive(A, r, s=(1, 1, 1), h=.8, c='#ffc7e0', bord='#fffaf2'): A.lathe('uni', [(r * 1.14, -1.2), (r * 1.08, -.2), (r * .95, h * .5), (r * .82, h), (.0005, h)], 56, tint=c, sub=3, wob=.08, s=s, jit=0); [A.ball('uni', r * .11, (math.sin(a) * r * 1.02 * s[0], .0, math.cos(a) * r * 1.02 * s[2]), (1.2, .8, 1.2), 12, tint=bord, jit=0) for a in np.arange(26) / 26 * TAU]

M = {}
# ---------- Objets du jeu : dalle en gelée (teintée par le jeu) et son pied en sucre d'orge ----------
A = M['gelee'] = Atelier(71); d = S / 2 - .055; galet(A, [(-d, -d), (d, -d), (d, d), (-d, d)], .42, .17, '#ffffff', .78)
q = S / 2 - .3; A.tube('uni', [(-q + .45, .012, -q), (0, .012, -q), (q - .45, .012, -q)], [.03, .05, .03], 8, 4, '#ffffff', jit=0)  # reflet du bord
A = M['pied'] = Atelier(72); raie(A, .46, 5.2, (0, -5.75, 0), ('#ff8fb0', '#fffaf4'), 24, 5, 40); A.lathe('uni', [(.5, -.85), (.86, -.62), (.9, -.5), (.0005, -.5)], 24, tint='#fffaf4', sub=2, jit=0)

# ---------- Monsieur Guimauve : il se balance derrière la grille et lève son panneau ----------
A = M['guimauve'] = Atelier(73)
A.lathe('uni', [(.0005, -2.2), (2.3, -2.2), (2.55, -1.9), (2.6, -1), (2.5, .4), (2.42, 1.6), (2.46, 2.8), (2.4, 3.6), (2.05, 4.05), (1.3, 4.2), (.0005, 4.22)][1:], 56, tint='#fffaf4', sub=3, jit=0)
[A.lathe('uni', [(R - .06, y - .3), (R + .06, y - .16), (R + .075, y), (R + .06, y + .16), (R - .06, y + .3)], 56, tint=c, sub=2, jit=0) for R, y, c in ((2.57, -.75, ROSEB), (2.47, .35, CIEL))]
for s in (-1, 1):
    A.ball('uni', .34, (s * .72, 2.72, 2.26), (.86, 1.25, .5), 20, tint='#3a2350', jit=0); A.ball('uni', .12, (s * .72 - .1, 2.92, 2.43), (1, 1.1, .5), 10, tint='#ffffff', jit=0); A.ball('uni', .3, (s * 1.3, 2.1, 2.0), (1.1, .7, .45), 14, (0, s * .5, 0), tint='#ffa3c0', jit=0); boudin(A, [(s * .45, 3.32, 2.2), (s * .74, 3.42, 2.2), (s * 1.0, 3.3, 2.1)], .075, '#c97a4a', 3)
A.ball('uni', .5, (0, 1.92, 2.28), (1.0, .62, .3), 20, tint='#a8324f', jit=0); A.ball('uni', .3, (0, 1.75, 2.38), (1.05, .5, .3), 14, tint='#ff8fa8', jit=0)
A.lathe('uni', [(1.75, 0), (1.85, .12), (1.7, .3), (.0005, .3)], 40, (0, 4.1, 0), CHOCO, sub=2, jit=0); raye(A, [(1.25, .25), (1.32, 1.4), (1.2, 1.55), (.0005, 1.56)], 60, 5, [lin('#ff6f8f'), lin('#fff6ee')], 0); [A.parts['uni'].__setitem__(-1, (np.add(A.parts['uni'][-1][0], (0, 4.1, 0)), *A.parts['uni'][-1][1:]))]
fraise(A, (0, 6.1, 0), 1.1); chantilly(A, (0, 5.6, 0), .55)
tore(A, 2.5, .16, (0, 1.25, 0), '#ff6f8f', n=48); [A.ball('uni', .52, (s * .5, 1.2, 2.55), (1.15, .75, .5), 16, (0, 0, s * .35), tint='#ff6f8f', jit=0) for s in (-1, 1)]; A.ball('uni', .24, (0, 1.2, 2.75), n=14, tint=OR, jit=0)
A = M['bras'] = Atelier(74)  # bras levés et gants, solidaires du panneau
for s in (-1, 1): A.tube('uni', [(s * 2.3, 1.2, .3), (s * 3.0, .9, 1.3), (s * 2.95, .75, 2.6)], [.36, .34, .32], 16, 6, '#fffaf4', jit=0); A.ball('uni', .56, (s * 2.75, .75, 2.9), (1, 1, .9), 18, tint=CITRON, jit=0); [A.ball('uni', .22, (s * (2.45 - .06 * k), .5 + .27 * k, 3.28), (1.5, .8, .8), 12, tint=CITRON, jit=0) for k in range(3)]
A = M['panneau'] = Atelier(75)  # centré, face vers +z ; le jeu ajoute la couleur des deux côtés
W, H, R = 2.6, 1.5, .4; ct = [(x * (W - R) + math.cos(a) * R, y * (H - R) + math.sin(a) * R) for x, y, a0 in ((1, 1, 0), (-1, 1, PI / 2), (-1, -1, PI), (1, -1, 3 * PI / 2)) for a in np.linspace(a0, a0 + PI / 2, 6)]
A.prism('uni', ct, .22, tint='#fffaf4', jit=0); tubraye(A, [(x, y, 0) for x, y in ct + ct[:1]], .2, pas=.42); [bonbon(A, (x * W, y * H, .1), .7, c, 0, x * y * .7) for x, y, c in ((1, 1, BONB[1]), (-1, 1, BONB[2]), (-1, -1, BONB[3]), (1, -1, BONB[4]))]

# ---------- La fabrique ----------
def maison(A, w, d, h, mur, glace, porte_=None):
    A.box('uni', w, h, d, (0, h / 2, 0), b=.45, seg=3, tint=mur, jit=0); A.box('uni', w + .7, .75, d + .7, (0, h + .1, 0), b=.36, seg=3, tint=glace, jit=0); q = np.random.default_rng(int(w * 10)); n = int((w + .3) / .62)
    for k in range(n): x = (k - (n - 1) / 2) * .62; l = q.uniform(.35, 1.0); A.tube('uni', [(x, h, d / 2 + .16), (x, h - l, d / 2 + .16)], .24, 10, 1, glace, jit=0); A.ball('uni', .245, (x, h - l, d / 2 + .16), n=10, tint=glace, jit=0)
A = M['fabrique'] = Atelier(76); rive(A, 9.6, (1.35, 1, .82), .8)
with A.at((-5.2, .7, -1), .1): maison(A, 7, 5, 4.6, '#ffd7a8', ROSEB); porte(A, (0, 0, 2.56), 1.7, 1.9, '#5fb8ff'); [fenetre(A, (x, 1.7, 2.52), 0, 1.0, 1.0, cadre='#fffaf2') for x in (-2.3, 2.3)]; chantilly(A, (-1.9, 5.0, .4), .9); chantilly(A, (1.6, 5.0, .2), 1.1); fraise(A, (1.6, 7.1, .2), 1.0)
with A.at((3.6, .7, -2.2), -.06): maison(A, 8.4, 5.4, 6.8, '#c4ecff', '#fffaf2'); [fenetre(A, (x, y, 2.72), 0, 1.1, 1.0, cadre=c) for x, c in ((-2.6, ROSEB), (0, CITRON), (2.6, MENTHE)) for y in (1.3, 4.0)]
for x, h, c in ((1.4, 4.6, ('#ff5f6e', '#fff6ee')), (4.0, 6.0, ('#5fb8ff', '#fff6ee')), (6.4, 3.8, ('#8fe08f', '#fff6ee'))): raie(A, .72, h, (x, 7.6, -2.6), c, 28, 2.2, 30); tore(A, .74, .2, (x, 7.6 + h, -2.6), '#fffaf2', n=28)
for x, y, r, c, a in ((-5.2, 4.2, 1.0, CITRON, 0), (3.6, 6.35, .95, VIOLET, .2)): # roues dentées
    with A.at((x, y, 2.0 if x < 0 else .95)): A.lathe('uni', [(.0005, -.16), (r, -.16), (r, .16), (.0005, .16)], 30, tint=c, r=(PI / 2, 0, 0), jit=0); [A.box('uni', .34, .4, .34, (math.cos(t) * r, math.sin(t) * r, 0), (0, 0, t + PI / 2), b=.1, seg=2, tint=c, jit=0) for t in np.arange(10) / 10 * TAU + a]; A.ball('uni', r * .34, (0, 0, .12), n=14, tint='#fffaf2', jit=0)
A.tube('uni', [(-8.6, 4.0, .6), (-9.8, 4.1, 1.0), (-10.5, 3.6, 2.0), (-10.6, 2.9, 2.6)], .62, 20, 6, '#ffc234', jit=0); tore(A, .66, .16, (-10.6, 2.85, 2.65), '#f0a020', PI / 2 - .9, 0, 24); tore(A, .66, .16, (-9.0, 4.05, .7), '#f0a020', 0, PI / 2, 24)
A.tube('uni', [(-10.6, 3.0, 2.6), (-10.65, 2.0, 3.3), (-10.7, .4, 3.7), (-10.7, -.6, 3.8)], [.5, .46, .5, .8], 18, 6, CHOCO, jit=0)
canne(A, (-1.0, .7, 5.0), 2.6, 1.0, PI); canne(A, (.9, .7, 5.0), 2.6, 1.0, 0); sucette(A, (7.6, .7, 4.0), 2.2, .9, '#ffb13d'); sucette(A, (9.2, .7, 3.0), 3.0, 1.1, '#8f7bff', 1, -.2); sucette(A, (-7.8, .7, 4.6), 2.0, .85, '#5fc8a0', 1, .2); barbe(A, (10.4, .6, .2), 1.3, CIEL); barbe(A, (-10.6, .5, -2.4), 1.4, ROSEB); cupcake(A, (4.4, .7, 4.4), .95, MENTHE, ROSEB); [A.ball('uni', .42, (x, .9, z), n=16, tint=c, jit=0) for x, z, c in ((2.4, 5.4, BONB[0]), (3.0, 5.9, BONB[2]), (6.0, 5.4, BONB[1]), (-3.8, 5.6, BONB[4]), (-4.6, 5.3, BONB[2]))]

# ---------- Îles gourmandes ----------
A = M['gateau'] = Atelier(77); rive(A, 6.0, (1.1, 1, 1), .7, '#d6f5e6')
etage(A, 4.3, 2.3, .6, '#ffd7a8', ROSEB, n=22); etage(A, 3.1, 2.1, 3.1, '#ff9fb8', '#fffaf2', n=17); etage(A, 1.95, 1.9, 5.4, '#c9b2ff', CITRON, n=12)
[fraise(A, (math.sin(a) * 3.7, 3.5, math.cos(a) * 3.7), .85) for a in np.arange(10) / 10 * TAU]; [chantilly(A, (math.sin(a) * 2.52, 5.4, math.cos(a) * 2.52), .36) for a in np.arange(9) / 9 * TAU + .2]; chantilly(A, (0, 7.5, 0), .95); fraise(A, (0, 9.4, 0), 1.3)
for k, a in enumerate(np.arange(5) / 5 * TAU + .3): x, z = math.sin(a) * 1.45, math.cos(a) * 1.45; raie(A, .13, 1.2, (x, 7.45, z), (BONB[k], '#ffffff'), 12, 3, 12); A.ball('lumiere', .17, (x, 8.86, z), (.8, 1.5, .8), 10, tint='#ffd45a', jit=0)
barbe(A, (5.4, .5, 1.8), 1.0, CITRON); sucette(A, (-5.0, .5, 2.4), 1.8, .8, '#ff7fae', 1, .2); sucette(A, (4.0, .5, 4.4), 1.5, .7, '#5fb8ff', 1, -.1); canne(A, (-3.6, .5, 4.6), 1.9, .9, .3, ('#5fc86f', '#fff6ee'))
A = M['foret'] = Atelier(78); rive(A, 4.2, (1.2, 1, .95), .7, '#cfe6ff')
[barbe(A, p, s, c) for p, s, c in (((-2.2, .5, -.6), 1.35, ROSEB), ((.4, .5, -1.4), 1.65, VIOLET), ((2.7, .5, -.4), 1.25, CIEL), ((-3.6, .4, 1.4), .85, CITRON))]; sucette(A, (1.0, .6, 1.7), 1.5, .8, '#ff9a3d', 1, .1); sucette(A, (-.9, .6, 2.1), 1.1, .62, '#5fc8a0', 1, -.15); [bonbon(A, p, .9, c, r) for p, c, r in (((2.6, .95, 2.2), BONB[1], .5), ((-2.4, .95, 2.6), BONB[0], -.4))]
A = M['glaces'] = Atelier(79); rive(A, 4.4, (1.2, 1, .95), .7, '#ffe9b8') # cornets géants plantés dans l'île
for x, z, s, c1, c2, rz in ((-1.9, 0, 1.25, ROSEB, MENTHE, .1), (1.7, -.6, 1.5, '#b9764a', '#fffaf2', -.08)):
    with A.at((x, .4, z), 0, s, 0, rz): A.lathe('uni', [(.35, 0), (1.25, 2.5), (1.32, 2.7), (.0005, 2.7)], 24, tint=BISC, jit=0); [A.tube('uni', [(math.sin(a + q * u) * (.36 + .9 * u), 2.5 * u, math.cos(a + q * u) * (.36 + .9 * u)) for u in np.linspace(0, 1, 6)], .05, 6, 2, BISC2, jit=0) for q in (-.9, .9) for a in np.arange(9) / 9 * TAU]; A.ball('uni', 1.32, (0, 3.3, 0), n=28, tint=c1, jit=0); tore(A, 1.15, .28, (0, 2.8, 0), c1, n=28); A.ball('uni', 1.05, (0, 4.8, 0), n=26, tint=c2, jit=0); fraise(A, (0, 6.1, 0), .9)
cupcake(A, (.2, .5, 2.4), .85, CITRON, VIOLET); [A.ball('uni', .36, (x, .85, z), n=14, tint=c, jit=0) for x, z, c in ((3.4, 1.8, BONB[0]), (-3.3, 2.0, BONB[1]), (2.5, 2.6, BONB[3]))]
A = M['cupcakes'] = Atelier(80); rive(A, 3.0, (1.25, 1, 1), .6, '#ffc7e0'); cupcake(A, (-1.3, .4, 0), 1.25, MENTHE, ROSEB); cupcake(A, (1.5, .4, -.3), 1.05, ROSEB, CIEL); canne(A, (.2, .4, 1.6), 1.4, .8, .2)

# ---------- Petit train de bonbons ; il roule vers +x ----------
def chassis(A, L, c): A.box('uni', L, .3, 1.3, (0, .62, 0), b=.13, seg=3, tint=c, jit=0); [(donut(A, (x, .42, z * .72), .3, ROSEB if z > 0 else CIEL, PI / 2 * z)) for x in (-L * .3, L * .3) for z in (-1, 1)]
A = M['loco'] = Atelier(81); chassis(A, 3.2, CHOCO); A.lathe('uni', [(.0005, -1.1), (.62, -1.1), (.68, -.95), (.68, .95), (.58, 1.12), (.0005, 1.15)], 28, (.45, 1.42, 0), '#ff6f8f', r=(0, 0, -PI / 2), jit=0); [tore(A, .69, .07, (x, 1.42, 0), '#fff6ee', 0, PI / 2, 28) for x in (-.2, .5, 1.1)]
A.box('uni', 1.15, 1.75, 1.35, (-1.05, 1.55, 0), b=.2, seg=3, tint=CITRON, jit=0); A.box('uni', 1.5, .3, 1.7, (-1.05, 2.5, 0), b=.14, seg=3, tint='#fffaf2', jit=0); [fenetre(A, (-1.05, 1.5, z * .68), 0 if z > 0 else PI, .55, .4, cadre='#fffaf2', appui=False) for z in (-1, 1)]; raie(A, .24, .75, (1.05, 1.95, 0), n=18, tours=2, k=12); A.lathe('uni', [(.24, 0), (.42, .3), (.36, .36), (.0005, .3)], 18, (1.05, 2.6, 0), '#fffaf2', jit=0); A.ball('uni', .28, (.35, 2.1, 0), (1, .8, 1), 14, tint=OR, jit=0); A.ball('uni', .2, (1.65, 1.5, 0), n=12, tint=OR, jit=0)
for i, (c, k) in enumerate(((MENTHE, 0), (VIOLET, 1), (CIEL, 2))):
    A = M[f'wagon{i}'] = Atelier(82 + i); chassis(A, 2.3, CHOCO); [A.box('uni', *b, p, b=.11, seg=3, tint=c, jit=0) for b, p in (((2.3, .9, .22), (0, 1.15, .6)), ((2.3, .9, .22), (0, 1.15, -.6)), ((.22, .9, 1.3), (1.05, 1.15, 0)), ((.22, .9, 1.3), (-1.05, 1.15, 0)))]
    if k == 0: [A.ball('uni', .33, (x, 1.55 + .12 * ((j * 7) % 3), z), n=14, tint=BONB[j % 5], jit=0) for j, (x, z) in enumerate((x, z) for x in (-.72, -.24, .24, .72) for z in (-.3, .3))]
    if k == 1: chantilly(A, (0, 1.3, 0), .85); fraise(A, (0, 2.95, 0), .8)
    if k == 2: [bonbon(A, (x, 1.7, z), .75, BONB[j], .4 * j, .2) for j, (x, z) in enumerate(((-.6, .1), (.55, -.15), (0, .3)))]
A = M['voie'] = Atelier(86); X, Z = 25, 9  # ovale de biscuit sur piliers ; mêmes valeurs que public/js/arenes/couleur.js
pt = lambda a, k=0: (math.cos(a) * (X + k), 0, math.sin(a) * (Z + k))
for k in (-.95, .95): A.tube('uni', [pt(a, k) for a in np.linspace(0, TAU, 73)], .13, 8, 2, CHOCO, cap=False, jit=0)
N = 92
for i in range(N): a = i / N * TAU; x, _, z = pt(a); A.box('uni', .85, .22, 2.8, (x, -.24, z), (0, -math.atan2(math.cos(a) * Z, -math.sin(a) * X), 0), b=.09, seg=2, tint=(BISC, BISC2)[i % 2], jit=.02)
for i in range(18): x, _, z = pt(i / 18 * TAU); raie(A, .3, 4.0, (x, -4.2, z), (('#ff8fb0', '#fffaf4'), ('#8fd0ff', '#fffaf4'))[i % 2], 16, 4, 20)

# ---------- Gradin des éliminés : une gaufre entre des sucres d'orge ; dessus à y = 0 ----------
A = M['gradin'] = Atelier(87); A.box('uni', 4.4, .5, 9.4, (0, -.3, 0), b=.22, seg=3, tint=BISC2, jit=0); [A.box('uni', 1.2, .2, 1.2, (x * 1.38, -.09, (z - 3) * 1.33), b=.09, seg=2, tint=BISC, jit=0) for x in (-1, 0, 1) for z in range(7)]
[raie(A, .2, 6.6, (x, -4.6, z), n=16, tours=6, k=34, dome=True) for x in (-2.0, 2.0) for z in (-4.4, 4.4)]; guirlande(A, (2.0, 1.95, -4.4), (2.0, 1.95, 4.4), .5, 11, .5); guirlande(A, (-2.0, 1.95, -4.4), (2.0, 1.95, -4.4), .35, 6, .5); A.lathe('uni', [(2.4, -4.4), (1.9, -3.4), (1.5, -.5)], 24, tint='#fffaf2', sub=2, wob=.08, jit=0)

# ---------- Ce qui flotte sur le chocolat ----------
A = M['donut'] = Atelier(88); donut(A, (0, .1, 0), 1.3, ROSEB)
A = M['donut_bleu'] = Atelier(89); donut(A, (0, .1, 0), 1.2, CIEL, .12)
A = M['cubes'] = Atelier(90); [A.box('uni', 1.3, 1.1, 1.3, p, r, b=.42, seg=3, tint=c, jit=0) for p, r, c in (((-.7, .15, 0), (.1, .3, .1), '#fffaf4'), ((.85, .1, .25), (-.1, -.4, -.12), '#ffc2dc'), ((.1, .85, -.05), (.05, .9, .1), '#fffaf4'))]
A = M['biscuit'] = Atelier(91); A.lathe('uni', [(.0005, -.2), (1.7, -.2), (1.85, 0), (1.7, .22), (.0005, .3)][1:], 36, tint=BISC, sub=2, wob=.05, jit=0); [A.ball('uni', .2 + .05 * (k % 3), (math.sin(k * 2.4) * .42 * k ** .55, .28, math.cos(k * 2.4) * .42 * k ** .55), (1, .6, 1), 10, tint=CHOCO, jit=0) for k in range(12)]; bonbon(A, (.5, .75, -.3), .9, BONB[1], .5); A.ball('uni', .4, (-.7, .62, .3), n=16, tint=BONB[2], jit=0)

exec(SRC[SRC.index('\nMAT = materials(); objs = []'):].replace("'pluie')", "'couleur')").replace("tint", "tint"))
log('triangles', {n: sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in objs if o.name.rsplit('_', 1)[0] == n) for n in M})
