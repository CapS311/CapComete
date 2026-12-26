# Arène du mini-jeu Rot de Janeiro : un défilé de carnaval, entre la mer et des collines couvertes de petites maisons. Style pâte à modeler.
# blender -b --factory-startup --python rot.py -- cuire   (ajouter « essai » pour une cuisson rapide)
# Repère : le sol est à y = 0, la caméra est du côté +z. Le char des joueurs est en z = -7.5, son plancher à y = 2.6 ; les danseurs défilent entre z = -4 et z = 2 : mêmes valeurs que shared/rot.js et public/js/arenes/rot/decor.js.
import os
SLIP = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'slip.py'), encoding='utf8').read()
exec(SLIP.split('\nM = {}\n')[0]); M = {} # raccourcis : b, bx, tb, lt, tore, gonfle, plat, palmier
exec('# ---------- Mamies' + SLIP.split('# ---------- Mamies')[1].split("A = M['chat']")[0]); exec("A = M['nuage']" + SLIP.split("A = M['nuage']")[1].split('\nESSAI')[0]) # mamies, nuage, bulle
VIFS = ('#ff5f95', '#ffd23f', '#29c4c9', '#ff8a3d', '#8f6df0', '#5fd06a'); ORV = '#ffc93f'; NACRE = '#fffaf2'; MAUVE = '#7a4fd8'
def plume(A, p, L, w, a, c, bout, ep=.45, bas=0): # grande plume dodue, plantée en p, inclinée de a autour de z
    with A.at(p, 0, 1, bas, -a): b(A, 1, (0, L * .55, 0), c, (w, L * .5, w * ep), 14); b(A, 1, (0, L * .86, w * ep * .35), bout, (w * .62, L * .17, w * ep * .85), 12); tb(A, [(0, 0, w * ep * .6), (0, L * .5, w * ep), (0, L * .75, w * ep * .8)], w * .09, NACRE, 6, 3)
def visage(A, p, s): # yeux, joues et grand sourire ; tête centrée en p, regard vers +z
    x, y, z = p
    for q in (-1, 1): b(A, .075 * s, (x + q * .15 * s, y + .06 * s, z + .37 * s), ENCRE, (1, 1.35, .5), 12); b(A, .025 * s, (x + q * .15 * s + .02 * s, y + .1 * s, z + .41 * s), '#ffffff', n=7); b(A, .09 * s, (x + q * .27 * s, y - .08 * s, z + .3 * s), '#ff8f8f', (1, .7, .5), 10)
    b(A, .13 * s, (x, y - .15 * s, z + .35 * s), '#a8324a', (1, .6, .4), 14); b(A, .1 * s, (x, y - .125 * s, z + .385 * s), '#ffffff', (1, .3, .35), 12)
# ---------- L'avenue : chaussée corail, trottoirs en vagues ----------
A = M['sol'] = Atelier(901)
def solc(u, v):
    x, z = (2 * u - 1) * 34, 17 - 34 * v
    if -5.7 < z < 3.7: d = min(z + 5.7, 3.7 - z); return lin('#fff3dc') if d < .22 else mix(lin('#ff9f7f'), lin('#ffb594'), .5 + .5 * math.sin(z * 2.1)) * (1 + .03 * bruit(x, z))
    return mix(lin('#fff3dc'), lin('#2fb9c4'), ss(-.12, .12, math.sin((z + .55 * math.sin(x * 1.5)) * 2.6)))
