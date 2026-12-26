"""Le Quai des brumes : un vrai port. Quai de pierre et sa grue, chalutiers amarrés, ponton de la barque, halle au poisson, entrepôt, cabane du pêcheur, chantier naval.
Tout sert : les chalutiers déchargent à la grue, le poisson va à la halle, les caisses à l'entrepôt, la barque part du ponton et accoste au bois."""
from socle import *
import socle, nature
from moulin import tube, poutre, roue, sac, bonhomme, bras, muret, barriere, pile_planches
X0, X1, Z0, Z1, YQ = -1.2, 20.2, 37.5, 43.6, .16 # le quai de pierre
HALLE = (9.4, 27.7); ENTREPOT = (17.2, 25.4); CABANE = (.3, 28.6); CHANTIER = (30.2, 23.6); GRUE = (17.8, 41.7); PONTON = (2.2, 44.0, 50.2); BARQUE = (.15, 47.4); ACCOSTE = (-49.6, -25.8)
CLAIR, SABLEP, BRIQUE, GLACE, CORDE = '#ece6f4', '#ffe9cf', '#ff9b72', '#e4f7ff', '#f0d9a6'
VUES = dict(quai=((6, 13, 60), (10, 1.0, 36), 42), quai2=((24, 9, 53), (11, .8, 38), 42), halle=((8, 6.5, 39), (11, 2.4, 27), 42), chantier=((35, 8, 35), (29, 1.2, 23), 42), cabane=((-7, 7, 40), (.5, 1.4, 29), 42), bois_ponton=((-50, 7, -8), (-45, .3, -19), 42))
def relief():
    socle.ADOUCI += [(x, z, 1.6, -.08) for x in np.arange(-.4, 20, 1.6) for z in (39.0, 40.6)] + [(*HALLE, 4.6, .12), (*ENTREPOT, 3.6, .12), (*CABANE, 2.4, .1), (*CHANTIER, 3.6, .15), (13.4, 31.2, 2.2, .06), (6.0, 31.4, 2.2, .06), (-44.2, -19.4, 1.5, .1)]
    nature.SANS += [(9.5, 39, 14, 4.6), (9.6, 28.4, 13.5, 5.6), (30.4, 24.0, 5.0, 5.6), (-9.6, 34.0, 4.6, 3.4), (-43.4, -19.4, 5.4, 3.0)]

# ---------- Petites pièces ----------
def anneau(A, R, r, p=(0, 0, 0), c=CORDE, rot=(0, 0, 0), n=22): A.lathe('uni', [(R + math.cos(a) * r, math.sin(a) * r) for a in np.linspace(-PI, PI, 8)], n, p, c, r=rot, jit=0)
def glene(A, p, s=1, c=CORDE): # cordage lové
    with A.at(p, A.r.random() * 6, s): [anneau(A, .36 - .03 * (j % 2), .075, (0, .08 + j * .125, 0), c, n=18) for j in range(4)]; A.tube('uni', [(.36, .08, 0), (.62, .05, .15), (.8, .05, .5)], .06, 7, 4, c, jit=0)
def poisson(A, p, ry=0, s=1, c='#5fb4f0', v='#f2fbff', rx=0, rz=0):
    """poisson dodu, tête vers +x"""
    with A.at(p, ry, s, rx, rz):
        A.ball('uni', .2, (0, 0, 0), (1.75, .95, .6), 14, tint=c, jit=.02); A.ball('uni', .17, (.04, -.045, 0), (1.7, .8, .62), 12, tint=v, jit=0)
        for q in (-.5, .5): A.ball('uni', .13, (-.43, q * .2, 0), (1.1, .6, .3), 9, (0, 0, -q * 1.5), tint=c, jit=0)
        A.ball('uni', .1, (-.02, .19, 0), (1.5, .7, .3), 9, tint=fonce(c, .8), jit=0); [A.ball('uni', .042, (.22, .045, k * .105), n=8, tint='#241c3c', jit=0) for k in (-1, 1)]
def caisse_poissons(A, p, ry=0, s=1, k=0):
    """cagette à claire-voie, glace pilée, poissons rangés"""
    cs = ('#5fb4f0', '#ff8f7d', '#ffc04a', '#7fd6b8')
    with A.at(p, ry, s):
        A.box('uni', 1.1, .06, .74, (0, .05, 0), b=.02, seg=1, tint='#c98a55', jit=0); [A.box('uni', 1.14, .13, .06, (0, y, z), b=.025, seg=1, tint='#e3b077', jit=.03) for y in (.13, .3) for z in (-.38, .38)]; [A.box('uni', .06, .13, .78, (x, y, 0), b=.025, seg=1, tint='#d9a066', jit=.03) for y in (.13, .3) for x in (-.55, .55)]
        A.box('uni', 1.02, .22, .68, (0, .2, 0), b=.08, seg=2, tint=GLACE, jit=0); [poisson(A, (-.33 + i * .22, .36, .02 * (-1) ** i), PI / 2 + .15 * (-1) ** i, .72, cs[(i + k) % 4], rx=.0, rz=.0) for i in range(4)]
def casier(A, p, ry=0, s=1): # casier à homards : arceaux et filet
    with A.at(p, ry, s):
        A.box('uni', 1.05, .08, .66, (0, .05, 0), b=.03, seg=1, tint=BOISF, jit=0)
        for x in (-.48, 0, .48): A.tube('uni', [(x, .06, -.3), (x, .4, -.25), (x, .58, 0), (x, .4, .25), (x, .06, .3)], .045, 7, 4, '#c98a55', jit=0)
        for a in (.35, .95, PI / 2, 2.2, 2.8): tube(A, (-.5, .06 + math.sin(a) * .5, math.cos(a) * .3), (.5, .06 + math.sin(a) * .5, math.cos(a) * .3), .025, CREME, 5)
def bouee_mur(A, p, ry, c='#ff6f5e', R=.32):
    with A.at(p, ry):
        for i in range(8): a, b = i / 8 * TAU, (i + 1) / 8 * TAU; A.tube('uni', [(math.cos(t) * R, math.sin(t) * R, 0) for t in np.linspace(a, b, 4)], .1, 9, 2, (c, '#ffffff')[i % 2], cap=False, jit=0)
def bitte(A, p, c=NOIR):
    A.lathe('uni', [(.0005, -.02), (.34, -.02), (.34, .08), (.21, .16), (.19, .5), (.33, .6), (.34, .72), (.22, .8), (.0005, .82)], 18, p, c, sub=2, jit=0); anneau(A, .24, .06, (p[0], p[1] + .3, p[2]), n=14); anneau(A, .24, .06, (p[0], p[1] + .41, p[2]), n=14)
def lampadaire_marin(A, p, h=3.0):
    with A.at(p): A.lathe('uni', [(.0005, 0), (.3, 0), (.3, .2), (.14, .34), (.1, h), (.0005, h)], 14, tint='#2f8fae', sub=1, jit=0); tube(A, (0, h - .1, 0), (.62, h - .1, 0), .06, '#2f8fae'); tube(A, (0, h - .6, 0), (.45, h - .12, 0), .045, '#2f8fae'); lanterne(A, (.6, h - .55, 0), 1.05, 40); A.ball('uni', .15, (0, h + .06, 0), n=12, tint=OR, jit=0)
def filet(A, a, b, h, c='#3fb8b0', n=9, m=5, creux=.35):
    """filet pendu entre deux points, mailles larges et flotteurs"""
    a, b = np.array(a, float), np.array(b, float); f = lambda u, v: tuple(a + (b - a) * u - np.array((0, v * h * (1 - .18 * math.sin(u * PI)) + creux * math.sin(u * PI), 0)) + np.array((0, 0, .12 * math.sin(u * 9 + v * 3))))
    [A.tube('uni', [f(i / n + (j % 2) * 0, j / m) for j in range(m + 1)], .024, 5, 2, c, cap=False, jit=0) for i in range(n + 1)]; [A.tube('uni', [f(i / n, j / m) for i in range(n + 1)], .024 if j else .05, 5, 2, c if j else CORDE, cap=False, jit=0) for j in range(m + 1)]
    [A.ball('uni', .11, f(i / n, 0), n=9, tint=('#ff7d5a', '#ffd23f')[i % 2], jit=0) for i in range(0, n + 1, 2)]
