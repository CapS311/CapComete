# Arène du mini-jeu Palets givrés : une patinoire de village dans la neige, avec ses tribunes de manchots. Style pâte à modeler.
# blender -b --factory-startup --python hockey.py -- cuire [vite]
import os
SRC = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pluie.py'), encoding='utf8').read()
exec(SRC.split('\nM = {}\n')[0])
NEIGE, OMBRE, GLACE, ROUGE_, BLEU_, JAUNE, NUIT, BEC, BOIS, BOIS2, BLANC = '#f3f8ff', '#dbe9fb', '#bfe6fb', '#ff5f57', '#3f8cff', '#ffc93f', '#2f3a6b', '#ff9a35', '#d99a5f', '#a8693c', '#ffffff'
tore = lambda A, R, r, p, c, rx=0, rz=0, n=32, sy=1: A.lathe('uni', [(R + math.cos(a) * r, math.sin(a) * r * sy) for a in np.linspace(-PI, PI, 11)], n, p, c, r=(rx, 0, rz), jit=0)
def rond(A, r, h, p, c, b=.12, n=36, s=(1, 1, 1)): A.lathe('uni', [(r - b, 0), (r, b), (r, h - b), (r - b, h), (.0005, h)], n, p, c, sub=2, s=s, jit=0)
def boule(A, r, p, c, s=(1, 1, 1), n=20, rot=(0, 0, 0)): A.ball('uni', r, p, s, n, rot, tint=c, jit=0)

M = {}
# ---------- Bandes de la patinoire : une par taille, mêmes mesures que PATINOIRES et COIN dans shared/hockey.js ----------
COIN = 3.2
def contour(X, Z, r=COIN, n=10):
    P = []
    for cx, cz, a0 in ((X - r, Z - r, 0), (r - X, Z - r, PI / 2), (r - X, r - Z, PI), (X - r, r - Z, PI * 1.5)): P += [(cx + math.cos(a0 + PI / 2 * k / n) * r, cz + math.sin(a0 + PI / 2 * k / n) * r, math.cos(a0 + PI / 2 * k / n), math.sin(a0 + PI / 2 * k / n)) for k in range(n + 1)]
    out = []
    for i in range(len(P)): # les longs côtés sont redécoupés pour la lumière
        a, b = np.array(P[i]), np.array(P[(i + 1) % len(P)]); m = max(1, int(np.linalg.norm(b[:2] - a[:2]) / .7)); out += [a + (b - a) * k / m for k in range(m)]
    return out
def profil(A, P, prof, c): # prof : (décalage vers l'extérieur, hauteur), fermé
    n = len(P); m = len(prof); V = [(x + nx * d, y, z + nz * d) for d, y in prof for x, z, nx, nz in P]; A.add('uni', V, [[j * n + i, ((j + 1) % m) * n + i, ((j + 1) % m) * n + (i + 1) % n, j * n + (i + 1) % n] for j in range(m) for i in range(n)], c, jit=0)
def rail(A, P, d, y, w, h, c, k=12): profil(A, P, [(d + math.cos(a) * w, y + math.sin(a) * h) for a in np.arange(k) / k * TAU], c)
for k, (X, Z) in enumerate(((9.6, 5.7), (11.2, 6.5), (13, 7.4))):
    A = M[f'bande{k}'] = Atelier(201 + k); P = contour(X, Z); rail(A, P, .2, .36, .17, .46, BLANC); rail(A, P, .19, .84, .24, .1, ROUGE_); rail(A, P, .17, .1, .21, .12, JAUNE)
    q = P[::1]; pas = max(1, round(len(q) / (4 * round((X + Z) / 2.6))))
    for x, z, nx, nz in q[::pas]: A.tube('uni', [(x + nx * .42, -.1, z + nz * .42), (x + nx * .42, .8, z + nz * .42)], .1, 10, 2, '#8fc6f2', jit=0)
