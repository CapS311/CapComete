# Arène du mini-jeu Sprint final : une piste de gaufrettes sur la table d'un goûter géant, du grille-pain au gâteau. Style pâte à modeler.
# blender -b --factory-startup --python course.py -- cuire   (ajouter « essai » pour une cuisson rapide)
# Repère : on court vers +x, le dessus de la piste est à y = 0, la nappe à y = -0,5 (NAPPE). La caméra est du côté +z. Mêmes mesures que shared/course.js.
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pluie.py'), encoding='utf8').read().split('\nM = {}\n')[0])
LAIT = '#fffaf0'; CREM = '#fff1d6'; CHOCO = '#8a4b2c'; CHOCOF = '#6b3621'; GAUFRE = ('#ffdc96', '#ffd384', '#ffe2a6'); LATTE = ('#f3b26a', '#efa95e', '#f7bb78'); FRAISE = '#ff5470'; ROSEB = '#ff9cc0'; MENTHE = '#7fe0c0'; CITRON = '#ffd93b'; CIEL = '#6cc6ff'; VIOLET = '#a98bf0'; CHROME = '#dfe7f2'; ENCRE = '#2b2140'
BONB = (FRAISE, CITRON, MENTHE, CIEL, VIOLET, '#ff9a3d'); PAS = 1.6; NAPPE = -.5
tore = lambda A, R, r, p, c, k=1.0, n=36, rot=(0, 0, 0), s=1: A.lathe('uni', [(R + math.cos(a) * r, math.sin(a) * r * k) for a in np.linspace(-PI, PI, 13)], n, p, tint=c, r=rot, s=s, jit=0)
b = lambda A, r, p, c, s=(1, 1, 1), n=20, rot=(0, 0, 0): A.ball('uni', r, p, s, n, rot, tint=c, jit=0)
bx = lambda A, w, h, d, p, c, r=(0, 0, 0), e=.12, seg=3: A.box('uni', w, h, d, p, r, e, c, seg, 0)
tb = lambda A, pts, r, c, n=14, sub=5: A.tube('uni', pts, r, n, sub, c, jit=0)
lt = lambda A, prof, c, p=(0, 0, 0), n=40, sub=3, r=(0, 0, 0), s=1: A.lathe('uni', prof, n, p, c, r=r, sub=sub, s=s, jit=0)
def vermicelles(A, n, fn, l=.3, r=.07):
    """bâtonnets de sucre posés sur une surface : fn(i) -> point, normale"""
    for i in range(n):
        p, nrm = fn(i); nrm = Vector(nrm).normalized(); t = nrm.cross(Vector(A.r.normal(size=3))).normalized() * l * .5; p = Vector(p) + nrm * r * .5; tb(A, [tuple(p - t), tuple(p + t)], r, BONB[i % 6], 8, 2); [b(A, r, tuple(p + t * s), BONB[i % 6], n=8) for s in (-1, 1)]
def coulure(A, R, y, c, n=14, h=(.4, 1.2), ep=.22, seed=0):
    """glaçage qui coule tout autour d'un cylindre de rayon R, dessous du bord à y"""
    g = np.random.default_rng(seed); H = g.uniform(*h, n); K = n * 10
    def f(u, v):
        q = u * n; i = int(q) % n; k = q - int(q); d = mix(H[i], H[(i + 1) % n], k * k * (3 - 2 * k)) * (.35 + .65 * abs(math.cos(k * PI)) ** .6); a = u * TAU
        t = v * PI; e = ep * math.sin(max(.05, t) if v < 1 else PI) ** .5 if 0 < v < 1 else 0; return (math.sin(a) * (R + e), y - d * v, math.cos(a) * (R + e))
    A.grid('uni', f, K, 10, tint=c, flip=True, jit=0)
def yeux(A, p, e, r):
    for s in (-1, 1): b(A, r, (p[0] + s * e, p[1], p[2]), ENCRE, (.85, 1.2, .5), 12); b(A, r * .34, (p[0] + s * e - r * .25, p[1] + r * .45, p[2] + r * .42), '#ffffff', n=8)

M = {}
# ---------- Piste, par couloir ----------
for k, cs in enumerate((GAUFRE, LATTE)):
    A = M[f'couloir{k}'] = Atelier(301 + k)
    for i in range(8): bx(A, 1.21, .5, PAS - .06, (-4.375 + i * 1.25, -.25, 0), cs[i % 3], e=.11, seg=2)
    for i in range(8): [bx(A, .74, .03, .1, (-4.375 + i * 1.25, .003, z), fonce(cs[0], .82), e=.012, seg=1) for z in (-.32, 0, .32)]