A.grid('uni', lambda u, v: ((2 * u - 1) * 34, 0, 17 - 34 * v), 300, 210, col=solc, flip=False, jit=0)
for z in (-5.7, 3.7): bx(A, 68, .3, .4, (0, .05, z), NACRE, e=.12)
for i in range(150): x, z = A.r.uniform(-15, 15), A.r.uniform(-5.2, 9); b(A, .1, (x, .02, z), VIFS[i % 6], (1.3, .3, .8), 6, (0, i, 0))
A = M['mer'] = Atelier(902); A.grid('uni', lambda u, v: ((2 * u - 1) * 120, -.6 + .12 * math.sin(u * 90 + v * 60), -17 - 90 * v), 90, 60, col=lambda u, v: mix(lin('#4fd6e0'), lin('#2f8fe8'), ss(0, .55, v)) * (1.12 if math.sin(u * 160 + 9 * math.sin(v * 40)) > .93 else 1), flip=False, jit=0); lt(A, [(34, -1.4), (30, -.35), (.0005, -.3)], '#ffe6b0', (0, 0, -16), 60, 2, s=(1.25, 1, .28))
# ---------- Collines et maisons ----------
A = M['piton'] = Atelier(903); lt(A, [(9, -1), (8.2, 3), (7, 8), (5.4, 13), (3.2, 16.4), (1.2, 17.8), (.0005, 18)], '#6fae6a', n=44); [b(A, r, (math.sin(a) * d, y, math.cos(a) * d), c, (1.2, .8, 1), 14) for a, d, y, r, c in [(i * 2.4, 8.2 - .3 * (i % 5), 1 + (i % 7) * .5, 1.5, ('#4fb552', '#5cc85a', '#74d868')[i % 3]) for i in range(26)]]; [b(A, 1.4, (math.sin(a) * 5.6, y, math.cos(a) * 5.6), '#8cc47e', (1, 2.4, .5), 14, (-.2, a, 0)) for a, y in ((.2, 10.5), (-.7, 9), (1.1, 8.6))]
def cabane(A, p, w, h, c, k): # petite maison cubique
    x, y, z = p; bx(A, w, h, w, (x, y + h / 2, z), c, e=.14); bx(A, w + .24, .2, w + .24, (x, y + h + .04, z), ('#e8764f', NACRE, '#ffd23f')[k % 3], e=.08); f = z + w / 2
    for q in (-1, 1) if k % 3 else (0,): bx(A, .46, .56, .1, (x + q * w * .23, y + h * .58, f), '#3f6fb8', e=.06); bx(A, .6, .1, .2, (x + q * w * .23, y + h * .58 - .34, f + .04), NACRE, e=.04)
    if k % 4 == 0: tb(A, [(x + w * .3, y + h, z), (x + w * .3, y + h + .7, z)], .05, NACRE, 6, 1); b(A, .2, (x + w * .3, y + h + .75, z), VIFS[k % 6], n=10)
for m in range(2):
    A = M[f'colline{m}'] = Atelier(904 + m); lt(A, [(12, -.5), (11.4, 2), (9.6, 5), (6.6, 8), (3.2, 9.8), (.0005, 10.3)], '#5cc05a', n=48, s=(1.15, 1, .8)); n = 0
    for r in range(6):
        y = .1 + r * 1.75; R = 11.4 * (1 - (y / 11.5) ** 1.6) * 1.0; k = max(2, 8 - r)
        for i in range(k): a = (i - (k - 1) / 2) * (2.0 / k) + A.r.uniform(-.06, .06); w = A.r.uniform(1.7, 2.2); cabane(A, (math.sin(a) * R * 1.15, y - .2, math.cos(a) * R * .8 - .4), w, A.r.uniform(1.7, 2.3), ('#ff8fb0', '#ffd76a', '#6fd6d2', '#ffab6b', '#b79bff', '#8fdc86', '#fff0d8')[(n * 3 + m) % 7], n + m); n += 1
    for i in range(18): a = A.r.uniform(-1.2, 1.2); y = A.r.uniform(0, 8); R = 11.6 * (1 - (y / 11.5) ** 1.6); b(A, .65, (math.sin(a) * R * 1.15, y + .3, math.cos(a) * R * .8 + .5), ('#3fae4c', '#74d868')[i % 2], (1.1, .9, 1), 12)
