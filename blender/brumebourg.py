# Toute l'île de Brumebourg, style pâte à modeler. Les quartiers sont dans blender/brumebourg/.
# blender -b --factory-startup --python brumebourg.py -- [rendu=vue1,vue2] [nuit] [cuire] [zones=moulin,sol] [vite]
#   rendu : images de contrôle dans blender/rendus ; cuire : lumière et export vers public/brume3d ; zones : ne recuire que ces paquets.
import sys, os; sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), 'brumebourg')]
from socle import *
import socle, importlib, base64, re, ancien
sys.path.insert(0, os.path.join(HERE, 'brumebourg')) # avant blender/ : phare.py y est aussi le nom d'une arène
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]; opt = dict(a.split('=') if '=' in a else (a, '') for a in args)
bpy.ops.wm.read_factory_settings(use_empty=True)
W = Monde(); QUARTIERS = ['phare', 'cimetiere', 'village', 'bois', 'manoir', 'etang', 'colline', 'moulin', 'potager', 'quai']; mods = {}
for q in QUARTIERS:
    if os.path.exists(os.path.join(HERE, 'brumebourg', f'{q}.py')): mods[q] = importlib.import_module(q)
[m.relief() for m in mods.values() if hasattr(m, 'relief')]; monte(); log('relief'); chemins(W); log('chemins')
for q in QUARTIERS: W.z = q; (mods[q].construire if q in mods else getattr(ancien, q + '_'))(W); log(q)
W.z = 'nature'; import nature; nature.construire(W); [m.apres(W) for m in mods.values() if hasattr(m, 'apres')]; terrain(W); log('terrain')
LAMPES = [l for A in W.at.values() for l in A.lights]; MAT = materials(); objs = {}
for k, A in W.at.items(): z = 'sol' if k[0] in ('terre', 'sol') else k[0]; objs.setdefault(z, []).extend(o for o in A.build('-'.join(map(str, k)), MAT) if len(o.data.polygons))
tri = lambda o: len(o.data.loops) - 2 * len(o.data.polygons); log('triangles', {z: sum(map(tri, L)) for z, L in objs.items()}, 'copies', {k: len(v) for k, v in W.inst.items()})
# Modèles : rangés loin de l'île, sur un rond d'herbe, pour recevoir leur propre lumière
protos = []; G = Atelier(9); Sc = bpy.context.scene; ncop = 0
for i, (n, f) in enumerate(W.modeles.items()):
    A = Atelier(40 + i); f(A); px = 600 + i * 40; mob = n in W.mobiles
    if not mob: G.lathe('uni', [(7, 0), (.0005, 0)], 24, (px, -.02, 0), '#6fcf52', jit=0)
    for o in A.build(n, MAT):
        o.location = (px, 0, 0); protos.append(o)
        for x, y, z, ry, s in W.inst.get(n, W.mobiles.get(n, ())): c = bpy.data.objects.new('copie', o.data); c.location = (x, -z, y); c.rotation_euler = (0, 0, ry); c.scale = (s, s, s); Sc.collection.objects.link(c); ncop += tri(o)
G.build('ronds', MAT); log('triangles des copies', ncop, 'modèles', {o.name: tri(o) for o in protos})
def relever(c): l = c.mean(1); return c + np.maximum(0, .5 * np.median(l) - l)[:, None] # pas de points noirs sous les feuilles
def nappe(nom, x, z, rx, rz, y, c): bpy.ops.mesh.primitive_plane_add(size=2); o = bpy.context.object; o.scale = (rx, rz, 1); o.location = (x, -z, y); w = bpy.data.materials.new(nom); w.use_nodes = True; b = w.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*lin(c), 1); b.inputs['Roughness'].default_value = .1; o.data.materials.append(w)
nappe('eau', ETANG[0], ETANG[1], ETANG[2] * 1.25, ETANG[3] * 1.25, -.42, '#35c4e8'); nappe('mer', 0, 0, 300, 300, EAU, '#2aa9e0')
for o in Sc.objects:
    if o.type == 'MESH' and 'lumiere' in o.data.name: o.visible_shadow = False