def ancre(A, p, ry=0, s=1, rx=0, c=NOIR):
    with A.at(p, ry, s, rx): tube(A, (0, .1, 0), (0, 1.5, 0), .1, c, 9); tube(A, (-.42, 1.25, 0), (.42, 1.25, 0), .075, BOISF); anneau(A, .16, .05, (0, 1.68, 0), OR, (PI / 2, 0, 0), 14); A.tube('uni', [(-.72, .62, 0), (-.55, .25, 0), (0, .02, 0), (.55, .25, 0), (.72, .62, 0)], [.05, .1, .13, .1, .05], 9, 4, c, jit=0); [A.cyl('uni', .17, .01, .3, (k * .74, .7, 0), 8, (0, 0, -k * .5), b=.01, tint=c, jit=0) for k in (-1, 1)]

# ---------- Coques ----------
def forme(L, B, H, u, v, k=1.0):
    """point de la coque : u de la poupe (0) à la proue (1), v d'un bord à l'autre ; axe selon x"""
    w = B / 2 * (1 - max(0, (u - .38) / .62) ** 2.4) ** .8 * (.8 + .2 * ss(0, .35, u)) * k; bas = H * .5 * max(0, (u - .72) / .28) ** 2; h = H * (1 + .42 * max(0, (u - .35) / .65) ** 1.8 + .1 * max(0, (.2 - u) / .2)); a = (v - .5) * PI
    s = math.sin(a); c = math.cos(a); return (-L / 2 + L * u + .1 * L * max(0, (u - .7) / .3) * (1 - abs(c) ** .8) * .6, bas + (h - bas) * (1 - abs(c) ** .75), math.copysign(abs(s) ** .62, s) * w)
def coque(A, L, B, H, c='#f0604a', c2='#ffffff', c3='#3a6fb8', pont='#e3b077', lv=(0, 1), rebord=True):
    n, m = 26, 16; C1, C2, C3 = lin(c), lin(c2), lin(c3); f = lambda u, v: forme(L, B, H, min(.992, u), mix(lv[0], lv[1], v)); hh = lambda v: 1 - abs(math.cos((v - .5) * PI)) ** .75
    col = lambda u, v: C3 if hh(v) < .33 else C2 if hh(v) > .84 else C1; A.grid('uni', f, n, m, col=col, jit=0, flip=False); A.grid('uni', lambda u, v: tuple(np.array(f(u, v)) * (.985, 1, .9) + (0, .05, 0)), n, m, fonce(pont, .8), jit=0, flip=True)
    P = [f(0, v) for v in np.linspace(0, 1, 17)]; A.add('uni', P + [(P[0][0], P[0][1], 0)], [[i, i + 1, 17] for i in range(16)], c, jit=0); A.add('uni', [(x + .06, y, z * .92) for x, y, z in P] + [(P[0][0] + .06, P[0][1], 0)], [[i + 1, i, 17] for i in range(16)], fonce(pont, .8), jit=0)
    if rebord: [boudin(A, [np.array(f(u, e)) + (0, .02, 0) for u in np.linspace(0, 1, 12)], .075 * B ** .3, BOISF, 2) for e in (0, 1)]; boudin(A, [np.array(f(0, 0)) + (0, .02, 0), np.array(f(0, 1)) + (0, .02, 0)], .08 * B ** .3, BOISF, 2)
    if pont and lv == (0, 1) and rebord: A.grid('uni', lambda u, v: ((-L / 2 + .06 + L * .93 * u), H * .52 + H * .22 * max(0, (u - .6) / .4) ** 1.5, (v - .5) * 2 * abs(forme(L, B, H, u * .93, 1, .9)[2]) * .93), 16, 6, pont, jit=.03, flip=True)
def chalutier(c, c2, toit, nom=0):
    def f(A): # 6,6 de long, proue vers +x, ligne d'eau à 0,55
        L, B, H = 6.6, 2.5, 1.35; coque(A, L, B, H, c, '#fff8ea', c2); y = H * .52
        with A.at((-1.0, y, 0)): # timonerie
            A.box('uni', 1.75, 1.55, 1.45, (0, .78, 0), b=.16, seg=3, tint='#fff8ea', jit=0); A.box('uni', 1.8, .3, 1.5, (0, .3, 0), b=.08, seg=2, tint=c, jit=0); A.box('uni', 2.25, .18, 1.9, (0, 1.62, 0), b=.085, seg=3, tint=toit, jit=0); [A.box('uni', .07, .52, .5, (.88, 1.08, z), b=.03, seg=1, tint='#8fe0ff', jit=0) for z in (-.33, .33)]; [A.box('uni', .55, .52, .07, (x, 1.08, s * .73), b=.03, seg=1, tint='#8fe0ff', jit=0) for x in (-.35, .4) for s in (-1, 1)]
            [boudin(A, [(.9, .8, z), (.9, 1.36, z)], .045, c2, 1) for z in (-.62, 0, .62)]; bouee_mur(A, (-.05, .58, .8), 0, R=.24); A.cyl('uni', .2, .18, .75, (-.55, 2.0, 0), 14, tint=c, jit=0); anneau(A, .2, .05, (-.55, 2.3, 0), NOIR, n=14); lanterne(A, (.95, 1.62, 0), .75, 14)
        poutre(A, (.55, y, 0), (.55, 4.5, 0), .17); tube(A, (.55, 1.9, 0), (2.5, 3.1, 0), .075, '#c98a55'); tube(A, (.55, 4.3, 0), (2.5, 3.1, 0), .025, CREME, 5); tube(A, (.55, 4.4, 0), (3.15, 1.95, 0), .025, CREME, 5); tube(A, (.55, 4.4, 0), (-3.2, 1.5, 0), .025, CREME, 5); tube(A, (2.45, 3.05, 0), (2.45, 2.1, 0), .025, CREME, 5); A.ball('uni', .12, (.55, 4.56, 0), n=10, tint=OR, jit=0)
        for i in range(9): k = i / 8; A.prism('uni', [(-.1, 0), (.1, 0), (0, -.24)], .02, (mix(.45, -3.1, k), mix(4.32, 1.54, k) - .25 * math.sin(k * PI) * 0, 0), tint=('#ff6fa0', '#ffc02e', '#4fb4ff', '#62cf5a')[i % 4], jit=0)
        with A.at((1.5, y, 0)): caisse_poissons(A, (-.1, 0, -.42), 0, .8, nom); caisse_poissons(A, (-.05, 0, .4), .1, .8, nom + 1); glene(A, (.95, .1, 0), .7)
        with A.at((-2.55, y, 0)): A.cyl('uni', .3, .3, 1.35, (0, .55, 0), 16, (PI / 2, 0, 0), tint='#3fb8b0', jit=0); [A.cyl('uni', .46, .46, .09, (0, .55, z), 18, (PI / 2, 0, 0), tint=BOISF, jit=0) for z in (-.7, .7)]
        for x in (-2.0, -.4, 1.2): [anneau(A, .24, .1, (x, .78, s * (abs(forme(L, B, H, (x + L / 2) / L, .9)[2]) + .14)), NOIR, (PI / 2, 0, 0), 14) for s in (-1, 1)]
        [A.ball('uni', .13, (2.35, 1.22, s * .84), (1, 1, .5), 12, tint='#ffffff', jit=0) for s in (-1, 1)]; [A.ball('uni', .07, (2.4, 1.22, s * .9), (1, 1, .5), 10, tint='#241c3c', jit=0) for s in (-1, 1)]
    return f
