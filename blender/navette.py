# La navette de Brumebourg : le bateau qui amène les joueurs au début de la partie (public/js/voyage.js).
# blender -b --factory-startup --python navette.py -- [rendu] [cuire] [ech=64]
#   proue vers +x, ligne d'eau à 0,55, pont des passagers à 1,28 (places : public/js/voyage.js)
import sys, os; ICI = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.path.join(ICI, 'brumebourg')]
from socle import *
import quai as Q
from moulin import tube, poutre
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]; opt = dict(a.split('=') if '=' in a else (a, '') for a in args)
bpy.ops.wm.read_factory_settings(use_empty=True)
ROSE2, JAUNE, BLEU2, VERT2 = '#ff6fa0', '#ffc02e', '#4fb4ff', '#62cf5a'; FETE = (ROSE2, JAUNE, BLEU2, VERT2); L, B, H, PONT = 10.4, 4.9, 1.75, 1.28
demi = lambda x, k=1.: abs(Q.forme(L, B, H, (x + L / 2) / L, .9)[2]) * k
haut = lambda x: Q.forme(L, B, H, min(.99, (x + L / 2) / L), .999)[1]

def etoile(A, p, R, e, c=OR, ry=0, rx=0):
    """étoile dodue, comme celle qu'on gagne"""
    with A.at(p, ry, 1, rx):
        n = 40; m = 7; f = lambda u, v, s: (lambda a, r: (math.sin(a) * r, math.cos(a) * r, s * e * (1 - v ** 2.6) ** .6))(u * TAU, v * R * (.74 + .26 * math.cos(u * TAU * 5)))
        [A.grid('uni', lambda u, v, s=s: f(u, v, s), n, m, c, jit=0, flip=s < 0, closed=False) for s in (1, -1)]
def valise(A, p, d, c, ry=0, rz=0):
    with A.at(p, ry, 1, 0, rz):
        w, h, k = d; A.box('uni', w, h, k, (0, h / 2, 0), b=.1, seg=3, tint=c, jit=0); [A.box('uni', .1, h + .03, k + .03, (s * w * .28, h / 2, 0), b=.03, seg=2, tint='#8a4f38', jit=0) for s in (-1, 1)]
        A.tube('uni', [(-.16, h - .01, 0), (-.13, h + .13, 0), (.13, h + .13, 0), (.16, h - .01, 0)], .04, 8, 4, '#5b3b52', jit=0); [A.ball('uni', .05, (s * w * .28, h * .62, k / 2 + .02), n=8, tint=OR, jit=0) for s in (-1, 1)]
