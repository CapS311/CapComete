# L'avenue réaliste de « Ça va pschitter » : immeubles new-yorkais, rue, mobilier, voitures et toit de départ.
# blender -b --factory-startup --python avenue.py -- cuire     (sans « cuire » : essai rapide)
# Repère des immeubles : façade en z = 0, tournée vers z positif. La route d'un tronçon va de z = 0 à z = -60 (PAS dans shared/extincteur.js). Tailles des obstacles : OBJETS, au même endroit.
# Les textures viennent de textures_avenue.py ; les matières sont recréées dans public/js/arenes/extincteur/matieres.js.
import os, sys
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'atelier.py'), encoding='utf8').read())
TUILE = dict(brique=2.8, claire=2.8, pierre=5.6, beton=5.0, bitume=7.5, trottoir=6.0, loin=13.0, verre=13.0)  # taille d'une image de texture, en unités du jeu
UV.clear(); UV.update(TUILE)
MOYENNE = dict(brique=(.22, .09, .06), claire=(.42, .3, .18), pierre=(.5, .45, .36), beton=(.45, .43, .4), bitume=(.14, .14, .14), trottoir=(.38, .36, .33), loin=(.3, .24, .17), verre=(.12, .15, .17))
ALU, ACIER, NOIR, BLANC, LAITON = '#8d9196', '#565b60', '#1b1c1f', '#e9e6de', '#a98645'
M = {}
def ici(nom, seed): M[nom] = Atelier(seed); return M[nom]

# ---------- Formes ----------
def petit(A, mat, e):
    """dans les immeubles, les pièces minces vont dans une matière à part (fin, mfin), que le jeu ne dessine plus au loin"""
    return {'uni': 'fin', 'metal': 'mfin'}.get(mat, mat) if e < .13 and any(M.get(f'imm{k}') is A for k in range(7)) else mat
