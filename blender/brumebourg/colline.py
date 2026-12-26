"""La Colline aux étoiles : l'observatoire et sa coupole, la terrasse et son mur de soutènement, le cadran solaire, le planétaire, la fusée de l'apprenti, la météorite, les moutons.
Tout sert le ciel : on l'observe d'en haut, on le mesure au jardin, on tente d'y monter en fusée, et il en tombe des morceaux."""
from socle import *
import socle
from moulin import tube, poutre, bonhomme, muret, barriere, sac
from quai import anneau
from etang import etoile
O = (0, 0, 0); OBS = (44.9, -27.2); YT = 6.55; CADRAN = (43.0, -14.7); PLANETES = (52.2, -21.6); FUSEE = (36.6, -26.2); METEO = (54.6, -26.4); PIQUE = (54.3, -16.6); PRE = (38.9, -13.6); OCULAIRE = (42.7, -23.55); RT = 4.75
NUIT, CIEL, LAITON, CUIVRE, IVOIRE = '#4a4fb8', '#8fb4ff', '#ffc234', '#ff9a5c', '#fff4e0'
VUES = dict(colline=((45, 19, -3), (45, 7, -24), 42), obs=((40, 11, -9), (45, 9.6, -26), 42), terrasse=((47.5, 9.6, -13), (44.6, 7.6, -25), 42), cadran=((44, 9.5, -5.5), (42, 4.4, -14.5), 42), planetes=((53.5, 9.5, -12), (53, 5.8, -22.5), 42), fusee=((36, 10, -15.5), (37, 6.6, -26), 42))
PLACE = [(*OBS, 6.6), (*CADRAN, 3.0), (*PLANETES, 2.9), (*FUSEE, 2.9), (*METEO, 2.7), (*PIQUE, 2.2), (*PRE, 2.9), (40.6, -23.6, 2), (58.6, -17.4, 3.4)]
def relief():
    socle.ADOUCI += [(*OBS, 4.4, YT), (40.6, -28.0, 2.4, YT), (*CADRAN, 2.6, 3.9), (*PLANETES, 2.2, None), (*FUSEE, 1.9, None), (*PIQUE, 1.4, None)]
def apres(W):
    for n, L in W.inst.items(): L[:] = [c for c in L if n == 'ble' or not any(math.hypot(c[0] - a, c[2] - b) < r for a, b, r in PLACE)]
    for x, z, s, n in ((38.4, -32.0, 1.15, 'sapinA'), (41.8, -34.2, 1.3, 'sapinB'), (46.4, -34.6, 1.2, 'sapinA'), (50.4, -32.4, 1.25, 'sapinB'), (54.6, -31.6, 1.05, 'sapinA'), (34.8, -30.0, 1.0, 'sapinB'), (57.4, -22.6, .95, 'sapinA')):
        if all(math.hypot(c[0] - x, c[2] - z) > 2.4 for k in ('sapinA', 'sapinB', 'arbre', 'arbreV', 'arbreR') for c in W.inst.get(k, ())): W.copie(n, x, z, s, x, d=.15)
    for x, z, k, n in ((40.4, -16.4, 1.1, 'bouquetB'), (45.9, -13.3, 1.2, 'bouquetA'), (45.6, -16.9, 1, 'bouquetB'), (40.6, -11.9, 1, 'touffe'), (51.9, -18.2, 1.1, 'bouquetA'), (49.4, -23.4, 1, 'bouquetB'), (39.4, -23.0, 1.1, 'bouquetA'), (37.0, -22.6, .9, 'touffe'), (55.6, -19.4, 1.1, 'touffe')): W.copie(n, x, z, k, x, d=.02)

