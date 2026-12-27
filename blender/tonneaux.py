# Arène du mini-jeu Le fût du hasard : un ponton de port en plein soleil, le poulpe bonimenteur et ses six tonneaux. Style pâte à modeler.
# blender -b --factory-startup --python tonneaux.py -- cuire   (ajouter « essai » pour une cuisson rapide)
# Repère : le dessus du ponton est à y = 0, l'eau à y = -1.2, la caméra du côté +z. Mesures : shared/tonneaux.js. Le doigt d'honneur n'est pas ici : c'est la main de la case DTC (outils/main-dtc.mjs).
import os
SLIP = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'slip.py'), encoding='utf8').read()
exec(SLIP.split('\nM = {}\n')[0]); M = {} # raccourcis : b, bx, tb, lt, tore, gonfle, plat
exec("A = M['chat']" + SLIP.split("A = M['chat']")[1].split('\nESSAI')[0]) # chat, pigeon, arbre, massif, banc, nuage, bulle
exec('def fen(' + SLIP.split('\ndef fen(')[1].split('\ndef immeuble')[0]) # fenêtre à volets
[M.pop(k) for k in ('massif', 'banc', 'arbre', 'pigeon')]
NACRE = '#fff6e6'; JAUNE = '#ffce3a'; ENCRE = '#3d3a5c'; ROUGE_ = '#ff4f5e'; VITRE = '#9fe0f7'; CORDE = '#f0d49a'; TURQ_ = '#2fc4b8'; POULPE = '#ff6f8f'; CLAIR = '#ffc2cc'; FONCE = '#d9446c'; PAS = 2.15; EAU = -1.2
# ---------- Le ponton : planches dodues, pieux, tapis ronds aux six places ----------
A = M['ponton'] = Atelier(1001)
x = -9.6
while x < 9.5:
    w = A.r.uniform(.72, .98); w = min(w, 9.65 - x); q = A.r.uniform(-.12, .12); c = lin(('#e8b47c', '#dfa56c', '#f0c08c', '#e5ab74')[int(A.r.integers(4))]); bx(A, w - .07, .34, 9.9, (x + w / 2, -.17, 2.15 + q), c, e=.09)
    [b(A, .055, (x + w / 2 + s * (w / 2 - .2), .005, z), '#a56a42', (1, .4, 1), 8) for s in (-1, 1) for z in (-2.35, 6.4)]; x += w
[bx(A, 19.0, .4, .4, (0, -.5, z), '#b87a4c', e=.1) for z in (-2.4, 2, 6.4)]
for s in (-1, 1):
    for z in (-2.7, 2.2, 7.0): lt(A, [(.0005, -4), (.34, -4), (.36, 0), (.35, .85), (.27, 1.0), (.0005, 1.03)], '#b8794a', (s * 9.6, 0, z), 22, 1); tore(A, .37, .07, (s * 9.6, .62, z), CORDE, 1, 24); tore(A, .37, .07, (s * 9.6, .75, z), CORDE, 1, 24); b(A, .29, (s * 9.6, 1.0, z), NACRE, (1, .4, 1), 18)
    for z0, z1 in ((-2.7, 2.2), (2.2, 7.0)): tb(A, [(s * 9.6, .68, z0), (s * 9.68, .36, mix(z0, z1, .3)), (s * 9.68, .3, mix(z0, z1, .55)), (s * 9.6, .68, z1)], .075, CORDE, 10, 7)
for i in range(6): # tapis ronds
    x = (i - 2.5) * PAS; lt(A, [(.98, .0), (.98, .03), (.93, .055), (.0005, .055)], ('#3fb9d8', '#8fdcc8')[i % 2], (x, 0, 0), 44, 1); tore(A, .84, .035, (x, .055, 0), NACRE, .7, 44)
bx(A, 13.2, .05, .13, (0, .0, 2.45), NACRE, e=.02, seg=1); bx(A, 13.2, .05, .13, (0, .0, 4.25), NACRE, e=.02, seg=1) # l'allée du joueur
# ---------- Le tonneau : le fond est à y = 0 ----------
A = M['tonneau'] = Atelier(1010)
def douve(u, v): # douves bombées, un creux entre deux planches
    a = u * TAU; n = 14; j = abs(((a * n / TAU) % 1) - .5) * 2; r = .56 + .17 * math.sin(PI * (.06 + .88 * v)) - .03 * ss(.8, 1, j); return (math.sin(a) * r, v * 1.5, math.cos(a) * r)