def bloc(A, mat, w, h, d, p, c='#ffffff', ry=0, rx=0, rz=0):
    """bloc à arêtes vives"""
    mat = petit(A, mat, sorted((w, h, d))[1])
    a, b, e = w / 2, h / 2, d / 2; V = []; F = []
    for n in ((0, 0, 1), (0, 0, -1), (1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0)):
        n = np.array(n, float); u = np.array((0, 0, -n[0])) if n[0] else np.array((1 if n[1] else n[2], 0, 0), float); v = np.cross(n, u); i = len(V); V += [(n + s * u + t * v) * (a, b, e) for s, t in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; F.append([i, i + 1, i + 2, i + 3])
    with A.at(p, ry, 1, rx, rz): A.add(mat, V, F, c, monde(A, V, F, mat), jit=0)
def rond(A, mat, w, h, d, p, c, b=.05, seg=2, r=(0, 0, 0)): A.box(mat, w, h, d, p, r, b=b, seg=seg, tint=c, jit=0)
def monde(A, V, F, mat):
    """texture calée sur le repère local : les briques se suivent d'un morceau à l'autre"""
    if mat not in UV: return None
    V = np.asarray(V, float); m = np.array(A.M); W = V @ m[:3, :3].T + m[:3, 3]; U = []
    for q in F: p = W[q]; n = np.abs(np.cross(p[1] - p[0], p[2] - p[0])); U.append([p[:, [2, 1]], p[:, [0, 2]], p[:, [0, 1]]][int(np.argmax(n))] / UV[mat])
    return U
def coupes(vals, pas):
    v = sorted(set(round(x, 4) for x in vals)); out = [v[0]]
    for a, b in zip(v, v[1:]): k = max(1, math.ceil((b - a) / pas)); out += [a + (b - a) * i / k for i in range(1, k + 1)]
    return out
def mur(A, mat, x0, x1, y0, y1, trous=(), prof=.4, c='#ffffff', z=0, pas=3.2):
    """mur percé : trous = [(x0, x1, y0, y1)], avec l'épaisseur du mur dans chaque ouverture"""
    xs = coupes([x0, x1] + [t for q in trous for t in q[:2]], pas); ys = coupes([y0, y1] + [t for q in trous for t in q[2:]], pas); n = len(xs); V = [(x, y, z) for y in ys for x in xs]; F = []
    for j in range(len(ys) - 1):
        for i in range(n - 1):
            x, y = (xs[i] + xs[i + 1]) / 2, (ys[j] + ys[j + 1]) / 2
            if not any(a < x < b and e < y < f for a, b, e, f in trous): F.append([j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i])
    A.add(mat, V, F, c, monde(A, V, F, mat), jit=0); V = []; F = []; k = z - prof
    for a, b, e, f in trous:
        for q in ([(a, e, z), (a, e, k), (a, f, k), (a, f, z)], [(b, e, k), (b, e, z), (b, f, z), (b, f, k)], [(a, e, z), (b, e, z), (b, e, k), (a, e, k)], [(a, f, k), (b, f, k), (b, f, z), (a, f, z)]): i = len(V); V += q; F.append([i, i + 1, i + 2, i + 3])
    if V: A.add(mat, V, F, lin(c) * .92, monde(A, V, F, mat), jit=0)
def plan(A, mat, w, h, p, c, ry=0, rx=0):
    V = [(-w / 2, -h / 2, 0), (w / 2, -h / 2, 0), (w / 2, h / 2, 0), (-w / 2, h / 2, 0)]
    with A.at(p, ry, 1, rx): A.add(mat, V, [[0, 1, 2, 3]], c, monde(A, V, [[0, 1, 2, 3]], mat), jit=0)
VITRES = ['#2c363d', '#232c33', '#364149', '#1f272d', '#3d4a52']; STORES = ['#b9b2a2', '#a39c8e', '#cfc9ba', '#8a7f70']; CHAUD = '#c99a5a'
def fenetre(A, x0, x1, y0, y1, z, cadre=BLANC, croix=(1, 1), store=.45, e=.09, mat='uni'):
    """châssis à guillotine : cadre, traverse, petits bois, vitre, store plus ou moins baissé"""
    w, h, x, y = x1 - x0, y1 - y0, (x0 + x1) / 2, (y0 + y1) / 2; c = VITRES[A.r.integers(len(VITRES))] if A.r.random() > .07 else CHAUD
    s = A.r.uniform(.2, .75) if A.r.random() < store else 0; t = y1 - h * s
    if s: plan(A, 'glace', w, h * s, (x, (t + y1) / 2, z), STORES[A.r.integers(len(STORES))])
    plan(A, 'glace', w, t - y0, (x, (y0 + t) / 2, z), c)
    for k in (-1, 1): bloc(A, mat, e, h, .1, (x + k * (w - e) / 2, y, z + .04), cadre); bloc(A, mat, w, e, .1, (x, y + k * (h - e) / 2, z + .04), cadre)
    for i in range(1, croix[0] + 1): bloc(A, mat, w, e * (.8 if croix[0] == 1 else .5), .12, (x, y0 + h * i / (croix[0] + 1), z + .05), cadre)
    for i in range(1, croix[1] + 1): bloc(A, mat, e * .5, h, .08, (x0 + w * i / (croix[1] + 1), y, z + .03), cadre)
def moulure(A, mat, prof, w, d, c, cy=0, fond=False):
    """profil [(saillie, hauteur)] qui fait le tour de l'immeuble : façade et deux côtés"""
    V = []; F = []; m = len(prof)
    for o, y in prof: V += [(-w / 2 - o, y, -d), (-w / 2 - o, y, o), (w / 2 + o, y, o), (w / 2 + o, y, -d)]
    V2 = []
    for s in range(3):
        for j in range(m - 1): i = len(V2); V2 += [V[j * 4 + s], V[j * 4 + s + 1], V[j * 4 + 4 + s + 1], V[j * 4 + 4 + s]]; F.append([i, i + 1, i + 2, i + 3])
    if fond:  # dessus plat, vers le centre
        y = prof[-1][1]; i = len(V2); o = prof[-1][0]; V2 += [(-w / 2 - o, y, o), (w / 2 + o, y, o), (w / 2 + o, y, -d), (-w / 2 - o, y, -d)]; F.append([i, i + 1, i + 2, i + 3])
    A.add(mat, V2, F, c, monde(A, V2, F, mat), jit=0)
def corniche(A, w, d, y, c, mat='uni', s=1, dents=True):
    moulure(A, mat, [(0, y - 1.5 * s), (.1 * s, y - 1.45 * s), (.1 * s, y - .8 * s), (.22 * s, y - .74 * s), (.22 * s, y - .5 * s), (.62 * s, y - .34 * s), (.68 * s, y - .3 * s), (.68 * s, y - .16 * s), (.82 * s, y - .02 * s), (.82 * s, y + .04 * s), (-.1, y + .12 * s)], w, d, c)
    if dents:
        n = int(w / (.42 * s)); [bloc(A, mat, .2 * s, .2 * s, .26 * s, (-w / 2 + (i + .5) * w / n, y - .62 * s, .3 * s), c) for i in range(n)]
        for x in np.linspace(-w / 2 + .4, w / 2 - .4, 5): bloc(A, mat, .3 * s, 1.0 * s, .42 * s, (x, y - .92 * s, .26 * s), c); bloc(A, mat, .34 * s, .3 * s, .62 * s, (x, y - .5 * s, .34 * s), c)
def tube(A, mat, pts, r, c, n=8, sub=1): A.tube(petit(A, mat, r * 2), pts, r, n, sub, c, jit=0)
def tour(A, mat, prof, p, c, n=20, r=(0, 0, 0)): A.lathe(mat, prof, n, p, c, r=r, jit=0)
POLICE = None
def ecrit(A, texte, h, p, c, mat='uni', ry=0, gras=.05, rx=0, large=None):
    """lettres en relief, centrées"""
    cu = bpy.data.curves.new('t', 'FONT'); cu.body = texte; cu.size = h * 1.38; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.extrude = gras / 2; cu.resolution_u = 3; cu.offset = .012 * h; o = bpy.data.objects.new('t', cu); bpy.context.scene.collection.objects.link(o)
    me = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); V = np.array([v.co[:] for v in me.vertices]); F = [list(q.vertices) for q in me.polygons]; bpy.data.objects.remove(o)
    if large and np.ptp(V[:, 0]) > large: V[:, 0] *= large / np.ptp(V[:, 0])
    with A.at(p, ry, 1, rx): A.add(mat, V, F, c, monde(A, V, F, mat), smooth=False, jit=0)