# ---------- L'observatoire ----------
def tour_etoiles(A):
    F = lambda a, r, y: (math.sin(a) * r, y, math.cos(a) * r)
    A.lathe('mur', [(3.25, -.5), (3.2, .5), (3.05, 1.15)], 40, tint='#ffffff', jit=0); A.lathe('uni', [(3.0, 1.1), (3.22, 1.14), (3.26, 1.28), (3.18, 1.4), (2.9, 1.42)], 40, tint=PIERRE, sub=1, jit=0); A.lathe('platre', [(2.86, 1.35), (2.8, 2.4), (2.78, 4.3)], 40, tint='#c9d2ff', jit=0)
    for i in range(8): # pilastres et arcatures
        a = (i + .5) / 8 * TAU; [A.box('uni', .42, h, .3, F(a, 2.84, y), (0, a, 0), b=.1, seg=2, tint=IVOIRE, jit=0) for h, y in ((2.6, 2.7),)]; A.box('uni', .62, .24, .44, F(a, 2.88, 1.52), (0, a, 0), b=.08, seg=2, tint=PIERRE, jit=0); A.box('uni', .62, .24, .44, F(a, 2.88, 3.98), (0, a, 0), b=.08, seg=2, tint=LAITON, jit=0)
    for i in range(1, 8): # hautes fenêtres rondes, une étoile au-dessus
        a = i / 8 * TAU; fenetre(A, F(a, 2.83, 1.95), a, .82, 1.0, power=6 if i in (1, 7, 2, 6) else 0); etoile(A, F(a, 2.86, 3.72), .17, a)
    # porche : perron, porte bleu nuit constellée, fronton en croissant
    with A.at((0, 0, 2.75)):
        [A.box('uni', 2.5 - i * .3, .2, .5, (0, .02 + i * .16, .95 - i * .28), b=.08, seg=2, tint=('#f4ecff', '#e2d8f6')[i % 2], jit=0) for i in range(3)]; porte(A, (0, .42, .12), 1.25, 1.35, NUIT); [etoile(A, (x, y, .26), r) for x, y, r in ((-.3, 1.75, .1), (.12, 2.0, .13), (.32, 1.45, .08), (-.12, 1.2, .08))]
        for s in (-1, 1): A.lathe('uni', [(.0005, .3), (.24, .3), (.24, .5), (.15, .6), (.13, 2.5), (.24, 2.64), (.24, 2.8), (.0005, 2.8)], 16, (s * 1.12, 0, .55), IVOIRE, sub=1, jit=0); lanterne(A, (s * 1.12, 2.0, 1.0), 1.05, 20)
        with A.at((0, .5, 0)): A.box('uni', 2.75, .24, .95, (0, 2.42, .4), b=.1, seg=3, tint=LAITON, jit=0); A.lathe('uni', [(.0005, -.12), (1.12, -.12), (1.2, 0), (1.12, .12), (.0005, .12)], 32, (0, 2.5, .45), NUIT, r=(PI / 2, 0, 0), s=(1, 1, .84), jit=0); lune(A, (-.14, 2.98, .62), .3); etoile(A, (.32, 3.02, .62), .17); [A.ball('uni', .045, (x, y, .6), n=7, tint='#ffffff', jit=0) for x, y in ((.62, 2.72), (-.66, 2.75), (.1, 2.72), (.05, 3.35))]
    # chemin de ronde sous la coupole
    A.lathe('uni', [(2.75, 4.1), (3.0, 4.2), (3.5, 4.42), (3.62, 4.5), (3.62, 4.66), (3.5, 4.72), (.0005, 4.72)], 40, tint=IVOIRE, jit=0); [A.box('uni', .24, .42, .62, F(i / 16 * TAU, 3.05, 4.22), (0, i / 16 * TAU, 0), b=.08, seg=2, tint=CUIVRE, jit=0) for i in range(16)]
    for i in range(24): a = i / 24 * TAU; A.lathe('uni', [(.05, 4.7), (.1, 4.86), (.05, 5.02), (.09, 5.16), (.05, 5.24)], 8, F(a, 3.46, 0), '#ffffff', jit=0)
    anneau(A, 3.46, .085, (0, 5.28, 0), LAITON, n=48); [A.ball('uni', .16, F((i + .5) / 8 * TAU, 3.46, 5.42), n=12, tint=LAITON, jit=0) for i in range(8)]
    A.lathe('uni', [(2.72, 4.7), (2.72, 5.32), (2.6, 5.4), (.0005, 5.4)], 40, tint='#c9d2ff', jit=0); anneau(A, 2.74, .1, (0, 5.36, 0), CUIVRE, n=44)
def lune(A, p, R=.3, ry=0, c=LAITON):
    with A.at(p, ry): # croissant
        n = 14; E_ = [(math.cos(a) * R, math.sin(a) * R) for a in np.linspace(.75, TAU - .75, n)]; I_ = [(R * .42 + math.cos(a) * R * .76, math.sin(a) * R * .76) for a in np.linspace(TAU - 1.08, 1.08, n)]; V = [(x, y, z) for z in (.07, -.07) for x, y in E_ + I_]; m = 2 * n; Q = [[i, i + 1, m - 2 - i, m - 1 - i] for i in range(n - 1)]; A.add('uni', V, Q + [[m + j for j in q[::-1]] for q in Q] + [[(i + 1) % m, i, m + i, m + (i + 1) % m] for i in range(m)], c, jit=0, smooth=False)
RC = 2.72
def coupole(A):
    """tourne autour de son axe ; fente ouverte vers +z, du bord jusqu'au-delà du sommet"""
    e = .5; f = lambda x, t, r=RC: (x, math.sin(t) * math.sqrt(max(0, r * r - x * x)), math.cos(t) * math.sqrt(max(0, r * r - x * x)))
    for s in (-1, 1):
        X = lambda u: s * (e + (RC - e) * math.sin(u * PI / 2)); A.grid('uni', lambda u, v: f(X(u), v * PI), 14, 30, NUIT, jit=0, flip=s < 0); A.grid('uni', lambda u, v: f(X(u) * .97, v * PI, RC * .95), 10, 20, '#2c2f78', jit=0, flip=s > 0)
        A.tube('uni', [f(s * e, t, RC + .02) for t in np.linspace(0, PI, 17)], .1, 8, 2, LAITON, jit=0)
        for k in (1.15, 1.85): A.tube('uni', [f(s * k, t, RC + .0) for t in np.linspace(.02, PI - .02, 15)], .05, 7, 2, CIEL, jit=0)
    A.grid('uni', lambda u, v: f(-e + 2 * e * u, mix(PI * .62, PI, v), RC - .02), 4, 12, CIEL, jit=0); boudin(A, [f(-e, PI * .62, RC), f(e, PI * .62, RC)], .09, LAITON, 1)
    A.lathe('uni', [(RC - .05, -.14), (RC + .14, -.12), (RC + .16, .04), (RC + .02, .14), (RC - .06, .1)], 44, tint=LAITON, jit=0)
    for i in range(34): # étoiles et Grande Ourse
        x = (-1) ** i * (.85 + 1.65 * ((i * .618) % 1)); t = .22 + 2.7 * ((i * .377) % 1); q = np.array(f(x, t, RC)); n = q / np.linalg.norm(q)
        if i % 4: A.ball('uni', .05 + .025 * (i % 3), tuple(q), n=8, tint=('#ffffff', LAITON, '#ffe9a8')[i % 3], jit=0)
        else:
            with A.at(tuple(q + n * .02), math.atan2(n[0], n[2]), 1, -math.asin(n[1])): etoile(A, O, .2)
    with A.at((0, RC + .02, -.75)): A.lathe('uni', [(.0005, -.1), (.2, -.1), (.1, .12), (.05, .3), (.05, .95), (.0005, .95)], 12, tint=LAITON, jit=0); etoile(A, (0, 1.15, 0), .3)
