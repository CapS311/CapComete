# Arène du mini-jeu Tous à la baille ! : un parcours d'obstacles posé dans une baignoire géante. Style pâte à modeler.
# blender -b --factory-startup --python bain.py -- cuire   (ajouter « essai » pour une cuisson rapide)
# Repère : le parcours s'enfonce vers -z, le dessus de chaque plateforme est à y = 0. Mêmes mesures que shared/bain.js.
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pluie.py'), encoding='utf8').read().split('\nM = {}\n')[0])
EMAIL = '#fdfbf6'; CHROME = '#dfe7f2'; MENTHE = ('#9fe3d0', '#b9eedd', '#8ad8c6'); ROSEP = ('#ffb7cf', '#ffc9da', '#ff9fc0'); JAUNE = '#ffd23f'; CORAIL = '#ff6f61'; CIEL = '#6cc6ff'; VIOLET = '#a98bf0'; NAVY = '#3b3f7a'
tore = lambda A, R, r, p, c, k=1.0, n=36, rot=(0, 0, 0), s=1: A.lathe('uni', [(R + math.cos(a) * r, math.sin(a) * r * k) for a in np.linspace(-PI, PI, 13)], n, p, tint=c, r=rot, s=s, jit=0)
rond = lambda A, r, p, c, h=.03, s=(1, 1, 1), rot=(0, 0, 0): A.lathe('uni', [(r, 0), (r * .82, h), (.0005, h)], 22, p, c, r=rot, s=s, jit=0)

M = {}
# ---------- Plateformes ----------
def eponge(nom, seed, w, l, c, c2):
    A = M[nom] = Atelier(seed); A.box('uni', w, 1.35, l, (0, -.69, 0), b=.42, seg=3, tint=c, jit=0); A.box('uni', w - .1, .6, l - .1, (0, -1.6, 0), b=.26, seg=3, tint=c2, jit=0); F = fonce(c, .72); L = []
    for _ in range(400):
        x, z, r = A.r.uniform(-w / 2 + .6, w / 2 - .6), A.r.uniform(-l / 2 + .6, l / 2 - .6), A.r.uniform(.12, .36)
        if len(L) < w * l * .42 and all(math.hypot(x - a, z - b) > r + q + .22 for a, b, q in L): L.append((x, z, r)); rond(A, r, (x, -.016, z), F, .022, (1.25, 1, .9))
    for i in range(int(w * 1.6)): rond(A, A.r.uniform(.1, .24), (A.r.uniform(-w / 2 + .6, w / 2 - .6), A.r.uniform(-1.05, -.4), l / 2 - .012), F, .022, (1.2, 1, .9), (PI / 2, 0, 0))
    return A