# ---------- Rez-de-chaussée ----------
def boutique(A, w, h, metal, nom, cbande, clettre, z=0, porte=0, store=None):
    """vitrine de rue : pilastres, soubassement, grande glace, imposte, porte en retrait, enseigne, éclairage au-dessus"""
    a, b = -w / 2, w / 2; hb = h - 1.0; e = .42
    for x in (a + e / 2, b - e / 2): bloc(A, 'uni', e, hb, .5, (x, hb / 2, z - .1), metal); bloc(A, 'uni', e + .14, .22, .62, (x, .11, z - .08), metal); bloc(A, 'uni', e + .14, .18, .62, (x, hb - .1, z - .08), metal); bloc(A, 'uni', e * .5, hb - .9, .06, (x, hb / 2, z + .17), lin(metal) * 1.25)
    p0, p1 = porte - .85, porte + .85; hv = hb - .75  # haut de la porte et des glaces, sous l'imposte
    for x0, x1 in ((a + e, p0), (p1, b - e)):
        if x1 - x0 < .5: continue
        c = (x0 + x1) / 2; l = x1 - x0; bloc(A, 'uni', l, .55, .34, (c, .275, z - .12), metal); bloc(A, 'uni', l - .3, .3, .05, (c, .29, z + .06), lin(metal) * .7); interieur(A, x0, x1, .55, hv, z)
        plan(A, 'vitrine', l, hv - .55, (c, (hv + .55) / 2, z - .04), '#ffffff'); n = max(1, round(l / 2.2)); [bloc(A, 'metal', .07, hv - .55, .12, (x0 + l * i / n, (hv + .55) / 2, z - .03), ACIER) for i in range(n + 1)]
        plan(A, 'glace', l, hb - hv - .1, (c, (hb + hv) / 2 + .02, z - .06), VITRES[2]); m = max(2, round(l / .8)); [bloc(A, 'uni', .06, hb - hv, .1, (x0 + l * i / m, (hb + hv) / 2, z - .02), metal) for i in range(1, m)]
    bloc(A, 'uni', b - a - 2 * e, .12, .3, ((a + b) / 2, hv + .02, z - .06), metal)
    # porte en retrait
    for s, x in ((1, p0), (-1, p1)): bloc(A, 'uni', .08, hv, .9, (x, hv / 2, z - .4), metal)
    plan(A, 'glace', 1.5, hv - .5, (porte, hv / 2 + .15, z - .82), VITRES[1]); [bloc(A, 'uni', *q, (porte + dx, y, z - .8), metal) for q, dx, y in (((.16, hv, .1), -.72, hv / 2), ((.16, hv, .1), .72, hv / 2), ((1.5, .34, .1), 0, .17), ((1.5, .16, .1), 0, hv - .5), ((1.5, .14, .1), 0, hv - .06))]; tube(A, 'metal', [(porte + .5, 1.0, z - .7), (porte + .5, 1.7, z - .7)], .03, LAITON); plan(A, 'glace', 1.5, hb - hv, (porte, (hb + hv) / 2, z - .06), VITRES[2])
    bloc(A, 'beton', 1.7, .1, .9, (porte, .05, z - .35), '#b8b4ac')
    # enseigne
    bloc(A, 'uni', b - a, .92, .3, ((a + b) / 2, hb + .48, z + .06), cbande); bloc(A, 'uni', b - a + .1, .1, .44, ((a + b) / 2, hb + .98, z + .1), metal); bloc(A, 'uni', b - a + .06, .08, .4, ((a + b) / 2, hb + .02, z + .08), metal); ecrit(A, nom, .52, ((a + b) / 2, hb + .47, z + .23), clettre, large=(b - a) * .82)
    for x in np.linspace(a + 1.4, b - 1.4, 4): tube(A, 'uni', [(x, hb + 1.1, z + .1), (x, hb + 1.32, z + .5), (x, hb + 1.18, z + .72)], .025, NOIR, 6, 3); tour(A, 'uni', [(.13, 0), (.05, .13), (.0005, .15)], (x, hb + 1.04, z + .74), NOIR, 10); A.ball('lumiere', .05, (x, hb + 1.06, z + .74), n=6, tint='#ffd9a0', jit=0)
    if store:  # toile rayée, armature et lambrequin
        c1, c2 = store; n = 16; l = (b - a - .3) / n
        for i in range(n): x = a + .15 + (i + .5) * l; c = (c1, c2)[i % 2]; A.add('toile', [(x - l / 2, hb + .02, z + .22), (x + l / 2, hb + .02, z + .22), (x + l / 2, hb - .85, z + 1.7), (x - l / 2, hb - .85, z + 1.7), (x - l / 2, hb - 1.12, z + 1.71), (x + l / 2, hb - 1.12, z + 1.71)], [[3, 2, 1, 0], [4, 5, 2, 3]], c, jit=0)
        for x in (a + .2, b - .2): tube(A, 'metal', [(x, hb - .9, z + 1.66), (x, hb - .9, z + .1)], .025, ACIER, 6)
def interieur(A, x0, x1, y0, y1, z, prof=1.5):
    """fond de magasin éclairé, avec rayonnages"""
    l = x1 - x0; c = (x0 + x1) / 2; T = lambda k: lin('#a98a64') * k; Z = z - prof
    A.add('uni', [(x0, y0, z - .1), (x1, y0, z - .1), (x1, y0, Z), (x0, y0, Z), (x0, y1, z - .1), (x1, y1, z - .1), (x1, y1, Z), (x0, y1, Z)], [[0, 1, 2, 3], [7, 6, 5, 4]], T(.8), jit=0); A.add('lueur', [(x0, y0, Z), (x1, y0, Z), (x1, y1, Z), (x0, y1, Z), (x0, y0, z - .1), (x0, y1, z - .1), (x1, y0, z - .1), (x1, y1, z - .1)], [[0, 1, 2, 3], [4, 0, 3, 5], [1, 6, 7, 2]], T(.3), jit=0)
    for j in range(3):
        y = y0 + .35 + j * .62; bloc(A, 'uni', l - .2, .05, .3, (c, y, Z + .18), '#5a4634'); x = x0 + .25
        while x < x1 - .3: h = A.r.uniform(.18, .42); q = A.r.uniform(.1, .26); bloc(A, 'lueur', q, h, .18, (x + q / 2, y + h / 2 + .03, Z + .2), lin(['#a8443a', '#c9a24a', '#4a6a86', '#d8d0c0', '#5e7a4e', '#7a4a5e'][A.r.integers(6)]) * A.r.uniform(.3, .75)); x += q + A.r.uniform(.03, .16)
    for x in np.linspace(x0 + .5, x1 - .5, max(1, round(l / 1.4))): bloc(A, 'lumiere', .5, .04, .12, (x, y1 - .06, z - .7), '#ffe2b8')
