# Arène du mini-jeu Perruque-toi de là ! : un plateau de télé pour un grand concours de coiffure. Style pâte à modeler.
# blender -b --factory-startup --python perruque.py -- cuire   (ajouter « essai » pour une cuisson rapide)
# Repère : le sol est à y = 0, la caméra est du côté +z. La scène va de x = -8 à 8 et de z = -3.9 à 3.9, les séchoirs sont en (±5.6, -1.2) : mêmes valeurs que shared/perruque.js. Les perruques sont aux mesures d'une tête de joueur, le cou à l'origine.
import os
SLIP = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'slip.py'), encoding='utf8').read()
exec(SLIP.split('\nM = {}\n')[0]); M = {} # raccourcis : b, bx, tb, lt, tore, gonfle, plat
exec('# ---------- Mamies' + SLIP.split('# ---------- Mamies')[1].split("A = M['chat']")[0]); A = M['bulle'] = Atelier(764); b(A, .5, (0, 0, 0), '#ffffff', n=12)
NACRE = '#fffaf2'; ORV = '#ffc93f'; ROSE_ = '#ff5f9e'; TURQ_ = '#2cc3c9'; VIOL = '#8f5fe0'; VIFS = (ROSE_, '#ffd23f', TURQ_, '#ff8a3d', VIOL, '#5fd06a')
def etoile(A, p, r, c, ep=.06, rot=(0, 0, 0)): plat(A, [((r if i % 2 == 0 else r * .5) * math.sin(i * PI / 5), (r if i % 2 == 0 else r * .5) * math.cos(i * PI / 5)) for i in range(10)], ep, c, p, rot, (0, 0), 50, 7)
# ---------- Plateau ----------
A = M['sol'] = Atelier(1101)
def solc(u, v): return lin(('#fff4e4', '#7fe0cf')[(math.floor(u * 28 + 1e-6) + math.floor(v * 18 + 1e-6)) % 2]) # damier menthe et crème
A.grid('uni', lambda u, v: ((2 * u - 1) * 21, -.32, 13.5 - 27 * v), 336, 216, col=solc, flip=False, jit=0)
def ovale(A, rx, rz, y, c, h=.3): lt(A, [(1, y - h), (1, y - .04), (.994, y), (.0005, y)], c, n=90, s=(rx, 1, rz))
A = M['scene'] = Atelier(1102); ovale(A, 10.6, 6.0, -.12, ROSE_, .3); ovale(A, 10.1, 5.55, 0, NACRE, .3); ovale(A, 9.75, 5.25, .02, '#ffb3d2', .1); ovale(A, 6.4, 3.3, .035, ORV, .1); ovale(A, 6.2, 3.12, .045, '#ff8fc0', .1); tore(A, 1, .012, (0, 0, 0), ORV, 1, 90, s=(10.1, 6, 5.55))
etoile(A, (0, .06, .2), 2.7, ORV, .03, (-PI / 2, 0, 0)); etoile(A, (0, .075, .2), 2.35, '#fff3a8', .03, (-PI / 2, 0, 0))
for i in range(12): a = i / 12 * TAU + .26; etoile(A, (math.sin(a) * 8, .03, math.cos(a) * 4.25), .42, NACRE, .02, (-PI / 2, 0, 0))
A = M['ampoule'] = Atelier(1103); b(A, .17, (0, 0, 0), '#ffffff', n=14); tore(A, .13, .05, (0, -.1, 0), ORV, 1, 14)
# ---------- Fond : rideau, cadres dorés et comptoir du jury ----------
A = M['rideau'] = Atelier(1104)
def ridc(u, v): k = .5 + .5 * math.sin(u * 150); return mix(lin('#a83bd0'), lin('#e070f0'), k) if v > .06 else lin(ORV)
A.grid('uni', lambda u, v: ((2 * u - 1) * 22, -.4 + 12 * v, -9.2 + .32 * math.sin(u * 150) + 2.6 * abs(2 * u - 1) ** 4), 420, 24, col=ridc, flip=False, jit=0)
for i in range(15): x = -21 + i * 3; lt(A, [(.0005, -1.35), (.8, -1.05), (1.35, -.4), (1.55, .3), (.0005, .3)], ('#ff5f9e', '#ffd23f')[i % 2], (x, 8.4, -8.1 + 2.4 * (abs(x) / 22) ** 4), 24, 2, s=(1, 1, .3)); b(A, .2, (x, 7.0, -7.9 + 2.4 * (abs(x) / 22) ** 4), ORV, n=12)
A = M['cadre'] = Atelier(1105); bx(A, 3.3, 3.5, .3, (0, 2.35, -.1), VIOL, e=.5); b(A, 1, (0, 2.35, .08), '#4a2f8a', (1.32, 1.42, .06), 34); tb(A, [(math.sin(a) * 1.42, 2.35 + math.cos(a) * 1.52, .12) for a in np.linspace(0, TAU, 37)], .15, ORV, 12, 2); [b(A, .12, (math.sin(a) * 1.42, 2.35 + math.cos(a) * 1.52, .26), '#fff6c8', n=10) for a in np.arange(18) / 18 * TAU]
for s in (-1, 1): tb(A, [(s * 1.1, .8, -.1), (s * 1.3, -.1, .1)], .13, ORV, 10, 2); etoile(A, (s * 1.35, 4.0, .15), .4, '#ffd23f', .1)
bx(A, 1.9, .5, .5, (0, .62, .1), ROSE_, e=.2); [b(A, .07, (-.6 + i * .3, .62, .37), NACRE, n=8) for i in range(5)]
A = M['jury'] = Atelier(1106); bx(A, 5.8, 1.15, 1.0, (0, .5, 0), TURQ_, e=.24); bx(A, 6.1, .2, 1.25, (0, 1.12, 0), NACRE, e=.09); bx(A, 5.9, .24, 1.1, (0, .06, 0), ORV, e=.1)
for x in (-1.9, 0, 1.9): etoile(A, (x, .6, .52), .38, '#ffd23f', .09)
for x in (-1.9, 0, 1.9): tb(A, [(x + .55, 1.2, .3), (x + .55, 1.5, .38)], .035, '#5a4a80', 7, 2); b(A, .1, (x + .55, 1.55, .4), '#5a4a80', n=10)
A = M['note'] = Atelier(1107); tb(A, [(0, 0, 0), (0, .5, 0)], .045, NACRE, 8, 1); b(A, .34, (0, .78, 0), NACRE, (1, 1, .16), 24); tore(A, .33, .04, (0, .78, 0), ROSE_, 1, 26, (PI / 2, 0, 0)); [b(A, .1, (s * .08, .82, .05), '#ff3f6d', (1, 1, .4), 12) for s in (-1, 1)]; lt(A, [(.0005, -.2), (.16, 0)], '#ff3f6d', (0, .8, .05), 14, 2, s=(1, 1, .3))
A = M['tribune'] = Atelier(1108)
for i in range(3): bx(A, 6.4, .9, 1.5, (0, .1 + i * .9, -i * 1.4), VIFS[i * 2], e=.16); bx(A, 6.6, .16, 1.6, (0, .57 + i * .9, -i * 1.4), NACRE, e=.07)
# ---------- Accessoires géants du salon ----------
A = M['sechoir'] = Atelier(1110) # fauteuil et casque
lt(A, [(.8, 0), (.76, .14), (.3, .2), (.16, .3), (.16, .5)], ORV, n=36); bx(A, 1.15, .3, 1.05, (0, .62, .05), ROSE_, e=.14); bx(A, 1.15, 1.2, .3, (0, 1.2, -.48), ROSE_, (-.1, 0, 0), .14); [bx(A, .22, .2, .95, (s * .66, .92, .05), NACRE, e=.09) for s in (-1, 1)]; [b(A, .05, (x, y, -.31), ORV, n=8) for x in (-.3, 0, .3) for y in (1.0, 1.35)]
tb(A, [(0, .5, -.62), (0, 2.1, -.72), (0, 2.75, -.45)], .09, ORV, 10, 5); lt(A, [(.66, 0), (.72, .06), (.7, .3), (.5, .66), (.2, .8), (.0005, .82)], TURQ_, (0, 2.0, .02), 36); tore(A, .68, .07, (0, 2.03, .02), NACRE, 1, 36); b(A, .5, (0, 2.05, .02), '#ff9f4a', (1, .1, 1), 20); [b(A, .08, (math.sin(a) * .7, 2.24, .02 + math.cos(a) * .7), ORV, n=8) for a in np.arange(8) / 8 * TAU]
A = M['mannequin'] = Atelier(1111) # buste sur pied ; la tête a les mesures d'un joueur agrandi 1.3 fois, cou à y = 1.6
lt(A, [(.5, 0), (.48, .1), (.1, .2), (.08, .7), (.3, .8), (.4, 1.05), (.42, 1.3), (.3, 1.48), (.14, 1.56), (.13, 1.7)], NACRE, n=34, s=(1, 1, .9)); tore(A, .41, .05, (0, 1.12, 0), ROSE_, 1, 32, s=(1, 1, .9)); b(A, .47, (0, 1.72, 0), '#ffe2d0', (1, 1.05, .95), 28); [tb(A, [(s * .26, 1.72, .4), (s * .17, 1.67, .45), (s * .08, 1.72, .45)], .025, ENCRE, 6, 4) or b(A, .08, (s * .27, 1.55, .36), '#ff9fb8', (1, .7, .4), 10) for s in (-1, 1)]; b(A, .07, (0, 1.5, .43), '#ff4f7d', (1.2, .7, .5), 12); b(A, .05, (0, 1.62, .46), '#ffd0b8', n=8)
A = M['ciseaux'] = Atelier(1112); [tb(A, [(s * .1, 1.7, 0), (-s * .42, 4.4, 0)], [.2, .07], '#dfe7fb', 12, 2) or tb(A, [(s * .1, 1.7, 0), (s * .45, 1.1, 0)], .15, ROSE_, 12, 2) or tore(A, .46, .15, (s * .72, .6, 0), ROSE_, 1, 28, (PI / 2, 0, 0)) for s in (-1, 1)]; b(A, .18, (0, 1.9, .1), ORV, n=14)
A = M['rouge'] = Atelier(1113); lt(A, [(.75, 0), (.75, 1.5), (.62, 1.55), (.62, 2.2), (.5, 2.22), (.48, 2.3)], VIOL, n=34); lt(A, [(.64, 1.55), (.65, 2.18), (.56, 2.24)], ORV, n=34, s=1.02); lt(A, [(.47, 2.2), (.47, 3.1), (.4, 3.4), (.2, 3.62), (.0005, 3.66)], '#ff3f6d', n=32)
A = M['brosse'] = Atelier(1114); b(A, 1, (0, 3.2, 0), TURQ_, (.8, 1.25, .28), 30); b(A, 1, (0, 3.2, .16), '#fff0f6', (.62, 1.05, .2), 26); tb(A, [(0, 2.0, 0), (0, .1, 0)], [.24, .3], TURQ_, 16, 3); [tb(A, [(x * .2, 2.6 + y * .24, .3), (x * .21, 2.6 + y * .24, .62)], .035, '#5a4a80', 6, 1) or b(A, .06, (x * .21, 2.6 + y * .24, .64), ROSE_, n=7) for x in (-2, -1, 0, 1, 2) for y in range(6) if abs(x) + abs(y - 2.5) < 4]
A = M['peigne'] = Atelier(1115); bx(A, .9, .16, .1, (0, 0, 0), '#ffd23f', e=.05); [bx(A, .07, .3, .07, (-.38 + i * .127, -.2, 0), '#ffd23f', e=.03) for i in range(7)]
A = M['camera'] = Atelier(1116); [tb(A, [(0, 1.6, 0), (math.sin(a) * .8, 0, math.cos(a) * .8)], .07, '#5a4a80', 8, 1) for a in (0, 2.1, 4.2)]; bx(A, .9, .8, 1.4, (0, 2.0, 0), '#6a5aa8', e=.16); lt(A, [(.3, 0), (.42, .5), (.36, .5), (.0005, .4)], '#3a2f66', (0, 2.0, .65), 24, 2, (PI / 2, 0, 0)); b(A, .28, (0, 2.0, 1.02), '#8fe0ff', (1, 1, .3), 18); [lt(A, [(.36, -.1), (.36, .1), (.0005, .1)], ORV, (0, 2.6, z), 22, 2, (0, 0, PI / 2)) for z in (-.35, .35)]; b(A, .09, (.3, 2.3, .72), '#ff3f4f', n=10)
A = M['projecteur'] = Atelier(1117); lt(A, [(.3, .5), (.42, .35), (.5, -.4), (.42, -.4)], '#6a5aa8', n=26); b(A, .43, (0, -.36, 0), '#fff6c0', (1, .3, 1), 20); tb(A, [(0, .4, 0), (0, 1.0, 0)], .07, '#5a4a80', 8, 1)
A = M['anneau'] = Atelier(1118); tore(A, 1, .09, (0, 0, 0), '#ffffff', .6, 48)
A = M['fleche'] = Atelier(1119); lt(A, [(.0005, 0), (.34, .42), (.32, .5), (.14, .5), (.14, .9), (.0005, .92)], '#ffd400', n=24, s=(1, 1, .7))
# ---------- Les perruques : mesures d'une tête de joueur, cou à l'origine, visage vers +z ----------
def calotte(A, c, r=.45): b(A, r, (0, .13, -.08), c, (1.03, .95, .98), 28) # couvre le crâne, laisse le visage
def meche(A, pts, r, c): tb(A, pts, r, c, 12, 5)
A = M['chauve'] = Atelier(1130); b(A, .43, (0, .13, -.05), '#ffc6a4', (1.02, .9, .98), 28); b(A, .12, (-.16, .42, .16), '#ffe9dc', (1.2, .4, .8), 12)
A = M['poils'] = Atelier(1131); [tb(A, [(x, .36, 0), (x * 1.5, .52, .02), (x * 2.6 + .02, .6, .06)], [.02, .017, .01], '#4a3428', 6, 4) for x in (-.08, 0, .09)]; bx(A, .2, .07, .02, (.17, .33, .19), '#fff0d8', (-.8, .3, .6), .01); bx(A, .2, .07, .02, (.17, .33, .19), '#fff0d8', (-.8, .3, -.9), .01)
C, C2 = '#ff5fa8', '#ff8fc6'; A = M['choucroute'] = Atelier(1132); calotte(A, C) # ruche en spirale, avec un nœud et un oiseau
for i in range(6): t = i / 5; tore(A, .4 - .28 * t ** 1.5, .15 - .035 * t, (0, .42 + i * .17, -.08), (C, C2)[i % 2], 1.0, 34)
b(A, .3, (0, .8, -.08), C, (1, 1.5, 1), 20); b(A, .12, (0, 1.36, -.08), C2, n=14); [b(A, .15, (s * .15, .5, .4), ORV, (1.15, .8, .5), 14, (0, 0, s * .4)) for s in (-1, 1)]; b(A, .07, (0, .5, .46), '#ff8a3d', n=10); [b(A, .13, (s * .43, .02 - .1 * i, -.02), (C, C2)[i], n=12) for s in (-1, 1) for i in range(2)]
C = ('#ff8a2c', '#ff9f45', '#ffb052'); A = M['afro'] = Atelier(1133); b(A, .66, (0, .4, -.18), C[0], (1.08, .98, .98), 30) # énorme boule de boucles
for i in range(90):
    h = 1 - 2 * (i + .5) / 90; a = i * 2.39996; r = math.sqrt(1 - h * h); p = (math.cos(a) * r * .72, .42 + h * .68, -.16 + math.sin(a) * r * .68)
    if not (p[2] > .16 and p[1] < .34): b(A, .17, p, C[i % 3], n=10)
