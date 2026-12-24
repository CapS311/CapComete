# Arène du mini-jeu Phare fou : piste ronde autour d'un phare trapu, îlot rocheux, petit port éclairé, nuit chaude. Style pâte à modeler.
# blender -b --factory-startup --python phare.py -- cuire
import os
# Mêmes outils que l'île d'Averse de pièces (dalles rondes, palmiers, coffres, plages...) : on reprend le début de pluie.py, avant ses modèles.
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pluie.py'), encoding='utf8').read().split('\nM = {}\n')[0])
MER = -5  # même valeur que public/js/arenes/phare.js
ROC = ('#8f86c9', '#7a74b8', '#a79ada'); MOUSSE = ('#4fae6a', '#66c274', '#3f9d63')
polar = lambda deg, r, y=0: (math.sin(math.radians(deg)) * r, y, math.cos(math.radians(deg)) * r)  # 0 : vers la caméra
def reverb(A, p, h=1.7, s=.95, power=34): poteau(A, p, h, .17); fanal(A, (p[0], p[1] + h - .05, p[2]), s); A.light((p[0], p[1] + h + .5 * s, p[2]), power, '#ffb765', .3)
def guirlampes(A, a, b, creux=.8, n=7): # fil et petites ampoules
    a, b = np.array(a, float), np.array(b, float); pt = lambda u: a + (b - a) * u - np.array((0, 4 * creux * u * (1 - u), 0)); A.tube('uni', [tuple(pt(u)) for u in np.linspace(0, 1, 9)], .035, 6, 2, NOIR, jit=0)
    for k in range(n): A.ball('lumiere', .15, tuple(pt((k + .5) / n) - np.array((0, .14, 0))), n=10, tint=('#ffd45a', '#ff9f6a', '#8fe8ff', '#ff9fd0')[k % 4])

M = {}
# ---------- La piste : trois rangs de grosses dalles bleu pâle, bordure crème ----------
A = M['piste'] = Atelier(51)
A.lathe('uni', [(9.3, -.5), (9.3, -.16), (.0005, -.16)], 64, tint='#5f6bb0', jit=0)
def secteur(r0, r1, a0, a1, j=.05):
    m = max(2, round((a1 - a0) * r1 / .8)); e0, e1 = j / r0, j / r1
    return [(math.cos(a) * (r1 - j), math.sin(a) * (r1 - j)) for a in np.linspace(a0 + e1, a1 - e1, m + 1)] + [(math.cos(a) * (r0 + j), math.sin(a) * (r0 + j)) for a in np.linspace(a1 - e0, a0 + e0, 2 if r0 < 4 else 3)]
def dalle(A, P, tint, r=.1, b=.07):
    P = [np.array(p) for p in P]; ok = [i for i in range(len(P)) if np.cross(P[i] - P[i - 1], P[(i + 1) % len(P)] - P[i]) > 1e-4]; galet(A, [tuple(P[i]) for i in ok], r, b, tint, .4)
for (r0, r1), n, cs in (((3.0, 5.0), 14, ('#cfe0ff', '#a9c4f4')), ((5.0, 6.9), 20, ('#9dbbf0', '#c3d8ff')), ((6.9, 8.8), 26, ('#cfe0ff', '#a3bff2'))):
    for k in range(n): dalle(A, secteur(r0, r1, k / n * TAU, (k + 1) / n * TAU), cs[k % 2])
for k in range(38): a = k / 38 * TAU; A.box('uni', 1.38, .5, .6, (math.sin(a) * 9.12, -.04, math.cos(a) * 9.12), (0, a, 0), b=.19, seg=3, tint=('#fff0dc', '#ffd9b8')[k % 2], jit=.02)

