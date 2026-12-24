# Arène de Cache-cache à la ferme : une cour au soleil, cinq cachettes, la grange, le silo, le moulin et les champs. Style pâte à modeler.
# blender -b --factory-startup --python cache.py -- cuire
# Repère : la cour est autour de (0, 0). Les places des cachettes sont dans shared/cache.js ; relief() est repris dans public/js/arenes/cache.js.
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pluie.py'), encoding='utf8').read().split('\nM = {}\n')[0])
FOIN, FOINC, TERRE, TERREC, PRE, PREC = '#f2b93c', '#ffd768', lin('#e8b878'), lin('#f5d29a'), lin('#7ccb4e'), lin('#a5de62')
PLANCHE, ROUGEF, BLANC = '#c98a55', '#e8503f', '#fff6e6'
def relief(x, z): return (3.4 + 1.6 * math.sin(x * .11 + 1) + .9 * math.sin(x * .23 + z * .05)) * ss(-17, -46, z) + 4.5 * ss(-46, -80, z) + 1.4 * ss(24, 44, abs(x))
M = {}
# ---------- Le terrain : cour en terre battue, prés, champs rayés sur les collines ----------
A = M['sol'] = Atelier(121); et = lambda u, a, b, k: (a if u < .5 else b) * abs(2 * u - 1) ** k
def pt(u, v): x = et(u, -95, 95, 1.7); z = -2 + et(v, -80, 26, 1.5); return (x, relief(x, z) + .05 * bruit(x * .4, 0, z * .4), z)
def ton(u, v):
    x, y, z = pt(u, v); d = math.hypot(x / 13.4, (z + .4) / 8.4) + .08 * bruit(x * .5, 5, z * .5) + .04 * math.sin(math.atan2(z, x) * 9); c = PRE + (PREC - PRE) * min(1, max(0, .5 + bruit(x * .16, 2, z * .2) * 1.5))
    if z < -21: # damier de champs
        i, j = math.floor((x + z * .25) / 15), math.floor(z / 12); q = (i * 7 + j * 13) % 5; r = .5 + .5 * math.sin((x * (1 if q % 2 else .25) + z * (.25 if q % 2 else 1)) * 2.1); a, b = (('#f5cf55', '#e8b93c'), ('#8ed455', '#6fbf47'), ('#b98a58', '#a5764a'), ('#c3e06a', '#a5cf52'), ('#5fb84d', '#7cc957'))[q]
        c = c + (lin(a) + (lin(b) - lin(a)) * r - c) * ss(-21, -23, z)
    t = TERRE + (TERREC - TERRE) * min(1, max(0, .5 + bruit(x * .3, 9, z * .3) * 1.6)); return t + (c - t) * ss(.96, 1.04, d)
A.grid('uni', pt, 220, 150, col=ton, flip=True, jit=0)
for i in range(60): # touffes, fleurs et cailloux au bord de la cour
    a = A.r.random() * TAU; k = A.r.uniform(1.03, 1.5); x, z = math.cos(a) * 13.4 * k, math.sin(a) * 8.4 * k - .4
    if z > 8.5: continue
    p = (x, relief(x, z) - .02, z)
    if i % 3 == 0: fleur(A, p, 1.5, ('#ff6fa0', '#ffffff', '#ffd23f', '#b78cff')[i % 4])
    elif i % 7 == 0: A.ball('uni', .3, p, (1.3, .7, 1), 14, tint='#d8cfe8', jit=.03)
    else: touffe(A, p, A.r.uniform(.8, 1.3), 6)

# ---------- 1. La meule de foin ----------
def brins(A, n, r, y0, y1, prof):
    for i in range(n):
        a = i * 2.4; y = mix(y0, y1, (i + .5) / n); R = prof(y); feuille(A, (math.cos(a) * R, y, math.sin(a) * R), (math.cos(a) * .5, -.75, math.sin(a) * .5), .75, .09, (FOINC, '#e8a92c', '#ffcf55')[i % 3], .2, K=3)