eponge('eponge1', 201, 12, 6.5, '#ffd75a', '#4fc48c'); eponge('eponge2', 202, 12, 6, '#ff9fc0', '#8a7bf0'); eponge('eponge3', 203, 12, 6, '#86dcf5', '#ffb23f')
A = M['depart'] = Atelier(204) # pont de baignoire en bois et tapis à rayures
for i in range(11): z = -4.4 + i * .88; A.box('uni', 15 + (.3 if i % 2 else 0), .42, .8, (0, -.24, z), b=.15, seg=3, tint=(BOISC, '#e2ab72', '#cc8c50')[i % 3], jit=.02)
for s in (-1, 1): A.box('uni', .9, .5, 9.8, (s * 5.6, -.62, 0), b=.2, seg=3, tint=BOISM, jit=0); boudin(A, [(s * 7.35, .12, 4.4), (s * 7.35, .12, -4.4)], .24, BOISM, 10)
for i in range(9): A.box('uni', 1.13, .1, 6.2, (-4.5 + i * 1.125, .0, -.6), b=.045, seg=2, tint=('#ff7f8f', EMAIL, '#4fb8e8')[i % 3], jit=0)
[A.tube('uni', [(x, .02, -.6 + s * 3.1), (x + .03, .0, -.6 + s * 3.5)], .06, 6, 2, EMAIL, jit=0) for x in np.linspace(-4.9, 4.9, 26) for s in (-1, 1)]
A = M['ilot'] = Atelier(205); A.box('uni', 10, 1.5, 4.5, (0, -.75, 0), b=.62, seg=3, tint='#ff9f8a', jit=0); tore(A, 1.3, .1, (0, .0, 0), '#ffc4b4', .5); A.prism('uni', ETOILE(.95), .06, (0, .0, 0), (-PI / 2, 0, 0), tint='#ffc4b4', jit=0)
for s in (-1, 1): tore(A, .55, .07, (s * 3.1, 0, 0), '#ffc4b4', .5)
# ---------- 1. Bouées canards ----------
for k, (c, c2, bec) in enumerate((('#ffd23f', '#fff3c4', '#ff8a3d'), ('#ff8fb8', '#ffe3ee', '#ffb23f'), ('#58d0c4', '#dcfbf4', '#ff8a3d'))):
    A = M[f'bouee{k}'] = Atelier(210 + k); tore(A, 1.17, .4, (0, -.12, 0), c, .92, 40)
    A.grid('uni', lambda u, v: (math.sin(v * TAU) * u * 1.0, -.02 - .05 * math.sin(u * PI / 2), math.cos(v * TAU) * u * 1.0), 6, 40, col=lambda u, v: lin(c2) if int(v * 10) % 2 else lin(CORAIL if k != 1 else VIOLET), jit=0); A.ball('uni', .2, (0, -.03, 0), (1, .3, 1), 16, tint=EMAIL, jit=0)
    A.tube('uni', [(0, -.05, -1.35), (0, .5, -1.62), (0, .95, -1.6)], [.4, .3, .3], 18, 5, c, jit=0); A.ball('uni', .52, (0, 1.22, -1.52), (1, .95, 1), 26, tint=c, jit=0)
    A.ball('uni', .25, (0, 1.12, -1.02), (1.2, .48, 1.05), 18, tint=bec, jit=0); A.ball('uni', .16, (0, 1.75, -1.55), (.7, 1.1, .7), 12, (.3, 0, .2), tint=c, jit=0)
    for s in (-1, 1): A.ball('uni', .125, (s * .23, 1.36, -1.09), (.9, 1.2, .55), 14, tint='#fffdf8', jit=0); A.ball('uni', .075, (s * .22, 1.36, -1.02), (.9, 1.2, .5), 12, tint='#1c1a3a', jit=0); A.ball('uni', .36, (s * 1.45, .06, .15), (.42, .62, 1.15), 16, (0, s * .2, 0), tint=c, jit=0)
    A.ball('uni', .3, (0, .22, 1.55), (.8, 1.1, .8), 14, (.5, 0, 0), tint=c, jit=0)
# ---------- 2. Corniche et gants de ménage ----------
A = M['corniche'] = Atelier(220); A.box('uni', 3.3, 1.1, 17, (0, -.62, 0), b=.18, seg=3, tint=EMAIL, jit=0); G = [8.5 - 2.6 - 2.35 * i for i in range(6)]
for i in range(3):
    for j in range(17): A.box('uni', .98, .16, .93, (-1.03 + i * 1.05, -.075, 8 - j), b=.07, seg=2, tint=MENTHE[(i + j) % 3] if (i + j) % 2 else EMAIL, jit=0)
A.box('uni', 1.1, 6.2, 17, (-2.2, 2.0, 0), b=.2, seg=3, tint=EMAIL, jit=0)
for j in range(17):
    for i in range(4): A.box('uni', .14, .94, .94, (-1.63, .56 + i * 1.02, 8 - j), b=.06, seg=2, tint=ROSEP[A.r.integers(3)] if (i + j) % 3 else '#fff0f4', jit=0)