# ---------- Le phare du centre : trapu, rayé, avec sa grosse lampe ----------
A = M['phare'] = Atelier(52)
A.lathe('uni', [(2.95, -.2), (2.95, .28), (2.8, .42), (.0005, .42)], 44, tint='#f3e3cf', sub=2, jit=0); A.lathe('uni', [(2.35, .4), (2.3, .72), (2.15, .84), (.0005, .84)], 40, tint='#ffd9b8', sub=2, jit=0)
A.lathe('uni', [(2.72 + math.cos(a) * .09, .43 + math.sin(a) * .07) for a in np.linspace(-PI, PI, 9)], 44, tint=OR, jit=0)
for i in range(4): r0, r1 = 1.42 - i * .13, 1.29 - i * .13; A.lathe('uni', [(r0 - .02, 0), (r0 + .06, .12), (r1 + .08, .68), (r1 - .02, .82)], 36, (0, .8 + i * .78, 0), ('#ff5f57', '#fff6e8')[i % 2], sub=3, jit=0)
porte(A, (0, .82, 1.38), .8, .75, '#3f9fd8'); [fenetre(A, (math.sin(a) * 1.18, 2.35, math.cos(a) * 1.18), a, .42, .4, cadre=OR, appui=False) for a in (.9, -.9)]
A.lathe('uni', [(.0005, 0), (1.25, 0), (1.36, .12), (1.25, .26), (.0005, .26)], 36, (0, 3.9, 0), OR, sub=2, jit=0); A.lathe('lumiere', [(.0005, 0), (.6, 0), (.68, .4), (.6, .84), (.0005, .84)], 24, (0, 4.16, 0), '#ffe788', sub=2, jit=0)
[A.tube('uni', [(math.sin(a) * .82, 4.1, math.cos(a) * .82), (math.sin(a) * .82, 5.05, math.cos(a) * .82)], .06, 8, 1, NOIR, jit=0) for a in np.arange(8) / 8 * TAU]; [A.ball('uni', .1, (math.sin(a) * 1.26, 4.3, math.cos(a) * 1.26), n=10, tint='#fff0dc', jit=0) for a in np.arange(14) / 14 * TAU]
A.lathe('uni', [(.0005, 0), (1.12, 0), (1.16, .13), (.85, .5), (.4, .92), (.0005, 1.05)], 32, (0, 4.98, 0), '#ff5f57', sub=3, jit=0); A.ball('uni', .2, (0, 6.1, 0), n=14, tint=OR, jit=0); A.light((0, 4.6, 1.5), 55, '#ffe08a', .5); A.light((0, 4.6, -1.5), 45, '#ffe08a', .5); [A.light(polar(d, 3.0, 1.6), 22, '#ffb765', .4) for d in (60, 180, 300)]
# Projecteurs : un par rayon, tournés vers +z. Le haut est porté par une potence.
def projo(A, y, c):
    A.lathe('uni', [(.0005, -.5), (.26, -.48), (.36, -.2), (.36, .2), (.46, .3), (.46, .42), (.36, .44), (.0005, .36)], 24, (0, y, 0), c, r=(PI / 2, 0, 0), sub=2, jit=0); A.lathe('uni', [(.4 + math.cos(a) * .06, math.sin(a) * .07) for a in np.linspace(-PI, PI, 9)], 24, (0, y, .38), OR, r=(PI / 2, 0, 0), jit=0)
A = M['projo_bas'] = Atelier(53); projo(A, 0, '#ff8a3d'); A.box('uni', .5, .2, .7, (0, -.32, -.05), b=.08, seg=2, tint=NOIR, jit=0)
A = M['projo_haut'] = Atelier(54); projo(A, 0, '#9a5fe0'); A.tube('uni', [(0, -2.1, -.15), (0, -1.1, -.3), (0, -.35, -.1)], .13, 12, 5, NOIR, jit=0); A.box('uni', .6, .2, .6, (0, -2.1, -.15), b=.08, seg=2, tint=NOIR, jit=0)

