# Le Paris réaliste de « Prout de Paris » : tour Eiffel, toit, immeubles haussmanniens, monuments, ponts, arbres et repas.
# blender -b --factory-startup --python paris.py -- cuire     (sans « cuire » : essai rapide ; seul=imm0,arc : ces pièces seulement)
# Les noms, tailles et origines sont ceux de prout.py : ville.js, gags.js et finals.js s'en servent. Le reste (bombe, Poséidon, fantôme) vient toujours de prout.py.
# Textures : textures_avenue.py et textures_paris.py. Matières du jeu : public/js/arenes/prout/matieres.js.
import os, sys
ICI = os.path.dirname(os.path.abspath(__file__)); AV = open(os.path.join(ICI, 'avenue.py'), encoding='utf8').read().replace('__file__', repr(os.path.join(ICI, 'avenue.py')))
exec(AV.split('\n# ---------- Immeubles')[0])
UV.clear(); UV.update(pierre=2.8, beton=5, zinc=3.0, parquet=5.2, fenetre=1, devanture=1, garde=1, feuilles=1, facade=1)
MOYENNE.update(pierre=(.72, .64, .47), zinc=(.25, .32, .42), parquet=(.38, .17, .06), fenetre=(.3, .32, .35), devanture=(.3, .16, .1), garde=(.05, .05, .06), feuilles=(.17, .28, .05), facade=(.5, .45, .35), beton=(.45, .43, .4))
petit = lambda A, mat, e: mat
SOL, DEMI = -40, 7.4  # mêmes valeurs que PROUT.SOL et PROUT.DEMI dans shared/prout.js
FER, FER2, FER3 = '#8a5f38', '#6f4a2b', '#a3764a'; OR = '#f2b632'; PI_ = '#f8f2ea'; PI2 = '#fffaf2'; ARD = lin('#5f7088') * 1.6; ZI = np.array([1.1, 1.13, 1.2])
def poutre(A, a, b, w, h=None, c=FER, mat='fer', bouts=False):
    """barre carrée d'un point à l'autre"""
    a, b = np.array(a, float), np.array(b, float); t = b - a; t /= np.linalg.norm(t); u = np.cross((0, 1, 0) if abs(t[1]) < .93 else (0, 0, 1), t); u /= np.linalg.norm(u); v = np.cross(t, u); h = h or w; V = []; F = []
    for (s0, k0), (s1, k1) in (((-1, -1), (1, -1)), ((1, -1), (1, 1)), ((1, 1), (-1, 1)), ((-1, 1), (-1, -1))): i = len(V); V += [a + u * w / 2 * s0 + v * h / 2 * k0, b + u * w / 2 * s0 + v * h / 2 * k0, b + u * w / 2 * s1 + v * h / 2 * k1, a + u * w / 2 * s1 + v * h / 2 * k1]; F.append([i + 3, i + 2, i + 1, i])
    if bouts: i = len(V); V += [p + u * w / 2 * s + v * h / 2 * k for p in (a, b) for s, k in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; F += [[i + 3, i + 2, i + 1, i], [i + 4, i + 5, i + 6, i + 7]]
    A.add(mat, V, F, c, jit=0)
def carte(A, mat, V, uv, c='#ffffff'): A.add(mat, V, [[0, 1, 2, 3]], c, [np.array(uv, float)], jit=0)
def case(k, nx, ny, m=.004): x, y = k % nx, k // nx; return [(x / nx + m, 1 - (y + 1) / ny + m), ((x + 1) / nx - m, 1 - (y + 1) / ny + m), ((x + 1) / nx - m, 1 - y / ny - m), (x / nx + m, 1 - y / ny - m)]
def vitrage(A, x0, x1, y0, y1, z, k=None): carte(A, 'fenetre', [(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], case(int(A.r.choice(8, p=[.2, .16, .18, .1, .16, .05, .08, .07])) if k is None else k, 4, 3))
def garde(A, pts, h=.34, pas=.62):
    """garde-corps en fer forgé le long d'une ligne"""
    u = 0
    for a, b in zip(pts, pts[1:]): l = math.dist(a, b); carte(A, 'garde', [a, b, (b[0], b[1] + h, b[2]), (a[0], a[1] + h, a[2])], [(u / pas / 2, 0), ((u + l) / pas / 2, 0), ((u + l) / pas / 2, 1), (u / pas / 2, 1)], '#15171c'); u += l
def ceinture(A, mat, prof, w, d, c, p=(0, 0, 0)):
    """profil [(saillie, hauteur)] tout autour d'un rectangle"""
    V = []; F = []
    for (o, y), (o2, y2) in zip(prof, prof[1:]):
        R = lambda o, y: [(-w / 2 - o, y, d / 2 + o), (w / 2 + o, y, d / 2 + o), (w / 2 + o, y, -d / 2 - o), (-w / 2 - o, y, -d / 2 - o)]; a, b = R(o, y), R(o2, y2)
        for i in range(4): k = len(V); V += [a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i]]; F.append([k, k + 1, k + 2, k + 3])
    with A.at(p): A.add(mat, V, F, c, monde(A, V, F, mat), jit=0)
def quatre(A, w, d, fn, dos=True):
    """fn(largeur) sur chaque face d'un bloc centré, repère de la face en z = 0"""
    for q in range(4):
        if q == 2 and not dos: continue
        with A.at((0, 0, 0), q * PI / 2):
            with A.at((0, 0, (d if q % 2 == 0 else w) / 2)): fn(w if q % 2 == 0 else d)
def arche(A, mat, x0, x1, y0, y1, cx, r, ys, prof, c='#ffffff', z=0, n=14, ry=None, dessous=True):
    """mur percé d'une arche en plein cintre (ry : hauteur de la courbe) et l'épaisseur du passage"""
    ry = ry or r; a = np.linspace(PI, 0, n + 1); P = [(cx - r, y0)] + [(cx + math.cos(t) * r, ys + math.sin(t) * ry) for t in a] + [(cx + r, y0)]; V = []; F = []
    def q(*p): i = len(V); V.extend(p); F.append([i, i + 1, i + 2, i + 3])
    q((x0, y0, z), (cx - r, y0, z), (cx - r, y1, z), (x0, y1, z)); q((cx + r, y0, z), (x1, y0, z), (x1, y1, z), (cx + r, y1, z))
    for (a0, b0), (a1, b1) in zip(P[1:-1], P[2:-1]): q((a0, b0, z), (a1, b1, z), (a1, y1, z), (a0, y1, z))
    A.add(mat, V, F, c, monde(A, V, F, mat), jit=0); V = []; F = []
    if dessous:
        for (a0, b0), (a1, b1) in zip(P, P[1:]): q((a0, b0, z), (a0, b0, z - prof), (a1, b1, z - prof), (a1, b1, z))
        A.add(mat, V, F, lin(c) * .9, monde(A, V, F, mat), jit=0)
def arc_(A, mat, cx, cy, r, e, h, z, c, a0=0, a1=PI, n=16, ry=None):
    """bandeau courbe en relief"""
    k = (ry or r) / r; V = []; F = []; m = 0
    for t in np.linspace(a0, a1, n + 1): V += [(cx + math.cos(t) * q, cy + math.sin(t) * q * k, zz) for q, zz in ((r, z), (r, z + h), (r + e, z + h), (r + e, z))]
    for i in range(n):
        for j in range(3): F.append([i * 4 + j, i * 4 + j + 1, i * 4 + j + 5, i * 4 + j + 4])
    A.add(mat, V, [f[::-1] for f in F], c, monde(A, V, F, mat), jit=0)
def balustrade(A, a, b, h=.5, pas=.32, c=PI2, mat='pierre'):
    a, b = np.array(a, float), np.array(b, float); l = np.linalg.norm(b - a); ry = math.atan2(-(b - a)[2], (b - a)[0]); m = (a + b) / 2
    with A.at(tuple(m), ry):
        bloc(A, mat, l, h * .2, .24, (0, h * .9, 0), c); bloc(A, mat, l, h * .2, .24, (0, h * .1, 0), c)
        for x in np.arange(-l / 2 + pas / 2, l / 2, pas): A.lathe(mat, [(.05, h * .18), (.09, h * .4), (.04, h * .65), (.05, h * .82)], 6, (x, 0, 0), c, jit=0)
def statue(A, p, h=1, c=PI2, mat='pierre', ry=0):
    with A.at(p, ry, h): A.lathe(mat, [(.2, 0), (.24, .1), (.17, .42), (.19, .62), (.12, .74), (.05, .78)], 9, (0, 0, 0), c, jit=0); A.ball(mat, .085, (0, .87, 0), (1, 1.15, 1), 8, tint=c, jit=0); A.tube(mat, [(.16, .7, 0), (.3, .86, .05), (.26, 1.08, .08)], [.05, .045, .03], 5, 2, c, jit=0); A.tube(mat, [(-.16, .7, 0), (-.27, .52, .1), (-.12, .42, .2)], [.05, .045, .03], 5, 2, c, jit=0)

# ---------- La tour ----------
u_ = lambda y: (y - SOL) / -SOL
hw = lambda y: 3.4 + 9.6 * (1 - u_(y)) ** 2.1
lw = lambda y: 4.5 * (1 - u_(y)) + 1.9 * u_(y)
A = ici('tour', 201)
for sx in (-1, 1):
    for sz in (-1, 1):
        pt = lambda a, b, y: (sx * (hw(y) - a * lw(y)), y, sz * (hw(y) - b * lw(y)))
        for N in (np.linspace(SOL + 1.2, -29.7, 9), np.linspace(-27.9, -19.5, 8)):
            for a in (0, 1):
                for b in (0, 1): [poutre(A, pt(a, b, N[i]), pt(a, b, N[i + 1] + .02), .46 if N[0] < -30 else .38, c=FER) for i in range(len(N) - 1)]
            for i in range(len(N) - 1):
                for (a, b), (c, d) in (((0, 0), (1, 0)), ((0, 0), (0, 1)), ((1, 1), (1, 0)), ((1, 1), (0, 1))):
                    e = .13; poutre(A, pt(a, b, N[i]), pt(c, d, N[i + 1]), e, c=FER3); poutre(A, pt(c, d, N[i]), pt(a, b, N[i + 1]), e, c=FER3); poutre(A, pt(a, b, N[i + 1]), pt(c, d, N[i + 1]), .17, c=FER2)
                    m = (N[i] + N[i + 1]) / 2; poutre(A, pt(a, b, m), pt(c, d, m), .07, c=FER3)
        x, z = sx * (hw(SOL) - 2.2), sz * (hw(SOL) - 2.2); bloc(A, 'pierre', 6.4, .7, 6.4, (x, SOL + .35, z), '#e6d9bd'); bloc(A, 'pierre', 5.9, 1.0, 5.9, (x, SOL + 1.0, z), '#f2e6ca')
        for a in (0, 1):
            for b in (0, 1): X, Y, Z = pt(a, b, SOL + 1.6); bloc(A, 'pierre', 1.1, .5, 1.1, (X, SOL + 1.7, Z), '#e6d9bd')
for q in range(4):
    with A.at((0, 0, 0), q * PI / 2):
        z0 = hw(-33) - .3; R_ = hw(-36) - 3.6; zz = lambda a: z0 + 1.98 * (1 - math.sin(a)); P1 = lambda a, d: (math.cos(a) * (R_ + d), -38 + math.sin(a) * (7.3 + d), zz(a)); T = np.linspace(0, PI, 29)
        for d, w in ((0, .34), (1.0, .26)): [poutre(A, P1(a, d), P1(b, d), .3, w, c=FER) for a, b in zip(T, T[1:])]
        for a, b in zip(T, T[1:]): poutre(A, P1(a, 0), P1(b, 1.0), .09, c=FER3); poutre(A, P1(b, 0), P1(a, 1.0), .09, c=FER3); poutre(A, P1(a, 0), P1(a, 1.0), .11, c=FER2)
        for y, e, h in ((-28.8, 1.0, 1.5), (-18.6, .8, 1.3)):
            w = hw(y) + e; z = w - .3; n = int(w * 1.7)
            for yy, k, p in ((h / 2, .16, .74), (h / 2 - .22, .1, .6), (-h / 2, .18, .66), (-h / 2 + .26, .08, .5)): bloc(A, 'fer', 2 * w, k, p, (0, y + yy, z), FER2)
            bloc(A, 'fer', 2 * w - .5, h, .1, (0, y, w - .52), lin(FER2) * .55)
            for k in range(n):  # galerie à arcades, consoles, ampoules
                x = (k + .5) / n * 2 * w - w; s = w / n; bloc(A, 'fer', .1, h - .3, .14, (x - s, y - .05, z), FER); arc_(A, 'fer', x, y + .02, s * .72, .08, .1, z - .02, FER3, n=6); poutre(A, (x - s, y - h / 2, z - .1), (x - s, y - h / 2 - .55, z - .75), .1, c=FER2); A.ball('eclat', .075, (x, y - h / 2 + .13, z + .3), n=6, tint='#ffd98a', jit=0)
            garde(A, [(-w, y + h / 2 + .08, z + .3), (w, y + h / 2 + .08, z + .3)], .62, 1.0)
            for x in np.linspace(-w * .72, w * .72, 5): bloc(A, 'vitre', w * .26, .62, .1, (x, y + h / 2 + .42, z - 1.0), '#3f5a70'); bloc(A, 'fer', w * .28, .1, .5, (x, y + h / 2 + .78, z - .9), FER2)
        N = list(np.linspace(-17.7, -4.5, 13)); H = lambda y: hw(y)
        for i in range(12):
            a, b = N[i], N[i + 1]; za, zb = H(a), H(b); ia, ib = za * .42, zb * .42
            for s in (-1, 1):  # deux piles ajourées et un vide au milieu, comme la vraie
                poutre(A, (s * za, a, za), (s * ib, b, zb), .11, c=FER3); poutre(A, (s * ia, a, za), (s * zb, b, zb), .11, c=FER3); poutre(A, (s * ia, a, za), (s * ib, b, zb), .2, c=FER)
            poutre(A, (-ia, a, za), (ib, b, zb), .06, c=FER3); poutre(A, (ia, a, za), (-ib, b, zb), .06, c=FER3); poutre(A, (-zb, b, zb), (zb, b, zb), .16, c=FER2)
        for a, b in zip(N, N[1:]): poutre(A, (H(a), a, H(a)), (H(b), b + .02, H(b)), .4, c=FER)
        for x in np.linspace(-1, 1, 8):  # corbeaux sous le toit
            A.tube('fer', [(x * 3.4, -4.9, 3.4), (x * 4.4, -2.8, 4.1), (x * 6.9, -1.2, 6.8)], [.15, .17, .2], 6, 5, FER, jit=0); [poutre(A, (x * mix(3.4, 6.9, k), mix(-4.4, -1.2, k ** .8), mix(3.4, 6.8, k)), (x * mix(3.4, 6.9, k), -1.25, mix(3.4, 6.8, k)), .08, c=FER3) for k in (.35, .6)]
bloc(A, 'fer', 11, .3, 11, (0, -28.9, 0), lin(FER2) * .7)
for y, e in ((-28.8, .6), (-18.6, .5)): bloc(A, 'fer', 2 * hw(y) + e, .5, 2 * hw(y) + e, (0, y, 0), lin(FER2) * .8)
bloc(A, 'fer', 7.4, .5, 7.4, (0, -4.6, 0), FER2); [poutre(A, (x, -18.4, z), (x, -4.7, z), .16, c=FER2) for x in (-1, 1) for z in (-1, 1)]; bloc(A, 'vitre', 1.7, 1.8, 1.7, (0, -11.2, 0), '#c8a040')  # cage d'ascenseur

# ---------- Le toit : pont de teck, ferronnerie, lanternes, longues-vues ----------
A = ici('toit', 202); D = DEMI
bloc(A, 'fer', 2 * D + .7, .5, 2 * D + .7, (0, -.42, 0), FER2); ceinture(A, 'fer', [(-.3, -1.3), (.06, -1.2), (.06, -1.05), (.22, -.95), (.22, -.72), (.42, -.6), (.42, -.18), (.3, -.1), (.3, .02), (-.35, .02)], 2 * D, 2 * D, FER); bloc(A, 'fer', 2 * D - .4, .3, 2 * D - .4, (0, -1.2, 0), lin(FER2) * .6)
xs = coupes([-D + .3, D - .3], .9); n = len(xs); V = [(x, 0, z) for z in xs for x in xs]; F = [[j * n + i, (j + 1) * n + i, (j + 1) * n + i + 1, j * n + i + 1] for j in range(n - 1) for i in range(n - 1)]; A.add('parquet', V, F, '#ffffff', monde(A, V, F, 'parquet'), jit=0)
for q in range(4):
    with A.at((0, 0, 0), q * PI / 2):
        bloc(A, 'laiton', 2 * D - .5, .03, .09, (0, .01, D - .42), '#d9a441'); n = 48  # rivets, balustres, main courante
        for k in range(n): x = -D + (k + .5) * 2 * D / n; A.ball('fer', .045, (x, -.4, D + .43), (1, 1, .5), 6, tint=FER3, jit=0)
        poutre(A, (-D, .12, D), (D, .12, D), .1, c=FER2); poutre(A, (-D, .74, D), (D, .74, D), .06, c=FER2); A.tube('laiton', [(-D, 1.02, D), (0, 1.02, D), (D, 1.02, D)], .075, 10, 8, '#d9a441', jit=0)
        for k in range(1, 12): x = -D + k * 2 * D / 12; bloc(A, 'fer', .11, 1.02, .11, (x, .5, D), FER2); A.ball('laiton', .085, (x, 1.12, D), n=8, tint=OR, jit=0)
        for k in range(12):
            x = -D + (k + .5) * 2 * D / 12; e = D / 12; A.tube('fer', [(x + math.cos(a) * .2, .43 + math.sin(a) * .2, D) for a in np.linspace(0, TAU, 13)], .022, 5, 1, FER3, cap=False, jit=0)
            for sx in (-1, 1):
                for sy in (-1, 1): poutre(A, (x + sx * .145, .43 + sy * .145, D), (x + sx * (e - .06), .43 + sy * .29, D), .035, c=FER)
            [poutre(A, (x + g, .74, D), (x + g, 1.0, D), .025, c=FER) for g in np.linspace(-e + .15, e - .15, 5)]
        with A.at((D, 0, D)):  # lanternes d'angle
            bloc(A, 'fer', .62, .3, .62, (0, .14, 0), FER2); bloc(A, 'fer', .46, .9, .46, (0, .7, 0), FER); ceinture(A, 'laiton', [(0, 1.1), (.07, 1.14), (.07, 1.2), (0, 1.24)], .46, .46, OR); A.lathe('fer', [(.09, 1.2), (.06, 1.45), (.13, 1.5), (.17, 1.56)], 10, tint=FER2, jit=0); A.ball('eclat', .19, (0, 1.76, 0), (.9, 1.1, .9), 12, tint='#ffe2a0', jit=0); [poutre(A, (math.cos(a) * .17, 1.55, math.sin(a) * .17), (math.cos(a) * .25, 2.0, math.sin(a) * .25), .025, c=OR, mat='laiton') for a in np.arange(6) / 6 * TAU]; A.lathe('laiton', [(.27, 1.98), (.29, 2.03), (.16, 2.17), (.06, 2.24), (.05, 2.3), (.0005, 2.4)], 12, tint=OR, jit=0)
for x, z, ry in ((-6.75, 4.6, -PI / 2), (6.75, 4.6, PI / 2), (-6.75, -6.2, -PI / 2 - .6), (6.75, -6.2, PI / 2 + .6)):
    with A.at((x, 0, z), ry): tour(A, 'fer', [(.24, 0), (.24, .05), (.08, .12), (.06, .85), (.1, .9)], (0, 0, 0), '#23404a', 12); tour(A, 'laiton', [(.075, -.3), (.075, -.05), (.1, 0), (.1, .32), (.125, .36), (.125, .42), (.09, .42), (.0005, .38)], (0, 1.02, 0), OR, 14, (PI / 2 - .12, 0, 0)); A.ball('fer', .13, (0, .98, .02), n=10, tint='#23404a', jit=0)
A = ici('mat', 203)  # kiosque, antenne en treillis et drapeau
bloc(A, 'fer', 1.6, .16, 1.2, (0, .08, 0), FER2); bloc(A, 'fer', 1.4, .9, 1.0, (0, .6, 0), FER); ceinture(A, 'laiton', [(0, .98), (.08, 1.02), (.08, 1.1), (0, 1.14)], 1.4, 1.0, OR); bloc(A, 'fer', 1.1, .24, .8, (0, 1.2, 0), FER2); [bloc(A, 'laiton', .52, .6, .03, (x, .56, .51), '#c08a34') for x in (-.32, .32)]; [bloc(A, 'fer', .44, .52, .04, (x, .56, .515), lin(FER2) * .8) for x in (-.32, .32)]
N = np.linspace(1.3, 9.0, 12); e = lambda y: .34 - (y - 1.3) * .026; TE = ('#c9281e', '#f4f0e6')
for i, (a, b) in enumerate(zip(N, N[1:])):
    c = TE[i // 2 % 2] if i > 1 else FER; Q4 = ((1, 1), (1, -1), (-1, -1), (-1, 1)); [poutre(A, (sx * e(a), a, sz * e(a)), (sx * e(b), b + .01, sz * e(b)), .075, c=c) for sx, sz in Q4]
    for (sx, sz), (tx, tz) in zip(Q4, Q4[1:] + Q4[:1]): poutre(A, (sx * e(a), a, sz * e(a)), (tx * e(b), b, tz * e(b)), .035, c=c); poutre(A, (sx * e(b), b, sz * e(b)), (tx * e(b), b, tz * e(b)), .04, c=c)
A.tube('fer', [(0, 9, 0), (0, 10.6, 0), (0, 12.5, 0)], [.09, .07, .045], 8, 3, '#d8dade', jit=0); A.ball('eclat', .16, (0, 12.6, 0), n=10, tint='#ff3a28', jit=0)
for y, s, r in ((5.0, 1, .42), (6.6, -1, .36), (8.0, 1, .28)): tour(A, 'fer', [(.0005, .04), (r * .6, .08), (r, .22), (r * .96, .24), (r * .55, .13), (.0005, .1)], (s * .36, y, .2), '#eef0f2', 18, (PI / 2, 0, s * .5)); poutre(A, (s * .3, y, .2), (s * .36, y, .55), .03, c='#8d9196')
for i, c in enumerate(('#1b3f9c', '#f7f4ec', '#d3202c')):
    for f, o in ((False, 0), (True, -.02)): A.grid('toile', lambda u, v: (.1 + (i + u) * .95, 9.6 + v * 1.9 - .12 * ((i + u) / 3) ** 2, .2 * math.sin((i + u) * 2.3 + v * .5) * ((i + u) / 3 + .25) + o), 8, 6, tint=c, flip=f, jit=0)

# ---------- Le repas : mêmes formes, couleurs de vraie cuisine ----------
PR = open(os.path.join(ICI, 'prout.py'), encoding='utf8').read(); BOISM = '#6b4226'; K_ = PR[PR.index('def croque('):PR.index('# ---------- Paris ----------')].replace("Atelier(", "Atelier(").replace("'uni'", "'plat'")
for a, b in (('#e8a04c', '#c98a45'), ('#8a4a2c', '#4b2413'), ('#ffc72e', '#f2a413'), ('#f0503c', '#c92a1a'), ('#74cf4a', '#5f9f2c'), ('#f0aa52', '#bf7430'), ('#fff0cc', '#f0dca8'), ('#ff6b5e', '#c4202a'), ('#fff6ea', '#f6f0e4'), ('#fff4e2', '#e9ecee'), ('#ff7a5e', '#b0202a')): K_ = K_.replace(a, b)
exec(K_)

# ---------- Immeubles haussmanniens : 9,2 de large, 6,4 de profondeur ----------
LARG, PROF, YC = 9.2, 6.4, 6.45; ETAGES = ((1.85, .86), (3.05, .88), (4.25, .8), (5.4, .68)); STO = ['#f4efe2', '#ffffff']
def facade(A, w, c, volets=False, n=None, fin=True, magasins=None):
    """rez-de-chaussée commerçant et quatre étages ; balcons filants au deuxième et au cinquième"""
    n = n or round(w / 1.53); l = w / n; X = [-w / 2 + (i + .5) * l for i in range(n)]; m = max(1, n // 2); lm = w / m; T = [(x - .31, x + .31, y + .1, y + .1 + b) for y, b in ETAGES for x in X]; S = [(-w / 2 + k * lm + .14, -w / 2 + (k + 1) * lm - .14, 0, 1.66) for k in range(m)]
    mur(A, 'pierre', -w / 2, w / 2, 0, YC, T + S, .13, c, pas=2.4)
    for t in T: vitrage(A, *t, -.1)
    for k, (a, b, _, h) in enumerate(S):
        carte(A, 'devanture', [(a, 0, -.07), (b, 0, -.07), (b, h, -.07), (a, h, -.07)], case(int(A.r.integers(8)) if magasins is None else magasins[k % len(magasins)], 2, 4))
        if (k + A.r.integers(2)) % 2:  # store
            for i in range(8): q = (b - a) / 8; x = a + i * q; A.add('toile', [(x, 1.32, .02), (x + q, 1.32, .02), (x + q, 1.0, .55), (x, 1.0, .55), (x, .9, .555), (x + q, .9, .555)], [[3, 2, 1, 0], [4, 5, 2, 3]], ('#d8202c', '#f8f4ea')[i % 2], jit=0)
    for y, h, p in ((1.76, .1, .1), (1.86, .06, .16), (3.02, .07, .07), (4.22, .07, .07)): bloc(A, 'pierre', w, h, p * 2, (0, y, 0), PI2)
    for e, (y, b) in enumerate(ETAGES):
        if e in (0, 3): bloc(A, 'pierre', w - .04, .07, .42, (0, y + .035, .2), PI2); garde(A, [(-w / 2 + .03, y + .07, .02), (-w / 2 + .03, y + .07, .39), (w / 2 - .03, y + .07, .39), (w / 2 - .03, y + .07, .02)])
        for x in X:
            if e in (1, 2): garde(A, [(x - .36, y + .1, .06), (x + .36, y + .1, .06)], .26)
            if e == 0: bloc(A, 'pierre', .86, .07, .14, (x, y + .16 + b, .05), PI2); bloc(A, 'pierre', .1, .2, .24, (x - l / 2 + .02, y - .1, .12), PI2)
            if e == 1: bloc(A, 'pierre', .14, .15, .1, (x, y + .2 + b, .03), PI2)
            if volets and e in (1, 2): [bloc(A, 'mat', .28, b, .03, (x + s * .46, y + .1 + b / 2, .03), volets) for s in (-1, 1)]
    moulure_(A, w)
def moulure_(A, w):
    P = [(0, YC - .34), (.08, YC - .3), (.08, YC - .16), (.3, YC - .06), (.34, YC + .04), (.0, YC + .1)]; V = []; F = []
    for (o, y), (o2, y2) in zip(P, P[1:]): i = len(V); V += [(-w / 2, y, o), (w / 2, y, o), (w / 2, y2, o2), (-w / 2, y2, o2)]; F.append([i, i + 1, i + 2, i + 3])
    A.add('pierre', V, F, PI2, monde(A, V, F, 'pierre'), jit=0); [bloc(A, 'pierre', .1, .14, .2, (x, YC - .13, .12), PI2) for x in np.arange(-w / 2 + .38, w / 2, .765)]
def lucarne(A, x, y=YC + .1, c=PI2):
    bloc(A, 'pierre', .6, .84, .62, (x, y + .42, -.42), c); vitrage(A, x - .2, x + .2, y + .12, y + .68, -.1); bloc(A, 'zinc', .72, .07, .8, (x, y + .87, -.4), ZI); bloc(A, 'pierre', .3, .1, .1, (x, y + .93, -.06), c)
def pan(A, V, c=ZI, mat='zinc'):
    """pan de toit : texture alignée sur la pente"""
    V = [np.array(v, float) for v in V]; u = V[1] - V[0]; u /= np.linalg.norm(u); n = np.cross(u, V[-1] - V[0]); n /= np.linalg.norm(n); v = np.cross(n, u); o = A.r.random(2); A.add(mat, V, [list(range(len(V)))], c, [np.array([((p - V[0]) @ u, (p - V[0]) @ v) for p in V]) / UV[mat] + o], jit=0)
def souche(A, x, z, y0, y1, l=1.5, pots=5):
    bloc(A, 'pierre', .34, y1 - y0, l, (x, (y0 + y1) / 2, z), '#e2c9a4'); bloc(A, 'pierre', .42, .09, l + .08, (x, y1, z), PI2)
    for k in range(pots): h = A.r.uniform(.22, .4); zz = z - l / 2 + (k + .5) * l / pots; poutre(A, (x, y1, zz), (x, y1 + h, zz), .13, c=lin('#c9582c') * A.r.uniform(.75, 1.2), mat='mat', bouts=True)
Y1, Y2, RET = YC + 1.45, YC + 2.0, .62
def immeuble(A, c, volets=False, magasins=None):
    """immeuble mitoyen : deux façades, murs pignons, brisis de zinc, lucarnes, cheminées"""
    w, p = LARG, PROF / 2
    for s in (0, 1):
        with A.at((0, 0, 0), s * PI):
            with A.at((0, 0, p)): facade(A, w, c, volets, magasins=magasins and magasins[s])
            pan(A, [(-w / 2, YC + .1, p - .08), (w / 2, YC + .1, p - .08), (w / 2, Y1, p - RET), (-w / 2, Y1, p - RET)]); pan(A, [(-w / 2, Y1, p - RET), (w / 2, Y1, p - RET), (w / 2, Y2, 0), (-w / 2, Y2, 0)], ZI * 1.12); bloc(A, 'zinc', w, .08, .1, (0, Y1 + .02, p - RET + .02), ZI * 1.2)
            with A.at((0, 0, p)): [lucarne(A, x) for x in np.linspace(-w / 2 + .77, w / 2 - .77, 6)[A.r.integers(2)::(1, 2)[A.r.integers(2)]]]
            for x in (-2.6, .8, 2.9): xx = x + A.r.uniform(-.5, .5); q = lambda z: Y2 + (Y1 - Y2) * z / (p - RET) + .04; A.add('vitre', [(xx - .3, q(1.7), 1.7), (xx + .3, q(1.7), 1.7), (xx + .3, q(.95), .95), (xx - .3, q(.95), .95)], [[0, 1, 2, 3]], '#6f8ea8', jit=0)
        x = (1 - 2 * s) * (w / 2 - .09); V = [(p, 0), (p, YC + .16), (p - RET + .05, Y1 + .16), (0, Y2 + .16), (-p + RET - .05, Y1 + .16), (-p, YC + .16), (-p, 0)]
        A.prism('pierre', [(-a, b) for a, b in V][::-1], .18, (x, 0, 0), (0, PI / 2, 0), tint='#e8d6b4', jit=0)
    souche(A, w / 2 - .2, 1.3, Y1 - .3, Y2 + .85, 1.7, 6); souche(A, w / 2 - .2, -1.4, Y1 - .3, Y2 + .75, 1.4, 5); souche(A, -.6 + A.r.uniform(-1, 1), 0, Y2 - .3, Y2 + .8, 1.2, 4)
    x = -2.2 + A.r.uniform(-1, 1); poutre(A, (x, Y2, .2), (x, Y2 + 1.2, .2), .03, c='#8d9196'); [poutre(A, (x - .3 + k * .05, Y2 + .9 + k * .12, .2), (x + .3 - k * .05, Y2 + .9 + k * .12, .2), .02, c='#8d9196') for k in range(3)]
for i, (c, v, m) in enumerate(((PI_, False, ((1, 0, 4), (6, 7, 3))), (lin('#fff0d0') * 1.1, '#dfe6e8', ((3, 5, 2), (0, 1, 6))), ('#f8e4cc', False, ((7, 6, 1), (4, 2, 5))))): immeuble(ici(f'imm{i}', 215 + i), c, v, m)
A = ici('imm3', 218); w, p = LARG, PROF / 2  # immeuble d'angle à rotonde, coiffé d'un dôme
with A.at((0, 0, p)): facade(A, w, PI_, magasins=(1, 5, 1))
with A.at((0, 0, -p), PI): facade(A, w, PI_, magasins=(2, 0, 3))
with A.at((w / 2, 0, 0), PI / 2): facade(A, PROF, PI_, magasins=(1, 3))
for s in (1, -1):
    V = [(-w / 2, YC + .1, p - .08), (w / 2 - .08, YC + .1, p - .08), (w / 2 - RET, Y1, p - RET), (-w / 2, Y1, p - RET)]; U = [(-w / 2, Y1, p - RET), (w / 2 - RET, Y1, p - RET), (w / 2 - 2.6, Y2, 0), (-w / 2, Y2, 0)]
    if s > 0: pan(A, V); pan(A, U, ZI * 1.12)
    else: G = lambda L: [(x, y, -z) for x, y, z in L]; V, U = G(V), G(U); pan(A, [V[1], V[0], V[3], V[2]]); pan(A, [U[1], U[0], U[3], U[2]], ZI * 1.12)
pan(A, [(w / 2 - .08, YC + .1, p - .08), (w / 2 - .08, YC + .1, -p + .08), (w / 2 - RET, Y1, -p + RET), (w / 2 - RET, Y1, p - RET)]); pan(A, [(w / 2 - RET, Y1, p - RET), (w / 2 - RET, Y1, -p + RET), (w / 2 - 2.6, Y2, 0)], ZI * 1.12)
with A.at((0, 0, p)): [lucarne(A, x) for x in (-3.8, -2.3, -.8, .7)]
with A.at((0, 0, -p), PI): [lucarne(A, x) for x in (-3.6, -2.1, -.6, .9, 2.4)]
with A.at((w / 2, 0, 0), PI / 2): [lucarne(A, x) for x in (0, 1.6)]
A.prism('pierre', [(p, 0), (p, YC + .16), (p - RET + .05, Y1 + .16), (0, Y2 + .16), (-p + RET - .05, Y1 + .16), (-p, YC + .16), (-p, 0)], .18, (-w / 2 + .09, 0, 0), (0, PI / 2, 0), tint='#e8d6b4', jit=0); souche(A, -w / 2 + .2, -1.2, Y1 - .3, Y2 + .8, 1.6, 6); souche(A, 0, .4, Y1, Y2 + .8, 1.3, 5)
with A.at((w / 2 - 1.0, 0, p - 1.0)):
    r = 1.5; tour(A, 'pierre', [(r, 0), (r, 1.7), (r + .1, 1.76), (r + .14, 1.86), (r, 1.9), (r, 5.35), (r + .34, 5.4), (r + .34, 5.47), (r, 5.48), (r, YC - .3), (r + .1, YC - .25), (r + .3, YC - .04), (r + .34, YC + .06), (r - .05, YC + .12)], (0, 0, 0), PI_, 20)
    for a in (-.35, .3, .785, 1.27, 1.92):
        with A.at((0, 0, 0), a):
            for y, b in ETAGES: vitrage(A, -.27, .27, y + .1, y + .1 + b, r + .015); bloc(A, 'pierre', .68, .06, .12, (0, y + .14 + b, r), PI2)
            [garde(A, [(-.33, y + .1, r + .05), (.33, y + .1, r + .05)], .26) for y in (1.85, 3.05, 4.25)]
    a = np.linspace(-.75, 2.32, 11); garde(A, [(math.sin(t) * (r + .32), 5.48, math.cos(t) * (r + .32)) for t in a])
    tour(A, 'zinc', [(r + .05, YC + .1), (r + .08, YC + .5), (r - .02, YC + 1.15), (r - .3, YC + 1.8), (r - .8, YC + 2.35), (.34, YC + 2.55)], (0, 0, 0), ZI * .95, 20); [A.tube('zinc', [(math.sin(t) * q, y, math.cos(t) * q) for q, y in ((r + .08, YC + .15), (r + .1, YC + .5), (r + .01, YC + 1.15), (r - .28, YC + 1.8), (r - .78, YC + 2.35), (.34, YC + 2.56))], .035, 4, 1, ZI * 1.25, jit=0) for t in np.arange(10) / 10 * TAU]
    tour(A, 'pierre', [(.36, YC + 2.5), (.36, YC + 2.62), (.24, YC + 2.66), (.24, YC + 3.1), (.36, YC + 3.14)], (0, 0, 0), PI2, 10); tour(A, 'zinc', [(.36, YC + 3.14), (.24, YC + 3.4), (.05, YC + 3.6), (.03, YC + 3.7)], (0, 0, 0), ZI, 10); tour(A, 'laiton', [(.09, 0), (.07, .1), (.02, .2), (.0005, .8)], (0, YC + 3.68, 0), OR, 8)
    for a in (.1, .785, 1.47):
        with A.at((0, 0, 0), a): bloc(A, 'pierre', .52, .66, .5, (0, YC + .75, r - .12), PI2); vitrage(A, -.18, .18, YC + .5, YC + 1.0, r + .14); arc_(A, 'zinc', 0, YC + 1.05, .24, .07, .5, r - .3, ZI * 1.1, n=8)
for i in (0, 1):  # quartiers éloignés : façade peinte, vrai toit
    A = ici(f'loin{i}', 220 + i); w, p, c = LARG, PROF / 2, ('#ffffff', '#fff2dc')[i]
    for q in range(4):
        L, P = (w, p) if q % 2 == 0 else (PROF, w / 2); o = .5 * i
        with A.at((0, 0, 0), q * PI / 2): V = [(-L / 2, 0, P), (L / 2, 0, P), (L / 2, YC, P), (-L / 2, YC, P)]; carte(A, 'facade', V, [(o, 0), (o + L / w, 0), (o + L / w, 1), (o, 1)], c)
    ceinture(A, 'pierre', [(0, YC - .2), (.28, YC - .05), (.3, YC + .05), (-.08, YC + .1)], w, PROF, PI2)
    for s in (0, 1):
        with A.at((0, 0, 0), s * PI): pan(A, [(-w / 2, YC + .1, p - .08), (w / 2, YC + .1, p - .08), (w / 2, Y1, p - RET), (-w / 2, Y1, p - RET)]); pan(A, [(-w / 2, Y1, p - RET), (w / 2, Y1, p - RET), (w / 2, Y2, 0), (-w / 2, Y2, 0)], ZI * 1.12); [vitrage(A, x - .28, x + .28, YC + .2, YC + .95, p - .1) for x in np.linspace(-3.8, 3.8, 6)]; [carte(A, 'zinc', [(x - .34, YC + 1.0, p - .02), (x + .34, YC + 1.0, p - .02), (x + .34, YC + 1.12, p - .6), (x - .34, YC + 1.12, p - .6)], [(0, 0), (.2, 0), (.2, .2), (0, .2)]) for x in np.linspace(-3.8, 3.8, 6)]
        x = (1 - 2 * s) * w / 2; V = [(x, 0, p), (x, YC, p), (x, Y1 + .05, p - RET), (x, Y2 + .05, 0), (x, Y1 + .05, -p + RET), (x, YC, -p)]; V = V if s else V[::-1]; V = [v for v in V if v[1]]; A.add('pierre', V, [list(range(len(V)))], '#e2cfae', monde(A, V, [list(range(len(V)))], 'pierre'), jit=0)
    for x, z in ((w / 2 - .25, 1.2), (-.8 + i * 2, -.4)): bloc(A, 'pierre', .4, 1.5, 1.6, (x, Y2 + .1, z), '#e2c9a4'); bloc(A, 'mat', .2, .3, 1.3, (x, Y2 + .98, z), '#c9582c')
A = ici('ruine', 224)
for i in range(11): a = i * 2.4; r = .5 + i * .33; bloc(A, 'pierre' if i % 4 != 2 else 'zinc', A.r.uniform(.7, 1.9), A.r.uniform(.4, 1.2), A.r.uniform(.6, 1.5), (math.cos(a) * r, .3, math.sin(a) * r * .8), (PI_, '#d8c6a2', ZI * .8, '#c9a884')[i % 4], a, A.r.uniform(-.5, .5), A.r.uniform(-.5, .5))
with A.at((-1.1, 0, -1.7), .2, 1, 0, .1): mur(A, 'pierre', -2.1, 2.1, -.2, 2.0, [(-1.4, -.7, .7, 1.7), (.2, .9, .7, 1.7)], .3, PI_); mur(A, 'pierre', -2.1, -.4, 2.0, 3.0, (), .3, PI_); bloc(A, 'pierre', 4.2, 2.2, .06, (0, .9, -.34), '#c8b692')
[poutre(A, a, b, .14, c='#4a3322', mat='mat') for a, b in (((-2, .2, 1.4), (1.2, 1.7, -.4)), ((2.6, .1, .4), (.4, 1.5, -1.2)), ((.2, .2, 2.2), (2.4, .9, 1.4)))]; A.ball('beton', 2.9, (0, -.25, 0), (1.25, .24, 1.0), 12, tint='#b0a290', wob=.35, jit=0)

# ---------- Arbres : tronc, branches et rameaux ----------
A = ici('arbre', 225); A.tube('mat', [(0, -.2, 0), (.03, .8, .02), (0, 1.6, 0), (.05, 2.4, 0)], [.17, .13, .1, .05], 7, 2, '#7d6a52', jit=0)
for a, h in ((.4, 1.3), (2.5, 1.4), (4.4, 1.5)): A.tube('mat', [(0, h, 0), (math.cos(a) * .4, h + .5, math.sin(a) * .4), (math.cos(a) * .75, h + 1.0, math.sin(a) * .75)], [.07, .05, .02], 5, 1, '#7d6a52', jit=0)
A.ball('mat', .72, (0, 2.5, 0), (1, 1.12, 1), 8, tint='#4a7424', wob=.3, jit=0)
for k in range(46):
    y = 1 - 2 * (k + .5) / 46; a = k * 2.4; q = math.sqrt(1 - y * y); n = np.array((math.cos(a) * q, y, math.sin(a) * q)); c = np.array((0, 2.5, 0)) + n * (.98, 1.12, .98) * A.r.uniform(.6, 1.05); t = np.cross(n, (0, 1, 0)); t /= np.linalg.norm(t); b = np.cross(t, n); n2 = n * .35; s = A.r.uniform(.62, .85); r_ = A.r.uniform(0, TAU); u = (t * math.cos(r_) + b * math.sin(r_)) * s; v = (b * math.cos(r_) - t * math.sin(r_)) * s
    carte(A, 'feuilles', [c - u - v + n2 * -.5, c + u - v, c + u + v - n2, c - u + v], [(0, 0), (1, 0), (1, 1), (0, 1)], np.array((1, 1, 1)) * (.95 + .5 * (y + 1) / 2))

# ---------- Monuments ----------
A = ici('arc', 226)
for s in (0, 1):
    with A.at((0, 0, 0), s * PI):
        with A.at((0, 0, 2.7)):
            arche(A, 'pierre', -6, 6, 0, 8.6, 0, 2.5, 5.0, 2.7, PI_); arc_(A, 'pierre', 0, 5.0, 2.5, .42, .14, 0, PI2); bloc(A, 'pierre', .5, .9, .4, (0, 7.75, .1), PI2)
            for q in (-1, 1):
                bloc(A, 'pierre', 2.5, 1.1, .7, (q * 4.25, .55, .15), PI2); bloc(A, 'pierre', 2.2, .14, .8, (q * 4.25, 1.15, .2), PI2); [statue(A, (q * 4.25 + x, 1.2 + h, .35), k, '#f4e6c8') for x, h, k in ((-.65, 0, 1.9), (0, .5, 2.5), (.65, 0, 1.9))]; statue(A, (q * 4.25, 1.2, .5), 1.7, '#f4e6c8'); bloc(A, 'pierre', 2.4, .18, .3, (q * 4.25, 5.15, .06), PI2); bloc(A, 'pierre', 2.1, 1.5, .14, (q * 4.25, 6.3, .05), PI2); [A.ball('pierre', .2, (q * 4.25 + x, 6.1 + (k % 2) * .4, .14), (.8, 1.5, .6), 7, tint='#f4e6c8', jit=0) for k, x in enumerate(np.linspace(-.8, .8, 6))]; statue(A, (q * 2.75, 6.6, .06), 1.2, PI2)
            for x in np.linspace(-5.7, 5.7, 26): A.lathe('pierre', [(.13, 0), (.14, .3), (.08, .5), (.1, .62), (.0005, .7)], 6, (x, 8.75, .12), '#f4e6c8', jit=0)
            for x in np.linspace(-5.1, 5.1, 9): tour(A, 'pierre', [(.44, 0), (.44, .1), (.34, .12), (.3, .06), (.0005, .1)], (x, 10.9, 0), PI2, 14, (PI / 2, 0, 0))
    with A.at((6 - 12 * s, 0, 0), PI / 2 - s * PI): arche(A, 'pierre', -2.7, 2.7, 0, 8.6, 0, 1.25, 3.4, 3.4, PI_); arc_(A, 'pierre', 0, 3.4, 1.25, .28, .1, 0, PI2)
bloc(A, 'pierre', 12, .3, 5.4, (0, 8.62, 0), PI_); ceinture(A, 'pierre', [(0, 8.5), (.15, 8.55), (.15, 8.72), (.06, 8.76), (.06, 9.45), (.3, 9.55), (.42, 9.7), (.42, 9.86), (0, 9.95), (0, 11.8), (.2, 11.9), (.28, 12.1), (.28, 12.25), (.05, 12.3), (.05, 12.6), (-.3, 12.6), (-.3, 12.2), (-3, 12.2)], 12, 5.4, PI_)
for i, c in enumerate(('#1b3f9c', '#f7f4ec', '#d3202c')): A.grid('toile', lambda u, v: (-1.5 + (i + u), 2.4 + v * 4.6, .16 * math.sin((i + u) * 2.4 + v * 2)), 6, 8, tint=c, jit=0)
A = ici('sacre', 227); BL = np.array([1.32, 1.4, 1.62])  # le Sacré-Coeur sur sa butte
A.lathe('mat', [(16.8, -.5), (16.2, .8), (14.6, 3.2), (12.2, 5.6), (9.8, 7.6), (8.6, 8.5), (.0005, 8.6)], 40, (0, 0, 0), '#4c7a24', wob=.05, jit=0)
for y, r in ((2.6, 15.0), (5.3, 12.5)): A.lathe('pierre', [(r + .3, y - .9), (r + .3, y + .3), (r, y + .3), (r - .6, y + .05)], 40, (0, 0, 0), '#e8dcc0', jit=0)
quatre(A, 11, 8, lambda w: (mur(A, 'pierre', -w / 2, w / 2, 8, 13.7, [(x - .4, x + .4, 10, 12.2) for x in np.linspace(-w / 2 + 1.4, w / 2 - 1.4, 5)], .3, BL), [vitrage(A, x - .4, x + .4, 10, 12.2, -.26, 9) for x in np.linspace(-w / 2 + 1.4, w / 2 - 1.4, 5)]))
bloc(A, 'pierre', 11, .2, 8, (0, 13.6, 0), BL); ceinture(A, 'pierre', [(0, 13.2), (.2, 13.3), (.3, 13.6), (.3, 13.75), (0, 13.9), (-.4, 13.9)], 11, 8, BL)
with A.at((0, 0, 5.4)):  # porche à trois arches
    for x in (-2.1, 0, 2.1): arche(A, 'pierre', x - 1.05, x + 1.05, 8, 12, x, .72, 10.0, 1.3, BL, n=10)
    [mur(A, 'pierre', -1.4, 0, 8, 12, (), 0, BL) if 0 else None]; bloc(A, 'pierre', 6.5, .3, 1.5, (0, 12.1, -.7), BL); [bloc(A, 'pierre', .16, 4, 1.4, (s * 3.15, 10, -.72), BL) for s in (-1, 1)]; A.prism('pierre', [(-3.3, 0), (3.3, 0), (0, 1.5)], .5, (0, 12.2, -.4), tint=BL, jit=0); [(tour(A, 'pierre', [(.16, 0), (.16, 2.0), (.24, 2.1), (.24, 2.25)], (x, 8, .1), BL, 8)) for x in (-3.15, -1.05, 1.05, 3.15)]; [(bloc(A, 'pierre', .8, .5, 1.1, (s * 2.5, 12.5, 0), BL), statue(A, (s * 2.5, 12.7, 0), 1.7, '#5f9a7a', 'mat')) for s in (-1, 1)]
def dome(p, r, h, n=16):
    x, y, z = p; tour(A, 'pierre', [(r, 0), (r, h), (r * 1.12, h + .1), (r * 1.12, h + .35), (r, h + .5)], p, BL, 28)
    P = [(r * 1.0, h + .5), (r * 1.02, h + .5 + .5 * r), (r * .93, h + .5 + 1.05 * r), (r * .7, h + .5 + 1.65 * r), (r * .4, h + .5 + 2.15 * r), (r * .2, h + .5 + 2.4 * r)]; A.lathe('pierre', P, 28, p, BL, sub=3, jit=0)
    for a in np.arange(n) / n * TAU: A.tube('pierre', [(x + math.sin(a) * q, y + yy, z + math.cos(a) * q) for q, yy in P], r * .035, 4, 1, BL, jit=0)
    m = 10 if r > 2 else 8
    for a in np.arange(m) / m * TAU:
        with A.at(p, a): vitrage(A, -r * .16, r * .16, h * .15, h * .85, r + .02, 11); arc_(A, 'pierre', 0, h * .8, r * .17, r * .06, .12, r - .02, BL, n=6)
        with A.at(p, a + PI / m): tour(A, 'pierre', [(r * .06, .05), (r * .06, h * .9)], (0, 0, r + .05), BL, 6)
    t = h + .5 + 2.35 * r; tour(A, 'pierre', [(r * .24, t), (r * .24, t + r * .5), (r * .3, t + r * .52), (r * .22, t + r * .75), (.0005, t + r * 1.0)], p, BL, 12); poutre(A, (x, y + t + r, z), (x, y + t + r * 1.35, z), r * .05, c=OR, mat='laiton'); poutre(A, (x - r * .1, y + t + r * 1.24, z), (x + r * .1, y + t + r * 1.24, z), r * .05, c=OR, mat='laiton')
dome((0, 13.7, 0), 2.6, 2.6, 20); [dome((sx * 4, 13.7, sz * 2.6), 1.15, 1.2, 10) for sx in (-1, 1) for sz in (-1, 1)]
with A.at((0, 0, -5)): quatre(A, 2.6, 2.6, lambda w: (mur(A, 'pierre', -w / 2, w / 2, 8, 21, [(-.7, .7, 16.5, 19.6)], .3, BL), vitrage(A, -.7, .7, 16.5, 19.6, -.25, 11))); ceinture(A, 'pierre', [(0, 20.6), (.25, 20.8), (.25, 21), (-.2, 21.1)], 2.6, 2.6, BL); A.lathe('pierre', [(1.2, 21), (1.2, 22), (.9, 23), (.4, 23.8), (.0005, 24.6)], 16, (0, 0, 0), BL, sub=2, jit=0)
for i in range(22): bloc(A, 'pierre', 5.6 + i * .06, .36, .62, (0, 8.0 - i * .37, 6.7 + i * .5), BL * .92)
for i in range(46):  # bosquets
    a = A.r.uniform(0, TAU); r = A.r.uniform(10.5, 15.4)
    if math.cos(a) > .8: continue
    y = np.interp(r, [8.6, 9.8, 12.2, 14.6, 16.2], [8.5, 7.6, 5.6, 3.2, .8]); s = A.r.uniform(.7, 1.15); A.ball('mat', s, (math.sin(a) * r, y + s * .6, math.cos(a) * r), (1, 1.1, 1), 9, tint=lin(('#4f7a26', '#6a9632', '#3f6620')[i % 3]), wob=.5, jit=0)
A = ici('invalides', 228)
with A.at((0, 0, 0)):
    n = 11; quatre(A, 15, 7, lambda w: (lambda X: (mur(A, 'pierre', -w / 2, w / 2, 0, 5, [(x - .32, x + .32, y, y + h) for x in X for y, h in ((.6, 1.1), (2.1, 1.1), (3.6, .8))], .15, PI_), [vitrage(A, x - .32, x + .32, y, y + h, -.12) for x in X for y, h in ((.6, 1.1), (2.1, 1.1), (3.6, .8))]))(np.linspace(-w / 2 + .8, w / 2 - .8, round(w / 1.36))))
    ceinture(A, 'pierre', [(0, 4.7), (.18, 4.85), (.22, 5.05), (-.05, 5.1)], 15, 7, PI2); ceinture(A, 'pierre', [(0, 1.8), (.08, 1.84), (.08, 1.94), (0, 1.98)], 15, 7, PI2)
    for s in (0, 1):
        with A.at((0, 0, 0), s * PI): pan(A, [(-7.4, 5.1, 3.45), (7.4, 5.1, 3.45), (6.4, 6.9, 1.6), (-6.4, 6.9, 1.6)], ARD); pan(A, [(-6.4, 6.9, 1.6), (6.4, 6.9, 1.6), (6.0, 7.2, 0), (-6.0, 7.2, 0)], ARD); pan(A, [(7.4, 5.1, 3.45), (7.4, 5.1, -3.45), (6.4, 6.9, -1.6), (6.4, 6.9, 1.6)], ARD); [(bloc(A, 'pierre', .5, .7, .6, (x, 5.6, 2.95), PI2), vitrage(A, x - .17, x + .17, 5.32, 5.85, 3.26), bloc(A, 'zinc', .6, .08, .7, (x, 5.98, 2.95), ZI)) for x in (-6.4, -5.2, -4, 4, 5.2, 6.4)]
    with A.at((0, 0, .6)):
        quatre(A, 6.4, 6.8, lambda w: (mur(A, 'pierre', -w / 2, w / 2, 0, 7.2, [(-.6, .6, 0, 2.4)] + [(x - .35, x + .35, y, y + 1.4) for x in (-2.1, 2.1) for y in (1, 4.2)] + [(-.5, .5, 4.2, 5.7)], .25, PI_), vitrage(A, -.6, .6, 0, 2.4, -.2, 10), [vitrage(A, x - .35, x + .35, y, y + 1.4, -.2) for x in (-2.1, 2.1) for y in (1, 4.2)], vitrage(A, -.5, .5, 4.2, 5.7, -.2))); ceinture(A, 'pierre', [(0, 3.3), (.2, 3.4), (.24, 3.6), (0, 3.7)], 6.4, 6.8, PI2); ceinture(A, 'pierre', [(0, 6.8), (.2, 6.95), (.3, 7.2), (-.1, 7.3), (-1.2, 7.4)], 6.4, 6.8, PI2)
        for x in (-1.5, -.9, .9, 1.5): [tour(A, 'pierre', [(.22, y), (.18, y + .1), (.16, y + h - .2), (.24, y + h)], (x, 0, 3.75), PI2, 10) for y, h in ((.1, 3.2), (3.7, 2.9))]
        bloc(A, 'pierre', 3.8, .3, .8, (0, 3.5, 3.6), PI2); bloc(A, 'pierre', 3.8, .3, .8, (0, 6.75, 3.6), PI2); A.prism('pierre', [(-2.0, 0), (2.0, 0), (0, 1.1)], .7, (0, 6.9, 3.6), tint=PI2, jit=0); [bloc(A, 'pierre', 4.4 + i * .3, .14, .5, (0, .42 - i * .14, 4.0 + i * .3), PI2) for i in range(3)]
        tour(A, 'pierre', [(2.75, 7.2), (2.75, 9.6), (3.0, 9.75), (3.0, 9.95), (2.7, 10.0), (2.6, 11.0), (2.8, 11.1), (2.8, 11.25)], (0, 0, 0), PI_, 32)
        for a in np.arange(12) / 12 * TAU:
            with A.at((0, 0, 0), a): vitrage(A, -.27, .27, 7.7, 9.2, 2.77); [tour(A, 'pierre', [(.12, 7.3), (.11, 9.4), (.17, 9.55)], (x, 0, 2.95), PI2, 7) for x in (-.55, .55)]; vitrage(A, -.2, .2, 10.2, 10.85, 2.66)
        DP = [(2.75, 11.2), (2.78, 11.9), (2.5, 13.1), (1.8, 14.1), (.9, 14.7), (.6, 14.8)]; A.lathe('or', DP, 36, (0, 0, 0), OR, sub=3, jit=0)
        for a in np.arange(12) / 12 * TAU: A.tube('or', [(math.sin(a) * q, y, math.cos(a) * q) for q, y in DP], .09, 6, 3, '#ffcf52', jit=0); [A.ball('or', .16 * k, (math.sin(a + .26) * q, y, math.cos(a + .26) * q), (1, 1.4, .6), 7, (0, a + .26, 0), tint='#ffdb70', jit=0) for q, y, k in ((2.75, 12.1, 1.3), (2.42, 13.2, 1.1))]
        tour(A, 'or', [(.7, 14.7), (.7, 14.9), (.45, 14.95), (.45, 15.9), (.62, 16.0), (.4, 16.4), (.14, 16.9), (.08, 17.6), (.0005, 18.6)], (0, 0, 0), OR, 12)
A = ici('notredame', 229); ND = '#f0e0bf'
with A.at((0, 0, -3)):
    quatre(A, 8, 15, lambda w: (lambda X: (mur(A, 'pierre', -w / 2, w / 2, 0, 4.2, [(x - .42, x + .42, 1, 3.2) for x in X], .25, ND), [vitrage(A, x - .42, x + .42, 1, 3.2, -.2, 9) for x in X]))(np.linspace(-w / 2 + 1.1, w / 2 - 1.1, round(w / 1.9)))); ceinture(A, 'pierre', [(0, 4), (.15, 4.1), (.15, 4.25), (-1.6, 4.5)], 8, 15, PI2)
    quatre(A, 4.8, 15, lambda w: (lambda X: (mur(A, 'pierre', -w / 2, w / 2, 4.2, 7.2, [(x - .4, x + .4, 4.8, 6.6) for x in X], .25, ND), [vitrage(A, x - .4, x + .4, 4.8, 6.6, -.2, 9) for x in X]))(np.linspace(-w / 2 + 1.0, w / 2 - 1.0, round(w / 1.9)))); ceinture(A, 'pierre', [(0, 7), (.15, 7.1), (.15, 7.25), (0, 7.3)], 4.8, 15, PI2)
    for s in (0, 1):
        with A.at((0, 0, 0), s * PI): pan(A, [(2.55, 7.25, 7.5), (2.55, 7.25, -7.5), (0, 10.2, -6.4), (0, 10.2, 7.5)], ARD) if not s else pan(A, [(2.55, 7.25, 7.5), (2.55, 7.25, -7.5), (0, 10.2, -7.5), (0, 10.2, 6.4)], ARD)
    pan(A, [(2.55, 7.25, -7.5), (-2.55, 7.25, -7.5), (0, 10.2, -6.4)], ARD)
    for z in np.linspace(-6.6, 4.4, 7):  # arcs-boutants
        for s in (-1, 1): bloc(A, 'pierre', .7, 5.6, .36, (s * 4.4, 2.8, z), ND); A.lathe('pierre', [(.26, 0), (.2, .3), (.0005, 1.3)], 4, (s * 4.4, 5.6, z), PI2, r=(0, PI / 4, 0), jit=0); [poutre(A, (s * (4.4 - 2.0 * a), 5.3 + 1.6 * math.sin(a * 1.57), z), (s * (4.4 - 2.0 * b), 5.3 + 1.6 * math.sin(b * 1.57), z), .22, .3, PI2, 'pierre') for a, b in zip(np.linspace(0, 1, 5), np.linspace(0, 1, 5)[1:])]
    for s in (-1, 1): bloc(A, 'pierre', 5.0, 7.2, 3.0, (s * 2.4, 3.6, .8), ND); A.prism('zinc', [(-1.6, 0), (1.6, 0), (0, 2.8)], 5.0, (s * 2.4, 7.2, .8), (0, PI / 2, 0), tint=ARD, jit=0)
    for s in (-1, 1):
        with A.at((s * 4.92, 0, .8), s * PI / 2): V = [(0, 5.1, 0)] + [(math.cos(a) * 1.05, 5.1 + math.sin(a) * 1.05, 0) for a in np.arange(20) / 20 * TAU]; A.add('fenetre', V, [[0, i + 1, (i + 1) % 20 + 1] for i in range(20)], '#ffffff', [np.array([(.125, 1 / 6)] + [(.125 + math.cos(t) * .122, 1 / 6 + math.sin(t) * .164) for t in (i / 20 * TAU, (i + 1) / 20 * TAU)]) for i in range(20)], jit=0); vitrage(A, -.6, .6, 0, 2.4, .01, 10)
    tour(A, 'zinc', [(.75, 9.6), (.62, 10.6), (.7, 10.7), (.45, 11.8), (.5, 11.9), (.2, 14.6), (.0005, 17.6)], (0, 0, .8), ARD, 8); [tour(A, 'zinc', [(.16, 10), (.12, 11), (.0005, 12)], (math.cos(a) * .7, 0, .8 + math.sin(a) * .7), ARD, 5) for a in np.arange(4) / 4 * TAU + .785]
with A.at((0, 0, 6.8)):  # façade : trois portails, galerie des rois, rosace, colonnade
    for x, r in ((-2.95, .8), (0, 1.0), (2.95, .8)):
        a, b = (x - 1.45, x + 1.45) if x else (-1.5, 1.5); arche(A, 'pierre', a, b, 0, 3.6, x, r, 1.7, .5, ND, n=10, ry=r * 1.35); vitrage(A, x - r, x + r, 0, 2.6, -.42, 10); [arc_(A, 'pierre', x, 1.7, r + .04 + k * .14, .1, .14 - k * .03, 0, PI2, n=10, ry=(r + .04 + k * .14) * 1.3) for k in range(2)]
    mur(A, 'pierre', -4.4, 4.4, 3.6, 8.0, [(x - .38, x + .38, 5.4, 7.4) for x in (-3.4, -2.5, 2.5, 3.4)], .3, ND); [vitrage(A, x - .38, x + .38, 5.4, 7.4, -.25, 9) for x in (-3.4, -2.5, 2.5, 3.4)]; bloc(A, 'pierre', 8.9, .14, .5, (0, 3.6, .1), PI2); bloc(A, 'pierre', 8.9, .14, .5, (0, 4.75, .1), PI2); [statue(A, (x, 3.7, .16), 1.0, PI2) for x in np.linspace(-4.1, 4.1, 21)]
    V = [(0, 6.3, .03)] + [(math.cos(a) * 1.25, 6.3 + math.sin(a) * 1.25, .03) for a in np.arange(24) / 24 * TAU]; A.add('fenetre', V, [[0, i + 1, (i + 1) % 24 + 1] for i in range(24)], '#ffffff', [np.array([(.125, 1 / 6)] + [(.125 + math.cos(t) * .122, 1 / 6 + math.sin(t) * .164) for t in (i / 24 * TAU, (i + 1) / 24 * TAU)]) for i in range(24)], jit=0); arc_(A, 'pierre', 0, 6.3, 1.25, .16, .2, 0, PI2, 0, TAU, 28)
    bloc(A, 'pierre', 8.9, .16, .5, (0, 8.0, .1), PI2); [(tour(A, 'pierre', [(.07, 8.05), (.06, 8.9), (.1, 9.0)], (x, 0, .05), PI2, 6), arc_(A, 'pierre', x + .21, 8.9, .15, .06, .1, 0, PI2, n=5)) for x in np.arange(-4.2, 4.2, .42)]; bloc(A, 'pierre', 8.9, .2, .6, (0, 9.25, 0), PI2); [bloc(A, 'pierre', .55, 9.2, .5, (x, 4.6, .12), ND) for x in (-4.35, -1.5, 1.5, 4.35)]
    bloc(A, 'pierre', 8.8, 8, .2, (0, 4, -.62), '#c8b692')
for s in (-1, 1):
    with A.at((s * 2.85, 0, 5.1)): quatre(A, 3.1, 3.4, lambda w: (mur(A, 'pierre', -w / 2, w / 2, 0, 13.4, [(x - .42, x + .42, 9.9, 12.8) for x in (-.62, .62)], .35, ND), [vitrage(A, x - .42, x + .42, 9.9, 12.8, -.3, 11) for x in (-.62, .62)], [bloc(A, 'pierre', .3, 13.4, .3, (x, 6.7, .02), PI2) for x in (-w / 2, w / 2)])); ceinture(A, 'pierre', [(0, 13.1), (.2, 13.25), (.24, 13.45), (.05, 13.5), (.05, 13.9), (-.1, 13.9), (-.1, 13.5), (-1.5, 13.5)], 3.1, 3.4, PI2)
A = ici('pyramide', 230); h, e = 5.6, 3.82
for q in range(4):
    with A.at((0, 0, 0), q * PI / 2):
        A.add('vitre', [(-e, .1, e), (e, .1, e), (0, h, 0)], [[0, 1, 2]], '#7fb2d0', jit=0); P = lambda x, k: (x * e * (1 - k), .1 + k * (h - .1), e * (1 - k) + .02); poutre(A, P(1, 0), (0, h, 0), .1, c='#e8ecee')
        for k in np.arange(0, .95, 1 / 9): poutre(A, P(-1, k), P(1, k), .045, c='#e8ecee')
        for x in np.arange(-8, 9, 2) / 9: poutre(A, P(x, 0), ((x + (1 - abs(x))) * e * 0 + (x + 1) / 2 * 0 + mix(x, 1, .5) * e * (1 - (1 - x) / 2), .1 + (1 - x) / 2 * (h - .1), e * (1 - (1 - x) / 2) + .02), .035, c='#e8ecee'); poutre(A, P(x, 0), (mix(x, -1, .5) * e * (1 - (1 + x) / 2), .1 + (1 + x) / 2 * (h - .1), e * (1 - (1 + x) / 2) + .02), .035, c='#e8ecee')
bloc(A, 'pierre', 8.6, .24, 8.6, (0, .02, 0), PI2)
for x in (-6.4, 6.4): bloc(A, 'pierre', 3.4, .5, 6.4, (x, .2, 1), PI2); bloc(A, 'vitre', 3.0, .1, 6.0, (x, .45, 1), '#3f8fb0'); A.lathe('vitre', [(1.2, .4), (.0005, 1.7)], 4, (x, 0, 1), '#7fb2d0', r=(0, PI / 4, 0), jit=0)
with A.at((0, 0, -8.4)):  # une aile du palais
    w, d = 17, 3.6; quatre(A, w, d, lambda w: (lambda X: (mur(A, 'pierre', -w / 2, w / 2, 0, 5.2, [(x - .36, x + .36, y, y + g) for x in X for y, g in ((.4, 1.5), (2.8, 1.5))], .2, PI_), [vitrage(A, x - .36, x + .36, y, y + g, -.15) for x in X for y, g in ((.4, 1.5), (2.8, 1.5))], [tour(A, 'pierre', [(.12, 2.5), (.1, 4.5), (.16, 4.7)], (x + .68, 0, .08), PI2, 6) for x in X[:-1]]))(np.linspace(-w / 2 + .8, w / 2 - .8, max(2, round(w / 1.36))))); ceinture(A, 'pierre', [(0, 2.2), (.12, 2.28), (.12, 2.45), (0, 2.5)], w, d, PI2); ceinture(A, 'pierre', [(0, 4.8), (.2, 4.95), (.24, 5.2), (-.05, 5.25)], w, d, PI2)
    for s in (0, 1):
        with A.at((0, 0, 0), s * PI): pan(A, [(-w / 2, 5.25, d / 2), (w / 2, 5.25, d / 2), (w / 2 - .6, 6.9, .4), (-w / 2 + .6, 6.9, .4)], ARD); pan(A, [(w / 2, 5.25, d / 2), (w / 2, 5.25, -d / 2), (w / 2 - .6, 6.9, -.4), (w / 2 - .6, 6.9, .4)], ARD)
    bloc(A, 'zinc', w - 1.2, .06, .8, (0, 6.9, 0), ZI); quatre(A, 4.2, 4.6, lambda w: (mur(A, 'pierre', -w / 2, w / 2, 0, 6.4, [(-.7, .7, 0, 2.2), (-.45, .45, 3.0, 4.6)], .3, PI_), vitrage(A, -.7, .7, 0, 2.2, -.25, 10), vitrage(A, -.45, .45, 3, 4.6, -.25))); ceinture(A, 'pierre', [(0, 6.1), (.24, 6.3), (.26, 6.5), (-.05, 6.55)], 4.2, 4.6, PI2); A.lathe('zinc', [(3.0, 6.5), (2.9, 7.4), (2.3, 8.7), (1.5, 9.3), (.0005, 9.4)], 4, (0, 0, 0), ARD, r=(0, PI / 4, 0), jit=0)
A = ici('roue', 231); BC = '#f4f5f6'
for z in (-.8, .8):
    for r in (8.2, 7.5): A.tube('fer', [(math.cos(a) * r, 10 + math.sin(a) * r, z) for a in np.linspace(0, TAU, 61)], .09, 5, 1, BC, cap=False, jit=0)
    for i in range(48): a, b = i / 48 * TAU, (i + 1) / 48 * TAU; r, q = (8.2, 7.5) if i % 2 else (7.5, 8.2); poutre(A, (math.cos(a) * r, 10 + math.sin(a) * r, z), (math.cos(b) * q, 10 + math.sin(b) * q, z), .06, c=BC)
    for i in range(24): a = i / 24 * TAU; poutre(A, (math.cos(a + .12) * .6, 10 + math.sin(a + .12) * .6, z * .8), (math.cos(a) * 7.5, 10 + math.sin(a) * 7.5, z), .045, c='#c9ced2'); poutre(A, (math.cos(a) * 8.2, 10 + math.sin(a) * 8.2, -z), (math.cos(a) * 8.2, 10 + math.sin(a) * 8.2, z), .06, c=BC) if z > 0 else None
    for s in (-1, 1):
        for d in (-.35, .35): poutre(A, (s * 4.4 + d, 0, z * 2.6), (d * .3, 10, z * 1.7), .2, c=BC)
        [poutre(A, (s * 4.4 * (1 - k) + d, 10 * k, z * mix(2.6, 1.7, k)), (s * 4.4 * (1 - k - .1) - d, 10 * (k + .1), z * mix(2.6, 1.7, k + .1)), .08, c='#c9ced2') for k in np.arange(0, .9, .1) for d in (-.35,)]
    poutre(A, (-3.3, 2.5, z * 2.38), (3.3, 2.5, z * 2.38), .16, c=BC)
A.cyl('fer', .62, .62, 3.4, (0, 10, 0), 20, (PI / 2, 0, 0), .1, tint='#d3202c', jit=0)
for i in range(24):
    a = i / 24 * TAU; x, y = math.cos(a) * 8.2, 10 + math.sin(a) * 8.2 - .75; c = ('#d3202c', '#1b57b8', '#f2b632', '#f4f5f6')[i % 4]
    with A.at((x, y, 0)): rond(A, 'laque', 1.0, .42, 1.1, (0, -.38, 0), c, .12); bloc(A, 'vitre', .92, .5, 1.02, (0, .05, 0), '#86b4d0'); rond(A, 'laque', 1.04, .16, 1.14, (0, .36, 0), c, .07); poutre(A, (0, .4, 0), (0, .75, 0), .08, c=BC)
bloc(A, 'beton', 11, .35, 7, (0, .1, 0), '#d0cabd'); bloc(A, 'laque', 2.4, 1.7, 1.6, (3.8, 1.1, 3.4), '#1b57b8'); bloc(A, 'toile', 2.8, .12, 2.1, (3.8, 2.02, 3.5), '#f4efe2')
A = ici('pont', 232)  # pont Alexandre-III : arches d'acier, balustrades, pylônes dorés ; l'eau est à y = -1,1
bloc(A, 'beton', 5, .3, 26, (0, 2.0, 0), '#b8b2a6'); xs = np.linspace(-12.6, 12.6, 25)
for s in (-1, 1):
    with A.at((s * 2.6, 0, 0), s * PI / 2):
        [bloc(A, 'pierre', 26, .3, .3, (0, 2.0, -.1), PI2)]
        for cx in (-8.4, 0, 8.4): arche(A, 'fer', cx - 4.2, cx + 4.2, -1.3, 1.9, cx, 3.6, -.6, .3, '#5f7f76', z=-.12, n=14, ry=2.1); arc_(A, 'fer', cx, -.6, 3.6, .16, .1, -.1, '#8fb0a4', n=14, ry=2.1); [bloc(A, 'or', .3, .3, .12, (cx + x, 1.5, -.04), OR) for x in (-3.6, 0, 3.6)]
        for cx in (-4.2, 4.2): bloc(A, 'pierre', 1.3, 3.4, .5, (cx, .4, .1), PI_); A.lathe('pierre', [(.6, -1.4), (.6, .8), (.0005, 1.1)], 10, (cx, 0, .1), PI2, jit=0)
        balustrade(A, (-12.6, 2.15, 0), (12.6, 2.15, 0), .56, .42)
        for x in np.linspace(-9, 9, 7): bloc(A, 'pierre', .36, .7, .36, (x, 2.5, 0), PI2); tour(A, 'fer', [(.12, 2.8), (.05, 2.95), (.04, 4.0), (.08, 4.05)], (x, 0, 0), '#2f4a3f', 7); [(poutre(A, (x, 4.0, 0), (x + d, 4.12, 0), .04, c='#2f4a3f'), A.ball('eclat', .11, (x + d, 4.25, 0), n=7, tint='#fff0c8', jit=0)) for d in (-.3, .3)]; A.ball('eclat', .13, (x, 4.3, 0), n=7, tint='#fff0c8', jit=0)
for s in (-1, 1):
    for z in (-12.6, 12.6): bloc(A, 'pierre', 1.2, 2.4, 1.2, (s * 2.7, 1.2, z), PI2); bloc(A, 'pierre', .9, 4.2, .9, (s * 2.7, 4.2, z), PI_); ceinture(A, 'pierre', [(0, 6.1), (.2, 6.25), (.24, 6.45), (0, 6.5)], .9, .9, PI2, (s * 2.7, 0, z)); bloc(A, 'pierre', .9, .1, .9, (s * 2.7, 6.45, z), PI2); statue(A, (s * 2.7, 6.5, z), 1.6, OR, 'or'); A.tube('or', [(s * 2.7 - .5, 6.8, z), (s * 2.7 - .1, 7.3, z), (s * 2.7 + .6, 7.2, z)], [.12, .2, .1], 7, 4, OR, jit=0)
for s in (0, 1):
    with A.at((0, 0, 0), s * PI): V = [(-2.6, 2.16, 13), (2.6, 2.16, 13), (2.6, .9, 20), (-2.6, .9, 20)]; A.add('beton', V + [(-2.6, .6, 13), (2.6, .6, 13)], [[3, 2, 1, 0], [1, 2, 5], [0, 4, 3]], '#b8b2a6', monde(A, V + [(-2.6, .6, 13), (2.6, .6, 13)], [[3, 2, 1, 0], [1, 2, 5], [0, 4, 3]], 'beton'), jit=0)
A = ici('bateau', 233)  # bateau-mouche
V = []; X = np.linspace(-1, 1, 13); L_ = lambda x: 1.6 * (1 - max(0, abs(x) - .55) ** 2 * (4.6 if x > 0 else 2.2)); S_ = [[(x * 5.6, .95 + max(0, x - .5) * .5, s * L_(x)) for x in X] for s in (1, -1)]; B_ = [[(x * 5.3, -.15, s * L_(x) * .8) for x in X] for s in (1, -1)]
for k, s in ((0, 1), (1, -1)): VV = B_[k] + S_[k]; F = [[i, i + 1, i + 14, i + 13] for i in range(12)]; A.add('laque', VV, F if s > 0 else [f[::-1] for f in F], '#f6f7f8', jit=0); VV = [(x, y - .3, z * 1.015) for x, y, z in S_[k]] + [(x, y - .12, z * 1.015) for x, y, z in S_[k]]; A.add('laque', VV, F if s > 0 else [f[::-1] for f in F], '#1b57b8', jit=0); A.tube('mat', [(x, y + .02, z) for x, y, z in S_[k]], .07, 6, 1, '#8a5a32', jit=0)
VV = S_[0] + S_[1]; A.add('parquet', [(x, .86, z) for x, y, z in VV], [[i, i + 1, i + 14, i + 13] for i in range(12)], '#ffffff', monde(A, [(x, .86, z) for x, y, z in VV], [[i, i + 1, i + 14, i + 13] for i in range(12)], 'parquet'), jit=0)
for y, r in ((0, 1.25),): A.tube('vitre', [(-3.4, .95, 0), (0, .95, 0), (2.9, .95, 0)], [1.18, 1.18, 1.18], 14, 1, '#7fb6d6', jit=0)
[A.tube('fer', [(x, .9, -1.2), (x, 1.75, -.86), (x, 2.13, 0), (x, 1.75, .86), (x, .9, 1.2)], .04, 5, 3, '#eef0f2', jit=0) for x in np.linspace(-3.4, 2.9, 10)]; poutre(A, (-3.4, 2.16, 0), (2.9, 2.16, 0), .1, c='#eef0f2'); [bloc(A, 'mat', .28, .3, .34, (-5.0 + i * .45, 1.0, z), '#f08a24') for i in range(3) for z in (-.7, -.25, .25, .7)]; rond(A, 'laque', .9, .8, 1.3, (3.6, 1.3, 0), '#f6f7f8', .1); bloc(A, 'vitre', .1, .4, 1.1, (4.08, 1.45, 0), '#2f4a60'); poutre(A, (-5.4, 1, 0), (-5.6, 2.3, 0), .04, c='#d8dade'); [bloc(A, 'toile', .28, .42, .02, (-5.75 - i * .28, 2.05, 0), c) for i, c in enumerate(('#1b3f9c', '#f7f4ec', '#d3202c'))]
A = ici('montgolfiere', 234); PRF = [(.62, -3.1), (.95, -2.6), (1.65, -1.7), (2.5, -.3), (2.92, 1.1), (2.72, 2.3), (1.95, 3.15), (.9, 3.55), (.0005, 3.62)]; t = np.linspace(0, len(PRF) - 1, 27); q = np.array(PRF); r_ = np.interp(t, range(len(PRF)), q[:, 0]); y_ = np.interp(t, range(len(PRF)), q[:, 1])
r_ = np.convolve(np.pad(r_, 1, 'edge'), [.25, .5, .25], 'valid'); y_ = np.convolve(np.pad(y_, 1, 'edge'), [.25, .5, .25], 'valid'); r_[-1] = .0005; n = 72; V = []; C = []; CO = [lin(c) for c in ('#d3202c', '#f7f2e4', '#f2a81e', '#f7f2e4', '#1b57b8', '#f7f2e4')]
for j in range(27):
    for i in range(n): f = (i % 6) / 6; b = 1 + .035 * math.sin(f * PI); a = i / n * TAU; V.append((math.sin(a) * r_[j] * b, y_[j], math.cos(a) * r_[j] * b)); C.append(CO[(i // 6) % 6] if not 15 < j < 18 else lin('#f2b632'))
A.add('toile', V, [[j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i] for j in range(26) for i in range(n)], np.array(C), jit=0)
[bloc(A, 'mat', 1.12, .15, 1.12, (0, -5.28 + k * .16, 0), lin('#9a6a3c') * (.8 + .4 * (k % 2))) for k in range(6)]; A.box('mat', 1.24, .12, 1.24, (0, -4.36, 0), b=.05, tint='#5a3418', jit=0); [poutre(A, (sx * .52, -4.4, sz * .52), (sx * .44, -2.95, sz * .44), .035, c='#3a2a1c') for sx in (-1, 1) for sz in (-1, 1)]; [poutre(A, (sx * .25, -3.7, 0), (0, -3.7, 0), .06, c='#8d9196') for sx in (-1, 1)]; A.lathe('eclat', [(.09, 0), (.13, .2), (.0005, .7)], 8, (0, -3.62, 0), '#ffb04a', jit=0)

# ---------- Cuisson et export ----------
FIN = open(os.path.join(ICI, 'avenue_rue.py'), encoding='utf8').read(); FIN = FIN[FIN.index('# ---------- Matières de cuisson'):]
FIN = FIN.replace("'lueur'", "'eclat'").replace("'public', 'brume3d', 'avenue'", "'public', 'brume3d', 'paris'").replace("exporter(objs,", "objs = [o for o in objs]\nexporter(objs,").replace("if n.startswith('imm'): ecran_(cx, cy, 60, 22, 4, 0, 11, 30)", "if n[:3] in ('imm', 'loi'): [ecran_(cx, cy, 40, 7.5, 3, 0, 3.7, s * 8.4) for s in (-1, 1)]").replace("-.08 if n != 'toit' else -.2", "{'tour': SOL - .06, 'toit': -30, 'montgolfiere': -20, 'pont': -1.2, 'bateau': -.2}.get(n, -.06)")
FIN = FIN.replace("ecran_(cx, cy, 70, .1, 70,", "ecran_(cx, cy, 90, .1, 90,")
exec(FIN)
