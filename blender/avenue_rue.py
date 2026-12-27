# Suite de avenue.py : la rue, le mobilier, les véhicules, le toit de départ, puis la cuisson de la lumière.

# ---------- La rue : un tronçon de 60 avec son carrefour ----------
A = ici('rue', 431); L_ = 10.4
def usure(x, z):  # traces de pneus plus sombres et lissées, caniveau sale
    k = 1.0
    for v in (-7.2, -2.5, 2.5, 7.2): k -= .13 * math.exp(-((abs(x - v) - .85) / .34) ** 2) + .1 * math.exp(-((x - v) / .4) ** 2) * (.6 + .4 * bruit(z * .2, x))
    return (k - .25 * ss(9.2, 10.4, abs(x))) * (1 + .1 * bruit(x * .3, z * .3))
def nappe(mat, xs, zs, y, col):
    n = len(xs); V = [(x, y, z) for z in zs for x in xs]; F = [[j * n + i, (j + 1) * n + i, (j + 1) * n + i + 1, j * n + i + 1] for j in range(len(zs) - 1) for i in range(n - 1)]; A.add(mat, V, F, np.array([np.ones(3) * col(x, z) for x, _, z in V]), monde(A, V, F, mat), jit=0)
nappe('bitume', np.linspace(-L_, L_, 54), np.linspace(-60, 0, 41), 0, usure)
for s in (-1, 1): nappe('bitume', np.linspace(L_, 75, 14) * s if s > 0 else np.linspace(-75, -L_, 14), np.linspace(-9, 0, 7), 0, lambda x, z: 1 - .12 * math.exp(-((abs(abs(z + 4.5) - 2.2) - .8) / .4) ** 2))
for s in (-1, 1):  # trottoirs, bordures de granit, coins arrondis
    xs = coupes([L_ + .32, 14, 20], 1.5) + [48, 75]; nappe('trottoir', xs if s > 0 else [-x for x in xs[::-1]], coupes([-59.68, -9.32], 2.5), .2, lambda x, z: 1 - .2 * ss(13, 14, abs(x)) + .05 * bruit(x, z))
    for i in range(20): bloc(A, 'beton', .32, .34, 2.5, (s * (L_ + .16), .04, -10.58 - i * 2.52), lin('#c6c3bd') * A.r.uniform(.85, 1.1))
    for z, k in ((-9.16, 0), (-59.84, 1)): [bloc(A, 'beton', 2.48, .34, .32, (s * (L_ + 1.4 + i * 2.5), .04, z), lin('#c6c3bd') * A.r.uniform(.85, 1.1)) for i in range(26)]
    bloc(A, 'uni', 1.1, .02, .45, (s * 10.05, .012, -14.5), '#1c1d1f'); [bloc(A, 'metal', .05, .03, .42, (s * 10.05 + k, .02, -14.5), '#4a4d50') for k in np.linspace(-.45, .45, 8)]
    for z in (-18.5, -31.5, -44.5): bloc(A, 'uni', 1.5, .03, 1.5, (s * 12.9, .2, z), '#4a3a2c'); [bloc(A, 'metal', *q, '#5a5c5e') for q in ((1.6, .04, .08, (s * 12.9, .22, z - .76)), (1.6, .04, .08, (s * 12.9, .22, z + .76)), (.08, .04, 1.6, (s * 12.9 - .76, .22, z)), (.08, .04, 1.6, (s * 12.9 + .76, .22, z)))]
    for z in (-10.6, -40): # corbeille de rue en lames d'acier
        [bloc(A, 'uni', .07, .85, .02, (s * 11.5 + math.sin(a) * .32, .64, z + math.cos(a) * .32), '#2c4a3a', a) for a in np.arange(16) / 16 * TAU]; tour(A, 'uni', [(.36, 1.02), (.37, 1.08), (.3, 1.08), (.29, .9), (.0005, .85)], (s * 11.5, 0, z), '#2c4a3a', 18); tour(A, 'uni', [(.28, .22), (.28, .9)], (s * 11.5, 0, z), '#26282a', 14)
    for z in (-24, -26.6, -29.2, -47, -49.6): tube(A, 'metal', [(s * 10.95, .2, z), (s * 10.95, 1.25, z)], .035, ACIER, 8); rond(A, 'uni', .2, .34, .16, (s * 10.95, 1.4, z), '#4f555a', .06); bloc(A, 'glace', .01, .12, .1, (s * 10.95 - s * .085, 1.45, z), VITRES[1])
PEINT, JAUNE = '#d6d4cc', '#c98f1e'
trait = lambda w, l, x, z, c, ry=0: bloc(A, 'beton', w, .016, l, (x, .004, z), c, ry)
for i in range(11): trait(.62, 3.2, -9.0 + i * 1.8, -7, PEINT)
trait(L_ - .5, .45, L_ / 2, -9.9, PEINT); trait(L_ - .5, .45, -L_ / 2, 1.2 - 1.6, PEINT)
for x in (-4.85, 4.85): [trait(.15, 3.0, x, -14.5 - i * 7.5, PEINT) for i in range(6)]
for x in (-.2, .2): [trait(.13, 8, x, -14.6 - j * 8.1, JAUNE) for j in range(6)]
for x, z in ((-2.4, -26), (6.6, -44), (3.1, -5)): tour(A, 'metal', [(.52, 0), (.52, .02), (.44, .02), (.44, .012), (.0005, .012)], (x, 0, z), '#4c4e50', 26); [bloc(A, 'metal', .8 - abs(k) * .28, .012, .05, (x, .016, z + k * .1), '#5c5f61') for k in range(-3, 4)]
for x, z, w, l in ((-6.4, -36, 2.2, 5.5), (1.9, -52, 1.6, 7), (7.9, -22, 1.4, 3.4)): bloc(A, 'bitume', w, .012, l, (x, .002, z), '#b2b2b4')

