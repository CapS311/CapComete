# Arène du mini-jeu Extincteur Express : une avenue façon New York, son toit de départ, ce qu'on percute en route, et la planète pour la grande fin. Style pâte à modeler.
# blender -b --factory-startup --python extincteur.py -- cuire
# Les immeubles regardent vers z positif, façade en z = 0. La route d'un tronçon va de z = 0 à z = -60 (PAS dans shared/extincteur.js). Tailles des obstacles : voir OBJETS au même endroit.
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'prout.py'), encoding='utf8').read().split('\nM = {}\n')[0])
BLANC, NUIT_, VITRE, VITRE2, ROUTE, TROTT, PNEU, CHROME = '#fff8ea', '#3b3768', '#8fdcff', '#5cb8f0', '#77749c', '#ecd9c0', '#35314f', '#e8ecf8'
M = {}
def ici(nom, seed): M[nom] = Atelier(seed); return M[nom]
def B(A, w, h, d, p, c, b=.12, seg=2, r=(0, 0, 0)): A.box('uni', w, h, d, p, r, b=b, seg=seg, tint=c, jit=0)
def roue(A, x, y, z, r=.42, e=.3): A.cyl('uni', r, r, e, (x, y, z), 20, (0, 0, PI / 2), .1, tint=PNEU, jit=0); A.cyl('uni', r * .55, r * .55, e + .06, (x, y, z), 14, (0, 0, PI / 2), .05, tint=CHROME, jit=0)
def baie(A, x, y, z, w, h, cadre=BLANC, v=VITRE, appui=True):
    cube(A, w + .34, h + .34, .3, (x, y, z), cadre, .12); cube(A, w, h, .3, (x, y, z + .08), v, .06); cube(A, .1, h, .3, (x, y, z + .13), cadre, .04)
    if appui: cube(A, w + .7, .26, .6, (x, y - h / 2 - .2, z + .1), cadre, .1)

# ---------- La rue : un tronçon avec son carrefour ----------
A = ici('rue', 301); W_ = 10.4
A.grid('uni', lambda u, v: (-75 + 150 * u, 0, -9 * v), 60, 5, tint=ROUTE, flip=True, jit=0)
A.grid('uni', lambda u, v: (-W_ + 2 * W_ * u, 0, -9 - 51 * v), 14, 30, tint=ROUTE, flip=True, jit=0)
for s in (-1, 1):
    cube(A, 60, .4, 51, (s * (W_ + 34), .0, -34.5), TROTT, .18); [cube(A, 4.1, .4, 8.5, (s * (W_ + 2), .0, -13.25 - j * 8.5), TROTT, .06) for j in range(6)]; [cube(A, .5, .5, 8.52, (s * (W_ + .1), .02, -13.25 - j * 8.5), BLANC, .16) for j in range(6)]
    for i in range(12): B(A, 3.1, .06, .1, (s * 12.2, .2, -11 - i * 4.3), '#d2bb9f', .02, 1)
for i in range(9): B(A, 1.25, .05, 3.2, (-8.4 + i * 2.1, .01, -7), BLANC, .02, 1)
for x in (-4.85, 4.85): [B(A, .24, .05, 3.4, (x, .01, -14.5 - i * 7.3), BLANC, .02, 1) for i in range(7)]
for x in (-.28, .28): [cube(A, .2, .05, 8, (x, .01, -14.5 - j * 8), '#ffc93a', .02) for j in range(6)]
for x, z in ((-2.4, -26), (6.6, -44)): A.cyl('uni', .75, .75, .1, (x, 0, z), 24, b=.04, tint='#5c5a80', jit=0); [B(A, .9 - abs(k) * .5, .05, .1, (x, .05, z + k * .35), '#77749c', .02, 1) for k in (-1, 0, 1)]

# ---------- Les immeubles ----------
def corniche(A, w, d, y, c, e=.5): cube(A, w + e * 2, .5, d + e, (0, y, -d / 2 + e / 2), c, .2); cube(A, w + e, .45, d + e / 2, (0, y - .45, -d / 2 + e / 4), c, .16)
def vitrine(A, w, c, c2, h=4.2):
    cube(A, w + .1, h, .6, (0, h / 2, .1), c, .2); [cube(A, w * .36, h * .6, .3, (s * w * .27, h * .44, .36), VITRE, .1) for s in (-1, 1)]; cube(A, 1.7, 3, .3, (0, 1.5, .38), c2, .14); cube(A, 1.1, 1.4, .3, (0, 2, .44), VITRE, .1); A.ball('uni', .12, (.6, 1.3, .6), n=8, tint=OR, jit=0); cube(A, w * .84, .85, .4, (0, h - .55, .42), c2, .2)
def citerne(A, x, y, z, s=1):
    with A.at((x, y, z), .4, s): [tige(A, (a, 0, b), (a * .85, 2.2, b * .85), .13, '#8a5a48') for a in (-1, 1) for b in (-1, 1)]; A.lathe('uni', [(.0005, 2), (1.55, 2), (1.62, 2.3), (1.55, 4.6), (.0005, 4.6)], 20, tint='#d98a52', jit=0); [tore(A, 1.62, .08, (0, h, 0), '#9c5f3b', n=20) for h in (2.6, 4.1)]; A.lathe('uni', [(1.85, 4.5), (1.8, 4.7), (.0005, 6.1)], 20, tint='#ff7a5c', jit=0)
