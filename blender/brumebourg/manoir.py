"""Le Manoir : la bâtisse d'origine, sa terrasse dallée et ses balustrades, le jardin à la française autour de la fontaine aux planètes, le jardin d'hiver, le carrosse et le paon."""
from socle import *
import doux, socle, nature
from moulin import tube, poutre, bonhomme, roue
from quai import anneau
from etang import etoile, lampion
from cimetiere import if_taille
from village import jardiniere
O = (0, 0, 0); MAN = (17.0, -29.0, 1.08); FONT = (17.5, -11.4); VERRIERE = (1.75, -28.2); CARROSSE = (24.4, -21.6); BUIS, BUIS2, GRAVIER = '#3fae62', '#5cc96f', '#fff0d6'
VUES = dict(esc1=((3, 7.5, -1), (6, 1.6, -10.5), 42), esc2=((34, 8.5, 0), (31, 1.6, -8.5), 42), esc2b=((38, 6, -10), (31, 1.6, -8.5), 42), clairiere=((-3.6, 8, -24), (-3.6, 1.5, -35), 42), manoir=((17, 15, 4), (17, 5.0, -24), 42), jardin=((10, 9.5, 1.0), (17, 2.8, -12), 42), verriere=((-7, 7, -17), (1, 3.4, -28), 42), jardin2=((18, 13, -2), (17.5, 2.6, -13), 42), cour_m=((24, 7.5, -10), (20, 4.2, -23), 42))
PLACE = [(17, -30, 16), (17.5, -11.4, 9.5), (*VERRIERE, 4.4)]
def apres(W):
    for n, L in W.inst.items(): L[:] = [c for c in L if not (dedans(c[0], c[2]) and any(math.hypot(c[0] - a, c[2] - b) < r for a, b, r in PLACE))]
def dalle(W, pts, c=GRAVIER, y=.045, mat='paves'): # surface dallée : contour quelconque, éventail depuis le milieu
    P_ = np.array(pts, float); m = P_.mean(0); k = UV['paves']; n = len(P_); V = [(m[0], TOP + y, m[1])]; q = 5
    for j in range(1, q + 1): V += [(mix(m[0], a, j / q), TOP + y if j < q else TOP + y, mix(m[1], b, j / q)) for a, b in P_]
    F = [[0, 1 + i, 1 + (i + 1) % n] for i in range(n)] + [[1 + (j - 1) * n + i, 1 + j * n + i, 1 + j * n + (i + 1) % n, 1 + (j - 1) * n + (i + 1) % n] for j in range(1, q) for i in range(n)]; V = np.array(V)
    if np.cross(V[F[0][1]] - V[0], V[F[0][2]] - V[0])[1] < 0: F = [f[::-1] for f in F]
    U = np.stack([V[:, 0] / k, -V[:, 2] / k], 1); W.A(*m).add(mat, V, F, c, [U[f] for f in F], jit=0)
def balustrade(W, pts):
    for (x0, z0), (x1, z1) in zip(pts, pts[1:]):
        L = math.hypot(x1 - x0, z1 - z0); ry = -math.atan2(z1 - z0, x1 - x0); A = W.A((x0 + x1) / 2, (z0 + z1) / 2); m = ((x0 + x1) / 2, (z0 + z1) / 2); A.box('uni', L, .2, .46, (m[0], TOP + .1, m[1]), (0, ry, 0), b=.07, seg=2, tint=PIERRE, jit=0); A.box('uni', L, .17, .42, (m[0], TOP + .92, m[1]), (0, ry, 0), b=.07, seg=2, tint=PIERRE, jit=0); n = max(2, round(L / .42))
        [A.lathe('uni', [(.07, .18), (.13, .36), (.06, .52), (.1, .68), (.07, .86)], 9, (mix(x0, x1, (i + .5) / n), TOP, mix(z0, z1, (i + .5) / n)), '#ffffff', jit=0) for i in range(n)]
    for i, (x, z) in enumerate(pts): A = W.A(x, z); A.box('uni', .62, 1.25, .62, (x, TOP + .52, z), b=.12, seg=3, tint=PIERRE, jit=0); A.box('uni', .78, .15, .78, (x, TOP + 1.16, z), b=.06, seg=2, tint=CREME, jit=0); A.lathe('uni', [(.0005, 0), (.16, 0), (.1, .1), (.3, .34), (.34, .42), (.0005, .4)], 16, (x, TOP + 1.22, z), CREME, jit=0); [A.ball('uni', .17, (x + dx, TOP + 1.76 + .04 * j, z + dz), n=10, tint=(('#ff6fa0', '#ffc02e', '#ffffff'), ('#c07bff', '#ffffff', '#4fb4ff'))[i % 2][j], jit=0) for j, (dx, dz) in enumerate(((-.13, .05), (.13, .04), (0, -.12)))]; A.ball('uni', .24, (x, TOP + 1.66, z), (1, .6, 1), 12, tint=BUIS2, jit=0)