def canot(c='#ff8a5c', c2='#25b9b0'):
    def f(A): # la barque du passeur : 4,2 de long, proue vers +x, ligne d'eau à 0,3
        coque(A, 4.2, 1.7, .78, c, '#fff8ea', c2, pont='#e3b077'); [A.box('uni', .36, .1, 1.35, (x, .66, 0), b=.045, seg=2, tint='#c98a55', jit=0) for x in (-1.15, .1)]; tube(A, (1.72, .75, 0), (1.72, 1.95, 0), .06, NOIR); A.tube('uni', [(1.72, 1.9, 0), (1.85, 2.12, 0), (2.1, 2.05, 0)], .05, 8, 3, NOIR, jit=0); lanterne(A, (2.1, 1.62, 0), .95, 26); [A.lathe('uni', [(.1, 0), (.1, .16)], 9, (.65, .88, s * .82), OR, jit=0) for s in (-1, 1)]
    return f
def rame(A): tube(A, (0, 0, -.9), (0, 0, 1.55), .05, '#d9a066'); A.ball('uni', .2, (0, 0, 1.75), (.85, .22, 1.9), 12, tint='#ff8a5c', jit=0) # tourne autour du tolet

# ---------- Quai de pierre ----------
def dallage(W, x0, x1, z0, z1, y, c, n=26, m=8, mat='paves', trou=None):
    k = UV[mat]; V = [(mix(x0, x1, i / n), y, mix(z0, z1, j / m)) for j in range(m + 1) for i in range(n + 1)]; F = [[j * (n + 1) + i, (j + 1) * (n + 1) + i, (j + 1) * (n + 1) + i + 1, j * (n + 1) + i + 1] for j in range(m) for i in range(n)]; U = np.array([(x / k, -z / k) for x, _, z in V])
    W.A((x0 + x1) / 2, (z0 + z1) / 2).add(mat, V, F, c, [U[q] for q in F], jit=0)
def mur_quai(A, a, b, y0=-2.8, y1=.02):
    """blocs taillés en assises croisées, de a vers b"""
    (x0, z0), (x1, z1) = a, b; L = math.hypot(x1 - x0, z1 - z0); ry = -math.atan2(z1 - z0, x1 - x0); n = 5; h = (y1 - y0) / n
    for j in range(1, n):
        t = -.65 * (j % 2)
        while t < L - .05:
            s, e = max(0, t), min(L, t + 1.3); t += 1.3
            if e - s > .1: u = (s + e) / 2 / L; A.box('uni', e - s - .03, h - .02, .9, (mix(x0, x1, u), y0 + (j + .5) * h, mix(z0, z1, u)), (0, ry, 0), b=.11, seg=2, tint=('#c9bfe6', '#bdb1de', '#d8cff0', '#cfc3ea')[A.r.integers(4)], jit=.04)
    for i in range(round(L / 1.25)): N = round(L / 1.25); u = (i + .5) / N; A.box('uni', L / N - .03, .34, 1.05, (mix(x0, x1, u), YQ + .0, mix(z0, z1, u)), (0, ry, 0), b=.12, seg=3, tint=('#fff4e2', '#f7e8d2')[i % 2], jit=.02)
def quai_pierre(W):
    dallage(W, X0, X1, Z0, Z1, YQ, SABLEP); A = W.A(9, 43); mur_quai(A, (X0, Z1), (X1, Z1)); mur_quai(A, (X0, Z0 + 1.2), (X0, Z1)); mur_quai(A, (X1, Z1), (X1, Z0 + .3))
    A.grid('uni', lambda u, v: (mix(X0, X1, u), mix(-2.8, 0, v), Z1 + .1), 12, 3, '#a99bd6', jit=0)
    [A.box('uni', 1.15, .4, 1.15, (x, YQ + .02, Z1), b=.14, seg=3, tint='#fff4e2', jit=0) for x in (X0, X1)]; [A.box('uni', 1.1, 2.9, 1.1, (x, -1.45, Z1), b=.14, seg=2, tint='#cfc3ea', jit=0) for x in (X0, X1)]
    for x in np.arange(10.6, 20, 2.45): # pieux de défense et vieux pneus
        A.tube('uni', [(x, -2.8, Z1 + .62), (x, .62, Z1 + .62)], .19, 11, 5, BOISF, jit=0); A.ball('uni', .22, (x, .62, Z1 + .62), (1, .5, 1), 12, tint='#ffffff', jit=0); anneau(A, .33, .13, (x + 1.2, -.42, Z1 + .56), NOIR, (PI / 2, 0, 0), 18); tube(A, (x + 1.2, -.1, Z1 + .56), (x + 1.2, .2, Z1 + .4), .035, CORDE, 6)
    [bitte(A, (x, YQ + .14, Z1 - .15)) for x in (-.4, 4.0, 8.9, 13.0, 16.0, 19.5)]
    for i in range(7): A.box('uni', .56, 2.2, 1.15, (4.15 + i * .5, -.98 - i * .2, Z1 + 1.0), b=.07, seg=2, tint=('#e6dcf5', '#d6caec')[i % 2], jit=0) # escalier vers l'eau
    [poutre(A, (x, -1.0 if x > 5 else -.2, Z1 + 1.5), (x, y, Z1 + 1.5), .12, '#2f8fae') for x, y in ((4.05, 1.15), (5.5, .6), (7.0, .0))]; A.tube('uni', [(4.05, 1.15, Z1 + 1.5), (5.5, .6, Z1 + 1.5), (7.0, .0, Z1 + 1.5)], .06, 8, 3, OR, jit=0)
def ponton(A, L, l=2.0, tete=True):
    """de z = 0 vers z = L, planches en travers, pieux coiffés"""
    n = round(L / .42); [A.box('uni', l + .12 * (i % 2), .13, .39, (0, .05, .21 + i * L / n), b=.045, seg=1, tint=('#d9a066', '#c98a55', '#e3b077')[i % 3], jit=.04) for i in range(n)]; [poutre(A, (s * l * .38, -.12, 0), (s * l * .38, -.12, L), .2, BOISF) for s in (-1, 1)]
    for z in np.arange(.8, L + .1, (L - 1.0) / max(1, round(L / 2.1))):
        for s in (-1, 1): h = .85 if z > L - .5 or z < 1 else .45; A.tube('uni', [(s * (l / 2 + .12), -2.9, z), (s * (l / 2 + .12), h, z)], .16, 10, 4, BOISF, jit=0); A.ball('uni', .19, (s * (l / 2 + .12), h, z), (1, .55, 1), 11, tint='#ffffff', jit=0)
    if tete: lampadaire_marin(A, (l / 2 - .2, .1, L - .45), 2.6); A.tube('uni', [(l / 2 + .12, .75, .8), (l / 2 + .12, .35, L / 2), (l / 2 + .12, .75, L - .3)], .055, 7, 6, CORDE, jit=0)