def corps(A, w, h, d, c):
    cube(A, w, h, d, (0, h / 2, -d / 2), c, .3)
    for s in (-1, 1): # côtés, visibles aux carrefours : hautes fenêtres toutes simples
        for z in (-2.6, -5.5, -8.4): cube(A, .3, h - 8, 1.7, (s * (w / 2 + .02), 5 + (h - 8) / 2, z), VITRE2, .1)
        for y in np.arange(7.4, h - 3.4, 3.6): cube(A, .3, 1.0, d - .6, (s * (w / 2 + .06), y, -d / 2), c, .1)

A = ici('imm0', 311); w, h, d = 12.6, 20, 11; corps(A, w, h, d, '#e8674f'); vitrine(A, w - 1.4, '#3f9fd8', '#ffc93a'); corniche(A, w, d, h, '#fff0dc')  # briques et escalier de secours
for j in range(4): [baie(A, x, 6.6 + j * 3.6, 0, 1.5, 2.1, '#fff0dc') for x in (-4.4, -1.5, 1.5, 4.4)]
for j in range(4):
    y = 5.2 + j * 3.6; cube(A, 5.4, .16, 1.5, (0, y, .95), NUIT_, .06); [tige(A, (-2.7, y + k, 1.65), (2.7, y + k, 1.65), .06, NUIT_, 5) for k in (.5, 1)]; [tige(A, (x, y, 1.65), (x, y + 1, 1.65), .05, NUIT_, 5) for x in (-2.7, -.9, .9, 2.7)]
    if j < 3: s = 1 if j % 2 else -1; [tige(A, (s * 2.2, y, .95 + k), (-s * 1.6, y + 3.6, .95 + k), .08, NUIT_, 5) for k in (-.3, .3)]
for i in range(16): x = A.r.uniform(-5.8, 5.8); y = A.r.uniform(5, 19); cube(A, .85, .32, .2, (x, y, 0), '#f58a6c', .09)
citerne(A, 2.6, h, -6)

A = ici('imm1', 312); h = 28; corps(A, w, h, d, '#ffd98a'); vitrine(A, w - 1.4, '#4fb8a0', '#ff7a8c'); corniche(A, w, d, h, '#ff9f5c')
for j in range(6): [baie(A, x, 6.8 + j * 3.6, 0, 2.2, 2.0, '#fff8ea', VITRE2) for x in (-4, 0, 4)]
for x in (-6, -2, 2, 6): cube(A, .7, h - 4.6, .5, (x, 4.6 + (h - 4.6) / 2, .05), '#ffc266', .2)
cube(A, 5, 3, 5, (-2, h + 1.4, -5.5), '#ffc266', .3); [tige(A, (4, h, -4), (4, h + 4.5, -4), .1, NUIT_)]; A.ball('uni', .3, (4, h + 4.6, -4), n=10, tint='#ff5a5f', jit=0)

A = ici('imm2', 313); c, c2 = '#b79df0', '#8f74dc'; corps(A, w, 22, d, c); vitrine(A, w - 1.4, c2, '#ffc93a')  # tour à étages, flèche dorée
for (ww, y0, hh) in ((9.6, 22, 12), (6.6, 34, 8), (3.8, 42, 5)): cube(A, ww, hh, ww * .85, (0, y0 + hh / 2, -d / 2), c, .35); cube(A, ww + .5, .5, ww * .85 + .5, (0, y0 + hh, -d / 2), OR, .2)
cube(A, w + .4, .5, d + .4, (0, 22, -d / 2), OR, .2); A.lathe('uni', [(1.5, 47), (1.2, 48.5), (.5, 50), (.3, 53), (.0005, 57)], 14, (0, 0, -d / 2), OR, jit=0)
for j in range(5): [baie(A, x, 6.8 + j * 3.3, 0, 1.3, 2.2, c2, '#ffe9a0', False) for x in (-4.6, -2.3, 0, 2.3, 4.6)]
for j in range(3): [baie(A, x, 24.4 + j * 3.4, -d / 2 + 4.08, 1.3, 2.1, c2, '#ffe9a0', False) for x in (-2.9, 0, 2.9)]
[baie(A, x, 38, -d / 2 + 2.82, 1.2, 4, c2, '#ffe9a0', False) for x in (-1.4, 1.4)]

A = ici('imm3', 314); h = 38; corps(A, w, h, d, '#58c8e8'); vitrine(A, w - 1.2, '#fff8ea', '#ff8a5c')  # tour de verre
for j in range(9): cube(A, w - 1.4, 2.5, .3, (0, 6.6 + j * 3.45, .04), ('#a8ecff', '#8fdcff')[j % 2], .14); cube(A, w + .3, .36, .6, (0, 8.3 + j * 3.45, .05), BLANC, .14)
for x in (-6, -3, 0, 3, 6): cube(A, .3, h - 4.8, .5, (x, 4.8 + (h - 4.8) / 2, .12), BLANC, .12)
cube(A, w + .5, .8, d + .5, (0, h, -d / 2), BLANC, .3); cube(A, 4, 2.6, 4, (2, h + 1.4, -6), '#d8e4f8', .3); tige(A, (-3, h, -5), (-3, h + 8, -5), .16, BLANC); A.ball('uni', .4, (-3, h + 8, -5), n=10, tint='#ff5a5f', jit=0)

