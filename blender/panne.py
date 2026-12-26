# Arène du mini-jeu L'ascenseur en panne : la cage d'ascenseur, la cabine suspendue, la grue et ses poids. Style pâte à modeler, industriel cartoon.
# blender -b --factory-startup --python panne.py -- cuire   (ajouter « essai » pour une cuisson rapide)
# Plancher de la cabine à y = 0, 9,6 x 5,8 ; les câbles jaune et noir sont dessinés en code dans public/js/arenes/panne/decor.js.
import os
SLIP = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'slip.py'), encoding='utf8').read()
exec(SLIP.split('\nM = {}\n')[0]); M = {} # raccourcis : b, bx, tb, lt, tore, gonfle, plat
NACRE = '#fff6e6'; ORANGE = '#ff8a2c'; ORF_ = '#e86a1c'; JAUNE = '#ffce3a'; NOIR = '#3a3350'; ROUGE_ = '#f0405a'; TURQ_ = '#2cc3c9'; VITRE = '#a8e4f8'; ACIER = '#b9c4dc'; ACIERF = '#8791b4'; OR_ = '#ffc21f'
A = M['bulle'] = Atelier(764); b(A, .5, (0, 0, 0), '#ffffff', n=12)
A = M['perle'] = Atelier(765); b(A, .5, (0, 0, 0), '#ffffff', (1, .55, 1), 12)
A = M['anneau'] = Atelier(766); tore(A, 1, .09, (0, 0, 0), '#ffffff', .6, 48)
# ---------- La cage : murs de gros blocs, poutres, paliers, tuyaux ----------
A = M['cage'] = Atelier(1801); MURS = ('#6fc3e8', '#62b7e0', '#7dcdee', '#69bde6'); COTES = ('#5a9fe0', '#6aacea', '#5296d8')
for j in range(-6, 13):
    for i in range(-5, 6):
        x = i * 2.4 + (j % 2) * 1.2; y = j * 1.6
        if abs(x) < 13: bx(A, 2.34, 1.54, .7, (x, y, -7.4), MURS[(i * 3 + j * 5) % 4], e=.16, seg=2)
    for s in (-1, 1):
        for i in range(-3, 4): z = i * 2.4 + (j % 2) * 1.2 - 1; bx(A, .7, 1.54, 2.34, (s * 12.1, j * 1.6, z), COTES[(i + j * 2) % 3], e=.16, seg=2)
for y in (-4.6, 4.55, 13): # poutres orange rivetées
    bx(A, 23.6, .62, .5, (0, y, -6.85), ORANGE, e=.12); bx(A, 23.6, .16, .7, (0, y + .33, -6.8), ORF_, e=.06); bx(A, 23.6, .16, .7, (0, y - .33, -6.8), ORF_, e=.06); [b(A, .09, (-11 + i * 1.1, y, -6.58), '#ffd9a0', n=8) for i in range(21)]
    for s in (-1, 1): bx(A, .5, .62, 14, (s * 11.6, y, -.5), ORANGE, e=.12)
for s in (-1, 1): # rails de guidage
    bx(A, .34, 26, .34, (s * 5.9, 1, -6.55), JAUNE, e=.1); [bx(A, .8, .26, .3, (s * 5.9, y, -6.8), ACIERF, e=.08) for y in range(-10, 14, 2)]
def porte(A, x, y, c, cf): # porte palière et son hublot
    bx(A, 3.5, 3.9, .3, (x, y + 1.9, -7.0), NACRE, e=.14); [bx(A, 1.42, 3.3, .24, (x + s * .74, y + 1.7, -6.85), c, e=.1) for s in (-1, 1)]; [b(A, .4, (x + s * .74, y + 2.35, -6.74), VITRE, (1, 1, .2), 18) for s in (-1, 1)]; [tore(A, .42, .07, (x + s * .74, y + 2.35, -6.72), cf, 1, 24, (PI / 2, 0, 0)) for s in (-1, 1)]
    [bx(A, .1, .8, .12, (x + s * .16, y + 1.3, -6.68), cf, e=.04) for s in (-1, 1)]; bx(A, 3.8, .24, .8, (x, y - .05, -6.8), cf, e=.08)
