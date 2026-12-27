# Arène du mini-jeu Lâche pas la liane ! : une jungle claire vue de côté, le grand arbre à la plateforme et la branche de départ. Style pâte à modeler.
# blender -b --factory-startup --python liane.py -- cuire   (ajouter « essai » pour une cuisson rapide)
# Repère : le sol est à y = 0, la caméra est du côté +z, les sauts vont vers x positif dans le plan z = 4.5. Hauteurs du nœud, de la branche et de la plateforme : mêmes valeurs que shared/liane.js.
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'foudre.py'), encoding='utf8').read().split('\nCOEUR = ')[0]) # mêmes raccourcis : b, bx, tb, lt, tore, feuille, palmier
feuille_ = feuille
def feuille(A, base, d, L, w, tint, courbe=.5, pli=.18, mat='uni', K=7): # la même, avec l'extérieur tourné du bon côté : sinon la lumière cuite est celle de l'intérieur, noire
    n = len(A.parts.get(mat, [])); feuille_(A, base, d, L, w, tint, courbe, pli, mat, K)
    for i in range(n, len(A.parts[mat])): v, f, *q = A.parts[mat][i]; A.parts[mat][i] = (v, [g[::-1] for g in f], *q)
BOIS = '#9a6a45'; BOISC_ = '#c08a5a'; BOISF = '#6f4a34'; ECORCE = '#8a6246'; LIANE = '#d9a63a'
OMBRE, FEUIL, CLAIR = '#3f8f35', '#62b83e', '#a9dc58'
def fibo(n, o=0): return np.array([(math.sin(math.acos(1 - 2 * (i + .5) / n)) * math.cos(i * 2.39996 + o), 1 - 2 * (i + .5) / n, math.sin(math.acos(1 - 2 * (i + .5) / n)) * math.sin(i * 2.39996 + o)) for i in range(n)])
def houppe(A, p, r, s=(1, 1, 1), n=34, m=20, bosses=30, c=(OMBRE, FEUIL, CLAIR)): # boule de feuillage toute bosselée, claire sur le dessus
    F = fibo(bosses, A.r.random() * 6); F /= np.linalg.norm(F, axis=1)[:, None]; w = 2.3 / math.sqrt(bosses); k0, k1, k2 = (lin(q) for q in c); jeu = 1 + A.r.uniform(-.07, .07)
    def dir(u, v): t = .001 + v * (PI - .002); return np.array([math.sin(t) * math.sin(u * TAU), math.cos(t), math.sin(t) * math.cos(u * TAU)])
    def bosse(d): e = np.linalg.norm(F - d, axis=1).min() / w; return max(0, 1 - e * e)
    def pt(u, v): d = dir(u, v); q = r * (.86 + .2 * bosse(d) ** .8); return tuple(np.array(p) + d * q * np.array(s))
    def col(u, v): d = dir(u, v); h = bosse(d); y = .5 + .5 * d[1]; return mix(mix(k0, k1, ss(.02, .55, h * .7 + y * .35)), k2, ss(.45, 1.15, h * .5 + y * .75)) * jeu
    A.grid('uni', pt, n, m, col=col, flip=True, jit=0)
def feuillage(A, L, **k): [houppe(A, p, r, (1.12, .86, .95), **k) for *p, r in L]
def racines(A, r, n=6, c=ECORCE, L=1.6): [tb(A, [(math.cos(a) * r * .5, .9, math.sin(a) * r * .5), (math.cos(a) * r * 1.2, .25, math.sin(a) * r * 1.2), (math.cos(a) * r * L * 1.25, -.12, math.sin(a) * r * L * 1.25)], [r * .45, r * .32, r * .12], c, 12, 5) for a in np.arange(n) / n * TAU + .4]
def mousse(A, L): [b(A, r, p, ('#6fbf45', '#86cf52')[i % 2], (1.2, .4, 1), 12) for i, (*p, r) in enumerate(L)]
M = {}
# ---------- Le sol : sous-bois vert et sentier clair où l'on retombe ----------
A = M['sol'] = Atelier(801); X0, X1, Z0, Z1 = -110, 335, -56, 24
def solc(u, v):
    x, z = X0 + (X1 - X0) * u, Z1 - (Z1 - Z0) * v; t = .5 + .5 * bruit(x * .32, z * .5) + .25 * bruit(x * 1.1, z * 1.3); g = mix(lin('#5f9a38'), lin('#8cc24a'), ss(.2, .9, t)); e = abs(z - 4.5 - .35 * math.sin(x * .21)); s = 1 - ss(1.5, 2.5, e + .3 * bruit(x * .9, z * .9)); return mix(g, lin('#dcc98a') * (.93 + .12 * t), s * .9)