A.grid('uni', douve, 112, 20, col=lambda u, v: lin(('#d98f54', '#cf8248', '#e29b60')[int(u * 14 - 1e-6) % 3]) * (1 - .38 * ss(.8, 1, abs(((u * 14) % 1) - .5) * 2)), jit=0)
lt(A, [(.0005, 1.43), (.5, 1.43), (.52, 1.46), (.56, 1.52), (.62, 1.5), (.61, 1.42)][::-1], '#c67a44', n=48, sub=1); [bx(A, .16, .05, 1.0 - abs(i) * .12, (i * .185, 1.44, 0), ('#e8a86c', '#dc9a5e')[i % 2], e=.03, seg=2) for i in range(-2, 3)]
[tore(A, .60 + .17 * math.sin(PI * (.06 + .88 * y / 1.5)) - .035, .055, (0, y, 0), JAUNE, 1.5, 48) for y in (.2, 1.28)]; [tore(A, .565 + .17 * math.sin(PI * (.06 + .88 * y / 1.5)), .035, (0, y, 0), '#f0a52e', 1.4, 48) for y in (.52, .97)]
lt(A, [(.0005, .06), (.56, .06), (.57, .0), (.52, -.01)], '#4a2c3a', n=40, sub=1); lt(A, [(.13, 0), (.13, .1), (.09, .15), (.0005, .15)], '#8a4f34', (0, .75, .7), 18, 1, (PI / 2, 0, 0))
# ---------- Filou, le poulpe : la ligne d'eau est à y = 0 ; yeux, paupières, bouches, moustache et chapeau à part ----------
A = M['filou'] = Atelier(1020)
def tete(u, v): # une grosse poire souple, plus large en haut
    a = u * TAU; p = v * PI; y = 2.55 - 2.35 * math.cos(p) * (1.06 if p > PI / 2 else 1); r = math.sin(p) ** .82 * (1.5 + .52 * ss(1.0, 3.8, y)) - .3 * math.exp(-((y - 1.35) / .5) ** 2); return (math.sin(a) * r * 1.06, y, math.cos(a) * r * .94)
