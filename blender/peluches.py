# Arène du mini-jeu La machine à pince : l'intérieur d'une machine à pince géante, posée au milieu d'une fête foraine pastel. Style pâte à modeler.
# blender -b --factory-startup --python peluches.py -- cuire   (ajouter « essai » pour une cuisson rapide)
# Repère : le dessus des balles est à y = 0, la caméra est du côté +z. Les pinces vont de x = -7.3 à 7.3 et de z = -4.3 à 4.3 : mêmes valeurs que shared/peluches.js.
import os
SLIP = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'slip.py'), encoding='utf8').read()
exec(SLIP.split('\nM = {}\n')[0]); M = {} # raccourcis : b, bx, tb, lt, tore, gonfle, plat
exec("A = M['nuage']" + SLIP.split("A = M['nuage']")[1].split('\nESSAI')[0]) # nuage, bulle
X, Z = 8.75, 5.75; NACRE = '#fffaf2'; ORV = '#ffc93f'; ROSE_ = '#ff6fa8'; ROSEC = '#ffa9cb'; TURQ_ = '#2cc3c9'; VIOLET_ = '#8f6df0'; CHROME = '#e6edff'; CHROMEF = '#aebbe6'
def yeux(A, x, y, z, r=.075, c=ENCRE): [b(A, r, (s * x, y, z), c, (1, 1.2, .6), 12) or b(A, r * .36, (s * x + r * .3, y + r * .45, z + r * .5), '#ffffff', n=7) for s in (-1, 1)]
# ---------- La fosse : une mer de balles ----------
A = M['balles'] = Atelier(1401); TON = ('#8d6cf2', '#7a62e6', '#a07cf6', '#6f7cf0', '#9a68e8'); PAS = .62
def balle(x, z): # centre de la balle la plus proche, rangées décalées
    best = None
    for j in (math.floor(z / (PAS * .87)), math.floor(z / (PAS * .87)) + 1):
        o = .5 * (j % 2); i = round(x / PAS - o); cx, cz = (i + o) * PAS, j * PAS * .87; d = math.hypot(x - cx, z - cz)
        if best is None or d < best[0]: best = (d, i, j)
    return best
