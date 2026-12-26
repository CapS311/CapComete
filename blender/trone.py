# Arène du mini-jeu Game of Trône : la salle du trône d'un château rose et lilas, ouverte sur le ciel ; l'unique toilette du royaume a des roulettes. Style pâte à modeler.
# blender -b --factory-startup --python trone.py -- cuire   (ajouter « essai » pour une cuisson rapide)
# Repère : le sol est à y = 0, la caméra est du côté +z. La salle va de x = -9.6 à 9.6 et de z = -5.9 à 5.9, les piliers sont en (±5.1, -0.4) : mêmes valeurs que shared/trone.js.
import os
SLIP = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'slip.py'), encoding='utf8').read()
exec(SLIP.split('\nM = {}\n')[0]); M = {} # raccourcis : b, bx, tb, lt, tore, gonfle, plat
exec('# ---------- Mamies' + SLIP.split('# ---------- Mamies')[1].split("A = M['chat']")[0]); exec("A = M['nuage']" + SLIP.split("A = M['nuage']")[1].split('\nESSAI')[0]) # mamies, nuage, bulle
X, Z = 9.6, 5.9; NACRE = '#fffaf2'; ORV = '#ffc93f'; ORF_ = '#f0a52a'; PIERRE = '#c9b4ff'; PIERREC = '#e2d4ff'; PIERREF = '#9f86e6'; ROUGE_ = '#ff4f6d'; TURQ_ = '#2cc3c9'; CAOUT = '#ff5a4a'
for k in range(3): # les reines mères ont chacune leur couronne
    A = M[f'mamie{k}']; tore(A, .27, .07, (0, 1.62, -.1), ORV, 1, 22); [b(A, .075, (math.sin(a) * .27, 1.78, -.1 + math.cos(a) * .27), (ORV, '#ff5f95')[i % 2], (1, 1.5, 1), 9) for i, a in enumerate(np.arange(8) / 8 * TAU)]
# ---------- Sol : damier, grand tapis rouge et médaillon ----------
A = M['sol'] = Atelier(1001)
def solc(u, v):
    x, z = (2 * u - 1) * 11.2, 8 - 16 * v
    q = 1.6; i, j = math.floor(x / q), math.floor(z / q); fx, fz = (x / q) % 1, (z / q) % 1; e = min(fx, 1 - fx, fz, 1 - fz); return mix(lin('#a68be8'), lin(('#fff1e6', '#c7b2ff')[(i + j) % 2]), ss(.015, .05, e)) * (1 + .03 * bruit(x, z))
A.grid('uni', lambda u, v: ((2 * u - 1) * 11.2, 0, 8 - 16 * v), 300, 220, col=solc, flip=False, jit=0)
for w, d, z in ((16.4, 2.7, 0), (3.5, 5.9, -2.95)): bx(A, w, .05, d, (0, .0, z), ORV, e=.02); bx(A, w - .2, .07, d - .2, (0, .0, z), '#ff4766', e=.02)
for w, d, x, z in ((15.9, .1, 0, -1.08), (15.9, .1, 0, 1.08), (.1, 2.2, -7.95, 0), (.1, 2.2, 7.95, 0), (.1, 4.8, -1.48, -3.5), (.1, 4.8, 1.48, -3.5)): bx(A, w, .08, d, (x, .0, z), ORV, e=.02, seg=2)
lt(A, [(2.85, 0), (2.82, .055), (.0005, .06)], ORV, n=72); PET = 16 # médaillon : quartiers crème et rose
for i in range(PET): a0, a1 = (i + .03) / PET * TAU, (i + .97) / PET * TAU; A.grid('uni', lambda u, v, a0=a0, a1=a1: (math.sin(a0 + (a1 - a0) * u) * (.75 + 1.9 * v), .072, math.cos(a0 + (a1 - a0) * u) * (.75 + 1.9 * v)), 6, 10, col=lambda u, v, c=lin(('#fff3dc', '#ff8fb0')[i % 2]): c, flip=True, jit=0)
lt(A, [(.68, .05), (.66, .08), (.0005, .085)], '#ff5f86', n=40)
# ---------- Murs : le fond avec ses vitraux, les côtés bas, le devant en rebord ----------
def creneaux(A, x0, x1, y, z, ry=0, n=8, c=PIERREC):
    for i in range(n): t = (i + .5) / n; p = x0 + (x1 - x0) * t; bx(A, abs(x1 - x0) / n * .62, .62, .9, (p, y, z) if not ry else (z, y, p), c, (0, ry, 0), .18)
