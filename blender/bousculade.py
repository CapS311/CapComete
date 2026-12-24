# Arène du mini-jeu Bousculade : un grand plateau d'anneaux qui flotte dans l'espace, style pâte à modeler.
# blender -b --factory-startup --python bousculade.py -- [rendu] [cuire]
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from doux import *
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else ['rendu']; T0 = time.time(); log = lambda *a: print(f'[{time.time() - T0:5.1f}s]', *a, flush=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
R = [2.7, 4.4, 6.0, 7.5, 9.0]; N = [6, 8, 10, 12]  # mêmes valeurs que shared/arenes.js
RNG = np.random.default_rng(21); uni = RNG.uniform
LILAS2, PECHE, MENTHE = '#d9c8f7', '#ffe3c2', '#c9ecdc'

def part_anneau(A, r0, r1, i, n, y, h, tint, b=.16, jeu=.09, pas=.4, tour=0):
    """une part de gâteau aux bords ronds : une boîte arrondie que l'on courbe autour du centre"""
    da = TAU / n; w = da * r1; d = r1 - r0 - jeu; s, nn, f = decoupe(*A.tpl[3], (w, h, d), pas); half = np.array([w, h, d]) / 2; b = min(b, half.min() * .95); v = s * (half - b) + nn * b
    r = (r0 + r1) / 2 + v[:, 2]; a = (i + .5) * da + tour + v[:, 0] / (w / 2) * (da / 2 - jeu / 2 / r); A.add('uni', np.stack([np.sin(a) * r, y + v[:, 1], np.cos(a) * r], 1), f, tint, jit=.015)

TOUR = [0, .33, .14, .4]; SEG = {}; D = Atelier(5)
for k in range(4):
    for i in range(N[k]):
        A = SEG[f's{k}_{i}'] = Atelier(30 + k * 20 + i); r0, r1 = R[k], R[k + 1]; c = (('#ffcf94', '#ffe9c9'), ('#cbb2fb', '#e6d9ff'), ('#ffcf94', '#ffe9c9'), ('#8fded6', '#cdf3ec'))[k][i % 2]
        part_anneau(A, r0, r1, i, N[k], -.3, .6, c, tour=TOUR[k]); part_anneau(A, r0 + .16, r1 - .16, i, N[k], -.85, .7, '#a98be0', .2, .3, tour=TOUR[k])
        if k == 3: a = (i + .5) / N[k] * TAU + TOUR[k]; A.ball('uni', .2, (math.sin(a) * (r1 - .02), -.3, math.cos(a) * (r1 - .02)), n=14, tint=OR, jit=0)
# Socle central, qui reste jusqu'à la fin
D.lathe('uni', [(.0005, -1.2), (2.3, -1.2), (2.5, -.95), (2.66, -.5), (2.66, -.16), (2.6, -.05), (2.48, 0), (1.95, 0)], 64, tint=PRUNE, sub=2, jit=0)
D.lathe('uni', [(2.1, -.02), (2.04, .012), (1.9, .014), (.0005, .014)], 64, tint=CREME, jit=0)
# Dessous arrondi : le plateau flotte
D.lathe('uni', [(.0005, -3.5), (.5, -3.45), (1.05, -3.1), (1.6, -2.4), (2.05, -1.6), (2.2, -1.15)], 48, tint='#a98be0', sub=3, jit=0); D.ball('uni', .5, (0, -3.75, 0), n=24, tint=OR, jit=0)
for y, r in ((-2.4, 1.62), (-1.35, 2.18)): D.lathe('uni', [(r + math.cos(a) * .15, y + math.sin(a) * .15) for a in np.linspace(-PI, PI, 11)], 44, tint=CREME, jit=0)
# Emblème : une comète à trois traînes, à plat
with D.at((.42, .03, -.38), .75):
    P = [(math.sin(i / 10 * TAU) * (.95 if i % 2 == 0 else .5), math.cos(i / 10 * TAU) * (.95 if i % 2 == 0 else .5)) for i in range(10)]
    D.add('uni', [(0, .05, 0)] + [(x, .022, z) for x, z in P], [[0, i + 1, (i + 1) % 10 + 1] for i in range(10)], OR, jit=0)
for j, c in enumerate(('#ff8a5c', '#ff6fa0', '#3fc8f0')):
    o = (j - 1) * .42; u = np.array((-.70, .71)); p = np.array((.71, .70)); q = np.array((.42, -.38)) + u * .72 + p * o; L = 1.35 if j == 1 else 1.0
    D.add('uni', [(*(q + p * .17), 0), (*(q - p * .17), 0), (*(q + u * L), 0)] and [(x, .024, z) for x, z in (q + p * .17, q - p * .17, q + u * L)], [[0, 1, 2], [2, 1, 0]], c, jit=0)

# ---------- Petite plateforme des joueurs éliminés ----------
S = Atelier(7); PY = -1.5; PZ = -14.7
S.box('uni', 11.6, .6, 3.0, (0, PY - .3, PZ), b=.28, seg=3, tint=CREME, jit=0); S.box('uni', 10.6, .8, 2.3, (0, PY - .9, PZ), b=.36, seg=3, tint='#a98be0', jit=0)
for s in (-1, 1):
    S.tube('uni', [(s * 5.35, PY - .1, PZ - .9), (s * 5.35, PY + 1.7, PZ - .9)], [.17, .11], 14, 3, PRUNE, jit=0); S.ball('uni', .32, (s * 5.35, PY + 1.9, PZ - .9), n=20, tint=OR, jit=0)
    S.ball('uni', .45, (s * 3.4, PY - 1.45, PZ), n=20, tint=OR, jit=0)
# ---------- Planète lointaine, posée par le jeu (rayon 1) ----------
def bandes(A, cs):
    """boule faite de tranches de couleurs, comme des boudins de pâte empilés"""
    e = np.linspace(-PI / 2, PI / 2, len(cs) + 1)
    for a, b, c in zip(e[:-1], e[1:], cs): A.lathe('uni', [(max(.0005, math.cos(t)), math.sin(t)) for t in np.linspace(a, b, 7)], 56, tint=c, jit=0)
def anneaux(A):
    bandes(A, ('#ff7fb0', '#ff9cc2', '#ffc6da', '#ff9cc2', '#ff7fb0', '#f2659c'))
    for r0, r1, c in ((1.38, 1.62, '#ffe3a8'), (1.68, 2.0, '#ffc85c')): A.lathe('uni', [(r0, 0), (r0 + .03, .045), (r1 - .03, .045), (r1, 0), (r1 - .03, -.045), (r0 + .03, -.045), (r0, 0)], 72, tint=c, jit=0)
INST = {}
MODELES = dict(planete=anneaux)

MAT = materials(); objs = S.build('decor', MAT) + D.build('socle', MAT); [objs.extend(A.build(n, MAT)) for n, A in SEG.items()]
for i, (n, f) in enumerate(MODELES.items()):
    A = Atelier(40 + i); f(A)
    for o in A.build(n, MAT):
        o.location = (900 + i * 12, 0, 0); objs.append(o)
        for x, y, z, ry, s in INST.get(n, ()): c = bpy.data.objects.new('copie', o.data); c.location = (x, -z, y); c.rotation_euler = (0, 0, ry); c.scale = (s, s, s); bpy.context.scene.collection.objects.link(c)
log('sommets', sum(len(o.data.vertices) for o in objs), {k: len(v) for k, v in INST.items()})
Sc = cycles(48); W = bpy.data.worlds.new('ciel'); Sc.world = W; W.use_nodes = True; bg = W.node_tree.nodes['Background']; bg.inputs[1].default_value = 1.1
# Lumière du vide : claire au-dessus, presque noire en dessous, pour que le plateau flotte
nt = W.node_tree; tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange'); cr = nt.nodes.new('ShaderNodeValToRGB'); mr.inputs['From Min'].default_value = -1; e = cr.color_ramp.elements
e[0].position = .38; e[0].color = (*lin('#1c1450'), 1); e[1].position = .62; e[1].color = (*lin('#dcd8ff'), 1); nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], mr.inputs['Value']); nt.links.new(mr.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0])
MAT['lumiere'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 1.0; so = sun((15, 30, 17), '#fff0d0', 3.6)
if 'rendu' in args:
    camera((0, 11.5, 17.5), (0, -.6, 0), 42, (1280, 720)); Sc.render.filepath = os.path.join(HERE, 'rendus', 'bousculade.png'); bpy.ops.render.render(write_still=True); log('rendu')
if 'cuire' in args:
    for m in MAT.values():
        n = m.node_tree.nodes['Principled BSDF'].inputs['Normal']; [m.node_tree.links.remove(l) for l in list(n.links)]
    lum = MAT['lumiere'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength']; so.hide_render = True; cuire(objs, 'jourA', ('DIRECT', 'INDIRECT'), 256); so.hide_render = False; bg.inputs[1].default_value = 0; lum.default_value = 0; cuire(objs, 'jourB', ('INDIRECT',), 256)
    for o in objs:
        if 'lumiere' in o.name: continue
        me = o.data; me.color_attributes.new('jour', 'FLOAT_COLOR', 'POINT'); c = combler(me, lire(me, 'jourA') + lire(me, 'jourB')); me.color_attributes['jour'].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
    r = lambda v: round(float(v), 3); exporter(objs, os.path.join(HERE, '..', 'public', 'brume3d', 'bousculade'), ('jour',), nom=lambda o: o.name.rsplit('_', 1)[0], extra=dict(copies={n: [[*(r(v) for v in p), 0, 0, 0] for p in L] for n, L in INST.items()})); log('exporté')