# ---------- Mobilier ----------
A = ici('lampadaire', 440); G_ = '#5d6468'; tour(A, 'metal', [(.24, 0), (.24, .06), (.17, .12), (.15, .7), (.11, .78), (.09, 1.2), (.065, 7.2)], (0, 0, 0), G_, 14); tube(A, 'metal', [(0, 6.6, 0), (0, 7.35, .25), (0, 7.62, 1.1), (0, 7.62, 2.2)], .055, G_, 8, 5); rond(A, 'metal', .34, .14, .95, (0, 7.62, 2.5), G_, .05); bloc(A, 'glace', .26, .02, .6, (0, 7.545, 2.55), '#d8d4c4'); bloc(A, 'metal', .13, .34, .04, (0, .5, .16), '#4a5054')
A = ici('borne', 441); R_ = '#a8241c'; tour(A, 'laque', [(.24, 0), (.24, .06), (.17, .1), (.16, .16), (.16, .62), (.2, .64), (.2, .7), (.17, .72), (.165, .78), (.13, .88), (.06, .95), (.06, 1.0), (.0005, 1.02)], (0, 0, 0), R_, 20); [A.cyl('laque', .085, .085, .16, (s * .2, .5, 0), 12, (0, 0, PI / 2), .02, tint=R_, jit=0) for s in (-1, 1)]; [A.cyl('metal', .06, .06, .05, (s * .29, .5, 0), 6, (0, 0, PI / 2), .01, tint='#8a8c8e', jit=0) for s in (-1, 1)]; A.cyl('laque', .11, .11, .16, (0, .46, .19), 14, (PI / 2, 0, 0), .02, tint=R_, jit=0); A.cyl('metal', .07, .07, .05, (0, .46, .29), 6, (PI / 2, 0, 0), .01, tint='#8a8c8e', jit=0); [A.ball('metal', .018, (math.sin(a) * .215, .08, math.cos(a) * .215), n=6, tint=ACIER, jit=0) for a in np.arange(6) / 6 * TAU]
A = ici('arbre', 442); EC = '#6b5a4a'; A.tube('uni', [(0, -.1, 0), (.05, 1.2, .02), (.02, 2.4, 0), (.1, 3.6, .05)], [.17, .13, .11, .07], 10, 4, EC, wob=.25, jit=0); BR = []
for i in range(11): a = i * 2.4; y = 2.0 + i * .2; r = A.r.uniform(.9, 1.6) * (1 - i * .035); q = (math.cos(a) * r, y + r * A.r.uniform(.7, 1.1), math.sin(a) * r); A.tube('uni', [(.05, y, .02), (q[0] * .5, y + (q[1] - y) * .4, q[2] * .5), q], [.06, .035, .014], 5, 2, EC, jit=0); BR.append(q); BR.append((q[0] * .6, y + (q[1] - y) * .75, q[2] * .6))
BR += [(.1, 4.5, .05), (.2, 5.0, 0), (-.2, 4.7, .2)]; P_ = []; N_ = []
for q in BR: k = 58; d = A.r.normal(size=(k, 3)); d /= np.linalg.norm(d, axis=1)[:, None]; r = A.r.uniform(.35, 1, (k, 1)) ** .6 * .72; p = np.array(q) + d * r * (1, .75, 1); P_ += list(p); N_ += list(d + (0, .5, 0))
A.leaves(P_, N_, .25, ['#4f7034', '#5c7f3a', '#456330', '#6d8c42', '#3b5629'], asp=.75)
A = ici('boite', 443); B_ = '#1f3f7a'; rond(A, 'laque', .72, .95, .66, (0, .72, 0), B_, .03); A.add('laque', [(x, 1.19 + math.sin(a) * .33, -math.cos(a) * .33) for a in np.linspace(0, PI, 11) for x in (-.36, .36)], [[i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2] for i in range(10)], B_, jit=0); [A.add('laque', [(s * .36, 1.19 + math.sin(a) * .33, -math.cos(a) * .33) for a in np.linspace(0, PI, 11)], [list(range(11))[::s]], B_, smooth=False, jit=0) for s in (-1, 1)]; bloc(A, 'uni', .5, .16, .03, (0, 1.24, .335), NOIR); bloc(A, 'metal', .5, .04, .06, (0, 1.33, .33), ALU); ecrit(A, 'COURRIER', .1, (0, .95, .335), '#e8e8e8', gras=.01); [bloc(A, 'uni', .07, .26, .07, (x, .13, z), NOIR) for x in (-.3, .3) for z in (-.27, .27)]
A = ici('kiosque', 444); K_ = '#24402f'; bloc(A, 'uni', 3, .16, 1.9, (0, .08, 0), '#5a5a58'); bloc(A, 'uni', 3, 2.5, .08, (0, 1.4, -.9), K_); [bloc(A, 'uni', .08, 2.5, 1.8, (s * 1.46, 1.4, 0), K_) for s in (-1, 1)]; bloc(A, 'uni', 2.9, .9, .1, (0, .6, .82), K_); [bloc(A, 'uni', .62, .66, .04, (-1.05 + i * .7, .6, .88), '#2e5240') for i in range(4)]; bloc(A, 'uni', 3.0, .06, .7, (0, 1.08, 1.05), '#7a5a3c'); bloc(A, 'uni', 3.3, .12, 2.7, (0, 2.72, .2), K_); bloc(A, 'uni', 3.3, .4, .06, (0, 2.95, 1.5), K_); ecrit(A, 'JOURNAUX', .26, (0, 2.95, 1.54), '#d9b566', gras=.02)
for j in range(4): [bloc(A, 'lueur', .24, .32, .02, (-1.28 + i * .285, 1.35 + j * .35, -.8), lin(['#b8403a', '#d8c8a0', '#3f6a94', '#e4e0d8', '#c9963a', '#5a7a52', '#2f3a4c'][A.r.integers(7)]) * .8, 0, -.15) for i in range(10)]
for i in range(8): bloc(A, 'uni', .28, .05 + A.r.uniform(0, .14), .36, (-1.2 + i * .34, 1.16, 1.05), ['#e6e3da', '#d4cfc2', '#c94f43', '#e0ddd4'][i % 4])
bloc(A, 'lumiere', 2.2, .04, .1, (0, 2.62, .5), '#ffe6c0')

# ---------- Véhicules : carrosseries lissées, passages de roue découpés, vraies vitres ----------
def courbe(pts, t):
    x = [p[0] for p in pts]; y = [p[1] for p in pts]; i = min(max(np.searchsorted(x, t) - 1, 0), len(x) - 2); h = x[i + 1] - x[i]; q = (t - x[i]) / h; m = lambda k: 0 if k in (0, len(x) - 1) else (y[k + 1] - y[k - 1]) / (x[k + 1] - x[k - 1]); a, b = m(i) * h, m(i + 1) * h
    return y[i] * (2 * q ** 3 - 3 * q * q + 1) + a * (q ** 3 - 2 * q * q + q) + y[i + 1] * (3 * q * q - 2 * q ** 3) + b * (q ** 3 - q * q)
def percer(V, F, axes, r):
    """retire les passages de roue ; rend (peinture, passages)"""
    me = bpy.data.meshes.new('c'); me.from_pydata([tuple(v) for v in V], [], F); o = bpy.data.objects.new('c', me); bpy.context.scene.collection.objects.link(o); K = []
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    for z, s in axes:
        bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=28, radius1=r, radius2=r, depth=.6, matrix=Matrix.Translation((s * .98, r * .92, z)) @ Matrix.Rotation(PI / 2, 4, 'Y')); m = bpy.data.meshes.new('k'); bm.to_mesh(m); bm.free(); k = bpy.data.objects.new('k', m); bpy.context.scene.collection.objects.link(k); K.append(k); d = o.modifiers.new('b', 'BOOLEAN'); d.object = k; d.operation = 'DIFFERENCE'; d.solver = 'EXACT'
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); P = np.array([v.co[:] for v in e.vertices]); a, b = [], []
    for f in e.polygons:
        q = list(f.vertices); c = P[q]; creux = any(np.all((np.abs(np.hypot(c[:, 1] - r * .92, c[:, 2] - z) - r) < .004)) or (abs(f.normal[0]) > .98 and np.all(np.abs(np.abs(c[:, 0]) - .68) < .01) and np.all(np.hypot(c[:, 1] - r * .92, c[:, 2] - z) < r + .01)) for z, s in axes); (b if creux else a).append(q)
    for k in K + [o]: bpy.data.objects.remove(k)
    return P, a, b
def morceau(A, mat, P, F, c):
    u = sorted({i for f in F for i in f}); k = {j: i for i, j in enumerate(u)}; A.add(mat, P[u], [[k[i] for i in f] for f in F], c, jit=0)