def haie(A, pts, h=.42, r=.2, c=BUIS): A.tube('uni', [(x, h * .55, z) for x, z in pts], r, 9, 3, c, jit=.03); A.tube('uni', [(x, h, z) for x, z in pts], r * .78, 9, 3, BUIS2, jit=.03)
def parterre(s, C): # broderie de buis : cadre, volute, fleurs, boule taillée ; s = -1 ou 1 pour la symétrie
    def f(A):
        X = lambda L: [(s * x, z) for x, z in L]; A.lathe('uni', [(2.05, .0), (.0005, .06)], 30, (0, .0, 0), '#b87a5a', s=(1.18, 1, 1), jit=.03); haie(A, X([(2.2 * math.sin(a), 1.85 * math.cos(a)) for a in np.linspace(0, TAU, 25)])); haie(A, X([((.25 + t * .19) * math.sin(t * 1.0) * 1.05, (.25 + t * .19) * math.cos(t * 1.0) * .85 ) for t in np.linspace(1.2, 7.4, 16)]), .34, .15)
        for i in range(34):
            a = i * 2.4; q = 1.72 * ((i + .6) / 34) ** .5; x, z = q * math.sin(a) * 1.05, q * math.cos(a) * .85
            if abs((q - .25) / .19 - ((a - PI) % TAU + 1.2)) > .0: fleur(A, (x, .06, z), .72, C[i % len(C)])
        A.ball('uni', .46, (0, .62, 0), n=18, tint=BUIS2, jit=.03); A.ball('uni', .27, (0, 1.22, 0), n=14, tint=BUIS, jit=.03)
    return f
def bassin_f(A): # fontaine : vasques seulement ; les anneaux tournent à part
    A.lathe('uni', [(1.9, .0), (2.55, 0), (2.62, .35), (2.62, .6), (2.45, .78), (2.2, .78), (2.05, .6), (2.02, .3)], 44, tint=PIERRE, sub=3, jit=0); A.lathe('uni', [(2.1, .5), (.0005, .5)], 44, tint='#3fc8f0', jit=0); A.lathe('uni', [(.0005, .3), (.8, .3), (.7, .6), (.36, 1.0), (.4, 1.35), (1.05, 1.62), (1.12, 1.76), (.98, 1.78), (.5, 1.66), (.0005, 1.64)], 30, tint=PIERRE, sub=2, jit=0); A.lathe('uni', [(.95, 1.72), (.0005, 1.72)], 24, tint='#7fe0f8', jit=0); A.lathe('uni', [(.2, 1.7), (.12, 1.95), (.2, 2.1), (.0005, 2.12)], 16, tint=OR, jit=0)
    for a in np.arange(4) / 4 * TAU + .4: # quatre dauphins sur la margelle
        with A.at((math.sin(a) * 2.32, .78, math.cos(a) * 2.32), a + PI): A.tube('uni', [(0, .05, -.32), (0, .3, -.12), (0, .34, .12), (0, .18, .34)], [.05, .13, .13, .07], 10, 4, OR, jit=0); A.ball('uni', .13, (0, .1, -.4), (1.4, .4, .8), 9, tint=OR, jit=0)
    A.light((0, 2.9, .9), 45, '#ffd070', .4)
