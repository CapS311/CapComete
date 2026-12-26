# Arène du mini-jeu Fiente alors ! : la place d'un village en fête, un fil électrique, des pigeons et deux cortèges. Style pâte à modeler.
# blender -b --factory-startup --python fiente.py -- cuire   (ajouter « essai » pour une cuisson rapide)
# Repère : la rue est à y = 0, le fil va de x = -8.4 à 8.4 à la hauteur 4.7, la caméra est du côté +z : mêmes valeurs que shared/fiente.js.
import os
SLIP = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'slip.py'), encoding='utf8').read()
exec(SLIP.split('\nM = {}\n')[0]); exec(SLIP[SLIP.index('\ndef fen('):SLIP.index('\nfor k, a in enumerate(((3,')]); exec(SLIP[SLIP.index('\ndef mamie('):SLIP.index("\nfor k, a in enumerate((('#8f7af0'")]); M = {} # raccourcis, façades et mamies
A = M['bulle'] = Atelier(764); b(A, .5, (0, 0, 0), '#ffffff', n=12)
NACRE = '#fffaf2'; ORV = '#ffc93f'; ROUGE_ = '#f0405a'; TURQ_ = '#2cc3c9'; VIFS = ('#ff5f9e', '#ffd23f', TURQ_, '#ff8a3d', '#8f5fe0', '#5fd06a')
# ---------- La place ----------
A = M['place'] = Atelier(1401)
def solc(u, v): # pavés ronds et tapis rouge du défilé
    x, z = (2 * u - 1) * 24, 7 - 17 * v
    if abs(z) < 1.45: return lin('#ff5a6e' if abs(z) < 1.2 else '#ffd86a') * (1 + .03 * bruit(x, z))
    j = math.floor(z / .8); i = math.floor(x / 1.1 + .5 * (j % 2)); fx, fz = (x / 1.1 + .5 * (j % 2)) % 1, (z / .8) % 1; e = min(fx, 1 - fx, fz, 1 - fz); return lin(('#f7dcc0', '#f2d0b0', '#fbe6cf')[(i * 5 + j * 3) % 3]) * (.8 + .2 * ss(.03, .13, e))
A.grid('uni', lambda u, v: ((2 * u - 1) * 24, .02, 7 - 17 * v), 320, 170, col=solc, flip=False, jit=0)
[bx(A, 48, .26, .34, (0, .1, z), NACRE, e=.1) for z in (-2.1, 2.3)]
for i in range(15): # bacs à fleurs devant
    x = -14 + i * 2; [b(A, .34, (x + q * .5, .3, 3.0), VERTS_, (1, .8, .8), 12) or b(A, .15, (x + q * .5, .58, 3.1), VIFS[(i + q) % 6], n=9) for q in (-1, 0, 1)]