A.grid('uni', lambda u, v: (lambda x, z: (x, -.02 + .16 * bruit(x * .16, z * .2) * ss(3, 6, abs(z - 4.5)) + .35 * ss(6, 16, 4.5 - z), z))(X0 + (X1 - X0) * u, Z1 - (Z1 - Z0) * v), 510, 90, col=solc, jit=0)
# ---------- Le grand arbre et sa plateforme ----------
A = M['grand'] = Atelier(802); TR = '#80583f'
tb(A, [(0, -.3, 0), (.06, 2.4, 0), (-.04, 5.4, 0), (0, 8.4, -.2)], [1.25, .92, .86, .8], TR, 26, 7); racines(A, 1.15, 7, TR)
for q in ([(-.2, 7.0, -.1), (-1.5, 8.9, -.4), (-3.4, 10.8, -1.0)], [(.2, 6.8, -.1), (1.7, 8.8, -.5), (3.6, 10.7, -1.1)], [(0, 7.8, -.2), (.1, 10, -.8), (0, 12.6, -1.5)], [(0, 7.6, .1), (.1, 9.8, 1.6), (0, 11.55, 3.4), (0, 11.75, 4.75)]): tb(A, q, [.62, .46, .36, .27][:len(q)] if len(q) == 4 else [.6, .42, .28], TR, 16, 7)
for i, (y, a) in enumerate(((1.6, .4), (3.1, -.5), (6.6, .2))): tore(A, .3, .09, (math.sin(a) * .88, y, math.cos(a) * .88), '#6a4632', 1, 20, (PI / 2, a, 0)); b(A, .2, (math.sin(a) * .86, y, math.cos(a) * .86), '#5a3a2a', (1, 1, .5), 12, (0, a, 0))
# plateforme ronde, corbeau et étais
lt(A, [(.0005, 4.62), (2.9, 4.62), (3.35, 4.68), (3.45, 4.82), (3.35, 4.97), (2.9, 5.0), (.0005, 5.0)], BOIS, n=64, sub=2)
for i in range(24): a = i / 24 * TAU; bx(A, .74, .1, 1.55, (math.sin(a) * 2.55, 4.99, math.cos(a) * 2.55), (BOISC_, '#b57f50', '#cb9665')[i % 3], (0, a, 0), .05, 2)
lt(A, [(.86, 3.2), (1.1, 3.35), (1.5, 3.95), (2.25, 4.62), (.8, 4.7)], BOISF, n=40); tore(A, 1.1, .16, (0, 5.12, 0), BOISF, 1, 40); tore(A, 3.38, .11, (0, 4.8, 0), BOISF, 1, 72)
for s in (-1, 1): tb(A, [(s * 2.7, 4.75, 1.2), (s * 3.5, 2.3, 1.7), (s * 4.25, -.25, 2.2)], [.17, .18, .2], BOISF, 14, 5); b(A, .34, (s * 4.25, .02, 2.2), '#6fbf45', (1.3, .5, 1.1), 14); tore(A, .2, .06, (s * 2.86, 4.25, 1.3), LIANE, 1, 16, (0, 0, s * .3)); tore(A, .2, .06, (s * 2.9, 4.12, 1.33), LIANE, 1, 16, (0, 0, s * .3))
feuillage(A, ((0, 13.0, -1.6, 4.3), (-4.0, 12.3, -1.5, 3.1), (4.0, 12.4, -1.6, 3.2), (-2.3, 15.2, -1.9, 3.1), (2.4, 15.3, -1.9, 3.1), (0, 16.8, -2.1, 2.7), (-5.5, 13.7, -2.0, 2.3), (5.6, 13.9, -2.0, 2.3), (-1.7, 11.6, .6, 2.2), (1.9, 11.7, .5, 2.2), (0, 14.2, .7, 2.5), (-4.3, 14.6, -1.0, 2.2), (4.4, 14.8, -1.0, 2.2)), n=44, m=26, bosses=34)
for i in range(90): # feuilles qui dépassent, pour une silhouette moins ronde
    a = i * 2.39996; t = math.acos(1 - 1.7 * (i + .5) / 90); d = (math.sin(t) * math.cos(a), math.cos(t), abs(math.sin(t) * math.sin(a)) * .8 + .15); q = (d[0] * 6.9, 13.6 + d[1] * 5.0, -1.4 + d[2] * 3.4); feuille(A, q, (d[0], d[1] * .5 + .1, d[2]), .95, .27, ('#6cc043', '#8bd151', '#4fa83a')[i % 3], .5, K=4)