def toiture(A, w, h, d, c='#6e6a66', acrotere=.9, mat='brique', cc='#ffffff', objets=('clim', 'cage', 'events')):
    y = h; plan(A, 'beton', w - .5, d - .5, (0, y, -d / 2), c, 0, -PI / 2)
    for s in (-1, 1): bloc(A, mat, .32, acrotere, d, (s * (w / 2 - .16), y + acrotere / 2, -d / 2), cc); bloc(A, 'beton', .46, .1, d + .1, (s * (w / 2 - .16), y + acrotere + .05, -d / 2), '#c8c2b6')
    for z in (-.16, -d + .16): bloc(A, mat, w, acrotere, .32, (0, y + acrotere / 2, z), cc); bloc(A, 'beton', w + .1, .1, .46, (0, y + acrotere + .05, z), '#c8c2b6')
    if 'cage' in objets: bloc(A, mat, 2.8, 2.5, 3, (-3.4, y + 1.25, -6.6), cc); bloc(A, 'beton', 3.1, .14, 3.3, (-3.4, y + 2.55, -6.6), '#b8b2a6'); bloc(A, 'uni', .95, 1.9, .06, (-3.4, y + .98, -5.07), '#4d5a55')
    if 'clim' in objets: clim(A, 3.2, y, -3.2); clim(A, 3.4, y, -6.8, 1.25)
    if 'events' in objets: [(tour(A, 'metal', [(.12, 0), (.12, .8)], (x, y, z), ALU, 10), tour(A, 'metal', [(.24, .74), (.26, .86), (.0005, 1.1)], (x, y, z), ALU, 12)) for x, z in ((.4, -8.6), (1.2, -2.2), (-.8, -3.4))]
def clim(A, x, y, z, s=1):
    with A.at((x, y, z), 0, s): bloc(A, 'metal', 1.7, 1.1, 1.3, (0, .75, 0), '#a9adb0'); [bloc(A, 'uni', 1.5, .03, .02, (0, .4 + i * .09, .655), '#5a5e62') for i in range(9)]; tour(A, 'uni', [(.52, 0), (.52, .1), (.47, .1), (.47, .02), (.0005, .02)], (0, 1.3, 0), '#3a3d40', 20); [bloc(A, 'metal', .9, .02, .1, (0, 1.36, 0), ACIER, k * PI / 3) for k in range(3)]; [bloc(A, 'uni', .1, .2, 1.2, (u, .1, 0), '#3a3d40') for u in (-.7, .7)]
def citerne(A, x, y, z, s=1):
    """château d'eau en douves de bois sur pieds d'acier"""
    with A.at((x, y, z), .3, s):
        P = [(-1.1, -1.1), (1.1, -1.1), (1.1, 1.1), (-1.1, 1.1)]; [tube(A, 'uni', [(a, 0, b), (a, 2.4, b)], .07, '#4a4038', 6) for a, b in P]; [tube(A, 'uni', [(P[i][0], .2 + 2 * k, P[i][1]), (P[(i + 1) % 4][0], 2.2 - 2 * k, P[(i + 1) % 4][1])], .025, '#4a4038', 5) for i in range(4) for k in (0, 1)]; [bloc(A, 'uni', 3.2, .16, .16, (0, 2.45, k), '#4a4038') for k in (-1.1, 0, 1.1)]
        n = 26
        for i in range(n): a = i / n * TAU; bloc(A, 'uni', 1.58 * TAU / n * .97, 2.8, .1, (math.sin(a) * 1.55, 3.95, math.cos(a) * 1.55), lin('#7d5f45') * A.r.uniform(.72, 1.15), a)
        [tour(A, 'metal', [(1.62, 0), (1.64, .03), (1.62, .06)], (0, yy, 0), '#4c4a48', 26) for yy in (2.8, 3.3, 3.9, 4.6, 5.2)]; tour(A, 'uni', [(1.85, 5.3), (1.84, 5.36), (.12, 6.5), (.0005, 6.55)], (0, 0, 0), '#5c5148', 13); tube(A, 'uni', [(1.75, .4, 0), (1.75, 5.3, 0)], .03, '#3c3836', 5); tube(A, 'uni', [(1.75, .4, .4), (1.75, 5.3, .4)], .03, '#3c3836', 5)
def climfen(A, x, y, z): bloc(A, 'metal', .75, .5, .5, (x, y + .27, z + .1), '#b4b2ac'); [bloc(A, 'uni', .62, .025, .02, (x, y + .1 + i * .08, z + .36), '#6a6a68') for i in range(5)]

# ---------- Immeubles : 12,6 de large, 11 de profondeur ----------
W, D_ = 12.6, 11.0
def flancs(A, mat, h, c, bas=0, fen=True, cadre=BLANC, pas=3.6, y0=6.0, prof=.3, w=W, d=D_, dz=0):
    """côtés et arrière : visibles aux carrefours"""
    for s in (-1, 1):
        with A.at((s * w / 2, 0, -d / 2 + dz), s * PI / 2):
            T = [(x - .65, x + .65, y, y + 1.9) for x in (-3.4, 0, 3.4) for y in np.arange(y0, h - 2.6, pas)] if fen else []; mur(A, mat, -d / 2, d / 2, bas, h, T, prof, c); [(fenetre(A, *t, -prof + .02, cadre, (1, 0)), bloc(A, 'pierre', 1.5, .16, .2, ((t[0] + t[1]) / 2, t[2] - .08, .05), '#d8d0c0')) for t in T]
    with A.at((0, 0, -d + dz), PI): mur(A, mat, -w / 2, w / 2, bas, h, (), 0, c)

