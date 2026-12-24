# Arène du mini-jeu Pipi Picasso : un village sous la neige, des toiles de neige sur chevalet, puis le musée.
# blender -b --factory-startup --python pipi.py -- cuire
import os
SRC = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pluie.py'), encoding='utf8').read()
exec(SRC.split('\nM = {}\n')[0])
NEIGE, NEIGE2, BOIS1, BOIS2, BOIS3, ROUGE_, JAUNE_, BLEU_, OR_ = '#f6faff', '#e6f0ff', '#c98a55', '#a8693c', '#8a5233', '#f0524a', '#ffc93a', '#4f9fe8', '#ffc23a'
L, H, PENTE = 5.2, 4.2, math.radians(25)  # toile et inclinaison : mêmes valeurs que public/js/arenes/pipi.js
def cube(A, w, h, d, p=(0, 0, 0), c='#ffffff', b=.12, r=(0, 0, 0), seg=3, mat='uni'): A.box(mat, w, h, d, p, r, b=b, seg=seg, tint=c, jit=0)
def boule(A, r, p, c=NEIGE, s=(1, 1, 1), n=18): A.ball('uni', r, p, s, n, tint=c, jit=0)
def tas_neige(A, B, c=NEIGE): [boule(A, r, (x, y, z), c, (1.15, .62, 1), 18) for x, y, z, r in B]
def hauteur(x, z): # relief de la neige, recopié dans pipi.js
    return ss(10, 38, -z) * (5.4 + 1.5 * math.sin(x * .12 + 1) + 1.1 * math.sin(x * .21 - z * .1)) + ss(30, 44, abs(x)) * 3 + ss(9, 14, -z) * .16 * math.sin(x * .9) * math.sin(z * .8)
def rebord(A, w, y, z, graine=0, r=.2): # bourrelet de neige posé sur une poutre
    n = int(w / .34)
    for k in range(n): q = (k + .5) / n - .5; boule(A, r * (1 + .35 * math.sin(k * 1.9 + graine)), (q * w, y, z), NEIGE, (1.35, .75, 1.15), 14)

M = {}
# ---------- Le chevalet : cadre de bois creux, pieds, neige sur le dessus ----------
A = M['chevalet'] = Atelier(301); C0 = (0, .95 + H / 2 * math.cos(PENTE), -1.8 - H / 2 * math.sin(PENTE))
with A.at(C0, 0, 1, -PENTE):
    cube(A, L + .5, H + .5, .16, (0, 0, -.16), '#b9d3f5', .06)
    for s in (-1, 1):
        cube(A, .34, H + .72, .42, (s * (L / 2 + .15), 0, 0), BOIS1, .13); cube(A, L + .9, .34, .46, (0, s * (H / 2 + .15), .01), '#d79a5e', .13)
        for t in (-1, 1): boule(A, .13, (s * (L / 2 + .15), t * (H / 2 + .15), .24), OR_, (1, 1, .6), 14)
    cube(A, L * .72, .18, .5, (0, -H / 2 - .32, .2), BOIS2, .08); cube(A, .4, .95, .34, (0, H / 2 + .62, -.12), BOIS2, .1)
    rebord(A, L + .8, H / 2 + .37, .0, 1); rebord(A, .4, H / 2 + 1.14, -.1, 0, .17)
for s in (-1, 1): A.tube('uni', [(s * 2.35, -.1, -1.85), (s * 1.85, 2.4, -3.0), (s * 1.35, 4.6, -4.05)], .15, 12, 3, BOIS2, jit=0)
A.tube('uni', [(0, -.1, -5.2), (0, 2.4, -4.2), (0, 4.6, -3.7)], .15, 12, 3, BOIS3, jit=0); tas_neige(A, [(-2.35, 0, -1.75, .4), (2.35, 0, -1.75, .42), (2.0, 0, -1.6, .3), (0, 0, -5.2, .45), (-1.95, 0, -1.6, .28)])

