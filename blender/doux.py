# Brumebourg version « pâte à modeler » : volumes ronds, peu de détails, couleurs franches. Tout est original.
from decor import *
CREME, LILAS, PIERRE, OMBRE, BOISF, OR, NOIR, ROSE = '#fff0dc', '#bd92ec', '#efe6fb', '#b9a6e2', '#8a4f38', '#ffc234', '#4a4580', '#ef5f86'

BLEU, ROUGE, PRUNE, VERT, TURQ = '#4a78ea', '#f0604a', '#9a5fd6', '#4fb861', '#25b9b0'
def fonce(c, k=.62): return lin(c) * k

def lanterne(A, p, s=1, power=26):
    with A.at(p, 0, s): A.lathe('uni', [(.0005, .5), (.05, .48), (.08, .4), (.27, .24), (.29, .18), (.24, .14), (.0005, .14)], 20, tint=NOIR, sub=2, jit=0); A.lathe('uni', [(.0005, -.27), (.13, -.27), (.2, -.2), (.18, -.13), (.0005, -.12)], 20, tint=NOIR, sub=2, jit=0); A.lathe('lumiere', [(.0005, -.14), (.15, -.13), (.205, .02), (.18, .15), (.0005, .15)], 20, tint='#ffc64a', sub=2, jit=0)
    A.light(p, power * s, r=.2 * s)
def verre(A, contour, p=(0, 0, 0), haut=1.0):
    V = [(0, haut * .45, .03)] + [(x, y, .03) for x, y in contour]; A.add('lumiere', [np.add(v, p) for v in V], [[0, i + 1, (i + 1) % len(contour) + 1] for i in range(len(contour))], np.array([lin('#ffd85e') * 1.1] + [lin('#ff9f2c') * .95] * len(contour)), jit=0)
def fenetre(A, p, ry=0, w=1, h=1.5, rond=True, cadre=CREME, power=0, appui=True):
    """vitrage, gros cadre rond d'un seul tenant, une croix épaisse, un appui dodu"""
    with A.at(p, ry):
        R = w / 2; sh = arc(w, h, 16) if rond else [(-R, 0), (R, 0), (R, h), (-R, h)]; H = h + (R if rond else 0); verre(A, sh, haut=H); e = .115
        pts = [(-R - .04, -.02, .08)] + ([(-R - .04, h * .5, .08), (-R - .04, h, .08)] + [(math.cos(a) * (R + .04), h + math.sin(a) * (R + .04), .08) for a in np.linspace(PI, 0, 11)[1:-1]] + [(R + .04, h, .08), (R + .04, h * .5, .08)] if rond else [(-R - .04, h - .12, .08), (-R + .06, h + .04, .08), (R - .06, h + .04, .08), (R + .04, h - .12, .08)]) + [(R + .04, -.02, .08)]
        A.tube('uni', pts, e, 12, 4, cadre, jit=0); A.box('uni', .1, H, .12, (0, H / 2, .07), b=.05, tint=cadre, seg=3, jit=0); A.box('uni', w, .1, .12, (0, h * .62, .07), b=.05, tint=cadre, seg=3, jit=0)
        if appui: A.box('uni', w + .62, .26, .5, (0, -.12, .16), b=.12, seg=3, tint=PIERRE, jit=0)
        if power: A.light((0, H * .5, .8), power, r=.4)
def pan(A, a, b, c, d, ep=.24, tint=BLEU, creux=.0, rang=.725):
    a, b, c, d = (np.array(x, float) for x in (a, b, c, d)); L = np.linalg.norm((a + b) / 2 - (c + d) / 2); n = np.cross(b - a, d - a); n /= np.linalg.norm(n); R = max(2, round(L / rang)); W = max(np.linalg.norm(b - a), np.linalg.norm(c - d)); nu = max(3, round(W / .36)); k = UV['tuiles']; o = A.r.integers(0, 4, 2) / 4.; S = 5
    pt = lambda u, v: (a + (b - a) * u) * (1 - v) + (d + (c - d) * u) * v - n * creux * math.sin(v * PI); V = []; U = []; F = []
    prof = [(0, -.06), (-.03, .03), (0, .13), (.12, .16), (.5, .1), (1, .0)] # chaque rang est un bourrelet
    for r in range(R):
        i0 = len(V); s = nu + 1
        for lv, up in prof:
            for i in range(s): u = i / nu; v = (r + lv) / R; w = np.linalg.norm((a + (b - a) * u) * (1 - v) + (d + (c - d) * u) * v - (a * (1 - v) + d * v)); V.append(pt(u, v) + n * (up - .035 * abs(math.sin((w / k * 4 + (r % 2) * .5) * PI)) ** .5 * 0)); U.append((w / k + o[0], (r + max(.03, lv)) / 4 + o[1]))
        F += [[i0 + q * s + i, i0 + q * s + i + 1, i0 + (q + 1) * s + i + 1, i0 + (q + 1) * s + i] for q in range(S) for i in range(nu)]
    U = np.array(U); A.add('tuiles', V, F, tint, [U[q] for q in F], jit=.0); m = 8; w1 = lambda u, v: pt(u, v) - n * ep
    A.grid('uni', w1, nu, m, BOISF, flip=True, jit=0); [A.grid('uni', lambda u, v, x=x: pt(x, v) * (1 - u) + w1(x, v) * u, 1, m, BOISF, flip=x == 1, jit=0) for x in (0, 1)]; A.grid('uni', lambda u, v: w1(u, 0) * (1 - v) + pt(u, 0) * v, nu, 1, BOISF, jit=0)
def boudin(A, pts, r=.16, tint=CREME, sub=5): A.tube('uni', [tuple(p) for p in pts], r, 14, sub, tint, jit=0); [A.ball('uni', r * 1.02, tuple(pts[i]), tint=tint, n=14, jit=0) for i in (0, -1)]
def epi(A, p, s=1): A.lathe('uni', [(.0005, 0), (.2, 0), (.2, .08), (.07, .2), (.08, .3), (.22, .46), (.24, .6), (.16, .76), (.05, .92), (.0005, 1.0)], 20, p, OR, sub=3, s=s, jit=0)
def fronton(A, w, h, y, z, tint):
    """remplit les deux pignons d'une petite cabane (z : de part et d'autre du centre)"""
    for s in (-1, 1):
        V = np.array([(-w / 2, y, s * z), (w / 2, y, s * z), (0, y + h, s * z)]); A.add('uni', V, [[0, 1, 2] if s > 0 else [0, 2, 1]], tint, jit=0)
def pignon(A, w, d, h, y, z=0, over=.5, avant=.45, tint=BLEU, galbe=.14, rive=CREME, r=.17):
    W = w / 2 + over; y0 = y - over * h / (w / 2) * .75; f, b = z + d / 2 + avant, z - d / 2 - avant; top = y + h; L = np.array((-W, top - y0)) / math.hypot(W, top - y0); nx, ny = L[1], -L[0]
    pan(A, (W, y0, f), (W, y0, b), (0, top, b), (0, top, f), creux=galbe, tint=tint); pan(A, (-W, y0, b), (-W, y0, f), (0, top, f), (0, top, b), creux=galbe, tint=tint); boudin(A, [(0, top + .1, b), (0, top + .1, f)], .22, fonce(tint), 2)
    for zz in (f, b): boudin(A, [(s * W * (1 - t) - s * nx * galbe * math.sin(t * PI), y0 + (top - y0) * t - ny * galbe * math.sin(t * PI) + .0, zz) for s, ts in ((-1, np.linspace(-.02, 1, 7)), (1, np.linspace(1, -.02, 7)[1:])) for t in ts], r, rive, 3)