def volet_dome(s):
    def f(A): # panneau de la fente ; glisse sur le côté
        g = lambda u, v: (lambda x, t, r: (x, math.sin(t) * math.sqrt(r * r - x * x), math.cos(t) * math.sqrt(r * r - x * x)))(s * .5 * u, mix(.06, PI * .63, v), RC + .1); A.grid('uni', g, 3, 16, CIEL, jit=0, flip=s > 0); A.grid('uni', g, 3, 16, CIEL, jit=0, flip=s < 0); A.tube('uni', [g(.03, v) for v in np.linspace(0, 1, 9)], .05, 7, 2, CUIVRE, jit=0)
    return f
def lunette(A):
    """grand télescope ; pivot à l'origine, il vise vers +z"""
    A.lathe('uni', [(.0005, -1.0), (.36, -1.0), (.4, -.9), (.4, 1.15), (.46, 1.2), (.46, 1.38), (.4, 1.42), (.34, 1.42), (.34, 1.3)], 26, tint=LAITON, r=(PI / 2, 0, 0), jit=0); [anneau(A, .41, .055, (0, 0, z), CUIVRE, (PI / 2, 0, 0), 26) for z in (-.6, -.1, .5)]; A.lathe('uni', [(.0005, -1.4), (.16, -1.4), (.14, -1.05), (.0005, -1.0)], 16, tint=NOIR, r=(PI / 2, 0, 0), jit=0); [A.cyl('uni', .3, .3, .16, (s * .46, 0, 0), 18, (0, 0, PI / 2), tint=CUIVRE, jit=0) for s in (-1, 1)]; [A.ball('uni', .1, (s * .58, 0, 0), n=10, tint='#ffffff', jit=0) for s in (-1, 1)]
def lunette2(A): # tube coulissant et sa lentille
    A.lathe('uni', [(.31, 0), (.31, 1.5), (.44, 1.56), (.5, 1.66), (.5, 1.9), (.44, 1.96), (.38, 1.94), (.38, 1.8), (.0005, 1.8)], 26, tint='#6f8cff', r=(PI / 2, 0, 0), jit=0); anneau(A, .5, .05, (0, 0, 1.78), LAITON, (PI / 2, 0, 0), 26); A.lathe('lumiere', [(.36, 1.82), (.25, 1.87), (.0005, 1.9)], 22, tint='#bff2ff', r=(PI / 2, 0, 0), jit=0); etoile(A, (0, .33, .9), .14)
def bibliotheque(A): # aile des cartes du ciel, adossée à la tour
    w, d = 3.3, 2.9; F = d / 2; A.box('mur', w + .35, 1.3, d + .35, (0, .25, 0), b=.14, seg=3, jit=0); A.box('uni', w + .55, .2, d + .55, (0, .92, 0), b=.09, seg=3, tint=PIERRE, jit=0); bloc(A, w, 1.65, d, (0, .95, 0), '#ffe3ee', 1.5)
    for x in (-w / 2, w / 2): poutre(A, (x, .98, F + .02), (x, 2.6, F + .02), .22, '#7a5ad0')
    poutre(A, (-w / 2, 2.6, F + .04), (w / 2, 2.6, F + .04), .2, '#7a5ad0'); pignon(A, w, d, 1.75, 2.55, 0, .42, .42, PRUNE, galbe=.1, r=.14)
    for i, x in enumerate((-.72, 0, .72)): fenetre(A, (x, 1.35, F + .02), 0, .56, .62 + .18 * (i == 1), power=6 if i == 1 else 0, appui=False) # baie à trois arcs
    A.box('uni', 2.5, .2, .5, (0, 1.2, F + .16), b=.09, seg=2, tint=IVOIRE, jit=0); [fleur(A, (x, 1.3, F + .28), .5, c) for x, c in ((-.95, '#4fb4ff'), (-.4, '#ffffff'), (.4, '#c07bff'), (.95, '#4fb4ff'))]; etoile(A, (0, 3.25, F + .08), .26); fenetre(A, (-w / 2 - .02, 1.4, 0), -PI / 2, .7, .6, power=8); cheminee(A, (-.9, 2.8, -.5), 1.9, .62)
def terrasse(W):
    """dallage en rayons, mur de soutènement sur l'avant, balustrade et marches vers la case"""
    x0, z0 = OBS; A = W.A(*OBS); k = UV['paves']; n, m = 56, 6; V = []; U = []
    for j in range(m + 1):
        for i in range(n + 1): a = mix(-1.95, 1.95, i / n); r = mix(2.6, RT, j / m); p = (x0 + math.sin(a) * r, YT + .06, z0 + math.cos(a) * r); V.append(p); U.append((p[0] / k, -p[2] / k))
    Fq = [[j * (n + 1) + i, (j + 1) * (n + 1) + i, (j + 1) * (n + 1) + i + 1, j * (n + 1) + i + 1] for j in range(m) for i in range(n)]; U = np.array(U); A.add('paves', V, Fq, '#dfe4ff', [U[q] for q in Fq], jit=0)
    N = 30; ouvre = lambda a: abs(a) < .27
    for i in range(N):
        a = mix(-1.95, 1.95, (i + .5) / N); w = 3.9 / N * RT; q = lambda r, y: (x0 + math.sin(a) * r, y, z0 + math.cos(a) * r)
        if not ouvre(a):
            for j in range(4): b = a + (.5 * (j % 2) - .25) * 3.9 / N; A.box('uni', w - .03, .4, .5, (x0 + math.sin(b) * (RT - .06 * j * 0), YT - 1.35 + j * .39, z0 + math.cos(b) * RT), (0, b, 0), b=.12, seg=2, tint=('#c9bfe6', '#bdb1de', '#d8cff0', '#cfc3ea')[(i * 5 + j * 3) % 4], jit=.03)
            A.box('uni', w + .03, .2, .66, q(RT, YT + .16), (0, a, 0), b=.08, seg=2, tint=IVOIRE, jit=0); [A.lathe('uni', [(.06, .24), (.13, .4), (.06, .56), (.1, .7), (.06, .8)], 8, (x0 + math.sin(a + d) * RT, YT, z0 + math.cos(a + d) * RT), '#ffffff', jit=0) for d in (-.032, .032)]
    for s in (-1, 1):
        L = [a for a in np.linspace(.29, 1.93, 14)]; A.tube('uni', [(x0 + s * math.sin(a) * RT, YT + .88, z0 + math.cos(a) * RT) for a in L], .13, 10, 2, IVOIRE, jit=0)
        for a in (.3, .85, 1.4, 1.93): p = (x0 + s * math.sin(a) * RT, YT, z0 + math.cos(a) * RT); A.box('uni', .56, 1.35, .56, (p[0], YT + .45, p[2]), (0, s * a, 0), b=.12, seg=3, tint=PIERRE, jit=0); A.box('uni', .7, .16, .7, (p[0], YT + 1.14, p[2]), (0, s * a, 0), b=.07, seg=2, tint=LAITON, jit=0); lampe_etoile(A, (p[0], YT + 1.22, p[2]), 13 if a in (.3, 1.4) else 0)
    y1 = 5.62; n = 5 # marches : de la terrasse à la case
    for i in range(n): A.box('uni', 2.5 + .12 * i, .55, .42, (x0, mix(YT + .02, y1 + .1, i / (n - 1)) - .24, z0 + RT - .12 + i * .33), b=.08, seg=2, tint=('#f4ecff', '#e2d8f6')[i % 2], jit=0)
    [boudin(A, [(x0 + s * 1.45, YT + .3, z0 + RT - .15), (x0 + s * 1.55, y1 + .32, z0 + RT + 1.35)], .2, PIERRE, 2) for s in (-1, 1)]