# barrières avec fanions, entre la foule et le défilé
[tb(A, [(x, .1, -2.35), (x, 1.0, -2.35)], .07, ORV, 8, 1) or b(A, .12, (x, 1.05, -2.35), ORV, n=10) for x in np.arange(-15, 15.1, 2.5)]; [tb(A, [(x, .95, -2.35), (x + 1.25, .7, -2.35), (x + 2.5, .95, -2.35)], .055, ROUGE_, 8, 6) for x in np.arange(-15, 14, 2.5)]
for k, a in enumerate(((1, '#ffd0a8', '#3fb7c9', '#e8604a'), (2, '#c9e6ff', '#ff8a5c', '#5a78e0'), (1, '#ffd3e6', '#4fc08a', '#9a5fd6'))): immeuble(M.setdefault(f'immeuble{k}', Atelier(1410 + k)), k, *a)
A = M['mairie'] = Atelier(1415) # l'avant est à z = 0
bx(A, 8.4, 6.4, 3, (0, 3.0, -1.5), '#fff0d2', e=.3); bx(A, 9.0, .5, 3.6, (0, 6.3, -1.5), NACRE, e=.2); bx(A, 8.7, .7, 3.4, (0, .2, -1.5), '#e8cfae', e=.2)
[lt(A, [(.36, 0), (.42, .12), (.28, .3), (.26, 3.0), (.4, 3.2), (.42, 3.4)], NACRE, (x, .3, .55), 24) for x in (-3.3, -1.5, 1.5, 3.3)]; bx(A, 8.0, .45, 1.5, (0, 3.9, .35), NACRE, e=.15); porte(A, (0, .3, .06), 1.9, 2.1, '#3f8fd9'); [fen(A, x, 1.2, '#3f8fd9', w=1.0, h=1.5) for x in (-2.5, 2.5)]; [fen(A, x, 4.5, '#3f8fd9', w=1.0, h=1.2, fleurs=1) for x in (-2.9, 0, 2.9)]
bx(A, 2.8, 2.3, 2.2, (0, 7.5, -1.4), '#ffe2b0', e=.25); lt(A, [(1.9, 8.6), (1.95, 8.75), (1.0, 9.6), (.25, 10.6), (.0005, 10.9)], '#e8604a', (0, 0, -1.4), 8, 3); lt(A, [(.78, 0), (.76, .14), (.0005, .16)], NACRE, (0, 7.6, -.32), 32, 2, (PI / 2, 0, 0)); tore(A, .8, .1, (0, 7.6, -.26), ORV, 1, 32, (PI / 2, 0, 0)); tb(A, [(0, 7.6, -.12), (0, 8.15, -.12)], .05, ENCRE, 7, 1); tb(A, [(0, 7.6, -.12), (.38, 7.5, -.12)], .05, ENCRE, 7, 1); [b(A, .06, (math.sin(a) * .62, 7.6 + math.cos(a) * .62, -.14), ROUGE_, n=7) for a in np.arange(12) / 12 * TAU]
A = M['poteau'] = Atelier(1420); tb(A, [(0, -.2, 0), (0, 3, 0), (0, 5.6, 0)], [.28, .23, .2], '#c98a55', 18, 6); tb(A, [(-.75, 5.0, 0), (.75, 5.0, 0)], .13, '#a8683c', 12, 2); b(A, .24, (0, 5.62, 0), ORV, n=16); [lt(A, [(.15, 0), (.2, .08), (.13, .18), (.18, .28), (.0005, .4)], '#8fe8ea', (s * .6, 5.1, 0), 16) for s in (-1, 1)]; [tore(A, .27, .07, (0, y, 0), ROUGE_, 1, 22) for y in (1.0, 1.4)]; b(A, .6, (0, 0, 0), VERTS_, (1, .35, 1), 14)
A = M['socle'] = Atelier(1421); bx(A, 2.7, .4, 2.3, (0, .2, 0), NACRE, e=.12); bx(A, 2.1, 1.2, 1.7, (0, .95, 0), '#e4dcf2', e=.14); bx(A, 2.5, .3, 2.1, (0, 1.65, 0), NACRE, e=.12); bx(A, 1.4, .6, .1, (0, 1.0, .88), ORV, e=.08); [b(A, .2, (math.sin(a) * 1.6, .16, math.cos(a) * 1.4), VERTS_, (1.2, .8, 1.2), 10) or b(A, .1, (math.sin(a) * 1.62, .34, math.cos(a) * 1.45), VIFS[i % 6], n=8) for i, a in enumerate(np.arange(16) / 16 * TAU)]
A = M['fanion'] = Atelier(1422) # guirlande de 6 de long, centrée
tb(A, [(x, -.5 * (1 - (x / 3) ** 2), 0) for x in np.linspace(-3, 3, 9)], .035, NACRE, 7, 3)
for i in range(9): x = -2.67 + i * .667; y = -.5 * (1 - (x / 3) ** 2); gonfle(A, (lambda t: (.24 * math.cos(t), -.3 - .3 * math.sin(t) * (1 if math.sin(t) < 0 else 1.35) * (1 - .25 * abs(math.cos(t))))), .05, VIFS[i % 6], (x, y, 0), 18, 6)
mamie(M.setdefault('mamie', Atelier(1423)), '#ff7f8f', PEAU[0], '#f4f1ff', 0)
A = M['nuage'] = Atelier(1424); [b(A, r, p, '#ffffff', (1.15, .7, 1), 18) for p, r in (((0, 0, 0), 2.2), ((-2.4, -.3, .2), 1.6), ((2.5, -.25, 0), 1.7), ((-.9, .8, -.2), 1.5), ((1.2, .9, -.1), 1.4))]
# ---------- Le pigeon : costume posé sous la tête du joueur, face vers +z, les pattes à y = 0 ----------
A = M['pigeon'] = Atelier(1430); b(A, .56, (0, .72, 0), '#ffffff', (1, 1.02, 1.05), 32); b(A, .42, (0, 1.02, .06), '#ffffff', (1, .9, .95), 26); [tb(A, [(s * .1, .7, -.42), (s * .16, .56, -.8), (s * .24, .5, -1.1)], [.2, .15, .12], '#d8d8e6', 12, 4) for s in (-1, 0, 1)]
A = M['collier'] = Atelier(1431); [b(A, .13, (math.sin(a) * .36, 1.16 + .03 * math.cos(a * 4), math.cos(a) * .34 + .04), ('#7fe0c0', '#b48fe8', '#8fd0ff')[i % 3], (1, .85, .8), 11) for i, a in enumerate(np.arange(16) / 16 * TAU)]; b(A, .4, (0, .66, .28), '#fff6ee', (.95, 1.05, .82), 24) # gorge irisée et ventre clair
A = M['pattes'] = Atelier(1432); [tb(A, [(s * .17, .3, .05), (s * .18, .04, .05)], .055, '#ff8f7a', 8, 2) or [tb(A, [(s * .18, .05, .05), (s * .18 + q * .1, .02, .24), (s * .18 + q * .11, -.07, .3)], .045, '#ff8f7a', 7, 3) for q in (-1, 0, 1)] for s in (-1, 1)]
A = M['aile'] = Atelier(1433) # attache à l'origine, s'ouvre vers +x
[tb(A, [(0, 0, 0), (.42, .03 - .05 * i, -.1 - .09 * i), (.86 - .13 * i, -.05 - .1 * i, -.2 - .16 * i)], [.13, .13, .08], ('#ffffff', '#f0f0fa', '#dcdcec', '#c8c8de')[i], 11, 4) for i in range(4)]; b(A, .17, (.04, 0, -.05), '#ffffff', n=14)
A = M['bec'] = Atelier(1434); lt(A, [(.13, 0), (.1, .14), (.045, .28), (.0005, .32)], '#ffb03a', (0, 0, 0), 18, 2, (PI / 2 + .15, 0, 0)); [b(A, .065, (s * .06, .07, .04), '#fff6ee', (1, .8, 1.3), 9) for s in (-1, 1)]
A = M['miette'] = Atelier(1435); b(A, .2, (0, .16, 0), '#e8a050', (1.2, .8, 1), 14); b(A, .15, (.04, .2, .08), '#ffe9b8', (1.2, .8, 1), 12); b(A, .07, (-.2, .1, .1), '#e8a050', n=8)
A = M['fiente'] = Atelier(1436); lt(A, [(.0005, -.5), (.34, -.34), (.4, -.1), (.2, .28), (.0005, .7)], '#ffffff', n=20)
A = M['tache'] = Atelier(1437); b(A, .36, (0, 0, 0), '#ffffff', (1.1, .5, 1.1), 18); [b(A, .13, (math.sin(a) * .36, -.04, math.cos(a) * .36), '#ffffff', (1, .7, 1), 10) for a in np.arange(7) / 7 * TAU]; [tb(A, [(math.sin(a) * .33, -.02, math.cos(a) * .33), (math.sin(a) * .42, -.2, math.cos(a) * .42), (math.sin(a) * .42, -.2 - l, math.cos(a) * .42)], [.1, .09, .08], '#ffffff', 8, 3) or b(A, .1, (math.sin(a) * .42, -.22 - l, math.cos(a) * .42), '#ffffff', n=9) for a, l in ((.3, .3), (1.7, .16), (-1.1, .24), (3.3, .2))]
# ---------- Le beau monde : face vers +z, 1.5 de haut ----------
def visage(A, y, peau, r=.27, moustache=None):
    b(A, r, (0, y, 0), peau, n=20); b(A, .07, (0, y - .03, r * .98), '#ff9f86', n=9)
    for s in (-1, 1): b(A, .065, (s * .1, y + .05, r * .88), '#ffffff', (1, 1.15, .6), 9); b(A, .034, (s * .1, y + .05, r * 1.06), ENCRE, n=7); b(A, .055, (s * .18, y - .07, r * .8), '#ff9f9f', (1, .7, .5), 8); moustache and b(A, .08, (s * .08, y - .1, r * .98), moustache, (1.3, .5, .6), 9, (0, 0, -s * .3))
