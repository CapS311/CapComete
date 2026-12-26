# Arène du mini-jeu Caddie qui rit : un parking en pente, ses voitures et ses mamies, et l'Hyper Radin tout en bas avec ses six rayons. Style pâte à modeler.
# blender -b --factory-startup --python caddie.py -- cuire   (ajouter « essai » pour une cuisson rapide)
# Mesures : shared/caddie.js. Le parking descend vers -z (z = -d). Voitures, caddie et mamies regardent vers +z ; la façade du magasin est à z = 0 et regarde vers +z.
import os
SLIP = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'slip.py'), encoding='utf8').read()
exec(SLIP.split('\nM = {}\n')[0]); M = {} # raccourcis : b, bx, tb, lt, tore, gonfle, plat
exec("A = M['chat']" + SLIP.split("A = M['chat']")[1].split('\nESSAI')[0]) # chat, pigeon, arbre, massif, banc, nuage, bulle
[M.pop(k) for k in ('massif', 'banc')]
NACRE = '#fff6e6'; JAUNE = '#ffce3a'; ENCRE = '#3d3a5c'; ACIER = '#c9d3e8'; CHROME = '#e6edf9'; ROUGE_ = '#ff4f5e'; VITRE = '#9fe0f7'; L = 124
def rampe(d): return 0 if d <= 0 else d - 4.5 if d >= 9 else d * d / 18
def sol(d): return -.15 * (rampe(d - 5) - rampe(d - 108)) # même pente que shared/caddie.js
pente = lambda d: math.atan((sol(d + .3) - sol(d - .3)) / .6)
# ---------- Le parking ----------
A = M['sol'] = Atelier(901); D0, D1 = -16, L + 30
def teinte(u, v):
    x, d = -34 + 68 * u, D0 + (D1 - D0) * v; a = abs(x); n = bruit(x * .35, d * .35)
    if a > 13.7: return mix(lin('#7ed957'), lin('#a4ea6c'), ss(-.3, .3, n + .5 * math.sin(d * .5)))
    return lin('#8b90b4') * (1 + .07 * n) if a < 8.1 else lin('#a0a5c6') * (1 + .05 * n)
def bosse(x, d): a = abs(x); return sol(d) + (.0 if a < 13.7 else .12 + .5 * ss(14, 24, a) * (1 + .5 * bruit(x * .1, d * .09)) + 2.2 * ss(20, 34, a))
A.grid('uni', lambda u, v: (lambda x, d: (x, bosse(x, d), -d))(-34 + 68 * u, D0 + (D1 - D0) * v), 136, 170, col=teinte, flip=False, jit=0)
def peint(x, d, w, l, c='#ffffff', ry=0, h=.04): bx(A, w, h, l, (x, sol(d) + .012, -d), c, (pente(d), ry, 0), e=.015, seg=1)
for s in (-1, 1):
    [bx(A, .5, .34, 2.86, (s * 13.75, sol(d) + .08, -d), (NACRE, '#ffd9df')[i % 2], (pente(d), 0, 0), e=.12, seg=2) for i, d in enumerate(np.arange(-14, L + 4, 3))] # bordure de trottoir
    [peint(s * 10.75, d, 5.1, .15) for d in np.arange(-10.5, 112, 3)]; [peint(s * 8.2, d, .15, 2.9, JAUNE) for d in np.arange(-9, 112, 3)]
for d in np.arange(9, 106, 8): # flèches vers le magasin
    peint(0, d, .26, 2.0, '#d9ddf2'); [peint(t * .36, d + .78, .24, 1.05, '#d9ddf2', t * .72) for t in (-1, 1)]
[peint(-7.2 + i * 1.6, 115.6, .95, 2.6) for i in range(10)] # passage piéton
[bx(A, 1.3, .05, .5, (-7.15 + i * 1.3, sol(2.2) + .02, -2.2 - (i % 2) * 0), ('#ffffff', ENCRE)[i % 2], e=.015, seg=1) for i in range(12)]; [bx(A, 1.3, .05, .5, (-7.15 + i * 1.3, sol(2.2) + .02, -2.7), (ENCRE, '#ffffff')[i % 2], e=.015, seg=1) for i in range(12)] # damier du départ
for i in range(120): # pâquerettes
    x = (1 if i % 2 else -1) * A.r.uniform(14.6, 24); d = A.r.uniform(-8, L); y = bosse(x, d); [b(A, .09, (x + math.cos(a) * .12, y + .1, -d + math.sin(a) * .12), ('#ffffff', '#ffd9ec', '#fff3a0')[i % 3], (1, .5, 1), 6) for a in np.arange(5) / 5 * TAU]; b(A, .08, (x, y + .13, -d), '#ffc21f', n=6)
