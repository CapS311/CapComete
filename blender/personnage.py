# Personnage humain original, découpé en membres pour l'animation du jeu. Pivots identiques à people.js.
# blender -b --factory-startup --python personnage.py -- [rendu]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from atelier import *
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
bpy.ops.wm.read_factory_settings(use_empty=True); MAT = materials(False); S = cycles(96); OBJ = {}
def fondre(nom, fn, voxel=.016, lisse=8, tris=3000, col=None):
    """assemble des formes simples puis les fond en une seule surface douce"""
    A = Atelier(3); fn(A); o = A.build(nom, MAT)[0]; bpy.context.view_layer.objects.active = o; o.select_set(True)
    me = o.data; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0008); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel; m = o.modifiers.new('s', 'SMOOTH'); m.factor = .5; m.iterations = lisse; m = o.modifiers.new('d', 'DECIMATE'); m.ratio = 1
    dg = bpy.context.evaluated_depsgraph_get(); n = sum(len(p.vertices) - 2 for p in o.evaluated_get(dg).data.polygons); m.ratio = min(1, tris / max(1, n)); dg.update(); me2 = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data = me2; me2.polygons.foreach_set('use_smooth', [True] * len(me2.polygons))
    for a in list(me2.color_attributes): me2.color_attributes.remove(a)
    a = me2.color_attributes.new('teinte', 'FLOAT_COLOR', 'POINT'); c = [(*(lin(col(v.co.x, v.co.z, -v.co.y)) if col else (1, 1, 1)), 1) for v in me2.vertices]; a.data.foreach_set('color', np.array(c, np.float32).ravel()); o.name = nom; OBJ[nom] = o; return o
def brut(nom, fn):
    A = Atelier(4); fn(A)
    for o in A.build(nom, MAT): o.name = nom if len(A.parts) == 1 else nom; OBJ[nom] = o
B = lambda A, r, p, s=(1, 1, 1), rot=(0, 0, 0): A.ball('uni', r, p, s, 28, rot, jit=0)
g = lambda v: (v, v, v)
# --- Tête (centre 0,0,0 ; le jeu la pose à 1,42) ---
def tete(A):
    B(A, .335, (0, .05, -.015), (1, 1, .98)); B(A, .27, (0, -.09, .045), (1.06, .86, .95)); [B(A, .13, (s * .15, -.1, .185), (1, .9, .8)) for s in (-1, 1)]; B(A, .1, (0, -.235, .16), (1.3, .7, .9)); B(A, .05, (0, -.045, .345), (1, .9, 1)); B(A, .1, (0, -.3, -.02), (1, 1.3, 1))
    for s in (-1, 1): B(A, .085, (s * .335, -.02, -.01), (.5, 1.05, .8), (0, s * .25, 0))
def peau(x, y, z):
    k = max(math.exp(-((abs(x) - .185) ** 2 + (y + .115) ** 2) / .0048) * (z > .1), .75 * math.exp(-(x * x + (y + .05) ** 2 + (z - .37) ** 2) / .003), .6 * (abs(x) > .32)); return [1, 1 - .30 * k, 1 - .27 * k]
fondre('tete.skin', tete, .014, 7, 5200, lambda x, y, z: np.array(peau(x, y, z)))
def visage(A):
    for s in (-1, 1):
        with A.at((s * .122, .035, .287), s * .26, 1, -.05):
            A.ball('uni', .086, (0, 0, 0), (.84, 1.24, .42), 24, tint='#ffffff', jit=0); A.ball('uni', .042, (-s * .008, -.004, .0318), (.88, 1.25, .32), 18, tint='#10131f', jit=0); A.ball('uni', .019, (-s * .008 + .018, .034, .0405), (1, 1.1, .4), 10, tint='#ffffff', jit=0); A.ball('uni', .008, (-s * .008 - .016, -.03, .0405), (1, 1, .4), 8, tint='#d6ecff', jit=0)
            A.tube('uni', [(-.074, .055, .02), (-.047, .095, .028), (0, .112, .032), (.047, .095, .028), (.074, .055, .02)], [.007, .013, .015, .013, .007], 8, 5, '#2a1a1c', jit=0)
    A.tube('uni', [(-.085, -.137, .312), (-.045, -.163, .33), (0, -.172, .336), (.045, -.163, .33), (.085, -.137, .312)], [.005, .0105, .012, .0105, .005], 8, 5, '#8e3438', jit=0)