def armille(k):
    def f(A):
        if k == 0: A.ball('lumiere', .48, tint='#ffd45a', n=24); return
        r, c, c2 = ((1.3, '#4fa8ff', '#ff6f7d'), (1.08, '#6fe08a', '#c07bff'))[k - 1]; anneau(A, r, .085, O, OR, n=44); [A.ball('uni', .19, (math.cos(a) * r, 0, math.sin(a) * r), n=13, tint=q, jit=0) for a, q in ((.3, c), (3.4, c2))]
    return f
def verriere(A):
    """jardin d'hiver : soubassement, arcades blanches, coupole centrale, palmiers à l'intérieur ; porte vers le nord du jardin"""
    w, d, h = 3.0, 6.0, 2.3; A.box('mur', w + .4, .7, d + .4, (0, .2, 0), b=.13, seg=3, jit=0); A.box('uni', w + .55, .14, d + .55, (0, .58, 0), b=.06, seg=2, tint=PIERRE, jit=0); A.box('uni', w - .2, .06, d - .2, (0, .63, 0), b=.02, seg=1, tint='#ffe3d0', jit=0)
    def paroi_v(L, n, saute=()): # une face d'arcades dans le plan x-y
        for i in range(n + 1) if L == w else range(1, n): x = -L / 2 + i * L / n; A.box('uni', .16, h, .16, (x, .6 + h / 2, 0), b=.05, seg=2, tint='#ffffff', jit=0)
        for i in range(n): x = -L / 2 + (i + .5) * L / n; r = L / n / 2 - .06; A.tube('uni', [(x + math.cos(a) * r, .6 + h - r - .1 + math.sin(a) * r, 0) for a in np.linspace(PI, 0, 9)], .05, 7, 1, '#ffffff', jit=0); i in saute or (tube(A, (x - r, 1.35, 0), (x + r, 1.35, 0), .04, '#ffffff', 6), A.box('uni', 2 * r, .7, .05, (x, .98, 0), b=.02, seg=1, tint='#9fe6d8', jit=0))
        A.box('uni', L + .2, .2, .26, (0, .6 + h, 0), b=.07, seg=2, tint='#ffffff', jit=0)
    for ry, L, off, n, sa in ((0, w, d / 2, 3, (1,)), (PI, w, d / 2, 3, ()), (PI / 2, d, w / 2, 6, ()), (-PI / 2, d, w / 2, 6, (3,))):
        with A.at(O, ry), A.at((0, 0, off)): paroi_v(L, n, sa)
    y = .6 + h; # toit à quatre pans en nervures, vitres teintées une sur deux
    for s in (-1, 1):
        for i in range(9):
            z = -d / 2 + i * d / 8; A.tube('uni', [(s * w / 2, y, z), (s * w * .33, y + .62, z * .97), (0, y + .95, z * .93)], .045, 7, 2, '#ffffff', jit=0)
            if i < 8 and i % 2 == (s > 0): z2 = z + d / 8; V = [(s * w / 2, y, z), (s * w / 2, y, z2), (0, y + .93, z2 * .93), (0, y + .93, z * .93)]; [A.add('uni', V, [q], '#bff0ff', jit=0, smooth=False) for q in ([0, 1, 2, 3], [3, 2, 1, 0])]
    A.tube('uni', [(0, y + .97, -d * .46), (0, y + .97, d * .46)], .09, 9, 1, TURQ, jit=0)
    with A.at((0, y + .75, 0)): A.lathe('uni', [(.95, 0), (1.02, .1), (.95, .2)], 24, tint='#ffffff', jit=0); [A.tube('uni', [(math.sin(a) * r, q, math.cos(a) * r) for r, q in ((.93, .2), (.82, .62), (.5, .95), (.05, 1.08))], .045, 7, 2, '#ffffff', jit=0) for a in np.arange(10) / 10 * TAU]; [A.grid('uni', lambda u, v: (math.sin((i + u) / 10 * TAU) * .9 * math.cos(v * 1.4), .2 + .86 * math.sin(v * 1.4), math.cos((i + u) / 10 * TAU) * .9 * math.cos(v * 1.4)), 2, 5, '#bff0ff', jit=0, flip=q) for i in range(0, 10, 2) for q in (True, False)]; epi(A, (0, 1.05, 0), .7)
    for z, H_ in ((-1.7, 1.6), (1.6, 1.4)): # palmiers en bac
        A.box('uni', .7, .55, .7, (0, .85, z), b=.08, seg=2, tint='#ff8a5c', jit=0); A.tube('uni', [(0, 1.0, z), (.08, 1.0 + H_ * .5, z), (0, .9 + H_, z)], [.12, .09, .09], 9, 3, '#c98a55', jit=0); [feuille(A, (0, .9 + H_, z), (math.cos(a), .7, math.sin(a)), 1.05, .14, (BUIS, BUIS2)[i % 2], .75, K=5) for i, a in enumerate(np.arange(8) / 8 * TAU)]
    A.lathe('uni', [(.0005, .62), (.5, .62), (.55, .95), (.46, .98), (.0005, .92)], 20, tint=PIERRE, jit=0); A.ball('uni', .34, (0, 1.15, 0), (1, .8, 1), 14, tint='#ff7f9f', jit=0); lampion(A, (0, 2.5, 0), '#ffd98a', 1, 48); [A.lathe('uni', [(.0005, .62), (.16, .62), (.2, .9), (.0005, .9)], 11, (s * 1.1, 0, z), '#6f8cff', jit=0) or A.ball('uni', .24, (s * 1.1, 1.08, z), n=11, tint=c, jit=0) for s, z, c in ((-1, -2.4, BUIS2), (1, -.6, '#ffc02e'), (-1, .7, '#c07bff'), (1, 2.4, BUIS))]
