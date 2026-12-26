"""Le Moulin : la tour à ailes, sa grange, le quai de chargement et son sac, le blé en terrasses, le grenier sur pilotis, et la scierie sous la cascade.
Tout sert : le blé va à la grange, le grain au moulin, les sacs au quai par la charrette de l'âne."""
from socle import *
import socle, nature
MOULIN = (42.0, 10.0); GRANGE = (36.6, 5.4); QUAI = (44.6, -.2); GRENIER = (36.2, 10.9); SCIERIE = (54.6, -4.0); BASSIN = (58.0, -8.0); CASCADE = (58.2, -11.3)
RUISSEAU = [(58.0, -8.0), (57.6, -5.4), (57.9, -2.6), (59.6, .2), (62.2, 1.8), (66.5, 2.6)]
BLOND, PAILLE, TERRE, FARINE, ARDOISE = '#ffd35a', '#f6c95c', '#c9925c', '#fff6e4', '#8f86c4'
VUES = dict(moulin=((44, 15, 31), (43, 3.4, 4), 42), moulin2=((60, 12, 16), (45, 3, 3), 42), scierie=((62, 9.0, 3), (57, 1.2, -8.5), 42), quaim=((47, 7.5, 9.5), (44.5, 1.6, -1), 42), ferme=((38, 9, 19), (37.5, 1.8, 5), 42))
PISTE = [(46.0, 8.4), (46.9, 6.6), (46.7, 4.4), (45.6, 2.9), (44.6, 3.8), (44.4, 5.6), (45.0, 7.6)] # l'âne y tourne
def relief():
    socle.RELIEF += [(58.5, -13.5, 4.6, 5), (55, -14.5, 3.6, 3), (61, -12.5, 3.6, 3), (58, -8, .5, 5)]
    socle.ADOUCI += [(*MOULIN, 4.0, .5), (*GRANGE, 3.9, .5), (*QUAI, 1.9, .55), (39.3, 9.0, 1.6, .5), (*SCIERIE, 2.6, .75), (38.5, -1.2, 3.2, .55), (41.5, -1.2, 2.2, .55), (58.2, -10.2, 1.9, -.25), (*BASSIN, 1.9, -.25), (57.6, -5.4, .55, -.3), (57.7, -3.8, .55, -.38), (57.9, -2.4, .55, -.45), (59.6, .2, .6, -.75), (62.2, 1.8, .7, -1.1)]
    nature.SANS += [(40.5, 4.8, 8.2, 9.8), (57.6, -6, 5.8, 9.0)]

# ---------- Petites pièces ----------
def tube(A, a, b, r=.08, c=BOISF, n=8): A.tube('uni', [a, b], r, n, 1, c, jit=.02)
def poutre(A, a, b, e=.22, c=BOISF):
    """pièce de bois équarrie entre deux points"""
    a, b = Vector(a), Vector(b); d = b - a; L = d.length; ry = math.atan2(d.x, d.z); rx = -math.asin(max(-1., min(1., d.y / L)))
    with A.at(tuple((a + b) / 2), ry), A.at((0, 0, 0), 0, 1, rx): A.box('uni', e, e, L, b=e * .28, seg=2, tint=c, jit=.03)
def sac(A, p, s=1, c=FARINE, ry=0, couche=False):
    with A.at(p, ry, s, PI / 2 if couche else 0):
        A.lathe('uni', [(.0005, 0), (.34, .0), (.43, .16), (.42, .5), (.33, .78), (.17, .9), (.2, 1.0), (.24, 1.1), (.0005, 1.04)], 16, tint=c, sub=2, jit=.03); A.lathe('uni', [(.17 + math.cos(a) * .05, .9 + math.sin(a) * .05) for a in np.linspace(-PI, PI, 7)], 14, tint='#e8604a', jit=0)
def gerbe(A, p, s=1):
    with A.at(p, A.r.random() * 6, s):
        A.lathe('uni', [(.0005, 0), (.36, 0), (.2, .5), (.17, .62), (.26, .9), (.0005, 1.0)], 12, tint=PAILLE, sub=2, jit=.03); A.lathe('uni', [(.18 + math.cos(a) * .05, .6 + math.sin(a) * .05) for a in np.linspace(-PI, PI, 7)], 12, tint='#e8604a', jit=0)
        for i in range(9): a = i * 2.4; r = .1 + .022 * i; A.ball('uni', .085, (math.cos(a) * r * 1.2, 1.08 + .1 * (i % 3), math.sin(a) * r * 1.2), (1, 2, 1), 7, tint=BLOND, jit=.05)
def botte(A, p, ry=0, s=1): # botte de foin ronde, couchée
    with A.at(p, ry, s):
        A.lathe('uni', [(.0005, -.5), (.62, -.5), (.72, -.4), (.74, 0), (.72, .4), (.62, .5), (.0005, .5)], 22, (0, .7, 0), PAILLE, r=(0, 0, PI / 2), jit=.03); [A.lathe('uni', [(.745 + math.cos(a) * .03, x + math.sin(a) * .05) for a in np.linspace(-PI, PI, 7)], 22, (0, .7, 0), '#d99a3c', r=(0, 0, PI / 2), jit=0) for x in (-.24, .24)]
        for k in (-1, 1): A.tube('uni', [(k * .5, .7 + math.sin(a) * r, math.cos(a) * r) for a, r in ((i * .9, .06 + i * .038) for i in range(13))], .035, 6, 2, '#e0a848', jit=0)
def muret(A, pts, h=.7, ep=.5):
    """mur de pierres sèches : assises décalées, chaperon arrondi"""
    for (x0, y0, z0), (x1, y1, z1) in zip(pts, pts[1:]):
        L = math.hypot(x1 - x0, z1 - z0); ry = -math.atan2(z1 - z0, x1 - x0); n = max(1, round(h / .27))
        for j in range(n):
            t = -.12 if j % 2 else 0.
            while t < L - .1:
                w = min(A.r.uniform(.38, .7), L - t + .05); u = (t + w / 2) / L; A.box('uni', w - .03, h / n + .02, ep * (1 - .07 * j) + A.r.uniform(-.04, .05), (mix(x0, x1, u), mix(y0, y1, u) + (j + .5) * h / n - .04, mix(z0, z1, u)), (0, ry, 0), b=.1, seg=2, tint=('#d9cdf0', '#cbbce8', '#e6dcf5')[A.r.integers(3)], jit=.05); t += w
        t = 0.
        while t < L: w = min(.8, L - t + .02); u = (t + w / 2) / L; A.box('uni', w - .02, .17, ep + .14, (mix(x0, x1, u), mix(y0, y1, u) + h + .02, mix(z0, z1, u)), (0, ry, 0), b=.08, seg=2, tint=PIERRE, jit=.02); t += w
def barriere(W, pts):
    """clôture à deux lisses qui suit le terrain"""
    for a, b in zip(pts, pts[1:]):
        L = math.dist(a, b); n = max(1, round(L / 1.35)); P = [(mix(a[0], b[0], i / n), mix(a[1], b[1], i / n)) for i in range(n + 1)]; P = [(x, haut(x, z), z) for x, z in P]; A = W.A(*a)
        for i, (x, y, z) in enumerate(P):
            A.box('uni', .2, 1.15, .2, (x, y + .42, z), (0, .3 * i, 0), b=.08, seg=2, tint='#a86a45', jit=.04)
            if i: q = P[i - 1]; [tube(A, (q[0], q[1] + h, q[2]), (x, y + h + .03 * (-1) ** i, z), .07, '#c98a55') for h in (.42, .78)]