# ---------- Voitures dodues : la carrosserie prend sa couleur en jeu, les détails sont à part ----------
A = M['auto'] = Atelier(910); bx(A, 1.9, .78, 3.9, (0, .72, 0), '#ffffff', e=.34, seg=3); bx(A, 1.62, .8, 2.1, (0, 1.36, -.25), '#ffffff', e=.36, seg=3); [b(A, .44, (s * .82, .56, z), '#ffffff', (.45, 1, 1.15), 18) for s in (-1, 1) for z in (-1.2, 1.2)]
A = M['autof'] = Atelier(911); bx(A, 1.4, .5, .12, (0, 1.4, .8), VITRE, (-.35, 0, 0), .1); bx(A, 1.36, .44, .12, (0, 1.42, -1.27), VITRE, (.2, 0, 0), .1); [bx(A, .1, .44, 1.45, (s * .79, 1.42, -.25), VITRE, (0, 0, s * .06), .05) for s in (-1, 1)]
[(tore(A, .26, .13, (s * .86, .38, z), ENCRE, 1.1, 24, (0, 0, PI / 2)), b(A, .19, (s * .9, .38, z), CHROME, (.6, 1, 1), 12)) for s in (-1, 1) for z in (-1.2, 1.2)]; [b(A, .2, (s * .62, .82, 1.88), '#fff6c8', (1, 1, .5), 14) for s in (-1, 1)]; [b(A, .14, (s * .68, .84, -1.92), ROUGE_, (1.2, 1, .5), 12) for s in (-1, 1)]
[bx(A, 1.72, .2, .22, (0, .42, z), CHROME, e=.09) for z in (1.93, -1.93)]; tb(A, [(-.32, .72, 1.95), (0, .63, 1.99), (.32, .72, 1.95)], .05, ENCRE, 9, 4); [b(A, .13, (s * 1.02, 1.12, .62), '#ffffff', (1.1, .8, .6), 10) for s in (-1, 1)]
A = M['van'] = Atelier(912); bx(A, 2.0, 1.75, 4.1, (0, 1.3, 0), '#ffffff', e=.38, seg=3)
A = M['vanf'] = Atelier(913); bx(A, 1.6, .66, .12, (0, 1.62, 2.02), VITRE, (-.1, 0, 0), .1); [bx(A, .1, .58, 1.0, (s * 1.0, 1.62, 1.1), VITRE, e=.05) for s in (-1, 1)]; [bx(A, .08, .3, 3.9, (s * .99, .95, 0), NACRE, e=.04) for s in (-1, 1)]
[(tore(A, .28, .14, (s * .92, .4, z), ENCRE, 1.1, 24, (0, 0, PI / 2)), b(A, .2, (s * .97, .4, z), CHROME, (.6, 1, 1), 12)) for s in (-1, 1) for z in (-1.3, 1.3)]; [b(A, .22, (s * .66, .95, 2.02), '#fff6c8', (1, 1, .5), 14) for s in (-1, 1)]; bx(A, 1.85, .22, .22, (0, .5, 2.03), CHROME, e=.09); tb(A, [(-.3, 1.0, 2.07), (0, .9, 2.1), (.3, 1.0, 2.07)], .05, ENCRE, 9, 4)
for x in (-.6, .6): tb(A, [(x, 2.2, -1.5), (x, 2.34, -1.4), (x, 2.34, 1.0), (x, 2.2, 1.1)], .05, ENCRE, 8, 3)
bx(A, 1.3, .3, 1.5, (0, 2.52, -.3), '#ff9f4a', e=.12); bx(A, .9, .26, 1.0, (.05, 2.78, -.3), '#5fc8f0', (0, .2, 0), .11)
# ---------- Le caddie : panier de fils ronds, poignée rouge ; il avance vers +z. Roue à part, centrée sur son axe de pivot ----------
A = M['caddie'] = Atelier(920)
def anneau(y, w0, w1, z0, z1, r, c): tb(A, [(-w0, y, z0), (w0, y, z0), (w1, y, z1), (-w1, y, z1), (-w0, y, z0)], r, c, 9, 1)
P = lambda k: (.44 + .15 * k, .38 + .12 * k, -.78 - .12 * k, .78 + .2 * k) # demi-largeurs arrière et avant, z arrière et avant, selon la hauteur k
for i, k in enumerate((0, .25, .5, .75, 1)): w0, w1, z0, z1 = P(k); anneau(.5 + .72 * k, w0, w1, z0, z1, (.045, .024, .024, .024, .058)[i], CHROME)
H = lambda f, c=CHROME, r=.022: tb(A, [f(0), f(1)], r, c, 7, 1)
for t in np.linspace(0, 1, 9): [H(lambda k: (s * mix(P(k)[0], P(k)[1], t), .5 + .72 * k, mix(P(k)[2], P(k)[3], t))) for s in (-1, 1)]
for t in np.linspace(-1, 1, 7)[1:-1]: H(lambda k: (t * P(k)[1], .5 + .72 * k, P(k)[3])); H(lambda k: (t * P(k)[0], .5 + .72 * k, P(k)[2])); H(lambda k: (t * mix(P(0)[0], P(0)[1], k), .5, mix(P(0)[2], P(0)[3], k)))
[H(lambda k: (mix(-1, 1, k) * mix(P(0)[0], P(0)[1], t), .5, mix(P(0)[2], P(0)[3], t))) for t in np.linspace(0, 1, 7)[1:-1]]
for s in (-1, 1): tb(A, [(s * .59, 1.22, -.9), (s * .57, 1.38, -1.08), (s * .5, 1.42, -1.14)], .05, CHROME, 10, 4); tb(A, [(s * .46, .5, -.74), (s * .5, .3, -.5), (s * .44, .28, .3), (s * .4, .3, .68)], .05, ACIER, 10, 4); [b(A, .07, (s * x, .3, z), ACIER, n=10) for x, z in ((.5, -.62), (.4, .68))]
tb(A, [(-.6, 1.42, -1.14), (.6, 1.42, -1.14)], .085, ROUGE_, 14, 2); [b(A, .1, (s * .6, 1.42, -1.14), JAUNE, n=12) for s in (-1, 1)]; bx(A, .5, .3, .05, (0, .98, 1.0), ROUGE_, (.18, 0, 0), .03); b(A, .1, (0, .98, 1.03), JAUNE, (1, 1, .4), 12)
A = M['roue'] = Atelier(921); tb(A, [(0, .15, 0), (0, .06, -.05)], .05, ACIER, 9, 2); tore(A, .1, .065, (0, -.1, -.08), ENCRE, 1, 22, (0, 0, PI / 2)); b(A, .075, (0, -.1, -.08), JAUNE, (1.2, 1, 1), 12); [bx(A, .03, .24, .1, (s * .085, -.02, -.06), ACIER, e=.012, seg=1) for s in (-1, 1)]
# ---------- Mamies en balade, leur cabas et leurs chaussons ----------
def mamie(A, robe, peau, chev, lun, k):
    lt(A, [(.0005, .3), (.4, .3), (.5, .34), (.46, .62), (.34, .95), (.27, 1.2), (.0005, 1.26)], robe, n=32); tore(A, .47, .05, (0, .35, 0), NACRE, 1, 32); [b(A, .06, (math.sin(a) * r, y, math.cos(a) * r), NACRE, n=8) for a, y, r in ((.2, .55, .47), (1.2, .7, .42), (2.4, .56, .47), (3.5, .72, .42), (4.4, .52, .47), (5.5, .74, .41), (.75, .9, .36), (3.0, .92, .36), (5.0, .93, .36))]
    bx(A, .46, .5, .1, (0, .62, .41), NACRE, (-.14, 0, 0), .05); tore(A, .25, .05, (0, 1.2, 0), NACRE, 1, 22)
    b(A, .33, (0, 1.5, .02), peau, (1.02, 1, .95), 24); b(A, .35, (0, 1.6, -.08), chev, (1.04, .92, .95), 22); b(A, .2, (0, 1.97, -.1), chev, n=16); [b(A, .11, (s * (.3 - .07 * abs(i)), 1.7 + .09 * i, .16 - .04 * i), chev, n=9) for s in (-1, 1) for i in range(3)]; b(A, .08, (0, 1.47, .35), fonce(peau, .9), n=9)
    for s in (-1, 1): b(A, .075, (s * .13, 1.55, .3), '#ffffff', (1, 1.1, .5), 11); b(A, .042, (s * .12, 1.55, .345), ENCRE, n=8); tore(A, .115, .02, (s * .13, 1.55, .34), lun, 1, 18, (PI / 2, 0, 0)); b(A, .075, (s * .22, 1.42, .24), '#ff9f9f', (1, .7, .5), 9); tb(A, [(s * .2, 1.68, .32), (s * .06, 1.65, .35)], .022, fonce(chev, .8), 7, 2)
    tb(A, [(-.09, 1.35, .3), (0, 1.375, .33), (.09, 1.35, .3)], .025, '#c8405a', 8, 4)
    tb(A, [(-.28, 1.12, 0), (-.46, .9, .12), (-.4, .78, .36)], [.11, .1, .08], robe, 11, 5); b(A, .09, (-.39, .77, .4), peau, n=10); tb(A, [(.28, 1.12, 0), (.48, .9, -.05), (.5, .72, -.2)], [.11, .1, .08], robe, 11, 5); b(A, .09, (.5, .7, -.23), peau, n=10)
    tb(A, [(-.52, .8, .4), (-.5, .95, .42), (-.3, .95, .44), (-.28, .8, .42)], .025, ENCRE, 7, 4); bx(A, .36, .28, .16, (-.4, .6, .44), ('#8f5fe0', '#ff7f4f', '#2fa8c8')[k], e=.08) # le sac à main qui fait mal