boudin(A, [(-2.2, 5.1, 8.3), (-2.2, 5.1, 0), (-2.2, 5.1, -8.3)], .34, CORAIL, 10)
for z in G: tore(A, .66, .15, (-1.56, .95, z), CHROME, 1, 28, (0, 0, PI / 2)); A.lathe('uni', [(.62, -.05), (.6, .02), (.0005, .02)], 26, (-1.55, .95, z), '#3a2a55', r=(0, 0, -PI / 2), jit=0)
A = M['bras'] = Atelier(221) # longueur 1 vers +x, étiré par le jeu
A.tube('uni', [(0, 0, 0), (.5, 0, 0), (1, 0, 0)], .2, 14, 6, '#ffe27a', jit=0); [tore(A, .22, .045, (x, 0, 0), CORAIL, 1.2, 18, (0, 0, PI / 2)) for x in np.linspace(.05, .95, 10)]
A = M['gant'] = Atelier(222); J, J2 = '#ff5d8f', '#ff86ab' # poing fermé, tourné vers +x
A.lathe('uni', [(.0005, -.5), (.46, -.5), (.5, -.42), (.38, -.2), (.4, .1), (.42, .3)], 24, (-.35, 0, 0), J2, r=(0, 0, -PI / 2), sub=2, jit=0); tore(A, .47, .09, (-.82, 0, 0), '#fff0f4', 1, 24, (0, 0, PI / 2))
A.box('uni', .85, 1.02, 1.1, (.32, 0, 0), b=.36, seg=3, tint=J, jit=0)
for i in range(4): y = .37 - i * .25; A.tube('uni', [(.4, y, .5), (.78, y, .42), (.92, y, .05), (.82, y, -.3), (.5, y, -.38)], .165, 14, 4, J if i % 2 else J2, jit=0)
A.tube('uni', [(.05, .42, .3), (.4, .66, .2), (.72, .62, -.05)], [.2, .19, .17], 14, 4, J2, jit=0); A.ball('uni', .175, (.74, .62, -.06), n=14, tint=J2, jit=0)
# ---------- 3. Rouleaux-brosses : axe le long de z ----------
A = M['rouleau'] = Atelier(230); L = 11.4; R = 1.25; COUL = (CIEL, JAUNE, CORAIL)
A.grid('uni', lambda u, v: (math.sin(v * TAU) * (R - .13), math.cos(v * TAU) * (R - .13), (u - .5) * L), 46, 48, col=lambda u, v: lin(EMAIL) if int((v * 6 + u * 3) % 2) else lin('#bfe6ff'), jit=0)
for i in range(38):
    for q in range(6): a = q / 6 * TAU + i * .165; z = (i + .5) / 38 * (L - .5) - (L - .5) / 2; A.ball('uni', .15, (math.sin(a) * (R - .12), math.cos(a) * (R - .12), z), (.95, .95, .95), 8, tint=COUL[q % 3], jit=0)