def lampe_etoile(A, p, power=0): # petite lampe en forme d'étoile
    with A.at(p): A.lathe('uni', [(.0005, 0), (.13, 0), (.07, .1), (.05, .22), (.0005, .22)], 10, tint=NOIR, jit=0); R = .27; V = [(0, .45, .11), (0, .45, -.11)] + [(math.sin(i * PI / 5) * (R if i % 2 == 0 else R * .55), .45 + math.cos(i * PI / 5) * (R if i % 2 == 0 else R * .55), 0) for i in range(10)]; A.add('lumiere', V, [[0, 2 + (i + 1) % 10, 2 + i] for i in range(10)] + [[1, 2 + i, 2 + (i + 1) % 10] for i in range(10)], '#ffd25a', jit=0, smooth=False)
    if power: A.light((p[0], p[1] + .45, p[2]), power, r=.2)
def lampadaire_etoile(A): A.lathe('uni', [(.0005, -.1), (.36, -.1), (.36, .1), (.2, .3), (.1, .5), (.08, 2.9), (.0005, 2.9)], 16, tint=NUIT, sub=1, jit=0); anneau(A, .1, .05, (0, 1.1, 0), LAITON, n=12); A.tube('uni', [(0, 2.8, 0), (.1, 3.25, 0), (.45, 3.4, 0), (.72, 3.2, 0)], .065, 9, 5, NUIT, jit=0); tube(A, (.72, 3.2, 0), (.72, 2.95, 0), .025, LAITON, 5); A.light((.72, 2.6, 0), 42, r=.25); lampe_etoile(A, (.72, 2.15, 0))
def oculaire(A):
    """poste d'observation : estrade, colonne de laiton coudée qui file dans la tour, manivelle"""
    A.lathe('uni', [(.85, -.1), (.85, .16), (.78, .22), (.0005, .22)], 24, tint=PRUNE, jit=0); anneau(A, .84, .05, (0, .16, 0), LAITON, n=26); A.lathe('uni', [(.0005, .2), (.3, .2), (.2, .36), (.1, .5), (.09, 1.2), (.0005, 1.2)], 14, (0, 0, -.35), LAITON, sub=1, jit=0); A.box('uni', .5, .5, .5, (0, 1.42, -.35), b=.14, seg=3, tint=NUIT, jit=0); etoile(A, (0, 1.42, -.08), .15); A.lathe('uni', [(.0005, 0), (.13, 0), (.15, .3), (.2, .36), (.2, .46), (.0005, .46)], 16, (0, 1.6, -.2), CUIVRE, r=(.9, 0, 0), jit=0)
# ---------- Jardin des heures, planétaire ----------
def cadran(A):
    A.lathe('uni', [(2.6, -.4), (2.6, .12), (2.52, .2), (2.2, .2), (2.16, .32), (2.06, .38), (.0005, .38)], 48, tint='#e6dcf5', jit=0); A.lathe('uni', [(1.98, .39), (1.98, .43), (1.5, .43), (1.5, .39)], 48, tint=NUIT, r=O, jit=0); A.lathe('uni', [(1.45, .39), (1.4, .44), (.0005, .44)], 40, tint=IVOIRE, jit=0)
    for i in range(12): a = i / 12 * TAU; [etoile(A, (math.sin(a) * 1.74, .46, math.cos(a) * 1.74), .17) if 0 else A.ball('uni', .12 if i % 3 else .19, (math.sin(a) * 1.74, .45, math.cos(a) * 1.74), (1, .45, 1), 12, tint=LAITON if i % 3 else CUIVRE, jit=0)]
    for i in range(16): a = i / 16 * TAU; r = 1.2 if i % 2 == 0 else .75; A.add('uni', [(math.sin(a) * .3, .455, math.cos(a) * .3), (math.sin(a + .16) * .42, .445, math.cos(a + .16) * .42), (math.sin(a) * r, .455, math.cos(a) * r), (math.sin(a - .16) * .42, .445, math.cos(a - .16) * .42)], [[0, 3, 2, 1][::-1]], ('#ff9a5c', LAITON)[i % 2], jit=0)
    A.prism('uni', [(-.95, .44), (.95, .44), (-.95, 1.95)], .13, O, (0, PI / 2, 0), tint=LAITON, jit=0); boudin(A, [(0, 1.98, .98), (0, .46, -.98)], .07, CUIVRE, 1); A.ball('uni', .13, (0, 2.0, .98), n=12, tint=CUIVRE, jit=0)
    for a in (.6, 2.5, 3.8, 5.6): A.ball('uni', .36, (math.sin(a) * 2.85, .1, math.cos(a) * 2.85), (1.1, .8, 1), 14, tint='#57c556', jit=.02); fleur(A, (math.sin(a) * 2.85, .25, math.cos(a) * 2.85), .7, ('#4fb4ff', '#c07bff', '#ffffff', '#ffc02e')[int(a)% 4])
