# Arène du mini-jeu Gardien de l'étoile : la terrasse d'un observatoire, au sommet d'une montagne, au-dessus d'une mer de nuages au crépuscule. Style pâte à modeler.
# blender -b --factory-startup --python chat.py -- cuire   (ajouter « essai » pour une cuisson rapide)
# Repère : le dessus de la terrasse est à y = 0, la caméra est du côté +z. Rayons des rails et des planètes : mêmes valeurs que shared/chat.js.
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pluie.py'), encoding='utf8').read().split('\nM = {}\n')[0])
LAIT = '#fff6e6'; LAITON = '#ffc24a'; INDIGO = '#4a4fb0'; NUIT = '#2f3283'; TURQU = '#2fc4b8'; CORAIL = '#ff6f61'; ROSEV = '#ff8fc0'; LILAS = '#bda9ff'; PERV = '#93a6ff'; ENCRE = '#2b2140'; ROCHE = ('#a98be0', '#9a7bd6', '#b99bea'); CITRON = '#ffd93b'
RAILS = ((3.5, .74), (6.0, .92), (8.3, .74))  # rayon du rail, largeur de la rigole
b = lambda A, r, p, c, s=(1, 1, 1), n=20, rot=(0, 0, 0): A.ball('uni', r, p, s, n, rot, tint=c, jit=0)
bx = lambda A, w, h, d, p, c, r=(0, 0, 0), e=.12, seg=3: A.box('uni', w, h, d, p, r, e, c, seg, 0)
tb = lambda A, pts, r, c, n=14, sub=5: A.tube('uni', pts, r, n, sub, c, jit=0)
lt = lambda A, prof, c, p=(0, 0, 0), n=40, sub=3, r=(0, 0, 0), s=1: A.lathe('uni', prof, n, p, c, r=r, sub=sub, s=s, jit=0)
tore = lambda A, R, r, p, c, k=1.0, n=36, rot=(0, 0, 0), s=1: A.lathe('uni', [(R + math.cos(a) * r, math.sin(a) * r * k) for a in np.linspace(-PI, PI, 11)], n, p, tint=c, r=rot, s=s, jit=0)
def etoile(A, R, p, c, ep=.42, rot=(0, 0, 0), mat='uni', n=50, m=14):
    """étoile dodue à cinq branches, dressée face à +z"""
    with A.at(p, rot[1], R, rot[0], rot[2]):
        A.grid(mat, lambda u, v: (lambda a, t: (math.sin(a) * math.sin(t) * (.74 + .26 * math.cos(5 * a)), math.cos(a) * math.sin(t) * (.74 + .26 * math.cos(5 * a)), -math.cos(t) * ep * (1 - .35 * math.sin(t) ** 4)))(u * TAU, .001 + v * (PI - .002)), n, m, tint=c, jit=0, flip=True)
def plate(A, R, p, c, a=0): # étoile plate, couchée au sol
    with A.at(p, a): A.prism('uni', [(math.sin(i * PI / 5) * (R if i % 2 == 0 else R * .5), math.cos(i * PI / 5) * (R if i % 2 == 0 else R * .5)) for i in range(10)][::-1], .06, (0, 0, 0), (-PI / 2, 0, 0), tint=c, jit=0)
def visage(A, z, e, r, y=0, fache=False, joue='#ff8f9c', bouche=.0):
    for s in (-1, 1):
        b(A, r, (s * e, y, z), ENCRE, (.8, 1.25, .5), 14); b(A, r * .36, (s * e - r * .22, y + r * .5, z + r * .42), '#ffffff', n=8); b(A, r * .8, (s * (e + r * 1.7), y - r * 1.5, z - r * .55), joue, (1.2, .8, .4), 12)
        if fache: tb(A, [(s * (e - r * 1.1), y + r * 1.25, z + r * .3), (s * (e + r * 1.2), y + r * 2.1, z - r * .1)], r * .3, ENCRE, 8, 3)
    if fache: tb(A, [(-r * .9, y - r * 1.9, z + r * .1), (0, y - r * 1.5, z + r * .2), (r * .9, y - r * 1.9, z + r * .1)], r * .2, ENCRE, 8, 4)
    else: tb(A, [(-r * .8, y - r * 1.2, z + r * .15), (0, y - r * 1.75, z + r * .2), (r * .8, y - r * 1.2, z + r * .15)], r * .2, ENCRE, 8, 4)

