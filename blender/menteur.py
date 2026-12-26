# Arène du mini-jeu Menteur ! : une salle des coffres claire, tout en bois et en laiton, avec quatre gros coffres en arc et l'estrade du Maître. Style pâte à modeler.
# blender -b --factory-startup --python menteur.py -- cuire   (ajouter « essai » pour une cuisson rapide)
# Repère : le sol est à y = 0, la caméra est du côté +z. Coffres, estrade et cordon : mêmes places que shared/menteur.js.
import os
SLIP = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'slip.py'), encoding='utf8').read()
exec(SLIP.split('\nM = {}\n')[0]); M = {} # raccourcis : b, bx, tb, lt, tore, gonfle, plat
LAITON = '#ffc845'; LAITONF = '#e39a2c'; BOIS1 = '#c9854c'; BOIS2 = '#dd9f63'; BOIS3 = '#a8663a'; BOISF = '#7d4527'; MENTHE = '#86dccb'; MENTHEC = '#c4f3e6'; MENTHEF = '#4fb8ab'; NACRE = '#fff8ea'; VELOURS = '#ff4d66'; VELOURSF = '#cf2f52'; NUIT = '#3a2b5c'
def D(w, h): return lambda t: (w * math.sin(t), h * max(0, math.cos(t)) ** .8) # demi-rond posé à plat
def barre(A, F, L, c, p, n=44, m=26): # forme F(t) étirée le long de x, bouts arrondis ; z = premier axe de F
    def f(u, v): q = F(u * TAU); x = -1 + 2 * v; k = max(0, 1 - abs(x) ** 9) ** .3; return (p[0] + x * L, p[1] + q[1] * k, p[2] + q[0] * k)
    A.grid('uni', f, n, m, tint=c, flip=False, jit=0, double=True)
def pieces(A, n, f, r=.2): # tas de pièces dodues : f(i) donne la place et les angles
    for i in range(n): p, a = f(i); lt(A, [(.0005, -.05), (r * .86, -.05), (r, -.02), (r, .02), (r * .86, .05), (.0005, .05)], (LAITON, '#ffdb6e', LAITONF)[i % 3], p, 14, 1, a)
def lingot(A, p, ry=0, c=LAITON, s=1): bx(A, 1.0 * s, .3 * s, .46 * s, p, c, (0, ry, 0), .09)
# ---------- Sol : grand parquet, filets de laiton, tapis de départ et allée du Maître ----------
A = M['sol'] = Atelier(1401)
def solc(u, v):
    x, z = (2 * u - 1) * 12, 8.5 - 18 * v; q = 1.5; i, j = math.floor(x / q), math.floor(z / q); fx, fz = (x / q) % 1, (z / q) % 1; w = fx if (i + j) % 2 else fz; k = math.floor(w * 4); e = min(fx, 1 - fx, fz, 1 - fz); l = (w * 4) % 1; c = mix(lin('#f0bd84'), lin('#dc9d62'), ((i * 7 + j * 5 + k * 3) % 5) / 4)
    return mix(lin('#a8683c'), c, min(ss(.0, .03, e), ss(.0, .1, min(l, 1 - l)) * .5 + .5)) * (1 + .03 * bruit(x, z))