def socle_planetes(A): A.lathe('uni', [(1.2, -.3), (1.2, .14), (1.1, .22), (.9, .24), (.86, .5), (.7, .62), (.0005, .62)], 32, tint='#cfc3ea', jit=0); A.lathe('uni', [(.0005, .6), (.42, .6), (.3, .85), (.14, 1.05), (.12, 2.3), (.0005, 2.3)], 18, tint=LAITON, sub=1, jit=0); anneau(A, 1.05, .05, (0, .24, 0), LAITON, n=30); A.ball('lumiere', .52, (0, 2.75, 0), n=26, tint='#ffc83c', jit=0); [A.lathe('uni', [(.1, 0), (.0005, .3)], 7, (math.cos(a) * .5, 2.75 + math.sin(a) * .5, 0), LAITON, r=(0, 0, a - PI / 2), jit=0) for a in np.arange(12) / 12 * TAU]; A.light((0, 2.75, .9), 40, '#ffd070', .4)
def bras_planete(L, h, corps):
    def f(A): anneau(A, .2, .06, (0, h, 0), CUIVRE, n=14); tube(A, (.15, h, 0), (L, h, 0), .05, LAITON); tube(A, (L, h, 0), (L, h + .55, 0), .035, LAITON, 6); A.ball('uni', .11, (-.34, h, 0), n=10, tint=NOIR, jit=0); tube(A, (0, h, 0), (-.3, h, 0), .04, LAITON, 6); corps(A, (L, h + .75, 0))
    return f
def terre_(A, p): A.ball('uni', .27, p, n=18, tint='#4fa8ff', jit=0); [A.ball('uni', .14, (p[0] + math.cos(a) * .17, p[1] + b, p[2] + math.sin(a) * .17), (1.1, .8, 1.1), 9, tint='#62cf5a', jit=0) for a, b in ((.4, .08), (2.6, -.06), (4.4, .12))]; A.ball('uni', .08, (p[0] + .42, p[1] + .16, p[2]), n=10, tint='#ffffff', jit=0)
def saturne(A, p): A.ball('uni', .3, p, n=18, tint='#ffb36b', jit=0); [A.lathe('uni', [(r, -.02), (r + .1, -.02), (r + .1, .02), (r, .02)], 30, p, c, r=(.35, 0, .25), jit=0) for r, c in ((.4, '#ffe0b0'), (.54, '#ff8fb8'))]
def mars(A, p): A.ball('uni', .2, p, n=16, tint='#ff6f5e', jit=0)
def neptune(A, p): A.ball('uni', .24, p, n=16, tint='#8f7fe0', jit=0); anneau(A, .24, .03, p, '#c9bfff', (.3, 0, 0), 20)
# ---------- Fusée, météorite, pique-nique, moutons ----------
def fusee(A): # posée sur ses ailerons, pied à l'origine
    A.lathe('uni', [(.0005, .35), (.34, .35), (.5, .75), (.55, 1.3), (.46, 1.95)], 26, tint='#fffaf0', sub=2, jit=0); A.lathe('uni', [(.47, 1.92), (.36, 2.3), (.18, 2.62), (.0005, 2.75)], 26, tint='#ff5f5e', sub=2, jit=0); anneau(A, .475, .045, (0, 1.93, 0), LAITON, n=26); anneau(A, .53, .05, (0, .92, 0), '#4fa8ff', n=26); A.lathe('uni', [(.2, .1), (.3, .12), (.24, .38), (.0005, .38)], 18, tint=NOIR, jit=0); etoile(A, (0, 2.86, 0), .16)
    for a in np.arange(3) / 3 * TAU + .5:
        with A.at(O, a): A.prism('uni', [(.42, 1.15), (.95, .45), (.98, 0), (.78, 0), (.7, .3), (.4, .5)], .12, tint='#ff5f5e', jit=0)
    A.lathe('uni', [(.0005, 0), (.21, 0), (.24, .05), (.21, .1), (.0005, .1)], 20, (0, 1.45, .5), LAITON, r=(PI / 2, 0, 0), jit=0); A.ball('uni', .16, (0, 1.45, .56), (1, 1, .45), 14, tint='#8fe0ff', jit=0); [A.box('uni', .26, .1, .06, (.18, .62 + 0 * i, .43), (0, .3, .3), b=.03, seg=1, tint='#ffd9a0', jit=0) for i in (0,)] # un vieux sparadrap
def parachute(A): # voile au-dessus de l'origine, suspentes jusqu'au nez
    n = 24; f = lambda u, v: (math.sin(u * TAU) * math.sin(v * 1.5) * 1.5, 2.3 + math.cos(v * 1.5) * .95 - .1 * abs(math.sin(u * PI * 8)) * v, math.cos(u * TAU) * math.sin(v * 1.5) * 1.5); c = lambda u, v: lin(('#ff5f5e', '#fffaf0')[int(u * 8 + 1e-6) % 2])
    [A.grid('uni', lambda u, v: f((k + u) / 8, v), 4, 8, ('#ff5f5e', '#fffaf0')[k % 2], jit=0, flip=s) for k in range(8) for s in (False, True)]; [tube(A, f(k / 8, 1), (0, 0, 0), .018, '#ffffff', 4) for k in range(8)]