def pierres(A, n, f): # quelques pierres dodues qui dépassent
    for i in range(n): p, r = f(A.r.uniform(0, 1), A.r.uniform(0, 1)); bx(A, .8, .4, .16, p, (PIERREC, PIERREF, '#d6c4ff')[i % 3], (0, r, 0), .08, 2)
A = M['murs'] = Atelier(1002); zf = -Z - .55
bx(A, 2 * X + 2.4, 4.4, 1.0, (0, 1.9, zf - .1), PIERRE, e=.2); bx(A, 2 * X + 2.4, .5, 1.25, (0, .22, zf), PIERREF, e=.16); bx(A, 2 * X + 2.6, .34, 1.4, (0, 4.1, zf - .1), NACRE, e=.14)
pierres(A, 34, lambda u, v: ((-X + u * 2 * X, .8 + v * 2.9, zf + .4), 0))
def vitrail_(A, x, motif, c): # arche dorée, verre coloré et objet du royaume au milieu
    z = zf + .42; b(A, 1, (x, 2.25, z), c, (1.02, 1.45, .12), 30); tb(A, [(x + math.sin(a) * 1.06, 2.25 + math.cos(a) * 1.5, z + .04) for a in np.linspace(0, TAU, 25)], .13, ORV, 10, 2)
    for i, a in enumerate(np.arange(12) / 12 * TAU): b(A, .27, (x + math.sin(a) * .76, 2.25 + math.cos(a) * 1.12, z + .08), ('#ffffff', '#ffe27a', '#ff9fc0')[i % 3], (.8, 1, .25), 12, (0, 0, -a))
    y, z = 2.25, z + .16
    if motif == 0: tb(A, [(x, y - .1, z), (x, y + .75, z)], .07, '#c98a55', 9, 2); lt(A, [(.4, -.55), (.36, -.3), (.15, -.1), (.0005, -.06)], CAOUT, (x, y, z), 26, s=(1, 1, .4))
    if motif == 1: [b(A, r, (x, y + h, z), '#a5673f', (1, .62, .5), 20) for r, h in ((.52, -.42), (.4, -.08), (.26, .22))]; b(A, .1, (x + .04, y + .44, z), '#a5673f', n=10); [b(A, .08, (x + s * .15, y + .02, z + .19), '#ffffff', n=10) or b(A, .045, (x + s * .14, y + .02, z + .26), ENCRE, n=8) for s in (-1, 1)]; tb(A, [(x - .14, y - .2, z + .2), (x, y - .28, z + .22), (x + .14, y - .2, z + .2)], .035, ENCRE, 7, 4)
    if motif == 2: lt(A, [(.42, -.4), (.42, .4), (.16, .4), (.16, .38)], '#ffffff', (x, y, z), 28, s=(1, 1, .5)); b(A, .16, (x, y + .4, z), '#d9a878', (1, .3, .5), 14); bx(A, .55, .8, .06, (x + .28, y - .42, z + .12), '#ffffff', e=.03)
for x, m, c in ((-6.9, 0, '#5f9bff'), (-3.5, 2, '#ff7fa8'), (3.5, 1, '#ffd24a'), (6.9, 0, '#48c9a0')): vitrail_(A, x, m, c)
# grande niche du milieu : rideaux et blason
b(A, 1, (0, 1.9, zf + .36), '#5a3f9e', (1.5, 1.95, .12), 30)
for s in (-1, 1): [tb(A, [(s * (.35 + i * .34), 3.75, zf + .5), (s * (.72 + i * .3), 2.5, zf + .62), (s * (1.25 + i * .14), 1.5, zf + .6), (s * (1.12 + i * .2), .35, zf + .6)], [.2, .2, .13, .24], (ROUGE_, '#ff7189')[i % 2], 12, 6) for i in range(4)]; b(A, .2, (s * 1.45, 1.5, zf + .72), ORV, n=14)
lt(A, [(.0005, -1), (.4, -.75), (.72, -.2), (.78, .45), (.0005, .5)], TURQ_, (0, 3.2, zf + .75), 30, s=(1, 1, .22)); [tb(A, [(-s * .42, 2.75, zf + .95), (s * .36, 3.5, zf + .95)], .055, '#c98a55', 8, 2) or b(A, .19, (s * .4, 3.55, zf + .98), CAOUT, (1, .8, .6), 14) for s in (-1, 1)]
for s in (-1, 1): # côtés bas
    bx(A, 1.0, 1.7, 2 * Z + 1.8, (s * (X + .58), .7, .1), PIERRE, e=.2); bx(A, 1.3, .3, 2 * Z + 2.0, (s * (X + .58), 1.55, .1), NACRE, e=.13); creneaux(A, -Z + .4, Z - .1, 1.95, s * (X + .58), PI / 2, 7); bx(A, .2, .34, 2 * Z + .6, (s * (X + .02), .15, 0), ORV, e=.09)
    for i in range(5): bx(A, .16, .42, .85, (s * (X + .06), .9 + .28 * (i % 2), -4.6 + i * 2.2), (PIERREC, PIERREF)[i % 2], e=.08)