A.grid('uni', lambda u, v: ((2 * u - 1) * 12, 0, 8.5 - 18 * v), 240, 180, col=solc, flip=False, jit=0)
for w, d, x, z in ((18.2, 2.5, 0, 4.35), (2.6, 3.6, 0, -2.9)): bx(A, w, .06, d, (x, 0, z), LAITON, e=.025); bx(A, w - .22, .08, d - .22, (x, 0, z), VELOURS, e=.025)
for w, d, x, z in ((17.5, .1, 0, 3.38), (17.5, .1, 0, 5.32), (.1, 2.0, -8.72, 4.35), (.1, 2.0, 8.72, 4.35)): bx(A, w, .09, d, (x, 0, z), LAITON, e=.02, seg=2)
for i in range(9): lt(A, [(.42, 0), (.4, .05), (.0005, .055)], ('#ff8093', '#ffd9a0')[i % 2], (-7.4 + i * 1.85, 0, 4.35), 26)
tb(A, [(math.sin(a) * 9.4, .0, -7.2 + math.cos(a) * 7.7) for a in np.linspace(-1.05, 1.05, 30)], .05, LAITON, 8, 2)
# ---------- Murs : petits coffres du sol au plafond, corniche de laiton, grande porte ronde au fond ----------
A = M['murs'] = Atelier(1402); ZF = -8.3; XM = 11.2
def casiers(A, x0, x1, y0, y1, nx, ny, place, sauf=lambda x, y: False): # tiroirs blindés, chacun sa poignée
    w, h = (x1 - x0) / nx, (y1 - y0) / ny
    for i in range(nx):
        for j in range(ny):
            x, y = x0 + (i + .5) * w, y0 + (j + .5) * h
            if sauf(x, y): continue
            p, ry = place(x, y); c = (MENTHEC, NACRE, MENTHE, '#ffe3b8', MENTHEC, '#a9e9dc')[(i * 5 + j * 3) % 6]; bx(A, w * .9, h * .88, .3, p, c, (0, ry, 0), .1, 2)
            nx_, nz_ = math.sin(ry), math.cos(ry); q = (p[0] + nx_ * .19, p[1], p[2] + nz_ * .19); b(A, .11, q, LAITON, n=10); tore(A, .19, .035, q, LAITONF, 1, 16, (PI / 2, ry, 0) if not ry else (0, 0, PI / 2))
bx(A, 2 * XM + 2, 9.2, 1, (0, 4.3, ZF - .7), MENTHEF, e=.2); casiers(A, -XM + .3, XM - .3, 1.0, 8.2, 14, 6, lambda x, y: ((x, y, ZF - .1), 0), lambda x, y: math.hypot(x, y - 4.9) < 3.1)
bx(A, 2 * XM, .8, .5, (0, .4, ZF), BOIS1, e=.14); bx(A, 2 * XM, .16, .62, (0, .85, ZF), LAITON, e=.07); bx(A, 2 * XM + 1, .55, 1.0, (0, 8.6, ZF - .2), BOIS1, e=.2); bx(A, 2 * XM + 1, .2, 1.2, (0, 8.25, ZF - .2), LAITON, e=.09)
for s in (-1, 1):
    bx(A, 1, 6.2, 15.4, (s * (XM + .7), 2.9, -1.2), MENTHEF, e=.2); casiers(A, -7.9, 5.9, 1.0, 5.4, 9, 4, lambda x, y, s=s: ((s * (XM + .1), y, x), -s * PI / 2)); bx(A, .5, .8, 15, (s * XM, .4, -1.0), BOIS1, e=.14); bx(A, .62, .16, 15, (s * XM, .85, -1.0), LAITON, e=.07); bx(A, 1.2, .5, 15.6, (s * (XM + .5), 5.8, -1.2), BOIS1, e=.18); bx(A, 1.3, .18, 15.6, (s * (XM + .5), 5.5, -1.2), LAITON, e=.08)
# la porte ronde : bourrelet de laiton, disque menthe, verrous et volant
with A.at((0, 4.9, ZF + .1)):
    lt(A, [(3.05, -.3), (3.05, .15), (2.75, .32), (2.55, .2)], LAITON, n=64, r=(PI / 2, 0, 0)); lt(A, [(2.6, 0), (2.55, .34), (2.3, .46), (.0005, .5)], '#6fd0c0', n=60, r=(PI / 2, 0, 0)); tore(A, 1.9, .1, (0, 0, .48), LAITON, 1, 56, (PI / 2, 0, 0)); [b(A, .17, (math.sin(a) * 2.2, math.cos(a) * 2.2, .45), LAITONF, (1, 1, .7), 12) for a in np.arange(14) / 14 * TAU]
    tore(A, 1.0, .13, (0, 0, .95), BOIS1, 1, 44, (PI / 2, 0, 0)); [tb(A, [(0, 0, .8), (math.sin(a) * 1.35, math.cos(a) * 1.35, .95)], .09, LAITON, 10, 2) or b(A, .17, (math.sin(a) * 1.4, math.cos(a) * 1.4, .95), VELOURS, n=12) for a in np.arange(6) / 6 * TAU]; b(A, .36, (0, 0, .85), LAITON, (1, 1, .8), 20)
    [bx(A, .5, .34, .4, (math.sin(a) * 3.15, math.cos(a) * 3.15, .2), NACRE, (0, 0, -a), .1) for a in np.arange(10) / 10 * TAU]