A = M['meule'] = Atelier(122); PR = [(2.25, -.05), (2.32, .35), (2.2, 1.0), (1.85, 1.8), (1.25, 2.55), (.6, 3.0), (.0005, 3.12)]
A.lathe('uni', PR, 48, tint=FOIN, sub=4, wob=.05, jit=0); rp = lambda y: float(np.interp(y, [p[1] for p in PR], [p[0] for p in PR]))
brins(A, 150, 0, .35, 2.9, rp); A.tube('uni', [(0, 2.8, 0), (.05, 3.7, 0)], .1, 10, 2, BOISM, jit=0); A.ball('uni', .15, (.05, 3.75, 0), n=12, tint=OR, jit=0)
with A.at((1.75, 0, 1.55), -.5, 1, -.2, .12): # la fourche
    A.tube('uni', [(0, .5, 0), (0, 3.0, 0)], .07, 10, 2, PLANCHE, jit=0); A.tube('uni', [(-.35, .05, 0), (-.33, .45, 0), (0, .58, 0), (.33, .45, 0), (.35, .05, 0)], .055, 8, 4, '#8d86a8', jit=0); A.tube('uni', [(0, .05, 0), (0, .6, 0)], .055, 8, 2, '#8d86a8', jit=0)
# ---------- 2. La cabane, avec sa porte à part (charnière à gauche) ----------
A = M['cabane'] = Atelier(123); C1, C2 = '#4aa8d8', '#5cbce8'
A.box('uni', 2.7, .3, 2.5, (0, .1, 0), b=.12, seg=3, tint='#d8cfe8', jit=0)
for s in (-1, 1): [A.box('uni', .16, 3.0, .42, (s * 1.1, 1.7, -.95 + i * .46), b=.06, seg=2, tint=(C1, C2)[i % 2], jit=0) for i in range(5)]
[A.box('uni', .43, 3.0, .16, (-.9 + i * .45, 1.7, -1.1), b=.06, seg=2, tint=(C1, C2)[i % 2], jit=0) for i in range(5)]
for s in (-1, 1): A.box('uni', .3, 3.1, .3, (s * 1.1, 1.7, 1.05), b=.11, seg=3, tint=BLANC, jit=0)
A.box('uni', 2.5, .42, .3, (0, 3.1, 1.05), b=.12, seg=3, tint=BLANC, jit=0); A.box('uni', 1.95, 2.9, .16, (0, 1.65, -.93), b=.05, seg=2, tint='#5b3b6b', jit=0)
A.box('uni', 1.9, .75, .9, (0, .6, -.55), b=.1, seg=3, tint=PLANCHE, jit=0); A.lathe('uni', [(.38 + math.cos(a) * .09, math.sin(a) * .07) for a in np.linspace(-PI, PI, 9)], 24, (0, 1.0, -.5), BLANC, jit=0)
with A.at((0, 3.2, 0)):
    for s in (-1, 1): A.box('uni', 1.85, .24, 3.0, (s * .72, .42, 0), (0, 0, -s * .62), b=.11, seg=3, tint=ROUGEF, jit=0)
    A.ball('uni', .2, (0, 1.0, 1.45), n=14, tint=OR, jit=0); A.prism('uni', [(-1.15, 0), (1.15, 0), (0, .85)], .2, (0, -.05, 1.0), tint=C1, jit=0)
A = M['porte'] = Atelier(124)
[A.box('uni', .47, 2.6, .15, (.245 + i * .48, 1.35, 0), b=.06, seg=2, tint=('#ffb84d', '#ffc765')[i % 2], jit=0) for i in range(4)]; [A.box('uni', 1.8, .22, .1, (.96, y, .1), b=.05, seg=2, tint=BLANC, jit=0) for y in (.55, 2.05)]
A.prism('uni', [(math.cos(a) * .3, math.sin(a) * .3) for a in np.linspace(PI * .25, PI * 1.55, 12)] + [(math.cos(a) * .24 + .13, math.sin(a) * .24 + .06) for a in np.linspace(PI * 1.5, PI * .35, 10)], .06, (.92, 2.42 - 1.05 + .0, .1), tint='#5b3b6b', jit=0); A.ball('uni', .11, (1.68, 1.25, .14), n=12, tint=OR, jit=0)
# ---------- 3. Le puits ----------
A = M['puits'] = Atelier(125)
for j in range(3): # trois rangs de grosses pierres
    n = 11; [A.box('uni', .86, .48, .5, (math.sin(a) * 1.42, .22 + j * .46, math.cos(a) * 1.42), (0, a, 0), b=.16, seg=3, tint=('#c9bfe6', '#d8cff0', '#b9addc')[(i + j) % 3], jit=.03) for i in range(n) for a in [(i + j * .5) / n * TAU]]