porte(A, 0, 5.3, '#ff7f9e', '#d94a74'); porte(A, 0, -3.9, '#8f7bf0', '#6a53d0'); porte(A, -9, 5.3, '#5fd08a', '#36a866'); porte(A, 9, 5.3, '#ffb84a', '#e08a1c')
for s in (-1, 1): # les paliers des éliminés
    c = ('#5fd08a', '#36a866') if s > 0 else ('#ff9a5a', '#e06a2c'); bx(A, 3.4, .5, 7.2, (s * 10.2, .95, -2.2), '#8f7bf0', e=.16);
    [bx(A, .28, .52, .5, (s * 8.5, .95, -5.5 + i * .5), (JAUNE, NOIR)[i % 2], e=.06) for i in range(14)]; [tb(A, [(s * 11.6, -.9, z), (s * 9.2, .7, z)], .15, ACIERF, 10, 2) for z in (-4.6, .3)]
    bx(A, .3, 3.5, 2.8, (s * 11.75, 2.9, -2.4), NACRE, e=.14); [bx(A, .24, 3.1, 1.2, (s * 11.62, 2.7, -2.4 + t * .63), c[0], e=.1) for t in (-1, 1)]; [bx(A, .12, .7, .1, (s * 11.48, 2.5, -2.4 + t * .15), c[1], e=.04) for t in (-1, 1)]
for x, c, y0, y1 in ((-7.6, '#ff6f9f', -11, 14), (-7.05, '#5fd08a', -11, 4), (7.5, '#5fd08a', -11, 14), (3.4, '#ff6f9f', 5, 14)): # tuyaux
    tb(A, [(x, y0, -6.7), (x, (y0 + y1) / 2, -6.7), (x, y1, -6.7)], .2, c, 14, 14); [tore(A, .22, .09, (x, y, -6.7), NACRE, 1, 18) for y in np.arange(y0 + 1.5, y1, 3.1)]
tb(A, [(-7.05, 4, -6.7), (-6.7, 4.0, -6.3), (-6.4, 3.4, -6.3)], .2, '#5fd08a', 14, 8)
for x, y, c in ((-7.6, 2.2, ROUGE_), (7.5, 2.6, JAUNE)): # vannes
    tore(A, .42, .09, (x, y, -6.2), c, 1, 26, (PI / 2, 0, 0)); [bx(A, .78, .1, .1, (x, y, -6.2), c, (0, 0, a), e=.04) for a in (0, PI / 3, -PI / 3)]; b(A, .15, (x, y, -6.15), NACRE, n=12); tb(A, [(x, y, -6.7), (x, y, -6.2)], .08, ACIERF, 8, 2)
for x, y in ((-3.9, 2.2), (3.9, 2.2), (-3.9, 10.4), (3.9, 10.4), (-3.9, -6.6), (3.9, -6.6)): # lampes grillagées
    lt(A, [(.42, 0), (.42, .12), (.3, .2), (.0005, .2)], ACIERF, (x, y, -7.02), 24, 1, (PI / 2, 0, 0)); A.ball('lumiere', .28, (x, y, -6.7), (1, 1, .9), 18, tint='#ffe07a'); [tore(A, .32, .035, (x, y, -6.68), NOIR, 1, 24, r) for r in ((0, 0, PI / 2), (PI / 2, 0, 0))]
# Tout en bas : ressorts et matelas
bx(A, 23, .6, 14, (0, -11.6, -.5), '#6a53d0', e=.2)
for x in (-6, -2, 2, 6): [tore(A, .8, .16, (x, -11 + i * .34, -1), ('#ff7f9e', NACRE)[i % 2], 1, 26) for i in range(6)]
# Poulies au plafond
for x in (-5.5, 5.5):
    for z in (-3.5, 3.5): tore(A, .55, .2, (x, 13.4, z), ORANGE, 1, 28, (PI / 2, 0, 0)); b(A, .3, (x, 13.4, z), NACRE, n=16)
# ---------- La cabine, pivot au milieu du plancher ----------
A = M['cabine'] = Atelier(1810)
for i in range(8):
    for j in range(5): bx(A, 1.17, .3, 1.13, (-4.2 + i * 1.2, -.15, -2.32 + j * 1.16), ('#fff2dc', '#ff9a86')[(i + j) % 2], e=.06, seg=2)