A.grid('uni', tete, 88, 56, col=lambda u, v: mix(lin(CLAIR), lin(POULPE), max(ss(.18, .42, v), ss(.1, .3, abs(((u + .5) % 1) - .5)))), jit=0)
[b(A, r, (s * x, y, z), FONCE, (1, 1, .35), 14, (-.5, s * .7, 0)) for s, x, y, z, r in ((1, 1.25, 4.05, 1.05, .2), (1, 1.55, 3.6, .95, .13), (-1, 1.35, 3.95, 1.0, .16), (-1, 1.05, 4.3, 1.05, .11))]
for s in (-1, 1): b(A, .5, (s * .56, 3.05, 1.5), '#ffffff', (1, 1.18, .72), 32); b(A, .3, (s * 1.28, 2.42, 1.34), '#ff93a8', (1.05, .7, .4), 18, (0, s * .7, 0))
for s in (-1, 1): lt(A, [(.0005, 0), (.1, .0), (.2, .25), (.4, .62), (.36, .72), (.0005, .7)], '#4f7df0', (0, 1.36, 1.36), 28, 3, (0, 0, -s * PI / 2), (1, 1, .55)) # noeud papillon
b(A, .17, (0, 1.36, 1.44), JAUNE, (1, 1.05, .9), 18)
A = M['pupille'] = Atelier(1021); b(A, .22, (0, 0, 0), '#2b2140', (1, 1.15, .45), 20); b(A, .075, (.07, .1, .09), '#ffffff', (1, 1, .6), 12)
A = M['paupiere'] = Atelier(1022); lt(A, [(.0005, .6), (.22, .555), (.4, .43), (.51, .25), (.555, .04), (.545, -.03), (.5, -.04)][::-1], FONCE, n=36, sub=2) # demi-coquille posée sur l'oeil, qui tourne pour se fermer
A = M['sourire'] = Atelier(1023); tb(A, [(-.55, .02, -.06), (-.3, -.12, .06), (.1, -.14, .09), (.42, .02, .04), (.56, .2, -.06)], [.045, .06, .06, .06, .05], '#8a1f3f', 12, 6); b(A, .1, (.56, .2, -.06), '#ff93a8', n=12)
A = M['rire'] = Atelier(1024); b(A, .5, (0, -.12, 0), '#8a1f3f', (1.15, .95, .4), 32); bx(A, .72, .2, .16, (0, .2, .14), '#ffffff', e=.07); bx(A, .15, .2, .17, (.22, .2, .15), JAUNE, e=.05); b(A, .3, (0, -.38, .1), '#ff7f9c', (1.1, .55, .45), 18) # une dent en or
A = M['moue'] = Atelier(1025); tb(A, [(-.4, -.16, -.03), (-.2, .04, .06), (0, .09, .08), (.2, .04, .06), (.4, -.16, -.03)], .06, '#8a1f3f', 12, 6)
A = M['moustache'] = Atelier(1026)
for s in (-1, 1): tb(A, [(0, 0, .1), (s * .32, .05, .12), (s * .68, -.08, .02), (s * 1.02, .02, -.12), (s * 1.16, .3, -.2), (s * .98, .42, -.16), (s * .88, .27, -.12)], [.13, .19, .16, .11, .075, .06, .05], '#4a2f5f', 16, 7)
A = M['canotier'] = Atelier(1027); lt(A, [(.0005, 0), (1.35, .0), (1.42, .07), (1.35, .15), (.85, .15), (.84, .2), (.82, .75), (.74, .83), (.0005, .85)], '#ffe49a', n=60, sub=1); lt(A, [(.86, .14), (.875, .18), (.86, .46), (.83, .48)], ROUGE_, n=60, sub=1); [tore(A, R, .025, (0, y, 0), '#eec565', 1, 60) for R, y in ((1.12, .15), (1.28, .14), (.55, .845), (.3, .855))]; bx(A, .3, .34, .12, (.0, .31, .87), ROUGE_, e=.06)
A = M['ventouse'] = Atelier(1028); tore(A, .1, .05, (0, 0, 0), CLAIR, 1, 20); b(A, .1, (0, -.01, 0), '#ff9fb0', (1, .35, 1), 12)
A = M['pointe'] = Atelier(1029); b(A, .5, (0, 0, 0), POULPE, n=22) # bout de tentacule
# ---------- Sur les bords du ponton ----------
A = M['bazar'] = Atelier(1030) # tas de caisses, filet, bouée ; centré, posé à y = 0
def caissette(A, p, s, c, ry): 
    with A.at(p, ry): bx(A, s, s * .92, s, (0, s * .46, 0), c, e=.08); [bx(A, s * 1.05, .15, s * 1.05, (0, y, 0), fonce(c, .8), e=.05, seg=2) for y in (s * .1, s * .82)]; [bx(A, .13, s * .9, s * 1.05, (q * s * .44, s * .46, 0), fonce(c, .8), e=.05, seg=2) for q in (-1, 1)]
caissette(A, (0, 0, 0), 1.35, '#f0b878', .15); caissette(A, (-.1, 1.24, -.05), 1.0, '#7fd0e8', -.25); caissette(A, (.35, 0, 1.35), .95, '#ffcf7a', .5)
for i, (x, z, a) in enumerate(((.1, 1.2, .3), (.5, 1.45, 1.3), (.45, 1.15, 2.2))): # poissons qui dépassent
    with A.at((x, 1.0, z + .1), a, 1, -.9): b(A, .26, (0, .2, 0), ('#5fb8ff', '#ff9f5a', '#8fe0a0')[i], (.6, 1.4, 1), 18); [gonfle(A, lambda t: (.16 * math.sin(t), .1 * math.cos(t)), .05, '#3f8fe0', (s * .1, .62, 0), 14, 5, (0, 0, s * .7)) for s in (-1, 1)]