def navette(A):
    Q.coque(A, L, B, H, '#f0604a', '#fff8ea', '#3a6fb8', pont=None or '#e3b077')
    # pont des passagers, en lattes
    n = 15
    for i in range(n):
        z0, z1 = ((i + t) / n * 2 - 1 for t in (.03, .97)); A.grid('uni', lambda u, v, a=z0, b=z1: (mix(-L / 2 + .12, L / 2 - .75, u), PONT + .012 * (i % 2), mix(a, b, v) * demi(mix(-L / 2 + .12, L / 2 - .75, u), .955)), 26, 1, ('#e9bd86', '#dba66c', '#e3b27a')[i % 3], jit=0, flip=True)
    # liston crème et défenses
    for s in (-1, 1):
        P = [Q.forme(L, B, H, u, .5 + s * .40) for u in np.linspace(.02, .95, 16)]; Q.boudin(A, [(x, y, z * 1.02) for x, y, z in P], .095, JAUNE, 2)
        for x in (-3.5, -1.7, .1, 1.9): Q.anneau(A, .31, .125, (x, 1.12, s * (demi(x) + .17)), NOIR, (PI / 2, 0, 0), 16); tube(A, (x, 1.35, s * (demi(x) + .14)), (x, haut(x) + .04, s * demi(x)), .03, CREME, 6)
        for x in (-2.6, -.8, 1.0): A.lathe('uni', [(.0005, .06), (.2, .06), (.2, 0), (.28, 0), (.28, .1), (.2, .13)], 18, (x, .98, s * (demi(x) + .02)), OR, r=(s * PI / 2, 0, 0), jit=0); A.ball('lumiere', .19, (x, .98, s * (demi(x) + .045)), (1, 1, .3), 14, tint='#8fe0ff', jit=0)
        # yeux de proue
        ex, ey = 3.7, 1.72; v = next(v for v in np.linspace(.5, 1, 200) if Q.forme(L, B, H, (ex + L / 2) / L, v)[1] > ey); ex, ey, ez = Q.forme(L, B, H, (ex + L / 2) / L, v)
        A.ball('uni', .3, (ex, ey, s * ez), (1, 1.15, .62), 20, (0, s * .62, 0), tint='#ffffff', jit=0); A.ball('uni', .165, (ex + .1, ey, s * (ez + .13)), (1, 1.15, .5), 16, (0, s * .62, 0), tint='#241c3c', jit=0); A.ball('uni', .055, (ex + .13, ey + .09, s * (ez + .215)), n=10, tint='#ffffff', jit=0)
        Q.bouee_mur(A, (-3.2, 1.52, s * (demi(-3.2) + .1)), 0, '#ff6f5e', .33)
    # étrave
    P = [Q.forme(L, B, H, .992, v) for v in np.linspace(.5, .995, 9)]; Q.boudin(A, [(x + .02, y, 0) for x, y, z in P], .2, '#fff8ea', 4)
    # étoile de proue
    x, y, _ = Q.forme(L, B, H, .992, .5); y = haut(4.9); tube(A, (4.75, y - .25, 0), (5.35, y + .5, 0), .12, BOISF, 10); etoile(A, (5.4, y + .92, 0), .62, .24, ry=PI / 2); A.light((5.4, y + .9, 0), 12)
    # dunette : estrade du capitaine, barre, toit rayé
    A.box('uni', 1.9, .5, 3.3, (-4.0, PONT + .2, 0), b=.12, seg=3, tint='#fff8ea', jit=0); A.box('uni', 2.0, .1, 3.4, (-4.0, PONT + .47, 0), b=.05, seg=2, tint='#c98a55', jit=0); A.box('uni', .5, .22, 1.2, (-2.86, PONT + .1, 0), b=.06, seg=2, tint='#e3b077', jit=0)
    y = PONT + .5; A.lathe('uni', [(.0005, 0), (.26, 0), (.24, .1), (.13, .2), (.12, .95), (.0005, 1.0)], 18, (-3.2, y, 0), '#3a6fb8', sub=1, jit=0)
    P = [(-4.8, 1.45), (-4.8, -1.45), (-3.15, 1.45), (-3.15, -1.45)]; T = y + 2.45
    for a, b in P: poutre(A, (a, y, b), (a, T, b), .13); A.ball('uni', .1, (a, y + 1.15, b), n=10, tint=OR, jit=0)
    N = 8
    for i in range(N): # toit de toile bombé, à festons
        z0, z1 = (mix(-1.9, 1.9, (i + t) / N) for t in (0, 1)); c = ('#ffffff', '#f0604a')[i % 2]; g = lambda u, v, a=z0, b=z1: (mix(-5.3, -2.65, u), T + .5 * (1 - (mix(a, b, v) / 1.9) ** 2) ** .7 - .02 + .12 * math.sin(u * PI), mix(a, b, v)); A.grid('uni', g, 10, 5, c, jit=0, flip=True); A.grid('uni', lambda u, v: tuple(np.array(g(u, v)) - (0, .1, 0)), 10, 5, fonce(c, .85), jit=0)
        for xx in (-5.3, -2.65): A.ball('uni', .25, (xx, T + .5 * (1 - (((z0 + z1) / 2) / 1.9) ** 2) ** .7 - .06, (z0 + z1) / 2), (.3, 1, .95), 12, tint=c, jit=0)
    for s in (-1, 1): Q.boudin(A, [(-5.3, T - .02, s * 1.9), (-2.65, T - .02, s * 1.9)], .08, OR, 3)
    lanterne(A, (-2.72, T - .55, 0), .8, 22)
    # cheminée
    A.lathe('uni', [(.0005, 0), (.34, 0), (.34, .1), (.29, .2), (.28, 1.0)], 20, (-4.35, T + .35, -.95), '#3a6fb8', sub=1, jit=0); A.lathe('uni', [(.285, 0), (.285, .32)], 20, (-4.35, T + 1.35, -.95), '#fff8ea', jit=0); A.lathe('uni', [(.28, 0), (.3, .3), (.36, .36), (.36, .46), (.27, .48), (.2, .3)], 20, (-4.35, T + 1.67, -.95), '#f0604a', jit=0)
    # mât, étoile et guirlande de fanions
    mx = -2.35; poutre(A, (mx, PONT, 1.75), (mx, 6.2, 1.75), .17); poutre(A, (mx, PONT, -1.75), (mx, 6.2, -1.75), .17); tube(A, (mx, 6.0, -1.9), (mx, 6.0, 1.9), .1, '#c98a55', 10); etoile(A, (mx, 6.55, 0), .5, .2, ry=PI / 2); [A.ball('uni', .16, (mx, 6.32, s * 1.75), n=14, tint=OR, jit=0) for s in (-1, 1)]
    for s in (-1, 1):
        a, b = np.array((mx, 6.0, s * 1.75)), np.array((5.2, haut(4.9) + .2, s * .12)); f = lambda k: a + (b - a) * k - np.array((0, .75 * math.sin(k * PI), 0)); A.tube('uni', [tuple(f(k)) for k in np.linspace(0, 1, 12)], .028, 6, 2, CREME, jit=0)
        for i in range(13): p = f((i + .8) / 14); A.prism('uni', [(-.19, .02), (.19, .02), (0, -.42)], .035, tuple(p), (0, 0, -.5), tint=FETE[(i + s) % 4], jit=0)
        f2 = lambda k: np.array((mx + (-5.1 - mx) * k, 6.0 + (2.0 - 6.0) * k - .3 * math.sin(k * PI), s * 1.75)); A.tube('uni', [tuple(f2(k)) for k in np.linspace(0, 1, 7)], .028, 6, 2, CREME, jit=0)
    f = lambda k: np.array((mx, 6.0 - .55 * math.sin(k * PI), mix(-1.75, 1.75, k))); A.tube('uni', [tuple(f(k)) for k in np.linspace(0, 1, 8)], .028, 6, 2, CREME, jit=0); [A.ball('lumiere', .12, tuple(f((i + .5) / 7) - (0, .16, 0)), n=12, tint=('#ffe08a', '#ff9bc0', '#8fe0ff')[i % 3], jit=0) for i in range(7)]
    # bagages et cordage, devant la dunette
    valise(A, (-1.75, PONT, 1.15), (.95, .42, .62), '#25b9b0', .15); valise(A, (-1.72, PONT + .43, 1.15), (.78, .36, .52), ROSE2, -.12); valise(A, (-1.78, PONT + .8, 1.12), (.58, .3, .42), JAUNE, .3); valise(A, (-1.75, PONT, -1.2), (.85, .5, .55), PRUNE, -.2); valise(A, (-1.7, PONT + .51, -1.2), (.7, .34, .46), BLEU2, .25); A.box('uni', .95, .42, 1.0, (3.3, PONT + .2, 0), b=.1, seg=3, tint='#fff8ea', jit=0); A.box('uni', 1.03, .1, 1.08, (3.3, PONT + .42, 0), b=.045, seg=2, tint='#c98a55', jit=0)