bx(A, 9.5, .3, 5.7, (0, -.42, 0), ACIERF, e=.1); bx(A, 7.6, .4, 4.2, (0, -.7, 0), '#6a53d0', e=.14)
for s in (-1, 1):
    [bx(A, .52, .44, .36, (-4.94 + i * .52, -.18, s * 3.02), (JAUNE, NOIR)[i % 2], e=.07) for i in range(20)]; [bx(A, .36, .44, .51, (s * 4.96, -.18, -2.55 + i * .51), (JAUNE, NOIR)[i % 2], e=.07) for i in range(11)]
for x in (-5.05, 5.05):
    for z in (-3.12, 3.12): tb(A, [(x, -.4, z), (x, 1.7, z), (x, 3.5, z)], .13, TURQ_, 14, 5); [tore(A, .15, .06, (x, y, z), NACRE, 1, 18) for y in (.35, 1.75, 3.1)]; b(A, .27, (x, 3.6, z), ORANGE, n=18); tore(A, .17, .07, (x, 3.98, z), ACIER, 1, 20, (PI / 2, 0, 0))
for z in (-3.12, 3.12): tb(A, [(-5.05, 3.5, z), (0, 3.62, z), (5.05, 3.5, z)], .1, TURQ_, 12, 14) if z < 0 else None
for x in (-5.05, 5.05): tb(A, [(x, 3.5, -3.12), (x, 3.55, 0), (x, 3.5, 3.12)], .1, TURQ_, 12, 10)
bx(A, 1.9, .86, .2, (0, -.62, 3.12), NOIR, e=.12); bx(A, 1.7, .68, .1, (0, -.62, 3.2), '#5a4f86', e=.1) # plaque de la flèche
# ---------- Barres d'appui, qui se décrochent au début ----------
A = M['barre'] = Atelier(1811); tb(A, [(-4.7, 1.12, 0), (0, 1.16, 0), (4.7, 1.12, 0)], .1, OR_, 14, 16); [(tb(A, [(x, .0, 0), (x, 1.12, 0)], .07, ACIER, 10, 3), b(A, .13, (x, 1.13, 0), ORANGE, n=12)) for x in (-4.7, -1.6, 1.6, 4.7)]
A = M['barret'] = Atelier(1812); tb(A, [(0, 1.12, -2.8), (0, 1.16, 0), (0, 1.12, 2.8)], .1, OR_, 14, 10); [(tb(A, [(0, .0, z), (0, 1.12, z)], .07, ACIER, 10, 3), b(A, .13, (0, 1.13, z), ORANGE, n=12)) for z in (-2.8, 0, 2.8)]
# ---------- La grue : rail au mur, potence qui coulisse, nacelle ----------
A = M['rail'] = Atelier(1820); [bx(A, .62, .46, .5, (-10.85 + i * .62, 10.6, -5.9), (JAUNE, NOIR)[i % 2], e=.08) for i in range(36)]; bx(A, 22.4, .2, .8, (0, 10.95, -5.9), ORANGE, e=.08); [bx(A, .5, .7, 1.1, (x, 10.7, -6.5), ORF_, e=.12) for x in (-9, -4.5, 0, 4.5, 9)]
A = M['potence'] = Atelier(1821); bx(A, 1.5, 1.1, 1.3, (0, 10.6, -5.6), ORANGE, e=.2); [b(A, .24, (s * .5, 10.95, -4.95), JAUNE, (1, 1, .5), 14) for s in (-1, 1)]; [bx(A, .4, .44, .56, (0, 10.6, -4.8 + i * .56), (JAUNE, NOIR)[i % 2], e=.08) for i in range(16)]; b(A, .36, (0, 10.6, 4.1), ROUGE_, n=18); tb(A, [(0, 11.1, -5.4), (0, 11.7, -3.2), (0, 10.85, -.4)], .1, ACIERF, 10, 8)
A = M['nacelle'] = Atelier(1822) # plancher à y = 0
bx(A, 1.1, .5, .8, (0, 3.75, 0), ORANGE, e=.16); [tore(A, .2, .09, (s * .42, 4.05, 0), NOIR, 1, 18, (0, 0, PI / 2)) for s in (-1, 1)]; [tb(A, [(s * .3, 3.6, 0), (s * .95, 3.1, 0), (s * 1.0, 1.0, 0), (s * .95, .1, 0)], .075, ACIER, 10, 8) for s in (-1, 1)]
lt(A, [(.0005, -.22), (.8, -.2), (.98, -.05), (.98, .08), (.0005, .08)], '#5a78e8', n=36); tore(A, .99, .09, (0, .02, 0), JAUNE, 1, 40); tore(A, .98, .07, (0, .62, 0), ROUGE_, 1, 40); [tb(A, [(math.sin(a) * .98, .05, math.cos(a) * .98), (math.sin(a) * .98, .62, math.cos(a) * .98)], .05, NACRE, 8, 2) for a in np.arange(8) / 8 * TAU + .39]
lt(A, [(.16, -.5), (.22, -.42), (.2, -.2), (.0005, -.2)], ACIERF, n=20); b(A, .17, (0, -.5, 0), JAUNE, n=14)
A = M['ciseau'] = Atelier(1823); bx(A, .3, 1.5, .1, (0, .8, 0), '#e8eef8', e=.05); b(A, .16, (0, 1.52, 0), '#e8eef8', (1, 1.6, .35), 12); tb(A, [(0, .1, 0), (0, -.45, 0)], .1, ROUGE_, 12, 3); tore(A, .32, .11, (0, -.78, 0), ROUGE_, 1, 28, (PI / 2, 0, 0)); b(A, .13, (0, .0, .06), JAUNE, n=12)
# ---------- Les poids, posés sur y = 0 ----------
A = M['poids0'] = Atelier(1830); lt(A, [(.0005, 0), (.62, .0), (.78, .12), (.74, .75), (.52, 1.05), (.28, 1.12), (.0005, 1.12)], '#4a4468', n=36, sub=2); tore(A, .26, .1, (0, 1.32, 0), '#6a6490', 1, 26, (PI / 2, 0, 0)); tore(A, .79, .06, (0, .3, 0), JAUNE, 1, 40); bx(A, .74, .42, .12, (0, .64, .68), NACRE, (-.12, 0, 0), e=.08); [b(A, .07, (x, .65, .76), NOIR, (1, 1.6, .5), 10) for x in (-.17, .0, .17)]
A = M['poids1'] = Atelier(1831); bx(A, 1.15, .3, .85, (0, .15, 0), ACIERF, e=.1); bx(A, .6, .42, .5, (0, .46, 0), ACIERF, e=.12); bx(A, 1.35, .42, .74, (.05, .85, 0), '#6f7aa8', e=.12); lt(A, [(.26, 0), (.2, .3), (.07, .62), (.0005, .66)], '#6f7aa8', (-.58, .86, 0), 20, 1, (0, 0, PI / 2)); b(A, .12, (.62, 1.07, .15), NACRE, (1.4, .3, .6), 10)
A = M['poids2'] = Atelier(1832); bx(A, 1.35, 1.3, 1.15, (0, .75, 0), '#36b58a', e=.16); bx(A, 1.12, 1.06, .1, (0, .75, .58), '#5fd9ac', e=.1); tore(A, .24, .06, (.12, .78, .68), JAUNE, 1, 24, (PI / 2, 0, 0)); [bx(A, .46, .07, .07, (.12, .78, .68), JAUNE, (0, 0, a), e=.03) for a in (0, PI / 3, -PI / 3)]; [bx(A, .12, .3, .14, (-.6, y, .58), NACRE, e=.04) for y in (.45, 1.05)]; [bx(A, .28, .14, .28, (x, .07, z), NOIR, e=.05) for x in (-.45, .45) for z in (-.35, .35)]
# ---------- Jauges, flèche, gyrophare, crochet ----------
A = M['cadran'] = Atelier(1840); lt(A, [(.0005, -.12), (1.5, -.12), (1.62, 0), (1.5, .12), (1.36, .1), (.0005, .1)], NOIR, n=52, r=(PI / 2, 0, 0)); lt(A, [(.0005, .12), (1.32, .12), (.0005, .13)], NACRE, n=48, r=(PI / 2, 0, 0))
for i in range(17): # vert au milieu, rouge aux bords
    a = (i - 8) / 8 * 1.75; k = abs(i - 8) / 8; c = '#3fcf6a' if k < .3 else '#ffce3a' if k < .55 else '#ff8a2c' if k < .78 else '#f0304a'; bx(A, .2, .36, .1, (math.sin(a) * 1.05, math.cos(a) * 1.05, .15), c, (0, 0, -a), e=.04)
