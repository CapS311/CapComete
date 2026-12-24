# Arène du mini-jeu Pleine volée : un terrain de foot sur une île volante, un pélican qui centre, une pieuvre dans le but. Style pâte à modeler.
# blender -b --factory-startup --python volee.py -- cuire
# Repère : les joueurs sont en z = 0, le but en z = -17. Les îles et les ballons du ciel viennent du paquet dalles.
import os
_ici = os.path.dirname(os.path.abspath(__file__)); _lire = lambda n: open(os.path.join(_ici, n), encoding='utf8').read()
exec(_lire('pluie.py').split('\nM = {}\n')[0])
exec('def ile(' + _lire('dalles.py').split('\ndef ile(')[1].split('\ndef prairie(')[0].replace('(.17, .39, .6, .78)', '(.27, .44, .62, .79)'))  # grande île : blocs plus bas, pour ne pas percer l'herbe
ESSAI = 'essai' in sys.argv; NOIR2 = '#262a4d'; M = {}
RX, RZ, CZ = 21.0, 20.0, -9.5  # l'île : demi-largeur, demi-profondeur, milieu

# ---------- Le terrain : bandes tondues, lignes blanches, falaise dessous ----------
A = M['terrain'] = Atelier(201)
with A.at((0, -.2, CZ), 0, (1, 1, RZ / RX)): ile(A, RX, 17)
B0 = 2.9; k0 = int(-RZ / B0) - 1
for k in range(k0, -k0):
    a, b = max(-RZ * .95, k * B0), min(RZ * .95, (k + 1) * B0)
    if b <= a: continue
    larg = lambda z: RX * .955 * math.sqrt(max(0, 1 - (z / (RZ * .955)) ** 2))
    pt = lambda u, v: ((2 * u - 1) * larg(a + (b - a) * v), -.12 * ss(.82, 1, math.hypot((2 * u - 1) * larg(a + (b - a) * v) / RX, (a + (b - a) * v) / RZ)), CZ + a + (b - a) * v)
    A.grid('uni', pt, 60, 5, tint=('#86d84e', '#6cc63f')[k % 2], flip=True, jit=0)
ligne = lambda w, d, x, z, ry=0: A.box('uni', w, .05, d, (x, .02, z), (0, ry, 0), b=.02, seg=1, tint='#fffdf2', jit=0)
ligne(24, .22, 0, -17); [ligne(.22, 9.5, s * 11, -12.3) for s in (-1, 1)]; ligne(22.2, .22, 0, -7.6); [ligne(.22, 4.2, s * 9.2, -15) for s in (-1, 1)]; ligne(18.6, .22, 0, -12.9)
A.ball('uni', .3, (0, .02, -9.6), (1, .12, 1), 20, tint='#fffdf2', jit=0)
for i in range(22): t = -1.05 + 2.1 * i / 21; x, z = math.sin(t) * 5.2, -7.6 + (math.cos(t) - math.cos(1.05)) * 5.2; ligne(.54, .22, x, z, t)
for i in range(26): # touffes et fleurs au bord
    a = i / 26 * TAU + .1; x, z = math.sin(a) * RX * .9, CZ + math.cos(a) * RZ * .9
    if z > -1 and abs(x) < 14: continue
    (touffe(A, (x, -.05, z), .8, 5) if i % 2 else fleur(A, (x, -.05, z), .9, ('#ffffff', '#ff8fc0', '#ffd23f')[i % 3]))
for x, z, r in ((-18, -4, 1.0), (18.3, -13, 1.1), (-15.5, -21, 1.0), (16, -21.5, .9)): buisson(A, (x, -.1, z), r, '#ff8fc0')

# ---------- Tribune : quatre gradins, sièges de couleur, auvent rayé. Place du rang r : y = 0,8 (r + 1), z = -1,3 r ----------
A = M['tribune'] = Atelier(202); L = 12.6
for r in range(4):
    A.box('uni', L, .8 * (r + 1) + .3, 1.34, (0, .4 * (r + 1) - .15, -1.3 * r), b=.14, seg=3, tint=('#fff1d6', '#ffe2b0')[r % 2], jit=0)
    for i in range(9): A.box('uni', 1.1, .24, .8, ((i - 4) * 1.32, .8 * (r + 1) + .06, -1.3 * r - .05), b=.1, seg=2, tint=('#ff6f61', '#3f9fd8')[(i + r) % 2], jit=0)