def roue(A, x, y, z, r, l, s, jante='#9a9ea2', n=10):
    with A.at((x, y, z), s * PI / 2): # axe de la roue vers z local
        tour(A, 'uni', [(r * .64, -l / 2), (r * .93, -l / 2), (r, -l * .36), (r, l * .36), (r * .93, l / 2), (r * .66, l / 2), (r * .64, l * .44)], (0, 0, 0), '#1a1a1b', 26, (PI / 2, 0, 0)); tour(A, 'metal', [(r * .66, l * .46), (r * .6, l * .42), (r * .58, l * .1), (.0005, l * .1)], (0, 0, 0), '#3a3c3e', 22, (PI / 2, 0, 0))
        for i in range(n): a = i / n * TAU; bloc(A, 'metal', r * .13, r * .56, .035, (math.sin(a) * r * .33, math.cos(a) * r * .33, l * .4), jante, 0, 0, -a)
        tour(A, 'metal', [(r * .66, l * .4), (r * .66, l * .48), (r * .58, l * .48), (r * .57, l * .36)], (0, 0, 0), jante, 22, (PI / 2, 0, 0)); tour(A, 'metal', [(r * .16, l * .36), (r * .15, l * .46), (.0005, l * .48)], (0, 0, 0), jante, 12, (PI / 2, 0, 0))
def auto(nom, seed, c, haut, toit, larg=1.0, taxi=False, plaque='CAP 311', jante='#a4a8ac'):
    """haut : ligne de caisse [(avancée 0 à 1, hauteur)] ; toit : ligne du pavillon. L'avant est vers z négatif."""
    A = ici(nom, seed); Z = lambda t: -2.35 + 4.7 * t; W_ = lambda t: larg * courbe([(0, .8), (.03, .9), (.1, .97), (.25, 1), (.75, 1), (.9, .97), (.97, .9), (1, .8)], t); bas = lambda t: courbe([(0, .34), (.05, .25), (.15, .22), (.85, .22), (.95, .28), (1, .38)], t); T = sorted(set([0, .008, .02, .04, .07] + list(np.linspace(.1, .9, 33)) + [.93, .96, .98, .992, 1])); V = []; F = []
    def tranche(t):
        w, b, h = W_(t), bas(t), courbe(haut, t); d = [(0, b), (w * .8, b), (w * .95, b + .05), (w * .985, b + .16), (w, b + (h - b) * .5), (w * .995, h - .2), (w * .975, h - .1), (w * .93, h - .035), (w * .85, h), (w * .55, h + .025), (0, h + .035)]; return d + [(-x, y) for x, y in d[-2:0:-1]]
    n = 20
    for t in T: V += [(x, y, Z(t)) for x, y in tranche(t)]
    F = [[j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n] for j in range(len(T) - 1) for i in range(n)] + [list(range(n)), [(len(T) - 1) * n + i for i in range(n)][::-1]]
    axes = [(z, s) for z in (-1.48, 1.42) for s in (-1, 1)]; R_ = .43; P, a, b = percer(V, F, axes, R_); morceau(A, 'laque', P, a, c); morceau(A, 'uni', P, b, '#141415')
    for z, s in axes: roue(A, s * (larg - .13), .36, z, .36, .24, s, jante); tour(A, 'uni', [(R_ - .005, -.012), (R_ + .025, -.012), (R_ + .025, .012), (R_ - .005, .012)], (s * (larg * .985), R_ * .92, z), lin(c) * .55, 28, (0, 0, PI / 2))
    # pavillon : montants peints, vitres sombres
    t0, t1 = toit[0][0], toit[-1][0]; ts = [t for t in np.linspace(t0, t1, 25)]; m = 7; V = []; h0 = lambda t: courbe(haut, t) - .02; top = lambda t: max(h0(t) + .012, courbe(toit, t)); hm = max(top(t) for t in ts)
    for t in ts:
        k = ss(0, 1, (top(t) - h0(t)) / (hm - 1.0)); b, y = h0(t), top(t); w0 = W_(t) * .88; w1 = mix(w0, W_(t) * .69, k); L = lambda q: (mix(w0, w1, q), mix(b, y - .05 * k, q)); V += [(*p, Z(t)) for p in (L(0), L(.1), L(.86), L(1), (w1 - .07 * k - .01, y), (w1 * .5, y + .022 * k), (0, y + .03 * k))]
    V = np.array(V); G = {'laque': [], 'glace': []}; pic = max(range(len(ts)), key=lambda i: top(ts[i])); plat = [i for i, t in enumerate(ts) if top(t) > hm - .09]; av, ar = plat[0], plat[-1]
    for j in range(len(ts) - 1):
        for i in range(m - 1):
            tm = (ts[j] + ts[j + 1]) / 2; cote = i == 1 and ts[0] + .045 < tm < ts[-1] - .05 and not any(abs(tm - q) < .012 for q in (.55, .73)); pare = i >= 4 and (0 < j < av or ar <= j < len(ts) - 2) ; G['glace' if cote or pare else 'laque'].append([j * m + i, (j + 1) * m + i, (j + 1) * m + i + 1, j * m + i + 1])
    for mat, f in G.items():
        cc = c if mat == 'laque' else '#1d262b'; morceau(A, mat, V, [q[::-1] for q in f], cc); morceau(A, mat, V * (-1, 1, 1), f, cc)
    w = larg; H_ = lambda t: courbe(haut, t)
    for s in (-1, 1): # phares, feux, rétroviseurs, portes
        rond(A, 'glace', .42, .15, .2, (s * w * .62, .68, -2.26), '#dfe5e8', .05, r=(.1, s * .28, 0)); A.ball('metal', .055, (s * w * .66, .68, -2.34), n=10, tint='#f4f6f8', jit=0); A.ball('metal', .055, (s * w * .5, .68, -2.36), n=10, tint='#f4f6f8', jit=0); rond(A, 'laque', .4, .17, .16, (s * w * .66, .82, 2.27), '#8f1414', .04, r=(0, -s * .28, 0)); bloc(A, 'laque', .12, .1, .03, (s * w * .5, .8, 2.345), '#e8e4dc')
        tube(A, 'uni', [(s * w * .86, 1.02, Z(.335)), (s * w * 1.0, 1.06, Z(.335))], .025, NOIR, 6); rond(A, 'laque', .2, .14, .12, (s * w * 1.05, 1.09, Z(.335)), c, .045); bloc(A, 'glace', .16, .1, .01, (s * w * 1.05, 1.09, Z(.335) + .062), '#aab4ba')
        for t in (.31, .55, .73): bloc(A, 'uni', .012, H_(t) - .42, .014, (s * (W_(t) + .001), (H_(t) + .24) / 2, Z(t)), '#0f0f10')
        bloc(A, 'uni', .012, .012, Z(.73) - Z(.31), (s * (W_(.5) + .001), .32, (Z(.73) + Z(.31)) / 2), '#0f0f10'); [rond(A, 'metal', .03, .035, .2, (s * (w + .008), .83, Z(t)), '#b8bcc0' if not taxi else c, .012) for t in (.51, .695)]; bloc(A, 'uni', .03, .1, Z(.76) - Z(.27), (s * w * .985, .27, (Z(.76) + Z(.27)) / 2), '#1c1c1d')
    rond(A, 'uni', 1.0 * w, .2, .08, (0, .5, -2.33), '#0e0f10', .03); [bloc(A, 'metal', .96 * w, .014, .03, (0, .43 + i * .045, -2.375), '#6a6d70') for i in range(4)]; bloc(A, 'uni', .62, .09, .06, (0, .7, -2.35), '#111213'); A.ball('metal', .05, (0, .7, -2.385), (1, 1, .4), 10, tint='#c8ccd0', jit=0); rond(A, 'uni', 1.3 * w, .1, .1, (0, .36, 2.31), '#1a1a1b', .03)
    for z, ry in ((-2.385, PI), (2.36, 0)): bloc(A, 'uni', .46, .15, .015, (0, .6 if z > 0 else .4, z), '#e8e4d4', ry); ecrit(A, plaque, .09, (0, .6 if z > 0 else .4, z + (.01 if z > 0 else -.01)), '#23345a', ry=ry, gras=.006)
    [bloc(A, 'uni', .5, .012, .02, (x, H_(.29) + .05, Z(.285)), NOIR, .12) for x in (-.4, .25)]
    if taxi:
        y = hm + .02; rond(A, 'uni', .95, .06, .24, (0, y + .02, Z(.52)), NOIR, .02); rond(A, 'lueur', .9, .2, .2, (0, y + .13, Z(.52)), '#f0e8d0', .04); [ecrit(A, 'TAXI', .14, (0, y + .13, Z(.52) + q * .105), '#1a1a1a', ry=0 if q > 0 else PI, gras=.006) for q in (-1, 1)]; [ecrit(A, 'TAXI', .26, (s * (W_(.6) + .004), .62, Z(.62)), '#1a1a1a', ry=s * PI / 2, gras=.006) for s in (-1, 1)]; [bloc(A, 'uni', .006, .055, .085, (s * (W_(.45) + .003), .44 + (i % 2) * .055, Z(.33) + i * .085), '#1a1a1a') for s in (-1, 1) for i in range(22)]