# ---------- Sol, terrasse du deuxième rang, butte du vainqueur ----------
A = M['sol'] = Atelier(302); A.grid('uni', lambda u, v: (-44 + 88 * u, hauteur(-44 + 88 * u, 30 - 74 * v), 30 - 74 * v), 110, 92, col=lambda u, v: lin(NEIGE) * mix(1, .94, abs(math.sin(u * 31) * math.sin(v * 27))), jit=0)
A = M['terrasse'] = Atelier(303)
cube(A, 28, 5.3, 6.4, (0, 2.65, -3.2), '#a9c0ea', .5); cube(A, 28.6, .7, 6.9, (0, 5.25, -3.2), NEIGE, .33)
for k in range(28): x = -13.6 + k * 1.01; a = A.r.random(); cube(A, 1.25, 1.5 + a, .9, (x, .7 + (k % 3) * 1.45, -.05), ('#93add9', '#b7caee', '#8aa0d0')[k % 3], .3, (0, .15 * math.sin(k * 2), .06 * math.sin(k)))
for k in range(34): x = -14 + k * .85; boule(A, .42 + .12 * math.sin(k * 2.3), (x, 5.32, .22), NEIGE, (1.3, .7, .9)); (k % 3 == 1) and A.lathe('uni', [(.0005, -.95 - .4 * math.sin(k)), (.06, -.55), (.13, 0)], 10, (x, 5.0, .48), '#cfe6ff', jit=0)
tas_neige(A, [(-13 + k * 1.05, .02, .55 + .2 * math.sin(k * 3), .55 + .18 * math.sin(k * 1.7)) for k in range(26)])
A = M['butte'] = Atelier(304); A.lathe('uni', [(4.2, -.3), (3.5, .25), (2.7, .95), (2.05, 1.75), (1.6, 2.25), (1.0, 2.42), (.0005, 2.45)], 48, tint=NEIGE, sub=4, wob=.1, jit=0)
tas_neige(A, [(math.sin(a) * 3.6, .1, math.cos(a) * 3.6, .55 + .15 * math.sin(a * 5)) for a in np.arange(16) / 16 * TAU])

# ---------- Sapins, chalet, igloo, bonhomme peintre ----------
def jupe(A, r, y, h, c, dents, dent, n=48, creux=.1):
    V = []; F = []; P = [(1, 0), (.8, .2), (.52, .5), (.25, .78), (.001, 1)]
    for q, v in P:
        for i in range(n): a = i / n * TAU; k = math.cos(a * dents) * (1 - v) ** 2; V.append((math.sin(a) * r * q * (1 + creux * k), y + h * v - dent * k, math.cos(a) * r * q * (1 + creux * k)))
    m = len(P); F = [[j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i] for j in range(m - 1) for i in range(n)]; F += [[(i + 1) % n, i, n * m] for i in range(n)]; V.append((0, y + h * .25, 0)); A.add('uni', V, F, c, jit=0)
def sapin_neige(A, s, verts, charge=.72):
    with A.at((0, 0, 0), 0, s):
        A.tube('uni', [(0, -.4, 0), (0, 1.2, 0)], [.3, .22], 12, 2, BOIS3, jit=0)
        for k, (r, y, h) in enumerate(((1.75, .7, 1.9), (1.42, 1.75, 1.7), (1.05, 2.75, 1.5), (.68, 3.65, 1.3))):
            with A.at((0, 0, 0), k * .5): jupe(A, r, y, h, verts[k % 2], 9, .13); jupe(A, r * charge, y + h * (1 - charge) + .07, h * charge + .03, NEIGE, 7, .1, creux=.14)
        boule(A, .2, (0, 4.95, 0), NEIGE)
A = M['sapin'] = Atelier(305); sapin_neige(A, 1, ('#2f9e6a', '#3cb277'))
A = M['sapin2'] = Atelier(306); sapin_neige(A, 1, ('#3a8fa0', '#4aa7b4'), .8)
A = M['chalet'] = Atelier(307); W, D = 6.4, 5.2
cube(A, W + .3, 1.0, D + .3, (0, .3, 0), '#b7bfd8', .2)
for k in range(6): cube(A, W, .54, D, (0, 1.05 + k * .5, 0), (BOIS1, '#d79a5e')[k % 2], .16)
A.prism('uni', [(-W / 2, 3.8), (W / 2, 3.8), (0, 6.5)], D - .1, tint='#d79a5e', jit=0)
for s in (-1, 1):
    a = math.atan2(2.7, W / 2); l = math.hypot(2.7, W / 2) + 1.0; q = l / 2 - .06
    for e, c, dy, d, b in ((.26, BOIS3, 0, D + 1.5, .1), (.5, NEIGE, .34, D + 1.7, .24)): cube(A, l, e, d, (s * math.cos(a) * q - s * .0, 6.62 + dy - math.sin(a) * q, 0), c, b, (0, 0, -s * a))
    for k in range(9): boule(A, .24 + .07 * math.sin(k * 2.1), (s * (math.cos(a) * l - .1), 6.75 - math.sin(a) * l, -3.1 + k * .78), NEIGE, (1, .85, 1.5), 14)