# ---------- Cage : ligne de but à x = 0, ouverte vers -x ; demi-largeur 1, étirée par le jeu ----------
A = M['cage'] = Atelier(205); H = 1.25; F = 1.15
A.tube('uni', [(0, -.05, -1), (0, H - .12, -1), (0, H, -.93), (0, H, 0), (0, H, .93), (0, H - .12, 1), (0, -.05, 1)], .085, 14, 6, ROUGE_, jit=0)
A.tube('uni', [(0, .04, -1), (F * .8, .04, -.97), (F, .04, -.7), (F, .04, .7), (F * .8, .04, .97), (0, .04, 1)], .06, 12, 5, ROUGE_, jit=0)
for s in (-1, 1): A.tube('uni', [(0, H, s * .93), (F * .45, H * .96, s * .9), (F * .85, H * .55, s * .85), (F, .04, s * .75)], .05, 10, 5, ROUGE_, jit=0)
fil = lambda L: A.tube('uni', L, .016, 5, 3, '#f5f9ff', jit=0)
dos = lambda u, z: (F * (1 - (1 - u) ** 1.7), H * (1 - u ** 1.8) + .04 * u, z * (1 - .1 * u))
for z in np.linspace(-.85, .85, 9): fil([dos(u, z) for u in (0, .3, .6, .85, 1)])
for u in (.18, .36, .54, .7, .85): fil([dos(u, z) for z in (-.95, 0, .95)])
for s in (-1, 1):
    for x in (.22, .44, .66, .88): fil([(x * F, .05, s * .97), (x * F, max(.1, H * (1 - x ** 2.4) * .98), s * .92)])
    for y in (.3, .6, .9): fil([(0, y, s), (F * (1 - (y / H) ** 1.6) ** .6 * .95, y, s * .9)])

# ---------- Manchots ----------
def manchot(A, n, ventre='#fffdf6', dos_='#35467f'): # le ventre dépasse franchement du corps, pour une découpe nette
    a = lambda k: max(8, round(n * k))
    A.lathe('uni', [(.0005, .02), (.3, .03), (.46, .2), (.5, .5), (.44, .86), (.36, 1.08), (.34, 1.26), (.25, 1.46), (.1, 1.55), (.0005, 1.56)], n, tint=dos_, sub=2 if n > 16 else 1, jit=0)
    A.ball('uni', .4, (0, .56, .2), (.94, 1.2, .93), a(1.1), tint=ventre, jit=0); [A.ball('uni', .17, (s * .12, 1.24, .19), (1, 1.1, .9), a(.55), tint=ventre, jit=0) for s in (-1, 1)]
    A.lathe('uni', [(.1, 0), (.07, .1), (.0005, .2)], a(.4), (0, 1.17, .33), BEC, r=(PI / 2 + .1, 0, 0), jit=0); [A.ball('uni', .045, (s * .13, 1.29, .335), (1, 1.35, .6), 8, tint='#1d2140', jit=0) for s in (-1, 1)]
    [A.ball('uni', .17, (s * .19, .05, .16), (.95, .42, 1.4), a(.5), tint=BEC, jit=0) for s in (-1, 1)]