A = ici('imm4', 315); h = 16.5; corps(A, w, h, d, '#ff9fb4'); vitrine(A, w - 1.4, '#a06fd8', '#4fcfc4'); corniche(A, w, d, h, BLANC)  # petit immeuble rose, beignet géant sur le toit
for j in range(3): [baie(A, x, 6.8 + j * 3.5, 0, 1.7, 2.1, BLANC) for x in (-4.2, -1.4, 1.4, 4.2)]
for x in (-3, 3): tige(A, (x, h, -3), (x * .7, h + 3, -3), .2, NUIT_, 8)
A.lathe('uni', [(3.1 + math.cos(a) * 1.45, math.sin(a) * 1.25) for a in np.linspace(-PI, PI, 15)], 36, (0, h + 5.8, -3), '#f2b46a', r=(PI / 2, 0, 0), jit=0); A.lathe('uni', [(3.1 + math.cos(a) * 1.55, math.sin(a) * 1.36) for a in np.linspace(.12, PI - .12, 11)], 36, (0, h + 5.8, -2.95), '#ff6fa8', r=(PI / 2, 0, 0), jit=0)
for i in range(26): a = i * 2.4; r = 3.1 + .8 * math.sin(i * 1.7); cube(A, .62, .22, .22, (math.cos(a) * r, h + 5.8 + math.sin(a) * r, -2.95 + 1.36 * math.sqrt(max(.05, 1 - ((r - 3.1) / 1.55) ** 2))), ('#fff8ea', '#ffd23f', '#5cc9f0', '#8fe05a')[i % 4], .1, rz=i)

for k, (c, c2, h) in enumerate((('#f2a07a', '#fff0dc', 24), ('#9fb4f0', '#dfe8ff', 40), ('#f7cf8f', '#fff8ea', 32), ('#8fd8c8', '#e8fff8', 52))):  # loin : silhouettes simples
    A = ici(f'loin{k}', 320 + k); cube(A, 13, h, 13, (0, h / 2, 0), c, .4); cube(A, 13.6, .7, 13.6, (0, h, 0), c2, .3)
    if k in (1, 3): cube(A, 8, h * .28, 8, (0, h * 1.14, 0), c, .4); cube(A, 8.5, .6, 8.5, (0, h * 1.28, 0), c2, .2); tige(A, (0, h * 1.28, 0), (0, h * 1.5, 0), .3, c2)
    for ry in range(4):
        with A.at((0, 0, 0), ry * PI / 2): [cube(A, 1.7, h * .84, .3, (x, h * .5, 6.45), VITRE if k % 2 else VITRE2, .12) for x in (-4.4, -1.5, 1.5, 4.4)]; [cube(A, 12, .45, .3, (0, y, 6.55), c, .1) for y in np.arange(4, h * .9, 4)]

# ---------- Mobilier ----------
A = ici('lampadaire', 330); A.lathe('uni', [(.42, 0), (.36, .3), (.18, .6), (.13, 1), (.11, 6.2)], 14, tint='#3f8f7a', jit=0); A.tube('uni', [(0, 6, 0), (0, 6.9, .3), (0, 7.1, 1.2), (0, 6.9, 2)], .11, 10, 4, '#3f8f7a', jit=0); A.lathe('uni', [(.0005, .35), (.3, .3), (.55, 0), (.0005, 0)], 16, (0, 6.7, 2), '#3f8f7a', jit=0); A.ball('uni', .34, (0, 6.62, 2), (1, .8, 1), 14, tint='#fff2b0', jit=0)
A = ici('borne', 331); A.lathe('uni', [(.46, 0), (.46, .16), (.3, .24), (.3, .95), (.38, 1), (.38, 1.1), (.27, 1.3), (.0005, 1.42)], 18, tint='#ff5a4a', jit=0); A.ball('uni', .1, (0, 1.45, 0), n=10, tint=OR, jit=0); [A.cyl('uni', .15, .15, .3, (s * .36, .75, 0), 12, (0, 0, PI / 2), .05, tint=OR, jit=0) for s in (-1, 1)]; A.cyl('uni', .19, .19, .26, (0, .7, .34), 12, (PI / 2, 0, 0), .05, tint=OR, jit=0)
A = ici('arbre', 332); A.tube('uni', [(0, 0, 0), (.08, 1.4, 0), (0, 2.8, 0)], [.24, .17, .14], 10, 3, '#a8683f', jit=0); [A.ball('uni', r, p, (1, .92, 1), 16, tint=c, jit=0) for p, r, c in (((0, 3.7, 0), 1.35, '#6fce54'), ((.85, 3.3, .3), .85, '#8fe06a'), ((-.8, 3.4, -.2), .9, '#5cbc4c'), ((.1, 4.7, -.1), .85, '#94e472'))]; B(A, 1.7, .3, 1.7, (0, .12, 0), '#c98a5c', .1)
A = ici('boite', 333); B(A, .95, 1.1, .85, (0, .95, 0), '#3f7ff0', .2, 3); A.cyl('uni', .47, .47, .93, (0, 1.42, 0), 18, (0, 0, PI / 2), .12, tint='#3f7ff0', jit=0); B(A, .6, .12, .1, (0, 1.4, .47), BLANC, .05); [B(A, .16, .5, .16, (x, .2, z), NUIT_, .05) for x in (-.33, .33) for z in (-.28, .28)]
A = ici('kiosque', 334); B(A, 3, 2.6, 2, (0, 1.4, 0), '#4fb8a0', .18, 3); B(A, 2.5, 1.2, .2, (0, 1.9, 1), '#2f6f6a', .06); B(A, 2.8, .2, .8, (0, 1.2, 1.2), BLANC, .08); [B(A, .4, .55, .06, (-1 + i * .5, 1.6, 1.3), ('#ff7a5c', '#ffd23f', '#5cc9f0', '#ff9fc8', '#8fe05a')[i], .02, 1, (-.3, 0, 0)) for i in range(5)]; raye(A, [(2.1, 2.7), (2.05, 2.95), (.0005, 3.9)], 32, 4, [lin('#ff6f61'), lin('#fff8ea')], .02, 8)