BERLINE = [(0, .6), (.03, .74), (.1, .84), (.26, .95), (.34, .98), (.6, 1.0), (.84, 1.02), (.95, 1.0), (.985, .93), (1, .8)]; PAV = [(.25, .92), (.34, 1.22), (.43, 1.5), (.52, 1.58), (.64, 1.57), (.73, 1.46), (.8, 1.24), (.88, 1.0)]
HAYON = [(0, .66), (.03, .82), (.1, .92), (.22, .99), (.34, 1.02), (.6, 1.04), (.9, 1.05), (.975, 1.02), (1, .84)]; PAV2 = [(.21, .96), (.3, 1.3), (.38, 1.58), (.5, 1.66), (.7, 1.65), (.86, 1.6), (.93, 1.38), (.975, 1.02)]
auto('taxi', 450, '#e8a80c', BERLINE, PAV, 1.0, True, 'T4X1 42'); auto('voiture0', 451, '#7a1218', HAYON, PAV2, 1.0, plaque='GAZ 007'); auto('voiture1', 452, '#1f3a5c', BERLINE, PAV, 1.0, plaque='NYC 1886'); auto('voiture2', 453, '#b4b8bb', HAYON, PAV2, 1.0, plaque='PCH 1TT', jante='#5a5d60')

A = ici('bus', 454); C1, C2 = '#e4e6e6', '#1d4f86'  # autobus de ville
V = []; Zs = [-5.3, -5.26, -5.1, 5.1, 5.26, 5.3]; ins = [.12, .03, 0, 0, .03, .12]; Zz = [z for z in Zs[:3]] + list(np.linspace(-4.6, 4.6, 16)) + Zs[3:]
for z in Zz:
    e = np.interp(z, Zs, ins); w = 1.38 - e; y1 = 3.32 - e; d = [(0, .36), (w - .06, .36), (w, .44), (w, 2.0), (w - .01, y1 - .3), (w - .05, y1 - .12), (w - .17, y1 - .02), (0, y1 + .03)]; V += [(x, y, z) for x, y in d + [(-x, y) for x, y in d[-2:0:-1]]]
n = 14; F = [[j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n] for j in range(len(Zz) - 1) for i in range(n)] + [list(range(n)), [(len(Zz) - 1) * n + i for i in range(n)][::-1]]
me = bpy.data.meshes.new('b'); me.from_pydata(V, [], F); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); A.add('laque', V, [list(q.vertices) for q in me.polygons], C1, jit=0)
for s in (-1, 1):
    bloc(A, 'laque', .02, .5, 10.1, (s * 1.375, .72, 0), C2); bloc(A, 'laque', .022, .07, 10.1, (s * 1.375, 1.03, 0), '#d8a02a')
    portes = (-4.35, .55) if s > 0 else (); bloc(A, 'glace', .03, 1.25, 10.0, (s * 1.37, 2.12, 0), '#1b2226'); [bloc(A, 'uni', .035, 1.27, .05, (s * 1.372, 2.12, z), '#0c0d0e') for z in np.linspace(-5, 5, 9)]; [bloc(A, 'metal', .036, .03, 1.1, (s * 1.373, 2.45, z), '#4a4e52') for z in np.linspace(-4.37, 4.37, 8)]
    for z in portes: bloc(A, 'uni', .035, 2.45, 1.3, (s * 1.375, 1.65, z), '#17191b'); [bloc(A, 'glace', .04, 2.15, .52, (s * 1.378, 1.66, z + k), '#28333a') for k in (-.31, .31)]; [tube(A, 'metal', [(s * 1.42, 1.1, z + k), (s * 1.42, 2.1, z + k)], .018, '#d8a02a', 6) for k in (-.07, .07)]
    for z in (-3.2, 3.0): tour(A, 'uni', [(.0005, 0), (.6, 0), (.6, .02), (.0005, .02)], (s * 1.37, .5, z), '#0c0c0d', 28, (0, 0, -s * PI / 2)); roue(A, s * 1.27, .49, z, .49, .3, s, '#8a8e92', 8)
    ecrit(A, 'BUS DE VILLE', .24, (s * 1.39, .72, -1.4 if s > 0 else 1.4), '#f0f0ec', ry=s * PI / 2, gras=.008); tube(A, 'uni', [(s * 1.3, 2.75, -5.2), (s * 1.62, 2.8, -5.5), (s * 1.62, 2.4, -5.52)], .025, NOIR, 6, 3); rond(A, 'uni', .24, .42, .1, (s * 1.62, 2.2, -5.52), NOIR, .04)
for z, s in ((-5.3, -1), (5.3, 1)):
    ry = 0 if s > 0 else PI; w_, y_ = (2.45, 1.4) if s < 0 else (1.9, .8); rond(A, 'glace', w_, y_, .05, (0, 2.0 if s < 0 else 2.35, z), '#1b2429', .02); bloc(A, 'uni', 2.0, .34, .05, (0, 2.96, z), '#0b0b0c'); ecrit(A, '42 GARE CENTRALE', .19, (0, 2.96, z + s * .03), '#ffab2e', 'lumiere', ry, .01, large=1.8); [rond(A, 'glace' if s < 0 else 'laque', .32, .18, .06, (k * 1.0, .85, z), '#e4e8ea' if s < 0 else '#8f1414', .03) for k in (-1, 1)]; rond(A, 'uni', 2.7, .24, .14, (0, .47, z), '#1c1d1f', .04); bloc(A, 'uni', .46, .15, .02, (0, .68, z + s * .02), '#e8e4d4', ry)