# ---------- La halle au poisson ----------
def halle(A):
    w, d = 7.6, 4.4; h = 2.75; A.box('mur', w + .9, .6, d + .7, (0, .0, 0), b=.12, seg=3, jit=0); A.box('uni', w + 1.0, .14, d + .8, (0, .32, 0), b=.06, seg=2, tint='#fff0dc', jit=0); [A.box('uni', 2.6 - i * .3, .2, .5, (0, .06 + i * .16, d / 2 + .75 - i * .3), b=.08, seg=2, tint=PIERRE, jit=0) for i in (0, 1)]
    P = (-3.6, -1.25, 1.25, 3.6)
    for z in (-2.0, 2.0):
        for x in P: A.box('uni', .56, .5, .56, (x, .6, z), b=.12, seg=3, tint=PIERRE, jit=0); poutre(A, (x, .7, z), (x, h + .3, z), .3, '#2f8fae'); [poutre(A, (x, h - .55, z), (x + s * .7, h + .2, z), .17, '#2f8fae') for s in (-1, 1) if abs(x + s * .7) < 3.7]; poutre(A, (x, h - .5, z), (x, h + .2, z * .66), .16, '#2f8fae')
        poutre(A, (-3.95, h + .3, z), (3.95, h + .3, z), .28, CREME)
    for x in P: poutre(A, (x, h + .36, -2.1), (x, h + .36, 2.1), .22, '#a0663f'); poutre(A, (x, h + .3, 0), (x, h + 2.0, 0), .18, '#a0663f'); [poutre(A, (x, h + .5, s * 1.2), (x, h + 1.4, 0), .14, '#a0663f') for s in (-1, 1)]
    with A.at((0, 0, 0), PI / 2): pignon(A, d, w, 1.9, h + .45, 0, .55, .4, TURQ, galbe=.08, r=.15); [paroi(A, 'platre', d - .2, .1, (0, h + .4, s * (w / 2 + .02)), 0 if s > 0 else PI, '#fff0d4', .35, 1.75) for s in (-1, 1)]; [fenetre(A, (0, h + .85, s * (w / 2 + .06)), 0 if s > 0 else PI, .6, .3, power=5, appui=False) for s in (-1, 1)]
    with A.at((0, 0, 1.35)): # fronton et son poisson doré
        pignon(A, 2.6, 2.0, 1.25, h + .62, 0, .35, .32, TURQ, galbe=.05, r=.13); paroi(A, 'platre', 2.6, .15, (0, h + .55, 1.02), 0, '#fff0d4', .3, 1.2); poisson(A, (.02, h + 1.08, 1.16), 0, 1.75, OR, '#ffe08a')
    with A.at((0, h + 2.3, -.1)): # clocheton de la criée
        A.box('uni', 1.0, .5, 1.0, (0, .05, 0), b=.1, tint=CREME, jit=0); [poutre(A, (x, .2, z), (x, .95, z), .13, '#2f8fae') for x in (-.38, .38) for z in (-.38, .38)]; A.lathe('uni', [(.0005, .42), (.06, .42), (.24, .46), (.2, .62), (.12, .74), (.0005, .78)], 16, tint=OR, jit=0); A.lathe('tuiles', [(.82, .9), (.5, 1.25), (.04, 1.65)], 4, tint=TURQ, r=(0, PI / 4, 0), jit=0); A.ball('uni', .1, (0, 1.68, 0), n=10, tint=OR, jit=0)
    # fond de planches peintes, ardoise des prix, poissons pendus
    for i in range(22): A.box('uni', .33, 1.5 + .0 * i, .1, (-3.55 + i * .338, 1.15, -2.02), b=.03, seg=1, tint=('#8fd8e8', '#7accdf', '#a2e2ee')[i % 3], jit=.03)
    boudin(A, [(-3.6, 1.95, -2.0), (3.6, 1.95, -2.0)], .09, CREME, 8); A.box('uni', 1.5, .8, .08, (2.35, 2.45, -1.95), b=.05, tint='#4a4580', jit=0); [boudin(A, [(1.8, 2.7 - i * .2, -1.9), (1.8 + (.9, .6, .8)[i], 2.7 - i * .2, -1.9)], .025, '#ffffff', 1) for i in range(3)]
    tube(A, (-3.5, 2.65, .7), (3.5, 2.65, .7), .05, BOISF)
    for i, x in enumerate((-3.0, -2.55, -2.1, -.75, -.3, 2.0, 2.45, 2.9)): tube(A, (x, 2.62, .7), (x, 2.45, .7), .02, CREME, 5); poisson(A, (x, 2.13, .7), .0, .85, ('#5fb4f0', '#ff8f7d', '#ffc04a', '#7fd6b8')[i % 4], rz=PI / 2)
    # étals inclinés couverts de glace
    for k, x in enumerate((-2.42, 2.42)):
        with A.at((x, .38, 1.35)):
            A.box('uni', 2.05, .72, 1.15, (0, .36, 0), b=.08, seg=3, tint=('#ff8a6a', '#ffc04a')[k], jit=0); [A.box('uni', .16, .7, .06, (-.88 + i * .35, .36, .59), b=.03, seg=1, tint='#fff4e2', jit=0) for i in range(6)]
            with A.at((0, .8, .05), 0, 1, .2):
                A.box('uni', 2.2, .2, 1.35, (0, 0, 0), b=.07, seg=2, tint='#c98a55', jit=0); A.box('uni', 2.05, .16, 1.2, (0, .1, 0), b=.07, seg=2, tint=GLACE, jit=0); [A.ball('uni', .1, (A.r.uniform(-.95, .95), .17, A.r.uniform(-.52, .52)), (1, .7, 1), 7, tint='#ffffff', jit=.02) for _ in range(26)]
                [poisson(A, (-.8 + i * .4, .27, -.28 + (i % 2) * .05), PI / 2 + .1, .95, ('#5fb4f0', '#ff8f7d', '#7fd6b8', '#5fb4f0', '#ffc04a')[(i + k) % 5]) for i in range(5)]
                if k: [crabe(A, (-.7 + i * .47, .2, .32), .3 * i, .55) for i in range(4)]
                else: [poisson(A, (-.72 + i * .48, .25, .3), .15, .8, '#ffc04a') for i in range(4)]
    with A.at((2.9, .38, -1.1)): caisse_poissons(A, (0, 0, 0), .1, .95, 1); caisse_poissons(A, (.04, .42, .02), -.08, .95, 3)
    tonneau(A, (-3.0, .38, -1.2), .95); tonneau(A, (-2.2, .38, -1.4), .85); [lanterne(A, (x, 2.55, 1.95), 1.0, 34) for x in (-1.25, 1.25)]; tube(A, (0, 2.9, .9), (0, 2.35, .9), .03, NOIR, 6)
def paroi(A, mat, w, h, p, ry, tint, *a): # mur plat avec pignon
    import decor
    return decor.paroi(A, mat, w, h, p, ry, tint, a[0] if a else .45, a[1] if len(a) > 1 else 0, .86)
def crabe(A, p, ry=0, s=1, c='#ff6a4a'):
    with A.at(p, ry, s):
        A.ball('uni', .32, (0, .22, 0), (1.25, .7, 1), 16, tint=c, jit=0)
        for k in (-1, 1): A.tube('uni', [(k * .3, .2, .1), (k * .52, .28, .25), (k * .5, .32, .42)], .055, 7, 3, c, jit=0); A.ball('uni', .14, (k * .46, .36, .5), (1, .8, 1.2), 10, tint='#ff8a66', jit=0); A.ball('uni', .07, (k * .12, .48, .2), n=9, tint='#ffffff', jit=0); A.ball('uni', .035, (k * .12, .49, .26), n=7, tint='#241c3c', jit=0); [A.tube('uni', [(k * .3, .18, -.05 - i * .12), (k * .55, .22, -.08 - i * .16), (k * .68, .0, -.1 - i * .2)], .035, 6, 2, c, jit=0) for i in range(3)]