with A.at((-.72, .95, .55), -.3, 1, PI / 2 - .15): [A.grid('uni', lambda u, v: (lambda a, q: (math.cos(a) * (.5 + .16 * math.cos(q)), .16 * math.sin(q), math.sin(a) * (.5 + .16 * math.cos(q))))((k + u) / 8 * TAU, v * TAU), 7, 14, tint=(ROUGE_, '#ffffff')[k % 2], jit=0) for k in range(8)]
A = M['cordage'] = Atelier(1031); [tore(A, .62 - .03 * (i % 2), .12, (0, .11 + i * .19, 0), (CORDE, '#e6c586')[i % 2], 1, 40) for i in range(4)]; tb(A, [(.55, .1, .3), (.95, .1, .75), (1.5, .1, .6), (1.8, .1, 1.0)], .11, CORDE, 10, 6)
A = M['pancarte'] = Atelier(1032); [tb(A, [(s * 2.2, -.2, 0), (s * 2.2, 2.6, 0)], .17, '#b8794a', 14, 2) for s in (-1, 1)]; bx(A, 5.6, 1.7, .34, (0, 2.6, .1), '#c98348', e=.15); bx(A, 5.1, 1.24, .2, (0, 2.6, .24), '#4a2f7a', e=.12); [b(A, .13, (x, y, .3), '#fff3a0', n=12) for x in np.linspace(-2.5, 2.5, 9) for y in (1.88, 3.32)]
A = M['guirlande'] = Atelier(1033)
for s in (-1, 1): lt(A, [(.0005, 0), (.42, 0), (.44, .35), (.2, .5), (.15, 6.3), (.0005, 6.4)], TURQ_, (s * 8.9, 0, -2.0), 20, 1); b(A, .32, (s * 8.9, 6.5, -2.0), JAUNE, n=18); [lt(A, [(.17, 0), (.2, .04), (.2, .5), (.165, .54)], '#ffffff', (s * 8.9, .9 + i * 1.05, -2.0), 18, 1) for i in range(5)]
F = lambda u: (-8.9 + 17.8 * u, 6.35 - .95 * math.sin(u * PI), -2.0); tb(A, [F(u) for u in np.linspace(0, 1, 15)], .045, NACRE, 8, 3)
for i in range(17): u = (i + .5) / 17; p = F(u); A.prism('uni', [(-.36, 0), (0, -.72), (.36, 0)], .1, (p[0], p[1] - .02, p[2]), (0, 0, math.cos(u * PI) * -.16), tint=(ROUGE_, JAUNE, '#4fc8d8', '#7fd65a', '#b184ff')[i % 5], jit=0)
# ---------- Le port : quai, maisons, phare, bateaux ----------
A = M['quai'] = Atelier(1040); bx(A, 120, 2.6, 16, (0, .0, -8), '#ffe3ba', e=.3); bx(A, 120, .4, .9, (0, 1.35, -.2), NACRE, e=.16); [b(A, .5, (x, -1.0 + .2 * math.sin(x), .1), ('#e6d2f0', '#d3c4ea')[i % 2], (1.4, .9, .8), 14) for i, x in enumerate(np.arange(-58, 59, 1.7))]
for i in range(15): x = -56 + i * 8; lt(A, [(.0005, 0), (.32, 0), (.26, .3), (.36, .55), (.3, .7), (.0005, .72)], ENCRE, (x, 1.5, -.5), 18, 1)
def maison(A, mur, volet, toit, et, k):
    H = 1.6 + et * 2.3; bx(A, 5.0, H + 1, 4.2, (0, H / 2 - .3, -2.1), mur, e=.3); bx(A, 5.15, .5, 4.35, (0, .22, -2.1), fonce(mur, .78), e=.16)
    if k % 2: A.prism('uni', [(-3.0, 0), (3.0, 0), (0, 2.3)], 4.9, (0, H, -2.1), tint=toit, jit=0); boudin(A, [(-3.05, H, .38), (0, H + 2.32, .38), (3.05, H, .38)], .17, NACRE); b(A, .42, (0, H + .85, .32), VITRE, (1, 1, .3), 20); tore(A, .43, .09, (0, H + .85, .4), NACRE, 1, 26, (PI / 2, 0, 0))
    else: pan(A, (-2.8, H - .05, .5), (2.8, H - .05, .5), (2.5, H + 1.9, -1.8), (-2.5, H + 1.9, -1.8), creux=-.15, tint=toit); boudin(A, [(-2.55, H + 1.95, -1.8), (2.55, H + 1.95, -1.8)], .22, fonce(toit, .8))
    for i in range(et):
        for x in ((-1.35, 1.35) if (i + k) % 2 else (-1.5, 0, 1.5)): fen(A, x, 2.3 + i * 2.25, volet, .75, 1.15, fleurs=(i + k) % 3)
    porte(A, (-1.2, 0, .06), 1.15, 1.25, volet); bx(A, 2.1, 1.2, .2, (1.1, 1.05, .04), '#5fa8e8', e=.14); [tb(A, [(1.1 + (i - 2.5) * .42, 2.05, .05), (1.1 + (i - 2.5) * .42, 1.92, .6), (1.1 + (i - 2.5) * .42, 1.6, .9)], .22, volet if i % 2 else NACRE, 10, 3) for i in range(6)]; cheminee(A, (1.3 if k % 2 else -1.5, H + .6, -2.4), 2.0, .7)