for k, a in enumerate((('#8f7af0', PEAU[0], '#f4f1ff', '#ff5f8f'), ('#ff7f8f', PEAU[2], '#d8d4ea', '#4f8df0'), ('#3fb8a8', PEAU[1], '#ffffff', '#ffb52e'))): mamie(M.setdefault(f'mamie{k}', Atelier(930 + k)), *a, k)
A = M['chausson'] = Atelier(933); b(A, .15, (0, .09, .06), '#ff9fc4', (.85, .7, 1.35), 14); b(A, .07, (0, .19, .12), '#ffffff', n=9); tb(A, [(0, .1, 0), (0, .4, 0)], .07, '#ffd9b8', 9, 2)
A = M['cabas'] = Atelier(934); bx(A, .44, .72, .36, (0, .52, 0), '#ffffff', (.12, 0, 0), .11); [bx(A, .46, .1, .38, (0, y, z), JAUNE, (.12, 0, 0), .04, 2) for y, z in ((.38, -.02), (.66, .015))]; tb(A, [(0, .3, .2), (0, 1.05, .28), (0, 1.12, .42)], .035, ENCRE, 8, 4); [tore(A, .09, .045, (s * .22, .13, -.06), ENCRE, 1, 16, (0, 0, PI / 2)) for s in (-1, 1)]; tb(A, [(-.1, .85, 0), (-.16, 1.15, -.05), (-.24, 1.3, -.05)], .06, '#5fcf5a', 8, 4); b(A, .1, (.1, .92, .02), '#ff7a3d', n=10)
# ---------- Obstacles ----------
A = M['plot'] = Atelier(940); bx(A, .74, .1, .74, (0, .05, 0), '#ff7a2c', e=.045); lt(A, [(.28, .1), (.21, .36)], '#ff7a2c', n=24); lt(A, [(.217, .34), (.15, .58)], NACRE, n=24); lt(A, [(.157, .57), (.08, .86), (.0005, .9)], '#ff7a2c', n=24)
A = M['flaque'] = Atelier(941); [b(A, r, (x, -.02, z), '#5fd0ff', (1, .09, 1), 26) for x, z, r in ((0, 0, .95), (.7, .3, .55), (-.65, .35, .6), (-.35, -.6, .55), (.55, -.5, .5))]; [b(A, r, (x, .06, z), '#ffffff', (1, .7, 1), 12) for x, z, r in ((.5, .5, .14), (.68, .4, .1), (-.8, .1, .13), (-.66, -.02, .09), (.1, -.7, .13), (-.1, .72, .11), (.28, -.62, .08))]; [b(A, .2, (x, .055, z), '#c8f1ff', (1.5, .15, .7), 12) for x, z in ((-.2, -.15), (.3, .18))]
A = M['dos'] = Atelier(942); [bx(A, 1.0, .34, 1.15, (-7.5 + i * 1.0, .0, 0), (JAUNE, ENCRE)[i % 2], e=.16, seg=3) for i in range(16)]
A = M['bidon'] = Atelier(943); bx(A, .5, .66, .34, (0, .33, 0), '#3f8df0', e=.11); lt(A, [(.1, .62), (.1, .74), (.0005, .76)], ROUGE_, n=16); bx(A, .36, .28, .05, (0, .34, .17), NACRE, e=.02, seg=1)
# ---------- L'Hyper Radin ----------
A = M['magasin'] = Atelier(950); COUL = ('#ff7fa8', '#ffb347', '#7fd65a', '#4fc8d8', '#6f9bff', '#b184ff')
bx(A, 30, .4, 9, (0, -.19, -4.4), '#fbe9cf', e=.1); [bx(A, 1.22, .04, 1.22, (-6.85 + i * 1.25, .03, -.7 - j * 1.25), ('#ffffff', '#ffd9c0')[(i + j) % 2], e=.02, seg=1) for i in range(12) for j in range(4)]
for i, c in enumerate(COUL): # les six rayons : fond coloré, étagères garnies
    x = (i - 2.5) * 2.5; bx(A, 2.5, 3.5, .3, (x, 1.7, -5.3), c, e=.08); [bx(A, 2.2, .1, .5, (x, y, -4.95), NACRE, e=.04, seg=2) for y in (.7, 1.5, 2.3)]
    for j, y in enumerate((.75, 1.55, 2.35)):
        q = -.95
        while q < .85: w = A.r.uniform(.22, .36); h = A.r.uniform(.34, .58); t = (ROUGE_, JAUNE, '#ffffff', '#4f8df0', '#5fcf6a', '#ff9f4a', '#b07fff')[int(A.r.integers(7))]; (bx(A, w, h, .3, (x + q + w / 2, y + h / 2, -4.92), t, e=.05, seg=2) if A.r.random() < .6 else lt(A, [(.0005, 0), (w * .45, 0), (w * .48, h * .7), (w * .2, h * .85), (w * .2, h), (.0005, h)], t, (x + q + w / 2, y, -4.92), 14, 1)); q += w + .05
