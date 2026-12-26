# Arène du mini-jeu Ça me monte au nez : la narine géante coupée en long, le doigt, le mouchoir et les crottes de nez. Style pâte à modeler.
# blender -b --factory-startup --python nez.py -- cuire   (ajouter « essai » pour une cuisson rapide)
# La narine est un tube couché le long de x (rayon R), ouvert vers la caméra (+z) ; les poils sont dessinés en code dans public/js/arenes/nez/decor.js.
import os
SLIP = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'slip.py'), encoding='utf8').read()
exec(SLIP.split('\nM = {}\n')[0]); M = {} # raccourcis : b, bx, tb, lt, tore, gonfle, plat
R = 5.0; ROSE, ROSEF, FOND, PEAUN, PEAUF, VERT, VERTC, VERTF = lin('#ffa3b4'), lin('#ff7f98'), lin('#7a1f3d'), lin('#ffc79c'), lin('#f2a274'), '#8ed63f', '#c2f06a', '#5aa82a'
A = M['bulle'] = Atelier(764); b(A, .5, (0, 0, 0), '#ffffff', n=12)
def paroi(x, f, h=0): r = (R + .35 * ss(7.4, 8.8, x) - 2.9 * ss(-8.6, -11.4, x)) - h; return (x, r * math.sin(f), -r * math.cos(f))
# ---------- La narine ----------
A = M['narine'] = Atelier(1601)
def bosse(x, f): return .07 * math.sin(x * 1.1 + math.sin(f * 3) * 1.5) * math.sin(f * 4 + x * .5)
def teinte(x, f): c = ROSE + (ROSEF - ROSE) * (.5 + .5 * math.sin(x * 1.3 + math.sin(f * 4) * 1.4)) * .55; c = c + (FOND - c) * ss(-7.9, -10.6, x); return c + (PEAUN - c) * ss(7.9, 8.5, x)
A.grid('uni', lambda u, v: paroi(-11.6 + 20.4 * u, (v - .5) * 3.0, bosse(-11.6 + 20.4 * u, (v - .5) * 3.0) * .5), 170, 80, col=lambda u, v: teinte(-11.6 + 20.4 * u, (v - .5) * 3.0), flip=False, jit=0)
b(A, 2.6, (-12.1, 0, -2.2), '#4a1028', (.35, 1, 1), 24) # le fond, tout noir
for i in range(9): # veines
    x0, f0 = -7.5 + i * 1.9, math.sin(i * 2.4) * 1.0; tb(A, [paroi(x0 + k * .5, f0 + .16 * math.sin(i + k * 1.3), .0) for k in range(5)], .05, '#ff6f8c', 6, 14)
[tb(A, [paroi(8.75, f, -.2) for f in np.linspace(-1.5, 1.5, 15)], .62, '#ffc79c', 20, 40)] # l'aile du nez
# ---------- La tranche de nez, devant : chair puis peau ----------
A = M['tranche'] = Atelier(1602)
haut = lambda x: 6.1 + 1.0 * ss(2, 7, x) - .9 * ss(8.2, 10.2, x) ; bas = lambda x: -6.2 + .15 * math.sin(x * .7)
def bande(y0, y1, c, ep, x1, inv=False):
    A.grid('uni', lambda u, v: (lambda x: (x, y0(x) + (y1(x) - y0(x)) * v, -.55 + ep * math.sin(math.pi * min(1, max(0, v))) ** .5))(-15 + (15 + x1) * u), 90, 14, col=lambda u, v: lin(c), flip=inv, jit=0)