for k, a in enumerate((('#ffb0a0', '#3fb7c9', '#e8604a', 2), ('#ffe08a', '#6f8df0', '#f08a3f', 1), ('#a9e0f5', '#ff8a5c', '#5a78e0', 2), ('#ffc4dc', '#4fc08a', '#9a5fd6', 1), ('#c9f0c0', '#ff6f8f', '#e8604a', 2))): maison(M.setdefault(f'maison{k}', Atelier(1050 + k)), a[0], a[1], a[2], a[3], k)
A = M['phare'] = Atelier(1060); [b(A, r, p, '#d3c4ea', (1.2, .7, 1), 18) for p, r in (((0, -.2, 0), 2.0), ((1.8, -.5, .5), 1.2), ((-1.9, -.5, .3), 1.3), ((.4, -.6, 1.7), 1.1))]
for i in range(6): r0, r1 = 1.2 - i * .1, 1.1 - i * .1; lt(A, [(r0 - .02, 0), (r0 + .05, .1), (r1 + .06, .95), (r1 - .02, 1.1)], (ROUGE_, NACRE)[i % 2], (0, .9 + i * 1.06, 0), 32, 2)
lt(A, [(.0005, 0), (.98, 0), (1.05, .13), (.98, .26), (.0005, .26)], NACRE, (0, 7.25, 0), 32, 1); lt(A, [(.0005, 0), (.45, 0), (.48, .5), (.44, 1.0), (.0005, 1.0)], '#fff08a', (0, 7.5, 0), 22, 1); [tb(A, [(math.sin(a) * .62, 7.5, math.cos(a) * .62), (math.sin(a) * .62, 8.5, math.cos(a) * .62)], .05, ENCRE, 8, 1) for a in np.arange(6) / 6 * TAU]; lt(A, [(.0005, 0), (.88, 0), (.9, .12), (.6, .5), (.25, .9), (.0005, 1.0)], ROUGE_, (0, 8.45, 0), 28, 2); b(A, .17, (0, 9.5, 0), JAUNE, n=12)
A = M['bateau'] = Atelier(1061) # la coque prend sa couleur en jeu
def coque(u, v): a = u * TAU; q = abs(math.cos(a)) ** 3; r = (.0005 + 1.25 * math.sin(min(1, v * 1.02) * PI / 2) ** .6); return (math.sin(a) * r, -.35 + 1.15 * v ** 1.6 + .55 * q * v ** 2, math.cos(a) * r * 2.3)
A.grid('uni', coque, 56, 14, tint='#ffffff', jit=0)
A = M['bateauf'] = Atelier(1062); P = [(math.sin(a) * 1.25, .8 + .55 * abs(math.cos(a)) ** 3, math.cos(a) * 2.88) for a in np.linspace(0, TAU, 41)]; tb(A, P, .13, NACRE, 12, 2); A.grid('uni', lambda u, v: (math.sin(u * TAU) * 1.2 * v, .55, math.cos(u * TAU) * 2.7 * v), 40, 4, tint='#e8b47c', jit=0, double=True); bx(A, 1.45, 1.25, 1.5, (0, 1.2, -.5), '#ffffff', e=.2); bx(A, 1.7, .24, 1.8, (0, 1.9, -.5), '#ff8a5c', e=.11); [bx(A, w, .5, d, (x, 1.4, z), VITRE, e=.05) for w, d, x, z in ((1.05, .1, 0, .26), (.1, .9, .72, -.5), (.1, .9, -.72, -.5))]; tb(A, [(0, .5, .9), (0, 3.6, .9)], .08, '#b8794a', 10, 2); A.prism('uni', [(0, .5), (1.1, .2), (0, -.1)], .08, (.05, 3.1, .9), (0, PI / 2, 0), tint=JAUNE, jit=0); [tore(A, .3, .1, (s * 1.28, .5, z), ENCRE, 1, 18, (0, 0, PI / 2)) for s in (-1, 1) for z in (-1.1, .9)]
A = M['voilier'] = Atelier(1063); lt(A, [(.0005, -.3), (.55, -.2), (.85, .35), (.9, .5), (.0005, .45)], '#ffffff', n=36, sub=2, s=(1, 1, 2.2)); tb(A, [(0, .3, 0), (0, 5.4, 0)], .08, '#b8794a', 10, 2); A.grid('uni', lambda u, v: (.55 * math.sin(v * PI) * (1 - u), .9 + 4.2 * u, .15 + 2.0 * (1 - u) * v), 16, 12, tint='#ffffff', jit=0, double=True); A.grid('uni', lambda u, v: (.4 * math.sin(v * PI) * (1 - u), .9 + 3.6 * u, -.15 - 1.5 * (1 - u) * v), 16, 12, tint='#ffd23f', jit=0, double=True)
A = M['balise'] = Atelier(1064); lt(A, [(.0005, -.5), (.6, -.4), (.72, 0), (.55, .3), (.3, .5), (.2, 1.4), (.0005, 1.45)], ROUGE_, n=30, sub=2); lt(A, [(.47, .34), (.4, .42), (.33, .52)], '#ffffff', n=30, sub=1); b(A, .2, (0, 1.6, 0), JAUNE, n=14); tore(A, .73, .09, (0, .0, 0), '#ffffff', 1, 36)
A = M['mouette'] = Atelier(1065); b(A, .24, (0, .3, 0), '#ffffff', (.9, .9, 1.4), 18); b(A, .17, (0, .56, .26), '#ffffff', n=16); lt(A, [(.055, 0), (.0005, .18)], '#ffa52e', (0, .53, .41), 10, 1, (PI / 2, 0, 0)); [b(A, .035, (s * .1, .6, .37), ENCRE, n=8) for s in (-1, 1)]; b(A, .13, (0, .3, -.4), '#9fb0d8', (.9, .4, 1.4), 12); [tb(A, [(s * .08, .1, .02), (s * .08, 0, .04)], .025, '#ffa52e', 6, 1) for s in (-1, 1)]
A = M['aile'] = Atelier(1066); b(A, .3, (.27, 0, 0), '#b9c7e8', (1.1, .16, .62), 18); b(A, .16, (.62, 0, -.05), ENCRE, (1.1, .16, .6), 12)
A = M['vague'] = Atelier(1067); tb(A, [(-1.0, -.04, 0), (-.5, .03, .06), (0, .05, .0), (.5, .03, .06), (1.0, -.04, 0)], [.01, .055, .07, .055, .01], '#ffffff', 8, 4)
A = M['anneau'] = Atelier(1068); tore(A, 1, .075, (0, 0, 0), '#ffffff', .6, 56)

