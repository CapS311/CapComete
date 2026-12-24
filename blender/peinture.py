# Arène du mini-jeu Guerre de peinture : une toile posée sur le bureau d'un peintre géant. Style pâte à modeler.
# blender -b --factory-startup --python peinture.py -- cuire
import os
SRC = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pluie.py'), encoding='utf8').read()
exec(SRC.split('\nM = {}\n')[0])
ROSE, VIOLET, JAUNE, VERT, ROUGE, BLANC, BOIS, BOIS2, METAL = '#ff86b8', '#a98bff', '#ffd04a', '#7ed07a', '#ff6464', '#fffaf2', '#e0a468', '#b97a45', '#cfd6e6'
CS = (ROSE, JAUNE, VERT, VIOLET, ROUGE)
tore = lambda A, R, r, p, c, rx=0, rz=0, n=32, sy=1: A.lathe('uni', [(R + math.cos(a) * r, math.sin(a) * r * sy) for a in np.linspace(-PI, PI, 11)], n, p, c, r=(rx, 0, rz), jit=0)
def rond(A, r, h, p, c, b=.12, n=36, s=(1, 1, 1)): A.lathe('uni', [(r - b, 0), (r, b), (r, h - b), (r - b, h), (.0005, h)], n, p, c, sub=2, s=s, jit=0)
def flaque(A, p, r, c, graine=0, h=.16):
    """tache de peinture épaisse, bord en lobes"""
    q = np.random.default_rng(graine); x, y, z = p; A.lathe('uni', [(r, 0), (r * .97, h * .7), (r * .8, h), (.0005, h * .9)], 30, p, c, sub=2, jit=0)
    for a in np.arange(7) / 7 * TAU + q.uniform(0, 1): d = r * q.uniform(.75, 1.05); A.ball('uni', r * q.uniform(.28, .42), (x + math.sin(a) * d, y + .02, z + math.cos(a) * d), (1, h * 1.6 / r, 1), 14, tint=c, jit=0)
def crayon(A, p, h, r, c, ry=0, rx=0, rz=0):
    with A.at(p, ry, 1, rx, rz):
        A.lathe('uni', [(.0005, -.1), (r, -.1), (r, h), (r * .28, h + r * 2.6), (.0005, h + r * 2.6)][1:], 8, tint=c, jit=0); A.lathe('uni', [(r * 1.01, h - r * .12), (r * .3, h + r * 2.55), (.0005, h + r * 2.6)], 16, tint='#ffdfae', jit=0); A.lathe('uni', [(r * .42, h + r * 2.2), (.03, h + r * 3.3), (.0005, h + r * 3.35)], 12, tint=c, jit=0); tore(A, r * .98, .05, (0, .3, 0), BLANC)
def pinceau(A, p, h, r, c, poil, ry=0, rx=0, rz=0):
    with A.at(p, ry, 1, rx, rz):
        A.lathe('uni', [(r * .35, -.1), (r * .55, h * .1), (r, h * .55), (r * .62, h * .8), (.0005, h * .8)], 18, tint=c, sub=2, jit=0); A.lathe('uni', [(r * .72, h * .76), (r * .95, h * .98), (.0005, h * .98)], 20, tint=METAL, jit=0); tore(A, r * .86, r * .09, (0, h * .87, 0), '#aeb8d0', n=20)
        A.lathe('uni', [(r * .92, h * .97), (r * 1.15, h * 1.08), (r * .8, h * 1.22), (r * .1, h * 1.36), (.0005, h * 1.36)], 20, tint=poil, sub=2, jit=0)