bloc(A, 'uni', .05, 1.4, .06, (0, 2.0, -5.32), '#0c0d0e'); [tube(A, 'uni', [(k * .1, 1.36, -5.34), (k * .75, 1.9, -5.35)], .015, NOIR, 5) for k in (-1, 1)]; bloc(A, 'uni', 1.6, .7, .03, (0, 1.3, 5.31), '#2a2d30'); [bloc(A, 'uni', 1.5, .02, .02, (0, 1.03 + i * .07, 5.335), '#0f1011') for i in range(9)]; rond(A, 'metal', 1.7, .22, 2.4, (0, 3.42, 2.2), '#c8cccc', .06); rond(A, 'metal', 1.4, .16, 1.4, (0, 3.4, -2.4), '#c8cccc', .05)

# ---------- Ce qu'on percute ----------
A = ici('panneau', 460); tube(A, 'metal', [(0, 0, 0), (0, 3.2, 0)], .045, '#8b9094', 10); tour(A, 'metal', [(.0005, -.02), (.78, -.02), (.8, 0), (.78, .02), (.0005, .02)], (0, 2.45, .07), '#9a9ea2', 36, (PI / 2, 0, 0)); tour(A, 'laque', [(.76, 0), (.76, .012), (.0005, .012)], (0, 2.45, .09), '#efefec', 36, (PI / 2, 0, 0)); tour(A, 'laque', [(.71, 0), (.71, .01), (.0005, .01)], (0, 2.45, .1), '#b3151b', 36, (PI / 2, 0, 0)); bloc(A, 'uni', 1.05, .22, .012, (0, 2.45, .118), '#f0f0ec'); bloc(A, 'metal', .8, .26, .02, (0, 1.42, .06), '#e8e6e0'); ecrit(A, 'SENS INTERDIT', .1, (0, 1.42, .075), '#1a1a1a', gras=.006); [bloc(A, 'metal', .14, .06, .06, (0, y, .035), ACIER) for y in (2.75, 2.15)]; tour(A, 'beton', [(.2, 0), (.18, .05), (.0005, .06)], (0, 0, 0), '#a8a49c', 14)
A = ici('feu', 461); M_ = '#6a7074'  # mât à gauche (x = -6,2), bras au-dessus de la route
tour(A, 'metal', [(.34, 0), (.34, .08), (.2, .16), (.19, .9), (.15, 1.0), (.12, 7.3), (.0005, 7.34)], (-6.2, 0, 0), M_, 16); tube(A, 'metal', [(-6.2, 6.5, 0), (-3, 6.95, 0), (5.1, 7.0, 0)], .085, M_, 10, 5); bloc(A, 'uni', .5, .9, .4, (-6.2, 1.6, .3), '#7b8184'); bloc(A, 'uni', .34, .34, .12, (-6.2, 2.6, .2), '#1a1b1c'); bloc(A, 'lumiere', .2, .2, .02, (-6.2, 2.6, .27), '#ff8a3a')
for x in (-2.6, 1.2, 4.6):
    tube(A, 'metal', [(x, 6.95, 0), (x, 6.75, 0)], .04, M_, 6); rond(A, 'uni', .42, 1.3, .3, (x, 6.05, 0), '#15171a', .05); bloc(A, 'uni', .72, 1.62, .03, (x, 6.05, 0), '#101113')
    for i, (c, on) in enumerate((('#ff2a1c', 1), ('#5a4412', 0), ('#123d26', 0))):
        for s in (-1, 1): A.cyl('lumiere' if on else 'glace', .14, .14, .04, (x, 6.46 - i * .41, s * .16), 20, (PI / 2, 0, 0), .01, tint=c, jit=0); q = np.linspace(-.35 * PI + PI / 2 - .5, 1.35 * PI - PI / 2 + .5 - .0, 11); Vv = [(x + math.cos(a) * .165, 6.46 - i * .41 + math.sin(a) * .165, s * zz) for a in np.linspace(-.25, PI + .25, 11) for zz in (.14, .4)]; A.add('uni', Vv + Vv, [[j * 2, j * 2 + 1, j * 2 + 3, j * 2 + 2] for j in range(10)] + [[22 + j * 2 + 2, 22 + j * 2 + 3, 22 + j * 2 + 1, 22 + j * 2] for j in range(10)], '#15171a', jit=0)