def roue(A, r=.62, p=(0, 0, 0), n=6): # roue de charrette dans le plan x-y
    A.lathe('uni', [(r + math.cos(a) * .1, math.sin(a) * .09) for a in np.linspace(-PI, PI, 9)], 24, p, BOISF, r=(PI / 2, 0, 0), jit=0); [tube(A, (p[0], p[1], p[2]), (p[0] + math.cos(a) * r, p[1] + math.sin(a) * r, p[2]), .05, '#c98a55', 7) for a in np.arange(n) / n * TAU]; A.ball('uni', .14, p, n=12, tint=OR, jit=0)

# ---------- Le moulin ----------
def tour(A):
    N = 8; R = lambda y: 2.42 - (y - 3.0) * .155; Q = lambda y, a, d=0: (math.sin(a) * (R(y) + d), y, math.cos(a) * (R(y) + d)); ang = lambda i: (i + .5) / N * TAU
    # soubassement : pierres, fruit, contreforts, porte en plein cintre à claveaux
    A.lathe('mur', [(3.15, -.4), (3.05, .3), (2.9, 1.2), (2.72, 2.3), (2.66, 2.9)], 40, tint='#ffffff', sub=2, jit=0); A.lathe('uni', [(3.1, -.1), (3.34, 0), (3.34, .28), (3.05, .42)], 40, tint=PIERRE, sub=2, jit=0)
    for a in (.95, 2.3, 4.0, 5.35):
        with A.at((0, 0, 0), a): A.prism('uni', [(2.5, -.3), (3.85, -.3), (3.7, .9), (2.8, 2.3), (2.5, 2.3)], .7, (0, 0, 0), (0, -PI / 2, 0), tint=OMBRE, jit=0); A.box('uni', .82, .2, .95, (0, 1.05, 3.42), (.5, 0, 0), b=.08, seg=2, tint=PIERRE, jit=0)
    def baie(a, w, h, c): # porte à deux battants dans son arc de pierre
        with A.at((math.sin(a) * 2.93, .28, math.cos(a) * 2.93), a):
            porte(A, (0, 0, -.02), w, h, c); K = 9
            for i in range(K): t = PI * (i + .5) / K; r = w / 2 + .42; A.box('uni', .3, .46, .42, (math.cos(t) * r, h + math.sin(t) * r, .06), (0, 0, t - PI / 2), b=.09, seg=2, tint=PIERRE if i % 2 else '#d9cdf0', jit=.02)
            for s in (-1, 1): [A.box('uni', .42 + .12 * (j % 2), .4, .42, (s * (w / 2 + .42), .2 + j * .42, .06), b=.09, seg=2, tint=PIERRE if j % 2 else '#d9cdf0', jit=.02) for j in range(int(h / .42) + 1)]
            [A.box('uni', w + 1.1 - i * .3, .2, .9 - i * .3, (0, -.2 + i * .17, .5 - i * .1), b=.09, seg=2, tint=PIERRE, jit=0) for i in (0, 1)]; lanterne(A, (w / 2 + .95, 1.75, .4), 1, 24)
    baie(0, 1.3, 1.25, '#3f9fd8'); baie(PI / 2, 1.5, 1.2, '#e8704a'); [fenetre(A, (math.sin(a) * 2.92, 1.15, math.cos(a) * 2.92), a, .6, .5, power=5) for a in (.62, -.62, -1.7)]
    # galerie : corbeaux obliques, solives, plancher rayonnant, garde-corps
    y = 3.02
    for i in range(16): a = i / 16 * TAU + .1; s, c = math.sin(a), math.cos(a); poutre(A, (s * 2.75, 1.75, c * 2.75), (s * 3.95, y - .2, c * 3.95), .2); poutre(A, (s * 2.4, y - .16, c * 2.4), (s * 4.2, y - .16, c * 4.2), .2, '#a0663f')
    n = 56
    for i in range(n): a = (i + .5) / n * TAU; A.box('uni', .42, .12, 1.95, (math.sin(a) * 3.33, y, math.cos(a) * 3.33), (0, a, 0), b=.04, seg=1, tint=('#d9a066', '#c98a55', '#e3b077')[i % 3], jit=.04)
    for i in range(20):
        a = i / 20 * TAU + .1; p = lambda a, h: (math.sin(a) * 4.12, y + h, math.cos(a) * 4.12); A.box('uni', .15, 1.0, .15, p(a, .5), (0, a, 0), b=.05, seg=1, tint=BOISF, jit=0); b = a + TAU / 20; tube(A, p(a, .98), p(b, .98), .075, CREME); tube(A, p(a, .52), p(b, .52), .05, '#c98a55'); tube(A, p(a, .1), p(b, .9), .04, '#c98a55', 6)
    # fût octogonal à pans de bois
    for i in range(N):
        a0, a1 = ang(i - 1), ang(i); nu, nv = 5, 14; f = lambda u, v: tuple(mix(np.array(Q(3.0 + v * 5.4, a0)), np.array(Q(3.0 + v * 5.4, a1)), u)); A.grid('platre', f, nu, nv, tint='#fff0d4', jit=.015); m = lambda h, u, d=.03: tuple(mix(np.array(Q(h, a0, d)), np.array(Q(h, a1, d)), u))
        poutre(A, Q(3.0, a1, .02), Q(8.4, a1, .02), .26); [poutre(A, m(h, 0), m(h, 1), .2) for h in (3.15, 5.0, 6.75, 8.3)]
        if i % 2: poutre(A, m(3.2, .02), m(4.95, .98), .15, '#a0663f'); poutre(A, m(6.8, .98), m(8.25, .02), .15, '#a0663f')
        else: poutre(A, m(5.1, .02), m(6.7, .98), .15, '#a0663f'); poutre(A, m(5.1, .98), m(6.7, .02), .15, '#a0663f')
    for a, h in ((0, 5.25), (PI / 2, 3.65), (-PI / 2, 3.65), (PI / 2, 6.95), (-PI / 2, 6.95)):
        rr = (R(h) + .02) * math.cos(PI / 8); fenetre(A, (math.sin(a) * rr, h, math.cos(a) * rr), a, .72, .6, power=9)
        with A.at((math.sin(a) * rr, h, math.cos(a) * rr), a): [A.box('uni', .34, .95, .1, (s * .66, .42, .1), (0, -s * .2, 0), b=.04, seg=2, tint=TURQ, jit=0) for s in (-1, 1)]; [A.ball('uni', .11, (-.33 + k * .22, .0, .36), n=8, tint=('#ff6fa0', '#ffc02e', '#ffffff')[k % 3], jit=0) for k in range(4)]
    with A.at((0, 3.08, R(3.1) * math.cos(PI / 8))): porte(A, (0, 0, .02), .8, 1.05, '#3f9fd8')
    # calotte : couronne à rouleaux, bardeaux, capot d'arbre, girouette
    A.lathe('uni', [(1.55, 8.3), (1.9, 8.34), (1.95, 8.52), (1.7, 8.62)], 32, tint=BOISF, sub=2, jit=0); [A.box('uni', .2, .18, .34, (math.sin(a) * 1.86, 8.3, math.cos(a) * 1.86), (0, a, 0), b=.05, seg=1, tint=OR, jit=0) for a in np.arange(16) / 16 * TAU]
    C = [(2.12, 8.55), (2.1, 8.8), (1.98, 9.3), (1.68, 9.9), (1.2, 10.45), (.6, 10.85), (.12, 11.0)]
    for k in range(9): # rangs de bardeaux, chacun recouvre le suivant
        t = np.interp([k / 9, (k + 1.25) / 9], np.linspace(0, 1, 7), range(7)); r = [np.interp(u, range(7), [c[0] for c in C]) for u in t]; h = [np.interp(u, range(7), [c[1] for c in C]) for u in t]; A.lathe('tuiles', [(r[0] - .06, h[0] - .06), (r[0] + .07, h[0] - .02), (r[0] + .07, h[0] + .07), (max(.02, r[1]), h[1])], 32, tint=ROUGE, jit=.03)
    epi(A, (0, 10.9, 0), .9); A.box('uni', 1.0, 1.0, 1.4, (0, 9.2, 1.5), b=.25, seg=3, tint=fonce(ROUGE, .85), jit=0); A.tube('uni', [(0, 9.15, .6), (0, 9.15, 2.75)], .27, 16, 2, BOISF, jit=0); A.lathe('uni', [(.3 + math.cos(a) * .08, math.sin(a) * .1) for a in np.linspace(-PI, PI, 9)], 20, (0, 9.15, 2.3), OR, r=(PI / 2, 0, 0), jit=0)
    # treuil à sacs : potence et trappe, côté cour
    with A.at((0, 0, 0), PI / 2): poutre(A, (0, 8.1, 1.4), (0, 8.1, 3.2), .24); poutre(A, (0, 7.2, 1.5), (0, 8.0, 2.7), .16); A.lathe('uni', [(.0005, -.08), (.2, -.08), (.15, 0), (.2, .08), (.0005, .08)], 16, (0, 7.85, 3.0), OR, r=(0, 0, PI / 2), jit=0)
    # posé contre le mur : meule usée, tonneaux, sacs, échelle
    with A.at((-1.9, 0, 3.0), -.5): A.lathe('uni', [(.18, -.14), (.72, -.14), (.78, -.06), (.78, .06), (.72, .14), (.18, .14), (.18, -.14)], 28, (0, .72, 0), '#d9d2ea', r=(PI / 2 - .22, 0, 0), jit=0); [A.box('uni', .07, .05, .5, (math.sin(a) * .47, .72 + math.cos(a) * .47, .12 - math.cos(a) * .1), (-.22, 0, -a + PI / 2), b=.02, seg=1, tint=OMBRE, jit=0) for a in np.arange(8) / 8 * TAU]
    tonneau(A, (1.75, 0, 3.05), 1.1); sac(A, (2.5, 0, 2.6), .9, ry=.4); sac(A, (3.55, 0, 1.45), 1.0, ry=1.0); sac(A, (3.9, 0, .95), .85, '#ffe3b0', 2); sac(A, (3.5, 0, -1.35), 1.0, ry=1.8); sac(A, (3.95, .0, -1.75), .9, '#ffe3b0')
