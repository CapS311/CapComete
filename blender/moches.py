# Arène du mini-jeu Souriez, vous êtes moches ! : un mariage très chic dans le parc d'un château. Style pâte à modeler.
# blender -b --factory-startup --python moches.py -- cuire   (ajouter « essai » pour une cuisson rapide)
# Repère : le sol est à y = 0, la caméra est du côté +z, les mariés posent en (0, 0, 0). Cachettes : mêmes places que shared/moches.js.
import os
SLIP = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'slip.py'), encoding='utf8').read()
exec(SLIP.split('\nM = {}\n')[0]); M = {} # raccourcis : b, bx, tb, lt, tore, gonfle, plat
exec('# ---------- Mamies' + SLIP.split('# ---------- Mamies')[1].split("A = M['massif']")[0]); exec("A = M['nuage']" + SLIP.split("A = M['nuage']")[1].split('\nESSAI')[0]) # mamies, chat, pigeon, arbre, nuage, bulle
del M['chat']
ROSE = '#ff8fb8'; ROSEF = '#ff5f95'; FLEURS = ('#ff5f95', '#ffd23f', '#ffffff', '#ff9f5a', '#c79bff'); PIERRE = '#fff0dc'; ARDOISE = '#5f7fe0'; NACRE = '#fffaf2'; ORV = '#ffc93f'
def rose(A, p, r, c): b(A, r, p, c, (1, .85, 1), 14); tore(A, r * .62, r * .2, (p[0], p[1] + r * .5, p[2]), fonce(c, .86), 1, 14); b(A, r * .3, (p[0], p[1] + r * .72, p[2]), fonce(c, .8), n=8)
def noeudp(A, p, s, c): # nœud papillon dodu
    for q in (-1, 1): b(A, .2 * s, (p[0] + q * .2 * s, p[1], p[2]), c, (1.15, .85, .6), 14, (0, 0, q * .3))
    b(A, .1 * s, (p[0], p[1], p[2] + .06 * s), fonce(c, .85), n=10)
def visage(A, p, s, sourire=1): # yeux, joues, sourire ; la tête est centrée en p et regarde vers +z
    x, y, z = p
    for q in (-1, 1): b(A, .075 * s, (x + q * .15 * s, y + .06 * s, z + .37 * s), ENCRE, (1, 1.35, .5), 12); b(A, .025 * s, (x + q * .15 * s + .02 * s, y + .1 * s, z + .41 * s), '#ffffff', n=7); b(A, .09 * s, (x + q * .27 * s, y - .08 * s, z + .3 * s), '#ff9f9f', (1, .7, .5), 10)
    tb(A, [(x - .11 * s, y - .12 * s, z + .37 * s), (x, y - (.12 + .07 * sourire) * s, z + .4 * s), (x + .11 * s, y - .12 * s, z + .37 * s)], .026 * s, '#a8324a', 8, 5)
# ---------- Le parc : pelouse rayée, terrasse claire, tapis rose ----------
A = M['sol'] = Atelier(801)
def solc(u, v): x, z = (2 * u - 1) * 40, 22 - 62 * v; return mix(lin('#6fce4e'), lin('#97e566'), ss(-.2, .2, math.sin((x + z * .25) * PI / 2.7))) * (1 + .05 * bruit(x * .7, z * .7))
A.grid('uni', lambda u, v: ((2 * u - 1) * 40, -.05, 22 - 62 * v), 170, 120, col=solc, flip=False, jit=0)
P = [(1.0, -.05), (1.0, 0), (.985, .012)] + [(r, .012) for r in np.linspace(.9, .06, 14)] + [(.0005, .012)]; lt(A, P, '#ffefd0', (0, 0, -.6), 90, 1, s=(10.2, 1, 6.2))
for i in range(74): a = i / 74 * TAU; b(A, .3, (math.sin(a) * 10.25, -.03, -.6 + math.cos(a) * 6.25), ('#ffffff', '#ffd6e4')[i % 2], (1, .55, 1), 10)
bx(A, 3.3, .06, 19, (0, .01, 10.6), '#fff3f7', e=.025); bx(A, 2.8, .06, 19, (0, .03, 10.6), '#ff8fb8', e=.025)
for i in range(90): a = A.r.uniform(0, TAU); q = math.sqrt(A.r.uniform(.05, .9)); x, z = math.cos(a) * 9.8 * q, -.6 + math.sin(a) * 5.8 * q; b(A, .09, (x, .04, z), ('#ff8fb8', '#ffffff', '#ffc2d8')[i % 3], (1.3, .25, .8), 7, (0, a * 3, 0))
for i in range(60):
    x, z = A.r.uniform(-24, 24), A.r.uniform(-15, 9)
    if math.hypot(x / 10.2, (z + .6) / 6.2) > 1.15 and abs(x) > 2: [b(A, .09, (x + math.cos(a) * .12, .08, z + math.sin(a) * .12), '#ffffff', (1, .5, 1), 7) for a in np.arange(5) / 5 * TAU]; b(A, .08, (x, .12, z), '#ffd23f', n=7)