bloc(A, 'uni', 1.6, .36, .03, (-4.6, 6.4, .1), '#1f5a3c')
A = ici('canape', 462); CU = '#5e2f1c'; rond(A, 'cuir', 5.3, .42, 1.35, (0, .72, 0), CU, .1); rond(A, 'cuir', 5.3, 1.0, .42, (0, 1.4, -.55), CU, .16, 3, (-.1, 0, 0))
for i in range(3): rond(A, 'cuir', 1.62, .36, 1.12, ((i - 1) * 1.66, 1.06, .1), lin(CU) * 1.12, .12, 3); [A.ball('cuir', .035, ((i - 1) * 1.66 + a * .42, 1.5 + b * .28 + .05, -.315 - b * .03), (1, 1, .6), 8, tint=lin(CU) * .5, jit=0) for a in (-1, 0, 1) for b in (-.5, .5)]
for s in (-1, 1): rond(A, 'cuir', .5, .86, 1.4, (s * 2.72, 1.0, 0), CU, .1); A.cyl('cuir', .3, .3, 1.46, (s * 2.76, 1.5, 0), 22, (PI / 2, 0, 0), .08, tint=CU, jit=0); [A.ball('metal', .025, (s * 2.76 + math.sin(a) * .23, 1.5 + math.cos(a) * .23, .735), n=6, tint=LAITON, jit=0) for a in np.arange(12) / 12 * TAU]
A.cyl('cuir', .2, .2, 5.4, (0, 1.92, -.64), 18, (0, 0, PI / 2), .08, tint=CU, jit=0)
for x in (-1.5, 1.5): bloc(A, 'uni', 1.3, .08, 1.0, (x, .42, 0), '#8a6a48'); [(A.cyl('uni', .13, .13, .07, (x + a, .14, b), 14, (0, 0, PI / 2), .02, tint='#1c1c1d', jit=0), bloc(A, 'metal', .12, .16, .1, (x + a, .3, b), ACIER)) for a in (-.5, .5) for b in (-.38, .38)]; bloc(A, 'uni', .12, 1.62, .012, (x, 1.24, .74), '#c8741a'); bloc(A, 'uni', .12, .012, 1.4, (x, 2.13, 0), '#c8741a')
A = ici('trampoline', 463); [tube(A, 'metal', [(math.sin(a) * 1.55, .8, math.cos(a) * 1.55), (math.sin(a) * 1.6, .06, math.cos(a) * 1.6), (math.sin(a + .5) * 1.6, .06, math.cos(a + .5) * 1.6), (math.sin(a + .5) * 1.55, .8, math.cos(a + .5) * 1.55)], .035, '#9aa0a4', 8) for a in np.arange(4) / 4 * TAU]; tour(A, 'metal', [(1.55 + math.cos(a) * .04, .82 + math.sin(a) * .04) for a in np.linspace(-PI, PI, 9)], (0, 0, 0), '#9aa0a4', 40); tour(A, 'uni', [(1.24, .8), (1.24, .815), (.0005, .815)], (0, 0, 0), '#17181a', 40); tour(A, 'cuir', [(1.68, .8), (1.7, .84), (1.66, .89), (1.36, .87), (1.32, .84)], (0, 0, 0), '#1d4a94', 40)
[tube(A, 'metal', [(math.sin(a) * 1.22, .815, math.cos(a) * 1.22), (math.sin(a) * 1.4, .83, math.cos(a) * 1.4)], .018, '#c0c4c8', 5) for a in np.arange(48) / 48 * TAU]
A = ici('auvent', 464); n = 13  # toile tendue accrochée au mur, qui est en z = -1,7
for i in range(n): x = -2.86 + i * .44; c = ('#1f4a3a', '#e4dccb')[i % 2]; A.add('toile', [(x, 3.62, -1.65), (x + .44, 3.62, -1.65), (x + .44, 3.3, -.1), (x, 3.3, -.1), (x + .44, 2.98, 1.4), (x, 2.98, 1.4), (x + .44, 2.66, 1.42), (x, 2.66, 1.42)], [[3, 2, 1, 0], [5, 4, 2, 3], [7, 6, 4, 5]], c, jit=0)
[tube(A, 'metal', [(-2.86, y, z), (2.86, y, z)], .03, ACIER, 8) for y, z in ((3.6, -1.62), (2.95, 1.38), (3.27, -.1))]; [tube(A, 'metal', [(x, 2.93, 1.36), (x, 2.5, -1.65)], .025, ACIER, 6) for x in (-2.8, 0, 2.8)]
A = ici('hotdog', 465); IN = '#b9bdc0'; bloc(A, 'metal', 1.5, .8, 2.1, (0, .85, 0), IN); [bloc(A, 'metal', .02, .62, .62, (s * .76, .86, k), '#a4a8ac') for s in (-1, 1) for k in (-.68, 0, .68)]; [bloc(A, 'uni', .03, .03, .2, (s * .78, 1.08, k), NOIR) for s in (-1, 1) for k in (-.68, 0, .68)]; bloc(A, 'metal', 1.62, .05, 2.24, (0, 1.27, 0), '#cfd3d6'); [bloc(A, 'metal', .5, .06, .56, (.3, 1.31, k), '#dfe2e4') for k in (-.66, 0, .66)]; [roue(A, s * .82, .36, .55, .36, .12, s, '#a8acb0', 14) for s in (-1, 1)]; tube(A, 'metal', [(0, .5, -1.05), (0, .06, -1.05)], .04, ACIER, 8); tube(A, 'metal', [(-.5, 1.1, 1.05), (-.5, 1.15, 1.35), (.5, 1.15, 1.35), (.5, 1.1, 1.05)], .025, ACIER, 6)
[plan(A, 'lueur', .5, .3, (s * .775, .9, k), ('#c9302a', '#e0a82a')[k > 0], s * PI / 2) for s in (-1, 1) for k in (-.34, .34)]; [ecrit(A, 'HOT-DOGS', .2, (s * .79, .9, 0), '#fff4e0', ry=s * PI / 2, gras=.008, large=1.05) for s in (-1, 1)]; tube(A, 'metal', [(-.3, 1.27, 0), (-.3, 2.95, 0)], .03, '#d8dcde', 8)
for i in range(8):  # parasol
    a, b = i / 8 * TAU, (i + 1) / 8 * TAU; c = ('#b8261e', '#e9e2d0')[i % 2]; P0 = (-.3, 3.05, 0); q = lambda a, r, y: (-.3 + math.sin(a) * r, y, math.cos(a) * r); Vv = [P0, q(a, .75, 2.82), q(b, .75, 2.82), q(a, 1.4, 2.45), q(b, 1.4, 2.45), q(a, 1.41, 2.28), q(b, 1.41, 2.28)]; A.add('toile', Vv, [[0, 1, 2], [1, 3, 4, 2], [3, 5, 6, 4]], c, jit=0)
for k in (-.45, .05, .5): A.tube('uni', [(-.4, 1.36, k - .18), (-.4, 1.38, k), (-.4, 1.36, k + .18)], .075, 10, 3, '#c98d4e', jit=0); A.tube('uni', [(-.4, 1.43, k - .22), (-.4, 1.45, k), (-.4, 1.43, k + .22)], .045, 8, 3, '#8c2f1c', jit=0)
[(tour(A, 'uni', [(.06, 0), (.06, .2), (.02, .28), (.012, .36), (.0005, .36)], (-.62, 1.3, k), c, 10)) for k, c in ((-.85, '#b3201a'), (-.7, '#d9a21a'))]
A = ici('benne', 466); V_ = '#2f5240'  # benne à ordures
[bloc(A, 'uni', 4.0, 1.5, .08, (0, 1.05, s * 1.15), V_) for s in (-1, 1)]; [bloc(A, 'uni', .08, 1.5, 2.3, (s * 1.98, 1.05, 0), V_) for s in (-1, 1)]; bloc(A, 'uni', 4, .1, 2.3, (0, .32, 0), '#22382c'); [bloc(A, 'uni', 4.2, .12, .16, (0, 1.84, s * 1.18), V_) for s in (-1, 1)]; [bloc(A, 'uni', .16, .12, 2.4, (s * 2.02, 1.84, 0), V_) for s in (-1, 1)]; [bloc(A, 'uni', .12, 1.46, .12, (x, 1.05, s * 1.22), lin(V_) * .85) for x in (-1.9, -.95, 0, .95, 1.9) for s in (-1, 1)]; [bloc(A, 'metal', .5, .2, .3, (s * 2.15, 1.2, 0), '#3f5f4e') for s in (-1, 1)]
[A.ball('cuir', r, p, (1.15, .75, 1), 14, tint=c, wob=.18, jit=0) for p, r, c in (((-1.2, 1.5, .1), .72, '#1c1d20'), ((.2, 1.45, -.3), .8, '#26282b'), ((1.25, 1.5, .2), .66, '#17181a'), ((-.3, 1.6, .6), .5, '#2c2e31'))]; [bloc(A, 'uni', .9, .5, .7, (x, y, z), '#a07a4e', r) for x, y, z, r in ((.8, 1.85, -.5, .4), (-1.5, 1.95, -.5, .9))]; [A.cyl('uni', .16, .16, .1, (s * 1.7, .16, z), 14, (0, 0, PI / 2), .02, tint='#1a1a1b', jit=0) for s in (-1, 1) for z in (-.9, .9)]; ecrit(A, 'PROPRETÉ URBAINE', .22, (0, 1.2, 1.285), '#d8dcd4', gras=.01, large=2.6)
A = ici('fontaine', 467); PI_ = '#e6dfd0'; tour(A, 'pierre', [(3.2, 0), (3.2, .14), (3.0, .2), (2.95, .3), (2.95, .74), (3.02, .8), (3.12, .86), (3.12, .98), (2.7, .98), (2.66, .5), (.0005, .5)], (0, 0, 0), PI_, 40); tour(A, 'glace', [(2.68, .74), (.0005, .74)], (0, 0, 0), '#4a6a70', 40); tour(A, 'pierre', [(.62, .5), (.62, .8), (.4, .92), (.26, 1.1), (.22, 1.4), (.3, 1.62), (.24, 1.75), (.5, 1.95), (1.2, 2.2), (1.42, 2.36), (1.44, 2.46), (1.36, 2.46), (1.2, 2.34), (.0005, 2.3)], (0, 0, 0), PI_, 32); tour(A, 'glace', [(1.32, 2.42), (.0005, 2.42)], (0, 0, 0), '#4a6a70', 28); tour(A, 'pierre', [(.2, 2.3), (.14, 2.6), (.24, 2.8), (.2, 3.0), (.08, 3.1), (.0005, 3.25)], (0, 0, 0), PI_, 16); [A.tube('eau', [(math.sin(a) * 1.4, 2.42, math.cos(a) * 1.4), (math.sin(a) * 1.75, 2.1, math.cos(a) * 1.75), (math.sin(a) * 1.95, .76, math.cos(a) * 1.95)], [.03, .04, .055], 6, 4, '#dfeef2', jit=0) for a in np.arange(12) / 12 * TAU]

