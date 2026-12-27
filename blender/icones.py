# Icônes en pâte à modeler : objets, étoile, pièce, dés. Une petite image transparente par icône.
# blender -b --factory-startup --python icones.py [-- nom nom ...]
# « -- bureau » fait seulement l'icône du raccourci Windows, bureau.png, à convertir avec outils/icone-bureau.py
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from doux import *
from mathutils import Matrix, Euler
seuls = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
DST = os.path.join(HERE, '..', 'public', 'icones'); os.makedirs(DST, exist_ok=True)
ENCRE, JAUNE, CORAIL, CIEL = '#3b2f7a', '#ffce3a', '#ff6b5e', '#4fc3ff'
T = lambda A, pts, r, c, n=16, k=8: A.tube('uni', pts, r, n, k, c, jit=0)
B = lambda A, r, p, c, s=(1, 1, 1), n=32: A.ball('uni', r, p, s, n, tint=c, jit=0)
def anneau(A, R, r, c, p=(0, 0, 0), rx=PI / 2, n=48): A.lathe('uni', [(R + math.cos(a) * r, math.sin(a) * r) for a in np.linspace(-PI, PI, 17)], n, p, c, r=(rx, 0, 0), jit=0)
def galette(A, pts, d, c): # forme plate aux bords ronds
    A.prism('uni', pts, d, tint=c, jit=0); P = [(x, y, 0) for x, y in pts]
    for i in range(len(P)): T(A, [P[i], P[(i + 1) % len(P)]], d / 2, c, 16, 1); B(A, d / 2, P[i], c, n=16)
def etoile(R, r=.5): return [(math.sin(i * PI / 5) * R * (1 if i % 2 == 0 else r), math.cos(i * PI / 5) * R * (1 if i % 2 == 0 else r)) for i in range(10)]
PTS = {1: [(0, 0)], 2: [(-1, 1), (1, -1)], 3: [(-1, 1), (0, 0), (1, -1)], 4: [(-1, 1), (1, -1), (-1, -1), (1, 1)], 5: [(-1, 1), (1, -1), (-1, -1), (1, 1), (0, 0)], 6: [(-1, 1), (-1, 0), (-1, -1), (1, 1), (1, 0), (1, -1)]}
def cube(A, n, c, s=1.4, pip=CREME, faces=(1, 2)):
    A.box('uni', s, s, s, b=s * .2, tint=c, seg=3, jit=0); h = s / 2
    for (x, y) in PTS[n]: B(A, s * .105, (x * s * .25, y * s * .25, h), pip, (1, 1, .35), 20)
    for (x, y) in PTS[faces[0]]: B(A, s * .105, (h, x * s * .25, y * s * .25), pip, (.35, 1, 1), 20)
    for (x, y) in PTS[faces[1]]: B(A, s * .105, (x * s * .25, h, y * s * .25), pip, (1, .35, 1), 20)
def modele_etoile(): # le modèle de CapS, tel que le jeu l'affiche (outils/etoile.py) ; matière gardée d'une icône à l'autre
    D3 = os.path.join(HERE, '..', 'public', 'brume3d'); d = open(os.path.join(D3, 'etoile.bin'), 'rb').read(); n, m = np.frombuffer(d, '<u4', 2); P = np.frombuffer(d, '<i2', n * 4, 8).reshape(-1, 4)[:, :3] / 32767; U = np.frombuffer(d, '<u2', n * 2, 8 + n * 12).reshape(-1, 2) / 65535; I = np.frombuffer(d, '<u2', m, 8 + n * 16).astype(int)
    me = bpy.data.meshes.new('etoile'); me.from_pydata(P.tolist(), [], I.reshape(-1, 3).tolist()); uv = me.uv_layers.new(); uv.data.foreach_set('uv', np.stack([U[I, 0], 1 - U[I, 1]], 1).ravel()); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    N = np.frombuffer(d, 'i1', n * 4, 8 + n * 8).reshape(-1, 4)[:, :3] / 127; me.normals_split_custom_set_from_vertices(N.tolist())
    M = bpy.data.materials.new('etoile'); M.use_nodes = True; t = M.node_tree; bs = t.nodes['Principled BSDF']; c = t.nodes.new('ShaderNodeTexImage'); c.image = bpy.data.images.load(os.path.join(D3, 'etoile.webp'))
    t.links.new(c.outputs[0], bs.inputs['Base Color']); t.links.new(c.outputs[0], bs.inputs['Emission Color']); bs.inputs['Emission Strength'].default_value = .25; bs.inputs['Roughness'].default_value = .22
    me.materials.append(M); return me