def ailes_moulin(A):
    """quatre ailes à treillis, voile à demi déployée, dans le plan x-y"""
    A.lathe('uni', [(.0005, -.3), (.42, -.28), (.48, 0), (.36, .3), (.0005, .42)], 20, tint=OR, r=(PI / 2, 0, 0), sub=2, jit=0)
    for i in range(4):
        with A.at((0, 0, 0), 0, 1, 0, i * PI / 2):
            poutre(A, (0, .1, 0), (0, 4.85, 0), .2); c = ('#fff8ea', '#ff8f7d')[i % 2]
            with A.at((0, 0, 0), .16):
                [poutre(A, (-.32, 1.0 + j * .47, 0), (1.18, 1.0 + j * .47, 0), .075, '#a86a45') for j in range(9)]; [poutre(A, (x, .95, 0), (x, 4.8, 0), .09, '#a86a45') for x in (.4, .8, 1.18, -.32)]
                A.grid('uni', lambda u, v: (.06 + u * 1.08, 1.25 + v * 3.3, .09 + .2 * math.sin(u * PI) * (.6 + .4 * math.sin(v * PI))), 6, 10, c, jit=0); A.grid('uni', lambda u, v: (.06 + u * 1.08, 1.25 + v * 3.3, .06 + .2 * math.sin(u * PI) * (.6 + .4 * math.sin(v * PI))), 6, 10, c, flip=True, jit=0)
                boudin(A, [(.06, 4.55, .1), (.6, 4.55, .28), (1.14, 4.55, .1)], .07, OR, 3)

# ---------- La grange ----------
def grange(A):
    w, d, h, pic = 4.7, 4.0, 2.5, 2.4; F = d / 2; A.box('mur', w + .5, .7, d + .5, (0, .1, 0), b=.15, seg=3, jit=0); H = .42
    for s, ry, L, pg in ((1, 0, w, pic), (-1, PI, w, pic), (1, PI / 2, d, 0), (-1, -PI / 2, d, 0)): # bardage vertical, planche par planche
        off = F if ry in (0, PI) else w / 2; n = round(L / .33)
        with A.at((0, H, 0), ry):
            for i in range(n):
                x = -L / 2 + (i + .5) * L / n; top = h + (pg * (1 - abs(x) / (L / 2)) if pg else 0)
                if ry == 0 and abs(x) < 1.15: # la grande porte et le fenil
                    A.box('uni', L / n - .02, max(.1, top - 4.0), .12, (x, (4.0 + top) / 2, off), b=.03, seg=1, tint='#e8604a', jit=.05) if top > 4.05 else None; A.box('uni', L / n - .02, .42, .12, (x, 2.55, off), b=.03, seg=1, tint='#e8604a', jit=.05); continue
                A.box('uni', L / n - .02, top, .12, (x, top / 2, off), b=.03, seg=1, tint=('#e8604a', '#f0705a', '#dd5744')[i % 3], jit=.04)
    for x in (-w / 2, w / 2): [poutre(A, (x, H, z), (x, H + h + .1, z), .3, CREME) for z in (-F, F)]
    with A.at((0, H, F + .03)):
        [poutre(A, a, b, .2, CREME) for a, b in (((-w / 2, 2.4, 0), (w / 2, 2.4, 0)), ((-1.2, 0, 0), (-1.2, 2.4, 0)), ((1.2, 0, 0), (1.2, 2.4, 0)), ((-w / 2 + .1, .1, 0), (-1.25, 2.3, 0)), ((w / 2 - .1, .1, 0), (1.25, 2.3, 0)))]
        A.box('uni', 2.3, 2.3, .1, (0, 1.15, -.55), b=.02, seg=1, tint='#5a3a4a', jit=0) # l'ombre du dedans
        for s in (-1, 1): # deux grands vantaux ouverts, en croix de Saint-André
            with A.at((s * 1.2, 0, .05), -s * 1.95):
                A.box('uni', 1.12, 2.25, .1, (-s * .56, 1.13, 0), b=.03, seg=1, tint='#ff7d62', jit=0); [poutre(A, a, b, .13, CREME) for a, b in (((-s * .05, .1, .06), (-s * 1.07, 2.15, .06)), ((-s * .05, 2.15, .06), (-s * 1.07, .1, .06)), ((-s * .06, .06, .06), (-s * 1.06, .06, .06)), ((-s * .06, 2.2, .06), (-s * 1.06, 2.2, .06)), ((-s * .06, .06, .06), (-s * .06, 2.2, .06)), ((-s * 1.06, .06, .06), (-s * 1.06, 2.2, .06)))]
        A.box('uni', 1.5, 1.2, .1, (0, 3.2, -.35), b=.02, seg=1, tint='#5a3a4a', jit=0); [poutre(A, a, b, .17, CREME) for a, b in (((-.85, 2.6, 0), (.85, 2.6, 0)), ((-.8, 2.6, 0), (-.8, 3.8, 0)), ((.8, 2.6, 0), (.8, 3.8, 0)), ((-.85, 3.82, 0), (.85, 3.82, 0)))]
        botte(A, (-.25, 2.6, -.1), 0, .62); botte(A, (.35, 2.62, -.05), .3, .5); botte(A, (-.45, 0, -.1), .2, .8); botte(A, (.5, 0, -.15), -.2, .75)
        poutre(A, (0, 4.45, -.4), (0, 4.45, 1.5), .22); A.lathe('uni', [(.0005, -.07), (.18, -.07), (.13, 0), (.18, .07), (.0005, .07)], 16, (0, 4.2, 1.3), OR, r=(0, 0, PI / 2), jit=0)
    pignon(A, w, d, pic + .25, h + H, 0, .5, .45, '#6f86e8', galbe=.1, r=.15); fenetre(A, (w / 2 + .06, 1.3, -.6), PI / 2, .7, .6, False, power=7); lanterne(A, (1.75, 2.35, F + .4), .95, 24)
    with A.at((0, h + pic + H + .1, -.4)): # lanternon d'aération et son coq
        A.box('uni', .9, .7, .9, (0, .2, 0), b=.08, tint=CREME, jit=0); [A.box('uni', .6, .07, .95, (0, .1 + i * .15, 0), b=.02, seg=1, tint=BOISF, jit=0) for i in range(3)]; A.lathe('tuiles', [(.78, .5), (.5, .82), (.05, 1.25)], 4, tint='#6f86e8', jit=0); tube(A, (0, 1.1, 0), (0, 1.75, 0), .05, OR)
    # appentis à l'est : poteaux, toit bas, établi, bois et outils
    with A.at((w / 2, 0, 0)):
        [poutre(A, (1.75, 0, z), (1.75, 1.85, z), .2) for z in (-1.7, 0, 1.7)]; poutre(A, (1.75, 1.85, -1.9), (1.75, 1.85, 1.9), .2); pan(A, (2.1, 1.72, 2.05), (2.1, 1.72, -2.05), (.0, 2.72, -2.05), (.0, 2.72, 2.05), tint='#6f86e8', creux=.05); [boudin(A, [(2.12, 1.76, z), (0, 2.78, z)], .11, CREME, 2) for z in (-2.05, 2.05)]
        for j in range(4): [A.cyl('uni', .16, .16, 1.1, (.35 + i * .33 + (j % 2) * .16, .2 + j * .28, -1.2), 9, (PI / 2, 0, 0), b=.03, tint='#b87a48', jit=.06) for i in range(4 - j)]
        for x, t in ((.3, .1), (.65, -.08)): tube(A, (x, .1, 1.55), (x + t, 1.85, 1.2), .045, '#c98a55')
        with A.at((.3, 1.75, 1.22)): [tube(A, (k * .1, 0, 0), (k * .13, .4, -.05), .025, NOIR, 6) for k in (-1, 0, 1)]
        A.box('uni', .34, .4, .06, (.66, .2, 1.55), (-.15, 0, 0), b=.05, tint='#8f9ad0', jit=0)