mousse(A, ((.5, .5, 1.0, .4), (-.8, 1.0, .7, .34), (.86, 3.0, .3, .28), (-1.9, 5.05, -2.3, .4), (2.6, 5.05, -1.6, .35)))
for x, z, L in ((-2.6, .9, 3.4), (3.3, .5, 2.6), (5.2, -.6, 3.6), (-5.4, -.4, 3.0)): tb(A, [(x, 11.4, z), (x + .15, 11.4 - L * .5, z), (x - .05, 11.4 - L, z)], .055, '#7cae3c', 8, 6); [feuille(A, (x, 11.2 - L * q, z), (s, -.2, .5), .42, .13, '#74c247', .4, K=3) for q, s in ((.35, 1), (.6, -1), (.85, 1))]
A = M['noeud'] = Atelier(803); [tore(A, .34, .09, (0, 0, z), LIANE, 1, 24, (PI / 2, 0, 0)) for z in (-.13, .03, .19)]; b(A, .2, (0, -.36, .03), LIANE, n=16)
# ---------- L'arbre de départ : sa branche porte celui qui saute (dessus de la planche : y = 10) ----------
A = M['depart'] = Atelier(804); tb(A, [(-10.2, -.3, 1.8), (-9.9, 4, 1.9), (-10.1, 9, 2.2), (-10.6, 14, 1.8)], [1.05, .78, .7, .55], '#8f6a4c', 24, 8)
with A.at((-10.2, 0, 1.8)): racines(A, .95, 6, '#8f6a4c')
tb(A, [(-10.0, 8.5, 2.2), (-8.4, 9.35, 3.6), (-6.9, 9.6, 4.5), (-5.6, 9.62, 4.6)], [.46, .36, .3, .22], '#8f6a4c', 16, 7); [bx(A, .46, .13, 1.5, (-7.75 + i * .5, 9.94, 4.5), (BOISC_, '#cb9665', '#b57f50')[i % 3], (0, .04 * (i % 2), 0), .06, 2) for i in range(4)]; [tore(A, .37, .06, (x, 9.7, 4.5), LIANE, 1, 20, (0, 0, PI / 2)) for x in (-7.3, -6.6)]
tb(A, [(-10.3, 11.5, 2), (-8.9, 13.2, 1.4), (-7.8, 15.2, .6)], [.4, .3, .2], '#8f6a4c', 12, 5); tb(A, [(-10.4, 11.8, 2), (-12.4, 13.6, 1.4), (-13.8, 15.4, .6)], [.4, .3, .2], '#8f6a4c', 12, 5)
feuillage(A, ((-10.8, 17.0, .4, 3.6), (-7.7, 16.6, .2, 2.7), (-14.0, 16.4, .2, 2.9), (-9.2, 19.2, -.3, 2.8), (-12.8, 19.0, -.3, 2.8), (-11.0, 15.6, 2.4, 2.1)), n=40, m=24)
[feuille(A, (-6.0 + .3 * i, 9.7, 4.7 - .3 * i), (1, .25 - .3 * i, .4), .7, .2, '#8bd151', .5, K=4) for i in range(2)]; mousse(A, ((-9.6, 3.0, 2.5, .3), (-9.5, 9.0, 2.6, .34)))
# ---------- Les arbres du fond : trois modèles, plus un très simple pour le lointain ----------
def vieux(A, h, r, L, fourche, c=ECORCE): tb(A, [(0, -.3, 0), (.15, h * .35, 0), (-.05, h * .66, 0)], [r * 1.35, r, r * .86], c, 18, 6); racines(A, r * 1.15, 5, c); [tb(A, [(0, h * .55, 0), (x * .5, h * .74, z * .5), (x, h * .95, z)], [r * .72, r * .5, r * .34], c, 12, 6) for x, z in fourche]; feuillage(A, L, n=30, m=18, bosses=26)
vieux(M.setdefault('vieux0', Atelier(810)), 14, .85, ((0, 16.2, 0, 4.0), (-4, 14.8, .3, 3.1), (4.1, 15, .2, 3.2), (-1.9, 18.4, -.4, 3.0), (2.2, 18.3, -.4, 3.0), (-6.3, 16.1, -.3, 2.2), (6.3, 16.3, -.3, 2.1), (.6, 14.3, 2.0, 2.4)), ((-3.4, .2), (3.6, 0), (.4, -.8)))
vieux(M.setdefault('vieux1', Atelier(811)), 16.5, .72, ((-.5, 18.6, 0, 3.5), (2.8, 17.6, .2, 2.7), (-3.6, 17.2, .3, 2.8), (.4, 20.8, -.4, 2.7), (3.4, 14.4, .6, 1.8)), ((-2.6, .1), (2.4, .1), (3.2, .5)), '#94705a')
vieux(M.setdefault('vieux2', Atelier(812)), 12.5, 1.0, ((0, 14.4, 0, 3.7), (3.9, 13.6, .3, 3.0), (-3.7, 13.3, .3, 2.9), (1.8, 16.4, -.4, 2.9), (-2.2, 16.2, -.4, 2.7), (6.0, 14.8, -.3, 2.0)), ((-3.2, .3), (3.4, .2)), '#7d5b45')
A = M['lointain'] = Atelier(813); tb(A, [(0, -.3, 0), (.2, 6, 0), (0, 13, 0)], [.75, .5, .42], '#7f9a7a', 9, 3); [tb(A, [(0, 9, 0), (x * .5, 11.4, 0), (x, 14, 0)], [.36, .26, .18], '#7f9a7a', 7, 3) for x in (-2.8, 2.9)]; [b(A, r, (x, y, z), '#7fb86a', (1.15, .85, .8), 16) for x, y, z, r in ((0, 16, 0, 3.6), (-3.6, 15, .2, 2.7), (3.7, 15.2, .2, 2.8), (.4, 18.4, -.3, 2.7))]
A = M['palmier'] = Atelier(814); palmier(A, (0, 0, 0), 1.55, 0, .6)
A = M['bananier'] = Atelier(815) # touffe de très grandes feuilles
for k in range(9): a = k / 9 * TAU + .3; feuille(A, (math.cos(a) * .15, .1, math.sin(a) * .15), (math.cos(a) * .75, 1.25 if k % 2 else .8, math.sin(a) * .75), 3.6 if k % 2 else 2.9, .52, ('#5fb645', '#7fce50', '#4aa03c')[k % 3], .42, .3, K=9)
# ---------- Haies, fougères, herbes ----------
for k in range(3): # massif touffu, posé en longueur
    A = M[f'haie{k}'] = Atelier(820 + k); [houppe(A, (x, y, z), r, (1.15, .85, 1), 24, 14, 22, ('#357f32', '#56a83c', '#93cf52')) for x, y, z in (((-2.3, .8, 0), (0, 1.2, -.3), (2.3, .75, .1)), ((-2.0, 1.1, -.2), (.4, .8, .3), (2.4, 1.05, -.3)), ((-2.4, .7, .2), (-.3, .95, 0), (2.1, 1.3, -.4)))[k] for r in [1.45 + .25 * y]]
    for i in range(16): a = i * 2.4; feuille(A, (A.r.uniform(-3, 3), A.r.uniform(.5, 1.7), .7 + A.r.uniform(0, .6)), (math.cos(a), .8, .8), 1.15, .27, ('#6cc043', '#8bd151', '#4fa83a')[i % 3], .6, K=4)
    if k: [fleur(A, (A.r.uniform(-2.6, 2.6), 1.4 + .3 * (i % 2), 1.0), 1.1, ('#ff6f8f', '#ffd23f')[k - 1]) for i in range(3)]
