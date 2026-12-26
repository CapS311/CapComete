# Arène du mini-jeu Livraison Express : une usine de colis vue comme une maquette, ses machines, les colis et les robots. Style pâte à modeler.
# blender -b --factory-startup --python livraison.py -- cuire   (ajouter « essai » pour une cuisson rapide)
# Mesures : shared/livraison.js. x vers le camion, z vers la caméra ; équipe orange devant (z > 0), bleue derrière. Les tapis roulants et les panneaux sont dessinés en code (public/js/arenes/livraison/decor.js).
import os
SLIP = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'slip.py'), encoding='utf8').read()
exec(SLIP.split('\nM = {}\n')[0]); M = {} # raccourcis : b, bx, tb, lt, tore, gonfle, plat
NACRE = '#fff6e6'; JAUNE = '#ffce3a'; ENCRE = '#4a4668'; KRAFT = '#e0aa6c'; KRAFTF = '#c98f55'; BETON = '#dfe3ee'; BETONF = '#cbd1e0'; ACIER = '#aeb8cf'; BOISJ = '#e2ad72'; VITRE = '#a8e4f8'; VERT_ = '#5fd06a'; ORANGE = '#ff7a3d'; BLEU_ = '#2fb8d8'; EQ = ((1, ORANGE, '#ffb489', '#ffe0cc'), (-1, BLEU_, '#8edcee', '#cdf1fa'))
A = M['bulle'] = Atelier(800); b(A, .5, (0, 0, 0), '#ffffff', n=12)
# ---------- Le sol de l'usine ----------
A = M['sol'] = Atelier(801)
A.grid('uni', lambda u, v: (-30 + 60 * u, -.32, -20 + 34 * v), 90, 50, col=lambda u, v: lin('#c3cade'), flip=False, jit=0) # le grand sol
for s, c, cl, cp in EQ:
    def dalle(x0, x1, z0, z1, t, y=0, e=.05): bx(A, x1 - x0, .3, z1 - z0, ((x0 + x1) / 2, y - .15, s * (z0 + z1) / 2), t, e=e, seg=2)
    k = 0
    for x0, x1 in ((-12.6, -10.9), (-10.9, -9.05), (-3.65, -1.7), (-1.7, .3), (.3, 2.3), (2.3, 3.95)): dalle(x0 + .02, x1 - .02, .42, 3.62, (BETON, BETONF)[k % 2]); k += 1
    dalle(-9.05, -3.65, .42, .56, ACIER); dalle(-9.05, -3.65, 3.48, 3.62, ACIER); bx(A, 5.4, .3, .12, (-6.35, -.13, s * 2.1), JAUNE, e=.04, seg=2); dalle(-9.05, -3.65, .5, 3.5, '#5c6078', -.05)
    for i in range(5): x0 = -12.6 + i * 4.86; dalle(x0 + .02, x0 + 4.84, 3.66, 6.05, (cl, cp)[i % 2], .12, .08) # la passerelle, à la couleur de l'équipe
    bx(A, 24.4, .1, .12, (-.45, .13, s * 3.76), c, e=.04, seg=2)
    [tb(A, [(x, .1, s * 6.0), (x, .62, s * 6.0)], .07, JAUNE, 10, 2) for x in np.linspace(-12.3, 11.4, 11)]; tb(A, [(-12.3, .62, s * 6.0), (11.4, .62, s * 6.0)], .075, JAUNE, 10, 12)
    # Le pont : planches de bois au-dessus du bac à mousse
    for i in range(9): bx(A, .37, .2, 2.16 + .06 * (i % 2), (4.15 + i * .41, -.09, s * 1.5), (BOISJ, '#d59c60', '#edbd86')[i % 3], e=.06, seg=2)
    bx(A, 3.7, .2, .16, (5.8, .0, s * 2.62), KRAFTF, e=.06, seg=2); dalle(3.95, 7.65, 2.7, 3.62, '#7b86a8', -.22)
    for i in range(26): b(A, .2 + .1 * A.r.random(), (4.15 + A.r.random() * 3.3, -.16, s * (2.95 + A.r.random() * .5)), ('#ffd9ec', '#ffffff', '#e2d5ff')[i % 3], n=10) # billes de calage
    # La zone de livraison
    dalle(7.68, 9.2, .42, 3.62, BETONF); dalle(9.24, 12.2, .42, 3.62, '#4fcf7a'); bx(A, 2.6, .05, 2.8, (10.72, .02, s * 2.02), '#7be898', e=.02, seg=1)
    for q in (.62, 3.42): [bx(A, .34, .07, .15, (9.45 + i * .4, .03, s * q), (JAUNE, ENCRE)[i % 2], e=.02, seg=1) for i in range(7)]
    # Bandes de sécurité autour des portes, marquages blancs
    for x in (-2.5, 1.7): [bx(A, .16, .05, .3, (x + t * .55, .015, s * (.62 + i * .32)), (JAUNE, ENCRE)[i % 2], e=.015, seg=1) for i in range(9) for t in (-1, 1)]
    for i in range(3): [bx(A, .5, .04, .13, (-10.3 + i * .42 - .14, .012, s * 2.02 + t * .15), '#ffffff', (0, -t * .75, 0), e=.012, seg=1) for t in (-1, 1)]
    [bx(A, .1, .04, .34, (-.4, .012, s * (1.0 + i * .5)), '#ffffff', e=.012, seg=1) for i in range(5)]
    tore(A, .95, .09, (-10.9, .0, s * 2.02), c, .5, 40)