# ---------- Château ----------
A = M['chateau'] = Atelier(802)
def toitc(A, p, r, h): lt(A, [(r * 1.18, 0), (r * 1.2, .12 * h), (r * .72, .42 * h), (r * .3, .75 * h), (.0005, h)], ARDOISE, p, 36, 4); b(A, .28, (p[0], p[1] + h + .1, p[2]), ORV, n=14); tb(A, [(p[0], p[1] + h, p[2]), (p[0], p[1] + h + 1.7, p[2])], .07, ORV, 8, 2); plat(A, [(0, 0), (1.5, -.3), (0, -.75)], .08, ROSEF, (p[0], p[1] + h + 1.65, p[2]))
def fench(A, x, y, z, w=1.1, h=2.0): b(A, 1, (x, y + h / 2, z), '#4f86d8', (w * .55, h * .56, .16), 18); tore(A, 1, .13, (x, y + h / 2, z), CREME, 1, 28, (PI / 2, 0, 0), (w * .58, 1.0, h * .58)); tb(A, [(x - w * .25, y + h * .4, z + .16), (x + w * .1, y + h * .75, z + .16)], .07, '#d9f4ff', 8, 2); bx(A, w + .5, .25, .6, (x, y - .22, z + .1), CREME, e=.1)
bx(A, 17, 9, 6, (0, 4.2, 0), PIERRE, e=.4); bx(A, 17.6, .6, 6.6, (0, 8.8, 0), CREME, e=.25); bx(A, 17.4, .4, 6.4, (0, 4.5, 0), CREME, e=.18); pan(A, (-9, 9.0, 3.5), (9, 9.0, 3.5), (7.4, 12.6, 0), (-7.4, 12.6, 0), creux=-.25, tint=ARDOISE); boudin(A, [(-7.5, 12.7, 0), (7.5, 12.7, 0)], .3, fonce(ARDOISE, .8))
for x in (-6.4, -3.9, 3.9, 6.4): fench(A, x, 5.6, 3.02); fench(A, x, 1.4, 3.02)
bx(A, 5.2, 11.5, 2, (0, 5.4, 2.6), '#fff6e8', e=.35); bx(A, 5.7, .55, 2.5, (0, 11.2, 2.6), CREME, e=.22); gonfle(A, lambda t: (3.0 * math.sin(t), 1.7 * max(-.15, math.cos(t))), .5, ARDOISE, (0, 11.5, 2.9), 48, 10); b(A, .85, (0, 9.6, 3.6), '#ffffff', (1, 1, .25), 28); tore(A, .85, .13, (0, 9.6, 3.72), ORV, 1, 32, (PI / 2, 0, 0)); tb(A, [(0, 9.6, 3.9), (0, 10.15, 3.9)], .06, ENCRE, 8, 2); tb(A, [(0, 9.6, 3.9), (.35, 9.45, 3.9)], .06, ENCRE, 8, 2)
fench(A, 0, 5.8, 3.62, 1.5, 2.3); porte(A, (0, .6, 3.65), 2.5, 2.9, '#c9604f'); [bx(A, 6.5 - i * .8, .3, 3.2 - i * .7, (0, .12 + i * .26, 4.6), CREME, e=.12) for i in range(3)]
for s in (-1, 1):
    for x, z, r, h in ((s * 9.6, .8, 2.1, 12.5), (s * 5.2, -2.6, 1.3, 15.5)): lt(A, [(r * 1.1, -.5), (r * 1.06, .6), (r, 1.2), (r, h * .5), (r * 1.08, h * .5 + .15), (r, h * .5 + .4), (r, h - .8), (r * 1.18, h)], '#fff4e2', (x, 0, z), 40, 3); toitc(A, (x, h, z), r, 5.2)
    fench(A, s * 9.6, 8.6, 2.92, 1.0, 1.8); fench(A, s * 9.6, 3.0, 2.92, 1.0, 1.8)