# ---------- L'entrepôt ----------
def entrepot(A):
    w, d = 4.9, 4.4; F = d / 2; A.box('mur', w + .4, 2.9, d + .4, (0, 1.15, 0), b=.16, seg=3, jit=0); A.box('uni', w + .8, .34, d + .8, (0, .1, 0), b=.12, seg=3, tint=PIERRE, jit=0); A.box('uni', w + .6, .26, d + .6, (0, 2.68, 0), b=.12, seg=3, tint=CREME, jit=0)
    bloc(A, w, 1.9, d, (0, 2.75, 0), BRIQUE, 2.15); briques(A, ((-2.1, 3.1), (1.35, 4.35), (-1.9, 4.2), (1.2, 3.0), (-.9, 5.4)), F + .02)
    for x in (-w / 2, w / 2): poutre(A, (x, 2.8, F + .03), (x, 4.7, F + .03), .26)
    poutre(A, (-w / 2, 4.65, F + .05), (w / 2, 4.65, F + .05), .24); [poutre(A, a, b, .17, '#a0663f') for a, b in (((-2.3, 2.9, F + .04), (-1.15, 4.55, F + .04)), ((2.3, 2.9, F + .04), (1.15, 4.55, F + .04)))]
    pignon(A, w, d, 2.35, 4.6, 0, .55, .5, ROUGE, galbe=.12, r=.17)
    with A.at((0, .28, F + .2)): # grand portail en plein cintre, un battant ouvert
        A.box('uni', 1.9, 1.7, .1, (0, .85, .0), b=.02, seg=1, tint='#5a3a4a', jit=0); A.lathe('uni', [(.0005, -.05), (.95, -.05), (.95, .05), (.0005, .05)], 24, (0, 1.2, -.0), '#5a3a4a', r=(PI / 2, 0, 0), jit=0)
        for i in range(9): t = PI * (i + .5) / 9; A.box('uni', .4, .42, .34, (math.cos(t) * 1.13, 1.2 + math.sin(t) * 1.13, .08), (0, 0, t - PI / 2), b=.09, seg=2, tint=(PIERRE, '#d9cdf0')[i % 2], jit=.02)
        [A.box('uni', .4 + .1 * (j % 2), .4, .34, (s * 1.14, .2 + j * .41, .08), b=.09, seg=2, tint=(PIERRE, '#d9cdf0')[j % 2], jit=.02) for s in (-1, 1) for j in range(3)]
        for s, a in ((-1, -2.0), (1, 1.75)):
            with A.at((s * .95, 0, .16), a): [A.box('uni', .3, 1.75 + .12 * i, .1, (-s * (.16 + i * .31), .88 + .06 * i, 0), b=.04, seg=1, tint=('#3f9fd8', '#4fb0e6')[i % 2], jit=.02) for i in range(3)]; [A.box('uni', .92, .13, .06, (-s * .47, y, .07), b=.03, seg=1, tint=NOIR, jit=0) for y in (.4, 1.4)]
        caisse(A, (-.35, 0, .15), .62, .1); caisse(A, (.4, 0, .1), .7, -.1); caisse(A, (-.1, .65, .1), .5, .3)
    with A.at((0, 3.0, F + .06)): # porte haute et son palan
        A.box('uni', 1.15, 1.45, .1, (0, .75, 0), b=.02, seg=1, tint='#5a3a4a', jit=0); [poutre(A, a, b, .17, CREME) for a, b in (((-.66, 0, .05), (-.66, 1.55, .05)), ((.66, 0, .05), (.66, 1.55, .05)), ((-.75, 1.55, .05), (.75, 1.55, .05)), ((-.85, -.02, .15), (.85, -.02, .15)))]; [A.box('uni', .5, 1.4, .08, (s * 1.05, .76, .12), (0, -s * .3, 0), b=.04, seg=2, tint='#3f9fd8', jit=0) for s in (-1, 1)]; sac(A, (.25, .05, .05), .65)
        poutre(A, (0, 2.45, -.4), (0, 2.45, 1.75), .24); A.lathe('uni', [(.0005, -.08), (.2, -.08), (.14, 0), (.2, .08), (.0005, .08)], 16, (0, 2.2, 1.5), OR, r=(0, 0, PI / 2), jit=0)
    fenetre(A, (0, 5.55, F), 0, .55, .3, power=5, appui=False)
    for s in (-1, 1): fenetre(A, (s * (w / 2 + .2), 1.1, -.3), s * PI / 2, .85, .7, power=8); fenetre(A, (s * w / 2, 3.35, -.2), s * PI / 2, .8, .6, False, power=7)
    lanterne(A, (1.75, 2.0, F + .55), 1.05, 32); lanterne(A, (-1.75, 2.0, F + .55), 1.05, 32); ancre(A, (2.05, .1, F + .62), .2, .95, -.28)

# ---------- La cabane du pêcheur ----------
def cabane(A):
    w, d, h = 2.9, 2.6, 1.75; F = d / 2; [A.tube('uni', [(x, -.4, z), (x, .5, z)], .17, 10, 1, BOISF, jit=0) for x in (-1.4, 0, 1.4) for z in (-1.2, 0, 1.2, 2.3)]; [A.box('uni', 3.5, .12, .36, (0, .5, -1.4 + i * .385), b=.04, seg=1, tint=('#d9a066', '#e3b077', '#c98a55')[i % 3], jit=.04) for i in range(11)]
    for ry, L, off, pg in ((0, w, F, 1.45), (PI, w, F, 1.45), (PI / 2, d, w / 2, 0), (-PI / 2, d, w / 2, 0)):
        with A.at((0, .55, 0), ry):
            n = round(L / .32)
            for i in range(n): x = -L / 2 + (i + .5) * L / n; t = h + (pg * (1 - abs(x) / (L / 2)) if pg else 0); A.box('uni', L / n - .02, t, .12, (x, t / 2, off), b=.035, seg=1, tint=('#fff8ea', '#8fc8f4')[i % 2], jit=.02)
    [poutre(A, (x, .5, z), (x, .55 + h, z), .2, CREME) for x in (-w / 2, w / 2) for z in (-F, F)]; pignon(A, w, d, 1.5, .55 + h, 0, .45, .5, BLEU, galbe=.07, r=.13); porte(A, (-.5, .56, F + .06), .78, 1.0, '#ff7d62'); fenetre(A, (.72, 1.2, F + .06), 0, .6, .45, power=12)
    [A.box('uni', 1.0, .16, .34, (-.5, .1 + i * .17, 2.95 - i * .3), b=.05, seg=1, tint='#c98a55', jit=0) for i in (0, 1)]; [poutre(A, (x, .5, 2.5), (x, 1.45, 2.5), .13, CREME) for x in (-1.6, .2, 1.6)]; [tube(A, (.2, y, 2.5), (1.6, y, 2.5), .06, CREME) for y in (1.0, 1.4)]
    bouee_mur(A, (w / 2 + .1, 1.6, .1), PI / 2); [A.ball('uni', .15, (w / 2 + .15, 1.55 - .2 * (i % 2), -.55 - i * .25), (1, 1.4, 1), 10, tint=c, jit=0) for i, c in enumerate(('#ffd23f', '#ff7d5a', '#4fb861'))]; A.cyl('uni', .16, .16, 1.5, (.8, 3.45, -.5), 12, tint=NOIR, jit=0); A.lathe('uni', [(.3, 0), (.18, .16), (.0005, .22)], 12, (.8, 4.25, -.5), NOIR, jit=0)
    with A.at((-w / 2 - .25, 0, .4), 0, 1, 0, -.12): [(tube(A, (0, .1, z), (0, 2.2, z), .045, '#d9a066'), A.ball('uni', .16, (0, 2.35, z), (.3, 2, .9), 10, tint='#ff8a5c', jit=0)) for z in (0, .35)]
    lanterne(A, (.18, 1.95, F + .32), .9, 24); tonneau(A, (1.15, .56, 1.75), .7); ancre(A, (.1, 2.75, F + .16), 0, .42, c=OR)