# ---------- Ce qu'on percute ----------
def auto(nom, seed, c, taxi=False, h=1.0):
    A = ici(nom, seed); B(A, 2.15, .75 * h, 4.7, (0, .72, 0), c, .3, 3); B(A, 1.8, .85, 2.5, (0, 1.28, .25), c, .32, 3); [B(A, .1, .48, 1.0, (s * .88, 1.32, z), VITRE, .1, 2) for s in (-1, 1) for z in (-.32, .82)]; B(A, 1.5, .5, .12, (0, 1.32, -.98), VITRE, .1, 2, (.25, 0, 0)); B(A, 1.5, .46, .12, (0, 1.32, 1.47), VITRE, .1, 2, (-.2, 0, 0))
    for s in (-1, 1): [roue(A, s * .95, .42, z) for z in (-1.5, 1.5)]; A.ball('uni', .2, (s * .72, .82, -2.3), (1, 1, .5), 12, tint='#fff6c0', jit=0); A.ball('uni', .16, (s * .75, .82, 2.32), (1.2, .8, .4), 10, tint='#ff5a5f', jit=0)
    [B(A, 2.2, .24, .3, (0, .48, z), CHROME, .1, 2) for z in (-2.32, 2.32)]
    if taxi: [B(A, .3, .2, .06, (s * 1.075, .88, -1.8 + i * .6), NUIT_ if i % 2 else BLANC, .02, 1) for s in (-1, 1) for i in range(7)]; B(A, 1.0, .32, .4, (0, 1.82, .2), BLANC, .12, 3); B(A, .6, .14, .43, (0, 1.82, .2), NUIT_, .05)