A = M['ligne'] = Atelier(303)
for i in range(4): [bx(A, .4, .1, .4, (-.6 + i * .4, .0, -.6 + j * .4), (CHOCOF, LAIT)[(i + j) % 2], e=.04, seg=2) for j in range(4)]
A = M['zone'] = Atelier(304) # tapis de sucre rose : zone de plongeon, 6 m
bx(A, 6, .06, PAS - .16, (0, .0, 0), '#ff8fb5', e=.028, seg=2); [A.prism('uni', [(-.5, -.5), (-.1, -.5), (.4, 0), (-.1, .5), (-.5, .5), (0, 0)], .05, (-2.1 + i * 1.4, .03, 0), (-PI / 2, 0, 0), tint=LAIT, jit=0) for i in range(4)]
A = M['bord'] = Atelier(305) # sucre d'orge couché, 10 m
A.grid('uni', lambda u, v: ((u - .5) * 10, .02 + math.cos(v * TAU) * .3, math.sin(v * TAU) * .3), 120, 20, col=lambda u, v: lin(FRAISE if int((u * 16 + v) % 2) else LAIT), flip=True, jit=0)
A = M['napperon'] = Atelier(306); bx(A, 9, .3, 1.62, (0, -.36, 0), '#ffb8d0', e=.1, seg=2) # sous le grille-pain
# ---------- Grille-pain : un module par couloir, deux joues ----------
A = M['grille'] = Atelier(310); C = '#ff6b5e'
for s in (-1, 1): bx(A, .95, 2.5, PAS + .02, (s * .85, 1.05, 0), C, e=.3); bx(A, .98, .16, PAS + .02, (s * .85, .35, 0), LAIT, e=.05, seg=2)
bx(A, 1.2, 1.5, PAS, (0, .4, 0), '#4a2b38', e=.05, seg=1); [bx(A, .8, 2.3, .16, (0, 1.05, s * (PAS / 2 - .07)), fonce(C, .85), e=.06, seg=2) for s in (-1, 1)]
A = M['chaud'] = Atelier(311) # fils rouges, éclairés par le jeu
for z in (-.45, -.15, .15, .45): [A.tube('lumiere', [(s * .36, .4, z), (s * .36, 2.0, z)], .045, 8, 2, '#ff7a1f', jit=0) for s in (-1, 1)]
A = M['joue'] = Atelier(312); bx(A, 2.75, 2.75, .8, (0, 1.1, .38), C, e=.38); bx(A, 2.0, 1.9, .2, (0, 1.1, .76), LAIT, e=.1); bx(A, .26, 1.5, .1, (0, 1.2, .87), '#4a2b38', e=.05, seg=2)
lt(A, [(.0005, 0), (.34, 0), (.36, .1), (.28, .2), (.0005, .22)], CITRON, (-.62, .55, .86), 24, r=(PI / 2, 0, 0)); [b(A, .2, (s * 1.0, -.2, .3), ENCRE, n=14) for s in (-1, 1)]
A = M['levier'] = Atelier(313); bx(A, .9, .34, .46, (0, 0, .2), CITRON, e=.15)
A = M['tartine'] = Atelier(314) # tranche de pain grillé, debout, face à +x
P = [(-.62, 0), (.62, 0), (.62, .85), (.78, 1.1), (.72, 1.4), (.45, 1.55), (0, 1.6), (-.45, 1.55), (-.72, 1.4), (-.78, 1.1), (-.62, .85)]
with A.at((0, 0, 0), PI / 2): A.prism('uni', P, .2, tint='#c67a35', jit=0); A.prism('uni', [(x * .84, .1 + y * .87) for x, y in P], .25, tint='#ffd795', jit=0)
# ---------- Sur la piste ----------
A = M['caramel'] = Atelier(320); K = [(0, 0, 1.0), (.95, .16, .62), (-.95, -.14, .66), (.4, -.3, .5), (-.45, .3, .5)]
for i, (x, z, r) in enumerate(K): lt(A, [(r, -.0), (r * 1.0, .035), (r * .86, .075), (r * .4, .082), (.0005, .082)], '#d9731a', (x, .0 + i * .002, z * .8), 30, 2, s=(1.05, 1, .66)); lt(A, [(r * .7, .0), (r * .5, .022), (.0005, .024)], '#f39a2e', (x - r * .12, .078 + i * .002, z * .8 - r * .1), 24, 2, s=(1.05, 1, .6))
[b(A, r, (x, .1, z), '#ffc266', (1, .6, 1), 12) for x, z, r in ((.3, .2, .1), (-.5, -.1, .13), (.9, 0, .08), (-1.1, .1, .07))]
A = M['bonbon'] = Atelier(321) # bonbon pétillant emballé, centré en 0
A.grid('uni', lambda u, v: (math.cos(u * PI) * -.36, math.sin(u * PI) * .34 * math.cos(v * TAU), math.sin(u * PI) * .34 * math.sin(v * TAU)), 18, 30, col=lambda u, v: lin(CITRON if int((v * 6 + u * 1.5) % 2) else '#ff4f9a'), flip=True, jit=0)
for s in (-1, 1): A.grid('uni', lambda u, v: (s * (.3 + u * .36), math.cos(v * TAU) * (.06 + u * .26) * (1 + .22 * math.cos(v * TAU * 6) * u), math.sin(v * TAU) * (.06 + u * .26) * (1 + .22 * math.cos(v * TAU * 6) * u)), 6, 48, tint='#ff86bb', flip=s > 0, jit=0); A.grid('uni', lambda u, v: (s * (.3 + u * .35), math.cos(v * TAU) * (.05 + u * .25) * (1 + .22 * math.cos(v * TAU * 6) * u), math.sin(v * TAU) * (.05 + u * .25) * (1 + .22 * math.cos(v * TAU * 6) * u)), 6, 48, tint='#ffb3d3', flip=s < 0, jit=0)
A = M['miette'] = Atelier(322); bx(A, 1, .8, .9, (0, 0, 0), '#ffffff', e=.28, seg=2)
A = M['guimauve'] = Atelier(323) # spectateur : blanc, le jeu le colore
lt(A, [(.0005, 0), (.46, 0), (.56, .1), (.56, 1.0), (.46, 1.12), (.0005, 1.12)], '#ffffff', n=30, sub=3); yeux(A, (0, .74, .53), .19, .085); b(A, .15, (0, .5, .5), '#a8355a', (1, .8, .4), 14); [b(A, .16, (s * .64, .78, .08), '#ffffff', (1, 1.5, 1), 12, (0, 0, -s * .7)) for s in (-1, 1)]; [b(A, .07, (s * .34, .58, .49), '#ff9db4', (1.2, .8, .4), 10) for s in (-1, 1)]
A = M['creme'] = Atelier(324) # chapeau de crème et sa cerise
for i, (r, y) in enumerate(((.36, .0), (.28, .15), (.18, .29))): tore(A, r * .62, r * .55, (0, y, 0), LAIT, .8, 26)
b(A, .13, (0, .46, 0), FRAISE, n=16); tb(A, [(0, .55, 0), (.04, .68, 0), (.12, .76, 0)], .02, '#5b8a3a', 6, 3)
A = M['tache'] = Atelier(325) # éclaboussure de crème, face à -x
with A.at((0, 0, 0), 0, 1, 0, PI / 2):
    lt(A, [(1.0, 0), (.95, .16), (.6, .2), (.45, .06), (.0005, .04)], LAIT, n=34, sub=2)
    for i in range(9): a = i / 9 * TAU + .2; r = A.r.uniform(.95, 1.35); b(A, A.r.uniform(.2, .36), (math.sin(a) * r, .06, math.cos(a) * r), LAIT, (1, .5, 1), 14)