def pas_de_tir(A): # plateforme, portique de bois, échelle, fusées de rechange
    A.lathe('uni', [(1.5, -.4), (1.5, .1), (1.42, .18), (.0005, .18)], 28, tint='#d8cff0', jit=0); A.lathe('uni', [(.7, .185), (.7, .2), (.0005, .2)], 24, tint='#5a4a7a', jit=0); [A.box('uni', .3, .06, .55, (math.sin(a) * 1.15, .19, math.cos(a) * 1.15), (0, a, 0), b=.02, seg=1, tint=LAITON, jit=0) for a in np.arange(8) / 8 * TAU]
    for z in (-.45, .45): [poutre(A, (x, .1, z), (x + .1, 3.3, z * .6), .16, '#c98a55') for x in (-1.6, -1.0)]
    for i in range(4): y = .6 + i * .8; poutre(A, (-1.55, y, -.42), (-1.0, y + .4, -.4), .1, '#a0663f'); poutre(A, (-1.0, y, .42), (-1.55, y + .4, .4), .1, '#a0663f'); tube(A, (-1.55, y, -.4), (-1.55, y, .4), .05, '#e3b077')
    A.box('uni', 1.0, .12, 1.1, (-1.25, 3.3, 0), b=.04, seg=1, tint='#e3b077', jit=0); poutre(A, (-1.2, 2.1, 0), (-.62, 2.1, 0), .14, '#ff5f5e'); poutre(A, (-1.2, 1.2, 0), (-.7, 1.2, 0), .14, '#ff5f5e'); A.lathe('uni', [(.05, 3.35), (.04, 4.3)], 8, (-1.25, 0, 0), NOIR, jit=0); [A.prism('uni', [(0, 0), (.7, .18), (0, .36)], .04, (-1.22, 3.9, 0), tint='#4fa8ff', jit=0)]
def atelier_fusee(A): # établi : plans, casse-tête, seau de poudre d'étoile
    A.box('uni', 1.7, .1, .8, (0, .85, 0), b=.04, seg=2, tint='#d9a066', jit=0); [poutre(A, (x, 0, z), (x, .85, z), .12) for x in (-.7, .7) for z in (-.3, .3)]; A.box('uni', .9, .03, .55, (-.25, .92, 0), (0, .15, 0), b=.01, seg=1, tint='#8fd0ff', jit=0); [tube(A, a, b, .015, '#ffffff', 4) for a, b in (((-.5, .945, .1), (.0, .945, .1)), ((-.5, .945, -.1), (.0, .945, .1)), ((-.45, .945, -.15), (.0, .945, -.12)))]; A.lathe('uni', [(.0005, 0), (.09, 0), (.13, .22), (.0005, .4)], 12, (.55, .9, .05), '#ff5f5e', jit=0); sac(A, (1.25, 0, .1), .6, '#8f7fe0'); etoile(A, (1.25, .4, .38), .13); tonneau(A, (-1.25, 0, 0), .75)
def meteorite(A):
    R_ = np.random.default_rng(3); [A.ball('uni', R_.uniform(.35, .6), (math.sin(a) * 1.75, .02, math.cos(a) * 1.6), (1.3, .6, 1), 12, (0, a, 0), tint=('#c98a63', '#b87a58', '#d9a07a')[i % 3], jit=.04) for i, a in enumerate(np.arange(13) / 13 * TAU)]; A.lathe('uni', [(1.6, .12), (1.0, -.1), (.0005, -.16)], 24, tint='#8a5a4a', jit=0)
    with A.at((0, .5, 0), .4, 1, .3, .2):
        for x, y, z, r in ((0, 0, 0, .82), (.45, .25, .1, .5), (-.45, .15, .2, .52), (.05, .45, -.2, .5), (.1, -.1, .5, .5)): A.ball('uni', r, (x, y, z), n=16, tint='#6a5ab0', jit=.03)
        for p, r in (((.3, .55, .55), .17), ((-.4, .3, .68), .13), ((.72, .1, .45), .14), ((-.1, .86, .15), .15), ((-.75, .45, .2), .11)): A.ball('lumiere', r, p, (1, 1, .7), 10, tint='#7ff5e0', jit=0)
        [A.lathe('lumiere', [(.13 * s, 0), (.15 * s, .3 * s), (.0005, .75 * s)], 5, p, '#a5fff0', r=rr, jit=0) for p, rr, s in (((.5, .7, .1), (0, 0, -.6), 1), ((-.35, .75, -.1), (.2, 0, .5), .8), ((.05, .5, .75), (.9, 0, .1), .7))]
    A.light((0, 1.2, 1.0), 34, '#7ff5e0', .4)
def nappe_pique(A): # couverture à carreaux, panier, thermos, petite lunette sur trépied
    [A.box('uni', .52, .05, .52, (-.78 + i * .52, .04, -.52 + j * .52), b=.02, seg=1, tint=('#6f8cff', '#ffffff')[(i + j) % 2], jit=0) for i in range(4) for j in range(3)]; A.lathe('uni', [(.0005, 0), (.24, 0), (.3, .26), (.0005, .26)], 14, (.75, .06, -.45), '#d9a066', jit=0); A.tube('uni', [(.47, .3, -.45), (.75, .62, -.45), (1.03, .3, -.45)], .035, 7, 4, '#c98a55', jit=0); A.cyl('uni', .09, .09, .36, (.35, .24, -.5), 12, tint='#ff6f5e', jit=0)
    with A.at((1.5, 0, .2)): [tube(A, (0, .95, 0), (math.sin(a) * .42, 0, math.cos(a) * .42), .04) for a in (0, 2.1, 4.2)]; A.lathe('uni', [(.0005, -.45), (.08, -.45), (.1, .3), (.15, .5), (.0005, .5)], 14, (0, 1.05, 0), LAITON, r=(PI / 2 - .8, 0, 0), jit=0)
