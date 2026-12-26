# Arène du mini-jeu File-moi le fromage : un chalet sous la neige, une raclette géante qui fond et sa marmotte cuisinière. Style pâte à modeler.
# blender -b --factory-startup --python fromage.py -- cuire   (ajouter « essai » pour une cuisson rapide)
# Repère : le sol est à y = 0, la caméra est du côté +z. La salle va de x = -9.6 à 9.6 et de z = -6 à 6, la raclette a un rayon de 1.9 : mêmes valeurs que shared/fromage.js.
import os
SLIP = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'slip.py'), encoding='utf8').read()
exec(SLIP.split('\nM = {}\n')[0]); M = {} # raccourcis : b, bx, tb, lt, tore, gonfle, plat
A = M['bulle'] = Atelier(764); b(A, .5, (0, 0, 0), '#ffffff', n=12)
X, Z = 9.6, 6.0; NACRE = '#fffaf2'; ORV = '#ffc93f'; ROUGE_ = '#f0405a'; BORD = '#c22a4c'; TURQ_ = '#2cc3c9'; FROM = '#ffd23a'; FROMC = '#ffe682'; CROUTE = '#f0953a'; RONDIN = ('#d98f55', '#e29c62', '#cf844b'); NEIGE = '#f6fbff'; VIFS = ('#ff5f9e', '#ffd23f', TURQ_, '#ff8a3d', '#8f5fe0', '#5fd06a')
# ---------- Le chalet ----------
A = M['chalet'] = Atelier(1301); LP = .92
def solc(u, v): # parquet clair
    x, z = (2 * u - 1) * (X + .5), Z + .5 - (2 * Z + 1) * v; i = math.floor((Z + .5 - z) / LP); d = ((Z + .5 - z) / LP) % 1; j = math.floor((x + (i * 1.73) % 4) / 3.4); f = ((x + (i * 1.73) % 4) / 3.4) % 1; c = lin(('#f2c48a', '#ecb878', '#f7d09a')[(i * 2 + j) % 3]); return c * (.72 if d < .05 or f < .014 else 1) * (1 + .03 * bruit(x, z))
A.grid('uni', lambda u, v: ((2 * u - 1) * (X + .5), .02, Z + .5 - (2 * Z + 1) * v), 230, 160, col=solc, flip=False, jit=0)
bx(A, 2 * X + 1.4, .6, 2 * Z + 1.4, (0, -.32, 0), '#b8703c', e=.16)
lt(A, [(4.1, .02), (4.08, .06), (.0005, .065)], ROUGE_, n=80); lt(A, [(3.8, .05), (3.78, .075), (.0005, .08)], NACRE, n=80); lt(A, [(3.45, .06), (3.43, .09), (.0005, .095)], ROUGE_, n=80) # tapis rond
for i in range(10): # des coeurs brodés
    a = i / 10 * TAU; C, S = math.cos(a), math.sin(a); [b(A, .2, (S * 2.85 + C * s * .13, .1, C * 2.85 - S * s * .13), NACRE, (.85, .16, 1.35), 12, (0, a + s * .62, 0)) for s in (-1, 1)]
[b(A, .1, (math.sin(a) * 4.16, .06, math.cos(a) * 4.16), NACRE, (.8, .5, 1.5), 8, (0, a, 0)) for a in np.arange(40) / 40 * TAU]
zf = -Z - .75
for i in range(8): # mur de rondins, avec une grande baie sur la montagne
    y = .28 + i * .54
    for x0, x1 in (((-X - .9, -3.2), (3.2, X + .9)) if 1 <= i <= 6 else ((-X - .9, X + .9),)): tb(A, [(x0 + (x1 - x0) * k, y, zf) for k in np.linspace(0, 1, 6)], .3, RONDIN[(i * 2 + (x0 > 0)) % 3], 16, 2); [b(A, .3, (x, y, zf), '#ffe0a8', (.3, 1, 1), 16) for x in (x0, x1)]