ESSAI = 'essai' in sys.argv; MAT = materials(); objs = []; Sc = cycles(48); N = 12 if ESSAI else 96
for i, (n, A) in enumerate(M.items()):
    for o in A.build(n, MAT): o.location = (i * 320, 0, 0); objs.append(o)
for m in MAT.values(): n = m.node_tree.nodes['Principled BSDF'].inputs['Normal']; [m.node_tree.links.remove(l) for l in list(n.links)]
log('sommets', sum(len(o.data.vertices) for o in objs), {o.name: len(o.data.vertices) for o in objs if len(o.data.vertices) > 7000})
W = bpy.data.worlds.new('ciel'); Sc.world = W; W.use_nodes = True; bg = W.node_tree.nodes['Background']; bg.inputs[1].default_value = 1.05
nt = W.node_tree; tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange'); cr = nt.nodes.new('ShaderNodeValToRGB'); mr.inputs['From Min'].default_value = -1; e = cr.color_ramp.elements
e[0].position = .3; e[0].color = (*lin('#ffe6c8'), 1); e[1].position = .75; e[1].color = (*lin('#d6e6ff'), 1); nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], mr.inputs['Value']); nt.links.new(mr.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0])
so = sun((-14, 28, 16), '#fff0d2', 2.8); so.hide_render = True; cuire(objs, 'jourA', ('DIRECT', 'INDIRECT'), N); log('cuisson 1'); so.hide_render = False; bg.inputs[1].default_value = 0; cuire(objs, 'jourB', ('INDIRECT',), N); log('cuisson 2')
MOBILES = ('bulle', 'anneau', 'tonneau', 'pupille', 'paupiere', 'sourire', 'rire', 'moue', 'moustache', 'canotier', 'ventouse', 'pointe', 'vague', 'aile', 'mouette') # ils bougent : lumière presque égale partout
for o in objs:
    me = o.data; me.color_attributes.new('jour', 'FLOAT_COLOR', 'POINT'); c = combler(me, lire(me, 'jourA') + lire(me, 'jourB'))
    if o.name.split('_')[0] in MOBILES: m = c.mean(0); c = (c * .4 + m * .6).astype(np.float32)
    me.color_attributes['jour'].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
exporter(objs, os.path.join(HERE, '..', 'public', 'brume3d', 'tonneaux'), ('jour',), nom=lambda o: o.name.rsplit('_', 1)[0]); log('exporté')