def mouton(A): # nuage sur pattes, tête vers +z
    for x, y, z, r in ((0, .55, 0, .42), (.2, .62, .2, .28), (-.2, .62, .2, .28), (.2, .6, -.25, .28), (-.2, .6, -.25, .28), (0, .8, -.05, .3), (0, .6, -.45, .22), (0, .82, .25, .22)): A.ball('uni', r, (x, y, z), n=14, tint='#fffdf8', jit=0)
    A.ball('uni', .2, (0, .78, .58), (.9, 1.1, 1), 14, tint='#5a4a7a', jit=0); A.ball('uni', .14, (0, .98, .5), (1.1, .8, 1), 10, tint='#fffdf8', jit=0)
    for s in (-1, 1): A.ball('uni', .1, (s * .22, .84, .5), (1.5, .5, .7), 9, (0, 0, -s * .4), tint='#5a4a7a', jit=0); A.ball('uni', .045, (s * .08, .83, .755), n=8, tint='#ffffff', jit=0); A.ball('uni', .022, (s * .08, .83, .792), n=6, tint='#241c3c', jit=0); [tube(A, (s * .18, .35, z), (s * .18, 0, z), .06, '#5a4a7a', 7) for z in (-.22, .22)]
def saute_mouton(A): [A.box('uni', .16, 1.0, .16, (x, .35, 0), b=.06, seg=2, tint='#ffffff', jit=0) for x in (-.8, .8)]; [A.box('uni', 1.9, .13, .09, (0, y, 0), b=.04, seg=1, tint='#ffffff', jit=0) for y in (.35, .65)]; etoile(A, (0, .5, .08), .16)
def savant(c, blouse): # chapeau pointu étoilé, longue barbe
    def f(A):
        bonhomme(c, blouse, 'nu')(A); A.lathe('uni', [(.6, 1.72), (.62, 1.76), (.36, 1.82), (.28, 2.1), (.14, 2.55), (.0005, 2.85)], 22, (0, 0, -.04), c, sub=2, jit=0); anneau(A, .35, .05, (0, 1.85, -.04), LAITON, n=18); etoile(A, (0, 2.12, .24), .12); A.ball('uni', .09, (0, 2.86, -.04), n=9, tint=LAITON, jit=0); A.tube('uni', [(0, 1.45, .3), (0, 1.15, .42), (0, .8, .46)], [.24, .19, .04], 12, 4, '#ffffff', jit=0)
        for s in (-1, 1): anneau(A, .1, .02, (s * .13, 1.63, .37), LAITON, (PI / 2, 0, 0), 14)
    return f
def apprenti(A): # casque de cuir et grosses lunettes
    bonhomme('#ff9a5c', '#fff4e0', 'nu')(A); A.ball('uni', .4, (0, 1.68, -.04), (1, .82, 1), 18, tint='#a0663f', jit=0); [A.ball('uni', .13, (s * .36, 1.52, 0), (.6, 1.3, .9), 10, tint='#a0663f', jit=0) for s in (-1, 1)]; [(anneau(A, .12, .035, (s * .14, 1.86, .3), LAITON, (PI / 2 - .5, 0, 0), 14), A.ball('uni', .1, (s * .14, 1.86, .3), (1, 1, .5), 10, tint='#8fe0ff', jit=0)) for s in (-1, 1)]
def enfant(c, ch):
    def f(A):
        with A.at(O, 0, .72): bonhomme(c, '#fff4e0', ch)(A)
    return f
def hibou(A): # corps ; la tête tourne à part
    A.ball('uni', .34, (0, .36, 0), (.95, 1.15, .9), 16, tint='#b98a63', jit=0); A.ball('uni', .26, (0, .32, .12), (.9, 1.1, .8), 14, tint='#ffe9cc', jit=0); [A.ball('uni', .2, (s * .3, .38, -.03), (.4, 1.25, .9), 10, tint='#96694a', jit=0) for s in (-1, 1)]; [A.ball('uni', .07, (s * .12, .03, .16), (1, .6, 1.4), 7, tint=LAITON, jit=0) for s in (-1, 1)]
def tete_hibou(A):
    A.ball('uni', .3, (0, .18, 0), (1.12, .9, .95), 16, tint='#b98a63', jit=0)
    for s in (-1, 1): A.ball('uni', .14, (s * .13, .2, .2), (1, 1, .5), 14, tint='#ffffff', jit=0); A.ball('uni', .075, (s * .12, .2, .265), (1, 1, .5), 10, tint='#241c3c', jit=0); A.lathe('uni', [(.08, 0), (.0005, .2)], 8, (s * .2, .38, 0), '#96694a', r=(0, 0, -s * .35), jit=0)
    A.lathe('uni', [(.05, 0), (.0005, .13)], 7, (0, .14, .26), LAITON, r=(PI / 2 + .5, 0, 0), jit=0)
def cerf_volant(A): # comète : losange étoilé
    A.add('uni', [(0, .75, 0), (.5, .15, 0), (0, -.65, 0), (-.5, .15, 0), (0, .12, .1), (0, .12, -.1)], [[4, 1, 0], [4, 0, 3], [4, 3, 2], [4, 2, 1], [5, 0, 1], [5, 3, 0], [5, 2, 3], [5, 1, 2]], np.array([lin(c) for c in ('#ff6fa0', '#ffc62e', '#6f8cff', '#ffc62e', '#ffffff', '#ffffff')]), jit=0, smooth=False); etoile(A, (0, .15, .1), .2)
def noeud_volant(A): [A.ball('uni', .1, (s * .1, 0, 0), (1.3, .7, .4), 8, (0, 0, s * .4), tint=('#ff6fa0', '#6f8cff')[s > 0], jit=0) for s in (-1, 1)]
def pancarte(A): poutre(A, (0, -.1, 0), (0, 2.0, 0), .17); A.box('uni', 1.5, .55, .12, (.35, 1.6, .06), (0, 0, .06), b=.06, seg=2, tint=NUIT, jit=0); etoile(A, (-.1, 1.6, .14), .17); lune(A, (.4, 1.62, .14), .17); etoile(A, (.8, 1.66, .14), .13); A.ball('uni', .14, (0, 2.05, 0), n=10, tint=LAITON, jit=0)