porte(A, (0, .8, D / 2 + .05), 1.25, 1.5, '#e8584e')
for x in (-2.1, 2.1): cube(A, 1.25, 1.2, .16, (x, 2.3, D / 2 + .02), '#fff1d6', .06); cube(A, .98, .94, .2, (x, 2.3, D / 2 + .03), '#ffd978', .04, mat='lumiere'); cube(A, .08, .98, .24, (x, 2.3, D / 2 + .03), '#fff1d6', .03); cube(A, 1.5, .2, .42, (x, 1.62, D / 2 + .16), BOIS3, .06); rebord(A, 1.4, 1.75, D / 2 + .18, x, .11)
cube(A, 1.0, 1.0, .16, (0, 4.75, D / 2 + .0), '#fff1d6', .06); cube(A, .74, .74, .2, (0, 4.75, D / 2 + .02), '#ffd978', .04, mat='lumiere'); [cube(A, .42, 1.2, .12, (x + s * .85, 2.3, D / 2 + .08), '#e8584e', .05) for x in (-2.1, 2.1) for s in (-1, 1)]
cube(A, 1.0, 2.2, 1.0, (1.7, 6.3, -.9), '#c98f86', .14); cube(A, 1.3, .3, 1.3, (1.7, 7.4, -.9), '#b7bfd8', .1); boule(A, .62, (1.7, 7.6, -.9), NEIGE, (1.05, .45, 1.05)); guirlande(A, (-3.1, 3.7, D / 2 + .45), (3.1, 3.7, D / 2 + .45), .35, 9, .34)
tas_neige(A, [(math.sin(a) * 3.9, .05, math.cos(a) * 3.2, .7) for a in np.arange(14) / 14 * TAU if abs(math.sin(a)) > .3 or math.cos(a) < 0])
A = M['igloo'] = Atelier(308); boule(A, 2.42, (0, 0, 0), '#b9d3f5', (1, 1, 1), 36)
for j in range(5):
    t = (j + .5) / 5.4 * PI / 2; n = max(5, int(15 * math.cos(t)))
    for k in range(n):
        a = (k + .5 * (j % 2)) / n * TAU
        if j < 2 and math.cos(a) > .87: continue
        cube(A, TAU * 2.45 * math.cos(t) / n - .09, .66, .3, (math.sin(a) * 2.42 * math.cos(t), 2.42 * math.sin(t), math.cos(a) * 2.42 * math.cos(t)), (NEIGE, NEIGE2)[(k + j) % 2], .13, (-t, a, 0))
for k in range(7): a = (k + .5) / 7 * PI; cube(A, .56, .5, 1.5, (math.cos(a) * 1.12, .1 + math.sin(a) * 1.12, 2.7), (NEIGE2, NEIGE)[k % 2], .14, (0, 0, a + PI / 2))
A.lathe('uni', [(1.0, 0), (.0005, 0)], 28, (0, .1, 2.75), '#3b4f8f', r=(PI / 2, 0, 0), jit=0); tas_neige(A, [(math.sin(a) * 2.65, 0, math.cos(a) * 2.65, .5) for a in np.arange(11) / 11 * TAU if math.cos(a) < .8])
A = M['bonhomme'] = Atelier(309); boule(A, .95, (0, .75, 0), n=32); boule(A, .7, (0, 1.95, 0), n=28); boule(A, .52, (0, 2.85, 0), n=26); A.lathe('uni', [(.09, 0), (.0005, .6)], 12, (0, 2.82, .48), '#ff8a3a', r=(PI / 2 - .1, 0, 0), jit=0)
for s in (-1, 1): boule(A, .065, (s * .18, 3.0, .47), '#2b2140', (1, 1.3, .6), 12)
A.tube('uni', [(-.2, 2.62, .46), (0, 2.55, .5), (.2, 2.64, .46)], .035, 8, 4, '#2b2140', jit=0); [boule(A, .07, (0, y, z), '#2b2140', (1, 1, .6), 10) for y, z in ((1.7, .66), (1.95, .7), (2.2, .64))]
A.lathe('uni', [(.44 + math.cos(a) * .12, math.sin(a) * .12) for a in np.linspace(-PI, PI, 11)], 26, (0, 2.42, 0), ROUGE_, jit=0); cube(A, .24, .75, .12, (.28, 2.05, .62), ROUGE_, .05, (-.1, .3, .1))
A.lathe('uni', [(.0005, .24), (.35, .22), (.62, .1), (.6, 0), (.4, -.05)], 28, (.06, 3.26, -.03), '#5b4fc0', r=(-.12, 0, -.22), sub=2, jit=0); boule(A, .07, (.14, 3.54, -.05), '#5b4fc0')
A.tube('uni', [(-.6, 2.1, .1), (-1.2, 2.35, .5), (-1.45, 2.3, .75)], .05, 8, 3, BOIS3, jit=0); A.tube('uni', [(.6, 2.1, .1), (1.15, 2.5, .45), (1.3, 2.95, .6)], .05, 8, 3, BOIS3, jit=0)
A.lathe('uni', [(.0005, -.1), (.5, -.1), (.55, -.04), (.5, .04), (.0005, .04)], 26, (-1.5, 2.35, .8), '#d79a5e', r=(1.0, .3, 0), s=(1.2, 1, .9), jit=0); [boule(A, .1, (-1.5 + math.cos(a) * .36, 2.4 + math.sin(a) * .2, .9 - math.sin(a) * .22), c, (1, .8, 1), 10) for a, c in ((.3, ROUGE_), (1.4, JAUNE_), (2.6, BLEU_), (3.9, '#5cc96a'))]
A.tube('uni', [(1.15, 2.7, .75), (1.45, 3.55, .5)], .05, 8, 1, JAUNE_, jit=0); boule(A, .11, (1.5, 3.68, .46), BLEU_, (.8, 1.6, .8), 12); tas_neige(A, [(math.sin(a) * .85, 0, math.cos(a) * .85, .35) for a in np.arange(9) / 9 * TAU])