A = ici('imm0', 411); h = 20.4  # immeuble de rapport en brique rouge, escalier de secours, boulangerie
T = [(x - .72, x + .72, 5.7 + j * 3.6, 7.9 + j * 3.6) for j in range(4) for x in (-4.6, -1.55, 1.55, 4.6)]; mur(A, 'brique', -W / 2, W / 2, 4.3, h, T, .34, np.array([1.75,1.2,1.05])); flancs(A, 'brique', h, np.array([1.7,1.15,1.0]), pas=3.6, y0=5.7); boutique(A, W, 4.3, '#12805a', 'BOULANGERIE', '#0f6b4b', '#e8c987', porte=-3.6, store=('#d8232a', '#e6ddcb'))
for i, t in enumerate(T):
    x = (t[0] + t[1]) / 2; fenetre(A, *t, -.3, '#e4dfd2'); bloc(A, 'pierre', 1.9, .2, .42, (x, t[2] - .1, .05), '#d9d2c2'); bloc(A, 'pierre', 1.96, .42, .14, (x, t[3] + .21, .05), '#d9d2c2'); bloc(A, 'pierre', .3, .54, .22, (x, t[3] + .24, .07), '#e2dccd'); bloc(A, 'pierre', 2.1, .1, .28, (x, t[3] + .47, .08), '#d9d2c2')
    if i in (4, 7, 13): climfen(A, x, t[2], .05)
moulure(A, 'pierre', [(0, 4.3), (.16, 4.34), (.2, 4.6), (.08, 4.7), (0, 4.74)], W, D_, '#d2cab9'); corniche(A, W, D_, h + .5, '#f0e6d0', s=1.05); toiture(A, W, h, D_); citerne(A, 1.4, h, -7.6, .82)
FER = '#23272a'
for j in range(4):  # escalier de secours : grilles ajourées, garde-corps, volées
    y = 5.45 + j * 3.6; [bloc(A, 'uni', 5.2, .03, .05, (0, y, .2 + k * .13), FER) for k in range(9)]; [bloc(A, 'uni', .06, .1, 1.24, (x, y - .05, .7), FER) for x in (-2.6, -.9, .9, 2.6)]; [tube(A, 'uni', [(-2.6, y + k, .12), (-2.6, y + k, 1.3), (2.6, y + k, 1.3), (2.6, y + k, .12)], .028, FER, 5) for k in (.5, .98)]; [bloc(A, 'uni', .022, .98, .022, (x, y + .49, 1.3), FER) for x in np.linspace(-2.6, 2.6, 23)]; [tube(A, 'uni', [(x, y - .05, 1.25), (x, y - .75, .04)], .03, FER, 5) for x in (-2.4, 2.4)]
    if j < 3:
        s = 1 if j % 2 else -1; [tube(A, 'uni', [(s * 1.9, y, zz), (-s * 1.5, y + 3.6, zz)], .035, FER, 5) for zz in (.45, 1.0)]; [bloc(A, 'uni', .24, .025, .55, (s * 1.9 - s * 3.4 * k / 13, y + 3.6 * k / 13, .725), FER) for k in range(1, 13)]
[tube(A, 'uni', [(-2.2 + k, 3.2, 1.2), (-2.2 + k, 6.3, 1.2)], .025, FER, 5) for k in (0, .4)]; [bloc(A, 'uni', .4, .025, .025, (-2.0, 3.4 + k * .3, 1.2), FER) for k in range(8)]

A = ici('imm1', 412); h = 28.2; C = np.array([1.95,1.5,0.85])  # grand immeuble bourgeois : socle de pierre, brique claire, dernier étage à arcades
T = [(x - .8, x + .8, 9.0 + j * 3.45, 11.2 + j * 3.45) for j in range(5) for x in (-4.5, -1.5, 1.5, 4.5)]; B2 = [(x - .85, x + .85, 5.4, 7.6) for x in (-4.5, -1.5, 1.5, 4.5)]; mur(A, 'claire', -W / 2, W / 2, 8.4, h, T, .36, C); mur(A, 'pierre', -W / 2, W / 2, 4.5, 8.4, B2, .42, '#ece6d8'); flancs(A, 'claire', h, C, pas=3.45, y0=5.55); boutique(A, W, 4.5, '#b01c2c', 'BRASSERIE', '#c81f34', '#e9d9a8', porte=0)
for t in B2: fenetre(A, *t, -.36, '#3a3a38', (1, 1)); x = (t[0] + t[1]) / 2; bloc(A, 'pierre', 2.1, .18, .4, (x, 5.3, .06), '#ddd6c6'); [bloc(A, 'pierre', .3, .5, .16, (x + k * .42, 7.86, .05), '#e4decf', 0, 0, -k * .16) for k in (-1, 0, 1)]
for i, t in enumerate(T):
    x = (t[0] + t[1]) / 2; j = i // 4; fenetre(A, *t, -.32, '#d8d2c4'); bloc(A, 'pierre', 2.0, .18, .36, (x, t[2] - .09, .05), '#ddd6c6'); [bloc(A, 'pierre', .2, 2.2, .12, (x + s * .9, t[2] + 1.1, .03), '#ddd6c6') for s in (-1, 1)]; bloc(A, 'pierre', 2.1, .3, .2, (x, t[3] + .15, .05), '#ddd6c6')
    if j == 0: bloc(A, 'pierre', 2.2, .14, .9, (x, t[2] - .06, .35), '#ddd6c6'); [bloc(A, 'uni', .025, .8, .025, (x + k, t[2] + .4, .74), FER) for k in np.linspace(-1.05, 1.05, 15)]; tube(A, 'uni', [(x - 1.06, t[2] + .82, .02), (x - 1.06, t[2] + .82, .74), (x + 1.06, t[2] + .82, .74), (x + 1.06, t[2] + .82, .02)], .03, FER, 5)
    if j == 4: a = np.linspace(0, PI, 13); r0, r1 = .82, 1.12; V = [(x + math.cos(q) * r, t[3] + .28 + math.sin(q) * r * .72, zz) for q in a for r, zz in ((r0, .14), (r1, .14), (r1, 0), (r0, 0))]; F = [[k * 4 + e, k * 4 + (e + 1) % 4, k * 4 + 4 + (e + 1) % 4, k * 4 + 4 + e] for k in range(12) for e in range(4)]; A.add('pierre', V, F, '#e4decf', monde(A, V, F, 'pierre'), jit=0); bloc(A, 'pierre', .26, .5, .26, (x, t[3] + 1.02, .1), '#e4decf')
    if i in (2, 9, 12): climfen(A, x, t[2], .05)