def pot(A, c, r=2.3, h=3.6, graine=0):
    """pot de peinture ouvert, qui a débordé"""
    q = np.random.default_rng(graine); A.lathe('uni', [(r * .96, 0), (r, .15), (r, h - .1), (r * 1.06, h), (r * 1.05, h + .14), (r * .9, h + .14), (r * .88, h - .3), (.0005, h - .3)], 48, tint=METAL, jit=0); A.lathe('uni', [(r * .93, h - .12), (.0005, h - .06)], 40, tint=c, jit=0)
    A.lathe('uni', [(r * 1.02, h * .18), (r * 1.03, h * .2), (r * 1.03, h * .66), (r * 1.02, h * .68)], 48, tint=BLANC, jit=0); flaque_ = [A.tube('uni', [(math.sin(a) * r * .9, h + .1, math.cos(a) * r * .9), (math.sin(a) * r * 1.08, h + .1, math.cos(a) * r * 1.08), (math.sin(a) * r * 1.09, h - l * .5, math.cos(a) * r * 1.09), (math.sin(a) * r * 1.09, h - l, math.cos(a) * r * 1.09)], [.3, .3, .24, .3], 12, 4, c, jit=0) for a, l in zip(np.linspace(-1.1, 1.2, 6), q.uniform(.7, h * .75, 6))]
    A.lathe('uni', [(r * 1.0 + math.cos(a) * .17, h + .12 + math.sin(a) * .12) for a in np.linspace(-PI, PI, 9)], 48, tint=c, jit=0); A.prism('uni', ETOILE(.62, .55), .12, (0, h * .43, r * 1.05), tint=c, jit=0)
    for s in (-1, 1): A.ball('uni', .2, (s * r * 1.04, h * .84, 0), n=12, tint='#aeb8d0', jit=0)
def tube(A, c, L=3.4):
    """tube de peinture couché, qui vient d'être pressé"""
    V = []; F = []; C = []; n = 24; m = 14
    for j in range(m + 1):
        u = j / m; w = .85 * (1 - .1 * u) if u < 1 else 0; hh = .78 * (1 - u ** 2.2) + .07; ww = .8 + .28 * u
        for i in range(n): a = i / n * TAU; V.append((L * (.5 - u), .78 * (1 - u) + .1 * u + math.sin(a) * hh, math.cos(a) * ww)); C.append(lin(BLANC if u < .1 or u > .82 else c))
    F = [[j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i] for j in range(m) for i in range(n)]; A.add('uni', V, F, np.array(C), jit=0)
    A.box('uni', .35, .26, 2.3, (-L * .5 - .05, .12, 0), b=.1, seg=2, tint=METAL, jit=0); A.lathe('uni', [(.8, 0), (.72, .18), (.34, .34), (.34, .62), (.0005, .62)], 24, (L * .5 - .02, .8, 0), METAL, r=(0, 0, -PI / 2), jit=0)
    A.tube('uni', [(L * .5 + .55, .78, 0), (L * .5 + .95, .55, .1), (L * .5 + 1.3, .22, .5), (L * .5 + 1.2, .2, 1.2), (L * .5 + .5, .2, 1.5), (L * .5 - .1, .24, 1.3)], [.26, .3, .32, .3, .28, .14], 14, 6, c, jit=0)
def livre(A, w, d, h, p, ry, c):
    with A.at(p, ry): A.box('uni', w, h, d, (0, h / 2, 0), b=.12, seg=3, tint=c, jit=0); A.box('uni', w - .22, h - .3, d + .03, (.16, h / 2, 0), b=.06, seg=2, tint='#fff3dc', jit=0); [A.box('uni', .06, h * .55, .5, (-w / 2 - .01, h / 2, z), b=.02, seg=1, tint=JAUNE, jit=0) for z in (-d * .3, d * .3)]