A = M['fougere'] = Atelier(824); [feuille(A, (0, .05, 0), (math.cos(k / 11 * TAU), .95 if k % 2 else .5, math.sin(k / 11 * TAU)), 1.25, .2, ('#7ac648', '#97d957', '#5cae3f')[k % 3], .75, K=6) for k in range(11)]
A = M['herbe'] = Atelier(825); [feuille(A, (.12 * math.cos(k), 0, .12 * math.sin(k)), (math.cos(k * 1.3) * .45, 1, math.sin(k * 1.3) * .45), .5, .06, ('#8ccb4c', '#a9dc58')[k % 2], .3, K=3) for k in range(6)]
A = M['caillou'] = Atelier(826); b(A, .4, (0, .12, 0), '#c9c2b0', (1.25, .75, 1), 16); b(A, .22, (.46, .06, .14), '#b8b0a0', (1.2, .8, 1), 12)
# ---------- Repères, joueurs, bêtes ----------
A = M['pancarte'] = Atelier(830); tb(A, [(0, -.3, 0), (.03, .8, 0), (0, 1.75, 0)], [.13, .11, .12], BOIS, 12, 4); bx(A, 1.9, .92, .16, (0, 1.6, .1), BOISC_, (0, 0, .02), .16); bx(A, 1.66, .7, .1, (0, 1.6, .17), '#f3dcae', (0, 0, .02), .12)
A = M['mat'] = Atelier(831); tb(A, [(0, -.3, 0), (0, 1.2, 0), (0, 2.5, 0)], .055, '#fff3dc', 10, 4); b(A, .13, (0, 2.56, 0), '#ffd23f', n=14); b(A, .26, (0, .02, 0), '#c9a86a', (1.2, .45, 1.2), 14)
A = M['fanion'] = Atelier(832); A.grid('uni', lambda u, v: (1.35 * u, (v - .5) * -.86 * (1 - .12 * u), .07 * math.sin(u * 7)), 22, 8, tint='#ffffff', jit=0); A.grid('uni', lambda u, v: (1.35 * u, (v - .5) * -.86 * (1 - .12 * u), .07 * math.sin(u * 7) - .05), 22, 8, tint='#ffffff', flip=True, jit=0); tb(A, [(1.35 * u, .43 * (1 - .12 * u), .07 * math.sin(u * 7) - .025) for u in np.linspace(0, 1, 9)], .035, '#ffffff', 6, 2); tb(A, [(1.35 * u, -.43 * (1 - .12 * u), .07 * math.sin(u * 7) - .025) for u in np.linspace(0, 1, 9)], .035, '#ffffff', 6, 2)
A = M['coupe'] = Atelier(833); lt(A, [(.0005, 0), (.34, 0), (.36, .1), (.12, .2), (.09, .42), (.3, .6), (.46, .95), (.48, 1.12), (.42, 1.12), (.3, .8), (.0005, .7)], '#ffc83a', n=32); [tore(A, .2, .05, (s * .46, .9, 0), '#ffb020', 1, 20, (PI / 2, 0, 0)) for s in (-1, 1)]
A = M['brin'] = Atelier(834); tb(A, [(0, 0, 0), (0, 0, .5), (0, 0, 1)], .5, LIANE, 9, 3) # longueur 1 selon z, épaisseur 1
A = M['anneau'] = Atelier(835); tore(A, 1, .09, (0, 0, 0), '#ffffff', .6, 40)
A = M['ara'] = Atelier(836); b(A, .3, (0, .42, 0), '#ff5a4a', (.85, 1.25, .85), 16, (.25, 0, 0)); b(A, .22, (0, .86, .1), '#ff5a4a', n=16); b(A, .13, (0, .84, .25), '#fff6e6', (1.1, 1, .7), 12); lt(A, [(.1, 0), (.07, .12), (.0005, .2)], '#4a4458', (0, .83, .29), 12, 2, (2.1, 0, 0)); [b(A, .04, (s * .13, .92, .25), '#2b2140', n=8) for s in (-1, 1)]; tb(A, [(0, .2, -.15), (0, -.2, -.3), (0, -.75, -.38)], [.13, .1, .04], '#3f8fe8', 10, 5)
A = M['aile'] = Atelier(837); b(A, .3, (.26, 0, 0), '#ffcf3f', (1.0, .18, .8), 14); b(A, .3, (.5, 0, -.08), '#3f8fe8', (1.0, .16, .7), 14)
A = M['papillon'] = Atelier(838); [b(A, .16, (.15, 0, z), '#ffffff', (1, .12, .8), 10) for z in (.08, -.11)]
A = M['feuille'] = Atelier(839); feuille(A, (0, 0, -.25), (0, .15, 1), .5, .15, '#ffffff', .25, K=5)
A = M['bulle'] = Atelier(840); b(A, .5, (0, 0, 0), '#ffffff', n=12)
A = M['nuage'] = Atelier(841); [b(A, r, p, '#ffffff', (1.15, .7, 1), 20) for p, r in (((0, 0, 0), 2.2), ((-2.4, -.3, .2), 1.6), ((2.5, -.25, 0), 1.7), ((-.9, .8, -.2), 1.5), ((1.2, .9, -.1), 1.4))]