brut('tete.fixe', visage)
def iris(A):
    for s in (-1, 1):
        with A.at((s * .122, .035, .287), s * .26, 1, -.05): A.ball('uni', .062, (-s * .008, -.004, .0205), (.88, 1.24, .34), 22, tint='#ffffff', jit=0)
brut('tete.iris', iris)
brut('tete.sourcils', lambda A: [A.tube('uni', [(s * .066, .2, .312), (s * .125, .22, .296), (s * .188, .195, .264)], [.02, .026, .014], 10, 5, '#e6e6e6', jit=0) for s in (-1, 1)])
# --- Coiffures ---
def calotte(A, r=.352, y=.075, z=-.045): B(A, r, (0, y, z), (1.02, 1, 1.0))
def meche(A, pts, r): A.tube('uni', pts, r, 12, 6, jit=0)
def masque(nom, fn, tris=3000, voxel=.015, lisse=9):
    o = fondre('tete.' + nom, fn, voxel, lisse, tris, lambda x, y, z: g(.84 + .2 * ss(-.2, .4, y))); return o
def court(A):
    calotte(A, .345, .09, -.06)
    for i in range(6): a = -1.2 + i * .48; meche(A, [(math.sin(a) * .1 - .04, .375, -.05), (math.sin(a) * .23 + .02, .325, math.cos(a) * .235), (math.sin(a) * .335 + .045, .2 + .03 * math.sin(i * 2.3), math.cos(a) * .325)], [.11, .115, .04])
    for i in range(8): a = 1.6 + i * .45; meche(A, [(math.sin(a) * .2, .32, math.cos(a) * .2 - .06), (math.sin(a) * .355, .08, math.cos(a) * .34 - .05), (math.sin(a) * .33, -.11, math.cos(a) * .32 - .05)], [.13, .12, .05])
    meche(A, [(-.05, .38, -.12), (.03, .475, -.05), (.15, .485, .04)], [.12, .09, .035])
def afro(A):
    B(A, .41, (0, .17, -.09))
    for v in np.random.default_rng(2).normal(size=(60, 3)): v /= np.linalg.norm(v); p = v * (.38, .37, .36) + (0, .18, -.09); (B(A, .125, tuple(p)) if not (p[2] > .16 and p[1] < .22) and p[1] > -.18 else 0)
def longs(A):
    calotte(A, .345, .09, -.06)
    for i in range(5): a = -1.2 + i * .6; meche(A, [(.05, .375, 0), (math.sin(a) * .22 + .02, .32, math.cos(a) * .24), (math.sin(a) * .36, .15, math.cos(a) * .325)], [.11, .125, .05])
    for i in range(9): a = 1.35 + i * .45; q = .02 * math.sin(i * 2); meche(A, [(math.sin(a) * .2, .32, math.cos(a) * .2 - .06), (math.sin(a) * .375, .05, math.cos(a) * .35 - .06), (math.sin(a) * .36, -.24, math.cos(a) * .32 - .08), (math.sin(a) * .42, -.46 + q, math.cos(a) * .35 - .1)], [.13, .135, .12, .05])
def chignon(A):
    calotte(A, .345, .09, -.06); B(A, .185, (0, .49, -.14)); A.lathe('uni', [(.09, -.03), (.125, 0), (.09, .03), (.07, 0), (.09, -.03)], 18, (0, .38, -.115), r=(-.3, 0, 0))
    for i in range(10): a = i / 10 * TAU; f = math.cos(a) > .3; meche(A, [(math.sin(a) * .33, .19 if f else -.08, math.cos(a) * .325 - .02), (math.sin(a) * .29, .3, math.cos(a) * .27 - .06), (math.sin(a) * .08, .4, math.cos(a) * .08 - .12)], [.055, .115, .08])
    for s in (-1, 1): meche(A, [(s * .27, .2, .2), (s * .345, .05, .15), (s * .335, -.13, .15)], [.06, .05, .025])
def pics(A):
    calotte(A, .345, .09, -.06); R = np.random.default_rng(5)
    for i in range(17): t = .15 + 1.35 * math.sqrt(i / 17); a = i * 2.4; d = np.array((math.sin(t) * math.sin(a), math.cos(t), math.sin(t) * math.cos(a))); p = d * .32 + (0, .09, -.06); (meche(A, [tuple(p * .8), tuple(p + d * .08), tuple(p + d * .24 + (0, .06, .02))], [.13, .105, .028]) if not (d[2] > .45 and d[1] < .42) else 0)