A = M['palmier'] = Atelier(908); tb(A, [(0, -.3, 0), (.18, 1.9, 0), (.75, 3.8, 0), (1.6, 5.4, 0)], [.52, .4, .33, .3], '#c98a55', 16, 6)
for t in np.linspace(.06, .92, 8): tore(A, .5 - .2 * t, .08, (.05 + 1.5 * t ** 1.9, 5.3 * t, 0), '#e6ad74', 1, 18, (0, 0, -.32 * t))
for i in range(11): # palmes dodues
    a = i / 11 * TAU; r = 3.0 if i % 2 else 2.6; h = 1.0 if i % 2 else .45; tb(A, [(1.6 + math.cos(a) * r * q, 5.45 + h * math.sin(q * 2.3) * 1.3 - 1.5 * q ** 2.4, math.sin(a) * r * q) for q in (0, .25, .5, .75, 1)], [.16, .36, .4, .3, .06], ('#46b84c', '#63cf52', '#8ae06a')[i % 3], 14, 5)
[b(A, .3, (1.6 + math.cos(a) * .36, 5.2, math.sin(a) * .36), '#9a5a3c', n=12) for a in (.6, 2.7, 4.8)]; b(A, .7, (0, 0, 0), '#5cc05a', (1.2, .4, 1.2), 14)
A = M['tribune'] = Atelier(909) # gradins des mamies
for i in range(3): bx(A, 5.6, .9, 1.5, (0, .45 + i * .9, -i * 1.4), VIFS[i * 2], e=.16); bx(A, 5.8, .16, 1.6, (0, .92 + i * .9, -i * 1.4), NACRE, e=.07)
[b(A, .13, (-2.6 + i * .52, .5, .78), ORV, n=8) for i in range(11)]
A = M['lampion'] = Atelier(910); b(A, .3, (0, -.32, 0), '#ffffff', (1, 1.05, 1), 18); [tore(A, .14, .05, (0, y, 0), '#ffffff', 1, 14) for y in (-.02, -.62)]; [tb(A, [(x, -.64, 0), (x * 1.3, -.95, 0)], .025, '#ffffff', 5, 1) for x in (-.07, 0, .07)]
A = M['fil'] = Atelier(911); tb(A, [(0, 0, 0), (0, 0, .5), (0, 0, 1)], .5, NACRE, 8, 2) # longueur 1 selon z, épaisseur 1
A = M['mat'] = Atelier(912); tb(A, [(0, -.2, 0), (0, 7.4, 0)], .15, NACRE, 12, 3); b(A, .3, (0, 7.55, 0), ORV, n=16); [tore(A, .16, .06, (0, y, 0), VIFS[i % 6], 1, 16) for i, y in enumerate(np.arange(.6, 7.2, .6))]
# ---------- Le char : plancher à y = 2.6, éventail de plumes derrière le gros tambour ----------
A = M['char'] = Atelier(920); bx(A, 18.4, 2.5, 4.2, (0, 1.35, -8.0), '#ff5f95', e=.4); bx(A, 18.9, .34, 4.7, (0, 2.45, -8.0), NACRE, e=.16); bx(A, 18.7, .4, 4.5, (0, .25, -8.0), MAUVE, e=.18)
for i in range(35): b(A, .14, (-9.0 + i * .53, 2.45, -5.62), (ORV, '#ffffff')[i % 2], n=9)
for k, x in enumerate((-6.6, -2.2, 2.2, 6.6)): # soleils sur le devant
    b(A, .55, (x, 1.35, -5.86), ORV, (1, 1, .3), 20); [b(A, .13, (x + math.sin(a) * .82, 1.35 + math.cos(a) * .82, -5.87), ('#ffe27a', '#ff8a3d')[i % 2], (.9, 1.7, .5), 10, (0, 0, -a)) for i, a in enumerate(np.arange(12) / 12 * TAU)]; [b(A, .06, (x + s * .18, 1.45, -5.69), ENCRE, n=8) for s in (-1, 1)]; tb(A, [(x - .2, 1.22, -5.7), (x, 1.1, -5.68), (x + .2, 1.22, -5.7)], .045, '#c8405a', 7, 4)