# ---------- Là-haut : ce qu'on croise pendant les très grands sauts ----------
A = M['ballon'] = Atelier(850)
def toile(u, v): k = int(u * 16) % 4; return lin(('#ff6b5a', '#ffd23f', '#ff6b5a', '#fff3dc')[k]) * (.88 + .2 * abs(math.sin(u * 16 * PI)))
A.grid('uni', lambda u, v: (lambda a, r, y: (math.sin(a) * r, y, math.cos(a) * r))(u * TAU, (3.2 * math.sin(PI * min(1, v * .56)) if v < .9 else .95 - (v - .9) * 2.5) * (1 + .035 * abs(math.sin(u * 16 * PI))) if v > .001 else .001, 7.6 - 7.0 * v ** 1.25), 96, 40, col=toile, jit=0, flip=True)
bx(A, 1.3, .95, 1.3, (0, -1.7, 0), '#c98a4f', e=.2); tore(A, .74, .1, (0, -1.2, 0), '#8f5a34', 1, 28); [tb(A, [(x * .6, -1.2, z * .6), (x * .74, .75, z * .74)], .04, '#8f5a34', 7, 2) for x in (-1, 1) for z in (-1, 1)]; b(A, .24, (0, -.35, 0), '#ffb52e', (1, 1.5, 1), 12)
A = M['soucoupe'] = Atelier(851); lt(A, [(.0005, -.5), (1.0, -.45), (2.3, -.12), (2.7, .08), (2.3, .3), (1.2, .55), (.0005, .6)], '#b9a7f2', n=56); lt(A, [(1.15, .5), (1.05, 1.0), (.7, 1.45), (.0005, 1.65)], '#9fe8ff', n=36); [b(A, .2, (math.sin(a) * 2.1, .28, math.cos(a) * 2.1), ('#ffe04a', '#ff7fb0', '#7dff8a')[i % 3], n=12) for i, a in enumerate(np.arange(12) / 12 * TAU)]; lt(A, [(.0005, -.9), (.5, -.85), (.75, -.45)], '#7d6bd0', n=28)
b(A, .42, (0, 1.0, .82), '#7be06a', (1, 1.05, .55), 18); [b(A, .13, (sx * .17, 1.1, 1.05), '#2b2140', (1, 1.3, .5), 10) for sx in (-1, 1)]
A = M['planete'] = Atelier(852); A.grid('uni', lambda u, v: (lambda a, t: (math.sin(t) * math.sin(a) * 5, math.cos(t) * 5, math.sin(t) * math.cos(a) * 5))(u * TAU, .001 + v * (PI - .002)), 64, 40, col=lambda u, v: mix(lin('#ff9f6a'), lin('#ffd9a0'), .5 + .5 * math.sin(v * 24 + .6 * math.sin(u * TAU * 2))), flip=True, jit=0)
with A.at((0, 0, 0), 0, (1, .12, 1), .5, .35): tore(A, 7.6, .9, (0, 0, 0), '#c9a7ff', 1, 72); tore(A, 9.3, .4, (0, 0, 0), '#ffd6f2', 1, 72)