bx(A, .5, .3, .3, (0, -1.7, -.05), ORANGE, e=.08)
A = M['aiguille'] = Atelier(1841); tb(A, [(0, -.28, 0), (0, .5, 0), (0, 1.12, 0)], [.1, .08, .02], ROUGE_, 12, 5); b(A, .2, (0, 0, .02), ORANGE, (1, 1, .7), 16)
A = M['fleche'] = Atelier(1842); bx(A, .75, .2, .12, (-.2, 0, 0), '#ffffff', e=.05); [bx(A, .52, .2, .12, (.27, t * .13, 0), '#ffffff', (0, 0, -t * .75), e=.05) for t in (-1, 1)]
A = M['girobase'] = Atelier(1843); lt(A, [(.0005, 0), (.42, 0), (.42, .14), (.34, .2), (.0005, .2)], NOIR, n=26)
A = M['girodome'] = Atelier(1844); lt(A, [(.32, .18), (.33, .42), (.24, .62), (.0005, .7)], '#ffffff', n=26, sub=2)
A = M['cible'] = Atelier(1845); tore(A, 1, .08, (0, 0, 0), '#ffffff', .5, 44); [bx(A, .5, .05, .16, (math.sin(a) * .72, 0, math.cos(a) * .72), '#ffffff', (0, a + PI / 2, 0), e=.02) for a in np.arange(4) / 4 * TAU]
A = M['crochet'] = Atelier(1846); tb(A, [(0, 2.6, 0), (0, 1.1, 0)], .1, OR_, 12, 3); b(A, .34, (0, 1.05, 0), OR_, n=20); tb(A, [(0, .9, 0), (.05, .55, 0), (.5, .2, 0), (.42, -.45, 0), (-.1, -.62, 0), (-.5, -.3, 0), (-.52, .02, 0)], [.16, .18, .2, .22, .21, .17, .06], OR_, 16, 7); tore(A, .3, .06, (0, 1.28, 0), NACRE, 1, 24)