moulure(A, 'pierre', [(0, 4.5), (.18, 4.55), (.2, 4.8), (.06, 4.95), (0, 5)], W, D_, '#e0d9c9'); moulure(A, 'pierre', [(0, 8.2), (.12, 8.25), (.22, 8.5), (.22, 8.62), (0, 8.7)], W, D_, '#e0d9c9'); moulure(A, 'pierre', [(0, 22.2), (.14, 22.26), (.18, 22.44), (0, 22.5)], W, D_, '#e0d9c9'); corniche(A, W, D_, h + .6, '#b9ab92', 'pierre', 1.25); toiture(A, W, h, D_, mat='claire')

A = ici('imm2', 413); P = np.array([1.5,1.2,1.0])  # tour art déco en calcaire, à gradins
def fut(w, d, y0, y1, cx, z0, n, pas=3.5):
    """étage de la tour : travées verticales, allèges sombres en retrait entre les piles"""
    l = (w - .9) / n; T = [(cx - w / 2 + .45 + (i + .5) * l - l * .3, cx - w / 2 + .45 + (i + .5) * l + l * .3, y0 + .7, y1 - 1.3) for i in range(n)]; mur(A, 'pierre', cx - w / 2, cx + w / 2, y0, y1, T, .5, P, z0)
    for a, b, e, f in T:
        k = max(1, round((f - e) / pas)); s = (f - e) / k
        for j in range(k): fenetre(A, a, b, e + j * s + 1.0, e + (j + 1) * s, z0 - .44, '#4a4640', (1, 0)); bloc(A, 'uni', b - a, 1.0, .12, ((a + b) / 2, e + j * s + .5, z0 - .4), '#c98a2a'); [bloc(A, 'uni', .06, .8, .08, ((a + b) / 2 + q * (b - a) * .28, e + j * s + .5, z0 - .32), '#f0b83a') for q in (-1, 0, 1)]
    for i in range(n + 1): x = cx - w / 2 + .45 + i * l; bloc(A, 'pierre', .34, y1 - y0 + .5, .3, (min(max(x, cx - w / 2 + .17), cx + w / 2 - .17), (y0 + y1) / 2 + .25, z0 + .1), P); bloc(A, 'pierre', .2, .8, .24, (min(max(x, cx - w / 2 + .17), cx + w / 2 - .17), y1 + .7, z0 + .08), P)
    for s in (-1, 1):
        with A.at((cx + s * w / 2, 0, z0 - d / 2), s * PI / 2): T = [(x - .5, x + .5, y, y + 2) for x in np.linspace(-d / 2 + 1.5, d / 2 - 1.5, max(2, int(d / 2.8))) for y in np.arange(y0 + 1.6, y1 - 2.8, pas)]; mur(A, 'pierre', -d / 2, d / 2, y0, y1, T, .3, P); [fenetre(A, *t, -.26, '#4a4640', (1, 0)) for t in T]
    with A.at((cx, 0, z0 - d), PI): mur(A, 'pierre', -w / 2, w / 2, y0, y1, (), 0, P)
    bloc(A, 'beton', w - .1, .1, d - .1, (cx, y1, z0 - d / 2), '#9a948a'); [bloc(A, 'pierre', w, .5, .3, (cx, y1 + .25, z0 + zz), P) for zz in (-.15, -d + .15)]; [bloc(A, 'pierre', .3, .5, d, (cx + s * (w / 2 - .15), y1 + .25, z0 - d / 2), P) for s in (-1, 1)]
fut(W, D_, 5.4, 22, 0, 0, 5); fut(9.6, 8.4, 22, 34, 0, -1.3, 4); fut(6.6, 5.8, 34, 42, 0, -2.6, 3); fut(3.8, 3.4, 42, 47, 0, -3.8, 2)
boutique(A, W - 1.6, 4.4, '#7d6338', 'GRAND HOTEL', '#4a2470', '#d9b566', porte=0); [bloc(A, 'pierre', .9, 5.4, .6, (s * (W / 2 - .4), 2.7, -.15), P) for s in (-1, 1)]; bloc(A, 'pierre', W, 1.0, .5, (0, 4.95, -.1), P); moulure(A, 'pierre', [(0, 5.2), (.2, 5.3), (.2, 5.5), (0, 5.6)], W, D_, P); [bloc(A, 'pierre', .3, 4.4, D_, (s * (W / 2 - .15), 2.2, -D_ / 2), P) for s in (-1, 1)]
rond(A, 'uni', 4.6, .28, 2.2, (0, 3.5, .95), '#2a2520', .08); [bloc(A, 'lumiere', .08, .08, .08, (x, 3.34, 1.98), '#ffdca0') for x in np.linspace(-2.1, 2.1, 15)]; bloc(A, 'metal', 4.64, .06, 2.24, (0, 3.66, .95), LAITON)
for k, (r, y0, y1) in enumerate(((1.5, 47.5, 49.4), (1.05, 49.4, 51), (.6, 51, 52.4))): tour(A, 'pierre' if k < 2 else 'metal', [(r, y0), (r, y1 - .2), (r + .08, y1 - .15), (r + .08, y1), (.0005, y1)], (0, 0, -5.5), P if k < 2 else '#7a8a80', 8)
tour(A, 'metal', [(.3, 52.4), (.16, 53.4), (.05, 57), (.0005, 57.6)], (0, 0, -5.5), '#7a8a80', 8)