M = {}
# ---------- La terrasse ----------
A = M['terrasse'] = Atelier(401)
lt(A, [(10.35, -.12), (.0005, -.12)], NUIT, n=96, sub=1)
bandes = ((1.2, 3.13, 10, ('#c3b4ff', PERV)), (3.87, 5.54, 18, (PERV, '#c3b4ff', '#ffcfe4')), (6.46, 7.93, 26, ('#ffcfe4', '#c3b4ff')), (8.67, 10.2, 34, (PERV, '#c3b4ff')))
for k, (r0, r1, n, cs) in enumerate(bandes):
    for i in range(n):
        a0 = (i + (k % 2) * .5) / n * TAU; da = TAU / n; w = .045
        def f(u, v):
            u = .5 - .5 * math.cos(PI * u); v = .5 - .5 * math.cos(PI * v); R = r0 + w + v * (r1 - r0 - 2 * w); g = w / R; a = a0 + g + u * (da - 2 * g); e = min(u * (da - 2 * g) * R, (1 - u) * (da - 2 * g) * R, v * (r1 - r0), (1 - v) * (r1 - r0)); return (math.sin(a) * R, -.13 * max(0, 1 - e / .13) ** 2, math.cos(a) * R)
        A.grid('uni', f, 10, 10, tint=cs[i % len(cs)], jit=.02, flip=True)
        if k == 2 and i % 2 == 0: a = a0 + da / 2; R = (r0 + r1) / 2; plate(A, .36, (math.sin(a) * R, .0, math.cos(a) * R), LAITON, a)
        if k == 0 and i % 2 == 0: a = a0 + da / 2; plate(A, .4, (math.sin(a) * 2.35, .0, math.cos(a) * 2.35), LAITON, a)
for R, l in RAILS: [tore(A, R + s * l * .3, .07, (0, -.06, 0), LAITON, 1, 96) for s in (-1, 1)]
lt(A, [(10.2, -.2), (10.24, .02), (10.5, .1), (11.15, .1), (11.35, -.08), (11.35, -.7), (11.1, -.95), (10.6, -1.0)][::-1], LAIT, n=96, sub=2); tore(A, 11.36, .13, (0, -.4, 0), LAITON, 1, 96)
for i in range(48): # balustrade basse et ronde
    a = (i + .5) / 48 * TAU; x, z = math.sin(a) * 10.85, math.cos(a) * 10.85; A.lathe('uni', [(.14, .08), (.2, .22), (.1, .42), (.13, .56)], 12, (x, 0, z), LAIT, sub=2, jit=0)
tore(A, 10.85, .16, (0, .64, 0), LAIT, .8, 120)
for i in range(12):
    a = (i + .5) / 12 * TAU; x, z = math.sin(a) * 10.85, math.cos(a) * 10.85; lt(A, [(.0005, .05), (.34, .05), (.34, .7), (.42, .78), (.4, .9), (.0005, .92)], LAIT, (x, 0, z), 20, 2)
    if math.cos(a) < .3: b(A, .27, (x, 1.15, z), LAITON)
    else: b(A, .2, (x, 1.0, z), LAITON)
# Sous la terrasse : la montagne ronde, ses sapins et son escalier
A = M['mont'] = Atelier(402)
A.lathe('uni', [(10.7, -.9), (11.2, -2.2), (10.6, -4), (12.2, -6.5), (12, -9), (14.5, -12.5), (16, -18)][::-1], 64, tint=ROCHE[0], sub=4, wob=.16, jit=0)
for i in range(26): a = A.r.uniform(0, TAU); y = -A.r.uniform(2.4, 9); R = 11.2 - y * .16; r = A.r.uniform(.9, 2.1); b(A, r, (math.sin(a) * R, y, math.cos(a) * R), ROCHE[i % 3], (1, .8, 1), 18)
for i in range(15):
    a = i / 15 * TAU + .15; R = 12.6 + A.r.uniform(0, 1.2); x, z = math.sin(a) * R, math.cos(a) * R; b(A, 1.5, (x, -6.9, z), '#7ddc8a', (1.3, .5, 1.2), 18)
    if math.cos(a) < .75: sapin(A, (x * 1.03, -6.5, z * 1.03), A.r.uniform(.5, .72), .7)