tore(A, .47, .05, (0, .3, -.02), TURQ_, 2.0, 34, (-.25, 0, 0))
C, C2 = '#4fd04a', '#8af05a'; A = M['crete'] = Atelier(1134); b(A, .425, (0, .13, -.06), '#3a2f66', (1.03, .93, .98), 26) # crête punk en éventail
for i in range(9): a = -1.05 + i * .33; y, z = .13 + math.cos(a) * .36, -.06 - math.sin(a) * .36; L = .72 - .05 * abs(i - 3.5); tb(A, [(0, y, z), (0, y + math.cos(a) * L * .55, z - math.sin(a) * L * .55), (0, y + math.cos(a) * L, z - math.sin(a) * L)], [.17, .13, .025], (C, C2)[i % 2], 14, 4)
[b(A, .045, (s * .4, .2 - .1 * i, .12 - i * .1), ORV, n=8) for s in (-1, 1) for i in range(3)]
C, C2 = '#ffffff', '#e6e0ff'; A = M['marquis'] = Atelier(1135); calotte(A, C) # boudins et catogan
[tb(A, [(s * .5, .2 - .2 * i, -.24), (s * .52, .2 - .2 * i, .16)], .125, (C, C2)[i % 2], 14, 3) or tore(A, .07, .03, (s * .52, .2 - .2 * i, .24), '#cfc6f5', 1, 14, (PI / 2, 0, 0)) for s in (-1, 1) for i in range(3)]
for i in range(5): x = (i - 2) * .17; b(A, .19, (x, .5 - .03 * abs(i - 2), .08), (C, C2)[i % 2], (1, 1, 1.2), 14); b(A, .17, (x * .9, .66 - .05 * abs(i - 2), -.12), (C2, C)[i % 2], n=14)
tb(A, [(0, .0, -.48), (0, -.3, -.6), (0, -.62, -.52)], [.16, .13, .05], C, 14, 4); [b(A, .13, (s * .13, -.08, -.58), '#3f8df0', (1.2, .8, .5), 12, (0, 0, s * .4)) for s in (-1, 1)]
C, C2 = '#3f8dff', '#74b4ff'; A = M['tresses'] = Atelier(1136); calotte(A, C) # deux tresses qui rebiquent
[tb(A, [(s * .02, .57, -.1), (s * .24, .5, .2), (s * .42, .22, .22)], .12, C2, 12, 5) for s in (-1, 1)]
for s in (-1, 1):
    for i in range(7): t = i / 6; b(A, .155 - .035 * t, (s * (.46 + .52 * math.sin(t * 1.7)), .05 - .32 * math.sin(t * 2.6) + .42 * t * t, -.05), (C, C2)[i % 2], (1, .9, 1), 14)
    x, y = s * (.46 + .54), .05 - .32 * math.sin(2.7) + .52; b(A, .1, (x, y - .06, -.05), '#ff4f7d', n=12); b(A, .13, (x + s * .06, y + .1, -.05), C2, (.8, 1.3, .8), 12)