# ---------- Quai de chargement et grue ----------
def quai_charge(A):
    [A.box('uni', .3, 1.1, .3, (x, .2, z), b=.08, tint=BOISF, jit=0) for x in (-1.5, 0, 1.5) for z in (-1.15, 1.15)]; muret(A, [(-1.75, -.2, 1.2), (1.75, -.2, 1.2)], .75, .35); muret(A, [(1.75, -.2, 1.2), (1.75, -.2, -1.25), (-1.75, -.2, -1.25)], .75, .35)
    for i in range(12): A.box('uni', .29, .14, 2.8, (-1.68 + i * .305, .78, 0), b=.05, seg=1, tint=('#d9a066', '#c98a55', '#e3b077')[i % 3], jit=.04)
    for i in range(3): A.box('uni', .55, .26 + .24 * i, .95, (-2.75 + i * .4, .0 + .12 * i, .3), b=.08, seg=2, tint=PIERRE, jit=0)
    sac(A, (-1.25, .85, -.85), .8); sac(A, (-.75, .85, -1.0), .75, '#ffe3b0'); sac(A, (-1.05, 1.35, -.9), .7, ry=1, couche=False); caisse(A, (1.3, .85, .95), .6, .2); tonneau(A, (-1.42, .85, -.1), .75)
    A.lathe('uni', [(.42, .84), (.42, 1.02), (.3, 1.1), (.0005, 1.1)], 20, (1.25, 0, -.7), PIERRE, jit=0) # pied de la grue
def grue(A):
    """tourne autour de son mât : pivot au pied"""
    poutre(A, (0, 0, 0), (0, 2.9, 0), .28); poutre(A, (0, 2.65, 0), (0, 2.65, 2.0), .22); poutre(A, (0, 1.35, 0), (0, 2.55, 1.35), .17, '#a0663f'); poutre(A, (0, 2.6, 0), (0, 2.6, -.8), .2); A.box('uni', .5, .5, .45, (0, 2.45, -.85), b=.1, seg=2, tint=OMBRE, jit=0); epi(A, (0, 2.9, 0), .55)
    A.lathe('uni', [(.0005, -.07), (.2, -.07), (.14, 0), (.2, .07), (.0005, .07)], 16, (0, 2.45, 1.85), OR, r=(0, 0, PI / 2), jit=0); A.lathe('uni', [(.0005, -.3), (.16, -.3), (.12, 0), (.16, .3), (.0005, .3)], 14, (0, 1.0, .25), '#c98a55', r=(0, 0, PI / 2), jit=0)
def crochet(A): A.tube('uni', [(0, 0, 0), (0, -.15, 0), (.1, -.26, 0), (.02, -.36, 0), (-.09, -.28, 0)], .04, 8, 4, OR, jit=0)
def corde(A): A.lathe('uni', [(.028, -1), (.028, 0)], 7, tint=CREME, jit=0) # longueur 1, étirée par le jeu
def gros_sac(A):
    """le sac à pièces : le jeu le gonfle avec son contenu"""
    A.lathe('uni', [(.0005, 0), (.62, 0), (.86, .22), (.92, .6), (.78, 1.05), (.5, 1.38), (.4, 1.5), (.52, 1.68), (.6, 1.8), (.42, 1.72), (.0005, 1.62)], 26, tint='#ffe9bd', sub=3, jit=0); A.lathe('uni', [(.42 + math.cos(a) * .09, 1.5 + math.sin(a) * .09) for a in np.linspace(-PI, PI, 9)], 24, tint='#e8604a', jit=0)
    A.lathe('uni', [(.0005, 0), (.36, 0), (.38, .04), (.36, .08), (.0005, .08)], 24, (0, .68, .84), OR, r=(PI / 2 - .12, 0, 0), jit=0); A.lathe('uni', [(.25 + math.cos(a) * .035, math.sin(a) * .035) for a in np.linspace(-PI, PI, 7)], 20, (0, .69, .93), '#e09a1a', r=(PI / 2 - .12, 0, 0), jit=0); A.box('uni', .3, .3, .09, (-.55, .4, .66), (.1, -.7, .2), b=.05, tint='#ffb3a0', jit=0)
    for i in range(9): a = i * 2.4; A.lathe('uni', [(.0005, 0), (.17, 0), (.18, .03), (.17, .06), (.0005, .06)], 14, (math.cos(a) * .035 * i, 1.72 + .03 * (i % 3), math.sin(a) * .035 * i), OR, r=(.5 * math.sin(i), 0, .5 * math.cos(i * 1.7)), jit=0)

