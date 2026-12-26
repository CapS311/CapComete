# Salon d'attente : une scène ronde posée sur une île volante, un casier par couleur, une arche ouverte sur le ciel. Style pâte à modeler.
# blender -b --factory-startup --python salon.py -- cuire   (ajouter « essai » pour une cuisson rapide)
# Repère : le dessus de la scène est à y = 0, la caméra est du côté +z. Rayon de la scène : même valeur que public/js/salon3d.js.
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'chat.py'), encoding='utf8').read().split('\nM = {}\n')[0])
R = 8.2; TONS = ('#ff6f61', '#36a6ff', '#4fd07a', '#ffc93b', '#a86bf5', '#ff9a3c', '#2fc4b8', '#ff7fb5')
clair = lambda c, k=.45: tuple(mix(lin(c), np.ones(3), k))
def rayon(r, a, y=0): return (math.sin(a) * r, y, math.cos(a) * r)

M = {}
# ---------- La scène : lattes en éventail, grande étoile au centre, bord crème et ampoules ----------
A = M['scene'] = Atelier(501)
lt(A, [(R - .1, -.14), (.0005, -.14)][::-1], '#5b48b0', n=96, sub=1)
for k, (r0, r1, n, cs) in enumerate(((2.55, 5.2, 20, ('#c9b8ff', '#b7a4f7')), (5.2, R - .15, 32, ('#ffd3e6', '#ffc0da')))):
    for i in range(n):
        a0 = i / n * TAU; da = TAU / n; w = .035
        def f(u, v):
            u = .5 - .5 * math.cos(PI * u); v = .5 - .5 * math.cos(PI * v); q = r0 + w + v * (r1 - r0 - 2 * w); g = w / q; a = a0 + g + u * (da - 2 * g); e = min(u * (da - 2 * g) * q, (1 - u) * (da - 2 * g) * q, v * (r1 - r0), (1 - v) * (r1 - r0)); return (math.sin(a) * q, -.1 * max(0, 1 - e / .1) ** 2, math.cos(a) * q)
        A.grid('uni', f, 8, 12, tint=cs[i % 2], jit=.015, flip=True)
lt(A, [(.0005, -.02), (2.3, -.02), (2.45, -.08)][::-1], '#6b57cf', n=80, sub=2)
for r in (2.5, 5.2): tore(A, r, .06, (0, -.03, 0), LAITON, 1, 96)
with A.at((0, .0, 0)): A.prism('uni', [(math.sin(i * PI / 5) * (2.05 if i % 2 == 0 else 1.05), math.cos(i * PI / 5) * (2.05 if i % 2 == 0 else 1.05)) for i in range(10)][::-1], .05, (0, 0, 0), (-PI / 2, 0, 0), tint='#ffd34f', jit=0)
lt(A, [(R - .2, -.2), (R - .15, .06), (R + .1, .16), (R + .55, .16), (R + .8, 0), (R + .8, -.6), (R + .5, -.9), (R, -1)][::-1], LAIT, n=110, sub=2); tore(A, R + .8, .11, (0, -.32, 0), LAITON, 1, 110)
for i in range(44): a = (i + .5) / 44 * TAU; A.ball('lumiere', .1, rayon(R + .34, a, .2), n=12, tint='#ffe79a' if i % 2 else '#fff6da', jit=0)
# deux marches devant
for i in range(2): lt(A, [(R + 1.0 + i * .75, -.62 - i * .5), (R + 1.45 + i * .75, -.62 - i * .5), (R + 1.6 + i * .75, -.78 - i * .5), (R + 1.6 + i * .75, -1.5 - i * .5)][::-1], ('#c9b8ff', '#ffc0da')[i], n=110, sub=2)
# ---------- L'île ----------
A = M['ile'] = Atelier(502)
lt(A, [(.0005, -.95), (11.6, -.95), (12.7, -1.1), (13.1, -1.6), (12.6, -2.1), (11.6, -2.3)][::-1], '#7fdc86', n=80, sub=3)
A.lathe('uni', [(12.2, -1.9), (11.4, -3.2), (9.2, -5.2), (8.6, -6.8), (5.4, -9.6), (3.2, -12.6), (.0005, -15)][::-1], 60, tint=ROCHE[0], sub=4, wob=.2, jit=0)
for i in range(16):
    a = i / 16 * TAU + .2; q = 11.4 + A.r.uniform(-.4, .5)
    if math.cos(a) > .55: b(A, A.r.uniform(.25, .4), rayon(q, a, -.85), '#5fcf74', (1.3, .8, 1), 16); continue
    b(A, A.r.uniform(.6, .95), rayon(q, a, -.7), ('#5fcf74', '#6fdc82', '#4fc08a')[i % 3], (1.15, .85, 1), 22)