def jambes(A, c, s1='#3a2f55'): [tb(A, [(s * .12, .4, 0), (s * .12, .1, 0)], .1, c, 9, 1) or b(A, .11, (s * .12, .06, .05), s1, (1, .6, 1.4), 9) for s in (-1, 1)]
def bras(A, c, main, l, r=.075): [tb(A, [(s * .24, .82, 0), (s * .36, .68, .12), P], r, c, 9, 4) or b(A, .08, P, main, n=9) for s, P in zip((-1, 1), l)]
A = M['musicien'] = Atelier(1440); jambes(A, NACRE); lt(A, [(.25, .3), (.28, .42), (.25, .7), (.17, .92)], ROUGE_, n=22); [b(A, .035, (s * .09, .5 + i * .13, .26), ORV, n=6) for s in (-1, 1) for i in range(3)]; visage(A, 1.1, PEAU[1]); lt(A, [(.27, 1.24), (.29, 1.28), (.24, 1.56), (.0005, 1.58)], ROUGE_, n=20); tore(A, .27, .035, (0, 1.29, 0), ORV, 1, 20); b(A, .08, (0, 1.66, .06), NACRE, (1, 1.5, 1), 9)
bras(A, ROUGE_, NACRE, ((-.1, .95, .45), (.1, .95, .5))); tb(A, [(0, .98, .3), (0, 1.02, .7)], .045, ORV, 8, 1); lt(A, [(.05, 0), (.08, .1), (.22, .26), (.2, .27), (.0005, .12)], ORV, (0, 1.02, .66), 20, 2, (PI / 2 - .1, 0, 0))
A = M['tambour'] = Atelier(1441); jambes(A, NACRE); lt(A, [(.25, .3), (.28, .42), (.25, .7), (.17, .92)], '#3f7be0', n=22); visage(A, 1.1, PEAU[2]); lt(A, [(.27, 1.24), (.29, 1.28), (.24, 1.56), (.0005, 1.58)], '#3f7be0', n=20); tore(A, .27, .035, (0, 1.29, 0), ORV, 1, 20); b(A, .08, (0, 1.66, .06), ROUGE_, (1, 1.5, 1), 9)
lt(A, [(.0005, -.17), (.3, -.17), (.3, .17), (.0005, .17)], ROUGE_, (0, .58, .44), 26, 2, (.25, 0, 0)); lt(A, [(.28, .18), (.0005, .19)], NACRE, (0, .58, .44), 24, 1, (.25, 0, 0)); [tore(A, .3, .035, (0, .58 + s * .165, .44 + s * .04), ORV, 1, 24, (.25, 0, 0)) for s in (-1, 1)]; bras(A, '#3f7be0', NACRE, ((-.26, .86, .42), (.26, .92, .42))); [tb(A, [(s * .26, .9, .4), (s * .08, .8, .56)], .03, '#c98a55', 6, 1) for s in (-1, 1)]
A = M['mariee'] = Atelier(1442); lt(A, [(.0005, .02), (.52, .04), (.5, .14), (.3, .5), (.18, .72), (.2, .92), (.12, .98)], '#ffffff', n=30); [b(A, .1, (math.sin(a) * .5, .1, math.cos(a) * .5), '#ffd9ea', (1, .8, 1), 9) for a in np.arange(14) / 14 * TAU]; visage(A, 1.14, PEAU[0]); b(A, .3, (0, 1.2, -.07), '#a8603a', n=18); b(A, .16, (0, 1.5, -.08), '#a8603a', n=12); [b(A, .06, (math.sin(a) * .24, 1.42, math.cos(a) * .2 - .02), '#ff8fbf', n=8) for a in np.linspace(-1.6, 1.6, 7)]; tb(A, [(0, 1.42, -.24), (0, .9, -.5), (0, .2, -.85)], [.2, .3, .36], '#f2f6ff', 14, 5)
bras(A, PEAU[0], PEAU[0], ((-.08, .72, .36), (.08, .72, .36))); [b(A, .1, (x, y, .46), c, n=9) for x, y, c in ((0, .84, '#ff5f9e'), (-.12, .78, '#ffd23f'), (.12, .78, '#ff8fbf'), (0, .72, '#ffffff'))]
A = M['maire'] = Atelier(1443); jambes(A, '#3a3f66'); b(A, .4, (0, .6, .02), '#3a3f66', (1, .95, .95), 24); b(A, .2, (0, .72, .3), '#ffffff', (1, 1.2, .5), 14); [tb(A, [(-.3, .84 - q * .07, .16), (0, .62 - q * .07, .42), (.36, .4 - q * .07, .2)], .042, c, 8, 5) for q, c in ((0, '#3f7be0'), (1, '#ffffff'), (2, ROUGE_))]; visage(A, 1.14, PEAU[0], .28, '#d8d4ea'); lt(A, [(.4, 1.32), (.42, 1.35), (.26, 1.37), (.25, 1.72), (.27, 1.76), (.0005, 1.78)], '#2f3358', n=26); tore(A, .26, .04, (0, 1.42, 0), ORV, 1, 24); bras(A, '#3a3f66', '#ffffff', ((-.5, 1.05, .2), (.34, .5, .36)))
A = M['parapluie'] = Atelier(1444); jambes(A, '#8f5fe0'); lt(A, [(.3, .28), (.3, .4), (.22, .7), (.15, .92)], '#ffd23f', n=22); visage(A, 1.08, PEAU[1]); b(A, .3, (0, 1.16, -.05), '#8f5fe0', n=16); bras(A, '#ffd23f', PEAU[1], ((-.06, .95, .34), (.1, .82, .34))); tb(A, [(0, .7, .36), (0, 2.2, .1)], .035, '#5a3a6a', 7, 1)
for i in range(10): a = i / 10 * TAU; tb(A, [(0, 2.3, .1), (math.sin(a) * .58, 2.16, .1 + math.cos(a) * .58), (math.sin(a) * .95, 1.84, .1 + math.cos(a) * .95)], [.12, .23, .27], ('#8f5fe0', '#ffffff')[i % 2], 10, 4)
b(A, .1, (0, 2.42, .1), ORV, n=10)
A = M['badaud'] = Atelier(1445); lt(A, [(.28, 0), (.32, .2), (.28, .62), (.16, .9)], '#ffffff', n=20); [tb(A, [(s * .24, .78, 0), (s * .42, 1.05, .1), (s * .4, 1.4, .1)], .075, '#ffffff', 9, 4) for s in (-1, 1)]
A = M['tetebad'] = Atelier(1446); visage(A, 1.1, PEAU[0]); b(A, .29, (0, 1.17, -.06), '#8a5230', n=16); [b(A, .08, (s * .4, 1.46, .1), PEAU[0], n=8) for s in (-1, 1)]
A = M['anneau'] = Atelier(1447); tore(A, 1, .09, (0, 0, 0), '#ffffff', .6, 48)
A = M['laurier'] = Atelier(1448); [b(A, .1, (math.sin(a) * .36, .04 * (i % 2), math.cos(a) * .36), '#ffd93b', (.6, .5, 1.3), 9, (0, a + PI / 2 + .4, .4)) for i, a in enumerate(np.linspace(.5, TAU - .5, 16))]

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
    if o.name.split('_')[0] in ('bulle', 'anneau', 'perle', 'pigeon', 'aile', 'pattes', 'bec', 'miette', 'fiente', 'tache', 'musicien', 'tambour', 'mariee', 'maire', 'parapluie', 'badaud', 'tetebad'): m = c.mean(0); c = (c * .4 + m * .6).astype(np.float32)  # ils tournent : lumière presque égale partout
    me.color_attributes['jour'].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
exporter(objs, os.path.join(HERE, '..', 'public', 'brume3d', 'fiente'), ('jour',), nom=lambda o: o.name.rsplit('_', 1)[0]); log('exporté')