for s in (-1, 1): A.lathe('uni', [(1.12, -.1), (1.18, 0), (1.05, .16), (.5, .3), (.0005, .32)], 32, (0, 0, s * L / 2), OR, r=(s * PI / 2, 0, 0), sub=2, jit=0)
# ---------- 4. Savon rond, flacon et brosse à dents ----------
A = M['savon'] = Atelier(240); A.lathe('uni', [(.0005, -1.7), (5.4, -1.6), (6.3, -1.3), (6.55, -.7), (6.4, -.18), (6.05, -.01), (5.2, 0), (4.4, 0), (3.6, 0), (2.8, 0), (2.1, 0), (1.6, 0), (1.3, 0), (1.12, 0)], 72, tint='#c7a8ff', jit=0)
for r, c in ((5.6, '#e3d3ff'), (3.4, '#e3d3ff')): A.lathe('uni', [(r + .16, 0), (r + .12, .035), (r - .12, .035), (r - .16, 0)], 64, tint=c, jit=0)
for i in range(10): a = i / 10 * TAU; rond(A, .3, (math.sin(a) * 4.5, .0, math.cos(a) * 4.5), '#b48df5', .03)
A.lathe('uni', [(.0005, 0), (1.12, 0), (1.2, .14), (1.2, 2.7), (1.05, 3.15), (.55, 3.45), (.5, 3.7)], 40, tint='#35b8a6', sub=2, jit=0); A.lathe('uni', [(1.21, .8), (1.25, .86), (1.25, 2.1), (1.21, 2.16)], 40, tint='#fff6e6', jit=0)
for k in range(5): a = k / 5 * TAU; A.ball('uni', .26, (math.sin(a) * 1.22, 1.48, math.cos(a) * 1.22), (.9, 1.1, .4), 16, (0, a, 0), tint=(CORAIL, JAUNE, CIEL)[k % 3], jit=0)
A.lathe('uni', [(.0005, 0), (.62, 0), (.66, .1), (.62, .5), (.22, .56), (.2, 1.0), (.5, 1.02), (.54, 1.18), (.4, 1.32), (.0005, 1.34)], 28, (0, 3.6, 0), '#fff6e6', jit=0); A.tube('uni', [(0, 4.78, 0), (.6, 4.82, .1), (1.1, 4.72, .2)], [.17, .15, .11], 12, 4, '#fff6e6', jit=0)
A = M['brosse'] = Atelier(241) # de x = 1 à x = 6,1
A.tube('uni', [(1.0, .42, 0), (2.4, .45, 0), (3.6, .4, 0), (4.6, .42, 0)], [.28, .31, .24, .17], 18, 5, '#ff5a4a', jit=0); [A.tube('uni', [(1.5 + i * .5, .73, -.12), (1.5 + i * .5, .75, .12)], .07, 8, 2, EMAIL, jit=0) for i in range(4)]
A.box('uni', 1.75, .3, .56, (5.25, .46, 0), b=.13, seg=3, tint='#ff5a4a', jit=0); [A.box('uni', .27, .34, .46, (4.6 + i * .31, .19, 0), b=.08, seg=2, tint=('#ffffff', '#7fd6ff')[i % 2], jit=0) for i in range(5)]
for i in range(5): A.box('uni', .27, .26, .46, (4.6 + i * .31, .68, 0), b=.08, seg=2, tint=('#7fd6ff', '#ffffff')[i % 2], jit=0)
# ---------- 5. Pente savonneuse et papier ----------
ANG = math.atan2(5.5, 22); LP = math.hypot(5.5, 22); A = M['pente'] = Atelier(250)
with A.at((0, 0, 0), 0, 1, ANG):
    A.box('uni', 11, 1.1, LP + .5, (0, -.6, -LP / 2), b=.2, seg=3, tint=EMAIL, jit=0)
    for i in range(10):
        for j in range(20): A.box('uni', 1.05, .16, LP / 20 - .06, (-4.95 + i * 1.1, -.08, -(j + .5) * LP / 20), b=.065, seg=2, tint=('#8fd4ff', '#a9dfff', '#7ac8fb')[(i * 2 + j) % 3], jit=0)
    for k in range(17): x, z = A.r.uniform(-4.2, 4.2), -A.r.uniform(1, LP - 1.5); A.lathe('uni', [(1, 0), (.75, .028), (.4, .03), (.0005, .03)], 24, (x, .0, z), '#e6f8ff', s=(A.r.uniform(.5, 1.1), 1, A.r.uniform(.9, 1.7)), wob=.25, jit=0)
    for s in (-1, 1): boudin(A, [(s * 5.55, .02, 0), (s * 5.55, .02, -LP / 2), (s * 5.55, .02, -LP)], .27, JAUNE, 14)
    for s in (-1, 1): [A.ball('uni', A.r.uniform(.35, .7), (s * (5.7 + A.r.uniform(0, .5)), -.7 - A.r.uniform(0, .5), -z), n=14, tint='#ffffff', jit=0) for z in np.linspace(.5, LP - .5, 22)]