def barre(A): # la roue, tournée vers l'arrière ; axe x
    Q.anneau(A, .42, .055, (0, 0, 0), '#c98a55', (0, 0, PI / 2), 24); A.ball('uni', .12, (0, 0, 0), n=12, tint=OR, jit=0)
    for i in range(4): a = i * PI / 4; d = np.array((0, math.sin(a), math.cos(a))) * .6; tube(A, tuple(-d), tuple(d), .035, '#a8643c', 7); [A.ball('uni', .06, tuple(d * s), n=8, tint='#8a4f38', jit=0) for s in (-1, 1)]
def fanion(A): # pavillon, attaché à gauche ; il flotte dans le jeu
    A.grid('uni', lambda u, v: (-u * 1.5, (v - .5) * .9 * (1 - .35 * u), .06 * math.sin(u * 7)), 14, 6, '#ff6fa0', jit=0); A.grid('uni', lambda u, v: (-u * 1.5, (v - .5) * .9 * (1 - .35 * u), .06 * math.sin(u * 7) - .03), 14, 6, '#ff6fa0', jit=0, flip=True); etoile(A, (-.55, 0, .03), .24, .07)

Sc = bpy.context.scene; MAT = materials(); objs = []; LAMPES = []
for i, (n, f) in enumerate(dict(navette=navette, barre=barre, fanion=fanion).items()):
    A = Atelier(40 + i); f(A); px = i * 60
    for o in A.build(n, MAT): o.location = (px, 0, 0); objs.append(o)
    LAMPES += [((p[0] + px, p[1], p[2]), w, c, r) for p, w, c, r in A.lights]