A.lathe('uni', [(1.3, -.1), (1.3, 1.3)], 30, tint='#8a7fb5', jit=0); A.lathe('uni', [(1.2, 1.3), (1.2, -.05), (.0005, -.05)], 30, tint='#5d5590', jit=0); A.lathe('uni', [(1.42 + math.cos(a) * .3, math.sin(a) * .17) for a in np.linspace(-PI, PI, 13)], 36, (0, 1.42, 0), '#e6defa', jit=0)
for s in (-1, 1): A.tube('uni', [(s * 1.5, 1.2, 0), (s * 1.5, 4.0, 0)], .16, 12, 3, PLANCHE, jit=0)
A.tube('uni', [(-1.6, 3.3, 0), (1.85, 3.3, 0)], .12, 12, 2, BOISM, jit=0); A.tube('uni', [(1.85, 3.3, 0), (1.85, 2.85, .1), (2.15, 2.85, .1)], .07, 8, 3, NOIR, jit=0); A.lathe('uni', [(.2 + math.cos(a) * .06, math.sin(a) * .4) for a in np.linspace(-PI, PI, 9)], 16, (.0, 3.3, 0), FOINC, r=(0, 0, PI / 2), jit=0)
with A.at((0, 0, 0), PI / 2): pignon(A, 2.5, 3.6, 1.25, 4.0, 0, .35, .25, '#ff8a3d', galbe=.06, r=.14)
A = M['seau'] = Atelier(126); A.lathe('uni', [(.0005, 0), (.3, 0), (.4, .55), (.44, .58), (.36, .6), (.3, .15), (.0005, .15)], 22, tint=PLANCHE, jit=0); A.lathe('uni', [(.36 + math.cos(a) * .04, math.sin(a) * .05) for a in np.linspace(-PI, PI, 7)], 22, (0, .3, 0), NOIR, jit=0); A.tube('uni', [(math.cos(a) * .4, .56 + math.sin(a) * .4, 0) for a in np.linspace(0, PI, 7)], .035, 8, 2, NOIR, jit=0)
# ---------- 4. Le poulailler, avec son toit à part (charnière à l'arrière) ----------
A = M['poulailler'] = Atelier(127); J1, J2 = '#ffce4a', '#ffdb72'
for x in (-1.45, 1.45):
    for z in (-1, 1): A.tube('uni', [(x * 1.08, -.1, z * 1.1), (x, 1.0, z)], .15, 12, 2, BOISM, jit=0)
A.box('uni', 3.7, .24, 2.7, (0, .95, 0), b=.1, seg=3, tint=PLANCHE, jit=0)
for i in range(8):
    x = -1.54 + i * .44; t = (J1, J2)[i % 2]; A.box('uni', .43, 1.7, .16, (x, 1.9, -1.15), b=.06, seg=2, tint=t, jit=0)
    if abs(x) > .62: A.box('uni', .43, 1.7, .16, (x, 1.9, 1.15), b=.06, seg=2, tint=t, jit=0)
    else: A.box('uni', .43, .5, .16, (x, 2.5, 1.15), b=.06, seg=2, tint=t, jit=0)