# ---------- Grenier sur pilotis ----------
def grenier(A):
    for x in (-.95, .95):
        for z in (-.8, .8): A.lathe('uni', [(.0005, -.2), (.3, -.2), (.2, .55), (.2, .6), (.5, .62), (.52, .72), (.3, .86), (.0005, .88)], 16, (x, 0, z), PIERRE, jit=0) # champignons de pierre contre les souris
    [poutre(A, (-1.3, .95, z), (1.3, .95, z), .22) for z in (-.8, .8)]
    for s, ry, L in ((1, 0, 2.5), (1, PI, 2.5), (1, PI / 2, 2.1), (1, -PI / 2, 2.1)):
        with A.at((0, 1.05, 0), ry): [A.box('uni', L, .3, .14, (0, .15 + j * .31, (1.05 if L > 2.2 else 1.25)), b=.06, seg=1, tint=('#e3b077', '#d9a066', '#c98a55')[j % 3], jit=.04) for j in range(6)]
    [poutre(A, (x, 1.0, z), (x, 2.95, z), .22) for x in (-1.25, 1.25) for z in (-1.05, 1.05)]; [A.box('uni', .3, .3, .13, (x, 2.95 + .12 * 0 + j * .28, z), b=.05, seg=1, tint='#d9a066', jit=.04) for z in (-1.05, 1.05) for j in range(4) for x in np.arange(-1.05 + j * .3, 1.06 - j * .3, .3)]
    pignon(A, 2.5, 2.1, 1.35, 2.85, 0, .45, .35, '#ffb347', galbe=.08, r=.12); porte(A, (0, 1.1, 1.12), .7, .85, '#4fb861'); [tube(A, (x, 0, 1.95), (x, 1.15, 1.2), .06) for x in (-.3, .3)]; [tube(A, (-.3, .25 + i * .27, 1.8 - i * .18), (.3, .25 + i * .27, 1.8 - i * .18), .045, '#c98a55') for i in range(4)]

# ---------- Scierie, roue à eau, cascade ----------
def scierie(A):
    [A.box('mur', .7, .6, .7, (x, .05, z), b=.1, jit=0) for x in (-1.75, 1.75) for z in (-2.0, 0, 2.0)]
    for x in (-1.75, 1.75): [poutre(A, (x, .3, z), (x, 2.75, z), .27) for z in (-2.0, 0, 2.0)]; poutre(A, (x, 2.7, -2.4), (x, 2.7, 2.4), .25); [poutre(A, (x, 1.9, z + s * .75), (x, 2.65, z), .15, '#a0663f') for z, s in ((-2.0, 1), (0, 1), (0, -1), (2.0, -1))]
    for z in (-2.0, 0, 2.0): poutre(A, (-1.9, 2.75, z), (1.9, 2.75, z), .24); poutre(A, (0, 2.75, z), (0, 3.85, z), .2); [poutre(A, (s * 1.0, 2.8, z), (0, 3.6, z), .14, '#a0663f') for s in (-1, 1)]
    pignon(A, 3.7, 4.2, 1.35, 2.72, 0, .5, .45, '#4fb8a8', galbe=.06, r=.13); A.box('uni', 3.3, .16, 4.2, (0, .32, 0), b=.04, tint='#c98a55', jit=0); [A.box('uni', .16, .2, 4.4, (x, .48, 0), b=.04, seg=1, tint=NOIR, jit=0) for x in (-.45, .45)]
    for x in (-.8, .8): poutre(A, (x, .4, .1), (x, 2.5, .1), .2) # cadre de la lame
    poutre(A, (-.95, 2.45, .1), (.95, 2.45, .1), .2); poutre(A, (1.0, .95, .1), (2.9, .95, .1), .2, NOIR); A.lathe('uni', [(.42 + math.cos(a) * .1, math.sin(a) * .1) for a in np.linspace(-PI, PI, 9)], 20, (1.2, .95, .1), OR, r=(0, 0, PI / 2), jit=0)
    A.ball('uni', .75, (-1.15, .35, .3), (1, .5, 1), 16, tint='#ffdf9a', jit=0); lanterne(A, (0, 2.45, 2.0), .9, 24) # tas de sciure
def tronc(A, L=3.0, r=.32, y=0, x=0):
    with A.at((x, y, 0)): A.cyl('uni', r, r, L, (0, 0, 0), 14, (PI / 2, 0, 0), b=.04, tint='#a86a45', jit=.05); [(A.cyl('uni', r * .88, r * .88, .03, (0, 0, s * L / 2), 14, (PI / 2, 0, 0), b=.01, tint='#ffdca6', jit=0), A.lathe('uni', [(r * .5 + math.cos(a) * .02, math.sin(a) * .02) for a in np.linspace(-PI, PI, 5)], 14, (0, 0, s * (L / 2 + .02)), '#d9a066', r=(PI / 2, 0, 0), jit=0)) for s in (-1, 1)]
def chariot(A): A.box('uni', 1.15, .16, 2.5, (0, .1, 0), b=.05, tint='#a0663f', jit=0); [A.box('uni', .16, .34, .2, (x, .3, z), b=.05, tint=NOIR, jit=0) for x in (-.42, .42) for z in (-.9, .9)]; tronc(A, 2.4, .3, .5)
def lame(A):
    [poutre(A, (-.62, y, 0), (.62, y, 0), .13, '#a0663f') for y in (-.75, .75)]; [poutre(A, (s * .6, -.75, 0), (s * .6, .75, 0), .1, '#a0663f') for s in (-1, 1)]; A.box('uni', .03, 1.4, .22, (0, 0, .05), b=.01, seg=1, tint='#dfe6ff', jit=0); [A.prism('uni', [(0, -.05), (.1, 0), (0, .05)], .03, (0, -.6 + i * .12, .16), (0, -PI / 2, 0), tint='#dfe6ff', jit=0) for i in range(11)]
def roue_eau(A):
    """axe selon x, centre à l'origine"""
    R = 1.7
    for x in (-.38, .38): A.lathe('uni', [(R + math.cos(a) * .12, math.sin(a) * .09) for a in np.linspace(-PI, PI, 9)], 32, (x, 0, 0), BOISF, r=(0, 0, PI / 2), jit=0); A.lathe('uni', [(R * .62 + math.cos(a) * .07, math.sin(a) * .07) for a in np.linspace(-PI, PI, 7)], 26, (x, 0, 0), '#a86a45', r=(0, 0, PI / 2), jit=0); [tube(A, (x, 0, 0), (x, math.sin(a) * R, math.cos(a) * R), .075, '#a86a45') for a in np.arange(8) / 8 * TAU]
    for i in range(16): a = i / 16 * TAU; A.box('uni', .82, .07, .52, (0, math.sin(a) * (R - .12), math.cos(a) * (R - .12)), (-a + .35, 0, 0), b=.03, seg=1, tint=('#d9a066', '#c98a55')[i % 2], jit=.03)
    A.cyl('uni', .24, .24, 1.1, (0, 0, 0), 14, (0, 0, PI / 2), tint=OR, jit=0)