bx(A, 2 * X + 2.4, .62, .8, (0, .1, Z + .5), PIERRE, e=.18); bx(A, 2 * X + 2.6, .2, 1.0, (0, .42, Z + .5), NACRE, e=.09); [b(A, .13, (-X + .4 + i * .96, .52, Z + .5), ORV, n=9) for i in range(20)]
# façade du château, sous la salle
bx(A, 2 * X + 2.6, 7, 2 * Z + 2.4, (0, -3.7, .1), PIERREF, e=.4); pierres(A, 26, lambda u, v: ((-X + u * 2 * X, -.7 - v * 2.6, Z + 1.32), 0))
# ---------- Tours d'angle ----------
A = M['tour'] = Atelier(1003); lt(A, [(1.55, -7), (1.5, 0), (1.45, 4.6), (1.85, 5.1), (1.85, 5.9), (1.5, 5.95), (.0005, 5.95)], PIERREC, n=44); [bx(A, .55, .55, .42, (math.sin(a) * 1.66, 6.1, math.cos(a) * 1.66), PIERRE, (0, a, 0), .12) for a in np.arange(9) / 9 * TAU]; tore(A, 1.52, .13, (0, 4.4, 0), ORV, 1, 44)
lt(A, [(1.62, 5.95), (1.3, 6.9), (.7, 8.3), (.16, 9.5), (.0005, 9.6)], ROUGE_, n=40); tore(A, 1.6, .15, (0, 6.0, 0), NACRE, 1, 40); [tore(A, 1.62 - .4 * i, .07, (0, 6.55 + i * .9, 0), '#ff8a9c', 1, 34) for i in range(1, 3)]; b(A, .24, (0, 9.7, 0), ORV, n=16)
for y, a in ((2.4, .2), (3.4, -.6), (1.0, .9)): b(A, .34, (math.sin(a) * 1.42, y, math.cos(a) * 1.42), '#4a3a8f', (.8, 1.35, .3), 16, (0, a, 0)); tore(A, .34, .08, (math.sin(a) * 1.5, y, math.cos(a) * 1.5), NACRE, 1, 22, (PI / 2, a, 0), (1, 1, 1.3))
# ---------- Piliers : des rouleaux de papier toilette géants, empilés ----------
A = M['pilier'] = Atelier(1004); lt(A, [(1.08, 0), (1.05, .2), (.9, .3), (.0005, .3)], ORV, n=44)
y = .3; lt(A, [(.74, y + .02), (.85, y + .1), (.85, y + 1.3), (.76, y + 1.4), (.36, y + 1.4), (.33, y + 1.2)], NACRE, n=44); [tore(A, .855, .02, (0, y + h, 0), '#f3b6c8', 1, 44) for h in (.4, 1.0)]; [b(A, .055, (math.sin(a) * .85, y + .2 + .5 * (j % 3), math.cos(a) * .85), '#ff9fc0', (1, 1, .4), 8, (0, a, 0)) for j, a in enumerate(np.arange(24) / 24 * TAU)]
lt(A, [(.36, 1.7), (.36, 1.73), (.27, 1.73), (.25, 1.4)], '#d9a878', n=28); b(A, .3, (0, 1.5, 0), '#7a5136', (1, .1, 1), 18)
for i in range(3): bx(A, .62, .5, .07, (.02 * i, 1.32 - i * .47, .9 + .03 * i), '#ffffff', (-.06, 0, .04 * i), .03) # la feuille qui pend
# ---------- L'unique toilette : porcelaine, or, coussin et roulettes. Elle regarde vers +z ----------
A = M['toilette'] = Atelier(1005); PORC = '#ffffff'
lt(A, [(.36, .2), (.33, .34), (.4, .52), (.56, .72), (.62, .84), (.6, .9), (.5, .9), (.42, .74), (.0005, .6)], PORC, (0, 0, .08), 44, s=(1, 1, 1.12)); b(A, .4, (0, .7, .08), '#7fd8ff', (1, .12, 1.1), 24); tore(A, .5, .1, (0, .93, .08), ROUGE_, .7, 44, s=(1, 1, 1.14)); tore(A, .62, .035, (0, .84, .08), ORV, 1, 44, s=(1, 1, 1.12)); bx(A, .8, .26, 1.0, (0, .24, -.06), PORC, e=.12)
bx(A, 1.12, .82, .4, (0, 1.12, -.72), PORC, e=.16); bx(A, 1.22, .16, .5, (0, 1.56, -.72), ORV, e=.07); bx(A, .8, .5, .1, (0, 1.12, -.5), ROUGE_, e=.09); [b(A, .05, (x, y, -.44), ORV, n=8) for x in (-.24, 0, .24) for y in (1.0, 1.22)]; bx(A, .5, .6, .4, (0, .62, -.6), PORC, e=.14)
for i in range(5): x = (i - 2) * .25; lt(A, [(.1, 0), (.07, .2), (.0005, .34 + .08 * (i == 2))], ORV, (x, 1.62, -.74), 12, 2); b(A, .075, (x, 1.99 + .08 * (i == 2), -.74), (ROUGE_, TURQ_, '#ff5f95', TURQ_, ROUGE_)[i], n=10)
for s in (-1, 1): # accoudoirs et rouleau de papier
    tb(A, [(s * .6, 1.05, -.62), (s * .74, 1.16, -.3), (s * .74, 1.14, .16), (s * .7, 1.02, .24)], [.08, .1, .1, .12], ORV, 12, 5); b(A, .13, (s * .72, 1.08, .24), ORV, n=12)