for s in (-1, 1): [A.box('uni', .16, 1.7, .44, (s * 1.7, 1.9, -.92 + i * .46), b=.06, seg=2, tint=(J1, J2)[i % 2], jit=0) for i in range(5)]
for s in (-1, 1): [A.box('uni', .26, 1.85, .26, (s * 1.72, 1.95, z), b=.09, seg=3, tint=BLANC, jit=0) for z in (-1.15, 1.15)]
boudin(A, [(-.62, 1.1, 1.25), (-.62, 1.75, 1.25), (-.4, 2.2, 1.25), (0, 2.36, 1.25), (.4, 2.2, 1.25), (.62, 1.75, 1.25), (.62, 1.1, 1.25)], .1, BLANC, 3); A.box('uni', 1.2, 1.2, .06, (0, 1.65, 1.02), b=.02, seg=1, tint='#7a4a3a', jit=0)
A.box('uni', 1.0, .12, 2.0, (0, .5, 2.05), (.5, 0, 0), b=.05, seg=2, tint=PLANCHE, jit=0); [A.box('uni', 1.0, .1, .12, (0, .92 - i * .24, 1.42 + i * .44), (.5, 0, 0), b=.04, seg=2, tint=BLANC, jit=0) for i in range(4)]
A.box('uni', 3.2, .3, 2.0, (0, 1.15, 0), b=.1, seg=2, tint=FOIN, jit=0)
for x in (-1.15, 1.15): A.ball('uni', .32, (x, 1.95, 1.22), (1, 1, .3), 18, tint='#8fe0ff', jit=0); A.lathe('uni', [(.33 + math.cos(a) * .07, math.sin(a) * .07) for a in np.linspace(-PI, PI, 9)], 22, (x, 1.95, 1.24), BLANC, r=(PI / 2, 0, 0), jit=0)
A = M['toit'] = Atelier(128) # posé à y = 2,75 et z = -1,3
with A.at((0, 0, 1.3), PI / 2): pignon(A, 2.7, 3.6, 1.15, .05, 0, .35, .3, ROUGEF, galbe=.06, r=.15); [A.prism('uni', [(-1.35, 0), (1.35, 0), (0, 1.1)], .16, (0, .03, z), tint=J1, jit=0) for z in (-1.7, 1.7)]
# ---------- 5. Le tonneau géant et son couvercle ----------
A = M['tonneau'] = Atelier(129); n = 14; TP = [(1.18, 0), (1.42, .6), (1.5, 1.25), (1.42, 1.9), (1.2, 2.5)]
for i in range(n): # une douelle bombée par planche
    a = i / n * TAU; w = lambda r: r * math.tan(PI / n) * .97; t = ('#cf8d52', '#dca066', '#c58148')[i % 3]
    with A.at((0, 0, 0), a): A.grid('uni', lambda u, v: ((u - .5) * 2 * w(float(np.interp(v, np.linspace(0, 1, 5), [q[0] for q in TP]))), .05 + v * 2.5, float(np.interp(v, np.linspace(0, 1, 5), [q[0] for q in TP])) + .1 * (1 - (2 * u - 1) ** 4)), 8, 14, t, jit=.02)
A.lathe('uni', [(1.2, 2.5), (1.08, 2.5), (1.06, .3), (.0005, .3)], 30, tint='#7a4a3a', jit=0); A.lathe('uni', [(1.24, 2.45), (1.22, 2.56), (1.1, 2.56), (1.08, 2.45)], 34, tint='#e6b07a', jit=0)
for y, r in ((.42, 1.46), (1.25, 1.66), (2.1, 1.47)): A.lathe('uni', [(r + math.cos(a) * .07, math.sin(a) * .15) for a in np.linspace(-PI, PI, 9)], 40, (0, y, 0), '#7d74a8', jit=0)
A.tube('uni', [(0, .75, 1.5), (0, .75, 1.95), (0, .55, 2.02)], .11, 10, 3, OR, jit=0); A.box('uni', .4, .1, .12, (0, .93, 1.8), b=.04, seg=2, tint=OR, jit=0); A.prism('uni', ETOILE(.42), .1, (0, 1.62, 1.66), tint=BLANC, jit=0)
A = M['couvercle'] = Atelier(130); A.lathe('uni', [(.0005, .02), (1.2, .02), (1.3, .1), (1.3, .2), (1.2, .28), (.0005, .3)], 34, tint='#dca066', jit=0); [A.box('uni', .05, .04, 2.2 * math.sqrt(1 - (x / 1.25) ** 2), (x, .3, 0), b=.015, seg=1, tint='#a8693c', jit=0) for x in (-.8, -.4, 0, .4, .8)]; A.tube('uni', [(-.35, .28, 0), (-.3, .55, 0), (.3, .55, 0), (.35, .28, 0)], .08, 10, 4, '#7d74a8', jit=0)