# ---------- Gâteau d'arrivée, centré en 0, posé sur la nappe ----------
A = M['gateau'] = Atelier(330)
lt(A, [(.0005, 0), (6, 0), (6.4, .2), (9.8, .5), (10.1, .72), (9.7, .8), (.0005, .78)], '#d8f0ff', (0, NAPPE, 0), 72, 2); tore(A, 10, .13, (0, .24, 0), OR, 1, 72)
for y, R, h, c, g, gl in ((.25, 8.3, 3.0, '#ffb3c9', LAIT, 21), (3.25, 5.7, 2.7, '#fff0cf', FRAISE, 22), (5.95, 3.3, 2.3, '#a5e8d2', CHOCO, 23)):
    A.grid('uni', lambda u, v: (math.sin(u * TAU) * R, y + v * h, math.cos(u * TAU) * R), 96, 12, tint=c, flip=False, jit=0)
    rr = np.linspace(R, .0005, max(4, int(R / .5))); A.lathe('uni', [(R, y + h - .25), (R + .1, y + h - .1), (R - .02, y + h + .06)] + [(q, y + h + .08) for q in rr[1:]], 72, tint=g, jit=0); coulure(A, R + .02, y + h, g, int(R * 3), (.45, 1.25), .17, gl)
    tore(A, R + .1, .26, (0, y + .16, 0), LAIT, 1, 72); n = int(R * 4.2)
    for i in range(n): a = i / n * TAU; b(A, .34, (math.sin(a) * (R + .2), y + .2, math.cos(a) * (R + .2)), LAIT, (1, .95, 1), 12)