# Fleurs des haies, au bout des longs sauts : posées sur le devant de chaque houppe.
for k, centres in enumerate((((-2.3, .8, 0), (0, 1.2, -.3), (2.3, .75, .1)), ((-2.0, 1.1, -.2), (.4, .8, .3), (2.4, 1.05, -.3)), ((-2.4, .7, .2), (-.3, .95, 0), (2.1, 1.3, -.4)))):
    A = M[f'fleurs{k}'] = Atelier(860 + k); g = np.random.default_rng(860 + k)
    for x, y, z in centres:
        r = 1.45 + .25 * y
        for i in range(15):
            a, h = g.uniform(-1.25, 1.25), g.uniform(-.15, .95); c = math.sqrt(max(.05, 1 - h * h)); d = (math.sin(a) * c, h, math.cos(a) * c); p = (x + d[0] * r * 1.24, y + d[1] * r * .95, z + d[2] * r * 1.1); t0, teinte = g.uniform(.16, .23), ('#ff6fa5', '#ffd23f', '#ff8a3c', '#fff3f8', '#ff5a5a')[i % 5]
            [b(A, t0 * .62, (p[0] + math.cos(q / 5 * TAU + i) * t0 * .72, p[1] + math.sin(q / 5 * TAU + i) * t0 * .72, p[2]), teinte, (1, 1, .5), 7) for q in range(5)]; b(A, t0 * .45, (p[0], p[1], p[2] + .07), '#fff0a0' if i % 5 != 1 else '#ff9a2e', n=6)