A = M['papier'] = Atelier(251) # rouleau couché, axe x, rayon 0,62
A.lathe('uni', [(.24, -1.5), (.58, -1.5), (.62, -1.44), (.62, 1.44), (.58, 1.5), (.24, 1.5)], 34, tint='#ffffff', r=(0, 0, PI / 2), jit=0); A.lathe('uni', [(.25, 1.49), (.19, 1.49), (.19, -1.49), (.25, -1.49)], 22, tint='#c99a6a', r=(0, 0, PI / 2), jit=0)
for i in range(5): a = i / 5 * TAU; A.box('uni', 2.86, .03, .05, (0, math.cos(a) * .62, math.sin(a) * .62), (a, 0, 0), b=.012, seg=1, tint='#ffb7cf', jit=0)
for i in range(5): a = i / 5 * TAU + .6; [A.ball('uni', .1, (x, math.cos(a) * .615, math.sin(a) * .615), (1, .22, 1), 10, (a, 0, 0), tint='#ffc9da', jit=0) for x in (-1.0, 0, 1.0)]
A = M['portique'] = Atelier(252) # d'où tombe le papier
for s in (-1, 1): A.lathe('uni', [(.7, 0), (.72, .2), (.4, .5), (.34, 1.2), (.32, 6.2), (.4, 6.5)], 26, (s * 6.6, -.2, 0), CHROME, sub=2, jit=0); A.ball('uni', .62, (s * 6.6, 6.5, 0), n=26, tint=CORAIL, jit=0)
A.tube('uni', [(-6.6, 6.5, 0), (0, 6.9, 0), (6.6, 6.5, 0)], .33, 18, 10, CHROME, jit=0); A.box('uni', 8.6, 2.0, .4, (0, 8.1, 0), b=.18, seg=3, tint=NAVY, jit=0)
for s in (-1, 1): A.tube('uni', [(s * 3, 6.8, 0), (s * 3, 7.4, 0)], .16, 10, 2, CHROME, jit=0)
[A.ball('uni', .17, (-4.1 + i * .82, y, .22), n=12, tint=(JAUNE, CORAIL, CIEL)[i % 3], jit=0) for i in range(11) for y in (7.22, 8.98)]
# ---------- Arrivée ----------
A = M['arrivee'] = Atelier(260); A.box('uni', 15.2, 1.3, 12, (0, -.65, 0), b=.36, seg=3, tint=EMAIL, jit=0); A.box('uni', 15.5, .3, 12.3, (0, -.72, 0), b=.13, seg=2, tint=OR, jit=0)
for i in range(20): [A.box('uni', .7, .05, .5, (-6.65 + i * .7, .0, 3 - .25 + j * .5), b=.015, seg=1, tint=(NAVY, '#ffffff')[(i + j) % 2], jit=0) for j in range(2)]
A.lathe('uni', [(1.05, 0), (1.08, .1), (.98, .2), (.94, .82), (1.04, .92), (1.0, 1.0), (.0005, 1.0)], 40, (0, 0, -2.9), OR, jit=0); A.prism('uni', ETOILE(.42), .12, (0, .5, -1.93), tint='#ffffff', jit=0)
for s in (-1, 1): # deux robinets, chaud et froid
    A.lathe('uni', [(1.1, 0), (1.12, .16), (.75, .45), (.55, 1.3), (.62, 1.6)], 30, (s * 4.9, 0, -4.4), CHROME, sub=2, jit=0); A.ball('uni', .55, (s * 4.9, 1.95, -4.4), n=22, tint=(CIEL, CORAIL)[s > 0], jit=0)
    for k in range(4): a = k * PI / 2 + .4; A.tube('uni', [(s * 4.9, 1.95, -4.4), (s * 4.9 + math.sin(a) * 1.2, 1.95, -4.4 + math.cos(a) * 1.2)], .2, 12, 3, CHROME, jit=0); A.ball('uni', .33, (s * 4.9 + math.sin(a) * 1.25, 1.95, -4.4 + math.cos(a) * 1.25), n=16, tint=EMAIL, jit=0)