lt(A, [(.19, -.16), (.2, .16), (.08, .16), (.08, -.16)], '#ffffff', (.95, .92, -.1), 22, 2, (0, 0, PI / 2)); tb(A, [(.74, 1.05, -.1), (.95, 1.05, -.1), (.95, .92, -.1)], .035, ORV, 7, 2); tb(A, [(.58, 1.5, -.72), (.84, 1.5, -.72), (.84, 1.25, -.7)], .035, ORV, 7, 2); b(A, .09, (.84, 1.16, -.7), CAOUT, (1, 1.3, 1), 12)
for x in (-.44, .44):
    for z in (-.55, .5): tb(A, [(x, .34, z), (x * 1.12, .17, z)], .06, ORF_, 8, 1); lt(A, [(.0005, -.07), (.12, -.07), (.17, -.03), (.17, .03), (.12, .07), (.0005, .07)], '#4a3a6a', (x * 1.14, .17, z), 20, 2, (0, 0, PI / 2)); [b(A, .06, (x * 1.14 + s * .07, .17, z), ORV, (.5, 1, 1), 9) for s in (-1, 1)]
# ---------- Ventouse : la bouche est à l'origine, le manche part vers -z ----------
A = M['ventouse'] = Atelier(1006); lt(A, [(.34, 0), (.4, .03), (.39, .1), (.3, .28), (.14, .42), (.0005, .45)], '#ffffff', n=30, r=(-PI / 2, 0, 0)); tore(A, .37, .05, (0, 0, -.05), '#ffffff', 1, 30, (PI / 2, 0, 0)); b(A, .33, (0, 0, -.06), '#8a7aa8', (1, 1, .12), 18)
A = M['manche'] = Atelier(1007); tb(A, [(0, 0, -.4), (0, 0, -.85), (0, 0, -1.3)], .07, '#d99a5e', 12, 3); tore(A, .08, .04, (0, 0, -.46), ORV, 1, 14, (PI / 2, 0, 0)); b(A, .1, (0, 0, -1.32), ORV, n=12)
A = M['fil'] = Atelier(1008); tb(A, [(0, 0, 0), (0, 0, .5), (0, 0, 1)], .5, NACRE, 8, 2)
A = M['anneau'] = Atelier(1009); tore(A, 1, .09, (0, 0, 0), '#ffffff', .6, 48)
A = M['perle'] = Atelier(1010); b(A, .5, (0, 0, 0), '#ffffff', (1, .55, 1), 12)
A = M['couronne'] = Atelier(1011); tore(A, .3, .07, (0, .05, 0), ORV, 1, 28); lt(A, [(.29, .02), (.33, .26), (.3, .26), (.26, .04)], ORV, n=28); [lt(A, [(.09, 0), (.0005, .24)], ORV, (math.sin(a) * .31, .22, math.cos(a) * .31), 9, 1) or b(A, .06, (math.sin(a) * .32, .47, math.cos(a) * .32), (ROUGE_, TURQ_)[i % 2], n=9) or b(A, .05, (math.sin(a + .39) * .34, .12, math.cos(a + .39) * .34), (TURQ_, ROUGE_)[i % 2], n=8) for i, a in enumerate(np.arange(8) / 8 * TAU)]; b(A, .26, (0, .16, 0), ROUGE_, (1, .8, 1), 18)
A = M['rouleau'] = Atelier(1012); lt(A, [(.2, -.18), (.24, -.14), (.24, .14), (.2, .18), (.09, .18), (.08, .1)], '#ffffff', n=22, r=(0, 0, PI / 2)); lt(A, [(.09, -.185), (.09, .185)], '#d9a878', n=14, r=(0, 0, PI / 2))
# ---------- Habitants et objets du château ----------
def chevalier(A, c, plume_): # armure dodue qui tient une ventouse ; regard vers +z
    [b(A, .24, (s * .2, .14, .08), '#aab6d8', (1, .6, 1.4), 14) or tb(A, [(s * .19, .2, 0), (s * .19, .85, 0)], .17, '#c4cfec', 14, 3) or tore(A, .19, .05, (s * .19, .52, 0), ORV, 1, 18) for s in (-1, 1)]
    b(A, .46, (0, 1.22, 0), '#c4cfec', (1, 1.05, .82), 26); b(A, .3, (0, 1.24, .22), c, (1, 1.1, .5), 18); tore(A, .4, .07, (0, .86, 0), ORV, 1, 26, s=(1, 1, .85)); [b(A, .22, (s * .5, 1.5, 0), '#dfe7fb', n=16) for s in (-1, 1)]
    b(A, .36, (0, 1.98, 0), '#dfe7fb', (1, 1.08, 1), 26); bx(A, .56, .11, .3, (0, 2.0, .2), '#3a2f66', e=.05); [b(A, .05, (s * .11, 2.0, .36), '#fff27a', n=8) for s in (-1, 1)]; [b(A, .035, (x, 1.8, .33), '#3a2f66', n=6) for x in (-.12, 0, .12)]; tb(A, [(0, 2.35, 0), (0, 2.68, -.1), (0, 2.75, -.4), (0, 2.5, -.62)], [.09, .15, .15, .06], plume_, 12, 5)
    tb(A, [(-.5, 1.48, 0), (-.66, 1.1, .1), (-.5, .95, .34)], .12, '#c4cfec', 12, 4); tb(A, [(.5, 1.48, 0), (.72, 1.2, .16), (.72, 1.15, .4)], .12, '#c4cfec', 12, 4); b(A, .15, (.72, 1.16, .42), '#aab6d8', n=12); tb(A, [(.72, .1, .42), (.72, 2.4, .42)], .06, '#d99a5e', 10, 2); lt(A, [(.0005, 0), (.14, .03), (.3, .18), (.36, .42), (.3, .44)], CAOUT, (.72, 2.36, .42), 24)