# ---------- L'îlot : rochers violets, mousse, réverbères et bric-à-brac de marin ----------
A = M['ilot'] = Atelier(55)
A.lathe('uni', [(9.0, -.5), (9.2, -.12), (10.6, -.1), (11.6, -.4), (11.9, -1.2)][::-1], 72, tint=MOUSSE[0], sub=2, wob=.05, jit=0); A.lathe('uni', [(12.6, -7), (11.9, -4), (11.5, -1)], 40, tint='#5f589c', sub=2, wob=.1, jit=0)
for j in range(3):
    n = (24, 21, 22)[j]
    for k in range(n):
        a = (k + .5 * (j % 2) + A.r.uniform(-.15, .15)) / n * TAU; q = (11.4, 11.9, 12.7)[j]
        if math.cos(a) < -.35: continue
        A.box('uni', A.r.uniform(2.4, 3.6), A.r.uniform(1.5, 2.3), 2.0, (math.sin(a) * q, -1.2 - j * 1.65, math.cos(a) * q), (A.r.uniform(-.12, .12), a, A.r.uniform(-.1, .1)), b=.42, seg=2, tint=ROC[A.r.integers(3)], jit=.04)
for k in range(40): a = k / 40 * TAU; r = 11.2 + .3 * math.sin(k * 2.1); A.ball('uni', .42 + .15 * (k % 3), (math.sin(a) * r, -.35, math.cos(a) * r), (1.1, .85, 1), 14, tint=MOUSSE[k % 3], jit=0)
for d in (35, 70, 110, 150, 210, 250, 290, 325): reverb(A, polar(d, 10.3, -.1))
[guirlampes(A, polar(a, 10.3, 1.5), polar(b, 10.3, 1.5), .45, 7) for a, b in ((110, 150), (150, 210), (210, 250), (70, 110), (250, 290))]
tonneau(A, polar(92, 10.3, -.1), 1.15); tonneau(A, polar(86, 10.8, -.1), 1.0); caisse(A, polar(98, 10.9, -.1), .95, .4); caisse(A, polar(268, 10.4, -.1), 1.0, .3); tonneau(A, polar(275, 10.7, -.1), 1.1); caisse(A, polar(172, 10.6, -.1), 1.1, .2); tonneau(A, polar(180, 10.7, -.1), 1.2); caisse(A, polar(188, 10.6, -.1), .9, -.3)
for d in (52, 308, 130, 232): # bouées de sauvetage posées sur leur piquet
    p = polar(d, 10.6, -.1); poteau(A, p, 1.2, .13); [A.lathe('uni', [(.42 + math.cos(q) * .15, math.sin(q) * .15) for q in np.linspace(-PI, PI, 11)], 28, (p[0], .75, p[2] + .2), '#ff6f61', r=(PI / 2, 0, 0), jit=0)]; [A.box('uni', .2, .34, .34, (p[0] + math.cos(q) * .42, .75 + math.sin(q) * .42, p[2] + .2), (0, 0, q + PI / 2), b=.08, seg=2, tint='#fff4de', jit=0) for q in np.arange(4) / 4 * TAU + PI / 4]