# ---------- Chantier naval ----------
def chantier(A):
    """un bateau en construction sur sa cale : quille, membrures, bordage à moitié posé"""
    with A.at((0, .75, 0)):
        coque(A, 6.0, 2.5, 1.45, '#e3b077', '#e3b077', '#c98a55', pont='#d9a066', lv=(.2, .8), rebord=False); poutre(A, (-3.0, -.08, 0), (2.4, -.08, 0), .24); A.tube('uni', [(2.2, -.05, 0), (2.95, .6, 0), (3.15, 2.2, 0)], .14, 9, 4, BOISF, jit=0)
        for u in np.arange(.04, .95, .1): A.tube('uni', [np.array(forme(6.0, 2.5, 1.45, u, v)) * (1, 1, .97) + (0, .02, 0) for v in np.linspace(0, 1, 13)], .075, 7, 1, '#ffd9a0', jit=.03)
        [A.tube('uni', [np.array(forme(6.0, 2.5, 1.45, u, e)) for u in np.linspace(0, .97, 9)], .07, 7, 2, '#c98a55', jit=0) for e in (0, 1)]
    for x in (-2.1, 0, 1.7): A.box('uni', .4, .75, 1.1, (x, .3, 0), b=.08, seg=2, tint=BOISF, jit=.03); [poutre(A, (x, 0, s * 1.9), (x, 1.25, s * 1.0), .17, '#a0663f') for s in (-1, 1)]
    for z in (-.75, .75): poutre(A, (-3.4, .06, z), (3.4, .06, z), .2, '#a0663f')
    for x in (-2.4, 1.2): [poutre(A, (x, 0, z), (x, 1.75, z), .14) for z in (2.15, 2.95)]; poutre(A, (x, 1.7, 2.0), (x, 1.7, 3.05), .13)
    [A.box('uni', 4.2, .1, .3, (-.6, 1.8, 2.25 + i * .33), b=.03, seg=1, tint=('#ffd9a0', '#f3c98a')[i % 2], jit=.03) for i in range(3)]; [tube(A, (1.75 + .45 * 0, .0, z), (1.35, 1.95, z), .05) for z in (2.35, 2.8)]; [tube(A, (1.68 - i * .08, .35 + i * .35, 2.35), (1.68 - i * .08, .35 + i * .35, 2.8), .04, '#c98a55') for i in range(5)]
    A.lathe('uni', [(.0005, 0), (.2, 0), (.24, .3), (.0005, .28)], 14, (-1.9, 1.85, 2.5), NOIR, jit=0); tonneau(A, (-3.6, 0, 2.2), .85); pots = ('#ff6f5e', '#4fb4ff'); [A.cyl('uni', .2, .2, .3, (-1.2 + i * .5, 2.0, 2.6), 12, tint=c, jit=0) for i, c in enumerate(pots)]
def sechoir(A):
    for x in (-1.7, 1.7): [poutre(A, (x, 0, s * .6), (x, 2.0, 0), .13) for s in (-1, 1)]
    for y, z in ((1.95, 0), (1.2, .27)): tube(A, (-2.0, y, z), (2.0, y, z), .06, '#a86a45'); [poisson(A, (-1.5 + i * .5, y - .42, z), .2 * (-1) ** i, .8, ('#5fb4f0', '#ff8f7d', '#7fd6b8', '#ffc04a')[(i + int(y * 3)) % 4], rz=PI / 2) for i in range(7)]
def canot_retourne(A):
    with A.at((0, .98, 0), 0, 1, PI): coque(A, 3.6, 1.6, .8, '#4fb861', '#fff8ea', '#ffc234')
    [A.cyl('uni', .16, .16, 1.9, (x, .14, 0), 10, (PI / 2, 0, 0), tint=BOISF, jit=0) for x in (-1.0, .8)]

# ---------- Grue du quai ----------
def socle_grue(A): A.lathe('mur', [(1.25, -.1), (1.2, .5), (1.05, .8)], 24, tint='#ffffff', jit=0); anneau(A, 1.05, .14, (0, .82, 0), PIERRE, n=26); A.lathe('uni', [(1.05, .84), (.0005, .84)], 24, tint='#d9cdf0', jit=0)
def grue_quai(A):
    """tourne autour de son mât ; flèche vers +z"""
    A.cyl('uni', .8, .7, .22, (0, .1, 0), 20, tint=OR, jit=0); poutre(A, (0, .1, 0), (0, 3.3, 0), .42, '#e8604a'); poutre(A, (0, .9, .1), (0, 4.15, 4.3), .26, '#e8604a'); poutre(A, (0, 3.2, 0), (0, 4.12, 4.2), .13, CREME); poutre(A, (0, 3.2, 0), (0, 1.0, -1.35), .16, CREME); poutre(A, (0, .55, .2), (0, .55, -1.5), .26, '#e8604a'); A.box('uni', 1.15, .85, .75, (0, .85, -1.4), b=.16, seg=3, tint=NOIR, jit=0); [poutre(A, (-.3 * (1 - k / 5), 1.0 + k * .59, .1 + k * .78), (.3 * (1 - k / 5), 1.0 + k * .59, .1 + k * .78), .09, CREME) for k in range(1, 5)]
    A.lathe('uni', [(.0005, -.1), (.26, -.1), (.18, 0), (.26, .1), (.0005, .1)], 18, (0, 4.1, 4.25), OR, r=(0, 0, PI / 2), jit=0); epi(A, (0, 3.3, 0), .5); anneau(A, .42, .05, (.62, 1.15, .1), OR, (0, 0, PI / 2), 18); [tube(A, (.62, 1.15 - math.cos(a) * .4, .1 - math.sin(a) * .4), (.62, 1.15 + math.cos(a) * .4, .1 + math.sin(a) * .4), .035, OR, 6) for a in (0, 1.05, 2.1)]; tube(A, (0, 1.15, .1), (.62, 1.15, .1), .06, NOIR)
def colis_grue(A): caisse_poissons(A, (0, -1.0, 0), 0, 1.0, 0); caisse_poissons(A, (0, -.6, 0), 0, 1.0, 2); [tube(A, (sx * .5, -.95, sz * .34), (0, 0, 0), .025, CREME, 5) for sx in (-1, 1) for sz in (-1, 1)]

# ---------- Vie ----------
def suroit(c): # bonhomme en ciré, chapeau de pluie, barbe
    def f(A):
        bonhomme(c, c, 'beret')(A); A.lathe('uni', [(.62, 1.7), (.6, 1.75), (.38, 1.83), (.33, 2.0), (.2, 2.13), (.0005, 2.16)], 22, (0, 0, -.05), c, sub=2, jit=0); A.ball('uni', .27, (0, 1.34, .17), (1.05, .8, .75), 14, tint='#fffaf0', jit=0)
        for i in range(3): A.ball('uni', .045, (0, .6 + i * .2, .43 - .02 * i), n=8, tint=OR, jit=0)
    return f
def mariniere(A): # le passeur : rayures et bonnet rouge
    bonhomme('#ffffff', '#ffffff', 'beret')(A); [A.lathe('uni', [(r + .012 + math.cos(a) * .02, y + math.sin(a) * .045) for a in np.linspace(-PI, PI, 7)], 20, tint='#3a6fd8', jit=0) for y, r in ((.55, .385), (.72, .42), (.89, .395), (1.05, .355))]; A.lathe('uni', [(.36, 1.68), (.4, 1.75), (.37, 1.86), (.28, 2.02), (.12, 2.12), (.0005, 2.14)], 20, (0, 0, -.04), '#f0483a', sub=2, jit=0); A.ball('uni', .1, (0, 2.18, -.04), n=10, tint='#ffffff', jit=0)
def canne(A): A.tube('uni', [(0, 0, 0), (0, .9, .85), (0, 1.75, 1.85)], [.045, .035, .015], 7, 4, '#c98a55', jit=0); A.cyl('uni', .1, .1, .1, (.08, .25, .2), 10, (0, 0, PI / 2), tint=OR, jit=0)
def flotteur(A): A.ball('uni', .13, (0, .04, 0), n=12, tint='#ff5a4a', jit=0); A.ball('uni', .125, (0, -.03, 0), n=12, tint='#ffffff', jit=0); tube(A, (0, .1, 0), (0, .32, 0), .025, '#ff5a4a', 6)
def mouette(A):
    A.ball('uni', .2, (0, 0, 0), (.95, .85, 1.6), 14, tint='#ffffff', jit=0); A.ball('uni', .135, (0, .15, .28), n=12, tint='#ffffff', jit=0); A.cyl('uni', .05, .012, .17, (0, .13, .45), 8, (PI / 2, 0, 0), b=.008, tint='#ffa92e', jit=0); A.ball('uni', .12, (0, .03, -.32), (1, .35, 1.3), 9, tint='#dfe8ff', jit=0); [A.ball('uni', .026, (s * .1, .19, .35), n=7, tint='#241c3c', jit=0) for s in (-1, 1)]