# ---------- Le toit de départ, en haut d'un immeuble en travers de l'avenue ----------
A = ici('toit', 470); H = 30; w, d = 27, 17
with A.at((0, 0, .1), PI): T = [(x - .8, x + .8, 5.6 + j * 3.6, 7.8 + j * 3.6) for j in range(7) for x in (-11.4, -8, -4.6, 4.6, 8, 11.4, -1.3, 1.3)]; mur(A, 'brique', -w / 2, w / 2, 0, H - .1, T, .34, '#e4d8d0'); [(fenetre(A, *t, -.3, '#e4dfd2'), bloc(A, 'pierre', 2.0, .2, .4, ((t[0] + t[1]) / 2, t[2] - .1, .05), '#d9d2c2'), bloc(A, 'pierre', 2.0, .4, .14, ((t[0] + t[1]) / 2, t[3] + .2, .05), '#d9d2c2')) for t in T]
with A.at((0, 0, .1 + d), 0): mur(A, 'brique', -w / 2, w / 2, 0, H - .1, (), 0, '#e4d8d0')
for s in (-1, 1):
    with A.at((s * w / 2, 0, .1 + d / 2), s * PI / 2): mur(A, 'brique', -d / 2, d / 2, 0, H - .1, (), 0, '#e4d8d0')
xs = coupes([-w / 2, w / 2], 1.5); zs = coupes([.1, d + .1], 1.5); n = len(xs); V = [(x, H, z) for z in zs for x in xs]; F = [[j * n + i, (j + 1) * n + i, (j + 1) * n + i + 1, j * n + i + 1] for j in range(len(zs) - 1) for i in range(n - 1)]; A.add('trottoir', V, F, '#f0e8dc', monde(A, V, F, 'trottoir'), jit=0)
def muret(x0, x1, z0, z1): l, p = x1 - x0, z1 - z0; bloc(A, 'brique', l, 1.0, p, ((x0 + x1) / 2, H + .5, (z0 + z1) / 2), '#e4d8d0'); bloc(A, 'beton', l + .16, .12, p + .16, ((x0 + x1) / 2, H + 1.06, (z0 + z1) / 2), '#d0cabd')
muret(-13.5, -13.1, .1, 17.1); muret(13.1, 13.5, .1, 17.1); muret(-13.1, 13.1, 16.7, 17.1); muret(-13.1, -6.8, .1, .5); muret(6.8, 13.1, .1, .5); [bloc(A, 'uni', .5, .02, .5, (-6.4 + i * .985, H + .008, .4), ('#d9a21a', '#1c1c1d')[i % 2]) for i in range(14)]
citerne(A, -10.2, H, 9.8, 1.0); clim(A, 10.8, H, 9.4, 1.3); clim(A, 10.8, H, 12.2, 1.1); bloc(A, 'brique', 3.6, 2.7, 2.6, (-4.5, H + 1.35, 15.2), '#e4d8d0'); bloc(A, 'beton', 3.9, .16, 2.9, (-4.5, H + 2.78, 15.2), '#c8c2b6'); bloc(A, 'uni', 1.0, 2.1, .08, (-4.5, H + 1.05, 13.88), '#7a2f26'); bloc(A, 'lueur', .3, .14, .1, (-4.5, H + 2.35, 13.85), '#ffe2b0')
[(tour(A, 'metal', [(.14, 0), (.14, .8)], (x, H, z), ALU, 12), tour(A, 'metal', [(.27, .72), (.3, .86), (.0005, 1.15)], (x, H, z), ALU, 14)) for x, z in ((6.8, 15.4), (8, 14.6), (11.6, 15.6))]
for x, z in ((-11.8, 2.6), (11.8, 2.6), (11.9, 5)):  # bacs plantés
    [bloc(A, 'uni', 1.5, .2, .06, (x, H + .14 + i * .22, z + s * .72), '#8a6444') for i in range(4) for s in (-1, 1)]; [bloc(A, 'uni', .06, .2, 1.5, (x + s * .72, H + .14 + i * .22, z), '#7d5a3c') for i in range(4) for s in (-1, 1)]; bloc(A, 'uni', 1.4, .06, 1.4, (x, H + .8, z), '#3a2a1e'); k = 260; q = A.r.normal(size=(k, 3)); q /= np.linalg.norm(q, axis=1)[:, None]; A.leaves(np.array((x, H + 1.25, z)) + q * A.r.uniform(.3, .75, (k, 1)) * (1, .7, 1), q + (0, .5, 0), .26, ['#4a6b35', '#5d7f3f', '#3f5c2d', '#7b9a4c'], asp=.6)
for s in (-1, 1):  # guirlandes d'ampoules
    tube(A, 'metal', [(s * 12.9, H, 1), (s * 12.9, H + 4.2, 1)], .05, ACIER, 8); tube(A, 'metal', [(s * 12.9, H, 16), (s * 12.9, H + 4.2, 16)], .05, ACIER, 8); pts = [(s * 12.9, H + 4.1 - 1.0 * (1 - ((z - 8.5) / 7.5) ** 2), z) for z in np.linspace(1, 16, 14)]; tube(A, 'uni', pts, .015, NOIR, 5); [A.ball('lumiere', .07, (p[0], p[1] - .1, p[2]), n=8, tint='#ffd9a0', jit=0) for p in pts[1:-1]]
for x, z, ry in ((-7.6, 11.6, .6), (-6, 12.4, -.5), (7.6, 9.6, -1.2)):  # chaises de toit
    with A.at((x, H, z), ry): [bloc(A, 'uni', .72, .04, .1, (0, .45, -.3 + i * .13), '#a8825a') for i in range(5)]; [bloc(A, 'uni', .1, .75, .04, (-.3 + i * .15, .82, -.36), '#a8825a', 0, -.2) for i in range(5)]; [tube(A, 'uni', [(a, 0, b), (a, .62, b)], .03, '#8a6846', 6) for a in (-.36, .36) for b in (-.3, .28)]; [bloc(A, 'uni', .1, .04, .75, (a, .63, 0), '#a8825a') for a in (-.38, .38)]
