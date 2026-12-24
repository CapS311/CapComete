# Arène du mini-jeu Gaz à tous les étages : le toit de la tour Eiffel, un Paris de poche, des burgers et Poséidon. Style pâte à modeler.
# blender -b --factory-startup --python prout.py -- cuire
import os
SRC = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pluie.py'), encoding='utf8').read()
exec(SRC.split('\nM = {}\n')[0])
SOL, DEMI = -40, 7.4  # mêmes valeurs que PROUT.SOL et PROUT.DEMI dans shared/prout.js
FER, FER2, FER3 = '#b9774a', '#9c5f3b', '#d99a62'
tore = lambda A, R, r, p, c, rx=0, rz=0, n=32, sy=1: A.lathe('uni', [(R + math.cos(a) * r, math.sin(a) * r * sy) for a in np.linspace(-PI, PI, 9)], n, p, c, r=(rx, 0, rz), jit=0)
def cube(A, w, h, d, p=(0, 0, 0), c='#ffffff', b=.12, mat='uni', ry=0, rx=0, rz=0):
    """bloc aux bords ronds très léger, pour les immeubles répétés des centaines de fois"""
    s, n, f = A.tpl[1]; half = np.array([w, h, d]) / 2; b = min(b, half.min() * .9)
    with A.at(p, ry, 1, rx, rz): A.add(mat, s * (half - b) + n * b, f, c, jit=0)
def tige(A, a, b, r, c, n=6): A.tube('uni', [a, b], r, n, 1, c, jit=0)

M = {}
# ---------- La tour ----------
u_ = lambda y: (y - SOL) / -SOL
hw = lambda y: 3.4 + 9.6 * (1 - u_(y)) ** 2.1
lw = lambda y: 4.5 * (1 - u_(y)) + 1.9 * u_(y)
A = M['tour'] = Atelier(201)
for sx in (-1, 1):
    for sz in (-1, 1):
        pt = lambda a, b, y: (sx * (hw(y) - a * lw(y)), y, sz * (hw(y) - b * lw(y)))
        N = list(np.linspace(SOL + 1.4, -29.6, 5)) + list(np.linspace(-28, -19.6, 4))
        for a in (0, 1):
            for b in (0, 1): A.tube('uni', [pt(a, b, y) for y in N], np.linspace(.42, .3, len(N)), 10, 2, FER, jit=0)
        for i in range(len(N) - 1):
            if i == 4: continue
            for (a, b), (c, d) in (((0, 0), (1, 0)), ((0, 0), (0, 1)), ((1, 1), (1, 0)), ((1, 1), (0, 1))):
                tige(A, pt(a, b, N[i]), pt(c, d, N[i + 1]), .17, FER3); tige(A, pt(c, d, N[i]), pt(a, b, N[i + 1]), .17, FER3); tige(A, pt(a, b, N[i + 1]), pt(c, d, N[i + 1]), .2, FER2)
        A.box('uni', 6.2, 2.2, 6.2, (sx * (hw(SOL) - 2.2), SOL + .8, sz * (hw(SOL) - 2.2)), b=.5, seg=3, tint='#eadfcf', jit=0)
for q in range(4): # une arche et un étage par côté
    with A.at((0, 0, 0), q * PI / 2):
        z0 = hw(-33) - .3; R = hw(-36) - 3.6
        for dr, r in ((0, .34), (.95, .24)): A.tube('uni', [(math.cos(a) * (R + dr), -38 + math.sin(a) * (7.3 + dr), z0 + .9 * (1 - math.sin(a)) * 2.2) for a in np.linspace(0, PI, 15)], r, 10, 2, FER, jit=0)
        for a in np.linspace(.12, PI - .12, 17): tige(A, (math.cos(a) * R, -38 + math.sin(a) * 7.3, z0 + 1.98 * (1 - math.sin(a))), (math.cos(a) * (R + .95), -38 + math.sin(a) * 8.25, z0 + 1.98 * (1 - math.sin(a))), .11, FER3)
        for y, e, h in ((-28.8, 1.0, 1.5), (-18.6, .8, 1.3)):
            w = hw(y) + e; A.box('uni', 2 * w, .4, .7, (0, y + h / 2, w - .3), b=.16, seg=2, tint=FER2, jit=0); A.box('uni', 2 * w, .35, .6, (0, y - h / 2, w - .3), b=.15, seg=2, tint=FER2, jit=0); A.box('uni', 2 * w - .5, h, .3, (0, y, w - .5), b=.1, seg=2, tint=FER, jit=0)
            for k in range(int(w * 1.6)): x = (k + .5) / int(w * 1.6) * 2 * w - w; A.ball('lumiere', .2, (x, y, w - .3), (1, 1.5, .5), 8, tint='#ffd45a', jit=0)
        N = list(np.linspace(-17.6, -4.4, 8))
        for i in range(7):
            a, b = N[i], N[i + 1]; tige(A, (-hw(a), a, hw(a)), (hw(b), b, hw(b)), .16, FER3); tige(A, (hw(a), a, hw(a)), (-hw(b), b, hw(b)), .16, FER3); tige(A, (-hw(b), b, hw(b)), (hw(b), b, hw(b)), .19, FER2)
        A.tube('uni', [(hw(y), y, hw(y)) for y in N], .33, 10, 2, FER, jit=0)
        for x in np.linspace(-1, 1, 6): A.tube('uni', [(x * 3.4, -4.9, 3.4), (x * 4.6, -2.6, 4.2), (x * 6.9, -1.0, 6.8)], [.2, .24, .3], 10, 4, FER, jit=0)