print({o.name: len(o.data.loops) - 2 * len(o.data.polygons) for o in objs}, flush=True)
bpy.ops.mesh.primitive_plane_add(size=2); mer = bpy.context.object; mer.scale = (300, 300, 1); mer.location = (0, 0, .55); w = bpy.data.materials.new('mer'); w.use_nodes = True; b = w.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*lin('#2aa9e0'), 1); b.inputs['Roughness'].default_value = .1; mer.data.materials.append(w)
for o in objs:
    if 'lumiere' in o.data.name: o.visible_shadow = False
cycles(24); w = bpy.data.worlds.new('ciel'); Sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']
def ambiance(nuit):
    for o in [o for o in Sc.objects if o.type == 'LIGHT']: bpy.data.objects.remove(o)
    bg.inputs[0].default_value = (*lin('#6f78ff' if nuit else '#bcdcff'), 1); bg.inputs[1].default_value = .85 if nuit else 1.15; MAT['lumiere'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 1.7 if nuit else 1.0
    if nuit:
        for p, pw, c, r in LAMPES: l = bpy.data.lights.new('l', 'POINT'); l.energy = pw * 5; l.color = lin(c); l.shadow_soft_size = r; o = bpy.data.objects.new('l', l); o.location = (p[0], -p[2], p[1]); Sc.collection.objects.link(o)
        return sun((-17, 28, 11), '#a9b8ff', 2.3)
    return sun((15, 30, 17), '#fff0d0', 3.6)
if 'rendu' in opt:
    ambiance(0)
    for nom, p, t in (('cote', (9, 6.5, 13), (0, 2.4, 0)), ('dos', (-12, 7, 7), (0, 2.2, 0)), ('face', (13, 4.5, 3), (0, 2.4, 0))): camera(p, t, 40, (960, 600)); Sc.render.image_settings.file_format = 'JPEG'; Sc.render.filepath = f'/tmp/w/o/nav-{nom}.jpg'; bpy.ops.render.render(write_still=True)
if 'cuire' in opt:
    mer.hide_render = False; k = int(opt.get('ech', 64))
    for m in MAT.values():
        n = m.node_tree.nodes['Principled BSDF'].inputs['Normal']; [m.node_tree.links.remove(l) for l in list(n.links)]
    lum = MAT['lumiere'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength']; tout = reunir(objs)
    for nuit, nom in ((True, 'nuit'), (False, 'jour')):
        so = ambiance(nuit); so.hide_render = True; cuire_reuni(tout, nom + 'A', ('DIRECT', 'INDIRECT'), k); so.hide_render = False
        for o in [o for o in Sc.objects if o.type == 'LIGHT' and o != so]: bpy.data.objects.remove(o)
        bg.inputs[1].default_value = 0; e = lum.default_value; lum.default_value = 0; cuire_reuni(tout, nom + 'B', ('INDIRECT',), k); lum.default_value = e
        for o in objs:
            if 'lumiere' in o.name: continue
            me = o.data; me.color_attributes.new(nom, 'FLOAT_COLOR', 'POINT'); c = combler(me, lire(me, nom + 'A') + lire(me, nom + 'B')); l = c.mean(1); c = c + np.maximum(0, .5 * np.median(l) - l)[:, None]; me.color_attributes[nom].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
    exporter(objs, os.path.join(ICI, '..', 'public', 'brume3d', 'navette'), ('nuit', 'jour'), nom=lambda o: o.data.name.rsplit('_', 1)[0])