cycles(int(opt.get('spp', 32 if 'vite' in opt else 96))); w = bpy.data.worlds.new('ciel'); Sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']
def ambiance(nuit):
    for o in [o for o in Sc.objects if o.type == 'LIGHT']: bpy.data.objects.remove(o)
    bg.inputs[0].default_value = (*lin('#6f78ff' if nuit else '#bcdcff'), 1); bg.inputs[1].default_value = .85 if nuit else 1.15; MAT['lumiere'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 1.7 if nuit else 1.0
    if nuit:
        for p, pw, c, r in LAMPES: l = bpy.data.lights.new('l', 'POINT'); l.energy = pw * 5; l.color = lin(c); l.shadow_soft_size = r; o = bpy.data.objects.new('l', l); o.location = (p[0], -p[2], p[1]); Sc.collection.objects.link(o)
        return sun((-17, 28, 11), '#a9b8ff', 2.3)
    return sun((15, 30, 17), '#fff0d0', 3.6)
if 'rendu' in opt:
    VUES = dict(ciel=((8, 125, 62), (8, 0, 2), 42), ile=((4, 40, 92), (6, 0, 0), 42)); [VUES.update(getattr(m, 'VUES', {})) for m in mods.values()]
    os.makedirs(os.path.join(HERE, 'rendus'), exist_ok=True); r = float(opt.get('res', 1))
    for nom in opt['rendu'].split(','):
        if nom.startswith('case'): c = cases[int(nom[4:])]; p, t, f = (c['x'], c['y'] + 10.4, c['z'] + 13.4), (c['x'], c['y'] + .8, c['z']), 42  # la vue du jeu, joueur sur cette case
        else: p, t, f = VUES[nom]
        camera(p, t, f, (int(1280 * r), int(720 * r)))
        for nuit in ((1,) if 'nuit' in opt else (0,)): ambiance(nuit); Sc.render.image_settings.file_format = 'JPEG'; Sc.render.image_settings.quality = 88; Sc.render.filepath = os.path.join(HERE, 'rendus', f'{nom}-{"nuit" if nuit else "jour"}.jpg'); bpy.ops.render.render(write_still=True); log('image', nom)
if 'cuire' in opt:
    for m in MAT.values():
        n = m.node_tree.nodes['Principled BSDF'].inputs['Normal']; [m.node_tree.links.remove(l) for l in list(n.links)]
    lum = MAT['lumiere'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength']; k = int(opt.get('ech', 24 if 'vite' in opt else 256)); objs['modeles'] = protos; choix = opt['zones'].split(',') if 'zones' in opt else list(objs); tous = [o for z in choix for o in objs[z]]; tout = reunir(tous); log('réuni', len(tout[1]), 'objets')
    for nuit, nom in ((True, 'nuit'), (False, 'jour')):
        so = ambiance(nuit); so.hide_render = True; cuire_reuni(tout, nom + 'A', ('DIRECT', 'INDIRECT'), k); so.hide_render = False
        for o in [o for o in Sc.objects if o.type == 'LIGHT' and o != so]: bpy.data.objects.remove(o)
        bg.inputs[1].default_value = 0; e = lum.default_value; lum.default_value = 0; cuire_reuni(tout, nom + 'B', ('INDIRECT',), k); lum.default_value = e
        for o in tous:
            if 'lumiere' in o.name: continue
            me = o.data; me.color_attributes.new(nom, 'FLOAT_COLOR', 'POINT'); c = combler(me, lire(me, nom + 'A') + lire(me, nom + 'B')); c = relever(c) if o in protos else c; me.color_attributes[nom].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
        log('cuit', nom)
    LP = np.array([p for p, *_ in LAMPES]); LC = np.array([lin(c) * w for _, w, c, _ in LAMPES]); r = lambda v: round(float(v), 3)
    def lueur(x, y, z): d2 = ((LP - (x, y + 1, z)) ** 2).sum(1) + 1.5; return [r(v) for v in np.minimum(1.4, (LC * (5 / (4 * PI * PI * d2) * .55)[:, None]).sum(0))]
    dst = os.path.join(HERE, '..', 'public', 'brume3d')
    for z in choix: exporter(objs[z], os.path.join(dst, f'carte-{z}'), ('nuit', 'jour'), nom=lambda o: re.sub(r'\.\d+$', '', o.name).rsplit('_', 1)[0])
    cg = socle.COTE[::2, ::2]; oct = np.clip((cg + 16) / 24 * 255, 0, 255).astype(np.uint8)
    json.dump(dict(paquets=list(objs), copies={n: [[r(x), r(y), r(z), r(ry), r(s), *lueur(x, y, z)] for x, y, z, ry, s in L] for n, L in W.inst.items()}, mobiles={n: [[*m, *lueur(*m[:3])] for m in L] for n, L in W.mobiles.items()}, ancres=W.ancres, lampes=[[*(r(v) for v in p), r(pw), c] for p, pw, c, _ in LAMPES], etang=ETANG, eau=EAU,
        cote=dict(x=float(GX[0]), z=float(GZ[0]), pas=1.0, w=oct.shape[1], h=oct.shape[0], d=base64.b64encode(oct.tobytes()).decode())), open(os.path.join(dst, 'carte.json'), 'w'), separators=(',', ':'), default=float)
    if 'textures' in opt: textures_web(dst)
    log('exporté')