A.box('uni', 11, .5, 11, (0, -28.9, 0), b=.2, seg=2, tint=FER2, jit=0)
for y, e in ((-28.8, .6), (-18.6, .5)): A.box('uni', 2 * hw(y) + e, .7, 2 * hw(y) + e, (0, y, 0), b=.2, seg=2, tint=FER2, jit=0)
A.box('uni', 7.6, .9, 7.6, (0, -4.6, 0), b=.3, seg=3, tint=FER2, jit=0)

# ---------- Le toit : plancher, garde-corps, loupiotes ----------
A = M['toit'] = Atelier(202); D = DEMI
A.box('uni', 2 * D + .7, 1.0, 2 * D + .7, (0, -.62, 0), b=.34, seg=3, tint=FER, jit=0); A.box('uni', 2 * D + .2, .5, 2 * D + .2, (0, -1.25, 0), b=.2, seg=2, tint=FER2, jit=0)
for i in range(9): A.box('uni', 1.56, .3, 2 * D - .7, ((i - 4) * 1.57, -.15, 0), b=.07, seg=2, tint=('#f0c08c', '#e6b07a')[i % 2], jit=.01)
for q in range(4):
    with A.at((0, 0, 0), q * PI / 2):
        A.box('uni', 2 * D + .5, .26, .5, (0, .0, D), b=.11, seg=2, tint=FER2, jit=0); h = .95
        A.tube('uni', [(-D, h, D), (0, h, D), (D, h, D)], .13, 12, 8, FER3, jit=0)
        for k in range(10):
            x = -D + (k + .5) * 2 * D / 10; e = D / 10; tige(A, (x - e, .1, D), (x + e, h, D), .06, FER); tige(A, (x + e, .1, D), (x - e, h, D), .06, FER)
            if k: tige(A, (x - e, 0, D), (x - e, h, D), .085, FER2, 8)
        A.box('uni', .62, 1.5, .62, (D, .55, D), b=.2, seg=3, tint=FER2, jit=0); A.ball('lumiere', .34, (D, 1.6, D), n=16, tint='#ffe08a', jit=0); tore(A, .26, .07, (D, 1.32, D), FER3, n=16)
A = M['mat'] = Atelier(203)  # antenne et drapeau
A.box('uni', 1.5, .9, 1.1, (0, .45, 0), b=.25, seg=3, tint=FER, jit=0); A.box('uni', 1.1, .5, .8, (0, 1.05, 0), b=.2, seg=3, tint=FER3, jit=0)
A.tube('uni', [(0, 1.2, 0), (0, 6, 0), (0, 12.5, 0)], [.26, .17, .09], 12, 4, FER2, jit=0)
for y, r in ((3.2, .5), (5.2, .42), (7.0, .34)): tore(A, r, .07, (0, y, 0), FER3, n=20); [tige(A, (0, y, 0), (math.cos(a) * r, y, math.sin(a) * r), .05, FER3) for a in np.arange(3) / 3 * TAU]
A.ball('lumiere', .28, (0, 12.6, 0), n=14, tint='#ff6b5e', jit=0)
for i, c in enumerate(('#3f66e0', '#fff8ee', '#f0504a')): A.grid('uni', lambda u, v: (.14 + (i + u) * .95, 9.2 + v * 1.9, .22 * math.sin((i + u) * 2.1)), 6, 4, tint=c, jit=0); A.grid('uni', lambda u, v: (.14 + (i + u) * .95, 9.2 + v * 1.9, .22 * math.sin((i + u) * 2.1) - .03), 6, 4, tint=c, flip=True, jit=0)

# ---------- Le repas ----------
def croque(A, trous, n=40, detail=True):
    """burger ; trous : cercles mordus [angle, distance, rayon]. Chaque couche s'arrête au bord des morsures."""
    def coupe(x, z):
        r = math.hypot(x, z)
        if r < 1e-4: return x, z
        ux, uz = x / r, z / r
        for a, d, R in trous:
            cx, cz = math.sin(a) * d, math.cos(a) * d; b = ux * cx + uz * cz; k = b * b - d * d + R * R
            if k > 0 and b > 0: r = min(r, max(.02, b - math.sqrt(k)))
        return ux * r, uz * r
    def couche(prof, c, onde=0, plis=9, y=0):
        P = np.array(prof, float); m = len(P); V = []
        for r, h in P:
            for i in range(n): a = i / n * TAU; x, z = coupe(math.sin(a) * r, math.cos(a) * r); V.append((x, h + y + onde * math.sin(a * plis) * (r / P[:, 0].max()) ** 3, z))
        A.add('uni', V, [[j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i] for j in range(m - 1) for i in range(n)], c, jit=0)
    couche([(.001, 0), (.3, 0), (.45, .02), (.5, .07), (.5, .12), (.47, .15), (.3, .155), (.001, .155)], '#e8a04c'); couche([(.001, .15), (.4, .15), (.52, .17), (.545, .23), (.52, .29), (.4, .305), (.001, .305)], '#8a4a2c')
    couche([(.001, .3), (.4, .3), (.55, .27), (.57, .28), (.42, .33), (.001, .335)], '#ffc72e', .03, 4); couche([(.001, .33), (.4, .33), (.47, .35), (.47, .39), (.4, .405), (.001, .405)], '#f0503c'); couche([(.001, .4), (.4, .39), (.56, .39), (.6, .41), (.42, .43), (.001, .44)], '#74cf4a', .035, 9)
    couche([(.001, .43), (.42, .43), (.51, .46), (.525, .54), (.47, .67), (.34, .77), (.17, .82), (.001, .83)], '#f0aa52')
    if detail:
        for k in range(22):
            t = math.acos(1 - .62 * (k + .5) / 22); a = k * 2.4; x, z = math.sin(t) * math.cos(a) * .5, math.sin(t) * math.sin(a) * .5
            if math.hypot(*np.subtract(coupe(x, z), (x, z))) < .001: A.ball('uni', .03, (x, .44 + math.cos(t) * .385, z), (1, .7, 1.6), 6, (0, a, 0), tint='#fff0cc', jit=0)