ESSAI = 'essai' in sys.argv; MAT = materials(); objs = []; Sc = cycles(48); N = 16 if ESSAI else 96
for i, (n, A) in enumerate(M.items()):
    for o in A.build(n, MAT): o.location = (i * 320, 0, 0); objs.append(o); o.visible_shadow = not o.name.endswith('lumiere')
for m in MAT.values(): n = m.node_tree.nodes['Principled BSDF'].inputs['Normal']; [m.node_tree.links.remove(l) for l in list(n.links)]
log('sommets', sum(len(o.data.vertices) for o in objs), {o.name: len(o.data.vertices) for o in objs if len(o.data.vertices) > 7000})
W = bpy.data.worlds.new('ciel'); Sc.world = W; W.use_nodes = True; bg = W.node_tree.nodes['Background']; bg.inputs[1].default_value = 1.1
nt = W.node_tree; tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange'); cr = nt.nodes.new('ShaderNodeValToRGB'); mr.inputs['From Min'].default_value = -1; e = cr.color_ramp.elements
e[0].position = .3; e[0].color = (*lin('#ffd9c0'), 1); e[1].position = .75; e[1].color = (*lin('#dfe6ff'), 1); nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], mr.inputs['Value']); nt.links.new(mr.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0])
so = sun((-9, 20, 24), '#fff0d2', 2.6); so.hide_render = True; cuire(objs, 'jourA', ('DIRECT', 'INDIRECT'), N); log('cuisson 1'); so.hide_render = False; bg.inputs[1].default_value = 0; cuire(objs, 'jourB', ('INDIRECT',), N); log('cuisson 2')
for o in objs:
    if 'lumiere' in o.name: continue
    me = o.data; me.color_attributes.new('jour', 'FLOAT_COLOR', 'POINT'); c = combler(me, lire(me, 'jourA') + lire(me, 'jourB'))
    if o.name.split('_')[0] not in ('cage', 'rail'): m = c.mean(0); c = (c * .45 + m * .55).astype(np.float32)  # tout ce qui bouge : lumière presque égale partout
    me.color_attributes['jour'].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
exporter(objs, os.path.join(HERE, '..', 'public', 'brume3d', 'panne'), ('jour',), nom=lambda o: o.name.rsplit('_', 1)[0]); log('exporté')