bx(A, 6.9, .3, .8, (0, .72, zf + .05), NACRE, e=.12); bx(A, 6.9, .3, .8, (0, 4.0, zf + .05), NACRE, e=.12); [bx(A, .3, 3.5, .8, (s * 3.3, 2.35, zf + .05), NACRE, e=.12) for s in (-1, 1)]
[tb(A, [(s * 3.5, 4.0, zf + .55), (s * 3.45, 2.8, zf + .6), (s * (3.95 - .22 * k), 1.0, zf + .55)], .2, (ROUGE_, '#ff6a80')[k % 2], 10, 4) for s in (-1, 1) for k in range(4)]; tb(A, [(-4.5, 4.15, zf + .55), (4.5, 4.15, zf + .55)], .09, ORV, 9, 2)
for i in range(9): x = -2.8 + i * .7; b(A, .24, (x, .98, zf + .3), ('#5cc04f', '#7fd65a')[i % 2], (1, .7, .8), 12); b(A, .15, (x, 1.14, zf + .42), VIFS[i % 6], n=10) # jardinière
for s in (-1, 1): # côtés : bancs et coussins, bas pour ne rien cacher
    for i in range(2): tb(A, [(s * (X + .5), .3 + i * .5, z) for z in np.linspace(-Z - .6, Z + .3, 5)], .28, RONDIN[i], 14, 2); b(A, .28, (s * (X + .5), .3 + i * .5, Z + .3), '#ffe0a8', (1, 1, .3), 14)
    [b(A, .42, (s * (X + .48), 1.18, -4.3 + i * 2.1), VIFS[(i * 2 + (s > 0)) % 6], (.65, .8, 1.1), 16) for i in range(5)]
    lt(A, [(.34, 0), (.38, .12), (.3, .24), (.3, 1.4), (.4, 1.55), (.3, 1.75), (.0005, 1.95)], ORV, (s * (X + .5), 0, Z + .5), 24)