def haut(x, z): d = balle(x, z)[0]; return -.16 + .2 * math.sqrt(max(0, 1 - (d / .38) ** 2))
def colb(u, v): d, i, j = balle((2 * u - 1) * X, Z - 2 * Z * v); return lin(TON[(i * 7 + j * 11 + i * j) % 5]) * (1 - .45 * ss(.2, .36, d))
A.grid('uni', lambda u, v: ((2 * u - 1) * X, haut((2 * u - 1) * X, Z - 2 * Z * v), Z - 2 * Z * v), 300, 200, col=colb, flip=False, jit=0)
# ---------- La machine : bacs, montants, fond et façade ----------
A = M['machine'] = Atelier(1402)
for s in (-1, 1): bx(A, .9, 7.4, 2 * Z + 2.2, (s * (X + .5), -2.9, 0), ROSE_, e=.3); bx(A, 1.15, .32, 2 * Z + 2.5, (s * (X + .5), .82, 0), NACRE, e=.15); bx(A, .3, .5, 2 * Z, (s * (X + .02), .35, 0), ROSEC, e=.12)
bx(A, 2 * X + 2.2, 8.0, .9, (0, -2.6, -Z - .5), ROSE_, e=.3); bx(A, 2 * X + 2.3, .32, 1.15, (0, 1.42, -Z - .5), NACRE, e=.15)
for i in range(9): # étoiles et ronds en relief sur le fond
    x = (i - 4) * 1.95; (gonfle(A, lambda t: ((.36 + .14 * math.cos(5 * t)) * math.sin(t), (.36 + .14 * math.cos(5 * t)) * math.cos(t)), .1, ORV, (x, .72, -Z - .03), 40, 7) if i % 2 == 0 else b(A, .3, (x, .72, -Z - .05), ('#8ff0e6', '#ffffff')[i // 2 % 2], (1, 1, .3), 18))
for sx in (-1, 1): # montants dodus
    for sz in (-1, 1): tb(A, [(sx * (X + .55), .8, sz * (Z + .5)), (sx * (X + .55), 5, sz * (Z + .5)), (sx * (X + .55), 9.6, sz * (Z + .5))], .3, NACRE, 18, 3); [tore(A, .33, .1, (sx * (X + .55), y, sz * (Z + .5)), (ORV, TURQ_)[i % 2], 1, 24) for i, y in enumerate((1.3, 3.6, 5.9, 8.2))]
bx(A, 2 * X + 2.2, 7.0, .9, (0, -3.15, Z + .55), ROSE_, e=.3); bx(A, 2 * X + 2.4, .32, 1.15, (0, .42, Z + .55), NACRE, e=.15); bx(A, 2 * X + 3.2, .9, 2 * Z + 3.6, (0, -6.3, 0), VIOLET_, e=.3)
zf = Z + 1.0 # façade : monnayeur, manette, trappe
bx(A, 5.4, 4.4, .35, (0, -2.6, zf), NACRE, e=.3); bx(A, 4.9, 3.9, .4, (0, -2.6, zf + .04), TURQ_, e=.26)
for s in (-1, 1): bx(A, 1.0, .9, 1.5, (s * 1.98, -2.5, zf + .75), ORV, e=.14); b(A, .16, (s * 2.05, -2.5, zf + 1.5), '#ff5f5f', n=14)
bx(A, 4.96, .9, .5, (0, -2.5, zf + 1.36), ORV, e=.14); bx(A, 4.9, .9, .5, (0, -2.55, zf + .22), ORV, e=.1); bx(A, 3.1, .2, 1.0, (0, -2.75, zf + .75), '#3b2768', e=.04) # la fente, ouverte vers le haut
tb(A, [(-.55, -3.6, zf + .3), (0, -4.0, zf + .32), (.55, -3.6, zf + .3)], .13, '#ffffff', 12, 6); yeux(A, .95, -1.3, zf + .3, .24) # la machine sourit
for x, c in ((-5.6, '#8ff0e6'), (5.6, '#ffe27a')): bx(A, 3.6, 2.6, .35, (x, -2.6, zf), NACRE, e=.28)
b(A, .75, (-5.6, -3.2, zf + .15), VIOLET_, (1, .5, .5), 24); tb(A, [(-5.6, -3.1, zf + .3), (-5.45, -2.4, zf + .55), (-5.3, -1.95, zf + .65)], .13, CHROMEF, 12, 4); b(A, .42, (-5.25, -1.75, zf + .68), '#ff5a5a', n=22)
b(A, .8, (5.6, -2.6, zf + .1), ROSE_, (1, 1, .3), 28); b(A, .6, (5.6, -2.6, zf + .25), '#ff5a5a', (1, 1, .5), 26); b(A, .13, (5.4, -2.35, zf + .52), '#ffd0d0', (1, .7, .4), 10)
# enseigne du haut, visible seulement pendant l'ouverture
A = M['enseigne'] = Atelier(1403); bx(A, 2 * X + 3.2, 3.2, 2.2, (0, 11.0, Z - .2), ROSE_, e=.6); bx(A, 2 * X + 2.2, 2.3, .4, (0, 11.0, Z + .85), VIOLET_, e=.4); bx(A, 2 * X + 3.6, .4, 2 * Z + 2.4, (0, 9.5, 0), NACRE, e=.18)
for s in (-1, 1): gonfle(A, lambda t: ((.95 + .38 * math.cos(5 * t)) * math.sin(t), (.95 + .38 * math.cos(5 * t)) * math.cos(t)), .28, ORV, (s * 7.6, 11.0, Z + 1.1), 60, 9)
# ---------- Goulotte : la partie blanche prend la couleur du joueur ----------
A = M['goulotte'] = Atelier(1404); lt(A, [(.92, -.3), (.96, .5), (1.12, .86), (1.2, 1.0), (1.08, 1.06), (.9, .8), (.8, .3), (.78, -.1)], '#ffffff', n=44); tore(A, 1.0, .08, (0, .16, 0), '#ffffff', 1, 40)
A = M['bord'] = Atelier(1405); tore(A, 1.14, .09, (0, 1.05, 0), NACRE, 1, 44); lt(A, [(.86, .2), (.8, .22), (.0005, .24)], '#2a1850', n=36); [b(A, .1, (math.sin(a) * 1.02, .52, math.cos(a) * 1.02), ORV, (1, 1, 1), 10) for a in np.arange(12) / 12 * TAU]
# ---------- Pince : la tête prend la couleur du joueur ; le pivot des doigts est à y = 0 ----------
A = M['tete'] = Atelier(1406); lt(A, [(.0005, -.12), (.5, -.1), (.66, .05), (.72, .28), (.62, .56), (.4, .74), (.0005, .78)], '#ffffff', n=44)
A = M['moteur'] = Atelier(1407); tore(A, .68, .09, (0, .1, 0), CHROME, 1, 44); lt(A, [(.0005, -.32), (.3, -.3), (.36, -.1), (.36, 0)], CHROMEF, n=30); tore(A, .16, .07, (0, .82, 0), ORV, 1, 22)
for i in range(3): a = i * TAU / 3 + PI / 3; b(A, .17, (math.sin(a) * .42, -.1, math.cos(a) * .42), ORV, n=16)
for s in (-1, 1): b(A, .1, (s * .24, .3, .67), '#ffffff', (1, 1.2, .5), 12); b(A, .055, (s * .24, .3, .73), ENCRE, n=9)
A = M['doigt'] = Atelier(1408); tb(A, [(0, 0, 0), (0, -.1, .4), (0, -.55, .68), (0, -1.0, .52), (0, -1.28, .12)], [.14, .15, .14, .13, .11], '#a9b8f2', 14, 6); b(A, .14, (0, -1.28, .12), '#ff5a7a', (1, .9, 1.3), 14); b(A, .13, (0, -.32, .62), CHROMEF, n=14)
A = M['maillon'] = Atelier(1409); tb(A, [(math.sin(a) * .1, math.cos(a) * .19, 0) for a in np.linspace(0, TAU, 13)], .042, CHROMEF, 7, 2)
# ---------- Les prises : bronze, argent, or et bombe. Elles regardent vers +z ----------
A = M['ours'] = Atelier(1410); C = '#e0803a'; D = '#ffd9a6'
b(A, .43, (0, .42, 0), C, (1, .98, .85), 26); b(A, .28, (0, .4, .2), D, (1, 1.05, .62), 20); b(A, .42, (0, 1.0, .03), C, (1.08, .95, .92), 28); b(A, .2, (0, .9, .35), D, (1.15, .82, .8), 18); b(A, .075, (0, .97, .5), ENCRE, (1.3, .9, .8), 12); yeux(A, .19, 1.08, .36)
for s in (-1, 1): b(A, .19, (s * .36, 1.34, -.02), C, (1, 1, .7), 18); b(A, .11, (s * .36, 1.34, .1), D, (1, 1, .5), 12); b(A, .17, (s * .47, .58, .12), C, (.8, 1.35, .9), 16, (0, 0, s * .7)); b(A, .2, (s * .3, .13, .26), C, (1, 1, 1.25), 18); b(A, .12, (s * .3, .15, .47), D, (1, 1, .4), 12); b(A, .07, (s * .32, .92, .34), '#ff9a7a', (1, .7, .5), 9)
A = M['lapin'] = Atelier(1411); C = '#dbe9ff'; D = '#ff9fc4'
b(A, .41, (0, .42, 0), C, (1, 1, .85), 26); b(A, .26, (0, .4, .2), '#ffffff', (1, 1.05, .62), 20); b(A, .41, (0, 1.0, .03), C, (1.08, .95, .92), 28); b(A, .06, (0, .97, .42), D, (1.3, .9, .8), 10); yeux(A, .18, 1.07, .37); [bx(A, .085, .13, .05, (s * .045, .8, .4), '#ffffff', e=.02) for s in (-1, 1)]
for s in (-1, 1): tb(A, [(s * .16, 1.28, 0), (s * .24, 1.68, -.02), (s * .4, 2.02, .03)], [.13, .17, .11], C, 16, 6); tb(A, [(s * .17, 1.4, .1), (s * .24, 1.68, .12), (s * .36, 1.92, .12)], [.05, .085, .05], D, 12, 5); b(A, .16, (s * .45, .58, .12), C, (.8, 1.35, .9), 16, (0, 0, s * .7)); b(A, .19, (s * .29, .13, .28), C, (1, .9, 1.4), 18); b(A, .1, (s * .09, .88, .37), '#ffffff', (1, .8, .7), 12); b(A, .07, (s * .3, .92, .34), D, (1, .7, .5), 9)
A = M['etoile'] = Atelier(1412); gonfle(A, lambda t: ((.72 + .27 * math.cos(5 * t)) * math.sin(t), (.72 + .27 * math.cos(5 * t)) * math.cos(t)), .42, '#ffc21a', (0, .85, 0), 80, 16); gonfle(A, lambda t: ((.5 + .15 * math.cos(5 * t)) * math.sin(t), (.5 + .15 * math.cos(5 * t)) * math.cos(t)), .14, '#ffe25a', (0, .85, .33), 60, 10)
yeux(A, .17, .95, .47, .085); tb(A, [(-.11, .8, .47), (0, .72, .48), (.11, .8, .47)], .032, ENCRE, 8, 5); [b(A, .08, (s * .32, .8, .42), '#ff8a5a', (1, .7, .5), 10) for s in (-1, 1)]
A = M['bombe'] = Atelier(1413); b(A, .56, (0, .56, 0), '#33304f', n=32); lt(A, [(.24, 1.0), (.26, 1.16), (.2, 1.2), (.0005, 1.2)], '#ff4a5f', n=22); tb(A, [(0, 1.18, 0), (.08, 1.38, 0), (.26, 1.5, 0)], .05, '#ffe0b0', 9, 5); b(A, .11, (-.24, .86, .4), '#8a88b8', (1.2, .8, .5), 12, (0, 0, .6))
for s in (-1, 1): b(A, .13, (s * .19, .62, .49), '#ffffff', (1, 1.1, .5), 14); b(A, .06, (s * .16, .6, .56), '#ff3040', n=10); tb(A, [(s * .34, .84, .47), (s * .08, .72, .57)], .045, '#ff4a5f', 9, 2)
# ---------- Petits objets ----------
A = M['ticket'] = Atelier(1414); bx(A, .62, .05, .32, (0, 0, 0), '#ffffff', e=.02, seg=2); bx(A, .3, .07, .2, (0, 0, 0), '#ffb0cf', e=.02, seg=2); [b(A, .05, (s * .31, 0, 0), '#ffd0e2', (1, .6, 1), 8) for s in (-1, 1)]
A = M['piece'] = Atelier(1415); lt(A, [(.0005, -.13), (1.1, -.13), (1.24, -.07), (1.24, .07), (1.1, .13), (.0005, .13)], ORV, n=56, r=(PI / 2, 0, 0)); tore(A, 1.02, .07, (0, 0, .13), '#ffe27a', 1, 56, (PI / 2, 0, 0)); gonfle(A, lambda t: ((.52 + .2 * math.cos(5 * t)) * math.sin(t), (.52 + .2 * math.cos(5 * t)) * math.cos(t)), .12, '#fff0a0', (0, 0, .14), 60, 8)
A = M['anneau'] = Atelier(1416); tore(A, 1, .09, (0, 0, 0), '#ffffff', .6, 48)
exec("A = M['couronne']" + open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'trone.py'), encoding='utf8').read().split("A = M['couronne']")[1].split("\nA = M['rouleau']")[0].replace('ROUGE_', "'#ff4f6d'"))
# ---------- La fête foraine autour, en contrebas ----------
A = M['terre'] = Atelier(1420); Y0 = -6.8
def terc(u, v):
    x, z = (2 * u - 1) * 70, 30 - 110 * v; r = math.hypot(x, z * 1.1); q = 3.4; i, j = math.floor(x / q), math.floor(z / q); fx, fz = (x / q) % 1, (z / q) % 1; e = min(fx, 1 - fx, fz, 1 - fz)
    return mix(lin('#f08fb4'), lin(('#ffc4d6', '#ffd9c2')[(i + j) % 2]), ss(.0, .11, e))
A.grid('uni', lambda u, v: ((2 * u - 1) * 70, Y0, 30 - 110 * v), 250, 200, col=terc, flip=False, jit=0)
for k, c in enumerate(('#ff5f95', '#2cc3c9', '#ffb52e', '#8f6df0')): # chapiteaux rayés
    A = M[f'stand{k}'] = Atelier(1421 + k); R = lambda v: (.0005, .35, .9, 1.6, 2.5, 3.3)
    prof = [(0, 5.6), (.3, 5.0), (1.0, 4.2), (2.0, 3.5), (3.1, 3.0)]; pr = lambda v: (np.interp(v, np.linspace(0, 1, 5), [q[0] for q in prof]), np.interp(v, np.linspace(0, 1, 5), [q[1] for q in prof]))
    A.grid('uni', lambda u, v: (lambda r: (math.sin(u * TAU) * r[0], r[1], math.cos(u * TAU) * r[0]))(pr(v)), 96, 12, col=lambda u, v, c=c: lin(c if math.floor(u * 16 + .5) % 2 else '#fff6ee'), flip=True, jit=0)
    for i in range(16): a = i / 16 * TAU; b(A, .62, (math.sin(a) * 3.05, 2.86, math.cos(a) * 3.05), c if i % 2 else '#fff6ee', (1, .75, .4), 12, (0, a, 0))
    for i in range(6): a = (i + .5) / 6 * TAU; tb(A, [(math.sin(a) * 2.6, 0, math.cos(a) * 2.6), (math.sin(a) * 2.6, 3, math.cos(a) * 2.6)], .13, NACRE, 10, 1)
    lt(A, [(2.2, 0), (2.2, 1.2), (2.4, 1.3), (2.4, 1.45), (.0005, 1.45)], c, n=36); [b(A, .38, (math.sin(a) * 1.6, 1.75, math.cos(a) * 1.6), ('#ffd23f', '#ff8a5a', '#8ff0e6', '#ffffff')[i % 4], n=14) for i, a in enumerate(np.arange(8) / 8 * TAU)]; tb(A, [(0, 5.5, 0), (0, 6.6, 0)], .07, NACRE, 8, 1); gonfle(A, lambda t: (.5 * math.sin(t), .28 * math.cos(t)), .07, ORV, (.5, 6.35, 0), 24, 6)
A = M['roue'] = Atelier(1430) # grande roue : elle tourne autour de z
for z in (-.7, .7): tore(A, 8, .22, (0, 0, z), '#ffffff', 1, 72, (PI / 2, 0, 0)); tore(A, 5.2, .13, (0, 0, z), ROSEC, 1, 60, (PI / 2, 0, 0)); [tb(A, [(0, 0, z), (math.sin(a) * 8, math.cos(a) * 8, z)], .12, (ROSE_, TURQ_, ORV)[i % 3], 10, 1) for i, a in enumerate(np.arange(12) / 12 * TAU)]
b(A, 1.1, (0, 0, 0), ORV, (1, 1, 1.1), 28); [tb(A, [(math.sin(a) * 8, math.cos(a) * 8, -.8), (math.sin(a) * 8, math.cos(a) * 8, .8)], .12, NACRE, 8, 1) for a in np.arange(12) / 12 * TAU]
A = M['pieds'] = Atelier(1431); [tb(A, [(s * 4.5, -10.6, z), (0, 0, z)], .35, VIOLET_, 14, 1) for s in (-1, 1) for z in (-1.5, 1.5)]; bx(A, 11, .8, 5, (0, -10.4, 0), VIOLET_, e=.3)
A = M['nacelle'] = Atelier(1432); tb(A, [(-.7, -1.0, 0), (0, 0, 0), (.7, -1.0, 0)], .07, NACRE, 8, 2); lt(A, [(.0005, -2.2), (.7, -2.1), (1.0, -1.5), (.95, -1.4), (.0005, -1.45)], '#ffffff', n=30); lt(A, [(1.15, -.75), (.6, -.3), (.0005, -.15)], '#ffffff', n=30)
A = M['ballons'] = Atelier(1433); [b(A, .62, p, c, (1, 1.15, 1), 20) or tb(A, [(p[0], p[1] - .7, p[2]), (0, 0, 0)], .025, '#ffffff', 6, 2) for p, c in (((-.7, 3.4, 0), '#ff5f95'), ((.6, 3.6, .2), '#ffd23f'), ((0, 4.4, -.1), '#2cc3c9'), ((.1, 3.0, .6), '#8f6df0'), ((-.2, 3.7, .7), '#ff8a3d'))]
A = M['arbre'] = Atelier(1434); tb(A, [(0, -.3, 0), (0, 1.2, 0)], .26, '#c98a55', 12, 2); [b(A, r, p, c, (1, .95, 1), 20) for p, r, c in (((0, 2.1, 0), 1.25, '#35b89a'), ((-.7, 1.7, .3), .85, '#45cbaa'), ((.75, 1.8, .2), .85, '#6fdcb8'), ((.1, 3.0, .1), .8, '#8aecc8'))]

TOURNE = ('bulle', 'anneau', 'tete', 'doigt', 'moteur', 'maillon', 'ours', 'lapin', 'etoile', 'bombe', 'couronne', 'ticket', 'piece', 'goulotte', 'bord', 'nacelle')
ESSAI = 'essai' in sys.argv; MAT = materials(); objs = []; Sc = cycles(48); N = 16 if ESSAI else 96
for i, (n, A) in enumerate(M.items()):
    for o in A.build(n, MAT): o.location = (i * 320, 0, 0); objs.append(o); o.visible_shadow = not o.name.endswith('lumiere')
for m in MAT.values(): n = m.node_tree.nodes['Principled BSDF'].inputs['Normal']; [m.node_tree.links.remove(l) for l in list(n.links)]
log('sommets', sum(len(o.data.vertices) for o in objs), {o.name: len(o.data.vertices) for o in objs if len(o.data.vertices) > 7000})
W = bpy.data.worlds.new('ciel'); Sc.world = W; W.use_nodes = True; bg = W.node_tree.nodes['Background']; bg.inputs[1].default_value = 1.05
nt = W.node_tree; tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange'); cr = nt.nodes.new('ShaderNodeValToRGB'); mr.inputs['From Min'].default_value = -1; e = cr.color_ramp.elements
e[0].position = .3; e[0].color = (*lin('#ffe0b8'), 1); e[1].position = .75; e[1].color = (*lin('#cfe4ff'), 1); nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], mr.inputs['Value']); nt.links.new(mr.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0])
so = sun((-14, 28, 16), '#fff0d2', 2.8); so.hide_render = True; cuire(objs, 'jourA', ('DIRECT', 'INDIRECT'), N); log('cuisson 1'); so.hide_render = False; bg.inputs[1].default_value = 0; cuire(objs, 'jourB', ('INDIRECT',), N); log('cuisson 2')
for o in objs:
    if 'lumiere' in o.name: continue
    me = o.data; me.color_attributes.new('jour', 'FLOAT_COLOR', 'POINT'); c = combler(me, lire(me, 'jourA') + lire(me, 'jourB'))
    if o.name.split('_')[0] in TOURNE: m = c.mean(0); c = (c * .4 + m * .6).astype(np.float32)  # ils tournent : lumière presque égale partout
    me.color_attributes['jour'].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
exporter(objs, os.path.join(HERE, '..', 'public', 'brume3d', 'peluches'), ('jour',), nom=lambda o: o.name.rsplit('_', 1)[0]); log('exporté')