# trésors contre les murs, hors de la zone de jeu
for s in (-1, 1):
    for i in range(3):
        for j in range(3 - i): lingot(A, (s * (9.3 - .02 * j) + (j - (2 - i) / 2) * 1.06, .17 + i * .3, -6.9), 0, (LAITON, '#ffdb6e')[(i + j) % 2])
    for i, (x, z, r) in enumerate(((10.1, -4.7, .75), (9.9, -3.3, .6))): b(A, r, (s * x, r * .82, z), ('#d9a066', '#e8b67c')[i], (1, 1.05, 1), 24); tb(A, [(s * x, r * 1.6, z), (s * x, r * 1.95, z), (s * x, r * 2.2, z)], [r * .34, r * .22, r * .46], ('#d9a066', '#e8b67c')[i], 14, 3); tore(A, r * .26, .06, (s * x, r * 1.9, z), VELOURS, 1, 18); lt(A, [(.24, 0), (.2, .06), (.0005, .07)], LAITON, (s * (x - r * .55), r * .95, z + r * .8), 18, 1, (PI / 2, -s * .6, 0))
    R = A.r; pieces(A, 46, lambda i: ((s * (9.9 + R.uniform(-.7, .7) * (1 - i / 60)), .06 + i * .011, 1.4 + R.uniform(-1, 1) * (1 - i / 60)), (R.uniform(-.5, .5), 0, R.uniform(-.5, .5))), .22)
    for z in (-2.2, 3.4): lt(A, [(.32, 0), (.28, .12), (.09, .22), (.08, 2.7), (.2, 2.8), (.0005, 2.82)], LAITON, (s * 10.6, 0, z), 18, 2); b(A, .38, (s * 10.6, 3.12, z), '#fff1b0', n=20)
# ---------- Estrade du Maître : tambour de bois à marches, dessus en velours, à la hauteur K.ESTRADE ----------
A = M['estrade'] = Atelier(1403); lt(A, [(1.95, 0), (1.92, .5), (1.72, .56), (1.7, 1.08), (1.5, 1.14), (1.48, 1.6), (1.36, 1.68), (.0005, 1.68)], BOIS2, n=52); [tore(A, r, .075, (0, y, 0), LAITON, 1, 52) for r, y in ((1.86, .53), (1.64, 1.11), (1.42, 1.66))]; lt(A, [(1.28, 1.66), (1.24, 1.7), (.0005, 1.7)], VELOURS, n=44)
[b(A, .1, (math.sin(a) * r, y, math.cos(a) * r), LAITONF, n=9) for r, y in ((1.96, .26), (1.74, .82)) for a in np.arange(16) / 16 * TAU]; lt(A, [(.36, 0), (.33, .07), (.0005, .08)], LAITON, (0, 1.38, 1.46), 24, 1, (PI / 2, 0, 0))
# ---------- Coffres. Le couvercle a sa charnière à l'origine et s'étend vers +z ----------
def corps(A, c1, c2, metal, trou): # base : dessus à y = 1
    bx(A, 2.36, .98, 1.56, (0, .53, 0), c1, e=.14); [bx(A, 2.4, .25, 1.6, (0, .22 + i * .3, 0), (c2, c1, c2)[i], e=.09) for i in range(3)]; bx(A, 2.12, .1, 1.3, (0, .99, 0), trou, e=.04)
    for x in (-1.12, -.5, .5, 1.12): bx(A, .2, 1.04, 1.7, (x, .52, 0), metal, e=.07); [b(A, .055, (x, y, .87), '#fff0b8', n=8) for y in (.25, .75)]
    for s in (-1, 1): bx(A, 2.42, .13, .16, (0, .98, s * .74), metal, e=.05); bx(A, .16, .13, 1.5, (s * 1.13, .98, 0), metal, e=.05); tb(A, [(s * 1.22, .6, -.28), (s * 1.42, .5, 0), (s * 1.22, .6, .28)], .06, metal, 9, 5); [b(A, .16, (s * 1.02, .06, z), metal, n=12) for z in (-.62, .62)]
    lt(A, [(.27, 0), (.25, .1), (.0005, .12)], metal, (0, .66, .82), 26, 1, (PI / 2, 0, 0)); b(A, .08, (0, .7, .95), NUIT, (1, 1, .4), 12); bx(A, .07, .16, .04, (0, .59, .945), NUIT, e=.02)