C, C2 = '#9a55f0', '#b884ff'; A = M['bol'] = Atelier(1137) # coupe au bol, frange bien droite
lt(A, [(.5, .06), (.56, .1), (.57, .24), (.5, .46), (.32, .64), (.0005, .7)], C, (0, .04, -.07), 44, s=(1, 1, .98)); tore(A, .52, .065, (0, .13, -.07), C2, 1, 44, s=(1, 1, .98)); [tb(A, [(math.sin(a) * .57, .2, -.07 + math.cos(a) * .56), (math.sin(a) * .5, .5, -.07 + math.cos(a) * .49), (math.sin(a) * .2, .7, -.07 + math.cos(a) * .2)], .05, C2, 8, 4) for a in np.arange(14) / 14 * TAU]; tb(A, [(0, .72, -.07), (.03, .86, -.05), (.12, .94, -.02)], [.05, .04, .02], C, 8, 4)
C, C2 = '#ffd21f', '#ffe66a'; A = M['criniere'] = Atelier(1138); calotte(A, C) # longue crinière de rockeur
for i in range(15): a = (i - 7) * .3; s = math.sin(a); c = -math.cos(a); L = .95 - .1 * abs(i - 7) * .5; tb(A, [(s * .2, .55, -.1 + c * .1), (s * .52, .3, -.1 + c * .42), (s * .64, -.1, -.1 + c * .52), (s * .6 + .06 * (-1) ** i, -.35 - L * .4, -.08 + c * .5), (s * .74, -.42 - L * .5, -.1 + c * .62)], [.12, .16, .15, .11, .03], (C, C2)[i % 2], 12, 5)
[tb(A, [(s * .03, .6, .0), (s * .24, .62, .3), (s * .46, .3, .3), (s * .5, .05, .2)], [.12, .14, .13, .04], C2, 12, 5) for s in (-1, 1)]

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
    if o.name.split('_')[0] in ('bulle', 'anneau', 'fleche', 'peigne', 'ampoule', 'chauve', 'poils', 'choucroute', 'afro', 'crete', 'marquis', 'tresses', 'bol', 'criniere'): m = c.mean(0); c = (c * .4 + m * .6).astype(np.float32)  # ils tournent : lumière presque égale partout
    me.color_attributes['jour'].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
exporter(objs, os.path.join(HERE, '..', 'public', 'brume3d', 'perruque'), ('jour',), nom=lambda o: o.name.rsplit('_', 1)[0]); log('exporté')