A.box('uni', L + .5, 6.0, .5, (0, 2.9, -4.85), b=.2, seg=3, tint='#ff8a5c', jit=0); A.box('uni', L + .3, .9, .4, (0, .4, .8), b=.16, seg=3, tint='#3f9fd8', jit=0)
for i in range(6): A.prism('uni', ETOILE(.27), .08, (-5 + i * 2, .46, 1.02), tint='#ffd23f', jit=0)
for s in (-1, 1): A.tube('uni', [(s * 6.2, 0, .3), (s * 6.2, 6.9, .3)], .15, 12, 3, '#fff8ea', jit=0)
n = 12
for i in range(n):
    x = (i + .5 - n / 2) * (L + 1) / n; c = ('#ff6f61', '#fff8ea')[i % 2]; w = (L + 1) / n - .015
    for a, b in (((6.0, -5.1), (6.65, -2.2)), ((6.65, -2.2), (6.85, .7))): y, z = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2; A.box('uni', w, .2, math.hypot(b[0] - a[0], b[1] - a[1]) + .12, (x, y, z), (-math.atan2(b[0] - a[0], b[1] - a[1]), 0, 0), b=.08, seg=2, tint=c, jit=0)
    A.ball('uni', w * .52, (x, 6.72, .72), (1, .75, .3), 14, tint=c, jit=0)

# ---------- Le but géant : demi-largeur 7,6, hauteur 5,2 (le filet est fait par le jeu) ----------
A = M['but'] = Atelier(203); bw, bh = 7.6, 5.2
boudin(A, [(-bw, 0, 0), (-bw, bh, 0), (bw, bh, 0), (bw, 0, 0)][:2], .24, '#ffffff'); boudin(A, [(bw, 0, 0), (bw, bh, 0)], .24, '#ffffff'); boudin(A, [(-bw, bh, 0), (bw, bh, 0)], .24, '#ffffff')
for s in (-1, 1): boudin(A, [(s * bw, bh, 0), (s * bw, bh - .1, -1.5), (s * bw, .1, -3.2)], .1, '#dfe8f5'); boudin(A, [(s * bw, .1, 0), (s * bw, .1, -3.2)], .1, '#dfe8f5'); [A.lathe('uni', [(.25, -.2), (.275, -.16), (.275, .16), (.25, .2)], 18, (s * bw, y, 0), '#ff6f61', jit=0) for y in (.8, 1.9, 3.0, 4.1)]
boudin(A, [(-bw, .1, -3.2), (bw, .1, -3.2)], .1, '#dfe8f5')

# ---------- La pieuvre gardienne ----------
VI, VI2 = '#b06bff', '#d9b0ff'; A = M['pieuvre'] = Atelier(204)
A.ball('uni', 1.45, (0, 2.75, 0), (1, 1.08, .94), 34, tint=VI, jit=0); A.ball('uni', 1.15, (0, 1.5, .02), (1, .8, .95), 28, tint=VI, jit=0)
for s in (-1, 1):
    A.ball('uni', .46, (s * .52, 2.75, 1.08), (.9, 1.15, .6), 24, tint='#ffffff', jit=0); A.ball('uni', .22, (s * .46, 2.72, 1.33), (.9, 1.2, .5), 18, tint='#1c1a3a', jit=0); A.ball('uni', .075, (s * .46 + .07, 2.84, 1.43), n=10, tint='#ffffff', jit=0)
    A.tube('uni', [(s * .95, 3.5, .98), (s * .6, 3.45, 1.22), (s * .2, 3.26, 1.3)], [.07, .11, .07], 10, 5, '#5b2ea6', jit=0); A.ball('uni', .2, (s * 1.0, 2.2, .95), (1, .65, .5), 14, tint='#ff8fc8', jit=0)