for i in range(16): # fraises du bord, au premier étage
    a = (i + .5) / 16 * TAU
    if math.cos(a) > .35: continue
    b(A, .55, (math.sin(a) * 7.2, 3.72, math.cos(a) * 7.2), FRAISE, (1, 1.15, 1), 18); [b(A, .16, (math.sin(a) * 7.2 + math.sin(q) * .2, 4.25, math.cos(a) * 7.2 + math.cos(q) * .2), '#5cc45a', (1, .4, 1), 8) for q in (0, 2.1, 4.2)]
vermicelles(A, 70, lambda i: ((lambda a, y: ((math.sin(a) * 8.32, y, math.cos(a) * 8.32), (math.sin(a), 0, math.cos(a))))(i * 2.4, .9 + (i * .618 % 1) * 1.0)), .4, .085)
vermicelles(A, 40, lambda i: ((lambda a, y: ((math.sin(a) * 3.32, y, math.cos(a) * 3.32), (math.sin(a), 0, math.cos(a))))(i * 2.4, 6.5 + (i * .618 % 1) * .6)), .32, .07)
for i in range(9): a = i / 9 * TAU; b(A, .5, (math.sin(a) * 5.75, 4.35, math.cos(a) * 5.75), (CIEL, CITRON, VIOLET)[i % 3], (1, 1, .5), 18, (0, a, 0))
A = M['bougie'] = Atelier(331) # posée en y = 0, haute de 2,2
A.grid('uni', lambda u, v: (math.sin(u * TAU) * .24, v * 1.7, math.cos(u * TAU) * .24), 24, 24, col=lambda u, v: lin(LAIT if int((u * 2 + v * 5) % 2) else '#ff6fa8'), jit=0); b(A, .24, (0, 1.7, 0), LAIT, (1, .4, 1), 16); tb(A, [(0, 1.7, 0), (0, 1.95, 0)], .04, ENCRE, 8, 2)
A = M['flamme'] = Atelier(332); A.lathe('lumiere', [(.0005, 0), (.17, .12), (.2, .28), (.1, .55), (.0005, .78)], 18, tint='#ffb02e', sub=3, jit=0); A.lathe('lumiere', [(.0005, .05), (.1, .14), (.1, .25), (.0005, .45)], 14, (0, 0, .12), '#fff2a0', sub=3, jit=0)
# ---------- Gourmandises du fond : chacune tient dans 10 m, posée en y = 0 ----------
A = M['fond_theiere'] = Atelier(340); C = '#58b8e8'
lt(A, [(.0005, 0), (3.6, 0), (4.0, .25), (3.7, .35), (.0005, .35)], LAIT, n=56); tore(A, 3.85, .12, (0, .3, 0), OR, 1, 56)
lt(A, [(.0005, .3), (1.6, .35), (1.8, .6), (2.9, 1.9), (3.0, 3.1), (2.2, 4.4), (1.5, 4.7), (.0005, 4.75)], C, n=56, sub=5); tore(A, 1.55, .16, (0, 4.72, 0), LAIT, 1, 40); lt(A, [(1.45, 0), (1.3, .4), (.6, .75), (.0005, .85)], C, (0, 4.75, 0), 40); b(A, .36, (0, 5.85, 0), CITRON)
tb(A, [(-2.5, 1.7, 0), (-3.7, 2.2, 0), (-4.1, 3.6, 0), (-4.8, 4.2, 0)], [.75, .52, .36, .42], C, 20, 6); tb(A, [(2.3, 3.7, 0), (3.6, 4.1, 0), (4.3, 3.0, 0), (3.6, 1.7, 0), (2.6, 1.5, 0)], .3, LAIT, 16, 6)
for i in range(9): a = -1.2 + i * .3; [b(A, .3, (math.sin(a + q) * 2.98 + 0, 2.6 + (i % 2) * .5 + d, math.cos(a + q) * 2.98), c, (1, 1, .35), 12, (0, a, 0)) for q, d, c in ((0, .28, LAIT), (.09, 0, LAIT), (-.09, 0, LAIT), (0, -.02, CITRON))]
A = M['fond_donuts'] = Atelier(341)
def donut(p, R, r, c, rot=(0, 0, 0), sd=0):
    with A.at(p, rot[1], 1, rot[0], rot[2]):
        tore(A, R, r, (0, r * .85, 0), '#e9a55a', .85, 48); A.lathe('uni', [(R + math.cos(a) * r * 1.05, r * .92 + math.sin(a) * r * .9 + (.0)) for a in np.linspace(-.12, PI + .12, 14)], 48, tint=c, jit=0)
        vermicelles(A, 34, lambda i: ((lambda a, q: ((math.sin(a) * (R + math.cos(q) * r * 1.03), r * .92 + math.sin(q) * r * .88, math.cos(a) * (R + math.cos(q) * r * 1.03)), (math.sin(a) * math.cos(q), math.sin(q), math.cos(a) * math.cos(q))))(i * 2.4 + sd, .35 + (i * .618 % 1) * 2.4)), .34, .075)