# ---------- Le soleil du milieu : lampe d'un planétaire géant ----------
A = M['soleil'] = Atelier(403)
lt(A, [(1.25, -.1), (1.25, .12), (1.12, .22), (.8, .26), (.5, .4), (.0005, .42)], LAITON, n=48); tore(A, 1.16, .1, (0, .12, 0), INDIGO, 1, 48)
b(A, .66, (0, 1.12, .04), '#ffb02e', n=40); visage(A, .66, .22, .085, 1.2)
for i in range(12):
    a = i / 12 * TAU; r = 1.02 if i % 2 else .92; tb(A, [(math.sin(a) * .6, 1.12 + math.cos(a) * .6, -.05), (math.sin(a) * r, 1.12 + math.cos(a) * r, -.08)], [.17, .05], '#ff8a2e' if i % 2 else CITRON, 12, 4)
# ---------- Les planètes, sur leur chariot de laiton, regard vers +z (le sens de la marche) ----------
def chariot(A, r): lt(A, [(.0005, .0), (r * .62, .0), (r * .72, .09), (r * .6, .2), (r * .3, .3), (.0005, .3)], LAITON, n=30); [b(A, .1, (x * r * .5, .02, z * r * .5), INDIGO, n=10) for x in (-1, 1) for z in (-1, 1)]
def bande(A, r, y0, y1, c, cy): # ceinture peinte sur la boule
    A.lathe('uni', [(math.sqrt(max(0, r * r - y * y)) * 1.012, cy + y * 1.0) for y in np.linspace(y0 * r, y1 * r, 8)], 40, tint=c, jit=0)
R_ = (.72, 1.0, .82, .78); C_ = (CORAIL, '#36b6ff', '#a86bf5', '#ffb52e')
for k, (r, c) in enumerate(zip(R_, C_)):
    A = M[f'planete{k}'] = Atelier(410 + k); cy = r + .16; chariot(A, r); b(A, r, (0, cy, 0), c, n=44)
    if k == 0: bande(A, r, .5, .72, '#ffd0a8', cy); bande(A, r, -.72, -.45, '#d8414a', cy)
    if k == 1:
        for x, y, z, q in ((.55, .5, .62, .42), (-.62, -.2, .7, .36), (-.4, .72, -.5, .5), (.8, -.35, -.3, .45), (-.85, .2, -.3, .35), (.1, -.75, .5, .4)): n = Vector((x, y, z)).normalized(); b(A, q, tuple(n * (r * .98 - q * .22) + Vector((0, cy, 0))), '#69dd7a', (1, 1, 1), 18)
        [b(A, .2, (math.sin(a) * 1.05, cy + .62 + d, math.cos(a) * 1.05 * .9), '#ffffff', (1.5, .7, 1), 12) for a, d in ((2.2, 0), (2.45, .06), (-1.9, .1), (-2.15, .02), (4.9, -.5))]
    if k == 2: # anneau penché
        with A.at((0, cy, 0), 0, 1, .16, .3): A.lathe('uni', [(r * 1.18, 0), (r * 1.22, .05), (r * 1.48, .05), (r * 1.52, 0), (r * 1.48, -.05), (r * 1.22, -.05), (r * 1.18, 0)][::-1], 56, tint='#ffd76a', jit=0)
        bande(A, r, .55, .75, '#d2b0ff', cy)
    if k == 3: [b(A, q, tuple(Vector((x, y, z)).normalized() * (r - q * .32) + Vector((0, cy, 0))), '#f08a1e', n=16) for x, y, z, q in ((.7, .6, .4, .24), (-.6, .8, .1, .2), (-.8, -.3, .3, .2), (.3, .5, -.8, .28), (-.5, .1, -.8, .22), (.8, -.3, -.4, .24))]
    visage(A, r * .93, r * .3, r * .13, cy + .06, True)