A.tube('uni', [(-.42, 2.08, 1.27), (-.15, 1.95, 1.33), (.15, 1.95, 1.33), (.42, 2.1, 1.27)], [.05, .08, .08, .05], 10, 5, '#5b2ea6', jit=0)
for x, y, z, r in ((-.8, 3.8, .55, .2), (.3, 4.15, .5, .16), (.95, 3.75, .3, .22), (-1.25, 3.0, .3, .14), (1.3, 2.9, .35, .12)): A.ball('uni', r, (x, y, z), (1, .9, .7), 12, tint=VI2, jit=0)
A.lathe('uni', [(1.36, -.16), (1.42, -.1), (1.42, .1), (1.36, .16)], 36, (0, 3.45, -.02), '#ff6f61', s=(1, 1, .95), jit=0); A.ball('uni', .2, (0, 3.45, -1.38), n=12, tint='#ff6f61', jit=0); [A.box('uni', .16, .7, .08, (s * .16, 3.1, -1.45), (.2, 0, s * .3), b=.035, seg=2, tint='#ff6f61', jit=0) for s in (-1, 1)]
for i in range(8): # tentacules au sol
    a = i / 8 * TAU + .39; d = (math.sin(a), math.cos(a)); A.tube('uni', [(d[0] * .7, 1.2, d[1] * .7), (d[0] * 1.35, .45, d[1] * 1.25), (d[0] * 1.95, .2, d[1] * 1.6), (d[0] * 2.2 + d[1] * .25, .42, d[1] * 1.8 - d[0] * .2)], [.42, .34, .24, .12], 14, 5, VI, jit=0); [A.ball('uni', .1, (d[0] * q, h, d[1] * q * .9), (1, .7, 1), 10, tint=VI2, jit=0) for q, h in ((1.55, .5), (1.85, .42))]
A = M['tentacule'] = Atelier(205); T_ = [(0, 0, 0), (.9, .1, .1), (1.8, -.05, .2), (2.6, .25, .2)]; A.tube('uni', T_, [.36, .3, .24, .2], 16, 6, VI, jit=0); [A.ball('uni', .1, (x, y, .32), (1, 1, .5), 10, tint=VI2, jit=0) for x, y in ((.6, .06), (1.05, .05), (1.5, .0), (1.95, .02))]
A.lathe('uni', [(.22, -.13), (.3, -.1), (.3, .1), (.22, .13)], 18, (2.62, .27, .2), '#fff8ea', r=(0, 0, -PI / 2 + .3), jit=0); A.ball('uni', .46, (3.05, .42, .2), (1, 1, .62), 22, tint='#ffc234', jit=0); [A.ball('uni', .19, (3.05 + math.cos(a) * .55, .42 + math.sin(a) * .55, .22), (1, 1, .85), 14, tint='#ffc234', jit=0) for a in (-.75, -.1, .5, 1.1, 2.2)]

# ---------- Le pélican centreur, en morceaux articulés ----------
BL, OR2 = '#fffaf0', '#ff9a2e'; A = M['pelican'] = Atelier(206)
A.ball('uni', 1.15, (0, 1.95, -.1), (1, 1, 1.22), 34, tint=BL, jit=0); A.ball('uni', .6, (0, 2.05, -1.3), (.8, .55, 1.1), 20, (-.45, 0, 0), tint=BL, jit=0); [A.ball('uni', .2, (s * .25, 2.35, -1.9), (.8, .45, 1.5), 12, (-.6, s * .3, 0), tint='#4a5a8a', jit=0) for s in (-1, 0, 1)]
A.tube('uni', [(0, 2.3, .65), (0, 2.95, 1.0), (0, 3.55, .85), (0, 3.95, .85)], [.62, .42, .36, .38], 20, 6, BL, jit=0)
A.lathe('uni', [(.4 + math.cos(a) * .15, math.sin(a) * .19) for a in np.linspace(-PI, PI, 13)], 28, (0, 3.02, .97), '#ff5f57', r=(.1, 0, 0), jit=0); A.box('uni', .36, 1.1, .15, (.34, 2.4, 1.32), (-.12, 0, .15), b=.06, seg=2, tint='#ff5f57', jit=0); [A.box('uni', .38, .16, .17, (.34 + (2.4 - y) * .15, y, 1.36 - (y - 2.4) * .12), (-.12, 0, .15), b=.05, seg=2, tint='#ffd23f', jit=0) for y in (2.0, 2.35, 2.7)]
for s in (-1, 1):
    A.tube('uni', [(s * .45, 1.1, 0), (s * .47, .55, -.08), (s * .47, .14, .02)], .13, 12, 4, OR2, jit=0); A.ball('uni', .15, (s * .47, .58, -.08), n=12, tint=OR2, jit=0)
    for t in (-.45, 0, .45): A.ball('uni', .17, (s * .47 + math.sin(t) * .4, .1, .12 + math.cos(t) * .42), (.8, .5, 1.9), 12, (0, t, 0), tint=OR2, jit=0)
    A.ball('uni', .4, (s * .47, .08, .36), (.95, .2, .95), 14, tint='#ffb35c', jit=0)