for x in (-8.75, -4.4, 0, 4.4, 8.75): tb(A, [(x, .3, -5.84), (x, 2.2, -5.84)], .17, '#29c4c9', 12, 2); b(A, .22, (x, 1.3, -5.78), NACRE, n=12)
for x in (-6.5, 6.5): lt(A, [(.0005, -.3), (1.0, -.3), (1.1, 0), (1.0, .3), (.0005, .3)], ENCRE, (x, .75, -5.6), 34, 2, (PI / 2, 0, 0)); b(A, .45, (x, .75, -5.3), ORV, (1, 1, .3), 18); [b(A, .14, (x + math.sin(a) * .72, .75 + math.cos(a) * .72, -5.3), '#ff5f95', n=8) for a in np.arange(8) / 8 * TAU]
for i in range(15): a = -1.4 + i * .2; plume(A, (math.sin(a) * 1.2, 5.0 + math.cos(a) * 1.0, -10.2), 5.4 - .9 * abs(a), .62, a, VIFS[i % 6], VIFS[(i + 3) % 6], .4)
for i in range(14): a = -1.3 + i * .2; plume(A, (math.sin(a) * 1.2, 5.0 + math.cos(a) * 1.0, -9.85), 3.7, .48, a, VIFS[(i + 2) % 6], NACRE, .4)
bx(A, 1.2, 4.4, .8, (0, 4.4, -10.1), MAUVE, e=.25); [b(A, .16, (math.sin(a) * 2.35, 6.9 + math.cos(a) * 2.35, -9.5), (ORV, '#ffffff')[i % 2], n=9) for i, a in enumerate(np.arange(26) / 26 * TAU)]; tore(A, 2.35, .2, (0, 6.9, -9.65), '#ff5f95', 1, 50, (PI / 2, 0, 0))
A = M['toucan'] = Atelier(921) # perroquet géant, à chaque bout du char ; il regarde vers +x et la caméra
b(A, 1.15, (0, 1.3, 0), '#2b3a8f', (1, 1.25, .95), 28); b(A, .8, (.3, 1.45, .55), '#fff0a8', (.85, 1.1, .6), 22); b(A, .85, (.15, 3.0, .1), '#2b3a8f', n=26); b(A, .5, (.42, 2.9, .5), '#fff0a8', (.9, 1, .6), 18); b(A, 1, (1.35, 2.85, .35), '#ff9f2c', (1.25, .48, .42), 24, (0, -.2, -.15)); b(A, .5, (2.25, 2.55, .55), '#ff5f4f', (.8, .62, .7), 16)
b(A, .24, (.5, 3.25, .8), '#ffffff', (1, 1, .5), 16); b(A, .12, (.56, 3.25, .92), ENCRE, n=10); b(A, .8, (-.75, 1.4, .55), '#29c4c9', (.7, 1.3, .5), 20, (0, 0, .35)); [plume(A, (-.8, .7, -.2), 1.7, .3, -2.2 - i * .28, VIFS[i], NACRE) for i in range(3)]; [plume(A, (.05, 3.6, .05), 1.2, .22, -.5 + i * .4, VIFS[i * 2 % 6], NACRE) for i in range(4)]; [b(A, .28, (s * .4 + .1, .15, .45), '#ff9f2c', (1, .6, 1.4), 12) for s in (-1, 1)]
A = M['tambour'] = Atelier(922); lt(A, [(1.9, -.5), (2.0, 0), (1.9, .5)], '#29c4c9', n=52, r=(PI / 2, 0, 0)); lt(A, [(1.85, .42), (1.7, .55), (1.0, .6), (.0005, .62)], '#fff6e0', n=48, r=(PI / 2, 0, 0)); tore(A, 1.92, .16, (0, 0, .5), ORV, 1, 52, (PI / 2, 0, 0)); [b(A, .13, (math.sin(a) * 1.92, math.cos(a) * 1.92, .62), '#ff5f95', n=9) for a in np.arange(12) / 12 * TAU]; b(A, .7, (0, 0, .58), '#ff8a3d', (1, 1, .1), 26); b(A, .42, (0, 0, .62), '#ffd23f', (1, 1, .1), 22)
A = M['mailloche'] = Atelier(923); tb(A, [(0, 0, 0), (0, 1.7, 0)], .1, '#c98a55', 10, 2); b(A, .42, (0, 1.95, 0), '#ff5f95', n=20); tore(A, .4, .06, (0, 1.95, 0), NACRE, 1, 24)
A = M['gobelet'] = Atelier(924); lt(A, [(.17, 0), (.25, .55), (.27, .6), (.23, .6), (.21, .52), (.0005, .52)], '#ff5f4f', n=24); lt(A, [(.2, .16), (.235, .36), (.2, .36)], '#ffffff', n=24, s=1.03); lt(A, [(.0005, .53), (.22, .53)], '#6a3320', n=18); [b(A, .05, (x, .55, z), '#e8c9a0', n=7) for x, z in ((.08, .06), (-.09, .02), (0, -.1))]; tb(A, [(.05, .3, 0), (.12, .95, 0), (.0, 1.15, .16)], .035, '#ffffff', 8, 4)
A = M['anneau'] = Atelier(925); tore(A, 1, .09, (0, 0, 0), '#ffffff', .6, 48)
# ---------- Danseurs, 2 m, regard vers +z ; coiffes à poser à y = 1.98 ----------
def danseur(A, peau, cheveux, c, c2, robe):
    if robe: lt(A, [(.78, .55), (.82, .62), (.62, .82), (.42, 1.02), (.3, 1.12), (.0005, 1.14)], c, n=40); [b(A, .13, (math.sin(a) * .76, .6 + .05 * (i % 2), math.cos(a) * .76), (c2, NACRE)[i % 2], (1, .8, 1), 9) for i, a in enumerate(np.arange(16) / 16 * TAU)]; [b(A, .1, (math.sin(a) * .6, .83, math.cos(a) * .6), c2, n=7) for a in np.arange(12) / 12 * TAU]
    else: b(A, .32, (0, .88, 0), c, (1.05, .8, .85), 18); tore(A, .32, .07, (0, 1.0, 0), ORV, 1, 24)
    for s in (-1, 1): tb(A, [(s * .16, .85, 0), (s * .2, .45, .06 * s), (s * .2, .1, 0)], [.17, .14, .12], peau if robe else c, 12, 4); b(A, .16, (s * .21, .08, .08), ORV if robe else NACRE, (.85, .6, 1.4), 12); tore(A, .15, .05, (s * .2, .3, .02), c2, 1, 16)
    b(A, .32, (0, 1.2, 0), c, (1, .95, .78), 20); [b(A, .07, (x, 1.22 + .05 * (1 - abs(x) * 4), .25), c2, n=7) for x in (-.2, -.1, 0, .1, .2)]; b(A, .39, (0, 1.72, .02), peau, (1, 1, .95), 26); b(A, .41, (0, 1.82, -.08), cheveux, (1.05, .92, .95), 22); robe and [b(A, .14, (s * .36, 1.56, -.04), cheveux, n=10) for s in (-1, 1)]; visage(A, (0, 1.7, .02), .95)
    for s in (-1, 1): tb(A, [(s * .28, 1.32, 0), (s * .62, 1.45, .05), (s * .82, 1.85, .1)], [.11, .1, .09], peau, 12, 5); b(A, .12, (s * .84, 1.94, .11), peau, n=10); tore(A, .12, .06, (s * .74, 1.68, .08), c2, 1, 14, (0, 0, -s * .5)); b(A, .16, (s * .33, 1.36, 0), c2, (1.1, .8, 1), 12)
    tb(A, [(-.03, 1.5, .1), (0, 1.36, .28), (.03, 1.5, .1)], .03, ORV, 6, 3)