def falaise(A):
    """rochers empilés en gradins autour de la chute ; origine au pied, l'eau tombe vers +z"""
    r = A.r
    for x, y, z, s in ((-2.3, .6, .4, 1.5), (-2.0, 2.0, -.7, 1.4), (-1.6, 3.1, -1.6, 1.2), (2.3, .5, .4, 1.5), (2.1, 1.9, -.6, 1.35), (1.7, 3.1, -1.5, 1.2), (0, 1.0, -1.3, 1.6), (0, 2.5, -1.9, 1.4), (-3.3, .2, .9, 1.0), (3.3, .2, 1.0, 1.0), (-1.3, .1, 1.6, .7), (1.4, .1, 1.7, .65), (-3.0, 1.6, -1.6, 1.3), (3.0, 1.5, -1.6, 1.3)):
        with A.at((x, y, z), r.random() * 6): A.box('uni', 1.75 * s, 1.35 * s, 1.55 * s, (0, 0, 0), (r.normal(0, .08), 0, r.normal(0, .08)), b=.38 * s, seg=3, tint=('#b3a4de', '#c3b5e8', '#a596d4')[r.integers(3)], jit=.05, warp=.05)
    for x, y, z in ((-2.2, 2.0, .3), (2.2, 1.9, .4), (-1.9, 3.1, -.6), (2.0, 3.0, -.5), (-3.2, .8, 1.2)): A.ball('uni', .5, (x, y, z), (1.5, .4, 1.0), 14, tint='#62cf5a', jit=.04); [touffe(A, (x + q, y + .12, z), .7, 5) for q in (-.35, .3)]
def pile_troncs(A): [tronc(A, 2.6, .28, .26 + j * .5, -.62 + i * .6 + j * .3) for j in range(3) for i in range(3 - j)]; [A.box('uni', .16, .7, .16, (s * 1.02, .3, z), b=.04, tint=BOISF, jit=0) for s in (-1, 1) for z in (-.8, .8)]
def pile_planches(A): [A.box('uni', .34, .12, 2.3, (-.37 + i * .37, .12 + j * .2, (j % 2) * .06), b=.03, seg=1, tint=('#ffd9a0', '#f3c98a', '#e3b077')[(i + j) % 3], jit=.03) for j in range(5) for i in range(3)]; [A.box('uni', 1.2, .08, .12, (0, .02 + j * .2, z), b=.02, seg=1, tint=BOISF, jit=0) for j in range(5) for z in (-.7, .7)]

# ---------- Habitants : pivots simples, animés par le jeu ----------
def bonhomme(c1, c2, chapeau): # corps, tête, moustache ; bras à part
    def f(A):
        for s in (-1, 1): A.tube('uni', [(s * .17, .5, 0), (s * .18, .12, 0)], .13, 10, 1, '#5a6ab8', jit=0); A.ball('uni', .17, (s * .18, .09, .06), (1, .7, 1.4), 12, tint='#6b4636', jit=0)
        A.lathe('uni', [(.0005, .38), (.34, .42), (.42, .7), (.36, 1.05), (.2, 1.25), (.0005, 1.28)], 20, tint=c1, sub=2, jit=0); A.box('uni', .5, .55, .1, (0, .72, .37), (-.05, 0, 0), b=.05, seg=2, tint=c2, jit=0); A.ball('uni', .36, (0, 1.55, 0), (1, .95, .95), 20, tint='#ffd2a8', jit=0); A.ball('uni', .1, (0, 1.52, .36), n=12, tint='#ffb08a', jit=0)
        for s in (-1, 1): A.ball('uni', .05, (s * .13, 1.63, .32), (1, 1.3, .6), 10, tint='#2b2140', jit=0); A.ball('uni', .12, (s * .11, 1.42, .33), (1.2, .55, .6), 12, tint='#fffaf0', jit=0); A.ball('uni', .08, (s * .36, 1.55, 0), n=10, tint='#ffc49a', jit=0)
        if chapeau == 'beret': A.lathe('uni', [(.3, 1.72), (.46, 1.8), (.44, 1.95), (.2, 2.06), (.0005, 2.08)], 20, (0, 0, -.03), FARINE, sub=2, jit=0)
        elif chapeau != 'nu': A.lathe('uni', [(.66, 1.74), (.7, 1.77), (.4, 1.84), (.33, 2.05), (.2, 2.17), (.0005, 2.2)], 24, tint=PAILLE, sub=2, jit=0); A.lathe('uni', [(.38 + math.cos(a) * .05, 1.87 + math.sin(a) * .05) for a in np.linspace(-PI, PI, 7)], 20, tint='#e8604a', jit=0)
    return f
bras = lambda c: lambda A: (A.tube('uni', [(0, 0, 0), (0, -.25, .04), (0, -.48, .12)], [.12, .11, .1], 10, 3, c, jit=0), A.ball('uni', .125, (0, -.55, .15), n=12, tint='#ffd2a8', jit=0))
def faux(A): tube(A, (0, .75, 0), (0, -.95, .35), .045, '#a86a45'); A.grid('uni', lambda u, v: (u * 1.0, -.95 + .02 * v, .35 + .28 * math.sin(u * 2.2) + v * .2 * (1 - u)), 10, 2, '#e8edff', jit=0); A.grid('uni', lambda u, v: (u * 1.0, -.96 + .02 * v, .35 + .28 * math.sin(u * 2.2) + v * .2 * (1 - u)), 10, 2, '#c5cdf0', flip=True, jit=0)
def ane(A):
    G, G2 = '#a99bd6', '#efe6fb'; A.ball('uni', .5, (0, 1.05, 0), (.9, .88, 1.5), 20, tint=G, jit=0); A.ball('uni', .36, (0, .92, .02), (1, .8, 1.7), 16, tint=G2, jit=0); A.tube('uni', [(0, 1.2, .55), (0, 1.55, .85), (0, 1.72, 1.0)], [.27, .23, .22], 14, 4, G, jit=0); A.ball('uni', .28, (0, 1.75, 1.08), (.95, .95, 1.15), 16, tint=G, jit=0); A.ball('uni', .22, (0, 1.63, 1.38), (1.05, .85, 1.05), 16, tint=G2, jit=0)
    for s in (-1, 1): A.tube('uni', [(s * .13, 1.95, 1.0), (s * .2, 2.25, .95), (s * .24, 2.48, .98)], [.1, .13, .04], 10, 3, G, jit=0); A.ball('uni', .05, (s * .21, 1.82, 1.27), n=10, tint='#2b2140', jit=0); A.ball('uni', .03, (s * .09, 1.68, 1.6), n=8, tint='#6b5a9a', jit=0)
    [A.ball('uni', .12, (0, 1.98 - i * .13, .92 - i * .1), (.6, 1.1, 1), 10, tint='#5a4a8c', jit=0) for i in range(5)]; A.tube('uni', [(0, 1.2, -.7), (0, .95, -.9), (0, .65, -.92)], [.05, .05, .05], 8, 3, G, jit=0); A.ball('uni', .1, (0, .58, -.92), (1, 1.5, 1), 10, tint='#5a4a8c', jit=0)
    A.box('uni', .98, .12, .7, (0, 1.42, -.05), b=.06, seg=3, tint='#ff7d62', jit=0); A.lathe('uni', [(.36 + math.cos(a) * .08, math.sin(a) * .08) for a in np.linspace(-PI, PI, 9)], 20, (0, 1.32, .58), '#8a4f38', r=(1.0, 0, 0), jit=0)
def patte(A): A.tube('uni', [(0, 0, 0), (0, -.35, .02), (0, -.68, 0)], [.13, .1, .1], 10, 3, '#a99bd6', jit=0); A.ball('uni', .125, (0, -.73, .02), (1, .8, 1.15), 10, tint='#5a4a8c', jit=0)
def charrette_grain(A): # attelée derrière l'âne (z négatif), roues à part
    for i in range(6): A.box('uni', .24, .1, 2.0, (-.62 + i * .25, .82, -2.3), b=.03, seg=1, tint=('#d9a066', '#e3b077')[i % 2], jit=.03)
    for x in (-.78, .78): [poutre(A, (x, h, -3.3), (x, h, -1.35), .09, '#a86a45') for h in (1.05, 1.35)]; [poutre(A, (x, .8, z), (x, 1.42, z), .1) for z in (-3.25, -2.3, -1.4)]; poutre(A, (x * .72, .8, -1.4), (x * .62, 1.0, .35), .1)
    poutre(A, (-1.0, .62, -2.3), (1.0, .62, -2.3), .14, NOIR)