def cheminee(A, p, h=2.6, w=.95):
    with A.at(p, 0, 1, 0, .04): A.box('mur', w, h, w, (0, h / 2, 0), b=.14, seg=3, tint='#ffffff', jit=0); A.box('uni', w + .36, .34, w + .36, (0, h, 0), b=.15, seg=3, tint=PIERRE, jit=0); A.lathe('uni', [(.0005, 0), (.24, 0), (.2, .3), (.27, .42), (.22, .5), (.15, .48), (.13, .3), (.0005, .3)], 18, (0, h + .12, 0), '#ff8a5c', sub=2, jit=0)
def briques(A, pts, z, ry=0): # quelques briques dodues qui dépassent de l'enduit, par petits groupes
    for x, y in pts:
        for dx, dy, w in ((0, 0, .62), (.68, .02, .5), (.3, .36, .6)): A.box('uni', w, .29, .16, (x + dx, y + dy, z), b=.075, seg=3, tint='#b792e4', jit=.03)
def bloc(A, w, h, d, p, tint, pig=0):
    x, y, z = p; paroi(A, 'platre', w, h, (x, y, z + d / 2), 0, tint, .45, pig, .86); [paroi(A, 'platre', d, h, (x + s * w / 2, y, z), s * PI / 2, tint, .45, 0, .86) for s in (-1, 1)]
    [boudin(A, [(x + s * w / 2, y, z + d / 2), (x + s * w / 2, y + h, z + d / 2)], .16, tint, 8) for s in (-1, 1)]
def porte(A, p, w=1.6, h=1.8, tint='#ff7d62'):
    with A.at(p):
        for i in range(3): x = -w / 2 + (i + .5) * w / 3; top = h + math.sqrt(max(0, (w / 2) ** 2 - x * x)); A.box('uni', w / 3 - .02, top, .16, (x, top / 2, .03), b=.07, seg=3, tint=tint, jit=.02)
        boudin(A, [(-w / 2 - .1, 0, .1), (-w / 2 - .1, h * .5, .1), (-w / 2 - .1, h, .1)] + [(math.cos(a) * (w / 2 + .1), h + math.sin(a) * (w / 2 + .1), .1) for a in np.linspace(PI, 0, 11)[1:-1]] + [(w / 2 + .1, h, .1), (w / 2 + .1, h * .5, .1), (w / 2 + .1, 0, .1)], .2, CREME, 4); A.ball('uni', .11, (w * .26, h * .52, .2), tint=OR, jit=0); A.ball('lumiere', .2, (0, h * 1.12, .1), (1, 1, .4), tint='#ffd45a', jit=0)
def feuille(A, base, d, L, w, tint, courbe=.5, pli=.18, mat='uni', K=7):
    """feuille charnue : épaisse, bombée, bout rond"""
    d = Vector(d).normalized(); side = d.cross(Vector((0, 1, 0))); side = side.normalized() if side.length > .05 else Vector((1, 0, 0)); V = []; C = []; c0 = lin(tint)
    for j in range(K + 1):
        t = j / K; c = Vector(base) + d * L * t + Vector((0, -courbe * L * t * t, 0)); ww = w * math.sin(min(1, t * .86 + .1) * PI) ** .75 * (1 - t ** 7 * .95); T = (d + Vector((0, -2 * courbe * t, 0))).normalized(); up = side.cross(T).normalized()
        for a in range(8): q = a / 8 * TAU; V.append(tuple(c + side * math.cos(q) * ww + up * (math.sin(q) * ww * .26 + abs(math.cos(q)) * ww * pli))); C.append(c0 * (.78 + .42 * t))
    A.add(mat, V, [[j * 8 + i, j * 8 + (i + 1) % 8, (j + 1) * 8 + (i + 1) % 8, (j + 1) * 8 + i] for j in range(K) for i in range(8)] + [list(range(8))[::-1], [K * 8 + i for i in range(8)]], np.array(C), jit=.04)
VERTS = ('#3fbf4e', '#56cf4f', '#35b065')
def touffe(A, p, s=1, n=6):
    c = VERTS[A.r.integers(3)]; o = A.r.random() * 6
    with A.at(p, o, s): [feuille(A, (0, .02, 0), (math.cos(i / n * TAU), .75 + .35 * (i % 2), math.sin(i / n * TAU)), .62, .11, c, .55, K=4) for i in range(n)]
def fleur(A, p, s=1, tint='#ff6fa0'):
    with A.at(p, A.r.random() * 6, s, .25):
        A.tube('uni', [(0, 0, 0), (.02, .2, 0), (0, .36, 0)], .03, 7, 2, '#3fb04a', jit=0); [feuille(A, (0, .05, 0), (math.cos(a), .3, math.sin(a)), .26, .06, '#4cc650', .3, K=4) for a in (.5, 3.5)]
        for i in range(5): a = i / 5 * TAU; A.ball('uni', .135, (math.cos(a) * .15, .385, math.sin(a) * .15), (1, .42, 1), 9, tint=tint, jit=0)
        A.ball('uni', .1, (0, .42, 0), (1, .7, 1), 12, tint='#ffe04a', jit=0)
def buisson(A, p, r=.9, fruit='#ff5a4a'):
    with A.at(p, A.r.random() * 6, r):
        B = [(0, .55, 0, .72), (.62, .38, .12, .5), (-.6, .4, .1, .52), (.1, .36, .58, .5), (-.1, .4, -.5, .5)]
        for x, y, z, k in B:
            A.ball('uni', k, (x, y, z), (1, .92, 1), 16, tint='#2f9d50', jit=0)
            for i in range(int(24 * k)): # grosses feuilles couchées sur la boule
                t = math.acos(1 - 1.25 * (i + .5) / (24 * k)); a = i * 2.4; n = Vector((math.sin(t) * math.cos(a), math.cos(t), math.sin(t) * math.sin(a))); q = Vector((x, y, z)) + n * k * .93; feuille(A, tuple(q), n + Vector((math.cos(a) * .9, .1, math.sin(a) * .9)), .4, .15, ('#4fc956', '#66d95a', '#3fb958')[i % 3], .5, K=3)
        for i in range(5): a = i * 1.35 + .3; A.ball('uni', .1, (math.cos(a) * .72, .72 + .22 * math.sin(i * 2.1), math.sin(a) * .66), n=8, tint=fruit, jit=0)