tb(A, [(-X - .4, .16, Z + .5), (X + .4, .16, Z + .5)], .22, RONDIN[0], 14, 6)
# La cheminée, à gauche
x = -6.7; bx(A, 3.0, 2.4, .9, (x, 1.2, zf + .55), '#e8dcd2', e=.2); [b(A, .3, (x + q * .62, .3 + j * .56, zf + 1.0), ('#cfc0d8', '#f4e8da', '#d8cbb8')[(q + 2 + j) % 3], (1.05, .85, .35), 12) for q in (-2, 2) for j in range(4)]; [b(A, .3, (x + q * .62, 2.0, zf + 1.0), ('#cfc0d8', '#f4e8da', '#d8cbb8')[(q + 2) % 3], (1.05, .8, .35), 12) for q in (-1, 0, 1)]
bx(A, 1.9, 1.5, .3, (x, .78, zf + .93), '#5a2a3a', e=.2); bx(A, 3.5, .26, 1.3, (x, 2.5, zf + .65), '#b8703c', e=.1); bx(A, 2.2, 2.4, .7, (x, 3.6, zf + .4), '#f4e8da', e=.25); [tb(A, [(x - .6, .22, zf + 1.1 + .12 * k), (x + .6, .26 + .1 * k, zf + 1.05)], .12, '#a8603a', 9, 2) for k in (0, 1)]
for q, h, c in ((-.42, .75, '#ff7a2c'), (.02, 1.15, '#ff9f2c'), (.42, .7, '#ff7a2c'), (-.15, .7, '#ffe14a'), (.2, .6, '#ffe14a')): lt(A, [(.0005, 0), (.24, .14), (.2, .4 * h), (.07, .8 * h), (.0005, h)], c, (x + q, .3, zf + 1.12 + (.1 if c == '#ffe14a' else 0)), 14)
for i, c in enumerate((ROUGE_, TURQ_, '#ffd23f')): tb(A, [(x - 1 + i, 2.35, zf + 1.35), (x - 1 + i, 1.95, zf + 1.38), (x - .82 + i, 1.8, zf + 1.42)], [.15, .15, .16], c, 12, 4); lt(A, [(.17, 0), (.2, .06), (.17, .14)], NACRE, (x - 1 + i, 2.3, zf + 1.35), 14)
# À droite : horloge à coucou, skis, étagère à fromages
x = 5.0; bx(A, 1.15, 1.25, .5, (x, 2.75, zf + .45), '#c9743c', e=.12); [tb(A, [(x, 3.95, zf + z), (x + s * .85, 3.25, zf + z)], .13, '#7a4a2c', 10, 2) for s in (-1, 1) for z in (.25, .45, .65, .85)]; lt(A, [(.4, 0), (.38, .1), (.0005, .12)], NACRE, (x, 2.55, zf + .68), 26, 2, (PI / 2, 0, 0)); [b(A, .035, (x + math.sin(a) * .31, 2.55 + math.cos(a) * .31, zf + .82), BORD, n=6) for a in np.arange(12) / 12 * TAU]; tb(A, [(x, 2.55, zf + .84), (x, 2.78, zf + .84)], .03, ENCRE, 6, 1); tb(A, [(x, 2.55, zf + .84), (x - .15, 2.62, zf + .84)], .03, ENCRE, 6, 1); [tb(A, [(x + s * .25, 2.1, zf + .55), (x + s * .25, 1.4 + s * .12, zf + .55)], .025, ORV, 6, 1) or lt(A, [(.0005, 0), (.12, .1), (.1, .34), (.0005, .42)], '#8a5a3c', (x + s * .25, 1.05 + s * .12, zf + .55), 12) for s in (-1, 1)]
for s in (-1, 1): tb(A, [(8.2 - s * .55, .3, zf + .5), (8.2 + s * .3, 2.6, zf + .5), (8.2 + s * .58, 3.4, zf + .55), (8.2 + s * .66, 3.65, zf + .8)], [.13, .13, .12, .06], (TURQ_, '#ff5f9e')[s > 0], 10, 5)
bx(A, 1.6, .7, .8, (6.8, .35, zf + .8), '#c98a55', e=.1); lt(A, [(.5, .7), (.52, .8), (.5, 1.1), (.0005, 1.12)], CROUTE, (6.8, 0, zf + .8), 28); lt(A, [(.36, 1.1), (.38, 1.2), (.36, 1.42), (.0005, 1.44)], FROM, (6.75, 0, zf + .8), 24)
for i in range(2): # guirlandes de saucisses, pendues au plafond
    x0 = (-4.7, 3.9)[i]; [b(A, .17, (x0 + s * .24 * math.sin(k * .8), 4.0 - k * .36, zf + .75), ('#d9504a', '#e8705a')[k % 2], (.85, 1.25, .85), 12) for k in range(4) for s in (1,)]
# ---------- Dehors : la neige ----------
A = M['dehors'] = Atelier(1302); A.grid('uni', lambda u, v: ((2 * u - 1) * 60, -1.2 + .5 * bruit(u * 9, v * 9) + 7 * max(0, v - .55), 14 - v * 64), 60, 60, tint=NEIGE, flip=False, jit=0)
for x, z, h, r in ((-19, -48, 19, 13), (-2, -56, 25, 16), (17, -50, 20, 14), (36, -52, 17, 13), (-38, -52, 18, 14)): lt(A, [(r, -2), (r * .62, h * .42), (r * .3, h * .76), (.0005, h)], '#8fb0e8', (x, 0, z), 18, 3); lt(A, [(r * .47, h * .56), (r * .3, h * .79), (.0005, h * 1.03)], NEIGE, (x, 0, z + .4), 18, 3)
A = M['sapin'] = Atelier(1303); tb(A, [(0, -.4, 0), (0, .8, 0)], .22, '#a8603a', 10, 1); [lt(A, [(r * .9, y - .05), (r, y + .05), (r * .5, y + h * .55), (.0005, y + h)], ('#2fa866', '#3cba70', '#4fcc7c')[i], (0, 0, 0), 22) or [b(A, .24 - .04 * i, (math.sin(a) * r * .86, y + .12, math.cos(a) * r * .86), NEIGE, (1.3, .7, 1.3), 10) for a in np.arange(8 - i) / (8 - i) * TAU] for i, (r, y, h) in enumerate(((1.35, .6, 1.5), (1.05, 1.5, 1.35), (.72, 2.35, 1.3)))]; b(A, .22, (0, 3.6, 0), NEIGE, n=10)
# ---------- La raclette géante ----------
A = M['meule'] = Atelier(1310); lt(A, [(1.5, 0), (1.62, .08), (1.58, .4), (1.7, .5), (.0005, .5)], '#b8703c', n=56); [tb(A, [(math.sin(a) * 1.6, .06, math.cos(a) * 1.6), (math.sin(a) * 1.6, .42, math.cos(a) * 1.6)], .06, '#8a4a2c', 7, 1) for a in np.arange(22) / 22 * TAU]
lt(A, [(1.62, .48), (1.8, .56), (1.84, .75), (1.78, .98), (1.5, 1.04), (.0005, 1.02)], CROUTE, n=64); lt(A, [(1.62, .98), (1.68, 1.05), (1.5, 1.14), (1.0, 1.18), (.0005, 1.2)], FROM, n=64)
for i in range(19): # coulures tout autour
    a = i / 19 * TAU + A.r.uniform(-.08, .08); l = (.3, .55, .42, .7, .24)[i % 5]; C, S = math.cos(a), math.sin(a); tb(A, [(S * 1.5, 1.08, C * 1.5), (S * 1.76, 1.02, C * 1.76), (S * 1.9, .85, C * 1.9), (S * 1.9, .95 - l, C * 1.9)], [.13, .15, .13, .11], FROM, 11, 5); b(A, .15, (S * 1.9, .93 - l, C * 1.9), FROM, (1, 1.2, 1), 12)
