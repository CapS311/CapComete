# Goûter géant : gaufres, crème, biscuits, porcelaine. Matière par modèle, puis par couleur.
FR = {'#ff5470': 'fruit', '#d8203f': 'fruit', '#5b8a3a': 'lisse', '#56c257': 'peau', '#5cc45a': 'peau'}
MODELES = {
    'couloir*': 'biscuit', 'ligne': 'glacage', 'zone': 'sucre', 'bord': 'glacage', 'napperon': 'tissu',
    'grille': ('laque', {'#4a2b38': 'metal'}), 'joue': ('laque', {'#4a2b38': 'metal'}), 'levier': ('caoutchouc', {'#fffaf0': 'metal'}), 'tartine': 'mie',
    'caramel': 'glacage', 'bonbon': 'glacage', 'miette': 'biscuit', 'guimauve': 'sucre', 'creme': 'creme', 'tache': 'creme',
    'gateau': ('glacage', {'#d8f0ff': 'email', '#ffc234': 'metal', **FR}), 'bougie': 'lisse',
    'fond_theiere': ('email', {'#ffc234': 'metal'}), 'fond_donuts': ('glacage', {'#e9a55a': 'mie'}), 'fond_cupcakes': ('creme', {'#e9a55a': 'mie', '#6cc6ff': 'papier', '#ffd93b': 'papier', **FR}),
    'fond_macarons': 'biscuit', 'fond_fruits': ('fruit', {'#5b8a3a': 'lisse', '#56c257': 'peau', '#4aa84e': 'peau'}), 'fond_sucettes': 'glacage', 'fond_crepes': ('biscuit', {'#ffb8d0': 'email', '#c55f17': 'glacage', '#ffe873': 'creme'}),
    'fond_lait': ('email', {'#dc9a50': 'biscuit', '#6b3621': 'glacage'}), 'fond_glace': ('creme', {'#c9efff': 'email', '#f0b050': 'biscuit', '#ffd384': 'biscuit', '#e9a55a': 'biscuit', '#ff5470': 'fruit'}), 'gelee': 'glacage',
    'devant*': 'glacage', 'cuillere': 'metal', 'haie': 'feuillage', 'arbre': 'feuillage', 'tournesol': ('peau', {'#8a4b2c': 'terre'}), 'abeille': 'poil',
}
COULEURS = {'#a8693c': 'ecorce'}
DEFAUT = 'lisse'; COMMUN = False
MODELES.update({'haie': 'plante', 'arbre': 'plante', 'nuage': 'nuage', 'fond_macarons': ('papier', {}), 'joue': ('laque', {'#4a2b38': 'caoutchouc', '#fffaf0': 'metal'}), 'grille': ('laque', {'#4a2b38': 'caoutchouc', '#fffaf0': 'metal'})})
def refaire(G):
    M, bx, lin, fonce = G['M'], G['bx'], G['lin'], G['fonce']; r = np.random.default_rng(4); PAS = 1.6
    # Gaufres : vraies alvéoles, arêtes plus dorées
    def gaufre(A, x, c):
        W, D, nx, nz, pr = 1.2, PAS - .07, 4, 5, .085; bx(A, W, .36, D, (x, -.3, 0), fonce(c, .8), e=.09, seg=2); V = []; F = []; C = []; haut = lin(c) * np.array((.95, .84, .66)); bas = lin(c) * np.array((1.04, .98, .84)); cx, cz = W / nx, D / nz; e, f = .055, .105
        for i in range(nx):
            for j in range(nz):
                x0, z0 = x - W / 2 + i * cx, -D / 2 + j * cz; k = len(V); q = r.uniform(.9, 1.08)
                for m, y in ((0, 0), (e, 0), (f, -pr)): V.extend([(x0 + m, y, z0 + m), (x0 + cx - m, y, z0 + m), (x0 + cx - m, y, z0 + cz - m), (x0 + m, y, z0 + cz - m)]); C.extend([(haut if y == 0 else bas) * q] * 4)
                for a in (0, 4): F.extend([[k + a + t, k + a + 4 + t, k + a + 4 + (t + 1) % 4, k + a + (t + 1) % 4] for t in range(4)])
                F.append([k + 11, k + 10, k + 9, k + 8])
        bord = [(-W / 2, -D / 2), (W / 2, -D / 2), (W / 2, D / 2), (-W / 2, D / 2)]; k = len(V); V.extend([(x + a, y, b) for y in (0, -.12) for a, b in bord]); C.extend([haut * .9] * 8); F.extend([[k + t, k + (t + 1) % 4, k + 4 + (t + 1) % 4, k + 4 + t] for t in range(4)])
        A.add('uni', V, F, np.array(C), jit=0)
    for n, cs in enumerate((('#ffd07c', '#fbc76c', '#ffd98c'), ('#f0ab58', '#eaa24c', '#f5b566'))):
        A = M[f'couloir{n}'] = Atelier(301 + n)
        for i in range(8): gaufre(A, -4.375 + i * 1.25, cs[i % 3])
    # Grille-pain : tôle émaillée, joues chromées, fentes et boutons nets
    A = M['grille'] = Atelier(310); C = '#e8352f'
    for s in (-1, 1): bx(A, .92, 2.36, PAS + .02, (s * .86, 1.0, 0), C, e=.42, seg=3); bx(A, .3, .05, PAS + .02, (s * .52, 2.2, 0), '#fffaf0', e=.03, seg=1); bx(A, .96, .2, PAS + .02, (s * .86, -.12, 0), '#fffaf0', e=.04, seg=2); bx(A, .02, .07, PAS + .02, (s * 1.325, 1.0, 0), '#fffaf0', e=.01, seg=1)
    bx(A, 1.0, 1.5, PAS, (0, .4, 0), '#4a2b38', e=.03, seg=1); [bx(A, .78, 2.1, .1, (0, 1.05, s * (PAS / 2 - .05)), '#fffaf0', e=.03, seg=1) for s in (-1, 1)]
    A = M['joue'] = Atelier(312); bx(A, 2.72, 2.52, .62, (0, 1.02, .3), C, e=.5, seg=3); bx(A, 2.2, 1.86, .1, (0, 1.05, .6), '#fffaf0', e=.08, seg=3); bx(A, .2, 1.5, .06, (0, 1.2, .66), '#4a2b38', e=.05, seg=2); bx(A, 2.8, .2, .7, (0, -.12, .3), '#fffaf0', e=.05, seg=2)
    for x, y, q in ((-.72, .5, .3), (.72, .5, .2), (.72, 1.0, .13), (.72, 1.32, .13)): G['lt'](A, [(.0005, 0), (q, 0), (q, .12), (q * .92, .17), (.0005, .17)], '#4a2b38' if q < .25 else '#f2b632', (x, y, .64), 32, 1, r=(PI / 2, 0, 0)); bx(A, .04, q * .8, .03, (x, y + q * .45, .82), '#ffffff', e=.01, seg=1)
    [bx(A, .3, .16, .3, (s * 1.0, -.3, .3), '#4a2b38', e=.05, seg=2) for s in (-1, 1)]
    A = M['levier'] = Atelier(313); bx(A, .8, .2, .3, (0, 0, .16), '#4a2b38', e=.12, seg=3); bx(A, .84, .05, .34, (0, .0, .16), '#fffaf0', e=.03, seg=1)
    # Macarons : collerette irrégulière et ganache
    for w in [p for p in M['fond_macarons'].parts['uni']]:
        P, f, C, u, l = w; n = len(P)
        if n in (13 * 44,): c = P.mean(0); k = G['casser'](P, .13, 2.6); P[:] = c + (k - c) * 1.012
    # Plus de visages sur les objets
    def sans(nom, *hexs):
        L = M[nom].parts['uni']; H = [lin(h) for h in hexs]; M[nom].parts['uni'] = [p for p in L if not (len(p[0]) < 320 and any(np.abs(p[2].mean(0) - h).max() < .03 for h in H))]
    sans('tournesol', G['ENCRE'], '#ffffff'); sans('fond_lait', G['ENCRE'], '#ffffff', '#a8355a')