# ---------- La grange, le silo, le moulin ----------
A = M['grange'] = Atelier(131); W, D, H = 9, 8, 5; F = D / 2
A.box('uni', W + .5, .7, D + .5, (0, .1, 0), b=.2, seg=3, tint='#d8cfe8', jit=0)
for i in range(15): x = -W / 2 + (i + .5) * W / 15; a = abs(x) / (W / 2); top = H + (1 - a) * 1.6 + min(1, (1 - a) * 2.4) * 1.5; [A.box('uni', W / 15 - .015, top, .22, (x, .3 + top / 2, s * F), b=.08, seg=2, tint=(ROUGEF, '#f06050')[i % 2], jit=0) for s in (-1, 1)]
for s in (-1, 1): [A.box('uni', .22, H, D / 13 - .015, (s * W / 2, .3 + H / 2, -D / 2 + (i + .5) * D / 13), b=.08, seg=2, tint=(ROUGEF, '#f06050')[i % 2], jit=0) for i in range(13)]
RP = [(-W / 2 - .55, H - .1), (-W / 2 + 1.7, H + 2.6), (0, H + 3.9), (W / 2 - 1.7, H + 2.6), (W / 2 + .55, H - .1)]
for i in range(4): # toit brisé, en quatre pans dodus
    (x0, y0), (x1, y1) = RP[i], RP[i + 1]; L = math.hypot(x1 - x0, y1 - y0); A.box('uni', L + .25, .36, D + 1.4, ((x0 + x1) / 2, (y0 + y1) / 2 + .1, 0), (0, 0, math.atan2(y1 - y0, x1 - x0)), b=.16, seg=3, tint=('#6f5fae', '#7d6dbf')[i % 3 == 0], jit=0)
for z in (F + .72, -F - .72): boudin(A, [(x, y + .1, z) for x, y in RP], .2, BLANC, 1)
A.box('uni', 3.9, 4.0, .16, (0, 2.3, F + .14), b=.07, seg=2, tint='#c93f33', jit=0)
for s in (-1, 1):
    for p, w, h, r in (((s * .98, 4.2), 1.95, .26, 0), ((s * .98, .45), 1.95, .26, 0), ((s * 1.87, 2.3), .26, 4.0, 0), ((s * .12, 2.3), .22, 4.0, 0), ((s * .98, 2.3), .22, 4.15, s * .43)): A.box('uni', w, h, .16, (*p, F + .26), (0, 0, r), b=.07, seg=2, tint=BLANC, jit=0)
A.box('uni', 1.9, 1.7, .14, (0, 6.2, F + .14), b=.07, seg=2, tint='#5b3b6b', jit=0); [A.box('uni', w, h, .2, (x, 6.2 + y, F + .2), b=.08, seg=2, tint=BLANC, jit=0) for x, y, w, h in ((0, .9, 2.2, .24), (0, -.9, 2.2, .24), (-1, 0, .24, 1.9), (1, 0, .24, 1.9))]; A.ball('uni', .75, (0, 5.75, F + .2), (1.1, .7, .7), 20, tint=FOIN, jit=0)
A.tube('uni', [(0, 8.9, 0), (0, 10.5, 0)], .07, 8, 2, NOIR, jit=0); A.prism('uni', [(-.9, -.1), (.55, -.1), (.55, -.35), (1.1, .05), (.55, .4), (.55, .12), (-.9, .12)], .1, (0, 10.0, 0), tint=OR, jit=0); A.ball('uni', .42, (0, 10.8, 0), (1.1, .8, .5), 16, tint=ROUGEF, jit=0); A.ball('uni', .24, (.42, 11.15, 0), (1, 1, .7), 14, tint=ROUGEF, jit=0)
A = M['silo'] = Atelier(132); A.lathe('uni', [(1.95, -.2), (1.95, 8.5)], 36, tint='#e6eef8', jit=0); [A.lathe('uni', [(1.97 + math.cos(a) * .1, math.sin(a) * .16) for a in np.linspace(-PI, PI, 9)], 36, (0, y, 0), '#b9c4e4', jit=0) for y in np.linspace(.4, 8.4, 6)]; A.lathe('uni', [(2.1, 0), (2.05, .7), (1.6, 1.5), (.9, 2.0), (.0005, 2.15)], 36, (0, 8.45, 0), ROUGEF, sub=3, jit=0); A.ball('uni', .25, (0, 10.7, 0), n=14, tint=OR, jit=0)
A = M['moulin'] = Atelier(133); moulin(A)
A = M['ailes'] = Atelier(134); ailes(A)
# ---------- Le tracteur ----------
A = M['tracteur'] = Atelier(135); V_ = '#3fae5a'
A.box('uni', 1.3, 1.0, 2.3, (0, 1.35, .9), b=.3, seg=3, tint=V_, jit=0); A.box('uni', 1.7, .7, 1.7, (0, 1.05, -.9), b=.2, seg=3, tint=V_, jit=0); A.box('uni', 1.0, .7, .1, (0, 1.35, 2.05), b=.05, seg=2, tint=BLANC, jit=0); [A.ball('uni', .19, (s * .42, 1.65, 2.05), (1, 1, .5), 14, tint='#ffe788', jit=0) for s in (-1, 1)]
A.tube('uni', [(.35, 1.8, 1.3), (.35, 2.9, 1.3)], .1, 10, 2, NOIR, jit=0); [A.tube('uni', [(s * .75, 1.3, z), (s * .7, 3.1, z)], .08, 10, 2, BLANC, jit=0) for s in (-1, 1) for z in (-.2, -1.6)]; A.box('uni', 1.9, .2, 1.9, (0, 3.2, -.9), b=.09, seg=3, tint=ROUGEF, jit=0); A.box('uni', .9, .25, .7, (0, 1.6, -1.0), b=.1, seg=2, tint=NOIR, jit=0)
for x, y, z, r, w in ((1.05, 1.05, -1.0, 1.0, .5), (.85, .6, 1.4, .56, .36)):
    for s in (-1, 1): A.lathe('uni', [(.0005, -w * .3), (r * .6, -w * .3), (r * .62, -w * .5), (r * .95, -w * .45), (r, -w * .2), (r, w * .2), (r * .95, w * .45), (r * .62, w * .5), (r * .6, w * .3), (.0005, w * .3)], 30, (s * x, y, z), '#4a4560', r=(0, 0, PI / 2), jit=0); A.lathe('uni', [(.0005, -w * .42), (r * .55, -w * .4), (r * .55, w * .4), (.0005, w * .42)], 24, (s * x, y, z), '#ffce4a', r=(0, 0, PI / 2), jit=0)