g = lambda x: 4.92 - 2.7 * ss(-8.6, -11.4, x) + .3 * ss(7.4, 8.8, x)
bande(lambda x: g(x) - .05, lambda x: (g(x) + haut(x)) / 2, '#ff8fa3', .5, 9.2); bande(lambda x: (g(x) + haut(x)) / 2 - .1, haut, '#ffc79c', .75, 9.4)
bande(bas, lambda x: (bas(x) - g(x)) / 2 + .1, '#ffc79c', .75, 9.2); bande(lambda x: (bas(x) - g(x)) / 2, lambda x: -g(x) + .05, '#ff8fa3', .5, 9.0)
b(A, .95, (9.1, 5.95, -.6), '#ffc79c', (1, .95, .8), 30); b(A, .72, (9.0, -5.72, -.6), '#ffc79c', (1, .9, .8), 26)
A.grid('uni', lambda u, v: (-15 + 24.2 * u, haut(-15 + 24.2 * u) + .05, -.6 - 9 * v), 80, 10, col=lambda u, v: PEAUN, flip=False, jit=0) # le dessus du nez
for s, k in ((0, 0), (1, .5), (2, .9), (3, 1.5)): b(A, .055, (4.2 + k * 1.6, 6.45 + .1 * s, .2), '#e88a5c', n=8)
# ---------- Souvenirs coincés au fond du nez ----------
A = M['souvenirs'] = Atelier(1603)
def colle(r, x, f, c, s=(1, 1, 1), n=16): b(A, r, paroi(x, f, r * .6), c, s, n)
colle(.62, -8.5, .62, '#6fc83a', n=22); colle(.5, -8.9, -.35, '#3f9fe8', n=20); b(A, .16, tuple(np.array(paroi(-8.8, -.33, .72)) + np.array((-.1, .15, .2))), '#ffffff', n=8) # petit pois, bille
p = np.array(paroi(-8.4, -.9, .4)); tb(A, [tuple(p), tuple(p + np.array((1.5, .25, .5)))], .24, '#ffce3a', 8, 2); tb(A, [tuple(p + np.array((1.5, .25, .5))), tuple(p + np.array((1.75, .29, .58)))], .15, '#3a2a3a', 8, 2); tb(A, [tuple(p), tuple(p - np.array((.3, .05, .1)))], .25, '#ff7fa8', 8, 2) # bout de crayon
for i in range(26): # vieilles croûtes et moutons de poussière, sur les bords
    x, f = A.r.uniform(-8.2, 7.6), A.r.choice([-1, 1]) * A.r.uniform(1.2, 1.4); colle(A.r.uniform(.1, .26), x, f, ('#c9d65a', '#a8c94a', '#c8b8d0', '#e8d67a')[i % 4], (1, .8, 1), 10)