M = {}
# ---------- La toile sur son châssis : un cadre par taille de terrain ; le dessus peint est ajouté par le jeu ----------
for k, (X, Z) in enumerate(((8, 6), (9.5, 7), (11, 8))): # mêmes tailles que toile() dans shared/arenes.js
    A = M[f'cadre{k}'] = Atelier(131 + k); e = .62
    for s in (-1, 1): A.box('uni', 2 * X + 2 * e, 1.25, e, (0, -.42, s * (Z + e / 2)), b=.2, seg=3, tint=BOIS, jit=0); A.box('uni', e, 1.25, 2 * Z + .02, (s * (X + e / 2), -.42, 0), b=.2, seg=3, tint=BOIS, jit=0)
    for x in (-1, 1):
        for z in (-1, 1): A.box('uni', 1.35, 1.4, 1.35, (x * (X + e / 2), -.4, z * (Z + e / 2)), b=.32, seg=3, tint=BOIS2, jit=0); A.ball('uni', .27, (x * (X + e / 2), .33, z * (Z + e / 2)), (1, .5, 1), 16, tint=JAUNE, jit=0)

# ---------- Outils du jeu : rouleau (manchon teinté par le jeu), rouleau géant et ballon à ramasser ----------
def outil(n, k, l, r, z, bras, prise): # armature et manchon, posés devant le personnage ; la poignée s'arrête à hauteur des mains
    A = M['manche' + n] = Atelier(134 + k); A.tube('uni', bras, .055 + .02 * bool(n), 12, 6, METAL, jit=0); A.tube('uni', prise, [.1, .13], 14, 2, JAUNE, jit=0); [A.lathe('uni', [(r * .8, 0), (r * .8, .07), (r * .7, .1), (.0005, .1)], 28, (s * l, r, z), BLANC, r=(0, 0, -s * PI / 2), jit=0) for s in (-1, 1)]
    A = M['manchon' + n] = Atelier(135 + k); A.lathe('uni', [(r * .8, -l), (r * .97, -l + .07), (r, 0), (r * .97, l - .07), (r * .8, l)], 32, (0, r, z), '#ffffff', r=(0, 0, PI / 2), sub=2, jit=0)
outil('', 0, .68, .34, 1.02, [(.76, .34, 1.02), (.88, .5, 1.0), (.7, .8, .88), (.12, .82, .74), (0, .79, .6)], [(0, .8, .68), (0, .72, .42)])
outil('_geant', 30, 1.4, .52, 1.3, [(1.48, .52, 1.3), (1.64, .8, 1.26), (1.35, 1.14, 1.06), (.2, 1.12, .88), (0, .98, .7)], [(0, 1.0, .76), (0, .84, .44)])
A = M['geant'] = Atelier(136); A.lathe('uni', [(.0005, -.72), (.4, -.72), (.46, -.64), (.46, .64), (.4, .72), (.0005, .72)][1:], 32, (0, .28, 0), JAUNE, r=(0, 0, PI / 2), jit=0); [tore(A, .46, .05, (x, .28, 0), BLANC, 0, PI / 2) for x in (-.4, 0, .4)]; A.tube('uni', [(.74, .28, 0), (.95, .2, 0), (.9, -.2, 0), (.3, -.32, 0), (0, -.4, 0)], .07, 10, 5, METAL, jit=0); A.tube('uni', [(0, -.36, 0), (0, -.95, 0)], [.13, .17], 16, 2, ROUGE, jit=0)
A = M['bombe'] = Atelier(137)  # bombe de peinture : boule violette, peinture crème qui déborde du goulot, mèche allumée
A.ball('uni', .62, (0, 0, 0), n=36, tint='#7a55e0', jit=0); A.lathe('uni', [(.3, .5), (.3, .74), (.25, .8), (.0005, .8)], 28, tint=JAUNE, jit=0); tore(A, .3, .06, (0, .74, 0), '#f0a93a', n=28)
A.lathe('uni', [(.44, .46), (.4, .53), (.24, .6), (.0005, .6)], 28, tint=ROSE, jit=0)
for k, l in enumerate((.42, .2, .52, .28, .46, .18, .36)):
    a = k / 7 * TAU; L = [(math.sin(a) * math.cos(p) * .635, math.sin(p) * .635, math.cos(a) * math.cos(p) * .635) for p in np.linspace(.86, .86 - l * 1.9, 5)]; A.tube('uni', L, [.13, .11, .09, .09, .1], 10, 3, ROSE, jit=0); A.ball('uni', .105, L[-1], n=10, tint=ROSE, jit=0)