def aile_mouette(A): A.ball('uni', .2, (.3, 0, 0), (1.7, .22, .95), 12, tint='#cfdcff', jit=0); A.ball('uni', .13, (.66, 0, -.05), (1.7, .22, .7), 10, tint='#8f9ad0', jit=0)
def mouette_posee(A): mouette_c(A)
def mouette_c(A):
    with A.at((0, .3, 0)): mouette(A); [A.ball('uni', .17, (s * .17, .02, -.06), (.3, .75, 1.7), 10, tint='#cfdcff', jit=0) for s in (-1, 1)]
    [tube(A, (s * .07, .18, 0), (s * .07, 0, .02), .02, '#ffa92e', 5) for s in (-1, 1)]
def bouee_mer(A):
    A.lathe('uni', [(.0005, -.5), (.5, -.45), (.75, -.1), (.75, .15), (.55, .3), (.0005, .32)], 22, tint='#ff5f57', sub=2, jit=0); anneau(A, .74, .06, (0, .04, 0), '#ffffff', n=22); [tube(A, (math.cos(a) * .42, .28, math.sin(a) * .42), (math.cos(a) * .14, 1.5, math.sin(a) * .14), .05, '#fff8ea') for a in np.arange(4) / 4 * TAU]; anneau(A, .28, .04, (0, .9, 0), '#fff8ea', n=16); A.lathe('uni', [(.0005, .75), (.22, .77), (.17, .95), (.0005, 1.05)], 14, tint=OR, jit=0); A.cyl('uni', .2, .2, .08, (0, 1.52, 0), 12, tint=NOIR, jit=0); A.lathe('lumiere', [(.0005, 1.56), (.14, 1.56), (.15, 1.8), (.0005, 1.88)], 12, tint='#ff8a5c', jit=0)
def chat_gris(A):
    c, k = '#8f86c4', '#efe6fb'; A.ball('uni', .25, (0, .28, -.05), (.95, 1.1, 1.05), 16, tint=c, jit=0); A.ball('uni', .18, (0, .26, .1), (.8, 1, .8), 12, tint=k, jit=0); A.ball('uni', .21, (0, .68, .08), (1.1, .95, 1), 16, tint=c, jit=0); A.ball('uni', .09, (0, .62, .26), (1.2, .75, .7), 10, tint=k, jit=0); A.ball('uni', .03, (0, .66, .33), n=7, tint='#ff8fa8', jit=0)
    for s in (-1, 1): A.cyl('uni', .08, .01, .16, (s * .12, .88, .06), 8, (0, 0, -s * .2), b=.01, tint=c, jit=0); A.ball('uni', .035, (s * .09, .72, .26), (1, 1.4, .6), 8, tint='#241c3c', jit=0); A.ball('uni', .075, (s * .1, .06, .2), (1, .7, 1.4), 9, tint=k, jit=0)
def queue_chat(A): A.tube('uni', [(0, 0, 0), (0, .02, -.22), (0, .25, -.38), (0, .45, -.3)], [.06, .06, .055, .05], 8, 4, '#8f86c4', jit=0)
def potence(A): # porte la pancarte de la barque
    A.box('uni', .6, .4, .6, (0, .1, 0), b=.12, seg=3, tint=PIERRE, jit=0); poutre(A, (0, .1, 0), (0, 5.9, 0), .26, '#2f8fae'); poutre(A, (.35, 5.55, 0), (-3.4, 5.55, 0), .2, '#2f8fae'); poutre(A, (0, 4.6, 0), (-1.0, 5.5, 0), .15, '#2f8fae'); epi(A, (0, 5.85, 0), .5); [tube(A, (x, 5.5, 0), (x, 5.1, .0), .035, OR, 6) for x in (-2.7, -.9)]; bouee_mur(A, (0, 2.0, .2), 0, R=.34); [A.prism('uni', [(-.75, -.2), (.55, -.2), (.85, 0), (.55, .2), (-.75, .2)], .1, (.12, y, .2), (0, a, z), tint=c, jit=0) for y, a, z, c in ((3.25, PI, .04, '#ffc234'), (2.75, 0, -.05, '#ff8a5c'))]