POSEES = [] # étoiles à ajouter à l'icône en cours : place, taille, rotation
def etoile3d(p=(0, 0, 0), s=1, r=(0, 0, 0)): POSEES.append((p, s, r))
def eclair(A, s=1, c=JAUNE):
    with A.at((0, 0, 0), 0, s): galette(A, [(.18, 1), (-.55, -.1), (-.06, -.1), (-.2, -1), (.55, .2), (.08, .2), (.42, 1)], .26, c)
def spirale(A, c1, c2):
    for k, c in enumerate((c1, c2)): T(A, [(math.cos(a + k * PI) * (.12 + a * .115), math.sin(a + k * PI) * (.12 + a * .115), .25 - a * .05) for a in np.linspace(0, 6.6, 18)], [.12 + .01 * i if i < 12 else .24 - .035 * (i - 11) for i in range(18)], c, 16, 5)
def cle(A):
    with A.at((0, 0, 0), 0, 1, 0, -.75): anneau(A, .4, .17, JAUNE, (0, .62, 0)); T(A, [(0, .25, 0), (0, -1.05, 0)], .15, JAUNE); [T(A, [(0, y, 0), (.42, y, 0)], .13, JAUNE) for y in (-.95, -.58)]; B(A, .15, (0, .1, .1), '#ff9a3c')
def ressort(A):
    for y, c in ((-.85, CORAIL), (.85, CORAIL)): A.cyl('uni', .72, .72, .28, (0, y, 0), 40, b=.12, tint=c, jit=0)
    T(A, [(math.cos(a) * .48, -.68 + a / (TAU * 3.5) * 1.36, math.sin(a) * .48) for a in np.linspace(0, TAU * 3.5, 43)], .11, '#b9c6ff', 14, 3)
def boudeur(A):
    A.box('uni', 1.55, 1.55, 1.55, b=.32, tint='#8f7fe0', seg=3, jit=0)
    for s in (-1, 1): B(A, .2, (s * .33, .12, .76), '#ffffff', (1, 1.15, .4)); B(A, .1, (s * .29, .06, .84), ENCRE, (1, 1.15, .4)); T(A, [(s * .12, .32, .84), (s * .56, .5, .8)], .065, ENCRE)
    T(A, [(-.27, -.42, .8), (0, -.29, .84), (.27, -.42, .8)], .055, ENCRE)
def double(A):
    with A.at((-.42, .32, -.35), -.35, 1, .1): cube(A, 5, CORAIL, 1.05)
    with A.at((.42, -.36, .3), .25, 1, .1): cube(A, 2, '#4a8fff', 1.05, faces=(3, 1))
def triple(A):
    for p, c, n, a in (((0, .5, -.3), JAUNE, 1, .2), ((-.52, -.42, .1), CORAIL, 3, -.3), ((.52, -.42, .25), '#4a8fff', 5, .3)):
        with A.at(p, a, 1, .1): cube(A, n, c, .9, CREME if n != 1 else CORAIL)
def malin(A):
    cube(A, 1, '#35c46a', 1.5, faces=(2, 3)); B(A, .4, (0, 0, .78), CREME, (1, 1, .3)); anneau(A, .3, .07, CORAIL, (0, 0, .88)); B(A, .13, (0, 0, .92), CORAIL)
def souffle(A):
    etoile3d((.42, .42, .1), .82, (0, -.15, -.2))
    for y, x, c in ((-.2, -1.1, '#bfeaff'), (-.55, -.85, '#ffffff'), (-.9, -1.1, '#bfeaff')): T(A, [(x, y, .3), (x + .6, y + .08, .3), (x + 1.2, y, .3), (x + 1.65, y + .16, .3), (x + 1.5, y + .36, .3), (x + 1.3, y + .27, .3)], [.05, .11, .13, .12, .1, .07], c)
def catapulte(A):
    for s in (-1, 1): T(A, [(-.8, -.65, s * .38), (.8, -.65, s * .38)], .13, '#c98a55'); T(A, [(.35, -.6, s * .38), (-.05, .25, s * .38), (-.4, -.6, s * .38)], .1, '#c98a55'); [anneau(A, .24, .1, JAUNE, (x, -.78, s * .58)) for x in (-.55, .55)]
    T(A, [(.75, -.5, 0), (0, .1, 0), (-.7, .62, 0)], .13, JAUNE); T(A, [(0, .25, -.45), (0, .25, .45)], .1, ENCRE); A.lathe('uni', [(.0005, 0), (.26, .04), (.38, .22), (.31, .24), (.18, .1), (.0005, .08)], 28, (-.78, .62, 0), JAUNE, sub=2, r=(0, 0, .3), jit=0); B(A, .27, (-.82, .9, 0), CORAIL)