# ---------- Haies, arche fleurie, tables, fontaine ----------
A = M['haie'] = Atelier(803); bx(A, 6.4, 1.25, 1.1, (0, .6, 0), '#4fb552', e=.42) # sculptée, avec des roses
for i in range(46): x = A.r.uniform(-3.0, 3.0); y = A.r.uniform(.2, 1.2); b(A, A.r.uniform(.2, .32), (x, y, .42 if y < 1.0 else A.r.uniform(-.3, .4)), ('#5cc85a', '#4fba55', '#74d868')[i % 3], n=10)
for i in range(14): rose(A, (-2.9 + i * .44, .55 + .5 * abs(math.sin(i * 2.1)), .68), .13, FLEURS[i % 3 * 2 % 5])
A = M['boule'] = Atelier(804); lt(A, [(.42, 0), (.55, .1), (.6, .7), (.7, .78), (.7, .9), (.5, .92)], NACRE, n=32); tore(A, .57, .06, (0, .45, 0), ORV, 1, 30); tb(A, [(0, .8, 0), (0, 1.6, 0)], .11, BOIS, 10, 3); [b(A, r, (0, y, 0), c, n=26) for y, r, c in ((1.75, .72, '#4fba55'), (2.75, .5, '#5cc85a'), (3.4, .3, '#74d868'))]; [rose(A, (math.sin(a) * r, y, math.cos(a) * r), .11, FLEURS[i % 5]) for i, (a, y, r) in enumerate(((0, 1.8, .72), (.9, 1.5, .68), (-.9, 1.95, .68), (2.2, 1.8, .7), (3.6, 1.6, .7), (.3, 2.8, .48), (-.8, 2.6, .46), (2.5, 2.8, .48)))]
A = M['arche'] = Atelier(805); arc = lambda t, r=2.55: (math.cos(PI * t) * r, 2.3 + math.sin(PI * t) * 2.2, 0) # grande arche derrière les mariés
P = [(2.55, -.2, 0), (2.55, 1.2, 0)] + [arc(t) for t in np.linspace(0, 1, 13)] + [(-2.55, 1.2, 0), (-2.55, -.2, 0)]; tb(A, P, .16, NACRE, 14, 4)
for i in range(64):
    t = i / 63; x, y, z = arc((t - .12) / .76) if .12 < t < .88 else (2.55 if t <= .12 else -2.55, 2.2 * (t / .12 if t <= .12 else (1 - t) / .12), 0); q = i * 2.4; b(A, .24, (x + math.cos(q) * .16, y + math.sin(q) * .16, math.sin(q * 1.3) * .14), ('#5cc85a', '#74d868')[i % 2], (1, .8, 1), 9); rose(A, (x + math.cos(q + 1) * .2, y + math.sin(q + 1) * .16, .24), .2 if i % 3 else .28, FLEURS[(i * 3) % 5])