for i in range(26): a = A.r.uniform(0, TAU); q = A.r.uniform(10.6, 12.1); fleur(A, rayon(q, a, -.98), A.r.uniform(.9, 1.4), ('#ff6fa0', '#ffd93b', '#ffffff', '#ff9a3c')[i % 4])
for a, s in ((2.35, 1.5), (-2.4, 1.7), (2.0, 1.1), (-1.95, 1.2), (2.75, 1.3), (-2.8, 1.2)): sapin(A, rayon(11.3, a, -1), s, .8)
# ---------- Les casiers : deux ailes en arc de part et d'autre de l'arche ----------
def casier(A, c, k):
    """largeur 1.36, hauteur 3.1, face à +z ; k choisit ce qui est posé dessus et si la porte est entrouverte"""
    f = '#%02x%02x%02x' % tuple(int(max(0, min(1, v)) ** (1 / 2.2) * 255) for v in lin(c) * .55); d = '#%02x%02x%02x' % tuple(int(max(0, min(1, v)) ** (1 / 2.2) * 255) for v in clair(c, .4))
    bx(A, 1.36, .24, 1.06, (0, .12, 0), INDIGO, e=.08); ouvert = k in (2, 5)
    bx(A, .14, 2.85, 1.0, (-.61, 1.66, 0), c, e=.06); bx(A, .14, 2.85, 1.0, (.61, 1.66, 0), c, e=.06); bx(A, 1.36, .16, 1.04, (0, 3.08, 0), c, e=.07); bx(A, 1.2, 2.8, .1, (0, 1.66, -.44), f, e=.03)
    P = lambda: (bx(A, 1.08, 2.6, .13, (.54, 0, 0), d, e=.06), bx(A, .86, 1.0, .06, (.54, -.62, .07), c, e=.03), [bx(A, .56, .075, .06, (.54, .78 + i * .17, .075), f, e=.03, seg=2) for i in range(3)], bx(A, .5, .3, .06, (.54, .36, .08), LAIT, e=.05), etoile(A, .1, (.54, .36, .12), LAITON, .4, n=30, m=8), bx(A, .1, .34, .14, (.94, .02, .12), LAITON, e=.05))
    if ouvert:
        with A.at((-.54, 1.66, .5), -1.95): P()
        bx(A, 1.1, .08, .85, (0, 2.3, 0), d, e=.03); tb(A, [(-.52, 2.05, 0), (.52, 2.05, 0)], .035, LAITON, 8, 1) # tringle, tenue, chaussures, casque
        bx(A, .66, .85, .26, (0, 1.42, 0), ('#ffffff', '#ffd34f')[k == 5], e=.13); [bx(A, .2, .42, .22, (s * .4, 1.62, 0), ('#ffffff', '#ffd34f')[k == 5], (0, 0, s * .45), .1) for s in (-1, 1)]; etoile(A, .17, (0, 1.5, .14), c, .3, n=30, m=8)
        [b(A, .16, (s * .24, .36, .1), CORAIL, (.9, .75, 1.6), 16) for s in (-1, 1)]; b(A, .27, (-.2, 2.58, 0), c, n=22); tore(A, .27, .05, (-.2, 2.5, 0), LAIT, 1, 24); b(A, .16, (.3, 2.5, .05), '#ff7fb5', n=16)
    else:
        with A.at((-.54, 1.66, .5)): P()
    if k == 0: # sac à dos
        b(A, .42, (0, 3.52, 0), TURQU, (1, 1, .75), 24); bx(A, .5, .32, .2, (0, 3.42, .32), LAITON, e=.1); tb(A, [(-.14, 3.92, 0), (0, 4.06, 0), (.14, 3.92, 0)], .04, TURQU, 8, 4)
    if k == 1: lt(A, [(.24, 3.16), (.26, 3.24), (.08, 3.34), (.07, 3.5), (.3, 3.7), (.36, 4.05), (.32, 4.08), (.0005, 3.85)], LAITON, n=30, sub=3); [tb(A, [(s * .32, 3.98, 0), (s * .55, 3.92, 0), (s * .46, 3.7, 0), (s * .24, 3.68, 0)], .045, LAITON, 8, 4) for s in (-1, 1)]
    if k == 3: b(A, .4, (.05, 3.55, 0), '#ffffff', n=30); [b(A, .1, (.05 + x * .34, 3.55 + y * .34, z * .34), INDIGO, n=12) for x, y, z in ((0, 0, 1.05), (.8, .35, .6), (-.8, .35, .6), (.35, -.7, .75), (-.4, .85, .5))]
    if k == 4: [bx(A, w, h, w, (x, 3.16 + h / 2, z), q, (0, ry, 0), .07) for w, h, x, z, q, ry in ((.62, .5, -.18, 0, CORAIL, .2), (.42, .36, .36, .1, PERV, -.3))]; bx(A, .12, .52, .64, (-.18, 3.41, 0), LAIT, (0, .2, 0), .03); b(A, .11, (-.24, 3.74, 0), LAIT, (1.2, .7, 1), 12); b(A, .11, (-.1, 3.74, 0), LAIT, (1.2, .7, 1), 12)
    if k == 6: visage_b(A)
    if k == 7: lt(A, [(.5, 3.17), (.52, 3.22), (.3, 3.27), (.28, 3.75), (.24, 3.82), (.0005, 3.84)], INDIGO, n=30, sub=2); tore(A, .295, .045, (0, 3.35, 0), CORAIL, 1.4, 30)