def aile(A, n, c='#35467f'): A.ball('uni', .3, (0, -.24, 0), (.28, 1.1, .62), n, tint=c, jit=0)
A = M['gardien'] = Atelier(210); manchot(A, 32); [A.ball('uni', .06, (s * .22, 1.15, .31), (1.2, .8, .5), 10, tint='#ffb0b8', jit=0) for s in (-1, 1)]
A = M['gardien_tenue'] = Atelier(211)  # teinté par le jeu : casque, écharpe, jambières
A.lathe('uni', [(.375, 1.37), (.385, 1.43), (.3, 1.57), (.14, 1.65), (.0005, 1.66)], 32, tint=BLANC, sub=2, jit=0); tore(A, .37, .045, (0, 1.39, 0), '#e6ecfa', n=32); A.box('uni', .09, .1, .5, (0, 1.62, 0), b=.04, seg=2, tint='#e6ecfa', jit=0)
tore(A, .38, .09, (0, 1.02, .02), BLANC, n=30); A.box('uni', .2, .44, .1, (.2, .82, .43), (-.2, .2, .1), b=.045, seg=2, tint=BLANC, jit=0)
for s in (-1, 1): A.box('uni', .36, .6, .3, (s * .24, .31, .47), (-.1, s * .15, 0), b=.09, seg=3, tint=BLANC, jit=0); [A.box('uni', .29, .05, .06, (s * .245, y, .63 - (y - .33) * .1), (0, s * .15, 0), b=.02, seg=1, tint='#dfe6f7', jit=0) for y in (.2, .36, .52)]
A = M['aile'] = Atelier(212); aile(A, 18); A = M['gant'] = Atelier(213); A.ball('uni', .2, (0, -.52, .06), (.7, 1, 1.15), 16, tint=BLANC, jit=0)
A = M['public'] = Atelier(214); manchot(A, 18)
for s in (-1, 1): A.ball('uni', .3, (s * .48, .76, .02), (.28, 1.05, .6), 8, (0, 0, s * .45), tint='#35467f', jit=0)
A = M['public_tenue'] = Atelier(215); tore(A, .37, .1, (0, 1.03, .02), BLANC, n=14); A.box('uni', .18, .36, .1, (.17, .84, .42), (-.2, .2, .1), b=.045, seg=1, tint=BLANC, jit=0); A.lathe('uni', [(.34, 1.36), (.33, 1.46), (.2, 1.62), (.0005, 1.68)], 14, tint=BLANC, sub=1, jit=0); A.ball('uni', .1, (0, 1.72, 0), n=8, tint='#f2f5ff', jit=0)

# ---------- Équipement des joueurs, dans le repère de chaque membre (voir public/js/brume/humain.js) ----------
A = M['casque'] = Atelier(220)
with A.at((0, .07, -.02), 0, 1, -.42):
    A.lathe('uni', [(.4, -.03), (.425, .02), (.42, .13), (.36, .28), (.22, .4), (.0005, .44)], 32, tint=BLANC, sub=2, jit=0); tore(A, .405, .038, (0, 0, 0), '#e4eaf8', n=32); A.tube('uni', [(0, .19, .38), (0, .36, .2), (0, .425, -.03), (0, .36, -.24), (0, .19, -.38)], .05, 12, 5, '#dbe3f5', jit=0)