def carrosse(A): # citrouille dorée à grandes roues, avance vers +x
    with A.at((0, .55, 0)):
        for i in range(10): a = i / 10 * TAU; A.ball('uni', .62, (math.cos(a) * .52, .95, math.sin(a) * .46), (.72, 1.25, .72), 14, tint=('#ff9a3c', '#ffab52')[i % 2], jit=0)
        A.box('uni', .86, .72, .1, (0, 1.05, .98), b=.12, seg=3, tint='#7a4ac0', jit=0); A.box('lumiere', .5, .42, .06, (0, 1.12, 1.05), b=.08, seg=2, tint='#ffd45a', jit=0); anneau(A, 1.06, .06, (0, .55, 0), OR, n=30); A.lathe('uni', [(.4, 1.6), (.46, 1.72), (.2, 1.85), (.0005, 1.9)], 16, tint=OR, jit=0); etoile(A, (0, 2.12, 0), .24); [A.tube('uni', [(s * .3, 1.75, 0), (s * .6, 2.05, 0), (s * .85, 1.85, 0), (s * .7, 1.68, 0)], .045, 7, 4, '#46b956', jit=0) for s in (-1, 1)]
    A.tube('uni', [(-1.5, .75, 0), (-.9, .5, 0), (.9, .5, 0), (1.5, .9, 0), (1.75, 1.35, 0)], .09, 9, 4, OR, jit=0); A.box('uni', .55, .14, .9, (1.35, 1.15, 0), b=.05, seg=2, tint='#ff5f7a', jit=0)
    for x, r in ((-1.15, .62), (1.15, .46)):
        for z in (-.85, .85): roue(A, r, (x, r + .08, z), 8)
    [lanterne(A, (1.0, 1.6, s * .75), .7, 20) for s in (-1, 1)]