A = M['pelican.tete'] = Atelier(207) # pivot au sommet du cou
A.ball('uni', .56, (0, .1, .05), (1, .98, 1.08), 28, tint=BL, jit=0); [A.tube('uni', [(x, .5, -.35), (x * 1.6, .8, -.6), (x * 2.2, .82, -.95)], [.1, .08, .03], 10, 5, BL, jit=0) for x in (-.16, 0, .16)]
for s in (-1, 1): A.ball('uni', .2, (s * .36, .25, .38), (.7, 1.15, .8), 18, tint='#ffffff', jit=0); A.ball('uni', .3, (s * .33, .22, .32), (.7, 1, .8), 18, tint='#ffd9b0', jit=0); A.ball('uni', .1, (s * .44, .26, .52), (.7, 1.2, .7), 14, tint='#1c1a3a', jit=0); A.tube('uni', [(s * .22, .56, .5), (s * .5, .5, .42)], .05, 8, 2, '#4a5a8a', jit=0)
A.ball('uni', 1, (0, -.02, 1.5), (.38, .13, 1.2), 28, tint=OR2, jit=0); A.ball('uni', .16, (0, -.1, 2.62), (.9, 1.2, 1), 14, tint='#ff7a2e', jit=0); A.ball('uni', 1, (0, .07, 1.35), (.1, .1, 1.05), 16, tint='#ffc27a', jit=0)
A = M['pelican.poche'] = Atelier(208); A.ball('uni', 1, (0, -.24, 1.12), (.42, .42, 1.08), 30, tint='#ffbf4a', jit=0); A.tube('uni', [(-.36, -.06, .35), (-.36, -.05, 1.4), (0, -.04, 2.35), (.36, -.05, 1.4), (.36, -.06, .35)], .07, 10, 5, OR2, jit=0) # pivot au même endroit
A = M['pelican.aile'] = Atelier(209); A.ball('uni', 1, (.05, -.55, -.1), (.2, .82, .62), 24, tint='#f1ecff', jit=0); [A.ball('uni', 1, (.08, -1.0 - .16 * i, -.55 + .3 * i), (.12, .55, .2), 14, (.35 - i * .2, 0, 0), tint=('#4a5a8a', '#5d6fa3', '#7d8fc4')[i], jit=0) for i in range(3)] # pivot à l'épaule