def visage_b(A): # petite peluche fantôme
    lt(A, [(.36, 3.17), (.38, 3.4), (.33, 3.75), (.18, 3.96), (.0005, 4.0)], '#ffffff', n=30, sub=3)
    with A.at((0, 3.66, 0)): visage(A, .32, .12, .055)
RC = 6.55; PAS = .222
A = M['casiers'] = Atelier(503)
for k in range(8):
    j = k if k < 4 else k - 4; s = -1 if k < 4 else 1; a = PI - s * (.36 + (j + .5) * PAS)
    with A.at(rayon(RC, a), a + PI): casier(A, TONS[k], k)
for s in (-1, 1): # socle et bancs de bout de rangée
    a = PI - s * (.36 + 4.75 * PAS)
    with A.at(rayon(RC, a), a + PI): lt(A, [(.36, 0), (.42, .1), (.3, .5), (.44, .78), (.4, .84), (.0005, .84)], LAIT, n=30, sub=3); [b(A, q, p, c, n=18) for q, p, c in ((.34, (0, 1.12, 0), '#5fcf74'), (.26, (.24, 1.34, .1), '#6fdc82'), (.26, (-.22, 1.36, .05), '#4fc08a'))]; [fleur(A, p, 1.5, c) for p, c in (((.05, 1.4, .16), '#ff6fa0'), ((.32, 1.52, .16), '#ffd93b'), ((-.26, 1.54, .16), '#ffffff'))]
