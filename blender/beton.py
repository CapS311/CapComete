# Arène du mini-jeu Laisse béton : la rue en travaux, les corps de chien et les outils du maître. Style pâte à modeler.
# blender -b --factory-startup --python beton.py -- cuire   (ajouter « essai » pour une cuisson rapide)
# La dalle fraîche (12,8 x 7,2, au centre) et ses empreintes sont dessinées en code dans public/js/arenes/beton/dalle.js.
import os
SLIP = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'slip.py'), encoding='utf8').read()
exec(SLIP.split('\nM = {}\n')[0]); M = {} # raccourcis : b, bx, tb, lt, tore, gonfle, plat
NACRE = '#fff6e6'; ORANGE = '#ff8a2c'; JAUNE = '#ffce3a'; ROUGE_ = '#f0405a'; TURQ_ = '#2cc3c9'; BOISJ = '#d99a5c'; VITRE = '#a8e4f8'
A = M['bulle'] = Atelier(764); b(A, .5, (0, 0, 0), '#ffffff', n=12)
# ---------- Le trottoir : dalles roses autour du trou, bordure, route ----------
A = M['trottoir'] = Atelier(1701); PX, PZ = 6.55, 3.75
for i in range(-11, 12):
    for j in range(-5, 5):
        x, z = i * 1.31, j * 1.31 + .62
        if abs(x) < PX + .55 and abs(z) < PZ + .5: continue
        bx(A, 1.25, .24, 1.25, (x, -.12, z), ('#f7c9a8', '#f2bd9a', '#fbd4b6')[(i * 7 + j * 3) % 3], e=.07, seg=2)
def cadre(x0, x1, z0, z1, c, y): bx(A, x1 - x0, .24, z1 - z0, ((x0 + x1) / 2, y, (z0 + z1) / 2), c, e=.04, seg=2)
cadre(-7.35, -6.42, -4.35, 4.35, '#e6b48e', -.125); cadre(6.42, 7.35, -4.35, 4.35, '#e6b48e', -.125); cadre(-7.3, 7.3, -4.45, -3.62, '#e6b48e', -.127); cadre(-7.3, 7.3, 3.62, 4.45, '#e6b48e', -.127)
for z in (-3.72, 3.72): bx(A, 13.2, .2, .2, (0, .03, z), BOISJ, e=.06) # coffrage
for x in (-6.52, 6.52): bx(A, .2, .2, 7.6, (x, .03, 0), BOISJ, e=.06)
for s in (-1, 1): [b(A, .09, (x, .12, s * 3.72), '#8f5a34', n=8) for x in (-5.6, -1.8, 2, 5.8)]
A.grid('uni', lambda u, v: (-40 + 80 * u, -.34, 6.4 + 14 * v), 40, 12, col=lambda u, v: lin('#6d7590'), flip=True, jit=0); A.grid('uni', lambda u, v: (-40 + 80 * u, -.2, -9 + 15.5 * v), 40, 12, col=lambda u, v: lin('#e0a886'), flip=True, jit=0)
[bx(A, 2.95, .42, .5, (-19.5 + i * 3, -.16, 6.45), ('#fff2dc', '#ffe2bf')[i % 2], e=.12) for i in range(14)]; [bx(A, 2.2, .04, .34, (-18 + i * 4.2, -.33, 9.0), '#fff6e6', e=.02, seg=1) for i in range(10)]
# ---------- La rue : quatre boutiques ----------
def boutique(nom, seed, w, mur, toit, store, porte_g):
    A = M[nom] = Atelier(seed); h = 5.4; bx(A, w, h, 2.4, (0, h / 2 - .1, -1.2), mur, e=.16); bx(A, w + .3, .4, 2.8, (0, h + .05, -1.1), toit, e=.16); bx(A, w + .1, .5, .3, (0, .15, .05), '#fff2dc', e=.1)
    px = (-1 if porte_g else 1) * (w / 2 - .85); vx, vw = -px * .38, w - 2.3
    bx(A, 1.15, 2.5, .2, (px, 1.35, .06), toit, e=.09); bx(A, .8, 1.3, .1, (px, 1.75, .17), VITRE, e=.06); b(A, .08, (px + .4, 1.05, .22), JAUNE, n=10)
    bx(A, vw + .25, 1.95, .16, (vx, 1.55, .04), NACRE, e=.09); bx(A, vw, 1.7, .1, (vx, 1.55, .12), VITRE, e=.05); bx(A, vw + .4, .2, .5, (vx, .55, .22), toit, e=.07)
    n = 9; k = w - .2
    A.grid('uni', lambda u, v: ((u - .5) * k, 3.15 - .75 * v - .09 * abs(math.sin(u * n * math.pi)) * v ** 6, .1 + 1.25 * v), n * 12, 10, col=lambda u, v: lin((store, NACRE)[int(u * n * .9999) % 2]), flip=True, jit=0); A.grid('uni', lambda u, v: ((u - .5) * k, 3.1 - .75 * v, .1 + 1.24 * v), 20, 4, col=lambda u, v: lin('#d8c8b8'), flip=False, jit=0)
    for x in ((-w / 4, w / 4) if w > 4.4 else (0,)): bx(A, 1.15, 1.25, .16, (x, 4.3, .03), NACRE, e=.07); bx(A, .9, 1.0, .1, (x, 4.3, .1), VITRE, e=.05); [bx(A, .42, 1.25, .1, (x + s * .82, 4.3, .08), store, e=.05) for s in (-1, 1)]; bx(A, 1.2, .26, .36, (x, 3.62, .2), BOISJ, e=.07); [b(A, .16, (x - .45 + i * .22, 3.86, .24), ('#ff5f8c', '#ffd23f', '#ff8a3c')[i % 3], n=9) for i in range(5)]
    return A, vx