# Le muret central, rayé, avec des plots
[bx(A, .62, .42, .66, (-12.2 + i * .625, .06, 0), (JAUNE, ENCRE)[i % 2], e=.09, seg=2) for i in range(39)]
A = M['sable'] = Atelier(802); tore(A, .66, .1, (0, .3, 0), JAUNE, .8, 30); b(A, .5, (0, .28, 0), '#fff0b0', (1, .25, 1), 18) # socle du colis doré
# ---------- Machines ----------
A = M['porte'] = Atelier(810); [bx(A, .34, 1.02, .5, (0, .51, -1.25 + i * .5), (JAUNE, ENCRE)[i % 2], e=.09, seg=3) for i in range(6)]; bx(A, .46, .2, 3.08, (0, 1.08, 0), '#ffffff', e=.09)
A = M['poteau'] = Atelier(811); bx(A, .6, .3, .34, (0, .13, 0), ACIER, e=.09); bx(A, .42, 1.3, .26, (0, .65, 0), ACIER, e=.1); b(A, .2, (0, 1.4, 0), '#ffffff', n=16)
A = M['socle'] = Atelier(812); lt(A, [(.0005, 0), (.74, 0), (.78, .1), (.66, .2), (.0005, .2)], ENCRE, n=34); tore(A, .62, .07, (0, .2, 0), NACRE, .8, 34)
A = M['bouton'] = Atelier(813); lt(A, [(.0005, 0), (.5, 0), (.52, .12), (.44, .26), (.0005, .32)], '#ffffff', n=34)
A = M['rouleau'] = Atelier(814); lt(A, [(.0005, -.62), (.3, -.62), (.42, -.52), (.42, -.24), (.36, -.2)], '#ff5f6e', n=30, r=(0, 0, PI / 2)); lt(A, [(.36, -.22), (.42, -.18), (.42, .18), (.36, .22)], NACRE, n=30, r=(0, 0, PI / 2)); lt(A, [(.36, .2), (.42, .24), (.42, .52), (.3, .62), (.0005, .62)], '#ff5f6e', n=30, r=(0, 0, PI / 2)); [b(A, .1, (t * .22, math.cos(a) * .4, math.sin(a) * .4), JAUNE, n=10) for a in np.arange(6) / 6 * TAU for t in (-1.7, 1.7)]
A = M['tete'] = Atelier(815); bx(A, 1.15, .82, .42, (0, .45, .18), '#ff5f6e', e=.16); bx(A, .8, .5, .12, (0, .45, -.04), NACRE, e=.05); [bx(A, .16, .4, .1, (x, .45, -.09), ENCRE, (0, 0, .5), e=.03, seg=1) for x in (-.24, 0, .24)]
A = M['tige'] = Atelier(816); tb(A, [(0, .45, 0), (0, .45, 1)], .15, ACIER, 14, 2)
A = M['bati'] = Atelier(817); bx(A, 1.3, 1.0, .62, (0, .5, 0), ENCRE, e=.16); bx(A, 1.05, .2, .5, (0, 1.05, 0), JAUNE, e=.08)
A = M['ventilo'] = Atelier(818); lt(A, [(.0005, 0), (.42, 0), (.42, .1), (.16, .24), (.13, .5)], ENCRE, n=26); tore(A, .62, .085, (0, 1.1, 0), JAUNE, 1, 40, (PI / 2, 0, 0)); [tb(A, [(math.cos(a) * .6, 1.1 + math.sin(a) * .6, z), (0, 1.1, z * 1.5)], .025, NACRE, 6, 2) for a in np.arange(8) / 8 * TAU for z in (-.13, .13)]
A = M['pale'] = Atelier(819); b(A, .13, (0, 0, 0), JAUNE, n=14); [b(A, .25, (math.cos(a) * .29, math.sin(a) * .29, 0), '#ffffff', (1, .62, .22), 14, (0, 0, a)) for a in np.arange(4) / 4 * TAU]
A = M['gyro'] = Atelier(820); lt(A, [(.0005, 0), (1.05, 0), (1.05, .25), (.8, .42), (.0005, .42)], ENCRE, n=40); tore(A, .84, .1, (0, .42, 0), JAUNE, 1, 40)
A = M['dome'] = Atelier(821); lt(A, [(.76, 0), (.76, .55), (.6, .95), (.3, 1.14), (.0005, 1.18)], '#ffffff', n=36)
# ---------- Colis : un volume de 0,62 posé sur y = 0 ----------
A = M['colis'] = Atelier(830); bx(A, .74, .52, .74, (0, .26, 0), KRAFT, e=.075, seg=3); bx(A, .3, .012, .2, (.17, .522, .2), NACRE, e=.004, seg=1)
A = M['ruban'] = Atelier(831); bx(A, .765, .535, .19, (0, .265, 0), '#ffffff', e=.075, seg=3); bx(A, .19, .53, .762, (0, .262, 0), '#ffffff', e=.075, seg=3)
A = M['etoile'] = Atelier(832); [b(A, .1, (math.sin(a) * .16, .54, math.cos(a) * .16), '#fff3a0', (.7, .45, 1.5), 10, (0, a, 0)) for a in np.arange(5) / 5 * TAU]; b(A, .13, (0, .55, 0), '#fff3a0', (1, .5, 1), 12)
A = M['meche'] = Atelier(833); tb(A, [(0, .5, 0), (.04, .68, 0), (.16, .76, .02)], .035, NACRE, 8, 6); b(A, .08, (.17, .77, .02), '#ffb31f', n=10)
A = M['goutte'] = Atelier(834); lt(A, [(.0005, -.2), (.13, -.13), (.15, 0), (.08, .16), (.0005, .32)], '#5cc8ff', n=18)
A = M['caissef'] = Atelier(835); bx(A, 1.0, .72, .9, (0, .36, 0), BOISJ, e=.09); [bx(A, 1.07, .14, .97, (0, y, 0), KRAFTF, e=.05, seg=2) for y in (.12, .6)]
A = M['anneau'] = Atelier(836); tore(A, 1, .09, (0, 0, 0), '#ffffff', .6, 48)
# ---------- Le robot intérimaire : corps, tête, roue, bras (l'épaule à l'origine) ; l'avant vers +z ----------
A = M['robot'] = Atelier(840); lt(A, [(.0005, .4), (.2, .42), (.34, .6), (.36, .95), (.26, 1.16), (.0005, 1.18)], '#ffffff', n=30); bx(A, .36, .3, .1, (0, .86, .31), ENCRE, e=.045); [b(A, .045, (-.09 + i * .09, .86, .37), (VERT_, JAUNE, '#ff5f6e')[i], n=8) for i in range(3)]; bx(A, .34, .22, .34, (0, .4, 0), ENCRE, e=.08)
A = M['robote'] = Atelier(841); bx(A, .82, .56, .6, (0, .3, 0), NACRE, e=.18, seg=3); bx(A, .64, .36, .1, (0, .3, .28), ENCRE, e=.05); [b(A, .095, (s * .16, .33, .33), '#8ff5ff', (1, 1.25, .5), 14) for s in (-1, 1)]; tb(A, [(-.13, .2, .345), (0, .165, .35), (.13, .2, .345)], .022, '#8ff5ff', 8, 5); [b(A, .11, (s * .43, .3, 0), JAUNE, (.6, 1, 1), 12) for s in (-1, 1)]
tb(A, [(0, .56, 0), (0, .8, 0)], .03, ENCRE, 8, 2); b(A, .08, (0, .84, 0), '#ff5f6e', n=12)
A = M['roue'] = Atelier(842); tore(A, .19, .1, (0, 0, 0), ENCRE, 1.5, 28, (0, 0, PI / 2)); b(A, .13, (0, 0, 0), JAUNE, (1.3, 1, 1), 14)
A = M['brasr'] = Atelier(843); tb(A, [(0, 0, 0), (0, -.24, .02), (0, -.46, 0)], .065, ACIER, 10, 4); b(A, .1, (0, 0, 0), JAUNE, n=12); b(A, .12, (0, -.5, 0), ENCRE, n=12)
A = M['casquette'] = Atelier(844); lt(A, [(.36, 0), (.36, .1), (.28, .24), (.12, .3), (.0005, .31)], '#ffffff', n=30, s=(1, 1, 1)); b(A, .3, (0, .03, .3), '#ffffff', (1, .16, .8), 18)
# ---------- Le camion : l'arrière ouvert vers -x, un par équipe ----------
A = M['camion'] = Atelier(850)
bx(A, 3.5, .24, 2.7, (1.75, .5, 0), ENCRE, e=.08); bx(A, 3.4, 2.0, .16, (1.75, 1.6, -1.3), '#ffffff', e=.07); bx(A, 3.4, 2.0, .16, (1.75, 1.6, 1.3), '#ffffff', e=.07); bx(A, .16, 2.0, 2.6, (3.4, 1.6, 0), '#ffffff', e=.07)
[bx(A, 3.5, .18, .24, (1.75, y, z), NACRE, e=.07) for y in (.66, 2.6) for z in (-1.32, 1.32)]; [bx(A, .2, 2.1, .24, (.05, 1.62, z), NACRE, e=.07) for z in (-1.32, 1.32)]; bx(A, 1.0, .1, 2.2, (-.42, .24, 0), ACIER, (0, 0, .42), e=.04)
[(tore(A, .3, .16, (x, .3, z), ENCRE, 1, 24, (PI / 2, 0, 0)), b(A, .2, (x, .3, z), JAUNE, (1, 1, .6), 12)) for x in (.8, 2.6) for z in (-1.15, 1.15)]
for i, (x, z, y, a) in enumerate(((2.8, -.75, .62, .1), (2.8, .1, .62, -.1), (2.75, .85, .62, .2), (2.8, -.4, 1.2, 0), (2.8, .5, 1.2, .3), (2.0, -.8, .62, .2), (2.0, .8, .62, -.2))): bx(A, .74, .56, .74, (x, y + .28, z), (KRAFT, '#edbd86')[i % 2], (0, a, 0), e=.07); bx(A, .76, .57, .16, (x, y + .28, z), (VERT_, JAUNE)[i % 3 == 0], (0, a, 0), e=.07)
A = M['panier'] = Atelier(851); lt(A, [(.0005, .06), (.42, .08), (.5, .5), (.58, .55), (.6, .47), (.52, .02), (.0005, 0)], '#ffd23f', n=34); [tore(A, .47 + i * .035, .035, (0, .16 + i * .13, 0), '#ffb31f', 1, 34) for i in range(3)]; tb(A, [(-.55, .5, 0), (-.45, 1.0, 0), (0, 1.2, 0), (.45, 1.0, 0), (.55, .5, 0)], .055, '#ffb31f', 10, 8); [b(A, .16, p, '#fff3a0', n=10) for p in ((0, .42, 0), (.2, .4, .15), (-.2, .4, .1), (.05, .42, -.22))]
# ---------- Autour : mur du fond, étagères, bureau, chariot élévateur, palettes ----------
A = M['mur'] = Atelier(860); bx(A, 40, 7, .4, (0, 3.1, 0), '#a9c4ea', e=.1); bx(A, 40, .9, .5, (0, .1, .05), '#7f9fd2', e=.1); [bx(A, .5, 7, .6, (x, 3.1, .1), '#c4d8f4', e=.12) for x in np.arange(-18, 19, 4.5)]
for x in np.arange(-15.75, 16, 4.5): bx(A, 2.9, 2.0, .2, (x, 3.7, .2), NACRE, e=.1); bx(A, 2.6, 1.7, .14, (x, 3.7, .28), VITRE, e=.06); [bx(A, .1, 1.7, .12, (x + t, 3.7, .32), NACRE, e=.04, seg=1) for t in (-.45, .45)]
A = M['etagere'] = Atelier(861); [bx(A, .2, 3.3, .2, (x, 1.65, z), '#5b7fd6', e=.07) for x in (-1.9, 1.9) for z in (-.45, .45)]; [bx(A, 4.0, .14, 1.15, (0, y, 0), '#ff9a4a', e=.05) for y in (.35, 1.5, 2.65)]
for j, y in enumerate((.42, 1.57, 2.72)):
    x = -1.6
    while x < 1.55: w = A.r.uniform(.45, .8); h = A.r.uniform(.42, .82); bx(A, w, h, .8, (x + w / 2 - .1, y + h / 2, 0), (KRAFT, '#edbd86', '#d39a5e')[int(A.r.integers(3))], e=.06, seg=2); bx(A, .13, h + .012, .812, (x + w / 2 - .1, y + h / 2, 0), (VERT_, '#ff6f8a', JAUNE, '#8f6df0', BLEU_)[int(A.r.integers(5))], e=.06, seg=2); x += w + .06