donut((-1.6, 0, 0), 1.9, 1.0, ROSEB, sd=1); donut((-1.4, 1.65, .1), 1.75, .95, CHOCO, sd=2); donut((-1.8, 3.2, 0), 1.6, .9, MENTHE, sd=3); donut((2.9, 2.35, .8), 1.7, .95, CITRON, (PI / 2 - .2, -.25, 0), 4)
A = M['fond_cupcakes'] = Atelier(342)
for x, z, s, c, d in ((-2.7, 0, 1.15, ROSEB, FRAISE), (.7, -.6, 1.45, LAIT, CIEL), (3.6, .4, 1.0, VIOLET, CITRON)):
    with A.at((x, 0, z), 0, s):
        A.grid('uni', lambda u, v: (math.sin(u * TAU) * (1.05 + v * .42) * (1 + .035 * math.cos(u * TAU * 22)), v * 1.4, math.cos(u * TAU) * (1.05 + v * .42) * (1 + .035 * math.cos(u * TAU * 22))), 132, 5, tint=d, jit=0)
        lt(A, [(1.45, 1.35), (1.75, 1.6), (1.5, 2.0), (.0005, 2.1)], '#e9a55a', n=40); [tore(A, r * .6, r * .62, (0, y, 0), c, .75, 36) for r, y in ((1.35, 2.05), (1.05, 2.65), (.72, 3.2), (.4, 3.65))]; b(A, .36, (0, 4.15, 0), FRAISE); tb(A, [(0, 4.4, 0), (.1, 4.8, 0), (.4, 5.05, 0)], .05, '#5b8a3a', 8, 4)
A = M['fond_macarons'] = Atelier(343)
for i, (x, y, z, c, rx, rz) in enumerate([(-1.7, 0, 0, FRAISE, 0, 0), (-1.6, 1.42, .1, CITRON, 0, 0), (-1.8, 2.84, 0, MENTHE, 0, 0), (-1.6, 4.26, 0, VIOLET, 0, .06), (2.3, 0, .2, CIEL, 0, 0), (2.4, 1.42, .1, ROSEB, 0, -.05), (2.9, 4.6, .9, '#ff9a3d', PI / 2 - .25, 0)]):
    with A.at((x, y, z), 0, .95, rx, rz): lt(A, [(.0005, 0), (1.5, .02), (1.8, .22), (1.78, .5)], c, n=44); lt(A, [(1.78, .95), (1.8, 1.22), (1.5, 1.46), (.0005, 1.5)], c, n=44); tore(A, 1.72, .13, (0, .5, 0), fonce(c, .88), 1, 44); tore(A, 1.72, .13, (0, .96, 0), fonce(c, .88), 1, 44); lt(A, [(1.62, .5), (1.72, .73), (1.62, .95)], LAIT, n=44)
A = M['fond_fruits'] = Atelier(344)
def fraise(p, s, rz=0, rx=0):
    with A.at(p, 0, s, rx, rz):
        lt(A, [(.0005, -1.35), (.5, -1.05), (1.05, -.1), (1.0, .6), (.5, .95), (.0005, 1.0)], FRAISE, n=36, sub=5)
        for i in range(36): a = i * 2.4; y = -.95 + (i / 36) * 1.6; R = np.interp(y, [-1.35, -1.05, -.1, .6, .95], [0, .5, 1.05, 1.0, .5]); b(A, .06, (math.sin(a) * R, y, math.cos(a) * R), CITRON, (.8, 1.3, .8), 8)
        [feuille(A, (0, .95, 0), (math.cos(q), .25, math.sin(q)), .95, .24, '#56c257', .5) for q in np.linspace(0, TAU, 8)[:-1]]; tb(A, [(0, .9, 0), (.05, 1.3, 0), (.25, 1.6, 0)], .09, '#4aa84e', 10, 3)