for s in (-1, 1): A.ball('uni', .14, (s * .37, -.03, -.03), (.45, 1.15, 1), 14, tint='#eef2fb', jit=0)
A = M['maillot_hockey'] = Atelier(221); A.lathe('uni', [(.275, .5), (.325, .53), (.325, .7), (.32, .9), (.27, 1.04), (.17, 1.12), (.15, 1.12)], 30, tint=BLANC, sub=2, s=(1.04, 1, .92), jit=0)
A = M['maillot_bande'] = Atelier(222); A.lathe('uni', [(.33, .6), (.336, .62), (.336, .7), (.33, .72)], 30, tint='#ffffff', s=(1.05, 1, .94), jit=0); A.lathe('uni', [(.2, 1.06), (.215, 1.1), (.19, 1.15), (.15, 1.15)], 24, tint='#ffffff', s=(1.04, 1, .95), jit=0); A.prism('uni', ETOILE(.13, .5), .05, (0, .87, .3), (-.12, 0, 0), tint='#ffffff', jit=0); A.prism('uni', ETOILE(.13, .5), .05, (0, .87, -.3), (.12, 0, 0), tint='#ffffff', jit=0)
A = M['epaule'] = Atelier(223); A.ball('uni', .145, (0, -.04, 0), (1, 1.15, 1.05), 16, tint=BLANC, jit=0); A.lathe('uni', [(.1, -.27), (.118, -.24), (.125, -.1), (.12, 0)], 16, tint=BLANC, jit=0)
A = M['gant_hockey'] = Atelier(224); A.ball('uni', .125, (0, -.42, .01), (.95, 1.05, 1.1), 14, tint='#34406f', jit=0); tore(A, .095, .035, (0, -.32, 0), '#ffffff', n=16)
A = M['patin'] = Atelier(225); A.ball('uni', .15, (0, -.4, .05), (.9, .8, 1.35), 16, tint='#34406f', jit=0); A.lathe('uni', [(.105, -.36), (.125, -.32), (.12, -.2), (.09, -.18)], 16, tint='#34406f', jit=0); A.box('uni', .045, .07, .46, (0, -.525, .05), b=.02, seg=2, tint='#dfe9f7', jit=0)
A = M['crosse'] = Atelier(226)  # manche vers le haut ; la lame est posée sur la glace, vers -x
A.tube('uni', [(.02, .06, 0), (.05, .4, -.16), (.12, 1.08, -.5)], [.042, .038, .04], 10, 3, '#ffcf86', jit=0); A.tube('uni', [(.11, .98, -.45), (.125, 1.12, -.52)], .055, 10, 1, '#34406f', jit=0)
A.tube('uni', [(.05, .06, 0), (-.1, .055, .03), (-.3, .07, .09), (-.4, .09, .15)], [.05, .06, .062, .05], 10, 4, '#34406f', jit=0)
A = M['coupe'] = Atelier(228); OR_ = '#ffc52e'; rond(A, .62, .34, (0, 0, 0), '#34406f', .1); rond(A, .5, .2, (0, .34, 0), '#4a5a96', .08)
A.lathe('uni', [(.34, .52), (.3, .6), (.12, .76), (.1, .95), (.2, 1.06), (.46, 1.26), (.58, 1.6), (.62, 2.0), (.66, 2.06), (.6, 2.1), (.54, 2.02), (.5, 1.62), (.0005, 1.4)], 40, tint=OR_, sub=2, jit=0); A.prism('uni', ETOILE(.27, .5), .1, (0, 1.68, .6), (-.12, 0, 0), tint='#fff3c4', jit=0)
for s in (-1, 1): A.tube('uni', [(s * .56, 1.92, 0), (s * .92, 1.94, 0), (s * .96, 1.6, 0), (s * .7, 1.36, 0), (s * .44, 1.3, 0)], .065, 12, 5, '#ffb01f', jit=0)
A = M['palet'] = Atelier(227); A.lathe('uni', [(.18, 0), (.21, .025), (.21, .105), (.18, .13), (.0005, .13)], 28, tint='#262b45', jit=0)

# ---------- Village autour, dans un seul décor : la neige reçoit les ombres douces des objets ----------
A = M['decor'] = Atelier(230); XB, ZB = 13.6, 8
def sol(x, z):
    d = max(abs(x) / 17.5, (abs(z) if z > 0 else abs(z) * .62) / 10.5); y = ss(1, 1.9, d) * (1.1 + .9 * bruit(x * .16, z * .16, 3)) + ss(1.5, 3.2, d) * 2.0; b = max(abs(x) - XB, abs(z) - ZB); return y - .12 + .1 * ss(-.4, 1, b)
A.grid('uni', lambda u, v: (-46 + 92 * u, sol(-46 + 92 * u, 16 - 62 * v), 16 - 62 * v), 130, 88, jit=0, col=lambda u, v: lin(NEIGE) * (1 - .05 * (bruit(u * 14, v * 11, 5) + .5)))
def tas_neige(p, r, s=(1.25, .5, 1)): x, y, z = p; boule(A, r, (x, y, z), NEIGE, s, 22); boule(A, r * .62, (x + r * .85, y, z + r * .2), NEIGE, s, 18)
def sapin_neige(x, z, s=1.0):
    with A.at((x, sol(x, z) - .1, z), A.r.random() * 6, s):
        A.lathe('uni', [(.36, -.2), (.3, 1.1), (.0005, 1.1)], 12, tint=BOIS2, jit=0); g = ('#2fae82', '#28a08a', '#3cb876')[A.r.integers(3)]
        for t in range(4):
            r = 2.05 * (1 - t * .21); y = .8 + t * 1.25; A.lathe('uni', [(.0005, .12), (r * .8, 0), (r, .06), (r * .93, .32), (r * .5, 1.15), (r * .16, 1.8), (.0005, 1.85)], 26, (0, y, 0), g, sub=2, jit=0)
            A.lathe('uni', [(r * .72, .74), (r * .8, .66), (r * .74, .86), (r * .5, 1.28), (r * .2, 1.86), (.0005, 1.95)], 26, (0, y, 0), NEIGE, sub=2, wob=.18, jit=0)