for i in range(11): a = i * 2.4; r = .5 + .1 * (i % 9); b(A, .13 + .05 * (i % 3), (math.sin(a) * r * 1.05, 1.17, math.cos(a) * r * 1.05), FROMC if i % 2 else '#f7b52c', (1, .28, 1), 14) # bulles et trous
A = M['marmotte'] = Atelier(1311); MA = '#b87a4a'; MC = '#f2d3a4' # la cuisinière, regarde vers +z
b(A, .55, (0, .5, 0), MA, (1, 1.05, .9), 26); b(A, .42, (0, .48, .22), NACRE, (.95, 1.0, .75), 22); [b(A, .2, (s * .3, .08, .22), '#8a5230', (1, .6, 1.5), 12) for s in (-1, 1)]; b(A, .46, (0, 1.22, .04), MA, (1.05, .95, 1), 26); [b(A, .22, (s * .17, 1.08, .36), MC, (1, .85, .8), 16) or b(A, .13, (s * .38, 1.52, -.02), '#8a5230', (1, 1, .6), 12) or b(A, .1, (s * .17, 1.33, .4), '#ffffff', (1, 1.15, .5), 12) or b(A, .055, (s * .16, 1.33, .45), ENCRE, n=9) or b(A, .09, (s * .34, 1.14, .36), '#ff9f9f', (1, .7, .5), 10) for s in (-1, 1)]; b(A, .09, (0, 1.2, .54), ENCRE, (1.2, .8, .8), 12); [bx(A, .1, .17, .06, (s * .055, .95, .5), '#ffffff', e=.025) for s in (-1, 1)]
lt(A, [(.36, 0), (.38, .06), (.35, .24)], '#ffffff', (0, 1.6, -.02), 24); [b(A, .22, (math.sin(a) * .22, 1.98, math.cos(a) * .22 - .02), '#ffffff', n=14) for a in np.arange(5) / 5 * TAU]; b(A, .26, (0, 2.1, -.02), '#ffffff', n=16); tore(A, .35, .07, (0, .92, .04), ROUGE_, 1, 26)
tb(A, [(-.42, .78, .1), (-.68, .55, .3), (-.5, .55, .55)], [.15, .13, .12], MA, 11, 4); tb(A, [(.42, .78, .1), (.72, .75, .3), (.72, .95, .5)], [.15, .13, .12], MA, 11, 4); tb(A, [(.72, .2, .75), (.72, 1.7, .4)], .06, '#c98a55', 9, 2); b(A, .2, (.72, .12, .77), '#c98a55', (1.1, 1.4, .5), 14, (.25, 0, 0))
A = M['pain'] = Atelier(1312) # au bout d'une fourchette : poignée à l'origine, pointe vers +z
tb(A, [(0, 0, -.25), (0, 0, .45)], .04, '#dfe7fb', 8, 1); b(A, .07, (0, 0, -.27), ROUGE_, (1, 1, 1.8), 10); bx(A, .34, .3, .3, (0, 0, .5), '#e8a050', e=.1); bx(A, .28, .32, .24, (0, .02, .53), '#fff0c8', e=.08); b(A, .2, (0, -.02, .64), FROM, (1.05, 1, .55), 14)
A = M['goutte'] = Atelier(1313); lt(A, [(.0005, -.5), (.32, -.36), (.38, -.12), (.2, .25), (.0005, .6)], '#ffffff', n=18)
A = M['splat'] = Atelier(1314) # le fromage dans la figure : face vers +z, blanc à teindre
b(A, .42, (0, 0, 0), '#ffffff', (1.05, 1, .4), 22); [b(A, .13 + .04 * (i % 2), (math.cos(a) * .44, math.sin(a) * .42, .0), '#ffffff', (1, 1, .6), 12) for i, a in enumerate(np.arange(9) / 9 * TAU)]; [tb(A, [(x, -.25, .08), (x, -.5 - l, .1)], [.1, .07], '#ffffff', 9, 3) or b(A, .1, (x, -.55 - l, .1), '#ffffff', n=10) for x, l in ((-.24, .15), (.05, .38), (.28, .08))]
A = M['cocon'] = Atelier(1315); lt(A, [(.56, 0), (.62, .1), (.5, .3), (.54, .6), (.46, .95), (.3, 1.12), (.0005, 1.14)], FROM, n=36); [tb(A, [(math.sin(a) * .5 * k, .14 + (a / TAU) * .2, math.cos(a) * .5 * k) for a, k in ((q, 1.12 - .02 * q / TAU) for q in np.linspace(0, 5 * TAU, 90))], .07, FROMC, 8, 1)]; [b(A, .15, (math.sin(a) * .6, .05, math.cos(a) * .6), FROM, (1.2, .6, 1.2), 12) for a in np.arange(9) / 9 * TAU]
A = M['coucou'] = Atelier(1316); tb(A, [(0, 0, -.6), (0, 0, 0)], .05, ORV, 7, 1); b(A, .2, (0, .06, .05), TURQ_, (1, 1, 1.2), 16); b(A, .15, (0, .28, .16), TURQ_, n=14); lt(A, [(.07, 0), (.0005, .2)], '#ff9f2c', (0, .27, .28), 10, 1, (PI / 2, 0, 0)); [b(A, .05, (s * .08, .34, .27), '#ffffff', n=8) or b(A, .026, (s * .08, .34, .31), ENCRE, n=6) or b(A, .14, (s * .19, .1, 0), '#8fe8ea', (.4, .8, 1.2), 10) for s in (-1, 1)]; [b(A, .05, (0, .44, .14 - i * .06), '#ff5f9e', (.6, 1.4, .8), 7) for i in range(3)]
A = M['ventre'] = Atelier(1319); b(A, .5, (0, 0, 0), '#ffffff', n=30); b(A, .035, (0, .02, .49), '#8a4a3a', (1, 1.3, .5), 10)
A = M['anneau'] = Atelier(1317); tore(A, 1, .09, (0, 0, 0), '#ffffff', .6, 48)
A = M['perle'] = Atelier(1318); b(A, .5, (0, 0, 0), '#ffffff', (1, .55, 1), 12)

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
    if o.name.split('_')[0] in ('bulle', 'anneau', 'perle', 'pain', 'goutte', 'splat', 'cocon', 'ventre', 'mouche', 'coucou'): m = c.mean(0); c = (c * .4 + m * .6).astype(np.float32)  # ils tournent : lumière presque égale partout
    me.color_attributes['jour'].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
exporter(objs, os.path.join(HERE, '..', 'public', 'brume3d', 'fromage'), ('jour',), nom=lambda o: o.name.rsplit('_', 1)[0]); log('exporté')