fraise((-2.7, 2.0, 0), 1.5, .12); fraise((-.35, 1.2, 1.9), 1.0, -1.35)
for x, y in ((2.2, 1.25), (4.2, 1.15)): b(A, 1.25, (x, y, 0), '#d8203f', n=32); b(A, .2, (x - .45, y + .6, 1.0), '#ff9cab', (1, .7, .4), 10)
tb(A, [(2.2, 2.3, 0), (2.6, 4, 0), (3.5, 5.3, 0)], .1, '#5b8a3a', 10, 5); tb(A, [(4.2, 2.2, 0), (4.1, 3.8, 0), (3.5, 5.3, 0)], .1, '#5b8a3a', 10, 5); feuille(A, (3.5, 5.2, 0), (-1, .3, .3), 2.2, .5, '#56c257', .3)
A = M['fond_sucettes'] = Atelier(345)
for x, z, h, R, c, c2 in ((-3.1, 0, 3.9, 1.6, FRAISE, LAIT), (.2, -.6, 5.4, 1.9, CIEL, CITRON), (3.4, .2, 3.5, 1.45, MENTHE, VIOLET)):
    tb(A, [(x, -.1, z), (x, h, z)], .15, LAIT, 14, 4); q = 7 if R > 1.7 else 6
    for s in (-1, 1): A.grid('uni', lambda u, v: (x + math.sin(u * TAU) * v * R, h + math.cos(u * TAU) * v * R, z + s * .36 * math.sqrt(max(0, 1 - v ** 6))), 72, 16, col=lambda u, v: lin(c if math.sin(u * TAU * 3 + v * q) > 0 else c2), flip=s < 0, jit=0)
b(A, .5, (-3.1, 2.15, .15), CITRON, (1.5, .8, .5), 14, (0, 0, .4)); b(A, .5, (-3.1, 2.15, .15), CITRON, (1.5, .8, .5), 14, (0, 0, -.4))
[b(A, r, (x, r * .8, z), BONB[i % 6], (1, .85, 1), 20) for i, (x, z, r) in enumerate(((-1.6, 1.0, .6), (-.6, 1.4, .45), (1.6, 1.1, .7), (2.5, 1.5, .4), (4.5, 1.0, .5), (-4.5, .9, .5)))]
A = M['fond_crepes'] = Atelier(346); lt(A, [(.0005, 0), (3.4, 0), (4.1, .35), (3.8, .45), (.0005, .4)], '#ffb8d0', n=56)
for i in range(7): R = 2.85 + A.r.uniform(-.15, .15); lt(A, [(.0005, -.27), (R - .25, -.27), (R, -.05), (R - .02, .1), (R - .3, .26), (.0005, .27)], ('#f0b050', '#f6bd66')[i % 2], (A.r.uniform(-.15, .15), .68 + i * .54, A.r.uniform(-.1, .1)), 48)
A.lathe('uni', [(2.2, 4.17), (2.0, 4.27), (.0005, 4.28)], 44, tint='#c55f17', jit=0); coulure(A, 2.75, 4.2, '#c55f17', 9, (.6, 2.6), .2, 9); lt(A, [(2.98, 4.12), (2.8, 4.24), (2.0, 4.25)], '#c55f17', n=48); bx(A, 1.3, .55, 1.3, (0, 4.5, .1), '#ffe873', (0, .5, 0), .2)
A = M['fond_lait'] = Atelier(347)
lt(A, [(.0005, 0), (1.55, 0), (1.7, .2), (1.7, 4.2), (1.4, 5.0), (.75, 5.8), (.72, 6.9), (.86, 7.0), (.86, 7.3), (.0005, 7.35)], '#f4fbff', (-1.9, 0, -.3), 48, 4); lt(A, [(.95, 0), (1.0, .1), (.98, .5), (.0005, .62)], '#ff5470', (-1.9, 7.0, -.3), 30); lt(A, [(1.72, 1.5), (1.8, 1.65), (1.8, 3.3), (1.72, 3.45)], CIEL, (-1.9, 0, -.3), 48); b(A, .55, (-1.9, 2.5, 1.35), LAIT, (1, 1.15, .4), 20); yeux(A, (-1.9, 2.6, 1.55), .2, .09)
def cookie(p, s, rx=0, ry=0, rz=0):
    with A.at(p, ry, s, rx, rz):
        lt(A, [(.0005, 0), (1.5, 0), (1.72, .2), (1.55, .45), (.0005, .52)], '#dc9a50', n=40)
        for i in range(13): a = i * 2.4; r = .4 + 1.0 * math.sqrt(i / 13); b(A, .2, (math.sin(a) * r, .48, math.cos(a) * r), CHOCOF, (1.1, .7, 1), 10)