def neige_toit(w, d, h, pic, over=.75): # couche dodue posée sur les deux pans
    W = w / 2 + over; L = math.hypot(W, pic); a = math.atan2(pic, W)
    for s in (-1, 1): A.box('uni', L * .94, .42, d + 1.1, (s * W * .47, h + pic * .5 + .42, 0), (0, 0, -s * a), b=.2, seg=3, tint=NEIGE, jit=0)
    A.tube('uni', [(0, h + pic + .42, -d / 2 - .55), (0, h + pic + .5, 0), (0, h + pic + .42, d / 2 + .55)], .34, 14, 4, NEIGE, jit=0)
def chalet(x, z, ry, s, toit, mur, volet):
    with A.at((x, sol(x, z) - .1, z), ry, s): chaumiere(A, toit, mur=mur, volet=volet); neige_toit(5.2, 4.4, 2.75, 3.2)
# Tribune : 4 rangs de 1,3 ; le jeu y assoit les manchots (voir RANGS dans public/js/arenes/hockey.js)
for k in range(4):
    y, z = .45 + k * .7, -10.1 - k * 1.3; A.box('uni', 21, .26, 1.34, (0, y, z), b=.1, seg=3, tint=BOIS, jit=0); A.box('uni', 21, y + .3, .22, (0, (y - .3) / 2, z + .56), b=.08, seg=2, tint=('#8fc6f2', '#fff4dd')[k % 2], jit=0)
for s in (-1, 1):
    for k in range(4): A.box('uni', .3, .6 + k * .7, 1.36, (s * 10.6, (.3 + k * .7) / 2, -10.1 - k * 1.3), b=.1, seg=2, tint=BOIS2, jit=0); boule(A, .42, (s * 10.6, .62 + k * .7, -10.1 - k * 1.3), NEIGE, (.7, .5, 1.5), 14)