auto('taxi', 340, '#ffc51f', True); auto('voiture0', 341, '#ff5f57'); auto('voiture1', 342, '#4f9ff5'); auto('voiture2', 343, '#7fd860')
A = ici('bus', 344); B(A, 2.8, 2.7, 10.6, (0, 1.95, 0), '#ff7a3d', .4, 3); B(A, 2.86, .5, 10.4, (0, 1.05, 0), BLANC, .18, 2); B(A, 2.4, .3, 9.6, (0, 3.36, 0), BLANC, .14, 2)
for s in (-1, 1): [B(A, .1, 1.05, 1.35, (s * 1.4, 2.35, -4.1 + i * 1.64), VITRE, .16, 2) for i in range(6)]; [roue(A, s * 1.25, .52, z, .52, .34) for z in (-3.4, 3.4)]
for z, s in ((-5.3, -1), (5.3, 1)): B(A, 2.3, 1.2, .12, (0, 2.4, z), VITRE, .2, 2); B(A, 1.6, .36, .14, (0, 3.18, z), '#ffd23f', .08); [A.ball('uni', .2, (x, 1.1, z), (1, 1, .5), 10, tint='#fff6c0' if s < 0 else '#ff5a5f', jit=0) for x in (-1, 1)]
A = ici('panneau', 345); A.tube('uni', [(0, 0, 0), (0, 3.1, 0)], .1, 10, 3, CHROME, jit=0); A.cyl('uni', 1.0, 1.0, .18, (0, 2.35, .1), 30, (PI / 2, 0, 0), .07, tint=BLANC, jit=0); A.cyl('uni', .84, .84, .2, (0, 2.35, .12), 30, (PI / 2, 0, 0), .06, tint='#ff4f4f', jit=0); B(A, 1.15, .3, .12, (0, 2.35, .22), BLANC, .06); A.lathe('uni', [(.4, 0), (.36, .12), (.0005, .16)], 16, tint='#5c5a80', jit=0)
A = ici('feu', 346)  # mât à gauche (x = -6), bras au-dessus de la route
A.lathe('uni', [(.45, 0), (.4, .4), (.2, .7), (.16, 7)], 14, (-6.2, 0, 0), '#4a4580', jit=0); A.tube('uni', [(-6.2, 6.6, 0), (-3, 7, 0), (5.1, 7, 0)], .15, 10, 4, '#4a4580', jit=0)
for x in (-2.6, 1.2, 4.6): B(A, .85, 2.1, .7, (x, 6.0, 0), '#ffc51f', .2, 3); [(A.ball('uni', .27, (x, 6.6 - i * .6, .3), (1, 1, .5), 14, tint=c, jit=0), A.ball('uni', .27, (x, 6.6 - i * .6, -.3), (1, 1, .5), 14, tint=c, jit=0)) for i, c in enumerate(('#ff3f3f', '#ffd23f', '#4fe07a'))]
A = ici('canape', 347); R1, R2 = '#ff6f9f', '#ff94b8'; B(A, 5.6, .7, 1.5, (0, 1.0, 0), R1, .28, 3); B(A, 5.6, 1.2, .55, (0, 1.6, -.6), R1, .26, 3); [B(A, .65, 1.15, 1.6, (s * 2.75, 1.3, 0), R1, .3, 3) for s in (-1, 1)]; [B(A, 1.6, .4, 1.1, ((i - 1) * 1.65, 1.42, .12), R2, .18, 3) for i in range(3)]; [A.ball('uni', .13, (s * 2.6, .6, z), n=10, tint='#a8683f', jit=0) for s in (-1, 1) for z in (-.5, .5)]
A = ici('demenageur', 348); PEAU = '#e8b08a'; [A.tube('uni', [(s * .16, .7, 0), (s * .2, .12, 0)], .15, 10, 2, '#3f6fd0', jit=0) for s in (-1, 1)]; [A.ball('uni', .17, (s * .2, .1, .08), (1, .7, 1.4), 12, tint='#6a4a3a', jit=0) for s in (-1, 1)]; A.ball('uni', .42, (0, 1.05, 0), (1, 1.05, .85), 18, tint='#3f6fd0', jit=0); A.ball('uni', .38, (0, 1.28, 0), (1, .7, .86), 16, tint='#ffd23f', jit=0); A.ball('uni', .33, (0, 1.85, 0), n=18, tint=PEAU, jit=0)
A.ball('uni', .35, (0, 1.97, -.02), (1, .7, 1), 16, tint='#ff5a4a', jit=0); B(A, .5, .08, .3, (0, 1.96, .36), '#ff5a4a', .04); [A.ball('uni', .05, (s * .12, 1.84, .3), (1, 1.4, .6), 8, tint=NUIT_, jit=0) for s in (-1, 1)]; A.ball('uni', .13, (0, 1.72, .3), (1.5, .55, .6), 10, tint='#6a3d24', jit=0); [A.tube('uni', [(s * .38, 1.35, 0), (s * .55, 1.15, .3), (s * .4, 1.0, .6)], .11, 9, 3, PEAU, jit=0) for s in (-1, 1)]
A = ici('trampoline', 349); tore(A, 1.55, .17, (0, .8, 0), '#3f8fff', n=30); A.cyl('uni', 1.42, 1.42, .08, (0, .8, 0), 30, b=.03, tint=NUIT_, jit=0); [tige(A, (math.sin(a) * 1.5, .75, math.cos(a) * 1.5), (math.sin(a) * 1.6, 0, math.cos(a) * 1.6), .09, CHROME, 8) for a in np.arange(6) / 6 * TAU]; [cube(A, .24, .05, .5, (math.sin(a) * 1.0, .86, math.cos(a) * 1.0), '#ffd23f', .02, ry=a) for a in np.arange(8) / 8 * TAU]
A = ici('auvent', 350)  # accroché au mur, qui est en z = -1,7
raies = [('#ff5f57', BLANC)[i % 2] for i in range(8)]
for i, c in enumerate(raies): x = -2.6 + i * .743; B(A, .72, .16, 3.1, (x, 3.4, -.15), c, .07, 2, (.16, 0, 0)); B(A, .72, .55, .14, (x, 2.95, 1.42), c, .07, 2)
[tige(A, (s * 2.8, 3.1, 1.3), (s * 2.8, 2.2, -1.65), .06, CHROME) for s in (-1, 1)]
A = ici('hotdog', 351); B(A, 1.8, 1.0, 2.4, (0, .98, 0), '#ff5a4a', .2, 3); B(A, 1.9, .18, 2.5, (0, 1.5, 0), CHROME, .08, 2); [roue(A, s * .85, .42, .6, .42, .2) for s in (-1, 1)]; tige(A, (0, 1.5, 0), (0, 2.9, 0), .07, CHROME, 8); raye(A, [(1.5, 2.62), (1.35, 2.85), (.8, 3.15), (.0005, 3.3)], 32, 4, [lin('#ffd23f'), lin('#fff8ea')], .02, 8)
A.tube('uni', [(0, 1.75, -1.0), (0, 1.8, 0), (0, 1.75, 1.0)], .3, 14, 4, '#f2b46a', jit=0); A.tube('uni', [(0, 1.98, -1.2), (0, 2.02, 0), (0, 1.98, 1.2)], .19, 12, 4, '#e8573f', jit=0); A.tube('uni', [(.1 * math.sin(i * 1.6), 2.2, -.9 + i * .2) for i in range(10)], .05, 6, 2, '#ffd23f', jit=0)
A = ici('saucisse', 352); A.tube('uni', [(0, 0, -.4), (0, .05, 0), (0, 0, .4)], .14, 10, 3, '#e8573f', jit=0); [A.ball('uni', .14, (0, 0, s * .4), n=10, tint='#e8573f', jit=0) for s in (-1, 1)]