A.tube('uni', [(0, .78, 0), (.03, .96, 0), (.16, 1.1, 0), (.32, 1.1, 0)], .05, 10, 5, BLANC, jit=0); A.ball('lumiere', .11, (.36, 1.1, 0), n=12, tint='#ffc23a', jit=0); A.prism('lumiere', ETOILE(.2, .45), .07, (.36, 1.1, 0), tint='#ffdf6a', jit=0); A.ball('uni', .13, (-.27, .1, .54), (.8, 1.3, .4), 10, (0, -.45, .35), tint='#b9a2ff', jit=0)

# ---------- Le bureau du peintre ----------
for n, c, g in (('pot_rose', ROSE, 1), ('pot_jaune', JAUNE, 2), ('pot_violet', VIOLET, 3), ('pot_vert', VERT, 4)):
    A = M[n] = Atelier(140 + g); pot(A, c, graine=g); flaque(A, (1.2, 0, 2.6), .9, c, g)
A = M['crayons'] = Atelier(145)  # grande tasse à crayons, avec un sourire
A.lathe('uni', [(2.2, 0), (2.4, .25), (2.45, 3.9), (2.3, 4.15), (2.1, 4.1), (2.05, 3.0), (.0005, 3.0)], 48, tint='#fff0d8', sub=2, jit=0); tore(A, 2.42, .16, (0, .9, 0), ROSE, n=48); tore(A, 2.45, .16, (0, 3.45, 0), VERT, n=48); [A.ball('uni', .2, (s * .62, 2.35, 2.42), (.9, 1.2, .5), 14, tint='#4a3458', jit=0) for s in (-1, 1)]; boudin(A, [(-.32, 1.9, 2.46), (0, 1.72, 2.5), (.32, 1.9, 2.46)], .07, '#4a3458', 4); [A.ball('uni', .2, (s * 1.05, 1.95, 2.24), (1.1, .7, .4), 12, tint='#ffb0c4', jit=0) for s in (-1, 1)]
A.tube('uni', [(2.3, 3.2, 0), (3.5, 3.1, 0), (3.6, 1.6, 0), (2.35, 1.2, 0)], .3, 16, 6, '#fff0d8', jit=0)
for x, z, h, c, rx, rz in ((-1.1, -.3, 6.4, ROUGE, -.05, .16), (-.2, -.9, 7.4, JAUNE, -.12, .03), (1.0, -.6, 6.6, VIOLET, -.08, -.14), (.3, .6, 5.6, VERT, .1, -.05)): crayon(A, (x, .8, z), h, .42, c, 0, rx, rz)
pinceau(A, (-.7, .8, .7), 6.6, .42, '#ff9f6b', ROSE, 0, .1, .1); pinceau(A, (1.2, .8, .4), 7.2, .4, '#8fc4ff', JAUNE, 0, .04, -.2)
A = M['palette'] = Atelier(146)
ct = [(math.cos(a) * 3.6 * (1 + .1 * math.sin(2 * a)) , math.sin(a) * 2.6 * (1 + .08 * math.cos(3 * a))) for a in np.linspace(0, TAU, 49)[:-1]]
A.prism('uni', ct, .34, (0, .2, 0), (-PI / 2, 0, 0), tint=BOIS, jit=0); A.lathe('uni', [(.62, 0), (.0005, .02)], 28, (2.1, .39, 1.0), '#8a5a35', jit=0); tore(A, .62, .09, (2.1, .39, 1.0), BOIS2, n=28); [flaque(A, (x, .36, z), r, c, i, .26) for i, (x, z, r, c) in enumerate(((-2.5, .3, .55, ROUGE), (-1.7, -1.1, .55, JAUNE), (-.3, -1.6, .55, VERT), (1.2, -1.4, .55, VIOLET), (2.5, -.6, .5, ROSE), (-1.2, 1.1, .62, BLANC)))]; pinceau(A, (-1.0, .62, 2.6), 5.2, .3, ROUGE, VIOLET, .5, 0, -PI / 2 + .03)
for i, c in enumerate((ROSE, VERT, VIOLET)): A = M[f'tube{i}'] = Atelier(147 + i); tube(A, c)
A = M['livres'] = Atelier(150); livre(A, 6.6, 4.6, 1.1, (0, 0, 0), .1, '#8f7bff'); livre(A, 6.0, 4.2, .95, (.1, 1.1, 0), -.14, '#ffb25c'); livre(A, 5.4, 4.0, 1.0, (-.1, 2.05, .1), .06, '#6fcf97')
A = M['chat'] = Atelier(151)  # le chat du peintre dort en boule ; posé sur les livres par le jeu
P, P2 = '#fff1dc', '#ffb27a'; A.ball('uni', 1.5, (0, .95, 0), (1.35, .72, 1.05), 36, tint=P, jit=0); A.ball('uni', .95, (.75, 1.35, -.15), (1.1, .62, .9), 26, tint=P2, jit=0); A.ball('uni', .95, (-1.35, .98, .75), (1.06, .88, .95), 30, tint=P, jit=0)
for s in (-1, 1): A.lathe('uni', [(.34, 0), (.24, .3), (.05, .6), (.0005, .62)], 14, (-1.35 + s * .52, 1.58, .62), P2 if s > 0 else P, r=(0, 0, -s * .3), sub=2, jit=0); boudin(A, [(-1.35 + s * .38 - .16, 1.05, 1.58), (-1.35 + s * .38, .94, 1.63), (-1.35 + s * .38 + .16, 1.05, 1.58)], .05, '#5a3f4d', 4); A.ball('uni', .16, (-1.35 + s * .62, .8, 1.5), (1.1, .7, .4), 10, tint='#ffa9b8', jit=0)
A.ball('uni', .11, (-1.35, .88, 1.66), (1.2, .8, .7), 10, tint='#ff8fa3', jit=0); A.tube('uni', [(1.7, .5, -.5), (2.1, .42, .6), (1.3, .4, 1.6), (0, .36, 1.95), (-.9, .4, 1.85)], [.3, .34, .34, .32, .2], 16, 6, P2, jit=0); [flaque(A, (x, y, z), .2, c, i, .05) for i, (x, y, z, c) in enumerate(((-.1, 2.0, .3, ROSE), (.35, 1.95, .5, VIOLET)))]
A = M['aquarelle'] = Atelier(152); A.box('uni', 7, .7, 3.8, (0, .35, 0), b=.25, seg=3, tint=BLANC, jit=0)
for i in range(10): x, z = -2.6 + (i % 5) * 1.3, (-.85, .85)[i // 5]; A.box('uni', 1.1, .3, 1.35, (x, .72, z), b=.13, seg=2, tint='#e4e8f2', jit=0); A.ball('uni', .48, (x, .84, z), (1, .32, 1.2), 16, tint=(ROUGE, '#ff9f43', JAUNE, VERT, '#4fbf9a', '#7ab8ff', '#5f7bff', VIOLET, ROSE, '#8a5a3c')[i], jit=0)
with A.at((0, .6, -1.9), 0, 1, -.5): A.box('uni', 7, 3.6, .35, (0, 1.8, 0), b=.17, seg=3, tint=ROUGE, jit=0); A.box('uni', 6.3, 2.9, .1, (0, 1.8, .18), b=.04, seg=2, tint=BLANC, jit=0); flaque_ = [A.ball('uni', .5, (x, y, .24), (1.2, .9, .12), 16, tint=c, jit=0) for x, y, c in ((-1.8, 1.4, ROSE), (-.3, 2.2, JAUNE), (1.5, 1.5, VERT))]
A = M['chevalet'] = Atelier(153)  # un petit tableau : la comète au-dessus des collines
for s in (-1, 1): A.tube('uni', [(s * 2.4, 0, .9), (s * .5, 7.6, -.6)], .2, 12, 2, BOIS2, jit=0)
A.tube('uni', [(0, 0, -2.6), (0, 7.2, -.6)], .2, 12, 2, BOIS2, jit=0); A.box('uni', 5.6, .3, .9, (0, 1.9, .75), b=.12, seg=2, tint=BOIS2, jit=0)
with A.at((0, 2.05, .75), 0, 1, -.18):
    A.box('uni', 5.2, 4.0, .3, (0, 2, 0), b=.1, seg=2, tint=BLANC, jit=0); A.box('uni', 4.7, 3.5, .06, (0, 2, .16), b=.02, seg=1, tint='#6f7bf0', jit=0); [A.ball('uni', r, (x, y, .17), (1, sy, .06), 24, tint=c, jit=0) for x, y, r, sy, c in ((-1.2, .55, 1.0, .6, VERT), (.95, .5, 1.3, .55, '#5cc9a7'))]
    A.prism('uni', ETOILE(.5, .55), .12, (.7, 2.75, .22), tint=JAUNE, jit=0); [boudin(A, [(.3, 2.8 + d, .22), (-.6, 3.0 + d, .22), (-1.7, 2.75 + d, .22)], .07, c, 4) for d, c in ((.16, ROSE), (-.05, JAUNE), (-.26, BLANC))]
A = M['mannequin'] = Atelier(154)  # pantin de bois : il peint aussi
rond(A, 1.5, .4, (0, 0, 0), BOIS2); A.tube('uni', [(0, .3, -.3), (0, 2.6, -.3)], .1, 10, 1, METAL, jit=0); W2 = '#efc08a'
for q, r, s in (((0, 2.9, 0), .55, (1.15, .8, .85)), ((0, 4.2, 0), .8, (1.05, 1.1, .75)), ((0, 5.75, .05), .62, (.88, 1.12, .92))): A.ball('uni', r, q, s, 24, tint=W2, jit=0)
[A.ball('uni', .2, q, n=12, tint=BOIS2, jit=0) for q in ((0, 3.35, 0), (0, 5.08, 0), (-.95, 4.6, 0), (.95, 4.6, 0), (-1.75, 3.9, .5), (1.7, 5.3, .5), (-.4, 1.65, .2), (.45, 1.65, -.1))]
for a, b in (((-.95, 4.6, 0), (-1.75, 3.9, .5)), ((-1.75, 3.9, .5), (-1.1, 3.4, 1.2)), ((.95, 4.6, 0), (1.7, 5.3, .5)), ((1.7, 5.3, .5), (1.6, 6.3, 1.0)), ((-.35, 2.6, 0), (-.4, 1.65, .2)), ((-.4, 1.65, .2), (-.45, .55, 0)), ((.35, 2.6, 0), (.45, 1.65, -.1)), ((.45, 1.65, -.1), (.5, .55, .1))): m = tuple((np.array(a) + b) / 2); A.tube('uni', [a, m, b], [.17, .27, .15], 14, 4, W2, jit=0)
pinceau(A, (1.25, 5.6, 1.0), 2.6, .22, ROUGE, ROSE, 0, 0, -.25); A.lathe('uni', [(.78, 0), (.85, .14), (.6, .42), (.0005, .5)], 24, (.1, 6.3, 0), ROUGE, sub=2, r=(0, 0, -.2), jit=0); A.ball('uni', .1, (.2, 6.86, 0), n=8, tint=ROUGE, jit=0)
A = M['lampe'] = Atelier(155); rond(A, 1.9, .5, (0, 0, 0), JAUNE, .2); A.tube('uni', [(0, .4, 0), (-.9, 3.4, -.3)], .17, 12, 2, METAL, jit=0); A.tube('uni', [(-.9, 3.4, -.3), (.9, 6.4, .4)], .17, 12, 2, METAL, jit=0); [A.ball('uni', .36, q, n=16, tint=ROUGE, jit=0) for q in ((-.9, 3.4, -.3), (.9, 6.4, .4))]
with A.at((1.2, 6.4, .7), .35, 1, .55, -.4): A.lathe('uni', [(1.75, -1.3), (1.62, -.9), (.75, .3), (.5, .75), (.0005, .8)], 36, tint=JAUNE, sub=2, jit=0); A.ball('lumiere', .7, (0, -.85, 0), n=20, tint='#fff0b0', jit=0); tore(A, 1.74, .12, (0, -1.3, 0), BLANC, n=36)
A = M['eponge'] = Atelier(156); A.box('uni', 3.0, 1.1, 2.0, (0, .55, 0), b=.34, seg=3, tint=JAUNE, jit=0); A.box('uni', 3.02, .4, 2.02, (0, .22, 0), b=.18, seg=3, tint=VERT, jit=0); [A.ball('uni', .13, (x, 1.08, z), (1, .3, 1), 10, tint='#e0a92e', jit=0) for x, z in ((-.9, .3), (-.2, -.5), (.5, .4), (1.0, -.3), (-.6, -.2))]
A = M['gomme'] = Atelier(157); A.box('uni', 2.4, .8, 1.3, (0, .4, 0), b=.24, seg=3, tint=ROSE, jit=0); A.box('uni', 1.4, .86, 1.36, (.2, .42, 0), b=.1, seg=2, tint='#7ab8ff', jit=0); crayon(A, (-1.9, .3, 1.3), 4.2, .3, VERT, .2, 0, -PI / 2)
def feuille(A, dessin): A.box('uni', 5.2, .06, 3.8, (0, .04, 0), b=.02, seg=1, tint=BLANC, jit=0); dessin(lambda x, z, r, c, s=(1, 1): A.ball('uni', r, (x, .07, z), (s[0], .05, s[1]), 20, tint=c, jit=0), lambda L, c, r=.08: boudin(A, [(x, .08, z) for x, z in L], r, c, 4))
def dessin1(t, l): t(1.5, -.9, .55, JAUNE); [l([(1.5 + math.sin(a) * .75, -.9 + math.cos(a) * .75), (1.5 + math.sin(a) * 1.05, -.9 + math.cos(a) * 1.05)], JAUNE) for a in np.arange(8) / 8 * TAU]; l([(-1.8, 1.2), (-1.8, 0), (-1.0, -.8), (-.2, 0), (-.2, 1.2), (-1.8, 1.2)], ROUGE); l([(-1.2, 1.2), (-1.2, .5), (-.8, .5), (-.8, 1.2)], VIOLET); l([(-2.3, 1.35), (0, 1.3), (2.3, 1.4)], VERT, .11)
def dessin2(t, l): [l([(-1.8 + d, 1.3), (-1.2 + d * .8, -.5 + d * .8), (0, -1.2 + d), (1.2 - d * .8, -.5 + d * .8), (1.8 - d, 1.3)], c, .1) for d, c in ((0, ROUGE), (.28, JAUNE), (.56, VERT), (.84, VIOLET))]; t(-1.8, 1.35, .4, '#bfe0ff', (1.4, .8)); t(1.8, 1.35, .4, '#bfe0ff', (1.4, .8))
A = M['dessin1'] = Atelier(158); feuille(A, dessin1)
A = M['dessin2'] = Atelier(159); feuille(A, dessin2)

exec(SRC[SRC.index('\nMAT = materials(); objs = []'):].replace("'pluie')", "'peinture')"))
log('triangles', {n: sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in objs if o.name.rsplit('_', 1)[0] == n) for n in M})