def dessus(A, c1, c2, metal):
    barre(A, lambda t: (lambda q: (q[0] + .78, q[1]))(D(.8, .74)(t)), 1.18, c1, (0, 0, 0)); [tb(A, [(x, math.sin(a) * .76 + .01, .78 - math.cos(a) * .82) for a in np.linspace(.02, PI - .02, 13)], .1, metal, 10, 2) for x in (-1.12, -.5, .5, 1.12)]; [tb(A, [(-1.05, math.sin(a) * .735, .78 - math.cos(a) * .8), (1.05, math.sin(a) * .735, .78 - math.cos(a) * .8)], .035, c2, 7, 1) for a in np.arange(1, 6) / 6 * PI]
    bx(A, 2.2, .06, 1.44, (0, .0, .78), VELOURSF, e=.03); bx(A, .36, .42, .16, (0, .08, 1.62), metal, e=.07); b(A, .1, (0, .08, 1.71), '#fff0b8', n=10)
corps(M.setdefault('coffre', Atelier(1404)), BOIS1, BOIS2, LAITON, NUIT); dessus(M.setdefault('couvercle', Atelier(1405)), BOIS1, BOIS3, LAITON)
corps(M.setdefault('coffreor', Atelier(1406)), '#ffcf52', '#ffe08a', VELOURS, NUIT); dessus(M.setdefault('couvercleor', Atelier(1407)), '#ffcf52', LAITONF, VELOURS)
A = M['tresor'] = Atelier(1408); R = A.r; b(A, 1, (0, .0, 0), LAITONF, (.98, .3, .6), 26); pieces(A, 70, lambda i: ((lambda x, z: ((x, .31 * math.sqrt(max(0, 1 - (x / 1.0) ** 2 - (z / .64) ** 2)) + .02, z), (R.uniform(-.5, .5), 0, R.uniform(-.5, .5))))(R.uniform(-.8, .8), R.uniform(-.44, .44))), .19); [b(A, .13, p, c, n=8) for p, c in (((-.45, .33, .2), '#ff5f95'), ((.4, .34, .1), '#3fd0d8'), ((.05, .4, -.1), '#8f6df0'))]
# ---------- Tapis de choix : disque clair, teint par le jeu ----------
A = M['tapis'] = Atelier(1409); lt(A, [(1.4, 0), (1.37, .06), (1.2, .075), (.0005, .08)], '#ffffff', n=56); A = M['anneau'] = Atelier(1410); tore(A, 1, .09, (0, 0, 0), '#ffffff', .6, 48)
# ---------- Panneau « ICI ! » : pied, flèche vers le coffre et ampoules ; le texte est écrit par le jeu ----------
A = M['panneau'] = Atelier(1411); tb(A, [(0, 0, 0), (0, 2.4, 0)], .1, LAITON, 12, 2); lt(A, [(.55, 0), (.5, .12), (.14, .2), (.0005, .2)], LAITONF, n=26); plat(A, [(-1.25, 1.9), (1.25, 1.9), (1.25, .7), (.5, .7), (0, .05), (-.5, .7), (-1.25, .7)], .2, VELOURS, (0, 2.1, .1), centre=(0, 1.2)); plat(A, [(-1.08, 1.74), (1.08, 1.74), (1.08, .86), (-1.08, .86)], .08, NACRE, (0, 2.1, .27), centre=(0, 1.3))
A = M['ampoule'] = Atelier(1412); b(A, .11, (0, 0, 0), '#ffffff', n=10)
# ---------- Mèche et bombe grognon ----------
A = M['meche'] = Atelier(1413); tb(A, [(0, 0, 0), (.16, .22, 0), (-.14, .5, 0), (.08, .8, 0)], .09, '#ff2f3f', 12, 7); lt(A, [(.26, -.14), (.24, .06), (.0005, .08)], NUIT, n=20)
A = M['bombe'] = Atelier(1414); b(A, .72, (0, .72, 0), '#4b3a78', n=34); lt(A, [(.28, 0), (.26, .2), (.0005, .22)], LAITON, (0, 1.36, 0), 22); tb(A, [(0, 1.5, 0), (.1, 1.72, 0), (.34, 1.82, 0)], .06, '#ffe0a8', 9, 5); b(A, .16, (-.3, 1.08, .42), '#9d8bd0', (1.3, .7, .5), 12, (0, 0, .5))
for s in (-1, 1): b(A, .17, (s * .24, .8, .62), '#ffffff', (1, 1.15, .5), 14); b(A, .08, (s * .2, .78, .71), NUIT, (1, 1, .6), 10); tb(A, [(s * .42, 1.08, .56), (s * .1, .94, .7)], .055, '#ff4d66', 8, 2)
tb(A, [(-.24, .42, .66), (0, .54, .72), (.24, .42, .66)], .05, '#ff4d66', 8, 4)
A = M['piece'] = Atelier(1415); lt(A, [(.0005, -.06), (.24, -.06), (.28, -.02), (.28, .02), (.24, .06), (.0005, .06)], LAITON, n=20, r=(PI / 2, 0, 0)); [tore(A, .17, .025, (0, 0, s * .06), '#fff0b8', 1, 18, (PI / 2, 0, 0)) for s in (-1, 1)]
A = M['couronne'] = Atelier(1416); tore(A, .3, .07, (0, .05, 0), LAITON, 1, 28); lt(A, [(.29, .02), (.33, .26), (.3, .26), (.26, .04)], LAITON, n=28); [lt(A, [(.09, 0), (.0005, .24)], LAITON, (math.sin(a) * .31, .22, math.cos(a) * .31), 9, 1) or b(A, .06, (math.sin(a) * .32, .47, math.cos(a) * .32), VELOURS, n=9) for a in np.arange(8) / 8 * TAU]; b(A, .26, (0, .16, 0), VELOURS, (1, .8, 1), 18)
A = M['bulle'] = Atelier(1417); b(A, .5, (0, 0, 0), '#ffffff', n=12)
# ---------- Cordon de velours, tout le long du tapis de départ ----------
A = M['cordon'] = Atelier(1418); XS = np.linspace(-8.7, 8.7, 8)
for i, x in enumerate(XS):
    lt(A, [(.26, 0), (.22, .1), (.07, .16), (.06, .92), (.14, .98), (.0005, 1.12)], LAITON, (x, 0, 0), 18, 2)
    if i: a = XS[i - 1]; tb(A, [(a, .92, 0), (a + .6, .66, 0), ((a + x) / 2, .54, 0), (x - .6, .66, 0), (x, .92, 0)], .085, VELOURS, 11, 5)