A.lathe('uni', [(1.5, 0), (1.52, .2), (1.0, .55), (.8, 1.2)], 34, (0, 0, -4.9), CHROME, sub=2, jit=0); A.tube('uni', [(0, .8, -4.9), (0, 4.2, -5.0), (0, 6.9, -4.9), (0, 7.9, -3.9), (0, 7.4, -3.0), (0, 6.6, -2.9)], [.75, .7, .7, .72, .72, .74], 26, 7, CHROME, jit=0); tore(A, .74, .15, (0, 6.55, -2.9), OR, 1.2, 32)
A.lathe('uni', [(.66, .02), (.0005, .02)], 24, (0, 6.55, -2.9), '#5a6a90', r=(PI, 0, 0), jit=0)
A = M['borne'] = Atelier(261); A.lathe('uni', [(.42, 0), (.44, .14), (.2, .34), (.16, 1.9), (.26, 2.05)], 22, tint='#fff6e6', sub=2, jit=0); [tore(A, .19, .06, (0, y, 0), CORAIL, 1.4, 18) for y in (.6, 1.05, 1.5)]
A = M['mousse'] = Atelier(262); [A.ball('uni', r, (x, y, z), (1, .9, 1), 14, tint='#ffffff', jit=0) for x, y, z, r in ((0, .1, 0, .85), (.85, 0, .2, .6), (-.8, .02, .15, .66), (.3, .05, -.7, .6), (-.45, 0, -.65, .5), (.2, .0, .75, .55), (1.35, -.08, -.25, .36), (-1.35, -.08, -.2, .34), (.1, .62, .1, .45))]
# ---------- La salle de bain ----------
A = M['baignoire'] = Atelier(270); PRO = [(16.6, -6), (17.4, -3), (18.2, 0), (19, 1.7), (20, 2.5), (21.3, 2.7), (22.6, 2.4), (23.2, 1.6), (23.2, .4)]
def prof(u): x = u * (len(PRO) - 1); i = min(int(x), len(PRO) - 2); q = x - i; q = q * q * (3 - 2 * q) if False else q; return tuple(mix(PRO[i][k], PRO[i + 1][k], q) for k in (0, 1))
ombre = lambda u: lin(EMAIL) * mix(.86, 1, ss(0, .3, u))
for s in (-1, 1): A.grid('uni', lambda u, v: (s * prof(u)[0], prof(u)[1], 88 - 168 * v), 32, 70, col=lambda u, v: ombre(u), flip=s > 0, jit=0)
A.grid('uni', lambda u, v: (-23.2 + 46.4 * v, prof(u)[1], -(prof(u)[0] + 58)), 32, 40, col=lambda u, v: ombre(u), flip=False, jit=0)
A = M['flacons'] = Atelier(271) # shampoing, lotion et parfum, hauts comme des immeubles
A.lathe('uni', [(.0005, 0), (3, 0), (3.2, .4), (3.2, 9), (2.9, 10), (1.3, 10.8), (1.2, 11.4)], 44, (0, 0, 0), CORAIL, sub=2, jit=0); A.lathe('uni', [(3.22, 2.4), (3.32, 2.6), (3.32, 7), (3.22, 7.2)], 44, tint='#fff3df', jit=0); A.lathe('uni', [(1.6, 0), (1.7, .2), (1.6, 2.2), (1.3, 2.5), (.0005, 2.5)], 30, (0, 11.2, 0), '#fff3df', jit=0); [A.ball('uni', .8, (math.sin(a) * 3.2, 4.8, math.cos(a) * 3.2), (1, 1.2, .35), 20, (0, a, 0), tint=(JAUNE, CIEL)[k % 2], jit=0) for k, a in enumerate((-.75, 0, .75))]
A.box('uni', 5, 7.4, 4, (7, 3.7, -1), b=1.1, seg=3, tint='#6fdcc4', jit=0); A.box('uni', 3.6, 3.4, .2, (7, 3.6, 1.02), b=.09, seg=2, tint='#fffdf5', jit=0); A.lathe('uni', [(1.2, 0), (1.2, 1), (.4, 1.2), (.35, 2.4), (1.1, 2.5), (1.1, 3), (.0005, 3.1)], 26, (7, 7.3, -1), '#fffdf5', jit=0); A.tube('uni', [(7, 10.1, -1), (8.6, 10.2, -.6), (9.6, 9.8, -.3)], [.4, .36, .28], 12, 4, '#fffdf5', jit=0)
A.ball('uni', 2.2, (-6, 2.2, .6), n=34, tint='#b79bff', jit=0); A.lathe('uni', [(.7, 0), (.8, .8), (.5, 1)], 20, (-6, 4.1, .6), OR, jit=0); A.ball('uni', .95, (-6, 5.7, .6), n=24, tint='#ffd9f0', jit=0)
A = M['gobelet'] = Atelier(272); A.lathe('uni', [(.0005, 0), (3, 0), (3.2, .3), (3.7, 7), (3.85, 7.4), (3.6, 7.4), (3.3, 6.6), (.0005, 6.2)], 48, tint='#5bb8ff', jit=0); [A.lathe('uni', [(3.24 + y * .064, y - .5), (3.34 + y * .064, y - .35), (3.38 + y * .064, y + .35), (3.3 + y * .064, y + .5)], 48, tint='#fff6e6', jit=0) for y in (2.2, 4.8)]
for x, z, rx, rz, c in ((-1.2, .3, .05, .22, CORAIL), (1.3, -.4, -.05, -.2, '#6fdc8c')):
    with A.at((x, 1, z), 0, 1, rx, rz): A.tube('uni', [(0, 0, 0), (0, 6, 0), (0, 10, .2), (0, 12, 0)], [.55, .6, .42, .35], 16, 5, c, jit=0); A.box('uni', 1.0, 4.4, .6, (0, 14, 0), b=.26, seg=3, tint=c, jit=0); [A.box('uni', .85, .62, .9, (0, 12.5 + i * .74, .65), b=.18, seg=2, tint=('#ffffff', '#9fdcff')[i % 2], jit=0) for i in range(5)]