def paon(A): # corps et cou ; la roue à part
    B = '#2f7fe0'; A.ball('uni', .3, (0, .55, 0), (.85, .9, 1.25), 16, tint=B, jit=0); A.tube('uni', [(0, .62, .22), (0, .95, .36), (0, 1.22, .34)], [.17, .1, .09], 11, 4, B, jit=0); A.ball('uni', .14, (0, 1.3, .37), n=13, tint=B, jit=0); A.lathe('uni', [(.05, 0), (.0005, .16)], 8, (0, 1.29, .48), OR, r=(PI / 2, 0, 0), jit=0); [(tube(A, (0, 1.4, .34), (k * .09, 1.62, .3), .012, OR, 4), A.ball('uni', .035, (k * .09, 1.64, .3), n=7, tint='#4fe0c8', jit=0)) for k in (-1, 0, 1)]
    for s in (-1, 1): A.ball('uni', .035, (s * .08, 1.34, .46), n=7, tint='#ffffff', jit=0); A.ball('uni', .018, (s * .085, 1.34, .49), n=6, tint='#241c3c', jit=0); tube(A, (s * .1, .35, .02), (s * .1, 0, .05), .025, OR, 5); A.ball('uni', .06, (s * .1, .02, .1), (1, .4, 1.7), 7, tint=OR, jit=0); A.ball('uni', .2, (s * .2, .56, -.08), (.4, .8, 1.3), 11, tint='#4fb8f0', jit=0)
def roue_paon(A): # éventail dans le plan x-y, pivot au croupion
    for i in range(13):
        a = (i - 6) / 6 * 1.35; L = 1.25
        for q in (0, 1): feuille(A, (0, 0, -.02 * (i % 2)), (math.sin(a), math.cos(a), -.12), L * (1 - .3 * q), .15, ('#2fc89a', '#4fdcae')[q], .02, .05, K=5)
        x, y = math.sin(a) * L * .84, math.cos(a) * L * .84; [A.ball('uni', r, (x, y, -.1 + .05 * j + .02), (1, 1, .35), 9, tint=c, jit=0) for j, (r, c) in enumerate(((.115, OR), (.08, '#4fe0ff'), (.045, '#3a3a9a')))]
def silhouette(k): # ombre derrière une vitre : buste plat, pivot à l'appui
    def f(A):
        c = '#8a4a1c'; A.ball('uni', .2, (0, .58, 0), (1, 1.1, .1), 14, tint=c, jit=0); A.ball('uni', .3, (0, .1, 0), (1.05, 1.0, .07), 14, tint=c, jit=0)
        if k: A.box('uni', .3, .28, .03, (0, .86, 0), b=.03, seg=1, tint=c, jit=0); A.box('uni', .5, .05, .03, (0, .74, 0), b=.02, seg=1, tint=c, jit=0)
        else: A.ball('uni', .12, (0, .84, 0), (1, 1, .15), 10, tint=c, jit=0)
    return f
def majordome(A): bonhomme('#3f3a78', '#ffffff', 'nu')(A); [A.ball('uni', .12, (s * .2, 1.86, .02), (1.2, .5, 1.3), 10, tint='#d9d2ea', jit=0) for s in (-1, 1)]; [A.ball('uni', .09, (s * .09, 1.24, .28), (1.3, .8, .5), 9, (0, 0, s * .3), tint='#ff5f7a', jit=0) for s in (-1, 1)]
def cisailles(A): [(tube(A, (0, 0, 0), (s * .1, .02, -.35), .03, '#ff6f5e', 6), A.box('uni', .06, .02, .42, (-s * .04, 0, .22), (0, -s * .12, 0), b=.01, seg=1, tint='#dfe6ff', jit=0)) for s in (-1, 1)]
def topiaire(k): # buis sculptés : ours, lapin, comète
    def f(A):
        A.box('uni', .95, .55, .95, (0, .22, 0), b=.1, seg=2, tint=CREME, jit=0); B = lambda r, p, s=(1, 1, 1), c=BUIS2: A.ball('uni', r, p, s, 16, tint=c, jit=.03)
        if k == 0: B(.45, (0, .85, 0)); B(.32, (0, 1.42, .03)); [B(.13, (s * .23, 1.7, 0), c=BUIS) for s in (-1, 1)]; B(.13, (0, 1.36, .3), c=BUIS); [B(.16, (s * .42, .95, .15), (1, 1.4, 1), BUIS) for s in (-1, 1)]
        elif k == 1: B(.44, (0, .82, 0)); B(.29, (0, 1.36, .05)); [B(.1, (s * .13, 1.85, 0), (1, 2.9, .8), BUIS) for s in (-1, 1)]; B(.16, (0, .75, -.42), c='#ffffff')
        else: B(.5, (0, .85, 0), (1, .8, 1)); [B(.3 - .05 * i, (-.1 - .3 * i, 1.35 + .28 * i, 0), c=(BUIS, BUIS2)[i % 2]) for i in range(4)]; etoile(A, (.12, 1.5, .28), .3, 0, '#ffd45a')
    return f