for k, a in enumerate(((PEAU[2], '#2b1a16', '#29c4c9', '#ffd23f', True), ('#7a4a30', '#1d1414', '#ff8a3d', '#5fd06a', False), (PEAU[1], '#8a3a1e', '#8f6df0', '#ff8fb8', True))): danseur(M.setdefault(f'danseur{k}', Atelier(930 + k)), *a)
def coiffe(A, cs, or_=False): # bandeau et éventail de plumes, base à y = 0
    tore(A, .37, .1, (0, .02, -.03), ORV, 1, 26); b(A, .4, (0, .02, -.04), cs[0], (1, .5, .95), 18); b(A, .13, (0, .12, .36), NACRE if or_ else cs[1], (1, 1.2, .6), 12); [b(A, .06, (math.sin(a) * .38, .06, math.cos(a) * .38), NACRE, n=7) for a in np.linspace(-1.4, 1.4, 8)]
    for i in range(7): a = (i - 3) * .36; plume(A, (math.sin(a) * .16, .08, -.1), 1.12 - .07 * abs(i - 3), .17, a, cs[i % 2], cs[2], .5)
for k, c in enumerate((('#29c4c9', '#ffffff', '#ff5f95'), ('#ff5f95', '#ffd23f', '#ffffff'), ('#8f6df0', '#5fd06a', '#ffd23f'))): coiffe(M.setdefault(f'coiffe{k}', Atelier(940 + k)), c)
coiffe(M.setdefault('coiffeor', Atelier(943)), ('#ffcf33', '#ffe98a', '#ffffff'), True)