A = M['palette'] = Atelier(862); [bx(A, 1.7, .1, .3, (0, .2, z), BOISJ, e=.04, seg=2) for z in (-.62, 0, .62)]; [bx(A, .2, .16, 1.55, (x, .08, 0), KRAFTF, e=.04, seg=2) for x in (-.7, 0, .7)]
for i, (x, z, y, s, a) in enumerate(((-.42, -.32, .25, .76, .05), (.44, -.3, .25, .72, -.08), (-.4, .42, .25, .7, .1), (.42, .42, .25, .74, 0), (.02, .05, 1.0, .78, .4))): bx(A, s, s, s, (x, y + s / 2, z), (KRAFT, '#edbd86', '#d39a5e')[i % 3], (0, a, 0), e=.07); bx(A, .16, s + .014, s + .014, (x, y + s / 2, z), (VERT_, JAUNE, '#ff6f8a', '#8f6df0', BLEU_)[i], (0, a, 0), e=.07)
A = M['chariot'] = Atelier(863); bx(A, 1.7, .7, 1.1, (0, .62, 0), JAUNE, e=.2); bx(A, .6, .5, 1.0, (-.65, 1.05, 0), '#ffb31f', e=.16); bx(A, .5, .14, .7, (0, 1.05, 0), ENCRE, e=.06); bx(A, .14, .6, .7, (-.3, 1.35, 0), ENCRE, e=.06); [tb(A, [(x, .9, z), (x * .8, 2.15, z)], .05, ENCRE, 8, 2) for x in (-.6, .6) for z in (-.45, .45)]; bx(A, 1.3, .12, 1.15, (0, 2.18, 0), ENCRE, e=.05)
[(tore(A, .2, .13, (x, .28, z), ENCRE, 1, 22, (PI / 2, 0, 0)), b(A, .15, (x, .28, z), NACRE, (1, 1, .8), 10)) for x in (-.6, .55) for z in (-.5, .5)]; [bx(A, .12, 2.3, .14, (.98, 1.2, z), ACIER, e=.04) for z in (-.35, .35)]; [bx(A, 1.1, .08, .16, (1.55, .28, z), ACIER, e=.03, seg=2) for z in (-.3, .3)]
A = M['cone'] = Atelier(864); bx(A, .62, .1, .62, (0, .05, 0), '#ff8a2c', e=.04); lt(A, [(.24, .1), (.18, .32)], '#ff8a2c', n=22); lt(A, [(.185, .3), (.13, .5)], NACRE, n=22); lt(A, [(.135, .49), (.07, .74), (.0005, .77)], '#ff8a2c', n=22)