def grappin(A):
    with A.at((0, 0, 0), 0, 1, 0, -.35):
        T(A, [(0, .65, 0), (0, -.75, 0)], .15, '#aeb9f5'); anneau(A, .22, .1, JAUNE, (0, .9, 0)); T(A, [(-.35, .42, 0), (.35, .42, 0)], .11, '#aeb9f5')
        for s in (-1, 1): T(A, [(0, -.82, 0), (s * .45, -.72, 0), (s * .8, -.3, 0), (s * .86, .02, 0)], [.17, .17, .15, .04], '#aeb9f5')
        T(A, [(0, 1.0, .1), (.35, .75, .25), (.25, .1, .25), (-.2, -.1, .25), (-.25, -.5, .2)], .07, '#ff9a5c')
def mystere(A):
    with A.at((0, 0, 0), -.25, 1, 0, .1): A.box('uni', 1.4, 1.95, .22, b=.1, tint='#a76bff', seg=3, jit=0); A.box('uni', 1.14, 1.69, .1, (0, 0, .09), b=.045, tint='#c79bff', seg=3, jit=0); T(A, [(-.3, .32, .2), (-.2, .56, .2), (.08, .62, .2), (.32, .42, .2), (.22, .12, .2), (0, -.05, .2), (0, -.24, .2)], .12, CREME); B(A, .14, (0, -.56, .2), CREME)
def appeau(A):
    with A.at((0, 0, 0), 0, 1, 0, .5): A.lathe('uni', [(.0005, -1), (.16, -1), (.2, -.75), (.42, -.35), (.5, .15), (.36, .6), (.2, .85), (.0005, .9)], 32, tint='#d9914f', sub=4, jit=0); anneau(A, .46, .08, JAUNE, (0, -.2, 0), 0); B(A, .13, (0, .22, .48), ENCRE, (1, 1.2, .3)); T(A, [(0, .85, 0), (0, 1.12, 0)], .13, CREME)
    B(A, .15, (.6, .32, .3), '#4a8fff', (1.2, .9, 1)); T(A, [(.73, .34, .3), (.73, .92, .3), (1.0, .76, .3)], .06, '#4a8fff')
def gant(A):
    B(A, .66, (.02, .22, 0), CORAIL, (1.08, 1, .85)); B(A, .34, (-.52, .0, .32), CORAIL, (.8, 1.15, .9)); A.cyl('uni', .44, .5, .42, (.05, -.62, 0), 36, b=.12, tint=CREME, jit=0); anneau(A, .47, .08, JAUNE, (.05, -.45, 0), 0)
    for i in range(3): T(A, [(.02 + i * .23, .62, .45), (.04 + i * .23, .3, .6)], .035, '#c9433f')
def tourbillon(A):
    spirale(A, '#22c7b9', '#8df0e2'); anneau(A, .3, .08, CORAIL, (0, 0, .5)); B(A, .12, (0, 0, .55), CORAIL)
def jumelle(A): # Étoile x2 : un ticket de loterie avec deux étoiles
    L, H = 1.4, 1.02; arc = lambda x, y, a, b, r: [(x + math.cos(t) * r, y + math.sin(t) * r) for t in np.linspace(a, b, 9)]
    with A.at((0, 0, 0), .12, .8, 0, .16):
        def ticket(m, z, d, c): # coins ronds, une encoche au milieu de chaque petit côté
            l, h, r = L - m, H - m, .22 + m * .4; w = math.acos((m + .02) / r); bord = arc(l - .18, h - .18, 0, PI / 2, .18) + arc(-l + .18, h - .18, PI / 2, PI, .18) + arc(-L - .02, 0, w, -w, r) + arc(-l + .18, -h + .18, PI, 1.5 * PI, .18) + arc(l - .18, -h + .18, -PI / 2, 0, .18) + arc(L + .02, 0, PI + w, PI - w, r)
            with A.at((0, 0, z)): galette(A, bord, d, c)
        ticket(0, 0, .2, CORAIL); ticket(.12, .07, .12, '#7b5cf0')
        for x, y in ((-.52, -.06), (.52, .12)): etoile3d((x, y, .3), .53, (0, .12, .1))
def piece(A):
    with A.at((0, 0, 0), -.3): A.cyl('uni', 1.0, 1.0, .3, n=56, r=(PI / 2, 0, 0), b=.12, tint=JAUNE, jit=0); anneau(A, .82, .09, '#ffdc73', (0, 0, .15)); galette(A, [(x, y) for x, y in etoile(.42)], .5, '#ff9f2e')