A = ici('imm3', 414); h = 38.0  # immeuble de bureaux : mur-rideau, meneaux d'acier, hall en retrait
n, e = 9, 11; y0 = 5.2; pw = W / n; ph = (h - y0) / e
def rideau(l, n):
    for j in range(e):
        y = y0 + j * ph; plan(A, 'glace', l, ph * .27, (0, y + ph * .135, .02), '#1f86a8')
        for i in range(n): s = A.r.random(); k = A.r.uniform(.15, .6) if s < .3 else 0; q = l / n; x = -l / 2 + (i + .5) * q; H = ph * .73; plan(A, 'glace', q, H * (1 - k), (x, y + ph * .27 + H * (1 - k) / 2, .0), lin('#2f9fc4') * A.r.uniform(.8, 1.25)); k and plan(A, 'glace', q, H * k, (x, y + ph - H * k / 2, .0), '#9aa09c')
        bloc(A, 'metal', l, .07, .14, (0, y + ph * .27, .05), '#80868a'); bloc(A, 'metal', l, .1, .16, (0, y, .05), '#80868a')
    for i in range(n + 1): bloc(A, 'metal', .08, h - y0 + .8, .26, (-l / 2 + i * l / n, (h + y0) / 2 + .4, .09), '#8b9195')
rideau(W, n)
for s in (-1, 1):
    with A.at((s * W / 2, 0, -D_ / 2), s * PI / 2): rideau(D_, 8)
with A.at((0, 0, -D_), PI): mur(A, 'beton', -W / 2, W / 2, 0, h, (), 0)
bloc(A, 'beton', W, .5, D_, (0, y0 - .25, -D_ / 2), '#d4d2cc'); [bloc(A, 'beton', .85, y0 - .5, .85, (x, (y0 - .5) / 2, -.5), '#d9d6cf') for x in (-5.8, -2, 2, 5.8)]; interieur(A, -W / 2 + .3, W / 2 - .3, .1, y0 - .6, -1.5, 2.6); plan(A, 'vitrine', W - .4, y0 - .6, (0, y0 / 2 - .25, -1.5), '#ffffff'); [bloc(A, 'metal', .07, y0 - .5, .14, (x, y0 / 2 - .25, -1.46), ACIER) for x in np.linspace(-W / 2 + .3, W / 2 - .3, 10)]; bloc(A, 'metal', W - .4, .1, .14, (0, 2.9, -1.46), ACIER)
[bloc(A, 'beton', .4, y0, D_ - 1.5, (s * (W / 2 - .2), y0 / 2, -D_ / 2 - .75), '#c8c5be') for s in (-1, 1)]; bloc(A, 'beton', W, .12, 1.6, (0, .06, -.8), '#9c9a94'); ecrit(A, 'BANQUE CENTRALE DU POURBOIRE', .4, (0, y0 - .25, .04), '#5a5f63', 'metal', large=9)
bloc(A, 'beton', W - .1, .1, D_ - .1, (0, h, -D_ / 2), '#8a8883'); [bloc(A, 'metal', W + .3, .25, .3, (0, h + .85, z), '#8b9195') for z in (.05, -D_)]; [bloc(A, 'metal', .3, .25, D_, (s * W / 2, h + .85, -D_ / 2), '#8b9195') for s in (-1, 1)]; bloc(A, 'metal', 6, 2.6, 4.4, (0, h + 1.3, -6), '#8a8f92'); [bloc(A, 'uni', 5.8, .05, .06, (0, h + .3 + i * .22, -3.78), '#5e6366') for i in range(11)]; clim(A, 4.4, h, -3); tube(A, 'metal', [(-4.6, h, -6), (-4.6, h + 8, -6)], .07, ALU); tube(A, 'metal', [(-5.2, h + 6, -6), (-4, h + 6, -6)], .03, ALU, 5)

A = ici('imm4', 415); h = 18.6; F_ = '#58b8b4'  # entrepôt à façade de fonte : colonnes engagées, grandes baies
for j in range(3):
    y = 4.9 + j * 4.4; T = [(-W / 2 + .55 + i * 2.32, -W / 2 + 2.45 + i * 2.32, y + .75, y + 3.75) for i in range(5)]; mur(A, 'uni', -W / 2, W / 2, y, y + 4.4, T, .55, F_); moulure(A, 'uni', [(0, y + 4.0), (.14, y + 4.05), (.18, y + 4.16), (.34, y + 4.3), (.34, y + 4.38), (0, y + 4.46)], W, D_, F_)
    for a, b, q, f in T: fenetre(A, a, b, q, f, -.5, '#f2ead8', (1, 1), .35, .1); bloc(A, 'uni', b - a + .1, .14, .3, ((a + b) / 2, q - .06, -.02), F_)
    for i in range(6): x = -W / 2 + .34 + i * 2.384; tour(A, 'uni', [(.25, 0), (.25, .12), (.2, .18), (.17, .26), (.15, 2.7), (.2, 2.76), (.17, 2.84), (.25, 3.02), (.27, 3.1), (.0005, 3.1)], (x, y + .72, .1), F_, 12); bloc(A, 'uni', .56, .7, .46, (x, y + .36, .03), F_); bloc(A, 'uni', .58, .14, .52, (x, y + 3.88, .06), F_)
flancs(A, 'brique', h, np.array([1.7,1.15,1.0]), pas=4.4, y0=5.8); boutique(A, W, 4.9, '#f2ead8', 'LAVERIE', '#e0582a', '#e8e4d8', porte=3.4); corniche(A, W, D_, h + .7, F_, s=1.35); toiture(A, W, h, D_, mat='brique'); citerne(A, 2.4, h, -7, .95)

