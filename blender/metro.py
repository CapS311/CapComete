# Arène du mini-jeu Métro, boulot, solo ! : une station de métro transformée en salle de concert, sa rame, le public et les instruments. Style réaliste et coloré.
# blender -b --factory-startup --python metro.py -- cuire   (ajouter « essai » pour une cuisson rapide ; marche aussi avec « python metro.py » et bpy 4.5)
# Repère : le quai est à y = 0, la caméra est du côté +z, la rame passe derrière, le long de x. Places des musiciens : mêmes valeurs que public/js/arenes/metro/places.js.
# Les matières « r-… » sont celles de public/js/brume/matieres.js ; les affiches, le plan et les panneaux écrits sont dessinés en code (metro/decor.js).
import sys, os, math, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import numpy as np, bpy
from atelier import *
T0 = time.time(); log = lambda *a: print(round(time.time() - T0, 1), 's', *a, flush=True)
def bx(A, m, w, h, d, p, c, r=(0, 0, 0), e=.04, seg=2, jit=.03): A.box(m, w, h, d, p, r, e, c, seg, jit)
def b(A, m, r, p, c, s=(1, 1, 1), n=18, rot=(0, 0, 0)): A.ball(m, r, p, s, n, rot, tint=c, jit=.02)
def tb(A, m, pts, r, c, n=10, sub=5): A.tube(m, pts, r, n, sub, c, jit=.02)
def lt(A, m, prof, c, p=(0, 0, 0), n=32, sub=1, r=(0, 0, 0), s=1): A.lathe(m, prof, n, p, c, r=r, sub=sub, s=s, jit=.02)
def cy(A, m, r0, r1, h, p, c, n=20, r=(0, 0, 0), e=.02): A.cyl(m, r0, r1, h, p, n, r, e, tint=c, jit=.02)
def tore(A, m, R, r, p, c, n=36, rot=(0, 0, 0), k=8): A.lathe(m, [(R + math.cos(a) * r, math.sin(a) * r) for a in np.linspace(-PI, PI, k + 1)], n, p, tint=c, r=rot, jit=.02)
def plaque(A, m, F, d, c, p=(0, 0, 0), rot=(0, 0, 0), n=56, bord=.05): # forme plate au contour F(a), chants arrondis, épaisseur d
    prof = [(.001, -d / 2), (1 - bord * 2, -d / 2), (1 - bord * .6, -d / 2 + bord * .2), (1, -d / 2 + bord), (1, d / 2 - bord), (1 - bord * .6, d / 2 - bord * .2), (1 - bord * 2, d / 2), (.001, d / 2)]
    with A.at(p, rot[1], 1, rot[0], rot[2]): A.grid(m, lambda u, v: (lambda q, k: (q[0] * k[0], q[1] * k[0], k[1]))(F(u * TAU), prof[round(v * (len(prof) - 1))]), n, len(prof) - 1, tint=c, flip=True, jit=.01)