ICONES = dict(cle=cle, ressort=ressort, boudeur=boudeur, double=double, triple=triple, malin=malin, vortex=lambda A: spirale(A, '#a76bff', '#e2c8ff'), souffle=souffle, catapulte=catapulte, grappin=grappin, mystere=mystere, appeau=appeau, gant=gant, tourbillon=tourbillon, jumelle=jumelle, comete=lambda A: etoile3d((0, -.04, 0), 1.12, (0, -.12, .08)), piece=piece, tonnerre=eclair, de=lambda A: cube(A, 5, CREME, 1.5, CORAIL))
def bureau(A): # icône du raccourci Windows : l'étoile sur une plaque violette à bord rose
    A.prism('uni', carre(1.5, .46), .5, p=(0, 0, -.45), tint='#6a3df0', jit=0)
    P = [(x, y, -.2) for x, y in carre(1.42, .42)]; M = [(1.42, 0, -.2)]; T(A, M + P + M, .17, '#ff5fa2', 14, 1)
    for x, y, r, c in ((-1.02, .98, .13, CIEL), (1.05, 1.02, .1, CREME), (1.08, -.9, .13, '#5fe0a0'), (-1.08, -.86, .1, CORAIL)): B(A, r, (x, y, -.16), c, (1, 1, .7))
def carre(h, r, n=12): return [(sx * (h - r) + math.cos(a) * r, sy * (h - r) + math.sin(a) * r) for sx, sy, a0 in ((1, 1, 0), (-1, 1, PI / 2), (-1, -1, PI), (1, -1, PI * 1.5)) for a in np.linspace(a0, a0 + PI / 2, n)]
if seuls == ['bureau']: ICONES = dict(bureau=lambda A: (bureau(A), etoile3d((0, -.03, .35), 1.36, (0, -.1, .08))))
bpy.ops.wm.read_factory_settings(use_empty=True); MAT = materials(); S = cycles(96); W = bpy.data.worlds.new('ciel'); S.world = W; W.use_nodes = True; bg = W.node_tree.nodes['Background']; bg.inputs[0].default_value = (*lin('#e6e4ff'), 1); bg.inputs[1].default_value = 1.0
sun((-3, 6, 6), '#fff2dc', 3.1, .4); camera((1.35, 1.5, 7), (0, 0, 0), 18.2, (192, 192)); S.render.film_transparent = True; S.render.image_settings.file_format = 'WEBP'; S.render.image_settings.color_mode = 'RGBA'; S.render.image_settings.quality = 88
if 'bureau' in ICONES: DST = HERE; S.render.resolution_x = S.render.resolution_y = 512; S.render.image_settings.file_format = 'PNG'; S.camera.location = (.45, -10.5, .55); S.camera.rotation_euler = (Vector((0, 0, 0)) - S.camera.location).to_track_quat('-Z', 'Y').to_euler()
for n, f in ICONES.items():
    if seuls and n not in seuls: continue
    POSEES.clear()
    S.camera.data.angle = math.radians(18.8 if n == 'bureau' else 21.5 if n in ('souffle', 'catapulte', 'jumelle') else 19 if n in ('comete', 'grappin') else 18.2); A = Atelier(4); f(A); os_ = list(A.build(n, MAT)) if n != 'comete' else []
    for p, k, r in POSEES: ETOILE = globals().get('ETOILE') or modele_etoile(); o = bpy.data.objects.new('etoile', ETOILE); o.matrix_world = Matrix.Rotation(PI / 2, 4, 'X') @ Matrix.LocRotScale(Vector(p), Euler(r), Vector((k, k, k))); S.collection.objects.link(o); os_.append(o)
    S.render.filepath = os.path.join(DST, n + ('.png' if n == 'bureau' else '.webp')); bpy.ops.render.render(write_still=True); [bpy.data.objects.remove(o) for o in os_]
if 'bureau' in ICONES: sys.exit()
# Planche de contrôle et vignette du plateau
noms = list(ICONES); K = 192; P = np.zeros((K * 4, K * 5, 4), np.float32); P[:] = (.95, .88, .75, 1)
for i, n in enumerate(noms):
    im = bpy.data.images.load(os.path.join(DST, n + '.webp')); a = np.empty(K * K * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(K, K, 4); y, x = (3 - i // 5) * K, (i % 5) * K; q = P[y:y + K, x:x + K]; q[..., :3] = q[..., :3] * (1 - a[..., 3:]) + a[..., :3] * a[..., 3:]
o = bpy.data.images.new('planche', K * 5, K * 4); o.pixels.foreach_set(P.ravel()); o.filepath_raw = os.path.join(HERE, 'rendus', 'icones.png'); o.file_format = 'PNG'; o.save()
v = bpy.data.images.load(os.path.join(HERE, 'rendus', 'ensemble-jour.png')); a = np.empty(1600 * 900 * 4, np.float32); v.pixels.foreach_get(a); a = a.reshape(900, 1600, 4).reshape(225, 4, 400, 4, 4).mean((1, 3)); v = bpy.data.images.new('vignette', 400, 225); v.pixels.foreach_set(a.ravel()); v.filepath_raw = os.path.join(DST, 'carte-brumebourg.webp'); v.file_format = 'WEBP'; v.save(quality=84); print('ICONES OK')