for n, f in dict(court=court, afro=afro, long=longs, chignon=chignon, pics=pics).items(): masque(n, f)
# --- Buste : sweat à capuche ---
def buste(A):
    B(A, .25, (0, .9, 0), (1.04, 1, .8)); B(A, .245, (0, .72, .005), (1.05, .9, .86)); B(A, .13, (0, 1.06, 0), (1.5, .7, .95)); [B(A, .1, (s * .24, 1.0, 0)) for s in (-1, 1)]
fondre('corps.shirt', lambda A: (buste(A), A.lathe('uni', [(.2, -.045), (.255, -.05), (.272, -.02), (.272, .02), (.255, .05), (.2, .045), (.2, -.045)], 30, (0, .605, .003), s=(1.02, 1, .87), jit=0)), .014, 6, 3600, lambda x, y, z: g(.7 if .565 < y < .652 else (1.0 - .16 * ss(.14, .2, abs(x)) * 0)))
def capuche(A): A.lathe('uni', [(.13, -.05), (.2, -.055), (.235, 0), (.2, .055), (.14, .045), (.13, -.05)], 30, (0, 1.125, -.015), r=(.16, 0, 0), jit=0); B(A, .17, (0, 1.05, -.19), (1.12, .95, .55)); B(A, .08, (0, .88, -.235), (1, 1, .5))
fondre('corps.capuche', capuche, .014, 5, 2200, lambda x, y, z: g(.82))
def details(A):
    A.box('uni', .022, .24, .012, (0, .955, .207), (-.03, 0, 0), b=.004, tint='#f4ead8', jit=0); A.box('metal', .03, .05, .02, (0, 1.045, .205), b=.006, tint='#e8c25a', jit=0) if 0 else None
    for s in (-1, 1): A.tube('uni', [(s * .075, 1.1, .17), (s * .085, 1.02, .213), (s * .08, .93, .222)], .011, 8, 5, '#f7f1e4', jit=0); A.ball('uni', .018, (s * .08, .92, .223), (1, 1.4, 1), 10, tint='#f7f1e4', jit=0)
brut('corps.fixe', lambda A: [A.ball('uni', .032, (s * .07, .985, .218), (1, 1, .7), 14, tint='#fff6e4', jit=0) for s in (-1, 1)])
fondre('corps.pants', lambda A: (B(A, .235, (0, .56, 0), (1.03, .62, .84)), [B(A, .13, (s * .125, .5, 0), (1, .8, 1)) for s in (-1, 1)]), .014, 6, 1500)
# --- Bras : pivot à l'épaule --- (gauche et droite par symétrie)
fondre('bras.shirt', lambda A: (A.tube('uni', [(0, .015, 0), (0, -.1, 0), (0, -.2, .012), (0, -.31, .03)], [.1, .106, .104, .1], 18, 5, jit=0), B(A, .102, (0, .01, 0)), A.lathe('uni', [(.05, -.035), (.1, -.035), (.112, 0), (.1, .035), (.05, .03), (.05, -.03)], 20, (0, -.325, .034), r=(-.1, 0, 0), jit=0)), .011, 5, 1500, lambda x, y, z: g(.7 if y < -.292 else 1))
fondre('bras.skin', lambda A: (B(A, .083, (0, -.425, .045), (.92, 1.02, .8)), B(A, .055, (0, -.36, .036)), B(A, .092, (0, -.455, .055), (.95, .95, .85)), A.tube('uni', [(-.04, -.4, .07), (-.085, -.425, .105), (-.085, -.46, .125)], [.045, .043, .036], 12, 4, jit=0)), .009, 7, 900)
# --- Jambe : pivot à la hanche ---
fondre('jambe.pants', lambda A: (A.tube('uni', [(0, .02, 0), (0, -.12, .005), (0, -.24, .0), (0, -.33, 0)], [.13, .126, .118, .118], 18, 5, jit=0), A.lathe('uni', [(.06, -.03), (.122, -.034), (.134, 0), (.122, .034), (.06, .03), (.06, -.03)], 22, (0, -.325, 0), jit=0)), .012, 5, 1300, lambda x, y, z: g(1.35 if y < -.29 else 1))
fondre('jambe.shoe', lambda A: (B(A, .112, (0, -.405, -.01), (1, .9, 1.05)), B(A, .122, (0, -.425, .1), (1.05, .78, 1.15)), B(A, .1, (0, -.445, .03), (1.15, .6, 1.6))), .011, 5, 1300)
def semelle(A):
    n = 26; V = []; prof = [(.0, -.52), (.94, -.52), (1.0, -.505), (1.02, -.485), (.98, -.465), (.0, -.462)]
    for r, y in prof:
        for i in range(n): a = i / n * TAU; z = math.cos(a); V.append((math.sin(a) * r * (.122 + .014 * z), y + (.012 if z > .7 and y > -.5 else 0), .045 + z * r * .194))
    A.add('uni', V, [[j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i] for j in range(len(prof) - 1) for i in range(n)], '#ffffff', jit=0); [0 and A.tube('uni', [(-.05, -.375 - i * .018, .092 + i * .035), (0, -.36 - i * .018, .104 + i * .035), (.05, -.375 - i * .018, .092 + i * .035)], .0085, 6, 4, '#ffffff', jit=0) for i in range(3)]