# ---------- Fins de vol ----------
A = ici('benne', 360); [B(A, 4.2, 1.8, .22, (0, 1.2, s * 1.2), '#3fae6a', .1, 2) for s in (-1, 1)]; [B(A, .22, 1.8, 2.5, (s * 2.05, 1.2, 0), '#3fae6a', .1, 2) for s in (-1, 1)]; B(A, 4.1, .2, 2.4, (0, .4, 0), '#2f8a52', .08); [B(A, 4.5, .24, .3, (0, 2.1, s * 1.25), '#55c880', .1) for s in (-1, 1)]; [B(A, .16, 1.5, .12, (x, 1.2, 1.34), '#55c880', .06) for x in (-1.3, 0, 1.3)]; [A.ball('uni', r, p, (1.1, .8, 1), 14, tint=c, jit=0) for p, r, c in (((-1.2, 1.5, .1), .75, NUIT_), ((.3, 1.4, -.2), .85, '#4a4580'), ((1.3, 1.5, .3), .65, '#6a62a8'), ((.7, 1.7, .5), .4, '#ffd23f'))]; [roue(A, s * 1.6, .22, z, .22, .16) for s in (-1, 1) for z in (-.9, .9)]
A = ici('fontaine', 361); A.lathe('uni', [(3.1, 0), (3.2, .2), (3.0, .9), (2.75, .95), (2.65, .5), (.0005, .5)], 36, tint=BLANC, jit=0); A.cyl('uni', 2.7, 2.7, .1, (0, .72, 0), 36, b=.02, tint='#5cd0f0', jit=0); A.lathe('uni', [(.6, .5), (.35, 1.0), (.3, 1.9), (1.4, 2.3), (1.5, 2.45), (1.3, 2.42), (.0005, 2.3)], 28, tint=BLANC, jit=0); A.cyl('uni', 1.3, 1.3, .08, (0, 2.4, 0), 28, b=.02, tint='#5cd0f0', jit=0); A.ball('uni', .38, (0, 2.75, 0), n=16, tint=OR, jit=0)
A = ici('fanion', 362); A.tube('uni', [(0, 0, 0), (0, 2.9, 0)], .06, 10, 2, BLANC, jit=0); A.ball('uni', .13, (0, 2.95, 0), n=12, tint=OR, jit=0); A.lathe('uni', [(.36, 0), (.3, .12), (.0005, .16)], 16, tint='#d8d4ec', jit=0)
A = ici('etoffe', 363); A.grid('uni', lambda u, v: (.05 + 1.6 * u, 2.8 - v * (1 - u * .85) * 1.1 - u * .45, .1 * math.sin(u * 5)), 12, 6, tint='#ffffff', double=True, jit=0); A.grid('uni', lambda u, v: (.05 + 1.6 * u, 2.8 - v * (1 - u * .85) * 1.1 - u * .45, .1 * math.sin(u * 5) - .03), 12, 6, tint='#ffffff', flip=True, jit=0)
A = ici('extincteur', 364)  # debout, poignée en haut, buse vers z positif
A.lathe('uni', [(.0005, -.42), (.13, -.42), (.165, -.38), (.17, -.3), (.17, .12), (.14, .23), (.06, .29), (.0005, .3)], 22, tint='#ff3b30', sub=2, jit=0); A.lathe('uni', [(.172, -.17), (.176, -.15), (.176, .02), (.172, .04)], 22, tint=BLANC, jit=0); A.cyl('uni', .055, .055, .12, (0, .33, 0), 12, b=.02, tint=NUIT_, jit=0); B(A, .07, .05, .3, (0, .42, .05), NUIT_, .02, 2, (-.12, 0, 0)); B(A, .07, .05, .26, (0, .36, .07), NUIT_, .02, 2, (.12, 0, 0)); tore(A, .05, .012, (.09, .37, 0), OR, PI / 2, n=12)
A.tube('uni', [(0, .33, .04), (.02, .3, .22), (.1, .1, .27), (.06, .02, .3)], .03, 8, 4, NUIT_, jit=0); A.lathe('uni', [(.03, 0), (.045, .06), (.085, .2), (.07, .2), (.0005, .12)], 14, (.05, .02, .28), NUIT_, r=(PI / 2, 0, 0), jit=0)

# ---------- Le toit de départ, en haut d'un immeuble en travers de l'avenue ----------
A = ici('toit', 370); H = 30; c = '#f0785c'; cube(A, 27, H - .4, 17, (0, (H - .4) / 2 , 8.6), c, .3); B(A, 27.6, .5, 17.6, (0, H - .25, 8.7), '#ffe4c0', .2, 3)
for i in range(9): [cube(A, 1.46, .06, 1.46, (-12.73 + i * 3 + a * 1.46, H, 1.17 + j * 3 + b * 1.46), ('#ffd8a8', '#ffecc8')[(i + j) % 2], .02) for j in range(5) for a in (0, 1) for b in (0, 1)]
for s in (-1, 1): B(A, .7, 1.1, 17.4, (s * 13.5, H + .5, 8.8), BLANC, .25, 3); B(A, 6.6, 1.1, .7, (s * 10.2, H + .5, .2), BLANC, .25, 3)
B(A, 27.6, 1.1, .7, (0, H + .5, 17.2), BLANC, .25, 3); [B(A, 1.0, .08, .5, (-6 + i * 1.33, H + .02, .35), ('#ffc51f', NUIT_)[i % 2], .02, 1) for i in range(10)]
with A.at((0, 0, 0), PI): [baie(A, x, 5 + j * 3.8, .1, 1.8, 2.2, '#fff0dc') for j in range(6) for x in (-11, -7.4, -3.7, 0, 3.7, 7.4, 11)]
citerne(A, -10.2, H, 9.5, 1.15); B(A, 3, 2.2, 2.4, (10.6, H + 1.1, 9.5), '#cfd8f0', .2, 3); A.cyl('uni', .85, .85, .14, (10.6, H + 2.25, 9.5), 24, b=.05, tint=NUIT_, jit=0); [cube(A, 1.5, .05, .22, (10.6, H + 2.34, 9.5), CHROME, .02, ry=k * PI / 3) for k in range(3)]
for x, z in ((-11.8, 2.6), (11.8, 2.6), (11.9, 5)): B(A, 1.4, .8, 1.4, (x, H + .4, z), '#d98a52', .16, 2); [A.ball('uni', .55, (x + math.sin(k * 2.1) * .32, H + 1.15 + .15 * k, z + math.cos(k * 2.1) * .32), n=14, tint=('#6fce54', '#8fe06a', '#5cbc4c')[k], jit=0) for k in range(3)]; A.ball('uni', .16, (x, H + 1.75, z + .4), n=10, tint='#ff8ac0', jit=0)
for s in (-1, 1): tige(A, (s * 13, H, 1), (s * 13, H + 4.4, 1), .1, NUIT_, 8); guirlande(A, (s * 13, H + 4.3, 1), (s * 13, H + 4.3, 16), 1.0, 8, .3)
A = ici('barbecue', 371); [tige(A, (math.sin(a) * .35, .9, math.cos(a) * .35), (math.sin(a) * .7, 0, math.cos(a) * .7), .07, CHROME, 8) for a in (0, 2.1, 4.2)]; A.lathe('uni', [(.0005, .75), (.5, .85), (.8, 1.25), (.84, 1.35), (.72, 1.35), (.0005, 1.3)], 26, tint='#ff4f4a', jit=0); [cube(A, .05, .05, 1.4 * math.sqrt(max(.1, 1 - (x / .75) ** 2)), (x, 1.38, 0), CHROME, .02) for x in np.linspace(-.6, .6, 7)]; [A.tube('uni', [(x, 1.46, -.3), (x + .03, 1.48, .3)], .09, 8, 2, '#c8553a', jit=0) for x in (-.35, -.05, .25)]

