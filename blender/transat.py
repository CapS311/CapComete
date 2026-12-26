# Arène du mini-jeu Transat en commun : le parasol géant, les transats qui mordent et le cocktail du vainqueur. La plage elle-même vient de plage.py. Style pâte à modeler.
# blender -b --factory-startup --python transat.py -- cuire   (ajouter « essai » pour une cuisson rapide)
# Repère d'un transat : la charnière est à l'origine, l'assise part vers +z, le dossier vers +y ; public/js/arenes/transat.js les fait pivoter.
import os
SLIP = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'slip.py'), encoding='utf8').read()
exec(SLIP.split('\nM = {}\n')[0]); M = {} # raccourcis : b, bx, tb, lt, tore, gonfle, plat
A = M['bulle'] = Atelier(764); b(A, .5, (0, 0, 0), '#ffffff', n=12)
NACRE = '#fffaf2'; ORV = '#ffc93f'; ROUGE_ = '#f0405a'; TURQ_ = '#2cc3c9'; BOISJ = '#e2a05c'; L = .56 # demi-largeur
# ---------- L'assise ----------
A = M['basbois'] = Atelier(1501); [tb(A, [(s * (L + .06), 0, -.06), (s * (L + .06), -.02, .7), (s * (L + .06), .06, 1.36)], .085, BOISJ, 12, 5) or b(A, .13, (s * (L + .06), 0, 0), ORV, n=14) for s in (-1, 1)]; tb(A, [(-L - .1, .06, 1.36), (L + .1, .06, 1.36)], .1, BOISJ, 12, 3)
[lt(A, [(.0005, .2), (.05, .15), (.09, .02), (.08, -.04)][::-1], NACRE, (-.42 + i * .21, .12, 1.36), 12) for i in range(5)] # des dents rondes : ils mordent
[bx(A, .15, .1, 1.24, (x, .005, .66), NACRE, e=.04) for x in (-.28, .28)]
A = M['bastoile'] = Atelier(1502); bx(A, 2 * L, .09, 1.28, (0, 0, .66), '#ffffff', e=.04)
# ---------- Le dossier, avec ses deux gros yeux ----------
A = M['hautbois'] = Atelier(1503); [tb(A, [(s * (L - .02), -.02, 0), (s * (L - .02), .75, -.03), (s * (L - .02), 1.5, .0)], .085, BOISJ, 12, 5) for s in (-1, 1)]; tb(A, [(-L - .04, 1.5, 0), (L + .04, 1.5, 0)], .1, BOISJ, 12, 3); [bx(A, .14, 1.36, .1, (x, .75, .0), NACRE, e=.04) for x in (-.26, .26)]
[lt(A, [(.08, -.04), (.09, .02), (.05, .15), (.0005, .2)], NACRE, (-.42 + i * .21, 1.5, .06), 12, 1, (PI / 2, 0, 0)) for i in range(5)]
for s in (-1, 1): b(A, .2, (s * .3, 1.72, -.02), '#ffffff', n=20); b(A, .1, (s * .27, 1.75, .13), ENCRE, (1, 1.1, .6), 14); b(A, .035, (s * .24, 1.79, .19), '#ffffff', n=7); tb(A, [(s * .14, 1.92, .1), (s * .48, 1.98, .04)], .04, '#a8603a', 8, 2)
A = M['hauttoile'] = Atelier(1504); bx(A, 2 * L - .1, 1.42, .09, (0, .74, 0), '#ffffff', e=.04); lt(A, [(.0005, -.46), (.13, -.42), (.15, 0), (.13, .42), (.0005, .46)], '#ffffff', (0, 1.3, .1), 16, 2, (0, 0, PI / 2))
A = M['patte'] = Atelier(1505) # une patte de crabe en bois, chaussée d'une tong ; part vers +x
tb(A, [(0, 0, 0), (.26, .06, 0), (.36, -.2, 0), (.34, -.46, 0)], [.07, .08, .07, .06], BOISJ, 10, 5); b(A, .09, (.28, .04, 0), BOISJ, n=12); bx(A, .2, .06, .34, (.35, -.5, .05), '#ff5f9e', e=.03); tb(A, [(.27, -.47, .04), (.35, -.38, .1), (.43, -.47, .04)], .025, '#ffd23f', 6, 4)
# ---------- Le parasol géant : le pied est à l'origine ----------
A = M['mat'] = Atelier(1510); lt(A, [(1.0, -.1), (.95, .3), (.4, .6), (.2, .7)], NACRE, n=30); tb(A, [(0, .4, 0), (0, 4, 0), (0, 8.2, 0)], .17, NACRE, 16, 8); [tore(A, .18, .05, (0, y, 0), ROUGE_, 1, 20) for y in np.arange(1.2, 7, .9)]
A = M['toile'] = Atelier(1511); R = 3.7; F = lambda r: 8.4 - 1.7 * (r / R) ** 2 # posée en haut du mât
A.grid('uni', lambda u, v: (lambda a, r: (math.sin(a) * r * (1 + .035 * abs(math.sin(a * 6)) * (r / R)), F(r) + .14 * abs(math.sin(a * 6)) * (r / R), math.cos(a) * r * (1 + .035 * abs(math.sin(a * 6)) * (r / R))))(u * TAU, .001 + R * v), 144, 22, col=lambda u, v: lin(('#ff4f6a', '#fff6e4')[int(u * 12 + 1e-6) % 2]), flip=False, jit=0)
A.grid('uni', lambda u, v: (lambda a, r: (math.sin(a) * r, F(r) - .12, math.cos(a) * r))(u * TAU, .001 + R * v), 72, 12, col=lambda u, v: lin(('#d93c56', '#eadcc8')[int(u * 12 + 1e-6) % 2]), flip=True, jit=0)
[b(A, .17, (math.sin(a) * R * 1.0, F(R) - .02, math.cos(a) * R), ORV, n=12) for a in np.arange(12) / 12 * TAU]; b(A, .34, (0, 8.55, 0), ORV, n=20); [tb(A, [(0, 7.2, 0), (math.sin(a) * R * .6, F(R * .6) - .2, math.cos(a) * R * .6)], .06, NACRE, 8, 2) for a in np.arange(6) / 6 * TAU]
# ---------- Autour ----------
A = M['cocktail'] = Atelier(1520); lt(A, [(.0005, 0), (.34, .02), (.36, .07), (.06, .14), (.05, .5), (.3, .72), (.46, 1.15), (.42, 1.15), (.0005, 1.0)], '#d6f4ff', n=32); lt(A, [(.3, .74), (.43, 1.08), (.0005, 1.1)], '#ff9f3a', n=30); b(A, .2, (.36, 1.2, .05), '#ffd23f', (.3, 1, 1), 16); tb(A, [(-.1, .8, 0), (-.3, 1.7, .05)], .035, ROUGE_, 8, 2); lt(A, [(.32, 1.4), (.18, 1.55), (.0005, 1.62)], '#8f5fe0', (.12, 0, -.05), 14); tb(A, [(.12, 1.0, -.05), (.12, 1.6, -.05)], .02, BOISJ, 6, 1); b(A, .1, (.0, 1.14, .2), ROUGE_, n=10)
A = M['bouee'] = Atelier(1521); [A.lathe('uni', [(.62 + math.cos(a) * .27, math.sin(a) * .27) for a in np.linspace(-PI, PI, 13)], 48, (0, .2, 0), ROUGE_, jit=0)]; [tb(A, [(math.sin(a + q) * .62, .2, math.cos(a + q) * .62) for q in np.linspace(-.24, .24, 5)], .285, NACRE, 16, 2) for a in np.arange(4) / 4 * TAU]
A = M['creme'] = Atelier(1522); lt(A, [(.0005, 0), (.34, .02), (.36, .1), (.36, .95), (.2, 1.1), (.0005, 1.1)], '#ff9f3a', n=26, s=(1, 1, .7)); lt(A, [(.17, 1.05), (.17, 1.32), (.0005, 1.34)], NACRE, n=20); b(A, .2, (0, .58, .2), '#ffe14a', (1, 1, .3), 16); [b(A, .05, (math.sin(a) * .27, .58 + math.cos(a) * .27, .22), '#ffe14a', (1, 1, .4), 7) for a in np.arange(8) / 8 * TAU]
A = M['anneau'] = Atelier(1523); tore(A, 1, .09, (0, 0, 0), '#ffffff', .6, 48)
A = M['perle'] = Atelier(1524); b(A, .5, (0, 0, 0), '#ffffff', (1, .55, 1), 12)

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
    if o.name.split('_')[0] in ('bulle', 'anneau', 'perle', 'basbois', 'bastoile', 'hautbois', 'hauttoile', 'patte'): m = c.mean(0); c = (c * .4 + m * .6).astype(np.float32)  # ils tournent : lumière presque égale partout
    me.color_attributes['jour'].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
exporter(objs, os.path.join(HERE, '..', 'public', 'brume3d', 'transat'), ('jour',), nom=lambda o: o.name.rsplit('_', 1)[0]); log('exporté')