brut('jambe.fixe', semelle)
dst = os.path.join(HERE, '..', 'public', 'brume3d'); os.makedirs(dst, exist_ok=True); exporter(list(OBJ.values()), os.path.join(dst, 'humain'))
if 'rendu' in args:
    looks = [('#f0c09a', '#6b3d24', 'court', '#e8463c', '#2f3c6e'), ('#8a5a3c', '#1d1616', 'afro', '#2f86e0', '#3a3350'), ('#f6d2b3', '#d9a441', 'long', '#2fae66', '#2c4a5e'), ('#c98d62', '#2a1c18', 'chignon', '#f2b52c', '#3b3768'), ('#e0ac80', '#20242e', 'pics', '#24b3b0', '#2f3c6e')]
    def teinte(o, c):
        o = o.copy(); o.data = o.data.copy(); m = o.data.materials[0].copy(); T = m.node_tree; b = T.nodes['Principled BSDF']; a = T.nodes['Color Attribute']; x = T.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; x.inputs[7].default_value = (*lin(c), 1); T.links.new(a.outputs[0], x.inputs[6]); T.links.new(x.outputs[2], b.inputs['Base Color']); o.data.materials[0] = m; bpy.context.scene.collection.objects.link(o)
        if c in [l[0] for l in looks]: b.inputs['Subsurface Weight'].default_value = .15; b.inputs['Subsurface Radius'].default_value = (.05, .02, .01)
        return o
    for i, (sk, ha, cut, sh, pa) in enumerate(looks):
        for n, o in OBJ.items():
            grp, k = n.split('.')
            if k in ('court', 'afro', 'long', 'chignon', 'pics') and k != cut: continue
            c = dict(skin=sk, shirt=sh, capuche=sh, poche=sh, pants=pa, iris='#3f78b5' if i % 2 == 0 else '#7a4a2a', shoe='#e9e2d6', fixe='#ffffff').get(k, ha)
            for s in ((-1, 1) if grp in ('bras', 'jambe') else (1,)):
                q = teinte(o, c); off = dict(tete=(0, 1.42, 0), corps=(0, 0, 0), bras=(s * .3, 1.0, 0), jambe=(s * .125, .52, 0))[grp]; ry = (i - 2) * -.14; M = Matrix.Translation(((i - 2) * 1.15, 0, 0)) @ Matrix.Rotation(ry, 4, 'Z') @ Matrix.Translation((off[0], -off[2], off[1])); M = M @ (Matrix.Rotation(-s * .2, 4, 'Y') if grp == 'bras' else Matrix()) @ (Matrix.Diagonal((-1, 1, 1, 1)) if s > 0 and grp == 'bras' else Matrix()); q.matrix_world = M
    for o in OBJ.values(): o.hide_render = True
    bpy.ops.mesh.primitive_plane_add(size=40); W = bpy.data.worlds.new('w'); bpy.context.scene.world = W; W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = (.35, .4, .6, 1); W.node_tree.nodes['Background'].inputs[1].default_value = .8; sun((.6, 1, 1), '#ffe6c4', 3, .2); camera((0, 1.5, 6.6), (0, .98, 0), 24); S.render.filepath = os.path.join(HERE, 'rendu-personnages.png'); bpy.ops.render.render(write_still=True)