B3 = [(PI, .66, .36), (PI - 1.05, .6, .34), (PI + 1.05, .6, .34)]
for k in range(4): A = M[f'burger{k}'] = Atelier(205 + k); croque(A, B3[:k])
A = M['pile'] = Atelier(210)  # montagne de burgers sur un plateau
A.lathe('uni', [(.0005, 0), (1.0, 0), (1.22, .1), (1.18, .14), (.95, .07), (.0005, .07)], 32, tint='#fff4e2', jit=0)
for i, (x, y, z) in enumerate(((-.5, .07, -.28), (.5, .07, -.28), (0, .07, .55), (0, .8, -.05), (.05, 1.52, 0))):
    with A.at((x, y, z), i * 1.3, .92, .05 * (i % 2), .04 * (i % 3)): croque(A, [], 20, i > 2)
A = M['table'] = Atelier(211)  # petite table basse à nappe vichy
A.lathe('uni', [(.0005, 0), (.38, 0), (.4, .08), (.13, .16), (.11, .5), (.0005, .5)], 18, tint=BOISM, jit=0)
n = 40; V = []; C = []
for r, y in ((.0005, .56), (.3, .56), (.6, .56), (.86, .55), (.93, .5), (.97, .36), (1.0, .26)):
    for i in range(n): a = i / n * TAU; w = 1 + (.05 * math.sin(a * 10) if y < .5 else 0); V.append((math.sin(a) * r * w, y, math.cos(a) * r * w)); C.append(lin(('#ff6b5e', '#fff6ea')[(i // 2 + int(r > .45) + int(y < .5)) % 2] if r > .2 else '#fff6ea'))
A.add('uni', V, [[j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n] for j in range(6) for i in range(n)], np.array(C), jit=0)
A = M['tabouret'] = Atelier(212); A.lathe('uni', [(.0005, 0), (.4, 0), (.42, .07), (.2, .14), (.15, .34), (.0005, .34)], 20, tint=FER2, jit=0); A.lathe('uni', [(.0005, .3), (.4, .3), (.46, .37), (.43, .46), (.0005, .5)], 24, tint='#ff7a5e', sub=2, jit=0)

# ---------- Paris ----------
CR, CR2, ZN, ZN2, VIT = '#fff0d6', '#f7ddb8', '#7f95cf', '#6a7fbc', '#5a6fb0'
def immeuble(A, w, d, h, mur=CR, k=1.0, vitre=True):
    """immeuble haussmannien : rez-de-chaussée, étages, balcons, toit de zinc, cheminées"""
    cube(A, w, h, d, (0, h / 2, 0), mur, .22); cube(A, w + .2, 1.3, d + .2, (0, .65, 0), CR2, .15); cube(A, w + .5, .28, d + .5, (0, h, 0), '#fffaf0', .12)
    if vitre: cube(A, w + .36, .16, d + .36, (0, h * .5, 0), FER2, .07)
    t = .74; V = []; F = []
    for j, (q, y) in enumerate(((1.02, 0), (.93, .75), (t, 1.55), (.001, 1.9))): V += [(sx * w / 2 * q, h + .1 + y, sz * d / 2 * q) for sx, sz in ((1, 1), (1, -1), (-1, -1), (-1, 1))]
    A.add('uni', V, [[j * 4 + i, j * 4 + (i + 1) % 4, j * 4 + 4 + (i + 1) % 4, j * 4 + 4 + i] for j in range(3) for i in range(4)], ZN, jit=0)
    for q in range(4):
        L, P = (w, d) if q % 2 == 0 else (d, w); m = max(2, round(L / 1.7)); E = max(2, round((h - 1.6) / 1.45))
        with A.at((0, 0, 0), q * PI / 2):
            for i in range(m):
                x = (i + .5) / m * (L - .5) - (L - .5) / 2
                for e in range(E):
                    y = 1.7 + e * (h - 1.9) / E; a, b = .34, .92; A.add('uni', [(x - a, y, P / 2 + .03), (x + a, y, P / 2 + .03), (x + a, y + b, P / 2 + .03), (x - a, y + b, P / 2 + .03)], [[0, 1, 2, 3]], VIT if (i * 7 + e * 3 + q) % 5 else '#ffd877', jit=0)
                a = .42; A.add('uni', [(x - a, .1, P / 2 + .13), (x + a, .1, P / 2 + .13), (x + a, 1.0, P / 2 + .13), (x - a, 1.0, P / 2 + .13)], [[0, 1, 2, 3]], ('#c9564c', '#4d8fd6', '#3f9f78')[(i + q) % 3], jit=0)
                if vitre: cube(A, .72, .85, .6, (x, h + .62, P / 2 - .22), '#fff6e6', .12); A.add('uni', [(x - .2, h + .36, P / 2 + .1), (x + .2, h + .36, P / 2 + .1), (x + .2, h + .9, P / 2 + .1), (x - .2, h + .9, P / 2 + .1)], [[0, 1, 2, 3]], VIT, jit=0)
    for s in (-1, 1): cube(A, .5, 1.3, 1.5, (s * w * .3, h + 2.0, 0), '#ef9a6a', .1); [cube(A, .26, .4, .26, (s * w * .3, h + 2.8, z), '#d8704c', .08) for z in (-.45, 0, .45)]
for i, (w, d, h, c) in enumerate(((7.2, 6.4, 6.2, CR), (6.2, 6.4, 7.4, '#ffe6c4'), (8.2, 6.0, 5.4, '#fff5e4'))): A = M[f'imm{i}'] = Atelier(215 + i); immeuble(A, w, d, h, c)
A = M['imm3'] = Atelier(218); immeuble(A, 5.6, 5.6, 6.0, '#ffeccf')  # immeuble d'angle à rotonde
A.lathe('uni', [(1.7, 0), (1.7, 6.3), (1.95, 6.4), (1.95, 6.65), (1.7, 6.7), (1.75, 7.2), (1.3, 8.4), (.3, 9.1), (.0005, 9.2)], 14, (2.4, 0, 2.4), CR, jit=0); A.lathe('uni', [(1.8, 6.7), (1.82, 7.2), (1.36, 8.45), (.32, 9.2), (.0005, 9.9)], 14, (2.4, 0, 2.4), ZN2, jit=0)
for i, (w, d, h, c) in enumerate(((7.4, 6.4, 5.6, CR), (6.6, 6.2, 7.0, '#ffe3c0'))): # version de loin
    A = M[f'loin{i}'] = Atelier(220 + i); cube(A, w, h, d, (0, h / 2, 0), c, .22); cube(A, w + .4, .3, d + .4, (0, h, 0), '#fffaf0', .12); V = [(sx * w / 2 * q, h + .1 + y, sz * d / 2 * q) for q, y in ((1, 0), (.74, 1.5), (.001, 1.8)) for sx, sz in ((1, 1), (1, -1), (-1, -1), (-1, 1))]; A.add('uni', V, [[j * 4 + k, j * 4 + (k + 1) % 4, j * 4 + 4 + (k + 1) % 4, j * 4 + 4 + k] for j in range(2) for k in range(4)], ZN, jit=0)
    cube(A, .6, 1.4, 1.6, (w * .28, h + 1.8, 0), '#ef9a6a', .1)
    for q in range(4):
        L, P = (w, d) if q % 2 == 0 else (d, w)
        with A.at((0, 0, 0), q * PI / 2): [A.add('uni', [(x - .32, y, P / 2 + .03), (x + .32, y, P / 2 + .03), (x + .32, y + .95, P / 2 + .03), (x - .32, y + .95, P / 2 + .03)], [[0, 1, 2, 3]], VIT, jit=0) for x in (-L * .32, 0, L * .32) for y in np.arange(1.2, h - 1, 1.7)]
A = M['ruine'] = Atelier(224)
for i in range(9): a = i * 2.4; r = .6 + i * .3; cube(A, A.r.uniform(.9, 2.0), A.r.uniform(.6, 1.4), A.r.uniform(.8, 1.7), (math.cos(a) * r, .35, math.sin(a) * r), (CR, CR2, ZN, '#ef9a6a')[i % 4], .16, 'uni', a, A.r.uniform(-.5, .5), A.r.uniform(-.5, .5))
cube(A, 3.4, 2.7, .7, (-1.2, 1.2, -1.7), CR, .2, 'uni', .2, 0, .12); cube(A, .7, 1.9, 2.6, (2.3, .8, -.3), CR2, .2, 'uni', .1, .1, -.1); A.ball('uni', 2.6, (0, -.1, 0), (1.25, .22, 1.15), 14, tint='#8d7f86', jit=0)
A = M['arbre'] = Atelier(225); A.tube('uni', [(0, -.2, 0), (0, 1.4, 0)], [.24, .17], 7, 1, '#9a6a45', jit=0); A.ball('uni', 1.25, (0, 2.3, 0), (1, 1.08, 1), 12, tint='#58bf57', jit=0); A.ball('uni', .75, (.6, 1.9, .4), n=9, tint='#79d560', jit=0)
A = M['arc'] = Atelier(226)  # l'Arc de Triomphe
for s in (-1, 1): A.box('uni', 3.6, 8.2, 5.4, (s * 4.2, 4.1, 0), b=.3, seg=2, tint=CR, jit=0); A.box('uni', 4.0, 1.0, 5.8, (s * 4.2, .5, 0), b=.2, seg=2, tint=CR2, jit=0); [A.box('uni', 1.8, 3.0, .5, (s * 4.2, 3.2, z * 2.75), b=.2, seg=2, tint='#f3d9b2', jit=0) for z in (-1, 1)]
A.box('uni', 12.4, 1.1, 5.9, (0, 8.6, 0), b=.3, seg=2, tint='#fffaf0', jit=0); A.box('uni', 11.8, 3.2, 5.4, (0, 10.6, 0), b=.3, seg=2, tint=CR, jit=0); A.box('uni', 12.3, .6, 5.9, (0, 12.3, 0), b=.2, seg=2, tint='#fffaf0', jit=0); [A.ball('uni', .5, (x, 10.6, z * 2.7), (1, 1, .4), 12, tint=CR2, jit=0) for x in np.linspace(-4.8, 4.8, 7) for z in (-1, 1)]
for z in (-1, 1): A.tube('uni', [(math.cos(a) * 2.5, 5.6 + math.sin(a) * 2.5, z * 2.6) for a in np.linspace(0, PI, 9)], .3, 10, 2, '#fffaf0', jit=0)
A = M['sacre'] = Atelier(227)  # le Sacré-Coeur sur sa butte
BL = '#fffdf6'; A.ball('uni', 17, (0, -5, 0), (1, .82, 1), 36, tint='#79cf5f', jit=0); A.box('uni', 11, 5.4, 8, (0, 11, 0), b=.4, seg=2, tint=BL, jit=0)
def dome(p, r, h):
    x, y, z = p; A.lathe('uni', [(r, 0), (r, h), (r * 1.12, h + .1), (r * 1.12, h + .4), (r * 1.02, h + .6), (r * .98, h + 1.2 * r), (r * .72, h + 2.0 * r), (r * .3, h + 2.6 * r), (.0005, h + 2.8 * r)], 24, p, BL, sub=2, jit=0); A.lathe('uni', [(r * .22, 0), (r * .22, r * .5), (.0005, r * 1.1)], 12, (x, y + h + 2.65 * r, z), CR2, jit=0)
    for a in np.arange(8) / 8 * TAU: A.ball('uni', r * .17, (x + math.sin(a) * r, y + h * .6, z + math.cos(a) * r), (1, 2.2, .5), 8, (0, a, 0), tint=VIT, jit=0)
dome((0, 13, 0), 2.6, 2.6); [dome((sx * 4, 13, sz * 2.6), 1.15, 1.2) for sx in (-1, 1) for sz in (-1, 1)]
for x in (-2.2, 0, 2.2): A.ball('uni', .85, (x, 10.2, 4.0), (1, 1.9, .3), 14, tint=VIT, jit=0)
for i in range(6): A.box('uni', 6.4 - i * .2, .5, 1.2, (0, 7.9 - i * .72, 4.8 + i * 1.0), b=.12, seg=1, tint=CR, jit=0)
A = M['invalides'] = Atelier(228); cube(A, 15, 5, 7, (0, 2.5, 0), CR, .25); cube(A, 15.5, .5, 7.5, (0, 5.1, 0), '#fffaf0', .15); A.box('uni', 6.4, 7, 6.8, (0, 3.5, .6), b=.3, seg=2, tint=CR2, jit=0)
[A.lathe('uni', [(.3, 0), (.26, 4.6), (.4, 5), (.0005, 5)], 10, (x, .6, 4.3), '#fffaf0', jit=0) for x in (-2.4, -.8, .8, 2.4)]; A.lathe('uni', [(2.8, 6.8), (2.8, 9.6), (3.1, 9.8), (3.0, 10.3)], 24, tint=CR, jit=0); A.lathe('uni', [(2.85, 10.2), (2.8, 11.6), (2.1, 13.4), (.8, 14.4), (.0005, 14.6)], 28, tint='#ffc93a', sub=3, jit=0); A.lathe('uni', [(.6, 14.3), (.6, 15.4), (.2, 16.2), (.0005, 18)], 12, tint='#ffc93a', jit=0)
A = M['notredame'] = Atelier(229); A.box('uni', 8, 6.4, 15, (0, 3.2, -3), b=.3, seg=2, tint=CR, jit=0); A.add('uni', [(-4.2, 6.3, 4), (4.2, 6.3, 4), (0, 9.4, 4), (-4.2, 6.3, -10.6), (4.2, 6.3, -10.6), (0, 9.4, -10.6)], [[0, 1, 2], [4, 3, 5], [1, 4, 5, 2], [3, 0, 2, 5]], ZN, jit=0); A.lathe('uni', [(.5, 8.6), (.3, 11), (.0005, 16)], 8, (0, 0, -3.5), ZN2, jit=0)
for s in (-1, 1): A.box('uni', 3.4, 11.5, 3.6, (s * 2.8, 5.75, 5), b=.25, seg=2, tint=CR, jit=0); A.box('uni', 3.8, .5, 4, (s * 2.8, 11.5, 5), b=.15, seg=2, tint='#fffaf0', jit=0); [A.ball('uni', .42, (s * 2.8 + d, 9.4, 6.82), (1, 2.6, .2), 10, tint=VIT, jit=0) for d in (-.7, .7)]; A.ball('uni', .7, (s * 2.8, 1.4, 6.85), (1, 1.7, .3), 12, tint=FER2, jit=0)
A.ball('uni', 1.15, (0, 6.0, 6.7), (1, 1, .25), 20, tint='#7f9bff', jit=0); tore(A, 1.2, .16, (0, 6.0, 6.75), '#fffaf0', PI / 2, n=28); A.box('uni', 2.4, 7.4, 3, (0, 3.7, 5.1), b=.2, seg=2, tint=CR, jit=0)
A = M['pyramide'] = Atelier(230); A.lathe('uni', [(5.4, 0), (.0005, 5.6)], 4, tint='#8fd8f5', r=(0, PI / 4, 0), jit=0); [tige(A, (sx * 3.8, 0, sz * 3.8), (0, 5.6, 0), .16, '#fffaf0') for sx in (-1, 1) for sz in (-1, 1)]; [A.lathe('uni', [(1.6, 0), (.0005, 1.7)], 4, (x, 0, z), '#8fd8f5', r=(0, PI / 4, 0), jit=0) for x, z in ((-6, 3), (6, 3))]
A = M['roue'] = Atelier(231)
for z in (-.9, .9): tore(A, 8.2, .24, (0, 10, z), '#fff8ee', PI / 2, n=48); [tige(A, (0, 10, z), (math.cos(a) * 8.2, 10 + math.sin(a) * 8.2, z), .1, '#fff8ee') for a in np.arange(12) / 12 * TAU]; [A.tube('uni', [(s * 4.4, 0, z * 2), (0, 10, z * 1.3)], .32, 10, 2, '#ff7a6b', jit=0) for s in (-1, 1)]
A.cyl('uni', .7, .7, 3, (0, 10, 0), 18, (PI / 2, 0, 0), .15, tint=OR, jit=0); [(A.box('uni', 1.5, 1.4, 1.5, (math.cos(a) * 8.2, 9.4 + math.sin(a) * 8.2, 0), b=.4, seg=2, tint=FAN[i % 5], jit=0)) for i, a in enumerate(np.arange(12) / 12 * TAU)]
A = M['pont'] = Atelier(232); A.box('uni', 5, .7, 24, (0, 1.9, 0), b=.2, seg=2, tint=CR, jit=0); [A.box('uni', .4, .8, 24, (s * 2.5, 2.4, 0), b=.12, seg=2, tint='#fffaf0', jit=0) for s in (-1, 1)]; [A.box('uni', 4.6, 2.6, 1.3, (0, .7, z), b=.3, seg=2, tint=CR2, jit=0) for z in (-7.5, -2.5, 2.5, 7.5)]; [A.ball('uni', .55, (s * 2.5, 3.6, z), n=10, tint=OR, jit=0) for s in (-1, 1) for z in (-10, 10)]
A = M['bateau'] = Atelier(233); A.box('uni', 11, 1.2, 3.2, (0, .5, 0), b=.5, seg=3, tint='#fff8ee', jit=0); A.box('uni', 11.2, .3, 3.4, (0, .75, 0), b=.12, seg=2, tint='#f0504a', jit=0); A.box('uni', 7.6, 1.1, 2.4, (-.5, 1.5, 0), b=.35, seg=2, tint='#8fd8f5', jit=0); A.box('uni', 7.9, .25, 2.7, (-.5, 2.1, 0), b=.1, seg=2, tint='#fff8ee', jit=0)
A = M['montgolfiere'] = Atelier(234); raye(A, [(.7, -3.0), (1.5, -1.9), (2.6, -.2), (2.9, 1.3), (2.3, 2.7), (1.1, 3.4), (.0005, 3.6)], 48, 4, [lin('#ff6f61'), lin('#fff4de'), lin('#ffd15c')], .03, 6); A.box('uni', 1.1, .9, 1.1, (0, -4.9, 0), b=.25, seg=2, tint=BOISM, jit=0); [tige(A, (sx * .45, -4.5, sz * .45), (sx * .6, -2.9, sz * .6), .05, BOISC) for sx in (-1, 1) for sz in (-1, 1)]

# ---------- L'arme nucléaire ----------
A = M['bombe'] = Atelier(236); J, N_ = '#ffd23a', '#3f3a55'
A.lathe('uni', [(.0005, -2.6), (.55, -2.45), (1.05, -1.8), (1.25, -.8), (1.2, .5), (.85, 1.8), (.5, 2.5), (.0005, 2.6)], 36, tint='#6fbf6a', sub=4, jit=0); A.lathe('uni', [(1.262, -.75), (1.28, -.6), (1.285, -.1), (1.262, .05)], 36, tint=J, jit=0); A.lathe('uni', [(.0005, -2.63), (.57, -2.48), (.92, -2.02)], 30, tint='#f0504a', sub=3, jit=0)
for q in range(4):
    with A.at((0, 0, 0), q * PI / 2 + PI / 4): A.box('uni', .16, 1.7, 1.2, (0, 2.5, .8), b=.07, seg=2, tint='#f0504a', jit=0)
tore(A, 1.2, .1, (0, 3.2, 0), J, n=28)
for z in (-1, 1): # symbole radioactif des deux côtés
    with A.at((0, .55, z * 1.13), 0 if z > 0 else PI, 1, -.12): A.ball('uni', .78, (0, 0, 0), (1, 1, .16), 24, tint=J, jit=0); A.ball('uni', .13, (0, 0, .11), (1, 1, .5), 12, tint=N_, jit=0); [A.prism('uni', [(math.cos(a) * .2, math.sin(a) * .2), *[(math.cos(a + t) * .62, math.sin(a + t) * .62) for t in np.linspace(0, PI / 3, 6)], (math.cos(a + PI / 3) * .2, math.sin(a + PI / 3) * .2)], .1, (0, 0, .11), tint=N_, jit=0) for a in np.arange(3) / 3 * TAU + PI / 6]

# ---------- Poséidon : buste, tête, bras et trident séparés pour l'animation ----------
PE, PE2, EC, EC2 = '#57bccb', '#3fa3b8', '#f4fcff', '#cdeef7'
A = M['pos_torse'] = Atelier(240)
A.lathe('uni', [(3.3, -9), (3.2, -3), (2.7, 0), (3.1, 2.4), (4.1, 5.2), (4.4, 7.0), (3.4, 8.7), (1.6, 9.4), (1.3, 10.6), (.0005, 10.6)], 44, tint=PE, sub=4, s=(1, 1, .72), jit=0)
for s in (-1, 1): A.ball('uni', 2.1, (s * 1.8, 6.2, 2.1), (1.02, .8, .58), 26, tint='#6bcbd8', jit=0); [A.ball('uni', .95, (s * .95, y, 2.35), (1, .72, .45), 18, tint='#6bcbd8', jit=0) for y in (3.4, 1.9, .5)]; A.ball('uni', .22, (s * 2.2, 5.9, 3.26), (1, 1, .5), 10, tint=PE2, jit=0)
for s in (-1, 1): # épaulettes en coquillage
    with A.at((s * 4.5, 7.9, 0), 0, 1, 0, -s * .5): raye(A, [(2.0, -.7), (1.95, 0), (1.4, .95), (.6, 1.35), (.0005, 1.45)], 40, 4, [lin('#ffb08a'), lin('#ffe0c4')], .07, 8)
A.tube('uni', [(-3.6, 7.8, 1.6), (-1.5, 5.2, 3.2), (1.0, 2.4, 2.9), (3.0, .3, 1.8)], .42, 12, 6, '#4fae5a', jit=0); [A.ball('uni', .5, p, (1.2, .6, .7), 10, tint='#73cf62', jit=0) for p in ((-2.6, 6.5, 2.9), (-.6, 4.3, 3.4), (.9, 2.6, 3.2), (2.2, 1.2, 2.6))]
A.lathe('uni', [(3.2, -1.4), (3.5, -1.0), (3.4, -.3), (3.0, 0)], 40, tint='#ffc93a', s=(1, 1, .74), jit=0); A.prism('uni', ETOILE(.9, .5), .4, (0, -.7, 2.6), tint='#ff7a6b', jit=0)
A = M['pos_tete'] = Atelier(241)  # origine au cou
A.ball('uni', 2.5, (0, 2.6, 0), (.96, 1.08, .92), 40, tint=PE, jit=0); A.ball('uni', .62, (0, 2.35, 2.45), (.95, .9, .9), 18, tint=PE2, jit=0); [A.ball('uni', .55, (s * 2.4, 2.5, 0), (.5, 1, .8), 14, tint=PE2, jit=0) for s in (-1, 1)]
A.ball('uni', .75, (0, 1.05, 2.2), (1.15, .62, .4), 18, tint='#5a2340', jit=0); A.ball('uni', .4, (0, .85, 2.42), (1, .5, .4), 12, tint='#ff8fa3', jit=0)
for s in (-1, 1): A.tube('uni', [(s * .15, 1.72, 2.62), (s * .9, 1.6, 2.6), (s * 1.8, 1.15, 2.1), (s * 2.3, 1.6, 1.7)], [.34, .42, .3, .1], 12, 5, EC, jit=0)
for k in range(9): # barbe en grosses mèches bouclées
    a = (k - 4) / 4 * 1.25; L = 3.6 + 1.8 * math.cos(a) ** 2; x, z = math.sin(a) * 2.2, math.cos(a) * 2.0; A.tube('uni', [(x, 1.2, z), (x * 1.08, -.4, z + .5), (x * .95 + .25 * math.sin(k * 2), -L * .55, z + .7), (x * .7, -L * .85, z + .9), (x * .55 + .4 * (1 if k % 2 else -1), -L * .8, z + 1.3)], [.6, .72, .6, .42, .22], 14, 5, (EC, EC2)[k % 2], jit=0)
for k in range(11): a = PI / 2 + .35 + k / 10 * (PI - .7); A.tube('uni', [(math.cos(a - PI / 2) * 2.2 * (1 if 0 else 1) if 0 else math.sin(a) * 2.1, 3.9, math.cos(a) * 2.0), (math.sin(a) * 2.8, 2.0, math.cos(a) * 2.6), (math.sin(a) * 2.6, -.4, math.cos(a) * 2.7), (math.sin(a) * 3.2, -2.2, math.cos(a) * 3.0)], [.7, .75, .6, .25], 12, 4, (EC2, EC)[k % 2], jit=0)
A.lathe('uni', [(2.2, 4.2), (2.35, 4.25), (2.4, 5.0), (2.2, 5.05)], 36, tint='#ffc93a', jit=0); tore(A, 2.38, .2, (0, 4.25, 0), '#ffdb6e', n=36)
for k in range(7): a = k / 7 * TAU; A.lathe('uni', [(.62, 0), (.42, .8), (.0005, 1.9)], 10, (math.sin(a) * 2.25, 4.85, math.cos(a) * 2.25), '#ffc93a', jit=0); A.ball('uni', .3, (math.sin(a) * 2.25, 6.8, math.cos(a) * 2.25), n=12, tint=('#ff7a6b', '#6fe0f0')[k % 2], jit=0)
A = M['pos_yeux'] = Atelier(242); [(A.ball('uni', .62, (s * .92, 3.1, 2.0), (.95, .95, .5), 20, tint='#fffdf0', jit=0), A.ball('uni', .27, (s * .84, 3.05, 2.3), (1, 1, .5), 14, tint='#2a4a7a', jit=0), A.tube('uni', [(s * .25, 3.42, 2.55), (s * .95, 3.75, 2.45), (s * 1.75, 4.2, 1.85)], [.3, .36, .16], 12, 4, EC, jit=0)) for s in (-1, 1)]
A = M['pos_croix'] = Atelier(243); [(A.box('uni', 1.3, .3, .3, (s * .92, 3.1, 2.3), (0, 0, r), .12, '#3a2f55', 2, 0)) for s in (-1, 1) for r in (.8, -.8)]; A.tube('uni', [(0, 1.0, 2.5), (.1, .6, 3.0), (.15, -.4, 3.2)], [.42, .45, .34], 14, 4, '#ff7f98', jit=0)
A = M['pos_bras'] = Atelier(244)  # bras droit pendant, origine à l'épaule, poing fermé au bout
A.tube('uni', [(0, .4, 0), (0, -1.6, 0), (0, -3.6, 0), (0, -5.4, 0), (0, -7.6, 0)], [1.25, 1.45, 1.0, 1.15, .72], 22, 5, PE, jit=0); A.lathe('uni', [(1.05, 0), (1.15, .3), (1.05, .9), (.9, 1.0)], 24, (0, -7.4, 0), '#ffc93a', jit=0); A.ball('uni', 1.15, (0, -8.6, 0), (1, .95, 1.05), 22, tint=PE, jit=0); [A.ball('uni', .42, ((k - 1.5) * .55, -8.9, .95), (.8, 1.1, .8), 12, tint=PE2, jit=0) for k in range(4)]
A = M['trident'] = Atelier(245); A.tube('uni', [(0, -10, 0), (0, 0, 0), (0, 9, 0)], .38, 14, 4, '#ffc93a', jit=0); A.lathe('uni', [(.4, 8.4), (.9, 8.8), (.9, 9.3), (.4, 9.6)], 18, tint='#ff7a6b', jit=0)
A.tube('uni', [(-2.2, 13.2, 0), (-2.3, 11.2, 0), (-1.5, 9.9, 0), (0, 9.5, 0), (1.5, 9.9, 0), (2.3, 11.2, 0), (2.2, 13.2, 0)], .36, 12, 4, '#ffc93a', jit=0); tige(A, (0, 9, 0), (0, 14, 0), .36, '#ffc93a', 12); [A.lathe('uni', [(.85, 0), (.0005, 2.0)], 10, (x, y, 0), '#ffdb6e', jit=0) for x, y in ((-2.2, 13), (0, 13.8), (2.2, 13))]; [tore(A, .42, .12, (0, y, 0), '#ff9f43', n=16) for y in (-8, -6, 5, 7)]
A = M['fantome'] = Atelier(246); n = 24; V = []  # petite âme qui s'envole
for r, y in ((.0005, .95), (.2, .92), (.33, .8), (.39, .6), (.4, .35), (.43, .12), (.46, 0)):
    for i in range(n): a = i / n * TAU; V.append((math.sin(a) * r, y + (.1 * math.sin(a * 5) if y < .05 else 0), math.cos(a) * r))
A.add('uni', V, [[(j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n, j * n + i] for j in range(6) for i in range(n)], '#f6fbff', jit=0); [A.ball('uni', .06, (s * .14, .62, .36), (1, 1.4, .5), 10, tint='#3a2f55', jit=0) for s in (-1, 1)]; A.ball('uni', .07, (0, .47, .38), (1, 1.2, .5), 10, tint='#3a2f55', jit=0); A.tube('uni', [(math.cos(a) * .24, 1.15, math.sin(a) * .24) for a in np.linspace(0, TAU, 13)], .035, 7, 2, '#ffd23a', jit=0)

exec(SRC[SRC.index('\nMAT = materials(); objs = []'):].replace("'pluie')", "'prout')"))
log('triangles', {n: sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in objs if o.name.rsplit('_', 1)[0] == n) for n in M})