# ---------- La grande étoile (le jeu affiche à la place celle de brume3d/etoile.bin) et les petites ----------
A = M['comete'] = Atelier(420); etoile(A, .62, (0, 0, 0), '#ffd23f', .62, m=20); visage(A, .37, .15, .062, .02, joue='#ff8f6b'); [b(A, .05, (x, y, .3), '#fff2a8', n=8) for x, y in ((-.02, .36), (.34, .13), (-.33, .15))]
A = M['etoile'] = Atelier(421); etoile(A, .24, (0, 0, 0), '#fff0a0', .5, n=40, m=10)
A = M['eclat'] = Atelier(422); b(A, .5, (0, 0, 0), '#ffffff', n=10)
# ---------- L'observatoire : posé en y = 0, dôme fendu et télescope qui sort ----------
A = M['observatoire'] = Atelier(430)
lt(A, [(9.6, -.6), (9.6, .1), (8.9, .5), (8.3, .6), (8.2, 6.4), (8.7, 6.7), (8.8, 7.3), (8.3, 7.5)], LAIT, n=72, sub=2); tore(A, 8.75, .22, (0, 7.0, 0), LAITON, 1, 72); tore(A, 8.35, .16, (0, 1.3, 0), INDIGO, 1, 72)
for i in range(9): # fenêtres rondes allumées, du côté de la caméra
    a = (i - 4) * .36; x, z = math.sin(a) * 8.28, math.cos(a) * 8.28
    with A.at((x, 4.1, z), a, 1): lt(A, [(1.02, 0), (1.05, .2), (.78, .26), (.74, .05)], LAITON, n=30, r=(PI / 2, 0, 0)); A.lathe('lumiere', [(.78, .06), (.0005, .08)], 24, tint='#ffd97a', r=(PI / 2, 0, 0), jit=0); bx(A, .1, 1.6, .1, (0, 0, .12), LAITON, e=.04, seg=1); bx(A, 1.6, .1, .1, (0, 0, .12), LAITON, e=.04, seg=1)
F = .19  # demi-largeur de la fente, en radians à la base
A.grid('uni', lambda u, v: (lambda a, t: (math.sin(a) * 8.3 * math.cos(t), 7.45 + 7.6 * math.sin(t), math.cos(a) * 8.3 * math.cos(t)))(F + u * (TAU - 2 * F), v * PI / 2 * .985), 96, 26, tint=TURQU, jit=0)
A.grid('uni', lambda u, v: (lambda a, t: (math.sin(a) * 7.8 * math.cos(t), 7.45 + 7.1 * math.sin(t), math.cos(a) * 7.8 * math.cos(t)))(u * TAU, v * PI / 2 * .985), 48, 14, tint=NUIT, jit=0)
for s in (-1, 1): tb(A, [(math.sin(s * F) * 8.35 * math.cos(t), 7.45 + 7.65 * math.sin(t), math.cos(F) * 8.35 * math.cos(t)) for t in np.linspace(0, PI / 2, 9)], .3, LAITON, 14, 4)
for i in range(7): a = .75 + i * (TAU - 1.5) / 6; tb(A, [(math.sin(a) * 8.36 * math.cos(t), 7.45 + 7.65 * math.sin(t), math.cos(a) * 8.36 * math.cos(t)) for t in np.linspace(0, 1.45, 8)], .15, '#7fe6da', 12, 4)
b(A, .8, (0, 15.2, 0), LAITON); etoile(A, 1.5, (0, 17.1, 0), CITRON, .4); tb(A, [(0, 15, 0), (0, 16.4, 0)], .16, LAITON, 10, 2)
with A.at((0, 9.2, 3.2), 0, 1, PI / 2 - .62): # le télescope, pointé vers la caméra et le ciel
    lt(A, [(1.15, -2), (1.2, 2.6), (1.45, 2.8), (1.45, 3.4), (1.25, 3.6), (1.35, 8.4), (1.75, 8.8), (1.8, 9.9), (1.6, 10.1), (1.45, 9.6)], CORAIL, n=44, sub=2); [tore(A, R, .17, (0, y, 0), LAITON, 1.4, 44) for R, y in ((1.5, 3.1), (1.45, 5.8), (1.82, 9.3))]; A.lathe('lumiere', [(1.5, 9.55), (.0005, 9.9)], 36, tint='#a8ecff', jit=0)
bx(A, 2.6, 3.4, .5, (0, 1.9, 8.25), INDIGO, e=.24); tb(A, [(-1.45, .4, 8.4), (-1.45, 3.2, 8.4), (0, 4.0 - .1, 8.5), (1.45, 3.2, 8.4), (1.45, .4, 8.4)], .2, LAITON, 12, 5); b(A, .16, (.7, 1.8, 8.6), LAITON)
# Le piton de l'observatoire, et des sommets lointains qui percent les nuages
def pic(A, R, h, neige=.3, sap=0):
    prof = [(R * 1.25, -h * .25), (R, 0), (R * .74, h * .35), (R * .45, h * .66), (R * .2, h * .92), (.0005, h)]; g = lambda y: float(np.interp(y, [p[1] for p in prof], [p[0] for p in prof]))
    A.lathe('uni', prof, 40, tint=ROCHE[0], sub=4, wob=.2, jit=0); y0 = h * (1 - neige); H = (h - y0)
    A.grid('uni', lambda u, v: (lambda a: (lambda y: (lambda r: (math.sin(a) * r, y, math.cos(a) * r))((g(y) + .12 * R * .5) * (1 + .2 * bruit(math.sin(a) * 2, y, math.cos(a) * 2)) * (1 if v > .03 else .8)))(y0 + v * (H + .05 * h) - (1 - v) * H * .32 * (.5 + .5 * math.sin(a * 5 + math.sin(a * 2)))))(u * TAU), 72, 14, tint='#fffafd', jit=0)
    for i in range(sap): a = i / sap * TAU + A.r.uniform(-.2, .2); y = h * A.r.uniform(.05, .3); sapin(A, (math.sin(a) * g(y) * 1.02, y - .4, math.cos(a) * g(y) * 1.02), A.r.uniform(.8, 1.2), .7)