A, v = boutique('boucherie', 1710, 5.2, '#ffb0a0', '#c9384c', '#f0405a', True)
for i in range(6): x = v - 1.1 + i * .42; tb(A, [(x - .15, 2.2, .3), (x, 2.02, .33), (x + .15, 2.2, .3)], .085, '#e8604a', 10, 6)
lt(A, [(.0005, -.4), (.3, -.3), (.36, .05), (.2, .35), (.0005, .4)], '#f58a78', (v + .9, 1.15, .4), 18); tb(A, [(v + .9, 1.5, .4), (v + .9, 1.78, .4)], .07, '#fff6e6', 8, 2); [b(A, .09, (v + .9 + s * .07, 1.8, .4), '#fff6e6', n=8) for s in (-1, 1)]
tb(A, [(-.55, 5.95, .25), (.55, 5.95, .25)], .16, '#fff6e6', 12, 2); [b(A, .24, (s * .62, 5.95 + t * .16, .25), '#fff6e6', n=14) for s in (-1, 1) for t in (-1, 1)] # enseigne en os
A, v = boutique('fleuriste', 1711, 4.6, '#c8ecc0', '#3f9f5c', '#5fd06a', False); [(lt(A, [(.12, 0), (.2, .02), (.25, .4), (.21, .4)], ORANGE, (v - 1 + i * .55, .02, .75), 14), [b(A, .15, (v - 1 + i * .55 + math.sin(a) * .16, .62 + (a % 2) * .1, .75 + math.cos(a) * .16), ('#ff5f9e', '#ffd23f', '#b07aff', '#ffffff')[i], n=9) for a in range(5)]) for i in range(4)]
A, v = boutique('croquettes', 1712, 5.0, '#bfe0ff', '#3f6fd8', '#3f9fe8', True); [(bx(A, .5, .72, .3, (v - .9 + i * .6, 1.1, .3), ('#ffd23f', '#ff7fa8', '#8f6df0', '#5fd06a')[i], e=.1), b(A, .13, (v - .9 + i * .6, 1.12, .46), '#ffffff', (1, 1, .3), 10)) for i in range(4)]
A, v = boutique('coiffeur', 1713, 4.8, '#ffe39a', '#8f5fe0', '#ff7fb8', False); [(lt(A, [(.1, 0), (.12, .2), (.0005, .22)], NACRE, (v - .8 + i * .8, .72, .32), 12), b(A, .26, (v - .8 + i * .8, 1.2, .32), ('#ffd23f', '#e8603a', '#8f6df0')[i], (1, 1.15, .9), 14)) for i in range(3)]
# ---------- Le chantier ----------
A = M['cone'] = Atelier(1720); bx(A, .82, .12, .82, (0, .06, 0), ORANGE, e=.05); lt(A, [(.33, .1), (.25, .4)], ORANGE, n=24); lt(A, [(.255, .38), (.185, .66)], NACRE, n=24); lt(A, [(.19, .64), (.1, .98), (.0005, 1.02)], ORANGE, n=24)
A = M['barriere'] = Atelier(1721); [tb(A, [(s * 1.05, 0, .3), (s * 1.05, 1.15, 0), (s * 1.05, 0, -.3)], .07, '#8a90a8', 8, 6) for s in (-1, 1)]
for y in (.55, 1.0): [bx(A, .44, .28, .12, (-1.1 + i * .44, y, .04), (ROUGE_, NACRE)[i % 2], e=.04) for i in range(6)]
[b(A, .13, (s * 1.05, 1.26, 0), JAUNE, n=12) for s in (-1, 1)]
A = M['betonniere'] = Atelier(1722); [tb(A, [(s * .8, 0, .5), (s * .62, 1.3, 0), (s * .8, 0, -.5)], .09, '#3f6fd8', 10, 6) for s in (-1, 1)]; [(tore(A, .3, .11, (s * .92, .32, -.5), '#3a3f52', 1, 22, (0, 0, PI / 2)), b(A, .13, (s * .95, .32, -.5), JAUNE, n=10)) for s in (-1, 1)]; bx(A, .5, .5, .6, (-.95, 1.2, 0), '#3f6fd8', e=.1)
A = M['cuve'] = Atelier(1723); lt(A, [(.0005, -.75), (.5, -.7), (.82, -.2), (.82, .15), (.5, .85), (.55, .95), (.42, .92), (.36, .7), (.0005, .5)], ORANGE, n=34); tore(A, .84, .07, (0, 0, 0), NACRE, 1, 36); [bx(A, .1, .5, .12, (math.sin(a) * .8, -.1, math.cos(a) * .8), '#e8701c', (0, a, 0), e=.04) for a in np.arange(6) / 6 * TAU]
A = M['sacs'] = Atelier(1724); [bx(A, 1.25, .36, .8, (x, y, z), ('#e8dcc4', '#dccbb0')[i % 2], (0, r, 0), e=.15, seg=3) for i, (x, y, z, r) in enumerate(((-.66, .18, 0, .05), (.68, .18, .05, -.06), (0, .52, .02, .1), (.1, .85, 0, -.12)))]; bx(A, .5, .04, .36, (.1, 1.04, 0), '#3f9fe8', (0, -.12, 0), e=.015, seg=1)
A = M['brouette'] = Atelier(1725); lt(A, [(.0005, .35), (.4, .38), (.72, .85), (.78, .85), (.7, .8)], '#3fbf6a', n=4 * 7, s=(1.25, 1, .8)); b(A, .6, (0, .75, 0), '#aab0ba', (1.2, .3, .75), 20); tore(A, .26, .1, (-1.0, .28, 0), '#3a3f52', 1, 22, (PI / 2, 0, 0)); [tb(A, [(-1.0, .28, s * .16), (0, .42, s * .3), (1.5, .72, s * .42)], .05, BOISJ, 8, 6) or tb(A, [(.6, .5, s * .34), (.7, 0, s * .38)], .05, '#8a90a8', 8, 2) for s in (-1, 1)]
A = M['bouche'] = Atelier(1726); lt(A, [(.36, 0), (.36, .1), (.26, .14), (.26, .72), (.32, .76), (.3, .9), (.14, 1.05), (.0005, 1.08)], ROUGE_, n=26); [b(A, .14, (s * .3, .55, 0), JAUNE, (1, 1, 1), 12) for s in (-1, 1)]; b(A, .15, (0, .55, .28), JAUNE, n=12)
A = M['lampadaire'] = Atelier(1727); lt(A, [(.34, 0), (.3, .2), (.14, .35), (.1, .7)], '#3f8f8a', n=22); tb(A, [(0, .5, 0), (0, 3.9, 0)], .085, '#3f8f8a', 12, 4); lt(A, [(.16, 3.8), (.3, 4.0), (.34, 4.45)], '#fff0a8', n=20); lt(A, [(.42, 4.42), (.3, 4.66), (.1, 4.8), (.0005, 4.92)], '#3f8f8a', n=22)
A = M['panneau'] = Atelier(1728); [tb(A, [(s * .62, 0, .28), (s * .5, 1.7, .02)], .07, BOISJ, 8, 3) or tb(A, [(s * .62, 0, -.35), (s * .5, 1.7, -.02)], .07, BOISJ, 8, 3) for s in (-1, 1)]; bx(A, 1.9, 1.15, .12, (0, 1.3, .1), JAUNE, (-.12, 0, 0), e=.05)
# ---------- Les chiens : l'avant vers +z, le corps à l'origine, posé sur ses pattes ----------
A = M['corps'] = Atelier(1730); lt(A, [(.0005, -.62), (.24, -.56), (.33, -.3), (.32, .05), (.36, .36), (.27, .6), (.0005, .68)], '#ffffff', (0, .62, 0), 28, 1, (PI / 2, 0, 0)); [b(A, r, p, '#ffffff', n=14) for r, p in ((.17, (.2, .5, .36)), (.17, (-.2, .5, .36)), (.19, (.18, .5, -.36)), (.19, (-.18, .5, -.36)))]
b(A, .26, (0, .78, .5), '#ffffff', (1, 1.1, .9), 16)
A = M['ventre'] = Atelier(1731); b(A, .3, (0, .5, .1), NACRE, (.8, .68, 1.5), 18); b(A, .2, (0, .66, .62), NACRE, (1, 1.1, .7), 14)
A = M['pattec'] = Atelier(1732); tb(A, [(0, .0, 0), (0, -.24, .01), (0, -.4, .02)], [.12, .1, .105], '#ffffff', 12, 4); b(A, .13, (0, -.42, .06), NACRE, (1, .62, 1.3), 12)
A = M['queue'] = Atelier(1733); tb(A, [(0, 0, 0), (0, .2, -.16), (0, .46, -.2), (0, .62, -.08)], [.09, .1, .1, .05], '#ffffff', 12, 8); b(A, .085, (0, .62, -.08), NACRE, n=10)
A = M['oreille'] = Atelier(1734); tb(A, [(0, 0, 0), (.16, .02, 0), (.27, -.14, .02), (.3, -.36, .04)], [.09, .13, .15, .11], '#ffffff', 12, 8); b(A, .11, (.3, -.38, .04), '#ffffff', n=10)
A = M['museau'] = Atelier(1735); b(A, .15, (-.09, -.04, .02), NACRE, (1, .85, .9), 14); b(A, .15, (.09, -.04, .02), NACRE, (1, .85, .9), 14); b(A, .1, (0, .06, .12), '#3a2430', (1.25, .85, .8), 14); b(A, .03, (.03, .1, .19), '#ffffff', n=7)
A = M['collier'] = Atelier(1736); tore(A, .25, .07, (0, 0, 0), '#ffffff', 1, 28); b(A, .09, (0, -.12, .26), JAUNE, n=12)
# ---------- Le maître ----------
A = M['casque'] = Atelier(1740); lt(A, [(.47, 0), (.46, .04), (.36, .05), (.35, .16), (.27, .32), (.12, .4), (.0005, .41)], JAUNE, n=34); tb(A, [(0, .15, -.36), (0, .37, -.18), (0, .44, 0), (0, .37, .18), (0, .15, .36)], .055, '#ffb31f', 10, 10)
A = M['truelle'] = Atelier(1741); bx(A, .36, .06, .74, (0, .035, .1), '#c4ccd8', e=.025); tb(A, [(-.15, .07, .02), (0, .26, .04), (.15, .07, .02)], .05, ORANGE, 8, 6)
A = M['baton'] = Atelier(1742); tb(A, [(0, -.1, 0), (0, .5, 0)], .05, BOISJ, 8, 2)
A = M['os'] = Atelier(1743); tb(A, [(-.5, 0, 0), (.5, 0, 0)], .13, NACRE, 12, 2); [b(A, .2, (s * .56, t * .14, 0), NACRE, n=14) for s in (-1, 1) for t in (-1, 1)]
A = M['anneau'] = Atelier(1744); tore(A, 1, .09, (0, 0, 0), '#ffffff', .6, 48)
A = M['perle'] = Atelier(1745); b(A, .5, (0, 0, 0), '#ffffff', (1, .55, 1), 12)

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
    if o.name.split('_')[0] in ('bulle', 'anneau', 'perle', 'corps', 'ventre', 'pattec', 'queue', 'oreille', 'museau', 'collier', 'casque', 'truelle', 'cuve', 'os'): m = c.mean(0); c = (c * .4 + m * .6).astype(np.float32)  # ils tournent : lumière presque égale partout
    me.color_attributes['jour'].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
exporter(objs, os.path.join(HERE, '..', 'public', 'brume3d', 'beton'), ('jour',), nom=lambda o: o.name.rsplit('_', 1)[0]); log('exporté')