# ---------- L'arche ----------
A = M['arche'] = Atelier(504)
with A.at((0, 0, -RC)):
    for s in (-1, 1): lt(A, [(.62, 0), (.66, .2), (.5, .42), (.42, .6), (.42, 3.3), (.52, 3.45), (.52, 3.7), (.0005, 3.75)], LAIT, (s * 1.95, 0, 0), 34, 2); [tore(A, .44, .07, (s * 1.95, y, 0), LAITON, 1, 34) for y in (.62, 3.3)]; [tore(A, .425, .09, (s * 1.95, y, 0), '#ff8fc0', 1, 34) for y in (1.3, 1.95, 2.6)]
    def bande(r0, r1, z, ep, c, m='uni'): A.grid(m, lambda u, v: (lambda a, t: (math.cos(a) * (mix(r0, r1, .5) + math.cos(t) * (r1 - r0) / 2), 3.7 + math.sin(a) * (mix(r0, r1, .5) + math.cos(t) * (r1 - r0) / 2), z + math.sin(t) * ep))(PI * u, v * TAU), 60, 18, tint=c, jit=0)
    bande(1.55, 2.4, 0, .42, '#7a5fd6'); bande(1.42, 1.62, .06, .46, LAITON); bande(2.34, 2.54, .06, .46, LAITON)
    for i in range(11): a = (i + .5) / 11 * PI; A.ball('lumiere', .11, (math.cos(a) * 1.98, 3.7 + math.sin(a) * 1.98, .43), n=12, tint='#ffe79a', jit=0)
    etoile(A, .78, (0, 6.25, .2), '#ffce3a', .4)
    with A.at((0, 6.2, .2)): visage(A, .3, .16, .07)