def assise(W):
    """la terrasse du manoir : pelouse à plat, mur de soutènement en pierre, contreforts, couronnement et lierre ; elle s'ouvre devant les escaliers"""
    P_ = np.array(TERR, float); haut_ = lambda x, z: any(dist(x, z, [(a, b)]) < 1.62 and min(a['y'], b['y']) < TOP - .5 and math.hypot(x - max(a, b, key=lambda c: c['y'])['x'], z - max(a, b, key=lambda c: c['y'])['z']) > 1.3 for a, b in MARCHES)
    def pied(x, z): # hauteur de l'escalier le plus proche, le mur s'arrête juste dessous
        a, b = min(MARCHES, key=lambda e: dist(x, z, [e])); dx, dz = b['x'] - a['x'], b['z'] - a['z']; t = float(np.clip(((x - a['x']) * dx + (z - a['z']) * dz) / (dx * dx + dz * dz), 0, 1)); return max(.2, a['y'] + (b['y'] - a['y']) * t - .6)
    bord = [tuple(mix(P_[i], P_[(i + 1) % len(P_)], t)) for i in range(len(P_)) for t in np.arange(0, 1, 1 / max(1, round(np.linalg.norm(P_[(i + 1) % len(P_)] - P_[i]) / .8)))]; n = len(bord); dans = [(x + .13 * math.sin(z * 9), z) for x in np.arange(-1, 36, .8) for z in np.arange(-38, -6, .8) if dedans(x, z) and min(math.hypot(x - a, z - b) for a, b in bord) > .5]; pts = bord + dans
    v, _, f, *_ = mg.delaunay_2d_cdt([Vector(p) for p in pts], [(i, (i + 1) % n) for i in range(n)], [list(range(n))], 1, 1e-4); v = [tuple(p) for p in v]; base, fonce2, clair = (lin(c) for c in ('#cfe0c0', '#98cb9c', '#e6eabc')); K = {}
    for q in f:
        c = np.mean([v[i] for i in q], 0)
        if not haut_(*c): K.setdefault((math.floor(c[0] / 18), math.floor(c[1] / 18)), []).append(list(q))
    for (i, j), F in K.items():
        ids = sorted({a for q in F for a in q}); r = {a: k for k, a in enumerate(ids)}; V = np.array([(v[a][0], TOP, v[a][1]) for a in ids]); F = [[r[a] for a in q] for q in F]
        F = [q if np.cross(V[q[1]] - V[q[0]], V[q[2]] - V[q[0]])[1] > 0 else q[::-1] for q in F]; C = []
        for x, _, z in V: b = bruit(x * .11, z * .11, 5); c = base + (fonce2 - base) * ss(.0, .45, b); C.append(c + (clair - c) * ss(-.1, -.5, b))
        U = np.stack([V[:, 0], -V[:, 2]], 1) / UV['herbe']; W.A(i * 18 + 9, j * 18 + 9, 'sol').add('herbe', V, F, np.array(C), [U[q] for q in F], jit=0)
    for a, b in MARCHES: # palier de pierre en haut des deux escaliers
        lo, hi = (a, b) if a['y'] < b['y'] else (b, a)
        if abs(hi['y'] - TOP) > .01 or not dedans(hi['x'], hi['z']) or dedans(lo['x'], lo['z']): continue
        with W.A(hi['x'], hi['z'], 'sol').at((hi['x'], TOP, hi['z']), math.atan2(lo['x'] - hi['x'], lo['z'] - hi['z'])): W.A(hi['x'], hi['z'], 'sol').box('uni', 4.7, .5, 2.6, (0, -.215, .1), b=.07, seg=2, tint=PIERRE, jit=0)
    for i in range(len(P_)):
        a, b = P_[i], P_[(i + 1) % len(P_)]; L = np.linalg.norm(b - a); m = max(1, round(L / 1.6)); ry = -math.atan2(b[1] - a[1], b[0] - a[0]); nrm = np.array((b[1] - a[1], -(b[0] - a[0]))) / L; nrm = nrm if not dedans(*((a + b) / 2 + nrm * .3)) else -nrm
        for k in range(m):
            c = mix(a, b, (k + .5) / m); A = W.A(c[0], c[1], 'sol')
            if haut_(*c): h = pied(*c); A.box('mur', L / m + .04, h + 1, .5, (c[0], (h - 1) / 2, c[1]), (0, ry, 0), b=.06, seg=1, jit=0); continue
            A.box('mur', L / m + .04, 3.7, .55, (c[0], TOP - 1.86, c[1]), (0, ry, 0), b=.06, seg=2, jit=0); A.box('uni', L / m + .02, .2, .8, (c[0], TOP + .03 + .007 * ((i + k) % 3), c[1]), (0, ry, 0), b=.08, seg=2, tint=PIERRE, jit=0)
            if k % 3 == 1: q = c + nrm * .35; A.box('uni', .8, 2.5, .5, (q[0], TOP - 1.5, q[1]), (0, ry, 0), b=.12, seg=2, tint='#cfc3ea', jit=0); A.box('uni', .95, .2, .66, (q[0], TOP - .28, q[1]), (0, ry, 0), b=.08, seg=2, tint=PIERRE, jit=0)
            elif (k * 7 + i) % 4 == 0 and c[1] > -21: q = c + nrm * .3; t = (b - a) / L; [A.ball('uni', .2 + .06 * (h % 2), (q[0] + t[0] * (.28 * math.sin(h * 2.1)), TOP - .05 - h * .2, q[1] + t[1] * (.28 * math.sin(h * 2.1))), (1.1, .8, .8), 9, tint=(BUIS, BUIS2)[h % 2], jit=.03) for h in range(8)]