ESSAI = 'essai' in sys.argv; MAT = materials(); objs = []; Sc = cycles(48); N = 12 if ESSAI else 80
for i, (n, A) in enumerate(M.items()):
    for o in A.build(n, MAT): o.location = (i * 320, 0, 0); objs.append(o); o.visible_shadow = not o.name.endswith('lumiere')
for m in MAT.values(): n = m.node_tree.nodes['Principled BSDF'].inputs['Normal']; [m.node_tree.links.remove(l) for l in list(n.links)]
log('sommets', sum(len(o.data.vertices) for o in objs), {o.name: len(o.data.vertices) for o in objs if len(o.data.vertices) > 5000})
W = bpy.data.worlds.new('ciel'); Sc.world = W; W.use_nodes = True; bg = W.node_tree.nodes['Background']; bg.inputs[1].default_value = 1.05
nt = W.node_tree; tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange'); cr = nt.nodes.new('ShaderNodeValToRGB'); mr.inputs['From Min'].default_value = -1; e = cr.color_ramp.elements
e[0].position = .3; e[0].color = (*lin('#d8e8a8'), 1); e[1].position = .75; e[1].color = (*lin('#d8f0e0'), 1); nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], mr.inputs['Value']); nt.links.new(mr.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0])
so = sun((10, 26, 18), '#fff3cf', 2.8); so.hide_render = True; cuire(objs, 'jourA', ('DIRECT', 'INDIRECT'), N); log('cuisson 1'); so.hide_render = False; bg.inputs[1].default_value = 0; cuire(objs, 'jourB', ('INDIRECT',), N); log('cuisson 2')
EGAL = ('bulle', 'brin', 'anneau', 'fanion', 'aile', 'papillon', 'feuille', 'ara', 'soucoupe') # ils tournent : lumière égale partout
for o in objs:
    if 'lumiere' in o.name: continue
    me = o.data; me.color_attributes.new('jour', 'FLOAT_COLOR', 'POINT'); c = combler(me, lire(me, 'jourA') + lire(me, 'jourB'))
    if o.name.split('_')[0] in EGAL: c = np.tile(c.mean(0), (len(c), 1)).astype(np.float32)
    me.color_attributes['jour'].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
exporter(objs, os.path.join(HERE, '..', 'public', 'brume3d', 'liane'), ('jour',), nom=lambda o: o.name.rsplit('_', 1)[0]); log('exporté')