def chargement(A): [sac(A, (x, y, z), .85, c, k) for k, (x, y, z, c) in enumerate(((-.38, .87, -2.9, FARINE), (.35, .87, -2.85, '#ffe3b0'), (-.32, .87, -2.1, '#ffe3b0'), (.38, .87, -2.05, FARINE), (0, 1.55, -2.5, FARINE)))]
def poule(c1, c2):
    def f(A):
        A.lathe('uni', [(.0005, .1), (.2, .14), (.27, .3), (.2, .46), (.0005, .5)], 16, tint=c1, sub=2, s=(.9, 1, 1.15), jit=0); A.ball('uni', .13, (0, .56, .2), (1, 1.15, 1), 14, tint=c1, jit=0); A.tube('uni', [(0, .36, .12), (0, .52, .18)], [.17, .12], 12, 2, c1, jit=0); A.cyl('uni', .05, .005, .13, (0, .55, .36), 8, (PI / 2, 0, 0), b=.01, tint='#ffb52e', jit=0); [A.ball('uni', .045, (0, .7 - i * .01, .24 - i * .06), n=8, tint='#f0483a', jit=0) for i in range(3)]; A.ball('uni', .04, (0, .47, .33), (1, 1.5, 1), 8, tint='#f0483a', jit=0)
        for s in (-1, 1): A.ball('uni', .024, (s * .1, .6, .28), n=8, tint='#2b2140', jit=0); A.ball('uni', .17, (s * .21, .33, -.02), (.35, .75, 1.2), 12, tint=c2, jit=0); tube(A, (s * .08, .14, .02), (s * .08, .0, .04), .022, '#ffb52e', 6)
        [A.ball('uni', .12, (0, .45 + i * .07, -.27 - i * .03), (.4, 1.1, .7), 10, tint=c2, jit=0) for i in range(3)]
    return f
def chat(A):
    c = '#ffab5a'; A.ball('uni', .3, (0, .2, 0), (1.35, .7, 1), 16, tint=c, jit=0); A.ball('uni', .19, (.34, .27, .14), n=14, tint=c, jit=0); [A.cyl('uni', .07, .01, .13, (.34 + s * .1, .45, .13), 8, b=.01, tint=c, jit=0) for s in (-1, 1)]; A.tube('uni', [(-.35, .12, .1), (-.2, .1, .34), (.1, .1, .36)], [.07, .07, .05], 8, 4, '#fff4de', jit=0)
def coq(A): A.prism('uni', [(-.42, .2), (-.3, .55), (-.12, .3), (.12, .3), (.2, .62), (.36, .6), (.48, .5), (.34, .46), (.26, .12), (0, 0), (-.25, .05)], .07, (0, 0, 0), tint=OR, jit=0); tube(A, (-.5, -.12, 0), (.6, -.12, 0), .03, OR, 6)
def ble(A):
    for i in range(9):
        a = i * 2.4; r = .09 * i ** .5 * 1.25; x, z = math.cos(a) * r, math.sin(a) * r; h = 1.0 + .13 * (i % 3); dx, dz = math.cos(a) * .1, math.sin(a) * .1; A.tube('uni', [(x, 0, z), (x + dx, h, z + dz)], [.03, .022], 4, 1, '#d9b04a', cap=False, jit=.03); A.lathe('uni', [(.0005, 0), (.075, .09), (.07, .24), (.0005, .4)], 6, (x + dx, h - .05, z + dz), BLOND, r=(dz, 0, -dx * 2), jit=.06)
    [feuille(A, (0, .05, 0), (math.cos(a), 1.5, math.sin(a)), .6, .05, '#b8c94e', .4, K=3) for a in (.4, 2.5, 4.6)]
def pommier(A):
    nature.arbre_rond('#46b956', '#62cf5a', '#86dd66')(A)
    for i in range(12): a = i * 2.4; t = .5 + 1.0 * (i + .5) / 12; A.ball('uni', .16, (math.sin(t) * math.cos(a) * 1.75, 3.5 + math.cos(t) * 1.5, math.sin(t) * math.sin(a) * 1.7), n=9, tint='#f0483a', jit=.04)