# ---------- Guirlandes : mâts, câbles, ampoules et fanions ----------
A = M['guirlandes'] = Atelier(505)
for s in (-1, 1):
    m = rayon(7.6, s * 1.42); lt(A, [(.3, 0), (.32, .12), (.13, .3), (.1, 5.6), (.0005, 5.7)], INDIGO, m, 24, 2); etoile(A, .34, (m[0], 5.9, m[2]), LAITON, .45, n=40, m=10)
    for h0, h1, p in ((5.5, 5.4, (s * 2.2, 5.2, -6.4)),):
        pts = [tuple(mix(m[i], p[i], t) if i != 1 else mix(h0, h1, t) - 4 * .85 * t * (1 - t) for i in range(3)) for t in np.linspace(0, 1, 9)]; tb(A, pts, .028, ENCRE, 6, 3)
        for i in range(17):
            t = (i + .7) / 17.6; q = [mix(m[j], p[j], t) if j != 1 else mix(h0, h1, t) - 4 * .85 * t * (1 - t) for j in range(3)]
            if i % 2: A.ball('lumiere', .1, (q[0], q[1] - .13, q[2]), n=12, tint=('#ffe79a', '#ffb3d1', '#a8ecff')[i % 3], jit=0)
            else:
                with A.at((q[0], q[1] - .02, q[2]), math.atan2(m[2] - p[2], p[0] - m[0]) + (0 if s < 0 else PI)): A.prism('uni', [(-.17, 0), (.17, 0), (0, -.42)][::-1], .05, tint=TONS[i // 2 % 8], jit=0)
# ---------- Objets répétés ----------
A = M['socle'] = Atelier(510) # sous chaque personnage : blanc, le jeu le colore
lt(A, [(.0005, .13), (.62, .13), (.72, .09), (.76, 0), (.76, -.02)][::-1], '#ffffff', n=48, sub=3)
A = M['liseret'] = Atelier(511); tore(A, .74, .05, (0, .055, 0), LAIT, 1, 48)
A = M['libre'] = Atelier(512) # place vide : anneau et signe plus
tore(A, .66, .055, (0, .03, 0), '#ffffff', .8, 48); [bx(A, *w, (0, .035, 0), '#ffffff', e=.04) for w in ((.5, .07, .14), (.14, .07, .5))]
A = M['nuage'] = Atelier(513); nuage(A, [(0, 0, 0, 3), (3, -.5, .4, 2.3), (-3, -.4, .3, 2.4), (5, -1, 0, 1.5), (-5.1, -1, 0, 1.6), (1.4, .9, -.9, 2.1)])
def ilot(A, r, h):
    lt(A, [(.0005, .1), (r * .9, .05), (r * 1.05, -.2), (r, -.55)][::-1], '#7fdc86', n=48); A.lathe('uni', [(r * .97, -.35), (r * .85, -h * .3), (r * .5, -h * .65), (.0005, -h)][::-1], 40, tint=ROCHE[1], sub=4, wob=.22, jit=0)
A = M['ilot0'] = Atelier(514); ilot(A, 4, 6); sapin(A, (-2, .05, -.8), 1.6, .8); sapin(A, (-2.7, .05, .8), 1.1, .8) # phare
lt(A, [(1.0, .05), (.95, .3), (.62, 4.2), (.85, 4.35), (.85, 4.55), (.0005, 4.6)], LAIT, (1, 0, 0), 36, 2); [lt(A, [(q + .02, y), (q - .02, y + .6)], CORAIL, (1, 0, 0), 36, 1) for q, y in ((.9, 1.0), (.79, 2.3), (.69, 3.5))]; A.cyl('lumiere', .45, .45, .7, (1, 4.95, 0), 24, tint='#ffe79a', jit=0); lt(A, [(.62, 5.3), (.4, 5.6), (.0005, 5.95)], CORAIL, (1, 0, 0), 30, 2)
A = M['ilot1'] = Atelier(515); ilot(A, 3.4, 5) # maisonnettes
for x, z, w, h, c, t in ((-1.2, 0, 1.5, 1.7, '#ffe3b8', CORAIL), (1.0, -.4, 1.3, 2.3, '#ffd3e6', '#7a5fd6')):
    bx(A, w, h, w, (x, h / 2, z), c, e=.14); A.lathe('uni', [(w * .86, h - .05), (w * .8, h + .08), (.0005, h + 1.25)], 4, (x, 0, z), tint=t, r=(0, PI / 4, 0), jit=0); A.box('lumiere', .34, .42, .06, (x, h * .62, z + w / 2), b=.03, tint='#ffe39a', seg=1, jit=0); bx(A, .4, .62, .1, (x, .32, z + w / 2), INDIGO, e=.05)
sapin(A, (2.3, .05, .5), 1.1, .8); b(A, .5, (0, .2, 1.3), '#5fcf74', (1.2, .8, 1), 16)

ESSAI = 'essai' in sys.argv; MAT = materials(); objs = []; Sc = cycles(48); N = 20 if ESSAI else 160; FIXES = ('scene', 'ile', 'casiers', 'arche', 'guirlandes')
for i, (n, A) in enumerate(M.items()):
    for o in A.build(n, MAT): o.location = (0 if n in FIXES else (i + 1) * 120, 0, 0); objs.append(o); o.visible_shadow = not o.name.endswith('lumiere')
for m in MAT.values(): n = m.node_tree.nodes['Principled BSDF'].inputs['Normal']; [m.node_tree.links.remove(l) for l in list(n.links)]
log('sommets', sum(len(o.data.vertices) for o in objs), {o.name: len(o.data.vertices) for o in objs if len(o.data.vertices) > 7000})
W = bpy.data.worlds.new('ciel'); Sc.world = W; W.use_nodes = True; bg = W.node_tree.nodes['Background']; bg.inputs[1].default_value = 1.05
nt = W.node_tree; tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange'); cr = nt.nodes.new('ShaderNodeValToRGB'); mr.inputs['From Min'].default_value = -1; e = cr.color_ramp.elements
e[0].position = .3; e[0].color = (*lin('#ffd0e0'), 1); e[1].position = .75; e[1].color = (*lin('#cfdcff'), 1); nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], mr.inputs['Value']); nt.links.new(mr.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0])
so = sun((-13, 22, 20), '#ffe9cf', 3.0); so.hide_render = True; cuire(objs, 'jourA', ('DIRECT', 'INDIRECT'), N); log('cuisson 1'); so.hide_render = False; bg.inputs[1].default_value = 0; cuire(objs, 'jourB', ('INDIRECT',), N); log('cuisson 2')
for o in objs:
    if 'lumiere' in o.name: continue
    me = o.data; me.color_attributes.new('jour', 'FLOAT_COLOR', 'POINT'); c = combler(me, lire(me, 'jourA') + lire(me, 'jourB'))
    me.color_attributes['jour'].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
exporter(objs, os.path.join(HERE, '..', 'public', 'brume3d', 'salon'), ('jour',), nom=lambda o: o.name.rsplit('_', 1)[0]); log('exporté')