A = M['serviettes'] = Atelier(273)
for i, (c, w) in enumerate((('#ff9fc0', 11), ('#fff0c8', 10.6), ('#7fd6c4', 11.2), ('#ffb86b', 10.4))): A.box('uni', w, 1.75, 8, (A.r.uniform(-.3, .3), .9 + i * 1.72, 0), b=.8, seg=3, tint=c, jit=0); A.box('uni', w + .05, .3, 8.05, (0, .9 + i * 1.72, 0), b=.12, seg=2, tint=fonce(c, .82), jit=0)
A.lathe('uni', [(.0005, -3.6), (1.5, -3.6), (1.7, -3.3), (1.7, 3.3), (1.5, 3.6), (.0005, 3.6)], 32, (0, 9.2, 0), '#a98bf0', r=(0, 0, PI / 2), jit=0); [tore(A, 1.72, .12, (x, 9.2, 0), '#fff6e6', 1, 32, (0, 0, PI / 2)) for x in (-2.4, 2.4)]
A = M['plante'] = Atelier(274); A.lathe('uni', [(.0005, 0), (2.2, 0), (2.5, .3), (3.2, 4.6), (3.5, 5), (3.4, 5.6), (2.9, 5.5), (.0005, 5)], 40, tint='#fff6e6', jit=0); A.lathe('uni', [(2.78, 2.2), (2.95, 2.4), (3.05, 3.2), (2.96, 3.4)], 40, tint=CORAIL, jit=0)
for i in range(16): # grosses feuilles dodues, en gerbe
    a = i * 2.4; k = .25 + .75 * (i % 4) / 3
    with A.at((math.sin(a) * .7, 5, math.cos(a) * .7), a, 1, k * .95): A.ball('uni', 1, (0, 4.2 - k, 0), (1.15, 4.4 - k, .34), 20, tint=VERTS[i % 3], jit=0)