for i in range(7): x = -7.5 + i * 2.5; bx(A, .3, 3.5, 5.2, (x, 1.7, -2.7), NACRE, e=.12); lt(A, [(.0005, 0), (.3, 0), (.3, .3), (.2, .4), (.2, 3.0), (.32, 3.2), (.32, 3.5), (.0005, 3.5)], (ROUGE_, '#ffffff')[i % 2], (x, 0, .05), 22, 1)
bx(A, 30, 4.6, 5.6, (0, 5.7, -2.9), '#fff0d8', e=.3); [bx(A, 7.4, 3.6, 5.4, (s * 11.3, 1.7, -2.9), '#fff0d8', e=.2) for s in (-1, 1)]; bx(A, 30.8, .5, 6.4, (0, 8.1, -2.9), ROUGE_, e=.22); bx(A, 30.4, .34, .5, (0, 3.42, .05), ROUGE_, e=.14)
for s in (-1, 1): # vitrines des côtés
    bx(A, 5.6, 2.5, .2, (s * 11.2, 1.75, -.18), '#ffffff', e=.09); bx(A, 5.2, 2.1, .16, (s * 11.2, 1.75, -.1), VITRE, e=.07); [bx(A, .12, 2.1, .14, (s * 11.2 + t, 1.75, -.04), '#ffffff', e=.05, seg=1) for t in (-1.3, 0, 1.3)]; [bx(A, .16, 1.5, .1, (s * 11.2 + t, 1.8, -.02), '#d8f4ff', (0, 0, -.5), .04, 1) for t in (-1.9, .7)]