ACIER, ENCRE, CREME, ROUGE, ROUGEF, JAUNE, BLEU, VERT = '#b9c0cc', '#232634', '#fff0d2', '#e2342f', '#a81f24', '#ffc21f', '#1f8fd6', '#1f9e78'
M = {}
# ---------- La station : tout est cuit ensemble, pour que les ombres et les couleurs se répondent ----------
A = M['gare'] = Atelier(1201); X = 21; ZQ = -6; ZM = -10.6 # demi-longueur, bord du quai, mur du fond
def tuile(w, h, d, p, c, r=(0, 0, 0), m='r-email', e=.05): A.box(m, w, h, d, p, r, e, c, 1, .035)
for i in range(-X, X): # sol en damier
    for k in range(15):
        z = ZQ + 1.6 + k; c = ('#e07a4e', '#f4d3a4')[(i + k) % 2] if (i // 1 + k) % 6 else '#c9573c'; tuile(.975, .16, .975, (i + .5, -.08, z), c, m='r-lisse', e=.03)
for i in range(-X * 2, X * 2): # bande jaune et nez de quai
    tuile(.49, .16, .58, (i / 2 + .25, -.075, ZQ + .72), JAUNE, m='r-peint', e=.03); tuile(.49, .3, .38, (i / 2 + .25, -.15, ZQ + .2), '#f2ede4', m='r-pierre', e=.05)
    for q in range(2): cy(A, 'r-peint', .075, .05, .035, (i / 2 + .25, .015, ZQ + .58 + q * .28), '#ffd75a', 8, e=.01)
bx(A, 'r-beton', 2 * X, 1.0, .3, (0, -.75, ZQ + .15), '#8b8794', seg=1); bx(A, 'r-beton', 2 * X, .3, 15.6, (0, -.36, ZQ + 8), '#7d7787', seg=1)
A.grid('r-rocaille', lambda u, v: (-X - 6 + (2 * X + 12) * u, -1.32 + .1 * bruit(u * 90, v * 9), ZQ - v * 4.6), 150, 16, tint='#6d6470', jit=.02)
for i in range(-26, 27): bx(A, 'r-bois', .34, .14, 2.9, (i * .95, -1.18, -8.2), '#7a523c', (0, .02 * bruit(i * 3.1), 0), seg=1)
for z in (-7.35, -9.05): bx(A, 'r-metal', 54, .1, .1, (0, -.98, z), '#d7dbe4', e=.02, seg=1); bx(A, 'r-metal', 54, .1, .2, (0, -1.08, z), '#8a6a58', e=.02, seg=1)
# mur du fond en carreaux biseautés, frise de couleur
L_, H_ = .62, .31
for k in range(18):
    y = -1.2 + (k + .5) * H_; fr = k in (5, 6) or k == 16
    for i in range(int(2 * X / L_) + 2):
        x = -X + (i + (.5 if k % 2 else 0)) * L_; c = ('#18a5a0', '#ffb02e', '#ef5a3c')[(i + k) % 3] if k == 16 else '#18a5a0' if fr else ('#fffaf0', '#f3ead8', '#fff4df')[int(A.r.integers(3))]; tuile(L_ - .02, H_ - .02, .09, (x, y, ZM), c, e=.045)
bx(A, 'r-beton', 2 * X, 6, .3, (0, 1.6, ZM - .2), '#8f8a94', seg=1)
CADRES = [(-15.2, 1.75, 3.6, 2.1), (-10.2, 1.75, 3.6, 2.1), (0, 1.75, 3.6, 2.1), (10.2, 1.75, 3.6, 2.1), (15.2, 1.75, 3.6, 2.1)] # cadres des affiches ; entre eux, les plaques au nom de la station
for x, y, w, h in CADRES:
    for sx, sy, ww, hh in ((0, h / 2, w + .3, .16), (0, -h / 2, w + .3, .16), (w / 2, 0, .16, h), (-w / 2, 0, .16, h)): bx(A, 'r-laque', ww, hh, .22, (x + sx, y + sy, ZM + .12), '#e8a92c', e=.06, seg=3)
    bx(A, 'r-papier', w, h, .06, (x, y, ZM + .07), '#fff6e2', seg=1)
for x in (-5.1, 5.1): bx(A, 'r-email', 5.2, .95, .1, (x, 2.0, ZM + .12), '#1b3f9c', e=.05, seg=3); bx(A, 'r-email', 5.0, .76, .12, (x, 2.0, ZM + .125), '#2256c9', e=.04)
# balcon du public, au-dessus de la voie
bx(A, 'r-pierre', 2 * X, .34, 2.7, (0, 4.45, -9.3), '#f2dfc0', e=.08); bx(A, 'r-laque', 2 * X, .5, .1, (0, 4.42, -7.92), '#e2453a', e=.04); bx(A, 'r-laque', 2 * X, .1, .13, (0, 4.2, -7.92), JAUNE, e=.03)
for y, r in ((5.62, .07), (5.0, .03), (5.3, .03)): tb(A, 'r-metal', [(-X, y, -8.05), (0, y, -8.05), (X, y, -8.05)], r, '#e9c46a' if r > .05 else ACIER, 8, 20)
for i in range(-X, X + 1): cy(A, 'r-metal', .035, .035, 1.05, (i, 5.12, -8.05), ACIER, 8)
for x in range(-18, 19, 6): A.prism('r-laque', [(0, 0), (0, -1.0), (.12, -1.0), (1.2, -.12), (1.2, 0)], .16, (x, 4.28, -9.95), (0, -PI / 2, 0), tint='#c93a33')
# haut du mur et voûte carrelée, avec ses nervures
def arc(t): a = PI * (.0 + t * .86); return (4.6 + 5.6 * math.sin(a) ** .85 if a < PI / 2 else 6.2 + 4.0 * math.sin(a) ** .85, ZM + 9.0 * (1 - math.cos(a)))
P = [arc(t) for t in np.linspace(0, 1, 400)]; S = np.concatenate([[0], np.cumsum([math.dist(P[i], P[i + 1]) for i in range(399)])]); nR = int(S[-1] / .62)
for k in range(nR):
    s = (k + .5) * S[-1] / nR; j = min(398, int(np.searchsorted(S, s))); (y0, z0), (y1, z1) = P[max(0, j - 4)], P[min(399, j + 4)]; an = math.atan2(y1 - y0, z1 - z0)
    for i in range(int(2 * X / .88)):
        x = -X + (i + .5) * .88; nerv = i % 8 == 7; c = '#18a5a0' if nerv else ('#fff3dc', '#f7e6c8', '#fffaf0')[int(A.r.integers(3))]; A.box('r-email', .86, .09 if not nerv else .24, S[-1] / nR - .02, (x, P[j][0], P[j][1]), (-an, 0, 0), .04, c, 1, .03)
A.grid('r-beton', lambda u, v: (-X + 2 * X * u, P[int(v * 399)][0] + .12, P[int(v * 399)][1] - .05), 40, 60, tint='#c9ad8c', jit=0)
# bouts de la station : mur percé par le tunnel, sorties
for sx in (-1, 1):
    x = sx * X
    for k in range(32):
        y = .16 + k * .31
        for i in range(27):
            z = ZQ + .45 + (i + (.5 if k % 2 else 0)) * .62; tuile(.09, .29, .6, (x, y, z), '#18a5a0' if k in (4, 5) else '#fff6e6', e=.045)
    bx(A, 'r-beton', .4, 6, 5.0, (x + sx * .25, 7.35, -8.3), '#d8c8ae', seg=1); bx(A, 'r-pierre', .5, 5.6, .5, (x, 1.5, ZQ + .1), '#e8d6b8', e=.08); bx(A, 'r-pierre', .5, .6, 5, (x, 4.1, -8.4), '#e8d6b8', e=.08)
    for q in range(1, 6): bx(A, 'r-beton', 3.4, 5.6, .3, (x + sx * (q * 3.4 - 1.6), 1.3, ZQ + .3), '#4a4352', seg=1); bx(A, 'r-beton', 3.4, 5.6, .3, (x + sx * (q * 3.4 - 1.6), 1.3, ZM - .1), '#4a4352', seg=1); bx(A, 'r-beton', 3.4, .3, 5, (x + sx * (q * 3.4 - 1.6), 4.1, -8.3), '#3c3644', seg=1); b(A, 'lumiere', .13, (x + sx * q * 3.2, 2.9, ZM + .2), '#ffcf70', n=10)
bx(A, 'r-beton', 84, .2, 6.4, (0, -1.62, -8.4), '#2c2832', seg=1); [bx(A, 'r-beton', .3, 8, 6.4, (sx * 38.5, 2, -8.4), '#17141c', seg=1) for sx in (-1, 1)]
# escalier mécanique, à gauche
with A.at((-15.2, 0, 1.2)):
    for i in range(16): bx(A, 'r-metal', .5, .3, 1.7, (-i * .42, .12 + i * .3, 0), '#8d93a3', e=.03); bx(A, 'r-peint', .06, .31, 1.7, (-i * .42 + .25, .12 + i * .3, 0), JAUNE, e=.01, seg=1)
    for z in (-1.05, 1.05): A.prism('r-laque', [(.9, -.02), (.9, .75), (.3, 1.0), (-6.6, 5.9), (-6.6, 4.3), (.2, -.02)], .22, (0, 0, z), tint='#d9dde6'); tb(A, 'r-caoutchouc', [(.95, .1, z), (1.05, .62, z), (.5, 1.1, z), (-1, 2.1, z), (-6.6, 6.05, z)], .1, ENCRE, 10)
# piliers
for x in (-11.6, 11.6):
    cy(A, 'r-email', .42, .42, 9, (x, 4.4, -4.1), '#18a5a0', 28); [tore(A, 'r-laque', .43, .06, (x, y, -4.1), JAUNE, 28) for y in (.2, 1.3, 3.2)]; cy(A, 'r-pierre', .62, .5, .3, (x, .12, -4.1), '#e8d6b8', 28)
# plan du métro (dessiné en code dans le cadre)
with A.at((0, 0, -4.9)):
    for x in (-1.75, 1.75): cy(A, 'r-metal', .08, .08, 3.6, (x, 1.8, 0), ACIER, 14); b(A, 'r-metal', .14, (x, 3.66, 0), '#e9c46a')
    bx(A, 'r-laque', 3.4, 2.15, .16, (0, 2.25, 0), '#1d6fb8', e=.06, seg=3); bx(A, 'r-papier', 3.1, 1.85, .05, (0, 2.25, .08), '#fffdf4', seg=1); bx(A, 'r-laque', 3.5, .22, .5, (0, 3.42, .12), '#1d6fb8', e=.08); bx(A, 'lumiere', 3.0, .05, .16, (0, 3.29, .24), '#fff2c8', e=.02, seg=1)
# sièges coques orange
for x0 in (-8.6, 6.4):
    with A.at((x0, 0, -4.7)):
        tb(A, 'r-metal', [(-1.3, .42, -.1), (0, .42, -.1), (1.3, .42, -.1)], .07, ACIER); [cy(A, 'r-metal', .06, .09, .42, (x, .21, -.1), ACIER, 12) for x in (-1.1, 1.1)]
        for i in range(3): A.grid('r-laque', lambda u, v, x=(i - 1) * .86: (lambda s, t: (x + s * .37 * (1 - .1 * t), .5 + .1 * s * s + (max(0, t) ** 1.6) * .72, .34 - .5 * (t + 1) * .75 - .12 * max(0, t) + .1 * s * s * (t > 0)))(u * 2 - 1, v * 2 - 1), 10, 16, tint='#ff8a1f', flip=True); A.grid('r-laque', lambda u, v, x=(i - 1) * .86: (lambda s, t: (x + s * .37 * (1 - .1 * t), .46 + .1 * s * s + (max(0, t) ** 1.6) * .72, .31 - .5 * (t + 1) * .75 - .15 * max(0, t) + .1 * s * s * (t > 0)))(u * 2 - 1, v * 2 - 1), 10, 16, tint='#d96b12')
# kiosque à journaux, à droite
with A.at((14.9, 0, -2.2), -.35):
    V1, V2 = '#17805f', '#22a87c'; bx(A, 'r-laque', 3.4, .9, 2.0, (0, .45, 0), V1, e=.08, seg=3); [bx(A, 'r-laque', .18, 2.0, .18, (sx * 1.6, 1.85, sz * .9), V1, e=.05) for sx in (-1, 1) for sz in (-1, 1)]; bx(A, 'r-laque', 3.2, 2.0, .1, (0, 1.85, -.95), V2)
    bx(A, 'r-laque', 3.9, .22, 2.5, (0, 2.95, 0), V1, e=.08, seg=3); lt(A, 'r-metal', [(1.35, 0), (1.3, .25), (1.0, .62), (.5, .88), (.12, .98), (.1, 1.2), (.0005, 1.35)], '#2fc08f', (0, 3.05, 0), 28, 3, s=(1.25, 1, .85)); [A.grid('r-tissu', lambda u, v, i=i: (-1.95 + i * .39 + u * .39, 2.86 - .5 * v - .06 * math.sin(u * PI) * v, 1.2 + .75 * v), 4, 6, tint=('#ff5a4a', '#fff6e6')[i % 2]) for i in range(10)]
    for r_ in range(3):
        for i in range(7): c = ('#ff5fa2', '#ffd23f', '#38b6ff', '#8be04e', '#ff7a3c', '#a678ff', '#ffffff')[(i * 3 + r_) % 7]; bx(A, 'r-papier', .38, .5, .04, (-1.32 + i * .44, 1.18 + r_ * .56, .55 - r_ * .3), c, (-.3, 0, .02 * (i % 3 - 1)), e=.01, seg=1); bx(A, 'r-papier', .3, .09, .045, (-1.32 + i * .44, 1.33 + r_ * .56, .505 - r_ * .3), '#fffdf4', (-.3, 0, 0), e=.01, seg=1)
    for i in range(6): bx(A, 'r-papier', .5, .09, .36, (-1.2 + (i % 3) * .56, .95 + (i // 3) * .1, .85), '#f4efe2', (0, .1 * (i % 2), 0), e=.02, seg=1)
# distributeur, poubelles, journaux au sol
with A.at((-11.4, 0, -2.3), .4):
    bx(A, 'r-laque', 1.7, 2.7, 1.1, (0, 1.4, 0), '#e2342f', e=.12, seg=3); bx(A, 'r-laque', 1.12, 1.75, .08, (-.18, 1.72, .54), '#2b1d2b', e=.04)
    for k in range(4):
        bx(A, 'r-metal', 1.05, .04, .1, (-.18, .98 + k * .42, .6), ACIER, e=.01, seg=1); [cy(A, 'r-laque', .08, .08, .26, (-.6 + i * .21, 1.14 + k * .42, .6), ('#ffd23f', '#38b6ff', '#8be04e', '#ff5fa2', '#ff7a3c')[(i + k) % 5], 12) for i in range(5)]
    bx(A, 'lumiere', 1.1, .05, .05, (-.18, 2.62, .58), '#fff6da', e=.01, seg=1); bx(A, 'r-laque', .26, .5, .06, (.62, 1.75, .55), ENCRE); [b(A, 'r-laque', .035, (.56 + (i % 2) * .12, 1.62 + (i // 2) * .1, .59), JAUNE, n=8) for i in range(6)]; bx(A, 'r-laque', 1.0, .3, .08, (-.18, .45, .55), ENCRE)
for x, z in ((-6.0, -4.9), (9.3, -4.9)): cy(A, 'r-laque', .3, .36, .85, (x, .45, z), VERT, 24); tore(A, 'r-metal', .34, .05, (x, .88, z), ACIER, 24); b(A, 'r-papier', .2, (x, .92, z), '#fff6e2', n=9)
for i in range(26):
    x, z = A.r.uniform(-14, 14), A.r.uniform(-4, 6.5)
    if min(abs(x - q) for q in (-6, -2, 2, 6)) < 1.0 and z < 3: continue
    a = A.r.uniform(0, 6); [A.grid('r-papier', lambda u, v, s=s: (s * .52 * u, .02 + .1 * u * abs(math.sin(u * 2.5 + a)) + .02 * bruit(u * 5 + a, v * 5), (v - .5) * .62), 5, 4, tint='#f7f0df', flip=s > 0) for s in ()]
    with A.at((x, 0, z), a): [bx(A, 'r-papier', .42, .02, .56, (s * .2, .035 + .02 * (s > 0), 0), ('#f7f0df', '#ffe7a8', '#ffd0c4')[i % 3], (0, .05, s * .12), e=.005, seg=1) for s in (-1, 1)]; bx(A, 'r-papier', .3, .012, .12, (-.2, .065, -.14), '#5a5563', (0, .05, -.12), e=.003, seg=1); [bx(A, 'r-papier', .3, .01, .025, (.2, .08, -.12 + q * .08), '#8a8494', (0, .05, .12), e=.002, seg=1) for q in range(4)]
# amplis et câbles de la scène
def ampli(x, z, ry, s=1, c='#2a2c3c'):
    with A.at((x, 0, z), ry, s): bx(A, 'r-tissu', 1.5, 1.25, .75, (0, .68, 0), c, e=.09, seg=3); bx(A, 'r-tissu', 1.32, .8, .04, (0, .52, .38), '#c99a5a', e=.02); [tore(A, 'r-laque', .29, .035, (sx * .33, .52, .4), ENCRE, 24, (PI / 2, 0, 0)) for sx in (-1, 1)]; bx(A, 'r-metal', 1.32, .2, .05, (0, 1.12, .37), '#e9c46a'); [cy(A, 'r-laque', .045, .045, .07, (-.5 + i * .17, 1.12, .42), '#fff6e6', 12, (PI / 2, 0, 0)) for i in range(6)]; b(A, 'lumiere', .035, (.58, 1.12, .41), '#ff4a3a', n=8); tb(A, 'r-caoutchouc', [(-.25, 1.31, 0), (0, 1.42, 0), (.25, 1.31, 0)], .04, ENCRE)
ampli(8.4, -2.6, -.3); ampli(8.5, -2.75, -.3, 1); ampli(-8.3, -2.7, .35)
with A.at((8.4, 1.3, -2.6), -.3, .92): bx(A, 'r-tissu', 1.5, .55, .7, (0, .3, 0), '#2a2c3c', e=.08, seg=3); bx(A, 'r-metal', 1.3, .2, .05, (0, .3, .35), '#e9c46a')
for pts in ([(8.2, .05, -1.9), (7.4, .05, .2), (6.2, .05, -.4), (5.6, .05, .6)], [(-8.2, .05, -2.2), (-7.2, .05, .8), (-5.6, .05, .1), (-4, .05, .9), (-2, .05, 1.6)], [(7.8, .05, -2), (4, .05, -2.9), (0, .05, -2.6), (-4, .05, -3.1), (-7.8, .05, -2.4)]): tb(A, 'r-caoutchouc', pts, .035, ENCRE, 7, 9)
# projecteurs suspendus
LAMPES = [(x, 6.6, -2.6) for x in range(-15, 16, 5)]
tb(A, 'r-metal', [(-19, 7.5, -2.6), (0, 7.5, -2.6), (19, 7.5, -2.6)], .09, ENCRE, 10, 12); tb(A, 'r-metal', [(-19, 7.5, -3.3), (0, 7.5, -3.3), (19, 7.5, -3.3)], .06, ENCRE, 8, 12); [tb(A, 'r-metal', [(-19 + i, 7.5, -2.6), (-18.5 + i, 7.5, -3.3)], .035, ENCRE, 6, 1) for i in range(38)]
for x, y, z in LAMPES: cy(A, 'r-metal', .03, .03, .7, (x, 7.2, z), ENCRE, 8); lt(A, 'r-laque', [(.1, .42), (.2, .36), (.3, .1), (.46, -.2), (.44, -.2), (.27, .08), (.0005, .2)], ENCRE, (x, y, z), 24, 2); b(A, 'lumiere', .27, (x, y - .06, z), '#fff0c0', (1, .7, 1), 16)
# ---------- Rame ----------
def flanc(A, L, portes): # côté visible, percé de vraies fenêtres ; plancher à y = 0, plan z = 0 vers la caméra
    trous = sorted([(x, .95, .62, 2.42) for x in portes] + [(x, 1.5, 1.05, 2.42) for x in np.setdiff1d(np.round(np.arange(-L / 2 + 1.15, L / 2 - .6, 1.7375), 3), [])]); xs = [-L / 2]
    bx(A, 'r-laque', L, .95, .16, (0, .45, 0), ROUGE, e=.06); bx(A, 'r-laque', L, .16, .18, (0, .98, 0), CREME, e=.04); bx(A, 'r-laque', L, .62, .16, (0, 2.78, 0), ROUGE, e=.06); bx(A, 'r-laque', L, .1, .2, (0, 2.5, 0), CREME, e=.03)
A = M['rame'] = Atelier(1210); LR = 11
flanc(A, LR, ())
fen = [-4.2, -1.4, 1.4, 4.2]
bords = [-LR / 2] + [v for x in fen for v in (x - .95, x + .95)] + [LR / 2]
for i in range(0, len(bords), 2): bx(A, 'r-laque', bords[i + 1] - bords[i], 1.55, .15, ((bords[i] + bords[i + 1]) / 2, 1.75, 0), ROUGE, e=.05)
for x in fen: [bx(A, 'r-caoutchouc', w, h, .2, (x + dx, 1.75 + dy, .01), ENCRE, e=.04) for w, h, dx, dy in ((1.98, .09, 0, -.69), (1.98, .09, 0, .69), (.09, 1.42, -.95, 0), (.09, 1.42, .95, 0))]; bx(A, 'r-metal', 1.8, .05, .06, (x, 1.32, -.1), '#e9c46a', e=.02)
for x in (-2.8, 0, 2.8): bx(A, 'r-laque', .78, 2.2, .06, (x, 1.35, .09), CREME, e=.03); bx(A, 'r-laque', .02, 2.2, .07, (x, 1.35, .1), ENCRE, e=.005, seg=1); [bx(A, 'r-verre' if False else 'r-laque', .26, .8, .07, (x + s * .19, 1.75, .1), '#2b3550', e=.06, seg=3) for s in (-1, 1)]; bx(A, 'r-laque', .1, .1, .1, (x + .46, 1.3, .1), JAUNE, e=.03)
A.grid('r-laque', lambda u, v: (-LR / 2 + LR * u, 3.05 + .55 * math.sin(v * PI) ** .7, .05 - 2.9 * v), 12, 14, tint='#f4e3c3', flip=False); bx(A, 'r-beton', LR, .2, 2.7, (0, -.12, -1.4), '#3a3742', seg=1); bx(A, 'r-laque', LR, .4, .2, (0, -.35, -.1), '#4a4654')
bx(A, 'r-lisse', LR, 2.7, .1, (0, 1.6, -2.7), '#ffe2a6', seg=1); bx(A, 'lumiere', LR - .4, .08, .5, (0, 3.02, -1.4), '#fff0c0', e=.03, seg=1); [bx(A, 'r-lisse', .1, 2.7, 2.6, (s * (LR / 2 - .1), 1.6, -1.4), '#d8b070', seg=1) for s in (-1, 1)]
for x in (-4, -3, 3, 4): lt(A, 'r-metal', [(.0005, .1), (.36, .1), (.36, -.02), (.42, -.05), (.42, -.12), (.0005, -.12)], '#6a6876', (x, -.72, -.3), 24, 1, (PI / 2, 0, 0))
bx(A, 'r-caoutchouc', .5, 2.6, 2.4, (LR / 2 + .2, 1.5, -1.4), '#2c2a35', e=.1) # soufflet
A = M['tete'] = Atelier(1211) # avant de la rame, vers +x
def nez(u, v): a = (u - .5) * PI; y = -.1 + 3.25 * v; k = (1 - .32 * max(0, (v - .35) / .65) ** 1.5) * (1 if v < .93 else 1 - (v - .93) * 6); return (1.5 * max(0, math.cos(a)) ** .55 * k, y, -1.4 + 1.46 * math.copysign(abs(math.sin(a)) ** .8, -math.sin(a)) * -1 * (1 if v < .93 else 1 - (v - .93) * 1.6))
A.grid('r-laque', nez, 40, 30, col=lambda u, v: lin(CREME if .3 < v < .36 else ROUGE if v < .86 else '#f4e3c3'), flip=True); A.grid('r-laque', nez, 40, 30, tint=ROUGEF)
A.grid('r-email', lambda u, v: (lambda p: (p[0] + .05, p[1], p[2]))(nez(.2 + .6 * u, .44 + .38 * v)), 24, 12, tint='#26324e', flip=True)
for z in (-2.2, -.6): lt(A, 'r-metal', [(.27, -.05), (.27, .06), (.2, .09), (.18, .02), (.0005, .02)], ACIER, (1.36, .55, z), 22, 1, (0, 0, -PI / 2)); b(A, 'lumiere', .17, (1.42, .55, z), '#fff2c0', (.5, 1, 1), 14)
bx(A, 'r-laque', .2, .36, 1.5, (1.05, 2.98, -1.4), ENCRE, e=.06); bx(A, 'r-laque', .5, .4, 2.3, (1.1, -.3, -1.4), '#4a4654', e=.1)
# ---------- Public : deux silhouettes dodues, teintées en code ----------
for k in range(2):
    A = M[f'fan{k}'] = Atelier(1220 + k); W_ = '#ffffff'; b(A, 'r-tissu', .3, (0, .52, 0), W_, (1, 1.35, .8), 14); b(A, 'r-peau', .235, (0, 1.16, 0), '#ffe0c4', (1, 1.06, .95), 16)
    if k: b(A, 'r-tissu', .25, (0, 1.24, -.02), W_, (1.04, .82, 1.04), 14); b(A, 'r-tissu', .08, (0, 1.48, 0), W_, n=8)
    else: b(A, 'r-poil', .255, (0, 1.25, -.05), '#6a4430', (1, .85, 1), 14)
    for s in (-1, 1): tb(A, 'r-tissu', [(s * .24, .76, 0), (s * .42, 1.05, .05), (s * (.34 if k else .5), 1.5, .08)], [.1, .09, .075], W_, 9, 4); b(A, 'r-peau', .09, (s * (.34 if k else .5), 1.57, .08), '#ffe0c4', n=9); b(A, 'r-laque', .03, (s * .085, 1.18, .215), ENCRE, n=7)
    b(A, 'r-laque', .055, (0, 1.07, .21), '#a02c3a', (1.1, .8, .4), 9)
# ---------- Instruments ---------- les modèles en « c » prennent la couleur du joueur
def corps_guitare(a): # deux cornes inégales, hanches larges
    s, c = math.sin(a), math.cos(a); r = .36 + .075 * math.cos(2 * a) + .05 * math.cos(3 * a + .5) - .03 * math.cos(4 * a); return (s * r * 1.02 + .02, c * r * 1.18)
A = M['guitarec'] = Atelier(1230); plaque(A, 'r-laque', corps_guitare, .13, '#ffffff', bord=.045)
A = M['guitare'] = Atelier(1231); plaque(A, 'r-laque', lambda a: tuple(np.array(corps_guitare(a)) * (.66, .7) + (.05, -.02)), .02, '#fff8ea', (0, 0, .072), bord=.01)
bx(A, 'r-bois-y', .085, 1.05, .06, (0, .78, .05), '#e0a45c', e=.02); bx(A, 'r-bois-y', .08, 1.0, .02, (0, .78, .085), '#4a2c22', e=.008); [bx(A, 'r-metal', .078, .012, .012, (0, .36 + i * .072 * (1 - i * .012), .097), '#e6e9f0', e=.004, seg=1) for i in range(13)]
plaque(A, 'r-bois-y', lambda a: (math.sin(a) * .085 + .015 * math.cos(a), math.cos(a) * .17), .05, '#e0a45c', (0, 1.42, .03), bord=.02); [b(A, 'r-metal', .022, (s * .1, 1.32 + i * .075, .03), ACIER, (1.5, 1, .7), 8) for s in (-1, 1) for i in range(3)]
for y in (.13, -.02): bx(A, 'r-metal', .21, .07, .03, (0, y, .095), ENCRE if y > 0 else '#e6e9f0', e=.02)
bx(A, 'r-metal', .22, .06, .05, (0, -.17, .1), '#e9c46a', e=.015); [b(A, 'r-metal', .028, (.2, -.1 - i * .09, .09), '#e9c46a', (1, 1, .8), 10) for i in range(3)]; [tb(A, 'r-metal', [((i - 1.5) * .016, -.17, .125), ((i - 1.5) * .014, 1.34, .1)], .0035, '#f4f6fa', 4, 1) for i in range(4)]
A = M['contrebasse'] = Atelier(1232)
def caisse(a): s, c = math.sin(a), math.cos(a); y = c; w = .5 * (1 - .2 * y) * (1 - .3 * math.exp(-((y - .16) / .2) ** 2)); return (math.copysign(abs(s) ** .72, s) * w * 1.08, y * .8)
plaque(A, 'r-bois-y', caisse, .3, '#b4561f', (0, 1.2, 0), bord=.07, n=72); plaque(A, 'r-bois-y', lambda a: tuple(np.array(caisse(a)) * .93), .02, '#e08a3a', (0, 1.2, .155), bord=.01, n=72)
for s in (-1, 1): tb(A, 'r-laque', [(s * .2, 1.42, .17), (s * .15, 1.34, .172), (s * .2, 1.2, .172), (s * .25, 1.06, .172), (s * .2, .98, .17)], .016, ENCRE, 6)
bx(A, 'r-bois-y', .1, 1.3, .09, (0, 2.3, .1), '#7a3a1c', e=.035); bx(A, 'r-bois-y', .1, 1.55, .03, (0, 2.08, .19), '#2b1d1a', e=.012); bx(A, 'r-bois', .3, .16, .06, (0, .98, .2), '#e8b070', e=.03); A.prism('r-laque', [(-.05, .45), (.05, .45), (.1, .9), (-.1, .9)], .03, (0, 0, .2), tint='#2b1d1a')
b(A, 'r-bois', .11, (0, 3.02, .1), '#7a3a1c', (1, 1.2, 1), 14); tore(A, 'r-bois', .07, .035, (0, 3.13, .17), '#8f4a24', 16, (0, 0, PI / 2)); [cy(A, 'r-metal', .022, .022, .34, (0, 2.8 + i * .12, .08), '#e9c46a', 8, (0, 0, PI / 2)) for i in range(2)]; [tb(A, 'r-metal', [((i - 1.5) * .024, .88, .24), ((i - 1.5) * .024, .99, .285), ((i - 1.5) * .02, 2.85, .2)], .006, '#f0f2f6', 4, 1) for i in range(4)]; cy(A, 'r-metal', .02, .02, .42, (0, .2, 0), ACIER, 8)
A = M['batteriec'] = Atelier(1233)
def fut(A, r, h, p, rot=(0, 0, 0)): lt(A, 'r-laque', [(r * .97, -h / 2), (r, -h / 2), (r, h / 2), (r * .97, h / 2)], '#ffffff', p, 36, 1, rot)
FUTS = [(.62, .62, (0, .64, .25), (PI / 2, 0, 0)), (.27, .3, (-.33, 1.32, .1), (.28, 0, .12)), (.3, .32, (.33, 1.32, .1), (.28, 0, -.12)), (.38, .5, (.95, .62, -.3), (0, 0, 0)), (.33, .2, (-.85, .92, -.3), (.06, 0, 0))]; [fut(A, *f) for f in FUTS]
A = M['batterie'] = Atelier(1234)
for r, h, p, rot in FUTS:
    with A.at(p, rot[1], 1, rot[0], rot[2]):
        for s in (-1, 1): lt(A, 'r-lisse', [(.0005, s * (h / 2 + .012)), (r * .98, s * (h / 2 + .006)), (r * .98, s * h / 2 - s * .02)][::s], '#fffaf0', n=36); tore(A, 'r-metal', r, .025, (0, s * h / 2, 0), '#e6e9f0', 36)
        for i in range(8): a = i / 8 * TAU; bx(A, 'r-metal', .035, h * .8, .03, (math.sin(a) * (r + .02), 0, math.cos(a) * (r + .02)), ACIER, (0, a, 0), e=.01, seg=1)
for x, z in ((.95, -.3), (-.85, -.3)): [tb(A, 'r-metal', [(x, .35, z), (x + math.sin(a) * .34, .02, z + math.cos(a) * .34)], .02, ACIER, 7, 1) for a in (0, 2.1, 4.2)]; tb(A, 'r-metal', [(x, .3, z), (x, .85 if x < 0 else .4, z)], .025, ACIER, 7, 1)
for x, y, z in ((-1.05, 1.95, .15), (1.1, 2.05, .1), (-1.35, 1.12, -.35)): tb(A, 'r-metal', [(x, .3, z), (x, y, z)], .02, ACIER, 8, 1); [tb(A, 'r-metal', [(x, .5, z), (x + math.sin(a) * .36, .02, z + math.cos(a) * .36)], .018, ACIER, 7, 1) for a in (.5, 2.6, 4.7)]; b(A, 'r-metal', .035, (x, y + .04, z), ENCRE, n=8)
tb(A, 'r-metal', [(-.33, 1.15, .08), (0, 1.25, .1), (.33, 1.15, .08)], .025, ACIER)
A = M['cymbale'] = Atelier(1235); prof = [(.0005, .06), (.05, .055), (.09, .025), (.2, .018), (.42, -.01)]; lt(A, 'r-metal', prof[::-1], '#ffcf4a', n=36, sub=2); lt(A, 'r-metal', [(x, y - .008) for x, y in prof], '#d9a42e', n=36, sub=2)
A = M['baguette'] = Atelier(1236); tb(A, 'r-bois-y', [(0, -.12, 0), (0, .2, 0), (0, .46, 0)], [.02, .018, .011], '#f0c890', 8, 3); b(A, 'r-bois', .022, (0, .48, 0), '#f0c890', (1, 1.4, 1), 8)
A = M['megaphonec'] = Atelier(1237); lt(A, 'r-laque', [(.075, 0), (.085, .3), (.13, .52), (.24, .72), (.34, .82)], '#ffffff', (0, 0, 0), 32, 3, (PI / 2, 0, 0)); lt(A, 'r-laque', [(.33, .815), (.22, .7), (.11, .5), (.05, .42), (.0005, .42)], '#f0d8d0', (0, 0, 0), 32, 3, (PI / 2, 0, 0))
A = M['megaphone'] = Atelier(1238); tore(A, 'r-laque', .34, .028, (0, 0, .82), '#fff6e6', 32, (PI / 2, 0, 0)); lt(A, 'r-laque', [(.0005, -.13), (.09, -.13), (.12, -.1), (.12, .04), (.08, .06)], ENCRE, (0, 0, 0), 24, 1, (PI / 2, 0, 0)); tb(A, 'r-caoutchouc', [(0, -.08, .08), (0, -.3, .04)], .038, ENCRE, 10, 3); bx(A, 'r-laque', .03, .08, .04, (0, -.15, .11), '#ff4a3a', e=.012); lt(A, 'r-metal', [(.0005, .5), (.05, .5), (.06, .42), (.0005, .4)], '#e6e9f0', (0, 0, 0), 18, 1, (PI / 2, 0, 0))
A = M['estradec'] = Atelier(1239); lt(A, 'r-laque', [(1.24, .02), (1.3, .05), (1.3, .15), (1.24, .2), (1.18, .2)], '#ffffff', n=56)
A = M['estrade'] = Atelier(1240); lt(A, 'r-tissu', [(1.2, .19), (.6, .19), (.0005, .19)], '#6b4a8f', n=56, sub=3)
A = M['bulle'] = Atelier(1241); b(A, 'r-laque', .5, (0, 0, 0), '#ffffff', n=12)
A = M['note'] = Atelier(1242); b(A, 'r-laque', .2, (-.12, -.3, 0), '#ffffff', (1.2, .9, .6), 14, (0, 0, .3)); bx(A, 'r-laque', .06, .75, .08, (.08, .08, 0), '#ffffff', e=.025); A.prism('r-laque', [(.05, .46), (.34, .22), (.34, .04), (.05, .26)], .08, (0, 0, 0), tint='#ffffff')

# ---------- Cuisson ----------
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True) # la scène de départ de Blender : cube, lampe, caméra
ESSAI = 'essai' in sys.argv; objs = []; Sc = cycles(48); N = 12 if ESSAI else 64; base = materials()
class D(dict):
    def __missing__(d, nom):
        m = bpy.data.materials.new(nom); m.use_nodes = True; T = m.node_tree; q = T.nodes['Principled BSDF']; v = T.nodes.new('ShaderNodeVertexColor'); v.layer_name = 'teinte'; q.inputs['Roughness'].default_value = .7; T.links.new(v.outputs[0], q.inputs['Base Color']); d[nom] = m; return m
MAT = D(base)
for i, (n, A) in enumerate(M.items()):
    for o in A.build(n, MAT): o.location = (i * 200, 0, 0); objs.append(o); o.visible_shadow = not o.name.endswith('lumiere')
log('sommets', sum(len(o.data.vertices) for o in objs), {n: sum(len(o.data.vertices) for o in objs if o.name.rsplit('_', 1)[0] == n) for n in M})
W = bpy.data.worlds.new('ciel'); Sc.world = W; W.use_nodes = True; bg = W.node_tree.nodes['Background']; bg.inputs[0].default_value = (*lin('#ffe9d0'), 1); bg.inputs[1].default_value = .3
def lampe(p, w, c, r=.35, cible=None, angle=None):
    l = bpy.data.lights.new('l', 'SPOT' if cible else 'POINT'); l.energy = w; l.color = lin(c); l.shadow_soft_size = r; o = bpy.data.objects.new('l', l); o.location = (p[0], -p[2], p[1]); Sc.collection.objects.link(o)
    if cible: v = Vector((cible[0], -cible[2], cible[1])) - o.location; o.rotation_euler = v.to_track_quat('-Z', 'Y').to_euler(); l.spot_size = angle; l.spot_blend = .55
for x, y, z in LAMPES: lampe((x, y - .5, z), 210, '#ffe2ae')
for x in range(-18, 19, 6): lampe((x, 6.6, -9.2), 80, '#ffc890'); lampe((x, 3.8, -8.6), 70, '#ffe6c0'); lampe((x, 7.5, 4.5), 90, '#ffe0c0')
for x, c in ((-16, '#ff3f9a'), (-9.5, '#7a4aff'), (-3.2, '#ff5a3c'), (3.2, '#3f7aff'), (9.5, '#d03fff'), (16, '#1fc0e0')): lampe((x, 7.0, -4.6), 420, c, .5); lampe((x, 8.2, 2.5), 260, c, .5) # la voûte aux couleurs du concert
for x, z, c in ((-6, -.6, '#ff3fa0'), (-2, 1.7, '#ffb52e'), (2, -1.2, '#2fd0ff'), (6, .4, '#8a5cff')): lampe((x * 1.05, 7.4, z + 3.2), 2600, c, .2, (x, 0, z), .62) # les quatre places, chacune sa couleur
for sx in (-1, 1): [lampe((sx * (X + q * 3.2), 2.6, -9.8), 40, '#ffb45a') for q in range(1, 5)]
if 'image' in sys.argv: Sc.camera = None; camera((3, 2.6, 13.5), (.5, 2.4, -3), 44, (1200, 675)); Sc.cycles.samples = 24; Sc.render.filepath = '/tmp/son/gare.png'; bpy.ops.render.render(write_still=True); log('image'); sys.exit()
J = reunir(objs); cuire_reuni(J, 'jourA', ('DIRECT', 'INDIRECT'), N); bpy.data.objects.remove(J[0], do_unlink=True); log('cuisson')
EGAL = ('guitare', 'guitarec', 'cymbale', 'baguette', 'megaphone', 'megaphonec', 'bulle', 'note', 'fan0', 'fan1') # ils bougent : lumière égale partout
for o in objs:
    if 'lumiere' in o.name: continue
    me = o.data; me.color_attributes.new('jour', 'FLOAT_COLOR', 'POINT'); c = lire(me, 'jourA'); n = o.name.rsplit('_', 1)[0]; c = c if n == 'gare' else combler(me, c)
    if n in EGAL: c = np.tile(np.maximum(c.mean(0), .75), (len(c), 1)).astype(np.float32)
    elif n.startswith('batterie'): c = (c * .45 + c.mean(0) * .55).astype(np.float32) * 1.3
    elif n != 'gare': c = np.maximum(c, .12) * 1.25
    me.color_attributes['jour'].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
exporter(objs, os.path.join(HERE, '..', 'public', 'brume3d', 'metro'), ('jour',), nom=lambda o: o.name.rsplit('_', 1)[0]); log('exporté')