# ---------- Portes blindées de l'ouverture : deux battants, face vers +z ----------
for nom, s in (('porteg', -1), ('ported', 1)):
    A = M[nom] = Atelier(1419 + s); bx(A, 11, 13, .9, (s * 5.5, 4.5, 0), MENTHE, e=.2); bx(A, .5, 13, 1.2, (s * .27, 4.5, 0), LAITON, e=.14)
    for y in np.arange(7) * 1.7 - .8: bx(A, 9.6, 1.2, .3, (s * 5.7, y, .42), (MENTHEC, '#a9e9dc')[int(round((y + .8) / 1.7)) % 2], e=.13); [b(A, .15, (s * x, y, .62), LAITON, n=10) for x in (1.4, 4.2, 7.0, 9.8)]
    tb(A, [(s * math.sin(a) * 2.0, 4.5 + math.cos(a) * 2.0, .75) for a in np.linspace(.12, PI - .12, 19)], .24, LAITON, 12, 2); tb(A, [(s * math.sin(a) * 1.1, 4.5 + math.cos(a) * 1.1, .85) for a in np.linspace(.2, PI - .2, 13)], .15, BOIS1, 12, 2); [tb(A, [(s * .3, 4.5, .85), (s * math.sin(a) * 1.75, 4.5 + math.cos(a) * 1.75, .85)], .1, LAITON, 9, 2) for a in (PI / 4, PI / 2, 3 * PI / 4)]