def construire(W):
    P = lambda x, z, ry, s, fn, y=None: W.pose(x, z, ry, s, fn, 0, y=y)
    for n, f in dict(soleil=armille(0), armille1=armille(1), armille2=armille(2), paon=paon, roue_paon=roue_paon, silhouetteA=silhouette(0), silhouetteB=silhouette(1), majordome=majordome, cisailles=cisailles, jardinier_m=bonhomme('#62b86a', '#ffd9a0', 'paille'), girouette_m=__import__('village').coq).items(): W.mobile(n, f)
    mx, mz, ms = MAN; W.pose(mx, mz, 0, ms, doux.manoir, 13); fx, fz = FONT; W.pose(fx, fz, 0, 1, bassin_f, 2.8); M = lambda x, y, z: (mx + x * ms, TOP - .04 + y * ms, mz + z * ms)
    W.mobiles['soleil'].append((fx, TOP + 3.3, fz, 0, 1)); W.mobiles['armille1'].append((fx, TOP + 3.3, fz, 0, 1)); W.mobiles['armille2'].append((fx, TOP + 3.3, fz, 0, 1)); W.ancres['fontaine'] = [(fx, TOP + 1.7, fz)]
    assise(W)
    # Dallages : rond de la fontaine, allées, parvis
    R_ = lambda r, x=fx, z=fz, sx=1: [(x + math.sin(a) * r * sx, z + math.cos(a) * r) for a in np.linspace(0, TAU, 40, endpoint=False)]
    dalle(W, R_(3.7)); dalle(W, [(fx - 1.1, fz - 3.2), (fx + 1.1, fz - 3.2), (fx + 1.0, -15.6), (fx - 1.4, -15.6)], y=.035); dalle(W, [(12.6, -19.0), (15, -19.4), (19, -19.4), (21.6, -19.0), (21.0, -23.6), (13.4, -23.6)], y=.04); dalle(W, [(21.0, -19.4), (27.4, -18.0), (28.0, -22.8), (21.0, -22.8)], '#ffe6cc', y=.03)
    for s in (-1, 1): dalle(W, [(fx + s * 3.4, fz - .55), (fx + s * 3.4, fz + .55), (fx + s * 9.0, fz + .2 + .8), (fx + s * 9.0, fz + .2 - .5)], y=.034)
    # Parterres brodés, buis sculptés
    C1, C2 = ('#ff6fa0', '#ffffff', '#ffc02e'), ('#c07bff', '#4fb4ff', '#ffffff')
    for x, z, s, C in ((12.6, -13.0, -1, C1), (22.6, -12.8 , 1, C1), (12.4, -9.2 + .2, 1, C2), (22.8, -8.7, -1, C2)):
        if dist(x, z) > 3.4: P(x, z, 0, .82, parterre(s, C), TOP + .02)
    for i, (x, z) in enumerate(((15.0, -8.1), (20.2, -7.9), (26.2, -9.4), (9.4, -10.0 + .6))): dist(x, z) > 2.3 and P(x, z, (.1, -.1, -.4, .5)[i], .9, topiaire(i % 3), TOP)
    for i, x in enumerate((13.2, 21.2)): P(x, -20.0 - .4, 0, 1, if_taille(2), TOP); P(x + (-1.6, 1.6)[i], -22.6, 0, 1, if_taille(1), TOP)
    # Balustrades au bord du mur de la terrasse
    balustrade(W, [(9.6, -8.0), (12.6, -7.55), (16.0, -7.15), (19.0, -6.95), (22.0, -6.75), (25.0, -6.6), (27.6, -7.35)]); balustrade(W, [(-.5, -20.4), (.6, -17.8), (2.0, -15.2), (3.2, -13.9)])
    # Jardin d'hiver, carrosse, lanternes
    P(*VERRIERE, 0, 1, verriere, TOP); dalle(W, [(.4, -24.2), (2.8, -24.2), (5.2, -19.6), (2.6, -18.6)], y=.035); P(*CARROSSE, .12, 1, carrosse, TOP + .04)
    for x, z, a in ((9.2, -20.6, 0), (25.6 + 1.6, -19.8 - .4, 3.1), (6.2, -17, .5), (10.4, -11.2, 1.2), (25.2, -11.0, 1.9)): dist(x, z) > 1.9 and W.lampe(x, z, a)
    # Habitants
    W.mobiles['majordome'].append((*M(1.1, 1.0, 5.0), .2, .95)); W.mobiles['jardinier_m'].append((13.7 + .2, TOP, -8.0, .9, .9)); W.mobiles['paon'].append((21, TOP + .04, -14.6, 0, 1)); W.ancres['paon'] = [(x, TOP + .05, z) for x, z in ((19.6, -14.4), (21.4, -10.8), (20.4, -8.9), (17.6, -7.9), (14.8, -9.4), (14.0, -11.6), (15.4, -14.2))]
    F = 3.2; W.ancres['fenetres'] = [M(x, y + .05, F + .05) for x, y in ((-4.85, 1.75), (2.75, 1.75), (-2.45, 5.2), (2.75, 5.2), (0, 5.1))]; [W.mobiles['silhouette' + 'AB'[i % 2]].append((*p, 0, 1.05)) for i, p in enumerate(W.ancres['fenetres'])]
    W.mobiles['girouette_m'].append((*M(-8.2, 16.0, 1.3), 0, 1.2)); W.ancres['tour'] = [M(-8.2, 13, 1.3)]; W.ancres['fumee'] = W.ancres.get('fumee', []) + [M(-5.6, 13.0, -.9), M(3.6, 13.5, -1.7)]