A.box('uni', 21.4, 1.3, .3, (0, 3.35, -14.75), b=.12, seg=3, tint=ROUGE_, jit=0); A.tube('uni', [(-10.6, 4.05, -14.75), (0, 4.1, -14.75), (10.6, 4.05, -14.75)], .26, 12, 16, NEIGE, jit=0)
for x in np.linspace(-9, 9, 7): A.prism('uni', ETOILE(.42, .5), .1, (x, 3.32, -14.56), tint=JAUNE, jit=0)
P4 = [(-15.2, -9.2), (-5.6, -16.4), (5.6, -16.4), (15.2, -9.2)]
for x, z in P4: poteau(A, (x, sol(x, z), z), 5.6, .2); boule(A, .3, (x, sol(x, z) + 5.7, z), NEIGE, (1.1, .6, 1.1), 14)
hp = lambda i: (P4[i][0], sol(*P4[i]) + 5.4, P4[i][1])
for i in range(3): guirlande(A, hp(i), hp(i + 1), .28, 13, .62)
# Chalets, stand de chocolat chaud, igloo, bonhomme de neige arbitre, surfaceuse
chalet(-17.5, -19.5, .32, 1.12, '#ff7d62', '#ffe9cc', '#4fb8c9'); chalet(-1.5, -25, 0, 1.15, '#6f8df2', '#fff1de', '#ff8f6b'); chalet(16.5, -20.5, -.36, 1.15, '#ff9f43', '#ffe3d2', '#5cc9a7')
with A.at((20.2, sol(20.2, -8) - .05, -8), -.55, 1.15):
    A.box('uni', 4.4, 1.35, 1.6, (0, .65, 0), b=.15, seg=3, tint='#ff8f6b', jit=0); A.box('uni', 4.8, .22, 2.0, (0, 1.4, .05), b=.1, seg=3, tint='#fff1de', jit=0); [A.tube('uni', [(x, 0, z), (x, 3.5, z)], .12, 10, 3, BOIS2, jit=0) for x in (-2.1, 2.1) for z in (-.8, .8)]
    for i in range(8): A.box('uni', .64, .14, 2.7, (-2.24 + i * .64, 3.65, .1), (.16, 0, 0), b=.06, seg=2, tint=(ROUGE_, BLANC)[i % 2], jit=0)
    A.box('uni', 5.3, .3, 2.4, (0, 3.86, -.1), (.16, 0, 0), b=.15, seg=3, tint=NEIGE, jit=0)
    for x, c in ((-1.4, '#4fb8c9'), (-.6, JAUNE), (.3, ROUGE_)): A.lathe('uni', [(.18, 0), (.2, .05), (.22, .42), (.18, .42), (.17, .34), (.0005, .34)], 18, (x, 1.52, .35), c, jit=0); boule(A, .14, (x, 1.88, .35), '#8a4f38', (1.2, .3, 1.2), 12); boule(A, .07, (x + .05, 1.95, .38), BLANC, (1, 1, 1), 8)
    A.lathe('uni', [(.42, 0), (.5, .1), (.5, .8), (.34, .98), (.12, 1.06), (.0005, 1.1)], 24, (1.3, 1.5, 0), '#cfd9ee', sub=2, jit=0)
with A.at((-20.6, sol(-20.6, -8.5) - .1, -8.5), .7, 1.15):
    R_ = 2.3; A.lathe('uni', [(R_ * math.cos(t), R_ * math.sin(t) * .92) for t in np.linspace(0, PI / 2 - .001, 14)], 40, tint='#e8f3ff', jit=0)
    for j, t in enumerate((.02, .3, .58, .86, 1.12)): tore(A, R_ * math.cos(t) + .01, .035, (0, R_ * math.sin(t) * .92, 0), '#b9d8f5', n=44); m = max(4, round(13 * math.cos(t))); t2 = t + .28; [A.tube('uni', [((R_ + .01) * math.cos(q) * math.sin(a), R_ * math.sin(q) * .92, (R_ + .01) * math.cos(q) * math.cos(a)) for q in (t, (t + t2) / 2, t2)], .035, 6, 2, '#b9d8f5', jit=0) for a in (np.arange(m) + .5 * (j % 2)) / m * TAU if j < 4]
    A.lathe('uni', [(1.02, 0), (1.12, .1), (1.12, 1.5), (1.0, 1.6), (.82, 1.55), (.8, .1)], 30, (0, .12, 1.7), '#f4f9ff', r=(PI / 2, 0, 0), jit=0); A.lathe('uni', [(.82, 0), (.0005, .01)], 26, (0, .12, 2.9), '#5b7fc4', r=(PI / 2, 0, 0), jit=0)