# ---------- Montagnes, nuages, petites choses ----------
for i, (R, HM, g) in enumerate(((19, 24, 1.3), (16, 17, 4.1), (22, 20, 7.7))):
    A = M[f'mont{i}'] = Atelier(312 + i); n, m = 72, 26; V = []; C = []
    for j in range(m + 1):
        for k in range(n):
            a = k / n * TAU; v = j / m; q = (1 - v) ** 1.15; b = bruit(math.sin(a) * 1.5 + g, v * 2.2, math.cos(a) * 1.5) * .55 + bruit(math.sin(a) * 4 + g, v * 5, math.cos(a) * 4) * .2; r = R * (q * (1 + b) + .012); V.append((math.sin(a) * r, HM * v + (1.5 * bruit(g, v * 3, a) if j < m else 0), math.cos(a) * r * .8))
            t = ss(.3, .42, v + .22 * math.sin(a * 7 + g) * .5 + b * .3); C.append(lin('#8fa9e0') * (1 - t) + lin(NEIGE) * t)
    A.add('uni', V, [[j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k] for j in range(m) for k in range(n)], np.array(C), jit=0)
A = M['nuage'] = Atelier(316); nuage(A, ((0, .3, 0, .82), (.85, .08, .1, .6), (-.85, .1, .05, .64), (.4, .0, .55, .52), (-.4, -.02, .52, .5), (1.4, -.1, 0, .36), (-1.42, -.08, .1, .38)))
A = M['lampadaire'] = Atelier(317); A.lathe('uni', [(.4, 0), (.36, .2), (.16, .32), (.0005, .34)], 18, tint='#4a4580', jit=0); A.tube('uni', [(0, .2, 0), (0, 3.4, 0)], .09, 12, 2, '#4a4580', jit=0); boule(A, .42, (0, 3.85, 0), '#ffe788', n=20) if False else A.ball('lumiere', .42, (0, 3.85, 0), n=20, tint='#ffe788', jit=0); A.lathe('uni', [(.4, 0), (.46, .06), (.2, .22), (.0005, .26)], 18, (0, 4.15, 0), '#4a4580', jit=0); boule(A, .36, (0, 4.38, 0), NEIGE, (1.1, .5, 1.1)); tas_neige(A, [(.3, 0, .2, .3), (-.3, 0, .1, .32), (0, 0, -.35, .3)])
A = M['bonbonne'] = Atelier(318)  # grosse bonbonne d'eau, goulot en haut, origine au milieu
A.lathe('uni', [(.0005, -.5), (.3, -.5), (.37, -.43), (.37, .18), (.3, .33), (.13, .44), (.12, .58), (.0005, .58)], 26, tint='#6cc4f7', jit=0); [A.lathe('uni', [(.365 + math.cos(a) * .035, y + math.sin(a) * .035) for a in np.linspace(-PI, PI, 9)], 26, tint='#a5e0ff', jit=0) for y in (-.32, -.08, .14)]; A.lathe('uni', [(.0005, .56), (.15, .56), (.15, .68), (.0005, .7)], 16, tint='#3f7fe0', jit=0)
A = M['vides'] = Atelier(319)  # bonbonnes vides par terre
for k, (x, z, r) in enumerate(((0, 0, .4), (.95, .35, 2.1), (.4, -.75, 4.0))):
    with A.at((x, .3, z), r, .8, PI / 2): A.lathe('uni', [(.0005, -.5), (.3, -.5), (.37, -.43), (.37, .18), (.3, .33), (.13, .44), (.12, .58), (.0005, .58)], 22, tint='#a5e0ff', jit=0); [A.lathe('uni', [(.365 + math.cos(a) * .035, y + math.sin(a) * .035) for a in np.linspace(-PI, PI, 9)], 22, tint='#d8f3ff', jit=0) for y in (-.32, -.08, .14)]