gonfle(A, COEUR if 'COEUR' in globals() else (lambda t: (.98 * math.sin(t) ** 3 * .75, (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 16.5 * .75)), .24, ROSEF, (0, 4.75, .3), 48, 12)
A = M['estrade'] = Atelier(811); bx(A, 9.2, 1.9, 3.0, (0, .9, 0), '#ffd6e4', e=.16); bx(A, 9.5, .2, 3.3, (0, 1.8, 0), NACRE, e=.09) # tribune des invités, drapée et fleurie
for i in range(6): # drapé et roses
    x0 = -4.5 + i * 1.5; tb(A, [(x0, 1.62, 1.6), (x0 + .35, 1.3, 1.62), (x0 + .75, 1.2, 1.63), (x0 + 1.15, 1.3, 1.62), (x0 + 1.5, 1.62, 1.6)], [.07, .13, .16, .13, .07], '#ffffff', 10, 5)
for i in range(7): [b(A, .15, (-4.5 + i * 1.5 + q * .16, 1.6, 1.62), '#5cc85a', n=8) for q in (-1, 1)]; rose(A, (-4.5 + i * 1.5, 1.6, 1.72), .19, FLEURS[i % 5])
[tb(A, [(x, .1, 1.5), (x, 1.5, 1.5)], .06, '#ffc2d8', 8, 3) for x in np.arange(-4.2, 4.3, .6)]
A = M['table'] = Atelier(806); lt(A, [(1.5, .02), (1.42, .3), (1.32, 1.0), (1.36, 1.08), (1.3, 1.13), (.0005, 1.14)], '#ffffff', n=60); [b(A, .16, (math.sin(a) * 1.43, .95, math.cos(a) * 1.43), ROSE, (1, .8, .8), 10) for a in np.arange(12) / 12 * TAU]; [tb(A, [(math.sin(a) * 1.44, .95, math.cos(a) * 1.44), (math.sin(a + PI / 12) * 1.5, .76, math.cos(a + PI / 12) * 1.5), (math.sin(a + PI / 6) * 1.44, .95, math.cos(a + PI / 6) * 1.44)], .05, ROSE, 8, 4) for a in np.arange(12) / 12 * TAU]
for i, a in enumerate(np.arange(6) / 6 * TAU): lt(A, [(.0005, 0), (.26, .02), (.32, .06), (.0005, .05)], '#e4ecff', (math.sin(a) * .92, 1.13, math.cos(a) * .92), 18, 2); b(A, .13, (math.sin(a) * .92, 1.24, math.cos(a) * .92), ('#ff9f5a', '#ffe07a', '#ff8fb8')[i % 3], (1.2, .8, 1), 9)
lt(A, [(.16, 0), (.24, .2), (.14, .5), (.2, .58)], '#8fd0ff', (0, 1.13, 0), 18); [rose(A, (math.sin(i * 2.4) * .24 * (i > 0), 1.85 + .14 * (i % 2), math.cos(i * 2.4) * .24 * (i > 0)), .19, FLEURS[i % 5]) for i in range(7)]
for a in np.arange(5) / 5 * TAU + .3: # chaises
    with A.at((math.sin(a) * 2.2, 0, math.cos(a) * 2.2), a): bx(A, .7, .14, .65, (0, .62, 0), ROSE, e=.06); [tb(A, [(s * .28, 0, q * .26), (s * .28, .6, q * .24)], .05, ORV, 8, 2) for s in (-1, 1) for q in (-1, 1)]; tb(A, [(-.3, .62, .3), (-.3, 1.35, .4), (0, 1.55, .42), (.3, 1.35, .4), (.3, .62, .3)], .06, ORV, 8, 5)
A = M['fontaine'] = Atelier(807); lt(A, [(2.4, 0), (2.5, .5), (2.62, .6), (2.5, .74), (2.25, .7), (2.2, .4)], PIERRE, n=56); lt(A, [(.0005, .52), (2.24, .52)], '#5fc8f5', n=48); lt(A, [(.5, .3), (.3, .9), (.3, 1.4), (1.3, 1.85), (1.36, 1.98), (1.2, 1.98), (.0005, 1.9)], NACRE, n=40); lt(A, [(.2, 1.8), (.16, 2.5), (.62, 2.8), (.65, 2.9), (.0005, 2.86)], NACRE, n=32); b(A, .2, (0, 3.0, 0), '#bfeaff', n=14); [tb(A, [(math.sin(a) * .5, 2.9, math.cos(a) * .5), (math.sin(a) * .95, 2.75, math.cos(a) * .95), (math.sin(a) * 1.1, 2.0, math.cos(a) * 1.1)], .07, '#bfeaff', 8, 5) for a in np.arange(8) / 8 * TAU]; [tb(A, [(math.sin(a) * 1.3, 2.0, math.cos(a) * 1.3), (math.sin(a) * 1.75, 1.7, math.cos(a) * 1.75), (math.sin(a) * 1.9, .55, math.cos(a) * 1.9)], .08, '#bfeaff', 8, 5) for a in np.arange(10) / 10 * TAU]
A = M['mat'] = Atelier(808); tb(A, [(0, -.2, 0), (0, 5.4, 0)], .12, NACRE, 12, 3); b(A, .24, (0, 5.5, 0), ORV, n=16); [tore(A, .13, .05, (0, y, 0), ROSE, 1, 16) for y in np.arange(.5, 5.2, .55)]; [rose(A, (math.sin(a) * .25, 5.1, math.cos(a) * .25), .17, FLEURS[i % 5]) for i, a in enumerate(np.arange(6) / 6 * TAU)]
A = M['fanion'] = Atelier(809); plat(A, [(0, 0), (.36, 0), (0, -.72), (-.36, 0)], .06, '#ffffff', centre=(0, -.22), n=32, m=8)
A = M['ballon'] = Atelier(810); b(A, .5, (0, 0, 0), '#ffffff', (1, 1.15, 1), 24); lt(A, [(.1, -.66), (.05, -.56)], '#ffffff', n=10); tb(A, [(0, -.6, 0), (.05, -1.4, 0), (0, -2.2, 0)], .02, '#ffffff', 6, 4)
# ---------- Les huit cachettes : pied à y = 0, environ 1,6 de haut ----------
A = M['cache0'] = Atelier(820) # pièce montée
lt(A, [(.95, .02), (.88, .4), (.84, .62), (.0005, .64)], '#ffffff', n=48); [b(A, .1, (math.sin(a) * .88, .54, math.cos(a) * .88), ROSE, n=8) for a in np.arange(16) / 16 * TAU]
for i, (r, y, h, c) in enumerate(((.74, .64, .36, '#fff6ea'), (.54, 1.0, .32, '#ffd9e6'), (.35, 1.32, .28, '#fff6ea'))): lt(A, [(r, y), (r * 1.03, y + h * .5), (r, y + h * .92), (r * .9, y + h), (.0005, y + h)], c, n=44); k = int(r * 26); [b(A, .062, (math.sin(a) * r, y + .04, math.cos(a) * r), '#ffffff', n=8) for a in np.arange(k) / k * TAU]; [b(A, .07, (math.sin(a) * r * .98, y + h * .93, math.cos(a) * r * .98), ('#ff5f95', '#ffffff')[int(j) % 2], (1, 1.3 if j % 2 else 1, 1), 8) for j, a in enumerate(np.arange(k // 2 * 2) / (k // 2 * 2) * TAU)]
A = M['cache1'] = Atelier(821) # mamie endormie dans son fauteuil
bx(A, 1.5, .5, 1.1, (0, .38, 0), '#8f6df0', e=.2); bx(A, 1.5, 1.2, .4, (0, .85, -.45), '#8f6df0', e=.19); [b(A, .24, (s * .7, .7, .05), '#a78bff', (1, .9, 2.2), 14) for s in (-1, 1)]; [b(A, .09, (s * .55, .06, .4), ORV, n=8) for s in (-1, 1)]
b(A, .5, (0, .78, .05), '#ff9fc0', (1.05, 1, .8), 22); b(A, .42, (0, .52, .45), '#ff9fc0', (1.2, .7, 1.1), 18); b(A, .36, (.03, 1.28, .12), PEAU[0], n=24); b(A, .39, (.03, 1.36, 0), '#f4f1ff', (1.05, .95, .9), 22); b(A, .1, (.03, 1.24, .48), '#f3a98d', n=10)
for s in (-1, 1): tb(A, [(.03 + s * .2, 1.33, .4), (.03 + s * .13, 1.29, .455), (.03 + s * .06, 1.33, .46)], .022, ENCRE, 7, 4); b(A, .08, (.03 + s * .23, 1.19, .37), '#ff9f9f', (1, .7, .5), 9); tb(A, [(s * .45, .95, .1), (s * .5, .7, .4), (s * .12, .62, .62)], [.13, .12, .1], '#ff9fc0', 10, 5); b(A, .1, (s * .1, .62, .66), PEAU[0], n=9)
b(A, .075, (.03, 1.08, .43), '#8a2f45', (1, 1.1, .5), 10); tore(A, .3, .05, (0, 1.02, .1), NACRE, 1, 22); lt(A, [(.62, 0), (.6, .06), (.34, .1), (.3, .28), (.0005, .33)], '#c79bff', (.03, 1.55, -.02), 34, 3, (.12, 0, .1)); rose(A, (.26, 1.7, .26), .12, ROSEF)
A = M['cache2'] = Atelier(822) # buisson taillé en cygne
b(A, .82, (0, .52, 0), '#4fba55', (1.08, .78, .85), 26); [b(A, A.r.uniform(.18, .28), (math.sin(a) * .8, .3 + .4 * abs(math.sin(a * 3)), math.cos(a) * .62), ('#5cc85a', '#74d868')[i % 2], n=9) for i, a in enumerate(np.arange(16) / 16 * TAU)]; tb(A, [(.5, .7, .1), (.85, 1.1, .12), (.6, 1.45, .14), (.62, 1.68, .16)], [.27, .2, .17, .17], '#5cc85a', 16, 6); b(A, .23, (.7, 1.7, .18), '#74d868', (1.15, .95, 1), 16); lt(A, [(.1, 0), (.0005, .26)], '#ff9f3f', (.9, 1.68, .2), 10, 2, (0, 0, -PI / 2)); b(A, .045, (.76, 1.78, .38), ENCRE, n=8)
for i in range(3): b(A, .4 - i * .06, (-.45 - i * .13, .8 + i * .16, .1), ('#74d868', '#5cc85a')[i % 2], (1.1, .62, .9), 16, (0, 0, -.5))
[rose(A, (math.sin(a) * .8, .42 + .2 * math.sin(a * 5), math.cos(a) * .74), .1, FLEURS[i % 5]) for i, a in enumerate(np.linspace(-1.2, 1.2, 7))]
A = M['cache3'] = Atelier(823) # pile de cadeaux
for w, h, y, c, c2, r in ((1.5, .7, .35, '#5fb8ff', '#ffffff', .1), (1.15, .5, .95, '#ffd23f', ROSEF, -.18), (.8, .4, 1.4, '#ff7fae', '#ffffff', .22)):
    with A.at((0, y, 0), r): bx(A, w, h, w * .8, (0, 0, 0), c, e=.1); bx(A, .17, h + .03, w * .8 + .03, (0, 0, 0), c2, e=.05); bx(A, w + .03, h + .03, .17, (0, 0, 0), c2, e=.05)
noeudp(A, (0, 1.7, .05), 1.15, '#ffffff'); [b(A, .1, (x, .6, .605), '#ffffff', (1, 1, .3), 9) for x in (-.5, .5)]
A = M['cache4'] = Atelier(824) # vase géant de roses
lt(A, [(.42, 0), (.46, .1), (.36, .2), (.62, .55), (.6, .8), (.4, 1.0), (.5, 1.1)], '#7fd8e8', n=44); [tore(A, r, .045, (0, y, 0), ORV, 1, 34) for r, y in ((.44, .1), (.64, .62), (.5, 1.1))]
for i in range(24): a = i * 2.4; q = .72 * math.sqrt((i + .5) / 24); p = (math.sin(a) * q, 1.62 - q * q * .55, math.cos(a) * q * .85); b(A, .2, (p[0], p[1] - .12, p[2]), '#5cc85a', n=8); rose(A, p, .17, FLEURS[i % 5])
A = M['cache5'] = Atelier(825) # pyramide de coupes
lt(A, [(.85, .02), (.8, .4), (.76, .66), (.0005, .68)], '#ffe0ec', n=44); tore(A, .8, .05, (0, .6, 0), ORV, 1, 40)
def coupe(p): lt(A, [(.1, 0), (.1, .03), (.025, .05), (.025, .14), (.15, .24), (.165, .31), (.13, .31), (.0005, .3)], '#ffe9a0', p, 14, 2); b(A, .12, (p[0], p[1] + .305, p[2]), '#ffc23f', (1, .28, 1), 9)
for i, (n, r) in enumerate(((11, .58), (7, .37), (4, .19), (1, 0))): [coupe((math.sin(a) * r, .68 + i * .27, math.cos(a) * r)) for a in np.arange(n) / n * TAU]; i < 3 and lt(A, [(.0005, -.01), (r, 0), (.0005, .02)], '#ffffff', (0, .94 + i * .27, 0), 24, 1)
A = M['cache6'] = Atelier(826) # ours en peluche géant
b(A, .66, (0, .55, 0), '#e2a468', (1.05, .95, .85), 26); b(A, .42, (0, .52, .3), '#ffe3bd', (1, 1, .7), 20); b(A, .5, (0, 1.22, .05), '#e2a468', (1.08, .92, .92), 26); [b(A, .19, (s * .42, 1.6, 0), '#e2a468', (1, 1, .6), 14) or b(A, .11, (s * .42, 1.6, .08), '#ff9fb8', (1, 1, .5), 10) or b(A, .26, (s * .52, .2, .42), '#d08f55', (.9, .9, 1.3), 14) or b(A, .14, (s * .54, .2, .72), '#ffe3bd', (1, 1, .4), 10) or b(A, .2, (s * .68, .72, .16), '#d08f55', (.8, 1.5, .9), 14, (0, 0, s * .5)) or b(A, .06, (s * .17, 1.3, .48), ENCRE, n=9) for s in (-1, 1)]; b(A, .2, (0, 1.12, .43), '#ffe3bd', (1.2, .85, .7), 14); b(A, .075, (0, 1.2, .59), ENCRE, (1.3, .9, .7), 9); noeudp(A, (0, .86, .5), 1.1, ROSEF)
A = M['cache7'] = Atelier(827) # tonneau et sa couronne
lt(A, [(.6, 0), (.74, .4), (.77, .72), (.72, 1.1), (.6, 1.42), (.0005, 1.42)], '#d9955a', n=44); [tore(A, r, .06, (0, y, 0), '#8fa0c8', .9, 40) for r, y in ((.67, .2), (.76, .55), (.755, .9), (.65, 1.26))]; [tb(A, [(math.sin(a) * .62, .03, math.cos(a) * .62), (math.sin(a) * .78, .72, math.cos(a) * .78), (math.sin(a) * .61, 1.4, math.cos(a) * .61)], .018, '#a8683a', 6, 5) for a in np.arange(14) / 14 * TAU]
for i in range(15): a = i / 15 * TAU; b(A, .13, (math.sin(a) * .42, .72 + math.cos(a) * .42, .8), '#5cc85a', n=8); rose(A, (math.sin(a) * .42, .7 + math.cos(a) * .42, .9), .1, FLEURS[i % 5])
for x, h, c in ((-.22, 1.42, '#4fa86a'), (.2, 1.42, '#c2386b')): lt(A, [(.13, 0), (.13, .22), (.05, .32), (.05, .42), (.0005, .43)], c, (x, h - .06, 0), 16, 3); b(A, .06, (x, h + .37, 0), ORV, n=8)
A = M['noeud'] = Atelier(828); noeudp(A, (0, 0, 0), 1.6, '#ffffff'); [tb(A, [(s * .05, -.05, 0), (s * .14, -.3, .02), (s * .22, -.52, 0)], [.07, .08, .1], '#ffffff', 10, 4) for s in (-1, 1)] # à la couleur du joueur
A = M['anneau'] = Atelier(829); tore(A, 1, .09, (0, 0, 0), '#ffffff', .6, 48)
# ---------- Les mariés : regard vers +z ----------
A = M['mariee'] = Atelier(830)
lt(A, [(1.02, .02), (.94, .2), (.66, .6), (.36, 1.0), (.3, 1.12), (.0005, 1.14)], '#ffffff', n=56); [b(A, .13, (math.sin(a) * .97, .12, math.cos(a) * .97), '#ffe9f1', (1, .8, 1), 8) for a in np.arange(20) / 20 * TAU]; [b(A, .06, (math.sin(a) * (.7 - .03 * (i % 2)), .5 + .1 * (i % 2), math.cos(a) * (.7 - .03 * (i % 2))), ROSE, n=7) for i, a in enumerate(np.arange(16) / 16 * TAU)]; b(A, .32, (0, 1.22, 0), '#ffffff', (1, .85, .8), 20); tore(A, .32, .05, (0, 1.05, 0), ROSE, 1, 28)
b(A, .13, (0, 1.45, .02), PEAU[2], n=12); b(A, .42, (0, 1.86, .02), PEAU[2], (1, 1, .95), 28); b(A, .45, (0, 1.96, -.08), '#4a2a20', (1.05, .95, .95), 26); b(A, .24, (0, 2.42, -.1), '#4a2a20', n=16); [b(A, .13, (s * .37, 1.7 - i * .15, -.02), '#4a2a20', n=10) for s in (-1, 1) for i in range(3)]; visage(A, (0, 1.84, .02), 1); [tb(A, [(s * .1, 1.96, .43), (s * .16, 2.0, .42), (s * .22, 1.97, .4)], .018, '#4a2a20', 6, 3) for s in (-1, 1)]
A.grid('uni', lambda u, v: (lambda a, r: (math.sin(a) * r, 2.42 - 2.3 * v, math.cos(a) * r - .12))(PI + (u - .5) * 2.3, .3 + .75 * v ** .8 + .04 * math.sin(u * 40) * v), 50, 20, tint='#ffffff', flip=True, jit=0); A.grid('uni', lambda u, v: (lambda a, r: (math.sin(a) * r, 2.42 - 2.3 * v, math.cos(a) * r - .12))(PI + (u - .5) * 2.3, .27 + .75 * v ** .8 + .04 * math.sin(u * 40) * v), 50, 20, tint='#ffeef5', flip=False, jit=0)
tore(A, .3, .05, (0, 2.24, 0), ORV, 1, 24, (.15, 0, 0)); [rose(A, (math.sin(a) * .34, 2.24, math.cos(a) * .34), .09, FLEURS[i % 3]) for i, a in enumerate(np.linspace(-1.3, 1.3, 6))]; [tb(A, [(s * .3, 1.3, 0), (s * .42, 1.05, .2), (s * .1, 1.0, .42)], [.1, .09, .08], PEAU[2], 12, 5) for s in (-1, 1)]
A = M['marie'] = Atelier(831); C_ = '#4a5fd8'
[tb(A, [(s * .17, 1.0, 0), (s * .19, .5, .02), (s * .19, .1, 0)], [.2, .17, .16], fonce(C_, .85), 14, 4) or b(A, .19, (s * .2, .1, .1), ENCRE, (.9, .6, 1.4), 14) for s in (-1, 1)]; b(A, .42, (0, 1.22, 0), C_, (1, 1.05, .78), 26); b(A, .3, (0, 1.24, .13), '#ffffff', (.75, 1.1, .75), 18); [tb(A, [(s * .16, 1.52, .22), (s * .2, 1.25, .33), (s * .05, .98, .33)], .07, C_, 10, 4) for s in (-1, 1)]; noeudp(A, (0, 1.44, .33), .62, ROSEF); rose(A, (.3, 1.4, .27), .08, '#ffffff')
b(A, .42, (0, 1.92, .02), PEAU[0], (1, 1.02, .95), 28); b(A, .44, (0, 2.06, -.06), '#e8924a', (1.04, .85, .98), 26); [b(A, .16, (x, 2.36 + .04 * i, .14 - .02 * i), '#e8924a', (1.2, .8, 1), 12) for i, x in enumerate((-.2, 0, .18))]; visage(A, (0, 1.9, .02), 1); [tb(A, [(s * .09, 2.06, .42), (s * .16, 2.09, .41), (s * .23, 2.06, .38)], .028, '#c06f2f', 6, 3) for s in (-1, 1)]; tb(A, [(-.1, 1.84, .44), (0, 1.86, .47), (.1, 1.84, .44)], .035, '#c06f2f', 8, 4); [tb(A, [(s * .4, 1.42, 0), (s * .56, 1.12, .05), (s * .36, .95, .28)], [.13, .12, .11], C_, 12, 5) or b(A, .11, (s * .33, .93, .32), PEAU[0], n=10) for s in (-1, 1)]
A = M['bouquet'] = Atelier(832); lt(A, [(.05, -.5), (.14, -.2), (.24, 0)], '#d8f5c8', n=18); [rose(A, (math.sin(i * 2.4) * .1 * math.sqrt(i), .12 - .012 * i, math.cos(i * 2.4) * .1 * math.sqrt(i)), .13, FLEURS[i % 5]) for i in range(12)]; noeudp(A, (0, -.18, .16), .5, '#ffffff')
# ---------- Le photographe : regard vers +z. Bras et appareil tournent autour des épaules (0, 1.4, 0), la tête autour du cou (0, 1.62, 0) ----------
A = M['photo'] = Atelier(840)
[tb(A, [(s * .2, .95, 0), (s * .22, .5, .02), (s * .22, .1, 0)], [.23, .19, .17], '#6a4fb8', 14, 4) or b(A, .21, (s * .23, .1, .11), '#c9604f', (.9, .6, 1.45), 14) for s in (-1, 1)]; lt(A, [(.42, .85), (.55, 1.05), (.52, 1.3), (.36, 1.55), (.0005, 1.62)], NACRE, n=40, s=(1, 1, .85)); [tore(A, r, .045, (0, y, 0), '#ff5f6f', 1, 36, s=(1, 1, .85)) for r, y in ((.505, .98), (.55, 1.12), (.53, 1.27), (.46, 1.42))]
[tb(A, [(s * .3, 1.55, .25), (s * .34, 1.2, .46), (s * .32, .9, .36)], .06, '#6a4fb8', 9, 5) for s in (-1, 1)]; bx(A, .5, .4, .22, (-.5, .95, -.05), '#c98a55', (0, .5, 0), .1); tb(A, [(.35, 1.55, .1), (0, 1.3, .5), (-.42, 1.05, .25)], .035, '#a8683a', 8, 5)
def tetep(A, fache):
    b(A, .47, (0, .36, .02), PEAU[1], (1, 1.02, .95), 28); b(A, .16, (0, .34, .5), '#f39a7a', (1, .95, 1), 14); [b(A, .1, (s * .47, .34, 0), PEAU[1], (.6, 1.1, 1), 10) for s in (-1, 1)]; lt(A, [(.42, 0), (.62, .08), (.6, .2), (.3, .3), (.0005, .32)], '#ff5f6f', (.05, .62, -.03), 36, 3, (-.1, 0, -.16)); tb(A, [(.1, .92, -.03), (.13, 1.05, -.03)], .04, '#ff5f6f', 7, 2)
    [tb(A, [(s * .02, .19, .49), (s * .2, .16, .47), (s * .4, .3, .33), (s * .44, .42, .26)], [.09, .1, .06, .03], '#5a3426', 12, 6) for s in (-1, 1)]; [b(A, .13, (s * .4, .3, -.1), '#5a3426', (.6, 1.4, 1), 10) for s in (-1, 1)]
    for s in (-1, 1):
        b(A, .135 if fache else .1, (s * .19, .46, .38), '#ffffff', (1, 1.1, .55), 14); b(A, .06 if fache else .055, (s * .17, .46, .465), ENCRE, n=9)
        tb(A, [(s * .06, .55, .47), (s * .2, .63, .45), (s * .34, .72, .36)] if fache else [(s * .08, .64, .42), (s * .2, .68, .4), (s * .32, .63, .34)], .055 if fache else .04, '#5a3426', 8, 4)
    b(A, .13, (0, .03, .42), '#8a2f45', (1.25, 1.0 if fache else .4, .5), 14); fache and bx(A, .2, .06, .06, (0, .1, .47), '#ffffff', e=.025)
tetep(M.setdefault('tete0', Atelier(841)), False); tetep(M.setdefault('tete1', Atelier(842)), True)
A = M['bras'] = Atelier(843); [tb(A, [(s * .46, 0, 0), (s * .62, -.02, .3), (s * .3, .32, .62)], [.15, .14, .12], NACRE, 14, 6) or b(A, .14, (s * .3, .38, .68), PEAU[1], n=12) for s in (-1, 1)]; bx(A, .6, .42, .3, (0, .5, .72), '#3a3f5e', e=.1); bx(A, .62, .13, .32, (0, .44, .72), '#c98a55', e=.05); bx(A, .22, .12, .22, (-.05, .74, .72), '#3a3f5e', e=.05); lt(A, [(.19, 0), (.2, .1), (.17, .14), (.23, .3), (.18, .3), (.0005, .24)], '#4d5478', (0, .48, .85), 26, 2, (PI / 2, 0, 0)); b(A, .13, (0, .48, 1.08), '#8fd8ff', (1, 1, .4), 14); tb(A, [(.2, .7, .72), (.2, .95, .72)], .05, '#8fa0c8', 9, 2); lt(A, [(.06, 0), (.24, .12), (.28, .16), (.2, .14), (.0005, .06)], '#dfe6f8', (.2, 1.05, .74), 26, 2, (PI / 2, 0, 0)); b(A, .1, (.2, 1.05, .86), '#fff6c8', n=12)

ESSAI = 'essai' in sys.argv; MAT = materials(); objs = []; Sc = cycles(48); N = 16 if ESSAI else 96
for i, (n, A) in enumerate(M.items()):
    for o in A.build(n, MAT): o.location = (i * 320, 0, 0); objs.append(o); o.visible_shadow = not o.name.endswith('lumiere')
for m in MAT.values(): n = m.node_tree.nodes['Principled BSDF'].inputs['Normal']; [m.node_tree.links.remove(l) for l in list(n.links)]
log('sommets', sum(len(o.data.vertices) for o in objs), {o.name: len(o.data.vertices) for o in objs if len(o.data.vertices) > 7000})
W = bpy.data.worlds.new('ciel'); Sc.world = W; W.use_nodes = True; bg = W.node_tree.nodes['Background']; bg.inputs[1].default_value = 1.05
nt = W.node_tree; tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange'); cr = nt.nodes.new('ShaderNodeValToRGB'); mr.inputs['From Min'].default_value = -1; e = cr.color_ramp.elements
e[0].position = .3; e[0].color = (*lin('#ffe0b8'), 1); e[1].position = .75; e[1].color = (*lin('#cfe4ff'), 1); nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], mr.inputs['Value']); nt.links.new(mr.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0])
so = sun((-12, 26, 18), '#fff0d2', 2.8); so.hide_render = True; cuire(objs, 'jourA', ('DIRECT', 'INDIRECT'), N); log('cuisson 1'); so.hide_render = False; bg.inputs[1].default_value = 0; cuire(objs, 'jourB', ('INDIRECT',), N); log('cuisson 2')
for o in objs:
    if 'lumiere' in o.name: continue
    me = o.data; me.color_attributes.new('jour', 'FLOAT_COLOR', 'POINT'); c = combler(me, lire(me, 'jourA') + lire(me, 'jourB'))
    if o.name.split('_')[0] in ('bulle', 'anneau', 'noeud', 'fanion', 'ballon', 'bouquet', 'bras', 'tete0', 'tete1'): m = c.mean(0); c = (c * .4 + m * .6).astype(np.float32)  # ils tournent : lumière presque égale partout
    me.color_attributes['jour'].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
exporter(objs, os.path.join(HERE, '..', 'public', 'brume3d', 'moches'), ('jour',), nom=lambda o: o.name.rsplit('_', 1)[0]); log('exporté')