# ---------- Animaux et petites choses ----------
A = M['poule'] = Atelier(136); A.ball('uni', .34, (0, .46, -.03), (.92, .9, 1.15), 22, tint='#fff6e6', jit=0); A.ball('uni', .19, (0, .82, .22), n=18, tint='#fff6e6', jit=0); A.ball('uni', .2, (0, .66, .12), (.95, 1.1, .9), 16, tint='#fff6e6', jit=0); A.lathe('uni', [(.0005, .16), (.05, .06), (.075, 0), (.0005, -.02)], 10, (0, .8, .38), '#ffa52e', r=(PI / 2, 0, 0), jit=0)
[A.ball('uni', .07, (0, 1.0 - abs(i) * .02, .22 - i * .08), n=10, tint=ROUGEF, jit=0) for i in (-1, 0, 1)]; A.ball('uni', .055, (0, .7, .38), (1, 1.4, 1), 10, tint=ROUGEF, jit=0)
for s in (-1, 1): A.ball('uni', .032, (s * .1, .86, .37), n=10, tint='#2a2440', jit=0); A.ball('uni', .2, (s * .3, .48, -.06), (.35, .75, 1.15), 14, tint='#ffe2b8', jit=0); A.tube('uni', [(s * .12, .22, 0), (s * .12, .02, 0), (s * .12, .02, .13)], .03, 7, 2, '#ffa52e', jit=0)
[feuille(A, (0, .55, -.3), (k * .3, .9, -.6), .42, .1, '#ffe2b8', .1, K=4) for k in (-1, 0, 1)]
A = M['vache'] = Atelier(137); B_ = '#fffaf2'; N_ = '#5b4a78'; A.ball('uni', 1, (0, 1.25, 0), (.72, .72, 1.15), 28, tint=B_, jit=0); [A.ball('uni', .4, p, s, 18, tint=N_, jit=0) for p, s in (((.5, 1.5, .3), (.75, 1, 1.2)), ((-.5, 1.35, -.45), (.75, 1, 1.1)), ((.1, 1.82, -.4), (1.1, .5, 1)))]
[A.tube('uni', [(x, .9, z), (x, .1, z)], .17, 12, 2, B_, jit=0) for x in (-.4, .4) for z in (-.7, .7)]; [A.ball('uni', .19, (x, .1, z), (1, .7, 1), 12, tint=N_, jit=0) for x in (-.4, .4) for z in (-.7, .7)]
A.ball('uni', .46, (0, 1.85, 1.2), (.9, 1, .95), 22, tint=B_, jit=0); A.ball('uni', .3, (0, 1.68, 1.55), (1.1, .8, .8), 18, tint='#ffb3c4', jit=0)
for s in (-1, 1): A.ball('uni', .05, (s * .12, 1.72, 1.78), n=8, tint='#d9738f', jit=0); A.ball('uni', .065, (s * .2, 2.0, 1.58), n=10, tint='#2a2440', jit=0); A.ball('uni', .2, (s * .55, 2.0, 1.15), (1.3, .6, .5), 12, tint=N_, jit=0); A.lathe('uni', [(.0005, 0), (.08, 0), (.05, .2), (.0005, .26)], 10, (s * .24, 2.25, 1.15), '#ffe0a8', jit=0)
A.tube('uni', [(0, 1.6, -1.1), (.05, 1.4, -1.35), (0, .8, -1.35)], .05, 8, 3, B_, jit=0); A.ball('uni', .13, (0, .75, -1.35), (1, 1.4, 1), 10, tint=N_, jit=0); A.ball('uni', .17, (0, 1.38, 1.5), (1, 1, .9), 12, tint=OR, jit=0)
A = M['botte'] = Atelier(138); A.lathe('uni', [(.0005, -.62), (.75, -.62), (.92, -.5), (.95, 0), (.92, .5), (.75, .62), (.0005, .62)], 34, (0, .9, 0), FOIN, r=(0, 0, PI / 2), jit=0)
for s in (-1, 1): A.tube('uni', [(s * .64, .9 + math.sin(a) * (.1 + a * .043), math.cos(a) * (.1 + a * .043)) for a in np.arange(0, 14.5, .6)], .045, 6, 2, '#d99a28', jit=0)
for x in (-.3, .3): A.lathe('uni', [(.955 + math.cos(a) * .03, math.sin(a) * .05) for a in np.linspace(-PI, PI, 7)], 34, (x, .9, 0), BLANC, r=(0, 0, PI / 2), jit=0)
A = M['ballot'] = Atelier(139); A.box('uni', 2.0, .8, .95, (0, .4, 0), b=.13, seg=3, tint=FOIN, jit=0); [A.box('uni', .09, .84, .99, (x, .4, 0), b=.04, seg=2, tint='#e8604f', jit=0) for x in (-.55, .55)]; [feuille(A, (A.r.uniform(-.9, .9), .8, A.r.uniform(-.4, .4)), (A.r.normal(), .5, A.r.normal()), .35, .06, FOINC, .3, K=3) for _ in range(12)]
A = M['tournesol'] = Atelier(140); A.tube('uni', [(0, -.1, 0), (.06, 1.2, 0), (0, 2.1, .05)], .08, 10, 4, '#3fb04a', jit=0); [feuille(A, (0, y, 0), (s, .45, .2), .75, .2, '#4cc650', .4, K=5) for y, s in ((.7, 1), (1.15, -1))]
with A.at((0, 2.15, .12), 0, 1, .3): [A.ball('uni', .3, (math.cos(a) * .5, math.sin(a) * .5, -.02 * (i % 2)), (1, .46, .24), 14, (0, 0, a), tint=('#ffd23a', '#ffbe22')[i % 2], jit=0) for i in range(12) for a in [i / 12 * TAU]]; A.ball('uni', .36, (0, 0, .05), (1, 1, .4), 20, tint='#8a5230', jit=0)
A = M['barriere'] = Atelier(141)
for x in (-1.5, 0, 1.5): A.box('uni', .26, 1.5, .2, (x, .65, 0), b=.09, seg=3, tint=BLANC, jit=0); A.ball('uni', .16, (x, 1.42, 0), n=12, tint=BLANC, jit=0)
[A.box('uni', 3.2, .2, .13, (0, y, .08), b=.06, seg=2, tint='#fff0d8', jit=0) for y in (.45, 1.0)]
A = M['arbre'] = Atelier(142); A.tube('uni', [(0, -.3, 0), (.08, 1.2, 0), (0, 2.4, 0)], [.42, .28, .22], 14, 5, '#a8693c', jit=0)
for x, y, z, r, c in ((0, 3.6, 0, 1.6, '#4fbf55'), (1.0, 3.0, .3, 1.05, '#5fcc58'), (-1.05, 3.1, .1, 1.1, '#45b355'), (.1, 3.0, .95, 1.0, '#66d15c'), (.2, 4.7, 0, 1.0, '#74da62')): A.ball('uni', r, (x, y, z), (1.05, .9, 1), 26, tint=c, jit=0)
[A.ball('uni', .19, (math.cos(a) * q, h, math.sin(a) * q + .3), n=12, tint=ROUGEF, jit=0) for a, q, h in ((1.5, 1.62, 3.0), (.7, 1.75, 3.2), (2.3, 1.7, 3.4), (1.2, 1.4, 4.2), (1.9, 1.35, 4.5), (.3, 1.9, 2.9))]
A = M['nuage'] = Atelier(143); nuage(A, [(0, 0, 0, 2.2), (2.2, -.3, .1, 1.6), (-2.3, -.35, 0, 1.7), (1.0, .9, -.2, 1.6), (-1.1, .7, .1, 1.5), (3.6, -.7, 0, 1.0), (-3.8, -.7, 0, 1.05)])
A = M['mare'] = Atelier(144); A.lathe('uni', [(2.75, .1), (2.6, .06), (.0005, .06)], 44, tint='#5fd0f2', s=(1.4, 1, .8), jit=0); [A.ball('uni', .42, (math.cos(a) * 3.85, .1, math.sin(a) * 2.2), (1.2, .7, 1), 16, tint=('#d8cfe8', '#c3b8de', '#e6defa')[i % 3], jit=.02) for i in range(18) for a in [i / 18 * TAU]]; [A.lathe('uni', [(.0005, 0), (.45, 0), (.42, .05), (.0005, .06)], 20, (x, .1, z), '#5cc956', jit=0) for x, z in ((-1.6, .5), (1.4, -.7), (.5, .9))]; A.ball('uni', .14, (1.4, .24, -.7), (1, .8, 1), 12, tint='#ff8fc0', jit=0)