[cookie((2.0 + A.r.uniform(-.15, .15), i * .5, 0), 1.05, 0, i) for i in range(4)]; cookie((3.3, 1.7, 1.6), 1.05, 1.25, .3)
A = M['fond_glace'] = Atelier(348)
lt(A, [(.0005, 0), (1.7, 0), (1.75, .15), (.6, .45), (.35, .9), (.4, 1.3), (1.6, 2.0), (2.5, 3.8), (2.7, 4.1), (2.5, 4.15), (.0005, 4.0)], '#c9efff', n=48, sub=4)
for x, z, c in ((-1.1, .3, ROSEB), (1.1, .3, '#ffe39a'), (0, -.7, CHOCO)): b(A, 1.5, (x, 4.9, z), c, n=36); tore(A, 1.32, .25, (x, 4.45, z), c, .8, 36)
b(A, 1.1, (0, 6.3, 0), LAIT, (1.1, .7, 1.1), 28); b(A, .42, (0, 7.2, 0), FRAISE); lt(A, [(.3, 0), (.32, 5)], '#f0b050', (1.6, 4.5, -.6), 20, 1, (0, 0, -.35))
with A.at((-1.9, 5.6, -.2), 0, 1, 0, .4): bx(A, 1.1, 2.6, .25, (0, .6, 0), '#ffd384', e=.1); [bx(A, .9, .06, .3, (0, -.3 + i * .45, 0), '#e9a55a', e=.02, seg=1) for i in range(5)]
A = M['gelee'] = Atelier(349) # le jeu la fait trembler
A.grid('uni', lambda u, v: (lambda a, r: (math.sin(a) * r, v * 3.2, math.cos(a) * r))(u * TAU, (2.7 - .9 * v ** 1.6) * (1 + .09 * math.cos(u * TAU * 10)) * (1 if v < .93 else 1 - (v - .93) * 3)), 120, 18, col=lambda u, v: lin('#ff5a86') * mix(.85, 1.15, v), jit=0); A.lathe('uni', [(1.6, 3.14), (1.4, 3.24), (.7, 3.2), (.0005, 3.05)], 60, tint='#ff7ba0', jit=0)
tore(A, .45, .4, (0, 3.35, 0), LAIT, .8, 26); tore(A, .25, .3, (0, 3.75, 0), LAIT, .8, 24); b(A, .3, (0, 4.2, 0), '#d8203f'); lt(A, [(.0005, -.25), (3.2, -.25), (3.6, .0), (3.3, .06), (.0005, .02)], '#fff6e6', n=56, sub=2)
# ---------- Devant et décor lointain ----------
for k in range(3):
    A = M[f'devant{k}'] = Atelier(360 + k)
    for i in range(6): x = -3.6 + i * 1.45 + A.r.uniform(-.3, .3); z = A.r.uniform(-.5, .7); r = A.r.uniform(.28, .5); c = BONB[(i + k * 2) % 6]; b(A, r, (x, r * .75, z), c, (1, .8, 1), 20) if (i + k) % 3 else (tore(A, r * .75, r * .42, (x, r * .4, z), c, .9, 26))
    if k == 1: [b(A, .55, (x, .4, .5), LAIT, (1.1, .8, 1), 20) for x in (-1.5, 2.2)]