A = ici('imm5', 416); h = 24.6  # ancienne usine : brique sombre, baies d'atelier à petits carreaux, linteaux d'acier
S_ = np.array([0.95,1.5,2.0]); T = [(x - 1.65, x + 1.65, 5.6 + j * 4.7, 9.0 + j * 4.7) for j in range(4) for x in (-4.05, 0, 4.05)]; mur(A, 'brique', -W / 2, W / 2, 4.6, h, T, .42, S_); flancs(A, 'brique', h, S_, pas=4.7, y0=6.2, cadre='#2c3130')
for i, t in enumerate(T): x = (t[0] + t[1]) / 2; fenetre(A, *t, -.36, '#262b2b', (3, 5), .12, .08); bloc(A, 'uni', 3.6, .34, .16, (x, t[3] + .17, .02), '#f2ead8'); bloc(A, 'beton', 3.6, .18, .4, (x, t[2] - .09, .06), '#b0aaa0'); [A.ball('metal', .045, (x + k, t[3] + .17, .11), n=6, tint='#6a4a3c', jit=0) for k in np.linspace(-1.6, 1.6, 7)]
for x in (-6.05, -2.02, 2.02, 6.05): bloc(A, 'brique', .5, h - 4.6, .26, (x, (h + 4.6) / 2, .1), S_)
boutique(A, W, 4.6, '#1c4f86', 'GARAGE & FILS', '#f0a020', '#efe8da', porte=4.2); moulure(A, 'beton', [(0, 4.6), (.14, 4.65), (.14, 4.85), (0, 4.95)], W, D_, '#b0aaa0'); [moulure(A, 'brique', [(0, h - 1.2 + k * .3), (.07 + k * .07, h - 1.2 + k * .3), (.07 + k * .07, h - .9 + k * .3)], W, D_, S_) for k in range(3)]; moulure(A, 'beton', [(.21, h - .3), (.32, h - .26), (.32, h - .1), (-.1, h + .02)], W, D_, '#a8a298'); toiture(A, W, h, D_, mat='brique', cc=S_); citerne(A, -.6, h, -8, 1.05); ecrit(A, 'FILATURE', 1.0, (0, h + .5, -.02), '#d8cfc0', gras=.08)

A = ici('imm6', 417); h = 32.0; G = np.array([1.9,1.02,0.85])  # résidence des années soixante : trame de béton, loggias
for j in range(8):
    y = 4.8 + j * 3.4; T = [(-W / 2 + .3 + i * 2.44, -W / 2 + 2.54 + i * 2.44, y + .35, y + 3.12) for i in range(5)]; mur(A, 'beton', -W / 2, W / 2, y, y + 3.4, T, .95, G)
    for i, (a, b, q, f) in enumerate(T):
        fenetre(A, a, b, q, f, -.9, '#8a8f90', (0, 1), .5, .08, 'metal'); bloc(A, 'metal', b - a, .05, .05, ((a + b) / 2, q + .95, -.08), ACIER); [bloc(A, 'metal', .02, .9, .02, (a + (b - a) * (k + .5) / 11, q + .48, -.08), ACIER) for k in range(11)]
        if A.r.random() < .3: x = a + .5; bloc(A, 'uni', .7, .28, .26, (x, q + .14, -.3), '#7a4a36'); [A.ball('feuille', .17, (x + k * .2, q + .4, -.3), n=7, tint=lin('#4d6b38') * A.r.uniform(.8, 1.2), jit=0) for k in (-1, 0, 1)]
flancs(A, 'beton', h, G, pas=3.4, y0=6, cadre='#8a8f90'); boutique(A, W, 4.8, '#f2ead8', 'PHARMACIE', '#14a05a', '#ffffff', porte=0); bloc(A, 'beton', W + .5, .24, 1.6, (0, 4.86, .5), G); [bloc(A, 'uni', *q, (5.4, 6.4, .7), '#2fae68') for q in ((.3, 1.0, .12), (1.0, .3, .12))]; bloc(A, 'metal', .06, .06, .9, (5.4, 6.4, .3), ACIER)
bloc(A, 'beton', W, .5, D_, (0, h + .25, -D_ / 2), G); toiture(A, W, h + .5, D_, mat='beton', cc=G, acrotere=.6)

for k, (mat, c, h) in enumerate((('loin', np.array([1.9,1.3,.8]), 24.5), ('verre', np.array([1.0,1.7,1.9]), 42), ('loin', np.array([1.9,1.0,.85]), 31.5), ('verre', np.array([1.2,1.4,2.0]), 52.5))):  # loin : volumes simples, fenêtres dans la texture
    A = ici(f'loin{k}', 420 + k)
    def volume(l, y0, y1):
        for ry in range(4):
            with A.at((0, 0, 0), ry * PI / 2): xs = coupes([-l / 2, l / 2], 4.4); ys = coupes([y0, y1], 7); V = [(x, y, l / 2) for y in ys for x in xs]; m = len(xs); F = [[j * m + i, j * m + i + 1, (j + 1) * m + i + 1, (j + 1) * m + i] for j in range(len(ys) - 1) for i in range(m - 1)]; q = round(l / 3.25) / 4 / l; A.add(mat, V, F, c, [np.array([((V[i][0] + l / 2) * q, V[i][1] / 14 + ry * .25) for i in f]) for f in F], jit=0)
        bloc(A, 'beton', l + .3, .5, l + .3, (0, y1 + .1, 0), '#a8a399')
    volume(13, 0, h)
    if k in (1, 3): volume(9.75, h, h * 1.3); tube(A, 'metal', [(0, h * 1.3, 0), (0, h * 1.45, 0)], .15, ACIER, 6)
    else: bloc(A, 'beton', 4, 2.6, 4, (2, h + 1.6, 1), '#8f8a82'); citerne(A, -3, h + .3, -2)
exec(open(os.path.join(HERE, 'avenue_rue.py'), encoding='utf8').read())