ESSAI = 'essai' in sys.argv; MAT = materials(); objs = []; Sc = cycles(48); N = 16 if ESSAI else 96
for i, (n, A) in enumerate(M.items()):
    for o in A.build(n, MAT): o.location = (i * 320, 0, 0); objs.append(o); o.visible_shadow = not o.name.endswith('lumiere')
for m in MAT.values(): n = m.node_tree.nodes['Principled BSDF'].inputs['Normal']; [m.node_tree.links.remove(l) for l in list(n.links)]
log('sommets', sum(len(o.data.vertices) for o in objs), {o.name: len(o.data.vertices) for o in objs if len(o.data.vertices) > 7000})
W = bpy.data.worlds.new('ciel'); Sc.world = W; W.use_nodes = True; bg = W.node_tree.nodes['Background']; bg.inputs[1].default_value = 1.05
nt = W.node_tree; tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange'); cr = nt.nodes.new('ShaderNodeValToRGB'); mr.inputs['From Min'].default_value = -1; e = cr.color_ramp.elements
e[0].position = .3; e[0].color = (*lin('#ffe0b8'), 1); e[1].position = .75; e[1].color = (*lin('#cfe4ff'), 1); nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], mr.inputs['Value']); nt.links.new(mr.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0])
so = sun((-12, 26, 18), '#fff0d2', 2.8); so.hide_render = True; cuire(objs, 'jourA', ('DIRECT', 'INDIRECT'), N); log('cuisson 1'); so.hide_render = False; bg.inputs[1].default_value = 0; cuire(objs, 'jourB', ('INDIRECT',), N); log('cuisson 2')
for o in objs:
    if 'lumiere' in o.name: continue
    me = o.data; me.color_attributes.new('jour', 'FLOAT_COLOR', 'POINT'); c = combler(me, lire(me, 'jourA') + lire(me, 'jourB'))
    if o.name.split('_')[0] in ('bulle', 'anneau', 'fil', 'lampion', 'mailloche', 'gobelet', 'coiffe0', 'coiffe1', 'coiffe2', 'coiffeor'): m = c.mean(0); c = (c * .4 + m * .6).astype(np.float32)  # ils tournent : lumière presque égale partout
    me.color_attributes['jour'].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
exporter(objs, os.path.join(HERE, '..', 'public', 'brume3d', 'rot'), ('jour',), nom=lambda o: o.name.rsplit('_', 1)[0]); log('exporté')