ESSAI = 'essai' in sys.argv; MAT = materials(); objs = []; Sc = cycles(48); N = 12 if ESSAI else 96
for i, (n, A) in enumerate(M.items()):
    for o in A.build(n, MAT): o.location = (i * 320, 0, 0); objs.append(o)
for m in MAT.values(): n = m.node_tree.nodes['Principled BSDF'].inputs['Normal']; [m.node_tree.links.remove(l) for l in list(n.links)]
log('sommets', sum(len(o.data.vertices) for o in objs), {o.name: len(o.data.vertices) for o in objs if len(o.data.vertices) > 7000})
W = bpy.data.worlds.new('ciel'); Sc.world = W; W.use_nodes = True; bg = W.node_tree.nodes['Background']; bg.inputs[1].default_value = 1.05
nt = W.node_tree; tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange'); cr = nt.nodes.new('ShaderNodeValToRGB'); mr.inputs['From Min'].default_value = -1; e = cr.color_ramp.elements
e[0].position = .3; e[0].color = (*lin('#ffe6c8'), 1); e[1].position = .75; e[1].color = (*lin('#d6e6ff'), 1); nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], mr.inputs['Value']); nt.links.new(mr.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0])
so = sun((-14, 28, 16), '#fff0d2', 2.8); so.hide_render = True; cuire(objs, 'jourA', ('DIRECT', 'INDIRECT'), N); log('cuisson 1'); so.hide_render = False; bg.inputs[1].default_value = 0; cuire(objs, 'jourB', ('INDIRECT',), N); log('cuisson 2')
MOBILES = ('bulle', 'anneau', 'rouleau', 'pale', 'goutte', 'colis', 'ruban', 'etoile', 'meche', 'robot', 'robote', 'roue', 'brasr', 'casquette', 'tete', 'tige', 'bouton', 'dome', 'caissef') # ils bougent : lumière presque égale partout
for o in objs:
    me = o.data; me.color_attributes.new('jour', 'FLOAT_COLOR', 'POINT'); c = combler(me, lire(me, 'jourA') + lire(me, 'jourB'))
    if o.name.split('_')[0] in MOBILES: m = c.mean(0); c = (c * .4 + m * .6).astype(np.float32)
    me.color_attributes['jour'].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
exporter(objs, os.path.join(HERE, '..', 'public', 'brume3d', 'livraison'), ('jour',), nom=lambda o: o.name.rsplit('_', 1)[0]); log('exporté')