# ---------- Le musée : mur, plancher, cadre doré, plaque, cordon ----------
A = M['musee'] = Atelier(320); LM, HM = 40, 17
A.grid('uni', lambda u, v: ((u - .5) * LM, HM * v, 0), 80, 34, tint='#3f8f8c', jit=0); [cube(A, .1, HM - 3.2, .06, (-LM / 2 + k * 1.0, 2.0 + (HM - 3.2) / 2, .02), '#4da19c', .02, seg=1) for k in range(1, int(LM))]
cube(A, LM, 1.7, .3, (0, .85, .08), '#fff1d6', .06); cube(A, LM, .24, .5, (0, 1.78, .14), OR_, .1); cube(A, LM, .3, .5, (0, .16, .16), '#ffe0ae', .1); [cube(A, 2.2, .85, .12, (-LM / 2 + 1.4 + k * 2.66, .95, .24), '#ffe7bf', .05) for k in range(15)]
cube(A, LM, .5, .9, (0, HM - .8, .3), '#fff1d6', .2); cube(A, LM, .2, .6, (0, HM - 1.3, .25), OR_, .09)
for k in range(12):
    for j in range(20): cube(A, 2.0, .3, 1.0 - .02, (-LM / 2 + 1 + j * 2.0 + (k % 2) * .0, -.15, .5 + k * 1.0), (('#d79a5e', '#c98a55'), ('#c98a55', '#e0a970'))[k % 2][j % 2], .03, seg=1)
for s in (-1, 1): # colonnes
    A.lathe('uni', [(1.2, 0), (1.2, .5), (.95, .7), (.85, 1.0), (.8, 8), (.78, 14.8), (1.0, 15.2), (1.2, 15.6), (1.2, 16.2), (.0005, 16.2)], 32, (s * 16.4, 0, 1.4), '#fff4de', jit=0); [A.lathe('uni', [(r + math.cos(a) * .1, y + math.sin(a) * .1) for a in np.linspace(-PI, PI, 9)], 32, (s * 16.4, 0, 1.4), OR_, jit=0) for r, y in ((.98, .85), (.86, 14.9))]
A = M['cadre'] = Atelier(321)
cube(A, L + .2, H + .2, .1, (0, 0, -.1), '#b9d3f5', .03)
for e, w, z, c in ((.22, .5, 0, OR_), (.5, .22, .16, '#ffdc7a'), (.03, .14, .1, '#e0922a')):
    for s in (-1, 1): cube(A, w, H + 2 * e + w, .34, (s * (L / 2 + e), 0, z), c, .1); cube(A, L + 2 * e + w, w, .34, (0, s * (H / 2 + e), z), c, .1)
for sx in (-1, 1):
    for sy in (-1, 1): boule(A, .36, (sx * (L / 2 + .35), sy * (H / 2 + .35), .2), OR_, (1, 1, .55), 22); boule(A, .17, (sx * (L / 2 + .35), sy * (H / 2 + .35), .4), '#ffe9a0', (1, 1, .6), 14)
for s in (-1, 1): boule(A, .26, (0, s * (H / 2 + .4), .22), OR_, (2.4, 1, .6), 20); boule(A, .22, (s * (L / 2 + .4), 0, .22), OR_, (1, 2.4, .6), 20)
A = M['cordon'] = Atelier(322)
for s in (-1, 1): A.lathe('uni', [(.42, 0), (.42, .1), (.2, .2), (.08, .3), (.08, 1.3), (.14, 1.36), (.0005, 1.5)], 22, (s * 1.8, 0, 0), OR_, jit=0); boule(A, .15, (s * 1.8, 1.52, 0), OR_)
boudin(A, [(-1.8, 1.25, 0), (-.9, .86, 0), (0, .74, 0), (.9, .86, 0), (1.8, 1.25, 0)], .1, '#e8434c')

exec(SRC[SRC.index('\nMAT = materials(); objs = []'):].replace("'pluie')", "'pipi')"))