A = M['cuillere'] = Atelier(364); tb(A, [(-4.6, .25, 0), (-1, .32, 0), (1.5, .2, 0), (2.4, .22, 0)], [.34, .22, .2, .34], CHROME, 16, 6); A.lathe('uni', [(.0005, -.32), (.8, -.2), (1.15, .06), (1.05, .1), (.7, -.08), (.0005, -.2)], 40, (3.7, .34, 0), CHROME, sub=3, s=(1.35, 1, .95), jit=0)
A = M['haie'] = Atelier(370) # 24 m de verdure ronde, avec fleurs
for i in range(17): x = -12 + i * 1.5; r = A.r.uniform(2.4, 3.6); b(A, r, (x, r * .55, A.r.uniform(-1.4, 1.2)), VERTS[i % 3], (1, .95, .9), 22)
for i in range(16): x, y = -11.5 + i * 1.5, A.r.uniform(1.5, 4.2); [b(A, .42, (x + math.sin(a) * .5, y + math.cos(a) * .5, 3.3), (ROSEB, CITRON, LAIT, '#ff9a3d')[i % 4], (1, 1, .5), 10) for a in np.linspace(0, TAU, 6)[:-1]]; b(A, .32, (x, y, 3.5), ('#ffb02e', '#ff7a3d')[i % 2], (1, 1, .6), 10)
A = M['arbre'] = Atelier(371); tb(A, [(0, -.5, 0), (.3, 4, 0), (0, 8, 0)], [1.3, .9, .8], '#a8693c', 18, 6); [b(A, r, p, c, (1, .92, 1), 28) for r, p, c in ((4.2, (0, 11, 0), VERTS[0]), (3.2, (-3.4, 9.6, .8), VERTS[1]), (3.3, (3.4, 9.8, .6), VERTS[2]), (2.9, (.6, 13.8, .4), VERTS[1]))]; [b(A, .55, p, FRAISE, n=14) for p in ((-3, 10, 3.7), (.5, 11.5, 4.1), (3.2, 9.2, 3.7), (-.8, 8.6, 3.6), (1.6, 14, 3))]
A = M['tournesol'] = Atelier(372); tb(A, [(0, -.5, 0), (.4, 5, 0), (0, 9.5, .4)], .3, '#4fae4c', 14, 6); feuille(A, (.3, 4, 0), (1, .5, .3), 3.4, .9, '#56c257', .3); feuille(A, (.3, 3, 0), (-1, .5, .3), 3.2, .9, '#4fae4c', .3)
[b(A, 1.1, (math.sin(a) * 2.3, 9.8 + math.cos(a) * 2.3, .7), CITRON, (.62, 1.3, .3), 14, (0, 0, -a)) for a in np.linspace(0, TAU, 14)[:-1]]; b(A, 1.6, (0, 9.8, .8), CHOCO, (1, 1, .45), 28); yeux(A, (0, 10.0, 1.5), .5, .2)
A = M['nuage'] = Atelier(373); nuage(A, [(0, 0, 0, 3), (3, -.5, .4, 2.3), (-3, -.4, .3, 2.4), (5, -1, 0, 1.5), (-5.1, -1, 0, 1.6), (1.4, 1.3, -.5, 2.1)])
A = M['abeille'] = Atelier(374); b(A, .42, (0, 0, 0), CITRON, (1.35, 1, 1), 24); [tore(A, r, .07, (x, 0, 0), ENCRE, 1.3, 24, (0, 0, PI / 2)) for x, r in ((-.18, .37), (.12, .38))]; b(A, .3, (.52, .06, 0), CITRON, n=20); [b(A, .075, (.74, .12, s * .13), ENCRE, n=10) for s in (-1, 1)]; [tb(A, [(.62, .28, s * .08), (.74, .5, s * .16)], .025, ENCRE, 6, 2) for s in (-1, 1)]; lt(A, [(.0005, 0), (.08, .05), (.0005, .25)], ENCRE, (-.55, 0, 0), 10, 1, (0, 0, PI / 2))

ESSAI = 'essai' in sys.argv; MAT = materials(); objs = []; Sc = cycles(48); N = 24 if ESSAI else 192
for i, (n, A) in enumerate(M.items()):
    for o in A.build(n, MAT): o.location = (i * 120, 0, 0); objs.append(o); o.visible_shadow = not o.name.endswith('lumiere')
for m in MAT.values(): n = m.node_tree.nodes['Principled BSDF'].inputs['Normal']; [m.node_tree.links.remove(l) for l in list(n.links)]
log('sommets', sum(len(o.data.vertices) for o in objs), {o.name: len(o.data.vertices) for o in objs if len(o.data.vertices) > 9000})
W = bpy.data.worlds.new('ciel'); Sc.world = W; W.use_nodes = True; bg = W.node_tree.nodes['Background']; bg.inputs[1].default_value = 1.05
nt = W.node_tree; tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange'); cr = nt.nodes.new('ShaderNodeValToRGB'); mr.inputs['From Min'].default_value = -1; e = cr.color_ramp.elements
e[0].position = .3; e[0].color = (*lin('#ffd9dc'), 1); e[1].position = .7; e[1].color = (*lin('#e4f4ff'), 1); nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], mr.inputs['Value']); nt.links.new(mr.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0])
so = sun((-14, 30, 16), '#fff0d8', 3.0); so.hide_render = True; cuire(objs, 'jourA', ('DIRECT', 'INDIRECT'), N); log('cuisson 1'); so.hide_render = False; bg.inputs[1].default_value = 0; cuire(objs, 'jourB', ('INDIRECT',), N); log('cuisson 2')
for o in objs:
    if 'lumiere' in o.name: continue
    me = o.data; me.color_attributes.new('jour', 'FLOAT_COLOR', 'POINT'); c = combler(me, lire(me, 'jourA') + lire(me, 'jourB'))
    if o.name.split('_')[0] in ('bonbon', 'miette', 'tartine'): c = np.tile(c.mean(0), (len(c), 1)).astype(np.float32)  # ils tournent : lumière égale partout
    me.color_attributes['jour'].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
exporter(objs, os.path.join(HERE, '..', 'public', 'brume3d', 'course'), ('jour',), nom=lambda o: o.name.rsplit('_', 1)[0]); log('exporté')