A = M['fenetre'] = Atelier(275) # grande fenêtre ronde, ciel bleu derrière
A.lathe('lumiere', [(12, 0), (8, 0), (4, 0), (.0005, 0)], 48, tint='#a9e4ff', r=(PI / 2, 0, 0), jit=0); tore(A, 12, 1.0, (0, 0, .2), '#ffffff', 1, 64, (PI / 2, 0, 0)); [A.box('uni', *q, (0, 0, .3), b=.3, seg=3, tint='#ffffff', jit=0) for q in ((23.6, .8, .8), (.8, 23.6, .8))]
for x, y, k in ((-5.4, 4.2, 1.5), (4.8, -3.6, 1.2), (5.4, 5.6, .9)): [A.ball('lumiere', r * k, (x + dx * k, y + dy * k, .1), (1, .8, .12), 18, tint='#ffffff', jit=0) for dx, dy, r in ((0, 0, 1.5), (1.6, -.2, 1.05), (-1.6, -.25, 1.1))]
A = M['miroir'] = Atelier(276); A.box('uni', 17, 23, .5, (0, 0, 0), b=.2, seg=2, tint='#cfeeff', jit=0); boudin(A, [(-8.5, -11.5, .2), (-8.5, 11.5, .2), (8.5, 11.5, .2), (8.5, -11.5, .2), (-8.5, -11.5, .2)], .9, JAUNE, 1)
for x, w in ((-2.2, 1.6), (.8, .7)): A.prism('uni', [(-w, -8), (w, -8), (w + 5, 8), (5 - w, 8)], .06, (x - 2, 0, .28), tint='#f2fbff', jit=0)

ESSAI = 'essai' in sys.argv; MAT = materials(); objs = []; Sc = cycles(48); N = 32 if ESSAI else 224
for i, (n, A) in enumerate(M.items()):
    for o in A.build(n, MAT): o.location = (i * 230, 0, 0); objs.append(o); o.visible_shadow = not o.name.endswith('lumiere')
for m in MAT.values(): n = m.node_tree.nodes['Principled BSDF'].inputs['Normal']; [m.node_tree.links.remove(l) for l in list(n.links)]
log('sommets', sum(len(o.data.vertices) for o in objs), {o.name: len(o.data.vertices) for o in objs if len(o.data.vertices) > 9000})
W = bpy.data.worlds.new('ciel'); Sc.world = W; W.use_nodes = True; bg = W.node_tree.nodes['Background']; bg.inputs[1].default_value = 1.05
nt = W.node_tree; tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange'); cr = nt.nodes.new('ShaderNodeValToRGB'); mr.inputs['From Min'].default_value = -1; e = cr.color_ramp.elements
e[0].position = .3; e[0].color = (*lin('#8fe0ea'), 1); e[1].position = .7; e[1].color = (*lin('#fff6ee'), 1); nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], mr.inputs['Value']); nt.links.new(mr.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0])
so = sun((-14, 30, 16), '#fff0d8', 3.0); so.hide_render = True; cuire(objs, 'jourA', ('DIRECT', 'INDIRECT'), N); log('cuisson 1'); so.hide_render = False; bg.inputs[1].default_value = 0; cuire(objs, 'jourB', ('INDIRECT',), N); log('cuisson 2')
for o in objs:
    if 'lumiere' in o.name: continue
    me = o.data; me.color_attributes.new('jour', 'FLOAT_COLOR', 'POINT'); c = combler(me, lire(me, 'jourA') + lire(me, 'jourB'))
    if o.name.split('_')[0] in ('rouleau', 'papier'): c = np.tile(c.mean(0), (len(c), 1)).astype(np.float32)  # ils tournent : lumière égale partout
    me.color_attributes['jour'].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
exporter(objs, os.path.join(HERE, '..', 'public', 'brume3d', 'bain'), ('jour',), nom=lambda o: o.name.rsplit('_', 1)[0]); log('exporté')
