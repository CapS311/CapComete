# Arène du mini-jeu Vent de face : une langue de sable entre deux eaux, cabines, palmiers, poste de sauveteur et bazar de vacances. Style pâte à modeler.
# blender -b --factory-startup --python plage.py -- cuire
# Repère : les serviettes sont autour de (0, 0), la mer commence vers z = 6, du côté de la caméra. MER et relief() sont repris dans public/js/arenes/vent.js.
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pluie.py'), encoding='utf8').read().split('\nM = {}\n')[0])
SABLE, SOMBRE, CLAIR = lin('#ffe0a0'), lin('#d9a566'), lin('#fff0c4')
def relief(x, z):
    dune = ss(-9, -15, z) * (1 - ss(-19, -27, z)) * (1.0 + .7 * math.sin(x * .35 + 1) + .35 * math.sin(x * .83))
    return dune - 1.7 * ss(4.8, 10.5, z) - 3.2 * ss(-21, -31, z) - 3.4 * ss(-25, -36, x) - 3.4 * ss(30, 42, x)
sol = lambda x, z, dy=0: (x, relief(x, z) + dy, z)
M = {}
# ---------- Le sable : fin au milieu, mouillé au bord ----------
A = M['plage'] = Atelier(91); et = lambda u, a, b, k: (a if u < .5 else b) * abs(2 * u - 1) ** k
def pt(u, v): x = et(u, -46, 46, 1.55); z = -3 + et(v, -31, 14, 1.35); r = .035 * math.sin(z * 2.3 + math.sin(x * .7) * 1.2) * ss(4.6, 6, abs(x) * .5 + abs(z + .5) * .7); return (x, relief(x, z) + r + .05 * bruit(x * .5, 0, z * .5) * ss(3, 6, abs(z) + abs(x) * .3), z)
def ton(u, v):
    x, y, z = pt(u, v); c = SABLE + (CLAIR - SABLE) * min(1, max(0, .5 + bruit(x * .22, 3, z * .3) * 1.4)) * .7; return c + (SOMBRE - c) * ss(-.12, -.34, y)
A.grid('uni', pt, 150, 120, col=ton, flip=True, jit=0)
for i in range(70): # galets, coquillages et étoiles de mer éparpillés
    x, z = A.r.uniform(-20, 20), A.r.uniform(-12, 5.4)
    if abs(x) < 8.6 and -4.6 < z < 4.4: continue
    p = sol(x, z, .03)
    if i % 5 == 0: A.prism('uni', ETOILE(.3, .5), .1, p, (-PI / 2, 0, i), tint=('#ff8a5c', '#ff6f86')[i % 2], jit=0)
    elif i % 3 == 0: A.ball('uni', .17, p, (1.2, .5, 1), 12, (0, i, 0), tint=('#ffd9e4', '#fff4e4', '#ffc9a8')[i % 4 % 3], jit=0)
    else: A.ball('uni', .1 + .1 * A.r.random(), p, (1.3, .6, 1), 12, (0, i, 0), tint=('#d8c4b0', '#c9b0d8', '#efdcc4')[i % 3], jit=0)
for i in range(46): # herbes sur la dune
    x, z = A.r.uniform(-26, 30), A.r.uniform(-20, -12.5); touffe(A, sol(x, z, -.05), A.r.uniform(.9, 1.6), 6)
for x, z, r in ((-17, -13.5, 1.2), (18.5, -14.5, 1.3), (6.5, -15.5, 1.0), (-7, -16, 1.1)): buisson(A, sol(x, z, -.1), r, '#ff8fc0')