def lierre(A, fn, nrm, n, size=.2):
    for i in range(max(5, n // 16)): u, v = A.r.random(2); q = np.array(fn(u, v)) + np.array(nrm) * .06; feuille(A, tuple(q), (A.r.normal(0, .5) + nrm[0] * .7, -.7, nrm[2] * .7), .42, .15, ('#4fc956', '#62d458', '#39b05e')[i % 3], .1, K=4)
def sapin(A, p, s=1, q=1.0):
    """quatre cloches festonnées empilées, comme modelées à la main"""
    R = A.r; n = int(40 * q); fe = 8; base = lin(['#1fa07a', '#27ad74', '#1a9384'][R.integers(3)]); clair = lin('#7fe39a')
    with A.at(p, R.random() * 6, s, R.normal(0, .03), R.normal(0, .03)):
        A.lathe('uni', [(.0005, -.3), (.5, -.3), (.36, .2), (.3, 1.6), (.0005, 1.6)], 14, tint='#9a5b3c', sub=2, jit=0)
        for t in range(4):
            r = 2.35 * (1 - t * .215); y = 1.15 + t * 1.62; h = 2.75 - t * .22; V = []; C = []; prof = [(.0, .3), (.55, .16), (.86, .0), (1.0, .02), (.97, .14), (.78, .38), (.52, .66), (.27, .9), (.1, 1.0), (.0, 1.02)]
            P = []
            for j in range(len(prof) - 1): P += [(mix(prof[j][0], prof[j + 1][0], k / 2), mix(prof[j][1], prof[j + 1][1], k / 2)) for k in range(2 if q > .9 else 1)]
            P.append(prof[-1]); m = len(P)
            for a, b in P:
                for i in range(n): w = i / n * TAU; f = abs(math.cos(w * fe / 2 + t)) ** .6; bas = ss(.55, 1, a); V.append((math.sin(w) * (r * a * (1 - .1 * bas * (1 - f)) + .0005), y + h * b - .22 * bas * f * r * .5, math.cos(w) * (r * a * (1 - .1 * bas * (1 - f)) + .0005))); C.append(base * (.62 + .5 * b) if j < 0 else (base + (clair - base) * (.5 * bas * f * (b > .015 or a > .95) + .12 * t)) * (.8 + .25 * b))
            A.add('uni', V, [[j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i] for j in range(m - 1) for i in range(n)], np.array(C), jit=.03)
def arbre_mort(A, p, s=1, ry=0): # tronc tordu et feuillage rond d'automne
    with A.at(p, ry, s):
        T = '#8d6bb0'; A.tube('uni', [(0, -.1, 0), (.1, 1.1, 0), (-.12, 2.2, .1), (.15, 3.2, 0)], [.52, .34, .28, .2], 16, 6, T, jit=0); [A.tube('uni', [(math.cos(a) * .15, .5, math.sin(a) * .15), (math.cos(a) * .55, .12, math.sin(a) * .55), (math.cos(a) * .95, -.08, math.sin(a) * .95)], [.26, .19, .08], 12, 5, T, jit=0) for a in np.arange(6) / 6 * TAU]
        for a, y, L in ((.4, 1.9, 1.5), (2.7, 2.2, 1.6), (4.4, 2.5, 1.2)): e = (math.cos(a) * L, y + 1.25, math.sin(a) * L * .7); A.tube('uni', [(0, y, 0), (math.cos(a) * L * .55, y + .4, math.sin(a) * L * .4), e], [.2, .15, .1], 12, 5, T, jit=0); A.ball('uni', .82, (e[0], e[1] + .35, e[2]), (1.1, .86, 1), 24, tint='#ff9340', jit=.05); A.ball('uni', .5, (e[0] + .5, e[1] + .15, e[2] + .3), (1.1, .86, 1), 20, tint='#ffab4a', jit=.05)
        A.ball('uni', 1.0, (.1, 3.9, 0), (1.15, .86, 1), 26, tint='#ffa143', jit=0); A.ball('uni', .6, (-.65, 3.65, .45), (1.1, .86, 1), 20, tint='#ff8a3d', jit=0)
def rocher(A, p, r=.7):
    with A.at(p, A.r.random() * 6, r): A.ball('uni', .75, (0, .3, 0), (1.2, .85, 1), 24, tint='#cfc3ea', jit=.03); A.ball('uni', .45, (.75, .15, .25), (1.1, .85, 1), 20, tint='#bfb1e2', jit=.03)
def reverbere(A, p, ry=0, power=55):
    with A.at(p, ry): A.lathe('uni', [(.0005, 0), (.42, 0), (.44, .14), (.3, .34), (.15, .46), (.11, .8), (.1, 2.9), (.0005, 3.0)], 18, tint=NOIR, sub=3, jit=0); A.tube('uni', [(0, 2.8, 0), (.05, 3.35, 0), (.42, 3.62, 0), (.8, 3.45, 0), (.84, 3.2, 0)], .09, 12, 6, NOIR, jit=0); lanterne(A, (.84, 2.72, 0), 1.5, power)
def fontaine(A, p):
    with A.at(p):
        A.lathe('uni', [(1.9, .0), (2.55, 0), (2.62, .35), (2.62, .6), (2.45, .78), (2.2, .78), (2.05, .6), (2.02, .3)], 44, tint=PIERRE, sub=3, jit=0); A.lathe('uni', [(2.1, .5), (.0005, .5)], 44, tint='#3fc8f0', jit=0); A.lathe('uni', [(.0005, .3), (.8, .3), (.7, .6), (.36, 1.0), (.4, 1.5), (.75, 1.8), (.7, 2.0), (.0005, 2.02)], 28, tint=PIERRE, sub=3, jit=0)
        with A.at((0, 3.3, 0)):
            for r, rx, rz in ((1.3, .35, 0), (1.1, 1.3, .5)): A.lathe('uni', [(r + math.cos(a) * .1, math.sin(a) * .1) for a in np.linspace(0, TAU, 11)], 48, tint=OR, r=(rx, 0, rz), jit=0)
            A.ball('lumiere', .5, tint='#ffd45a', n=24); A.light((0, 0, .8), 45, '#ffd070', .4); [A.ball('uni', .2, (math.cos(a) * 1.2, math.sin(a * 2) * .3, math.sin(a) * 1.1), tint=c, jit=0) for a, c in ((0.4, '#4fa8ff'), (2.6, '#ff6f7d'), (4.4, '#6fe08a'))]
def manoir(A):
    W, D, H = 14, 6.4, 6.9; F = D / 2
    A.box('mur', W + .9, 1.5, D + .9, (0, .35, 0), b=.25, seg=3, tint='#ffffff', jit=0); bloc(A, W, H + .1, D, (0, .8, 0), LILAS)
    for y in (4.25, H + .75): A.box('uni', W + .75, .42, D + .75, (0, y, 0), b=.2, seg=3, tint=PIERRE, jit=0)
    briques(A, ((-6.3, 1.5), (-3.9, 3.4), (3.3, 1.4), (-6.2, 6.4), (3.9, 6.6), (1.2, 4.75)), F + .02)
    X, Z, y0, xt, zt, yt = W / 2 + .95, F + .95, H + .7, W / 2 - 2.7, .55, H + 5.0; P = [(-X, y0, Z), (X, y0, Z), (X, y0, -Z), (-X, y0, -Z)]; Q = [(-xt, yt, zt), (xt, yt, zt), (xt, yt, -zt), (-xt, yt, -zt)]
    for i in range(4):
        j = (i + 1) % 4; pan(A, P[i], P[j], Q[j], Q[i], creux=.45); a, b = np.array(P[i], float), np.array(Q[i], float); boudin(A, [a + (b - a) * t + np.array([-np.sign(a[0]) * .28, -.3, -np.sign(a[2]) * .28]) * math.sin(t * PI) + (0, .1, 0) for t in np.linspace(0, 1, 7)], .2, fonce(BLEU), 3); boudin(A, [P[i], P[j]], .2, CREME, 6)
    A.box('uni', xt * 2 + .5, .32, zt * 2 + .5, (0, yt + .08, 0), b=.15, seg=3, tint=OR, jit=0); [epi(A, (x, yt + .2, 0), s) for x, s in ((-xt, 1.6), (0, 1.1), (xt, 1.6))]
    for x in (-4.85, -2.45, 2.75): fenetre(A, (x, 1.75, F), 0, 1.2, 1.3, power=26)
    for x in (-4.85, -2.45, 2.75): fenetre(A, (x, 5.2, F), 0, 1.2, 1.35, False, power=10)
    fenetre(A, (0, 5.1, F), 0, 1.5, 1.3, power=16)
    for x in (-3.55, 1.75): # lucarnes
        with A.at((x, H + 1.3, F - .1)): bloc(A, 1.8, 1.4, 2, (0, 0, -.8), LILAS, .95); pignon(A, 1.8, 2, 1.3, 1.35, -.8, .35, .3, galbe=.05, r=.13); fenetre(A, (0, .28, .22), 0, .85, .65, power=6)
    cheminee(A, (-5.6, H + 1.6, -.9), 4.1); cheminee(A, (3.6, H + 2.2, -1.7), 4, 1.05)
    with A.at((0, 0, F + 1.15)): # porche
        for i in range(4): A.box('uni', 4.9 - i * .4, .36, 3.0 - i * .5, (0, .05 + i * .25, .35 - i * .25), b=.14, seg=3, tint=PIERRE if i % 2 else '#dccff4', jit=0)
        for s in (-1, 1): A.lathe('uni', [(.0005, 0), (.48, 0), (.48, .2), (.3, .36), (.3, 1.4), (.28, 2.3), (.46, 2.6), (.46, 2.85), (.0005, 2.85)], 24, (s * 1.6, .95, .7), CREME, sub=3, jit=0); lanterne(A, (s * 2.45, 2.55, -.55), 1.35, 42); A.lathe('uni', [(.0005, 0), (.38, 0), (.6, .6), (.68, .78), (.55, .84), (.0005, .7)], 22, (s * 2.75, .05, 1.1), '#ff8a5c', sub=3, jit=0); buisson(A, (s * 2.75, .65, 1.1), .62, '#ff6fa0')
        A.box('uni', 4.5, .5, 2.7, (0, 4.0, -.1), b=.2, seg=3, tint=CREME, jit=0); pignon(A, 3.9, 2.3, 1.5, 4.3, -.1, .35, .3, BLEU, galbe=.05, r=.17); paroi(A, 'platre', 4.3, .1, (0, 4.2, 1.1), 0, LILAS, .4, 1.55)
        A.ball('uni', .27, (.32, 4.78, 1.32), (1, 1, .6), tint=OR, jit=0); [A.lathe('uni', [(.0005, -.8), (.05, -.7), (.12, 0), (.0005, .08)], 12, (-.02, 4.78 + (i - 1) * .16, 1.3), OR, r=(0, 0, -1.57 + (i - 1) * .16), sub=2, jit=0) for i in range(3)]
    porte(A, (0, 1.0, F + .02))
    with A.at((W / 2 + .75, 0, 1.5)): # aile au grand vitrail
        w, d, h = 5.8, 7.6, 5.4; f = d / 2; A.box('mur', w + .9, 1.5, d + .9, (0, .35, 0), b=.25, seg=3, tint='#ffffff', jit=0); bloc(A, w, h, d, (0, .8, 0), '#d8b8f2', 4.1); pignon(A, w, d, 4.5, h + .8, 0, .7, .5, galbe=.28, r=.24); epi(A, (0, h + 5.4, f + .4), 1.5); vitrail(A, (0, 1.9, f + .03), 3.2, 2.2); fenetre(A, (0, 7.0, f), 0, .95, .6, power=6); A.light((0, 3.4, f + 1.6), 90, '#ffc070', .8); briques(A, ((-2.6, 5.9), (1.75, 6.1), (-2.7, 1.3)), f + .02); [fenetre(A, (w / 2, 2.2, z), PI / 2, 1.1, 1.8, power=20) for z in (-1.8, .8)]
    with A.at((-W / 2 - 1.2, 0, 1.3)): # tour ronde, un peu ventrue
        A.lathe('mur', [(3.5, -.2), (3.45, .5), (3.2, 1.5)], 40, tint='#ffffff', sub=3, jit=0); A.lathe('platre', [(3.0, 1.4), (2.85, 3), (2.7, 5), (2.62, 7), (2.66, 9), (2.8, 11)], 44, tint='#d8b8f2', sub=5, jit=0)
        for y, r in ((1.6, 3.15), (6.9, 2.72), (11.2, 2.95)): A.lathe('uni', [(r + math.cos(a) * .24, math.sin(a) * .24) for a in np.linspace(-PI, PI, 13)], 44, (0, y, 0), PIERRE, jit=0)
        for a, y in ((.05, 3.6), (-.65, 8.2), (.55, 8.4), (-1.0, 3.8)): r = 2.85 if y < 6 else 2.68; fenetre(A, (math.sin(a) * r, y, math.cos(a) * r), a, 1.05, 1.2, power=15)
        for a, y in ((.8, 5.6), (-.35, 5.7), (.0, 7.6), (.9, 9.8), (-.9, 10)): [A.box('uni', w, .29, .2, (math.sin(a + da) * 2.68, y + dy, math.cos(a + da) * 2.68), (0, a + da, 0), b=.08, seg=3, tint='#b792e4', jit=.03) for da, dy, w in ((0, 0, .6), (.24, .02, .46), (.1, .36, .55))]
        A.lathe('uni', [(2.72, 0), (2.8, .35), (2.72, 1.0), (2.36, 1.9), (1.66, 2.6), (.85, 2.98), (.0005, 3.1)], 44, (0, 11.45, 0), '#25c9b0', sub=4, jit=0)
        for i in range(6): a = i / 6 * TAU + .5; A.tube('uni', [(math.sin(a) * r, 11.45 + y, math.cos(a) * r) for r, y in ((2.74, .05), (2.8, .4), (2.72, 1.05), (2.36, 1.95), (1.66, 2.64), (.85, 3.0), (.1, 3.12))], .11, 10, 3, OR, jit=0)
        A.lathe('uni', [(2.78 + math.cos(a) * .2, math.sin(a) * .2) for a in np.linspace(-PI, PI, 13)], 44, (0, 11.5, 0), OR, jit=0); epi(A, (0, 14.45, 0), 1.6)
        with A.at((0, 12.6, 1.9), 0, 1.15, -.62): A.lathe('uni', [(.0005, -.6), (.42, -.6), (.42, 1.2), (.52, 1.35), (.5, 1.9), (.62, 2.1), (.64, 2.5), (.5, 2.55), (.46, 2.3), (.0005, 2.3)], 28, tint='#ffb52e', r=(PI / 2, 0, 0), sub=2, jit=0); A.ball('lumiere', .47, (0, 0, 2.32), (1, 1, .3), tint='#7fe4ff')
        A.light((1.3, 13, 3.5), 25, '#ffc070', .3); lierre(A, lambda u, v: (math.sin(.35 + u * .6) * (3.0 - .1 * v), 1.7 + v * v * 4.5, math.cos(.35 + u * .6) * (3.0 - .1 * v)), (math.sin(.6), 0, math.cos(.6)), 480)
def vitrail(A, p, w, h):
    with A.at(p):
        R = w / 2; H = h + R; sh = arc(w, h, 24); n = len(sh); bleu, violet = lin('#4f7bff'), lin('#a65cff'); V = [(0, H * .5, .02)] + [(x, y, .02) for x, y in sh]; col = lambda y: (violet + (bleu - violet) * min(1, y / H)) * .8; A.add('lumiere', V, [[0, i + 1, (i + 1) % n + 1] for i in range(n)], np.array([col(H * .5)] + [col(y) for _, y in sh]), jit=0)
        etoile = [(math.cos(PI / 2 + i * PI / 5) * (.62 if i % 2 == 0 else .3), math.sin(PI / 2 + i * PI / 5) * (.62 if i % 2 == 0 else .3)) for i in range(10)]
        with A.at((.5, 2.55, .06)): A.add('lumiere', [(0, 0, .03)] + [(x, y, 0) for x, y in etoile], [[0, i + 1, (i + 1) % 10 + 1] for i in range(10)], '#ffd23f', jit=0)
        for i, (c, L) in enumerate((('#7fe9ff', 1.5), ('#ffffff', 1.9), ('#ff9fd0', 1.5))): o = (i - 1) * .3; A.add('lumiere', [(.2 + o * .7, 2.2 - o * .7, .05), (.02 + o * .7, 2.38 - o * .7, .05), (.1 - L * .75 + o * .5, 2.3 - L * .8 - o * .5, .05)], [[0, 1, 2]], c, jit=0)
        for x, y in ((-.9, 3.0), (-1.1, 1.7), (1.0, 1.3), (.2, .5), (-.5, .5)): A.ball('lumiere', .08, (x, y, .05), (1, 1, .3), 10, tint='#fff3c4', jit=0)
        boudin(A, [(-R - .08, 0, .12), (-R - .08, h * .5, .12), (-R - .08, h, .12)] + [(math.cos(a) * (R + .08), h + math.sin(a) * (R + .08), .12) for a in np.linspace(PI, 0, 13)[1:-1]] + [(R + .08, h, .12), (R + .08, h * .5, .12), (R + .08, 0, .12)], .24, CREME, 4); A.box('uni', w + 1.1, .4, .8, (0, -.15, .2), b=.18, seg=3, tint=PIERRE, jit=0)

# ---------- Le village et les lieux de la carte ----------
def chaumiere(A, toit=ROUGE, w=5.2, d=4.4, h=2.6, pic=2.9, mur='#ffe9cc', volet=TURQ, ch=1, pt='#d9704f'):
    F = d / 2; A.box('mur', w + .6, .9, d + .6, (0, .15, 0), b=.2, seg=3, jit=0); bloc(A, w, h, d, (0, .5, 0), mur, pic); pignon(A, w, d, pic + .3, h + .55, 0, .65, .5, toit, galbe=.18, r=.19)
    boudin(A, [(-w / 2, h + .5, F + .02), (w / 2, h + .5, F + .02)], .15, BOISF, 8); [boudin(A, [(s * w * .5, h + .5, F + .02), (s * w * .5, .55, F + .02)], .15, BOISF, 5) for s in (-1, 1)]
    porte(A, (-w * .22, .5, F + .04), 1.1, 1.3, pt); [A.box('uni', 1.9 - i * .4, .3, .9 - i * .3, (-w * .22, .08 + i * .22, F + .55 - i * .12), b=.12, seg=3, tint=PIERRE, jit=0) for i in (0, 1)]
    fenetre(A, (w * .25, 1.5, F), 0, .95, .85, False, power=12); [A.box('uni', .42, 1.15, .14, (w * .25 + s * .86, 1.95, F + .1), (0, -s * .12, 0), b=.06, seg=2, tint=volet, jit=0) for s in (-1, 1)]
    for i in range(5): A.ball('uni', .13, (w * .25 - .44 + i * .22, 1.5, F + .42), n=9, tint=('#ff6fa0', '#ffc02e', '#ffffff')[i % 3], jit=0)
    fenetre(A, (0, h + 1.15, F), 0, .7, .42, power=6, appui=False); [fenetre(A, (s * w / 2, 1.45, .2), s * PI / 2, .9, .8, power=8) for s in (-1, 1)]
    cheminee(A, (ch * w * .27, h + .9, -d * .2), 2.9, .85); lanterne(A, (-w * .22 + .98, 2.35, F + .42), 1.05, 26)
def moulin(A):
    A.lathe('mur', [(2.95, -.3), (2.9, .3), (2.62, 1.4), (2.5, 2.1)], 32, tint='#ffffff', sub=2, jit=0); A.lathe('platre', [(2.3, 2.0), (2.15, 3.4), (1.95, 5.2), (1.85, 7)], 32, tint='#ffe9cc', sub=3, jit=0)
    for y, r, c in ((2.15, 2.5, PIERRE), (7.0, 2.0, CREME)): A.lathe('uni', [(r + math.cos(a) * .22, math.sin(a) * .22) for a in np.linspace(-PI, PI, 11)], 36, (0, y, 0), c, jit=0)
    A.lathe('uni', [(2.35, 0), (2.4, .2), (2.0, .75), (1.35, 1.6), (.7, 2.6), (.2, 3.2), (.0005, 3.3)], 32, (0, 6.95, 0), ROUGE, sub=3, jit=0); epi(A, (0, 10.1, 0), 1.0); porte(A, (0, .15, 2.78), 1.15, 1.35, '#3f9fd8')
    fenetre(A, (0, 4.2, 2.05), 0, .85, .8, power=16); [fenetre(A, (math.sin(a) * 2.05, 4.7, math.cos(a) * 2.05), a, .7, .7, power=8) for a in (-1.2, 1.2)]; A.tube('uni', [(0, 6.5, 1.4), (0, 6.5, 2.75)], .24, 14, 2, BOISF, jit=0)
def ailes(A):
    A.ball('uni', .46, tint=OR, jit=0)
    for i in range(4):
        with A.at((0, 0, 0), 0, 1, 0, i * PI / 2):
            A.tube('uni', [(0, .2, 0), (0, 4.6, 0)], .13, 10, 3, BOISF, jit=0); A.box('uni', 1.35, 3.5, .14, (.68, 2.75, 0), b=.07, seg=2, tint=('#fff4de', '#ff8a7a')[i % 2], jit=0); [A.tube('uni', [(0, .95 + j * 1.2, .06), (1.35, .95 + j * 1.2, .06)], .07, 8, 1, BOISF, jit=0) for j in range(4)]
def puits(A):
    A.lathe('mur', [(1.3, -.1), (1.28, .5), (1.24, 1.0)], 26, tint='#ffffff', jit=0); A.lathe('uni', [(1.18 + math.cos(a) * .22, math.sin(a) * .2) for a in np.linspace(-PI, PI, 11)], 26, (0, 1.02, 0), PIERRE, jit=0); A.lathe('uni', [(1.1, .8), (.0005, .8)], 20, tint='#3fc8f0', jit=0)
    for s in (-1, 1): A.tube('uni', [(s * 1.05, .9, 0), (s * 1.05, 2.9, 0)], .13, 10, 2, BOISF, jit=0)
    A.tube('uni', [(-1.15, 2.3, 0), (1.15, 2.3, 0)], .1, 10, 2, '#c98a55', jit=0); A.tube('uni', [(.1, 2.3, 0), (.1, 1.75, 0)], .035, 6, 1, CREME, jit=0); A.lathe('uni', [(.0005, 0), (.2, 0), (.27, .4), (.0005, .4)], 14, (.1, 1.35, 0), '#c98a55', jit=0)
    with A.at((0, 0, 0), PI / 2): pignon(A, 1.7, 2.3, 1.0, 2.95, 0, .3, .2, PRUNE, galbe=.05, r=.11)
def tonneau(A, p, s=1):
    with A.at(p, 0, s):
        A.lathe('uni', [(.0005, 0), (.36, 0), (.45, .25), (.47, .48), (.45, .7), (.36, .95), (.0005, .95)], 18, tint='#c98a55', sub=2, jit=.03); [A.lathe('uni', [(.45 + math.cos(a) * .045, math.sin(a) * .05) for a in np.linspace(-PI, PI, 7)], 18, (0, y, 0), NOIR, jit=0) for y in (.24, .7)]
def caisse(A, p, s=.8, ry=0):
    with A.at(p, ry): A.box('uni', s, s, s, (0, s / 2, 0), b=.08, seg=2, tint='#d9a066', jit=.03); [A.box('uni', s * 1.06, .14, s * 1.06, (0, y, 0), b=.05, seg=2, tint='#b87a48', jit=0) for y in (s * .12, s * .88)]
def charrette(A):
    A.box('uni', 2.7, .2, 1.5, (0, .9, 0), b=.08, tint='#c98a55'); [A.box('uni', 2.7, .5, .18, (0, 1.2, z), b=.08, tint='#d9a066') for z in (-.72, .72)]; A.box('uni', .18, .5, 1.5, (-1.3, 1.2, 0), b=.08, tint='#d9a066')
    for z in (-.95, .95):
        A.lathe('uni', [(.66 + math.cos(a) * .12, math.sin(a) * .1) for a in np.linspace(-PI, PI, 9)], 26, (-.2, .7, z), BOISF, r=(PI / 2, 0, 0), jit=0); [A.tube('uni', [(-.2 - math.cos(a) * .6, .7 - math.sin(a) * .6, z), (-.2 + math.cos(a) * .6, .7 + math.sin(a) * .6, z)], .06, 7, 1, '#c98a55', jit=0) for a in (0, PI / 3, 2 * PI / 3)]; A.ball('uni', .15, (-.2, .7, z), n=12, tint=OR, jit=0)
    [A.tube('uni', [(1.2, .85, z), (2.6, .5, z)], .08, 8, 2, BOISF, jit=0) for z in (-.5, .5)]; citrouille(A, (-.6, .95, .1), .6, ry=.3); citrouille(A, (.35, .95, -.2), .48, ry=1); citrouille(A, (.95, .95, .25), .36)
def epouvantail(A):
    A.tube('uni', [(0, 0, 0), (0, 2, 0)], .12, 10, 2, BOISF, jit=0); A.lathe('uni', [(.0005, 0), (.72, 0), (.62, .5), (.42, 1.1), (.3, 1.35), (.0005, 1.4)], 22, (0, .95, 0), '#4a8fe8', sub=2, jit=0)
    for s in (-1, 1): A.tube('uni', [(s * .25, 2.05, 0), (s * .75, 2.12, 0), (s * 1.2, 2.0, 0)], [.2, .22, .26], 12, 4, '#4a8fe8', jit=0); [A.tube('uni', [(s * 1.2, 2.0, 0), (s * 1.6, 2.0 + k * .16, k * .08)], [.08, .03], 7, 1, '#ffd35a', jit=0) for k in (-1, 0, 1)]
    A.lathe('uni', [(.32 + math.cos(a) * .13, math.sin(a) * .12) for a in np.linspace(-PI, PI, 9)], 20, (0, 2.36, 0), '#ff5a5a', jit=0); citrouille(A, (0, 2.36, 0), .6, True)
    with A.at((0, 3.05, 0), 0, 1, -.05, .1): A.lathe('uni', [(.0005, 0), (.85, 0), (.88, .08), (.5, .16), (.42, .5), (.2, 1.0), (.0005, 1.2)], 22, tint=PRUNE, sub=2, jit=0); A.lathe('uni', [(.46, .14), (.5, .22), (.46, .32), (.42, .22), (.46, .14)], 22, tint=OR, jit=0)
def tombe(A, k):
    c = ('#c3cbe6', '#b9c4e4', '#d0c6ea', '#c3cbe6')[k]; A.box('uni', 1.3, .32, .75, (0, .1, 0), b=.13, seg=2, tint='#a59acb', jit=0)
    if k == 0: A.box('uni', .95, 1.5, .36, (0, .85, 0), b=.17, seg=3, tint=c, jit=.03); A.tube('uni', [(math.cos(a) * .2, 1.05 + math.sin(a) * .2, .19) for a in np.linspace(.4, 5.2, 8)], .045, 7, 2, '#8d82b8', jit=0)
    elif k == 1: A.box('uni', .9, 1.3, .36, (0, .8, 0), b=.12, seg=3, tint=c, jit=.03); A.box('uni', 1.2, .28, .52, (0, 1.5, 0), b=.13, seg=2, tint='#d8d0f0', jit=0); [A.box('uni', .5, .07, .08, (0, y, .18), b=.03, tint='#8d82b8', jit=0) for y in (.75, 1.0)]
    elif k == 2: A.box('uni', .7, .5, .7, (0, .45, 0), b=.13, seg=2, tint=c, jit=0); A.lathe('uni', [(.0005, 0), (.3, 0), (.2, 1.1), (.14, 1.3), (.0005, 1.35)], 14, (0, .6, 0), c, sub=2, jit=0); A.ball('uni', .22, (0, 2.05, 0), n=12, tint=OR, jit=0)
    else: A.box('uni', .34, 1.7, .32, (0, .9, 0), b=.13, seg=2, tint=c, jit=0); A.box('uni', 1.1, .34, .32, (0, 1.25, 0), b=.13, seg=2, tint=c, jit=0)
def crypte(A):
    A.box('mur', 4.6, .7, 4.8, (0, .15, 0), b=.18, seg=3, jit=0); bloc(A, 3.6, 2.6, 3.7, (0, .4, 0), '#cfd3f2', 1.3); pignon(A, 3.6, 3.7, 1.6, 3.05, 0, .5, .5, TURQ, galbe=.06, r=.2)
    for s in (-1, 1): A.lathe('uni', [(.0005, 0), (.38, 0), (.36, .2), (.24, .34), (.23, 2.1), (.38, 2.35), (.38, 2.55), (.0005, 2.55)], 18, (s * 1.45, .45, 2.2), CREME, sub=2, jit=0)
    A.box('lumiere', 1.25, 1.7, .1, (0, 1.35, 1.9), b=.04, tint='#3fe8cf', jit=0); boudin(A, [(-.72, .5, 1.95), (-.72, 2.1, 1.95), (0, 2.55, 1.95), (.72, 2.1, 1.95), (.72, .5, 1.95)], .17, PIERRE, 4); [A.tube('uni', [(-.4 + i * .4, .5, 2.0), (-.4 + i * .4, 2.2, 2.0)], .06, 8, 1, NOIR, jit=0) for i in range(3)]
    A.ball('uni', .3, (0, 3.5, 2.45), (1, 1, .5), 16, tint=OR, jit=0); A.light((0, 1.4, 2.8), 45, '#4fe8cf', .4)
def panneau(A):
    A.tube('uni', [(0, -.1, 0), (.03, 1.1, 0), (0, 2.25, 0)], .13, 10, 3, BOISF, jit=0); A.ball('uni', .17, (0, 2.3, 0), n=12, tint=OR, jit=0)
    for i, c in enumerate(('#4a8fe8', '#ff8a4a')):
        with A.at((0, 1.8 - i * .58, .16), .25 if i == 0 else -.25, (1 if i == 0 else -1, 1, 1)): A.box('uni', 1.15, .44, .14, (.1, 0, 0), b=.07, seg=2, tint=c, jit=0); A.ball('uni', .3, (.68, 0, 0), (.9, 1, .3), 12, tint=c, jit=0); A.box('uni', .62, .1, .08, (.08, 0, .07), b=.04, tint=CREME, jit=0)
def barque(A):
    n, m = 22, 8; V = [];
    for j, (r, y) in enumerate(((.0005, 0), (.45, .02), (.72, .25), (.86, .62), (.92, .72), (.82, .74), (.66, .35), (.0005, .2))):
        for i in range(n): a = i / n * TAU; V.append((math.sin(a) * r, y + .25 * abs(math.cos(a)) ** 3 * (r > .6), math.cos(a) * r * 2.0))
    A.add('uni', V, [[j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i] for j in range(m - 1) for i in range(n)], '#ff8a5c', jit=0); [A.box('uni', 1.4, .12, .4, (0, .52, z), b=.05, tint='#d9a066', jit=0) for z in (-.6, .5)]; A.tube('uni', [(0, .5, -1.35), (0, 2.0, -1.35)], .07, 8, 1, NOIR, jit=0); lanterne(A, (0, 2.2, -1.35), 1.1, 30, )
def portail(A):
    for s in (-1, 1): A.box('mur', 1.25, 3.4, 1.25, (s * 2.5, 1.55, 0), b=.2, seg=3, jit=0); A.box('uni', 1.65, .42, 1.65, (s * 2.5, 3.35, 0), b=.18, seg=3, tint=PIERRE, jit=0); citrouille(A, (s * 2.5, 3.5, 0), .62, True)
    pts = [(math.cos(a) * 2.35, 3.5 + math.sin(a) * 2.0, 0) for a in np.linspace(PI, 0, 11)]; A.tube('uni', pts, .2, 12, 3, PRUNE, jit=0); [A.ball('uni', .16, (math.cos(a) * 2.35, 3.5 + math.sin(a) * 2.0, .16), n=10, tint=OR, jit=0) for a in np.linspace(PI, 0, 9)[1:-1]]
    etoile = [(math.cos(PI / 2 + i * PI / 5) * (.8 if i % 2 == 0 else .4), math.sin(PI / 2 + i * PI / 5) * (.8 if i % 2 == 0 else .4)) for i in range(10)]
    with A.at((0, 6.1, 0)): A.add('lumiere', [(0, 0, .28), (0, 0, -.28)] + [(x, y, 0) for x, y in etoile], [[0, i + 2, (i + 1) % 10 + 2] for i in range(10)] + [[1, (i + 1) % 10 + 2, i + 2] for i in range(10)], '#ffd23f', jit=0); [A.tube('uni', [(-.5, (k - 1) * .22, 0), (-1.2, .1 + (k - 1) * .3, 0), (-1.9, .3 + (k - 1) * .42, 0)], [.15, .11, .03], 10, 3, ('#ff8a5c', OR, '#ff6fa0')[k], jit=0) for k in range(3)]
    lanterne(A, (0, 4.75, 0), 1.7, 60)
def phare(A):
    A.lathe('mur', [(1.55, -.2), (1.5, .3), (1.4, .7), (1.3, .8), (.0005, .8)], 24, tint='#ffffff', jit=0)
    for i in range(5): r0, r1 = 1.12 - i * .1, 1.02 - i * .1; A.lathe('uni', [(r0 - .02, 0), (r0 + .05, .1), (r1 + .06, .62), (r1 - .02, .74)], 26, (0, .7 + i * .72, 0), ('#ff5f57', '#fff6e8')[i % 2], sub=2, jit=0)
    A.lathe('uni', [(.0005, 0), (.95, 0), (1.02, .13), (.95, .26), (.0005, .26)], 24, (0, 4.3, 0), PIERRE, sub=2, jit=0); A.lathe('lumiere', [(.0005, 0), (.42, 0), (.46, .4), (.42, .8), (.0005, .8)], 18, (0, 4.55, 0), '#ffe27a', jit=0); [A.tube('uni', [(math.sin(a) * .58, 4.5, math.cos(a) * .58), (math.sin(a) * .58, 5.4, math.cos(a) * .58)], .05, 7, 1, NOIR, jit=0) for a in np.arange(6) / 6 * TAU]
    A.lathe('uni', [(.0005, 0), (.85, 0), (.88, .12), (.6, .5), (.25, .9), (.0005, 1.0)], 22, (0, 5.35, 0), '#ff5f57', sub=2, jit=0); A.ball('uni', .17, (0, 6.4, 0), n=12, tint=OR, jit=0); porte(A, (0, .45, 1.28), .75, .75, '#3f9fd8'); A.light((0, 5, 1.2), 60, '#ffe08a', .4)
def etal(A, c1=CREME, c2=PRUNE):
    A.box('bois', 2.9, 1.0, 1.3, (0, .5, 0), b=.12, seg=3, jit=0, turn=True); A.box('uni', 3.3, .24, 1.7, (0, 1.05, 0), b=.11, seg=3, tint='#e0a468', jit=0)
    for x in (-1.5, 1.5): [A.tube('uni', [(x, 0, z), (x, 3.0 if z < 0 else 2.6, z)], .1, 9, 2, BOISF, jit=0) for z in (-.7, .8)]
    for i in range(7): A.tube('uni', [(-1.5 + i * .5, 3.1, -.85), (-1.5 + i * .5, 3.02, .1), (-1.5 + i * .5, 2.72, .95), (-1.5 + i * .5, 2.42, 1.12)], [.27, .28, .28, .2], 12, 3, c2 if i % 2 else c1, jit=0)
    for x, c in ((-1.05, '#3fe0c0'), (-.55, '#ff6fa0'), (-.05, '#5aa8ff')): A.ball('uni', .2, (x, 1.36, .35), n=16, tint=c, jit=0); A.tube('uni', [(x, 1.5, .35), (x, 1.7, .35)], .07, 8, 1, CREME, jit=0)
    caisse(A, (.65, 1.17, .1), .46, .2); A.ball('uni', .22, (1.2, 1.35, .3), n=14, tint=OR, jit=0); lanterne(A, (-1.5, 2.1, 1.05), 1.1, 32); lanterne(A, (1.5, 2.1, 1.05), 1.1, 32); tonneau(A, (-2.25, 0, .2)); caisse(A, (2.2, 0, 0), .8, .4)
def baron(A): # le Baron Grisou, nuage grognon sur son trône
    A.box('uni', 3.0, .5, 2.3, (0, .15, 0), b=.2, seg=3, tint=OMBRE, jit=0); A.box('uni', 2.4, .45, 1.8, (0, .55, 0), b=.18, seg=3, tint=PIERRE, jit=0); A.box('uni', 2.1, 3.1, .5, (0, 2.1, -.75), b=.22, seg=3, tint=PRUNE, jit=0); [A.ball('uni', .26, (s * .85, 3.75, -.75), n=16, tint=OR, jit=0) for s in (-1, 1)]
    for x, y, z, r in ((0, 1.6, .05, .85), (-.78, 1.35, .1, .58), (.78, 1.35, .1, .58), (-.38, 2.2, 0, .55), (.42, 2.15, 0, .58), (0, 1.1, .25, .6)): A.ball('uni', r, (x, y, z), n=24, tint='#8f7fe0', jit=0)
    for s in (-1, 1): A.ball('uni', .2, (s * .3, 1.75, .82), (1, 1.15, .5), 16, tint='#ffffff', jit=0); A.ball('uni', .1, (s * .26, 1.72, .92), (1, 1.2, .4), 12, tint='#1c1a3a', jit=0); A.tube('uni', [(s * .1, 1.96, .92), (s * .32, 2.05, .9), (s * .55, 2.12, .8)], [.05, .075, .04], 8, 3, '#3a2f7a', jit=0)
    A.tube('uni', [(-.26, 1.28, .84), (0, 1.38, .92), (.26, 1.28, .84)], .05, 8, 4, '#3a2f7a', jit=0); A.lathe('uni', [(.42, 0), (.5, .1), (.46, .3), (.36, .3), (.42, 0)], 18, (0, 2.62, 0), OR, jit=0); [A.ball('uni', .13, (math.sin(a) * .42, 3.0, math.cos(a) * .42), (1, 1.5, 1), 10, tint=OR, jit=0) for a in np.arange(5) / 5 * TAU]
    A.prism('lumiere', [(-.2, -.6), (.32, .12), (.08, .12), (.26, .6), (-.16, .6), (-.32, -.04), (-.04, -.04)], .16, (1.45, 2.4, .3), tint='#ffe14d', jit=0); A.light((0, 2, 2), 40, '#b79bff', .5)
def pie(A): # la pie Olga et son sac, sur sa branche
    A.tube('uni', [(0, -.1, 0), (.14, .9, .05), (-.1, 1.7, 0), (.08, 2.3, 0)], [.34, .25, .22, .18], 14, 5, '#8d6bb0', jit=0); A.tube('uni', [(-.95, 2.2, 0), (0, 2.32, 0), (1.05, 2.25, 0)], [.1, .16, .1], 12, 5, '#8d6bb0', jit=0)
    with A.at((0, 2.35, 0), 0, 1.6):
        A.ball('uni', .4, (0, .4, 0), (.95, 1, 1.05), 24, tint='#2f3f86', jit=0); A.ball('uni', .32, (0, .34, .16), (.9, 1, .9), 20, tint='#ffffff', jit=0); A.ball('uni', .29, (0, .92, .08), n=22, tint='#2f3f86', jit=0); A.lathe('uni', [(.0005, 0), (.1, 0), (.06, .2), (.0005, .32)], 12, (0, .9, .32), OR, r=(PI / 2, 0, 0), sub=2, jit=0)
        for s in (-1, 1): A.ball('uni', .085, (s * .12, 1.0, .29), (1, 1.2, .5), 14, tint='#ffffff', jit=0); A.ball('uni', .042, (s * .12, 1.0, .335), (1, 1.2, .5), 10, tint='#14163a', jit=0); A.ball('uni', .28, (s * .34, .42, -.04), (.36, .95, 1.2), 18, tint='#4a78ea', jit=0)
        A.tube('uni', [(0, .28, -.3), (0, .18, -.65), (0, .22, -1.0)], [.13, .12, .06], 12, 3, '#4a78ea', jit=0)
    A.ball('uni', .38, (.95, 1.55, .15), (1, 1.1, .9), 18, tint='#d9a066', jit=0); A.tube('uni', [(.95, 2.2, 0), (.95, 1.9, .1)], .09, 8, 1, BOISF, jit=0); A.ball('uni', .13, (.95, 1.6, .47), (1, 1, .4), 12, tint=OR, jit=0)
def grille(A): # porte fermée à clé
    for s in (-1, 1): A.box('mur', .72, 1.5, .72, (s * 1.95, .65, 0), b=.15, seg=3, jit=0); A.box('uni', .95, .26, .95, (s * 1.95, 1.45, 0), b=.12, seg=3, tint=PIERRE, jit=0); A.ball('uni', .26, (s * 1.95, 1.75, 0), n=18, tint=OR, jit=0)
    for i in range(7): x = -1.2 + i * .4; h = 1.1 + .35 * math.sin(i / 6 * PI); A.tube('uni', [(x, .1, 0), (x, h, 0)], .08, 9, 1, NOIR, jit=0); A.ball('uni', .14, (x, h + .05, 0), n=10, tint=OR, jit=0)
    [A.tube('uni', [(-1.5, y, 0), (1.5, y, 0)], .08, 9, 4, NOIR, jit=0) for y in (.35, .95)]; A.box('uni', .66, .56, .34, (0, .62, .1), b=.16, seg=3, tint=OR, jit=0); A.tube('uni', [(-.2, .85, .1), (-.18, 1.1, .1), (0, 1.21, .1), (.18, 1.1, .1), (.2, .85, .1)], .075, 9, 3, '#e6ddf5', jit=0); A.ball('uni', .11, (0, .64, .28), (1, 1, .4), 12, tint='#5a3a20', jit=0)
def champignon(A, p, s=1):
    with A.at(p, A.r.random() * 6, s):
        for x, z, k, c in ((0, 0, 1, '#25c9b0'), (.36, .14, .62, '#ff7d9a'), (-.24, .26, .5, '#25c9b0')):
            with A.at((x, 0, z), 0, k): A.lathe('uni', [(.0005, -.05), (.15, -.05), (.1, .2), (.1, .36), (.0005, .36)], 10, tint=CREME, sub=2, jit=0); A.lathe('uni', [(.0005, 0), (.3, 0), (.34, .07), (.26, .23), (.12, .32), (.0005, .34)], 16, (0, .32, 0), c, sub=2, jit=0); [A.ball('uni', .055, (math.cos(a) * .2, .55, math.sin(a) * .2), (1, .5, 1), 7, tint='#ffffff', jit=0) for a in (.6, 2.7, 4.8)]
def nenuphar(A, p, s=1):
    with A.at(p, A.r.random() * 6, s): n = 18; A.add('uni', [(0, .1, 0)] + [(math.cos(a) * r, y, math.sin(a) * r) for r, y in ((.62, .1), (.68, .05), (.6, 0)) for a in np.linspace(.35, TAU - .05, n)], [[0, i + 2, i + 1] for i in range(n - 1)] + [[1 + j * n + i, 2 + j * n + i, 2 + (j + 1) * n + i, 1 + (j + 1) * n + i] for j in (0, 1) for i in range(n - 1)], '#4fc956', jit=0)
def corbeau(A, p, ry=0, s=1.3):
    with A.at(p, ry, s):
        A.ball('uni', .24, (0, .28, 0), (.95, .95, 1.2), 16, tint='#4a4a8c', jit=0); A.ball('uni', .18, (0, .56, .14), n=14, tint='#4a4a8c', jit=0); A.lathe('uni', [(.0005, 0), (.06, 0), (.0005, .2)], 8, (0, .55, .3), OR, r=(PI / 2, 0, 0), jit=0); A.tube('uni', [(0, .24, -.2), (0, .18, -.5)], [.1, .05], 8, 2, '#3a3a78', jit=0)
        for s2 in (-1, 1): A.ball('uni', .045, (s2 * .08, .61, .28), n=8, tint='#ffffff', jit=0); A.ball('uni', .17, (s2 * .2, .28, -.03), (.35, .9, 1.2), 12, tint='#5a5aa6', jit=0)