def construire(W):
    P = lambda x, z, ry, s, fn, y=None: W.pose(x, z, ry, s, fn, 0, y=y); ox, oz = OBS
    for n, f in (('coupole', coupole), ('volet_g', volet_dome(-1)), ('volet_d', volet_dome(1)), ('lunette', lunette), ('lunette2', lunette2), ('planete1', bras_planete(.95, 1.35, mars)), ('planete2', bras_planete(1.55, 1.62, terre_)), ('planete3', bras_planete(2.15, 1.9, saturne)), ('planete4', bras_planete(2.6, 1.15, neptune)), ('fusee', fusee), ('parachute', parachute), ('mouton', mouton), ('astronome', savant(NUIT, CIEL)), ('apprenti', apprenti), ('gamin', enfant('#ff6fa0', 'paille')), ('gamine', enfant('#4fc9a0', 'beret')), ('hibou', hibou), ('tete_hibou', tete_hibou), ('cerf_volant', cerf_volant), ('noeud_volant', noeud_volant), ('manivelle_obs', lambda A: (tube(A, O, (.22, 0, 0), .05, NOIR), tube(A, (.22, 0, 0), (.22, .34, 0), .045, NOIR), tube(A, (.22, .34, 0), (.46, .34, 0), .06, '#ff6f5e', 9))), ('etoile_or', lambda A: etoile(A, O, .5))): W.mobile(n, f)
    # Sommet
    P(ox, oz, 0, 1, tour_etoiles, YT); terrasse(W); P(40.55, -28.0, .16, 1, bibliotheque, YT); W.mobiles['coupole'].append((ox, YT + 5.5, oz, 0, 1)); W.ancres['fumee'] = W.ancres.get('fumee', []) + [(39.6, YT + 4.9, -28.4)]
    P(*OCULAIRE, .35, 1, oculaire, YT + .06); W.mobiles['manivelle_obs'].append((OCULAIRE[0] + .12, YT + 1.48, OCULAIRE[1] - .42, .35, 1)); W.ancres['oculaire'] = [(OCULAIRE[0] + .1, YT + .3, OCULAIRE[1] + .22)]; W.ancres['colline'] = [(ox, YT + 5.5, oz)]; W.ancres['enseigne-H'] = [(48.6, YT + 2.9, -23.0)]
    P(47.5, -23.55, -.5, 1, banc_lune, YT + .06); W.mobiles['astronome'].append((46.9, YT + .06, -24.3, -.35, .95)); W.mobiles['hibou'].append((40.55 + .27, YT + 4.52, -26.25, .3, 1)) # sur le faîte de la bibliothèque
    # Jardin des heures, planétaire
    P(*CADRAN, -.25, 1, cadran, sol(*CADRAN) + .05); P(*PLANETES, 0, 1, socle_planetes); yp = haut(*PLANETES); W.ancres['cerf'] = [(56.6, haut(56.6, -15.4), -15.4)]; [W.mobiles[f'planete{i}'].append((PLANETES[0], yp, PLANETES[1], i * 1.7, 1)) for i in (1, 2, 3, 4)]
    # Fusée, météorite, pique-nique
    fx, fz = FUSEE; yf = haut(fx, fz); P(fx, fz, .3, 1, pas_de_tir); W.mobiles['fusee'].append((fx, yf + .14, fz, .2, 1)); P(39.4, -24.9, -.45, .9, atelier_fusee) if 0 else P(34.9, -23.6, .5, .9, atelier_fusee) if dist(34.9, -23.6) > 2.9 else None; W.mobiles['apprenti'].append((38.7, haut(38.7, -24.6), -24.6, -2.2, .85))
    P(*METEO, 0, 1, meteorite); P(*PIQUE, -.3, 1, nappe_pique); W.mobiles['gamin'].append((PIQUE[0] - .35, haut(*PIQUE) + .08, PIQUE[1] - .1, .2, 1)); W.mobiles['gamine'].append((56.6, haut(56.6, -15.4), -15.4, -.5, 1))
    # Pré aux moutons : une ronde qui passe par-dessus la barrière
    cx, cz = PRE; W.ancres['moutons'] = [(cx + math.cos(a) * 1.85, sol(cx + math.cos(a) * 1.85, cz + math.sin(a) * 1.25), cz + math.sin(a) * 1.25) for a in np.arange(24) / 24 * TAU]; x, y, z = W.ancres['moutons'][6]; P(x, z, PI / 2, 1, saute_mouton, y); [W.mobiles['mouton'].append((*W.ancres['moutons'][i * 5], 0, .85)) for i in range(4)]
    # Lampadaires-étoiles, pancarte, rochers de la pente
    for x, z, a in ((41.2, -22.6, -PI / 2 - .3), (35.9, -20.9, -PI / 2), (52.2, -14.0, PI), (47.2, -17.6, -.4), (36.6, -14.9, 0)):
        if dist(x, z) > 2.15: P(x, z, a, 1, lampadaire_etoile)
    P(35.3, -13.3 if dist(35.3, -13.3) > 2.2 else -12.6, .2, 1, pancarte)
    for x, z, r in ((49.9, -26.6, .7), (50.6, -28.4, .9), (48.2, -31.6, 1.0), (43.0, -31.9, .9), (38.6, -30.4, .8), (50.8, -24.9, .45), (57.2, -24.6, .7), (45.9, -11.7, .5), (41.7, -10.4, .45)): dist(x, z) > 2.4 and rocher(W.A(x, z), (x, haut(x, z) - .12, z), r)
def banc_lune(A): A.box('uni', 1.8, .12, .5, (0, .48, 0), b=.05, seg=2, tint=CIEL, jit=0); [A.box('uni', .2, .46, .42, (x, .22, 0), b=.07, seg=2, tint=IVOIRE, jit=0) for x in (-.65, .65)]