MAT = materials(); objs = []; Sc = cycles(48); ESSAI = 'essai' in sys.argv
for i, (n, A) in enumerate(M.items()):
    for o in A.build(n, MAT): o.location = (i * 110, 0, 0); objs.append(o)
for m in MAT.values(): n = m.node_tree.nodes['Principled BSDF'].inputs['Normal']; [m.node_tree.links.remove(l) for l in list(n.links)]
log('sommets', sum(len(o.data.vertices) for o in objs))
W = bpy.data.worlds.new('ciel'); Sc.world = W; W.use_nodes = True; bg = W.node_tree.nodes['Background']; bg.inputs[1].default_value = 1.1
nt = W.node_tree; tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange'); cr = nt.nodes.new('ShaderNodeValToRGB'); mr.inputs['From Min'].default_value = -1; e = cr.color_ramp.elements
e[0].position = .3; e[0].color = (*lin('#ffd9a0'), 1); e[1].position = .7; e[1].color = (*lin('#eef5ff'), 1); nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], mr.inputs['Value']); nt.links.new(mr.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0])
so = sun((-14, 30, 12), '#fff0d0', 3.4); so.hide_render = True; cuire(objs, 'jourA', ('DIRECT', 'INDIRECT'), 24 if ESSAI else 224); so.hide_render = False; bg.inputs[1].default_value = 0; cuire(objs, 'jourB', ('INDIRECT',), 24 if ESSAI else 224)
for o in objs:
    me = o.data; me.color_attributes.new('jour', 'FLOAT_COLOR', 'POINT'); c = combler(me, lire(me, 'jourA') + lire(me, 'jourB'))
    if o.name.split('_')[0] in ('poule', 'ailes', 'porte', 'toit', 'couvercle', 'seau'): c = np.tile(c.mean(0), (len(c), 1)).astype(np.float32)  # ils tournent : lumière égale partout
    me.color_attributes['jour'].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
exporter(objs, os.path.join(HERE, '..', 'public', 'brume3d', 'cache'), ('jour',), nom=lambda o: o.name.rsplit('_', 1)[0]); log('exporté')