A = ici('barbecue', 471); tour(A, 'laque', [(.0005, .72), (.3, .74), (.55, .88), (.7, 1.08), (.76, 1.28), (.78, 1.33), (.74, 1.33), (.66, 1.1), (.0005, .95)], (0, 0, 0), '#1c1d1f', 32); [tube(A, 'metal', [(math.sin(a) * .42, .84, math.cos(a) * .42), (math.sin(a) * .66, .02, math.cos(a) * .66)], .025, ALU, 8) for a in (0, 2.1, 4.2)]; tour(A, 'uni', [(.66, 1.12), (.0005, 1.16)], (0, 0, 0), '#3a1d12', 24); [A.ball('lueur', .07, (A.r.uniform(-.42, .42), 1.16, A.r.uniform(-.42, .42)), n=6, tint=lin('#ff6a1e') * A.r.uniform(.3, 1.2), jit=0) for _ in range(26)]
[tube(A, 'metal', [(x, 1.345, -.74 * math.sqrt(max(.02, 1 - (x / .76) ** 2))), (x, 1.345, .74 * math.sqrt(max(.02, 1 - (x / .76) ** 2)))], .009, '#9aa0a4', 5) for x in np.linspace(-.68, .68, 21)]; [A.tube('uni', [(x, 1.4, z - .2), (x + .03, 1.42, z), (x, 1.4, z + .2)], .055, 9, 3, '#8c3a1e', jit=0) for x, z in ((-.35, -.1), (-.12, .1), (.1, -.05))]; [rond(A, 'uni', .32, .07, .26, (x, 1.39, z), '#5e2a18', .03) for x, z in ((.42, .2), (.36, -.28))]; tour(A, 'metal', [(.68, .3), (.7, .32), (.66, .32), (.0005, .3)], (0, 0, 0), '#55585b', 24)

# ---------- Ce qu'on tient, ce qu'on lance ----------
A = ici('extincteur', 480); RO = '#b3140f'  # debout, poignée en haut, buse vers z positif
tour(A, 'laque', [(.0005, -.42), (.15, -.42), (.155, -.39), (.165, -.37), (.17, -.33), (.17, .1), (.165, .15), (.145, .2), (.1, .24), (.055, .26), (.05, .29), (.0005, .29)], (0, 0, 0), RO, 32); tour(A, 'uni', [(.172, -.42), (.176, -.41), (.176, -.36), (.171, -.35)], (0, 0, 0), '#141415', 32); tour(A, 'uni', [(.1712, -.2), (.1725, -.2), (.1725, .04), (.1712, .04)], (0, 0, 0), '#e8e4d8', 32); tour(A, 'uni', [(.1726, -.02), (.1735, -.02), (.1735, .015), (.1726, .015)], (0, 0, 0), '#b3140f', 32); ecrit(A, 'EAU + MOUSSE', .035, (0, -.09, .173), '#1a1a1a', gras=.004, large=.2)
A.cyl('metal', .045, .05, .09, (0, .33, 0), 14, b=.01, tint=LAITON, jit=0); A.cyl('metal', .032, .032, .02, (.06, .33, 0), 16, (0, 0, PI / 2), .004, tint='#e8e8e4', jit=0); rond(A, 'uni', .035, .02, .24, (0, .43, .05), '#141415', .008, r=(-.14, 0, 0)); rond(A, 'uni', .035, .018, .22, (0, .375, .06), '#141415', .008, r=(.1, 0, 0)); tour(A, 'metal', [(.03, -.006), (.036, 0), (.03, .006), (.024, 0), (.03, -.006)], (-.06, .39, 0), '#d8b040', 14, (0, 0, PI / 2))
A.tube('uni', [(0, .33, .04), (.02, .32, .16), (.09, .2, .23), (.1, .02, .22), (.07, -.02, .26)], .017, 10, 5, '#141415', jit=0); tour(A, 'uni', [(.018, 0), (.024, .05), (.045, .17), (.04, .17), (.0005, .08)], (.06, -.015, .25), '#141415', 16, (PI / 2, 0, 0))
A = ici('fanion', 481); tube(A, 'metal', [(0, 0, 0), (0, 2.92, 0)], .028, '#c0c4c8', 10); A.ball('metal', .05, (0, 2.95, 0), n=12, tint=LAITON, jit=0); tour(A, 'beton', [(.3, 0), (.3, .06), (.26, .1), (.05, .12), (.0005, .12)], (0, 0, 0), '#b0aca4', 20)
A = ici('saucisse', 482); A.tube('uni', [(0, 0, -.42), (0, .05, -.1), (0, .05, .1), (0, 0, .42)], [.09, .12, .12, .09], 12, 4, '#8a3018', jit=0)

# ---------- Matières de cuisson, lumière du ciel, export ----------
CUIRE = 'cuire' in sys.argv; Q = 128 if CUIRE else 12; SEUL = [a[5:] for a in sys.argv if a.startswith('seul=')]
if SEUL: M = {k: v for k, v in M.items() if k in SEUL[0].split(',')}
MAT = {}
for k in {m for A in M.values() for m in A.parts}:
    m = MAT[k] = bpy.data.materials.new(k); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'teinte'; x = nt.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; nt.links.new(a.outputs[0], x.inputs[6]); x.inputs[7].default_value = (*MOYENNE.get(k, (1, 1, 1)), 1); nt.links.new(x.outputs[2], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .8
    if k == 'vitrine': b.inputs['Alpha'].default_value = .08
objs = []; murs = []
def ecran_(cx, cy, w, h, d, x, y, z):  # volume voisin, invisible à l'export : il assombrit la rue comme les vrais immeubles
    bpy.ops.mesh.primitive_cube_add(size=1, location=(cx + x, cy - z, y)); o = bpy.context.object; o.scale = (w, d, h); m = MAT.setdefault('voisin', bpy.data.materials.new('voisin')); m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.3, .26, .21, 1); o.data.materials.append(m); murs.append(o)
for i, (n, A) in enumerate(M.items()):
    cx, cy = (i % 8) * 220, (i // 8) * 220
    for o in A.build(n, MAT): o.location = (cx, cy, 0); objs.append(o)
    if n == 'rue': [ecran_(cx, cy, 11, 26, 51, s * 19.6, 13, -34.5) for s in (-1, 1)]
    else: ecran_(cx, cy, 70, .1, 70, 0, -.08 if n != 'toit' else -.2, 0)
    if n.startswith('imm'): ecran_(cx, cy, 60, 22, 4, 0, 11, 30)
print('SOMMETS', {n: sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in objs if o.name.rsplit('_', 1)[0] == n) for n in M}, flush=True)
S = cycles(Q); S.cycles.max_bounces = 3; w = bpy.data.worlds.new('ciel'); S.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background']; bg.inputs[1].default_value = 1.0; tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); cr = nt.nodes.new('ShaderNodeValToRGB'); e = cr.color_ramp.elements; e[0].position = 0; e[0].color = (.95, .92, .86, 1); e[1].position = .8; e[1].color = (.5, .66, .95, 1); nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0])
so = sun((8, 30, 14), '#fff0d8', 3.4); so.hide_render = True; J = reunir(objs); cuire_reuni(J, 'jourA', ('DIRECT', 'INDIRECT'), Q); print('ciel cuit', flush=True); so.hide_render = False; bg.inputs[1].default_value = 0; cuire_reuni(J, 'jourB', ('INDIRECT',), Q); print('soleil cuit', flush=True)
for o in objs:
    me = o.data; me.color_attributes.new('jour', 'FLOAT_COLOR', 'POINT'); c = combler(me, lire(me, 'jourA') + lire(me, 'jourB')); me.color_attributes['jour'].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
exporter(objs, os.path.join(HERE, '..', 'public', 'brume3d', 'avenue') if not SEUL else '/tmp/w/essai', ('jour',), nom=lambda o: o.name.rsplit('_', 1)[0])