for i in range(18): x = -7.65 + i * .9; tb(A, [(x, 3.72, .1), (x, 3.6, .7), (x, 3.25, 1.25), (x, 2.95, 1.42)], [.46, .47, .47, .36], (ROUGE_, '#ffffff')[i % 2], 14, 3) # auvent rayé
for i, c in enumerate(COUL): x = (i - 2.5) * 2.5; bx(A, 2.36, 2.36, .34, (x, 5.3, .1), c, e=.16); bx(A, 2.02, 2.02, .2, (x, 5.3, .24), '#fffaf0', e=.09) # panneaux des objets
bx(A, 13.6, 2.3, .5, (0, 9.3, -.4), '#5a3fd0', e=.24); bx(A, 13.0, 1.75, .4, (0, 9.3, -.28), '#6f52ea', e=.18); [b(A, .13, (x, y, -.08), '#fff3a0', n=9) for x in np.linspace(-6.55, 6.55, 20) for y in (8.3, 10.3)]; [tb(A, [(x, 8.0, -2.2), (x, 9.6, -.6)], .13, ENCRE, 10, 2) for x in (-5, 0, 5)]
A = M['boite'] = Atelier(960); lt(A, [(.0005, 0), (.24, 0), (.26, .04), (.24, .08), (.24, .5), (.26, .54), (.24, .58), (.0005, .56)], CHROME, n=24, sub=1); lt(A, [(.246, .1), (.25, .12), (.25, .46), (.246, .48)], ROUGE_, n=24, sub=1); b(A, .13, (0, .29, .2), JAUNE, (1, 1, .5), 12)
A = M['pq'] = Atelier(961); lt(A, [(.08, .0), (.27, .0), (.31, .06), (.31, .44), (.27, .5), (.08, .5), (.08, 0)], '#ffffff', n=26, sub=1); lt(A, [(.0005, .04), (.09, .04), (.09, .46), (.0005, .46)], '#d9a878', n=16, sub=1); bx(A, .3, .3, .03, (.12, .2, .3), '#ffffff', (0, .35, 0), .012, 1)
A = M['pasteque'] = Atelier(962); b(A, .32, (0, .3, 0), '#3fae4a', (1.12, .95, 1), 26); [tb(A, [(math.cos(a) * .06, .59, math.sin(a) * .06), (math.cos(a + .1) * .27, .5, math.sin(a + .1) * .24), (math.cos(a - .08) * .365, .3, math.sin(a - .08) * .325), (math.cos(a) * .26, .1, math.sin(a) * .23)], .03, '#a6e86a', 7, 4) for a in np.arange(7) / 7 * TAU]; tb(A, [(0, .58, 0), (.05, .68, 0)], .03, '#7a9a3a', 7, 2)
A = M['lait'] = Atelier(963); bx(A, .4, .46, .4, (0, .23, 0), '#ffffff', e=.05); A.prism('uni', [(-.2, 0), (.2, 0), (0, .2)], .38, (0, .45, 0), tint='#5fb8ff', jit=0); bx(A, .08, .1, .38, (0, .65, 0), '#ffffff', e=.02, seg=1); [b(A, .08, p, ENCRE, s, 10) for p, s in (((-.08, .3, .2), (1.2, 1, .2)), ((.1, .16, .2), (1, .8, .2)), ((.2, .3, .05), (.2, 1, 1.3)), ((-.2, .2, -.05), (.2, 1.2, 1)))]
A = M['canard'] = Atelier(964); b(A, .27, (0, .22, 0), '#ffd62e', (1, .8, 1.2), 22); b(A, .2, (0, .52, .14), '#ffd62e', n=20); b(A, .1, (0, .48, .35), '#ff8a2c', (1.2, .5, 1), 12); [b(A, .035, (s * .1, .57, .3), ENCRE, n=8) for s in (-1, 1)]; [b(A, .16, (s * .24, .25, -.03), '#ffe56a', (.4, .7, 1.1), 12) for s in (-1, 1)]; b(A, .1, (0, .34, -.31), '#ffd62e', (.8, .9, .8), 10)
A = M['cereale'] = Atelier(965); bx(A, .42, .6, .24, (0, .3, 0), '#ff9f2e', e=.05); b(A, .15, (0, .24, .11), '#ffffff', (1, .6, .3), 14); [b(A, .045, (x, y, .15), '#8f5fe0', (1, 1, .5), 8) for x, y in ((-.07, .28), (.03, .3), (.08, .24))]; bx(A, .32, .13, .03, (0, .47, .12), ROUGE_, (0, 0, .08), .012, 1)
# ---------- Petit Tonnerre, nuage grognon ----------
A = M['tonnerre'] = Atelier(970); [b(A, r, p, '#8f7fe0', (1, .9, 1), 24) for p, r in (((0, .75, 0), .62), ((-.6, .6, 0), .45), ((.6, .6, 0), .45), ((-.28, 1.15, -.05), .42), ((.32, 1.12, -.05), .44), ((0, .5, .2), .45))]
for s in (-1, 1): b(A, .15, (s * .22, .86, .55), '#ffffff', (1, 1.15, .5), 14); b(A, .075, (s * .19, .84, .62), ENCRE, n=9); tb(A, [(s * .07, 1.0, .63), (s * .38, 1.13, .55)], [.035, .055], '#3a2f7a', 8, 2)
tb(A, [(-.2, .5, .62), (0, .6, .66), (.2, .5, .62)], .04, '#3a2f7a', 8, 4)
A = M['eclair'] = Atelier(971); A.prism('uni', [(.14, .65), (-.31, .01), (-.05, .01), (-.19, -.65), (.33, .15), (.06, .15), (.36, .65)], .16, tint='#ffe14d', jit=0)
# ---------- Autour ----------
A = M['lampe'] = Atelier(980); lt(A, [(.0005, 0), (.36, 0), (.38, .4), (.16, .55), (.12, 5.6), (.0005, 5.7)], '#7f88d8', n=18, sub=1); [(tb(A, [(0, 5.4, 0), (s * .7, 5.9, 0), (s * 1.3, 5.8, 0)], .09, '#7f88d8', 10, 4), bx(A, 1.0, .26, .5, (s * 1.7, 5.75, 0), '#ffffff', e=.12), bx(A, .8, .1, .36, (s * 1.7, 5.6, 0), '#fff3a0', e=.04)) for s in (-1, 1)]; bx(A, 1.0, 1.0, .14, (0, 3.6, .16), '#3f8df0', e=.12)
tb(A, [(-.18, 3.28, .25), (-.18, 3.92, .25)], .075, '#ffffff', 9, 2); tb(A, [(-.18, 3.9, .25), (.16, 3.88, .25), (.24, 3.72, .25), (.14, 3.58, .25), (-.18, 3.57, .25)], .075, '#ffffff', 9, 4) # P
A = M['abri'] = Atelier(981); [lt(A, [(.0005, 0), (.12, 0), (.12, 2.5), (.0005, 2.5)], '#4f8df0', (x, 0, z), 12, 1) for x in (-1.1, 1.1) for z in (-3.2, 0, 3.2)]; A.grid('uni', lambda u, v: (-1.5 + 3 * u, 2.45 + .75 * math.sin(u * PI), -3.7 + 7.4 * v), 22, 14, tint='#8fd8ff', jit=0, double=True); [tb(A, [(-1.5 + 3 * u, 2.47 + .75 * math.sin(u * PI), z) for u in np.linspace(0, 1, 9)], .1, '#ffffff', 10, 2) for z in (-3.7, 0, 3.7)]; [tb(A, [(x, .8, -3.2), (x, .8, 3.2)], .07, ROUGE_, 10, 2) for x in (-1.1, 1.1)]
A = M['guirlande'] = Atelier(982); [(lt(A, [(.0005, 0), (.4, 0), (.42, .35), (.17, .5), (.13, 5.9), (.0005, 6)], (ROUGE_, '#ffffff')[0], (s * 8.0, 0, 0), 18, 1), b(A, .3, (s * 8.0, 6.1, 0), JAUNE, n=16), [lt(A, [(.145, 0), (.175, .04), (.175, .5), (.145, .54)], '#ffffff', (s * 8.0, .9 + i * 1.05, 0), 16, 1) for i in range(5)]) for s in (-1, 1)]
F = lambda u: (-8 + 16 * u, 5.95 - 1.15 * math.sin(u * PI), 0); tb(A, [F(u) for u in np.linspace(0, 1, 13)], .045, NACRE, 8, 3)
for i in range(15): u = (i + .5) / 15; p = F(u); A.prism('uni', [(-.36, 0), (0, -.78), (.36, 0)], .1, (p[0], p[1] - .02, 0), (0, 0, math.cos(u * PI) * -.2), tint=(ROUGE_, JAUNE, '#4fc8d8', '#7fd65a', '#b184ff')[i % 5], jit=0)
A = M['maison'] = Atelier(983); bx(A, 6, 4.4, 5, (0, 2.0, 0), '#ffffff', e=.3); A.prism('uni', [(-3.6, 0), (3.6, 0), (0, 2.8)], 5.8, (0, 4.1, 0), tint='#ff8a6a', jit=0); [bx(A, 1.2, 1.3, .2, (x, y, 2.5), VITRE, e=.09) for x, y in ((-1.7, 2.9), (1.7, 2.9), (1.7, 1.0))]; bx(A, 1.2, 2.0, .24, (-1.6, .9, 2.5), '#8f6df0', e=.12); bx(A, .8, 1.6, .8, (1.7, 6.2, -.6), '#ffb59a', e=.12)
A = M['haie'] = Atelier(984); [b(A, .75, (-2.4 + i * .8, .5, .1 * math.sin(i * 2)), ('#4fba55', '#6fd65f')[i % 2], (1, .95 + .1 * (i % 3), 1), 16) for i in range(7)]; [b(A, .12, (-2.5 + i * .55, .75 + .25 * math.sin(i * 1.7), .68), ('#ffffff', '#ff9fc4')[i % 2], n=8) for i in range(10)]
A = M['boudin'] = Atelier(985); lt(A, [(.0005, -.4), (.4, -.38), (.5, -.2), (.5, .2), (.4, .38), (.0005, .4)], '#ffffff', n=24) # anneau du bonhomme gonflable
A = M['souffleur'] = Atelier(986); lt(A, [(.0005, 0), (.75, 0), (.8, .2), (.8, .55), (.6, .7), (.0005, .7)], ENCRE, n=26); [tore(A, .8, .05, (0, y, 0), JAUNE, 1, 26) for y in (.2, .5)]
A = M['anneau'] = Atelier(987); tore(A, 1, .09, (0, 0, 0), '#ffffff', .6, 48)