for k in range(26):
    p = polar(12 + k * 13.6, 9.9 + 1.0 * A.r.random(), -.12); (touffe(A, p, .6, 5) if k % 3 else fleur(A, p, .95, ('#ffffff', '#ff9ac0', '#ffd15c')[k % 9 // 3]))
[rocher(A, polar(d, 10.7, -.15), .5 + .1 * (d % 3)) for d in (20, 60, 142, 222, 300, 340)]; [buisson(A, polar(d, 10.8, -.15), .62, c) for d, c in ((160, '#ffd15c'), (200, '#ff8fc0'))]

# ---------- Radeau des éliminés ; posé sur l'eau, y = 0 ----------
A = M['radeau'] = Atelier(56)
for i in range(6): z = -3.2 + i * 1.28; A.tube('uni', [(-1.75, .1, z), (0, .12, z), (1.75, .1, z)], .3, 12, 3, '#8a5a3a', jit=.03)
for i in range(9): A.box('uni', 3.6, .2, .74, (0, .5, -3.24 + i * .81), b=.08, seg=2, tint=('#d79a5e', '#c78950')[i % 2], jit=.03)
for x, z in ((-1.6, -3.4), (1.6, -3.4), (-1.6, 3.4), (1.6, 3.4)): poteau(A, (x, .4, z), 1.5, .13)
[reverb(A, (x, .5, -3.4), 1.45, .8, 30) for x in (-1.6, 1.6)]; guirlampes(A, (-1.6, 2.0, -3.4), (1.6, 2.0, -3.4), .3, 5); [A.lathe('uni', [(.42 + math.cos(q) * .15, math.sin(q) * .15) for q in np.linspace(-PI, PI, 11)], 28, (x, .55, 3.7), '#ff6f61', r=(PI / 2, 0, 0), jit=0) for x in (-.7, .7)]

# ---------- Le petit port ----------
def plage(A, r, s=(1, 1, 1), h=.7, c='#e8c79a'): A.lathe('uni', [(r * 1.18, -.9), (r * 1.05, -.12), (r * .86, h * .55), (r * .55, h * .92), (.0005, h)], 48, tint=c, sub=3, wob=.12, s=s, jit=0)
A = M['port'] = Atelier(57)
plage(A, 9.4, (1.35, 1, .8), .8); coussins(A, [(x, .7, z, r) for x, z, r in ((-9.5, -2.5, 1.5), (-7.4, -4.6, 1.8), (9.4, -2.6, 1.6), (7.6, -4.6, 1.7), (0, -5.6, 1.8), (-3.6, -5.6, 1.5), (3.8, -5.4, 1.6))])
A.box('uni', 18.5, 1.5, 3.4, (0, .35, 3.1), b=.25, seg=3, tint='#b9a6e2', jit=0); [A.box('uni', 1.75, .3, 3.7, (-8.75 + i * 1.94, 1.15, 3.1), b=.12, seg=2, tint=('#efe0f0', '#d9c8ea')[i % 2], jit=.02) for i in range(10)]
for x, z, ry, k in ((-6.3, -.9, .16, 0), (-.2, -1.6, 0, 1), (5.9, -1.0, -.14, 2)):
    with A.at((x, .9, z), ry, 1.05): chaumiere(A, *((ROUGE, 5.0, 4.2, 2.5, 2.8, '#ffe9cc', TURQ, 1, '#3f9fd8'), (BLEU, 5.4, 4.2, 3.5, 3.0, '#ffd2c2', '#ffd15c', -1, '#ff7d62'), (TURQ, 4.8, 4.2, 2.6, 2.9, '#fff0b8', ROUGE, -1, '#9a5fd6'))[k])
[reverb(A, (x, 1.25, 4.4), 1.9, 1.05, 60) for x in (-8.6, -3.2, 2.9, 8.6)]; [guirlampes(A, (a, 3.0, 4.4), (b, 3.0, 4.4), .7, 7) for a, b in ((-8.6, -3.2), (-3.2, 2.9), (2.9, 8.6))]
with A.at((0, 0, 0)): # ponton
    for i in range(9): A.box('uni', 2.4, .2, .8, (.2, .95, 5.3 + i * .86), b=.08, seg=2, tint=('#d79a5e', '#c78950')[i % 2], jit=.03)
    for z in (6.2, 9.2, 12.4): [poteau(A, (x, -1.2, z), 2.9, .16) for x in (-1.0, 1.4)]
    reverb(A, (1.4, 1.0, 12.4), 1.5, .95, 50)
tonneau(A, (-5.0, 1.3, 3.9), 1.2); tonneau(A, (-4.2, 1.3, 3.5), 1.0); caisse(A, (4.6, 1.3, 3.8), 1.1, .3); caisse(A, (5.7, 1.3, 3.6), .9, .7); caisse(A, (4.7, 2.4, 3.8), .7, .1); parasol(A, (-6.8, 1.3, 3.5), .95, '#ff7a6b'); palmier(A, (-10.4, .5, .8), 1.25, 2.7); palmier(A, (10.4, .5, .6), 1.3, .3); palmier(A, (3.0, .8, -3.4), 1.35, .4)

# ---------- La grande île au phare ----------
A = M['ile_phare'] = Atelier(58); plage(A, 6.4)
pierres(A, [(math.sin(a) * 3.3, 1.2, math.cos(a) * 3.3, 2.9, 3.0, 2.3, a, .08) for a in np.arange(8) / 8 * TAU] + [(math.sin(a) * 4.6, .4, math.cos(a) * 4.6, 2.2, 1.6, 1.7, a, .15) for a in np.arange(9) / 9 * TAU + .3], ROC); A.lathe('uni', [(3.7, 1.8), (3.4, 2.85), (.0005, 2.95)], 32, tint=MOUSSE[0], sub=2, jit=0); coussins(A, [(math.sin(a) * 3.3, 2.7, math.cos(a) * 3.3, .62) for a in np.arange(13) / 13 * TAU])
with A.at((0, 2.9, 0), .2, 2.0): phare(A)
with A.at((3.9, .7, 3.2), .5, .62): chaumiere(A, ROUGE, 5.0, 4.2, 2.5, 2.8, '#ffe9cc', TURQ, 1, '#3f9fd8')
palmier(A, (-4.9, .5, 1.6), 1.15, 2.8); palmier(A, (5.4, .4, -1.0), 1.2, .3); reverb(A, (.3, .6, 5.0), 1.8, 1.0, 50); reverb(A, (-3.6, .5, 4.1), 1.7, .95, 45); tonneau(A, (-2.4, .5, 4.7), 1.1)
A = M['ile_palmiers'] = Atelier(59); plage(A, 3.2); palmier(A, (-.6, .5, 0), 1.3, 2.7); palmier(A, (.6, .5, -.2), 1.05, .3); rocher(A, (1.2, .5, 1.1), .7); reverb(A, (-.4, .55, 1.6), 1.5, .95, 45); coffre(A, (.9, .5, 1.9), .5, -.3)
A = M['rochers'] = Atelier(60); pierres(A, [(0, .5, 0, 2.4, 2.4, 2.0, .3, .1), (1.7, .2, .5, 1.6, 1.5, 1.4, .9, 0), (-1.5, .1, .6, 1.5, 1.2, 1.3, -.5, 0)], ROC); coussins(A, [(0, 1.65, 0, .85), (1.7, .95, .5, .5)])

# ---------- Bateaux, bouée et lampions flottants ----------
A = M['barque'] = Atelier(61); barque(A)
A = M['voilier'] = Atelier(62)
with A.at((0, -.5, 0), PI / 2, (1.9, 1.7, 1.9)): barque(A)
A.tube('uni', [(.3, .3, 0), (.3, 7.4, 0)], [.17, .1], 12, 3, '#a8693c', jit=0); A.ball('uni', .19, (.3, 7.45, 0), n=12, tint=OR, jit=0)
for s, L, c in ((-1, 3.5, ('#ff6f61', '#fff4de')), (1, 2.5, ('#ffd15c', '#fff4de'))): # deux voiles rayées, bombées
    f = lambda u, v: (.3 + s * (.12 + L * u * (1 - v)), 1.5 + 5.4 * v * (1 - .12 * u), .75 * math.sin(u * PI * .75) * (1 - v) + .02)
    [A.grid('uni', f, 14, 15, col=lambda u, v: lin(c[int(v * 4.999) % 2]), flip=q, jit=0) for q in (False, True)]
A.tube('uni', [(.3, 1.45, 0), (-3.3, 1.45, .2)], .1, 10, 2, '#a8693c', jit=0); [A.add('uni', [(.3, 7.4, 0), (.3, 8.1, 0), (-1.0, 7.75, .2)], [q], '#4fcfc4', jit=0) for q in ([0, 1, 2], [0, 2, 1])]; guirlampes(A, (.3, 7.2, 0), (3.4, 1.5, 0), .3, 8); A.light((1.4, 2.6, 1.6), 60, '#ffb765', .4)
A = M['bouee'] = Atelier(63); A.lathe('uni', [(.0005, -.4), (.7, -.4), (.85, -.05), (.7, .3), (.3, .5), (.22, 1.3), (.0005, 1.35)], 24, tint='#ff6f61', sub=2, jit=0); A.lathe('uni', [(.84 + math.cos(a) * .06, math.sin(a) * .16) for a in np.linspace(-PI, PI, 9)], 24, tint='#fff4de', jit=0); A.ball('lumiere', .26, (0, 1.5, 0), n=14, tint='#ff9f6a', jit=0); A.light((0, 1.6, .7), 14, '#ff9f6a', .2)
A = M['lampion'] = Atelier(64); A.lathe('uni', [(.0005, -.1), (.62, -.1), (.7, .05), (.55, .16), (.0005, .16)], 20, tint='#8a5a3a', sub=2, jit=0); A.lathe('lumiere', [(.0005, .15), (.34, .16), (.44, .45), (.36, .85), (.0005, .88)], 18, tint='#ffbf62', sub=2, jit=0); A.lathe('uni', [(.36 + math.cos(a) * .05, .86 + math.sin(a) * .05) for a in np.linspace(-PI, PI, 9)], 18, tint='#ff6f61', jit=0); A.light((0, .5, .7), 10, '#ffb765', .2)

MAT = materials(); objs = []; Sc = cycles(48); tot = {}
for i, (n, A) in enumerate(M.items()):
    for o in A.build(n, MAT): o.location = (i * 90, 0, 0); objs.append(o); tot[n] = tot.get(n, 0) + sum(len(p.vertices) - 2 for p in o.data.polygons); o.visible_shadow = not o.name.endswith('lumiere')
    for p, w, c, r in A.lights: l = bpy.data.lights.new('l', 'POINT'); l.energy = w * 5; l.color = lin(c); l.shadow_soft_size = r; o = bpy.data.objects.new('l', l); o.location = (p[0] + i * 90, -p[2], p[1]); Sc.collection.objects.link(o)
for m in MAT.values(): n = m.node_tree.nodes['Principled BSDF'].inputs['Normal']; [m.node_tree.links.remove(l) for l in list(n.links)]
log('triangles', tot)
W = bpy.data.worlds.new('ciel'); Sc.world = W; W.use_nodes = True; bg = W.node_tree.nodes['Background']; bg.inputs[1].default_value = .8
nt = W.node_tree; tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange'); cr = nt.nodes.new('ShaderNodeValToRGB'); mr.inputs['From Min'].default_value = -1; e = cr.color_ramp.elements
e[0].position = .3; e[0].color = (*lin('#3a4fc0'), 1); e[1].position = .7; e[1].color = (*lin('#a9a6ff'), 1); nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], mr.inputs['Value']); nt.links.new(mr.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0])
MAT['lumiere'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 0
cuire(objs, 'nuitA', ('DIRECT', 'INDIRECT'), 192)
for o in objs:
    if 'lumiere' in o.name: continue
    me = o.data; me.color_attributes.new('nuit', 'FLOAT_COLOR', 'POINT'); c = combler(me, lire(me, 'nuitA')); me.color_attributes['nuit'].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
exporter(objs, os.path.join(HERE, '..', 'public', 'brume3d', 'phare'), ('nuit',), nom=lambda o: o.name.rsplit('_', 1)[0]); log('exporté')