def construire(W):
    for x, z, rx, rz in ((39.7, 8.6, 2.5, 2.7), (36.6, 8.4, 2.6, 1.3), (54.6, -1.0, 2.9, 2.2)): terre(W, x, z, rx, rz)
    piste(W, [(x, z) for x, z in PISTE], .95); piste(W, [(42.0, 13.2), (42.2, 14.6), (42.4, 15.6)], .8, ferme=False); piste(W, [(52.4, 3.4), (53.2, 1.6), (54.4, .2)], .8, ferme=False)
    W.pose(*MOULIN, 0, 1, tour, 4.4, y=.46); W.mobile('ailes', ailes_moulin, (MOULIN[0], .46 + 9.15, MOULIN[1] + 2.95)); W.pose(*GRANGE, 0, 1, grange, 3.4, y=.46); W.mobile('coq', coq, (GRANGE[0], .46 + 7.2, GRANGE[1] - .4)); W.pose(*GRENIER, .25, 1, grenier, 1.9)
    yq = haut(*QUAI); W.pose(*QUAI, -.15, 1, quai_charge, 2.4, y=yq - .02); q = lambda x, y, z: (QUAI[0] + math.cos(-.15) * x + math.sin(-.15) * z, yq + y, QUAI[1] - math.sin(-.15) * x + math.cos(-.15) * z)
    W.mobile('gros_sac', gros_sac, q(.4, .85, .3), -.15); W.mobile('grue', grue, q(1.25, 1.06, -.7), -1.0); W.mobile('crochet', crochet); W.mobile('corde', corde); W.modele('sac_grue', lambda A: sac(A, (0, -1.15, 0), .95)); W.mobiles['sac_grue'] = []
    W.ancres['enseigne-M'] = [q(.1, 4.3, .2)]; W.ancres['moulin-treuil'] = [(MOULIN[0] + 3.0, .46 + 7.65, MOULIN[1])]
    # blé en terrasses, murs de pierres sèches, moitié moissonnée
    y0 = .55; T = [(35.2, 41.7, -3.7, -1.7, 1.15), (34.9, 41.9, -1.7, .75, .62)]; A = W.A(38, -1)
    for x0, x1, z0, z1, y in T:
        A.box('uni', x1 - x0, 1.2, z1 - z0, ((x0 + x1) / 2, y - .6, (z0 + z1) / 2), b=.1, seg=2, tint='#d9a26a', jit=0); muret(A, [(x0, y0 - .25, z1), (x1, y0 - .25, z1)], y - y0 + .32); muret(A, [(x1, y0 - .2, z1), (x1, y0 - .2, z0)], y - y0 + .27); muret(A, [(x0, y0 - .25, z0), (x0, y0 - .25, z1)], y - y0 + .32); W.pris.append(((x0 + x1) / 2, (z0 + z1) / 2, 2.6))
        for x in np.arange(x0 + .45, x1 - .35, .44):
            for z in np.arange(z0 + .4, z1 - .4, .42):
                if y < 1 and x > 39.0 + .5 * math.sin(z * 2): (A.cyl('uni', .05, .045, .16, (x + uni(-.1, .1), y + .06, z), 6, b=.01, tint='#e0b04a', jit=.05) if rnd() < .9 else None); continue
                W.copie('ble', x + uni(-.1, .1), z + uni(-.1, .1), uni(.85, 1.1), y=y - .02)
    [gerbe(W.A(x, z), (x, .62, z), .95) for x, z in ((41.2, -.9), (41.3, .1), (40.6, .2))]; W.modele('ble', ble); W.pose(35.9, -.4, .2, .8, epouvantail, .5, y=.62)
    barriere(W, [(34.0, 1.4), (34.0, 2.6)]); barriere(W, [(33.9, 7.6), (34.2, 9.4)]); barriere(W, [(38.6, 13.0), (37.0, 13.4), (35.4, 12.9)]); barriere(W, [(47.6, 2.4), (48.2, 5.6), (47.7, 8.8)]); barriere(W, [(42.8, 1.4), (42.9, 3.4)])
    for x, z, a, s in ((39.9, 4.0, .5, .9), (40.7, 4.9, 1.7, .85), (34.4, 3.9, .3, .9)): W.pose(x, z, a, s, lambda A: botte(A, (0, 0, 0)), .8)
    W.mobile('chat', chat, (39.9, haut(39.9, 4.0) + 1.24, 4.0), .6); W.pose(39.2, 12.0, .4, 1, abreuvoir, 1)
    # grain : âne, charrette, habitants, poules
    for n, f, k in (('ane', ane, 1), ('patte', patte, 0), ('charrette_grain', charrette_grain, 1), ('chargement', chargement, 1), ('roue_charrette', lambda A: roue(A), 0), ('faux', faux, 1), ('meunier', bonhomme('#ffffff', '#cfe0ff', 'beret'), 1), ('moissonneur', bonhomme('#4fb861', '#ffd35a', 'paille'), 1), ('bucheron', bonhomme('#f0604a', '#4a4580', 'paille'), 1), ('bras_blanc', bras('#ffffff'), 0), ('bras_vert', bras('#4fb861'), 0), ('bras_rouge', bras('#f0604a'), 0), ('pouleA', poule('#fff4de', '#ffe0b0'), 0), ('pouleB', poule('#e8804a', '#b8583a'), 0)): W.mobile(n, f)
    W.ancres['moulin-cour'] = [(39.6, haut(39.6, 8.6), 8.6)]; W.ancres['moulin-piste'] = [(x, haut(x, z), z) for x, z in PISTE]
    W.ancres['moulin-gens'] = [(*q(-.85, .87, .62), .3), (39.9, .64, -.75, -1.2), (SCIERIE[0] - 1.0, haut(*SCIERIE) + .4, SCIERIE[1] + 1.4, 1.1)]
    # scierie et cascade
    ys = haut(*SCIERIE); W.pose(*SCIERIE, 0, 1, scierie, 2.9, y=ys - .04); W.mobile('chariot', chariot, (SCIERIE[0], ys + .56, SCIERIE[1])); W.mobile('lame', lame, (SCIERIE[0], ys + 1.5, SCIERIE[1] + .1)); W.mobile('roue_eau', roue_eau, (57.55, ys + .92, SCIERIE[1] + .1))
    W.pose(54.0, -.1, 1.45, 1, pile_troncs, 1.5); W.pose(56.0, .5, .2, .95, pile_planches, 1.2); W.pose(*CASCADE, 0, 1, falaise, 3.4, y=haut(*BASSIN) + .1)
    W.pose(57.75, -1.2, PI / 2 + .1, 1, passerelle, 0, y=haut(56.2, -1.2) + .05)
    yb = haut(*BASSIN) + .32; W.ancres['cascade'] = [(CASCADE[0], yb + 3.55, CASCADE[1] - 1.6), (CASCADE[0], yb + 3.5, CASCADE[1] - .55), (CASCADE[0], yb + 2.4, CASCADE[1] + .35), (CASCADE[0], yb + 1.2, CASCADE[1] + .75), (CASCADE[0], yb, CASCADE[1] + .95)]
    W.ancres['bassin'] = [(BASSIN[0], yb, BASSIN[1], 2.5)]; W.ancres['ruisseau'] = [(x, max(EAU + .06, haut(x, z) + .27), z) for x, z in RUISSEAU]
    for i in range(18): # galets au bord de l'eau
        k = rnd() * 4.6; j = int(k); x, z = mix(RUISSEAU[j][0], RUISSEAU[j + 1][0], k - j), mix(RUISSEAU[j][1], RUISSEAU[j + 1][1], k - j); s = 1 if i % 2 else -1; W.copie('rocher', x + s * uni(1.0, 1.4), z + uni(-.3, .3), uni(.35, .7), d=.1)
    for i in range(9): a = 2.2 + i * .62; W.copie('rocher', BASSIN[0] + math.cos(a) * 2.6, BASSIN[1] + math.sin(a) * 2.4, uni(.5, .9), d=.12) if math.sin(a) < .75 else None
    for x, z, s in ((52.6, -9.6, .95), (54.8, 6.6, 1.0), (57.4, 9.6, .9), (54.6, 12.6, .85), (59.0, 5.4, .8)): W.copie('pommier', x, z, s, d=.15); W.pris.append((x, z, 1.8))
    W.modele('pommier', pommier); W.pose(55.6, 9.4, .4, 1, ruches, 1.6); [W.lampe(x, z, a) for x, z, a in ((34.2, -4.6, .3), (53.2, 3.4, 2.4), (38.6, 14.1, 3.0), (52.9, 9.6, 2.6))]
def abreuvoir(A): A.box('uni', 1.7, .55, .8, (0, .3, 0), b=.12, seg=3, tint=PIERRE, jit=0); A.box('uni', 1.4, .06, .52, (0, .57, 0), b=.02, tint='#3fc8f0', jit=0); poutre(A, (-1.05, 0, 0), (-1.05, 1.35, 0), .2); A.tube('uni', [(-1.05, 1.1, 0), (-.7, 1.12, 0), (-.6, .95, 0)], .07, 8, 3, OR, jit=0)
def passerelle(A): [A.box('uni', 1.3, .12, .34, (0, .32 + .22 * math.cos(z * .75), z), (-.16 * z, 0, 0), b=.04, seg=1, tint=('#d9a066', '#c98a55')[i % 2], jit=.04) for i, z in enumerate(np.arange(-1.75, 1.8, .37))]; [(poutre(A, (x, -.4, z), (x, 1.15, z), .14), 0) for x in (-.62, .62) for z in (-1.7, 0, 1.7)]; [A.tube('uni', [(x, 1.05, -1.7), (x, 1.2, 0), (x, 1.05, 1.7)], .06, 8, 4, CREME, jit=0) for x in (-.62, .62)]
def ruches(A):
    for i in range(3):
        with A.at((-1.1 + i * 1.1, 0, .15 * (i % 2))): [tube(A, (x, 0, z), (x, .45, z), .05) for x in (-.3, .3) for z in (-.25, .25)]; A.box('uni', .85, .1, .75, (0, .48, 0), b=.03, tint=BOISF, jit=0); [A.lathe('uni', [(.4 - .05 * j * j * .55 + math.cos(a) * .09, .62 + j * .15 + math.sin(a) * .09) for a in np.linspace(-PI, PI, 9)], 18, tint=(PAILLE, '#ffdf8a')[j % 2], jit=0) for j in range(5)]; A.ball('uni', .22, (0, 1.22, 0), n=12, tint=PAILLE, jit=0); A.ball('uni', .09, (0, .66, .47), (1, .9, .5), 10, tint='#5a3a4a', jit=0)