ESSAI = 'essai' in sys.argv; MAT = materials(); objs = []; Sc = cycles(48); N = 12 if ESSAI else 96
for i, (n, A) in enumerate(M.items()):
    for o in A.build(n, MAT): o.location = (i * 320, 0, 0); objs.append(o)
for m in MAT.values(): n = m.node_tree.nodes['Principled BSDF'].inputs['Normal']; [m.node_tree.links.remove(l) for l in list(n.links)]
log('sommets', sum(len(o.data.vertices) for o in objs), {o.name: len(o.data.vertices) for o in objs if len(o.data.vertices) > 7000})
W = bpy.data.worlds.new('ciel'); Sc.world = W; W.use_nodes = True; bg = W.node_tree.nodes['Background']; bg.inputs[1].default_value = 1.05
nt = W.node_tree; tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange'); cr = nt.nodes.new('ShaderNodeValToRGB'); mr.inputs['From Min'].default_value = -1; e = cr.color_ramp.elements
e[0].position = .3; e[0].color = (*lin('#ffe6c8'), 1); e[1].position = .75; e[1].color = (*lin('#d6e6ff'), 1); nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], mr.inputs['Value']); nt.links.new(mr.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0])
so = sun((-14, 28, 16), '#fff0d2', 2.8); so.hide_render = True; cuire(objs, 'jourA', ('DIRECT', 'INDIRECT'), N); log('cuisson 1'); so.hide_render = False; bg.inputs[1].default_value = 0; cuire(objs, 'jourB', ('INDIRECT',), N); log('cuisson 2')
MOBILES = ('bulle', 'anneau', 'caddie', 'roue', 'mamie0', 'mamie1', 'mamie2', 'chausson', 'cabas', 'plot', 'boite', 'pq', 'pasteque', 'lait', 'canard', 'cereale', 'tonnerre', 'eclair', 'boudin') # ils bougent : lumière presque égale partout
for o in objs:
    me = o.data; me.color_attributes.new('jour', 'FLOAT_COLOR', 'POINT'); c = combler(me, lire(me, 'jourA') + lire(me, 'jourB'))
    if o.name.split('_')[0] in MOBILES: m = c.mean(0); c = (c * .4 + m * .6).astype(np.float32)
    me.color_attributes['jour'].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
exporter(objs, os.path.join(HERE, '..', 'public', 'brume3d', 'caddie'), ('jour',), nom=lambda o: o.name.rsplit('_', 1)[0]); log('exporté')