# ---------- Cabines de plage rayées ----------
def cabine(nom, seed, c, c2):
    A = M[nom] = Atelier(seed); w, d, h = 2.7, 2.5, 2.9
    A.box('uni', w + .5, .3, d + .7, (0, .12, .1), b=.12, seg=3, tint=BOISC, jit=0); [A.box('uni', .22, .5, .22, (s * 1.3, -.2, z), b=.06, seg=2, tint=BOISM, jit=0) for s in (-1, 1) for z in (-1.2, 1.3)]
    n = 7
    for i in range(n): x = -w / 2 + (i + .5) * w / n; t = c if i % 2 == 0 else '#fff8ea'; q = h + (1 - abs(x) / (w / 2)) * 1.15; [A.box('uni', w / n - .012, q, .16, (x, .25 + q / 2, s * d / 2), b=.06, seg=2, tint=t, jit=0) for s in (-1, 1)]
    for s in (-1, 1): [A.box('uni', .16, h, d / 6 - .012, (s * w / 2, .25 + h / 2, -d / 2 + (i + .5) * d / 6), b=.06, seg=2, tint=c if i % 2 == 0 else '#fff8ea', jit=0) for i in range(6)]
    for s in (-1, 1): A.box('uni', 2.1, .24, d + .9, (s * .82, h + .87, 0), (0, 0, -s * .7), b=.1, seg=3, tint=c2, jit=0)
    A.box('uni', .34, .3, d + 1.0, (0, h + 1.52, 0), b=.13, seg=3, tint='#fff8ea', jit=0)
    A.box('uni', 1.2, 2.2, .14, (0, 1.35, d / 2 + .08), b=.07, seg=3, tint=c2, jit=0); A.ball('uni', .09, (.4, 1.3, d / 2 + .2), n=12, tint=OR, jit=0); A.lathe('uni', [(.26 + math.cos(a) * .06, math.sin(a) * .06) for a in np.linspace(-PI, PI, 9)], 20, (0, 1.95, d / 2 + .16), '#fff8ea', r=(PI / 2, 0, 0), jit=0); A.ball('uni', .24, (0, 1.95, d / 2 + .13), (1, 1, .2), 16, tint='#8fe0ff', jit=0)
cabine('cabine_a', 92, '#ff6f61', '#3f9fd8'); cabine('cabine_b', 93, '#3f9fd8', '#ffc234'); cabine('cabine_c', 94, '#ffc234', '#ff6f86')
A = M['palmier'] = Atelier(95); palmier(A, (0, 0, 0), 1.45, 0)
A = M['parasol'] = Atelier(96)
A.tube('uni', [(0, -.3, 0), (0, 2.75, 0)], .075, 12, 3, CREME, jit=0); raye(A, [(1.95, 2.0), (1.75, 2.34), (1.2, 2.74), (.6, 2.96), (.0005, 3.05)], 64, 4, [lin('#ff6f61'), lin('#fff4de')], .02, 16); raye(A, [(.0005, 2.98), (.6, 2.9), (1.2, 2.68), (1.75, 2.28), (1.95, 1.96)], 64, 4, [lin('#e85a4e'), lin('#f0e0c8')], .02, 16); A.ball('uni', .13, (0, 3.1, 0), n=12, tint=OR, jit=0)
# ---------- Le poste de sauveteur ----------
A = M['poste'] = Atelier(97)
for x in (-1, 1):
    for z in (-1, 1): A.tube('uni', [(x * 1.35, -.4, z * 1.2), (x * 1.0, 2.7, z * .85)], .13, 12, 3, '#fff8ea', jit=0)
    A.tube('uni', [(x * 1.25, .8, 1.1), (x * 1.08, 2.0, -.9)], .08, 10, 3, '#ff6f61', jit=0)