def construire(W):
    quai_pierre(W); W.pose(PONTON[0], PONTON[1], 0, 1, lambda A: ponton(A, PONTON[2] - PONTON[1]), 0, y=.12); W.pose(ACCOSTE[0] + 3.4, ACCOSTE[1], -PI / 2, 1, lambda A: ponton(A, 6.6, 1.9), 1.2, y=.12)
    piste(W, [(-46.3, ACCOSTE[1] + .1), (-44.9, ACCOSTE[1] + 1.0), (-43.4, ACCOSTE[1] + 2.9)], .9, ferme=False)
    # terre-plein pavé entre la halle et le chemin, sentiers
    for x, z, rx, rz in ((9.6, 31.2, 5.6, 1.6), (17.2, 29.4, 2.6, 1.7), (.4, 32.0, 1.7, 1.2), (29.9, 23.8, 4.0, 3.4), (-9.8, 33.0, 3.4, 1.8)): terre(W, x, z, rx, rz)
    W.pose(*HALLE, 0, 1, halle, 4.6, y=.14); W.pose(*ENTREPOT, 0, 1, entrepot, 3.4, y=.12); W.pose(*CABANE, .12, 1, cabane, 2.4, y=.1); W.pose(*CHANTIER, -.35, 1, chantier, 4.0, y=.15); W.pose(GRUE[0], GRUE[1], 0, 1, socle_grue, 0, y=YQ)
    W.pose(4.6, 32.4, 0, 1, potence, .6); W.ancres['enseigne-N'] = [(2.8, 4.4, 32.5)]; W.ancres['fumee'] = W.ancres.get('fumee', []) + [(CABANE[0] + .8, 4.5, CABANE[1] - .6)]
    Q = lambda x, z, ry, s, fn: W.pose(x, z, ry, s, fn, 0, y=YQ); O = (0, 0, 0)
    for x, z, ry, s, k in ((15.2, 40.0, .1, 1, 0), (15.2, 40.0, .1, 1, 1), (14.9, 38.7, -.3, 1, 2), (10.7, 42.6, .2, 1, 3), (20.0 - .9, 38.6, .5, 1, 1)): Q(x, z, ry, s, lambda A: caisse_poissons(A, (0, .43 * (k == 1 and x > 15 and z < 41), 0), 0, 1, k))
    for x, z, ry, y in ((8.0, 41.9, .3, 0), (9.0, 42.4, -.2, 0), (8.45, 42.1, .1, .6), (-.2, 40.4, 1.2, 0), (-.3, 41.4, 1.5, 0)): Q(x, z, ry, 1, lambda A: casier(A, (0, y, 0)))
    for x, z, s in ((6.4, 42.4, 1), (13.9, 42.5, .9), (.6, 42.6, .95), (16.4, 38.7, .9)): Q(x, z, 0, 1, lambda A: glene(A, O, s))
    for x, z, s in ((19.3, 40.0, 1), (19.4, 41.0, .9), (.0, 39.0, 1)): Q(x, z, 0, 1, lambda A: tonneau(A, O, s))
    for x, z, s, a in ((19.2, 42.4, .85, .2), (12.7, 41.9, .75, .5), (6.6, 41.2, .7, .1)): Q(x, z, a, 1, lambda A: caisse(A, O, s))
    [Q(x, z, a, 1, lambda A: lampadaire_marin(A, O)) for x, z, a in ((-.6, 42.6, 0), (6.9, 42.7, 0), (11.9, 42.9, 0), (19.6, 43.0, PI))]
    Q(3.4, 40.2, .2, 1, lambda A: banc(A)); Q(10.4, 40.4, -.15, 1, lambda A: banc(A))
    Q(9.8, 41.2, .35, 1, chariot_poisson); Q(5.0, 41.9, .4, 1, tas_filet); Q(17.6, 38.6, .2, .95, tas_filet)
    # côté terre : étals, caisses, filets
    for x, z, a, s in ((14.5, 28.6, .2, .8), (15.0, 29.4, .7, .65), (20.0, 28.6, -.3, .85), (14.6, 28.6, .5, .6)): W.pose(x, z, a, 1, lambda A: caisse(A, (0, .8 if s == .6 else 0, 0), s), .7)
    W.pose(20.3, 27.6, 0, 1, lambda A: tonneau(A, O, 1), .6); W.pose(4.2, 29.8, 0, 1, lambda A: tonneau(A, O, 1), .6); W.pose(5.0, 30.2, 0, 1, lambda A: casier(A, O, .4), .7)
    a, b = (-4.6, 0, 28.7), (-2.0, 0, 30.6); A = W.A(-3, 29); [poutre(A, (x, haut(x, z) - .2, z), (x, 2.35, z), .15) for x, _, z in (a, b)]; filet(A, (a[0], 2.2, a[2]), (b[0], 2.2, b[2]), 1.25); W.pris.append((-3.3, 29.6, 1.5))
    W.pose(-9.0, 33.3, .35, 1, canot_retourne, 2.0); W.pose(-12.6, 30.4, .2, 1, sechoir, 2.0); W.pose(-6.9, 35.0, .8, 1, lambda A: casier(A, O), .6); W.pose(-11.6, 32.8, 0, 1, lambda A: glene(A, O), .6)
    W.pose(33.6, 21.0, 1.2, 1, pile_planches, 1.3); W.pose(27.4, 27.4, .5, 1, lambda A: ancre(A, (0, .45, 0), 0, 1.1, -1.1), .8); W.pose(27.9, 20.3, .4, 1, lambda A: tonneau(A, O, .95), .6)
    [W.lampe(x, z, t) for x, z, t in ((5.0, 33.7, 1.7), (12.6, 32.4, 1.4), (20.9, 29.6, .4), (-6.4, 29.8, 2.6), (27.3, 18.5, 3.0))]
    for x, z, s in ((-.9, 44.6, .8), (20.9, 43.6, .9), (21.6, 42.4, .6), (3.9, 45.0, .5), (-1.9, 43.7, .55)): W.copie('rocher', x, z, s, d=.1, y=max(-1.35, haut(x, z)))
    # pièces mobiles
    for n, f in (('chalutier_rouge', chalutier('#f0604a', '#3a6fb8', '#4a78ea')), ('chalutier_vert', chalutier('#25b9b0', '#ff8a5c', '#ffb347', 1)), ('canot', canot()), ('rame', rame), ('grue_quai', grue_quai), ('colis_grue', colis_grue), ('poissonnier', bonhomme('#4fa8ff', '#ffffff', 'beret')), ('loup_de_mer', suroit('#ffd23f')), ('passeur', mariniere), ('charpentier', bonhomme('#b06fe0', '#ffc04a', 'paille')), ('docker', bonhomme('#ff8a5c', '#3a6fb8', 'beret')), ('bras_bleu', bras('#4fa8ff')), ('bras_jaune', bras('#ffd23f')), ('bras_violet', bras('#b06fe0')), ('bras_orange', bras('#ff8a5c')), ('marteau', lambda A: (tube(A, (0, 0, -.1), (0, 0, .55), .04, '#c98a55'), A.box('uni', .14, .34, .14, (0, 0, .55), b=.04, tint=NOIR, jit=0))), ('canne', canne), ('flotteur', flotteur), ('poisson_bleu', lambda A: poisson(A, O, 0, 1.6)), ('poisson_or', lambda A: poisson(A, O, 0, 2.6, OR, '#ffe9a8')), ('mouette', mouette), ('aile_mouette', aile_mouette), ('mouette_posee', mouette_posee), ('bouee_mer', bouee_mer), ('chat_gris', chat_gris), ('queue_chat', queue_chat), ('crabe', lambda A: crabe(A, O, 0, .8)), ('caisse_docker', lambda A: caisse_poissons(A, O, 0, .75, 1))): W.mobile(n, f)
    W.mobiles['chalutier_rouge'].append((10.4, EAU - .55, 46.1, 0, 1)); W.mobiles['chalutier_vert'].append((19.7, EAU - .55, 46.4, PI, 1)); W.mobiles['canot'].append((BARQUE[0], EAU - .3, BARQUE[1], -PI / 2, 1)); W.mobiles['grue_quai'].append((GRUE[0], YQ + .8, GRUE[1], .4, 1))
    W.mobiles['bouee_mer'] += [(-4.6, EAU, 49.5, 0, 1), (24.6, EAU, 48.0, 1, 1), (-52.5, EAU, -14.5, 2, 1)]; W.mobiles['chat_gris'].append((12.7, YQ + .75, 41.9, -.6, 1))
    W.mobiles['mouette_posee'] += [(x, y, z, a, 1) for x, y, z, a in ((HALLE[0] - 2.6, 5.35, HALLE[1], .5), (HALLE[0] + 2.9, 5.35, HALLE[1], -.8), (PONTON[0] - 1.12, 1.08, 49.9, 2.4), (13.05, .88, Z1 + .62, .4), (ACCOSTE[0] - 3.0, 1.08, ACCOSTE[1] + 1.07, 1.0))]
    W.ancres['quai-gens'] = [(HALLE[0], .14 + .38, HALLE[1] + .55, 0), (5.4, YQ + .17, 43.35, .0), (28.75, 2.0, 25.8, PI - .35), (15.2, YQ, 40.2, 0)]; W.ancres['quai-docker'] = [(13.6, YQ, 39.4), (7.4, YQ, 39.2)]
    W.ancres['ponton'] = [(PONTON[0], .19, BARQUE[1])]; W.ancres['accoste'] = [(ACCOSTE[0] - 1.0, EAU - .3, ACCOSTE[1] - 2.0), (ACCOSTE[0] - 1.0, .19, ACCOSTE[1])]
    W.ancres['quai-bord'] = [(14.6, YQ + .17, 43.3)]; W.ancres['quai-treuil'] = [(ENTREPOT[0], .12 + 5.1, ENTREPOT[1] + 2.2 + .06 + 1.5)]
def banc(A): [A.box('uni', .2, .42, .5, (x, .2, 0), b=.07, tint=PIERRE, jit=0) for x in (-.75, .75)]; [A.box('uni', 2.0, .1, .22, (0, .46, z), b=.04, seg=2, tint='#e3b077', jit=.03) for z in (-.13, .13)]
def tas_filet(A): # filet en tas, avec ses flotteurs
    A.ball('uni', .7, (0, .1, 0), (1.25, .6, .9), 18, tint='#3fb8b0', jit=.02); A.ball('uni', .45, (.45, .15, .25), (1.2, .7, 1), 14, tint='#55cbc2', jit=.02)
    [A.tube('uni', [(math.cos(a + k) * r * 1.2, y, math.sin(a + k) * r * .85) for k in np.linspace(0, 2.4, 7)], .03, 5, 2, '#2f958f', jit=0) for a, r, y in ((0, .72, .2), (2.1, .74, .22), (4.2, .7, .24), (1, .5, .45), (3.4, .48, .46))]
    for i in range(8): a = i * 2.4; A.ball('uni', .11, (math.cos(a) * .62, .4 - .1 * (i % 2), math.sin(a) * .45), n=9, tint=('#ff7d5a', '#ffd23f')[i % 2], jit=0)
def chariot_poisson(A): # charrette à bras chargée de cagettes
    [A.box('uni', 1.9, .1, .27, (0, .72, -.5 + i * .25), b=.03, seg=1, tint=('#d9a066', '#e3b077')[i % 2], jit=.03) for i in range(5)]; [poutre(A, (-1.0, .82, z), (2.2, .95, z), .1, '#4f9fc8') for z in (-.66, .66)]; tube(A, (2.15, .95, -.75), (2.15, .95, .75), .05, OR); [roue(A, .52, (-.25, .62, z)) for z in (-.82, .82)]; tube(A, (-.25, .62, -.8), (-.25, .62, .8), .07, NOIR); [poutre(A, (1.5, .85, z), (1.5, 0, z), .1, BOISF) for z in (-.6, .6)]
    caisse_poissons(A, (-.35, .78, -.05), .05, 1, 2); caisse_poissons(A, (.55, .78, .05), PI / 2, .9, 0); caisse_poissons(A, (-.33, 1.2, -.03), -.1, .95, 3)