A = M['piton'] = Atelier(440); A.lathe('uni', [(9.2, 0), (10.6, -.35), (11.2, -2), (10.6, -4.5), (13, -8), (15, -14)][::-1], 56, tint=ROCHE[1], sub=4, wob=.14, jit=0); lt(A, [(9, .02), (10.3, -.1), (10.7, -.6)][::-1], '#8fe39a', n=56)
for i in range(11): a = i / 11 * TAU + .3; (sapin(A, (math.sin(a) * 9.9, -.2, math.cos(a) * 9.9), A.r.uniform(.7, 1.0), .7) if math.cos(a) < .72 else b(A, .6, (math.sin(a) * 9.8, .1, math.cos(a) * 9.8), '#6fd482', (1.2, .8, 1), 16))
A = M['pic0'] = Atelier(441); pic(A, 12, 20, sap=9)
A = M['pic1'] = Atelier(442); pic(A, 9, 13, .34, 7)
A = M['nuage'] = Atelier(443); nuage(A, [(0, 0, 0, 3), (3, -.5, .4, 2.3), (-3, -.4, .3, 2.4), (5, -1, 0, 1.5), (-5.1, -1, 0, 1.6), (1.4, .9, -.9, 2.1)])
# ---------- Vie autour ----------
A = M['hibou'] = Atelier(450) # spectateur : clair, le jeu le colore. Lunettes de laiton
lt(A, [(.0005, 0), (.3, .02), (.44, .3), (.42, .62), (.36, .86), (.22, 1.02), (.0005, 1.06)], '#ffffff', n=30, sub=4); b(A, .3, (0, .36, .2), '#fff3df', (1, 1.1, .75), 18)
for s in (-1, 1): b(A, .165, (s * .165, .76, .29), '#ffffff', (1, 1, .5), 18); tore(A, .17, .035, (s * .175, .76, .36), LAITON, 1, 22, (PI / 2, 0, 0)); b(A, .085, (s * .15, .76, .37), ENCRE, (1, 1, .5), 14); b(A, .03, (s * .15 - .03, .8, .415), '#ffffff', n=8); lt(A, [(.12, 0), (.07, .14), (.0005, .24)], '#ffffff', (s * .24, .92, .02), 12, 2, (0, 0, -s * .35)); b(A, .2, (s * .42, .46, .02), '#ffffff', (.45, 1.35, .9), 16, (0, 0, s * .18)); b(A, .08, (s * .14, .02, .26), '#ff9a2e', (1, .6, 1.4), 10)
lt(A, [(.07, 0), (.0005, .17)], '#ff9a2e', (0, .66, .36), 12, 1, (PI / 2 + .5, 0, 0))
A = M['cabine'] = Atelier(451) # téléphérique, câble en y = 0
bx(A, 2.6, 2.0, 1.9, (0, -2.9, 0), CORAIL, e=.45); bx(A, 2.75, .3, 2.05, (0, -1.85, 0), LAIT, e=.14); bx(A, 2.75, .26, 2.05, (0, -3.55, 0), LAIT, e=.12); [A.box('lumiere', .95, .8, .1, (s * .6, -2.65, .93), b=.04, tint='#ffe39a', seg=1, jit=0) for s in (-1, 1)]; tb(A, [(0, -1.8, 0), (0, -.9, 0), (0, 0, 0)], .1, LAITON, 10, 3); bx(A, .9, .22, .3, (0, 0, 0), INDIGO, e=.1)
A = M['fanion'] = Atelier(452) # lampion étoilé sur son mât, posé sur la balustrade
tb(A, [(0, .6, 0), (0, 2.5, 0), (.25, 2.95, 0), (.6, 2.85, 0)], .07, INDIGO, 10, 5); etoile(A, .38, (.6, 2.35, 0), '#ffe27a', .5, mat='lumiere')
A = M['coin'] = Atelier(453) # coin d'astronome : livres, globe, longue-vue, thermos
for i, (w, c) in enumerate(((1.5, CORAIL), (1.35, TURQU), (1.4, '#ffb52e'), (1.15, '#a86bf5'))): bx(A, w, .26, 1.05, (-.1 + A.r.uniform(-.08, .08), .13 + i * .27, 0), c, (0, A.r.uniform(-.25, .25), 0), .07); bx(A, w - .1, .17, .98, (-.03, .13 + i * .27, .05), LAIT, e=.03, seg=1)
b(A, .5, (-.1, 1.75, 0), '#36b6ff', n=30); [b(A, q, p, '#69dd7a', n=14) for q, p in ((.22, (.15, 1.95, .28)), (.2, (-.35, 1.7, .28)), (.16, (.05, 1.45, .32)))]; tore(A, .58, .05, (-.1, 1.75, 0), LAITON, 1, 36, (0, 0, PI / 2 - .4)); lt(A, [(.3, 1.08), (.12, 1.2), (.1, 1.3)], LAITON, (-.1, 0, 0), 18)
for a in (0, 2.1, 4.2): tb(A, [(2.1, 1.5, 0), (2.1 + math.sin(a) * .7, 0, math.cos(a) * .7)], .07, '#b8743c', 10, 2)
with A.at((2.1, 1.6, 0), -.5, 1, 1.0): lt(A, [(.0005, -.8), (.16, -.8), (.18, -.2), (.24, -.15), (.26, .7), (.34, .75), (.34, .95), (.0005, .9)], LAITON, n=24, sub=2); tore(A, .25, .05, (0, .3, 0), CORAIL, 1, 24)