A.box('uni', 2.7, .26, 2.5, (0, 2.75, 0), b=.11, seg=3, tint='#ff6f61', jit=0); A.box('uni', 1.5, .2, 1.1, (0, 3.45, -.1), b=.09, seg=3, tint='#fff8ea', jit=0); A.box('uni', 1.5, 1.5, .2, (0, 4.1, -.7), (-.15, 0, 0), b=.09, seg=3, tint='#fff8ea', jit=0); [A.box('uni', .16, .8, 1.1, (s * .72, 3.2, -.1), b=.07, seg=2, tint='#ff6f61', jit=0) for s in (-1, 1)]
for s in (-1, 1): A.tube('uni', [(s * .9, 2.8, -1.0), (s * .9, 5.6, -1.0)], .08, 10, 3, BOISC, jit=0)
A.box('uni', 2.7, .18, 2.2, (0, 5.7, -.3), (.12, 0, 0), b=.08, seg=3, tint='#3f9fd8', jit=0); [A.box('uni', .9, .1, .16, (0, .5 + i * .52, 1.42 - i * .1), b=.045, seg=2, tint=BOISC, jit=0) for i in range(5)]; [A.tube('uni', [(s * .48, -.2, 1.55), (s * .48, 2.85, .98)], .07, 10, 3, BOISC, jit=0) for s in (-1, 1)]
A.lathe('uni', [(.42 + math.cos(a) * .15, math.sin(a) * .13) for a in np.linspace(-PI, PI, 11)], 28, (1.2, 1.8, 1.25), '#ff7a3d', r=(PI / 2, 0, .1), jit=0)
# ---------- Le bazar ----------
A = M['glaciere'] = Atelier(98); A.box('uni', 1.5, .85, .95, (0, .42, 0), b=.16, seg=3, tint='#3f9fd8', jit=0); A.box('uni', 1.56, .2, 1.0, (0, .82, 0), b=.09, seg=3, tint='#fff8ea', jit=0); A.box('uni', 1.3, .1, .75, (0, .9, 0), b=.04, seg=2, tint='#d8f4ff', jit=0)
for i in range(12): A.box('uni', .22, .2, .22, (-.5 + (i % 6) * .2, .96, -.2 + (i // 6) * .36), (i, i * 2, 0), b=.05, seg=2, tint='#e8faff', jit=0)
for x, c in ((-.42, '#ff6f61'), (0, '#4fcfa0'), (.4, '#ffc234')): A.lathe('uni', [(.0005, 0), (.12, 0), (.12, .4), (.05, .55), (.05, .7), (.0005, .7)], 16, (x, .8, .05), c, sub=2, r=(.15, 0, x * .4), jit=0)
A = M['radio'] = Atelier(99); A.box('uni', 1.7, .85, .5, (0, .45, 0), b=.15, seg=3, tint='#ff6f86', jit=0); A.box('uni', .62, .3, .1, (0, .62, .24), b=.04, seg=2, tint='#3b3768', jit=0); A.tube('uni', [(-.7, .8, 0), (-.6, 1.15, 0), (.6, 1.15, 0), (.7, .8, 0)], .055, 10, 4, '#fff8ea', jit=0)
for s in (-1, 1): A.lathe('uni', [(.0005, .06), (.14, .04), (.24, -.02), (.29, .04), (.3, 0), (.0005, -.05)], 24, (s * .52, .42, .26), '#3b3768', r=(PI / 2, 0, 0), jit=0); A.ball('uni', .1, (s * .52, .42, .3), (1, 1, .5), 14, tint=OR, jit=0)
[A.ball('uni', .055, (-.2 + i * .13, .33, .26), n=10, tint=(OR, '#4fcfc4', '#fff8ea', '#ff9f43')[i], jit=0) for i in range(4)]
A = M['chateau'] = Atelier(100); Q = ('#f2c47c', '#e9b468')
A.box('uni', 2.5, .6, 2.1, (0, .2, 0), b=.2, seg=3, tint=Q[1], jit=0); A.box('uni', 1.3, 1.1, 1.1, (0, .8, 0), b=.12, seg=3, tint=Q[0], jit=0)
for x in (-1, 1):
    for z in (-1, 1): A.lathe('uni', [(.42, 0), (.36, .9), (.44, 1.0), (.44, 1.2), (.0005, 1.2)], 20, (x * 1.0, .2, z * .8), Q[0], jit=0); [A.box('uni', .17, .2, .17, (x * 1.0 + math.sin(a) * .34, 1.48, z * .8 + math.cos(a) * .34), (0, a, 0), b=.05, seg=2, tint=Q[1], jit=0) for a in np.arange(6) / 6 * TAU]
A.lathe('uni', [(.45, 0), (.36, .9), (.0005, 1.5)], 20, (0, 1.3, 0), Q[1], jit=0); A.tube('uni', [(0, 2.6, 0), (0, 3.4, 0)], .035, 8, 2, BOISM, jit=0); A.prism('uni', [(0, 0), (.6, -.2), (0, -.42)], .05, (0, 3.38, 0), tint='#ff6f61', jit=0); A.ball('uni', .25, (0, .42, 1.0), (1, 1.4, .3), 16, tint='#a8743c', jit=0)
A = M['seau'] = Atelier(101); A.lathe('uni', [(.0005, 0), (.3, 0), (.42, .66), (.46, .7), (.46, .77), (.36, .74), (.3, .3), (.0005, .3)], 26, tint='#4fcfa0', jit=0); A.tube('uni', [(math.cos(a) * .44, .74 + math.sin(a) * .42, 0) for a in np.linspace(0, PI, 9)], .03, 8, 2, '#fff8ea', jit=0)
with A.at((.95, .1, .25), .6, 1, PI / 2 - .15): A.tube('uni', [(0, 0, 0), (0, .7, 0)], .06, 10, 2, '#ffc234', jit=0); A.box('uni', .36, .5, .08, (0, .95, 0), b=.035, seg=2, tint='#ffc234', jit=0)
def surf(nom, seed, c, c2):
    A = M[nom] = Atelier(seed); A.ball('uni', 1, (0, 1.55, 0), (.42, 1.75, .085), 30, tint=c, jit=0); A.ball('uni', 1, (0, 1.55, 0), (.13, 1.72, .1), 22, tint='#fff8ea', jit=0); A.ball('uni', 1, (0, 2.35, 0), (.33, .22, .098), 20, tint=c2, jit=0)
surf('surf_a', 102, '#ff8a3d', '#3f9fd8'); surf('surf_b', 103, '#4fcfc4', '#ff6f86')
A = M['ballon'] = Atelier(104); n = 36; m = 18; V = [(math.sin(j / m * PI) * math.sin(i / n * TAU) * .5, math.cos(j / m * PI) * .5, math.sin(j / m * PI) * math.cos(i / n * TAU) * .5) for j in range(m + 1) for i in range(n)]
A.add('uni', V, [[j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n] for j in range(m) for i in range(n)], np.array([lin(('#ff5f57', '#fff8ea', '#3f9fd8', '#fff8ea', '#ffc234', '#fff8ea')[i * 6 // n]) for j in range(m + 1) for i in range(n)]), jit=0)
A = M['crabe'] = Atelier(105); R_ = '#ff5f4a'; A.ball('uni', .34, (0, .26, 0), (1.25, .7, .95), 22, tint=R_, jit=0)
for s in (-1, 1):
    A.tube('uni', [(s * .12, .4, .2), (s * .14, .62, .24)], .03, 8, 2, R_, jit=0); A.ball('uni', .085, (s * .14, .66, .25), n=14, tint='#ffffff', jit=0); A.ball('uni', .045, (s * .13, .67, .32), n=10, tint='#1c1a3a', jit=0)
    A.tube('uni', [(s * .36, .28, .12), (s * .58, .34, .26), (s * .56, .5, .36)], [.06, .06, .05], 10, 4, R_, jit=0); A.ball('uni', .15, (s * .55, .58, .4), (.8, 1.1, .7), 14, tint='#ff7a5c', jit=0); A.ball('uni', .07, (s * .47, .72, .42), (.7, 1.3, .7), 10, tint=R_, jit=0)
    [A.tube('uni', [(s * .3, .2, z), (s * .55, .26, z * 1.4), (s * .66, .02, z * 1.6)], [.045, .04, .02], 8, 4, '#e84c3a', jit=0) for z in (-.2, -.05, .1)]
A = M['mat'] = Atelier(106); A.lathe('uni', [(.0005, -.2), (.34, -.2), (.3, .18), (.14, .3), (.0005, .3)], 20, tint='#fff8ea', sub=2, jit=0); A.tube('uni', [(0, 0, 0), (0, 5.4, 0)], .085, 12, 4, '#fff8ea', jit=0); A.ball('uni', .16, (0, 5.45, 0), n=14, tint=OR, jit=0); [A.lathe('uni', [(.086, -.14), (.1, -.12), (.1, .12), (.086, .14)], 14, (0, y, 0), '#ff6f61', jit=0) for y in (1.2, 2.4, 3.6)]
# ---------- Serviettes : fond blanc teinté par le jeu, rayures à part ----------
def drap(A, x0, x1, y, c): A.grid('uni', lambda u, v: (x0 + (x1 - x0) * u, y + .018 * math.sin(v * 19 + u * 2) * (1 if .02 < v < .98 else .3), -1.55 + 3.1 * v), 6, 34, tint=c, flip=True, jit=0)
A = M['serviette'] = Atelier(107); A.box('uni', 1.66, .09, 3.14, (0, .045, 0), b=.04, seg=2, tint='#ffffff', jit=0); drap(A, -.82, .82, .1, '#ffffff'); A.lathe('uni', [(.0005, -.55), (.17, -.55), (.2, -.48), (.2, .48), (.17, .55), (.0005, .55)], 20, (0, .22, -.98), '#ffffff', r=(0, 0, PI / 2), jit=0)
A = M['raies'] = Atelier(108); [A.box('uni', 1.69, .035, .16, (0, .115, z), b=.015, seg=1, tint='#fff8ea', jit=0) for z in (-1.42, .45, .85, 1.42)]; [A.tube('uni', [(x, .05, s * 1.55), (x + .02, .04, s * 1.7)], .022, 6, 2, '#fff8ea', jit=0) for x in np.linspace(-.78, .78, 15) for s in (-1, 1)]; [A.lathe('uni', [(.201, -.05), (.21, 0), (.201, .05)], 20, (x, .22, -.98), '#fff8ea', r=(0, 0, PI / 2), jit=0) for x in (-.32, .32)]
# ---------- Au large ----------
A = M['voilier'] = Atelier(109); L = 2.4; lg = lambda s: .85 * (1 - max(0, s) ** 2.4) ** .8 * (1 - .25 * max(0, -s) ** 2) + .01
[A.grid('uni', lambda u, v: ((2 * u - 1) * L * (.85 + .15 * abs(2 * v - 1)), -.35 + 1.15 * abs(2 * v - 1) ** 1.6, math.copysign(lg(2 * u - 1) * abs(2 * v - 1) ** .5, 2 * v - 1)), 24, 24, col=lambda u, v: lin('#ff6f61') if abs(2 * v - 1) > .8 else lin('#fff8ea'), flip=q, jit=0) for q in (False, True)]
A.box('uni', L * 1.8, .1, 1.35, (-.1, .62, 0), b=.04, seg=2, tint=BOISC, jit=0); A.tube('uni', [(.1, .4, 0), (.1, 5.4, 0)], .07, 10, 3, BOISM, jit=0); [A.grid('uni', lambda u, v: (.0 - 2.0 * u * (1 - v), 1.1 + v * 4.1, .3 * math.sin(u * PI) * (1 - v)), 10, 12, col=lambda u, v: lin('#fff8ea') if int(v * 8) % 2 else lin('#ffc234'), flip=q, jit=0) for q in (False, True)]; [A.grid('uni', lambda u, v: (.2 + 1.9 * u * (1 - v), 1.0 + v * 3.7, .25 * math.sin(u * PI) * (1 - v)), 8, 10, tint='#3f9fd8', flip=q, jit=0) for q in (False, True)]
A = M['ile'] = Atelier(110); A.lathe('uni', [(6.4, -.9), (5.6, -.1), (4.4, .5), (2.4, .95), (.0005, 1.05)], 48, tint='#ffe3a8', sub=3, wob=.12, jit=0); pierres(A, [(1.6, 1.4, -.8, 2.8, 2.6, 2.4, .4, .05), (-1.4, 1.1, -1.0, 2.2, 2.0, 2.0, -.3, 0)]); coussins(A, [(1.6, 2.7, -.8, 1.3), (-1.4, 2.1, -1.0, 1.0)]); palmier(A, (-2.4, .8, .6), 1.4, 2.8); palmier(A, (2.8, .6, 1.0), 1.2, .3)
A = M['canard'] = Atelier(111); J = '#ffd23f'; A.lathe('uni', [(.72 + math.cos(a) * .3, .12 + math.sin(a) * .28) for a in np.linspace(-PI, PI, 13)], 36, tint=J, jit=0); A.tube('uni', [(0, .2, .85), (0, .75, 1.0), (0, 1.05, 1.0)], [.26, .2, .2], 16, 5, J, jit=0); A.ball('uni', .34, (0, 1.2, 1.02), n=24, tint=J, jit=0); A.ball('uni', .17, (0, 1.12, 1.38), (1.1, .5, 1.1), 16, tint='#ff8a3d', jit=0); [A.ball('uni', .06, (s * .18, 1.3, 1.28), n=12, tint='#1c1a3a', jit=0) for s in (-1, 1)]; A.ball('uni', .24, (0, .38, -.95), (.8, 1.2, .8), 14, (-.5, 0, 0), tint=J, jit=0)
A = M['mouette'] = Atelier(112); A.tube('uni', [(0, 0, -.55), (0, .02, -.2), (0, .05, .2), (0, .12, .5)], [.05, .17, .2, .13], 16, 5, '#ffffff', jit=0); A.ball('uni', .17, (0, .18, .6), n=18, tint='#ffffff', jit=0); A.lathe('uni', [(.0005, .22), (.055, 0), (.0005, -.02)], 12, (0, .16, .74), '#ff9f2e', r=(PI / 2, 0, 0), jit=0); [A.ball('uni', .03, (s * .11, .23, .7), n=8, tint='#1c1a3a', jit=0) for s in (-1, 1)]; A.box('uni', .24, .04, .3, (0, .0, -.65), b=.018, seg=2, tint='#cfd8ea', jit=0)
A = M['aile'] = Atelier(113); feuille(A, (0, .06, .05), (1, .12, -.12), 1.25, .24, '#dfe6f4', .25, .1, K=9); A.ball('uni', .11, (1.12, -.06, -.08), (1.6, .4, .7), 10, tint='#4a4580', jit=0)
A = M['nuage'] = Atelier(114); nuage(A, ((0, .3, 0, .82), (.85, .08, .1, .6), (-.85, .1, .05, .64), (.4, .0, .55, .52), (-.4, -.02, .52, .5), (1.4, -.1, 0, .36), (-1.42, -.08, .1, .38)))

MAT = materials(); objs = []; Sc = cycles(48)
for i, (n, A) in enumerate(M.items()):
    for o in A.build(n, MAT): o.location = (i * 110, 0, 0); objs.append(o)
for m in MAT.values(): n = m.node_tree.nodes['Principled BSDF'].inputs['Normal']; [m.node_tree.links.remove(l) for l in list(n.links)]
log('sommets', sum(len(o.data.vertices) for o in objs))
W = bpy.data.worlds.new('ciel'); Sc.world = W; W.use_nodes = True; bg = W.node_tree.nodes['Background']; bg.inputs[1].default_value = 1.1
nt = W.node_tree; tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange'); cr = nt.nodes.new('ShaderNodeValToRGB'); mr.inputs['From Min'].default_value = -1; e = cr.color_ramp.elements
e[0].position = .3; e[0].color = (*lin('#ffd9a0'), 1); e[1].position = .7; e[1].color = (*lin('#eef5ff'), 1); nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], mr.inputs['Value']); nt.links.new(mr.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0])
so = sun((-14, 30, 12), '#fff0d0', 3.4); so.hide_render = True; cuire(objs, 'jourA', ('DIRECT', 'INDIRECT'), 224); so.hide_render = False; bg.inputs[1].default_value = 0; cuire(objs, 'jourB', ('INDIRECT',), 224)
for o in objs:
    me = o.data; me.color_attributes.new('jour', 'FLOAT_COLOR', 'POINT'); c = combler(me, lire(me, 'jourA') + lire(me, 'jourB'))
    if o.name.split('_')[0] in ('ballon', 'mouette', 'aile'): c = np.tile(c.mean(0), (len(c), 1)).astype(np.float32)  # ils tournent : lumière égale partout
    me.color_attributes['jour'].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
exporter(objs, os.path.join(HERE, '..', 'public', 'brume3d', 'vent'), ('jour',), nom=lambda o: o.name.rsplit('_', 1)[0]); log('exporté')