for i in range(16): x = -7.6 + i; s = 1 if i % 2 else -1; tb(A, [paroi(x, s * 1.42, 0), paroi(x + .1, s * 1.36, .35), paroi(x + .3, s * 1.3, .55)], [.06, .045, .015], '#5a3238', 6, 5) # duvet
# ---------- Le doigt : le bout est à l'origine, il vient de +x, l'ongle vers +y ----------
A = M['doigt'] = Atelier(1604); DO = '#f0b184'
A.lathe('uni', [(.0005, 0), (.45, .1), (.82, .4), (1.02, .95), (1.06, 1.9), (1.0, 2.9), (1.1, 3.7), (1.06, 4.6), (1.02, 5.6), (1.16, 6.5), (1.2, 7.4)], 40, (0, 0, 0), DO, r=(0, 0, -PI / 2), jit=0)
b(A, .62, (.98, .62, 0), '#ffd9c8', (1.25, .62, 1.05), 26); tb(A, [(.35, .78, -.5), (.12, .6, 0), (.35, .78, .5)], .07, '#fff6ea', 8, 8)
[tb(A, [(x, 1.03 * math.cos(a), 1.03 * math.sin(a)) for a in np.linspace(-.9, .9, 9)], .055, '#d98f62', 7, 10) for x in (3.25, 3.55, 3.85)]
tore(A, 1.13, .19, (5.7, 0, 0), '#ffcf3a', 1, 40, (0, 0, PI / 2)); b(A, .34, (5.7, 1.3, 0), '#ff4f7a', n=16); [tore(A, 1.32, .32, (7.5 + i * .5, 0, 0), ('#3f7fe0', '#fff4e0')[i % 2], 1, 36, (0, 0, PI / 2)) for i in range(24)]
# ---------- Le mouchoir, tenu par deux doigts ----------
A = M['mouchoir'] = Atelier(1605); W, H_ = 3.3, 5.3
def drap(u, v): x, y = (u - .5) * 2 * W, (v - .5) * 2 * H_; return (x * (1 - .10 * v), y - .35 * abs(math.sin(x * 1.4)) * (1 - v), .28 * math.sin(x * 2.1 + y * .3) * (1 - .5 * v) + .12 * math.sin(y * 1.1))
def carreaux(u, v): m = min(u, 1 - u) * 2 * W, min(v, 1 - v) * 2 * H_; d = min(m); return lin('#3f8fe8' if .35 < d < .8 else '#ff6f91' if 1.0 < d < 1.16 else '#ffffff')
A.grid('uni', drap, 110, 130, col=carreaux, flip=False, jit=0); A.grid('uni', lambda u, v: (lambda p: (p[0], p[1], p[2] - .1))(drap(u, v)), 40, 40, col=lambda u, v: lin('#e4ecf8'), flip=True, jit=0)
for s in (-1, 1): tb(A, [(s * 1.6 + .1, 9.5, .2), (s * 1.7, 7, .5), (s * 1.75, 5.0, .42)], [.75, .7, .62], DO, 18, 10); b(A, .62, (s * 1.75, 4.95, .42), DO, (1, 1, .9), 20); b(A, .4, (s * 1.75, 4.8, .86), '#ffd9c8', (.9, 1.1, .4), 16)
# ---------- Les crottes : corps gluant (repère du personnage), écharpe à sa couleur, flaque, bulbe du poil ----------
A = M['morve'] = Atelier(1610); lt(A, [(.0005, .1), (.3, .12), (.43, .3), (.42, .55), (.33, .82), (.24, 1.0), (.0005, 1.06)], VERT, n=30)
for i in range(11): a = i * 2.399; h = .28 + (i % 5) * .14; r = (.4, .4, .37, .32, .26)[i % 5]; b(A, .15 - (i % 3) * .025, (math.sin(a) * r, h, math.cos(a) * r), (VERT, VERTC, VERTF)[i % 3], n=14)
[tb(A, [(x, .34, z), (x * 1.06, .1, z * 1.06)], [.1, .055], VERTC, 9, 4) or b(A, .075, (x * 1.06, .07, z * 1.06), VERTC, n=9) for x, z in ((.3, .22), (-.26, .28), (.05, -.38))]
A = M['echarpe'] = Atelier(1611); tore(A, .27, .115, (0, .98, 0), '#ffffff', .9, 30); tb(A, [(.12, .96, .25), (.2, .78, .42), (.2, .56, .47)], .095, '#ffffff', 10, 6)
A = M['calotte'] = Atelier(1612); tb(A, [(.0, 0, 0), (.02, .16, 0), (-.05, .3, 0), (.06, .4, 0)], [.13, .1, .065, .02], VERTC, 12, 6); b(A, .15, (0, -.02, 0), VERT, (1.3, .6, 1.3), 14) # petite mèche gluante
A = M['flaque'] = Atelier(1613); b(A, .8, (0, 0, 0), VERT, (1, 1, .16), 24)
for i in range(9): a = i / 9 * TAU + (i % 2) * .15; d = 1.0 + (i % 3) * .2; tb(A, [(math.sin(a) * .5, math.cos(a) * .5, 0), (math.sin(a) * d, math.cos(a) * d, 0)], [.16, .09], VERT, 9, 3); b(A, .16 + (i % 2) * .05, (math.sin(a) * d, math.cos(a) * d, 0), VERTC if i % 3 == 0 else VERT, (1, 1, .5), 10)
A = M['bulbe'] = Atelier(1614); lt(A, [(.55, -.12), (.46, .08), (.26, .24), (.2, .3), (.0005, .26)], '#ff7f98', n=24)
A = M['poussiere'] = Atelier(1615); [b(A, .3, (math.sin(i * 2.4) * .22, math.cos(i * 1.7) * .16, math.cos(i * 2.4) * .22), ('#d8c8e0', '#c4b2d0')[i % 2], n=9) for i in range(7)]
A = M['anneau'] = Atelier(1616); tore(A, 1, .09, (0, 0, 0), '#ffffff', .6, 48)
A = M['perle'] = Atelier(1617); b(A, .5, (0, 0, 0), '#ffffff', (1, .55, 1), 12)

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
    if o.name.split('_')[0] in ('bulle', 'anneau', 'perle', 'morve', 'echarpe', 'calotte', 'flaque', 'bulbe', 'poussiere', 'doigt'): m = c.mean(0); c = (c * .4 + m * .6).astype(np.float32)  # ils tournent : lumière presque égale partout
    me.color_attributes['jour'].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
exporter(objs, os.path.join(HERE, '..', 'public', 'brume3d', 'nez'), ('jour',), nom=lambda o: o.name.rsplit('_', 1)[0]); log('exporté')