ESSAI = 'essai' in sys.argv; MAT = materials(); objs = []; Sc = cycles(48); N = 24 if ESSAI else 160
for i, (n, A) in enumerate(M.items()):
    for o in A.build(n, MAT): o.location = (i * 120, 0, 0); objs.append(o); o.visible_shadow = not o.name.endswith('lumiere')
[setattr(o, 'location', (0, 0, 0)) for o in objs if o.name.startswith(('soleil', 'mont_'))] # le soleil et la montagne ombrent la terrasse
for m in MAT.values(): n = m.node_tree.nodes['Principled BSDF'].inputs['Normal']; [m.node_tree.links.remove(l) for l in list(n.links)]
log('sommets', sum(len(o.data.vertices) for o in objs), {o.name: len(o.data.vertices) for o in objs if len(o.data.vertices) > 7000})
W = bpy.data.worlds.new('ciel'); Sc.world = W; W.use_nodes = True; bg = W.node_tree.nodes['Background']; bg.inputs[1].default_value = 1.05
nt = W.node_tree; tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange'); cr = nt.nodes.new('ShaderNodeValToRGB'); mr.inputs['From Min'].default_value = -1; e = cr.color_ramp.elements
e[0].position = .3; e[0].color = (*lin('#ffc4dc'), 1); e[1].position = .75; e[1].color = (*lin('#c9c8ff'), 1); nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], mr.inputs['Value']); nt.links.new(mr.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0])
so = sun((-14, 26, 16), '#ffe2c4', 3.0); so.hide_render = True; cuire(objs, 'jourA', ('DIRECT', 'INDIRECT'), N); log('cuisson 1'); so.hide_render = False; bg.inputs[1].default_value = 0; cuire(objs, 'jourB', ('INDIRECT',), N); log('cuisson 2')
for o in objs:
    if 'lumiere' in o.name: continue
    me = o.data; me.color_attributes.new('jour', 'FLOAT_COLOR', 'POINT'); c = combler(me, lire(me, 'jourA') + lire(me, 'jourB'))
    if o.name.split('_')[0] in ('comete', 'etoile', 'eclat'): c = np.tile(c.mean(0), (len(c), 1)).astype(np.float32)  # elles tournent : lumière égale partout
    me.color_attributes['jour'].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
exporter(objs, os.path.join(HERE, '..', 'public', 'brume3d', 'chat'), ('jour',), nom=lambda o: o.name.rsplit('_', 1)[0]); log('exporté')