# ---------- Plafond à caissons, vu seulement par la porte qui s'ouvre ----------
A = M['plafond'] = Atelier(1430); bx(A, 26, .6, 18, (0, 10.6, -.6), MENTHEC, e=.2); [bx(A, 26, .5, .5, (0, 10.1, z), BOIS1, e=.14) for z in np.linspace(-8, 7, 6)]; [bx(A, .5, .42, 17, (x, 10.1, -.6), BOIS2, e=.14) for x in np.linspace(-11, 11, 6)]; bx(A, 24, 2.4, .8, (0, 9.8, -9), MENTHEF, e=.15)
for x in (-6.6, -2.2, 2.2, 6.6): tb(A, [(x, 10.2, -3), (x, 9.3, -3)], .06, LAITON, 8, 2); b(A, .42, (x, 9.0, -3), '#fff1b0', n=20); lt(A, [(.5, 0), (.3, .25), (.0005, .32)], LAITON, (x, 9.15, -3), 24)
# ---------- Tirelires : le public, debout dans les niches du haut ----------
for k, c in enumerate(('#ff9fc0', '#ffb98a', '#c7a8ff')):
    A = M[f'cochon{k}'] = Atelier(1424 + k); b(A, .62, (0, .62, 0), c, (1, .95, 1.05), 26); b(A, .24, (0, .62, .62), mix(lin(c), lin('#ffffff'), .35), (1.1, .85, .6), 16); [b(A, .05, (s * .09, .62, .77), '#a83a62', (1, 1.4, .5), 8) for s in (-1, 1)]
    for s in (-1, 1): b(A, .12, (s * .24, .88, .5), '#ffffff', (1, 1.15, .5), 12); b(A, .062, (s * .22, .88, .565), NUIT, n=8); lt(A, [(.17, 0), (.13, .16), (.0005, .3)], c, (s * .32, 1.05, .12), 12, 2, (0, 0, -s * .45)); [b(A, .15, (s * .3, .08, z), c, (1, 1.1, 1), 12) for z in (-.28, .32)]
    bx(A, .36, .05, .1, (0, 1.2, 0), NUIT, e=.02); lt(A, [(.0005, -.03), (.2, -.03), (.2, .03), (.0005, .03)], LAITON, (0, 1.36, 0), 18, 1, (0, 0, PI / 2))

ESSAI = 'essai' in sys.argv; MAT = materials(); objs = []; Sc = cycles(48); N = 16 if ESSAI else 96
for i, (n, A) in enumerate(M.items()):
    for o in A.build(n, MAT): o.location = (i * 320, 0, 0); objs.append(o); o.visible_shadow = not o.name.endswith('lumiere')
for m in MAT.values(): n = m.node_tree.nodes['Principled BSDF'].inputs['Normal']; [m.node_tree.links.remove(l) for l in list(n.links)]
log('sommets', sum(len(o.data.vertices) for o in objs), {o.name: len(o.data.vertices) for o in objs if len(o.data.vertices) > 7000})
W = bpy.data.worlds.new('ciel'); Sc.world = W; W.use_nodes = True; bg = W.node_tree.nodes['Background']; bg.inputs[1].default_value = 1.05
nt = W.node_tree; tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange'); cr = nt.nodes.new('ShaderNodeValToRGB'); mr.inputs['From Min'].default_value = -1; e = cr.color_ramp.elements
e[0].position = .3; e[0].color = (*lin('#ffe0b8'), 1); e[1].position = .75; e[1].color = (*lin('#cfe4ff'), 1); nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], mr.inputs['Value']); nt.links.new(mr.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0])
so = sun((-12, 28, 18), '#fff0d2', 2.8); so.hide_render = True; cuire(objs, 'jourA', ('DIRECT', 'INDIRECT'), N); log('cuisson 1'); so.hide_render = False; bg.inputs[1].default_value = 0; cuire(objs, 'jourB', ('INDIRECT',), N); log('cuisson 2')
for o in objs:
    if 'lumiere' in o.name: continue
    me = o.data; me.color_attributes.new('jour', 'FLOAT_COLOR', 'POINT'); c = combler(me, lire(me, 'jourA') + lire(me, 'jourB'))
    if o.name.split('_')[0] in ('bulle', 'anneau', 'couronne', 'couvercle', 'couvercleor', 'coffreor', 'bombe', 'meche', 'piece', 'panneau', 'tapis', 'lingotseul'): m = c.mean(0); c = (c * .4 + m * .6).astype(np.float32)  # ils tournent : lumière presque égale partout
    me.color_attributes['jour'].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
exporter(objs, os.path.join(HERE, '..', 'public', 'brume3d', 'menteur'), ('jour',), nom=lambda o: o.name.rsplit('_', 1)[0]); log('exporté')