# ---------- Le public, l'arbitre, la baraque, le tableau ----------
A = M['gens'] = Atelier(210); A.ball('uni', .44, (0, .46, 0), (1, 1.12, .92), 20, tint='#ffffff', jit=0); [A.ball('uni', .13, (s * .42, .48, .1), (.7, 1.4, .8), 10, (0, 0, s * .5), tint='#ffffff', jit=0) for s in (-1, 1)]; [A.ball('uni', .1, (s * .22, .93, 0), (1, 1.3, .7), 10, tint='#ffffff', jit=0) for s in (-1, 1)]
A = M['yeux'] = Atelier(211)
for s in (-1, 1): A.ball('uni', .125, (s * .16, .6, .345), (.9, 1.15, .6), 12, tint='#ffffff', jit=0); A.ball('uni', .06, (s * .15, .6, .41), (.9, 1.2, .6), 8, tint='#1c1a3a', jit=0)
A.ball('uni', .11, (0, .4, .385), (1.2, .8, .4), 10, tint='#8e2f4a', jit=0)
A = M['arbitre'] = Atelier(212); A.ball('uni', .72, (0, .85, 0), (1, 1.15, .9), 28, tint=NOIR2, jit=0); A.ball('uni', .58, (0, .78, .2), (.95, 1.12, .85), 24, tint='#ffffff', jit=0); A.ball('uni', .5, (0, 1.75, 0), n=26, tint=NOIR2, jit=0); [A.ball('uni', .27, (s * .17, 1.72, .28), (.9, 1.1, .75), 16, tint='#ffffff', jit=0) for s in (-1, 1)]; [A.ball('uni', .075, (s * .17, 1.8, .47), (.9, 1.3, .6), 10, tint='#1c1a3a', jit=0) for s in (-1, 1)]
A.ball('uni', .16, (0, 1.62, .5), (1.1, .6, 1.2), 14, tint=OR2, jit=0); A.box('uni', .14, .14, .3, (0, 1.58, .74), b=.05, seg=2, tint='#ffd23f', jit=0); A.ball('uni', .13, (0, 1.53, .9), n=12, tint='#ffd23f', jit=0)
for s in (-1, 1): A.ball('uni', .3, (s * .26, .08, .2), (.8, .35, 1.2), 14, tint=OR2, jit=0); A.ball('uni', .5, (s * .74, .95, 0), (.22, 1, .55), 16, (0, 0, s * .35), tint=NOIR2, jit=0)
A.ball('uni', .46, (0, 1.98, -.04), (1.05, .5, 1.05), 20, tint='#ff5f57', jit=0); A.ball('uni', .3, (0, 1.95, .42), (1.2, .16, .9), 14, tint='#ff5f57', jit=0)
A = M['baraque'] = Atelier(213); A.box('uni', 4.4, 1.5, 2.4, (0, .75, 0), b=.18, seg=3, tint='#ff6f61', jit=0); A.box('uni', 4.8, .26, 2.9, (0, 1.55, .1), b=.1, seg=3, tint='#fff8ea', jit=0); A.box('uni', 4.2, 2.2, .3, (0, 2.6, -1.0), b=.12, seg=3, tint='#ffd98a', jit=0)
for i in range(6): A.box('uni', .55, 1.2, .1, (-1.85 + i * .74, .75, 1.2), b=.04, seg=2, tint='#fff8ea' if i % 2 else '#ffc234', jit=0)
for s in (-1, 1): A.tube('uni', [(s * 2.1, 1.5, 1.2), (s * 2.1, 3.9, 1.2)], .1, 10, 2, '#fff8ea', jit=0)
for i in range(8): c = ('#ffc234', '#fff8ea')[i % 2]; x = (i - 3.5) * .62; A.box('uni', .6, .18, 2.9, (x, 3.95, .2), (.2, 0, 0), b=.07, seg=2, tint=c, jit=0); A.ball('uni', .31, (x, 3.66, 1.62), (1, .75, .3), 14, tint=c, jit=0)
with A.at((0, 4.1, -.2)):
    A.grid('uni', lambda u, v: (math.sin(u * TAU) * (.75 + .35 * v), v * 1.7, math.cos(u * TAU) * (.5 + .25 * v)), 28, 8, tint='#ff5f57', jit=0); A.box('uni', 1.2, .1, .8, (0, 1.2, 0), b=.04, seg=1, tint='#c43d3a', jit=0)
    for i in range(15): A.box('uni', .24, 1.7, .24, (-.72 + (i % 5) * .36, 1.75 + .28 * math.sin(i * 2.3), -.36 + (i // 5) * .36), (.12 * math.sin(i), 0, -.16 * ((i % 5) - 2) * .8), b=.06, seg=2, tint=('#ffd23f', '#ffc21f', '#ffe06a')[i % 3], jit=0)
[A.lathe('uni', [(.0005, 0), (.13, 0), (.13, .4), (.05, .62), (.0005, .64)], 14, (x, 1.68, .9), c, sub=2, jit=0) for x, c in ((-1.6, '#ff3f3a'), (-1.25, '#ffd23f'))]
A = M['tableau'] = Atelier(214); [A.tube('uni', [(s * 2.6, -3.5, -.3), (s * 2.6, 1, -.3)], .24, 12, 2, '#fff8ea', jit=0) for s in (-1, 1)]; A.box('uni', 8.6, 4.2, .7, (0, 2.6, -.1), b=.3, seg=3, tint='#3f6fd8', jit=0); A.box('uni', 7.9, 3.5, .2, (0, 2.6, .22), b=.09, seg=2, tint=NOIR2, jit=0)
for i in range(16): t = i / 16 * TAU; x = max(-1, min(1, math.cos(t) * 1.35)) * 4.12; y = 2.6 + max(-1, min(1, math.sin(t) * 1.35)) * 1.92; A.ball('lumiere', .15, (x, y, .3), n=12, tint=('#ffe788', '#ffb0a0')[i % 2], jit=0)
A.ball('uni', .5, (0, 5.0, 0), n=20, tint=OR, jit=0); A.prism('uni', ETOILE(.95), .3, (0, 5.4, 0), tint=OR, jit=0)
A = M['fanion'] = Atelier(215); A.tube('uni', [(0, -.1, 0), (0, 2.4, 0)], .07, 10, 2, '#fff8ea', jit=0); A.ball('uni', .11, (0, 2.42, 0), n=12, tint=OR, jit=0); A.prism('uni', [(0, -.72), (1.0, -.36), (0, 0)], .07, (.05, 2.3, 0), tint='#ff6f61', jit=0)
# ---------- La coupe du vainqueur ----------
A = M['coupe'] = Atelier(216); A.lathe('uni', [(.0005, 0), (.6, 0), (.6, .3), (.0005, .3)], 32, tint='#3b3768', jit=0); A.lathe('metal', [(.0005, .3), (.42, .3), (.16, .55), (.13, .8), (.4, 1.05), (.68, 1.5), (.76, 2.05), (.8, 2.1), (.74, 2.12), (.6, 1.55), (.0005, 1.2)], 40, tint='#ffc52e', sub=3, jit=0)
for s in (-1, 1): A.tube('metal', [(s * .7, 1.95, 0), (s * 1.12, 1.95, 0), (s * 1.15, 1.45, 0), (s * .52, 1.2, 0)], .08, 12, 6, '#ffc52e', jit=0)
A.prism('uni', ETOILE(.32), .12, (0, 1.65, .72), (-.25, 0, 0), tint='#ff6f61', jit=0)

MAT = materials(); objs = []; Sc = cycles(48)
for i, (n, A) in enumerate(M.items()):
    for o in A.build(n, MAT): o.location = (i * 110, 0, 0); objs.append(o)
for m in MAT.values(): n = m.node_tree.nodes['Principled BSDF'].inputs['Normal']; [m.node_tree.links.remove(l) for l in list(n.links)]
log('sommets', sum(len(o.data.vertices) for o in objs), {o.name: len(o.data.vertices) for o in objs})
W = bpy.data.worlds.new('ciel'); Sc.world = W; W.use_nodes = True; bg = W.node_tree.nodes['Background']; bg.inputs[1].default_value = 1.1
nt = W.node_tree; tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange'); cr = nt.nodes.new('ShaderNodeValToRGB'); mr.inputs['From Min'].default_value = -1; e = cr.color_ramp.elements
e[0].position = .3; e[0].color = (*lin('#9fc0f4'), 1); e[1].position = .7; e[1].color = (*lin('#f2f6ff'), 1); nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], mr.inputs['Value']); nt.links.new(mr.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0])
MAT['lumiere'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 0; Q_ = 24 if ESSAI else 224
so = sun((14, 30, 16), '#fff0d0', 3.4); so.hide_render = True; cuire(objs, 'jourA', ('DIRECT', 'INDIRECT'), Q_); so.hide_render = False; bg.inputs[1].default_value = 0; cuire(objs, 'jourB', ('INDIRECT',), Q_)
for o in objs:
    if 'lumiere' in o.name: continue
    me = o.data; me.color_attributes.new('jour', 'FLOAT_COLOR', 'POINT'); c = combler(me, lire(me, 'jourA') + lire(me, 'jourB'))
    if o.name.rsplit('_', 1)[0] in ('tentacule', 'pelican.aile', 'coupe'): c = np.tile(c.mean(0), (len(c), 1)).astype(np.float32)  # ils tournent : lumière égale partout
    me.color_attributes['jour'].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
exporter(objs, os.path.join(HERE, '..', 'public', 'brume3d', 'volee'), ('jour',), nom=lambda o: o.name.rsplit('_', 1)[0]); log('exporté')