for k, (c, p) in enumerate((('#ff5f95', '#ff5f95'), ('#2cc3c9', '#ffd23f'))): chevalier(M.setdefault(f'chevalier{k}', Atelier(1020 + k)), c, p)
A = M['torche'] = Atelier(1024); tb(A, [(0, -.5, 0), (0, .1, .2)], .08, '#c98a55', 10, 2); lt(A, [(.1, .0), (.22, .22), (.16, .24)], ORV, (0, .05, .2), 18, 2); b(A, .2, (0, .42, .2), '#ff8a2c', (1, 1.4, 1), 16); b(A, .13, (0, .4, .3), '#ffe45a', (1, 1.4, 1), 12)
A = M['fanion'] = Atelier(1025); plat(A, [(-.55, 0), (.55, 0), (.55, -1.7), (0, -1.25), (-.55, -1.7)], .07, '#ffffff', centre=(0, -.7)); tb(A, [(-.7, .04, 0), (.7, .04, 0)], .07, ORV, 10, 2); [b(A, .11, (s * .72, .04, 0), ORV, n=10) for s in (-1, 1)]
A = M['drapeau'] = Atelier(1026); tb(A, [(0, 0, 0), (0, 1.9, 0)], .06, NACRE, 8, 2); gonfle(A, lambda t: (.72 * math.cos(t), .4 * math.sin(t) * (1 - .35 * math.cos(t))), .07, '#ffffff', (.78, 1.5, 0), 30, 7)
# ---------- Autour : collines, douves, village et château voisin ----------
A = M['terre'] = Atelier(1030)
def terc(u, v): x, z = (2 * u - 1) * 95, 26 - 120 * v; k = math.sin(x * .16 + 1.3 * math.sin(z * .12)) * math.sin(z * .2); return mix(lin('#5fc855'), lin('#a4e566'), ss(-.5, .5, k))
def terh(u, v): x, z = (2 * u - 1) * 95, 26 - 120 * v; return (x, -7 + 2.2 * ss(14, 40, abs(x) + max(0, -z) * .5) + 1.8 * math.sin(x * .13) * math.sin(z * .11) * ss(14, 30, math.hypot(x, z)) + 5 * ss(-40, -90, z), z)
A.grid('uni', terh, 130, 130, col=terc, flip=False, jit=0)
lt(A, [(17.5, -6.72), (.0005, -6.7)], '#4fd0ea', n=60, s=(1.15, 1, .95))
A = M['maison'] = Atelier(1031); bx(A, 2.4, 2, 2.2, (0, 1, 0), '#ffffff', e=.25); lt(A, [(2.0, 1.9), (1.0, 3.1), (.0005, 3.9)], ROUGE_, n=4, r=(0, PI / 4, 0)); bx(A, .6, 1.1, .16, (0, .55, 1.1), '#8a5a3c', e=.1); [bx(A, .46, .5, .14, (s * .72, 1.25, 1.1), '#5fa8e8', e=.08) for s in (-1, 1)]; bx(A, .4, 1.1, .4, (.75, 3.0, -.2), NACRE, e=.1)
A = M['arbre'] = Atelier(1032); tb(A, [(0, -.3, 0), (0, 1.2, 0)], .26, '#c98a55', 12, 2); [b(A, r, p, c, (1, .95, 1), 20) for p, r, c in (((0, 2.1, 0), 1.25, '#3fb558'), ((-.7, 1.7, .3), .85, '#4fc85f'), ((.75, 1.8, .2), .85, '#6fd86a'), ((.1, 3.0, .1), .8, '#8ae676'))]
A = M['chateau'] = Atelier(1033); bx(A, 9, 6, 5, (0, 3, 0), '#ffd9e6', e=.4); creneaux(A, -4.4, 4.4, 6.3, 2.2, 0, 7, '#fff0f5'); b(A, 1, (0, 1.2, 2.5), '#8a4a6a', (1.1, 1.9, .2), 24)
for x, h, c in ((-4.6, 8, '#5f9bff'), (4.6, 8, '#5f9bff'), (0, 11, '#8f6df0')): lt(A, [(1.5, 0), (1.4, h), (1.75, h + .4), (1.75, h + 1), (.0005, h + 1)], '#ffe9f1', (x, 0, -.4), 30); lt(A, [(1.8, h + .9), (.9, h + 2.8), (.0005, h + 4.4)], c, (x, 0, -.4), 30); b(A, .26, (x, h + 4.4, -.4), ORV, n=12); b(A, .34, (x, h - 1, 1.0), '#5a3f9e', (.8, 1.4, .3), 14)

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
    if o.name.split('_')[0] in ('bulle', 'anneau', 'fil', 'toilette', 'ventouse', 'manche', 'couronne', 'rouleau', 'perle'): m = c.mean(0); c = (c * .4 + m * .6).astype(np.float32)  # ils tournent : lumière presque égale partout
    me.color_attributes['jour'].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
exporter(objs, os.path.join(HERE, '..', 'public', 'brume3d', 'trone'), ('jour',), nom=lambda o: o.name.rsplit('_', 1)[0]); log('exporté')