with A.at((16.6, .0, 1.6), -.95, 1.1):  # l'arbitre
    boule(A, 1.0, (0, .8, 0), NEIGE, (1, .9, 1), 28); boule(A, .72, (0, 2.0, 0), NEIGE, (1, .92, 1), 26); boule(A, .54, (0, 2.95, 0), NEIGE, (1, .96, 1), 24)
    for y, r in ((1.72, .73), (2.02, .735), (2.32, .69)): tore(A, r - .03, .07, (0, y, 0), '#3b4270', n=30)
    A.lathe('uni', [(.11, 0), (.07, .3), (.0005, .62)], 12, (0, 2.95, .48), BEC, r=(PI / 2, 0, 0), jit=0); [boule(A, .07, (s * .2, 3.1, .47), '#262b45', n=10) for s in (-1, 1)]; boudin(A, [(-.2, 2.76, .47), (0, 2.68, .51), (.2, 2.76, .47)], .035, '#262b45', 4)
    A.lathe('uni', [(.7, 0), (.72, .06), (.4, .1), (.38, .62), (.34, .68), (.0005, .68)], 28, (0, 3.36, 0), '#3b4270', r=(-.06, 0, .06), jit=0); tore(A, .4, .06, (0, 3.52, 0), ROUGE_, n=28); [A.tube('uni', [(s * .6, 2.1, 0), (s * 1.15, 2.35 + .3 * (s > 0), .15), (s * 1.5, 2.7 + .6 * (s > 0), .2)], [.07, .055, .045], 8, 4, BOIS2, jit=0) for s in (-1, 1)]
    boule(A, .17, (1.52, 3.36, .2), JAUNE, (1, 1, .7), 14)
with A.at((-17.3, 0, 2.4), 1.15, 1.05):  # surfaceuse
    A.box('uni', 1.9, .9, 3.6, (0, .95, 0), b=.3, seg=3, tint='#4fb8e8', jit=0); A.box('uni', 1.7, .8, 1.7, (0, 1.6, .8), b=.25, seg=3, tint=BLANC, jit=0); A.box('uni', 2.1, .3, .7, (0, .3, -2.0), b=.12, seg=2, tint='#3b4270', jit=0); [A.lathe('uni', [(.0005, -.17), (.36, -.17), (.46, -.09), (.46, .09), (.36, .17), (.0005, .17)][1:], 24, (x, .45, z), '#3b4270', r=(0, 0, PI / 2), jit=0) for x in (-.98, .98) for z in (-1.1, 1.2)]; [boule(A, .2, (s * .6, 1.1, 1.8), '#ffe788', (1, 1, .5), 14) for s in (-1, 1)]
    A.box('uni', 1.0, .16, .8, (0, 1.5, -.7), b=.07, seg=2, tint=ROUGE_, jit=0); A.box('uni', 1.0, .8, .16, (0, 1.9, -1.15), b=.07, seg=2, tint=ROUGE_, jit=0); A.tube('uni', [(0, 1.8, .0), (0, 2.25, -.2)], .05, 8, 2, '#3b4270', jit=0); tore(A, .28, .05, (0, 2.27, -.22), '#3b4270', rx=.5, n=20)
for x, z, s in ((-25, -13, 1.25), (-28.5, -7, 1.1), (-23.5, -22, 1.35), (-10.5, -21, 1.15), (-8, -29, 1.4), (6, -28, 1.35), (9.5, -21.5, 1.1), (24, -24, 1.4), (27.5, -14, 1.3), (29.5, -6, 1.05), (-31, -17, 1.45), (32, -19, 1.45), (-16, -31, 1.4), (15, -31, 1.4), (-26, 1.5, 1.0), (25.5, 2.5, 1.05), (-30, -27, 1.5), (0, -33, 1.45), (24, -34, 1.5)): sapin_neige(x, z, s)
for x, z, r in ((-15.6, -3.2, .9), (15.4, -4.6, .85), (-15.2, 6.2, .9), (15.6, 6.6, .95), (-12.8, -10.4, 1.0), (12.8, -10.6, .95), (22.5, -2.6, 1.1), (-24, -3.8, 1.1), (-6, -19.5, 1.0), (6.5, -19, 1.0)): tas_neige((x, sol(x, z) + .05, z), r)

FIN = SRC[SRC.index('\nMAT = materials(); objs = []'):].replace("'pluie')", "'hockey')")
if 'vite' in sys.argv: FIN = FIN.replace(', 256)', ', 16)').replace('cycles(48)', 'cycles(8)')
exec(FIN)
log('triangles', {n: sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in objs if o.name.rsplit('_', 1)[0] == n) for n in M})