# ---------- La grande fin ----------
A = ici('statue', 380); V1, V2 = '#6fd0b0', '#52b898'  # la Dame à l'extincteur, sur son îlot
A.lathe('uni', [(9, -1.5), (8.6, .3), (7.5, .8), (.0005, .9)], 40, tint='#8fd86a', jit=0); cube(A, 8, 2.4, 8, (0, 2, 0), '#f2dcb8', .4); cube(A, 5.6, 6, 5.6, (0, 6, 0), '#ffe9cc', .5); cube(A, 6.4, .7, 6.4, (0, 9.2, 0), '#f2dcb8', .25)
A.lathe('uni', [(2.4, 9.4), (2.2, 11), (1.6, 15), (1.35, 17.5), (1.55, 19), (.9, 20.3), (.45, 20.8)], 28, tint=V1, sub=2, wob=.03, jit=0); [A.tube('uni', [(math.sin(a) * 1.5, 18.5, math.cos(a) * 1.3), (math.sin(a) * 1.75, 14, math.cos(a) * 1.7), (math.sin(a) * 2.35, 9.6, math.cos(a) * 2.35)], .22, 8, 4, V2, jit=0) for a in np.arange(9) / 9 * TAU]
A.ball('uni', 1.25, (0, 22, 0), (1, 1.12, 1), 22, tint=V1, jit=0); tore(A, 1.22, .2, (0, 22.7, 0), V2, n=24); [A.lathe('uni', [(.2, 0), (.0005, 1.5)], 8, (math.sin(a) * 1.1, 22.9, math.cos(a) * 1.1), OR, r=(math.cos(a) * .9, 0, -math.sin(a) * .9), jit=0) for a in np.linspace(-1.5, 1.5, 7)]; [A.ball('uni', .16, (s * .42, 22.05, 1.12), (1, 1.4, .6), 10, tint=NUIT_, jit=0) for s in (-1, 1)]; A.tube('uni', [(-.35, 21.5, 1.1), (0, 21.35, 1.2), (.35, 21.5, 1.1)], .07, 8, 4, NUIT_, jit=0)
A.tube('uni', [(1.2, 19, 0), (2.5, 20.3, .2), (2.8, 23.6, .3)], [.6, .5, .4], 14, 5, V1, jit=0); A.tube('uni', [(-1.2, 18.8, 0), (-2.2, 17, .6), (-1.2, 15.9, 1.5)], [.6, .5, .4], 14, 5, V1, jit=0); B(A, 1.5, 2.1, .5, (-1.3, 16.7, 1.7), V2, .15, 2, (0, .3, .2)); A.ball('uni', .5, (2.8, 23.8, .3), n=14, tint=V1, jit=0)
with A.at((2.8, 25.6, .3), 0, 1.4): A.lathe('uni', [(.0005, -1.2), (.75, -1.2), (.8, -1), (.8, .6), (.5, 1.1), (.0005, 1.3)], 20, tint='#ff3b30', jit=0); A.lathe('uni', [(.81, -.5), (.84, -.4), (.84, .1), (.81, .2)], 20, tint=BLANC, jit=0); A.cyl('uni', .2, .2, .5, (0, 1.4, 0), 12, tint=NUIT_, jit=0); B(A, .25, .2, 1.3, (0, 1.7, .2), NUIT_, .08)
A = ici('terre', 381); n = 170; m = 96; S = lambda u, v, r=10: (r * math.sin(v * PI) * math.sin(u * TAU), -r * math.cos(v * PI), r * math.sin(v * PI) * math.cos(u * TAU))
def pays(u, v): x, y, z = S(u, v, 1); return bruit(x * 1.5 + 4, y * 1.6, z * 1.5) + .45 * bruit(x * 3.4, y * 3.4 + 7, z * 3.4)
def alt(u, v): return S(u, v, 10 + .38 * ss(.02, .1, pays(u, v)))
def coul(u, v): k = pays(u, v); y = abs(v - .5) * 2; c = lin('#2f9ff0') + (lin('#5cc4ff') - lin('#2f9ff0')) * ss(-.25, .02, k); t = lin('#7fd85a') + (lin('#f2d27a') - lin('#7fd85a')) * ss(.36, .46, k); c = c + (t - c) * ss(.035, .055, k); return c + (lin('#ffffff') - c) * ss(.84, .86, y + .08 * k)
A.grid('uni', alt, n, m, col=coul, closed=True, jit=0)
A = ici('lune', 382); A.ball('uni', 3, n=48, tint='#fff0c0', jit=0); [A.lathe('uni', [(r + .12 * math.cos(a), .12 * math.sin(a)) for a in np.linspace(-PI, PI, 7)], 20, tuple(np.array(d) / np.linalg.norm(d) * 2.96), '#f0d898', r=(math.atan2(math.hypot(d[0], d[2]), d[1]), math.atan2(d[0], d[2]), 0), jit=0) for d, r in (((-.5, .6, .7), .6), ((.7, -.3, .7), .45), ((.6, .7, .3), .35), ((-.7, -.5, .6), .4))]; [A.ball('uni', .2, (s * .7, .4, 2.9), (1, 1.5, .5), 12, tint=NUIT_, jit=0) for s in (-1, 1)]; A.tube('uni', [(-.7, -.5, 2.85), (0, -.85, 2.9), (.7, -.5, 2.85)], .1, 8, 4, NUIT_, jit=0)
A = ici('astronaute', 383); [A.tube('uni', [(s * .2, .6, 0), (s * .28, .05, .05)], .19, 12, 2, BLANC, jit=0) for s in (-1, 1)]; [A.ball('uni', .2, (s * .29, 0, .1), (1, .7, 1.4), 12, tint='#ff8a3d', jit=0) for s in (-1, 1)]; A.ball('uni', .48, (0, 1.0, 0), (1, 1.05, .85), 20, tint=BLANC, jit=0); B(A, .7, .9, .4, (0, 1.1, -.42), '#d8d4ec', .15, 3); A.ball('uni', .5, (0, 1.85, 0), n=22, tint=BLANC, jit=0); A.ball('uni', .42, (0, 1.86, .14), (1, .85, .95), 20, tint='#ffb52e', jit=0); B(A, .36, .26, .12, (0, 1.05, .4), '#ff5a5f', .05)
A.tube('uni', [(.42, 1.3, 0), (.75, 1.6, .1), (.8, 2.1, .15)], .15, 12, 3, BLANC, jit=0); A.ball('uni', .18, (.8, 2.2, .15), n=12, tint='#ff8a3d', jit=0); A.tube('uni', [(-.42, 1.3, 0), (-.7, 1.0, .15), (-.6, .7, .3)], .15, 12, 3, BLANC, jit=0); A.ball('uni', .18, (-.58, .62, .32), n=12, tint='#ff8a3d', jit=0)
A = ici('nuage', 384); [A.ball('uni', r, p, (1.1, .8, 1), 20, tint='#ffffff', jit=0) for p, r in (((0, 0, 0), 1.6), ((1.6, -.2, .2), 1.2), ((-1.6, -.25, .1), 1.25), ((.7, .7, -.1), 1.1), ((-.7, .5, .2), 1.0), ((2.6, -.5, 0), .7), ((-2.7, -.5, 0), .75))]

import sys
CUIRE = 'cuire' in sys.argv; Q = 160 if CUIRE else 24
MAT = materials(normal=False); objs = []
for i, (n, A) in enumerate(M.items()):
    for o in A.build(n, MAT): o.location = ((i % 8) * 190, (i // 8) * 190, 0); objs.append(o)
log('sommets', sum(len(o.data.vertices) for o in objs), 'triangles', {n: sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in objs if o.name.rsplit('_', 1)[0] == n) for n in M})
Sc = cycles(Q); Sc.cycles.max_bounces = 3; W = bpy.data.worlds.new('ciel'); Sc.world = W; W.use_nodes = True; bg = W.node_tree.nodes['Background']; bg.inputs[1].default_value = 1.1
nt = W.node_tree; tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange'); cr = nt.nodes.new('ShaderNodeValToRGB'); mr.inputs['From Min'].default_value = -1; e = cr.color_ramp.elements
e[0].position = .3; e[0].color = (*lin('#ffd2a8'), 1); e[1].position = .7; e[1].color = (*lin('#eef5ff'), 1); nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], mr.inputs['Value']); nt.links.new(mr.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0])
so = sun((14, 30, 16), '#fff0d0', 3.2); so.hide_render = True; cuire(objs, 'jourA', ('DIRECT', 'INDIRECT'), Q); so.hide_render = False; bg.inputs[1].default_value = 0; cuire(objs, 'jourB', ('INDIRECT',), Q); log('cuit')
TOURNE = ('extincteur', 'etoffe', 'saucisse', 'terre', 'lune', 'astronaute', 'nuage', 'demenageur')  # vus sous tous les angles : lumière égale partout
for o in objs:
    me = o.data; me.color_attributes.new('jour', 'FLOAT_COLOR', 'POINT'); c = combler(me, lire(me, 'jourA') + lire(me, 'jourB'))
    if o.name.rsplit('_', 1)[0] in TOURNE: c = np.tile(c.mean(0), (len(c), 1)).astype(np.float32) * .6 + c * .4
    me.color_attributes['jour'].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
exporter(objs, os.path.join(HERE, '..', 'public', 'brume3d', 'extincteur'), ('jour',), nom=lambda o: o.name.rsplit('_', 1)[0]); log('exporté')
